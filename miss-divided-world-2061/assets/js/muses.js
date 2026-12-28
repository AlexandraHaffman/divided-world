(()=>{
'use strict';
if(!DWguard())return;
DWinit('chronology.html');
const root=document.querySelector('#zodiac');
if(!DWcheckRound(root))return;
const book=window.MusesBook, judges=DWget().jury;
const num=n=>String(n).padStart(2,'0'), fmt=(n,d=2)=>n.toFixed(d).replace('.',',');
const sum=p=>p.marks.reduce((a,b)=>a+b,0), avg=p=>fmt(sum(p)/judges.length);
const url=id=>'../assets/media/muses/'+id+'.webp', short=p=>p.name.split(' ')[0];
const prose=lines=>lines.map(l=>l.startsWith('#')?'<h2>'+l.slice(1)+'</h2>':'<p>'+l+'</p>').join('');
const link=(a,b)=>'<a href="#'+a+'">'+b+'</a>';

const top=k=>`<nav class="zn">${link('all','Все дома')}<select aria-label="Перейти к разделу"><option value="all">Десять муз</option><option value="draw" ${k==='draw'?'selected':''}>Жеребьёвка</option>${book.map((p,i)=>`<option value="${i+1}" ${k===i+1?'selected':''}>${num(i+1)} · ${short(p)}</option>`).join('')}<option value="results" ${k==='results'?'selected':''}>Итоги</option></select>${link('results','Итоги →')}</nav>`;
const note='<p class="credit">Редакционная версия эфира. Жеребьёвка, интервью, обсуждения и закулисные диалоги частично восстановлены по записям. Баллы приведены по протоколам семи судей.</p>';
const intro=()=>`<header><small>Второй полуфинал　 /　18 октября 2061</small><h1>Десять муз</h1>
<p>Десять домов высокой моды. У каждого модельера одна муза и три выхода.</p>
<div class="jump">${link('draw','Жеребьёвка с Харпер →')}${link(1,'Начать с Натали →')}</div></header>
<div class="plates">${book.map((p,i)=>`<a href="#${i+1}"><img alt="" src="${url((i+1)+'-'+[0,0,2,0,1,1,1,1,0,0][i])}" ${i>3?'loading="lazy"':''}><span><small>${p.sign}</small>${short(p)}</span></a>`).join('')}</div>
<div class="turn">${link('draw','Церемония и интервью')}${link('results','Таблица и финал →')}</div>${note}`;
const draw=()=>`<header><small>Харпер Вэнс　/　Прямой эфир</small><h1>Жеребьёвка</h1><p>На сцене десять модельеров. Имена участниц до последнего остаются в конвертах.</p></header>
<article class="draw">${prose(['Харпер раскладывает конверты по порядку. Ольга приподнимается на носках, пытаясь разглядеть третий.','— Оля, с вашей стороны там только сургуч.','— Я смотрю, хорошо ли заклеено.','— Тогда вам и доверим проверить. Домам достанутся номера в том порядке, в котором вы их перемешали. Меняться можно будет телефонами. Модельерами нельзя.'])}
${book.map((p,i)=>`<section id="house${i+1}"><small>Дом ${num(i+1)}　/　Номер ${num(p.num)}</small><h3>${p.sign} × ${p.name}</h3>${prose(p.draw)}<div class="jump">${link((i+1)+'-talk','Интервью →')}${link(i+1,'Смотреть серию →')}</div></section>`).join('')}
${prose(['Харпер собирает пустые конверты.','— Оля, всё в порядке с сургучом?','— К сожалению, да.'])}</article><div class="turn">${link('all','← Все дома')}${link(1,'Первая съёмка →')}</div>${note}`;
let photos=[];
function story(n){
 const p=book[n-1];
 photos=p.frames.map((name,i)=>[n+'-'+i,name]);
 const interview=p.questions.map(([q,...answer],i)=>`<section><h3>${i?p.designer:p.name}</h3><p class="ask">— ${q}</p>${prose(['— '+answer[0],...answer.slice(1)])}</section>`).join('');
 const shot=i=>`<button class="${p.sizes[i][0]>p.sizes[i][1]?'land':''}" data-photo="${i}" aria-label="Увеличить · ${photos[i][1]}"><img width="${p.sizes[i][0]}" height="${p.sizes[i][1]}" src="${url(photos[i][0])}" alt="${short(p)} · ${photos[i][1]}"><small>${['Элегантность','Соблазн','Искушение'][i]}</small>${photos[i][1]}</button>`;
 return `<header><small>Десять муз　/　${num(n)}　·　${p.sign}</small><h1>${p.name}</h1><p>${p.designer} · ${p.sign}</p><div class="jump">${link('draw-house'+n,'Жребий')}${link(n+'-talk','Интервью')}${link(n+'-jury','Жюри')}${link(n+'-scene','За кулисами')}</div></header>
 <div class="strip ${n===10?'wide':n===5?'pair':''}">${photos.map((_,i)=>shot(i)).join('')}</div>
 <article id="talk"><small>У микрофона Харпер Вэнс</small><h2>После жеребьёвки</h2>${interview}</article>
 <article id="jury"><small>Судейская ложа　 /　${p.sign}</small><h2>Семь голосов</h2>
 ${n===10?prose(['На экране появляется заключительная фотография. Харпер выдерживает паузу, переводит взгляд на судейский стол и улыбается.','— Артур, я сегодня позволю себе нарушить привычный порядок.','Остерман медленно снимает очки.','— Я почему-то был в этом уверен.']):''}
 ${(n===10?[1,0,2,3,4,5,6]:[0,1,2,3,4,5,6]).map(i=>`<section class="voice"><h3>${judges[i].name}<b>${p.marks[i]}</b></h3>${prose(('— '+p.comments[i]).split('|'))}</section>`).join('')}
 <div class="total"><span><small>Сумма из 700</small>${sum(p)}</span><span><small>Средний балл</small>${avg(p)}</span></div></article>
 <article id="scene"><small>За кулисами</small><h2>${p.scene[0]}</h2>${prose(p.scene.slice(1))}</article>
 <div class="turn">${link(n===1?'draw':n-1,'← '+(n===1?'Жеребьёвка':short(book[n-2])))}${link(n===10?'results':n+1,(n===10?'Итоги':short(book[n]))+' →')}</div>`;
}
function results(){
 const rows=[...book].sort((a,b)=>sum(b)-sum(a)||a.name.localeCompare(b.name,'ru'));
 return `<header><small>Десять муз　 /　Итоги</small><h1>Нимфея Эленис</h1><p>Победительница фотоконкурса · ${sum(rows[0])} из 700</p></header>
 <div class="final"><a href="#9"><img src="${url('9-2')}" alt="Нимфея · Приманка"></a><div>
 <table><thead><tr><th>№</th><th>Участница</th><th>Сумма</th><th>Средний</th></tr></thead><tbody>${rows.map(p=>`<tr><td>${1+rows.findIndex(x=>sum(x)===sum(p))}</td><th>${link((book.indexOf(p)+1)+'-jury',short(p)+' <em>'+p.sign+'</em>')}</th><td>${sum(p)}</td><td>${avg(p)}</td></tr>`).join('')}</tbody></table>

<p class="credit">Каждый судья ставит до 100 баллов за коллекцию. Нажмите на имя, чтобы открыть семь оценок и комментарии. В таблице учтён только этап «Десять муз».</p></div></div>
<article><small>После объявления итогов</small><h2>Один балл</h2>${prose(['— Нимфея Эленис и FERA побеждают с результатом 695 баллов! — объявляет Харпер. — Арвенна уступила ей один балл. Бронза у Кристины Новак.','Камера предусмотрительно находит Валентину.','— Валентина, вы расстроены?','— Конечно. Я только что проиграла женщине, которая половину фотосессии практически ничего не делала.','— А что она делала вторую половину?','— Сидела на столе, блядь.'])}</article>
<div class="turn">${link(10,'← Кристина')}${link('all','Все дома ↑')}</div>${note}`;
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
 const [,id,part]=location.hash.match(/^#(10|[1-9]|results|draw)(?:-(jury|scene|talk|house\d+))?$/)||[];
 const k=Number(id)||id;
 root.style.setProperty('--ink',book[k-1]?'#'+book[k-1].color:'var(--gold)');
 root.innerHTML=top(k)+(k==='results'?results():k==='draw'?draw():k?story(k):intro())+'<div class="end"><a href="horror.html">← Королевы крика</a><a href="../chronology.html">Хроника конкурса</a><a href="civitas.html">Её правила →</a></div>';
 const target=document.getElementById(part);
 if(target)target.scrollIntoView({block:'start'});else window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);
render();
})();
