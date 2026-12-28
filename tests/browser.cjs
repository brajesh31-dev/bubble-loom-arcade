const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');

const root=path.resolve(__dirname,'../site');
const types={
  '.html':'text/html','.css':'text/css','.mjs':'text/javascript',
  '.json':'application/json','.svg':'image/svg+xml'
};
const server=http.createServer((req,res)=>{
  let route=new URL(req.url,'http://localhost').pathname;
  if(route.startsWith('/bubble-loom-arcade/')) route=route.slice('/bubble-loom-arcade'.length);
  let file=path.resolve(root,'.'+(route==='/'?'/index.html':route));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()) {
    file=path.join(root,'404.html');
    res.statusCode=404;
  }
  res.setHeader('Content-Type',types[path.extname(file)]||'text/plain');
  res.end(fs.readFileSync(file));
});

async function equal(page,selector,value) {
  assert.equal(await page.locator(selector).textContent(),String(value));
}

async function board(page,mask,moves,lit) {
  assert.equal(await page.locator('#board').getAttribute('data-mask'),String(mask));
  await equal(page,'#moves',moves);
  await equal(page,'#remaining',lit);
  assert.equal(await page.locator('[data-cell]').count(),16);
  assert.equal(await page.locator('[data-lit="true"]').count(),lit);
  const active=await page.locator('[data-cell]').evaluateAll(els=>
    els.reduce((m,e,i)=>m+(e.dataset.lit==='true'?2**i:0),0));
  assert.equal(active,mask);
}

async function focus(page,index) {
  assert.equal(await page.locator('[data-cell="'+index+'"]').evaluate(
    el=>el===document.activeElement),true);
  assert.equal(await page.locator('[data-cell="'+index+'"]').getAttribute('tabindex'),'0');
  assert.equal(await page.locator('[data-cell][tabindex="0"]').count(),1);
}

async function hint(page,minimum,index,mask,moves,lit) {
  await page.locator('#hint').click();
  assert.equal(await page.locator('#hint-text').getAttribute('data-minimum'),String(minimum));
  assert.equal(await page.locator('#hint-text').getAttribute('data-suggested'),String(index));
  assert.equal(await page.locator('[data-cell][data-hint="true"]').count(),1);
  assert.equal(await page.locator('[data-cell="'+index+'"]').getAttribute('data-hint'),'true');
  assert.match(await page.locator('#hint-text').textContent(),/No move applied/);
  await board(page,mask,moves,lit);
}

async function win(page,moves) {
  await board(page,0,moves,0);
  assert.equal(await page.locator('#win').isVisible(),true);
  assert.equal(await page.locator('[data-cell]').evaluateAll(els=>els.every(e=>e.disabled)),true);
  assert.equal(await page.locator('[data-cell][tabindex="0"]').count(),0);
  assert.equal(await page.locator('#hint').isDisabled(),true);
  assert.equal(await page.locator('#undo').isEnabled(),true);
  assert.equal(await page.locator('#undo').evaluate(el=>el===document.activeElement),true);
  // Native disabled HTML buttons do not dispatch click activation.
  await page.locator('[data-cell="0"]').evaluate(el=>el.click());
  await board(page,0,moves,0);
}

async function overflow(page) {
  const result=await page.evaluate(()=>{
    const width=document.documentElement.clientWidth;
    return {width,scroll:document.documentElement.scrollWidth,
      offenders:[...document.querySelectorAll('body *')].filter(e=>{
        const r=e.getBoundingClientRect();
        return r.width&&(r.right>width+1||r.left<-1);
      }).slice(0,8).map(e=>({tag:e.tagName,id:e.id,rect:e.getBoundingClientRect().toJSON()}))};
  });
  assert.ok(result.scroll<=result.width,JSON.stringify(result));
}

async function exercise(browser,url,width,reducedMotion) {
  const touch=width<=390;
  const page=await browser.newPage({viewport:{width,height:950},reducedMotion,hasTouch:touch});
  const errors=[],outside=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    if(new URL(r.url()).origin!==new URL(url).origin) outside.push(r.url());
  });
  await page.goto(url);
  await page.locator('#lab').waitFor({state:'visible'});
  await board(page,19506,0,6);
  assert.equal(await page.locator('#undo').isDisabled(),true);
  assert.equal(await page.locator('#win').isVisible(),false);
  assert.equal(await page.locator('audio,video').count(),0);
  const litStyle=await page.locator('[data-lit="true"] .bubble-orb').first().evaluate(
    el=>getComputedStyle(el).backgroundImage);
  const clearStyle=await page.locator('[data-lit="false"] .bubble-orb').first().evaluate(
    el=>getComputedStyle(el).backgroundImage);
  assert.match(litStyle,/radial-gradient/);
  assert.notEqual(litStyle,clearStyle);
  if(reducedMotion==='reduce') {
    assert.equal(await page.locator('.bubble-orb').first().evaluate(
      el=>getComputedStyle(el).transitionDuration),'0s');
  }
  await overflow(page);
  await hint(page,2,5,19506,0,6);

  await page.locator('[data-cell="0"]').focus();
  await page.keyboard.press('ArrowRight');
  await focus(page,1);
  await page.keyboard.press('ArrowDown');
  await focus(page,5);
  await page.keyboard.press('Space');
  await board(page,20032,1,5);
  await focus(page,5);
  assert.equal(await page.locator('#hint-text').getAttribute('data-minimum'),null);
  assert.equal(await page.locator('[data-hint="true"]').count(),0);
  await hint(page,1,10,20032,1,5);
  await page.locator('[data-cell="5"]').focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await focus(page,10);
  await page.keyboard.press('Enter');
  await win(page,2);
  await page.locator('#undo').click();
  await board(page,20032,1,5);
  assert.equal(await page.locator('#win').isVisible(),false);
  assert.equal(await page.locator('#hint').isEnabled(),true);
  await page.locator('#reset').click();
  await board(page,19506,0,6);
  assert.equal(await page.locator('#undo').isDisabled(),true);
  await page.locator('[data-cell="0"]').focus();
  await page.keyboard.press('Control+End');
  await focus(page,15);
  await page.keyboard.press('Home');
  await focus(page,12);
  await page.keyboard.press('Control+Home');
  await focus(page,0);
  await board(page,19506,0,6);

  await page.locator('#level').selectOption('frame');
  await board(page,63903,0,12);
  await hint(page,4,0,63903,0,12);
  const frameMoves=[[0,63884,9],[3,63744,6],[12,51200,3],[15,0,0]];
  for(let i=0;i<frameMoves.length;i++) {
    const [cell,mask,lit]=frameMoves[i];
    const locator=page.locator('[data-cell="'+cell+'"]');
    if(touch) await locator.tap(); else await locator.click();
    await board(page,mask,i+1,lit);
  }
  await win(page,4);
  await page.locator('#level').selectOption('weave');
  await board(page,31167,0,12);
  await hint(page,6,3,31167,0,12);
  const weaveMoves=[[3,31027,9],[4,30722,5],[5,31344,8],[8,26976,6],[9,20032,5],[10,0,0]];
  for(let i=0;i<weaveMoves.length;i++) {
    const [cell,mask,lit]=weaveMoves[i];
    await page.locator('[data-cell="'+cell+'"]').click();
    await board(page,mask,i+1,lit);
  }
  await win(page,6);
  await page.locator('#reset').click();
  await board(page,31167,0,12);
  await overflow(page);
  assert.deepEqual(errors,[]);
  assert.deepEqual(outside,[]);
  await page.close();
}

async function failureAnd404(browser,url) {
  const page=await browser.newPage();
  await page.route('**/catalogue.json*',route=>route.fulfill({
    status:200,contentType:'application/json',body:'{"levels":[]}'
  }));
  await page.goto(url);
  await page.locator('#load-error').waitFor({state:'visible'});
  assert.equal(await page.locator('#lab').isVisible(),false);
  await page.unroute('**/catalogue.json*');
  await page.locator('#retry').click();
  await page.locator('#lab').waitFor({state:'visible'});
  await board(page,19506,0,6);
  const response=await page.goto(url+'missing');
  assert.equal(response.status(),404);
  assert.match(await page.title(),/Page not found/);
  await page.close();
}

async function main() {
  const executablePath=process.env.CHROMIUM_PATH;
  assert.ok(executablePath&&fs.existsSync(executablePath),'Existing browser required');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/bubble-loom-arcade/';
  const browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox']});
  try {
    for(const width of [1280,768,390,320]) {
      for(const motion of ['no-preference','reduce']) {
        await exercise(browser,url,width,motion);
        console.log('PASS',width,motion);
      }
    }
    await failureAnd404(browser,url);
    console.log('PASS malformed catalogue retry and actual fixture 404');
  } finally {
    await browser.close();
    server.close();
  }
}
main().catch(e=>{console.error(e);server.close();process.exitCode=1;});
