'use strict';
const E=window.DiceRace, $=s=>document.querySelector(s);
const svg=(paths,box='0 0 32 32')=>'<svg viewBox="'+box+'" aria-hidden="true" focusable="false">'+paths+'</svg>';
const pawn=()=>svg('<path d="M15 16c0 4-2 7-6 9-2 1-3 2-3 5h20c0-3-1-4-3-5-4-2-6-5-6-9z" fill="var(--shade)" stroke="var(--edge)" stroke-width="2" stroke-linejoin="round"/><path d="M14 18c0 4-2 7-5 9h12c-3-2-5-5-5-9z" fill="var(--light)"/><circle cx="16" cy="10" r="7" fill="var(--light)" stroke="var(--edge)" stroke-width="2"/><path d="M12 9c0-2 2-4 4-4" stroke="#fff" stroke-opacity=".65" stroke-width="2" stroke-linecap="round"/><path d="M6.5 27.5h19" stroke="var(--edge)" stroke-width="1.25"/>');
const icons={
  fire:svg('<path d="M17 2c3 6-1 8 2 11 1-2 3-3 4-6 4 5 6 9 5 14-1 5-5 9-12 9S4 26 4 20c0-4 2-8 5-11-1 5 1 6 3 6-1-5 4-7 5-13z" fill="#f05f2b" stroke="#8d2819" stroke-width="1.7" stroke-linejoin="round"/><path d="M17 14c3 5 6 7 5 10-1 3-3 4-6 4-4 0-6-2-6-5 0-3 3-4 4-7 0 2 1 3 2 3z" fill="#ffd769"/>'),
  skull:svg('<path d="M16 3C8 3 4 8 4 15c0 5 3 8 7 9v4h10v-4c4-1 7-4 7-9 0-7-4-12-12-12z" fill="#fff0d1" stroke="#312436" stroke-width="2" stroke-linejoin="round"/><circle cx="11" cy="15" r="3.2" fill="#312436"/><circle cx="21" cy="15" r="3.2" fill="#312436"/><path d="m16 18-2 4h4zM14 25v3m4-3v3" fill="#312436" stroke="#312436" stroke-width="1.3" stroke-linecap="round"/>'),
  flag:svg('<path d="M6 29V4" stroke="#33271b" stroke-width="2.6" stroke-linecap="round"/><path d="M7 4h20v16H7z" fill="#fff4d8" stroke="#33271b" stroke-width="1.4" stroke-linejoin="round"/><path d="M7 4h5v5H7zm10 0h5v5h-5zm-5 5h5v5h-5zm10 0h5v5h-5zM7 14h5v6H7zm10 0h5v6h-5z" fill="#33271b"/>')
};
document.querySelectorAll('.symbol').forEach(x=>x.innerHTML=icons[x.classList.contains('fire')?'fire':'skull']);
document.querySelectorAll('.avatar').forEach(x=>x.innerHTML=pawn());
const board=$('#board'), cells=[];
for(let row=0;row<E.rows;row++){
  const track=document.createElement('div');track.className='track';
  for(let col=0;col<E.cols;col++){
    const idx=row*E.cols+(row%2?col:E.cols-1-col);
    const type=idx===0?'start':idx===E.end?'finish':E.traps[idx];
    const tile=document.createElement('div');tile.className='tile'+(type?' '+type:'');
    const marker={start:'<span class="endpoint" dir="rtl">بداية</span>',finish:'<span class="flag">'+icons.flag+'</span>',boost:'+3',back:'−2',fire:'<span class="symbol">'+icons.fire+'</span>',skull:'<span class="symbol">'+icons.skull+'</span>'};
    tile.innerHTML=marker[type]??'';track.append(tile);cells[idx]=tile;
  }
  board.append(track);
}
const key='dice-race-arcade-v1', roll=$('#roll'), die=$('#die'), reset=$('#reset'), replay=$('#restart');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const timing={throw:1210,step:192,bonusStep:228,settle:280,effect:1100,after:260};
let state=E.fresh(), busy=false, touched=[];
try{
 const saved=JSON.parse(localStorage.getItem(key));
 if(saved&&saved.pos.length===2&&saved.pos.every(x=>Number.isInteger(x)&&x>=0&&x<=E.end)&&
 Array.isArray(saved.skip)&&saved.skip.length===2&&saved.skip.every(x=>typeof x==='boolean')&&
 [0,1].includes(saved.turn)&&[null,0,1].includes(saved.winner)&&!saved.skip[saved.turn]) state=saved;
}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
const pips=[[13,13],[6,6,20,20],[6,6,13,13,20,20],[6,6,20,6,6,20,20,20],[6,6,20,6,13,13,6,20,20,20],[6,6,20,6,6,13,20,13,6,20,20,20]];
const angles=[[0,0],[0,-90],[90,0],[-90,0],[0,90],[0,180]];
const cube=die.querySelector('.die-cube'), flight=die.querySelector('.die-flight'), shadow=die.querySelector('.die-shadow');
const angle=(x,y)=>'rotateX('+x+'deg) rotateY('+y+'deg)';
for(let n=1;n<=6;n++){
  const face=document.createElement('span');face.className='die-face face'+n;
  let dots='';for(let i=0;i<pips[n-1].length;i+=2)dots+='<circle cx="'+pips[n-1][i]+'" cy="'+pips[n-1][i+1]+'" r="2.15" fill="#292025"/>';
  face.innerHTML=svg(dots,'0 0 26 26');cube.append(face);
}
function drawDie(n){
  const [x,y]=angles[(n||1)-1];
  cube.style.transform=angle(x,y);
  die.classList.toggle('awaiting',!n);
  die.setAttribute('aria-label',n?'النرد: '+n:'النرد مازال ما ترماش');
}
async function throwDie(n,previous){
  if(motion.matches||typeof cube.animate!=='function'){drawDie(n);await sleep(440);return;}
  drawDie(previous||1);
  die.classList.add('in-flight');
  const [x,y]=angles[(previous||1)-1], [u,v]=angles[n-1];
  const toss=flight.animate([
    {transform:'translate(0,0) scale(1)',offset:0},
    {transform:'translate(7px,4px) scale(.88)',offset:.12,easing:'cubic-bezier(.15,.55,.35,1)'},
    {transform:'translate(-42px,-64px) scale(1.28)',offset:.43,easing:'cubic-bezier(.6,0,.9,.5)'},
    {transform:'translate(-16px,0) scale(1.05,.86)',offset:.73,easing:'ease-out'},
    {transform:'translate(-6px,-13px) scale(.98,1.07)',offset:.85,easing:'ease-in'},
    {transform:'translate(0,0) scale(1)',offset:1}
  ],{duration:timing.throw});
  const spin=cube.animate([
    {transform:angle(x,y),offset:0},{transform:angle(x-14,y+19),offset:.12},
    {transform:angle(u+420,v-430),offset:.64},{transform:angle(u+728,v-718),offset:.85},
    {transform:angle(u+720,v-720),offset:1}
  ],{duration:timing.throw,easing:'cubic-bezier(.2,.65,.5,1)'});
  const shade=shadow.animate([{opacity:.62},{opacity:.28,offset:.42},{opacity:.76,offset:.72},{opacity:.55}],{duration:timing.throw});
  try{await Promise.all([toss.finished,spin.finished,shade.finished]);}
  finally{die.classList.remove('in-flight');drawDie(n);}
}
function pawns(pos,highlight=-1){
  const tokens=[];
  for(const n of touched){cells[n].classList.remove('occupied','shared','last');cells[n].querySelectorAll('.pawn').forEach(x=>x.remove())}
  touched=[...new Set([...pos,...(highlight>=0?[highlight]:[])])];
  pos.forEach((at,p)=>{
    const tile=cells[at];tile.classList.add('occupied');if(pos[0]===pos[1])tile.classList.add('shared');
    const token=document.createElement('span');token.className='pawn p'+p;token.innerHTML=pawn();tile.append(token);tokens[p]=token;
  });
  if(highlight>=0)cells[highlight].classList.add('last');
  return tokens;
}
const effects={fire:'العافية: الدور الجاي ضايع.',skull:'الجمجمة: رجعتي 4 مربعات.',boost:'زيد 3 مربعات!',back:'رجعتي جوج مربعات.'};
function render(){
 const last=state.last;
 pawns(state.pos,last?.landed??-1);drawDie(last?.roll);
 for(let p=0;p<2;p++){
  const el=$('#player'+p),active=state.turn===p&&state.winner===null,won=state.winner===p;
  el.classList.toggle('active',active);el.classList.toggle('winner',won);
  el.querySelector('.turn').textContent=won?'ربح!':'دورك';
  $('#progress'+p).textContent=won?'وصل للراية':state.skip[p]?'الدور الجاي ضايع':state.pos[p]?'مربع '+(state.pos[p]+1):'فالبداية';
 }
 const notice=$('#notice');
 notice.textContent=state.winner!==null?'🏁 اللاعب '+(state.winner+1)+' ربح السباق!'
 : (last?.effect?effects[last.effect]+' ':'')+(Array.isArray(last?.missed)?last.missed.map(p=>'تفوت دور اللاعب '+(p+1)+'. ').join(''):'')+'دور اللاعب '+(state.turn+1)+'.';
 roll.textContent=state.winner!==null?'جولة جديدة':'رمي النرد';
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const random=()=>1+Math.floor(Math.random()*6);
const fx=$('#fx'), fxTitle=$('#fxTitle'), fxDetail=$('#fxDetail'), fxIcon=$('#fxIcon');
const effectCards={fire:['العافية','غادي يفوتك الدور الجاي'],skull:['الجمجمة','رجوع 4 مربعات'],back:['فخ الرجوع','رجوع جوج مربعات'],boost:['دفعة لقدّام','زيد 3 مربعات']};
function clear(){state=E.fresh();persist();render()}
async function travel(pos,p,to,ms,kind){
  if(motion.matches){pos[p]=to;pawns(pos);return;}
  while(pos[p]!==to){
    const from=pos[p],target=from+Math.sign(to-from);
    const a=cells[from].getBoundingClientRect(), b=cells[target].getBoundingClientRect();
    pos[p]=target;
    const token=pawns(pos)[p], dx=a.left-b.left,dy=a.top-b.top;
    if(typeof token.animate==='function'){
      const height=kind==='boost'?13:8;
      const movement=token.animate([
        {transform:'translate('+dx+'px,'+dy+'px) scale(.98)'},
        {transform:'translate('+(dx*.48)+'px,'+(dy*.48-height)+'px) scale(1.08)',offset:.52},
        {transform:'translate(0,0) scale(1)'}
      ],{duration:ms,easing:'cubic-bezier(.2,.05,.28,1)'});
      await movement.finished;
    }else await sleep(ms);
  }
}
async function showEffect(m,pos){
  const tile=cells[m.landed], type=m.effect;
  const [title,detail]=effectCards[type];
  fx.dataset.kind=type;fxTitle.textContent=title;fxDetail.textContent=detail;
  fxIcon.innerHTML=icons[type]??'<b dir="ltr">'+(type==='boost'?'+3':'−2')+'</b>';
  $('#notice').textContent='اللاعب '+(m.p+1)+': '+effects[type];
  tile.dataset.effect=type;
  fx.hidden=false;
  try{
    await sleep(motion.matches?900:timing.effect);
    fx.hidden=true;
    if(m.to!==m.landed){await travel(pos,m.p,m.to,timing.bonusStep,type);await sleep(timing.after);}
  }finally{fx.hidden=true;delete tile.dataset.effect;}
}
roll.addEventListener('click',async()=>{
 if(busy)return;
 if(state.winner!==null){clear();return;}
 busy=true;roll.disabled=reset.disabled=true;
 const n=random(),next=E.play(state,n),m=next.last;
 $('#notice').textContent='اللاعب '+(m.p+1)+' كيرمي النرد…';
 try{
  await throwDie(n,state.last?.roll);
  $('#notice').textContent='اللاعب '+(m.p+1)+' جاب '+n+' فالنرد.';
  await sleep(motion.matches?180:timing.settle);
  const pos=[...state.pos];
  await travel(pos,m.p,m.landed,timing.step,null);
  if(m.effect)await showEffect(m,pos);
 }finally{state=next;persist();render();busy=false;roll.disabled=reset.disabled=false;}
});
$('#help').addEventListener('click',()=>$('#rules').showModal());
reset.addEventListener('click',()=>{replay.returnValue='';replay.showModal()});
replay.addEventListener('close',()=>{if(replay.returnValue==='reset')clear()});
render();
