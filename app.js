(function(){
'use strict';
const ALL=window.QUESTIONS;
const LS='batyrkhanova2.v1';
const $app=document.getElementById('app');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// classification: only for questions with original options (g=0)
ALL.forEach(q=>{
  const L=q.o.map(s=>s.length),m=Math.max(...L);
  q.long=!q.g&&L[q.a]===m&&L.filter(x=>x===m).length===1;
  q.logic=!q.g&&!q.long;
});
let S=Object.assign({sec:'all',kind:'all',gap:2,order:'shuffle',mistakes:[],best:0},JSON.parse(localStorage.getItem(LS)||'{}'));
const save=()=>localStorage.setItem(LS,JSON.stringify(S));
const pool=()=>ALL.filter(q=>(S.sec==='all'||q.sec===S.sec)&&(S.kind==='all'||(S.kind==='long'&&q.long)||(S.kind==='logic'&&q.logic)));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let G=null;

function chip(group,val,label,sub){const on=S[group]===val;return `<button class="chip${on?' on':''}" data-g="${group}" data-v="${val}">${label}${sub!=null?`<small>${sub}</small>`:''}</button>`}
function home(){
  G=null;
  const base=ALL.filter(q=>S.sec==='all'||q.sec===S.sec);
  const cnt=k=>base.filter(q=>k==='all'||(k==='long'&&q.long)||(k==='logic'&&q.logic)).length;
  const n=pool().length, mist=S.mistakes.filter(id=>ALL.some(q=>q.id===id)).length;
  $app.innerHTML=`
  <div class="logo"><b>🛡️</b><h1>Batyrkhanova 2<small>Mobile Security · РК-1 + РК-2</small></h1></div>
  <div class="card"><h3>Раздел</h3><div class="chips">
    ${chip('sec','all','Всё',ALL.length)}${chip('sec','rk1','РК-1',ALL.filter(q=>q.sec==='rk1').length)}${chip('sec','rk2','РК-2',ALL.filter(q=>q.sec==='rk2').length)}
  </div></div>
  <div class="card"><h3>Какие вопросы</h3><div class="chips">
    ${chip('kind','all','Все',cnt('all'))}${chip('kind','long','Самый длинный',cnt('long'))}${chip('kind','logic','Логика',cnt('logic'))}
  </div><p class="sub"><b>Самый длинный</b> — верный вариант единственный самый длинный. <b>Логика</b> — остальные, где длина не подсказывает. Вопросы с пометкой «варианты придуманы» (у оригинала не было вариантов) есть только в режиме «Все».</p></div>
  <div class="card"><h3>Ошибка повторится через</h3><div class="chips">
    ${chip('gap',2,'2 вопроса')}${chip('gap',3,'3 вопроса')}
  </div><h3 style="margin-top:14px">Порядок</h3><div class="chips">
    ${chip('order','shuffle','Вперемешку')}${chip('order','seq','По порядку')}
  </div></div>
  <button class="btn" id="play" ${n?'':'disabled'}>▶ Играть · ${n}</button>
  <div style="height:10px"></div>
  <div class="row">
    <button class="btn alt" id="study">📖 Учить</button>
    <button class="btn alt" id="mist" ${mist?'':'disabled'}>🔁 Ошибки · ${mist}</button>
  </div>
  <p class="hint">Рекорд: ${S.best}% · прогресс хранится в этом браузере</p>`;
  $app.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{const g=b.dataset.g;S[g]=isNaN(b.dataset.v)?b.dataset.v:+b.dataset.v;save();home()});
  document.getElementById('play').onclick=()=>start(pool());
  document.getElementById('study').onclick=study;
  document.getElementById('mist').onclick=()=>start(ALL.filter(q=>S.mistakes.includes(q.id)),true);
}
function start(list,mistOnly){
  if(!list.length)return;
  const queue=(S.order==='shuffle'||mistOnly?shuffle(list):list.slice()).map(q=>({q,rep:false}));
  G={queue,total:list.length,done:0,right:0,first:0,streak:0,best:0,pts:0,wrong:new Set(),answered:false};
  render();
}
function render(){
  if(!G.queue.length)return result();
  const it=G.queue[0],q=it.q;
  const order=shuffle(q.o.map((t,i)=>({t,i})));
  G.cur={it,order,answered:false};
  const letters=['A','B','C','D'];
  const pct=Math.round(G.done/G.total*100);
  $app.innerHTML=`
  <div class="top"><button class="x" id="quit" aria-label="Выйти">✕</button><div class="bar"><i style="width:${pct}%"></i></div>
    <span class="pill">${G.done}/${G.total}</span><span class="pill"><span class="streak">🔥</span> ${G.streak}</span></div>
  <div class="card">
    <div class="tags"><span class="tag">${q.sec==='rk1'?'РК-1':'РК-2'}</span>${it.rep?'<span class="tag rep">🔁 повтор</span>':''}${q.g?'<span class="tag gen">варианты придуманы</span>':''}</div>
    <div class="q">${esc(q.q)}</div>
    <div class="opts" id="opts">${order.map((o,k)=>`<button class="opt" data-i="${o.i}"><span class="k">${letters[k]}</span><span>${esc(o.t)}</span></button>`).join('')}</div>
    <div id="fb"></div>
  </div>`;
  document.getElementById('quit').onclick=()=>{if(confirm('Выйти из игры?'))home()};
  $app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>answer(+b.dataset.i));
}
function answer(i){
  if(G.cur.answered)return;G.cur.answered=true;
  const it=G.cur.it,q=it.q,ok=i===q.a;
  document.getElementById('opts').classList.add('done');
  $app.querySelectorAll('.opt').forEach(b=>{const bi=+b.dataset.i;if(bi===q.a)b.classList.add('right');else if(bi===i)b.classList.add('wrong')});
  const fb=document.getElementById('fb');
  G.queue.shift();
  if(ok){
    G.streak++;G.best=Math.max(G.best,G.streak);G.pts+=100+Math.min(G.streak,10)*10;
    if(!G.wrong.has(q.id))G.first++;
    G.right++;G.done++;
    S.mistakes=S.mistakes.filter(x=>x!==q.id);
    fb.innerHTML=`<div class="fb ok">Правильно! 🎉</div>`;
  }else{
    G.streak=0;G.wrong.add(q.id);
    if(!S.mistakes.includes(q.id))S.mistakes.push(q.id);
    const at=Math.min(S.gap,G.queue.length);
    G.queue.splice(at,0,{q,rep:true});
    fb.innerHTML=`<div class="fb no">Неверно<small>Правильный ответ: ${esc(q.o[q.a])}</small><small>Этот вопрос вернётся через ${S.gap}.</small></div>`;
  }
  save();
  const last=!G.queue.length;
  fb.insertAdjacentHTML('beforeend',`<button class="btn next ${ok?'':'red'}" id="nx">${last?'Результат':'Дальше →'}</button>`);
  const nx=document.getElementById('nx');nx.onclick=render;nx.focus({preventScroll:true});
  nx.scrollIntoView({block:'nearest',behavior:'smooth'});
}
function result(){
  const acc=Math.round(G.first/G.total*100);
  if(acc>S.best)S.best=acc;save();
  const hard=[...G.wrong].map(id=>ALL.find(q=>q.id===id));
  $app.innerHTML=`
  <div class="logo"><b>🏆</b><h1>Готово!<small>Batyrkhanova 2</small></h1></div>
  <div class="card center"><div class="big">${acc}%</div><div class="sub">с первой попытки: ${G.first} из ${G.total}</div>
  <div class="stats"><div class="stat"><b>${G.pts}</b><span>очки</span></div><div class="stat"><b>${G.best}</b><span>серия 🔥</span></div><div class="stat"><b>${hard.length}</b><span>ошибок</span></div></div>
  ${hard.length?`<h3 style="text-align:left">Где ошибся</h3>`+hard.map(q=>`<div class="study" style="text-align:left"><div class="q">${esc(q.q)}</div><ul><li class="c">${esc(q.o[q.a])}</li></ul></div>`).join(''):''}
  </div>
  <button class="btn" id="again">Ещё раз</button><div style="height:10px"></div><button class="btn alt" id="hm">На главную</button>`;
  document.getElementById('again').onclick=()=>start(pool());
  document.getElementById('hm').onclick=home;
}
function study(){
  const list=pool();let hide=false,term='';
  const draw=()=>{
    const f=list.filter(q=>!term||(q.q+' '+q.o.join(' ')).toLowerCase().includes(term));
    document.getElementById('sl').innerHTML=f.map(q=>`<div class="study${hide?' hide':''}"><div class="tags"><span class="tag">${q.sec==='rk1'?'РК-1':'РК-2'}</span>${q.long?'<span class="tag">самый длинный</span>':''}${q.g?'<span class="tag gen">варианты придуманы</span>':''}</div><div class="q">${esc(q.q)}</div><ul>${q.o.map((t,i)=>`<li class="${i===q.a?'c':''}">${esc(t)}</li>`).join('')}</ul></div>`).join('')||'<p class="hint">Ничего не найдено</p>';
    document.getElementById('cnt').textContent=f.length+' / '+list.length;
  };
  $app.innerHTML=`<div class="top"><button class="x" id="bk">←</button><b style="flex:1">Учить</b><span class="pill" id="cnt"></span></div>
  <input type="search" id="se" placeholder="Поиск по вопросам и ответам…"><div class="chips" style="margin-bottom:12px"><button class="chip" id="hd">👁 Скрыть ответы</button></div><div id="sl"></div>`;
  document.getElementById('bk').onclick=home;
  document.getElementById('se').oninput=e=>{term=e.target.value.toLowerCase().trim();draw()};
  const hd=document.getElementById('hd');hd.onclick=()=>{hide=!hide;hd.classList.toggle('on',hide);hd.textContent=hide?'👁 Показать ответы':'👁 Скрыть ответы';draw()};
  draw();
}
document.addEventListener('keydown',e=>{
  if(!G||!G.cur)return;
  if(G.cur.answered){if(e.key==='Enter'||e.key===' '){e.preventDefault();render()}return}
  const k=['1','2','3','4','a','b','c','d'].indexOf(e.key.toLowerCase());
  if(k>-1){const o=G.cur.order[k%4];if(o)answer(o.i)}
});
home();
})();
