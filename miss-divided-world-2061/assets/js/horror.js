(()=>{
'use strict';
if(!DWguard())return;
DWinit('chronology.html');
const root=document.querySelector('#zodiac');
if(!DWcheckRound(root))return;
const book=window.HorrorBook, judges=DWget().jury;
const num=n=>String(n).padStart(2,'0'), fmt=(n,d=2)=>n.toFixed(d).replace('.',',');
const sum=p=>p.total, avg=p=>fmt(sum(p)/judges.length);
const url=id=>'../assets/media/horror/'+id+'.webp', short=p=>p.name.split(' ')[0];
const prose=lines=>lines.map(l=>'<p>'+l+'</p>').join('');
const link=(a,b)=>'<a href="#'+a+'">'+b+'</a>';
const top=k=>`<nav class="zn">${link('all','Афиши')}<select aria-label="Перейти к серии"><option value="all">Королевы крика</option>${book.map((p,i)=>`<option value="${i+1}" ${k===i+1?'selected':''}>${p.sign} · ${short(p)}</option>`).join('')}<option value="results" ${k==='results'?'selected':''}>Итоги</option></select>${link('results','Итоги →')}</nav>`;
const intro=()=>`<header><small>Второй полуфинал　 /　18 октября 2061</small><h1>Королевы крика</h1>
<p>Десять участниц в десяти фильмах ужасов. В зале гаснет свет. Первой на экране появляется Ульяна в залитом солнцем поле.</p></header>
<div class="plates">${book.map((p,i)=>`<a href="#${i+1}" style="--ink:#${p.color}"><img width="480" height="640" alt="${p.name}" src="${url((i+1)+'-s')}" ${i>3?'loading="lazy"':''}><span><small>${num(i+1)}　${p.sign}</small>${short(p)}</span></a>`).join('')}</div>
<div class="turn">${link(1,'Начать с Ульяны →')}${link('results','Таблица и финал →')}</div>
<p class="credit">Часть кадров подобрана по описаниям съёмок. Реплики жюри и закулисные сцены даны в редакционной реконструкции. Для первых трёх серий сохранились только суммы оценок.</p>`;
let photos=[];
function story(n){
 const p=book[n-1];
 photos=p.frames.map((name,i)=>[n+'-'+i,name]);
 const shot=i=>`<button data-photo="${i}" aria-label="Увеличить · ${photos[i][1]}"><img width="${p.sizes[i][0]}" height="${p.sizes[i][1]}" src="${url(photos[i][0])}" alt="${short(p)} · ${photos[i][1]}"><small>${i?'Кадр '+num(i):'Афиша'}</small>${photos[i][1]}</button>`;
 return `<header><small>Королевы крика　/　${num(n)}　·　${p.sign}</small><h1>${p.name}</h1><div class="jump">${link(n+'-jury','Жюри ↓')}${link(n+'-scene','За кулисами ↓')}</div></header>
 <div class="strip ${photos.length===5?'five':''}">${photos.map((_,i)=>shot(i)).join('')}</div>
 <article id="jury"><small>Судейская ложа　 /　${p.sign}</small><h2>Семь голосов</h2><p class="credit">Редакционная реконструкция обсуждения. ${p.marks?'До 100 баллов за серию от каждого судьи.':'Сохранилась только общая сумма.'}</p>
 ${n===10?prose(['Сорель подался к Харпер.','— А она сейчас приблизится?','— Нет.','— Спасибо.','— Дариан, вы испугались?','— Харпер, я взрослый мужчина. Я просто не хочу, чтобы она приблизилась.']):''}
 ${judges.map((j,i)=>`<section class="voice"><h3>${j.name}<b>${p.marks?.[i]??''}</b></h3>${prose(p.comments[i].split('|'))}</section>`).join('')}
 <div class="total"><span><small>Сумма из 700</small>${sum(p)}</span><span><small>Средний балл</small>${avg(p)}</span></div></article>
 ${n===10?'<div class="jump">'+link('results','Вся таблица →')+'</div>':''}
 <article id="scene"><small>За кулисами</small><h2>${p.title}</h2>${prose(p.scene)}</article>
 <div class="turn">${link(n===1?'all':n-1,'← '+(n===1?'Афиши':book[n-2].sign))}${link(n===10?'results':n+1,(n===10?'Итоги':book[n].sign)+' →')}</div>`;
}
function results(){
 const rows=[...book].sort((a,b)=>sum(b)-sum(a)||a.name.localeCompare(b.name,'ru'));
 return `<header><small>Королевы крика　 /　Итоги</small><h1>Нанами Хатано</h1><p>Победительница фотоконкурса · ${sum(rows[0])} из 700</p></header>
 <div class="final"><a href="#10"><img src="${url('10-4')}" alt="Нанами · CAM 04"></a><div>
 <table><thead><tr><th>№</th><th>Участница</th><th>Сумма</th><th>Средний</th></tr></thead><tbody>${rows.map(p=>`<tr><td>${1+rows.findIndex(x=>sum(x)===sum(p))}</td><th>${link((book.indexOf(p)+1)+'-jury',short(p)+' <em>'+p.sign+'</em>')}</th><td>${sum(p)}</td><td>${avg(p)}</td></tr>`).join('')}</tbody></table>
 <p class="credit">Нажмите на имя, чтобы открыть оценки. Нанами опередила Нимфею на один балл. В таблице учтены только «Королевы крика».</p></div></div>
 <article><small>После объявления итогов</small><h2>Один балл</h2>${prose(['— Подожди… Я первая?','Кристина взяла Нанами за плечи.','— Боже мой. Ты обошла Эленис.','— На сколько?','— На один балл.','— Ой.','— Что значит «ой»?!','Нимфея протянула Кристине свой бокал шампанского и обняла Нанами.','— Поздравляю. Ты была великолепна.','Потом повернулась к Кристине.','— А кто-нибудь может мне объяснить, каким образом я умудрилась проиграть конкурс красоты женщине, которая на половине фотографий стоит с открытым ртом?','— На одной из них она вообще лежит на полу.','— Спасибо, Кристина. Мне значительно легче.'])}</article>
 <div class="turn">${link(10,'← Проклятие')}${link('all','Афиши ↑')}</div>`;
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
 viewer.querySelector('span').textContent=((current+1)+' / '+photos.length)+' · '+name;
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
 root.innerHTML=top(k)+(k==='results'?results():k?story(k):intro())+'<div class="end"><a href="zodiac.html">← Знаки зодиака</a><a href="../chronology.html">Хроника конкурса</a><a href="muses.html">Десять муз →</a></div>';
 const target=document.getElementById(part);
 if(target)target.scrollIntoView({block:'start'});else window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);
render();
})();
