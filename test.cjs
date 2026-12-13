const assert=require('node:assert/strict'),e=require('./dist/engine.js');
assert.deepEqual(e.coordinates(0),[0,8]);assert.deepEqual(e.coordinates(e.end),[6,0]);
for(let i=1;i<=e.end;i++){const [a,b]=e.coordinates(i-1),[c,d]=e.coordinates(i);assert.equal(Math.abs(a-c)+Math.abs(b-d),1)}
const at=(p,n)=>({...e.fresh(),pos:p===0?[n,0]:[0,n],turn:p});
assert.deepEqual(e.play(at(0,8),3).pos,[14,0]);
assert.deepEqual(e.play(at(0,16),3).pos,[17,0]);
assert.deepEqual(e.play(at(0,12),3).pos,[11,0]);
let s=e.play(e.fresh(),5);assert.deepEqual(s.skip,[true,false]);assert.equal(s.turn,1);
const both=e.play(s,5);assert.deepEqual(both.skip,[false,false]);assert.deepEqual(both.last.missed,[0,1]);assert.equal(both.turn,0);
s=e.play(s,2);assert.deepEqual(s.skip,[false,false]);assert.equal(s.turn,1);assert.deepEqual(s.last.missed,[0]);
s=e.play(s,2);assert.equal(s.turn,0);
assert.equal(e.play(at(1,e.end-1),6).winner,1);
for(let seed=1;seed<=100;seed++){let x=seed,p=e.fresh();for(let i=0;i<500&&p.winner===null;i++){x=(1664525*x+1013904223)>>>0;p=e.play(p,1+x%6);assert.ok(p.pos.every(t=>t>=0&&t<=e.end));}assert.notEqual(p.winner,null)}
console.log('PASS: board topology, four traps, consecutive missed turns, finish, 100 complete simulated games.');
