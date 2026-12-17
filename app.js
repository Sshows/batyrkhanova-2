(function(){
'use strict';
const PLAIN=!!window.PLAIN; // /simple: no translations or associations, moves on by itself
const WAIT=5000; // ms to read the answer before /simple moves on
const GAP=2; // a missed question comes back after this many other questions
const ALL=window.QUESTIONS.map(q=>({id:q.i,sec:q.s,q:q.q,r:q.r,o:q.o,p:q.p,a:q.a,g:q.g,v:q.v,m:q.m}));
ALL.forEach(q=>{const L=q.o.map(s=>s.length),m=Math.max(...L);q.long=!q.g&&L[q.a]===m&&L.filter(x=>x===m).length===1;q.logic=!q.g&&!q.long});
const LS=PLAIN?'batyrkhanova2.plain':'batyrkhanova2.v2',app=document.getElementById('app'),$=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tag=q=>q.v?' <span class="tag v">✓ 100%</span>':q.g?' <span class="tag g">варианты примерные</span>':' <span class="tag t">✓ по лекции</span>';
// the plain quiz shows no section or answer-source label, only the repeat mark
const meta=(q,rep)=>{const t=PLAIN?(rep?'<b>повтор ошибки</b>':''):q.sec+(rep?' · <b>повтор ошибки</b>':'')+tag(q);return t&&`<span class="meta">${t}</span>`};
const ru=q=>PLAIN?'':`<span class="ru" lang="ru">${esc(q.r)}</span>`;
const sub=t=>t&&!PLAIN?`<small class="tr" lang="ru">${esc(t)}</small>`:'';
const assoc=q=>PLAIN?'':`<div class="as"><strong>Ассоциация</strong>${esc(q.m).replace(/\*\*(.+?)\*\*/g,'<mark>$1</mark>')}</div>`;
let saved={};try{saved=JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){}
const S=Object.assign({sec:'all',src:'all',kind:'all',games:{},decks:{},order:'shuffle',sound:true,mistakes:[],best:0,view:'cards'},saved);
S.mistakes=S.mistakes.filter(id=>ALL.some(q=>q.id===id));
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}};
const inSec=q=>S.sec==='all'||q.sec===S.sec,inKind=(q,k)=>k==='all'||q[k];
const srcOf=q=>q.v?'v':q.g?'g':'t',inSrc=q=>PLAIN||S.src==='all'||srcOf(q)===S.src;
const pool=()=>ALL.filter(q=>inSec(q)&&inSrc(q)&&inKind(q,S.kind));
// the main quiz keeps one unfinished game and one card deck per selection, so leaving loses nothing
const byId=id=>ALL.find(q=>q.id===id),keyNow=()=>PLAIN?null:[S.sec,S.src,S.kind].join('|');
const keepGame=()=>{if(G&&G.key)S.games[G.key]={list:G.list.map(q=>q.id),queue:G.queue.map(x=>[x.q.id,x.rep?1:0]),total:G.total,done:G.done,first:G.first,streak:G.streak,best:G.best,wrong:[...G.wrong]};save()};
const keepDeck=()=>{if(C&&C.key)S.decks[C.key]={q:C.q.map(q=>q.id),total:C.total,known:C.known};save()};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const ordered=l=>S.order==='shuffle'?shuffle(l):l.slice();
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let G=null,C=null,AC=null;

function beep(seq){if(!S.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();let t=AC.currentTime;seq.forEach(([f,d])=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.15,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02);t+=d*.8})}catch(e){}}
function confetti(){if(reduce)return;const c=$('fx'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
 const cols=['#ffd166','#12a150','#2d70ae','#c43f62','#fff'];
 const P=Array.from({length:130},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.5,w:6+Math.random()*7,h:9+Math.random()*9,vy:2+Math.random()*4,vx:-2+Math.random()*4,r:Math.random()*6,vr:-.2+Math.random()*.4,c:cols[Math.random()*5|0]}));
 let f=0;(function loop(){x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore()});if(++f<240&&!G?.cur)requestAnimationFrame(loop);else x.clearRect(0,0,c.width,c.height)})()}

const seg=(g,items)=>`<div class="seg n${items.length}">${items.map(([v,l,n])=>`<button data-g="${g}" data-v="${v}" aria-pressed="${S[g]===v}" ${n===0?'disabled':''} class="${S[g]===v?'on':''}">${l}${n!=null?`<small>${n}</small>`:''}</button>`).join('')}</div>`;
const bindSeg=cb=>app.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{S[b.dataset.g]=b.dataset.v;save();cb()});

function home(){
  G=C=null;
  if(!pool().length)S.kind='all';
  if(!pool().length)S.src='all';
  const key=keyNow(),old=key&&S.games[key],sec=ALL.filter(inSec),ns=k=>sec.filter(q=>k==='all'||srcOf(q)===k).length;
  const base=sec.filter(inSrc),cnt=k=>base.filter(q=>inKind(q,k)).length,n=pool().length,m=S.mistakes.length;
  const why={all:'Все вопросы раздела.',long:'Верный ответ здесь всегда самый длинный из четырёх.',logic:'Длина не подсказывает, нужно знать ответ.'}[S.kind];
  app.innerHTML=`<div class="wrap">
  <div class="hero"><h1>Batyrkhanova 2</h1><p>Безопасность мобильных технологий</p></div>
  <div class="lab">Раздел</div>${seg('sec',[['all','Всё',ALL.length],...['РК-1','РК-2'].map(s=>[s,s,ALL.filter(q=>q.sec===s).length])])}
  ${PLAIN?'':`<div class="lab">Что учить</div>${seg('src',[['all','Все',ns('all')],['v','✓ 100%',ns('v')],['t','По лекции',ns('t')],['g','Примерные',ns('g')]])}`}
  <div class="lab">Вопросы</div>${seg('kind',[['all','Все',cnt('all')],['long','Самый длинный',cnt('long')],['logic','Логика',cnt('logic')]])}
  <p class="note">${S.src==='g'&&!PLAIN?'Здесь учи смысл: на РК ответ может быть написан другими словами.':why}</p>
  <div class="lab">Порядок</div>${seg('order',[['shuffle','Вперемешку'],['seq','По порядку']])}
  <div class="stack">${old?`<button class="btn go" id="cont">Продолжить: ${old.done} из ${old.total}</button><button class="btn" id="play">Начать заново, ${n} вопр.</button>`:`<button class="btn go" id="play" ${n?'':'disabled'}>Начать, ${n} вопр.</button>`}
  <div class="two"><button class="btn" id="study" ${n?'':'disabled'}>Учить</button><button class="btn" id="mist" ${m?'':'disabled'}>Ошибки: ${m}</button></div></div>
  <p class="note">Ошибка возвращается через ${GAP} вопроса. ${PLAIN?'Следующий вопрос откроется сам через '+WAIT/1000+' секунд. Чтобы не ждать, нажми на экран.':'После каждого ответа есть ассоциация, чтобы его запомнить. Можно выйти в любой момент, место сохранится.'}${S.best?` Рекорд: ${S.best}%.`:''}</p>
  ${PLAIN?'':`<div class="leg"><p><b>Все ${ALL.length} вопроса настоящие, учи все.</b> Метка говорит только про варианты ответа:</p><p><span class="tag v">✓ 100%</span> варианты как в тесте, ответ подтверждён в Platonus (${ALL.filter(q=>q.v).length})</p><p><span class="tag t">✓ по лекции</span> варианты как в тесте, ответ подтверждён лекцией (${ALL.filter(q=>!q.v&&!q.g).length})</p><p><span class="tag g">варианты примерные</span> ответ сверен с лекциями, а на РК он может быть написан другими словами. Учи смысл (${ALL.filter(q=>q.g).length})</p></div>`}</div>`;
  bindSeg(home);
  $('play').onclick=()=>{if(!old||!old.done||confirm(`Начать заново? Пройдено ${old.done} из ${old.total}, это сбросится.`))start(pool(),key)};
  if(old)$('cont').onclick=()=>resume(key);
  $('study').onclick=study;
  $('mist').onclick=()=>start(ALL.filter(q=>S.mistakes.includes(q.id)));
  scrollTo(0,0);
}

function start(list,key){
  if(!list.length)return;
  G={key,list,queue:ordered(list).map(q=>({q,rep:false})),total:list.length,done:0,first:0,streak:0,best:0,wrong:new Set()};
  keepGame();render();
}
function resume(key){
  const o=S.games[key],ok=id=>byId(id);
  G={key,list:o.list.map(byId).filter(Boolean),queue:o.queue.filter(x=>ok(x[0])).map(([id,rep])=>({q:byId(id),rep:!!rep})),total:o.total,done:o.done,first:o.first,streak:o.streak,best:o.best,wrong:new Set(o.wrong)};
  render();
}
function render(){
  if(!G.queue.length)return result();
  const it=G.queue[0],q=it.q,order=shuffle(q.o.map((t,i)=>({t,i,p:q.p&&q.p[i]})));
  G.cur={it,order,answered:false};
  app.innerHTML=`<div class="game">
  <div class="top"><button class="ib" id="quit" aria-label="Выйти">✕</button><div class="pb"><i style="width:${G.done/G.total*100}%"></i></div><span class="num" id="cnt">${G.done}/${G.total}</span><span class="num" id="str">🔥 ${G.streak}</span><button class="ib" id="snd" aria-label="Звук">${S.sound?'🔊':'🔇'}</button></div>
  <div class="qbox">${meta(q,it.rep)}<div class="qt">${esc(q.q)}</div>${ru(q)}</div>
  <div class="opts" id="opts">${order.map((o,k)=>`<button class="tile" data-i="${o.i}"><span class="n">${k+1}</span><span class="tx">${esc(o.t)}${sub(o.p)}</span></button>`).join('')}</div>
  <div id="fb" style="display:contents" aria-live="polite"></div></div>`;
  $('quit').onclick=()=>{if(!PLAIN||!G.done||confirm('Выйти? Прогресс этой игры сбросится.'))home()};
  $('snd').onclick=e=>{S.sound=!S.sound;save();e.currentTarget.textContent=S.sound?'🔊':'🔇'};
  app.querySelectorAll('.tile').forEach(b=>b.onclick=()=>answer(+b.dataset.i));
  scrollTo(0,0);
}
function answer(i){
  if(G.cur.answered)return;G.cur.answered=true;
  const q=G.cur.it.q,ok=i===q.a;
  $('opts').classList.add('done');
  app.querySelectorAll('.tile').forEach(b=>{const v=+b.dataset.i;if(v===q.a)b.classList.add('ok');else if(v===i)b.classList.add('bad')});
  G.queue.shift();
  if(ok){
    G.streak++;G.best=Math.max(G.best,G.streak);G.done++;
    if(!G.wrong.has(q.id))G.first++;
    S.mistakes=S.mistakes.filter(x=>x!==q.id);beep([[660,.11],[880,.16]]);
  }else{
    G.streak=0;G.wrong.add(q.id);if(!S.mistakes.includes(q.id))S.mistakes.push(q.id);
    G.queue.splice(Math.min(GAP,G.queue.length),0,{q,rep:true});beep([[220,.18],[165,.26]]);
  }
  keepGame();
  $('cnt').textContent=G.done+'/'+G.total;$('str').textContent='🔥 '+G.streak;
  app.querySelector('.pb i').style.width=G.done/G.total*100+'%';
  if(PLAIN){const c=G.cur,go=()=>{if(G&&G.cur===c)render()};setTimeout(go,WAIT);
    // tap skips the wait; armed late so the answering tap itself does not count
    setTimeout(()=>{if(G&&G.cur===c)app.querySelector('.game').onclick=e=>{if(!e.target.closest('.top'))go()}},350);return}
  $('fb').innerHTML=`<div class="sheet"><div class="verdict ${ok?'ok':'no'}">${ok?'Правильно!':`Неверно. <span>Ответ: ${esc(q.o[q.a])}</span>`}</div>${assoc(q)}<button class="btn ${ok?'go':'no'}" id="nx">${G.queue.length?'Дальше':'Результат'}</button></div>`;
  $('nx').onclick=render;$('nx').focus({preventScroll:true});
}
function result(){
  const acc=Math.round(G.first/G.total*100),list=G.list,key=G.key;if(acc>S.best)S.best=acc;if(key)delete S.games[key];save();
  const hard=ALL.filter(q=>G.wrong.has(q.id));G.cur=null;
  app.innerHTML=`<div class="wrap res"><div class="big">${acc}%</div><p>${G.first} из ${G.total} с первой попытки, лучшая серия ${G.best}</p>
  <div class="stack"><button class="btn go" id="again">Ещё раз</button>${hard.length?`<button class="btn no" id="fix">Повторить ошибки: ${hard.length}</button>`:''}<button class="btn" id="hm">На главную</button></div>
  ${hard.length?`<div class="lab" style="text-align:left">Где были ошибки</div>`+hard.map(q=>`<div class="item"><div class="qt">${esc(q.q)}</div>${ru(q)}<ul><li class="c">${esc(q.o[q.a])}${sub(q.p&&q.p[q.a])}</li></ul>${assoc(q)}</div>`).join(''):''}</div>`;
  $('again').onclick=()=>start(list,key);$('hm').onclick=home;if($('fix'))$('fix').onclick=()=>start(hard);
  beep([[523,.12],[659,.12],[784,.12],[1047,.28]]);confetti();scrollTo(0,0);
}

/* study: flashcards or list */
function study(){C=null;S.view==='list'?list():cards()}
const head=()=>`<div class="bar"><button class="ib" id="bk" aria-label="Назад">←</button>${seg('view',[['cards','Карточки'],['list','Список']])}</div>`;
const bindHead=()=>{$('bk').onclick=home;bindSeg(study)};
function cards(){
  if(!C){const key=keyNow(),o=key&&S.decks[key],l=o?o.q.map(byId).filter(Boolean):ordered(pool());C={key,q:l,total:o?o.total:l.length,known:o?o.known:0,open:false}}
  keepDeck();
  const restart=()=>{if(C.key)delete S.decks[C.key];save();study()};
  if(!C.q.length){app.innerHTML=`<div class="wrap">${head()}<div class="card"><div class="qt">Все карточки пройдены</div><button class="btn go" id="re">Пройти заново</button></div></div>`;bindHead();$('re').onclick=restart;return}
  const q=C.q[0];
  app.innerHTML=`<div class="wrap">${head()}
  <div class="top" style="margin-bottom:14px"><div class="pb"><i style="width:${C.known/C.total*100}%"></i></div><span class="num">${C.known}/${C.total}</span>${C.key&&C.known?'<button class="ib" id="rs" aria-label="Начать карточки заново">↺</button>':''}</div>
  ${C.open?`<div class="card">${meta(q)}<div class="qt">${esc(q.q)}</div>${ru(q)}<div class="ans">${esc(q.o[q.a])}${sub(q.p&&q.p[q.a])}</div>${assoc(q)}</div><div class="two" style="margin-top:14px"><button class="btn no" id="dk">Не помню</button><button class="btn go" id="kn">Запомнил</button></div>`
  :`<button class="card" id="flip">${meta(q)}<span class="qt">${esc(q.q)}</span>${ru(q)}<span class="tap">Вспомни ответ и нажми</span></button>`}</div>`;
  bindHead();if($('rs'))$('rs').onclick=()=>{if(confirm('Начать карточки заново?'))restart()};
  if(C.open){$('kn').onclick=()=>{C.q.shift();C.known++;C.open=false;cards()};$('dk').onclick=()=>{const x=C.q.shift();C.q.splice(Math.min(GAP,C.q.length),0,x);C.open=false;cards()}}
  else $('flip').onclick=()=>{C.open=true;cards()};
}
function list(){
  const l=pool();
  app.innerHTML=`<div class="wrap">${head()}<input type="search" id="se" aria-label="Поиск" placeholder="Поиск по вопросам и ответам"><div id="sl"></div></div>`;
  const draw=t=>{const f=l.filter(q=>!t||(q.q+' '+q.r+' '+q.o.join(' ')+' '+(q.p||[]).join(' ')+' '+q.m).toLowerCase().includes(t));
   $('sl').innerHTML=f.map(q=>`<div class="item">${meta(q)}<div class="qt">${esc(q.q)}</div>${ru(q)}<ul>${q.o.map((o,i)=>`<li class="${i===q.a?'c':''}">${esc(o)}${sub(q.p&&q.p[i])}</li>`).join('')}</ul>${assoc(q)}</div>`).join('')||'<p class="note">Ничего не найдено. Попробуй другое слово.</p>'};
  bindHead();$('se').oninput=e=>draw(e.target.value.toLowerCase().trim());draw('');
}
document.addEventListener('keydown',e=>{
  if(!G||!G.cur||G.cur.answered||e.ctrlKey||e.metaKey||e.altKey)return;
  const k='1234'.indexOf(e.key);if(k>-1&&G.cur.order[k])answer(G.cur.order[k].i);
});
home();
})();
