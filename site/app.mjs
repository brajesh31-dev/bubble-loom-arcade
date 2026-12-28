import {
  SIZE,CELLS,HISTORY_LIMIT,validateCatalogue,initialState,move,undo,
  popcount,findSolution,nextCell
} from './model.mjs?v=a9ccc2777182';

const $=id=>document.getElementById(id);
let levels=[],state,selected=0,hintInfo=null;
const buttons=[];

function node(tag,text,className) {
  const el=document.createElement(tag);
  if (text!==undefined) el.textContent=text;
  if (className) el.className=className;
  return el;
}

function option(parent,value,text) {
  const o=node('option',text);
  o.value=value;
  parent.append(o);
}

function level() {
  return levels.find(l=>l.id===$('level').value);
}

function location(index) {
  return 'Row '+(Math.floor(index/SIZE)+1)+' Column '+(index%SIZE+1);
}

function focusCell() {
  if (state.board!==0) buttons[selected].focus();
}

function clearHint() {
  hintInfo=null;
  $('hint-text').removeAttribute('data-minimum');
  $('hint-text').removeAttribute('data-suggested');
  $('hint-text').textContent='Request a hint for the exact minimum remaining moves and one suggested cell. No move will be played for you.';
}

function buildBoard() {
  $('board').replaceChildren();
  buttons.length=0;
  for(let i=0;i<CELLS;i++) {
    const b=node('button',undefined,'bubble-cell');
    b.type='button';
    b.dataset.cell=String(i);
    const orb=node('span',undefined,'bubble-orb');
    orb.setAttribute('aria-hidden','true');
    orb.append(node('span',undefined,'bubble-shine'),node('span',undefined,'bubble-rim'));
    const mark=node('span',undefined,'cell-mark');
    mark.setAttribute('aria-hidden','true');
    b.append(orb,mark);
    b.addEventListener('click',()=>play(i));
    b.addEventListener('keydown',event=>{
      const keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'];
      if (!keys.includes(event.key)||state.board===0) return;
      event.preventDefault();
      selected=nextCell(i,event.key,event.ctrlKey);
      renderBoard();
      focusCell();
    });
    buttons.push(b);
    $('board').append(b);
  }
}

function renderBoard() {
  const won=state.board===0;
  $('board').dataset.mask=String(state.board);
  buttons.forEach((b,i)=>{
    const lit=Boolean(state.board&(1<<i));
    b.dataset.lit=String(lit);
    b.dataset.hint=String(!won&&hintInfo?.next===i);
    b.disabled=won;
    b.tabIndex=!won&&selected===i?0:-1;
    b.setAttribute('aria-pressed',String(lit));
    b.setAttribute('aria-label',location(i)+', '+(lit?'bubble present':'quiet cell')+
      (hintInfo?.next===i?', suggested hint':''));
    b.querySelector('.cell-mark').textContent=(Math.floor(i/SIZE)+1)+'·'+(i%SIZE+1)+
      (lit?' ●':' ○');
  });
}

function render() {
  const won=state.board===0;
  const remaining=popcount(state.board);
  $('moves').textContent=state.moves;
  $('remaining').textContent=remaining;
  $('status').textContent=won?'All bubbles cleared in '+state.moves+' moves on this path.':
    remaining+' bubbles present; '+state.moves+' moves on current path.';
  $('win').hidden=!won;
  $('undo').disabled=!state.history.length;
  $('hint').disabled=won;
  $('history-note').textContent=state.history.length+' undo step(s) available; at most '+
    HISTORY_LIMIT+' retained. Undo removes a move from the current path count.';
  renderBoard();
}

function play(index) {
  $('error').hidden=true;
  try {
    const next=move(state,index);
    if (next===state) return;
    state=next;
    selected=index;
    clearHint();
    render();
    if (state.board===0) $('undo').focus();
    else focusCell();
  } catch(error) {
    $('error').textContent=error.message;
    $('error').hidden=false;
  }
}

function requestHint() {
  if (state.board===0) return;
  $('error').hidden=true;
  try {
    hintInfo=findSolution(state.board);
    if (!hintInfo) {
      $('hint-text').textContent='No parity solution for this board.';
      return;
    }
    $('hint-text').dataset.minimum=String(hintInfo.count);
    $('hint-text').dataset.suggested=String(hintInfo.next);
    $('hint-text').textContent='Minimum remaining moves: '+hintInfo.count+
      '. Suggested cell: '+location(hintInfo.next)+'. No move applied.';
    renderBoard();
  } catch(error) {
    $('error').textContent=error.message;
    $('error').hidden=false;
  }
}

function reset() {
  const current=level();
  state=initialState(current.board);
  selected=0;
  $('level-name').textContent=current.name;
  $('level-description').textContent=current.description;
  $('error').hidden=true;
  clearHint();
  render();
}

async function load() {
  $('loading').hidden=false;
  $('load-error').hidden=true;
  $('lab').hidden=true;
  try {
    const response=await fetch('./catalogue.json?v=8a2d3e77b2a3');
    if (!response.ok) throw new Error('Catalogue HTTP error.');
    levels=validateCatalogue(await response.json());
    $('level').replaceChildren();
    for(const l of levels) option($('level'),l.id,l.name);
    buildBoard();
    reset();
    $('lab').hidden=false;
  } catch {
    $('load-error').hidden=false;
  } finally {
    $('loading').hidden=true;
  }
}

$('retry').addEventListener('click',load);
$('level').addEventListener('change',reset);
$('reset').addEventListener('click',reset);
$('hint').addEventListener('click',requestHint);
$('undo').addEventListener('click',()=>{
  state=undo(state);
  $('error').hidden=true;
  clearHint();
  render();
  if ($('undo').disabled) focusCell();
});
load();
