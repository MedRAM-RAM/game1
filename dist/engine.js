(function (root) {
  'use strict';
  const cols=9, rows=7, end=cols*rows-1;
  const traps=Object.freeze({
    5:'fire',11:'boost',15:'skull',19:'back',25:'boost',30:'fire',
    35:'back',40:'skull',44:'boost',49:'fire',54:'back',58:'skull'
  });
  function coordinates(i) {
    const row=Math.floor(i/cols), k=i%cols;
    return [row, row%2 ? k : cols-1-k];
  }
  const fresh=()=>({pos:[0,0],skip:[false,false],turn:0,winner:null,last:null});
  function play(state, roll) {
    if (!Number.isInteger(roll)||roll<1||roll>6) throw new RangeError('Die must be 1–6');
    if (state.winner!==null || state.skip[state.turn]) throw new Error('Not a playable turn');
    const p=state.turn, from=state.pos[p], landed=Math.min(end,from+roll);
    const effect=traps[landed]??null;
    const to=Math.max(0,Math.min(end,landed+({boost:3,back:-2,skull:-4}[effect]??0)));
    const pos=[...state.pos], skip=[...state.skip];
    pos[p]=to;
    if(effect==='fire') skip[p]=true;
    const winner=to===end?p:null;
    let turn=winner===null?1-p:p;
    const missed=[];
    while(winner===null && skip[turn]){
      missed.push(turn);skip[turn]=false;turn=1-turn;
    }
    return {pos,skip,turn,winner,last:{p,from,landed,to,roll,effect,missed}};
  }
  const engine={cols,rows,end,traps,coordinates,fresh,play};
  if(typeof module==='object'&&module.exports) module.exports=engine;
  else root.DiceRace=engine;
})(globalThis);
