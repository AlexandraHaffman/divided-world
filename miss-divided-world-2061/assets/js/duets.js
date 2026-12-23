(()=>{
'use strict';
if(!DWguard())return;
DWinit('chronology.html');
const el=document.querySelector('#duets'),bar=document.querySelector('#topbar');
if(!DWcheckRound(el))return;
const book=window.DuetBook,judges=DWget().jury.map(j=>j.name);
const fmt=(x,n=4)=>x.toFixed(n).replace('.',','), num=i=>String(i).padStart(2,'0');
const src=(i,j,small=false)=>`../assets/media/duets/${i}-${j}${small?'s':''}.webp`;
const lines=s=>s.split('\n').map(l=>l.startsWith('#')?`<h3>${l.slice(1)}</h3>`:`<p>${l}</p>`).join('');
const sum=(p,k)=>p.scores.reduce((a,r)=>a+r[k],0);
const points=(p,k)=>60*sum(p,k)+25*sum(p,2)+15*sum(p,3);
const short=s=>s.split(' ')[0], chapter=(p,i)=>`${num(i+1)} · ${p.names.map(short).join(' и ')}`;
const nav=()=>`<nav class="dn"><a href="#index">Обложки</a><select aria-label="Выбрать пару"><option value="index">Пять пар</option>${book.map((p,i)=>`<option value="${i+1}">${chapter(p,i)}</option>`).join('')}<option value="scores">Итоги этапа</option></select><a href="#scores">Итоги</a></nav>`;
const about=`<details class="rules"><summary>Жеребьёвка и правила</summary><div class="read">${lines(`Харпер Вэнс развернула к камере последний шар. За столом оставались двое. Амина взглянула на золотые кудри напротив и всё-таки дождалась, пока ведущая прочитает имя.
— С партнёршей я вас уже познакомила. Теперь о том, что вы будете делать вместе. У каждой пары свой набор из пяти историй. Вы отмечаете по две втайне друг от друга. Если совпала одна, отправляетесь к фотографу. Если обе или ни одной, у вас десять минут на переговоры. Не договоритесь — я снова достану этот барабан.
— А поменять партнёршу можно? — раздалось со стороны Ольги.
— Можно, — отозвалась Нимфея. — Если найдёшь хоть одну, которая согласится поменяться со мной.
Харпер покрутила между пальцами пустую половинку шара.
— Обложку снимаем отдельно. На оценку идут шесть сюжетных кадров. Личная работа каждой из вас даёт 60 процентов результата. Ещё 25 вы получаете за взаимодействие и 15 за художественную ценность серии. Последние две оценки у вас общие. И да, завтра здесь по-прежнему будет десять человек.`)}</div></details>`;
const note='<p class="dnfo">Литературная редакция выпуска. Часть диалогов и судейских реплик первых четырёх пар восстановлена по сохранившимся фрагментам. Интервью у съёмочной площадки дописаны для этой публикации.</p>';
const home=()=>`<header class="mast"><small>Нейтраль-Ат &nbsp; / &nbsp; 18 октября 2061</small><h1>Пять <em>пар</em></h1><p>Десять участниц · Тридцать сцен · Семь судей</p></header>
<div class="shelf">${book.map((p,i)=>`<a href="#${i+1}" style="--ink:${p.color}"><img width="1122" height="1402" src="${src(i+1,0,true)}" alt="${p.names.join(' и ')}"><small>${num(i+1)} &nbsp; / &nbsp; ${p.names.map(short).join(' × ')}</small><h2>${p.title}</h2></a>`).join('')}</div>
<div class="go"><a href="#1">Читать с начала →</a><a href="#scores">Таблицы этапа ↗</a></div>${about}${note}`;
const dims={"5-6": ["1536", "1024"], "5-5": ["1536", "1024"], "5-4": ["1536", "1024"], "5-3": ["1536", "1024"], "5-2": ["1536", "1024"], "5-1": ["1122", "1402"], "5-0": ["1122", "1402"], "4-7": ["1536", "1024"], "4-6": ["1536", "1024"], "4-5": ["1122", "1402"], "4-4": ["1122", "1402"], "4-3": ["1536", "1024"], "4-2": ["1536", "1024"], "4-1": ["1536", "1024"], "4-0": ["1122", "1402"], "3-6": ["1536", "1024"], "3-5": ["1122", "1402"], "3-3": ["1672", "941"], "3-4": ["1536", "1024"], "3-2": ["1122", "1402"], "3-1": ["1536", "1024"], "3-0": ["1122", "1402"], "2-6": ["1254", "1254"], "2-5": ["1536", "1024"], "2-4": ["1536", "1024"], "2-3": ["1122", "1402"], "2-2": ["1536", "1024"], "2-1": ["1122", "1402"], "2-0": ["1122", "1402"], "1-6": ["1122", "1402"], "1-5": ["1024", "1536"], "1-4": ["1024", "1536"], "1-1": ["1536", "1024"], "1-2": ["1122", "1402"], "1-3": ["1024", "1536"], "1-0": ["1122", "1402"]};
const photo=(i,j,t)=>`<button class="photo" data-pic="${j}" aria-label="Увеличить · ${t}"><img src="${src(i,j)}" alt="${t}" ${j>1?'loading="lazy"':''} width="${dims[i+"-"+j][0]}" height="${dims[i+"-"+j][1]}"></button>`;
function protocol(p){
const names=p.names.map(short);
return `<div class="numbers"><table><thead><tr>${['Судья',...names,'Дуэт','Серия'].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${p.scores.map((r,j)=>`<tr><th>${judges[j].split(' ')[1]}</th>${r.map(v=>`<td>${fmt(v/10,1)}</td>`).join('')}</tr>`).join('')}</tbody></table>
<p>Лично · 60% &nbsp; / &nbsp; Дуэт · 25% &nbsp; / &nbsp; Серия · 15%</p>
${p.names.map((n,k)=>`<div class="result"><span>${n}</span><b>${fmt(points(p,k)/7000)}</b></div>`).join('')}</div>`
}
const jumps=[['talk','Переговоры'],['shoot','Съёмка'],['after','Интервью'],['jury','Жюри'],['table','Баллы']];
function story(p,i){
return `<div class="hero">${photo(i,0,p.names.join(' и '))}<header><small>Пара &nbsp; ${num(i)} / 05</small><h1>${p.title}</h1><div class="by">${p.names.join('<br>')}</div><p>${p.lead}</p></header></div>
<div class="jump">${jumps.map(([id,label])=>`<a href="#${i}-${id}">${label}</a>`).join('')}</div>
<section id="talk" class="read"><small>01 &nbsp; / &nbsp; Харпер Вэнс</small><h2>Переговоры</h2>${lines(p.talk)}</section>
<section id="shoot"><small>02 &nbsp; / &nbsp; Шесть сцен</small><h2>${p.title}</h2>
${p.frames.map(([t,l],k)=>`<figure id="f${k+1}">${photo(i,k+1,t)}<figcaption><small>${i===4?['01','02','03','04 A','04 B','05','06'][k]:num(k+1)} / 06</small><h3>${t}</h3>${lines(l)}</figcaption></figure>`).join('')}
${p.manual?`<aside><small>Из инструкции</small><p>${p.manual}</p></aside>`:''}</section>
<section id="after" class="read"><small>03 &nbsp; / &nbsp; После съёмки</small><h2>За кулисами</h2>${lines(p.after)}</section>
<section id="jury" class="read"><small>04 &nbsp; / &nbsp; Судейская ложа</small><h2>Семь голосов</h2>${p.pre?lines(p.pre):''}
<button class="expand">Раскрыть все отзывы</button>
${p.jury.map((s,k)=>`<details id="j${k+1}"><summary>${judges[k]}<span>${p.names.map((n,b)=>short(n)+' '+fmt(p.scores[k][b]/10,1)).join(' · ')}</span></summary><div>${lines(s)}<small>Дуэт ${fmt(p.scores[k][2]/10,1)} · Серия ${fmt(p.scores[k][3]/10,1)}</small></div></details>`).join('')}</section>
<section id="table"><small>05 &nbsp; / &nbsp; Протокол ${num(i)}</small><h2>Баллы</h2>${protocol(p)}</section>
<div class="go"><a href="#${i===1?'index':i-1}">← ${i===1?'Обложки':'Предыдущая пара'}</a><a href="#${i===5?'scores':i+1}">${i===5?'Итоги этапа':book[i].title} →</a></div>`
}
function results(){
const people=book.flatMap((p,i)=>p.names.map((n,j)=>({n,i,v:points(p,j),a:sum(p,j)}))).sort((a,b)=>b.v-a.v);
const pairs=book.map((p,i)=>({n:p.names.map(short).join(' × '),i,v:points(p,0)+points(p,1),a:sum(p,2),b:sum(p,3)})).sort((a,b)=>b.v-a.v);
const table=(r,duo)=>`<div class="numbers"><table><thead><tr><th>№</th><th>${duo?'Пара':'Участница'}</th>${duo?'<th>Дуэт</th><th>Серия</th>':'<th>Лично</th>'}<th>Итог</th></tr></thead><tbody>${r.map(x=>`<tr><td>${r.findIndex(y=>y.v===x.v)+1}</td><th><a href="#${x.i+1}-table">${x.n}</a></th><td>${fmt(x.a/70)}</td>${duo?`<td>${fmt(x.b/70)}</td>`:''}<td><b>${fmt(x.v/(duo?14000:7000))}</b></td></tr>`).join('')}</tbody></table></div>`;
return `<header class="mast"><small>18 октября · Без выбывания</small><h1>Итоги <em>этапа</em></h1></header><section><h2>Десятка</h2><p class="dnfo">Личный балл каждой участницы даёт 60% итога. Взаимодействие в паре даёт 25%, художественная ценность серии — 15%. Округление после расчёта. Нажмите на имя, чтобы открыть протокол.</p>${table(people,false)}</section><section><h2>Пять дуэтов</h2><p class="dnfo">Итог пары — среднее двух результатов с учётом личных оценок.</p>${table(pairs,true)}</section><section class="read"><small>После объявления</small><h2>Опять она</h2>${lines(window.DuetEnd)}</section><div class="go"><a href="#index">К обложкам ↑</a><a href="zodiac.html">Знаки зодиака →</a></div>`
}
let cur=null,idx=0;
const dlg=document.createElement('dialog');dlg.id='duViewer';dlg.setAttribute('aria-label','Просмотр фотографий');
dlg.innerHTML='<button aria-label="Закрыть" class="close">×</button><div><img alt=""></div><footer><button aria-label="Назад">←</button><span aria-live="polite"></span><button aria-label="Вперёд">→</button></footer>';
document.body.append(dlg);
const [close,prev,next]=dlg.querySelectorAll('button'),pic=dlg.querySelector('img');
function show(n){
const p=book[Number(cur)-1];idx=(n+p.frames.length+1)%(p.frames.length+1);
pic.parentElement.classList.remove('zoom');pic.src=src(cur,idx);
pic.alt=idx?p.frames[idx-1][0]:p.names.join(' и ');dlg.querySelector('span').textContent=pic.alt;
if(!dlg.open)dlg.showModal();
}
close.onclick=()=>dlg.close();prev.onclick=()=>show(idx-1);next.onclick=()=>show(idx+1);
pic.onclick=()=>pic.parentElement.classList.toggle('zoom');
dlg.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click()};
let touch;
dlg.ontouchstart=e=>touch=e.touches.length===1?e.touches[0]:null;
dlg.ontouchend=e=>{if(!touch||pic.parentElement.classList.contains('zoom'))return;let dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)show(idx-Math.sign(dx));touch=null};
function render(){
if(dlg.open)dlg.close();
const m=location.hash.match(/^#([1-5]|scores|index)(?:-(talk|shoot|after|jury|table|j[1-7]|f[1-7]))?$/),k=m?.[1]||'index',sec=m?.[2],p=book[Number(k)-1];
if(cur!==k){
cur=k;el.style.setProperty('--ink',p?.color||'#ebcaa1');
el.innerHTML=nav()+(p?story(p,+k):k==='scores'?results():home())+'<div class="back"><a href="top-10.html">← Десять имён</a>　<a href="zodiac.html">Знаки зодиака →</a></div>';
const s=el.querySelector('select');s.value=k;s.onchange=()=>location.hash=s.value;
el.querySelectorAll('[data-pic]').forEach(b=>b.onclick=()=>show(+b.dataset.pic));
const exp=el.querySelector('.expand');
if(exp)exp.onclick=()=>{const all=[...el.querySelectorAll('#jury details')],open=all.some(d=>!d.open);all.forEach(d=>d.open=open);exp.textContent=open?'Свернуть отзывы':'Раскрыть все отзывы'};
document.title=(p?.title|| (k==='scores'?'Итоги этапа':'Пять пар'))+' · Мисс Разделённый мир 2061';
}
let target=sec&&document.getElementById(sec);
if(target){if(target.tagName==='DETAILS')target.open=true;target.scrollIntoView({behavior:'instant'})}else scrollTo({top:0,behavior:'instant'});
}
const fit=()=>el.style.setProperty('--bar',bar.offsetHeight+'px');fit();new ResizeObserver(fit).observe(bar);
addEventListener('hashchange',render);render();
})();
