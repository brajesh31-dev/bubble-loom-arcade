import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {
  SIZE,CELLS,LIMIT,HISTORY_LIMIT,validBoard,crossMask,popcount,effect,fromMoves,
  validateCatalogue,initialState,move,undo,findSolution,nextCell
} from '../site/model.mjs';

const raw=JSON.parse(fs.readFileSync(new URL('../site/catalogue.json',import.meta.url)));
const levels=validateCatalogue(raw);

// An independent output-oriented Manhattan adjacency parity oracle.
const neighbors=Array.from({length:16},(_,cell)=>{
  const row=Math.floor(cell/4),col=cell%4;
  return Array.from({length:16},(_,i)=>i).filter(i=>
    Math.abs(Math.floor(i/4)-row)+Math.abs(i%4-col)<=1);
});
function independentEffect(mask) {
  let board=0;
  for(let output=0;output<16;output++) {
    let parity=0;
    for(const input of neighbors[output]) parity+=(mask>>input)&1;
    if(parity%2) board+=2**output;
  }
  return board;
}
function count(mask) {
  return mask.toString(2).replace(/0/g,'').length;
}

test('all 16 adjacency masks exact; no row wrapping and reversible parity',()=>{
  for(let i=0;i<16;i++) {
    const want=neighbors[i].reduce((sum,n)=>sum+2**n,0);
    assert.equal(crossMask(i),want);
    assert.equal(fromMoves([i,i]),0);
  }
  assert.equal(popcount(crossMask(0)),3);
  assert.equal(popcount(crossMask(1)),4);
  assert.equal(popcount(crossMask(5)),5);
  assert.equal(Boolean(crossMask(3)&(1<<4)),false);
  assert.equal(SIZE,4);
  assert.equal(CELLS,16);
});

test('all 65,536 move masks and every board against independent exhaustive minimum oracle',()=>{
  const best=new Map();
  for(let mask=0;mask<=65535;mask++) {
    const board=independentEffect(mask);
    assert.equal(effect(mask),board);
    const n=count(mask);
    const prior=best.get(board);
    if(!prior||n<prior.count) best.set(board,{mask,count:n});
  }
  assert.equal(best.size,4096);
  let max=0;
  for(let board=0;board<=65535;board++) {
    const expected=best.get(board),actual=findSolution(board);
    if(!expected) {
      assert.equal(actual,null);
      continue;
    }
    assert.deepEqual({mask:actual.mask,count:actual.count},expected);
    assert.equal(effect(actual.mask),board);
    max=Math.max(max,actual.count);
    if(board!==0) {
      assert.ok(actual.mask&(1<<actual.next));
      assert.equal(findSolution(board^crossMask(actual.next)).count,actual.count-1);
    } else assert.equal(actual.next,null);
  }
  assert.equal(max,7);
});

test('three original solvable level masks and deterministic minimum hints',()=>{
  assert.deepEqual(levels.map(l=>[l.id,l.board,popcount(l.board)]),[
    ['crossing',19506,6],['frame',63903,12],['weave',31167,12]
  ]);
  assert.deepEqual(levels.map(l=>fromMoves(l.generator)),levels.map(l=>l.board));
  assert.deepEqual(levels.map(l=>findSolution(l.board)),[
    {mask:1056,count:2,next:5},{mask:36873,count:4,next:0},{mask:1848,count:6,next:3}
  ]);
  for(const level of levels) {
    let s=initialState(level.board);
    while(s.board) {
      const h=findSolution(s.board);
      s=move(s,h.next);
    }
    assert.equal(s.moves,findSolution(level.board).count);
  }
});

test('exact move state, win locks additional moves, undo and reset',()=>{
  const start=initialState(levels[0].board);
  const a=move(start,5);
  assert.equal(a.board,crossMask(10));
  assert.equal(a.moves,1);
  assert.equal(start.board,19506);
  const win=move(a,10);
  assert.equal(win.board,0);
  assert.equal(win.moves,2);
  assert.equal(move(win,0),win);
  assert.deepEqual(undo(win),a);
  assert.deepEqual(undo(a),start);
  assert.deepEqual(initialState(levels[0].board),start);
  assert.equal(undo(start),start);
});

test('history cap and exact current path move count remain consistent',()=>{
  let s=initialState(levels[1].board);
  for(let i=0;i<300;i++) s=move(s,5);
  assert.equal(s.moves,300);
  assert.equal(s.board,levels[1].board);
  assert.equal(s.history.length,HISTORY_LIMIT);
  for(let i=0;i<HISTORY_LIMIT;i++) s=undo(s);
  assert.equal(s.moves,44);
  assert.equal(s.board,levels[1].board);
  assert.equal(s.history.length,0);
  assert.equal(undo(s),s);
});

test('all 16 focus cells: bounded arrows, row and global endpoints',()=>{
  let checks=0;
  for(let i=0;i<16;i++) {
    const r=Math.floor(i/4),c=i%4;
    const expected={
      ArrowLeft:c===0?i:i-1,ArrowRight:c===3?i:i+1,
      ArrowUp:r===0?i:i-4,ArrowDown:r===3?i:i+4,Home:i-c,End:i+3-c
    };
    for(const [key,value] of Object.entries(expected)) {
      assert.equal(nextCell(i,key),value);
      checks++;
    }
    assert.equal(nextCell(i,'Home',true),0);
    assert.equal(nextCell(i,'End',true),15);
  }
  assert.equal(checks,96);
});

test('invalid masks, indices and malformed level definitions rejected',()=>{
  for(const v of [-1,65536,1.5,'1',null]) {
    assert.equal(validBoard(v),false);
    assert.throws(()=>effect(v));
    assert.throws(()=>findSolution(v));
  }
  for(const v of [-1,16,1.5,'1']) {
    assert.throws(()=>crossMask(v));
    assert.throws(()=>move(initialState(19506),v));
    assert.throws(()=>nextCell(v,'Home'));
  }
  assert.throws(()=>validateCatalogue({levels:[]}));
  assert.throws(()=>validateCatalogue({levels:[{...levels[0],board:1},...levels.slice(1)]}));
  assert.throws(()=>validateCatalogue({levels:[levels[0],levels[0],levels[2]]}));
  assert.throws(()=>fromMoves([16]));
  assert.equal(findSolution(1),null);
  assert.equal(LIMIT,65535);
});

test('exact canonical, CSP and content-derived asset references',()=>{
  const read=p=>fs.readFileSync(new URL('../site/'+p,import.meta.url));
  const html=read('index.html').toString(),app=read('app.mjs').toString();
  const hash=p=>crypto.createHash('sha256').update(read(p)).digest('hex').slice(0,12);
  const links=[...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)];
  assert.equal(links.length,1);
  assert.equal(links[0][1],'https://brajesh31-dev.github.io/bubble-loom-arcade/');
  assert.match(html,/default-src 'none'/);
  for(const p of ['style.css','loom.svg','app.mjs']) assert.ok(html.includes('./'+p+'?v='+hash(p)));
  for(const p of ['model.mjs','catalogue.json']) assert.ok(app.includes('./'+p+'?v='+hash(p)));
  assert.doesNotMatch(html,/<audio|<video|<iframe/i);
});
