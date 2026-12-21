(()=>{
'use strict';
if(!DWguard())return;
DWinit('chronology.html');
const host=document.querySelector('#mf');
if(!DWcheckRound(host))return;
const bar=document.querySelector('#topbar');
new ResizeObserver(()=>host.style.setProperty('--bar',bar.offsetHeight+'px')).observe(bar);
const rows=MissSpeeches.map((r,i)=>{
 const c=DW.contestants.find(x=>x.slug===r.slug);
 return {...r,c,i,id:'p-'+r.slug,name:c.name,sum:r.marks.reduce((a,b)=>a+b)};
});
const ranked=rows.slice().sort((a,b)=>b.sum-a.sum);
const ids=rows.map(r=>r.id).concat('results','boris');
const names=rows.map(r=>String(r.i+1).padStart(2,'0')+' · '+r.name).concat('Итоговая таблица','Интерлюдия · Первый звонок');
const line=(s,prose=false)=>{
 const text=DWesc(s.slice(1));
 if(s.startsWith('~'))return `<h3>${text}</h3>`;
 if(s.startsWith('!'))return `<p class="poster">${text}</p>`;
 if(s.startsWith('*'))return `<p class="stage">${text}</p>`;
 return `<p>${prose?'':'— '}${DWesc(s)}</p>`;
};
const lines=s=>s.split('|').filter(Boolean).map(v=>line(v)).join('');
const avg=r=>DWfmt(r.sum/70);
function results(){
 return `<h1>Итоги манифестов</h1>
 <p class="stage">Средний балл семи судей. В последней колонке указано место в предварительном отборе.</p>
 <table><thead><tr><th>№</th><th>Участница</th><th>Балл</th><th>Отбор</th></tr></thead><tbody>${ranked.map(r=>{
 const a=ranked.findIndex(x=>x.sum===r.sum)+1,b=ranked.findLastIndex(x=>x.sum===r.sum)+1;
 return `<tr><td>${a===b?a:a+'–'+b}</td><td><a href="#${r.id}">${r.name}</a></td><td>${avg(r)}</td><td>${20-r.i}</td></tr>`;
 }).join('')}</tbody></table>`;
}
const controls=`<button type="button" class="play">Пуск</button><button type="button" class="reset">Сброс</button>`;
function amina(body){
 const [before,timed]=body.split('!01:30|'),[speech,after]=timed.split('!00:00|');
 return lines(before.slice(0,-1))+`<section class="timed"><div class="clock"><output role="timer" aria-live="off">01:30</output>${controls}</div>`+
 ('!01:30|'+speech.slice(0,-1)).split('!').slice(1).map(s=>`<div class="cue" data-left="${s.startsWith('01')?90:+s.slice(3,5)}"><small>${s.slice(0,5)}</small>${lines(s.slice(6))}</div>`).join('')+'<small>00:00</small></section>'+lines(after);
}
function shoe(i){
 const colors=i?['#41091e','#fa8b87','#9b102d']:['#815f35','#fff5d9','#d8ae6f'];
 return `<svg viewBox="0 0 230 145" role="img" aria-label="${i?'Вишнёвые туфли с ремешком':'Золотые лодочки'}">
 <defs><linearGradient id="silk${i}" x2=".35" y2="1"><stop stop-color="${colors[0]}"/><stop offset=".46" stop-color="${colors[1]}"/><stop offset=".9" stop-color="${colors[2]}"/></linearGradient></defs>
 <ellipse cx="123" cy="132" rx="97" ry="3" fill="#160913" opacity=".16"/>
 <path fill="#302026" d="M27 47 Q39 71 38 131 H43 Q46 59 59 53 Q92 65 123 119 Q142 143 215 118 L139 114 L62 39Z"/>
 <path fill="url(#silk${i})" d="M28 12 Q14 39 29 55 C68 33 97 91 120 118 Q141 139 218 116 Q194 101 148 91 C107 121 77 19 28 12Z"/>
 <path fill="#36121d" d="M148 91 Q168 94 185 102 Q158 98 133 102Z"/>
 ${i?'<path stroke="#921632" stroke-width="5" fill="none" d="M32 20 L89 10 L91 18 L46 33 M60 26 L102 88"/><rect x="70" y="10" width="12" height="10" fill="none" stroke="#ebbf82" stroke-width="3"/>':''}</svg>`;
}
function consoleView(){
 return `<section class="monitor"><small>Экран Арвенны · Повтор</small>
 <div class="grid"><div><small>7 каналов</small>${DW.jury.map((j,i)=>`<div class="channel">${j.name.split(' ')[1]} <i style="width:${24+i*3}%;animation-delay:-.${i}s"></i></div>`).join('')}</div>
 <div><small>Модель <span class="percent"></span></small><svg viewBox="0 0 160 116" aria-hidden="true">${Array.from({length:18},(_,i)=>`<ellipse cx="80" cy="58" rx="52" ry="21" fill="none" stroke="#a2dccc" stroke-width=".7" transform="rotate(${10*i} 80 58)"/>`).join('')}</svg></div></div>
 <details class="transcript"><summary>Расшифровка · 7 голосов</summary>
 ${['…ограничение импорта аркадийских вычислительных систем…','…на латыни…','…дужка…','Предположим, мы с вами совершенно случайно оказались вдвоём в номере…','…хотя бы полторы минуты заниматься исключительно конкурсом?','[Смена вопроса]','…сколько секунд…'].map((v,i)=>`<div><span>${DW.jury[i].name}</span> · ${v}</div>`).join('')}</details>
 <div class="subtitles"></div><div class="store">${shoe(0)}${shoe(1)}</div><div class="order" aria-live="polite"></div>
 <div class="actions">${controls}<button class="end">К финалу</button></div></section>`;
}
function performanceView(r){
 const speech=r.i===15?amina(r.body):r.i===17?lines(r.body.split('|!')[0])+consoleView():lines(r.body);
 return `<div class="spread"><aside><img alt="${r.name}" src="${r.c.album('portrait',true)}"></aside>
 <article><small>${r.i+1} / 20 · ${r.c.faction}</small><h1>${r.name}</h1>${speech}
 <h2>Судейская ложа</h2>${r.jury.map((s,i)=>`<details><summary>${DW.jury[i].name}<b>${(r.marks[i]/10).toFixed(1).replace('.',',')}</b></summary>${lines(s)}</details>`).join('')}
 <div class="mean">Средний балл <b>${avg(r)}</b></div>${r.extra?lines(r.extra):''}</article></div>`;
}
let cleanup=()=>{};
function playback(box,duration,paint){
 const play=box.querySelector('.play');
 let elapsed=0,interval,start;
 function stop(){
  clearInterval(interval);interval=null;box.classList.remove('running');
  play.textContent=elapsed>=duration?'Повтор':elapsed?'Дальше':'Пуск';
 }
 function tick(){
  elapsed=Math.min(duration,(Date.now()-start)/1000);
  paint(elapsed);
  if(elapsed>=duration)stop();
 }
 play.onclick=()=>{
  if(interval){tick();stop();return}
  if(elapsed>=duration)elapsed=0;
  start=Date.now()-elapsed*1000;interval=setInterval(tick,100);
  play.textContent='Пауза';box.classList.add('running');tick();
 };
 box.querySelector('.reset').onclick=()=>{elapsed=0;stop();paint(0)};
 const end=box.querySelector('.end');
 if(end)end.onclick=()=>{elapsed=duration;stop();paint(elapsed)};
 cleanup=stop;paint(0);
}
function fx(){
 const t=host.querySelector('.timed'),m=host.querySelector('.monitor');
 if(t)playback(t,90,s=>{
  const n=90-Math.floor(s);
  t.querySelector('output').textContent='0'+Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
  t.style.setProperty('--left',n/90*100+'%');
  const cues=[...t.querySelectorAll('.cue')];
  cues.forEach((v,i)=>v.classList.toggle('on',n<=+v.dataset.left&&n>+(cues[i+1]?.dataset.left||0)));
 });
 if(m){
 const lang=['PT · Gosto de como fui feita.','NL · Ik vind het mooi hoe ik in elkaar zit.','SV · Jag gillar hur jag är byggd.','DA · Jeg kan lide, hvordan jeg er bygget.','NO · Jeg liker hvordan jeg er bygd.','FI · Pidän siitä, miten minut on rakennettu.','PL · Podoba mi się, jak jestem zbudowana.','CS · Líbí se mi, jak jsem sestavená.','RO · Îmi place cum sunt construită.','TR · Nasıl tasarlandığımı seviyorum.','UK · Мені подобається, як я влаштована.','EL · Μου αρέσει ο τρόπος που είμαι φτιαγμένη.','KO · 제 구조가 마음에 들어요.','ID · Aku suka bagaimana aku dirancang.','AR · يعجبني كيف صُمّمت.','CA · M’agrada com estic feta.','HR · Sviđa mi se kako sam građena.','EN · I like the way I am built.','FR · J’aime la façon dont je suis conçue.','JA · 私は自分の仕組みが好きです。','ES · Me gusta cómo estoy hecha.','DE · Mir gefällt, wie ich gebaut bin.','IT · Mi piace come sono fatta.','ZH · 我喜欢自己的构造。'];
 playback(m,14,s=>{
  m.querySelector('.subtitles').textContent=[0,1,2].map(n=>lang[(17+Math.floor(s/1.75)*3+n)%lang.length]).join('\n');
  m.querySelector('.percent').textContent=Math.floor(s/14*100)+'%';
  m.querySelectorAll('.store svg').forEach((el,i)=>el.classList.toggle('chosen',s>=10||i===+(s>=5)));
  const label=s>=14?'✓ Заказ успешно оформлен · 2 пары':s>=10?'В корзине обе пары':s>=5?'02 / 02 · Вишня':'01 / 02 · Шампань';
  const o=m.querySelector('.order');if(o.textContent!==label)o.textContent=label;
 });
 }
}
function draw(){
 cleanup();
 const i=Math.max(0,ids.indexOf(decodeURIComponent(location.hash.slice(1)))),r=rows[i];
 host.innerHTML=`<header><small>17 октября · Полуфинал · Манифесты</small>${DWprogress('manifesto')}
 <div class="jump"><a href="riviera.html">← Дорожка</a><a href="#results">Итоги</a><a href="#boris">Интерлюдия</a><a href="pantheon.html">Пантеон →</a></div>
 <select aria-label="Перейти к выступлению">${names.map((n,k)=>`<option value="${ids[k]}" ${i===k?'selected':''}>${n}</option>`).join('')}</select></header>
 ${r?performanceView(r):`<article class="solo">${i===20?results():'<small>Интерлюдия</small><h1>Первый звонок</h1>'+MissCall.map(s=>line(s,true)).join('')}</article>`}
 <div class="turn">${i?`<a href="#${ids[i-1]}">← Назад</a>`:''}${i<21?`<a href="#${ids[i+1]}">${names[i+1]} →</a>`:'<a href="pantheon.html">Пантеон →</a>'}</div>
 ${i===21?DWchapnav('manifesto')+'<a href="manifesto-archive.html">Архив · Прежняя версия манифестов</a>':''}`;
 host.querySelector('select').onchange=e=>location.hash=e.target.value;
 document.title=names[i]+' · Манифесты · Мисс 2061';
 fx();window.scrollTo(0,0);
}
window.addEventListener('hashchange',draw);draw();
})();
