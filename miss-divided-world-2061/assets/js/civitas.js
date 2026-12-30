(()=>{
'use strict';
if(!DWguard())return;
DWinit('chronology.html');
const page=document.currentScript.dataset.page, root=document.querySelector('#zodiac');
if(!DWcheckRound(root))return;
const angels=page==="angels",sport=page==="sport"||angels;
const {players,files,judges,jury,ceremony,bye,pool}=sport?{players:[]}:window.Civitas;
const add=a=>a.reduce((x,y)=>x+y,0),fmt=x=>(x/100).toFixed(2).replace('.',',');
const rows=players.map((p,i)=>{
 const rule=add(p[8]),before=p[9][0]+100*add(p[9].slice(1));
 return {i,p,rule,before,total:before+100*rule};
});
const sorted=k=>[...rows].sort((a,b)=>b[k]-a[k]);
const story=t=>t.trim().split('\n').map(l=>l[0]==='#'?'<h2>'+l.slice(1)+'</h2>':l[0]==='*'?'<small>'+l.slice(1)+'</small>':'<p>'+l+'</p>').join('');
const src=n=>'../assets/media/'+(sport?page:'civitas')+'/'+n+'.webp';
const pic=(n,cap)=>{
 const [w,h]=(angels?Angels.sizes:sport?Sport.sizes:CivitasSizes)[n];
 return '<button class="cvphoto" data-id="'+n+'" aria-label="Увеличить · '+cap+'"><img loading="lazy" decoding="async" src="'+src(n)+'" width="'+w+'" height="'+h+'" alt="'+cap+'"></button>';
};
function table(head,body,cut=0){
 return '<div class="cvscroll" tabindex="0"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+body.map((cells,j)=>'<tr class="'+(j+1===cut?'cut':'')+'">'+cells.map((c,k)=>k===1?'<th scope="row">'+c+'</th>':'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
const link=r=>'<a href="civitas.html#r'+r.i+'">'+r.p[0]+'</a>';
const scores=()=>table(['№','Участница','Итог',...jury.map(s=>s.split(' ')[1])],sorted('rule').map(r=>[1+rows.filter(y=>y.rule>r.rule).length,link(r),r.rule,...r.p[8]]));
const totals=()=>table(['№','Участница','Из 3500','Пары','Зодиак','Ужасы','Музы','Правила','До этапа'],sorted('total').map((r,j)=>[j+1,link(r),fmt(r.total),fmt(r.p[9][0]),...r.p[9].slice(1),r.rule,1+rows.filter(y=>y.before>r.before).length]),5);
const ratings=d=>table(['№','Участница','Доверие','Было','Изм.',...(d===1?['Без света','Смен']:[])],[...rows].sort((a,b)=>b.p[5][d]-a.p[5][d]).map(r=>{
 let a=r.p[5],delta=a[d]-a[d-1];
 return [1+rows.filter(y=>y.p[5][d]>a[d]).length,link(r),a[d]+'%',a[d-1]+'%',(delta>0?'+':'')+delta,...(d===1?[r.p[6]+' ч',r.p[7]]:[])];
}));
let options=[],parts=[];
function part(id,label,html){
 options.push('<option value="'+id+'">'+label+'</option>');
 parts.push('<section class="cvpart" id="'+id+'">'+html+'</section>');
}
const mast=(top,title,sub)=>'<header><small>'+top+'</small><h1>'+title+'</h1><p>'+sub+'</p></header>';
const prose=s=>'<div class="cvtext">'+story(s)+'</div>';
let prev,next;
if(page==='civitas'){
 prev=['muses.html','Десять муз'];next=['five.html','Пять имён'];
 part('start','Открытие',mast('18 октября 2061  /  Второй полуфинал','Её правила','Десять изолированных государств. Полгода у власти. В каждом городе сто тысяч жителей.')+
 '<div class="cvindex">'+players.map((p,i)=>'<a href="#r'+i+'"><img width="360" height="420" loading="lazy" src="'+src(p[4][0])+'" alt=""><span>'+p[0]+'</span></a>').join('')+'</div>'+
 prose(`#FORGE CIVITAS
Над десятью макетами зажёгся утренний свет. На улицах появились машины, в витринах открылись жалюзи. Харпер покосилась на дворец Новой Праги.
— Валентина, скажите, пожалуйста, у вас там действительно бассейн с подогревом на крыше?
— Конечно.
— Просто уточняю. Эта информация нам сегодня пригодится.
— А что?
— Начинаем!
*1 января · Условия
Каждой достались 2 500 км², миллиард кредитов и нулевой долг. Безработица — 8%, бедность — 12%, энергетический резерв — 15%. Между городами нет связи. Внешней помощи и мета-сил у правительниц нет.
*12 февраля · Мороз
Минус 31 градус. До 17 февраля после аварии на электростанции не хватает тепла и электричества.
*9 марта · Проходная
Бастует крупнейшее предприятие. 3 200 работников, невыплаченные сверхурочные и скрытые травмы.
*2 апреля · Три поставщика
За тремя компаниями стоит одна семья, связанная с заместителем министра торговли.
*27 апреля — 1 июля
Паника у банковских касс, майский митинг против дороговизны, публикация частных архивов и попытка сменить власть. На 182-м дне симуляцию остановили.`)+
 '<p class="credit">Открытие, устройство государств и первые решения даны в редакционном пересказе. Выберите участницу или перейдите к <a href="#report">сравнению городов</a>.</p>');
 players.forEach(([name,state,title,law,photos,trust,hours,lost,marks,_,jan,winter,summer],i)=>{
 const stills=photos.slice(0,-2);
 part('r'+i,name,mast(String(i+1).padStart(2,'0')+' / '+name,state,title)+
 '<div class="cvgallery">'+stills.map((n,k)=>pic(n,name+' · '+['Первый день','Над макетом','Кабинет'][k])).join('')+'</div>'+
 prose('*Устройство власти\n'+law+'\n#Первые решения\n'+jan)+
 '<div class="cvpair">'+pic(photos.at(-2),name+' · Сто дней')+prose('*День 100 · Доверие '+trust[1]+'%\n#Первые сто дней\n'+winter)+'</div>'+
 '<div class="cvpair flip">'+pic(photos.at(-1),name+' · Цена власти')+prose('*День 182 · Доверие '+trust[2]+'%\n#Цена власти\n'+summer)+'</div>'+
 (i===3?'<details id="files"><summary>Личный архив · 27 файлов</summary>'+prose(files)+'</details>'+prose(`Парламент потребовал отставки премьера и независимого контроля над бюджетом двора.
— Я тебя увольнять не буду.
— Валя, они могут поставить вопрос о твоём отречении.
— Пусть ставят.
Валентину спасли два голоса. Бюджет двора заморозили. Рейтер остался.`):'')+
 '<div class="cvstat">Доверие  ·  '+trust.join('% → ')+'%</div><details><summary>Семь судей · '+add(marks)+' из 700</summary>'+jury.map((j,k)=>'<p>'+j+' — '+marks[k]+'</p>').join('')+'</details>');
 });
 part('report','Два опроса',mast('Сравнение городов','Доверие жителей','Процент поддержки в симуляции. В общий зачёт идут только оценки жюри.')+
 '<h2>10 апреля</h2>'+ratings(1)+'<p class="credit">Максимальное непрерывное отключение в жилых домах и число смен, потерянных из-за забастовки. Изменение доверия в процентных пунктах.</p><h2>1 июля</h2>'+ratings(2));
 part('jury','Оценки и судьи',mast('Закрытие симуляции','Судейский протокол','Ольга Гончарова и Арвенна Йорет разделили первое место. У обеих по 692 балла.')+prose(`На макетах зажглись окна. Натали помахала своему городу.
— А они теперь исчезнут? — спросила Нанами.
— Состояние каждой симуляции будет сохранено в архиве FORGE.
— А можно будет потом посмотреть, как у них дела?
— Можно, — ответил Вистнер.
Валентина подняла руку.
— А конкретного человека из симуляции можно сохранить отдельно?
— Валентина…
— Да я просто спросила!`)+scores()+'<p class="credit">Управление и устойчивость государства дают по 25%, благополучие жителей — 20%, действия в кризис и личная ответственность — по 15%. У каждого судьи 100 баллов.</p>'+prose(judges));
}else if(page==='five'){
 prev=['civitas.html#jury','Её правила'];next=['pool.html','До рассвета'];
 part('start','Церемония',mast('18 октября  /  23:40  /  Нейтраль-Ат','Пять имён','Из десяти участниц в финал выйдут пятеро.')+prose(ceremony));
 part('bye','Последнее слово',mast('На сцене','Последнее слово','Пятеро покидают конкурс.')+prose(bye));
 part('results','Общий зачёт',mast('Второй полуфинал  /  10 → 5','Итоговая таблица','Каждый из пяти конкурсов даёт 20% результата. Первые пять участниц проходят в финал.')+totals()+'<p class="credit">Разрыв на границе финала — 2,20 балла. В «Пяти парах» 60% дают личные оценки, 25% — взаимодействие и 15% — серия. Баллы сохранены до сотых. Последняя колонка показывает место до «Её правил».</p><h2>Её правила · Семь оценок</h2>'+scores());
}else if(angels){
 prev=['sport.html','VOGUE SPORT'];next=['../chronology.html','Хроника'];
 Angels.render({part,pic,prose,table,mast,add});
}else if(sport){
 prev=['pool.html','До рассвета'];next=['angels.html','FALLEN ANGELS'];
 Sport.render({part,pic,prose,table,mast,add});
}else{
 prev=['five.html','Пять имён'];next=['sport.html','VOGUE SPORT'];
 part('start','У бассейна',mast('19 октября 2061  /  Нейтраль-Ат','До рассвета','Судей нет. Харпер нет. Фотографу разрешили остаться, пока он не попросит кого-нибудь улыбнуться.'));
 pool.forEach(([id,time,title,copy],k)=>part('p'+id,title,'<div class="cvheading"><small>'+time+'  /  '+(k<4?'Ужин пяти финалисток':'После полуночи')+'</small><h2>'+title+'</h2></div>'+pic(id,title)+prose(copy)));
}
root.innerHTML='<div class="zn"><a href="../chronology.html">Хроника</a><select aria-label="Перейти к разделу">'+options.join('')+'</select><button id="openpics">Фото</button></div>'+parts.join('')+'<div class="end"><a href="'+prev[0]+'">← '+prev[1]+'</a><a href="'+next[0]+'">'+next[1]+' →</a></div>';
const sel=root.querySelector('select');
function jump(){let t=document.getElementById(location.hash.slice(1));if(!t||!root.contains(t))return;if(t.tagName==='DETAILS')t.open=true;t.scrollIntoView();}
sel.onchange=()=>{location.hash=sel.value;jump()};
addEventListener('hashchange',jump);requestAnimationFrame(jump);
const blocks=[...root.querySelectorAll('.cvpart')];
function sync(){sel.value=(blocks.filter(t=>t.getBoundingClientRect().top<=112).pop()||blocks[0]).id}
addEventListener('scroll',sync,{passive:true});
let shots=[...root.querySelectorAll('.cvphoto')];
if(!shots.length){document.querySelector('#openpics').replaceWith(Object.assign(document.createElement('a'),{href:'#results',textContent:'Итоги'}));return}
const dlg=document.createElement('dialog');dlg.id='zview';
dlg.innerHTML='<button aria-label="Закрыть">×</button><img alt=""><footer><button aria-label="Назад">‹</button><span></span><button aria-label="Далее">›</button></footer>';
document.body.append(dlg);
const [close,back,forward]=dlg.querySelectorAll('button'),img=dlg.querySelector('img');
let pos=0,x=0,y=0;
function show(k){pos=(k+shots.length)%shots.length;let target=shots[pos];img.src=src(target.dataset.id);img.alt=target.firstChild.alt;dlg.querySelector('span').textContent=(pos+1)+' / '+shots.length+' · '+img.alt;if(!dlg.open)dlg.showModal()}
shots.forEach((s,j)=>s.onclick=()=>show(j));
root.querySelector('#openpics').onclick=()=>show(Math.max(0,shots.findIndex(s=>s.getBoundingClientRect().bottom>70)));
close.onclick=()=>dlg.close();back.onclick=()=>show(pos-1);forward.onclick=()=>show(pos+1);
dlg.onkeydown=e=>{if(e.key==='ArrowRight')forward.click();if(e.key==='ArrowLeft')back.click()};
dlg.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};
dlg.ontouchend=e=>{let dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)show(pos+(dx>0?-1:1))};
})();
