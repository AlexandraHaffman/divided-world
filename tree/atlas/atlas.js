
const T=window.META_TREE, sig={
  KIN: "M-5,4 L0,-5 L5,4 Z M-6.5,1 L6.5,1",
  VIT: "M0,-6 L0,6 M-4,-2 A4,4 0 1,0 4,-2",
  ENT: "M-5,-4 L5,-4 L0,5 Z M-6,2 L6,-1",
  PSI: "M-4,-5 L-4,0 A4,4 0 0,0 4,0 L4,-5 M0,-5 L0,6",
  FLD: "M0,0 m-5.5,0 a5.5,5.5 0 1,0 11,0 a5.5,5.5 0 1,0 -11,0 M0,-1.2 L0,1.2 M-8,0 L-6.5,0 M6.5,0 L8,0",
  COG: "M-6,0 Q0,-5.5 6,0 Q0,5.5 -6,0 Z M0,0 m-1.8,0 a1.8,1.8 0 1,0 3.6,0 a1.8,1.8 0 1,0 -3.6,0",
  NUL: "M0,0 m-5,0 a5,5 0 1,0 10,0 a5,5 0 1,0 -10,0 M-4,4 L4,-4",
  CMN: "M0,-5 L4.5,3 L-4.5,3 Z M0,-5 m-1.4,0 a1.4,1.4 0 1,0 2.8,0 a1.4,1.4 0 1,0 -2.8,0 M4.5,3 m-1.4,0 a1.4,1.4 0 1,0 2.8,0 a1.4,1.4 0 1,0 -2.8,0 M-4.5,3 m-1.4,0 a1.4,1.4 0 1,0 2.8,0 a1.4,1.4 0 1,0 -2.8,0",
  SRC: "M0,-7 L0,7 M-7,0 L7,0 M-4.5,-4.5 L4.5,4.5 M4.5,-4.5 L-4.5,4.5",
}
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],pan=$('#viewport'),modal=$('#modal'),N=T.nodes,root=N.find(n=>n.cls==='SRC'),keys=['KIN','VIT','ENT','PSI','CMN','FLD','NUL','COG'],gold='#ffd08a',palette=[ '#6edaff','#79efb8','#ff946e','#d1a2ff','#ffce83','#729eff','#d5dfe8','#85efe8'],clr=k=>palette[keys.indexOf(k)]||gold,group=k=>N.filter(n=>n.cls===k),tag=n=>n.cls==='SRC'?'W∞':n.meta_power>10?'W10⁺':'W'+n.meta_power,code=n=>n.cls+(n.dual?'²':'')+' · '+tag(n),C=k=>T.classes[k]?.name||'Источник',svg=p=>'<svg viewBox="0 0 24 24"><path d="'+p+'"/></svg>',glyph=k=>'<svg viewBox="-9 -9 18 18"><path d="'+sig[k]+'"/></svg>',next=svg('m9 5 7 7-7 7'),prev=svg('m15 5-7 7 7 7'),red=matchMedia('(prefers-reduced-motion: reduce)'),pi=Math.PI,tau=2*pi;
let mode=0,ki=0,ri=0,cycle=0,seed=12,raf,field=false,shade,pts=[],rr,xc,yc,rx,ry,scale,wp,hp,frameTime,screenW
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),noise=()=>rand()+rand()+rand()-1.5,rgba=(c,a)=>c+Math.round(Math.min(1,Math.max(0,a))*255).toString(16).padStart(2,'0')
const centers=[[52,15],[41,19],[38,16],[42,17],[72,21],[50,19],[50,22],[44,17],[50,18],[46,17],[56,20],[46,24],[39,23],[48,18],[61,18],[47,24],[52,19],[52,12],[62,21],[62,31],[39,24],[46,26],[47,16],[51,30],[54,17],[33,19],[53,25],[49,18],[45,21],[41,18],[55,20],[37,21],[46,17],[57,17],[45,19],[32,18],[54,22]]
function pic(n,f=1){if(!n.avatar)return glyph(n.cls);let [x,y]=centers[n.i];return '<img alt="" style="--pos:'+x+'% '+y*f+'%" src="'+n.avatar+'">'}
function face(n){if(!n.avatar)return '<span class="face placeholder">'+glyph(n.cls)+'</span>';return '<span class="face" style="overflow:hidden"><span style="display:grid;place-items:center;position:absolute;width:175%;height:218.75%;left:'+(50-1.75*(centers[n.i][0]||50))+'%;top:'+Math.min(0,49-2.1875*(centers[n.i][1]||24))+'%">'+pic(n)+'</span></span>'}
function ctx(el){let s=Math.min(devicePixelRatio||1,2),w=el.clientWidth,h=el.clientHeight;el.width=Math.round(w*s);el.height=Math.round(h*s);let c=el.getContext('2d');c.scale(s,s);return c}
function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function haze(c,x,y,r,color,a){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(color,a));g.addColorStop(.33,rgba(color,a*.36));g.addColorStop(1,rgba(color,0));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function edge(c,x,y,a,b,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function sky(){let c=ctx($('#sky')),w=c.canvas.clientWidth,h=c.canvas.clientHeight;seed=788;for(let i=0;i<w*h/266;i++){let x=rand()*w,y=rand()*h,r=rand()**5;dot(c,x,y,.25+r*.8,rgba('#cae5ff',rand()*.45));if(r>.92)haze(c,x,y,6,'#76bafa',.14)}}
function silk(c,fn,col,spread=1,number=80){c.save();c.globalCompositeOperation='lighter'
for(let s=0;s<number;s++){
 let j=noise()*spread,P=rand()*tau,B=rand()*tau,bright=rand()**5,alpha=(.041+bright*.24),w=.33+rand()*.48
 c.beginPath()
 for(let m=0;m<=64;m++){let t=m/64,off=(j*(.66+.6*Math.sin(P+6*t))+Math.sin(B+t*9)*spread*.26)*Math.sin(t*pi),[x,y]=fn(t,off);c.lineTo(x,y)}
 c.strokeStyle=rgba(col,alpha);c.lineWidth=w;c.stroke()
}
for(let s=0;s<number*6;s++){let t=rand(),[x,y]=fn(t,noise()*spread*(1.15+rand()));dot(c,x,y,.2+rand()**4*1.1,rgba(col,.13+rand()*.6))}
c.restore()}
function path(j,t,q=0){let a=j*pi/4-pi/2+.24*Math.sin(pi*t)+q*(1.26-.6*t),r=.13+.87*t;return [xc+Math.cos(a)*rx*r,yc+Math.sin(a)*ry*r]}
function position(x,y,s,k){return 'style="left:'+x+'px;top:'+y+'px;--sz:'+s+'px;--c:'+clr(k)+'"'}
function dial(){
 pan.innerHTML='<section><div id="chart"><div id="origin" role="button" tabindex="0"><small>Источник · W∞</small><strong>Тенебриа</strong></div><button id="guide">Как читать древо '+next+'</button><canvas id="art"></canvas><canvas id="flow"></canvas><canvas id="lights"></canvas></div><div id="side"><small>12.12.1999</small><h1>Первовсплеск</h1><p>Бакспорт, США</p></div><div id="legend" class="row"><i></i>Чем ближе к центру, тем выше уровень по Вистнеру</div><button id="toggle" class="row" aria-pressed="false"><i></i>Поле Остермана</button></section>'
 const box=$('#chart'),w=wp=box.clientWidth,h=hp=box.clientHeight,m=w<=1040;xc=w/2;yc=(h-(m?44:0))/2;rr=rx=ry=Math.min(w*.37,yc-(m?(w>690?88:68):96));box.classList.toggle("compact",rr<200);box.classList.toggle("room",m&&yc-rr>156);box.classList.toggle("medium",m&&yc-rr>120);scale=Math.min(1.38,Math.max(.78,rr/180));seed=9967
 let stars=[];let c=ctx($('#art')),sz=Math.min(66,Math.max(38,rr*.29)),big=Math.min(sz*1.78,rr*.47)
 pts=keys.map((k,j)=>path(j,1))
 for(let i=0;i<11;i++){let r=.275+i*.066;c.beginPath();c.ellipse(xc,yc,r*rx,r*ry,0,0,tau);c.strokeStyle=rgba('#9ec8ea',i%5===0?.23:.09);c.lineWidth=.65;c.stroke()}
 for(let i=0;i<240;i++){let a=tau*i/240,u=Math.cos(a),v=Math.sin(a),l=i%10===0?.041:.013;edge(c,xc+u*rx*1.11,yc+v*ry*1.11,xc+u*rx*(1.11+l),yc+v*ry*(1.11+l),rgba('#aac7ea',i%10===0?.65:.27),.75)}
 for(let j=0;j<8;j++){
 let [x,y]=pts[j],k=keys[j],col=clr(k)
 haze(c,x,y,rr*.76,col,.17)
 if(k!=='NUL'&&k!=='CMN')silk(c,(t,q)=>path(j,t,q),col,.265,99)
 if(k==='NUL'){haze(c,x,y,rr*.6,'#010204',1);dot(c,x,y,sz*.78,'#01040a')}
 if(k==='CMN')silk(c,(t,q)=>[xc+Math.sin(t*tau)*rx*(1.043+q),yc+Math.cos(t*tau)*ry*(1.043+q)],col,.022,10)
 group(k).sort((a,b)=>b.meta_power-a.meta_power).forEach((n,i,arr)=>{
 let a=j*pi/4-pi/2+(i-(arr.length-1)/2)*.082,r=k==='CMN'?1.04:.49+.043*(10-n.meta_power);if(k==='CMN')a+=(i<3?-.19:.19)
 let u=xc+rx*Math.cos(a)*r,v=yc+ry*Math.sin(a)*r
 if(k!=='CMN'&&k!=='NUL'){let [u0,v0]=path(j,.15);c.beginPath();c.moveTo(u0,v0);c.quadraticCurveTo(xc+(u0-xc)*1.8,yc+(v0-yc)*1.8,u,v);c.strokeStyle=rgba(col,.55);c.lineWidth=.62;c.stroke()}
 stars.push({u,v,col,n,j})
 })
 box.insertAdjacentHTML('beforeend','<button class="sigil s'+j+'" data-key="'+k+'" '+position(x,y,sz,k)+'><span class="orb">'+glyph(k)+'</span><span class="tag">'+C(k)+'<small>'+k+' · '+group(k).length+'</small></span></button>')
 }
 let R=big/2;haze(c,xc,yc,R*2.7,gold,.57)
 c.save();c.globalCompositeOperation='lighter'
 for(let i=0;i<165;i++){c.beginPath();let theta=rand()*tau,b=rand(),q=rand()*2;for(let a=0;a<181;a++){let z=a*pi/90,r=R*(1.06+b*.18+.11*Math.sin(5*z+theta)*Math.sin(z*3+q)+.055*Math.cos(z*11+theta));c.lineTo(xc+Math.cos(z)*r,yc+Math.sin(z)*r)}c.lineWidth=.45;c.strokeStyle=rgba(gold,.02+rand()*.11);c.stroke()}
 for(let i=0;i<1200;i++){let a=rand()*tau,r=R*(1+rand()**3*.76);dot(c,xc+Math.cos(a)*r,yc+Math.sin(a)*r,rand()*.96,rgba(gold,rand()*.88))}c.restore()
 box.insertAdjacentHTML('beforeend','<button class="core" '+position(xc,yc,big,'SRC')+'>'+face(root)+'<span class="tag">Тенебриа<small>Источник · W∞</small></span></button>')
 $('.core').onclick=()=>openNode(root)
 $('#origin').onclick=()=>openNode(root);$('#origin').onkeydown=e=>{if(['Enter',' '].includes(e.key))openNode(root)};$('#guide').onclick=()=>$('#how').click()
 all('.sigil').forEach((el,j)=>el.onclick=()=>{ki=j;render(1)})
 let f=ctx($('#flow')),light=ctx($('#lights')),start=performance.now(),probe
 function lights(x=-5000,y=-5000,r=0){
 light.clearRect(0,0,w,h);let total=0
 for(let s of stars){let {u,v,col,n}=s;s.dark=n.cls!=='NUL'&&Math.hypot(u-x,v-y)<=r
 if(s.dark){total++;dot(light,u,v,1.8,'#465461');continue}
 haze(light,u,v,10,col,.6);dot(light,u,v,1.3+(n.threat||0)/54,'#ffffff')}
 all('.sigil').forEach((el,j)=>el.classList.toggle('disabled',stars.filter(s=>s.j===j).every(s=>s.dark)))
 return total}
 lights()
 function nearest(e,range=10){let b=box.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,hit;for(let s of stars){let d=Math.hypot(s.u-x,s.v-y);if(d<range){range=d;hit=s}}return hit}
 function hide(){if(probe){probe.remove();probe=null}}
 box.onpointerleave=hide
 box.onclick=e=>{if(field||e.target!==box)return;let s=nearest(e,14);if(s){hide();openNode(s.n)}}
 
 function animate(t){if(t-frameTime<31){raf=requestAnimationFrame(animate);return}frameTime=t;f.clearRect(0,0,w,h)
 for(let j=0;j<8;j++){if(j===6||j===4||$('.sigil[data-key="'+keys[j]+'"]').classList.contains('disabled'))continue
 for(let l=0;l<3;l++){let u=((t-start)/4200+.42*l+.21*j)%1;let [x,y]=path(j,u,.07*Math.sin(u*6+l));haze(f,x,y,10,clr(keys[j]),.6);dot(f,x,y,1.35,'#fffcea')}}
 raf=requestAnimationFrame(animate)}
 if(!red.matches)raf=requestAnimationFrame(animate)
 field=false;let r=Math.min(rr*.62,136),moving=false
 function move(x,y){x=Math.min(w-r*.55,Math.max(r*.55,x));y=Math.min(h-r*.55,Math.max(r*.55,y));shade.style.left=x+'px';shade.style.top=y+'px';let total=lights(x,y,r)
 shade.innerHTML=glyph('NUL')+'<small style="'+(y<r+25?'top:auto;bottom:-26px':'')+'">Погашено · '+total+'</small>'}
 $('#toggle').onclick=()=>{field=!field;$('#toggle').classList.toggle('active',field);$('#toggle').setAttribute('aria-pressed',field);$('#toggle').lastChild.textContent=field?'Убрать поле':'Поле Остермана'
 hide();box.classList.toggle('field',field);if(field){box.style.touchAction='none';shade=document.createElement('div');shade.id='eclipse';shade.style.width=shade.style.height=2*r+'px';box.append(shade);move(xc-rx*.48,yc-ry*.37)}
 else{box.style.touchAction='';shade.remove();lights();all('.sigil').forEach(el=>el.classList.remove('disabled'))}}
 function follow(e){let b=box.getBoundingClientRect();move(e.clientX-b.left,e.clientY-b.top)}
 box.onpointerdown=e=>{if(field){box.setPointerCapture(e.pointerId);moving=true;follow(e)}}
 box.onpointermove=e=>{if(field&&moving)follow(e)
 if(field||e.pointerType!=='mouse')return
 let s=nearest(e,10);if(!s||e.target!==box){box.style.cursor='';hide();return}
 box.style.cursor='pointer';if(!probe){probe=document.createElement('div');probe.id='probe';box.append(probe)}
 probe.innerHTML=s.n.name+'<small>'+code(s.n)+'</small>';probe.style.left=Math.max(2,Math.min(w-probe.offsetWidth-5,s.u-probe.offsetWidth*.5))+'px';probe.style.top=s.v-64+'px'
 }
 box.onpointerup=box.onpointercancel=()=>moving=false
 box.addEventListener('click',e=>{if(field){e.stopPropagation();e.preventDefault()}},true)
}
function choose(name,caption){return '<div class="chooser"><button class="ico" aria-label="Назад">'+prev+'</button><div><small>'+caption+'</small><h1>'+name+'</h1></div><button class="ico" aria-label="Далее">'+next+'</button></div>'}
function shift(d){if(mode===1)ki=(ki+8+d)%8;else ri=(ri+4+d)%4;render(mode)}
function nav(){all('.chooser button').forEach((el,i)=>el.onclick=()=>shift(i?1:-1));let a,b,s=$('section');s.ontouchstart=e=>{if(e.touches.length!==1){a=null;return}a=e.touches[0].clientX;b=e.touches[0].clientY};s.ontouchend=e=>{if(a===null)return;let dx=e.changedTouches[0].clientX-a,dy=e.changedTouches[0].clientY-b;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))shift(dx<0?1:-1);a=null}}
const summary={KIN:'Управление средой и материей',VIT:'Воздействие на живые системы',ENT:'Ускорение распада материи',PSI:'Воздействие на разум, восприятие и волю',CMN:'Коллективный дар граждан Тенебриона',COG:'Провидение и усиление восприятия',NUL:'Подавление мета-способностей',FLD:'Создание энергетических полей и конструкций'}
function branch(){
 let k=keys[ki],col=clr(k),members=group(k).sort((a,b)=>b.meta_power-a.meta_power)
 document.body.style.setProperty('--accent',col)
 pan.innerHTML='<section class="view">'+choose(C(k),k+' · '+String(members.length).padStart(2,'0')+' '+(members.length===1?'носитель':members.length>=2&&members.length<=4?'носителя':'носителей'))+'<p id="branchtext">'+summary[k]+'</p><div class="scroll"><div class="stem"><canvas></canvas></div><div class="comment">«'+T.class_notes[k]+'»<small>Полевые заметки Вистнера</small></div></div></section>'
 nav()
 const stem=$('.stem'),w=stem.clientWidth,m=w<710,levels=[...new Set(members.map(n=>n.meta_power))],rows=[],cols=m?2:5
 for(let level of levels){let set=members.filter(n=>n.meta_power===level)
 while(set.length)rows.push(set.splice(0,cols))}
 let len=rows.length,h=$('.scroll').clientHeight,step=Math.max(m?164:137,Math.min(m?197:174,(h-40)/len)),sz=Math.min(m?82:88,step*.55),H=len*step+22
 if(len===1){sz=Math.min(180,w*.39,h*.45);step=Math.max(sz+110,h*.64);H=step+24}
 stem.style.height=H+'px';let c=ctx($('.stem canvas'));seed=93
 const mid=w*.5,spread=m?w*.232:Math.min(w*.17,165)
 haze(c,mid,H*.5,w*.72,col,.11)
 if(len>1){let last=(len-1)*step+step*.39+8-step*.79;silk(c,(t,q)=>[mid+q+Math.sin(t*2*pi)*6,last*t],col,m?14:22,61)}
 else{silk(c,(t,q)=>[mid+q*1.6,(step*.45)*t],col,14,73)}
 rows.forEach((row,i)=>{
 let y=i*step+step*(len===1?.46:.39)+8
 row.forEach((n,j)=>{
 let x=mid+(j-(row.length-1)/2)*(m?2*spread:Math.min(spread*1.64,(w-90)/row.length))
 if(row.length===1&&len>1)x+=spread*(i%2===0?-1:1)
 let a=Math.max(0,y-step*.79)
 if(x!==mid)silk(c,(t,q)=>[mid+(x-mid)*(1-Math.cos(pi*t))/2+q,a+(y-a)*t+q*.5],col,13,38)
 haze(c,x,y,sz*1.3,col,.35)
 if(len===1){for(let z=0;z<80;z++){let v=rand()*tau,r=sz*(.58+.22*rand());dot(c,x+r*Math.cos(v),y+r*Math.sin(v),rand()*1.7,rgba(col,.75))}}
 stem.insertAdjacentHTML('beforeend','<button class="person" data-n="'+n.i+'" '+position(x,y,sz,k)+'>'+face(n)+'<em>'+tag(n)+'</em><span class="tag">'+n.name+'<small>'+n.subclass+'</small></span></button>')
 })})
 wire()
}
function wire(){all('#viewport [data-n]').forEach(b=>b.onclick=()=>openNode(N[+b.dataset.n]))}
const resNames=['Регенерация и бессмертие','Провидение','Термические аномалии','Искажение восприятия']
const readings=[['Пересборка тела','Регенерация','Воскрешение'],['Провидение','Абсолютное зрение','Мета-маяки'],['Термоклимат','Материя и температура','Фотоспектр'],['Искажение восприятия','Телепатия и гипноз','Потеря равновесия']]
function resonance(){
 const members=T.resonance[ri].members.map(id=>N.find(n=>n.id===id))
 pan.innerHTML='<section class="view">'+choose(resNames[ri],'Резонанс  ·  0'+(ri+1)+' / 04')+'<div id="strips">'+members.map((n,j)=>'<button class="strip" data-n="'+n.i+'" style="--c:'+clr(n.cls)+'">'+(n.avatar?pic(n,.55):'<b>'+glyph(n.cls)+'</b>')+glyph(n.cls)+'<div><small>'+code(n)+'</small><strong>'+n.name+'</strong><p>'+readings[ri][j]+'</p></div></button>').join('')+'<canvas></canvas></div><div id="dots">'+resNames.map((x,j)=>'<button class="'+(j===ri?'on':'')+'" aria-label="'+x+'"></button>').join('')+'</div></section>'
 all('#dots button').forEach((b,j)=>b.onclick=()=>{ri=j;render(2)});wire();nav()
 let cn=$('#strips canvas'),c=ctx(cn),w=cn.clientWidth,h=cn.clientHeight,m=innerWidth<=690
 seed=400
 function point(t,q){let v=Math.sin(t*tau*3)*Math.sin(t*tau*6);return m?[w*(.48-.062*Math.sin(3*pi*t))+(q+v*3)*Math.cos(3*pi*t),h*t]:[w*t,h*.59+q+v*14]}
 silk(c,point,gold,m?7:13,23)
 for(let t of [1/3,2/3]){let [x,y]=point(t,0);haze(c,x,y,24,gold,.75);dot(c,x,y,2.4,'white')}
}
function render(to){cancelAnimationFrame(raf);mode=to;document.body.style.removeProperty('--accent');all('footer button').forEach((el,i)=>{el.classList.toggle('on',i===mode);el.setAttribute('aria-pressed',mode===i)});[dial,branch,resonance][mode]()}
function show(content){stopFX();modal.innerHTML='<button class="ico close" aria-label="Закрыть">'+svg('M6 6l12 12M18 6 6 18')+'</button>'+content;$('.close').onclick=()=>modal.close();if(!modal.open)modal.showModal();modal.scrollTop=0}
modal.onclick=e=>{let b=modal.getBoundingClientRect();if(e.target===modal&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))modal.close()}
const cast=[22,23,24,21,5,6,10,11,7,16,8,3,4,2,29,0,1,14,15,30,17,18,19,20,26,9,12,25,36,35,31,32,33,34,28,13,27]
let halt=()=>{},quiet=red.matches
function stopFX(){modal.classList.remove("signal");modal.style.removeProperty('--erase');modal.style.removeProperty('--early');modal.style.removeProperty("--loss");document.body.classList.remove("hush");halt();halt=()=>{}}
modal.addEventListener('close',()=>{if(!modal.open)stopFX()})

function systemFace(n){return sysFaces[n.id]?'<span class="face" style="overflow:hidden;background:#000"><img alt="" src="'+sysFaces[n.id]+'" style="object-position:center"></span>':face(n)}
function tray(i){return '<div class="roll">'+[0,1,2,3].map(k=>'<div class="tray">'+cast.slice(k*10,k*10+10).map(id=>'<button data-actor="'+id+'" aria-label="'+N[id].name+'" aria-pressed="'+(i===id)+'">'+systemFace(N[id])+'</button>').join('')+'</div>').join('')+'</div><div class="pager"><button aria-label="Предыдущие портреты">'+prev+'</button><small></small><button aria-label="Следующие портреты">'+next+'</button></div>'}
function setupRoll(i){
 const roll=$('.roll'),label=$('.pager small')
 let page=Math.floor(cast.indexOf(i)/10)
 function sync(){label.textContent=['01 — 10','11 — 20','21 — 30','31 — 37'][page]}
 sync();roll.scrollLeft=page*roll.clientWidth;roll.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.stopPropagation();roll.scrollLeft=(page+(e.key==='ArrowRight'?1:3))%4*roll.clientWidth}})
 roll.onscroll=()=>{page=Math.round(roll.scrollLeft/roll.clientWidth);sync()}
 all('.pager button').forEach((b,j)=>b.onclick=()=>roll.scrollTo({left:roll.clientWidth*((page+(j?1:3))%4),behavior:red.matches?'instant':'smooth'}))
}
function playFX(n){
 const i=n.i;if(!cast.includes(i))return
 const port=$('.dface'),img=port.querySelector('img')
 let offsetY=({22:3,24:1,5:0,21:4,23:85,17:0,18:19,19:8,20:15,26:14,9:0,12:0,25:2,36:5,35:0,31:5,32:3,33:0,34:3,13:0,27:0,28:1})[i]??centers[i][1]
 img.style.setProperty('--pos',centers[i][0]+'% '+offsetY+'%')
 port.classList.add('powered');if(i===23||i===13)port.classList.add('resonant');document.body.classList.toggle('hush',i===30)
 port.insertAdjacentHTML('beforeend','<canvas class="fx"></canvas><button id="still" aria-label="Остановить эффекты"></button>')
 const surface=$('.fx'),button=$('#still'),c=surface.getContext('2d',{alpha:false}),src=document.createElement('canvas'),s=src.getContext('2d',{willReadFrequently:true})
 setupRoll(i);modal.classList.toggle("signal",i===21);modal.style.removeProperty('--erase');modal.style.removeProperty('--early');modal.style.removeProperty("--loss");all('.tray button').forEach(b=>b.onclick=()=>openNode(N[+b.dataset.actor]))
 let W,H,t=0,last=0,frame,live=true,ready=false,X,Y,hit=-10,down=false,particles=[],dust=[],waves=[],rng=5813,original,pixels,field,grain,soft,veil,mask,phase=0
 const R=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296),cl=x=>Math.min(1,Math.max(0,x)),sin=Math.sin,cos=Math.cos,exp=Math.exp
 const grid=Float32Array.from({length:65536},()=>R()-.5)
 function noise(x,y){
  let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b
  u=u*u*(3-2*u);v=v*v*(3-2*v)
  let m=(b&255)*256,o=((b+1)&255)*256,l=a&255,r=(a+1)&255
  return (grid[m+l]*(1-u)+grid[m+r]*u)*(1-v)+(grid[o+l]*(1-u)+grid[o+r]*u)*v
 }
 function layer(w=W,h=H){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
 let backdrop,lightLayer,city,shape,fascia,photoY=0,photoH=0
 function prepareMore(h){
  photoY=(H-h)*centers[i][1]/100;photoH=h
  if(i===8){
   backdrop=layer();let b=backdrop.getContext('2d');b.drawImage(src,0,0)
   let a=b.getImageData(0,0,W,H),D=a.data
   for(let p=0;p<D.length;p+=4){
    let u=(p/4%W)/W,v=((p/4/W|0)-photoY)/h
    let d=Math.min(((u-.527)/.233)**2+((v-.245)/.245)**2,((u-.51)/.28)**2+((v-.496)/.21)**2,((u-.38+.32*(v-.5))/.116)**2+((v-.60)/.39)**2,((u-.731-.03*(v-.5))/.067)**2+((v-.54)/.26)**2)
    let f=cl(1.7-1.08*d);f=f*f*(3-2*f)
    let l=.3*D[p]+.59*D[p+1]+.11*D[p+2]
    for(let j=0;j<3;j++){let v=D[p+j];D[p+j]=(.16*l+.08*v)*(1-f)+f*(v+(255-v)*(1-exp(-v/115))*[.49,.34,.25][j])}
   }b.putImageData(a,0,0)
  }
  if(i===3||i===2){original=s.getImageData(0,0,W,H).data;pixels=s.createImageData(W,H)}
  if(i===4){
   mask=layer();let b=mask.getContext('2d'),img=b.createImageData(W,H)
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let u=x/W,v=y/W,d=Math.min(u,1-u,(H-y)/W,v+.09)
    let e=d+noise(17*u,17*v)*.06+noise(47*u,47*v)*.044+noise(u*8,v*9)*.088+noise(u*97,v*97)*.03
    let a=cl((.132-e)*9+R()*.38),g=144+R()*107,P=(y*W+x)*4
    img.data[P]=g;img.data[P+1]=g*1.02;img.data[P+2]=g*.99;img.data[P+3]=255*a*a
   }b.putImageData(img,0,0)
   fascia=[];let unit=W*.053
   for(let group=0;group<2;group++){
    let step=unit*(group?.34:1)
    for(let y=-step;y<H+step;y+=step*.84)for(let x=-step;x<W+step;x+=step*.85){
     let a=x+R()*step,b=y+R()*step,r=step*(.46+R()*.99),k=R(),ang=(R()-.5)*1.13
     let rim=Math.min(a/W,1-a/W,(H-b)/W,b/W+.09)
     if(rim>.25&&group)continue
     fascia.push({a,b,r,k,ang,edge:rim+.088*noise(a/W*8,b/W*9)+.045*R(),depth:.21+.58*R(),tiny:group})
    }
   }
  }
  if(i===29){
   soft=layer();let f=soft.getContext('2d'),mini=layer(W/5,H/5)
   mini.getContext('2d').drawImage(src,0,0,mini.width,mini.height);f.imageSmoothingEnabled=true;f.drawImage(mini,0,0,W,H)
   city=Array.from({length:104},()=>({u:R(),v:R(),z:R(),a:R()}))
   lightLayer=layer();mask=layer()
  }
 }
 function drain(power){
  let a=.17+.8*(.5-.5*cos(t*1.65))+.6*power
  c.drawImage(src,0,0);c.globalAlpha=cl(a);c.drawImage(backdrop,0,0)
  let g=c.createRadialGradient(W*.49,H*.36,W*.19,W*.49,H*.36,W*.66)
  g.addColorStop(0,'#0000');g.addColorStop(1,'#030508b0')
  c.fillStyle=g;c.fillRect(0,0,W,H)
 }
 function mirage(power){
  let D=original,B=pixels.data,K=W/400
  for(let y=0;y<H;y++){
   let v=y/H
   for(let x=0;x<W;x+=3){
    let u=x/W,hot=cl((u-.57)*4.3)+.57*cl((.34-u)*5)+.57*cl((v-.4)*2)
    let a=hot+power*exp(-((x-X)**2+(y-Y)**2)/(W*W*.035))*.86
    let r=noise(u*9,v*9+t*2.7),d=noise(u*18+r,v*29+t*6)+r*.62+.33*noise(u*37,v*54+t*8)
    let dx=d*a*K*4.4,dy=noise(u*13+t*.55,v*19+t*3.1)*K*a*3
    for(let l=0;l<3&&l+x<W;l++){
     let sx=Math.min(W-1.01,Math.max(0,x+l+dx)),sy=Math.min(H-1.01,Math.max(0,y+dy)),m=sx|0,p=sy|0,f=sx-m,g=sy-p,idx=(p*W+m)*4,z=(y*W+x+l)*4
     for(let q=0;q<3;q++){let P=idx+q,J=P+W*4;B[z+q]=(D[P]*(1-f)+D[P+4]*f)*(1-g)+(D[J]*(1-f)+D[J+4]*f)*g}
     B[z+3]=255
    }
   }
  }
  c.putImageData(pixels,0,0);c.globalCompositeOperation='screen'
  haze(c,W*.89,H*.41,W*.38,'#ff762e',.17+.07*sin(t*3)+.025*sin(t*11));haze(c,W*.66,H*.82,W*.4,'#ff6826',.1+.08*power)
 }
 function salt(power){
  c.drawImage(src,0,0)
  let depth=.015+.121*(1-exp(-t*.97))+.018*sin(t*1.3)
  for(let o of fascia){
   let {a,b,r,k,ang,edge,tiny}=o
   let d=(a-X)**2+(b-Y)**2;if(edge>.30||((a/W-.762)**2+((b-photoY)/photoH-.19)**2)<.011)continue
   let h=cl((depth-edge+.208*Math.sqrt(power)*exp(-d/(.029*W*W)))*22)
   if(h<=.012)continue
   let alpha=cl((d<1000?1:.86)*h),u=r*(.25+.75*h),v=u*(.68+.26*k),q=u*o.depth*.63
   c.save();c.translate(a,b);c.rotate(ang);c.globalAlpha=alpha
   c.beginPath();c.moveTo(-u*.5,-v*.5);c.lineTo(u*.5,-v*.5);c.lineTo(u*.5,v*.5);c.lineTo(-u*.5,v*.5);c.closePath()
   c.save();c.clip();c.rotate(-ang);c.drawImage(src,-a+r*(k-.42),-b+r*(o.depth-.42),W,H);c.restore()
   c.fillStyle=rgba('#f4f4e9',.175+.42*k);c.fill();c.lineWidth=.21+W/2100;c.strokeStyle=rgba('#fdfaf0',.12+.43*k);c.stroke()
   c.beginPath();c.moveTo(-u*.5,-v*.5);c.lineTo(-u*.5+q,-v*.5-q*.65);c.lineTo(u*.5+q,-v*.5-q*.65);c.lineTo(u*.5,-v*.5);c.closePath()
   c.fillStyle=rgba('#fffdf3',.25+.35*k);c.fill()
   c.beginPath();c.moveTo(u*.5,-v*.5);c.lineTo(u*.5+q,-v*.5-q*.65);c.lineTo(u*.5+q,v*.5-q*.65);c.lineTo(u*.5,v*.5);c.closePath()
   c.fillStyle=rgba('#718181',.21+.29*k);c.fill()
   if(!tiny){c.strokeStyle=rgba('#fffbee',.18+.13*sin(t*1.4+ang*8));c.strokeRect(-u*.39,-v*.4,u*.78,v*.8)}
   c.restore()
  }
  c.globalAlpha=cl(t*.55)*.93;c.drawImage(mask,0,0)
 }
 function prism(power){
  let D=original,B=pixels.data,center=.51+.54*sin(t*.94-1.28)
  center+=(X/W+Y/H*.42-center)*Math.sqrt(power)
  for(let y=0;y<H;y++){
   let f=y/H
   for(let x=0;x<W;x++){
    let u=x/W,d=u+.42*f-center,z=(y*W+x)*4
    let b=1/(1+100*d*d),protect=1-.93*cl(1.55-((u-.384)**2+(f-.29)**2)*15),m=b*protect
    let off=(W*.004*(m+.012)*(.74+power*.65))|0
    let p=z-4*Math.min(x,off),q=z+4*Math.min(W-1-x,off)
    let light=(.39+D[z+1]/265)*(.3+.70*protect)
    let a=d+.056,j=d-.051
    B[z]=D[p]+light*(19*b+55/(1+800*a*a))
    B[z+1]=D[z+1]+light*(25*b+39/(1+960*d*d))
    B[z+2]=D[q+2]+light*(24*b+56/(1+780*j*j));B[z+3]=255
   }
  }c.putImageData(pixels,0,0)
 }
 function attention(dt,power){
  let p=t*.88,part=p%1,idx=Math.floor(p)%4,focus=[[.41,.193],[.91,.35],[.132,.56],[.46,.21]],a=focus[idx],b=focus[(idx+1)%4]
  let k=cl((part-.76)/.24);k=k*k*(3-2*k)
  let x=(a[0]+(b[0]-a[0])*k)*W,y=photoY+photoH*(a[1]+(b[1]-a[1])*k)
  let pin=cl(power*3)
  x+=(X-x)*pin;y+=(Y-y)*pin
  let speed=.17+.97*sin(pi*k)**2+power*.66
  phase+=speed*dt
  c.drawImage(src,0,0)
  c.save();c.beginPath();c.roundRect(.813*W,photoY+.104*photoH,.26*W,.415*photoH,W*.079);c.clip()
  c.globalCompositeOperation='screen'
  for(let o of city){
   let u=(o.u+phase*(.26+.53*o.z))%1,v=o.v
   let xx=W*(.81+.23*u),yy=photoY+photoH*(.255+v*.214+u*.026)
   let len=W*(.005+speed*.04)*o.z
   edge(c,xx-len,yy-len*.095,xx,yy,rgba(o.a>.6?'#ffcf91':'#c3d9fb',.23+o.a*.57),.48+o.z)
  }c.restore()
  let ctx=lightLayer.getContext('2d');ctx.globalCompositeOperation='source-over';ctx.drawImage(soft,0,0)
  let g=ctx.createRadialGradient(x,y,W*.075,x,y,W*.39);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');ctx.globalCompositeOperation='destination-out';ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
  c.globalAlpha=.5+.3*sin(pi*k);c.drawImage(lightLayer,0,0);c.globalAlpha=1
  c.globalCompositeOperation='screen';haze(c,x,y,W*.285,'#ffe7c0',.104)
 }

 let ice,spores=[],clusters=[]
 function buildThird(h){
  photoY=(H-h)*centers[i][1]/100;photoH=h
  if([6,10,16].includes(i))prepareScene(h)
  if(i===11){
   clusters=Array.from({length:16},(_,j)=>({u:j%2?.07+R()*.23:.72+R()*.24,v:R(),p:R()*tau,z:R()}))
   spores=Array.from({length:245},(_,j)=>({cluster:clusters[j%16],a:R()*tau,rad:R()**.67*.115,p:R()*tau,r:.8+R()**2*3.4}))
  }
  if(i===7){
   ice=layer();let g=ice.getContext('2d');g.lineCap='round'
   function fern(x,y,a,l,r,d){
    let n=d>1?18:7,f=l/n
    for(let j=0;j<n;j++){
     let k=j/n;a+=(R()-.5)*.11
     let nx=x+f*cos(a),ny=y+f*sin(a)
     edge(g,x,y,nx,ny,rgba('#e6f9ff',.33+R()*.54),Math.max(.32,r*(1-k)))
     if(d>0&&j>0&&j%2===0)for(let sign of [-1,1])fern(nx,ny,a+sign*(.88+.18*R()),l*(1-k*.84)*(.26+.21*R()),r*.55,d-1)
     x=nx;y=ny
    }
   }
   for(let j=0;j<16;j++){
    let u=j%3===0?R():j%3===1?0:1,v=j%3===0?1:R()
    fern(u*W,v*H,Math.atan2(.45-v,.52-u)+R()-.5,W*(.15+.28*R()),W*.003,2)
   }
   let F=g.getImageData(0,0,W,H).data
   original=s.getImageData(0,0,W,H).data;pixels=s.createImageData(W,H);grain=new Float32Array(W*H);field=new Float32Array(W*H)
   for(let p=0;p<W*H;p++){
    let x=(p%W)/W,y=(p/W|0)/H,e=Math.min(x,1-x,(1-y)*H/W,y*.85+.13),b=0
    for(let f=4;f<=128;f*=2)b+=noise(x*f,y*f)*.18*(4/f)**.64
    field[p]=e+b+R()*.035+.21*exp(-(((x-.47)**2+(y-.26)**2)*22))
    grain[p]=F[4*p+3]/255*.51+R()*.15+.19*noise(x*28,y*28)+.1*noise(x*58,y*58)
   }
  }
 }
 function prepareScene(h){
  photoY=(H-h)*centers[i][1]/100;photoH=h
  if(i===10){
   let pale=layer(),flush=layer()
   let a=pale.getContext('2d'),b=flush.getContext('2d')
   let img1=s.getImageData(0,0,W,H),img2=s.getImageData(0,0,W,H)
   for(let p=0;p<W*H;p++){
    let x=(p%W)/W*600,y=((p/W|0)-photoY)/photoH*750
    let j=4*p,D=img1.data,E=img2.data
    let fall=(u,v,r,h)=>cl(1.42-((x-u)/r)**2-((y-v)/h)**2)
    let skin=cl((D[j]-D[j+1]-3)/13)*cl((D[j]-18)/32)
    let F=skin*Math.max(.47*fall(224,195,77,90),fall(232,268,42,44),fall(384,408,44,55))
    let l=D[j]*.32+D[j+1]*.53+D[j+2]*.15
    for(let k=0;k<3;k++){
     D[j+k]+=((l+[0,3,7][k])-D[j+k])*.98*F
     E[j+k]+=F*[19,-3,-3][k]
    }
   }
   a.putImageData(img1,0,0);b.putImageData(img2,0,0);veil=pale;soft=flush
  }
  if(i===16||i===6){
   field=new Float32Array(W*H)
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let u=x/W,v=(y-photoY)/photoH
    let f=i===16?cl((Math.abs(u-.49)-.192-.165*cl((v-.218)*6))/.145):cl((u-.585-.124*cl((v-.43)*7))/.155)
    field[y*W+x]=f*f*(3-2*f)
   }
  }
 }
 function metal(power){
  let k=(.5-.5*cos(1.62*t)),amount=cl(k+.44*power),cy=H*(.51+.16*sin(.91*t))*(1-power)+power*Y
  c.drawImage(src,0,0)
  c.save()
  for(let y=0;y<H;y++){
   let f=(y-cy)/(.34*H),g=exp(-f*f*1.6),shift=W*.026*amount*g*(.82+.24*sin(y/H*7+t))
   let x=Math.floor(W*(.597+.125*cl(((y-photoY)/photoH-.425)*7))),m=Math.floor(W*.777)
   let dx=shift+(sin(y/H*27+t*4)+.44*sin(y/H*76+t*6))*.0019*W*amount*g
   c.drawImage(src,x,y,m-x,1,x,y,m-x-dx,1)
   c.drawImage(src,m,y,W-m,1,m-dx,y,W-m+dx,1)
  }
  c.restore()
  c.globalCompositeOperation='screen'
  haze(c,W*.853-W*.026*amount,cy,W*.32,'#ff9348',amount*.36)
  haze(c,W*.55,cy,W*.27,'#ed924b',amount*.135)
  haze(c,W*.771,cy,W*.24,'#c2e6ff',(1-amount)*.19)
  c.save();c.scale(.21,1);haze(c,(W*.846-W*.024*amount)/.21,cy,W*.265,'#ffbc76',amount*.42);c.restore()
 }
 function blood(power){
  let age=t-hit,beat=(t*.84)%1,impulse=exp(-((beat-.19)**2)*130)+.37*exp(-((beat-.41)**2)*190)
  let drain=(.5-.5*cos(t*1.72))*(1-power)
  c.drawImage(src,0,0)
  c.globalAlpha=drain;c.drawImage(veil,0,0)
  c.globalAlpha=cl((.26+.54*impulse)*(1-drain)+power);c.drawImage(soft,0,0)
  c.globalAlpha=1
  let f=cl(.74*drain+power*.4)
  c.save();c.translate(0,photoY);c.scale(W/600,photoH/750)
  for(let [x,y,w,h] of [[0,100,107,101],[299,96,123,101],[486,78,114,115],[0,249,84,76],[302,245,122,93],[482,250,118,97],[0,0,600,56]]){
   c.fillStyle=rgba('#01050a',.42*f);c.fillRect(x,y,w,h)
  }
  c.globalCompositeOperation='screen'
  haze(c,239,283,76,'#992128',.15*impulse+.2*power)
  haze(c,384,395,46,'#bb2421',.19*impulse+.26*power)
  let glint=cl(.12+impulse*.65+power*.85)
  for(let [x,y] of [[236,189],[277,179]])haze(c,x,y,9,'#ac1720',glint*.56)
  c.restore()
 }
 function abyss(power){
  let q=cl((t-2.1)/2.8);q=q*q*(3-2*q)
  let m=cl(q*(.77+.22*cos(t*1.25))+.39*power)
  c.drawImage(src,0,0)
  if(m<.002)return
  let a=W*.495,b=H*.37
  for(let x=0;x<W;x++){
   let f=field[x]*m
   if(f===0)continue
   let sx=a+(x-a)*(1-.097*f),sy=b*.16*f
   let bottom=H*.72,off=(H-bottom)*.13*f
   c.drawImage(src,sx,sy,1,H-sy-off,x,0,1,H)
  }
  c.save()
  let g=c.createRadialGradient(a,b,W*.15,a,b,W*.59)
  g.addColorStop(0,'#0000');g.addColorStop(1,rgba('#03070a',m*.77))
  c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()
 }
 function micro(power){
  c.drawImage(src,0,0);c.globalCompositeOperation='screen'
  let focus=.5+.46*sin(t*1.38)
  for(let a of clusters){
   a.x=W*(a.u+.07*sin(a.p+t*.48));a.y=H*(a.v+.09*cos(t*.62+a.p))
   a.x+=(X-a.x)*power*.66;a.y+=(Y-a.y)*power*.66
   haze(c,a.x,a.y,W*.148,'#e7cc88',.085)
  }
  for(let p of spores){
   let b=p.cluster,k=p.a+t*.24,z=Math.abs(b.z-focus),r=p.r*W/435
   let x=b.x+W*p.rad*cos(k)+r*sin(t*1.5+p.p),y=b.y+W*p.rad*sin(k)+r*cos(t+p.p)
   if(z>.3){haze(c,x,y,r*(2+z*4),'#ffe7b6',.22);continue}
   c.save();c.translate(x,y);c.rotate(p.p+t*.33);c.scale(1.45+.4*cos(p.a),.8)
   c.beginPath();c.ellipse(0,0,r,r*.79,0,0,tau);c.lineWidth=.6;c.strokeStyle=rgba('#f4e3b4',.52-z);c.stroke()
   dot(c,-r*.23,0,r*.35,rgba('#ffecc5',.41-z));c.restore()
  }
 }
 function frost(power){
  let D=original,B=pixels.data,level=.02+.222*(1-exp(-t*.78))+.022*sin(1.7*t)
  for(let p=0;p<W*H;p++){
   let x=p%W,y=p/W|0,edgeDist=level-field[p]+power*.245/(1+((x-X)**2+(y-Y)**2)/(W*W*.029))
   let f=cl(edgeDist*10+.13),a=cl(f*(grain[p]+.13+f*.11)),idx=4*p
   for(let j=0;j<3;j++)B[idx+j]=D[idx+j]*(1-a)*(1-.18*f)+a*(202+22*j)+f*5*j
   B[idx+3]=255
  }c.putImageData(pixels,0,0)
 }
 let fractures=[],halo
 function prepTech(){
  if(i===22){
   halo=layer();let g=halo.getContext('2d')
   g.translate(W,0);g.scale(-1,1);g.drawImage(src,0,0,W,H)
  }
  if(i===24){fractures=[];shatter(W*.91,H*.63,.33,.72)}
  if([5,21,23].includes(i))prepareOptics()
 }
 function shield(power){
  let a=.46+.44*sin(1.38*t-1.6),f=easeInOut(Math.sqrt(power))
  let axis=(W*(.17+.77*a))*(1-f)+(X+.08*W)*f
  c.drawImage(src,0,0)
  c.save()
  const boundary=y=>axis-W*.45*((y-H*.46)/H)**2
  c.beginPath();c.moveTo(0,0);for(let y=0;y<=H+1;y+=2)c.lineTo(boundary(y),y);c.lineTo(0,H);c.closePath();c.clip()
  c.translate(axis*.6,H*.5);c.scale(1.021+f*.016,1.018+f*.013);c.translate(-axis*.6,-H*.5);c.drawImage(src,0,0)
  c.globalAlpha=.046+.036*f;c.globalCompositeOperation='screen';c.drawImage(halo,-W*(.4-a*.5),0,W*1.35,H)
  c.restore()
  for(let y=0;y<H;y++){
   let x=boundary(y),l=cl(Math.abs(y/H-.38)*2+.14),q=cl(Math.abs(x/W-.49)*4+l*.47)
   let w=W*(.016+.014*f)
   c.globalAlpha=.22+.62*q
   c.drawImage(src,x-w*1.83,y,w*.55,1,x-w,y,w,1)
   c.fillStyle=rgba('#fff2cd',(.23+.31*sin(y/H*7+t*1.9)**2)*q)
   c.fillRect(x-1,y,1.35,1)
  }
  c.globalAlpha=1;c.globalCompositeOperation='screen'
  let py=H*(.49+.32*cos(t*1.9)),px=boundary(py)
  haze(c,px,py,W*.18,'#ffdea2',.36)
  c.save();c.translate(px,py);c.rotate(-.16);c.scale(.12,1);haze(c,0,0,W*.23,'#fff0cc',.72);c.restore()
  if(f>0){haze(c,X,Y,W*.36,'#ffdc97',.66*f);c.save();c.translate(X,Y);c.scale(1,.044);haze(c,0,0,W*.42,'#fff2cd',.75*f);c.restore()}
 }
 let liveParts=[],A,B,baseY,zoom,blackout,stillScene
 function prepareOptics(){
  zoom=W/600;baseY=(H-750*zoom)*offsetY/100;liveParts=[]
  function part(x1,y1,x2,y2,weight){
   let x=Math.max(0,Math.floor(x1*zoom)),y=Math.max(0,Math.floor(y1*zoom+baseY))
   let w=Math.min(W,Math.ceil(x2*zoom))-x,h=Math.min(H,Math.ceil(y2*zoom+baseY))-y
   if(w<1||h<1)return
   let data=s.getImageData(x,y,w,h),blend=new Float32Array(w*h),dst=s.getImageData(x,y,w,h)
   for(let j=0;j<h;j++)for(let k=0;k<w;k++)blend[j*w+k]=weight((x+k)/zoom,(y+j-baseY)/zoom)*cl(Math.min(j,k,h-j-1,w-k-1)/6)
   liveParts.push({x,y,w,h,D:data.data,dst,blend})
  }
  if(i===23){
   part(0,428,600,750,(x,y)=>{let v=y-.174*x
    let water=cl((v-440)/40),hand=cl((Math.abs(x-226)-27)/30),leg=cl((Math.abs(y-.68*x-290)-39)/27)
    return water*hand*leg*cl((Math.abs(x-136)-9)/29)})
   for(let [x,y,a,l] of [[81,340,-.234,96],[505,152,-.386,86],[543,429,-.276,60]]){
    part(x-l-8,y-l*.5-6,x+l+8,y+l*.5+6,(u,v)=>cl((l-Math.abs(x-u))/15)*cl((19-Math.abs(v-y-(u-x)*a))/8))
   }
  }else if(i===5){
   part(347,0,480,171,(x,y)=>cl((x-349-y*.32)/29)*cl((461-x)/55)*cl((138-y)/45))
   part(407,130,600,488,(x,y)=>cl((x-398-122*cl((y-217)/135))/27)*cl((y-125)/53))
   part(0,50,175,458,(x,y)=>cl((166-x-.18*y)/42))
  }else if(i===21){
   blackout=layer();let g=blackout.getContext('2d'),im=s.getImageData(0,0,W,H),D=im.data
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let p=(y*W+x)*4,u=x/W,v=(y-baseY)/(zoom*750)
    let face=exp(-(((u-.53)/.155)**2+((v-.218)/.175)**2)),l=D[p]*.21+D[p+1]*.72+D[p+2]*.07
    let light=.13+.87*face
    for(let k=0;k<3;k++)D[p+k]=Math.max(0,(D[p+k]*.75+l*.25)*(light+.07*k)-4)
   }g.putImageData(im,0,0)
  }
 }
 function bend(o,vectors){
  const {w,h,D,blend,dst}=o,E=dst.data
  for(let j=0;j<h;j++){
   let [ux,uy,gain]=vectors((j+o.y-baseY)/zoom)
   for(let k=0;k<w;k++){
    let idx=j*w+k,d=idx*4,f=blend[idx];if(f<=0)continue
    let sx=Math.max(0,Math.min(w-1.001,k+ux*f*zoom)),sy=Math.max(0,Math.min(h-1.001,j+uy*f*zoom)),x=sx|0,y=sy|0,m=sx-x,n=sy-y
    let P=(y*w+x)*4,Q=P+4*w
    for(let b=0;b<3;b++){
     let a=D[P+b]+m*(D[P+4+b]-D[P+b]),e=D[Q+b]+m*(D[Q+4+b]-D[Q+b])
     E[d+b]=(a+(e-a)*n)*(1+f*gain)
    }
   }
  }
  c.putImageData(dst,o.x,o.y)
 }
 function resonanceField(power){
  c.drawImage(src,0,0)
  let dt=t-hit,phase=(hit<0?t+.24:dt)%2.95
  let pulse=easeInOut(phase*7)*exp(-phase*2.12),gain=cl(.07+pulse*(dt<1.6?1.38:1.04)),a=t*25
  liveParts.forEach((o,j)=>{
   if(j===0)bend(o,y=>{
    let q=y*.42-t*18,amplitude=(.44+gain*4.85)*(.62+.38*sin(y*.043-t*6))
    return [sin(q*.6+a)*amplitude*.6,amplitude*(sin(q)+.42*sin(q*2.2)),.11*gain*sin(q)]})
   else bend(o,y=>[.5*gain*sin(a+j),1.88*gain*sin(a+j*1.52),gain*(.16+.19*sin(a*.5+j))])
  })
 }
 function pressure(dt,power){
  c.drawImage(src,0,0)
  let age=t-hit,p=(hit<0?t+.6:age)%4.55
  let q=cl(p/.79),swell=(1-cos(pi*q))*.5,release=exp(-(Math.max(0,p-.8)**1.5)*2.65),strength=swell*release
  let flicker=.07*sin(t*4.4)+.04*cos(t*7.3)
  let delta=(age<2.5?cl(X/W)*2-1:1)
  bend(liveParts[0],y=>{
   let neck=cl(1-y/179)
   return [(-25*strength*delta+4*sin(t*1.4+y*.058))*neck,neck*(24*strength+4*sin(y*.053+t*1.78)),.14*sin(t*1.71)-strength*.55]})
  bend(liveParts[1],y=>{
    let heat=cl((y-176)/131),r=sin(y*.043+t*4)*.52+sin(y*.18+t*1.2)*.24
    return [strength*(6.4+r*4.5)+r*.58,(-13*strength+sin(y*.052+t*3.1)*.92)*heat,heat*(flicker-.94*strength)]})
  bend(liveParts[2],y=>[-4.8*strength*(.66+.36*cos(y*.027)),sin(y*.055+t)*strength*1.5,-strength*.24])
 }
 function outage(){
  let phase=(hit<0?t:t-hit)%6.4
  let ease=v=>{let u=cl(v);return u*u*(3-2*u)}
  let down=ease((phase-.62)/1.52)*(1-ease((phase-3.08)/1.04))
  c.drawImage(src,0,0);c.globalAlpha=down;c.drawImage(blackout,0,0)
  modal.style.setProperty('--loss',down.toFixed(2))
  modal.style.setProperty('--early',(ease((phase-.26)/.85)*(1-ease((phase-3.52)/.84))).toFixed(2))
 }
 function shatter(x,y,start,scale=1){
  let lines=[],wedges=[],count=7,base=R()*tau
  function ray(u,v,a,len,width,age,child){
   let step=W*.021,pts=[[u,v]],dir=a
   for(let l=0;l<len;l+=step){
    dir+=(R()-.5)*.24+(a-dir)*.21
    let phi=dir+(R()-.5)*.55,nx=u+cos(phi)*step,ny=v+sin(phi)*step
    lines.push({u,v,nx,ny,w:width*(1-.66*l/len),age:age+l/W*.65,shine:R()})
    if(!child&&l>step*2&&R()<.115)ray(u,v,dir+(R()<.5?1:-1)*(.46+.49*R()),len*(.09+.27*R()),.44*width,age+l/W*.65,true)
    u=nx;v=ny;pts.push([u,v]);if(u<-4||u>W+4||v<-4||v>H+4)break
   }
   return pts
  }
  for(let j=0;j<count;j++){
    let a=base+(j+.53*R())*tau/count
    wedges.push(ray(x,y,a,W*(.18+R()*.49)*scale,.64+R()*.56,0,false))
  }
  for(let j=0;j<count;j++){
   let l=wedges[j],r=wedges[(j+1)%count]
   for(let q=1;q<5;q++){
    if(R()>.52||!l[q]||!r[q])continue
    let [u,v]=l[q],[nx,ny]=r[q];lines.push({u,v,nx,ny,w:.55,age:.05*q,shine:R()})
   }
  }
  fractures.push({start,lines,wedges,x,y});if(fractures.length>3)fractures.shift()
 }
 function glass(){
  c.drawImage(src,0,0)
  for(let g of fractures){
   let age=t-g.start;if(age<0)continue
   let f=easeInOut(age*2.45)
   g.wedges.forEach((v,j)=>{
    let a=v.concat(g.wedges[(j+1)%g.wedges.length].slice().reverse())
    c.save();c.beginPath();a.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.clip()
    c.globalAlpha=.66*f;c.drawImage(src,cos(j*3.1)*f*2.7,sin(j*2.2)*f*1.9)
    c.fillStyle=rgba(j%2?'#e4f3fb':'#05111c',(.024+.019*sin(t+j))*f);c.fill();c.restore()
   })
   for(let a of g.lines){
    let k=cl((age-a.age)*13);if(k<=0)continue
    let x=a.u+k*(a.nx-a.u),y=a.v+k*(a.ny-a.v),v=cl(1-(age-a.age)*1.5)
    let w=a.w*W/430
    edge(c,a.u+.7,a.v+1,x+.7,y+1,rgba('#020911',.38),w+.2)
    edge(c,a.u,a.v,x,y,rgba('#dfedf7',.23+.46*a.shine+.23*v),w)
   }
   c.globalCompositeOperation='screen';haze(c,g.x,g.y,W*.062,'#e1f3fc',(.17+.42*(1-f))*easeInOut(age/.135));c.globalCompositeOperation='source-over'
  }
 }
 let lens,atmos,fy,fx,screenFog
 function prepSense(h){
  const pos={17:[.632,.124],18:[.63,.285],19:[.414,.196],20:[.433,.255],26:[.444,.267]}[i]
  fx=pos[0]*W;fy=pos[1]*h+(H-h)*offsetY/100
  lens=layer();let g=lens.getContext('2d')
  g.filter=({17:'brightness(205%) sepia(32%)',18:'blur(6px) saturate(20%) brightness(36%)',19:'none',20:'blur('+W*.025+'px) saturate(55%)',26:'blur(4px) brightness(109%) saturate(55%)'})[i]
  g.drawImage(src,0,0);g.filter='none'
  let d=g.getImageData(0,0,W,H),buf=d.data
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   let u=(x-fx)/W,v=(y-fy)/W,dist=Math.hypot(u,v*.83),a=1
   if(i===17)a=cl((.023-u+v*.12)*12)*cl((.77-dist)*2)
   if(i===18)a=cl((dist-.068)*4.5)
   if(i===19)a=cl((.28-Math.hypot(u,v*.53))*8)
   if(i===20)a=cl((.315-dist+noise(x*.023,y*.015)*.097)*6)
   buf[(y*W+x)*4+3]=255*a
  }
  g.putImageData(d,0,0)
  if(i===26){
   atmos=layer(500,180);screenFog=layer();let f=atmos.getContext('2d'),m=f.createImageData(500,180)
   for(let y=0;y<180;y++)for(let x=0;x<500;x++){
    let u=x/75,v=y/39,l=noise(u,v)+.48*noise(u*2.7,v*3)+.19*noise(u*8,v*8)
    m.data.set([179,200,211,148+149*l],4*(x+y*500))
   }f.putImageData(m,0,0)
  }
 }
 function senses(){
  let age=t-hit,clock=(hit<0?t:age)%5.8
  const smooth=z=>{z=cl(z);return z*z*(3-2*z)}
  c.drawImage(src,0,0)
  if(i===17){
   let p=clock-.68
   c.globalAlpha=.76*exp(-((clock-.36)**2)/.052)
   c.drawImage(src,fx*.026,fy*.026,W*.974,H*.974,0,0,W,H)
   c.globalAlpha=.86*smooth(p/.29)*exp(-(Math.max(0,p-.29)**1.5)*2.35)
   c.drawImage(lens,0,0)
  }
  if(i===18){
   let a=smooth(clock/2.65)*(1-smooth((clock-3.48)/1.15))
   c.globalAlpha=a;c.drawImage(lens,0,0)
   c.globalAlpha=1;c.drawImage(surface,fx*.06*a,fy*.06*a,W*(1-.06*a),H*(1-.06*a),0,0,W,H)
  }
  if(i===19){
   let roll=.076*sin(clock*1.95)*sin(pi*cl(clock/4.4))**2*(age<4.4?1.32:1)
   c.save();c.translate(fx,fy);c.rotate(roll);let z=1+(Math.hypot(roll,.009)-.009)*1.95;c.scale(z,z);c.drawImage(src,-fx,-fy);c.restore()
   c.drawImage(lens,0,0)
  }
  if(i===20){
   let fade=smooth((clock-.48)/1.44)*(1-smooth((clock-3.1)/1.25))
   c.globalAlpha=.94*fade;c.drawImage(lens,0,0)
   modal.style.setProperty('--erase',fade.toFixed(2))
  }
  if(i===26){
   let a=smooth((age-.72)/1.48),x=X*(1-a)+a*(fx+W*.23*sin(t*.94)),y=Y*(1-a)+a*(fy+W*.104*sin(t*1.8))
   let f=screenFog.getContext('2d');f.globalCompositeOperation='source-over';f.clearRect(0,0,W,H)
   f.globalAlpha=.76;f.drawImage(lens,0,0);f.globalAlpha=.62;f.drawImage(atmos,-W*(.55+.49*sin(t*.36)),0,2.1*W,H)
   let r=W*(.35+.19*(1-a)),g=f.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,'black');g.addColorStop(.38,'#000f');g.addColorStop(1,'#0000')
   f.globalCompositeOperation='destination-out';f.globalAlpha=1;f.fillStyle=g;f.fillRect(0,0,W,H);c.drawImage(screenFog,0,0)
  }
 }

 const trio=[13,27,28].includes(i)
 let passes=[],sceneY
 function prepareQuartet(h){
  sceneY=(H-h)*offsetY/100;passes=[]
  if(i===13)return
  const pix=s.getImageData(0,0,W,H),D=pix.data
  for(let n=0;n<(i===27?3:2);n++){
   let plate=layer(),g=plate.getContext('2d'),im=g.createImageData(W,H),v=im.data
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let p=(y*W+x)*4,u=x/W,b=(y-sceneY)/W,r=D[p],j=D[p+1],z=D[p+2],l=(r+2*j+z)/4
    if(i===27){
     let [cx,cy]=[[.863,.247],[.968,.17],[.899,.51]][n]
     let k=exp(-(((u-cx)/.073)**2+((b-cy)/.095)**2))
     let reflection=exp(-(((u-.56)/.094)**2+((b-.22)/.165)**2))
     let signal=k*cl((z-58)/120)+reflection*.25*cl(l/125)
     v[p]=n===1?238:139;v[p+1]=n===1?181:203;v[p+2]=255;v[p+3]=255*cl(signal)
    }
    if(i===28){
     let lamp=exp(-(((u-.7)/.215)**2+((b-.42)/.235)**2))
     let face=exp(-(((u-.464)/.148)**2+((b-.269)/.202)**2))
     let sun=cl((.83-u+.31*b)*1.3)*cl(l/52)
     let k=face*.63+.31-lamp*.22
     v[p]=n?r+106*sun:r*k*.66
     v[p+1]=n?j+74*sun:j*k
     v[p+2]=n?z+35*sun:z*(k+.19)+12
     v[p+3]=255
    }
   }
   g.putImageData(im,0,0);passes.push(plate)
  }
 }
 function trioScene(){
  const q=(hit<0?t:t-hit)%6.8,e=easeInOut
  const pulse=(start,rise,hold,fall)=>e((q-start)/rise)*(1-e((q-start-rise-hold)/fall))
  c.drawImage(src,0,0)
  if(i===27){
   c.globalCompositeOperation='screen'
   for(let j=0;j<3;j++){
    c.globalAlpha=.96*pulse(.12+j*.89,.84,.12,1.18)+.6*pulse(4.44,.69,.15,1.27)
    c.drawImage(passes[j],0,0)
   }
  }
  if(i===28){
   let a=pulse(.09,1.32,.42,1.29),b=pulse(3.04,1.27,.53,1.58)
   if(hit>=0&&X<W/2)[a,b]=[b,a]
   c.globalAlpha=a;c.drawImage(passes[0],0,0)
   c.globalAlpha=b;c.drawImage(passes[1],0,0)
   c.globalCompositeOperation='screen'
   for(let side of [-1,1]){
    let f=(side<0?a:b)
    c.globalAlpha=.115*sin(pi*f);c.drawImage(src,side*W*.053*f,0)
   }
  }
  if(i===13){
   c.translate(0,sceneY);c.scale(W/600,W/600)
   function spire(x,amount,half){
    if(amount<.1)return
    let y=274-amount
    c.save();c.beginPath()
    c.moveTo(x-3,y);c.lineTo(x+3,y);c.lineTo(x+half,506);c.lineTo(x-half,506);c.closePath();c.clip()
    c.drawImage(img,x-half,274,half*2,232,x-half,y,half*2,232+amount)
    let sun=c.createLinearGradient(0,y,0,493)
    sun.addColorStop(0,'#fff2ba80');sun.addColorStop(.64,'#ffd89500')
    c.globalCompositeOperation='screen';c.fillStyle=sun;c.fillRect(x-half,y,half*2,232+amount);c.restore()
   }
   spire(94,159*pulse(.2,2.75,.91,2.33),17)
   spire(21,101*pulse(.86,2.42,.97,2.25),9)
  }
 }

 const season=[9,12,25,36,35,31,32,33,34].includes(i)
 let changed,shimmer,matte,topOfScene,nightReady=false
 function prepareSeason(h){
  changed=layer();shimmer=layer();matte=layer()
  topOfScene=(H-h)*offsetY/100
  let g=changed.getContext('2d'),v=shimmer.getContext('2d'),pixels=s.getImageData(0,0,W,H),d=pixels.data,light=v.createImageData(W,H),L=light.data
  if(i===35){
   nightReady=false
   const night=new Image()
   night.onload=()=>{if(!live||g.canvas!==changed)return
    g.drawImage(night,-.011*W,topOfScene-.004*W,1.012*W,1.012*h);nightReady=true}
   night.src='atlas/night-b8530259b.webp'
   return
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   let u=x/W,b=(y-topOfScene)/W,k=(y*W+x)*4,r=d[k],j=d[k+1],z=d[k+2],l=(r+2*j+z)/4
   if(i===9){
    let leaf=cl((j-z+1)*.134)*cl((j-r+4)*.22)*cl((135-l)/64)
    let bark=cl((.34-u+.093*sin(b*6-2))*8),f=leaf*(.23+.77*bark)
    d[k]+=f*(20+r*.52);d[k+1]+=f*(32+j*.67);d[k+2]+=f*10
    L[k]=217;L[k+1]=235;L[k+2]=139;L[k+3]=f*(82+125*noise(u*24,b*20))
   }else if(i===12){
    let a=l*.185;d[k]=a*.68;d[k+1]=a*.89;d[k+2]=a*1.17
    L[k]=r;L[k+1]=j;L[k+2]=z
    L[k+3]=255*cl((l-24)/122+.31-u*.55)
   }else if(i===25){
    let gold=cl((r-z)/50)*cl((l-91)/109)
    d[k]=r*.55;d[k+1]=j*.59;d[k+2]=z*.71+13
    L[k]=255;L[k+1]=226;L[k+2]=157;L[k+3]=gold*183
   }else{
    let side=(i===31||i===32)?u:1-u
    let mask=easeInOut((side-.47)*2.65)*easeInOut((.91-b)*2.7)
    let mul=mask*(i===36?.64:i===34?.46:.39)
    d[k]=r*(1-mul);d[k+1]=j*(1-mul*.83);d[k+2]=z*(1-mul*.59)+10*mul
   }
  }
  g.putImageData(pixels,0,0);v.putImageData(light,0,0)
 }
 function seasonScene(){
  const time=(hit<0?t:t-hit)%6.6,e=easeInOut,fade=e(time/2.5)*(1-e((time-3.54)/2.45))
  c.drawImage(src,0,0)
  function reveal(pic,x,y,r,a,inner=.15){
   if(a<=0)return
   let m=matte.getContext('2d'),m1=m.createRadialGradient(x,y,0,x,y,r)
   m1.addColorStop(inner,'#fff');m1.addColorStop(1,'#fff0')
   m.globalCompositeOperation='copy';m.drawImage(pic,0,0);m.globalCompositeOperation='destination-in';m.fillStyle=m1;m.fillRect(0,0,W,H)
   c.globalAlpha=cl(a);c.drawImage(matte,0,0)
  }
  if(i===9){
   let x=hit<0?.08*W:X,y=hit<0?topOfScene+.31*W:Y
   reveal(changed,x,y,W*(.1+1.15*e(time/4.4)),e(time/.96)*(1-e((time-3.65)/2.58)),.46)
   c.globalCompositeOperation='screen';reveal(shimmer,x,y,W*.48,fade*.84)
  }
  if(i===12){
   let dark=e(time/1.94)*(1-e((time-3.04)/2.75))
   c.globalAlpha=dark;c.drawImage(changed,0,0)
   c.globalAlpha=dark*e((time-2.03)/1.77);c.drawImage(shimmer,0,0)
  }
  if(i===25){
   let p=e(time/4.5),x=W*(1.15-1.45*p)
   c.globalAlpha=.72*fade;c.drawImage(changed,0,0)
   reveal(src,x,.34*H,W*.43,fade)
   c.globalCompositeOperation='screen';reveal(shimmer,x,.4*H,W*.34,fade)
  }
  if([36,31,32,33,34].includes(i)){
   c.globalAlpha=fade;c.drawImage(changed,0,0)
  }
  if(i===35&&nightReady){
   let q=(hit<0?t:t-hit)%8.6
   let stage=e((q-.56)/3.07)*(1-e((q-5.22)/2.94))
   if(stage<=0)return
   if(stage>=1){c.drawImage(changed,0,0);return}
   let m=matte.getContext('2d')
   let g=m.createLinearGradient(W,0,.07*W,.42*H)
   for(let j=0;j<=32;j++)g.addColorStop(j/32,'rgba(0,0,0,'+e(stage*2.15-j/32*1.15)+')')
   m.globalCompositeOperation='copy';m.drawImage(changed,0,0)
   m.globalCompositeOperation='destination-in';m.fillStyle=g;m.fillRect(0,0,W,H)
   c.drawImage(matte,0,0)
  }
 }
 function make(){
  if(!live||!img.naturalWidth||!port.clientWidth||!port.clientHeight)return
  let k=Math.min(devicePixelRatio,1.55,630/port.clientWidth)
  W=surface.width=src.width=Math.round(port.clientWidth*k);H=surface.height=src.height=Math.round(port.clientHeight*k)
  const z=Math.max(W/img.naturalWidth,H/img.naturalHeight),w=img.naturalWidth*z,h=img.naturalHeight*z
  if(i===23){offsetY=Math.min(85,24*W/Math.max(1,h-H));img.style.setProperty('--pos','51% '+offsetY+'%')}
  s.drawImage(img,(W-w)*centers[i][0]/100,(H-h)*offsetY/100,w,h)
  X=W*.65;Y=H*.58
  if(i===0||i===14){original=s.getImageData(0,0,W,H).data;pixels=s.createImageData(W,H);field=new Float32Array(W*H)}
  if(i===14){
   grain=new Float32Array(W*H)
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let u=x/W,v=y/H,g=0
    for(let f=4;f<=256;f*=2)g+=noise(u*f+f*.08,v*f)*.29*(4/f)**.55
    let d=Math.min(u*.92,1-u,(1-v)*.88,v+.24)
    field[y*W+x]=d+g+(R()-.5)*.045
    grain[y*W+x]=R()
   }
  }
  if(i===15){soft=layer();let b=soft.getContext('2d');b.filter='blur(3px)';b.drawImage(src,0,0);veil=layer();let g=veil.getContext('2d');g.drawImage(soft,0,0);g.globalCompositeOperation='destination-in';let m=g.createRadialGradient(W*.48,H*.32,0,W*.48,H*.32,W*.29);m.addColorStop(0,'black');m.addColorStop(.52,'#000d');m.addColorStop(1,'#0000');g.fillStyle=m;g.fillRect(0,0,W,H)}
  if(i===1){
   veil=layer(720,300);let v=veil.getContext('2d'),p=v.createImageData(720,300)
   for(let y=0;y<300;y++)for(let x=0;x<720;x++){
    let u=x*.008,v=y*.015,b=noise(u,v),r=noise(u*2,v*1.5+b)+.54*noise(u*6,v*4+b*3)+.2*noise(u*10,v*15)
    p.data.set([244,215,174,Math.max(0,16+62*r)*Math.sin(y/300*pi)],(y*720+x)*4)
   }v.putImageData(p,0,0)
  }
  particles=Array.from({length:210},()=>({x:R()*W,y:R()*H,r:.3+R()**4*2.35,a:R(),v:R(),p:R()*tau}))
  if(trio)prepareQuartet(h);if(season)prepareSeason(h);if([17,18,19,20,26].includes(i))prepSense(h);if([22,23,24,21,5].includes(i))prepTech();if([6,10,11,7,16].includes(i))buildThird(h);if([8,3,4,2,29].includes(i))prepareMore(h);dust=[];ready=true
 }
 function touch(e){
  if(easedBatch){
   if(e.type==='pointermove' && i!==26 && i!==22)return
   if(e.type==='pointerdown' && surface.style.opacity==='1'){
    previousFrame=layer();previousFrame.getContext('2d').drawImage(surface,0,0);blendStart=t
    for(const key of ['--erase','--loss','--early'])previousUI[key]=Number(modal.style.getPropertyValue(key))
   }
  }
  let b=port.getBoundingClientRect();X=(e.clientX-b.left)*W/b.width;Y=(e.clientY-b.top)*H/b.height
  if(i===0&&t-hit>.16){waves.push({x:X,y:Y,time:t});waves=waves.slice(-3)}
  if(i===24&&e.type==="pointerdown")shatter(X,Y,t);hit=t
 }
 port.onpointerdown=e=>{if(quiet||!ready||e.target.closest('button'))return;down=true;touch(e)}
 port.onpointermove=e=>{if(down)touch(e)}
 port.onpointerup=port.onpointercancel=port.onpointerleave=()=>down=false
 function water(dt,power){
  let buf=pixels.data,D=original,B=5,cols=Math.ceil(W/B)+1,rows=Math.ceil(H/B)+1,scale=W/400
  if(!waves.length&&t<.08)waves.push({x:W*.18,y:H*.66,time:-.1})
  waves=waves.filter(a=>t-a.time<3.6)
  for(let y=-1;y<=rows;y++)for(let x=-1;x<=cols;x++){
   let u=x*B/W,v=y*B/W,b=noise(u*3+t*.23,v*6-t*.25)
   let h=.8*noise(u*5+b,v*14+t*.55+b*2)+.29*noise(u*12-t*.26,v*31-t*.84+b*2)+.07*noise(u*29,v*52+t)
   h*=.18+.82*cl((v-.22)*2.1+Math.abs(u-.52)*1.5)
   for(let a of waves){let age=t-a.time,d=Math.sqrt(((x*B-a.x)/scale)**2+((y*B-a.y)/scale*1.18)**2),q=d-age*133
   if(q<72&&q>-130)h+=.56*sin(q*.173+.002*q*b*36)*exp(-q*q/1450-age*1.3)*cl(age*9)}
   field[(y+1)*(cols+2)+x+1]=h*(1-.79*exp(-(((u-.51)**2)/.023+((v-.25)**2)/.036)))
  }
  let pitch=cols+2
  for(let y=0;y<H;y+=B)for(let x=0;x<W;x+=B){
   let a=(1+y/B)*pitch+1+x/B
   let dx=field[a+1]-field[a-1],dy=field[a+pitch]-field[a-pitch],lit=(field[a]*4-field[a-1]-field[a+1]-field[a+pitch]-field[a-pitch])
   let ex=field[a+2]-field[a],ey=field[a+1+pitch]-field[a+1-pitch],fx=field[a+pitch+1]-field[a+pitch-1],fy=field[a+2*pitch]-field[a]
   let gx=field[a+pitch+2]-field[a+pitch],gy=field[a+2*pitch+1]-field[a+1]
   for(let j=0;j<B&&y+j<H;j++){
    let v=j/B,l=dx+(fx-dx)*v,r=ex+(gx-ex)*v,o=dy+(fy-dy)*v,m=ey+(gy-ey)*v
    for(let k=0;k<B&&x+k<W;k++){
     let u=k/B,ox=l+(r-l)*u,oy=o+(m-o)*u
     let sx=Math.min(W-1.001,Math.max(0,x+k+ox*scale*6.2)),sy=Math.min(H-1.001,Math.max(0,y+j+oy*scale*6.2)),ix=sx|0,iy=sy|0,f=sx-ix,g=sy-iy,A=4*(iy*W+ix),C=A+4*W,P=4*((y+j)*W+x+k)
     let glint=(oy*.7-ox*.5),spec=glint*23+Math.max(0,glint-.13)**2*63
     for(let q=0;q<3;q++){let aa=D[A+q]*(1-f)+D[A+4+q]*f,bb=D[C+q]*(1-f)+D[C+4+q]*f
      buf[P+q]=(aa+(bb-aa)*g)*(q===0?.97:1)+spec+(q===2?5:0)}
     buf[P+3]=255
    }
   }
  }c.putImageData(pixels,0,0)
 }
 function wind(dt,power){
  let force=power*(Y-H*.53)
  c.globalCompositeOperation='screen'
  for(let a=0;a<2;a++){
   c.globalAlpha=.6+a*.22
   c.drawImage(veil,-W*1.9+(t*(.19+a*.08)+a*.75)%1*W*1.82,H*(.17+.28*a)+force*.38+sin(t)*19,W*3.86,H*.58)
  }
  let z=c.createLinearGradient(0,H,W,0);z.addColorStop(0,'#ffd7a52a');z.addColorStop(.38,'#ffb0660a');z.addColorStop(1,'#0000');c.fillStyle=z;c.fillRect(0,0,W,H)
  for(let a of particles){
   let d=((a.x-X)**2+(a.y-Y)**2)/(W*W*.08),f=power*exp(-d)*4
   a.x+=dt*W*(.07+.21*a.v+.062*sin(t*2.2+a.p)+.14*f)
   a.y+=dt*(H*(.047*sin(t*1.7+a.x/W*6+a.p)-.042)+f*(a.y-Y)*.85)
   if(a.x>W+9||a.y<-8||a.y>H+9){a.x=-6;a.y=R()*H}
   c.globalAlpha=(.24+.64*a.a)*(.64+.36*sin(a.p+t*2))*cl(1.3-a.x/W)
   if(a.r>1.3)haze(c,a.x,a.y,a.r*3.6,'#ffd294',.58)
   if(a.r<2)dot(c,a.x,a.y,a.r,'#ffeac9')
  }
 }
 function decay(dt,power){
  let buf=pixels.data,D=original,depth=.015+.115*(1-exp(-t*.64))+.016*sin(t*1.8)
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   let idx=y*W+x,P=idx*4,d=field[idx]-depth
   if(power>0)d-=power*.208/(1+((x-X)**2+(y-Y)**2)/(W*W*.023))
   let a=cl(d*69),g=grain[idx],rim=cl(1-Math.abs(d)*33),shade=.4+.53*g
   for(let q=0;q<3;q++)buf[P+q]=D[P+q]*a*(1-.65*rim)+(1-a)*(6+q*4)+rim*g*g*(q===0?94:q===1?73:55)
   buf[P+3]=255
   if(d<.003&&d>-.009&&R()<dt*.22&&dust.length<650)dust.push({x,y,v:R(),p:R()*tau,age:0,g:75+R()*109})
  }
  c.putImageData(pixels,0,0)
  for(let a of dust){a.age+=dt;a.x+=dt*(sin(a.p+t*2)*16+(a.x>W*.5?1:-1)*36);a.y+=dt*(10+a.v*40+a.age*35)
   let b=a.g|0;c.save();c.translate(a.x,a.y);c.rotate(a.p+t*2);c.globalAlpha=cl(1-a.age*.88);c.fillStyle='rgb('+b+','+(b*.87|0)+','+(b*.73|0)+')';c.fillRect(0,0,1+a.v*2,.4+a.v);c.restore()}
  dust=dust.filter(a=>a.age<1.14)
 }
 function mind(dt,power){
  let drift=.5+.5*sin(2.15*t-1.9),pulse=drift**4,blur=.06+.48*pulse+.35*power
  c.globalAlpha=cl(blur);c.drawImage(soft,0,0)
  let a=sin(t*1.45)*W*(.009+.023*drift)+W*.032*power
  c.globalCompositeOperation='screen';c.globalAlpha=.15+.32*pulse+.24*power;c.drawImage(veil,a,-a*.17)
  c.globalCompositeOperation='source-over';c.globalAlpha=.14+.25*pulse;c.drawImage(veil,-a*.58,a*.28)
  let g=c.createRadialGradient(.49*W,.31*H,.06*W,.49*W,.31*H,.65*W);g.addColorStop(0,'#07090900');g.addColorStop(1,'#020407');c.globalAlpha=.4+.43*drift;c.fillStyle=g;c.fillRect(0,0,W,H)
 }
 const easedBatch=trio||season||[17,18,19,20,26,22,23,24,21,5].includes(i)
 let previousFrame,previousUI={},blendStart=-1
 function easeInOut(x){x=cl(x);return x*x*(3-2*x)}
 function draw(now){
  if(!live||quiet||!modal.open)return
  if(!ready||now-last<(easedBatch?15:32)||document.hidden){frame=requestAnimationFrame(draw);return}
  let dt=last?Math.min(.08,(now-last)/1000):.01;last=now;t+=dt*(easedBatch?.8:1)
  c.save();if(i===1||i===15)c.drawImage(src,0,0)
  const power=cl(1-(t-hit)/1.44)**2
  if(trio)trioScene();if(season)seasonScene();if([17,18,19,20,26].includes(i))senses();if(i===22)shield(power);if(i===23)resonanceField(power);if(i===24)glass();if(i===21)outage();if(i===5)pressure(dt,power);if(i===6)metal(power);if(i===10)blood(power);if(i===11)micro(power);if(i===7)frost(power);if(i===16)abyss(power);if(i===8)drain(power);if(i===3)mirage(power);if(i===4)salt(power);if(i===2)prism(power);if(i===29)attention(dt,power);if(i===0)water(dt,power);if(i===1)wind(dt,power);if(i===14)decay(dt,power);if(i===15)mind(dt,power)
  c.restore()
  if(previousFrame){
   let a=easeInOut((t-blendStart)/.26)
   c.globalAlpha=1-a;c.drawImage(previousFrame,0,0,W,H);c.globalAlpha=1
   for(const key in previousUI){
    let target=modal.style.getPropertyValue(key)
    if(target)modal.style.setProperty(key,(previousUI[key]*(1-a)+Number(target)*a).toFixed(3))
   }
   if(a===1)previousFrame=null
  }
  surface.style.opacity=1;frame=requestAnimationFrame(draw)
 }
 function toggle(){
  cancelAnimationFrame(frame);last=0;previousFrame=null
  modal.style.removeProperty('--erase');modal.style.removeProperty('--early');modal.style.removeProperty("--loss");surface.hidden=quiet;button.innerHTML=quiet?svg('M8 5L19 12L8 19Z'):svg('M9 6v12m6-12v12')
  button.setAttribute('aria-label',quiet?'Включить эффекты':'Остановить эффекты')
  if(!quiet)frame=requestAnimationFrame(draw)
 }
 let obs,oldChart=$('#chart')
 if(i===30){
  surface.remove();button.remove();port.classList.add('silent');document.body.classList.add('hush')
  cancelAnimationFrame(raf)
 }else{
  button.onclick=()=>{quiet=!quiet;toggle()}
  obs=new ResizeObserver(()=>make());obs.observe(port);if(img.complete)make();else img.onload=make
  toggle()
 }
 halt=()=>{live=false;cancelAnimationFrame(frame);obs?.disconnect();if(i===30&&mode===0&&oldChart===$('#chart')&&!red.matches)render(0)}
}

$('#demo').onclick=()=>openNode(N[22])
function openNode(n){
 let k=n.cls,src=k==='SRC',r=T.resonance.findIndex(g=>g.members.includes(n.id)),status={dead:'Погибла',missing:'Местонахождение неизвестно',captive:'В плену'}[n.status]
 show((n.avatar?'<div class="dface">'+pic(n)+'</div>':'')+'<div class="info" style="--accent:'+clr(k)+'"><small>'+code(n)+' · '+T.factions[n.fac].name+'</small><h2>'+n.name+'</h2><p>'+(src?'Натали Рут · 12 декабря 1999 года':n.subclass[0].toUpperCase()+n.subclass.slice(1))+(status?' · '+status:'')+'</p>'+
 (src?'<p style="margin-top:14px">В день рождения Натали приборы на четырёх континентах зафиксировали один и тот же выброс. Его эпицентр находился в Бакспорте, США.</p>':'')+
 (n.note?'<blockquote>'+n.note+'</blockquote>':'<p style="margin:12px 0">'+({13:'Святой Воплощения придаёт форму камню, бетону, металлу и стеклу. Он возводит и перестраивает целые здания.',27:'Чжао оставляет мета-маяки и поддерживает мысленную связь с союзниками. Он также может усиливать их способности.',12:'Борис Ленский известен под двумя именами. Одни зовут его Светлячком, другие — Фениксом. Даже смерть для него обратима.',25:'Селеста видит то, что ещё не произошло. В Тенебрионе её знают как Великую Мать, главу Капитула Причащения.',37:'Лилит возглавляет Капитул Надзора. Тенебриа даровала ей долголетие.',31:'Дар Тенебрии — долголетие.',32:'Михаэль командует Небесным хором. Тенебриа даровала ему долголетие.',33:'Катарина возглавляет Капитул Воспитания. Тенебриа даровала ей долголетие.',34:'Джон служит эмиссаром. Тенебриа даровала ему долголетие.',17:'Тева чувствует угрозу за мгновение до того, как она становится очевидной. Этого ему хватает, чтобы среагировать.',18:'Стефан удерживает внимание человека на одной эмоции. Постепенно тот теряет желание действовать и способность принимать решения.',19:'Кристиан нарушает работу вестибулярного аппарата. Земля под ногами кажется наклонной. Равновесие могут потерять сразу несколько человек.',20:'Александра умеет стирать чужие воспоминания. Водитель и механик, она сохраняет хладнокровие даже в экстремальных ситуациях.',23:'Анаиса призывает клинки и управляет их строем. По звуку она определяет, где находится противник.',24:'Вероника управляет стеклом. В архиве её способность относят к тому же классу, что и щиты Эрика Сэнда.',5:'Сюй Лэй меняет давление воздуха. Он может создать область вакуума и заставить её резко схлопнуться.',6:'Управляет материей и температурой. Знак ² в коде KIN² указывает на владение двумя стихиями.',10:'Эва управляет движением крови. В классификации Вистнера её дар относится к витакинезу.',11:'Управляет колониями бактерий. Может ускорить заживление или распад органики.',3:'Управляет движением расплавленного вещества и давлением магмы в земной коре.',4:'Кристаллизует живую и неживую материю. Может вырастить соляную преграду или заключить человека в соляной столп.',2:'Управляет солнечным светом и его спектром. Может ослепить или дезориентировать человека.',29:'Успевает заметить и сопоставить детали, которые другие видят лишь по отдельности.'}[n.i]||n.role)+'</p>')+
 (cast.includes(n.i)?tray(n.i):'')+
 (!src?'<button class="link" id="toClass">'+glyph(k)+C(k)+next+'</button>':'')+
 (r>=0?'<button class="link" id="toRes">'+svg('M1 12h4L8 4l4 16 4-13 3 5h4')+resNames[r]+next+'</button>':'')+
 (k==='NUL'?'<button class="link" id="toField">Включить поле подавления'+next+'</button>':'')+'</div>')
 playFX(n)
 if(!src)$('#toClass').onclick=()=>{modal.close();ki=keys.indexOf(k);render(1)}
 if(r>=0)$('#toRes').onclick=()=>{modal.close();ri=r;render(2)}
 if(k==='NUL')$('#toField').onclick=()=>{modal.close();render(0);$('#toggle').click()}
}

$('#how').onclick=()=>{
 show(`<div class="info help"><h2>Как читать древо</h2>
 <p>В центре — Тенебриа, источник мета-сил. Нажми на её портрет, чтобы прочитать о Первовсплеске.</p>
 <div class="sample">${glyph('KIN')}<span><b>Кинез · KIN · ${group('KIN').length}</b><br>Название ветви, её код и число носителей в архиве.</span></div>
 <p>Каждая белая точка — один человек. Нажми на точку, чтобы открыть его досье. Если точки стоят слишком близко, нажми на знак ветви и выбери портрет.</p>
 <button class="jump" data-act="kin">Открыть Кинез ${next}</button>
 <details><summary>Что означают W и расстояние до центра?</summary>
 <p>W — уровень мета-силы по шкале Вистнера. Чем выше уровень, тем ближе точка к центру. Ульяна Спасская с W10 расположена ближе к Тенебрии, чем Аша Наир с W9.</p>
 <p>Маркус Кросс вышел за пределы шкалы (W10⁺). Силу самой Тенебрии измерить не удалось (W∞).</p>
 <p>Золотое кольцо объединяет носителей Соборной связи. Их уровень указан в досье.</p></details>
 <details><summary>Как найти персонажа?</summary><p>Нажми на лупу и введи имя или способность. Можно искать и по коду ветви, например KIN. В разделе «Ветви» листай вбок или нажимай стрелки для перехода между ветвями.</p>
 <button class="jump" data-act="search">Найти персонажа ${next}</button></details>
 <details><summary>Что такое резонанс?</summary><p>У разных сил бывает похожий результат. Лилия собирает своё тело заново, Валентина регенерирует, а Борис возвращается к жизни. В «Резонансе» они собраны вместе. Нажми на портрет, чтобы узнать подробности, или листай вбок, чтобы сменить группу.</p>
 <button class="jump" data-act="res">Посмотреть эту тройку ${next}</button></details>
 <details><summary>Как работает поле Остермана?</summary><p>Включи поле под схемой. Перемещай тёмный круг пальцем или мышью. Точки внутри него гаснут, а счётчик показывает число носителей, чьи силы подавлены.</p><p>Схема исключает из подсчёта Тенебрию и самого Остермана. Радиус условный. Чтобы снова открывать досье, нажми «Убрать поле».</p>
 <button class="jump" data-act="nul">Включить поле ${next}</button></details>
 <details><summary>Как увидеть силу в действии?</summary><p>Золотая искра вверху открывает галерею из ${cast.length} досье. Перелистывай портреты вбок или используй стрелки. Выбери портрет под заметкой и коснись иллюстрации. Кнопка в левом углу отключает эффекты. В досье Остермана всё замирает.</p></details><p>Кнопка «Источник» внизу возвращает к общей схеме. Нажми на логотип вверху, чтобы вернуться в главное меню.</p><a class="jump" href="registry.html">Фильтры и аналитика ${next}</a><a class="jump" href="../characters/index.html">Архив персонажей ${next}</a></div>`)
 all('.help details').forEach(el=>el.ontoggle=()=>{if(el.open){all('.help details').forEach(d=>{if(el!==d)d.open=false});requestAnimationFrame(()=>el.scrollIntoView({block:'nearest'}))}})
 all('.jump').forEach(btn=>btn.onclick=()=>{modal.close();let a=btn.dataset.act;if(a==='kin'){ki=0;render(1)}if(a==='res'){ri=0;render(2)}if(a==='search')$('#find').click();if(a==='nul'){render(0);$('#toggle').click()}})
}
$('#find').onclick=()=>{show('<div class="info"><h2>Поиск по древу</h2><input placeholder="Имя, способность, KIN, W10…" type="search" aria-label="Поиск по древу" id="q"><div id="found"></div></div>');let q=$('#q'),norm=s=>s.toLowerCase().replaceAll('ё','е')
 q.oninput=()=>{let v=norm(q.value.trim());$('#found').innerHTML=N.filter(n=>norm([n.name,n.aliases,n.subclass,n.abilities,C(n.cls),code(n),T.factions[n.fac].name].join(' ')).includes(v)).map(n=>'<button class="link result" data-n="'+n.i+'">'+pic(n)+'<span>'+n.name+'<small>'+code(n)+' · '+C(n.cls)+'</small></span>'+next+'</button>').join('')||'<p>Совпадений нет</p>';all('.result').forEach(el=>el.onclick=()=>openNode(N[+el.dataset.n]))};q.oninput();q.focus()}
all('footer button').forEach((b,i)=>b.onclick=()=>render(i))
window.onkeydown=e=>{if(modal.open)return;if(mode&&['ArrowLeft','ArrowRight'].includes(e.key))shift(e.key==='ArrowRight'?1:-1);if(e.key==='Escape')render(0)}
let oldW=innerWidth,oldH=innerHeight;window.onresize=()=>{clearTimeout(cycle);cycle=setTimeout(()=>{if(modal.open||oldW===innerWidth&&oldH===innerHeight)return;oldW=innerWidth;oldH=innerHeight;sky();render(mode)},140)}
sky();render(0)
