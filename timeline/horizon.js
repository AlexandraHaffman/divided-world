(async function initTimeline(){
'use strict';

const icons={
  politics:'M2 9L12 3l10 6M4 10h16M6 10v8M10 10v8M14 10v8M18 10v8M3 21h18',
  war:'M4 3l6 2 10 10-4 4L6 9zM3 21l7-7M20 3l-6 2-3 3M17 14l4 4',
  meta:'M13 2L4 14h7l-1 8 10-13h-7z',
  religion:'M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-2-1-6-2-10 1zM12 5v15',
  relations:'M12 21S2 14 2 8a5 5 0 0110-1 5 5 0 0110 1c0 6-10 13-10 13z',
  bio:'M12 3a4 4 0 100 8 4 4 0 000-8M4 22v-3a8 7 0 0116 0v3',
  science:'M9 2h6M10 2v7L4 20q0 2 2 2h12q2 0 2-2L14 9V2M7 15h10',
  economy:'M3 6a9 3 0 1018 0 9 3 0 10-18 0M3 6v6a9 3 0 0018 0V6M3 12v6a9 3 0 0018 0v-6',
  society:'M8 3a4 4 0 100 8 4 4 0 000-8M2 21v-3a6 6 0 0112 0v3M16 4a3 3 0 010 6M17 14q5 0 5 7',
  culture:'M3 4l8 2-1 10q-4 5-7 0zM13 5l8-2v13q-4 5-8 0z',
  disaster:'M12 3L2 21h20zM12 9v5M12 17v1',
  infra:'M3 22V7h8v15M11 22V2h10v20M6 10h2M6 14h2M14 6h4M14 10h4M14 14h4M14 18h4',
  crime:'M3 10a9 8 0 1118 0c0 4-2 5-4 6v5H7v-5c-2-1-4-2-4-6zM7 10h2M15 10h2M10 17v4M14 17v4',
  other:'M12 2a10 10 0 100 20 10 10 0 000-20M12 11v2',
  founding:'M4 21V4m1 1c5-3 9 3 15 0v10c-6 3-10-3-15 0M4 21h7',
  group:'M5 7h6v6H5zM13 7h6v6h-6zM9 15h6v6H9z'
};
const categoryNames={politics:'Политика',war:'Военные события',meta:'Мета-феномены',religion:'Религия',relations:'Отношения',bio:'Биография',science:'Наука и технологии',economy:'Экономика',society:'Общество',culture:'Культура',disaster:'Катастрофы',infra:'Инфраструктура',crime:'Преступления',other:'Прочее'};

const $=id=>document.getElementById(id), modal=document.querySelector('dialog'),panel=$('panel'),svg=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>',L=svg('M15 5l-7 7 7 7'),R=svg('M9 5l7 7-7 7'),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
async function readData(path) {
 const r=await fetch(path,{cache:'no-cache'});
 if(!r.ok)throw Error(path+' '+r.status);
 return r.json();
}
const [E,portraits,registry]=await Promise.all([
 readData('data/events.json'),
 readData('atlas-portraits.json').catch(()=>({})),
 readData('../data/portraits.json').catch(()=>({}))
]);
const F=[...window.FACTIONS_INFO,{key:'independent',name:'Независимые',col:'#bccada'}];
if(!F.some(f=>f.key==='japan'))F.push({key:'japan',name:'Япония',col:'#e2e4ec',img:'../assets/home/orbit13/japan.webp'});
for(const f of F){
 if(['whitezone','america','tenebrion','arcadia','forge','quiet_harbor','rakshasy'].includes(f.key)){
  f.img='../assets/home/'+({whitezone:'white-zone',quiet_harbor:'quiet-harbor'}[f.key]||f.key)+'.webp';
 }
}
// Preserve editorial additions and period names. Resolve only known dossier IDs.
const personKey=name=>name.trim().toLowerCase().replaceAll('ё','е').replace(/\s+/g,'-');
const formerNames=new Map([
 ['натали-рут','тенебриа'],['эмили-рут','эмили-грей'],
 ['лоренц-вейр','смотрящий-в-бездну'],['йоханнес-вернер','эну']
]);
const ids=new Map(Object.keys(registry).filter(id=>!id.startsWith('_')).map(id=>[personKey(id),id]));
function participants(event){
 const entries=new Map();
 for(const p of portraits[event.id]||[])entries.set(personKey(p.name),p);
 for(const name of event.chars||[]){
  const key=personKey(name);
  if(!entries.has(key))entries.set(key,{name});
 }
 const result=[],seen=new Set();
 for(const [key,p] of entries){
  const id=ids.get(formerNames.get(key)||key);
  const href=p.href||(id&&'../characters/#'+encodeURIComponent(id));
  const img=p.img||(id&&registry[id]);
  if(!href||!img||seen.has(href))continue;
  seen.add(href);
  result.push({name:p.name,href,img});
 }
 return result;
}
for(const e of E)e.people=participants(e);
let factions=['independent','arcadia','america','tenebrion','rakshasy','whitezone','jamahiriya'].map(k=>F.find(f=>f.key===k));
const events=E.filter(e=>!e.hidden&&!e.spoiler&&e.visible!==false);
const belongs=(e,f)=>e.faction===f.name||e.partnerFaction===f.name||e.thirdFaction===f.name;
function selectEventTracks(){
 for(const e of events){
  if(!e.partnerFaction)continue;
  const primary=F.find(f=>f.name===e.faction);
  const partner=enabled.find(f=>f.name===e.partnerFaction)||enabled.find(f=>f.name===e.thirdFaction);
  e.f=enabled.includes(primary)?primary:(partner||primary);
 }
}
const factionLabel=e=>[e.faction,e.partnerFaction,e.thirdFaction].filter(Boolean).join(' · ');
for(const e of events){
 const [d,m,y]=e.date.split('.').map(Number);
 e.day=Date.UTC(y,m-1,d)/86400000;e.f=F.find(f=>f.name===e.faction);e.where=e.loc.join(' · ')
}
factions=factions.filter(f=>events.some(e=>e.f===f));
for(const e of events)if(e.f&&!factions.includes(e.f))factions.push(e.f);
for(const f of F)if(!factions.includes(f)&&events.some(e=>belongs(e,f)))factions.push(f);
events.sort((a,b)=>a.day-b.day)
let z=0;events.forEach((e,i)=>{if(i){const days=e.day-events[i-1].day;z+=days?Math.min(1.52,.60+.31*Math.log(1+days/95)):0}e.z=z})
let previousWidth=innerWidth;let current=events.find(e=>e.id==='DW-0002')||events[0],center=current.z,zoom=1,enabled=[...factions],start=0,anim=0,headKey='',bucket=[],cache='',drag=null;
const wide=()=>matchMedia('(min-width:760px) and (min-height:550px)').matches,count=()=>Math.min(enabled.length,wide()&&innerWidth>1150?7:5),shown=()=>enabled.slice(start,start+count()),sequence=()=>events.filter(e=>enabled.includes(e.f)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),scale=()=>Math.max(56,$('tracks').clientHeight*.162)*zoom;
const compact={'DW-0056':'Встреча с Эриком и Джоном','birth-twins':'Сёстры Спасские','DW-0003':'Уход Натали','DW-0055':'Переезд в Британию','DW-0023':'Бегство Эмили','DW-0029':'Российский Коллапс','DW-0025':'Американский кризис','DW-0028':'Европейский Коллапс','DW-0057':'В бункере Янсенса','DW-0050':'Госпитализация Амели','DW-0010':'«Крыло нового дня»','DW-0034':'Исследования Вистнера','DW-0037':'Вистнер и Дорн','DW-0038':'Комплекс Вистнера','DW-0039':'Испытание блокиратора','DW-0018':'Отравление в «Крыле»','DW-0026':'Нимфея в «Крыле»','DW-0019':'Натали в «Крыле»','DW-0030':'Водный кризис','maro-accident':'Авария Златана','united-america':'Провозглашение ЕА'};
const name=e=>compact[e.id]||(e.title.startsWith('Рождение ')?e.chars[0]:e.title);
const medal=f=>'<div class="medal">'+(f.img?'<img alt="" draggable="false" src="'+f.img+'">':'<b>'+(f.key==='independent'?svg('M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z M6 6l3 1M18 6l-3 1M6 18l3-1M18 18l-3-1M12 8l2 4-2 4-2-4z'):svg('M11 2Q3 7 5 15Q6 20 12 22Q19 20 19 13Q18 9 16 7Q16 12 13 13Q15 8 11 2Z M12 14Q6 20 12 21Q17 20 12 14Z'))+'</b>')+'</div>';
$('prev').innerHTML=L;$('next').innerHTML=R;$('less').innerHTML=svg('M5 12h14');$('plus').innerHTML=svg('M5 12h14M12 5v14');
function home(){
 if(count()===5&&enabled.length===7&&start===0&&current.f.key==="tenebrion"&&innerWidth<=1150&&previousWidth!==innerWidth)start=1;previousWidth=innerWidth;
 start=clamp(start,0,enabled.length-count());if(!shown().includes(current.f)) start=clamp(enabled.indexOf(current.f)-1,0,enabled.length-count())
}
function heads(){
 const fs=shown(),key=fs.map(f=>f.key).join()+current.f.key+start+enabled.length;
 if(headKey===key)return;headKey=key;
 $('houses').style.setProperty('--num',fs.length);
 $('houses').innerHTML=fs.map((f,i)=>'<button class="house '+(f===current.f?'picked':'')+'" style="--c:'+f.col+'" '+(f.key==="independent"?"data-long":"")+' data-house="'+i+'">'+medal(f)+'<span>'+esc(f.name)+'</span></button>').join('')+'<button class="side" id="left" aria-label="Фракции слева">'+L+'</button><button class="side" id="right" aria-label="Фракции справа">'+R+'</button>';
 $('left').hidden=$('right').hidden=enabled.length<=count();
 $('left').onclick=()=>pan(-1);$('right').onclick=()=>pan(1);
 document.querySelectorAll('.house').forEach((b,i)=>b.onclick=()=>region(fs[i]))
}
function pan(dir){
 if(enabled.length<=count())return;
 start+=dir;if(start<0)start=enabled.length-count();else if(start>enabled.length-count())start=0;
 const local=sequence().filter(e=>shown().includes(e.f));
 if(!shown().includes(current.f))choose(near(center,local));else draw()
}
function near(c,arr){return arr.reduce((a,b)=>Math.abs(b.z-c)<Math.abs(a.z-c)?b:a)}
const phase=id=>events.find(e=>e.id===id)?.z??Infinity;
const phases=[phase("DW-0054"),phase("DW-0002"),phase("DW-0058"),phase("DW-0057")];
function light(a,b){
 const t=clamp((center-a)/(b-a),0,1);
 return t*t*(3-2*t)
}
const sceneArt='assets/glass.webp';
const related={'DW-0077':'DW-0078','DW-0078':'DW-0077','DW-0002':'DW-0028','DW-0028':'DW-0002','DW-0024':'DW-0029','DW-0029':'DW-0024'};
const epochs=[1975,1999,2015,2018,2019,2025,2033,2046,2061];
const layers=epochs.map((v,i)=>'<i class="strip '+['past','now','late'][Math.floor(i/3)]+' sheet'+(i%3+1)+'"></i>').join('');
$('city').innerHTML=layers;
function setSky(el,idx){
 [...el.children].forEach((item,i)=>{let a=i<=idx?'1':'0';if(item.style.opacity!==a)item.style.opacity=a})
}
function badge(r,type){
 return '<span class="stone r'+r+'"><i class="halo"></i><i class="rim"></i><i class="core">'+svg(icons[type]||icons.other)+'</i><i class="jewel"></i></span>'
}
function guide(){
 show('Значимость событий','Хронология','<div id="guide">'+[1,2,3,4,5].map((r,i)=>'<div class="sample" style="--d:clamp(24px,'+(6.3+i*2.05)+'vw,'+(32+9*i)+'px)">'+badge(r,'meta')+'<b>'+['I','II','III','IV','V'][i]+'</b></div>').join('')+'</div><p class="explain">Чем сложнее оправа, тем сильнее событие повлияло на историю мира. Цвет обозначает фракцию, а символ в центре — категорию события.</p><p class="explain">Число над значком показывает, сколько событий объединено в одной точке. Дуга между двумя дорожками указывает на связь событий.</p>')
}
const lands=[['tenebrion','Вена'],['quiet_harbor','Ялта'],['arcadia','Лондон'],['rakshasy','Бастион'],['america','Нью-Йорк'],['jamahiriya','Эр-Рияд'],['quiet_harbor','Дом Лазури · Дубай'],['forge','Нанкин'],['nusantara','Макасар'],['shumery','Аккад'],['australia','Канберра'],['whitezone','Заброшенный город']];
const sheets=['assets/capitals.webp','assets/mountains.webp','assets/harbors.webp','assets/frontiers.webp'];
function landscape(i){
 i=(i+lands.length)%lands.length;
 const [key,title]=lands[i],f=F.find(v=>v.key===key),arr=events.filter(e=>belongs(e,f));
 const num=v=>String(v).padStart(2,'0');
 show('',f.name+'  ·  2061','<div id="coast" tabindex="0" role="img" aria-label="'+title+'"><div style="background-image:url('+sheets[Math.floor(i/3)]+');background-position:50% '+[.3,50,99.7][i%3]+'%"></div></div><div id="ports"><button id="west" aria-label="Предыдущая панорама">'+L+'</button><div id="portsList">'+lands.map(([k,n],j)=>'<button aria-label="'+esc(F.find(v=>v.key===k).name+' · '+n)+'" aria-pressed="'+(i===j)+'"></button>').join('')+'</div><button id="east" aria-label="Следующая панорама">'+R+'</button></div><div class="bottomNav"><button id="erasBack">Смена эпох</button><span>'+num(i+1)+'　/　12</span></div>'+(arr.length?'<div id="rows"></div>':''),f.col)
 const a=$('coast');a.scrollLeft=(a.scrollWidth-a.clientWidth)*([.38,.76,.4,.5,.46,.5,.65,.62,.56,.82,.5,.45][i]);
 $('west').onclick=()=>landscape(i-1);$('east').onclick=()=>landscape(i+1);
 $('erasBack').onclick=()=>tour(eraIndex());
 const box=$('portsList');
 Array.from(box.children).forEach((b,j)=>b.onclick=()=>landscape(j));
 box.scrollLeft=box.children[i].offsetLeft+(box.children[i].offsetWidth-box.clientWidth)/2;
 if(arr.length)rows(arr);
}
function region(f){const i=lands.findIndex(([k])=>k===f.key);if(i>=0)landscape(i);else list(events.filter(e=>belongs(e,f)),f.name)}
modal.addEventListener('keydown',e=>{if(!$('coast')||e.target===$('coast'))return;if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();$(e.key==='ArrowRight'?'east':'west').click()}})

function tour(index){
 show('','Панорамы · 1975 — 2061','<div id="atlas">'+layers+'</div><input id="century" type="range" min="0" max="8" step="1" aria-label="Панорама"><div class="tour"><button id="earlier" aria-label="Раньше">'+L+'</button><b id="era"></b><button id="later" aria-label="Позже">'+R+'</button></div><button id="watch" class="sectionBtn">▶ Смотреть смену эпох</button><div><button id="toLands">Панорамы фракций · 2061　→</button></div><p class="explain">Даты панорам ориентировочные.</p>');
 $('toLands').onclick=()=>{pause();landscape(0)};let range=$('century'),a=$('atlas'),timer;
 function pick(i){index=clamp(i,0,8);setSky(a,index);$('era').textContent=epochs[index];range.value=index;$('earlier').disabled=index===0;$('later').disabled=index===8}
 function pause(){clearInterval(timer);timer=null;if($('watch'))$('watch').textContent='▶ Смотреть смену эпох'}
 range.oninput=()=>{pause();pick(+range.value)};$('earlier').onclick=()=>{pause();pick(index-1)};$('later').onclick=()=>{pause();pick(index+1)};
 $('watch').onclick=()=>{if(timer)return pause();pick(0);$('watch').textContent='Ⅱ Пауза';timer=setInterval(()=>{pick(index+1);if(index===8)pause()},1800)};
 modal.addEventListener('close',pause,{once:true});pick(index);a.scrollLeft=(a.scrollWidth-a.clientWidth)/2
}
function eraIndex(){return current.year>=2054?8:current.year>=2040?7:current.year>=2030?6:current.year<=1989?0:current.year<=2006?1:current.year<=2016?2:center<phases[1]?3:center<phases[3]?4:5}

function draw(){
 heads();
 const w=$('tracks').clientWidth,h=$('tracks').clientHeight,fs=shown(),n=fs.length,pc=wide(),
 mid=w/2,hy=h*(pc?.32:.23),floor=h-hy,focus=pc?.57:.605,
 pitch=w*(pc?1.01:1.15)/Math.max(n,pc?4:3),
 rate=.345*zoom,depth=v=>focus/Math.max(.29,1+(v-center)*rate),y=e=>hy+floor*depth(e.z),
 x=(i,t)=>mid+(i-(n-1)/2)*pitch*(t-hy)/floor;
 const cityHeight=Math.max(hy*1.17,w/4.54);
 $('city').style.setProperty('--cheight',cityHeight+'px');
 $('city').style.top=(hy*1.17-cityHeight)+'px';
 $('city').style.height=cityHeight+'px';
 setSky($('city'),eraIndex());
 const dp=t=>(t-hy)/floor,fmt=v=>+v.toFixed(2);
 const path=(d,c,op=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+op+'"/>',
 line=(a,b,u,v,c,op,sw=1,dash='')=>'<path d="M'+fmt(a)+' '+fmt(b)+'L'+fmt(u)+' '+fmt(v)+'" stroke="'+c+'" opacity="'+op+'" stroke-width="'+sw+'" stroke-dasharray="'+dash+'"/>',
 ring=(a,b,rx,ry,c,op,sw=1,fill='none')=>'<ellipse cx="'+fmt(a)+'" cy="'+fmt(b)+'" rx="'+fmt(rx)+'" ry="'+fmt(ry)+'" stroke="'+c+'" opacity="'+op+'" stroke-width="'+sw+'" fill="'+fill+'"/>';
 $('card').classList.toggle('outer',pc&&fs.indexOf(current.f)===n-1);
 let lines='',marks='',last=-90;
 const rect=(a,b,width,height,fill,op=1)=>'<rect x="'+a+'" y="'+b+'" width="'+width+'" height="'+height+'" fill="'+fill+'" opacity="'+op+'"/>';
 lines+='<defs><linearGradient id="night" x2="0" y2="1"><stop stop-color="#463d37"/><stop offset=".095" stop-color="#141d2c"/><stop offset=".39" stop-color="#070f1d"/><stop offset="1" stop-color="#050813"/></linearGradient></defs>';
 lines+=rect(0,hy,w,floor,'url(#night)');
 const beam=(a,b,c,op)=>path('M'+mid+' '+hy+'L'+fmt(a)+' '+h+'H'+fmt(b)+'Z',c,op);
 for(let j=-14;j<=14;j++){
 let B=mid+(j+.5)*pitch,warm=j>=-n/2-1&&j<=n/2+1;
 lines+=line(mid,hy,B,h,'#8bafcc',warm?.16:.085,.65);
 }
 for(const [i,f] of fs.entries()){
 const b=x(i,h),c=f.col,a=b-pitch*.472,r=b+pitch*.472;
 lines+='<defs><linearGradient id="g'+i+'" x2="0" y2="1"><stop stop-color="'+c+'" stop-opacity=".58"/><stop offset=".25" stop-color="'+c+'" stop-opacity=".22"/><stop offset=".76" stop-color="'+c+'" stop-opacity=".10"/><stop offset="1" stop-color="'+c+'" stop-opacity=".03"/></linearGradient></defs>';
 lines+=beam(a,r,'url(#g'+i+')',.87);
 for(const s of [-1,1]){
 const edge=b+pitch*.472*s;
 lines+=beam(edge,edge-s*pitch*.025,c,.065)+line(mid,hy,edge,h,c,.41,.86);
 lines+=line(mid,hy,b+pitch*.365*s,h,c,.14,.6);
 lines+=line(mid,hy,b+pitch*.038*s,h,c,.33,.72);
 }
 for(const [span,op] of [[.16,.04],[.08,.055],[.033,.14],[.016,.19],[.006,.87]])lines+=beam(b-pitch*span,b+pitch*span,c,op);
 lines+=line(mid,hy,b,h,'#f6fbff',.54,.68)
 }
 const low=Math.floor((center-4/zoom)*3),high=Math.ceil((center+15/zoom)*3);
 for(let j=low;j<high;j++){
 let q=depth(j/3),t=hy+floor*q;if(q>1.03||q<.13)continue;
 let bw=pitch*q;
 if(j%3===0)lines+=line(0,t,w,t,'#c1def9',.082,.8);
 for(const [i,f] of fs.entries()){
 let a=x(i,t);
 for(const s of [-1,1])lines+=line(a+s*bw*.47,t,a+s*bw*(j%3===0?.27:.396),t,f.col,.32,fmt(.45+q*.8));
 }
 }
 let years=new Map();
 for(const e of sequence()){if(!years.has(e.year))years.set(e.year,[]);years.get(e.year).push(e)}
 const pos=Array.from(years,([year,evs])=>[year, year===current.year?y(current):y(evs[0])]).sort((a,b)=>a[1]-b[1]);
 const activeY=y(current),yearPlace=[];
 for(const [year,t] of pos){
 let on=year===current.year,q=dp(t);if(q<.16||q>(pc?.755:.84)||(!on&&(t-last<(pc?35:26)||Math.abs(t-activeY)<32)))continue;
 last=t;const c=on?'#ffe0b4':'#b1c8da',font=pc?clamp(w*.011,12,21):10.5;
 const sz=on?font*1.3:font*(.83+q*.37),pad=pc?w*.034:7;
 if(pc&&t<h*.535)continue;
 const startX=pad+sz*2.68,endX=x(0,t)-pitch*q*.46;
 lines+=line(startX,t,w,t,c,on?.47:.17,on?1:.68,on?'':'3 5');
 if(endX>startX+8)lines+=line(startX,t,endX,t,c,on?.74:.39,.82);
 lines+='<text x="'+pad+'" y="'+(t+sz*.33)+'" fill="'+c+'" font-size="'+sz+'" font-family="DW,sans-serif" stroke="#030812" stroke-width="3.3" paint-order="stroke">'+year+'</text>';
 yearPlace.push([pad,t,startX,t+8])
 }
 let pins=[];bucket=[];
 for(const [i,f] of fs.entries()){
 const groups=[];
 for(const e of events.filter(e=>e.f===f&&dp(y(e))>.085&&dp(y(e))<.89)){
 const t=y(e),g=groups.at(-1);if(g&&Math.abs(t-y(g[0]))<clamp(h*.095,33,67)*(.56+dp(t)*.86))g.push(e);else groups.push([e])
 }
 for(const g of groups){
 const on=g.includes(current),e=on?current:g.reduce((a,b)=>a.rank>=b.rank?a:b),t=y(e),q=dp(t);
 const size=clamp(h/465,.75,pc?1.55:1.13);
 const d=on?(31+e.rank*3.7)*size:clamp((11+e.rank*2.8)*(.43+1.58*q)*size,10,pc?54:34),stem=(on?14:9)*size*(.51+.8*q);
 const a=x(i,t),v=t-d/2-stem-4;
 pins.push({g,e,on,t,q,d,stem,a,v,f,size})
 }
 }
 pins.sort((a,b)=>Number(b.on)-Number(a.on)||b.q-a.q);
 let boxes=[],taken=[];
 const hitbox=(a,v,m,k)=>[a-m,v-k,a+m,v+k],collide=([l,t,r,b],others)=>others.some(([x,y,u,v])=>x<r&&u>l&&v>t&&y<b);
 for(const p of pins){
 const {g,e,on,t,q,d,stem,a,v,f,size}=p,c=f.col;
 if(!on&&(q>.77&&p.f===current.f||a<d/2+3||a>w-d/2-3||q<.192||collide(hitbox(a,v,d*.5+4,d*.5+4),boxes))){
 if(a>2&&a<w-2)lines+=ring(a,t,q*5+1,q*3+.5,c,.85,1,c);continue}
 boxes.push(hitbox(a,v,d*.52+5,d*.52+5));taken.push(p)
 }
 for(const {g,e,on,t,q,d,stem,a,v,f,size} of taken){
 const c=f.col,r=d*(on?.91:.73);
 lines+=ring(a,t,r,r*.182,c,.39,.92)+ring(a,t,r*.68,r*.115,c,.73,1.1)+ring(a,t,r*.35,1.9,c,.75,1,c)+line(a-r,t,a+r,t,'#fff',.79,.91);
 if(on)lines+=ring(a,t,r*1.36,r*.245,c,.38,.8);
 let title=name(e),fsz=on?clamp(w*.0335,11,17):clamp(10*size*(.78+.53*q),9.5,16),
 width=Math.min(clamp(title.length*fsz*.625+18,54,pc?215:134),2*Math.min(a-3,w-a-3)),
 labelY=t+12+fsz*.5,lh=title.length*fsz*.61+10>width?fsz*1.55:fsz*.85,
 labelBox=hitbox(a,labelY,width/2,lh);
 let allow=on||q>.32&&q<.79&&width>48&&!collide(labelBox,boxes)&&!collide(labelBox,yearPlace);
 let cls='';
 if(!on&&q>.27&&q<.68&&title.length<26&&Math.abs(a-mid)>d*.68){
 let left=a<mid,avail=(left?a:w-a)-d*.5-12;
 if(pc&&!left&&v<h*.64)avail-=w*.234;
 if(pc&&left&&v<h*.535)avail-=w*.214;
 let sideWidth=Math.min(avail,fsz*.66*title.length+19,pc?202:111),cx=a+(left?-1:1)*(d*.5+9+sideWidth*.5),
 box=hitbox(cx,v,sideWidth*.49,fsz*(sideWidth<fsz*.60*title.length+10?1.3:.78));
 if(sideWidth>fsz*6.1&&!collide(box,boxes)&&(!collide(box,yearPlace)||box[0]>(pc?90:34))){
  cls='note '+(left?'west':'east');width=sideWidth;labelBox=box;allow=true
 }
 }
 if(on) {
 width=Math.min(pc?240:161,2*Math.min(a-4,w-a-4));
 if(collide(hitbox(a,labelY,width*.47,lh),boxes)&&title.length>17){
 if(e.id==='DW-0002'&&pc){width=clamp(w*.151,192,300);fsz=clamp(w*.011,12,21)}
 else if(e.id==='DW-0002'){title='День Стеклянных Стен';width=159}
 else title=categoryNames[e.type]||'Событие'
 }
 }
 if(!on&&!cls&&collide(labelBox,boxes))allow=false;
 if(!on&&pc&&labelBox[2]>w*.782&&labelBox[1]<h*.71)allow=false;
 let label=allow?'<em class="'+cls+'">'+esc(title)+'</em>':'';if(allow)boxes.push(labelBox);
 const idx=bucket.push(g)-1;
 marks+='<button class="point '+(on?'on':'')+'" aria-label="'+esc(g.map(a=>a.title).join(', '))+'" data-i="'+idx+'" style="--c:'+c+';--d:'+d+'px;--fs:'+fsz+'px;--stem:'+stem+'px;--max:'+width+'px;left:'+a+'px;top:'+v+'px;opacity:'+(on?1:clamp(q*2.35,.42,1))+';z-index:'+(on?99:Math.floor(q*70))+'">'+badge(e.rank,e.type)+label+(g.length>1?'<sup>'+g.length+'</sup>':'')+'</button>'
 }
 const first=taken.find(p=>p.on),second=taken.find(p=>p.g.some(a=>a.id===related[current.id]));
 if(first&&second&&first!==second){
 const m=(first.a+second.a)/2,bend=Math.min(first.t,second.t)-Math.min(w*.12,90);
 const curve='M'+first.a+' '+first.t+'Q'+m+' '+bend+' '+second.a+' '+second.t;
 lines+='<path d="'+curve+'" fill="none" stroke="#ffcd87" opacity=".14" stroke-width="6"/><path d="'+curve+'" fill="none" stroke="#ffe8b2" opacity=".96" stroke-width="1.4"/>';
 }
 $('rails').innerHTML=lines;$('points').innerHTML=marks;
 const S=sequence();$('prev').disabled=current===S[0];$('next').disabled=current===S.at(-1);
 $('plus').disabled=zoom>=2.6;$('less').disabled=zoom<=.53;
 if(cache!==current.id){
 cache=current.id;const e=current,c=$('card');c.style.setProperty('--c',e.f.col);
 $('jump').firstElementChild.textContent=e.year;
 $('date').innerHTML='<i></i>'+(e.dateLabel?esc(e.dateLabel):e.date.split('.').map((p,i)=>i===1?['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'][Number(p)-1]:Number(p)).join(' '));
 $('title').textContent=e.title;$('place').textContent=e.where;
 const art=e.people[0]?.img||e.f.img;$('art').hidden=!art;if(art)$('art').src=art;else $('art').removeAttribute('src');
 $('title').style.fontSize='';let size=parseFloat(getComputedStyle($('title')).fontSize);
 while(size>14&&(c.scrollHeight>c.clientHeight+2||$('title').offsetHeight>c.clientHeight*.42))$('title').style.fontSize=--size+'px'
 }
}
function choose(e,move=true,byWheel=false){
 if(!e)return;cancelAnimationFrame(anim);current=e;if(!enabled.includes(e.f))enabled=factions.filter(f=>enabled.includes(f)||f===e.f);home();
 let a=center,b=e.z;const t=performance.now();if(!move||Math.abs(b-a)>4||matchMedia('(prefers-reduced-motion:reduce)').matches){center=b;draw();return}
 const duration=byWheel?145:(b>=phases[0]&&b<=phases[1]?1080:650);
 function tick(now){
  const p=clamp((now-t)/duration,0,1);
  center=a+(b-a)*(byWheel?1-(1-p)**3:p*p*(3-2*p));
  draw();
  if(p<1)anim=requestAnimationFrame(tick);
 }
 if(a===b){draw();return}
 anim=requestAnimationFrame(tick);

}
function step(d){const seq=sequence();choose(seq[seq.indexOf(current)+d])}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1)
function mag(k){zoom=clamp(k,.53,2.6);draw()}
$('plus').onclick=()=>mag(zoom*1.4);$('less').onclick=()=>mag(zoom/1.4)
function show(title,meta,html,col='var(--gold)'){
 modal.style.setProperty('--c',col);panel.innerHTML=(title?'<div class="meta">'+esc(meta)+'</div><h2 id="heading">'+esc(title)+'</h2>':'<div class="meta" id="heading">'+esc(meta)+'</div>')+html;
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
document.querySelector('.close').onclick=()=>modal.close();modal.onpointerdown=e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientY<b.top||e.clientY>b.bottom||e.clientX<b.left||e.clientX>b.right)modal.close()}}
function detail(e){
 let avatars=e.people.filter(p=>p.img),cols=Math.min(4,avatars.length);if(avatars.length===6||avatars.length===5)cols=3;
 let people='<div class="people" style="--faces:'+cols+';max-width:'+(cols*129)+'px">'+avatars.map(p=>'<a href="../'+esc(p.href.replace('../',''))+'" target="_blank" rel="noopener"><img src="'+esc(p.img)+'" alt="">'+esc(p.name)+'</a>').join('')+'</div>';
 show(e.title,(e.dateLabel||e.date)+'  ·  '+factionLabel(e),'<div class="where">'+esc(e.where)+'</div>'+(cols?people:'')+'<p>'+esc(e.text)+'</p><div class="rank"><span>'+esc(categoryNames[e.type]||'Событие')+'</span><span>'+esc(e.rankLabel || 'Значимость')+'</span>'+Array.from({length:5},(_,i)=>'<i class="'+(i<e.rank?'lit':'')+'"></i>').join('')+' '+e.rank+'/5</div>',e.f.col)
 if(e.id==='DW-0002'){let im=new Image();im.id='feature';im.alt='Освобождение узников комплекса Вистнера';im.src=sceneArt;panel.prepend(im)}
 const other=events.find(a=>a.id===related[e.id]);
 if(other){let b=document.createElement('button');b.className='link';b.innerHTML='<span><small>'+(e.id==='DW-0077'?'Завершение строительства · 2037':e.id==='DW-0078'?'Начало строительства · 2030':other.z===e.z&&['DW-0024','DW-0002'].includes(e.id)?'Следствие':'Причина')+'</small>'+esc(other.title)+'</span>'+R;b.onclick=()=>{choose(other,false);detail(other)};panel.append(b)}
}
$('card').onclick=()=>detail(current);
function rows(arr){$('rows').innerHTML=arr.map((e,i)=>'<button class="row" style="--c:'+e.f.col+'" data-go="'+i+'">'+medal(e.f)+'<span><small>'+esc(e.dateLabel||e.date)+' · '+esc(factionLabel(e))+'</small>'+esc(e.title)+'</span></button>').join('')||'<p>Событий не найдено</p>';
 $('rows').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{modal.close();choose(arr[i],false)})}
function list(arr,title){show(title,'Хронология','<div id="rows"></div>');rows(arr)}
$('jump').onclick=()=>{let ys=[...new Set(events.map(e=>e.year))];show('Перейти к событию','Все фракции','<input type="search" placeholder="Год, имя, место или событие" aria-label="Поиск"><div class="tour"><button class="sectionBtn" id="legend">Значимость</button><button class="sectionBtn" id="viewSky">Панорамы до 2061</button></div><div id="years">'+ys.map(y=>'<button>'+y+'<small>× '+events.filter(e=>e.year===y).length+'</small></button>').join('')+'</div><div id="rows"></div>');
 $('legend').onclick=guide;$('viewSky').onclick=()=>tour(eraIndex());
 $('years').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>list(events.filter(e=>e.year===ys[i]),String(ys[i])));
 const q=panel.querySelector('input'),norm=s=>s.toLowerCase().replaceAll('ё','е');q.oninput=()=>{let term=norm(q.value.trim());$('years').hidden=!!term;if(!term)$('rows').replaceChildren();else rows(events.filter(e=>norm([e.title,e.where,e.dateLabel||e.date,factionLabel(e),...e.chars,...e.people.map(p=>p.name)].join(' ')).includes(term)))}
}
$('filter').onclick=()=>{let set=new Set(enabled);show('Фракции','Дорожки хронологии','<div id="choices">'+factions.map(f=>'<button class="row" style="--c:'+f.col+'">'+medal(f)+esc(f.name)+'<b>'+events.filter(e=>belongs(e,f)).length+'</b><span class="mark"></span></button>').join('')+'</div><div class="controls"><button id="all">Выбрать все</button><button class="cta" id="apply">Применить</button></div>');
 let buttons=$('choices').querySelectorAll('button');function update(){buttons.forEach((b,i)=>{let a=set.has(factions[i]);b.setAttribute('aria-pressed',a);b.lastElementChild.textContent=a?'✓':''});$('apply').disabled=!set.size;$('all').textContent=set.size===factions.length?'Снять все':'Выбрать все'}
 buttons.forEach((b,i)=>b.onclick=()=>{const f=factions[i];if(set.has(f))set.delete(f);else set.add(f);update()});$('all').onclick=()=>{set=set.size===factions.length?new Set():new Set(factions);update()};
 $('apply').onclick=()=>{enabled=factions.filter(f=>set.has(f));selectEventTracks();start=0;headKey='';modal.close();choose(enabled.includes(current.f)?current:near(center,sequence()))};update()
}
function hit(i){let g=bucket[i];if(!g)return;if(g.length>1)list(g,g[0].f.name);else if(g[0]===current)detail(current);else choose(g[0])}
$('points').onclick=e=>{if(e.target.closest('.point'))hit(e.target.closest('.point').dataset.i)}
const travel=$('travel'),pointers=new Map();let stopClick=false;
const distance=()=>{let[a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
travel.onpointerdown=e=>{cancelAnimationFrame(anim);stopClick=false;pointers.set(e.pointerId,e);if(pointers.size===2){drag={pinch:true,z:zoom,dist:Math.max(1,distance())};return}
 drag={x:e.clientX,y:e.clientY,center,pin:e.target.closest('.point')?.dataset.i};}
travel.onpointermove=e=>{if(!drag||!pointers.has(e.pointerId))return;pointers.set(e.pointerId,e);
 if(drag.pinch){if(pointers.size===2)mag(drag.z*distance()/drag.dist);return}
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.axis&&Math.hypot(dx,dy)>7){drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';travel.setPointerCapture(e.pointerId)}
 if(drag.axis==='y'){let arr=sequence();center=clamp(drag.center+dy/scale(),arr[0].z,arr.at(-1).z);current=near(center,arr.filter(e=>shown().includes(e.f)));draw()}}
travel.onpointercancel=travel.onpointerup=e=>{pointers.delete(e.pointerId);if(!drag)return;const t=drag;if(pointers.size)return;drag=null;stopClick=!!(t.axis||t.pinch);
 if(t.axis==='x'&&Math.abs(e.clientX-t.x)>32)pan(e.clientX<t.x?1:-1);
 else if(t.axis==='y')choose(near(center,sequence()));
 }
travel.addEventListener('click',e=>{if(stopClick&&e.detail){e.stopPropagation();stopClick=false}},true)
let wheelTime=-Infinity, wheelDirection=0, wheelRest=0;
document.querySelector('main').addEventListener('wheel',e=>{
 if(modal.open||drag||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
 e.preventDefault();
 const dir=Math.sign(e.deltaY),now=performance.now();
 const pixels=Math.abs(e.deltaY)*(e.deltaMode===1?32:e.deltaMode===2?600:1);
 if(e.ctrlKey){
  wheelTime=-Infinity;
  mag(zoom*Math.exp(-dir*Math.min(pixels,120)*.0015));
  return;
 }
 // A pause or reversal starts a fresh, precise step. Accumulate small trackpad deltas.
 if(dir!==wheelDirection||now-wheelTime>155){wheelRest=0}
 wheelDirection=dir;wheelTime=now;
 let ticks;
 if(pixels>=80 || e.deltaMode!==0){
  ticks=Math.max(1,Math.round(pixels/100));wheelRest=0;
 }else{
  wheelRest+=pixels;ticks=Math.floor(wheelRest/90);wheelRest-=ticks*90;
 }
 if(!ticks)return;
 const seq=sequence(),index=seq.indexOf(current);
 const target=seq[clamp(index-dir*Math.min(3,ticks),0,seq.length-1)];
 if(target!==current)choose(target,true,true);
},{passive:false});
document.onkeydown=e=>{if(modal.open)return;if(e.key==='ArrowUp'||e.key==='ArrowRight')step(1);if(e.key==='ArrowDown'||e.key==='ArrowLeft')step(-1)}
new ResizeObserver(()=>{cache='';headKey='';home();draw()}).observe(travel);document.fonts.ready.then(()=>{cache='';draw()});draw()

})().catch(error=>{
 console.error(error);
 const message=document.createElement('p');
 message.textContent='Не удалось загрузить хронологию. ';
 const retry=document.createElement('button');
 retry.textContent='Повторить';
 retry.onclick=()=>location.reload();
 message.append(retry);
 document.querySelector('main').replaceChildren(message);
});
