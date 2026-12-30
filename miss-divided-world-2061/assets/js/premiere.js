DWgate(()=>{
const dest=sessionStorage.getItem('miss_return');
sessionStorage.removeItem('miss_return');
if(dest&&dest.startsWith(location.pathname.replace(/index\.html$/,'') )&&!dest.startsWith('//')&&dest!==location.pathname){location.replace(dest);return}
const {titles:ch,arrivals}=edition,cs=DW.contestants.map(c=>({...c,fac:c.faction,port:DWimg(c.img.system_1x1),cin:c.album('portrait'),dress:DWimg(c.img.final_look),arr:arrivals[c.slug],voice:DW.performances[c.slug].voices?.[0]})),rank=DW.rankings,scores=DW.scores,jury=DW.jury.map(j=>j.name),id=DW.jury.map(j=>j.id),perf=DW.performances,aw=DW.awards;
function look(c,k){return c.looks[k]||''}
const models=cs.slice().sort((x,y)=>x.name.localeCompare(y.name,'ru'));
function turnLook(button){
 const rear=button.textContent==='Архив · со спины';
 document.querySelectorAll('.model img').forEach(img=>img.src=rear?'assets/img/look-07-back.webp':look(cs[state.a],5));
 button.textContent=rear?'К платью':'Архив · со спины';
}
function gallery(i,k){const models=available(k);
 const tab=(label,r)=>btn(label,"go('gallery',"+i+","+r+",true)",r===k?'selected':'');
 return wrap('<h1>Подиум</h1><div class="looks">'+tab('Купальники',4)+tab('Платья',5)+tab('Костюмы',6)+'</div><div class="contact">'+models.map(c=>nav('<img loading="lazy" alt="" src="'+look(c,k)+'"><span>'+c.name+'</span>','runway',cs.indexOf(c),k,c===cs[i]?'current':'')).join('')+'</div>','album')
}

const modes=['Два выхода','Ателье','Дневник выхода'];
const studioPage=['duet','atelier','diary'];
function studioTabs(i,k,page){
 return '<div class="stabs">'+modes.map((t,j)=>btn(t,"go('"+studioPage[j]+"',"+i+","+k+","+(page!=='runway')+")",page===studioPage[j]?'chosen':'')).join('')+'</div>';
}
function available(k){return models.filter(c=>c.looks[k])}
function studio(i,k){const models=available(k); if(!models.includes(cs[i]))return gallery(i,k);
 const c=cs[i],page=state.page,mode=studioPage.indexOf(page),n=models.indexOf(c),p=perf[c.slug],d=p[round[k]];
 const pic=r=>'<img alt="'+c.name+' · '+p[round[r]].concept+'" src="'+look(c,r)+'">';
 const move=j=>btn(j>0?'→':'←',"go('"+page+"',"+cs.indexOf(models[(n+j+models.length)%models.length])+","+k+",true)",'circle');
 const tabs=[4,5,6].filter(r=>look(c,r)).map(r=>btn(r===4?'Купальник':r===5?'Платье':'Костюм',"go('"+page+"',"+i+","+r+",true)",r===k?'chosen':'')).join('');
 const footer='<div class="line cycle">'+move(-1)+'<select aria-label="Участница" onchange="go(\''+page+'\',Number(this.value),'+k+',true)">'+models.map(m=>'<option value="'+cs.indexOf(m)+'" '+(m===c?'selected':'')+'>'+m.name+'</option>').join('')+'</select>'+move(1)+'</div>';
 let frame,copy;
 if(mode===0){
 frame='<div class="sframe duo">'+pic(4)+pic(5)+'<i aria-hidden="true">‹　›</i><input aria-label="Слева купальник, справа платье" type="range" min="0" max="100" value="50" oninput="this.parentNode.style.setProperty(\'--x\',this.value+\'%\')"></div>';
 copy='<div class="stabs">'+btn('Рядом',"pairView(this)")+'</div><h1>'+c.name+'</h1>'+[4,5].map(r=>'<div class="srole"><small>'+(r===4?'Купальник':'Платье')+'</small>'+nav(p[round[r]].concept+' '+arrow,'atelier',i,r)+'</div>').join('');
 }else if(mode===1){
 frame='<div class="sframe cloth" style="--focus:'+(d.focus||48)+'%">'+pic(k)+btn('Весь образ',"clothView(this)")+'</div>';
 copy='<div class="stabs">'+tabs+'</div><h1>'+d.concept+'</h1><p>'+d.silhouette+' '+d.detail+'</p>';
 }else{
 frame='<div class="sframe scene">'+pic(k)+'<section><div class="k">'+c.name+'</div><h2>'+d.concept+'</h2><p>'+d.climax+'</p></section></div>';
 copy='<div class="stabs">'+tabs+'</div><h1>'+c.name+'</h1><p>'+c.motive+'</p>';
 }
 return '<div class="studio m'+mode+'"><div class="shead">'+btn('← Подиум',"go('runway',"+i+","+k+",true)")+'<span class="k">'+num(n+1)+' / '+models.length+'</span></div>'+studioTabs(i,k,page)+'<div class="studioBody">'+frame+'<article>'+copy+footer+'<div class="line">'+nav('Все образы','gallery',i,k)+nav('Досье '+arrow,'profile',i)+'</div></article></div></div>';
}
function clothView(b){b.textContent=b.parentNode.classList.toggle('whole')?'Крупный план':'Весь образ'}
function pairView(b){b.textContent=document.querySelector('.duo').classList.toggle('side')?'Сдвигать':'Рядом'}
Object.assign(window,{clothView,pairView})

function runway(i,k){const models=available(k); if(!models.includes(cs[i]))return gallery(i,k);
 let c=cs[i];if(!c)c=models[0];i=cs.indexOf(c);
 const n=models.indexOf(c);k=[5,6].includes(k)?k:4;
 const d=perf[c.slug][round[k]];
 const button=(name,r)=>btn(name,"go('runway',"+i+","+r+",true)",k===r?'selected':'');
 const move=j=>btn(j>0?'→':'←',"go('runway',"+cs.indexOf(models[(n+j+models.length)%models.length])+","+k+",true)",'circle');
 return '<div class="runway"><div class="model"><button aria-label="Увеличить фотографию" onclick="document.getElementById(\'zoom\').showModal()"><img src="'+look(c,k)+'" alt="'+c.name+'"></button><dialog id="zoom"><button onclick="this.parentElement.close()" aria-label="Закрыть"><img src="'+look(c,k)+'" alt="'+c.name+'"><span>×</span></button></dialog></div><article><div class="line">'+bye()+'<span class="k">Подиум &nbsp; / &nbsp; '+num(n+1)+' из '+models.length+'</span></div><h1>'+c.name+'</h1>'+studioTabs(i,k,'runway')+'<div class="looks">'+button('Купальник',4)+button('Платье',5)+(look(c,6)?button('Костюм',6):'')+'</div><div class="line cycle">'+move(-1)+'<select aria-label="Участница" onchange="go(\'runway\',Number(this.value),'+k+',true)">'+models.map(m=>'<option value="'+cs.indexOf(m)+'" '+(m===c?'selected':'')+'>'+m.name+'</option>').join('')+'</select>'+move(1)+'</div><div class="line runlinks">'+nav('Все образы','gallery',i,k)+(c.slug==='ольга-гончарова'&&k===5?btn('Архив · со спины','turnLook(this)'):'')+'</div><h3><em>'+d.concept+'</em></h3><p>'+d.silhouette+' '+d.detail+'</p>'+(c.slug==='ольга-гончарова'?'<details><summary>Карта татуировок</summary><p>На животе — День Стеклянных Стен. На спине — Тенебрия. Правую руку Ольга отвела под операции своего отдела, левую — под мета-силы. На правой ноге записана история Рубежа и устройства державы, на левой — Великое Обращение, церковь и Исповедь.</p></details>':'')+nav('Смотреть выход '+arrow,'perf',i,k)+' &nbsp; '+nav('Досье '+arrow,'profile',i)+'</article></div>'
}
function addLinks(p,a,b){
 let links={index:'chronology.html',list:'contestants.html',jury:'jury.html',after:'epilogue.html',results:'leaderboard.html',profile:'contestants/participant.html?slug='+cs[a]?.slug,chapter:DW.timeline[a]?.href,perf:DW.timeline[b]?.href+'#p-'+cs[a]?.slug};
 const link=(url,title)=>'<a class="deep" href="'+url+'">'+title+' ↗</a>';
 if(p==='chapter'&&[4,5,6].includes(a)&&!$('.wrap .primary')?.textContent.includes('Показать'))$('.wrap .tools')?.insertAdjacentHTML('beforeend',nav('Подиум','runway',cs.indexOf(models[0]),a));if(p==='menu'){
 $('.menuview').insertAdjacentHTML('beforeend',link('chronology.html','Полная хроника')+link('rules.html','Регламент')+link('awards.html','Награды')+link('final.html','Финал')+link('../characters/index.html','Персонажи'));
 $('.menuview').insertAdjacentHTML('afterend',btn(DWspoilers()?'Скрыть итоги':'Открыть весь архив со спойлерами','DWsetSpoilers(!DWspoilers());render()'));
 }
 if(links[p]&&!$('.wrap h1')?.textContent.includes('Итоги конкурса')&&(!['after','results','chapter'].includes(p)||!$('.wrap .primary')?.textContent.includes('Показать'))){
 const title=({profile:'Полное досье',chapter:'Читать главу целиком',perf:'Полный репортаж',list:'Каталог с фильтрами',index:'Полная хроника',results:'Полная таблица',after:'Все истории'})[p]||'Судейская ложа';
 $('.wrap .back')?.insertAdjacentHTML('afterend',link(links[p],title));
 }
 if(p==='profile')$('article .note').insertAdjacentHTML('afterend','<div class="looks">'+labels.map((t,k)=>nav(t,'frame',a,k)).join('')+'</div>');
 if(p==='profile'&&look(cs[a],4))$('article .sub').insertAdjacentHTML('afterend','<div class="pair">'+[4,5,6].filter(k=>look(cs[a],k)).map(k=>nav('<img src="'+look(cs[a],k)+'" alt="'+ch[k][0]+'">','runway',a,k,'')).join('')+'</div>');
}

const app=document.querySelector('#app'),$=s=>document.querySelector(s),by=s=>cs.find(c=>c.slug===s),num=n=>String(n).padStart(2,'0'),fx=n=>n.toFixed(4).replace('.',','),alpha=cs.slice().sort((a,b)=>a.name.localeCompare(b.name,'ru')),arrow='<span class="arrow">→</span>';
const round={22:'hidden',2:'presentation',3:'interview',4:'swimwear',5:'gown',6:'costume',9:'manifesto',10:'improv',12:'stage_question',13:'talent',16:'final_look',17:'photo',18:'final_question',20:'last_word'},cuts={8:['prelim',20],11:['semifinal',10],14:['top10',5],19:['top5',3]},stage=[-1,2,4,10,9,3],faces=[10,2,9,16,0,4,6,1,3,...alpha.map(x=>cs.indexOf(x)).filter(n=>![10,2,9,16,0,4,6,1,3].includes(n))],fmts=['Представление — 13,5 %, интервью — 9 %, купальники — 27 %, вечернее платье — 22,5 %, фракционный костюм — 18 %, «Скрытые таланты» — 10 %.','Второй отбор складывается из предыдущего результата (55 %), манифеста (25 %) и «Пантеона» (20 %).','Отбор в пятёрку зависит от предыдущего результата (45 %), личного вопроса (25 %) и шоу «Без границ» (30 %).','Тройку определяют заново. Финальный образ даёт 40 %, фотосессия — 35 %, ответ на общий вопрос — 25 %.','Оценка за корону складывается из финального образа (40 %), ответа на общий вопрос (30 %) и последней речи (30 %).'];
let state={page:'home',a:0},stack=[],seen=new Set(),saved=0,day=16,query='',fac='',cover=0,model=0;
try{let d=JSON.parse(localStorage.getItem('mdw_reader61'));if(d){seen=new Set(d.seen);saved=d.saved}}catch{}
function remember(){try{localStorage.setItem('mdw_reader61',JSON.stringify({seen:[...seen],saved}))}catch{}}
function go(page,a=0,b=0,replace=false){if(page==='perf'&&(b===9||b===10)){location.href=DW.timeline[b].href+'#p-'+cs[a].slug;return}if(page==='chapter'&&['riviera','manifesto','improv','top-10','duets','zodiac','horror','muses','civitas','five','pool','sport','angels'].includes(DW.timeline[a]?.key)){location.href=DW.timeline[a].href;return}if(!replace)stack.push({...state,y:scrollY});state={page,a,b};render()}
function back(){state=stack.pop()||{page:'home'};render(state.y||0)}
function reset(){DWsetSpoilers(false);for(let k=0;k<sessionStorage.length;k++){const name=sessionStorage.key(k);if(name.startsWith('opened:')&&name.includes('/miss-divided-world-2061/'))sessionStorage.setItem(name,'no')}seen.clear();saved=0;remember();stack=[];go('home',0,0,true)}
function btn(t,act,cls='txt'){return '<button class="'+cls+'" onclick="'+act+'">'+t+'</button>'}
function nav(t,p,a=0,b=0,cls='txt'){return btn(t,"go('"+p+"',"+a+","+b+")",cls)}
function header(p){return '<header class="'+(['home','faces'].includes(p)?'overlay':'')+'">'+nav('<svg viewBox="0 0 50 41" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 9L10 33L19 16L25 3L32 20L40 32L48 9L31 27H19ZM11 38H39M13 7L25 31L37 7"/></svg>2061','home',0,0,'logo')+'<div class="nav">'+[['Эфир','home'],['Лица','faces'],['Дневник','days']].map(([n,v])=>nav(n,v,0,0,p==v?'on':'')).join('')+'</div><button class="menu" aria-label="Меню" onclick="'+(p=='menu'?'back()':"go('menu')")+'"></button></header>'}
function change(k){if(state.page=='home')cover=(cover+k+stage.length)%stage.length;else model=(model+k+faces.length)%faces.length;render()}
function arrows(i,len){return '<div class="dots"><span class="num">'+num(i+1)+' / '+num(len)+'</span><button class="circle" aria-label="Назад по галерее" onclick="change(-1)">←</button><button class="circle" aria-label="Вперёд по галерее" onclick="change(1)">→</button></div>'}
function home(f){let i=f?faces[model]:stage[cover],c=i===-1?{name:'Нейтраль-Ат',fac:'Амфитеатр',cin:'assets/img/stage.webp'}:cs[i],t=f?c.name.replace(' ','<br><em>')+(c.name.includes(' ')?'</em>':''):'<em>Мисс</em><br>Разделённый<br>мир<sup>2061</sup>';
return '<section class="hero '+(f?'sheet':'')+'"><img class="art '+(i===-1?'stage':'')+'" alt="'+c.name+'" src="'+c.cin+'"><div class="main"><div class="k">'+(f?'Мисс Разделённый мир &nbsp; / &nbsp; '+c.fac:'Мыс Доброй Надежды &nbsp; / &nbsp; 12–19 октября')+'</div><h1>'+t+'</h1>'+(f?'<p class="quote">'+c.arr+'</p>':'<p>Впервые за десять лет по обе стороны Рубежа смотрят одну и ту же передачу.</p>')+'<div class="tools">'+(f?nav('Открыть портрет '+arrow,'profile',i,0,'primary')+nav('Все 43 участницы','list'):nav((seen.size?'Продолжить':'Начать хронику')+' '+arrow,'chapter',saved,0,'primary')+nav('Подиум','runway',cs.indexOf(models[0]),4)+'<a href="talents.html" class="txt" style="color:var(--gold)">Конкурс талантов ↗</a><a href="chronology/duets.html" class="txt" style="color:var(--gold)">Пять пар ↗</a><a href="chronology/zodiac.html" class="txt" style="color:var(--gold)">Знаки зодиака ↗</a><a href="chronology/horror.html" class="txt" style="color:var(--gold)">Королевы крика ↗</a><a href="chronology/muses.html" class="txt" style="color:var(--gold)">Десять муз ↗</a>')+'</div></div><div class="bottom">'+(f?'<span class="cap"><small>На причале</small>13 октября</span>':nav('<div class="cap"><small>'+c.fac+'</small><strong>'+c.name+'</strong></div>',i===-1?'chapter':'profile',Math.max(0,i),0,''))+arrows(f?model:cover,f?faces.length:stage.length)+'</div></section>'}
const chapterNo=i=>DWorder.indexOf(i)+1;
const following=i=>DWorder[chapterNo(i)];
function item(i){let t=ch[i];return nav('<span class="num">'+num(chapterNo(i))+'</span><span><h3>'+t[0]+'</h3><p>'+t[1]+'</p></span>'+arrow,'chapter',i,0,'entry')}
function days(){let list=DWorder.map(i=>parseInt(ch[i][2])==day?item(i):'').join('');return '<div class="paper"><div class="wrap"><div class="k">Программа конкурса &nbsp; / &nbsp; Октябрь 2061</div><h1>'+day+' <em>октября</em></h1><div class="days">'+Array.from({length:8},(_,k)=>btn(12+k,'day='+(12+k)+';render()',day==12+k?'on':'')).join('')+'</div><div class="daygrid"><img alt="" src="'+cs[[1,0,10,9,3,6,16,4][day-12]].cin+'"><div class="entries">'+list+'</div></div></div></div>'}
const bye=()=>btn('← &nbsp; Назад','back()','back');
function wrap(s,cls=''){return '<div class="wrap"><div class="'+cls+'">'+bye()+s+'</div></div>'}
function title(k,t,s=''){return '<div class="k">'+k+'</div><h1>'+t+'</h1>'+(s?'<p class="sub">'+s+'</p>':'')}
function menu(){return wrap('<div class="k">Мисс Разделённый мир · 2061</div><div class="menuview"><a class="deep" href="chronology/riviera.html">Эфир Харпер · Полуфинал ↗</a><a class="deep" href="chronology/manifesto.html">Манифесты · 20 выступлений ↗</a><a class="deep" href="chronology/pantheon.html">Пантеон · 20 богинь ↗</a><a class="deep" href="chronology/top-10.html">Десять имён · Итоги полуфинала ↗</a><a class="deep" href="chronology/duets.html">Пять пар · Фотосессии ↗</a><a class="deep" href="chronology/zodiac.html">Знаки зодиака · 10 серий ↗</a><a class="deep" href="chronology/horror.html">Королевы крика · 10 фильмов ↗</a><a class="deep" href="chronology/muses.html">Десять муз · 30 снимков ↗</a><a class="deep" href="chronology/civitas.html">Её правила · 182 дня ↗</a><a class="deep" href="chronology/five.html">Пять имён · Итоги второго полуфинала ↗</a><a class="deep" href="chronology/pool.html">До рассвета · У бассейна ↗</a><a class="deep" href="chronology/sport.html">Финал · VOGUE SPORT ↗</a><a class="deep" href="chronology/angels.html">Финал · FALLEN ANGELS ↗</a><a class="deep" href="talents.html">Конкурс талантов · 43 соло ↗</a>'+[['Красная дорожка','carpet'],['Подиум','runway'],['Фотосессии','albums'],['Скрытые таланты','hidden'],['Без границ','openTalent'],['Все главы','index'],['Участницы','list'],['За кулисами','chapter'],['Судейская ложа','jury'],['Итоги конкурса','results'],['После эфира','after']].map(([t,p])=>nav(t+arrow,['hidden','openTalent','carpet'].includes(p)?'chapter':p,p==='hidden'?22:p==='openTalent'?13:p==='carpet'?1:p==='chapter'?7:p==='runway'?cs.indexOf(models[0]):0)).join('')+'</div><p class="note">В каждой главе доступна полная версия. В досье видны только уже открытые выступления. Итоговый протокол открывается отдельно.</p>'+btn('Начать заново и скрыть итоги','reset()'),'stack')}
function row(c,i,sub='',last=arrow,action='profile',chidx=0){return nav((i?'<span class="num">'+num(i)+'</span>':'')+'<span><strong>'+c.name+'</strong><small>'+ (sub||c.fac)+'</small></span>'+last,action,cs.indexOf(c),chidx,'row').replace('<span><strong>','<img loading="lazy" alt="" src="'+c.port+'"><span style="flex:1"><strong>')}

const series=['portrait','lagoon','midnight'], labels=['Портреты','Лагуна','После полуночи'];
function tabs(page,i,k){
 return '<div class="looks">'+labels.map((t,r)=>btn(t,"go('"+page+"',"+i+","+r+",true)",r===k?'selected':'')).join('')+'</div>';
}
function albums(i,k){
 return wrap('<h1>Фотосессии</h1>'+tabs('albums',i,k)+'<div class="contact">'+models.map(c=>nav('<img loading="lazy" decoding="async" alt="" src="'+c.album(series[k],true)+'"><span>'+c.name+'</span>','frame',cs.indexOf(c),k,'')).join('')+'</div>','album');
}
function frame(i,k){
 if(!models.includes(cs[i]))return albums(i,k);
 const c=cs[i],n=models.indexOf(c);
 const step=(d,label)=>btn(label,"go('frame',"+cs.indexOf(models[(n+d+models.length)%models.length])+","+k+",true)");
 return wrap(tabs('frame',i,k)+'<div class="print61"><button class="enlarge61" aria-label="Увеличить фото" onclick="this.nextElementSibling.showModal()"><img src="'+c.album(series[k])+'" alt="'+c.name+'"></button><dialog onclick="this.close()"><button aria-label="Закрыть"><img alt="'+c.name+'" src="'+c.album(series[k])+'"><span>×</span></button></dialog><div class="turn61">'+step(-1,'←')+nav(c.name,'profile',i)+step(1,'→')+'</div>'+nav('Все снимки · '+num(n+1)+' / '+models.length,'albums',i,k)+'</div>','album');
}
function list(){return wrap(title('43 участницы &nbsp; / &nbsp; 14 фракций','На причале')+'<div class="line spacer"></div><div class="line"><input aria-label="Имя" placeholder="Найти по имени" oninput="query=this.value;filter()"><select aria-label="Фракция" onchange="fac=this.value;filter()"><option value="">Все фракции</option>'+[...new Set(alpha.map(c=>c.fac))].sort().map(f=>'<option>'+f+'</option>').join('')+'</select></div><div id="gallery" class="gallery"></div>')}
function filter(){let a=alpha.filter(c=>(!fac||fac==c.fac)&&c.name.toLowerCase().includes(query.trim().toLowerCase()));$('#gallery').innerHTML=a.map(c=>nav('<img loading="lazy" alt="" src="'+c.port+'"><strong>'+c.name+'</strong><small>'+c.fac+'</small>','profile',cs.indexOf(c),0,'')).join('')||'<p>Никого не нашли. Попробуйте другую фракцию или часть имени.</p>'}
function profile(i){let c=cs[i],lines=[...seen].sort((a,b)=>chapterNo(a)-chapterNo(b)).filter(k=>round[k]&&scores[round[k]][c.slug]).map(k=>nav(ch[k][0]+arrow,'perf',i,k,'row')).join('');return wrap('<div class="split"><img style="object-fit:contain" src="'+c.cin+'" alt="'+c.name+'"><article>'+title(c.fac,c.name)+'<p class="note">'+c.role+'</p>'+DWappearance(c)+'<div class="k" style="margin:22px 0 10px">Красная дорожка</div>'+Press61.photo('arrivals',Press61.index(c.slug))+'<p class="sub">'+c.arr+'</p>'+(c.albumId?'<p class="quote">«'+perf[c.slug].arrival.first_line+'»</p><div class="tools">'+nav('Подиум','runway',i,4)+'<a class="primary" href="talents.html#act-'+(i+1)+'">'+perf[c.slug].hidden.act+' ↗</a></div><p class="note">Предварительный балл · '+fx(c.total)+'</p>':'<p class="quote">«'+perf[c.slug].arrival.first_line+'»</p>')+(c.voice?'<div class="rule"></div><div class="k">О ней &nbsp; / &nbsp; '+by(c.voice.by).name+'</div><p class="quote">«'+c.voice.text.replace(/^«|»$/g,'')+'»</p>':'')+'<div class="rule"></div><div class="k">В прочитанных главах</div>'+(lines||'<p class="note">Здесь появятся выступления по мере чтения хроники.</p>')+'<div class="tools">'+nav('Все участницы','list')+btn('Следующий портрет →',"go('profile',"+cs.indexOf(alpha[(alpha.indexOf(c)+1)%cs.length])+",0,true)")+'</div></article></div>')}
function directory(){return wrap(title('Октябрь 2061 &nbsp; / &nbsp; Восемь дней','Хроника конкурса')+DWorder.map((i,n)=>(!n||ch[i][2]!=ch[DWorder[n-1]][2]?'<div class="spacer"></div><div class="k">'+ch[i][2]+'</div>':'')+item(i)).join(''),'stack')}
function shield(k,h,s,act){return wrap(title(k,h,s)+'<div class="tools">'+btn('Показать '+arrow,act,'primary')+nav('К оглавлению','index')+'</div>','stack')}
function reveal(i){seen.add(i);saved=i;remember();render()}
const story={
0:'За неделю до открытия переговоры едва не сорвались. Трижды. Тенебрион требовал отдельную ложу для духовенства. Единая Америка хотела сама распоряжаться сигналом. Ракшасы прислали «наблюдателей». На мысе к этому слову отнеслись со всей серьёзностью.|К тому времени, когда договорились, на плавучем острове уже третий день жила пресса.|С трибун амфитеатра «Нейтраль-Ат» видно воду под кольцом сцены. Восемь проходов сходятся у подиума, который уходит прямо в лагуну. Стоит включить свет, и снизу загорается вторая сцена.|<h2>«Разлом»</h2>Серебряный обруч собран из отдельных пластин. Вдоль швов идут тонкие прожилки синей стали, тёмного золота и перламутра. В одном из восьми лучей спрятан световод. Когда корону наденут, свет очертит лицо победительницы.|Пока место в центре сцены пустует. Завтра на остров прибудут сорок три участницы.',
7:"<h2>У зеркала</h2>Вивиан застегнула куртку до подбородка и вытянула руки. Харпер, сидевшая на пуфике у зеркала, подняла глаза. Нимфея смотрела прямо на неё.|@mirror|— Ну как? — спросила Вивиан.|— Очень, — сказала Харпер.|— У меня тут под мышками тянет.|— Я вижу.|— Харп, ты уже минуты три смотришь на Ним.|Продавщица унесла куртку. Вивиан скрылась за занавеской. Харпер уставилась в телефон.|— Она давно знает? — спросила она.|— Про нас? Спроси у неё.|— Я вообще-то всё ещё здесь, — отозвалась Вивиан. — Вы мне брюки подадите?|<h2>Два халата</h2>На крышу принесли два халата. Ульяна надела свой. Лилия сказала, что ей тепло. Через четверть часа Ульяне пришлось вынуть руку из рукава, чтобы под халатом поместилась ещё и сестра.|@sisters|— У тебя свой вон лежит.|— Он холодный.|— Домой со мной поедешь? На неделю хотя бы.|— Ты же через два дня начнёшь спрашивать, когда я отсюда свалю.|— Через три. Я соскучилась.|Лилия долго возилась с поясом, завязала его сразу вокруг обеих.|— А комнату ты мою кому отдала?|— Никому. Из ванной теперь дверь с другой стороны, ночью лоб не расшиби.|Под утро горничная заглянула в спальню с водой. Сёстры спали валетом, как в детстве в отцовской каюте. Ульяна во сне крепко держала Лилию за локоть.|К завтраку Лилия улетела. На крыше по-прежнему лежал аккуратно сложенный халат. Свой Ульяна так и не нашла.|<h2>Кухня Бьянки</h2>В полночь Бьянка достала походную плитку. Мария пришла с ведёрком льда. Кастрюлю кто-то унёс. Бьянка с сомнением повертела в руках ведёрко.|@kitchen|— А его точно можно греть? — спросила Оля.|— Вот сейчас очень важно, чтобы ты перестала задавать вопросы и нашла мне кастрюлю.|К часу ночи на плите уже булькал бульон. В дверях появилась Тенебриа.|— Можно я просто у вас посижу?|— Садись. Лук будешь чистить?|После первой луковицы по щекам Тенебрии потекли слёзы. Бьянка протянула ей вторую.|— Я могу сразу сделать чищеный.|— Так чего ж ты молчала?|— А вы меня тогда оставите?|Оля подвинула ей табуретку. К трём часам они разнесли по этажу одиннадцать чашек. Утром у Бьянки под дверью стояло двенадцать.",
21:'Ведущий подносит микрофон ко рту. Нимфея рядом с ним едва слышно повторяет его вдох.|<h2>Нимфея Эленис</h2>На мгновение свет лёг тонкой каймой вдоль её лица. Нимфея повернулась к Валентине. «Ты как, успела?» Та кивнула и первой поправила ей ленту на плече.'};
function prose(s){return '<div class="body">'+s.split('|').map(v=>v.startsWith('@')?DWstill(v.slice(1)):v.replace(/^(<h2>.*?<\/h2>)?(.*)$/,'$1<p>$2</p>')).join('')+'</div>'}
function next(i){if(i===8)return '<div class="rule"></div>'+nav("Все главы","index")+nav("Красная дорожка "+arrow,"chapter",following(i));return '<div class="rule"></div><div class="line">'+nav('Все главы','index')+(i!==21?nav('Дальше '+arrow,'chapter',following(i),0,'primary'):nav('Эпилог '+arrow,'after',0,0,'primary'))+'</div>'}
function kLooks(i){
 return i===6?DWcostumes.shelf((slug,t)=>nav(t,'perf',cs.findIndex(x=>x.slug===slug),6,'city')):''
}
function chapter(i){
 if(i===11||["duets","zodiac","horror","muses","civitas","five","pool","sport","angels"].includes(DW.timeline[i]?.key)){location.replace(DW.timeline[i].href);return ''}
 let t=ch[i],key=round[i],cut=cuts[i],head=title(t[2]+' &nbsp; / &nbsp; Глава '+num(chapterNo(i)),t[0],t[1]);
 if(!DWspoilers()&&!seen.has(i)&&(cut||i===21||i!==22&&i>=9&&![...Object.keys(cuts)].filter(v=>+v<i).every(v=>seen.has(+v))))return shield(t[2]+' · '+num(chapterNo(i)),t[0],cut?'Здесь станет известно, кто проходит дальше. Результаты следующих отборов останутся закрыты.':i===21?'Здесь прозвучит имя победительницы.':'В этой главе видны участницы, прошедшие предыдущий отбор.','reveal('+i+')')
 seen.add(i);saved=i;remember();let body='';
 if(i==0||i==7||i==15||i==21){
 if(i===21)body+='<img class="dress" src="'+cs[0].dress+'" alt="Финальный образ Нимфеи">';
 body+=i===15?'<div class="body dinnerReader">'+DWdinner()+'</div>':prose(story[i]);if(!i)body+=nav('Как судят конкурс '+arrow,'jury');if(i===21)body+=nav('Награды и места '+arrow,'results',1)
 }else if(cut){
 let [key,n]=cut,rs=rank[key],k=Object.keys(cuts).indexOf(''+i);
 body=(i===8?DWtwenty:'')+'<p>'+fmts[k]+'</p><div class="rule"></div><div class="k">Разница на границе отбора</div><p class="sub">'+rs[n-1].name+' и '+rs[n].name+' &nbsp;·&nbsp; '+fx(rs[n-1].total-rs[n].total)+'</p>'+rs.map((r,j)=>(j==n?'<div class="spacer"></div><div class="k">Завершили выступления</div>':'')+row(by(r.slug),j+1,r.provisional?'Предварительно':'',fx(r.total))).join('')
 }else if(i===1){
  head=title(t[2]+' &nbsp; / &nbsp; 43 участницы','Красная дорожка',t[1]);
  body=Press61.carpet();
 }
 else if(key){let a=alpha.filter(c=>scores[key][c.slug]);body=(i===22||i===13?'<div class="tools"><a class="primary" href="talents.html">Конкурс талантов · 43 соло ↗</a></div><h3>Протокол раунда</h3>':'')+DWtalentInfo(key)+DWtalentResults(key)+(kLooks(i))+'<div class="tools">'+nav('Читать по порядку '+arrow,'perf',cs.indexOf(a[0]),i,'primary')+'</div><div class="spacer"></div><div class="k">Выбрать участницу</div>'+a.map(c=>row(c,0,DW.rounds[key].criteria?perf[c.slug][key].act:'',arrow,'perf',i)).join('')}
 return wrap(head+body+next(i),i===1?'redChapter':'stack')
}

function showPerf(i,k){
 if(!scores[round[k]]?.[cs[i]?.slug])return chapter(k);
 let c=cs[i],r=round[k],s=scores[r][c.slug],d=perf[c.slug][({presentation:'opening',final_question:'final_answer'})[r]||r],a=alpha.filter(x=>scores[r][x.slug]),n=a.indexOf(c),intro=title(ch[k][0]+' &nbsp; / &nbsp; '+num(n+1)+' из '+num(a.length),c.name),section='';
 function speak(t){return '<p class="quote">'+t+'</p>'}
 function pair(q,t){return '<div class="qa">'+q+'</div>'+speak(t)}
 const costume=k===6&&DWcostumes.collection[c.slug];
 if(costume){
  section='<h3>'+costume.city+' · '+costume.concept+'</h3>'+[costume.entrance,costume.silhouette,costume.symbols&&c.albumId?costume.symbols:'',costume.climax,c.albumId&&costume.impression].filter(Boolean).map(t=>'<p>'+t+'</p>').join('')+nav('Все костюмы','chapter',6)
 }
 else if(r==='interview')section=d.questions.map(x=>pair(x.q,x.a)).join('');
 else if(r==='stage_question'||r==='improv')section=pair(d.q||d.task,d.answer);
 else if(r==='presentation')section='<p>'+[d.outfit,d.walk,d.pose].filter(Boolean).join(' ')+'</p>'+speak(d.line);
 else if(d.text)section=(r==='final_question'?'<div class="qa">'+ch[k][1].split('?')[0]+'?</div>':'')+speak(d.text);
 else section='<h3>'+(d.concept||d.act||'')+'</h3>'+[d.silhouette,d.staging,d.look,d.pose,d.detail,d.climax!==d.detail&&d.climax].filter(Boolean).map(t=>'<p>'+t+'</p>').join('');
 if(r==='hidden'||r==='talent')section='<div class="tools"><a class="primary" href="talents.html#act-'+num(i+1)+'">Смотреть сольный номер ↗</a></div><h3>Протокол раунда</h3>'+(d.genre?'<div class="k">'+d.genre+'</div>':'')+section+DWtalentInfo(r);
 if(c.albumId&&r==='presentation')section+='<p>'+d.crowd+'</p>';
 const note=!d.comments&&(d.jury_note||d.jury); if(note)section+='<p class="sub">'+note+'</p>';
 if(d.comments){
  section+='<details><summary>Оценки и комментарии семи судей</summary>'+DW.jury.map(j=>'<div class="score"><strong>'+j.name+'</strong><span>'+fx(s.judges[j.id])+'</span></div><p data-judge="'+j.id+'">'+DWesc(d.comments[j.id])+'</p>').join('')+'<div class="score"><strong>Средний балл</strong><span>'+fx(s.avg)+'</span></div></details>';
 }else section+='<details><summary>Оценки семи судей</summary>'+jury.map((j,h)=>'<div class="score"><span>'+j+'</span><span>'+fx(s.judges[id[h]])+'</span></div>'+DWmarks(r,c.slug,id[h])).join('')+'<div class="score"><strong>Средний балл</strong><span>'+fx(s.avg)+'</span></div></details>';
 let move=j=>btn((j<n?'← ':'')+a[j].name+(j>n?' →':''),"go('perf',"+cs.indexOf(a[j])+","+k+",true)");
 return wrap('<div class="split">'+(costume?DWcostumes.photo(c.slug):'<img style="object-fit:'+(k===16||look(c,k)?'contain':'cover')+'" src="'+(k===16?c.dress:look(c,k)||(r==='hidden'||r==='talent'?c.cin:c.port))+'" alt="'+c.name+'">')+'<article>'+intro+'<div class="spacer"></div>'+section+nav('Портрет участницы '+arrow,'profile',i)+'<div class="choice">'+(n?move(n-1):nav('Все выступления','chapter',k))+(n<a.length-1?move(n+1):nav('Далее '+arrow,'chapter',following(k)))+'</div></article></div>')
}
function rules(){return wrap(title('Судейская ложа','Семь голосов','Каждый судья ставит свою оценку. Балл за выход — среднее арифметическое всех семи.')+Press61.judges()+'<div class="pressRules">'+'<div class="rule"></div><h2>Как считают баллы</h2>'+fmts.map(t=>'<p>'+t+'</p>').join('')+'<p class="note">Оценки в протоколе округлены до четырёх знаков. Баллы разных этапов можно сравнивать только внутри одной группы.</p></div>','juryChapter')}
function results(after,open){if(!DWspoilers()&&!open&&!seen.has(21))return shield('19 октября',after?'После эфира':'Итоги конкурса','В этом разделе раскрывается имя победительницы. В остальных главах сохранится ваш прогресс чтения.',"go('"+(after?'after':'results')+"',1,0,true)");
 if(after)return wrap(title('Эпилог','После эфира')+prose("<h2>Сёстры Спасские</h2>Лилия гостила у Ульяны девять дней. На третий день сёстры поругались за завтраком. На четвёртый Лилия пришла завтракать к обеду и спросила, миновала ли опасность. Халат так и не вернула. Ульяна заказала третий.|<h2>Эва и Ольга</h2>Эва вернула Оле заколки в маленьком пакете из гостиничной прачечной. Одной не хватало. Оля заметила её через месяц на фотографии, которую Эва прислала с единственным вопросом. «Так лучше или распустить?»|<h2>Среда</h2>В первую же среду после конкурса Ирэн пришла на чай с опозданием. Из-под скатерти на её месте торчала ручка десертной вилки. Катарина сидела в другом конце комнаты и с преувеличенным интересом разглядывала газету.|<h2>Кухня Бьянки</h2>Раз в месяц Марии Ждановой приходит посылка без обратного адреса. Обычно там соль и специи. Однажды пришёл розмарин в горшке. Мария сфотографировала, как он прижился, и отправила снимок сразу Бьянке, Айше и Элари.|<h2>Букет</h2>В гостинице Изабелла отправила Абигейл цветы и забыла приложить карточку. Через неделю получила снимок букета на кухне. «Откуда вы узнали, что он мой?» Ответ пришёл тут же. «Вы одна из всех поинтересовались, от кого цветы».|<h2>Студия на двоих</h2>Утренний эфир вышел с четырьмя минутами разговора, которые Харпер обещала Мириам. На второй записи, которую оставили себе, обе поют под заставку выпуска. На припеве слышно, как техник просит хотя бы одну из них попасть в тональность.|<h2>Свободное посещение</h2>Лилия вернула Вивиан анкету с одной галочкой в графе «свободное посещение». В школе появилась через три недели. Занятия к тому времени уже закончились, и Вивиан сама вышла открыть ей зал.|<h2>Персики</h2>Кристина привезла с острова персиковую косточку и посадила её во дворе обители. Оля каждую неделю просит прислать фотографию. Пока у неё в телефоне семь почти одинаковых снимков земли и один, где в углу виден носок Кристининой туфли.|<h2>Первая строчка</h2>В обратном рейсе Саманта положила перед Чэнь список на следующий год. В первой строчке стояло «Чэнь Вэй». Чэнь взяла ручку, вписала во вторую Саманту и вернула лист. «А теперь ты попробуй отказаться».|<h2>Две сестры с рынка</h2>Кавите пришли три письма. В двух уверяли, что родинка была у старшей сестры, в третьем лежал выцветший снимок обеих за прилавком. На обороте чьим-то неровным почерком было дописано имя третьей женщины, которую Кавита в тот день совсем упустила.")+nav('Вернуться к началу '+arrow,'home'),'stack');
 return wrap(title('Архив · 19 октября &nbsp; / &nbsp; Итоги','Нимфея Эленис','Мисс Разделённый мир — 2061')+'<img class="dress" src="'+cs[0].dress+'" alt="Нимфея Эленис"><p>'+fmts[4]+'</p><details open><summary>Специальные награды · '+aw.length+'</summary>'+aw.map(x=>row(by(x.slug),0,x.title)).join('')+'</details><h2>Предварительный протокол</h2><p class="note">В каждой группе учитывается балл последнего этапа, до которого дошла участница.</p>'+rank.final.map((x,i)=>({0:'Тройка',3:'Финал',5:'Десятка',10:'Двадцатка',20:'Первый отбор'}[i]?'<div class="spacer"></div><div class="k">'+({0:'Тройка',3:'Финал',5:'Десятка',10:'Двадцатка',20:'Первый отбор'})[i]+'</div>':'')+row(by(x.slug),i+1,x.provisional?'Предварительно':'',fx(x.total))).join('')+nav('Эпилог '+arrow,'after',1),'stack')}
function render(y=0){let {page:p,a,b}=state;
 app.innerHTML=header(p)+'<main>'+({albums,frame,duet:studio,atelier:studio,diary:studio,gallery,runway,home:()=>home(false),faces:()=>home(true),menu,days,index:directory,list,profile,perf:showPerf,chapter,jury:rules,results:x=>results(false,x),after:x=>results(true,x)})[p](a,b)+'</main>';
 addLinks(p,a,b);if(p==='list'){$('input').value=query;$('select').value=fac;filter()}
 window.scrollTo(0,y)}
let touch;
app.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});
app.addEventListener('touchend',e=>{if(!touch||touch.clientX<28||touch.clientX>innerWidth-28)return;let t=e.changedTouches[0],dx=t.clientX-touch.clientX;if(['frame','runway'].includes(state.page)&&!document.querySelector('dialog[open]')&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(t.clientY-touch.clientY)*1.5){document.querySelectorAll(state.page==='frame'?'.turn61 button:first-child,.turn61 button:last-child':'.cycle button')[dx<0?1:0].click();return}if(['home','faces'].includes(state.page)&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(t.clientY-touch.clientY)*1.5)change(dx<0?1:-1)},{passive:true})
document.addEventListener('keydown',e=>{if(state.page==='frame'&&!document.querySelector('dialog[open]')&&['ArrowLeft','ArrowRight'].includes(e.key))$('.turn61 button:'+(e.key==='ArrowLeft'?'first':'last')+'-child').click();if(e.key==='Escape'&&stack.length&&!document.querySelector('dialog[open]'))back();if(['home','faces'].includes(state.page)&&['ArrowLeft','ArrowRight'].includes(e.key))change(e.key==='ArrowLeft'?-1:1)})
Object.assign(window,{turnLook,go,back,reset,filter,change,render,reveal});
Object.defineProperties(window,{day:{get:()=>day,set:v=>day=v},query:{get:()=>query,set:v=>query=v},fac:{get:()=>fac,set:v=>fac=v}});
if(history.state?.miss){state=history.state.miss;stack=history.state.stack||[];day=history.state.day||16}
const direct={'#top-20':['chapter',8,0],'#hidden':['chapter',22,0],'#unlimited':['chapter',13,0],'#arrivals':['chapter',1,0],'#jury':['jury',0,0],'#lagoon':['albums',0,1],'#midnight':['albums',0,2],'#portraits':['albums',0,0],'#gowns':['gallery',16,5],'#kristina':['runway',16,5],'#costumes':['chapter',6,0],'#dinner':['chapter',DW.timeline.findIndex(t=>t.key==='pool'),0],'#backstage':['chapter',7,0],'#podium':['runway',cs.indexOf(models[0]),4],'#duet':['duet',16,4],'#atelier':['atelier',2,4],'#diary':['diary',0,5]}[location.hash];
if(direct&&!history.state?.miss){const [page,a,b]=direct;state={page,a,b}}render(history.state?.scroll||0);
window.addEventListener('pageshow',e=>{if(e.persisted){let d=JSON.parse(localStorage.getItem('mdw_reader61')||'{}');seen=new Set(d.seen||[]);saved=d.saved||0;render(scrollY)}});
window.addEventListener('pagehide',()=>history.replaceState({miss:state,stack,day,scroll:scrollY},''));
});
