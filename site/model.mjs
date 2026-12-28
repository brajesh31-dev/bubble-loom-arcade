export const SIZE=4;
export const CELLS=SIZE*SIZE;
export const LIMIT=(1<<CELLS)-1;
export const HISTORY_LIMIT=256;

function validIndex(i) {
  return Number.isInteger(i)&&i>=0&&i<CELLS;
}

export function validBoard(board) {
  return Number.isInteger(board)&&board>=0&&board<=LIMIT;
}

export function crossMask(index) {
  if (!validIndex(index)) throw new Error('Invalid bubble cell.');
  const row=Math.floor(index/SIZE),col=index%SIZE;
  let mask=0;
  for (const [r,c] of [[row,col],[row-1,col],[row+1,col],[row,col-1],[row,col+1]]) {
    if (r>=0&&r<SIZE&&c>=0&&c<SIZE) mask|=1<<(r*SIZE+c);
  }
  return mask;
}

const CROSSES=Array.from({length:CELLS},(_,i)=>crossMask(i));

export function popcount(mask) {
  if (!validBoard(mask)) throw new Error('Invalid bubble mask.');
  let count=0;
  while(mask) {
    count++;
    mask&=mask-1;
  }
  return count;
}

export function effect(moveMask) {
  if (!validBoard(moveMask)) throw new Error('Invalid move mask.');
  let board=0;
  for(let i=0;i<CELLS;i++) if(moveMask&(1<<i)) board^=CROSSES[i];
  return board;
}

export function fromMoves(moves) {
  if (!Array.isArray(moves)||moves.some(i=>!validIndex(i))) {
    throw new Error('Invalid move list.');
  }
  return moves.reduce((board,i)=>board^CROSSES[i],0);
}

export function validateCatalogue(data) {
  if (!data||!Array.isArray(data.levels)||data.levels.length!==3) {
    throw new Error('Invalid level catalogue.');
  }
  const ids=new Set();
  for (const level of data.levels) {
    if (!level||typeof level.id!=='string'||ids.has(level.id)||
        typeof level.name!=='string'||level.name.length>80||
        typeof level.description!=='string'||level.description.length>160||
        !validBoard(level.board)||level.board===0||
        !Array.isArray(level.generator)||!level.generator.length||
        level.generator.length>CELLS||new Set(level.generator).size!==level.generator.length||
        fromMoves(level.generator)!==level.board) {
      throw new Error('Invalid or non-generated level.');
    }
    ids.add(level.id);
  }
  return data.levels;
}

export function initialState(board) {
  if (!validBoard(board)) throw new Error('Invalid initial bubble mask.');
  return {board,moves:0,history:[]};
}

export function move(state,index) {
  if (!validIndex(index)) throw new Error('Invalid bubble cell.');
  if (!validBoard(state.board)) throw new Error('Invalid bubble state.');
  if (state.board===0) return state;
  return {
    board:state.board^CROSSES[index],
    moves:state.moves+1,
    history:[...state.history,state.board].slice(-HISTORY_LIMIT)
  };
}

export function undo(state) {
  if (!state.history.length) return state;
  return {board:state.history.at(-1),moves:state.moves-1,history:state.history.slice(0,-1)};
}

let cachedBest=null;

function solver() {
  if (cachedBest) return cachedBest;
  const effects=new Uint16Array(LIMIT+1);
  const weights=new Uint8Array(LIMIT+1);
  const best=new Int32Array(LIMIT+1);
  best.fill(-1);
  best[0]=0;
  for(let mask=1;mask<=LIMIT;mask++) {
    const previous=mask&(mask-1);
    const least=mask^previous;
    const index=31-Math.clz32(least);
    effects[mask]=effects[previous]^CROSSES[index];
    weights[mask]=weights[previous]+1;
    const board=effects[mask];
    const known=best[board];
    if (known<0||weights[mask]<weights[known]) best[board]=mask;
  }
  cachedBest=best;
  return best;
}

export function findSolution(board) {
  if (!validBoard(board)) throw new Error('Invalid bubble mask.');
  const mask=solver()[board];
  if (mask<0) return null;
  const count=popcount(mask);
  const next=count?31-Math.clz32(mask&-mask):null;
  return {mask,count,next};
}

export function nextCell(index,key,control=false) {
  if (!validIndex(index)) throw new Error('Invalid focus cell.');
  const row=Math.floor(index/SIZE),col=index%SIZE;
  if (key==='ArrowLeft') return row*SIZE+Math.max(0,col-1);
  if (key==='ArrowRight') return row*SIZE+Math.min(SIZE-1,col+1);
  if (key==='ArrowUp') return Math.max(0,row-1)*SIZE+col;
  if (key==='ArrowDown') return Math.min(SIZE-1,row+1)*SIZE+col;
  if (key==='Home') return control?0:row*SIZE;
  if (key==='End') return control?CELLS-1:row*SIZE+SIZE-1;
  return index;
}
