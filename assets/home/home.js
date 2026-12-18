(()=>{
"use strict";
const wordmark="M167 95V33H197.06C218.15 33 218.15 73.92 197.06 73.92H175.08V95H167ZM175.08 43.54V63.38H196.16C207.38 63.38 207.38 43.54 196.16 43.54H175.08ZM219.94 95 243.27 33H249.55L272.88 95H263.46L258.52 81.36H236.54L240.13 71.44H254.94L246.41 47.26L228.91 95H219.94ZM280.96 33H309.22Q322.23 33 322.23 49.74Q322.23 59.04 316.4 62.76Q323.58 65.86 323.58 77.64Q323.58 95 309.67 95H280.06L284.1 84.46H308.77Q315.05 84.46 315.05 76.4Q315.05 68.34 308.77 68.34H290.38L294.42 58.42H307.88Q314.16 58.42 314.16 50.98Q314.16 43.54 307.88 43.54H280.96V33ZM334.35 84.46H340.18L360.37 33H367.1L387.29 84.46H393.12V103.68H385.49V95H341.97V103.68H334.35V84.46ZM349.6 84.46H377.86L363.73 46.64L349.6 84.46ZM403.89 33H444.26L440.23 43.54H411.96V58.42H437.98V68.96H411.96V84.46H444.26V95H403.89V33ZM451.44 95 474.77 33H481.05L504.38 95H494.96L477.91 47.26L460.86 95H451.44ZM515.15 33H555.53L551.49 43.54H523.23V58.42H549.25V68.96H523.23V84.46H555.53V95H515.15V33ZM523.68 18.12C523.68 21.54 525.68 24.32 528.16 24.32C530.64 24.32 532.65 21.54 532.65 18.12C532.65 14.7 530.64 11.92 528.16 11.92C525.68 11.92 523.68 14.7 523.68 18.12ZM539.83 18.12C539.83 21.54 541.84 24.32 544.31 24.32C546.79 24.32 548.8 21.54 548.8 18.12C548.8 14.7 546.79 11.92 544.31 11.92C541.84 11.92 539.83 14.7 539.83 18.12ZM566.3 33H574.37V58.42H603.09V33H611.16V95H603.09V68.96H574.37V95H566.3V33ZM621.93 33H630.01V58.42H658.72V33H666.79V95H658.72V68.96H630.01V95H621.93V33ZM677.56 33H685.64V54.08H704.93C726.02 54.08 726.02 95 704.93 95H677.56V33ZM685.64 64.62V84.46H704.03C715.25 84.46 715.25 64.62 704.03 64.62H685.64ZM726.91 33H734.99V95H726.91V33ZM745.76 33H753.83V77.64L785.24 33H792.42V95H784.34V50.36L752.94 95H745.76V33ZM754.73 11.92H762.81Q769.09 20.6 775.37 11.92H783.44Q781.65 26.18 769.09 26.18Q756.52 26.18 754.73 11.92ZM829.21 95V33H836.83L856.12 66.48L875.42 33H883.04V95H874.97V50.98L856.12 83.22L837.28 50.98V95H829.21ZM893.81 33H901.89V77.64L933.29 33H940.47V95H932.39V50.36L900.99 95H893.81V33ZM951.24 95V33H981.3C1002.38 33 1002.38 73.92 981.3 73.92H959.31V95H951.24ZM959.31 43.54V63.38H980.4C991.62 63.38 991.62 43.54 980.4 43.54H959.31Z";
// Each public link in the track is a complete registry entry and a working no-script link.
// Keep stable keys and fragment IDs when the display order changes.
const track=document.querySelector('.track')
const factions=Array.from(track.querySelectorAll('.slide[data-key]:not([hidden])'),link=>({
 teaser:link.hasAttribute("data-teaser"),key:link.dataset.key, fragment:link.id, link:link.dataset.link,
 name:link.querySelector("strong").textContent.trim(), tone:link.style.getPropertyValue('--c').trim(),
 font:link.style.getPropertyValue('--f').trim(), src:link.dataset.art
}))
const locked=j=>factions[j].teaser
const count=factions.length
if(!count)return
const keys=factions.map(item=>item.key),names=factions.map(item=>item.name),tones=factions.map(item=>item.tone)
const tau=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),wrap=i=>((i%count)+count)%count
// Seven positions on the orbit, independently of how many entries are published.
const slots=7, radius=(slots-1)/2, visible=Math.min(count,slots)
const offsets=Array.from({length:visible},(_,n)=>n-Math.floor(visible/2))
const sides=offsets.filter(n=>n!==0).sort((a,b)=>Math.abs(b)-Math.abs(a))
function dotIndex(index,k){
 return k
}
function initialIndex(){
 const fragment=location.hash?.slice(1)
 const requested=factions.findIndex(row=>row.fragment===fragment||row.key===fragment)
 if(requested>=0)return requested
 try{
  const saved=sessionStorage.getItem('dwActiveFaction')
  const old=factions.findIndex(row=>row.key===saved||row.fragment==='f'+saved)
  if(old>=0)return old
 }catch{}
 return Math.max(0,keys.indexOf(track.dataset.start))
}
const menu=['Введение','Персонажи','Карта','Хронология'];
const paths=['briefing/index.html','characters/index.html','map/index.html','timeline/cinematic.html'].map(p=>''+p);
const alpha=(s,f)=>s+Math.round(clamp(f,0,1)*255).toString(16).padStart(2,'0');
function rng(){let s=4283;return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}
function paint(c,W,H,i,sky,hot='',drift=0){
 const M=H>W*1.09||W<650&&H>W*.9,L=H<485&&W>=H,S=clamp(Math.min(H/870,W/1340),.7,1.65),x=W/2,y=H*(M?.397:.399),tone=tones[i],ice='#bddef5',paper='#edf5ff',muted='#91a8bb',hit={};
 const D=Math.min((M?.443:.448)*H,W*(M?.811:.387)),R=D*.5,rand=rng(),pad=M?W*.054:W*.045,sz=M?clamp(Math.min(W/398,H/690),.8,1.4):S
 function fill(a,b,w,h,col){c.fillStyle=col;c.fillRect(a,b,w,h)}
 function line(a,b,d,e,col,k=1){c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.lineWidth=k;c.strokeStyle=col;c.stroke()}
 function arc(a,b,r,start,end,col,k=1){c.beginPath();c.arc(a,b,r,start,end);c.lineWidth=k;c.strokeStyle=col;c.stroke()}
 function gradient(a,b,d,e,...colors){let g=c.createLinearGradient(a,b,d,e); colors.forEach((s,n)=>g.addColorStop(n/(colors.length-1),s));return g}
 function glow(a,b,w,h,col,intensity){c.save();c.translate(a,b);c.scale(w,h);const g=c.createRadialGradient(0,0,0,0,0,1);[1,.47,.19,.053,0].forEach((v,n)=>g.addColorStop(n/4,alpha(col,intensity*v)));fill(-1,-1,2,2,g);c.restore()}
 function diamond(a,b,r,col,inner=false){c.save();c.translate(a,b);c.rotate(Math.PI/4);if(inner)fill(-r,-r,2*r,2*r,col);else{c.lineWidth=1;c.strokeStyle=col;c.strokeRect(-r,-r,2*r,2*r)}c.restore()}
 function txt(s,a,b,pt,sp,col,max=W,weight=700){
 c.save();c.font=weight+' '+pt+'px "DW", Manrope, sans-serif';c.textBaseline='alphabetic';c.fillStyle=col;
 const arr=Array.from(s),w=arr.map(v=>c.measureText(v).width),total=w.reduce((u,v)=>u+v,0)+sp*(arr.length-1)
 c.translate(a,b+pt*.362);c.scale(Math.min(1,max/total),1);let X=-total/2;arr.forEach((v,j)=>{c.fillText(v,X,0);X+=w[j]+sp});c.restore()}
 function zone(key,a,b,w,h){hit[key]=[a-w/2,b-h/2,w,h]}
 function icon(id,X,Y,size,col){
 c.save();c.translate(X,Y);c.scale(size/40,size/40);c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;c.lineWidth=1.45
 let path=d=>c.stroke(new Path2D(d))
 if(id===0){path('M20 32 Q13 27 3 29 V8 Q14 7 20 12 Q26 7 37 8 V29 Q27 27 20 32 M20 12 V32 M7 13 L15 15 M7 18 L15 20 M7 23 L12 24 M25 15 L33 13 M25 20 L33 18 M25 25 L30 23')}
 if(id===1){arc(20,13,6,0,tau,col,1.6);path('M9 33 V30 C9 20 31 20 31 30 V33 Z M9 11 C3 12 4 20 10 20 M31 11 C37 12 36 20 30 20 M7 24 Q2 25 2 31 H5 M33 24 Q38 25 38 31 H35')}
 if(id===2){path('M3 10 L14 6 L26 10 L37 6 V30 L26 34 L14 30 L3 34 Z M14 6 V30 M26 10 V34 M6 25 L10 21 M17 20 L22 16 M29 18 L34 13')}
 if(id===3){arc(20,20,15,Math.PI*1.34,Math.PI*3.14,col,1.5);path('M3 20 H7 M33 20 H37 M20 3 V7 M20 33 V37 M20 10 V20 L27 24 M5 5 V13 H13');arc(20,20,1.5,0,tau,col)}
 if(id===4){path('M4 16 H11 L20 9 V31 L11 24 H4 Z');if(sounding){path('M25 14 Q31 20 25 26 M29 10 Q39 20 29 30')}else path('M26 16 L34 24 M26 24 L34 16')}
 if(id===5){if(moving)path('M14 11 V29 M25 11 V29');else path('M14 10 V30 L30 20 Z');arc(20,20,16,0,tau,col)}
 c.restore()}
 // Neutral graphite treatment for the title screen. Preserve the original art.
 c.save()
 fill(0,0,W,H,'#040810')
 c.globalAlpha=.32
 c.drawImage(sky[W<H?1:0],0,0,W,H)
 c.globalAlpha=1
 const veil=c.createLinearGradient(0,0,0,H)
 for(const [stop,opacity] of [[0,.76],[.1,.43],[.22,.11],[.42,.03],[.55,.08],[.68,.32],[.76,.42],[.88,.76],[1,.93]])veil.addColorStop(stop,alpha('#040811',opacity))
 fill(0,0,W,H,veil)
 glow(x,H*.41,W*.494,H*.33,'#00040a',.44)
 glow(x,H*.708,W*.413,H*.147,'#01050b',.64)
 glow(x,H*.43,D*.91,D*.74,tone,.054)
 c.restore()
 const head=H*(M?.087:.099),mid=head*.52,bot=H*(M?.848:.852)
 // fine structural rails
 for(let sign of [-1,1]){
 let A=x+sign*(W*.5-pad),B=x+sign*R*1.02
 line(A,head,x,head,gradient(A,0,x,0,'#86accc30','#c8ddf25c','#b9def222'))
 line(A,bot,x,bot,gradient(A,0,x,0,'#86accc26','#c8ddf26c','#b9def222'))
 line(A,head,A-sign*24*sz,head,'#c4e5f8a0',1.4)
 line(A,bot,A-sign*24*sz,bot,'#c4e5f8a0',1.4)
 if(!M){
 line(A,head+28*sz,A,bot-28*sz,gradient(0,head,0,bot,'#86accc00','#86accc31','#86accc00'))
 
 }
 }
 
 const mark=Math.min((M?35:45)*sz,head*.68),mx=pad+mark*.5
 const left=pad+mark+(M?13:19)*sz
 const tw=Math.min(M?W*.564:W*.34,(M?246:372)*sz,W-pad-(M?78:115)*sz-left)
 c.save();c.globalCompositeOperation='screen'
 c.drawImage(brandArt,mx-mark*.74,mid-mark*.74,mark*1.48,mark*1.48)
 c.restore()
 zone('service',mx,mid,Math.max(40,mark),Math.min(head,Math.max(44,mark)))
 c.save();c.translate(left,mid+.9*sz);c.scale(tw/830,tw/830);c.translate(-167,-64)
 c.fillStyle=gradient(0,22,0,103,'#ffffff','#e7effa','#bdc9d9')
 c.fill(new Path2D(wordmark),'evenodd');c.restore()
 for(let k=0;k<2;k++){
 let a=W-pad-((M?10:16)+k*(M?41:50))*sz,t=k?'sound':'motion'
 icon(k?4:5,a-13*sz,mid-13*sz,26*sz,hot===t?paper:ice)
 zone(t,a,mid,(M?40:47)*sz,Math.min(head,48))
 }
 if(!M&&W>680){let a=W-pad-213*sz
 txt('ЗЕМЛЯ   /   2061',a,mid,12*sz,2.1*sz,ice)
 glow(a-81*sz,mid,12*sz,12*sz,'#83dcff',.6);diamond(a-81*sz,mid,2.6*sz,'#99e4ff',true)
 line(a+94*sz,mid-9*sz,a+94*sz,mid+9*sz,'#b1d7ff45')}
 
 const top=H*(M?.139:.144),active=hot==='nav0',h=Math.min((M?46:48)*sz,H*.059),u=Math.min(sz,h/38)
 const span=(M?244:294)*u,accent='#e8c085',edge=span*.5
 zone('nav0',x,top,span,Math.max(44,h))
 c.save();c.translate(x,top)
 glow(0,0,span*.65,h*1.2,accent,active?.23:.09)
 fill(-edge,-h/2,span,h,gradient(-edge,0,edge,0,'#251a1200','#7455304f','#644d334f','#75562f4f','#251a1200'))
 for(let sign of [-1,1]){
 const X=sign*edge
 line(-edge,h*.5*sign,edge,h*.5*sign,gradient(-edge,0,edge,0,'#f4bc6c00','#e3a9538f',active?'#fffbe9':'#f8d49bc2','#e3a9538f','#f4bc6c00'))
 line(X,0,X*1.36,0,gradient(X,0,X*1.36,0,'#d1ae77ab','#e4bf8000'))
 diamond(X,0,2.1*u,accent,true)
 }
 const b=(M?78:88)*u
 icon(0,-b-12*u,-12*u,24*u,'#f4d498')
 txt('ВВЕДЕНИЕ',0,0,(M?14:15)*u,(M?3:4)*u,'#fff0d5')
 const dest=b+(active?4:0)*u
 line(dest-9*u,0,dest+9*u,0,accent,1.35)
 for(let sign of [-1,1])line(dest+3*u,sign*5.5*u,dest+9*u,0,accent,1.35)
 c.restore()
 const g=geometry(W,H),dh=g.diam
 turntable(c,g)
 let central=pose(g,0)
 zone('crest',central.x,central.y,g.diam,g.diam)
 for(let d of sides){
 const a=pose(g,d)
 let w=Math.min(2*Math.min(a.x,W-a.x),Math.max(44,a.w*1.12))
 zone('side'+d,a.x,a.y,w,a.d*1.12)
 }
 const nameY=H*(M?.666:.688),nameSize=(M?29:L?26:45)*sz
 const steel=gradient(0,nameY-nameSize*.5,0,nameY+nameSize*.52,'#ffffff','#fffbf2','#c5c2be')
 let title=names[i].toUpperCase(),lines=M&&title.length>15?title.split(' '):[title]
 lines.forEach((v,j)=>txt(v,x,nameY+(j-(lines.length-1)/2)*21*sz-(lines.length>1?4*sz:0),lines.length>1?18*sz:nameSize,(M?2.6:5)*sz,steel,M?W*.718:W*.79))
 txt(String(i+1).padStart(2,'0')+'   /   '+count,x,H*(M?.611:.637),11*sz,2*sz,tone)
 for(let s of [-1,1]){
 const a=x+s*(M?W*.421:Math.min(W*.21,g.diam*.725)),b=M?nameY:g.cy,key='arrow'+s
 zone(key,a,b,Math.max(44,54*sz),Math.max(44,65*sz))
 if(hot===key)glow(a,b,46*sz,46*sz,tone,.37)
 let h=10*sz
 line(a-h*s*.46,b-h,a+h*s*.51,b,hot===key?tone:paper,1.7)
 line(a-h*s*.46,b+h,a+h*s*.51,b,hot===key?tone:paper,1.7)
 }
 let by=H*(M?.74:L?.765:.757),bw=(M?205:236)*sz,bh=Math.min((M?46:48)*sz,.063*H)
 zone('open',x,by,bw,Math.min(.078*H,Math.max(42,bh)))
 c.save();c.translate(x,by)
 if(locked(i)){
 txt('СКОРО',0,0,12*sz,4*sz,'#bec9d6')
 for(let dir of [-1,1])line(dir*52*sz,0,dir*84*sz,0,'#a5bac673')
 }else{
 let cut=9*sz
 c.beginPath();c.moveTo(-bw/2+cut,-bh/2);c.lineTo(bw/2,-bh/2);c.lineTo(bw/2,bh/2-cut);c.lineTo(bw/2-cut,bh/2);c.lineTo(-bw/2,bh/2);c.lineTo(-bw/2,-bh/2+cut);c.closePath()
 c.fillStyle='#03060ce3';c.fill();c.fillStyle=gradient(0,-bh/2,0,bh/2,alpha(tone,hot==='open'?.33:.125),alpha(tone,.04));c.fill()
 c.lineWidth=1;c.strokeStyle=alpha(tone,.54);c.stroke()
 line(-bw/2+cut,-bh/2,-bw*.28,-bh/2,tone,2);line(bw/2-cut,bh/2,bw*.28,bh/2,tone,2)
 txt('ОТКРЫТЬ ДОСЬЕ',-12*sz,0,(M?11:12)*sz,2*sz,'#fff4e5')
 let ax=bw*.352;line(ax-6*sz,0,ax+7*sz,0,tone,1.5);for(let d of [-1,1])line(ax+2*sz,d*5*sz,ax+7*sz,0,tone,1.5)
 }
 c.restore()
 let dy=H*(M?.804:.813),step=Math.min(W*.82/count,32*sz)
 for(let k=0;k<count;k++){let a=x+(k-(count-1)/2)*step-20*sz,idx=dotIndex(i,k)
 zone('dot'+k,a,dy,step,Math.min(.062*H,44))
 if(i===idx){diamond(a,dy,5.4*sz,tone);glow(a,dy,17*sz,17*sz,tone,.39)}
 diamond(a,dy,(i===idx?2.9:2.4)*sz,hot==='dot'+k?paper:i===idx?tone:'#7a8fa2',true)
 }
 let axx=x+(count-1)*.5*step+12*sz
 zone('play',axx,dy,40*sz,42*sz)
 arc(axx,dy,13*sz,0,tau,alpha(tone,.75))
 if(auto){for(let dx of [-3,1])fill(axx+dx*sz,dy-4*sz,2*sz,8*sz,paper)}
 else{c.beginPath();c.moveTo(axx-3*sz,dy-5*sz);c.lineTo(axx+5*sz,dy);c.lineTo(axx-3*sz,dy+5*sz);c.fillStyle=paper;c.fill()}
 // main navigation
 const rail=M?W:Math.min(W*.93,S*1290),ny=bot+(H-bot)*.48
 for(let j=1;j<4;j++){
 let a=x+(j-2)*rail/3,key='nav'+j,K=hot===key
 zone(key,a,(bot+H)/2,rail/3,H-bot)
 if(j>1){let v=a-rail/6;line(v,ny-.04*H,v,ny+.04*H,gradient(0,ny-.04*H,0,ny+.04*H,'#b1d7ff00','#b1d7ff55','#b1d7ff00'))}
 if(K){glow(a,bot,rail/6,H*.15,tone,.23);line(a-rail/8,bot,a+rail/8,bot,tone,1.4)}
 let f=M?sz:Math.min(S,W/1120),size=Math.min((M?31:36)*f,H*.052)
 let t=menu[j].toUpperCase(),len=[68,112,57,131][j]*f;
 let X=M?a:a-len*.5-8*f,Y=M?ny-.022*H:ny
 glow(X,Y,size*1.4,size,ice,.1)
 icon(j,X-size/2,Y-size/2,size,K?tone:ice)
 txt(t,M?a:a+size*.5+8*f,M?ny+.026*H:ny,(M?11.3:14.5)*f,(M?.7:1.8)*f,K?tone:paper,rail/3-9)
 }
 return {hit,x,y:g.cy,dh,D:g.diam,tone,g}
}
function exitFrame(c,W,H,key,p,o){
 const [a,b,w,h]=o.hit[key],x=a+w/2,y=b+h/2,v=p*p
 c.save()
 c.fillStyle=alpha('#03070c',p);c.fillRect(0,0,W,H)
 c.translate(x,y);c.strokeStyle=alpha(o.tone,Math.sin(p*Math.PI));c.lineWidth=1.5
 const R=Math.hypot(W,H)*v
 if(key==='nav0'||key==='nav1'){
 for(let s of [-1,1])for(let k=0;k<3;k++){
 let dx=s*(R-k*19),q=key==='nav0'?0:H*.24
 c.beginPath();c.moveTo(dx+q,-H);c.lineTo(dx-q,H);c.stroke()}
 }else if(key==='nav3'){
 for(let j=0;j<4;j++){c.beginPath();c.moveTo(-W,-R+j*18);c.lineTo(W,-R+j*18);c.stroke()}
 }else for(let j=0;j<3;j++){c.beginPath();c.arc(0,0,R+j*10,0,tau);c.stroke()}
 c.restore()
}

const pitch=tau/visible
function geometry(W,H){
 const mobile=H>W*1.09||W<650&&H>W*.9,diam=Math.min(mobile?.527*W:.285*W,(mobile?.292:.327)*H)
 const ray=mobile?Math.min(.606*W,diam*1.32):Math.min(.535*W,diam*3.22)
 return {mobile,W,H,diam,ray,cx:W/2,cy:H*(mobile?.428:.429),depth:H*.251}
}
function smooth(a,b,x){const q=clamp((x-a)/(b-a),0,1);return q*q*(3-2*q)}
function pose(g,n){
 const a=n*pitch,u=Math.cos(a),z=1-u,p=1/(1+.85*z),f=1/(1+1.2*z),s=p*(.56+.44*f)
 const d=g.diam*s,x=g.cx+g.ray*Math.sin(a)*p*(1-.236*smooth(.38,1.23,z)),y=g.cy-g.depth*z*p
 const yaw=(g.mobile?1.05:.98)*Math.sin(a),face=Math.cos(yaw),sin=Math.sin(yaw)
 return {n,x,y,z,d,p,face,sin,yaw,w:d*(face+.067*Math.abs(sin)),v:.26+.74*Math.pow(p,1.76)}
}
function aura(c,x,y,w,h,color,p){
 c.save();c.translate(x,y);c.scale(w,h)
 const f=c.createRadialGradient(0,0,0,0,0,1)
 f.addColorStop(0,alpha(color,p));f.addColorStop(.28,alpha(color,p*.42));f.addColorStop(.62,alpha(color,p*.11));f.addColorStop(1,alpha(color,0))
 c.fillStyle=f;c.fillRect(-1,-1,2,2);c.restore()
}
function turntable(c,g){
 const {W,H,diam}=g
 c.save()
 for(let k=0;k<4;k++){
 let r=[.54,.566,.595,.608][k]
 c.beginPath()
 for(let j=0;j<=192;j++){
 const a=pose(g,j*visible/192)
 let y=a.y+a.d*r
 if(j===0)c.moveTo(a.x,y);else c.lineTo(a.x,y)
 }
 c.closePath();c.strokeStyle=alpha('#a4cfee',[.155,.315,.19,.09][k]);c.lineWidth=k===1?1.12:.69;c.stroke()
 }
 for(let k=0;k<visible*20;k++){
 let a=pose(g,k*.05);c.fillStyle=alpha('#b7def8',.33*a.p);let b=a.p*(k%5===0?2.3:1.04)
 c.fillRect(a.x-b/2,a.y+.582*a.d,b,b)
 }
 c.restore()
}
const wire=[]
let birth=-2
function prepare(j,img){
 const n=512,plate=make(n,n),c=plate.getContext('2d')
 c.drawImage(img,0,0,n,n)
 const im=c.getImageData(0,0,n,n),p=im.data
 for(let k=0;k<p.length;k+=4){
 const x=(k/4%n)/n-.5,y=Math.floor(k/4/n)/n-.5,r=Math.hypot(x,y)
 const l=p[k]*.29+p[k+1]*.59+p[k+2]*.12,h=Math.max(p[k],p[k+1],p[k+2])
 const alpha=smooth(9,43,l*.79+h*.21)*(1-smooth(.304,.322,r))
 for(let m=0;m<3;m++)p[k+m]=(l*.44+p[k+m]*.56)*.89+5
 p[k+3]=255*alpha
 }
 c.putImageData(im,0,0)
 if(j===1||j===3){
 c.clearRect(0,0,n,n)
 if(j===1){c.translate(21,26);c.scale(.93,.93)}
 const coords=j===1?[[175,112],[395,112],[343,172],[192,172],[192,199],[320,199],[266,258],[192,258],[192,326],[145,378],[145,144]]:[[256,76],[294,215],[430,256],[294,293],[256,432],[218,293],[82,256],[218,215]]
 function path(pts){c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));c.closePath()}
 if(j===1){
 const g=c.createLinearGradient(90,100,330,340)
 ;['#445361','#b6c1ca','#566473','#93a4b3','#3c444e'].forEach((v,i)=>g.addColorStop(i/4,v))
 path(coords);c.fillStyle=g;c.fill();c.strokeStyle='#c1d1da';c.lineWidth=2;c.stroke()
 c.clip();for(let i=0;i<512;i++){c.fillStyle='rgba(10,18,26,'+(.03+.06*Math.sin(i*i))+')';c.fillRect(0,i,n,1)}
 }else{
 coords.forEach((v,i)=>{path([v,coords[(i+1)%8],[256,256]]);c.fillStyle=['#090812','#3a3647','#0e0e16','#24202e','#04060b','#353240','#10101b','#555360'][i];c.fill()})
 path(coords);c.strokeStyle='#9e94ad';c.lineWidth=1.6;c.stroke()
 }
 }
 const rim=make(n,n),b=rim.getContext('2d');b.drawImage(plate,0,0);b.globalCompositeOperation='source-in';b.fillStyle='#070a10';b.fillRect(0,0,n,n)
 wire[j]={plate,rim}
}
function medal(c,a,face,tone,illum,hover){
 const j=a.idx,focus=1-smooth(.02,1.14,Math.abs(a.n)),d=a.d*(1+.025*hover),{rim,plate}=wire[j]
 const yaw=-a.yaw+focus*(.26+.17*illum),tilt=-.125,sy=Math.sin(yaw),cy=Math.cos(yaw),st=Math.sin(tilt),ct=Math.cos(tilt)
 // Project the circular cross sections along the local spindle. The Z axis points toward the viewer.
 const dx=sy/cy,dy=-st/(ct*cy),len=Math.hypot(dx,dy),theta=Math.atan2(dy,dx)
 c.save();c.translate(a.x,a.y);c.scale(d,d)
 aura(c,0,.50,.42,.056,'#000000',.8*a.fade)
 c.transform(cy,sy*st,0,ct,0,0)
 const alpha=a.fade*(locked(j)?.5:1)
 c.globalAlpha=alpha
 function disc(r,z,fill){c.beginPath();c.arc(dx*z,dy*z,r,0,tau);c.fillStyle=fill;c.fill()}
 function steel(angle,colors){const g=c.createConicGradient(angle,dx*.062,dy*.062);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function barrel(r,z0,z1){
 c.save();c.rotate(theta)
 const g=c.createLinearGradient(0,-r,0,r)
 ;['#10131b','#737f8b','#3a444f','#10151d','#36404c','#151a23','#131923','#565f6b','#171e28','#090e15'].forEach((v,i)=>g.addColorStop(i/9,v))
 c.fillStyle=g;c.beginPath();c.arc(z0*len,0,r,-Math.PI/2,Math.PI/2,true);c.arc(z1*len,0,r,Math.PI/2,-Math.PI/2);c.closePath();c.fill()
 for(let k=-15;k<=15;k++){
 const ang=k*.098,y=r*Math.sin(ang),x=-r*Math.cos(ang)
 c.fillStyle='#03060b99';c.fillRect(x+len*(z0+.01),y,(z1-z0-.02)*len,.005)}
 c.restore()
 }
 const l=illum*.33+.14
 const edge=steel(l,['#485363','#10161f','#606e7b','#c0c6c8','#39414b','#111720','#556471','#eef0e9','#626e78','#1e2732','#485363'])
 const bevel=steel(l+.15,['#111923','#54606c','#18202b','#090d15','#343e48','#7e8993','#202932','#464f5a','#101721','#111923'])
 disc(.493,-.087,edge);barrel(.49,-.079,.024)
 disc(.497,.022,edge);disc(.488,.029,'#080d14');disc(.483,.047,bevel);disc(.474,.056,edge);disc(.469,.057,'#10151d')
 disc(.463,.06,bevel);disc(.439,.061,'#050810');disc(.429,.057,edge);disc(.425,.054,'#090d14')
 const g=c.createLinearGradient(-.26,-.37,.25,.37)
 ;['#313a45','#151c26','#0a0e16','#141b25'].forEach((s,i)=>g.addColorStop(i/3,s))
 disc(.412,.028,g)
 c.save();c.translate(dx*.062,dy*.062)
 for(let k=0;k<2;k++){
 c.rotate(Math.PI)
 c.beginPath();c.arc(0,0,.451,-.74,2.29);c.lineTo(-.315,.378);c.lineTo(-.276,.299);c.arc(0,0,.443,2.27,-.74,true);c.closePath()
 c.fillStyle=focus>.1?tone:'#818994';c.globalAlpha=alpha*(.36+.4*focus);c.fill()
 }
 c.restore()
 c.save();c.translate(dx*.032,dy*.032)
 c.beginPath();c.arc(0,0,.409,0,tau);c.clip()
 const draw=(m,z,x=0,y=0)=>c.drawImage(m,-.6+dx*z+x,-.6+dy*z+y,1.2,1.2)
 c.globalAlpha=.73*alpha;draw(rim,0,.013,.022)
 c.globalAlpha=alpha;for(let h=0;h<5;h++)draw(rim,.009*h)
 c.globalAlpha=alpha*(.44+.56*focus+.12*hover);draw(plate,.046)
 c.restore()
 if(focus<1||locked(j)){c.globalAlpha=a.fade*(locked(j)?.42:.31*(1-focus));disc(.498,.045,'#050911')}
 c.restore()
}
function orbitPositions(g,pos){
 const center=Math.round(pos)
 return offsets.map(offset=>{
  const n=offset+(center-pos)
  const fade=count>slots?1-smooth(radius,radius+.5,Math.abs(n)):1
  return {...pose(g,n),idx:wrap(center+offset),fade}
 }).sort((a,b)=>b.z-a.z||a.idx-b.idx)
}
function ringFrame(c,g,faces,pos,t=0,hot='',px=0){
 const stack=orbitPositions(g,pos)
 c.save()
 for(let a of stack){
 if(!faces[a.idx]||!a.fade)continue
 const glow=Math.sin(t*.56-.5)*.61+px*.67-1.54*a.sin
 medal(c,a,faces[a.idx],tones[a.idx],glow,Number(hot==='side'+Math.round(a.n)&&Math.abs(Math.round(a.n))>=1))
 }
 c.restore()
}
function smoothMove(from,to,speed=0){
 const diff=to-from
 const ms=clamp(530+145*Math.abs(diff)-Math.abs(speed)*27,220,850)
 const slope=clamp(speed*ms/(diff||1),0,2.6)
 return {to,ms,sample(t){
 const u=clamp(t/ms,0,1)
 return from+diff*(u*u*(3-2*u)+slope*u*(1-u)*(1-u))
 }}
}

let brandArt
function prepareBrand(pic,make){
 const can=make(180,180),b=can.getContext('2d')
 b.drawImage(pic,0,0,180,180)
 const mask=b.createRadialGradient(90,90,64,90,90,89)
 mask.addColorStop(0,'#000');mask.addColorStop(.54,'#0005');mask.addColorStop(1,'#0000')
 b.globalCompositeOperation='destination-in';b.fillStyle=mask;b.fillRect(0,0,180,180)
 brandArt=can
}
function introShine(c,o,t){
 if(t<.24||t>1.96)return
 const [a,b,w,h]=o.hit.nav0,p=(t-.24)/1.72
 const X=a+w*(1.27*p-.135),Y=b+h/2
 c.save();c.globalAlpha=Math.sin(p*Math.PI)**.74
 c.beginPath();c.rect(a,b,w,h);c.clip()
 aura(c,X,Y,w*.32,h*1.18,'#ffce84',.21)
 for(let d of [-1,1]){
 const y=Y+d*(h*.5-.8)
 aura(c,X,y,w*.19,3,'#ffcd77',.62)
 aura(c,X,y,w*.061,1.65,'#fffce5',.94)
 }
 c.restore()
}
const $=s=>document.querySelector(s), el=$('#terminal'),base=$('#still'),fx=$('#fx'),buttons=$('#controls'),cache={},mq=matchMedia('(prefers-reduced-motion: reduce)')
const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
const sky=[$('#landscapeArt'),$('#portraitArt')]
let W,H,scale,i=initialIndex(),view,hot='',moving=!mq.matches,sounding=false,audio,raf=0,time=0,last=0,pt=[0,0,0],aim=[0,0,0],press=null,cancelTap=0,slide=null,leaving=null
const faces=[]
let pos=i,goal=i,step=140
function ping(low=false){
 if(!sounding||!audio)return
 audio.resume().catch(()=>{})
 const t=audio.currentTime
 for(let [f,v,d] of (low?[[98,.08,.41],[196,.034,.29],[784,.011,.21]]:[[523,.035,.19],[1049,.018,.12],[2090,.008,.08]])){
 const osc=audio.createOscillator(),g=audio.createGain()
 osc.frequency.value=f;g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(v,t+.013);g.gain.exponentialRampToValueAtTime(.00001,t+d);osc.connect(g);g.connect(audio.destination);osc.start(t);osc.stop(t+d+.03)
 }}
function sound(){try{audio ||= new(window.AudioContext||window.webkitAudioContext)();sounding=!sounding;ping(true)}catch{cache.sound.disabled=true;cache.sound.title='Звук недоступен в этом браузере'}draw()}
function motion(){moving=!moving;slide=null;pos=goal;sync();draw()}
function control(id,label,action){
 const link=typeof action==='string',n=document.createElement(link?'a':'button')
 n.setAttribute('aria-label',label);n.dataset.id=id
 if(link){n.href=action;n.onclick=e=>{
 if(id==='open'||id==='crest'){e.preventDefault();if(!locked(i)&&!slide&&!press?.drag)details();return}
 if((slide||press?.drag)&&id==="crest"){e.preventDefault();return}
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0||!moving)return
 e.preventDefault();if(leaving)return
 ping(true);leaving={id,start:performance.now()};schedule()
 const url=n.href;setTimeout(()=>{location.assign(url);setTimeout(()=>{leaving=null;schedule()},850)},340)
 }} else n.onclick=action
 n.onpointerenter=e=>{if(e.pointerType==='mouse'){hot=id;draw()}}
 n.onpointerleave=()=>{if(hot===id){hot='';draw()}}
 cache[id]=n;buttons.append(n)
}
function init(){
 control('play','Автопоказ',toggleAuto)
 control('service','Служебный раздел','tree/index.html');control('sound','Звуки интерфейса',sound);control('motion','Анимация',motion);control('nav0',menu[0],paths[0])
 for(let d of sides)control('side'+d,'Выбрать фракцию',()=>select(i+d))
 for(let d of [-1,1]){control('arrow'+d,d===1?'Следующая фракция':'Предыдущая фракция',()=>advance(d))
 }
 control('crest','Открыть фракцию',factions[i].link);cache.crest.tabIndex=-1
 control('open','Открыть досье',factions[i].link)
 for(let k=0;k<count;k++)control('dot'+k,names[dotIndex(i,k)],()=>select(dotIndex(i,k)))
 menu.forEach((n,k)=>{if(k)control('nav'+k,n,paths[k])})
}
function draw(){
 if(!faces.length)return
 const c=base.getContext('2d');c.setTransform(scale,0,0,scale,0,0)
 cache.play.setAttribute("aria-pressed",!!auto);view=paint(c,W,H,i,sky,hot)
 Object.entries(view.hit).forEach(([k,[x,y,w,h]])=>{Object.assign(cache[k].style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})})
 for(let d of sides)cache['side'+d].setAttribute('aria-label','Выбрать — '+names[wrap(i+d)])
 for(const a of [cache.open,cache.crest]){if(locked(i)){
 a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.setAttribute('aria-label',names[i]+' — скоро')
 }else{a.removeAttribute('aria-disabled');a.href=factions[i].link;a.setAttribute('aria-label','Открыть досье — '+names[i])}}
 cache.motion.setAttribute('aria-pressed',moving);cache.sound.setAttribute('aria-pressed',sounding)
 for(let k=0;k<count;k++){
  const idx=dotIndex(i,k),dot=cache['dot'+k]
  dot.setAttribute('aria-label',names[idx]);dot.setAttribute('aria-pressed',i===idx)
 }
 schedule()
}
function resize(){
 last=0
 W=el.clientWidth;H=el.clientHeight;scale=Math.min(devicePixelRatio||1,2.5,Math.sqrt(4600000/W/H))
 press=null;slide=null;pos=goal;sync();step=clamp(geometry(W,H).ray*.72,120,420)
 for(let a of [base,fx]){a.width=Math.round(W*scale);a.height=Math.round(H*scale)}
 draw()
}
function sync(){
 const next=wrap(Math.round(pos))
 if(i===next)return
 i=next;birth=time;$('#now').textContent=names[i];keepNearby(i)
 try{sessionStorage.setItem('dwActiveFaction',keys[i])}catch{}
 draw()
}
function settle(next,velocity=0){
 goal=next
 if(!moving||Math.abs(goal-pos)<.0005){pos=goal;slide=null;sync();schedule();return}
 slide={...smoothMove(pos,goal,velocity),start:performance.now()};schedule()
}
function advance(d){
 if(leaving||count===1)return
 ping();settle(goal+d)
}
function select(k){
 if(leaving)return
 const next=k+count*Math.round((pos-k)/count)
 if(next!==goal)ping()
 settle(next)
}
function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(frame)}
function frame(t){
 raf=0
 if(!view)return
 if(t-last<39&&!slide&&!press&&!leaving&&moving&&!aim[2]){schedule();return}
 if(moving)time+=Math.min(.066,(t-last)/1000)
 last=t

 if(slide){
 const dt=t-slide.start
 pos=slide.sample(dt)
 if(dt>=slide.ms){pos=goal;slide=null}
 sync()
 }
 // Retain the previous frame until the current face is decoded.
 if(!faces[i]){
  const waitingFor=i
  loadFace(i).catch(error=>{if(i===waitingFor)fallback(error)})
  return
 }
 const c=fx.getContext('2d')
 c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,W+1,H+1)
 
 pt=pt.map((n,j)=>n+(aim[j]-n)*.18)
 ringFrame(c,view.g,faces,pos,time,hot,pt[0]*pt[2])
 
 
 
 if(leaving)exitFrame(c,W,H,leaving.id,clamp((t-leaving.start)/322,0,1),view)
 if((moving||leaving)&&!panel.open)schedule()
}
function point(e){const b=el.getBoundingClientRect(),x=(e.clientX-b.left-view.x)/(view.D*.483),y=(e.clientY-b.top-view.y)/(view.D*.44)
 aim=[clamp(x,-1,1),clamp(y,-1,1),x*x+y*y<1.34?1:0]}
function listen(){
 el.addEventListener('pointerdown',e=>{if(auto&&e.target.dataset.id!=='play')stopAuto()},true)
 document.addEventListener('keydown',e=>{if(e.key.startsWith('Arrow'))stopAuto()},true)
 el.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||leaving)return
 cancelTap=0
 const y=e.clientY-el.getBoundingClientRect().top
 if(e.target?.dataset?.id!=='nav0'&&y>H*.17&&y<H*.631){
 const t=e.timeStamp??performance.now()
 press={x:e.clientX,y:e.clientY,p:e.pointerId,t,from:pos,drag:false,last:e.clientX,when:t,vs:0}
 point(e)
 }
 })
 function drag(e){
 if(!press||press.p!==e.pointerId)return
 const dx=e.clientX-press.x,dy=e.clientY-press.y
 if(!press.drag){
 if(Math.abs(dx)<=Math.max(7,Math.abs(dy)*1.12))return
 press.drag=true;slide=null
 try{el.setPointerCapture(e.pointerId)}catch{}
 }
 let t=e.timeStamp??performance.now(),dt=t-press.when
 if(dt>0&&e.clientX!==press.last){
 const v=(press.last-e.clientX)/step/Math.max(dt,9)
 press.vs=dt>95?v:press.vs*.42+v*.58;press.last=e.clientX;press.when=t
 }
 pos=press.from-dx/step;sync();schedule()
 }
 el.addEventListener('pointermove',e=>{point(e);drag(e)})
 el.addEventListener('pointerleave',()=>{aim[2]=0})
 window.addEventListener('pointercancel',()=>{if(press?.drag)settle(Math.round(pos));press=null;aim[2]=0})
 window.addEventListener('pointerup',e=>{
 if(e.pointerType!=='mouse')aim[2]=0
 if(!press||press.p!==e.pointerId)return
 drag(e)
 const d=press,t=e.timeStamp??performance.now()
 press=null
 if(d.drag||Math.hypot(e.clientX-d.x,e.clientY-d.y)>9||t-d.t>510)cancelTap=performance.now()+280
 if(!d.drag)return
 const vel=t-d.when>90||t-d.t<10?0:clamp(d.vs,-.014,.014)
 // Short drags snap to the closest slot. A flick may travel several more.
 const limit=Math.min(radius,Math.abs(pos-d.from)*1.24)
 const coast=moving?clamp(vel*(72+4500*Math.abs(vel)),-limit,limit):0
 let target=Math.round(pos+coast)
 if(Math.abs(pos-d.from)>.29&&target===Math.round(d.from)&&Math.abs(vel)<.004)target+=Math.sign(pos-d.from)
 if(target!==Math.round(d.from))ping()
 settle(target,vel)
 })
 el.addEventListener('click',e=>{if(e.detail&&performance.now()<cancelTap){e.stopImmediatePropagation();e.preventDefault()}},true)
 document.addEventListener('keydown',e=>{if(panel.open||e.altKey||e.ctrlKey||e.metaKey)return
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();advance(e.key==='ArrowLeft'?-1:1)}})
 window.addEventListener('resize',resize)
 window.addEventListener('pageshow',()=>{leaving=null;hot='';slide=null;cancelTap=0;resize()})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){raf=0;schedule()}else{cancelAnimationFrame(raf);raf=0}})
 mq.addEventListener?.('change',e=>{moving=!e.matches;slide=null;pos=goal;sync();draw()})
}
// Preload three steps beyond the visible positions in each direction. Release
// decoded faces and lighting maps outside the window, including after long swipes.
const pending=new Map(), buffer=radius+3
function nearby(center,span){
 const ids=new Set([center])
 for(let d=1;d<=span;d++){ids.add(wrap(center-d));ids.add(wrap(center+d))}
 return ids
}
let retained=new Set()
function loadFace(j){
 if(faces[j])return Promise.resolve()
 if(pending.has(j))return pending.get(j)
 const image=new Image()
 image.src=factions[j].src
 const task=image.decode().then(()=>{
  if(!image.naturalWidth||!image.naturalHeight)throw new Error(keys[j])
  if(!retained.has(j))return
  faces[j]=image;prepare(j,image)
  if(view)schedule()
 }).finally(()=>pending.delete(j))
 pending.set(j,task)
 return task
}
function keepNearby(center){
 if(retained.size===count)return
 const next=nearby(center,buffer)
 for(const j of retained)if(!next.has(j)){
  delete faces[j];delete wire[j]
 }
 retained=next
 for(const j of retained)if(!faces[j])loadFace(j).catch(()=>{})
}
function fallback(error){
 console.error('Ошибка загрузки карусели',error)
 cancelAnimationFrame(raf);raf=0;view=null
 el.hidden=true;$('#backup').hidden=false
}
async function start(){
 if(i)track.scrollLeft=track.clientWidth*i
 const logo=$('#brandIcon')
 retained=nearby(i,radius)
 await Promise.all([
  ...Array.from(retained,loadFace),
  logo.decode(),
  ...sky.map(art=>art.decode()),
  document.fonts.load('700 20px DW','РАЗДЕЛЁННЫЙ МИР').catch(()=>{})
 ])
 prepareBrand(logo,make);init()
 keepNearby(i)
 $('#now').textContent=names[i]
 el.hidden=false;resize();listen();$('#backup').hidden=true
}
const notes={
 "tenebrion": [
  "Вена",
  "415 млн",
  "Могущественная теократическая держава, объединяющая большую часть Европы вокруг живой богини Тенебрии. Все её жители ментально связаны с богиней, а многие получают от неё мета-силы, превращающие веру в источник общественного единства и военной мощи."
 ],
 "forge": [
  "Нанкин",
  "330 млн",
  "Государство-корпорация, восстанавливающее промышленность, города и транспортную инфраструктуру Восточного Китая. Мощная производственная база и передовые технологии позволяют Forge расширять границы и освобождать новые территории от тиранов, бандитских объединений и других угроз."
 ],
 "arcadia": [
  "Лондон",
  "66 млн",
  "Закрытое высокотехнологичное государство, включающее Британские острова, защищённые Силовым Куполом. Научная Академия служит основой управления и социальной иерархии, а автоматизация, передовая медицина и автономная энергетика обеспечивают один из самых высоких уровней жизни в мире."
 ],
 "rakshasy": [
  "Бастион",
  "1 млрд",
  "Огромное квазигосударственное объединение, охватывающее значительную часть Южной и Восточной Азии. Его власть держится на колоссальной мощи четырёх лидеров и их последователей, контролирующих миллиардное население и ключевые города региона."
 ],
 "quiet-harbor": [
  "Дом лазури, Дубай",
  "0,5 млн",
  "Распределённая сеть семи приморских анклавов, существующая под защитой Ульяны Спасской. Её власть распространяется на небольшое население, однако абсолютный контроль над водой делает порты Гавани безопасными и практически неприкосновенными."
 ],
 "white-zone": [
  "Единой столицы нет",
  "",
  "В Белой зоне действуют самостоятельные группировки, среди которых Гарнизон, Ковчег, Гексагон и Отражение бездны."
 ],
 "nusantara": [
  "Столицы нет · правительственный центр — Макасар",
  "280 млн",
  "Федеративная островная республика, связывающая архипелаги Юго-Восточной Азии и западной части Тихого океана. Её экономика опирается на морские перевозки, рыболовство, аквакультуру, добычу ресурсов, портовое обслуживание и лицензированное кораблестроение, а безопасность обеспечивают регулярный флот и Вольные эскадры. Союз с Единой Америкой даёт республике военные технологии и защиту от Forge, но оплачивается долговой зависимостью, присутствием американских баз и выгодными для ЕА контрактами."
 ],
 "jamahiriya": [
  "Эр-Рияд",
  "45 млн",
  "Оборонительный союз производственных, медицинских и гарнизонных узлов Аравийского полуострова. Контроль над Ормузским и Баб-эль-Мандебским проливами, нефтехимия и развитая медицина делают Джамахирию одним из важнейших партнёров и посредников региона."
 ],
 "shumery": [
  "Аккад",
  "24 млн",
  "Союз девяти автономных городов-крепостей, объединённых общей обороной и неошумерским культом. Система прогнозирования, укреплённые поселения и контроль сухопутных маршрутов позволяют Конфедерации сохранять устойчивость в одном из наиболее опасных регионов мира."
 ],
 "australia": [
  "Канберра",
  "30 млн",
  "Подземное милитаризированное государство, пережившее уничтожение поверхности Австралии. Урановые месторождения, атомная инфраструктура и крупный флот обеспечивают ему стратегическую самостоятельность и значительный вес в Индо-Тихоокеанском регионе."
 ],
 "ekvatornaya": [
  "Столицы нет",
  "670 млн",
  "Децентрализованная система африканских полисов, коммун и аграрных узлов, связанных торговлей и взаимопомощью. Материк защищает Экваториальный щит — гигантский пояс управляемых Маркусом Кроссом штормов, делающий внешнее вторжение практически невозможным."
 ],
 "america": [
  "Нью-Йорк",
  "1,14 млрд",
  "Централизованная технократическая сверхдержава, контролирующая оба Американских континента. Обладает крупнейшей ресурсной базой, развитой инфраструктурой и вооружёнными силами глобального действия."
 ]
};
const panel=$('#panel')
let auto=0
function stopAuto(){if(auto){clearInterval(auto);auto=0;draw()}}
function toggleAuto(){if(auto)return stopAuto();auto=setInterval(()=>{if(!document.hidden&&!panel.open)advance(1)},3200);draw();advance(1)}
function details(){
 if(locked(i))return
 if(!notes[keys[i]]){location.assign(factions[i].link);return}
 stopAuto();panel.style.setProperty('--t',tones[i]);$('#number').textContent='2061   /   '+String(i+1).padStart(2,'0')
 $('#heading').textContent=names[i];$('#meta').textContent=notes[keys[i]].slice(0,2).filter(Boolean).join('  ·  ');$('#desc').textContent=notes[keys[i]][2]
 $('#more').href=factions[i].link;$('#more').textContent=factions[i].link.includes('map/')?'Карта мира ↗':'На сайте ↗'
 panel.showModal()
}
panel.onclose=()=>{last=0;schedule()}
$('#close').onclick=()=>panel.close()
panel.onclick=e=>{if(e.target===panel&&e.target.closest('dialog')&&(e.clientX<panel.offsetLeft||e.clientX>panel.offsetLeft+panel.offsetWidth||e.clientY<panel.offsetTop||e.clientY>panel.offsetTop+panel.offsetHeight))panel.close()}

start().catch(fallback)
})();
