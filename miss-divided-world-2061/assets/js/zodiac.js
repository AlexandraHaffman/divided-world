(()=>{
'use strict';
if(!DWguard())return;
DWinit('chronology.html');
const root=document.querySelector('#zodiac');
if(!DWcheckRound(root))return;
const book=window.ZodiacBook, judges=DWget().jury;
const num=n=>String(n).padStart(2,'0'), fmt=(n,d=2)=>n.toFixed(d).replace('.',',');
const sum=p=>p.marks.reduce((a,b)=>a+b,0), avg=p=>fmt(sum(p)/judges.length);
const url=id=>'../assets/media/zodiac/'+id+'.webp', short=p=>p.name.split(' ')[0];
const prose=lines=>lines.map(l=>'<p>'+l+'</p>').join('');
const stages=['I · Воплощение','II · Притяжение','III · Созвездие'];
const extras={5:[31,'Довольный лев'],7:[32,'Рождение звёзд']};
const link=(a,b)=>'<a href="#'+a+'">'+b+'</a>';
const top=k=>`<nav class="zn">${link('all','Все знаки')}<select aria-label="Перейти к серии"><option value="all">Знаки зодиака</option>${book.map((p,i)=>`<option value="${i+1}" ${k===i+1?'selected':''}>${p.sign} · ${short(p)}</option>`).join('')}<option value="results" ${k==='results'?'selected':''}>Итоги</option></select>${link('results','Итоги →')}</nav>`;
const intro=()=>`<header><small>Второй полуфинал　 /　18 октября 2061</small><h1>Знаки зодиака</h1>
<p>Десять участниц вытянули по знаку. Каждая снялась в трёх кадрах. От первого выхода до полёта среди звёзд.</p></header>
<div class="plates">${book.map((p,i)=>`<a href="#${i+1}" style="--ink:#${p.color}"><img width="480" height="640" alt="${p.name}" src="${url((3*i+1)+'-s')}" ${i>3?'loading="lazy"':''}><span><small>${num(i+1)}　${p.sign}</small>${short(p)}</span></a>`).join('')}</div>
<div class="turn">${link(1,'Начать с Овна →')}${link('results','Таблица и финал →')}</div>
<p class="credit">Редакция выпуска · Часть реплик жюри и сцен за кулисами восстановлена по записям эфира. Бонусные фотографии в зачёт не входят.</p>`;
let photos=[];
function story(n){
 const p=book[n-1],extra=extras[n];
 photos=p.frames.map((name,i)=>[(n-1)*3+i+1,name]);
 if(extra)photos.push(extra);
 const shot=i=>`<button data-photo="${i}" aria-label="Увеличить · ${photos[i][1]}"><img src="${url(photos[i][0])}" alt="${short(p)} · ${photos[i][1]}"><small>${stages[i]||'Вне зачёта'}</small>${photos[i][1]}</button>`;
 return `<header><small>Знаки зодиака　/　${num(n)}　·　${p.sign}</small><h1>${p.name}</h1><div class="jump">${link(n+'-jury','Жюри ↓')}${link(n+'-scene','За кулисами ↓')}</div></header>
 <div class="strip">${[0,1,2].map(shot).join('')}</div>
 ${extra?'<aside>'+shot(3)+'</aside>':''}
 <article id="jury"><small>Судейская ложа　 /　${p.sign}</small><h2>Семь голосов</h2><p class="credit">Каждый судья ставит до 100 баллов за серию.</p>
 ${n===10?prose(['Когда на экране появляется последняя фотография, Харпер оборачивается к судейскому столу.','— Господа, напоминаю, что после выставления оценок фотографии останутся в вашем распоряжении.','Сорель медленно поднимает голову.','— Благодарю. Это существенно упрощает задачу.']):''}
 ${judges.map((j,i)=>`<section class="voice"><h3>${j.name}<b>${p.marks[i]}</b></h3>${prose(p.comments[i].split('|'))}</section>`).join('')}
 <div class="total"><span><small>Сумма из 700</small>${sum(p)}</span><span><small>Средний балл</small>${avg(p)}</span></div></article>
 ${n===10?'<div class="jump">'+link('results','Вся таблица →')+'</div>':''}
 <article id="scene"><small>За кулисами</small><h2>${p.title}</h2>${prose(p.scene)}</article>
 <div class="turn">${link(n===1?'all':n-1,'← '+(n===1?'Все знаки':book[n-2].sign))}${link(n===10?'results':n+1,(n===10?'Итоги':book[n].sign)+' →')}</div>`;
}
function results(){
 const rows=[...book].sort((a,b)=>sum(b)-sum(a)||a.name.localeCompare(b.name,'ru'));
 return `<header><small>Знаки зодиака　 /　Итоги</small><h1>Ольга Гончарова</h1><p>Победительница фотоконкурса · ${sum(rows[0])} из 700</p></header>
 <div class="final"><a href="#10"><img src="${url(30)}" alt="Ольга · Ожерелье Козерога"></a><div>
 <table><thead><tr><th>№</th><th>Участница</th><th>Сумма</th><th>Средний</th></tr></thead><tbody>${rows.map(p=>`<tr><td>${1+rows.findIndex(x=>sum(x)===sum(p))}</td><th>${link((book.indexOf(p)+1)+'-jury',short(p)+' <em>'+p.sign+'</em>')}</th><td>${sum(p)}</td><td>${avg(p)}</td></tr>`).join('')}</tbody></table>
 <p class="credit">Нажмите на имя, чтобы открыть оценки. При равной сумме участницы делят место. Все десять продолжают конкурс.</p></div></div>
 <article><small>После объявления итогов</small><h2>Партнёрша</h2>${prose(rows[0].scene)}
 <h2>Уговор</h2>${prose(['Нанами всё ещё смотрела на таблицу, когда Кристина взяла её под руку.','— Пойдём, я тебе кое-что покажу.','— Крис, я и отсюда вижу. Последняя.','— Ага. А теперь нажми на моё имя. Сколько мне Уолш поставил?','— Восемьдесят два.','— А тебе?','— Девяносто семь.','— Вот. Завтра ты идёшь со мной к костюмеру.','Нанами наконец улыбнулась.','— А ты со мной к Грею. Пусть покажет, что у меня с плечом.','— С Греем осторожнее. Он покажет, а потом заставит повторить раз сорок.'])}</article>
 <div class="turn">${link(10,'← Козерог')}${link('all','Все знаки ↑')}</div>`;
}
const viewer=document.createElement('dialog');
viewer.id='zview';
viewer.setAttribute('aria-label','Просмотр фотографий');
viewer.innerHTML='<button aria-label="Закрыть" autofocus>×</button><img alt=""><footer><button aria-label="Назад">←</button><span aria-live="polite"></span><button aria-label="Вперёд">→</button></footer>';
document.body.append(viewer);
const [close,prev,next]=viewer.querySelectorAll('button'),img=viewer.querySelector('img');
let current=0,start;
function show(i){
 current=(i+photos.length)%photos.length;
 const [id,name]=photos[current];
 img.alt=name;img.src=url(id);
 viewer.querySelector('span').textContent=(current===3?'Бонус':(current+1)+' / 3')+' · '+name;
 if(!viewer.open)viewer.showModal();
}
close.onclick=()=>viewer.close();
prev.onclick=()=>show(current-1);
next.onclick=()=>show(current+1);
viewer.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click()};
viewer.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null};
viewer.ontouchend=e=>{if(!start||window.visualViewport?.scale>1)return;const t=e.changedTouches[0],x=t.clientX-start.clientX;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(t.clientY-start.clientY))show(current+(x<0?1:-1));start=null};
root.onclick=e=>{const b=e.target.closest('[data-photo]');if(b)show(+b.dataset.photo)};
root.onchange=e=>{if(e.target.matches('select'))location.hash=e.target.value};
function render(){
 viewer.close();
 const [,id,part]=location.hash.match(/^#(10|[1-9]|results)(?:-(jury|scene))?$/)||[];
 const k=Number(id)||id;
 root.style.setProperty('--ink',book[k-1]?'#'+book[k-1].color:'var(--gold)');
 root.innerHTML=top(k)+(k==='results'?results():k?story(k):intro())+'<div class="end"><a href="duets.html">← Пять пар</a><a href="../chronology.html">Хроника конкурса</a><a href="horror.html">Королевы крика →</a></div>';
 const target=document.getElementById(part);
 if(target)target.scrollIntoView();else window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);
render();
})();
