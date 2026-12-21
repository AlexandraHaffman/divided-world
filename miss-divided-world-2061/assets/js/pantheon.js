(()=>{
'use strict';
if(!DWguard())return;
DWinit('chronology.html');
const el=document.querySelector('#pan');
if(!DWcheckRound(el))return;
const num=n=>String(n).padStart(2,'0'), decimal=n=>(n/10).toFixed(1).replace('.',',');
const rows=Pantheon.map((a,i)=>{
 const marks=PantheonMarks[a.slug];
 return {...a,marks,id:'p-'+a.slug,name:DWby(a.slug).name,n:num(i+1),total:marks.reduce((s,n)=>s+n,0)};
});
const ranked=rows.slice().sort((a,b)=>b.total-a.total);
const extra=[['results','Итоги'],['backstage','За кулисами'],['roman','Дом Кипарисов']];
const menu=rows.map(a=>[a.id,a.n+' · '+a.name+' / '+a.god]).concat(extra);
const link=(i,title)=>i<0?'<a href="manifesto.html#boris">← Первый звонок</a>':'<a href="#'+menu[i][0]+'">'+(title||menu[i][1])+'</a>';
const lines=s=>s.split('|').map(v=>v[0]==='*'?'<p class="dirnote">'+DWesc(v.slice(1))+'</p>':'<p>— '+DWesc(v)+'</p>').join('');
const roman=`<article id="roman-end"><small>Ялта · После эфира</small><h2>Дом Кипарисов</h2>
<p>Роман Зорин сидит перед экраном с пультом в руке.</p><p>Перематывает запись на двадцать секунд назад.</p>
<blockquote>«О Ромке».</blockquote><p>Смотрит ещё раз.</p><p>Затем ещё раз.</p>
<p>И только после этого замечает, что в дверях уже некоторое время стоит один из сотрудников охраны.</p>
${lines('Чего?|Роман… там машина приехала.|Вижу.|Вы же телевизор смотрите.|Я сказал, вижу.')}</article>`;
function gallery(r){
 return `<div class="gallery"><div class="rail" aria-label="Фотографии">${r.frames.map((f,i)=>`<button aria-label="Увеличить · ${f}"><img src="../assets/media/pantheon/${r.n}-${i+1}.webp" alt="${r.name} · ${f}"></button>`).join('')}</div>
 <div class="controls"><button aria-label="Предыдущий кадр">←</button><output></output><button aria-label="Следующий кадр">→</button></div>
 <dialog aria-label="Просмотр кадра"><img alt=""><button aria-label="Закрыть">×</button></dialog></div>`;
}
const backstage=r=>`<article><small>За кулисами · ${r.n}</small><h2>${r.name}</h2>${lines(r.back)}</article>`;
function act(r){
 return `<div class="act"><div class="photo">${gallery(r)}</div><div class="copy">
 <small>Выход ${r.n} / 20 · ${r.god}</small><h1>${r.title}</h1><h3>${r.name}</h3>
 <div class="scene">${lines(r.stage)}</div>
 <section><small>Судейская ложа</small><button class="all">Раскрыть все</button>
 ${r.jury.map((v,i)=>`<details><summary>${DW.jury[i].name} <b>${decimal(r.marks[i])}</b></summary>${lines(v)}</details>`).join('')}
 <div class="total">Сумма ${decimal(r.total)} / 70 <strong>${DWfmt(r.total/70)}</strong></div></section>
 ${backstage(r)}</div></div>`;
}
function results(){
 return `<div class="scores"><small>17 октября · Протокол жюри</small><h1>Итоги «Пантеона»</h1>
 <p>Средний балл семи судей. Выберите имя, чтобы открыть фотографии и комментарии.</p>
 <table><thead><tr><th>Место</th><th>Участница</th><th>Из 70</th><th>Балл</th></tr></thead><tbody>
 ${ranked.map(r=>`<tr><td>${ranked.findIndex(t=>t.total===r.total)+1}</td><td>${link(+r.n-1,r.name)}<em>${r.god}</em></td><td>${decimal(r.total)}</td><td>${DWfmt(r.total/70)}</td></tr>`).join('')}</tbody></table>
 <details><summary>Об издании</summary><p>Места рассчитаны по индивидуальным оценкам семи судей. При равной сумме участницы делят место. В первых восемнадцати номерах часть диалогов и сцен воссоздана по сохранившимся репликам и описаниям эфира.</p></details></div>`;
}
function controls(r){
 const box=el.querySelector('.gallery'),rail=box.querySelector('.rail'),dialog=box.querySelector('dialog'),large=dialog.querySelector('img');
 const [prev,next]=box.querySelectorAll('.controls button');
 const buttons=[...rail.children];
 let at=0;
 function refresh(){
  at=Math.max(0,Math.min(buttons.length-1,Math.round(rail.scrollLeft/rail.clientWidth)||0));
  const img=buttons[at].firstChild;
  if(img.naturalWidth)rail.style.aspectRatio=img.naturalWidth+'/'+img.naturalHeight;
  box.querySelector('output').textContent=num(at+1)+' / '+num(buttons.length)+' · '+r.frames[at];
  prev.disabled=at===0;next.disabled=at===buttons.length-1;
 }
 function move(step){rail.scrollTo({left:rail.clientWidth*(at+step),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
 buttons.forEach(b=>b.firstChild.onload=refresh);rail.onscroll=refresh; refresh();prev.onclick=()=>move(-1);next.onclick=()=>move(1);
 buttons.forEach(b=>b.onclick=()=>{large.src=b.firstChild.src;large.alt=b.firstChild.alt;dialog.showModal()});
 dialog.onclick=()=>dialog.close();
 el.onkeydown=e=>{if(dialog.open||e.target.tagName==='SELECT')return;if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)};
 const all=el.querySelector('.all'),ds=[...el.querySelectorAll('details')];
 all.onclick=()=>{const open=ds.some(d=>!d.open);ds.forEach(d=>d.open=open)};
 ds.forEach(d=>d.ontoggle=()=>all.textContent=ds.every(x=>x.open)?'Свернуть все':'Раскрыть все');
}
function render(){
 let hash='';try{hash=decodeURIComponent(location.hash.slice(1))}catch{}
 const i=Math.max(0,menu.findIndex(([id])=>id===hash)),r=rows[i];
 el.onkeydown=null;
 el.innerHTML=`<header><small>Мисс 2061 · Полуфинал · 17 октября</small>
 <nav><a href="#${rows[0].id}">Пантеон</a>${link(20)}${link(21)}</nav>
 <select aria-label="Перейти к номеру">${menu.map(([id,n],j)=>`<option value="${id}" ${j===i?'selected':''}>${n}</option>`).join('')}</select></header>
 ${r?act(r):i===20?results():i===21?'<h1>За кулисами</h1>'+rows.map(a=>backstage(a)+link(+a.n-1,'К номеру · '+a.title+' ↗')).join(''):roman}
 <footer>${link(i-1,'← Назад')}${i<22?link(i+1,(i<19?rows[i+1].name:menu[i+1][1])+' →'):'<a href="top-10.html">Десять имён →</a>'}</footer>
 ${i===19?link(22,'Ялта · Дом Кипарисов →'):''}
 ${i>=20?'<div class="end">'+(i===22?link(20):link(22,'Дом Кипарисов'))+' · <a href="top-10.html">Десять имён →</a> · <a href="improv.html">Архив · Импровизация</a></div>':''}`;
 el.querySelector('select').onchange=e=>location.hash=e.target.value;
 if(r)controls(r);
 document.title=menu[i][1]+' · Пантеон · Мисс 2061';
 window.scrollTo({top:0,behavior:'instant'});
}
addEventListener('hashchange',render);render();
})();
