(function(){
'use strict';
const ALL=window.QUESTIONS.map((q,i)=>({id:i+1,sec:q.s,q:q.q,o:q.o,a:q.a[0],g:q.g?1:0}));
ALL.forEach(q=>{const L=q.o.map(s=>s.length),m=Math.max(...L);q.long=!q.g&&L[q.a]===m&&L.filter(x=>x===m).length===1;q.logic=!q.g&&!q.long});
const SECS=[...new Set(ALL.map(q=>q.sec))];
const LS='batyrkhanova2.v2',app=document.getElementById('app');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let S=Object.assign({sec:'all',kind:'all',gap:2,order:'shuffle',sound:true,mistakes:[],best:0},JSON.parse(localStorage.getItem(LS)||'{}'));
const save=()=>localStorage.setItem(LS,JSON.stringify(S));
const pool=()=>ALL.filter(q=>(S.sec==='all'||q.sec===S.sec)&&(S.kind==='all'||(S.kind==='long'&&q.long)||(S.kind==='logic'&&q.logic)));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let G=null,AC=null;
/* sound */
function beep(seq){if(!S.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();let t=AC.currentTime;seq.forEach(([f,d,type])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.18,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02);t+=d*.8})}catch(e){}}
const sOK=()=>beep([[660,.11],[880,.16]]),sBAD=()=>beep([[220,.18,'sawtooth'],[165,.26,'sawtooth']]),sWIN=()=>beep([[523,.12],[659,.12],[784,.12],[1047,.28]]);
/* confetti */
function confetti(){if(reduce)return;const c=document.getElementById('fx'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
 const cols=['#34d399','#22d3ee','#fcd34d','#f472b6','#a78bfa','#fff'];
 const P=Array.from({length:150},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.5,w:6+Math.random()*7,h:9+Math.random()*9,vy:2+Math.random()*4,vx:-2+Math.random()*4,r:Math.random()*6,vr:-.2+Math.random()*.4,c:cols[Math.random()*6|0]}));
 let f=0;(function loop(){x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore()});if(++f<260)requestAnimationFrame(loop);else x.clearRect(0,0,c.width,c.height)})()}
/* menu */
function chip(g,v,label,sub){return `<button class="chip${S[g]===v?' on':''}" data-g="${g}" data-v="${v}">${label}${sub!=null?`<small>${sub}</small>`:''}</button>`}
function home(){
  G=null;
  const base=ALL.filter(q=>S.sec==='all'||q.sec===S.sec);
  const cnt=k=>base.filter(q=>k==='all'||(k==='long'&&q.long)||(k==='logic'&&q.logic)).length;
  const n=pool().length,mist=S.mistakes.filter(id=>ALL.some(q=>q.id===id)).length;
  app.innerHTML=`
  <div class="hero"><h1>Batyrkhanova 2</h1><p>Mobile Security · ${ALL.length} вопросов · ошибка вернётся через ${S.gap}</p></div>
  <div class="grid">
    <button class="glass sec${S.sec==='all'?' on':''}" data-g="sec" data-v="all"><b>Всё</b><span>${ALL.length} вопросов</span></button>
    ${SECS.map(s=>`<button class="glass sec${S.sec===s?' on':''}" data-g="sec" data-v="${s}"><b>${s}</b><span>${ALL.filter(q=>q.sec===s).length} вопросов</span></button>`).join('')}
  </div>
  <div class="glass panel"><h3>Какие вопросы</h3><div class="chips">${chip('kind','all','Все',cnt('all'))}${chip('kind','long','Самый длинный',cnt('long'))}${chip('kind','logic','Логика',cnt('logic'))}</div>
  <p class="note"><b>Самый длинный</b> — верный вариант единственный самый длинный. <b>Логика</b> — остальные, где длина не подсказывает. Вопросы с пометкой «варианты придуманы» (в источнике не было вариантов) есть только в режиме «Все».</p></div>
  <div class="glass panel"><h3>Повтор ошибки через</h3><div class="chips">${chip('gap',2,'2 вопроса')}${chip('gap',3,'3 вопроса')}</div>
  <h3 style="margin-top:14px">Порядок</h3><div class="chips">${chip('order','shuffle','Вперемешку')}${chip('order','seq','По порядку')}</div></div>
  <div class="btns"><button class="btn" id="play" ${n?'':'disabled'}>▶ Играть · ${n}</button><button class="btn glassy" id="study">📖 Учить</button><button class="btn glassy" id="mist" ${mist?'':'disabled'}>🔁 Ошибки · ${mist}</button></div>
  <p class="note" style="text-align:center">Рекорд: ${S.best}% · прогресс хранится в этом браузере</p>`;
  app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=b.dataset.g;S[g]=isNaN(b.dataset.v)?b.dataset.v:+b.dataset.v;save();home()});
  document.getElementById('play').onclick=()=>start(pool());
  document.getElementById('study').onclick=study;
  document.getElementById('mist').onclick=()=>start(ALL.filter(q=>S.mistakes.includes(q.id)),true);
}
function start(list,m){
  if(!list.length)return;
  AC&&AC.resume&&AC.resume();
  G={queue:(S.order==='shuffle'||m?shuffle(list):list.slice()).map(q=>({q,rep:false})),total:list.length,done:0,first:0,streak:0,best:0,pts:0,wrong:new Set()};
  render();
}
function topbar(){return `<div class="top"><button class="pill" id="quit" aria-label="Выход">✕</button><span class="pill">${G.done} / ${G.total}</span><span class="pill">🔥 ${G.streak}</span><span class="pill">⭐ ${G.pts}</span><span class="sp"></span><button class="pill" id="snd" aria-label="Звук">${S.sound?'🔊':'🔇'}</button></div><div class="pb"><i style="width:${Math.round(G.done/G.total*100)}%"></i></div>`}
function bindTop(){document.getElementById('quit').onclick=()=>{if(confirm('Выйти из игры?'))home()};document.getElementById('snd').onclick=e=>{S.sound=!S.sound;save();e.currentTarget.textContent=S.sound?'🔊':'🔇'}}
function render(){
  if(!G.queue.length)return result();
  const it=G.queue[0],q=it.q,order=shuffle(q.o.map((t,i)=>({t,i})));
  G.cur={it,order,answered:false};
  app.innerHTML=topbar()+`<div class="glass qcard"><div class="tag">${esc(q.sec)}${it.rep?'<em>🔁 повтор</em>':''}${q.g?'<em>варианты придуманы</em>':''}</div><div class="qt">${esc(q.q)}</div></div>
  <div class="opts" id="opts">${order.map((o,k)=>`<button class="tile" data-i="${o.i}"><span class="n">${k+1}</span><span>${esc(o.t)}</span></button>`).join('')}</div><div id="fb"></div>`;
  bindTop();
  app.querySelectorAll('.tile').forEach(b=>b.onclick=()=>answer(+b.dataset.i));
}
function answer(i){
  if(G.cur.answered)return;G.cur.answered=true;
  const q=G.cur.it.q,ok=i===q.a;
  document.getElementById('opts').classList.add('done');
  app.querySelectorAll('.tile').forEach(b=>{const v=+b.dataset.i;if(v===q.a)b.classList.add('ok');else if(v===i)b.classList.add('bad')});
  G.queue.shift();
  const fb=document.getElementById('fb');let msg;
  if(ok){
    G.streak++;G.best=Math.max(G.best,G.streak);const add=100+20*Math.min(G.streak,6);G.pts+=add;
    if(!G.wrong.has(q.id))G.first++;G.done++;S.mistakes=S.mistakes.filter(x=>x!==q.id);
    msg=`<div>Верно! +${add}</div>`;sOK();
  }else{
    G.streak=0;G.wrong.add(q.id);if(!S.mistakes.includes(q.id))S.mistakes.push(q.id);
    G.queue.splice(Math.min(S.gap,G.queue.length),0,{q,rep:true});
    msg=`<div>Неверно. Правильно: ${esc(q.o[q.a])}<small>Вопрос вернётся через ${S.gap}</small></div>`;sBAD();
  }
  save();
  fb.innerHTML=`<div class="fb ${ok?'ok':'no'}">${msg}<button class="btn" id="nx">${G.queue.length?'Дальше →':'Результат'}</button></div>`;
  const nx=document.getElementById('nx');nx.onclick=render;nx.focus({preventScroll:true});nx.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'});
  document.querySelector('.top .pill:nth-child(2)').textContent=G.done+' / '+G.total;
  document.querySelector('.top .pill:nth-child(3)').textContent='🔥 '+G.streak;
  document.querySelector('.top .pill:nth-child(4)').textContent='⭐ '+G.pts;
  document.querySelector('.pb i').style.width=Math.round(G.done/G.total*100)+'%';
}
function result(){
  const acc=Math.round(G.first/G.total*100);if(acc>S.best)S.best=acc;save();
  const hard=[...G.wrong].map(id=>ALL.find(q=>q.id===id));
  app.innerHTML=`<div class="glass res"><div class="tag">Квиз пройден</div><div class="big">${acc}%</div><p class="muted">с первой попытки: ${G.first} из ${G.total}</p>
  <div class="stats"><div class="glass stat"><b>${G.pts}</b><span>очки</span></div><div class="glass stat"><b>${G.best}</b><span>серия 🔥</span></div><div class="glass stat"><b>${hard.length}</b><span>ошибок</span></div></div>
  ${hard.length?`<h3 class="muted" style="text-align:left;font-size:12px;letter-spacing:.12em;text-transform:uppercase;margin-bottom:8px">Где ошибся</h3>`+hard.map(q=>`<div class="glass item"><div class="qt">${esc(q.q)}</div><ul><li class="c">${esc(q.o[q.a])}</li></ul></div>`).join(''):''}
  <div class="btns" style="grid-template-columns:1fr;margin-top:14px"><button class="btn" id="again">Ещё раз</button><button class="btn glassy" id="hm">На главную</button></div></div>`;
  document.getElementById('again').onclick=()=>start(pool());document.getElementById('hm').onclick=home;
  sWIN();confetti();
}
function study(){
  const list=pool();let hide=false,term='';
  const draw=()=>{const f=list.filter(q=>!term||(q.q+' '+q.o.join(' ')).toLowerCase().includes(term));
   document.getElementById('sl').innerHTML=f.map(q=>`<div class="glass item${hide?' hide':''}"><div class="tag">${esc(q.sec)}${q.long?'<em>самый длинный</em>':''}${q.g?'<em>варианты придуманы</em>':''}</div><div class="qt">${esc(q.q)}</div><ul>${q.o.map((t,i)=>`<li class="${i===q.a?'c':''}">${esc(t)}</li>`).join('')}</ul></div>`).join('')||'<p class="note" style="text-align:center">Ничего не найдено</p>';
   document.getElementById('cnt').textContent=f.length+' / '+list.length};
  app.innerHTML=`<div class="top"><button class="pill" id="bk">←</button><b>Учить</b><span class="sp"></span><span class="pill" id="cnt"></span></div><input type="search" id="se" placeholder="Поиск по вопросам и ответам…"><div class="chips" style="margin-bottom:12px"><button class="chip" id="hd">👁 Скрыть ответы</button></div><div id="sl"></div>`;
  document.getElementById('bk').onclick=home;
  document.getElementById('se').oninput=e=>{term=e.target.value.toLowerCase().trim();draw()};
  const hd=document.getElementById('hd');hd.onclick=()=>{hide=!hide;hd.classList.toggle('on',hide);hd.textContent=hide?'👁 Показать ответы':'👁 Скрыть ответы';draw()};
  draw();
}
document.addEventListener('keydown',e=>{
  if(!G||!G.cur)return;
  if(G.cur.answered){if(e.key==='Enter'||e.key===' '){e.preventDefault();render()}return}
  const k='1234'.indexOf(e.key);if(k>-1&&G.cur.order[k])answer(G.cur.order[k].i);
});
home();
})();
