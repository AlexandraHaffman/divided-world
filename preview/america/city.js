'use strict';
const go=document.getElementById('go'),reset=document.getElementById('reset'),pause=document.getElementById('pause');
const T=THREE,pi=Math.PI,S=Math.sin,C=Math.cos,V=(...a)=>new T.Vector3(...a),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,150),renderer=new T.WebGLRenderer({antialias:true,alpha:true}),world=new T.Group();
document.querySelector('main').append(renderer.domElement);scene.add(world);camera.position.set(0,0,50);
let seed=1789,R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
// Keep the procedural city seed independent of the backdrop.
seed=1058631485;
function rng(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
const ran=rng(6184),grit=Float32Array.from({length:65536},ran);
function noise(x,y){
let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;
u*=u*(3-2*u);v*=v*(3-2*v);
let i=(a&255),j=(a+1)&255,k=(b&255)*256,l=((b+1)&255)*256;
return (grit[i+k]*(1-u)+grit[j+k]*u)*(1-v)+(grit[i+l]*(1-u)+grit[j+l]*u)*v}
function finish(){
let bytes=new Uint8Array(512*512*4);
for(let y=0;y<512;y++)for(let x=0;x<512;x++){
 let i=(x+y*512)*4,t=ran()-.5;
 bytes[i]=Math.max(0,Math.min(255,60+102*noise(x/51,y/38)+54*noise(x/9,y/9)+127*t));
 bytes[i+1]=Math.min(255,25+145*noise(x/77,y/1.1)+62*noise(x/18,y/5)+62*t);
 let a=x%128,b=y%64;
 bytes[i+2]=a<2||b<2?19:a<4||b<4?228:94+64*noise(x>>7,y>>6)+t*18;bytes[i+3]=255}
let map=new T.DataTexture(bytes,512,512);map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;return map}

const mat=new T.ShaderMaterial({uniforms:{hour:{value:0},surfaces:{value:finish()}},vertexShader:`
uniform mat4 invCity,sunVP,roofVP;
varying vec3 sunPos,roofPos;varying vec3 facing;
attribute vec3 tint;attribute vec2 pane;varying vec3 surf; varying vec3 loc; varying vec3 col;varying vec2 p;
void main(){loc=position;
vec4 cityPosition=invCity*modelMatrix*vec4(position,1.);
vec3 localN=normalize(mat3(invCity)*mat3(modelMatrix)*normal);
sunPos=(sunVP*vec4(cityPosition.xyz+localN*.013,1.)).xyz*.5+.5;
roofPos=(roofVP*vec4(cityPosition.xyz+localN*.016,1.)).xyz*.5+.5;
facing=normalize(normalMatrix*normal);

vec3 side=abs(normal);
surf=vec3(side.y>.64?position.xz:(side.x>side.z?position.zy:position.xy),step(.49,tint.g*2.)*step(tint.r,.11)+2.*step(1.05,tint.r));
vec3 n=normalize(normalMatrix*normal);
float key=max(dot(localN,normalize(vec3(-.76,1.,.48))),0.);
float rim=max(dot(n,normalize(vec3(.84,.24,-.26))),0.);
float refl=pow(abs(dot(n,normalize(vec3(.58,.14,.81)))),22.);
float shine=pow(abs(dot(n,normalize(vec3(-.26,.08,.98)))),52.);
float glass=step(.49,tint.g*2.)*step(tint.r,.11);
float plaza=smoothstep(.1,.55,loc.y)*exp(-abs(loc.y-.46)*2.1);
float edgeLight=exp(-abs(loc.y-1.94)*3.)+.66*exp(-abs(loc.y-7.92)*3.);
col=tint*(vec3(.28,.325,.41)+key*vec3(.96,.93,.87)+rim*vec3(.45,.74,1.))+
(vec3(.19,.32,.5)*refl+vec3(.41,.34,.23)*shine)*(.19+.71*glass)+
(.11+.13*abs(n.y))*(plaza+edgeLight)*vec3(1.,.51,.19);
col+=glass*vec3(.023,.11,.21)*(.35+.5*sin(loc.y*1.52+loc.x*2.7));
if(tint.r>1.)col=tint;p=pane;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec3 sunPos,roofPos;varying vec3 facing;
uniform sampler2D sunD,roofD;
uniform float span;
float readShade(sampler2D plane,vec3 p,vec2 offset,float fade){
 float d=p.z-texture2D(plane,p.xy+offset).r;
 return smoothstep(.00048,.0011,d)*exp(-max(0.,d)*fade);}
float sunOcclusion(){
 float b=span*1.12;
 float v=readShade(sunD,sunPos,vec2(0.),0.);
 v+=readShade(sunD,sunPos,vec2(-.76,.39)*b,0.);
 v+=readShade(sunD,sunPos,vec2(.39,.76)*b,0.);
 v+=readShade(sunD,sunPos,vec2(.76,-.39)*b,0.);
 v+=readShade(sunD,sunPos,vec2(-.39,-.76)*b,0.);
 return .2*v;}
float shelter(){
 float v=0.;
 v+=readShade(roofD,roofPos,vec2(.0031,-.0012),11.);
 v+=readShade(roofD,roofPos,vec2(-.0012,-.0031),11.);
 v+=readShade(roofD,roofPos,vec2(-.0031,.0012),11.);
 v+=readShade(roofD,roofPos,vec2(.0012,.0031),11.);
 return .25*v;}
uniform float hour; uniform sampler2D surfaces;varying vec3 surf; varying vec3 loc; varying vec3 col;varying vec2 p;void main(){vec3 c=col;
vec3 tx=texture2D(surfaces,surf.xy*1.43).rgb;
vec3 fine=texture2D(surfaces,surf.xy*4.15).rgb;
float wear=.61*(tx.r-.5)+.41*(fine.g-.5)+.26*(fine.r-.5);
float plate=loc.y<-.29?.73:.33;
float finish=1.+wear+plate*(tx.b-.5);
if(surf.z<.5)c*=finish*.94;
else if(surf.z<1.5)c*=.98+.17*(tx.g-.5);
if(loc.y<-.33)c*=.91+.14*tx.r;

float darkening=sunOcclusion(), cover=shelter();
float litPart=1.-darkening;
float grazing=pow(1.-clamp(abs(facing.z),.0,1.),3.);
if(surf.z<1.5){
 float glass=step(.51,surf.z);
 float brushed=smoothstep(.285,.55,col.b)*(1.-glass);
 float rough=clamp(.65+.38*(fine.r-.5)-.28*brushed-.43*glass,.09,.96);
 vec3 panel=texture2D(surfaces,surf.xy*vec2(.94,.49)).rgb;
 float cut=(panel.b-.5)*.39;
 float fleck=(fine.g-.5)*.25+(tx.g-.5)*.19;
 c*=1.+brushed*fleck+(1.-glass)*cut;
 vec3 diffuse=c*(vec3(.395,.455,.55)*darkening+vec3(1.09,1.02,.92)*litPart);
 float skySlide=.5+.5*sin(loc.y*1.52+facing.x*7.+.32*panel.r);
 vec3 spec=vec3(.23,.395,.52)*(grazing+.32*skySlide)*(1.-rough);
 float glint=pow(max(0.,dot(facing,normalize(vec3(-.39,.12,.91)))),mix(90.,11.,rough));
 spec+=vec3(.47,.415,.34)*glint*(1.-rough)*litPart;
 c=(diffuse+spec*(.48+.52*litPart))*(1.-.43*cover);
 c*=mix(vec3(1.),vec3(.59,.65,.71),smoothstep(-.16,.45,loc.y));
 if(loc.y<-.3)c+=vec3(.079,.086,.099)*(.56+panel.r)+vec3(.073,.043,.018)*exp(-abs(loc.y+1.18)*3.2);
}
if(p.x>=0.){vec2 a=fract(p);float r=fract(52.982*fract(dot(floor(p),vec2(.06711056,.00583715))));vec2 b=min(a,1.-a);
float q=smoothstep(.08,.2,b.x)*smoothstep(.15,.26,b.y);
q=mix(q,.345,smoothstep(.52,1.52,max(fwidth(p.x),fwidth(p.y))));
float band=fract(52.982*fract(dot(floor(p*vec2(.26,.65)),vec2(.06711056,.00583715))));
r=.78*r+.22*band;
float occupancy=smoothstep(.35,.91,sin(hour*(.27+.11*band)+floor(p.x)*2.5+floor(p.y)*.71));
r+=.062*(occupancy-.42);
float reflection=exp(-abs(loc.y-2.65-.48*sin(hour*.32+loc.x)) * 4.8)*pow(max(0.,cos(loc.x*2.7-hour*.92)),9.);
c+=vec3(.11,.155,.19)*reflection;
c*=.49+.46*r;c+=vec3(.021,.017,.011)*(tx.r-.5);c+=q*(r>.752?vec3(1.,.66,.29)*(r-.54)*2.63:r>.65?vec3(.10,.24,.36):vec3(.023,.055,.1));}
float ground=clamp(1.-loc.y*.85,0.,1.)*step(0.,loc.y);
if(surf.z<.5)c*=1.-ground*.21;
float lamp=smoothstep(.04,.31,loc.y)*exp(-abs(loc.y-.28)*3.)+exp(-abs(loc.y-1.96)*4.)+.7*exp(-abs(loc.y-7.98)*3.);
c+=vec3(.214,.121,.046)*(.95-.51*cover)*lamp*(.57+.43*cos(loc.x*12.));
gl_FragColor=vec4(c,1.);}`,side:T.DoubleSide});
const metal=0x8e9ba8,edge=0xdce5eb,steel=0x50627a,dark=0x18283c,gold=0xd1ad71,lit=0x1ffc779,blue=0x168daff;
let pos=[],norm=[],colors=[],uv=[],idx=[],parts=[];
function quad(a,b,c,d,h,u=0,v=0){
let i=pos.length/3,m=b.clone().sub(a).cross(d.clone().sub(a)).normalize(),t=h>0xffffff?1.12:(h>>16)/255;
for(let pt of [a,b,c,d]){pos.push(...pt.toArray());norm.push(m.x,m.y,m.z);colors.push(t,((h>>8)&255)/255,(h&255)/255)}
idx.push(i,i+1,i+2,i,i+2,i+3);let r=u?Math.floor(R()*120):-1;uv.push(r,0,r+u,0,r+u,v,r,v)}
function flush(dx=0,dy=0,dz=0){
let g=new T.BufferGeometry();for(let [k,x,size] of [['position',pos,3],['normal',norm,3],['tint',colors,3],['pane',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(x,size));g.setIndex(idx);let o=new T.Mesh(g,mat);world.add(o);parts.push([o,dx,dy,dz]);pos=[];norm=[];colors=[];uv=[];idx=[];return o}
function prism(x,y,z,r,h,t,n,color,angle=0,win=false){
let at=(i,b)=>V(x+S(angle+i*2*pi/n)*(b?t:r),y+b*h,z+C(angle+i*2*pi/n)*(b?t:r));
for(let i=0;i<n;i++){let a=at(i,0),b=at(i+1,0),c=at(i+1,1),d=at(i,1);quad(a,b,c,d,color,win?Math.max(1,Math.round(a.distanceTo(b)*17)):0,Math.ceil(h*19));quad(d,c,V(x,y+h,z),V(x,y+h,z),color);quad(b,a,V(x,y,z),V(x,y,z),dark)}}
function box(x,y,z,w,h,d,color,win=false,ang=0){
let pt=(a,b,l)=>V(x+a*w*C(ang)/2+l*d*S(ang)/2,y+h*b,z+l*d*C(ang)/2-a*w*S(ang)/2);
let low=[pt(-1,0,1),pt(1,0,1),pt(1,0,-1),pt(-1,0,-1)],hi=low.map(p=>p.clone().add(V(0,h,0)));
for(let i=0;i<4;i++){let j=(i+1)%4;quad(low[i],low[j],hi[j],hi[i],color,win?Math.ceil((i%2?d:w)*19):0,Math.ceil(h*20))}
quad(...hi,win?steel:color);quad(...low.reverse(),dark)}
function rod(a,b,w,c){let m=b.clone().sub(a).normalize(),u=m.clone().cross(Math.abs(m.y)>.9?V(0,0,1):V(0,1,0)).multiplyScalar(w/2),v=m.clone().cross(u);let ps=[u,v,u.clone().negate(),v.clone().negate()];for(let i=0;i<4;i++){let j=(i+1)%4;quad(a.clone().add(ps[i]),a.clone().add(ps[j]),b.clone().add(ps[j]),b.clone().add(ps[i]),c)}}
function ring(r,y,w,h,c,n=64){
for(let i=0;i<n;i++){let a=2*pi*i/n;box(S(a)*r,y,C(a)*r,2*r*Math.tan(pi/n)+.002,h,w,c,false,a)}}
// Service decks, metro viaduct and recessed amber galleries
const amber=0x1ff8915;
prism(0,-.46,0,4.14,.42,4.28,64,steel,0,true);
prism(0,-.04,0,4.28,.05,4.28,64,dark);
ring(4.23,-.14,.105,.08,edge);ring(4.27,-.06,.06,.025,lit);
prism(0,-1.23,0,3.54,.8,3.54,48,0x112339,0,true);
prism(0,-1.38,0,3.94,.18,4.21,64,steel);
ring(4.17,-1.24,.088,.045,edge);ring(4.1,-1.31,.044,.023,0x66ceff);
prism(0,-2.36,0,2.52,1,2.52,48,0x51260e);
prism(0,-2.53,0,3.25,.18,3.5,48,steel);
ring(3.43,-2.39,.09,.028,amber);
prism(0,-2.89,0,1.92,.36,2.56,32,dark,0,true);
prism(0,-3.04,0,1.68,.16,2.02,32,metal);
ring(1.86,-2.96,.07,.032,amber);
prism(0,-3.21,0,.92,.17,1.42,32,0xad5716);
for(let i=0;i<24;i++){
 const a=pi*i/12,P=(r,y,b=0)=>V(r*S(a+b),y,r*C(a+b));
 function panel(r,y,w,h,d,c,b=0){let p=P(r,y,b);box(p.x,y,p.z,w,h,d,c,false,a+b)}
 panel(3.6,-1.2,.12,.76,.14,metal);
 panel(3.63,-.69,.74,.043,.063,0xa0efff);
 panel(3.68,-1.17,.82,.11,.29,steel);
 if(i%2===1){
 panel(4.08,-1.23,.118,.79,.18,metal);
 panel(4.18,-.97,.044,.37,.025,0x75bcef);
 rod(P(4.06,-.93),P(4.09,-.45,.085),.085,edge)
 }
 panel(2.56,-2.34,.59,.9,.09,0x6a310c);
 for(let n=-2;n<=2;n++)panel(2.63,-2.28,.045,.78,.024,n%2?amber:gold,n*.041);
 let p=P(2.96,-2.35);
 for(let [y,r,h,c] of [[-2.35,.245,.14,steel],[-2.21,.161,.614,0xd66a12],[-1.60,.237,.19,metal]]){
 prism(p.x,y,p.z,r,h,r,10,c)}
 for(let y of [-2.2,-2.12,-1.72,-1.63])prism(p.x,y,p.z,.176,.031,.176,10,amber);
 panel(3.12,-2.13,.052,.44,.03,lit);
 if(i%2===1){
 panel(3.44,-2.36,.16,1.02,.16,steel);
 for(let j of [-1,1])rod(P(3.43,-2.31),P(3.86,-1.37,j*.108),.126,metal);
 panel(3.54,-2.29,.047,.55,.033,gold)
 }
 rod(P(2,-2.91),P(3.22,-2.51),.132,metal);
 panel(2.46,-2.71,.39,.052,.08,amber)
}
flush(0,-1.69);
function tree(x,y,z){let h=.08+R()*.14;box(x,y,z,.014,h,.014,steel);prism(x,y+h*.32,z,.055,h,.01,5,R()<.5?0x527548:0x7d9852)}
function sails(x,y,z){
for(let side of [-1,1]){
const N=24,L=40,H=side<0?4.72:5.38;
function point(i,j,u=0){
let f=i/L,a=2*pi*j/N,b=.31*S(f*3.8)-.32,rx=(.335-.115*f+.047*S(5*f))*(1-.45*f**6),rz=(.57-.295*f+.072*S(6*f))*(1-.45*f**6);
let dx=S(a)*(rx+u),dz=C(a)*(rz+u);
return V(x+side*(.316+.128*f+.047*S(7*f))+.174*f+dx*C(b)+dz*S(b),
y+H*f+f**4*(side*.43*S(a)-.17*C(a)),z+dz*C(b)-dx*S(b)-side*.11*f)}
for(let i=0;i<L;i++)for(let j=0;j<N;j++){
let l=point(i,j),r=point(i,j+1),t=point(i+1,j+1),p=point(i+1,j);
let h=(i%8===0||i==L-1)?0x577a98:(j%6==0?0x0c2438:0x103953);
quad(l,r,t,p,h);
if(j%3==0 && i<34)rod(l,p,.012,0x62829c);
if((i*17+j*31)%13<3)rod(l.clone().lerp(p,.71),r.clone().lerp(t,.71),.017,0x9bb7c8);
if(i%3==0||i>L-4)rod(p,t,i==L-1?.031:.011,i==L-1?0x84bdeb:0x83aabc);
if(j%6==0||j==3||j==21)rod(l,p,j%6?.02:.047,j%6?0x6fa5d1:edge);
if(i===L-1)quad(p,t,point(L,12),point(L,12),0x172b42);
if((i*3+j*13)%17<4)rod(l.clone().lerp(p,.37),r.clone().lerp(t,.37),.012,0x93dfff)}
for(let i=0;i<L;i++){let j=side===1?6:18;rod(point(i,j,.022),point(i+1,j,.022),.041,0xc0eaff)}
}
for(let h of [1.32,2.77,3.54]){
box(x+.09,y+h,z,.69,.131,.28,0x36668a,true);box(x+.09,y+h,z,.73,.021,.3,0x90dfff)}
}
function spire(x,y,z){
let n=16,base=.633;
for(let i=0;i<5;i++){
let r=base-.053*i,h=[1.19,1.02,.92,.66,.43][i];
prism(x,y,z,r,h,r-.024,n,0x294058,pi/n,true);
for(let j=0;j<n;j++){
let a=(j+.5)*pi/8,pt=(d,b)=>V(x+d*S(a),y+b,z+d*C(a));
rod(pt(r,0),pt(r-.023,h+.068),j%2?.037:.062,j%2?gold:edge);
if(j%2===0){let a1=a-.18,a2=a+.18;for(let b of [a1,a2])rod(V(x+r*S(b),y+.08,z+r*C(b)),pt(r-.016,.65*h),.021,metal)}
}
prism(x,y+h-.064,z,r+.028,.056,r+.024,16,metal,pi/n);
prism(x,y+h-.091,z,r+.01,.018,r+.01,16,lit,pi/n);y+=h}
for(let j=0;j<6;j++){
let r=.403-.052*j;
prism(x,y,z,r,.165,r-.064,16,0xa7b0b4);
for(let i=0;i<12;i++){
let a=pi*i/6,P=(ang,b)=>V(x+(r-.061*b+.005)*S(ang),y+b*.16,z+(r-.061*b+.005)*C(ang));
quad(P(a-.187,.1),P(a+.187,.1),P(a,.91),P(a,.91),0x192737);
rod(P(a-.19,.1),P(a,.97),.017,lit);rod(P(a+.19,.1),P(a,.97),.017,lit)}
y+=.138}
prism(x,y,z,.079,.76,.001,8,edge)}

const districts=Array(8).fill(0);
function block(x,y,z,w,h,d){
let type=Math.floor(R()*8),roof=y+h;
if(type===4&&x>-.92&&x<.92&&y>1)type=h>1.16?0:3;
districts[type]++;
const stone=[0x8a7863,0x697077,0xb7a58d,0x646363,0x665c56,0x52667c][Math.floor(R()*6)];
let face=[0x343e48,0x183856,0x272d39,0x56493d,0x496074,0x1c3045,0x454954,0x454340][type];
let trim=R()<.33?0xb59566:0x96a3ac,cap=.034,slab=(Y,W,D,c)=>box(x,Y,z,W,cap,D,c);
box(x,y,z,w+.023,.052,d+.02,dark);
if(type===0){
 for(let i=0;i<3;i++){let level=y+[0,.58,.84][i]*h,H=[.58,.26,.16][i]*h;
 box(x,level,z,w*(1-.18*i),H,d*(1-.18*i),face,true);
 slab(level+H-.025,w*(1.04-.18*i),d*(1.04-.18*i),stone)}
 box(x,roof+.01,z,w*.41,.087,d*.43,stone,true);
 if(h>.77)prism(x,roof+.093,z,.023,.24,.003,5,trim)
}else if(type===1){
 let r=Math.min(w,d)*.52;prism(x,y,z,r,h,r*.89,9,face,.1,true);
 for(let i of [.37,.76,.98])prism(x,y+h*i,z,r*(1.05-.1*i),.02,r*(1.05-.1*i),9,trim,.1);
 prism(x,roof,z,r*.73,.064,r*.69,9,steel);
 prism(x,roof+.065,z,r*.66,.019,r*.66,9,0x486541);
 for(let a of [-1,1])prism(x+r*.36*a,roof+.079,z,.037,.087,.014,5,0x79935d)
}else if(type===2){
 for(let j of [-1,1]){let X=x+j*w*.24,H=j>0?h:h*.68;
 box(X,y,z,w*.45,H,d,face,true);box(X,y+H,z,w*.47,.029,d+.014,stone);
 box(X+j*w*.194,y,z+d*.5,.021,H,.023,trim)}
 box(x,y+h*.45,z,w*.46,.094,d*.82,steel,true);
 box(x-w*.24,y+h*.68+.026,z,w*.38,.026,d*.84,0x537742);
 prism(x-w*.26,y+h*.68+.047,z,.05,.118,.023,6,0x77a35c);
 box(x+w*.24,roof+.03,z,w*.31,.078,d*.5,dark,true)
}else if(type===3){
 box(x,y,z,w,h,d,face,true);let n=Math.min(8,Math.ceil(h/.16));
 for(let j=1;j<=n;j++)slab(y+j*h/n-.025,w+.041,d+.046,stone);
 box(x-w*.25,roof,z,w*.41,.04,d*.65,0x52684b);if(h>.59)tree(x-w*.25,roof+.03,z)
}else if(type===4){
 box(x,y,z,w,h,d,face,true);let a=w*.55,b=d*.55;
 for(let sign of [-1,1]){
 let A=V(x-a,roof,z+b*sign),B=V(x+a,roof,z+b*sign),D=V(x+a,roof+.162,z-b*sign),E=V(x-a,roof+.162,z-b*sign);
 if(sign===1)quad(A,B,D,E,0x627c88);
 box(x+sign*w*.46,y,z,.034,h+.09,d+.01,stone)}
 box(x,roof+.14,z-b,w+.03,.02,.03,trim);
 for(let m of [-1,0,1])rod(V(x+a*m,roof+.004,z+b),V(x+a*m,roof+.167,z-b),.017,trim);
 for(let k=1;k<=3;k++)box(x,roof+.04*k,z+b*(1-.5*k),w,.012,.014,steel);
 for(let k of [-1,1]){let A=V(x+k*a,roof,z+b),B=V(x+k*a,roof,z-b),D=V(x+k*a,roof+.16,z-b);quad(A,B,D,D,stone)}
}else if(type===5){
 prism(x,y,z,w*.63,h,w*.47,5,face,.36,true);
 for(let j=0;j<5;j++){let a=.36+2*pi*j/5;rod(V(x+w*.63*S(a),y,z+w*.63*C(a)),V(x+w*.47*S(a),roof+.055,z+w*.47*C(a)),.03,trim)}
 prism(x,roof,z,w*.47,h*.105,w*.19,5,stone,.36)
}else if(type===6){
 box(x,y,z,w,h,d,face,true);for(let i of [-1,1])box(x+i*w*.41,y,z,.048,h+.059,d+.046,stone);
 slab(roof-.06,w+.008,d+.018,gold);box(x,roof,z,w*.77,.062,d*.8,steel);
 for(let i=0;i<2;i++)prism(x+w*(i-.5)*.37,roof+.06,z,.044,.11,.044,6,stone)
}else{
 box(x,y,z,w,h,d,face,true);box(x+w*.26,y,z+d*.16,w*.41,h*1.12,d*.73,stone);
 for(let j of [-1,0,1])box(x+w*(j*.16-.17),y,z+d*.51,.014,h,.025,trim);
 slab(roof-.03,w+.028,d+.028,metal);box(x-w*.18,roof,z,w*.42,.067,d*.5,dark);
 if(h>.7)prism(x-w*.18,roof+.05,z,.012,.27,.005,5,edge)
}
}

const transitLevels=[5.55,6.83];
function building(x,y,z,w,h,d,hero=0){
if(!hero)return block(x,y,z,w,h,d);if(hero===1)return sails(x,y,z);if(hero===3)return spire(x,y,z);let stages=hero?hero==1?[.43,.25,.13,.09,.055]:hero==3?[.56,.12,.08]:[.22,.47,.12,.065]:[.81,.16],level=y;
for(let [i,f] of stages.entries()){
if(hero==1)x+=.066;let a=w*(1-i*.14),b=d*(1-i*.14),l=h*f;
// The tower shell is built around two continuous bores, including the rear portals.
const station=hero===2&&i===1;
if(station){
 const wall=(a-.406)/2;
 for(const d of [-1,1])box(x+d*(.203+wall/2),level,z,wall,l,b,0x223650,true);
 let floor=level;
 for(const trackY of transitLevels){
  const bottom=trackY-.115,top=trackY+.323;
  box(x,floor,z,.406,bottom-floor,b,0x223650,true);
  box(x,bottom,z,.41,.026,b+.14,steel);
  box(x,top-.027,z,.41,.027,b+.14,dark);
  for(const d of [-1,1]){
   box(x+d*.194,bottom,z,.02,top-bottom,b,0x071325);
   box(x+d*.18,trackY+.204,z,.016,.018,b,0x17edaff);
   const face=z+d*(b/2+.059);
   box(x,bottom-.053,face,.555,.057,.218,metal);
   box(x,top,face,.55,.051,.157,gold);
   box(x,top-.029,face,.432,.026,.162,0x186edff);
   for(const j of [-1,1]){
    box(x+j*.223,bottom,face,.052,top-bottom,.129,metal);
    box(x+j*.193,bottom+.025,face+d*.067,.014,.366,.022,lit);
    rod(V(x+j*.178,top-.113,face),V(x+j*.11,top-.029,face),.028,edge);
    box(x+j*.262,bottom+.051,face+d*.066,.025,.048,.015,0x1ffaa30)
   }
  }
  floor=top
 }
 box(x,floor,z,.406,level+l-floor,b,0x223650,true);
}else
box(x,level,z,a,l,b,hero?0x223650:[0x344962,0x444854,0x25344b,0x233349][Math.floor(R()*4)],true);
if(hero==2){
for(let dir=0;dir<4;dir++){
let A=dir*pi/2,L=dir%2?b:a,D=dir%2?a:b;
for(let j of [-1,1])for(let n=0;n<3;n++){
let side=L*j*(.26+.032*n),X=x+C(A)*side+S(A)*(D*.5+.035),Z=z-S(A)*side+C(A)*(D*.5+.035);
box(X,level,Z,.024,l+.067*n,.094,n===2?gold:edge,false,A)}
for(let j of [-1,1]){
if(station&&dir%2===0)continue;
let pos=(side,h)=>V(x+C(A)*L*side+S(A)*(D*.5+.066),level+h,z-S(A)*L*side+C(A)*(D*.5+.066));
rod(pos(.22*j,.02),pos(.16*j,.27*l),.033,gold);
rod(pos(.16*j,.27*l),pos(0,.35*l),.031,metal)}
}
for(let dir=0;dir<4;dir++){let A=dir*pi/2,L=dir%2?b:a,D=dir%2?a:b;
for(let side of [-1,1]){
let X=x+S(A)*(D*.5+.018)+side*C(A)*L*.378,Z=z+C(A)*(D*.5+.018)-side*S(A)*L*.378;
box(X,level,Z,.072,l+.09,.08,metal,false,A);
box(X+S(A)*.045,level+l*.08,Z+C(A)*.045,.019,l*.90,.014,lit,false,A);
prism(X,level+l+.09,Z,.052,.19,.004,4,gold,A)}
for(let k=0;k<3;k++)box(x+S(A)*D*.51,level+l-.11-.045*k,z+C(A)*D*.51,L*.67,.016,.045,gold,false,A)
}}
let cnt=hero?8:2;
for(let j=0;j<=cnt;j++){
let p=j/cnt-.5,rr=hero?(j%2?.022:.046):.014;
for(let s of [-1,1]){
if(!station||Math.abs(p*a)>.23)box(x+p*a,level,z+s*b/2,rr,l+.024,rr*1.6,j%2?steel:metal);
box(x+s*a/2,level,z+p*b,rr*1.6,l+.024,rr,j%2?steel:metal);
if(hero&&j%2==0&&(!station||Math.abs(p*a)>.23))box(x+p*a,level+l*.72,z+s*(b/2+rr*.84),.009,l*.28,.01,lit)}}
level+=l;box(x,level-.038,z,a+.04,.04,b+.04,hero?edge:metal);
if(hero){box(x,level-.067,z,a+.018,.019,b+.018,lit);for(let j of [-1,1])for(let k of [-1,1])prism(x+j*a*.49,level,z+k*b*.49,.048,.22,.002,4,gold)}
}
if(hero==3){for(let j=0;j<6;j++){let r=w*(.46-.057*j);prism(x,level,z,r,.19,r-.08,12,metal);prism(x,level+.03,z,r+.002,.036,r-.024,12,steel);for(let n=0;n<12;n++){let a=pi*n/6;rod(V(x+r*S(a),level,z+r*C(a)),V(x+(r-.075)*S(a),level+.18,z+(r-.075)*C(a)),.026,gold)};level+=.16}}
else if(hero==2){for(let j=0;j<3;j++){let r=w*(.29-j*.07);prism(x,level,z,r,.24,r-.045,8,metal,pi/8,true);level+=.22}}
else box(x,level,z,w*.45,.09,d*.4,steel);
if(hero||R()<.28)prism(x,level,z,hero?.06:.014,hero==1?.48:hero?.84:.25,.002,6,edge)}
for(let j of [-1,0,1]){
let xx=j*1.92,zz=j?0:-.61;
for(let k=0;k<4;k++){
let y=[.02,.52,1.17,1.83][k],dx=j*2.24,dy=[-.62,.53,1.64,2.68][k];
if(k==0){
for(let i=-11;i<=11;i++)for(let m=-11;m<=11;m++){
let x=i*.346,z=m*.346,r=Math.hypot(x,z);
if(r>3.96||Math.sign(x)*(Math.abs(x)>1.05?1:0)!=j)continue;
box(x,y-.092,z,.344,.094,.344,0x354352);
if((Math.abs(x-xx)<1.07&&Math.abs(z-zz)<1.07)||j===0&&z>.78)continue;
if(z>1.3&&x<0&&Math.hypot((x+1.85)/1.44,(z-2.54)/1.153)<1.08)continue;
if(z>1.55&&x>0&&(Math.abs(x-1.89)<.98||x>2.66&&z<2.39))continue;
if(Math.hypot(Math.abs(x)-2.85,z+1.52)<.36)continue;
if(z>2.9&&Math.abs(x)<2.79)continue;
if(R()>.935){for(let t=0;t<3;t++)tree(x+R()*.22-.11,y,z+R()*.22-.11);continue}
let h=.22+(.31+.69*R()**1.6)*(4.35-r)*1.06;
if(z>1.32)h*=.71;
if(Math.abs(x)>2.79&&z<1.26)h+=R()*.54;
if(j===0&&z<-.7)h*=.88;
block(x,y,z,.221+.088*R(),h,.205+.102*R())}
for(let i=0;i<120;i++){let a=i*pi/60,x=4.08*S(a),z=4.08*C(a);if(Math.sign(x)*(Math.abs(x)>1.05?1:0)!=j)continue;box(x,y-.09,z,.216,.1,.35,dark,false,a);if(i%3)tree(x,y,z);else box(x,y,z,.026,.1,.026,lit)}
}
let w=2.06-.18*k;
if(k===1||k===2)for(let sign of [-1,1])for(let n of [-1,0,1]){
 let x=xx+sign*w*.501,z=zz+n*w*.185;
 box(x,y-.11,z,.34,.105,w*.2,steel);
 block(x,y,z,.196,.16+.217*Math.abs(S(x*71+z*48)),.244)}
if(k>0)for(let a of [-1,1])for(let n=-2;n<=2;n++){
let x=xx+n*w*.159,z=zz+a*w*.533;
box(x,y-.112,z,w*.161,.111,.27,steel);
if(k<3&&n%2===0){tree(x,y,z);continue}
block(x,y,z,.169+R()*.068,k===3?.37+R()**1.6*1.28:.17+R()*.274,.161+.052*R())}
box(xx,y-.19,zz,w,.19,w,dark,true);box(xx,y-.055,zz,w+.06,.055,w+.06,metal);box(xx,y-.09,zz,w+.018,.023,w+.018,lit);
if(k>0){for(let s of [-1,1])for(let a of [-1,1]){let x=xx+s*w*.56,z=zz+a*w*.53;box(x,y-.15,z,.48,.15,.45,steel);building(x,y,z,.35,k===3?.52+R()*.9:.22+R()*.263,.36);tree(x+.18,y,z)}}
if(k===1||k===2){
 for(let q=0;q<7;q++)for(let sign of [-1,1]){let x=xx+(q-3)*w*.116;
 prism(x,y+.045,zz+sign*w*.45,.041,.14,.012,5,0x759651)}}
if(k<3){box(xx,y,zz,w*.84,[.5,.65,.66][k],w*.84,steel,true);
for(let s of [-1,1])for(let m=-3;m<=3;m++){let x=xx+m*w*.134;box(x,y,zz+s*w*.425,.044,.51,.055,gold);tree(x,y,zz+s*w*.48)}}
else {building(xx,y,zz,j?1.03:1.29,j?(j<0?4.12:4.29):8.12,j?1.02:1.21,j+2);
for(let s of [-1,1])for(let m of [-1,1])building(xx+s*.57,y,zz+m*.53,.32,1+R()*1.42,.34)}
flush(dx,dy,j?.18:-.14).userData.slot=k===0?0:k===3?(j?2:1):6}
}
const moving=[],screens=[],pictures=['broadcast.webp','editions.webp'].map(url=>{let i=new Image;i.src=url;return i});
function detached(){let obj=flush();parts.pop();return obj}
function screen(w,h,x,y,z,ang=0,rx=0,W=512,H=512){
 let c=document.createElement('canvas');c.width=W;c.height=H;
 let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;
 let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx}));world.add(o);o.position.set(x,y,z);o.rotation.set(rx,ang,0,'YXZ');
 return {c:c.getContext('2d'),tx,o}}
function bind(a,dx,dy,dz){let p=a.position.clone();moving.push((k,t)=>a.position.copy(p).add(V(dx*k,dy*k,dz*k)))}
let mark=0;
function label(n){for(const o of world.children.slice(mark))if(o.userData.slot==null)o.userData.slot=n;mark=world.children.length}
parts[0][0].userData.slot=5;label(6);
const shift=2.24,down=-.62;
function oval(x,y,z,rx,rz,rise,thick,c,count=64){
for(let i=0;i<count;i++){let a=i*2*pi/count,b=(i+1)*2*pi/count;
let p=(t,Y,r)=>V(x+S(t)*(rx-r),y+Y,z+C(t)*(rz-r));
quad(p(a,0,0),p(b,0,0),p(b,rise,0),p(a,rise,0),c);
quad(p(a,rise,0),p(b,rise,0),p(b,rise,thick),p(a,rise,thick),c);
quad(p(b,0,thick),p(a,0,thick),p(a,rise,thick),p(b,rise,thick),c)}}
// Stadium and rail stop
{
let x=-1.85,z=2.54;
oval(x,.03,z,1.22,.91,.39,.33,0x243b52);
for(let i=0;i<5;i++)oval(x,.35+.042*i,z,.84+.065*i,.53+.065*i,.044,.069,[metal,0x145490,edge,0x234f97,metal][i]);
oval(x,.39,z,1.235,.923,.064,.08,0x287bd1);oval(x,.46,z,1.245,.936,.033,.052,edge);
oval(x,.52,z,1.21,.89,.075,.105,steel);oval(x,.598,z,1.23,.9,.025,.146,edge);
for(let i=0;i<44;i++){let a=2*pi*i/44;let p=V(x+1.24*S(a),.045,z+.93*C(a)),b=V(x+1.22*S(a+.065),.57,z+.9*C(a+.065));rod(p,b,.036,metal);rod(p.clone().add(V(0,.15,0)),b,.013,lit);
if(i%11==5||i%11==6){let X=x+1.15*S(a),Z=z+.85*C(a);box(X,.56,Z,.019,.35,.024,metal);box(X,.87,Z,.16,.054,.047,0xf3ebd8,false,a)}}
box(x,.2,z,1.71,.14,1.16,0x1d603f);
for(let i=0;i<12;i++)box(x+(i-5.5)*.117,.34,z,.117,.01,.79,i%2?0x409765:0x32804e);
for(let s of [-1,1]){box(x,.35,z+s*.389,1.4,.01,.011,edge);box(x+.696*s,.35,z,.012,.01,.78,edge);
box(x+.701*s,.35,z,.019,.078,.19,edge);for(let a of [-1,1])box(x+.581*s,.35,z+a*.215,.224,.01,.009,edge);box(x+.47*s,.35,z,.009,.01,.43,edge)}
box(x,.35,z,.01,.01,.78,edge);oval(x,.35,z,.125,.125,.013,.012,edge,24);
box(-1.85,.04,3.55,1.18,.13,.28,steel);for(let j of [-1,0,1])box(-1.85+j*.46,.17,3.51,.026,.26,.026,metal);box(-1.85,.4,3.55,1.19,.04,.32,0x638dba);box(-1.85,.402,3.72,1.17,.018,.02,lit);
flush(-shift,down,.18);
let chase=new T.Group();world.add(chase);
for(let j=0;j<14;j++){let o=new T.Mesh(new T.BoxGeometry(.091,.039,.028),new T.MeshBasicMaterial({color:0xbfeaff}));chase.add(o)}
moving.push((k,t)=>{chase.position.set(x-shift*k,.416+down*k,z+.18*k);chase.children.forEach((o,j)=>{let a=t*.63+pi*j/7;o.position.set(1.24*S(a),0,.935*C(a));o.rotation.y=a})})
}
label(4);
// Broadcast house
{
let x=1.89,z=2.53;
box(x,.02,z,1.43,1.81,.77,0x173048,true);box(x,1.83,z,1.26,.17,.65,steel,true);
box(x,2,z,.79,.33,.51,metal,true);
for(let j of [-1,1]){box(x+j*.704,.08,z,.066,1.86,.87,metal);box(x+j*.707,.28,z+.442,.016,1.58,.017,lit);prism(x+j*.31,2.29,z,.029,j>0?.55:.31,.005,7,edge)}
for(let h of [.19,.33,.515,1.75,1.85])box(x,h,z,1.47,.038,.84,h==.515||h===1.75?edge:gold);
box(x,.55,z+.41,1.334,1.2,.045,dark);
for(let i=0;i<2;i++){let X=2.9+i*.33;building(X,.03,1.98-i*.38,.44,1.26+i*.24,.44);box(X,.42,2.211-i*.38,.26,.45+i*.28,.018,0x215b93);for(let j=0;j<4;j++)box(X,.51+.083*j,2.225-i*.38,.15,.014,.01,lit)}
flush(shift,down,.18);
const main=screen(1.288,1.146,x,1.146,z+.437),side=screen(.74,1.15,x-.746,1.15,z,-pi/2,0,320,512);
const captions=[['HARPER VANCE','VOICE OF AMERICA'],['ADRIAN GILBERT','NATIONAL ADDRESS'],['SOCCER   2 : 1','SECOND HALF'],['AIR PARADE','UNITED AMERICA'],['BASKETBALL','SPORTS'],['MONORAIL','TRANSIT'],['FIGURE SKATING','SPORTS'],['IN THE COCKPIT','AVIATION'],['LAUNCH','SPACE'],['MARKETS','FINANCE']];
function program(f,times,order){
bind(f.o,shift,down,.18);
const ctx=f.c, W=ctx.canvas.width, narrow=f===side;
let last=-1,frames=[];
for(let n of order){
 let b=document.createElement('canvas');b.width=W;b.height=512;
 frames.push(b)}
let state={times,order,frame:-1};screens.push(state);
function draw(i){
 let n=order[i],b=frames[i],c=b.getContext('2d'),src=n<4?pictures[0]:pictures[1],id=n<4?n:n-4,cols=n<4?2:3;
 let w=src.width/cols,h=src.height/2,sw=narrow?w*.72:w-9;
 c.drawImage(src,(id%cols)*w+(w-sw)/2,Math.floor(id/cols)*h+4,sw,h-9,0,0,W,495);
 let g=c.createLinearGradient(0,342,0,508);g.addColorStop(0,'rgba(4,16,33,0)');g.addColorStop(.51,'rgba(4,19,37,.9)');g.addColorStop(1,'#071323');c.fillStyle=g;c.fillRect(0,342,W,170);
 c.fillStyle='#87cff5';c.fillRect(20,405,43,4);c.textAlign='left';c.fillStyle='#f8fbff';c.font='bold '+(narrow?30:37)+'px Arial';c.fillText(captions[n][0],18,450,W-36);c.font='bold 21px Arial';c.fillStyle='#9dcde8';c.fillText(captions[n][1],20,485,W-38);
 if(!narrow){c.fillStyle='#a4212f';c.fillRect(15,14,92,34);c.fillStyle='#fff';c.font='bold 21px Arial';c.fillText('LIVE',35,38)}
 c.fillStyle='rgba(0,15,34,.10)';for(let j=0;j<512;j+=5)c.fillRect(0,j,W,2);
 b.ready=true;return b
}
moving.push((k,t)=>{
 let tm=t%30,i=times.length-1;if(tm>=times[0])while(i>0&&tm<times[i])i--;
 let delta=(tm-times[i]+30)%30,step=Math.min(6,Math.floor(delta*24));
 
 if(t<.3)step=6;
 if(last===i*7+step)return;last=i*7+step;state.frame=order[i];
 if(step<6){let prev=(i+times.length-1)%times.length;ctx.drawImage(frames[prev].ready?frames[prev]:draw(prev),0,0);ctx.globalAlpha=(step+1)/7}
 ctx.drawImage(frames[i].ready?frames[i]:draw(i),0,0);ctx.globalAlpha=1;f.tx.needsUpdate=true
})}
program(main,[0,3.2,6.1,9.3,12,15.2,18.3,21,24.3,27.2],[0,1,6,5,3,7,2,8,4,9]);
program(side,[1.45,5.1,8.15,11,14,17,20,23,26,28.7],[8,4,7,2,9,5,6,3,1,4]);
}
label(3);
// Market ribbon and sky garden
{
let y=4.49;
prism(0,y,-.61,1.14,.11,1.14,32,metal);prism(0,y+.11,-.61,1.1,.19,1.1,48,dark);prism(0,y+.3,-.61,1.13,.027,1.13,48,gold);
for(let j=0;j<32;j++){let a=j*pi/16;if(Math.abs(S(a))>.4)tree(.935*S(a),y+.32,-.61+.935*C(a))}
box(0,y+.32,.215,.704,.023,.255,0x38afc5);
for(let s of [-1,1]){prism(s*.94,y+.31,-.61,.305,.065,.305,16,steel);for(let l of [-1,1])box(s*.94+l*.064,y+.38,-.61,.022,.01,.189,edge);box(s*.94,y+.38,-.61,.139,.01,.022,edge)}
flush(0,2.68,-.14);
let ticker=screen(1,1,0,y+.205,-.61,0,0,2048,64),c=ticker.c;
ticker.o.geometry=new T.CylinderGeometry(1.112,1.112,.177,72,1,true);c.fillStyle='#051a32';c.fillRect(0,0,2048,64);c.font='bold 44px Arial';
for(let j=0;j<8;j++){c.fillStyle=j%3?'#9ae6ff':'#ffc775';c.fillText(['EA  +2.14','IND  +0.57','TR  −1.24','NET  +4.02'][j%4],256*j+15,48)}
bind(ticker.o,0,2.68,-.14);moving.push((k,t)=>ticker.o.rotation.y=-t*.32)
}
label(1);
// Armoured keel, flight decks and patrol
function jet(){
let nose=V(0,0,.54),tail=V(0,.01,-.4);
for(let s of [-1,1]){
let wing=V(s*.44,0,-.262),root=V(s*.085,0,.16);
quad(nose,root,V(s*.096,.025,-.385),tail,metal);
quad(root,wing,V(s*.37,.02,-.38),V(s*.065,.028,-.26),edge);
quad(V(s*.073,.018,-.19),V(s*.157,.19,-.4),V(s*.149,.176,-.48),V(s*.084,.019,-.37),steel);
rod(V(s*.05,.01,.09),V(s*.072,.01,-.43),.085,steel);
box(s*.074,0,-.436,.046,.023,.014,0x68dfff)}
rod(V(0,.034,.025),V(0,.047,.227),.089,0x2d6395);
return detached()}
for(let s of [-1,1]){
let x=s*3.1;
box(x,-.61,.27,1.65,.16,2.38,steel);box(x,-.449,.27,1.61,.027,2.32,dark);
for(let j of [-1,1]){box(x+j*.78,-.42,.27,.024,.016,2.31,lit);for(let l=-4;l<=4;l++)box(x+j*.55,-.42,l*.225+.27,.018,.012,.135,metal)}
box(x,-.42,-.57,1.59,.47,.59,steel,true);
box(x,-.418,-.262,1.42,.384,.025,0x102033);box(x,-.053,-.24,1.41,.039,.037,lit);
for(let j of [-1,0,1])box(x+j*.697,-.414,-.226,.075,.366,.086,metal);
let deck=detached();moving.push((k,t)=>deck.position.set(s*1.69*k,-1.62*k,.1*k));
for(let j of [-1,1]){let plane=jet();plane.scale.setScalar(.78);moving.push((k,t)=>plane.position.set(x+j*.383+s*1.69*k,-.36-1.62*k,.65+.1*k))}
label(5);
let X=s*2.85,Z=-1.52;
prism(X,0,Z,.23,1.54,.114,8,steel,0,true);prism(X,1.54,Z,.029,.24,.029,6,metal);flush(shift*s,down,.18).userData.slot=6;
box(0,0,0,.54,.23,.04,metal);for(let j=-3;j<=3;j++)box(j*.071,.02,.025,.038,.19,.015,0x416986);
let radar=detached();radar.userData.slot=6;moving.push((k,t)=>{radar.position.set(X+shift*s*k,1.76+down*k,Z+.18*k);radar.rotation.y=t*1.38})}
label(6);
for(let j of [-1,0,1]){
let plane=jet();plane.scale.setScalar(.55);moving.push((k,t)=>{
let a=.54*t-1.45-Math.abs(j)*.16,r=3.82+1.66*k+j*.27;
plane.position.set(r*S(a),5.58+1.92*k+.52*S(2*a)+j*.16,r*C(a));
plane.rotation.set(-.12*C(2*a),a+pi/2,-.42,'YXZ')})}
label(6);
// Terraced central plaza
for(let s of [-1,1]){
for(let j=0;j<7;j++){
let z=1.1+j*.419,x=s*(.75+.057*C(j));box(x,.038,z,.39,.056,.41,0x263e37);tree(x,.093,z);
box(x*.646,.04,z,.028,.162,.026,metal);box(x*.646,.2,z,.046,.039,.045,lit);
if(j<3)building(x,.08,z,.333,1.98-j*.48,.345)}
for(let j=0;j<4;j++){let x=s*.252;box(x,.07,1.11+j*.13,.5,.26-j*.063,.135,metal)}
}
box(0,.026,2.77,.84,.019,2.39,dark);
for(let s of [-1,1])box(s*.373,.05,2.78,.023,.009,2.37,gold);
for(let n=0;n<3;n++){let r=.424-.052*n;prism(0,.04+n*.084,2.75,r,.083,r,16,n==2?0x2d99c8:metal)}
prism(0,.27,2.75,.128,.78,.024,5,gold);
for(let j=0;j<6;j++){let a=j*pi/3;rod(V(0,.33,2.75),V(S(a)*.26,.68,2.75+C(a)*.26),.023,lit)}
flush(0,down,-.14).userData.slot=0;
for(let s of [-1,1]){
let x=s*1.92;
for(let j=0;j<4;j++){
let h=[.02,.52,1.17,1.83][j],a=[down,.53,1.64,2.68][j];
for(let r of [-1,1]){box(x+r*.71,h-.24,0,.048,.29,1.58,gold);box(x+r*.52,h-.24,.73,.021,.3,.04,lit)}
flush(s*shift,a,.18).userData.slot=6}
let struts=new T.Group();world.add(struts);struts.userData.slot=6;
for(let z of [-.57,.57]){box(x,.03,z,.097,1,.088,steel);box(x,.03,z+.044,.026,1,.018,lit)}
struts.add(detached());moving.push((k,t)=>{struts.position.set(s*shift*k,down*k,.18*k);struts.scale.y=1.72+4.03*k})}
for(let s of [-1,1]){
for(let m=0;m<3;m++){
let x=s*(.87+m*.39);box(x,.028,.19,.3,.04,6.42-m*.51,0x243b51);
for(let n=-5;n<=5;n++)box(x,.07,n*.477,.19,.015,.037,n%2?edge:gold)}
box(s*1.98,.02,0,.63,.094,5.86,steel);
box(s*1.98,.115,0,.43,.018,5.84,dark);
for(let n=-6;n<=6;n++)box(s*1.98,.135,n*.413,.09,.017,.19,lit)}
for(let j of [-1,1]){prism(0,.01,2.1*j,.682,.071,.68,16,steel);oval(0,.08,2.1*j,.49,.49,.019,.048,gold,32)}
flush(0,-1.69);
for(let j of [-1,1]){let o=jet();o.scale.setScalar(.9);o.rotation.y=j<0?pi:0;moving.push((k,t)=>{o.position.set(0,.128-1.69*k,j*2.1);o.visible=k>.22||dock>.65})}

label(5);
let tracks=[];
function route(fn,count,len,dir,speed,posts=false){
const express=fn===skyExpress;let N=express?336:168,rails=[];
for(let [off,y,r,h] of [[0,0,.065,steel],[0,-.045,.04,dark],[-.061,.023,.011,edge],[.061,.023,.011,edge],[0,.06,.008,lit]]){
let g=new T.BufferGeometry(),pts=new Float32Array((N+1)*12),ix=[];
for(let i=0;i<N;i++)for(let j=0;j<4;j++){let a=4*i+j,b=4*i+(j+1)%4;ix.push(a,a+4,b,b,a+4,b+4)}
g.setAttribute('position',new T.BufferAttribute(pts,3));g.setIndex(ix);let mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:h&0xffffff,side:T.DoubleSide}));mesh.frustumCulled=false;world.add(mesh);rails.push([g,pts,off,y,r])}
let cars=[];for(let i=0;i<count;i++)for(let j=0;j<len;j++){
box(0,0,0,.36,.125,.139,len===7?0xe1eaff:0xc0c8ce);box(0,.044,0,.366,.058,.143,0x112e4c);box(0,.024,0,.362,.014,.144,len===7?0x1a6efff:0x358eff);
for(let s of [-1,1]){for(let k=-2;k<=2;k++)box(.059*k,.058,s*.072,.038,.03,.004,0xffdc97);box(.18*s,.026,0,.007,.024,.094,j===0?lit:0xff6644)}
if(express){box(0,.122,0,.346,.016,.129,edge);
 for(let d of [-1,1])box(0,.099,d*.073,.343,.012,.008,0x18bdeff);
 if(!j)box(.18,.062,0,.014,.04,.113,0x1deffff)}
if(len===7){box(0,.135,0,.346,.016,.143,0x1b8edff);box(0,.082,0,.324,.039,.148,0x1ffbb55)}let o=flush();parts.pop();cars.push([o,i/count,j])}
let supports=[];
if(posts)for(let i=0;i<12;i++){box(0,0,0,.034,1,.034,metal);box(0,.92,0,.075,.08,.08,gold);supports.push(flush());parts.pop()}
let old=-1,phase=R();
tracks.push((e,dt)=>{
if(old!==e){old=e;let a=[],b=[];
for(let i=0;i<=N;i++){let t=i*2*pi/N;a.push(fn(t,e));let v=fn(t+.001,e).sub(fn(t-.001,e));b.push(V(v.z,0,-v.x).normalize())}
for(let [g,pts,off,y,r] of rails){for(let i=0;i<=N;i++)for(let j=0;j<4;j++){let m=12*i+j*3,l=off+(j<2?r:-r);pts[m]=a[i].x+b[i].x*l;pts[m+1]=a[i].y+y+(j==0||j==3?r*.63:-r*.63);pts[m+2]=a[i].z+b[i].z*l}g.attributes.position.needsUpdate=true}
supports.forEach((o,i)=>{let p=fn(i*pi/6,e),b=V(p.x,0,p.z).normalize().multiplyScalar(4.09);b.y=-1.69*e;o.position.copy(b);o.scale.y=p.distanceTo(b);o.quaternion.setFromUnitVectors(V(0,1,0),p.sub(b).normalize())})}
phase+=speed*dt*dir*(express?24/expressPath.getLength():1);
for(let [o,start,j] of cars){let t=phase+start*2*pi;if(express)t-=j*.39*2*pi/expressPath.getLength();else for(let k=0;k<j;k++)t-=dir*.388/fn(t+.005,e).distanceTo(fn(t-.005,e))*.01;
let p=fn(t,e),v=fn(t+.001,e).sub(fn(t-.001,e)).normalize();o.position.copy(p);o.position.y+=.05;o.rotation.set(0,-Math.atan2(v.z,v.x),Math.asin(v.y),"YXZ")}
})}
label(6);
route((t,e)=>V(3.92*S(t),-1.05-1.69*e,3.92*C(t)),4,7,-1,.37);
route((t,e)=>V((4.32+.01*e)*S(t),.27-1.69*e,4.32*C(t)),4,4,1,.21);
label(5);
route((t,e)=>V((4.29-2.97*e)*S(t),(3.03+1.56*S(t-.28)+.29*S(2*t+.45))*(1-e)+e*3.98,(3.98-2.71*e)*C(t)-.61*e),3,5,-1,.22,false);
route((t,e)=>V((3.91-2.4*e)*S(t),(2.42-.86*S(t+.08)+.25*C(2*t))*(1-e)+e*.84,(3.64-2.2*e)*C(t)-.35*e),3,4,1,.3,false);
label(6);
// Both passes point towards the front. Each outer lobe changes level
// before entering the next bore at the back. Coordinates follow the tower trays.
let railState=-1,expressPath;
function skyExpress(t,k){
 if(k!==railState){
  railState=k;
  let points=[],rise=2.68*k;
  for(let side of [-1,1]){
   let low=transitLevels[0]+rise,high=transitLevels[1]+rise;
   let from=side<0?low:high,to=side<0?high:low;
   let cx=1.92+2.24*k,cz=-.61-.14*k;
   const add=(x,y,z)=>points.push(V(side*x,y,z));
   for(const dz of [-.98,-.49,0,.49,.98])add(0,from,cz+dz);
   add(.19,from+.02,.99);add(.78,from+.12*side,1.56);
   add(cx,from+.23*side,1.78);add(cx+1.04,from+.11*side,1.34);
   add(cx+1.49,from*.64+to*.36,.35);
   add(cx+1.33,from*.28+to*.72,-.93);
   add(cx+.62,to-.11*side,-1.81);add(cx-.34,to-.19*side,-2.14);
   add(.57,to-.09*side,-2.16-.14*k);add(.12,to,-1.93-.14*k)
  }
  expressPath=new T.CatmullRomCurve3(points,true,'centripetal');
  expressPath.arcLengthDivisions=540
 }
 return expressPath.getPointAt(((t/(2*pi))%1+1)%1)
}
route(skyExpress,4,4,1,.344);

label(1);
for(let j of [-1,1]){
route((t,e)=>V(j*(1.92+2.24*e)+1.08*S(t),4.03+j*.23+.14*C(t)+2.68*e,1.02*C(t)+.18*e),1,3,j,.51)}
label(2);
for(let k=0;k<3;k++){
let y=[.27,.85,1.52][k],d=[-.62,.53,1.64][k];
route((t,e)=>V((2.66+2.18*e)*S(t),y+d*e,1.14*C(t)),2,3,k==1?1:-1,.35);
for(let j of [-1,1]){
for(let z of [-1.14,1.14]){box(j*1.03,y-.12,z,2.06,.07,.155,steel);box(j*1.03,y-.067,z,2.06,.016,.155,gold)}
let b=flush(0,d);parts.pop();tracks.push(e=>{b.position.y=d*e;b.scale.x=1+1.06*e})}}
prism(0,-1.72,-.61,.26,6.11,.26,12,steel,0,true);
for(let sign of [-1,1]){box(sign*.375,-1.72,-.16,.045,6.14,.049,lit);for(let m=0;m<8;m++)rod(V(sign*.36,-1.7+m*.76,-.22),V(-sign*.36,-.94+m*.76,-.22),.056,metal)}for(let s of [-1,1])for(let q of [-1,1])box(s*.34,-1.72,-.61+q*.34,.06,6.14,.06,metal);flush();
const haze=[];
function cloudTexture(offset){
 let W=384,H=144,tex=new Uint8Array(W*H*4),d=new Float32Array(W*H);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let x=i/W,y=j/H,xx=x*6+offset,yy=y*2.35+offset*.32;
 let n=0,f=1;for(let l=0;l<7;l++){n+=(noise(xx*f,yy*f)-.5)/f**.8;f*=2.02}
 let h=.595-.25*noise(xx*.86,offset)-.13*noise(xx*2.2,offset+4);
 let a=Math.max(0,1-((x-.5)/.496)**2);
 let bank=1-Math.abs(y-.63)/(y>.63?.242:h+.13);
 d[j*W+i]=Math.min(1,Math.max(0,(bank*a+.82*n-.28)*1.48))*Math.min(1,a*3)*Math.min(1,Math.max(0,7*(.97-y)))*Math.min(1,y*8)}
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let q=j*W+i,alpha=d[q],above=d[Math.max(0,j-12)*W+Math.max(0,i-5)];
 let light=Math.min(1,Math.max(0,.84-j/H*.54+.42*(alpha-above)-.39*above+.06*ran()));
 tex[4*q]=56+light*180;tex[4*q+1]=76+light*165;tex[4*q+2]=107+light*145;tex[4*q+3]=Math.round(alpha*255)}
 let map=new T.DataTexture(tex,W,H);map.flipY=true;map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;return map}
let cloudMaps=[16,51,95,131,204].map(cloudTexture);
for(let [x,y,z,w,a] of [[-2.68,4.21,-1.37,5.25,.84],[2.99,3.8,-1.29,5.51,.76],[-.46,5.06,-2.62,4.93,.48],[-3.49,2.38,.29,3.55,.59],[3.64,2.34,.16,3.26,.51],[-1.28,3.56,1.52,2.89,.34],[1.44,4.23,1.04,2.53,.32],[-.58,2.72,1.42,3.05,.21]]){
for(let i=0;i<2;i++){let m=new T.SpriteMaterial({map:cloudMaps[haze.length%5],transparent:true,opacity:a*(i?.54:1),depthWrite:false});
let o=new T.Sprite(m);o.scale.set(w*(i?.77:1),w*(i?.164:.278),1);world.add(o);haze.push({o,x:x+i*.41,y:y-i*.14,z:z+i*.3,p:ran()*6.28,a:m.opacity,s:(.115+ran()*.12)*(i?1.54:1)})}}

let panX=0,panY=0;const lightMap=document.createElement('canvas');lightMap.width=lightMap.height=128;
let gc=lightMap.getContext('2d'),g=gc.createRadialGradient(64,64,0,64,64,64);
for(let [f,a] of [[0,.94],[.08,.64],[.24,.26],[.55,.075],[1,0]])g.addColorStop(f,'rgba(255,255,255,'+a+')');
gc.fillStyle=g;gc.fillRect(0,0,128,128);
const lampTex=new T.CanvasTexture(lightMap);
function glow(x,y,z,w,h,color,amt,dx,dy,dz){
let o=new T.Sprite(new T.SpriteMaterial({map:lampTex,color,opacity:amt,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
o.scale.set(w,h,1);o.position.set(x,y,z);world.add(o);bind(o,dx,dy,dz)}
for(let i=0;i<16;i++){
let a=pi*i/8;glow(3.23*S(a),-1.91,3.23*C(a),1.69,1.56,0xff740a,.78,0,-1.69,0);
glow(3.89*S(a),.18,3.89*C(a),.78,.67,0xffb358,.29,Math.sign(S(a))*(Math.abs(S(a))>.27?shift:0),down,.18)}
for(let j of [-1,0,1])for(let s of [-1,1]){
let x=j*1.92,z=j?.59:.04;
glow(x+s*.51,2.19,z+.16,.93,1.73,j<0?0x53beff:0xffae51,.29,j*shift,2.68,j?.18:-.14);
glow(x+s*.31,j?5.91:8.71,z-.047,.73,1.68,j<0?0x4abaff:0xffb758,.34,j*shift,2.68,j?.18:-.14)}
for(let s of [-1,1])glow(-1.85+s*1.09,.921,2.55,.67,.67,0x9ccaff,.83,-shift,down,.18);
glow(.02,10.34,-.61,.91,.96,0xffefbb,.52,0,2.68,-.14);

label(6);
// Stadium crowd, match and scrolling LED ring
{
const x=-1.85,z=2.54,rnd=rng(731);
for(let tier=0;tier<5;tier++){
 const n=145+tier*17;
 for(let j=0;j<n;j++){
 let a=j*2*pi/n;if(j%28<2)continue;
 let px=x+(.805+tier*.065)*S(a),pz=z+(.499+tier*.065)*C(a);
 box(px,.392+tier*.042,pz,.023,.024+rnd()*.035,.024,[0x85a4ba,0xb68756,0x293d54,0x155795,0xc3b9ab][Math.floor(rnd()*5)],false,a)}}
flush(-shift,down,.18);
let pitch=new T.Group();world.add(pitch);bind(pitch,-shift,down,.18);
const squads=[];
for(let side of [-1,1])for(let i=0;i<11;i++){
 let X=i===0?.645:i<5?.428:i<9?.217:.041,Z=i===0?0:i<9?((i-1)%4-1.5)*.167:(i-9.5)*.33;
 box(0,.026,0,.026,.031,.023,i===0?0xffbe41:side===1?0x135eef:0xf8f2d9);
 box(0,.057,0,.018,.02,.018,0xbf865f);
 for(let q of [-1,1])box(q*.007,0,0,.009,.027,.012,0x172842);
 let person=detached();pitch.add(person);squads.push([person,X*side,Z,i,side])}
let ball=new T.Mesh(new T.SphereGeometry(.014,7,5),new T.MeshBasicMaterial({color:0xffffff}));pitch.add(ball);
const led=screen(1,1,x,.422,z,0,0,2048,64);
led.o.geometry.dispose();led.o.geometry=new T.CylinderGeometry(1.245,1.245,.065,96,1,true);led.o.scale.z=.75;bind(led.o,-shift,down,.18);
led.tx.wrapS=T.RepeatWrapping;led.c.fillStyle='#063877';led.c.fillRect(0,0,2048,64);led.c.fillStyle='#d5efff';led.c.font='bold 43px Arial';led.c.textAlign='center';
for(let j=0;j<4;j++)led.c.fillText(j%2?'E L E N I S':'UNITED MEDIA',256+j*512,48);
const flashes=Array.from({length:6},(_,i)=>{let a=i*2.39;let o=new T.Sprite(new T.SpriteMaterial({map:lampTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));o.position.set(x+1.061*S(a),.602,z+.77*C(a));o.scale.setScalar(.23);pitch.add(o);return o});
const fieldLight=new T.Mesh(new T.PlaneGeometry(1.4,.78),new T.MeshBasicMaterial({color:0x9deea7,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
fieldLight.rotation.x=-pi/2;fieldLight.position.set(x,.365,z);pitch.add(fieldLight);
moving.push((k,t)=>{
 let phase=t%22,attack=Math.min(1,Math.max(0,(phase-15)/2)),celebrate=Math.max(0,1-Math.abs(phase-17.5)/1.4);
 let bx=phase<15?.27*S(phase*1.257):phase<17?.69*attack:phase<19?.69:0;
 let bz=phase<15?.21*S(phase*2.0944):.046*S(t*4);
 ball.position.set(x+bx,.381+.068*Math.abs(S(t*4))*(phase<17?1:0),z+bz);
 for(let [o,X,Z,i,s] of squads){
 let dx=i===0?0:Math.min(.198,Math.max(-.198,bx*.64))+.026*C(t*2+i);
 o.position.set(x+X+dx,.361+.003*Math.abs(S(8*t+i)),z+Z+.062*S(1.3*t*i*.24+s)+.17*bz)}
 led.tx.offset.x=t*.047;fieldLight.material.opacity=.048+.27*celebrate;
 flashes.forEach((f,i)=>{f.material.opacity=Math.max(0,1-15*Math.abs((t+i*.491)%3.73-1))+.56*celebrate*Math.max(0,S(t*11+i))})})
}
label(4);
// Ring road, lane markings and lights
ring(4.197,.02,.241,.046,0x172637,96);ring(4.306,.066,.023,.036,metal,96);
for(let j=0;j<112;j++){let a=j*pi/56;box(4.2*S(a),.07,4.2*C(a),.087,.006,.009,0xcbb88c,false,a)}
flush(0,-1.69);
{
let traffic=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial(),48*4);
traffic.frustumCulled=false;world.add(traffic);let mat4=new T.Matrix4(),rgb=new T.Color();
for(let i=0;i<48;i++)for(let n=0;n<4;n++)traffic.setColorAt(i*4+n,rgb.set([i%4?0x6a8299:0xc39965,0x12263a,0xffefd0,0xb8271a][n]));
moving.push((k,t)=>{
for(let i=0;i<48;i++){let s=i%2?1:-1,a=i*pi/24+.052*S(i*19)+s*t*(s>0?.27:.22),r=4.2+s*.052;
for(let n=0;n<4;n++){let off=n<2?0:n===2?.059*s:-.059*s;
mat4.makeRotationY(a).scale(V(n===0?.119:n===1?.066:.013,n<2?.023:.012,n===0?.049:.04));
mat4.setPosition(r*S(a)+off*C(a),.09+(n===1?.02:0)-1.69*k,r*C(a)-off*S(a));traffic.setMatrixAt(i*4+n,mat4)}}
traffic.instanceMatrix.needsUpdate=true})}
label(5);
// Glass elevators and illuminated skybridges
for(let s of [-1,1]){
 let X=s*.342;
 for(let q of [-1,1])box(X+q*.087,2.14,.089,.017,5.99,.031,0x788591);
 box(X,2.12,.071,.165,6,.026,0x142334);flush(0,2.68,-.14);
 box(0,0,0,.172,.31,.117,0x274c64,true);
 for(let h of [0,.28])box(0,h,0,.18,.027,.14,lit);
 for(let a of [-1,1])box(a*.078,0,.065,.016,.302,.017,gold);
 let lift=detached();moving.push((k,t)=>lift.position.set(X,2.34+2.68*k+5.4*(.5+.5*S(.47*t+s*1.56)),.169-.14*k));
 for(let j=0;j<2;j++){
 let h=2.81+j*1.15;
 box(.98*s,h,-.26,1.36,.127,.258,0x39516c,true);
 box(.98*s,h-.04,-.26,1.36,.045,.283,steel);
 box(.98*s,h-.017,-.115,1.36,.014,.013,lit);
 box(.98*s,h+.13,-.26,1.36,.027,.262,0x496040);
 for(let n=0;n<6;n++)tree((.59+n*.156)*s,h+.15,-.28);
 let bridge=detached();bridge.userData.slot=6;moving.push((k,t)=>{bridge.scale.x=1+1.65*k;bridge.position.set(-s*.5*k,2.68*k,.02*k)})}
}
// Arcades and reflecting pool
for(let s of [-1,1]){
 for(let j=0;j<4;j++){let X=s*(.11+.224*j);
 box(X,1.82,.38,.064,.63,.082,metal);box(X,1.8,.384,.093,.092,.116,gold);
 if(j<3)for(let l=0;l<9;l++){
 let pt=a=>V(X+s*(.112-.112*C(a)),2.32+.25*S(a),.4);
 rod(pt(l*pi/9),pt((l+1)*pi/9),.044,gold)}}
 for(let i=0;i<7;i++)box(.56*s,1.66+.03*i,.74-i*.047,.694,.036,.059,0x978c7a)}
flush(0,2.68,-.14);
for(let j=0;j<12;j++){let a=pi*j/6;for(let i=0;i<8;i++){let pt=b=>V(.248*S(a)*b,.32+.33*4*b*(1-b),2.75+.248*C(a)*b);rod(pt(i/8),pt((i+1)/8),.013,0x87caee)}}
flush(0,down,-.14).userData.slot=0;

label(1);
let e=0,goal=0,spin=true,yaw=-.065,tilt=.255,zoom=1,clock=0,stop=false,last=0;
const occult=new T.Scene(),depthOnly=new T.MeshDepthMaterial({side:T.DoubleSide});
const solids=parts.map(([src])=>{let mesh=new T.Mesh(src.geometry,depthOnly);mesh.matrixAutoUpdate=false;occult.add(mesh);return {mesh,src}});
const Nshadow=innerWidth<600?1024:1536;
function shadowView(size,dir){
 const cam=new T.OrthographicCamera(-9.8,9.8,10.6,-10.6,1,46);
 const pivot=V(0,3.66,0);cam.position.copy(dir.normalize().multiplyScalar(23)).add(pivot);cam.lookAt(pivot);cam.updateMatrixWorld();
 let target=new T.WebGLRenderTarget(size,size,{depthBuffer:true,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 target.depthTexture=new T.DepthTexture(size,size,T.UnsignedIntType);target.depthTexture.minFilter=target.depthTexture.magFilter=T.NearestFilter;
 let vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 return {target,cam,vp}}
const sun=shadowView(Nshadow,V(-.76,1,.48)),skyLight=shadowView(640,V(.11,1,-.08));
let lastShadow=-1;
function shade(k){
 world.updateMatrixWorld(true);
 let u=mat.uniforms;u.invCity.value.copy(world.matrixWorld).invert();
 if(k===lastShadow)return;lastShadow=k;
 for(let {mesh,src} of solids){mesh.visible=src.parent.visible;mesh.matrix.multiplyMatrices(src.parent.matrix,src.matrix)}
 for(let pass of [sun,skyLight]){renderer.setRenderTarget(pass.target);renderer.clear();renderer.render(occult,pass.cam)}
 renderer.setRenderTarget(null)
}

Object.assign(mat.uniforms,{invCity:{value:new T.Matrix4()},sunVP:{value:sun.vp},roofVP:{value:skyLight.vp},sunD:{value:sun.target.depthTexture},roofD:{value:skyLight.target.depthTexture},span:{value:1/Nshadow}});
// Keep the original meshes and live displays when moving them into the chapter list.
const trays=Array.from({length:7},()=>new T.Group());
for(const o of [...world.children])trays[o.userData.slot??6].add(o);
world.add(...trays);
const layout=[
 [0,1.56,0,8.5,4.87,.28,-.35],
 [0,6.07,-.53,7.36,9.16,.14,-.38],
 [0,4.61,0,6.6,6.42,.22,-.32],
 [2.28,1.24,2.43,2.62,3.09,.24,-.43],
 [-1.85,.44,2.54,2.92,1.94,.54,-.27],
 [0,-1.32,0,8.98,5.29,.19,-.22]
];

let vw,vh,topEdge,bottomEdge,rowHeight,leftCenter;
const angles=layout.map(()=>({yaw:0,tilt:0})),gestures=new Map();
function alignTrays(m,H){
 const breadth=1+.042*(1-m);

 let unit=H/vh;
 for(let [i,tray] of trays.entries()){
 if(i===6){tray.visible=m<.82;tray.scale.set(breadth,1,breadth).multiplyScalar(Math.max(.001,1-m/.82));continue}
 const [x,y,z,w,h,rx,ry]=layout[i];
 const turn=angles[i],pitch=rx+turn.tilt;
 const safeHeight=h+Math.max(0,Math.abs(S(pitch))-S(rx))*[7,2,6,2.4,2.5,8][i];
 const size=unit*Math.min(leftCenter*1.72/w,rowHeight*.93/safeHeight);
 const dest=V(leftCenter-vw/2,vh/2-topEdge-(i+.5)*rowHeight,0).multiplyScalar(unit);
 const rot=new T.Quaternion().setFromEuler(new T.Euler(pitch,ry+turn.yaw,0,'XYZ'));
 dest.sub(V(x,y,z).applyQuaternion(rot).multiplyScalar(size)).sub(world.position);
 const inv=world.quaternion.clone().invert();
 tray.position.copy(dest.applyQuaternion(inv)).multiplyScalar(m);
 tray.quaternion.identity().slerp(inv.multiply(rot),m);
 tray.scale.set(breadth,1,breadth).multiplyScalar(1+(size-1)*m)
 }
}
function resize(){
 if(window.visualViewport?.scale>1.01)return;
 let vp=window.visualViewport;
 vw=Math.round(vp?.width||innerWidth);vh=Math.round(vp?.height||innerHeight);
 document.documentElement.style.setProperty('--view',vh+'px');
 renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2350000/(vw*vh))));renderer.setSize(vw,vh);
 const title=document.querySelector('h1').getBoundingClientRect();
 topEdge=Math.max(title.bottom,document.querySelector('#bar').getBoundingClientRect().bottom)+8;
 bottomEdge=document.querySelector('footer').getBoundingClientRect().top-9;
 rowHeight=(bottomEdge-topEdge)/6;
 leftCenter=vw*(vw<=740?.259:.341);
 nav.style.top=topEdge+'px';nav.style.height=(bottomEdge-topEdge)+'px';
 lastShadow=-1;if(last)paint(0)
}
resize();window.onresize=resize;window.visualViewport?.addEventListener('resize',resize);
function paint(dt){
let m=dock*dock*(3-2*dock),k=e*e*(3-2*e)*(1-m);if(spin&&!menuOn&&!dock)yaw+=dt*.034;if(menuOn&&dock===1){yaw=-.1;tilt=.21}
world.rotation.set(tilt,yaw,0,"XYZ");
for(let [o,x,y,z] of parts)o.position.set(x*k,y*k,z*k);
clock+=dt;mat.uniforms.hour.value=clock;for(let fn of moving)fn(k,clock);
for(let {o,x,y,z,p,a,s} of haze){let phase=p+s*clock;
o.position.set(x*(1+.29*k)+.49*S(phase),y+1.63*k+.074*C(phase*1.42),z+.23*C(phase));
o.material.opacity=a*(.92+.08*S(phase))*(1-.36*k)}
for(let f of tracks)f(k,dt);
document.body.classList.toggle('detail',zoom>1.08);let ratio=vw/vh;
let H=Math.max((14.10+4.68*k)*vh/(bottomEdge-topEdge),(9.42+4.6*k)/ratio)/zoom;
world.position.x=0;
world.position.y=-(3.57+.54*k)*C(tilt)+H*(.5-(topEdge+bottomEdge)*.5/vh);
alignTrays(m,H);
camera.left=-H*ratio/2+panX;camera.right=H*ratio/2+panX;camera.top=H/2+panY;camera.bottom=-H/2+panY;camera.updateProjectionMatrix();shade(k+2*m);renderer.render(scene,camera)}
function run(t){let dt=last?Math.min(.08,(t-last)/1000):0;last=t;if(!reading&&!document.hidden){
 const before=dock;
 dock+=Math.sign(+menuOn-dock)*Math.min(Math.abs(+menuOn-dock),dt/(menuOn?1.4:1.04));
 if(menuOn){const fade=Math.max(0,Math.min(1,(dock-.62)/.38));nav.style.opacity=fade;nav.inert=dock<.94}
 if(!stop&&(!dock||menuOn)){e+=Math.sign(goal-e)*Math.min(Math.abs(goal-e),dt/(goal?1.65:1.36));
 if(autoDock&&e===1&&(autoDock-=dt)<=0)toggleMenu(true)}
 if(!stop||before!==dock)paint(stop?0:dt)
 }requestAnimationFrame(run)}
function play(b){stop=b;pause.textContent=b?'▷':'Ⅱ';pause.setAttribute('aria-label',b?'Продолжить':'Пауза')}
go.onclick=()=>{toggleMenu(false);zoom=1;panX=panY=0;goal=1-goal;autoDock=goal?.15:0;play(false);go.textContent=goal?'Собрать город':'Разделы'};
pause.onclick=()=>play(!stop);
reset.onclick=()=>{angles.forEach(a=>a.yaw=a.tilt=0);gestures.clear();toggleMenu(false);spin=true;yaw=-.065;tilt=.255;zoom=1;panX=panY=0;paint(0)};
let el=renderer.domElement,touches=new Map(),dist=()=>{let [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)},scale=(n,x=vw/2,y=vh/2)=>{let prev=zoom;zoom=Math.min(6,Math.max(1,n));let delta=(camera.top-camera.bottom)*(1-prev/zoom);panX+=(x-vw/2)*delta/vh;panY+=(vh/2-y)*delta/vh;if(zoom===1)panX=panY=0;else spin=false;paint(0)};
let pendingChapter=null;
el.onpointerdown=a=>{
 pendingChapter=null;
 autoDock=0;
 if(menuOn){
  const i=Math.floor((a.clientY-topEdge)/rowHeight);
  if(dock>.95&&a.clientX<vw*.50&&i>=0&&i<6){
   el.setPointerCapture(a.pointerId);
   gestures.set(a.pointerId,{i,x:a.clientX,y:a.clientY,drag:false,...angles[i]})
  }
  return
 }
 el.setPointerCapture(a.pointerId);touches.set(a.pointerId,a)
};
el.onpointermove=a=>{
 const g=gestures.get(a.pointerId);
 if(g){
  let dx=a.clientX-g.x,dy=a.clientY-g.y;
  if(!g.drag&&Math.hypot(dx,dy)<=5)return;
  g.drag=true;
  const u=angles[g.i];
  u.yaw=g.yaw+dx*.016;
  u.tilt=Math.max(-.51,Math.min(.48,g.tilt+dy*.006));
  lastShadow=-1;
  if(stop)paint(0);
  return
 }
 let b=touches.get(a.pointerId);if(!b)return;spin=false;let r=touches.size==2?dist():0;touches.set(a.pointerId,a);if(r){let [u,v]=touches.values();scale(zoom*dist()/r,(u.x+v.x)/2,(u.y+v.y)/2)}else if(zoom>1.01){let m=(camera.top-camera.bottom)/vh;panX-=(a.x-b.x)*m;panY+=(a.y-b.y)*m;paint(0)}else{yaw+=(a.x-b.x)*.008;tilt=Math.max(-.5,Math.min(.94,tilt+(a.y-b.y)*.005));paint(0)}};
el.onpointercancel=el.onlostpointercapture=a=>{touches.delete(a.pointerId);gestures.delete(a.pointerId)};
el.onpointerup=a=>{
 const g=gestures.get(a.pointerId);
 gestures.delete(a.pointerId);touches.delete(a.pointerId);
 if(g&&!g.drag&&menuOn&&!gestures.size&&Math.hypot(a.clientX-g.x,a.clientY-g.y)<=5)pendingChapter=g.i
};
el.onclick=()=>{
 const i=pendingChapter;pendingChapter=null;
 if(i!==null&&menuOn&&!viewer.open)chapter(i)
};
el.onwheel=a=>{autoDock=0;if(menuOn)toggleMenu(false);scale(zoom*Math.exp(-a.deltaY*.001),a.clientX,a.clientY)};
el.ondblclick=a=>{if(menuOn)return;if(zoom>1){scale(1);return}let h=camera.top-camera.bottom;panX=(a.clientX-vw/2)*h/vh;panY=(vh/2-a.clientY)*h/vh;scale(3.1)};
Promise.all(pictures.map(p=>p.decode())).then(()=>{paint(0);window.cityReady=true;document.querySelector('#loading').hidden=true;requestAnimationFrame(run)}).catch(fallback);
