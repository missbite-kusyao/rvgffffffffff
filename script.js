const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],fx=$('#fx'),B=document.body;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const store=(k,v)=>{try{if(v===undefined)return localStorage[k];localStorage[k]=v}catch(e){}};
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');

function spawn(ch,x,y,cls,dx,dy){const e=document.createElement('span');e.textContent=ch;e.style.cssText=`left:${x}px;top:${y}px;font-size:${rnd(14,28)}px;--x:${dx||0}px;--y:${dy||-40}px`;if(cls)e.className=cls;fx.append(e);e.onanimationend=()=>e.remove()}
function burst(x,y,n=10){if(calm)return;for(let i=0;i<n;i++){const a=rnd(0,6.28),d=rnd(40,110);spawn(pick(['💖','🎀','✨','🍓','♡','🌸']),x,y,'',Math.cos(a)*d,Math.sin(a)*d)}}
function rain(){if(calm)return;for(let i=0;i<40;i++)setTimeout(()=>spawn(pick(['💖','🎀','🍓','💗','🖤','🐶']),rnd(0,innerWidth),0,'fall'),i*70)}
function toast(t){const e=document.createElement('div');e.className='toast';e.textContent=t;B.append(e);setTimeout(()=>e.remove(),2200)}

let last=0;
addEventListener('pointermove',e=>{if(calm||e.pointerType==='touch')return;const n=Date.now();if(n-last<60)return;last=n;spawn(pick(['✦','♡','✿','✧']),e.clientX,e.clientY,'',rnd(-20,20),rnd(20,50))});
addEventListener('pointerdown',e=>burst(e.clientX,e.clientY,6));

/* теми */
const tb=$('#theme');
function setTheme(t){B.dataset.theme=t;tb.textContent=t==='kawaii'?'🖤 Jirai':'🎀 Kawaii';store('theme',t)}
tb.onclick=()=>{setTheme(B.dataset.theme==='kawaii'?'jirai':'kawaii');toast(B.dataset.theme==='jirai'?'Jirai режим: чорне і рожеве 🖤':'Kawaii режим: пастель 🎀')};
if(store('theme'))setTheme(store('theme'));
let tc=0;$('#title').onclick=()=>{if(++tc>=5){tc=0;rain();toast('Секрет знайдено! 💖')}};
$('#rain').onclick=rain;

/* песик */
const lines=['Гав!','Ще, ще!','Мур… тобто гав','Ти найкраща(-ий)!','Танцюємо?','Я червонію 🍓','Давай під музику!','Хвіст працює!'];
let c=+store('pets')||0;const cnt=$('#cnt'),lvl=$('#lvl'),bub=$('#bubble');
const show=()=>{cnt.textContent=c;lvl.textContent=1+Math.floor(c/10)};show();
$('#pup').onclick=e=>{c++;show();store('pets',c);bub.textContent=c%10===0?'Новий рівень милоти! 🎀':pick(lines);const r=e.currentTarget.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/3,c%10===0?24:8);if(c%10===0)rain()};

/* відтворення: тільки одне, крім синхронного режиму */
const media=[...$$('video'),...$$('audio')];let sync=false;
const playing=()=>media.some(m=>!m.paused&&!m.ended);
media.forEach(m=>{
  m.addEventListener('play',()=>{B.classList.add('party');if(m.tagName==='AUDIO')sync=false;if(!sync)media.forEach(o=>o!==m&&o.pause())});
  m.addEventListener('pause',()=>{if(sync)media.filter(o=>o.tagName==='VIDEO'&&o!==m).forEach(o=>o.pause());setTimeout(()=>{if(!playing())B.classList.remove('party')},50)});
});
const vd=$('#vd'),vc=$('#vc');
$('#sync').onclick=()=>{media.forEach(m=>m.pause());sync=true;vd.currentTime=0;vc.currentTime=0;vd.play();vc.play();toast('Обидва відео грають разом 💞');vd.scrollIntoView({behavior:'smooth',block:'center'})};
vd.addEventListener('ended',()=>sync=false);
$$('.polas button').forEach(b=>b.onclick=()=>{sync=false;vd.currentTime=+b.dataset.t;vd.play();vd.scrollIntoView({behavior:'smooth',block:'center'});burst(innerWidth/2,innerHeight/2,12)});

/* плеєр */
const au=$$('audio'),eq=$('#eq'),pl=$('#play'),sk=$('#seek'),tm=$('#time');let cur=au[0];
for(let i=0;i<16;i++)eq.append(document.createElement('i'));
setInterval(()=>{[...eq.children].forEach(b=>b.style.height=(!cur.paused&&!cur.ended?rnd(12,100):6)+'%')},130);
const ui=()=>pl.textContent=cur.paused?'▶':'⏸';
au.forEach(a=>{a.volume=.8;a.addEventListener('play',ui);a.addEventListener('pause',ui);a.addEventListener('timeupdate',()=>{if(a!==cur)return;sk.value=a.duration?a.currentTime/a.duration*100:0;tm.textContent=fmt(a.currentTime)+' / '+fmt(a.duration||0)})});
pl.onclick=()=>cur.paused?cur.play():cur.pause();
sk.oninput=()=>{if(cur.duration)cur.currentTime=sk.value/100*cur.duration};
$('#vol').oninput=e=>au.forEach(a=>a.volume=e.target.value);
$$('.tracks .btn').forEach(b=>b.onclick=()=>{const was=!cur.paused;cur.pause();cur=au[+b.dataset.i];$$('.tracks .btn').forEach(x=>x.classList.toggle('on',x===b));tm.textContent='0:00';sk.value=0;ui();if(was)cur.play()});

/* бітпад */
let ctx;const keys='asdfghjk',notes=[523,587,659,784,880,1047,1175,1319],cols=['#ff6fae','#b9a2ff','#6fd3b4','#ffa3c9','#8fb2ff','#ff8a8a','#c9a3ff','#ff9ad1'],em=['🍓','🎀','🌸','💖','🐶','⭐','🦋','🍰'];
function tone(f){ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.25,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.5);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.5)}
const padsEl=$('#pads');
notes.forEach((f,i)=>{const b=document.createElement('button');b.className='pad';b.type='button';b.style.setProperty('--c',cols[i]);b.textContent=em[i];b.setAttribute('aria-label','Нота '+keys[i].toUpperCase());b.onpointerdown=()=>hit(i);padsEl.append(b)});
function hit(i){tone(notes[i]);const b=padsEl.children[i],r=b.getBoundingClientRect();b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),120);burst(r.left+r.width/2,r.top+r.height/2,5)}
addEventListener('keydown',e=>{const i=keys.indexOf(e.key.toLowerCase());if(i>-1&&!e.repeat&&!/INPUT/.test(e.target.tagName))hit(i)});

/* стікери */
const board=$('#board'),stk=$('#stk'),set=['🎀','🍓','🐶','💖','🦋','🌸','🖤','⭐','🍰','🧸'];
set.forEach(s=>{const b=document.createElement('button');b.className='btn';b.type='button';b.textContent=s;b.onclick=()=>add(s);stk.append(b)});
function add(s){const e=document.createElement('span');e.className='stk';e.textContent=s;e.style.left=rnd(10,board.clientWidth-60)+'px';e.style.top=rnd(10,board.clientHeight-60)+'px';e.style.transform=`rotate(${rnd(-20,20)}deg)`;let dx,dy;
e.onpointerdown=ev=>{e.setPointerCapture(ev.pointerId);dx=ev.clientX-e.offsetLeft;dy=ev.clientY-e.offsetTop;e.style.cursor='grabbing'};
e.onpointermove=ev=>{if(!e.hasPointerCapture(ev.pointerId))return;e.style.left=Math.max(0,Math.min(board.clientWidth-44,ev.clientX-dx))+'px';e.style.top=Math.max(0,Math.min(board.clientHeight-44,ev.clientY-dy))+'px'};
e.onpointerup=()=>e.style.cursor='grab';e.ondblclick=()=>e.remove();board.append(e)}
$('#clr').onclick=()=>board.replaceChildren();
