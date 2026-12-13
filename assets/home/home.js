(()=>{
"use strict";
const wordmark="M167 95V33H197.06C218.15 33 218.15 73.92 197.06 73.92H175.08V95H167ZM175.08 43.54V63.38H196.16C207.38 63.38 207.38 43.54 196.16 43.54H175.08ZM219.94 95 243.27 33H249.55L272.88 95H263.46L258.52 81.36H236.54L240.13 71.44H254.94L246.41 47.26L228.91 95H219.94ZM280.96 33H309.22Q322.23 33 322.23 49.74Q322.23 59.04 316.4 62.76Q323.58 65.86 323.58 77.64Q323.58 95 309.67 95H280.06L284.1 84.46H308.77Q315.05 84.46 315.05 76.4Q315.05 68.34 308.77 68.34H290.38L294.42 58.42H307.88Q314.16 58.42 314.16 50.98Q314.16 43.54 307.88 43.54H280.96V33ZM334.35 84.46H340.18L360.37 33H367.1L387.29 84.46H393.12V103.68H385.49V95H341.97V103.68H334.35V84.46ZM349.6 84.46H377.86L363.73 46.64L349.6 84.46ZM403.89 33H444.26L440.23 43.54H411.96V58.42H437.98V68.96H411.96V84.46H444.26V95H403.89V33ZM451.44 95 474.77 33H481.05L504.38 95H494.96L477.91 47.26L460.86 95H451.44ZM515.15 33H555.53L551.49 43.54H523.23V58.42H549.25V68.96H523.23V84.46H555.53V95H515.15V33ZM523.68 18.12C523.68 21.54 525.68 24.32 528.16 24.32C530.64 24.32 532.65 21.54 532.65 18.12C532.65 14.7 530.64 11.92 528.16 11.92C525.68 11.92 523.68 14.7 523.68 18.12ZM539.83 18.12C539.83 21.54 541.84 24.32 544.31 24.32C546.79 24.32 548.8 21.54 548.8 18.12C548.8 14.7 546.79 11.92 544.31 11.92C541.84 11.92 539.83 14.7 539.83 18.12ZM566.3 33H574.37V58.42H603.09V33H611.16V95H603.09V68.96H574.37V95H566.3V33ZM621.93 33H630.01V58.42H658.72V33H666.79V95H658.72V68.96H630.01V95H621.93V33ZM677.56 33H685.64V54.08H704.93C726.02 54.08 726.02 95 704.93 95H677.56V33ZM685.64 64.62V84.46H704.03C715.25 84.46 715.25 64.62 704.03 64.62H685.64ZM726.91 33H734.99V95H726.91V33ZM745.76 33H753.83V77.64L785.24 33H792.42V95H784.34V50.36L752.94 95H745.76V33ZM754.73 11.92H762.81Q769.09 20.6 775.37 11.92H783.44Q781.65 26.18 769.09 26.18Q756.52 26.18 754.73 11.92ZM829.21 95V33H836.83L856.12 66.48L875.42 33H883.04V95H874.97V50.98L856.12 83.22L837.28 50.98V95H829.21ZM893.81 33H901.89V77.64L933.29 33H940.47V95H932.39V50.36L900.99 95H893.81V33ZM951.24 95V33H981.3C1002.38 33 1002.38 73.92 981.3 73.92H959.31V95H951.24ZM959.31 43.54V63.38H980.4C991.62 63.38 991.62 43.54 980.4 43.54H959.31Z";
// Each public link in the track is a complete registry entry and a working no-script link.
// Keep stable keys and fragment IDs when the display order changes.
const track=document.querySelector('.track')
const factions=Array.from(track.querySelectorAll('a[data-key]:not([hidden])'),link=>({
 key:link.dataset.key, fragment:link.id, link:link.getAttribute('href'),
 name:link.textContent.trim(), tone:link.style.getPropertyValue('--c').trim(),
 font:link.style.getPropertyValue('--f').trim(), src:link.querySelector('img').getAttribute('src')
}))
const count=factions.length
if(!count)return
const keys=factions.map(item=>item.key),names=factions.map(item=>item.name),tones=factions.map(item=>item.tone)
const tau=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),wrap=i=>((i%count)+count)%count
// Seven positions on the orbit, independently of how many entries are published.
const slots=7, radius=(slots-1)/2, visible=Math.min(count,slots)
const offsets=Array.from({length:visible},(_,n)=>n-Math.floor(visible/2))
const sides=offsets.filter(n=>n!==0).sort((a,b)=>Math.abs(b)-Math.abs(a))
function dotIndex(index,k){
 return count<=slots?k:wrap(index+offsets[k])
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
// Restore the same swipeable, linked fallback while the canvas assets load.
function buildBackup(start){
 const positions=[
  [41.915,16.501,13.166,16.487],[26.694,23.659,10.433,22.498],[12.212,41.347,23.355,40.624],
  [50,57.399,55,62.133],[87.788,41.347,23.355,40.624],[73.306,23.659,10.433,22.498],[58.085,16.501,13.166,16.487]
 ]
 function node(parent,tag,cls){
  const el=document.createElement(tag)
  if(cls)el.className=cls
  parent.append(el)
  return el
 }
 function link(parent,item,dossier=false){
  const a=node(parent,'a')
  a.href=dossier?item.link:'#'+item.fragment
  a.setAttribute('aria-label',(dossier?'Открыть досье — ':'')+item.name)
  return a
 }
 const content=document.createDocumentFragment()
 for(let n=0;n<count;n++){
  const idx=wrap(start+n),item=factions[idx],slide=node(content,'article','slide')
  slide.id=item.fragment
  slide.style.setProperty('--c',item.tone)
  slide.style.setProperty('--f',item.font||'5vw')
  const deck=node(slide,'div','deck')
  for(const d of [...sides,0]){
   const row=factions[wrap(idx+d)],el=link(deck,row,d===0)
   const [x,y,w,h]=positions[radius+d]
   Object.assign(el.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
   const img=node(el,'img')
   img.alt='';img.width=img.height=720
   if(n)img.loading='lazy'
   img.src=row.src
  }
  const choice=node(slide,'div','choice')
  link(choice,factions[wrap(idx-1)])
  node(choice,'strong').textContent=item.name
  link(choice,factions[wrap(idx+1)])
  const open=link(slide,item,true)
  open.className='entry';open.textContent='Открыть досье '
  node(open,'b').textContent='→'
  const dots=node(slide,'div','dots')
  for(let k=0;k<visible;k++){
   const target=count<=slots?wrap(start+k):dotIndex(idx,k)
   const a=link(dots,factions[target])
   if(idx===target)a.setAttribute('aria-current','true')
  }
 }
 track.replaceChildren(content)
}
const menu=['Введение','Персонажи','Карта','Хронология'];
const paths=['briefing/index.html','characters/index.html','map/index.html','timeline/cinematic.html'];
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
 const nameY=H*(M?.666:.688),nameSize=(M?29:L?36:45)*sz
 const steel=gradient(0,nameY-nameSize*.5,0,nameY+nameSize*.52,'#ffffff','#fffbf2','#c5c2be')
 txt(names[i].toUpperCase(),x,nameY,nameSize,(M?4.5:8)*sz,steel,M?W*.718:W*.79)
 for(let s of [-1,1]){
 const a=x+s*(M?W*.421:Math.min(W*.21,g.diam*.725)),b=M?nameY:g.cy,key='arrow'+s
 zone(key,a,b,Math.max(44,54*sz),Math.max(44,65*sz))
 if(hot===key)glow(a,b,46*sz,46*sz,tone,.37)
 let h=10*sz
 line(a-h*s*.46,b-h,a+h*s*.51,b,hot===key?tone:paper,1.7)
 line(a-h*s*.46,b+h,a+h*s*.51,b,hot===key?tone:paper,1.7)
 }
 let by=H*(M?.735:.757),bw=(M?205:236)*sz,bh=Math.min((M?46:48)*sz,.063*H)
 zone('open',x,by,bw,Math.min(.078*H,Math.max(42,bh)))
 c.save();c.translate(x,by)
 let cut=9*sz
 c.beginPath();c.moveTo(-bw/2+cut,-bh/2);c.lineTo(bw/2,-bh/2);c.lineTo(bw/2,bh/2-cut);c.lineTo(bw/2-cut,bh/2);c.lineTo(-bw/2,bh/2);c.lineTo(-bw/2,-bh/2+cut);c.closePath()
 c.fillStyle='#03060ce3';c.fill();c.fillStyle=gradient(0,-bh/2,0,bh/2,alpha(tone,hot==='open'?.33:.125),alpha(tone,.04));c.fill()
 c.lineWidth=1;c.strokeStyle=alpha(tone,.54);c.stroke()
 line(-bw/2+cut,-bh/2,-bw*.28,-bh/2,tone,2);line(bw/2-cut,bh/2,bw*.28,bh/2,tone,2)
 txt('ОТКРЫТЬ ДОСЬЕ',-12*sz,0,(M?11:12)*sz,2*sz,'#fff4e5')
 let ax=bw*.352;line(ax-6*sz,0,ax+7*sz,0,tone,1.5);for(let d of [-1,1])line(ax+2*sz,d*5*sz,ax+7*sz,0,tone,1.5)
 c.restore()
 let dy=H*(M?.804:.813),step=(M?38:36)*sz
 for(let k=0;k<visible;k++){let a=x+(k-(visible-1)/2)*step,idx=dotIndex(i,k)
 zone('dot'+k,a,dy,step,Math.min(.062*H,44))
 if(i===idx){diamond(a,dy,5.4*sz,tone);glow(a,dy,17*sz,17*sz,tone,.39)}
 diamond(a,dy,(i===idx?2.9:2.4)*sz,hot==='dot'+k?paper:i===idx?tone:'#7a8fa2',true)
 }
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
// Cache a pair of light maps for each crest.
function relief(pic,make){
 const h=256,w=h,mask=make(w,h),m=mask.getContext('2d',{willReadFrequently:true})
 m.beginPath();m.arc(w/2,h/2,w*.434,0,tau);m.clip()
 m.drawImage(pic,0,0,w,h)
 const a=m.getImageData(0,0,w,h),d=a.data,f=new Float32Array(w*h)
 for(let j=0;j<f.length;j++)f[j]=(d[4*j]*.27+d[4*j+1]*.58+d[4*j+2]*.15)*d[4*j+3]/65025
 mask.width=mask.height=1
 const facets=[]
 for(let dir of [-1,1]){
 const out=make(w,h),q=out.getContext('2d'),layer=q.createImageData(w,h),z=layer.data
 for(let j=2*w;j<f.length-2*w;j++){
 let dx=(f[j+1]-f[j-1])*.8+(f[j+2]-f[j-2])*.4,dy=f[j+w]-f[j-w]
 const half=Math.max(0,dir*dx*.76-dy*.62)
 const l=Math.min(1,half*2.9+f[j]*f[j]*.78)*Math.min(1,f[j]*6)
 for(let k=0;k<3;k++)z[j*4+k]=126+d[j*4+k]*.65
 z[j*4+3]=l*248
 }q.putImageData(layer,0,0);facets.push(out)
 }
 return {facets,w,h}
}
function effects(c,o,r,t,px,py,pressure,active=1){
 const {x,y,dh,D,tone}=o
 const {facets,w,h}=r,b=beam.getContext('2d')
 let u=.5+.43*Math.sin(t*.49-1.2)*(1-pressure)+px*.4*pressure,v=.45+py*.48*pressure
 b.globalCompositeOperation='source-over';b.clearRect(0,0,w,h)
 const a=clamp(.5+(u-.5)*4,0,1)
 b.globalAlpha=1-a;b.drawImage(facets[0],0,0);b.globalCompositeOperation='lighter';b.globalAlpha=a;b.drawImage(facets[1],0,0)
 b.globalAlpha=1;b.globalCompositeOperation='destination-in'
 let g=b.createRadialGradient(u*w,v*h,0,u*w,v*h,h*(.57-.2*pressure))
 g.addColorStop(0,'#fff');g.addColorStop(.33,'#ffffff9a');g.addColorStop(1,'#fff0');b.fillStyle=g;b.fillRect(0,0,w,h)
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=(.27+.5*pressure)*active;c.drawImage(beam,x-dh*.5,y-dh*.5,dh,dh)
 c.globalAlpha=1
 c.restore()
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
 const mobile=H>W*1.09||W<650&&H>W*.9,diam=Math.min(mobile?.55*W:.285*W,(mobile?.306:.34)*H)
 const ray=mobile?Math.min(.638*W,diam*1.39):Math.min(.535*W,diam*3.22)
 return {mobile,W,H,diam,ray,cx:W/2,cy:H*(mobile?.428:.429),depth:H*.251}
}
function smooth(a,b,x){const q=clamp((x-a)/(b-a),0,1);return q*q*(3-2*q)}
function pose(g,n){
 const a=n*pitch,u=Math.cos(a),z=1-u,p=1/(1+.85*z),f=1/(1+1.2*z),s=p*(.56+.44*f)
 const d=g.diam*s,x=g.cx+g.ray*Math.sin(a)*p*(1-.236*smooth(.38,1.23,z)),y=g.cy-g.depth*z*p
 const yaw=(g.mobile?1.193:1.015)*Math.sin(a),face=Math.cos(yaw),sin=Math.sin(yaw)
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
function medal(c,a,face,tone,illum,hover){
 const {x,y,d,face:F,sin:sn}=a,v=clamp(a.v+hover*.17,0,1)
 c.save()
 const D=d*(1+.044*hover),r=D/2,l=sn*D*.086
 c.globalAlpha=a.fade
 let baseY=y+d*.566
 aura(c,x,baseY,d*.54,.093*d,tone,.26*v)
 aura(c,x,baseY,.24*d,Math.max(2,d*.008),tone,.63*v)
 aura(c,x,y,d*.8,d*.76,tone,.138*v)
 c.globalAlpha=1
 c.translate(x,y)
 // Cylindrical rim, back and front sharing the same projected radius.
 c.transform(1,-.128*sn,0,1,0,0)
 let grd=c.createLinearGradient(0,-r,0,r)
 const bands=['#0b111b','#68798d','#cadbed','#404b59','#101621','#3d4b61','#879aaa','#1b232c','#070911','#495866','#c6cbd0','#263446','#060912']
 bands.forEach((s,k)=>grd.addColorStop(k/(bands.length-1),s))
 function disk(x,sty){c.beginPath();c.ellipse(x,0,F*r,r,0,0,tau);c.fillStyle=sty;c.fill()}
 c.globalAlpha=(.22+.78*v)*a.fade
 if(Math.abs(l)>.15){
 disk(-l,grd)
 c.fillStyle=grd;c.fillRect(Math.min(-l,0),-r,Math.abs(l),2*r)
 for(const [n,color] of [[.88,'#060a10'],[.74,alpha(tone,.66)],[.57,'#090e17'],[.31,'#141c26'],[.096,grd]])disk(-l*n,color)
 }
 c.globalAlpha=a.fade;disk(0,"#04070e");c.globalAlpha=v*a.fade
 c.scale(F,1)
 // The rim and its insignia are one decoded image, even after GPU memory reclamation.
 c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip()
 c.drawImage(face,-r,-r,D,D);c.restore()
 c.save();c.beginPath();c.arc(0,0,r*.994,0,tau);c.clip()
 const band=c.createLinearGradient(-r*1.2+illum*r,-r*.6,r*1.2+illum*r,r*.6)
 band.addColorStop(0,'#aadcff00');band.addColorStop(.31,'#bfdfff00');band.addColorStop(.455,'#ffefe817');band.addColorStop(.50,'#fffbf422');band.addColorStop(.56,'#fff6ef09');band.addColorStop(.85,'#d3e2ff00')
 c.fillStyle=band;c.fillRect(-r,-r,D,D)
 if(Math.abs(sn)>.01){
 const shade=c.createLinearGradient(-r,0,r,0)
 shade.addColorStop(sn>0?1:0,alpha('#00040d',Math.abs(sn)*.58))
 shade.addColorStop(sn>0?0:1,'#04081100')
 c.fillStyle=shade;c.fillRect(-r,-r,D,D)}
 c.restore()
 const q=-1.85+illum*.7
 for(let h of [q,q+Math.PI]){
 let X=Math.cos(h)*r*.975,Y=Math.sin(h)*r*.975
 aura(c,X,Y,d*.06,d*.06,tone,.52);aura(c,X,Y,d*.042,d*.005,'#ffffff',.68)
 }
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
 const ms=clamp(360+145*Math.abs(diff)-Math.abs(speed)*27,220,850)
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
let W,H,scale,i=initialIndex(),view,r,hot='',moving=!mq.matches,sounding=false,audio,raf=0,time=0,last=0,pt=[0,0,0],aim=[0,0,0],press=null,cancelTap=0,slide=null,leaving=null
const faces=[],reflections=[],beam=make(256,256)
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
 control('service','Служебный раздел','tree/index.html');control('sound','Звуки интерфейса',sound);control('motion','Анимация',motion);control('nav0',menu[0],paths[0])
 for(let d of sides)control('side'+d,'Выбрать фракцию',()=>select(i+d))
 for(let d of [-1,1]){control('arrow'+d,d===1?'Следующая фракция':'Предыдущая фракция',()=>advance(d))
 }
 control('crest','Открыть фракцию',factions[i].link);cache.crest.tabIndex=-1
 control('open','Открыть досье',factions[i].link)
 for(let k=0;k<visible;k++)control('dot'+k,names[dotIndex(i,k)],()=>select(dotIndex(i,k)))
 menu.forEach((n,k)=>{if(k)control('nav'+k,n,paths[k])})
}
function draw(){
 if(!faces.length)return
 const c=base.getContext('2d');c.setTransform(scale,0,0,scale,0,0)
 view=paint(c,W,H,i,sky,hot)
 Object.entries(view.hit).forEach(([k,[x,y,w,h]])=>{Object.assign(cache[k].style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})})
 for(let d of sides)cache['side'+d].setAttribute('aria-label','Выбрать — '+names[wrap(i+d)])
 for(const a of [cache.open,cache.crest]){a.href=factions[i].link;a.setAttribute('aria-label','Открыть досье — '+names[i])}
 cache.motion.setAttribute('aria-pressed',moving);cache.sound.setAttribute('aria-pressed',sounding)
 for(let k=0;k<visible;k++){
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
 i=next;$('#now').textContent=names[i];keepNearby(i);r=lightMap(i)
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
 if(t-last<30&&!slide&&!press&&!leaving&&moving&&!aim[2]){schedule();return}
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
 const k=1-smooth(.018,.32,Math.abs(pos-Math.round(pos)))
 pt=pt.map((n,j)=>n+(aim[j]-n)*.18)
 ringFrame(c,view.g,faces,pos,time,hot,pt[0]*pt[2])
 if(!r&&faces[i])r=lightMap(i)
 if(moving&&r)effects(c,view,r,time,...pt,k)
 if(moving)introShine(c,view,time)
 if(leaving)exitFrame(c,W,H,leaving.id,clamp((t-leaving.start)/322,0,1),view)
 if(moving||leaving)schedule()
}
function point(e){const b=el.getBoundingClientRect(),x=(e.clientX-b.left-view.x)/(view.D*.483),y=(e.clientY-b.top-view.y)/(view.D*.44)
 aim=[clamp(x,-1,1),clamp(y,-1,1),x*x+y*y<1.34?1:0]}
function listen(){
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
 document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return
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
  faces[j]=image
  if(view)schedule()
 }).finally(()=>pending.delete(j))
 pending.set(j,task)
 return task
}
function keepNearby(center){
 if(retained.size===count)return
 const next=nearby(center,buffer)
 for(const j of retained)if(!next.has(j)){
  delete faces[j];delete reflections[j]
 }
 retained=next
 for(const j of retained)if(!faces[j])loadFace(j).catch(()=>{})
}
function lightMap(j){
 if(!faces[j])return null
 if(reflections[j]===undefined){
  try{reflections[j]=relief(faces[j],make)}catch{reflections[j]=null}
 }
 return reflections[j]
}
function fallback(error){
 console.error('Ошибка загрузки карусели',error)
 cancelAnimationFrame(raf);raf=0;view=null
 el.hidden=true;$('#backup').hidden=false
}
async function start(){
 buildBackup(i)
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
 r=lightMap(i);$('#now').textContent=names[i]
 el.hidden=false;resize();listen();$('#backup').hidden=true
}
start().catch(fallback)
})();
