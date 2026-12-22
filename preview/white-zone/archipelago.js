const T=THREE,V=(...a)=>new T.Vector3(...a),pi=Math.PI,{sin,cos,sqrt,abs,min,max}=Math,$=s=>document.getElementById(s)
let seed=926,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(r()*a.length)]
const scene=new T.Scene,cam=new T.OrthographicCamera(-1,1,1,-1,.1,80),gl=new T.WebGLRenderer({antialias:true,alpha:true}),root=new T.Group,core=new T.Group
document.body.prepend(gl.domElement);scene.add(root);root.add(core);cam.position.z=30
scene.add(new T.HemisphereLight(0xb4cbe0,0x697b90,.79))
function light(x,y,z,c,i){let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l);return l}
let sun=light(-4,7,3,0xc0d6ed,1.41),sky=light(3,3,-5,0xa2c8e3,2.74),dusk=light(-6,2,-5,0xffbc8b,1.44),fill=light(4,0,3,0x94bbda,.39)
let closeLight={value:0}
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:23});sun.shadow.normalBias=.0048;sun.shadow.bias=-.00015
let pos=[],col=[],cache={},mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.15,side:T.DoubleSide,flatShading:true})
let weather=new T.TextureLoader().load("weather.webp?v=7")
weather.wrapS=weather.wrapT=T.MirroredRepeatWrapping;weather.anisotropy=4
let field=new T.TextureLoader().load('field.webp?v=9'),earth=new T.TextureLoader().load('earth.webp?v=7')
field.flipY=false;field.generateMipmaps=false;field.minFilter=T.LinearFilter
earth.wrapS=earth.wrapT=T.MirroredRepeatWrapping;earth.anisotropy=4
mat.onBeforeCompile=shader=>{
 shader.uniforms.weather={value:weather};shader.uniforms.earth={value:earth};shader.uniforms.field={value:field}
 shader.uniforms.searchDirs={value:searchDirs};shader.uniforms.closeLight=closeLight
 shader.fragmentShader='uniform vec3 searchDirs[3]; uniform float closeLight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 float rangeFog=smoothstep(27.5,33.8,vViewPosition.z);
 float skyLevel=smoothstep(-4.2,4.4,vViewPosition.y);
 float air=(.063+.24*rangeFog)*(1.-.78*closeLight);
 vec3 haze=mix(vec3(.006,.014,.023),vec3(.017,.029,.041),skyLevel);
 // Illuminate the actual surfaces inside the beam, with a penumbra increasing with distance.
 if(abs(site-2.)<.1||abs(site-4.)<.1||abs(site-11.)<.1){
  vec3 axis=site<3.?searchDirs[0]:site<5.?searchDirs[1]:searchDirs[2];
  vec3 lamp=abs(site-4.)<.1?vec3(.79,.695,.45):vec3(.88,.695,site>10.?.125:-.3);
  vec3 toPoint=localPos-lamp;
  float t=dot(axis,toPoint);
  float w=.024+.152*max(0.,t);
  vec3 off=(toPoint-t*axis)/w;
  float d2=dot(off,off);
  float intensity=exp(-1.3*d2)+.18*exp(-.38*d2);
  float facing=.14+.86*abs(dot(normalize(localN),axis));
  float power=intensity*facing*smoothstep(.044,.12,t)*smoothstep(-.05,.01,localPos.y)/(1.+t*t);
  outgoingLight+=power*vec3(1.,.82,.52)*(.21+diffuseColor.rgb*4.85);
 }
 vec3 l=outgoingLight;
 float lowDeck=smoothstep(-.4,3.8,vViewPosition.y)*(1.-closeLight);
 l+=diffuseColor.rgb*vec3(.054,.089,.129)*lowDeck*(.55+.45*max(normal.y,0.));
 float gray=dot(l,vec3(.2126,.7152,.0722));
 l=mix(l,vec3(gray),.13*(1.-closeLight));
 l*=mix(.97,1.09,closeLight);
 l/=1.+.34*l;
 outgoingLight=mix(l,haze,air);
 #include <opaque_fragment>
 `)
 const vary='varying vec3 localPos;varying vec3 localN;varying float site;\n'
 shader.vertexShader=vary+'attribute float siteId;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPos=position;localN=normal;site=siteId;')
 shader.fragmentShader=vary+`
 uniform sampler2D earth,weather,field;
 vec3 probe(float sl,vec2 xz){
  float j=sl+40.*(floor(site+.5)-1.);
  vec2 origin=vec2(mod(j,24.),floor(j/24.));
  return texture2D(field,(origin+clamp(xz/3.2+.5,.006,.994))/vec2(24.,20.)).rgb;
 }
 `+shader.fragmentShader
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 nm=abs(localN);vec2 proj=nm.y>.68?localPos.xz:vec2(nm.x>nm.z?localPos.z:localPos.x,localPos.y);
 vec3 pat=texture2D(weather,proj*1.72).rgb;vec3 fine=texture2D(weather,proj*5.1).rgb;
 float ct=dot(pat,vec3(.32,.44,.24)); float worn=clamp(1.+(ct-.55)*2.21+(fine.r-.58)*.84,.22,1.58);
 vec3 dirt=texture2D(earth,proj*1.26+vec2(.115,.073)*site).rgb;
 float ground=1.-smoothstep(.013,.05,localPos.y);
 float cliff=1.-smoothstep(-.24,-.027,localPos.y);
 float wet=float(abs(site-9.)<.1&&localPos.y>=-.008);
 if(vColor.r<.88){
  diffuseColor.rgb*=mix(vec3(worn),mix(vec3(worn),dirt*dirt*7.3,.73),ground*(1.-wet));
  diffuseColor.rgb*=mix(vec3(1.),vec3(.91,.97,1.06),cliff);
  diffuseColor.rgb*=mix(1.,.51+ct*.93,1.-ground);
 }
 // Break up the olive paint with faded patches on the upper armour.
 if(abs(site-2.)<.1&&localPos.x>-.73&&localPos.x<.075&&abs(localPos.z)<.76&&localPos.y>.046&&vColor.r<.61){
  float mask=smoothstep(.43,.58,pat.g*.69+fine.g*.31);
  diffuseColor.rgb*=mix(vec3(.71,.74,.72),vec3(1.46,1.36,1.24),mask);
 }
 if(wet>.5&&localPos.y<.024&&length(localPos.xz)<1.17)diffuseColor.rgb=vec3(.012,.082,.128)*(.53+fine.r);
 vec3 localField=vec3(1.,0.,0.);
 if(site>.5){
 if(localPos.y<-.028){
 float strataLevel=localPos.y+.042*sin(localPos.x*4.+localPos.z*6.+site)+.018*(fine.g-.5)+.055*ct;
 float mineral=abs(fract(strataLevel*24.)-.5);
 float strataTone=.76+.16*sin(68.*strataLevel)+.28*smoothstep(.02,.13,mineral);
 diffuseColor.rgb*=mix(vec3(1.),strataTone*vec3(.88,.95,1.04),cliff);
 }
  vec3 p=localPos+localN*.011;
  float sl=clamp((p.y+.0625)*32.-.5,0.,38.999);
  localField=mix(probe(floor(sl),p.xz),probe(floor(sl)+1.,p.xz),fract(sl));
  localField=mix(localField,vec3(1.,0.,0.),cliff);
  diffuseColor.rgb*=.31+.8*localField.r;
 }
 `)
 shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float energy=localField.g*localField.g*(1.-.49*smoothstep(.43,1.,localField.g));
 float bounce=.111+1.11*min(.52,dot(diffuseColor.rgb,vec3(.43,.39,.18)));
 totalEmissiveRadiance+=bounce*(energy*vec3(1.58,.53,.098)+localField.b*localField.b*vec3(.29,.64,1.03));
 if(vColor.r>.68&&vColor.g>.19&&vColor.b<.41)totalEmissiveRadiance+=vec3(1.32,.53,.116)*vColor.r;
 `)
}
function tri(a,b,c,k,f=1,g=f,h=f){let t=cache[k]??=new T.Color(k);for(let [p,v] of [[a,f],[b,g],[c,h]]){pos.push(p.x,p.y,p.z);col.push(t.r*v,t.g*v,t.b*v)}}
function quad(a,b,c,d,k,f=1,g=f){tri(a,b,c,k,f,f,g);tri(a,c,d,k,f,g,g)}
function bake(parent){let geo=new T.BufferGeometry;for(let [n,a] of [['position',pos],['color',col]])geo.setAttribute(n,new T.Float32BufferAttribute(a,3));let index=pieces.findIndex(v=>v.g===parent);let slots=new Uint8Array(pos.length/3).fill(index+1);geo.setAttribute("siteId",new T.BufferAttribute(slots,1));geo.computeVertexNormals();let m=new T.Mesh(geo,mat);parent.add(m);m.castShadow=m.receiveShadow=true;pos=[];col=[];return m}
let R=3,flat=true,stone=0x716963,steel=0x36414a,black=0x192129,rust=0xa35032,sand=0xcabc98,red=0x8e2d22,lit=0xffbb60,white=0xe7e3cf
function P(x,y,z){return V(x,y+(flat?0:sqrt(max(0,9-x*x-z*z))-3),z)}
function box(x,z,w,d,h,k,y=0,a=0){let l=[],u=[],p=P(x,y,z);for(let [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){let b=p.clone().add(V((w*i*cos(a)-d*j*sin(a))/2,0,(d*j*cos(a)+w*i*sin(a))/2));l.push(b);u.push(b.clone().add(V(0,h,0)))}for(let i=0;i<4;i++){let j=(i+1)%4;quad(l[j],l[i],u[i],u[j],k,.48,1)}quad(...l,k);quad(...u.reverse(),k)}
function rod(A,B,w,k,n=6,t=w){let v=B.clone().sub(A).normalize(),u=v.clone().cross(abs(v.y)<.98?V(0,1,0):V(1,0,0)).normalize(),b=v.clone().cross(u),p,q;for(let i=0;i<=n;i++){let a=i*2*pi/n,D=u.clone().multiplyScalar(cos(a)).addScaledVector(b,sin(a)),s=A.clone().addScaledVector(D,w),e=B.clone().addScaledVector(D,t);if(i){quad(p,s,e,q,k,.65,1);if(t)tri(B,q,e,k)}p=s;q=e}}
function pole(x,z,w,h,k,y=0,t=w,n=9){let p=P(x,y,z);rod(p,p.clone().add(V(0,h,0)),w,k,n,t)}
let names=['Отражение Бездны','Титаны','Ковчег','Гарнизон','Пищевая цепь','Дно','Наёмники','Станция связи','История','Гексагон','Полиция','Независимые']
let desc=['Сибирская тайга · круг у огня','Бронеколонна на плацу','Гуманитарный лагерь','Жилой двор за стеной','Лагерь рейдеров','Заведение Барона','Колонна на эстакаде','Радиостанция','Затопленная колокольня','Шестиугольный комплекс','Участок и патрульные машины','Рынок у переправы']
let pieces=[],glows=[],smoke=[],parent
function glow(p,size=.1,c=lit){glows.push([parent,p,size,c])}
const layout=[
[.07,4.23,-.52,1.08],[-1.966,2.274,.18,.88],[1.93,2.136,-.08,.83],
[-1.991,-.042,.415,.922],[1.973,.21,.23,.907],[-.764,-3.882,.78,1.068],[1.539,-2.36,.27,.898],
[-2.466,-2.11,-.068,.43],[0,.305,-.51,.616],[1.462,.916,-2.39,.721],[-1.54,1.09,-2.22,.663],[-1.306,-2.809,-2.43,.59]]
let beams=[],falls=[]
// Moving searchlights. All three are expressed in the local coordinates of their island.
const searchDirs=[V(),V(),V()]
const lampClock={value:0}
function mountSearchlight(site,x,z){
 const origin=V(x,.695,z),dir=searchDirs[beams.length]
 pole(x,z,.015,.657,steel)
 pole(x,z,.038,.019,black,.654)
 const head=new T.Group()
 head.position.copy(origin);parent.add(head)
 for(const [radius,height,depth,color] of [[.039,.083,.0,0x3c474c],[.047,.015,.041,0x927c5d],[.039,.005,.051,0xfff2c9]]){
 const part=new T.Mesh(new T.CylinderGeometry(radius,radius,height,12).rotateX(pi/2),new T.MeshStandardMaterial({color,roughness:.7,emissive:depth>.05?0xffefcf:0}))
 part.position.z=depth;head.add(part)
 }
 glow(V(x,.695,z),.34,0xffe6be)
 const mat=new T.ShaderMaterial({
 uniforms:{axis:{value:dir},clock:lampClock,dust:{value:weather}},
 transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
 vertexShader:`
 uniform vec3 axis;
 varying vec2 uv0;
 varying float pathLength;
 void main(){
   vec3 d=mat3(modelViewMatrix)*axis;
   float s=length(d);d/=s;
   float k=length(d.xy);
   vec2 along=k>.001?d.xy/k:vec2(1.,0.);
   float len=1.0/max(.46,-axis.y);
   float f=mix(-.11,len+.36,uv.y);
   float width=.08+.27*max(f,0.);
   float side=(uv.x-.5)*width*2.;
   vec3 camPos=(modelViewMatrix*vec4(0.,0.,0.,1.)).xyz;
   vec2 q=along*(f*k+(uv.y-.5)*.51*(1.-k))+vec2(-along.y,along.x)*side;
   camPos+=s*vec3(q,clamp(f,0.,len)*d.z);
   uv0=vec2(dot(q,along),side);pathLength=k;
   gl_Position=projectionMatrix*vec4(camPos,1.);
 }`,
 fragmentShader:`
 varying vec2 uv0;
 varying float pathLength;
 uniform vec3 axis;
 uniform sampler2D dust;
 uniform float clock;
 void main(){
   float k=max(.001,pathLength);
   float t0=uv0.x/k;
   float end=.695/max(.35,-axis.y);
   float a=clamp(t0,0.,end);
   float depth=.029+.159*a;
   float scatter=0.;
   float span=min(1.,depth*1.72/k);
   for(int j=0;j<9;j++){
     float t=a+span*(float(j)-4.)*.25;
     float w=.022+.128*max(0.,t);
     vec2 offset=vec2(uv0.x-k*t,uv0.y)/w;
     float r2=dot(offset,offset);
     float decay=smoothstep(.01,.08,t)*(1.-smoothstep(.84,1.07,t/end));
     scatter+=exp(-2.2*r2)*decay/(1.+2.65*max(t,0.));
   }
   vec2 mist=uv0*vec2(.82,1.4)+vec2(-clock*.033,clock*.023);
   float grain=texture2D(dust,mist).r;
   float motes=texture2D(dust,mist*2.7+clock*.018).g;
   float fog=.52+.56*grain+.36*motes;
   float v=clamp(scatter*.178*fog,0.,.39);
   gl_FragColor=vec4(1.,.899,.714,v);
 }`
 })
 // Sample a soft section through the illuminated air. Opaque roofs and walls depth-test it.
 let volume=new T.Mesh(new T.PlaneGeometry(1,1,1,18),mat)
 volume.position.copy(origin);volume.frustumCulled=false;parent.add(volume)
 beams.push({site,head,origin,dir})
}
function sweep(time){
 lampClock.value=time
 for(let {site,head,origin,dir} of beams){
 let k=sin(time*(site===1?.71:site===3?.57:.65)+site*1.7)
 let j=cos(time*.41+site)
 if(site===1)dir.set(-.04+.48*k,.015,.18+.48*j)
 if(site===3)dir.set(-.27+.29*j,.04,.37+.33*k)
 if(site===10)dir.set(-.03+.64*k,.028,.53+.18*j)
 dir.sub(origin).normalize()
 head.quaternion.setFromUnitVectors(V(0,0,1),dir)
 }
}

function geoRand(t){let x=sin(t*42.326+7.13)*25265.26;return x-Math.floor(x)}
function ledge(i,rings,base){
let wild=[0,3,7,11].includes(i),wet=i==8,green=wild?0x687449:0x626044
let rnd=()=>geoRand(++serial),serial=317*i
let prev=Array(72).fill(V())
for(let l=1;l<=10;l++){
 let band=rings.map((row,j)=>{
  let v=row[0].clone().multiplyScalar(l/10),x=v.x,z=v.z
  v.y=wet?0:((sin(x*14+z*4)+sin(z*12-x*6))*.004+(rnd()-.56)*.008)*min(1,l/3)+max(0,l-7)*.006*rnd()
  if(l==10)row[0].y=v.y
  return v})
 for(let j=0;j<72;j++){let k=(j+1)%72
 quad(prev[j],prev[k],band[k],band[j],base,.76+rnd()*.23,.79+rnd()*.28)}
 prev=band
}
for(let j=0;j<72;j++){
 let row=rings[j],v=row[0],x=v.x,z=v.z,a=j*pi/36
 let m=rnd()
 for(let k=1;k<11;k++){
 let w=row[k],shift=(.037*sin(4*a+i)+.049*sin(7*a)+.016*sin(j*.7))*min(1,k*.5)
 w.y+=shift-(k>1?.04:0)
 if(k>4){w.x+=.12*sin(a*3+1)*k/11;w.z+=.13*cos(a*7+i)*k/11}
 }
 if(!wet){
 for(let q=0;q<4;q++){
 let X=x+.135*(rnd()-.5),Z=z+.114*(rnd()-.5),h=.012+rnd()**2*.078
 let p=V(X,-.016,Z)
 rod(p,p.clone().add(V(.026,h+.013,.009)),.018+.056*rnd(),[0x726556,0x584f42,0x91816b,green][Math.floor(rnd()*4)],5,.015)
 }
 if(m<(wild?.78:.29)){
 for(let q=0;q<16;q++){
 let b=V(x+.115*(rnd()-.5),.016,z+.12*(rnd()-.5)),h=.018+.087*rnd()
 tri(b,b.clone().add(V(.011,0,.011)),b.clone().add(V(.048*rnd()-.015,h,.03*rnd())),q%3?green:0xada063,.28,.32,1.3)}
 if(m<.27){let p=row[2].clone().multiplyScalar(1.007)
 for(let q=0;q<6;q++){
 let b=p.clone().add(V(rnd()*.067,0,rnd()*.042))
 tri(b,b.clone().add(V(.029,0,.018)),b.clone().add(V(.024,-.07-rnd()*.26,.023)),0x4c572c,1,.98,.18)
 }}
 }}
 if(j%4==0){
 let b=row[6]
 for(let l=0;l<4;l++){
 let h=.044+.032*rnd(),p=b.clone().add(V(sin(l+1)*.056,-.071*l,.039*cos(l)))
 rod(p,p.clone().add(V(.018,-h,-.012)),.07+rnd()*.12,[0x796c59,0x534a42,0x554937,0x746451][l],6,.076)
 }}
}
}
function trunks(){
 let seed0=seed
 for(let j=0;j<7;j++){
 let a=j*2*pi/7+.36
 let X=-.14+.6*cos(a),Z=.59*sin(a)
 if(Z<.43)for(let l=0;l<4;l++)rubble(X+r()*.11-.04,Z+r()*.07,.062+r()*.053,r()*4)
 }
 seed=seed0
}
function strata(i,rings){
 let tick=i*7129+113,R=()=>geoRand(++tick)
 for(let j=0;j<72;j+=2){
 let a=rings[j],b=rings[(j+2)%72],A=a[4],B=b[4]
 if((i==0||i==8)&&A.z>.54&&abs(A.x-(i?.69:-.51))<.24)continue
 let vein=.055*sin(j*.39+i),d=.071+R()*.112
 let u=V(A.x,0,A.z).normalize(),v=V(B.x,0,B.z).normalize()
 let tone=[0x675e55,0x645e55,0x57524c,0x767064,0x49443e,0x575351][Math.floor(R()*6)]
 for(let l=0;l<3;l++){
 let t=l*.174+.053+R()*.033,dep=(l==2?.18+R()*.25:.16),inset=l*l*.049
 let F=(p,m,k)=>p.clone().addScaledVector(m,k-inset).setY(-t+vein+.044*R())
 let L=F(A,u,d*R()),M=F(A.clone().lerp(B,.28),u,d),N=F(A.clone().lerp(B,.8),v,d*.78),Q=F(B,v,d*R()*.57)
 let edge=[F(A,u,-.14),L,M,N,Q,F(B,v,-.13)]
 let low=edge.map(p=>p.clone().multiplyScalar(1-.034*R()-.16*l*.45).add(V(.017,-dep*(.82+.31*R()),-.014)))
 for(let k=0;k<5;k++){
 quad(edge[k],edge[k+1],low[k+1],low[k],tone,1.22,.47)
 if(k>0)tri(edge[0],edge[k],edge[k+1],tone,.57,.99,1.21)
 }
 }
 }
}

function undercut(i,rings){strata(i,rings);
 let tick=i*7439+81,R=()=>geoRand(++tick)
 for(let j=0;j<72;j+=3){
 let A=rings[j],B=rings[(j+3)%72],C=rings[(j+6)%72]
 let x=A[3].x,z=A[3].z
 if(R()>.32){
 let len=.22+R()*.38
 for(let k=0;k<4;k++){
 let a=A[4].clone().lerp(B[4],k/5)
 a.multiplyScalar(1.038)
 let b=a.clone().add(V(.046*R(),-len*(.38+.75*R()),.056*R()))
 rod(a,b,.006+R()*.007,k%2?0x503822:0x282925,4,.002)
 if(k==0)rod(b.clone().lerp(a,.53),b.clone().add(V(.056,.067,.017)),.004,0x765540,3,.001)
 }}
 if((i==0||i==7||i==3||i==8)&&R()<.8){
 let p=A[2].clone().multiplyScalar(1.014)
 for(let j=0;j<5;j++){
 let t=V(p.x+.07*R(),p.y-.105*R(),p.z-.04*R())
 rod(t,t.clone().add(V(.019,-.16*R(),.012)),.031,0x40492a,5,.005)
 }}
 if(j%9==0&&i!==0){
 let a=A[5].clone().multiplyScalar(1.06),b=C[5].clone().multiplyScalar(1.07)
 cable(a,b,.144+.18*R(),.006,0x19191c)
 let end=a.clone().multiplyScalar(1.078);rod(a,end,.051,0x736049);rod(end,end.clone().multiplyScalar(1.032),.041,0x13181c)
 }
 if(j%6==0){
 let a=A[8].clone(),b=B[8].clone()
 for(let n=0;n<3;n++){
 let l=a.clone().lerp(b,.31*n);l.y+=.038*n
 rod(l,l.clone().add(V(-.06*x,-.128-R()*.15,-.06*z)),.109+R()*.04,0x5c5148,5,.039+R()*.06)
 }}
 }
}

function shell(i){
 parent=new T.Group;root.add(parent)
 let rim=[],n=72,base=[0x657748,0xbaa17f,0x9d8e6e,0x809253,0x674331,0x514b47,0x565451,0x73704c,0x184961,0x535f68,0x707474,0x928763][i]
 let rings=[]
 for(let j=0;j<n;j++){
 let a=j*pi/36,h=1.35+.073*cos(5*a+i)+.05*sin(8*a)+.11*r()
 let angle=a+.26*i,fac=1/Math.pow(Math.pow(abs(cos(angle)),[3.1,7,5,4,3.8,5.3,6,3,2.9,6,4,4][i])+Math.pow(abs(sin(angle)),[3.1,7,5,4,3.8,5.3,6,3,2.9,6,4,4][i]),1/[3.1,7,5,4,3.8,5.3,6,3,2.9,6,4,4][i])
 h*=.905*fac*(1+.058*sin(3*a+i)+.022*cos(13*a))
let facX=[1.11,1.087,1.05,1.032,.982,1.1,1.158,.927,1.04,.98,1.038,1.046][i],facZ=[1,.932,.923,1.014,.992,1,.84,1.15,.975,1.01,1,1][i]
 let x=h*cos(a)*facX,z=h*sin(a)*.94*facZ
 x+=.073*sin(2*a+i)+.046*sin(5*a)
 z+=.051*cos(3*a+.7*i)
 if(i==6)z+=.098*x*x-.14
 if(i==4)x+=z*.16
 rim.push(V(x/3,0,z/3))
 let depth=.65+r()*.35+.24*sin(3*a+i)+.093*cos(6*a+i)
 rings.push([[.84,0],[.96,-r()*.02],[1,-.046],[1,-.119],[.955,-.159],[.99,-.21-r()*.098],[.92,-.34-r()*.12],[.83,-.47-r()*.16],[.73,-.6*depth],[.49,-.84*depth],[.22,-.92*depth],[0,-1.03]].map(([f,y],k)=>V(x*f+(k>5?(r()-.5)*.11:0),y*[.88,.86,.97,1.04,1.18,.87,.68,1.11,1,1.1,.84,1.17][i],z*f)))
 }
ledge(i,rings,base); for(let j=0;j<n;j++){let A=rings[j],B=rings[(j+1)%n];
 for(let k=0;k<11;k++){let c=[base,base,0x918679,0x35312d,0x695a4b,0x433d38,0x74675b,0x35373a,0x595353,0x52483d,0x423e3e][k]
 quad(A[k],B[k],B[k+1],A[k+1],c,.46+r()*.68,.28+r()*.54)}
 tri(A[11],B[11],V(0,-1,0),black)
 if(j%3==0){let w=.086+r()*.185;rod(A[6],A[9].clone().add(V(-.06,-r()*.27,0)),w*.85,pick([0x4c4946,0x554f49,0x372f29]),6,.056)}
 if(j%2==0){let a=A[4];rod(a,A[8].clone().add(V(0,-.3*r(),0)),.038+r()*.081,pick([stone,0x463d33,0x57524c]),6,.031)}
 if(j%11==1){let a=A[5];rod(a,a.clone().add(V(.08,-.21-r()*.32,0)),.008,steel,5)}
 if(j%6==0){let a=A[2];rod(a,B[2],.013,sand);if(j%18==0)glow(a,.068)}
 if(j%11==0){let a=A[7];rod(a,a.clone().multiplyScalar(1.13),.062,steel);rod(a.clone().multiplyScalar(1.13),a.clone().multiplyScalar(1.15),.049,black)}
 }
 undercut(i,rings);pieces.push({g:parent,rim,sz:1.55})
}
function historyTown(){
 const bone=0xb9a78b,bronze=0xad733c,patina=0x45675e,slate=0x354449,brick=0x835443
 let x=-.09,z=-.14
 function arch(X,Y,Z,R,f=1,clr=bone){
 for(let j=0;j<12;j++){let v=k=>V(X+R*cos(k*pi/12)*f,Y+R*sin(k*pi/12),Z+R*cos(k*pi/12)*(1-f))
 rod(v(j),v(j+1),.018,j%3?clr:0x95836e,5)}}
 function clockface(s,f){
 let p=(a,b,h)=>V(x+s*(f?a:h),.741+b,z+s*(f?h:a))
 rod(p(0,0,.172),p(0,0,.196),.128,bronze,36)
 rod(p(0,0,.196),p(0,0,.201),.108,0xffcf84,36)
 for(let j=0;j<12;j++){let a=j*pi/6
 rod(p(.084*sin(a),.084*cos(a),.203),p(.103*sin(a),.103*cos(a),.203),.005,black,4)}
 rod(p(0,0,.204),p(-.066,.054,.204),.007,black,5)
 rod(p(0,0,.205),p(.045,.037,.205),.009,black,5)
 glow(p(0,0,.226),.17,0xfeba64)}
 box(x,z,.405,.41,.109,stone)
 box(x,z,.339,.339,.828,brick,.079)
 for(let y of [.146,.377,.563,.598,.882,.921,1.176,1.22]){
 box(x,z,.411,.411,.023,bone,y);box(x,z,.384,.384,.021,stone,y+.023)}
 for(let s of [-1,1]){
 clockface(s,1);clockface(s,0)
 for(let a of [-1,1]){
 let X=x+.161*s,Z=z+.161*a
 box(X,Z,.061,.061,1.194,bone,.061)
 box(X,Z,.078,.078,.081,stone,.912)
 box(X,Z,.076,.076,.044,bronze,1.137)
 pole(X,Z,.046,.179,patina,1.23,.004,6)}
 for(let t of [-1,0,1]){
 box(x+t*.087,z+s*.174,.051,.016,.249,black,.19)
 box(x+s*.174,z+t*.087,.016,.051,.249,black,.19)
 arch(x+t*.087,.441,z+s*.19,.033)
 arch(x+s*.19,.441,z+t*.087,.033,0)}
 arch(x,1.039,z+.16*s,.136);arch(x+.16*s,1.039,z,.136,0)}
 pole(x,z,.099,.149,bronze,.978,.053,16);pole(x,z,.11,.029,0xdfb562,.97,.111,16)
 pole(x,z,.027,.049,stone,.943)
 pole(x,z,.29,.108,slate,1.25,.182,8)
 pole(x,z,.178,.225,patina,1.351,.061,8);pole(x,z,.061,.115,bronze,1.576,.012,8)
 pole(x,z,.008,.155,bronze,1.67,.003);glow(V(x,1.721,z),.096)
 for(let j=0;j<8;j++){
 let a=j*pi/4;rod(V(x+.186*cos(a),1.35,z+.186*sin(a)),V(x+.061*cos(a),1.581,z+.061*sin(a)),.007,bronze)}
 for(let u of [-.91,-.526,.378,.762]){
 for(let v of [-.56,-.175,.248,.66]){
 let w=.257,d=.23
 box(u,v,w,d,.039,0x6a6661,0)
 for(let s of [-1,1]){box(u+s*w/2,v,.016,d,.068,stone);box(u,v+s*d/2,w,.016,.073,bone)}
 }}
 for(let j=-1;j<2;j++){box(j*.388-.13,.06,.076,1.97,.012,0x878580,.014);box(0,j*.422+.068,2.14,.073,.012,0x827867,.015)}
 for(let [X,Z,H,W] of [[-.897,-.44,.38,.28],[-.66,-.66,.47,.273],[-.411,-.71,.271,.193],[.235,-.7,.517,.28],[.531,-.649,.336,.226],[.837,-.515,.292,.307],[.947,-.193,.238,.19],[-.79,.04,.179,.256],[.68,.496,.14,.245]]){
 box(X,Z,W,.209,H,brick);roof(X,H,Z,W+.017,.235,.093,slate)
 for(let s of [-1,1]){
 for(let k=.126;k<H-.059;k+=.089){box(X,Z,W+.007,.218,.009,bone,k)
 for(let m=-1;m<=1;m++)box(X+m*W*.27,Z+s*.108,.042,.016,.056,(m==1&&k>.31)?lit:black,k+.019)}
 box(X+s*W*.44,Z,.016,.225,H,stone)}
 box(X+.04,Z-.053,.039,.037,.157,brick,H)}
 for(let s of [-1,1]){
 for(let j=0;j<3;j++){let X=x+s*(.236+j*.203)
 box(X,-.071,.058,.099,.306,bone)
 box(X,-.071,.084,.112,.031,stone,.242)
 if(j<2){arch(X+s*.102,.252,-.019,.098);box(X+s*.102,-.071,.216,.127,.036,stone,.364)}}}
 for(let j=0;j<22;j++){let Z=.09+.039*j
 box(-.178,Z,.144,.035,.018,0x75553c,.113+.003*sin(j))
 if(j%4==0)for(let s of [-1,1])pole(-.178+s*.073,Z,.013,.199,0x392c21)}
 for(let j=0;j<4;j++){let a=-.255+.158*(j%2),b=.12+Math.floor(j/2)*.597
 pole(a,b,.006,.292,steel);pole(a,b,.018,.036,lit,.285);glow(V(a,.308,b),.158)}
 for(let j=0;j<12;j++){let X=.265+.18*sin(pi*j/11)
 box(X,.49+.018*j,.047,.03,.046,0x482f23,.101)}
 for(let j=0;j<22;j++){let t=j*pi/11;pole(1.09*cos(t),.882*sin(t),.017,.107+.123*abs(sin(t*4.3)),stone)}
}
function extra(i){
 if(i==2){for(let x of [-.65,-.23,.19,.61])for(let z of [-.58,-.12,.34])glow(V(x,z>.2?.109:.118,z+.177),.117,0xffce81)}
 if(i==3||i==10||i==5){for(let x of [-.55,0,.55]){let z=i==3?-.166:i==5?.501:.024;box(x,z,.044,.018,.012,lit,.086);glow(V(x,.088,z+.022),.156,0xffb55b)}}
 












if(i===0){
 for(let j=0;j<8;j++){let a=j*.785;pole(.23*cos(a),.74+.17*sin(a),.006,.007,0x806752,.092)}
 for(let j=0;j<3;j++)glow(V(0,.11+j*.025,.72),.31,0xff6822)
hut(.715,-.028,stone)
}
if([1,3,4,5,6,9,10,11].includes(i)){
 for(let j=0;j<8;j++){
 let a=j*pi*.25+i*.12,x=cos(a)*1.12,z=sin(a)*1.05
 pole(x,z,.009,.214,0x423e38);box(x,z,.05,.033,.026,lit,.21);glow(V(x,.22,z),.115,0xffac5b)
 }}







if(i==4){for(let j=0;j<4;j++){let x=j*.36-.64;for(let k=0;k<8;k++)box(x+.09,-.34,.08,.019,.012,steel,.08*k);pole(x+.12,-.34,.008,.599,steel)}}
for(let j=0;j<17;j++){
 let a=j*2*pi/17,b=a+.07,x=cos(a)*1.21,z=sin(a)*1.11
 let A=V(x,-.145,z),B=V(cos(b)*1.15,-.48-.26*(.5+.5*sin(j)),sin(b)*1.08)
 rod(A,B,.013,j%3?steel:rust,5)
 if(j%3==1){let e=V(cos(a+.24)*1.24,-.21,sin(a+.24)*1.16)
 for(let k=0;k<8;k++){let C=u=>A.clone().lerp(e,u).add(V(0,-.243*sin(pi*u),0));rod(C(k/8),C((k+1)/8),.007,black,4)}}
}















 if(i===1||i===2||i===3||i===4){
 let d=i%2?1:-1
 for(let j=0;j<10;j++){let a=j*.07-.34
 box(d*.99,.69+a,.23,.041,.045,0x655244)}
 for(let j=0;j<7;j++){
 let a=j*.155-.48
 pole(-.94,a,.013,.21,black);rod(V(-.94,.19,a),V(-.94,.19,a+.155),.007,stone)
 }}




 if(i===2){for(let j=0;j<10;j++){box(r()*.36-.89,.71+r()*.22,.08,.063,.078,0x957248)}}
 if(i===5||i===4||i===3||i===11){
 for(let j=0;j<10;j++){let x=r()*1.7-.85,z=.82+r()*.18;person(x,z,.086,pick([black,steel,rust]))}
 }













 if(i===4){for(let j=0;j<4;j++){let x=-.74+j*.35;pole(x,-.35,.013,.76,stone);for(let y of [.23,.43,.61]){rod(V(x,y,-.35),V(x+.33,y,-.35),.014,steel);rod(V(x,y,-.35),V(x+.33,y+.16,-.35),.008,steel)}}
 for(let k=0;k<9;k++)box(r()*.82-.41,.68,.16,.08,.084,rust,0,r())}
 if(i===1||i===3||i===10){
 let x=i==3?.79:.88,z=i==3?.45:i==10?.125:-.3
 mountSearchlight(i,x,z)}
 if(i==8||i==0)cascade(i)
}
function cascade(i){
 let x=i?.682:-.524,z=i?.928:1.101,y=i?.107:.039
 let uniforms={time:{value:0},fade:{value:1}}
 let group=new T.Group;parent.add(group)
 for(let n=0;n<3;n++){
 let w=[.16,.061,.038][n],off=[0,-.089,.091][n]
 let surf=new T.PlaneGeometry(1,1,18,30)
 let mat=new T.ShaderMaterial({uniforms:{...uniforms,stream:{value:n}},side:T.DoubleSide,transparent:true,depthWrite:false,
 vertexShader:`
 uniform float stream,time; varying vec2 uv0;
 void main(){
  uv0=uv;
  float t=1.-uv.y,k=uv.x-.5;
  float chop=sin(uv.x*30.+stream*4.+time*1.6)+.6*sin(uv.x*63.-t*9.+time*2.);
  float bend=max(0.,t-.072);
  float r=k*(1.-.39*t+.052*chop)+t*(.13*sin(t*9.-time*2.+stream)+.095*chop);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(r,-bend*bend*(1.85-.24*stream)+.003*chop,.53*t+.013*chop+.032*stream*t-t*k*k*.079,1.);
 }`,
 fragmentShader:`
 uniform float time,stream,fade;varying vec2 uv0;
 float hash(vec2 p){return fract(sin(dot(mod(p,251.),vec2(13.71,79.18)))*4358.895);}
 float noise(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
 void main(){
 float t=1.-uv0.y,x=uv0.x,f=t-time*(.69+.043*stream);
 float streak=noise(vec2(31.*x+stream*4.,f*4.))*.65+noise(vec2(x*79.,f*17.))*.35;
 float foam=clamp(streak+.24*noise(vec2(x*13.,f*38.))-.14+.28*exp(-abs(t-.19)*16.),0.,1.);
 float a=smoothstep(.01,.17,min(x,1.-x))*(1.-smoothstep(.21,1.,t+.47*(.5-foam)))*smoothstep(.01,.93,foam+.24-.51*t);
 vec3 c=mix(vec3(.12,.29,.327),vec3(.69,.806,.84),foam);
 gl_FragColor=vec4(c,a*fade*.87);
 }`})
 let mesh=new T.Mesh(surf,mat);mesh.position.set(x+off,y,z-.045);mesh.scale.x=w;mesh.frustumCulled=false;group.add(mesh)
 }
 let pts=[],geo=new T.BufferGeometry
 for(let j=0;j<1030;j++)pts.push(r(),r(),r())
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 let m=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:`
 uniform float time,fade;varying float alpha;
 void main(){
 float v=fract(position.y+time*(.54+.14*position.z));
 alpha=(1.-v)*.37*fade;
 gl_Position=projectionMatrix*modelViewMatrix*vec4((position.x-.5)*(.207+.27*v),-v*v*1.81,.48*v+.157*position.z,1.);
 gl_PointSize=(.65+position.z*.85)*min(2.6,length(modelMatrix[0].xyz)+.42);
 }`,fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.51,.68,.73,alpha*max(0.,1.-length(gl_PointCoord-.5)*2.));}`})
 let f=new T.Points(geo,m);f.position.set(x,y,z);f.frustumCulled=false;group.add(f)
 falls.push(m);m.userData.fall=group
}
let zone=0
function cable(A,B,sag=.044,rad=.0024,c=black){
 let at=t=>A.clone().lerp(B,t).add(V(0,-sag*4*t*(1-t),0))
 for(let i=0;i<8;i++)rod(at(i/8),at((i+1)/8),rad,c,3)
}
function pine(x,z,h){
if(zone===0){
 let q=seed
 for(let k=0;k<101;k++)r()
 let R=()=>((q=Math.imul(q,1664525)+1013904223>>>0)/4294967296)
 if(abs(x+.515)<.126&&z>.52)return
 let tint=[0x385844,0x29443e,0x406352,0x325346,0x516756][Math.floor(R()*5)]
 let a=R()*6,lean=h*(R()-.53)*.115,width=.196+.135*R(),layers=h>.4?12:8
 let axis=t=>V(x+lean*t*t,h*t,z+lean*t*.45)
 rod(axis(0),axis(1),.017*h,0x463930,5,.001)
 for(let l=0;l<layers;l++){
 let t=.135+.797*l/layers,base=axis(t),top=axis(min(1,t+.17)),count=5+(l%2)
 let range=h*width*(1.09-t)**.74*(.77+.34*R())
 for(let j=0;j<count;j++){
 let b=a+l*2.399+(j+.32*R())*2*pi/count,w=range*(.73+.36*R())
 let F=(d,y,k)=>base.clone().add(V(w*(d*cos(b)-k*sin(b)),y*w,w*(d*sin(b)+k*cos(b))))
 let tip=F(1,-.28-.37*R(),0),v=F(.62,-.04,0),L=F(.54,-.27,-.32),B=F(.53,-.25,.37),u=.66+.63*R()+.34*t
 tri(top,L,v,tint,.54,.58,u);tri(top,v,B,tint,.65,u,.48)
 tri(v,L,tip,tint,u,.75,u*.91);tri(v,tip,B,tint,u,u*.91,.62)
 if(j%2==0)tri(v,F(.99,-.48,.21),F(.76,-.07,.23),tint,.74,u,.98)
 }}
 return
}

 let tint=pick([0x203b32,0x354c3c,0x263e33,0x35473d,0x425344])
 pole(x,z,h*.021,h,0x3c3026,0,.002,5)
 let a=r()*6
 for(let l=0;l<9;l++){
 let y=.14+.092*l,w=h*(1-y)*(.21+.125*r()),N=9,f=a+l*2.39
 let top=V(x,h*min(1,y+.318),z),prev
 for(let k=0;k<=N;k++){let d=f+k*2*pi/N,length=w*(k%2?.63:1),b=V(x+cos(d)*length,(y+(k%2?.076:0)+r()*.045)*h,z+sin(d)*length)
 if(k)tri(top,b,prev,tint,.57,.57+.115*l,.64+.12*l)
 prev=b}
 if(l%2==0)for(let j=0;j<6;j++){
 let angle=f+j*1.047,k=V(x+cos(angle)*w*1.1,(y-.062)*h,z+sin(angle)*w*1.1)
 let p=V(x,h*(y+.107),z)
 tri(p,k,k.clone().add(V(.042*h,.112*h,.035*h)),tint,.52,1.19,.84)
 }
 }}
function roof(x,y,z,w,d,rise,c){
 for(let f of [-1,1]){
 let a=V(x-w/2,y,z+f*d/2),b=V(x+w/2,y,z+f*d/2),e=V(x-w/2,y+rise,z),u=V(x+w/2,y+rise,z)
 quad(a,b,u,e,c,.64,1)
 for(let t=0;t<=w;t+=.032)rod(V(x-w/2+t,y,z+f*d/2),V(x-w/2+t,y+rise,z),.0025,steel,4)
 rod(a,b,.006,steel)
 tri(V(x+f*w*.49,y,z-d*.48),V(x+f*w*.49,y,z+d*.48),V(x+f*w*.49,y+rise,z),0x6e6255)
 }rod(V(x-w/2,y+rise,z),V(x+w/2,y+rise,z),.006,stone)
}
function block(x,z,w,d,n,c=0x938a7e){
 let bad=zone===5,step=.088,cols=Math.max(2,Math.round(w/.081)),dx=w/cols
 let h=n*step,back=z-d*.5,front=z+d*.5,cracked=bad&&r()<.86,broken=cracked?pick([0,cols-1]):-1,damage=1+Math.floor(r()*n*.62),brick=pick([0x694633,0x88624c,0x76513f]),trim=pick([0xb0aaa0,0x9e9484,0x797970])
 box(x,z,w+.014,d+.012,.026,steel,-.013)
 let floors=[]
 for(let k=0;k<cols;k++){
 let X=x-w/2+(k+.5)*dx,N=n-(k===broken?damage:0),H=N*step,bal=(k===1||k===cols-2)&&cols>4
 floors.push(H)
 box(X,z,dx+.0001,d-.036,H,0x191d20)
 for(let j=0;j<N;j++){
 let y=j*step,ruin=bad&&r()<.185,door=j===0&&k===Math.floor(cols/2),sk=ruin?brick:c
 box(X,z,dx+.0005,d+.002,.005,0x534e49,y)
 box(X,z,dx-.0006,d,door?.005:.024,sk,y+.005)
 box(X,z,dx-.0005,d,.012,sk,y+.076)
 for(let a of [-1,1])box(X+a*dx*.392,z,dx*.218,d,.05,sk,y+.027)
 for(let s of [1,-1]){
 let F=z+s*d/2,L=r()<(bad?(j<3?.205:.094):(.29+.134*cos(k*.73+x*7+j*.55)))&&!ruin,frame=pick([trim,stone,steel,0x573f2f])
 if(door){
 box(X,F-s*.009,.046,.006,.071,0x282422,y+.005);box(X,F+s*.018,.082,.062,.007,steel,.078)
 box(X,F+s*.03,.074,.054,.013,stone);glow(V(X,.069,F+s*.012),.067);continue}
 if(ruin&&s==1){
 if(r()<.6)rod(V(X-dx*.29,y+.032,F+.003),V(X+dx*.32,y+.063,F+.003),.005,0x6e4b31,4)
 continue}
 let glass=L?pick([0xfac37c,0xe29d59,0xffdb96,0xdda269]):pick([0x172027,0x314047,0x19232b,0x0d1216])
 box(X,F-s*.011,dx*.59,.005,.051,glass,y+.027)
 box(X+dx*.054,F-s*.005,.003,.006,.048,frame,y+.027)
 box(X,F+s*.002,dx*.679,.017,.004,trim,y+.025)
 if(L)glow(V(X,y+.049,F+s*.006),.086,0xffb565)
 if(s==-1)continue
 box(X,F-.004,dx*.58,.005,.003,frame,y+.061)
 if(bal&&j>0&&(!bad||r()>.29)){
 let shade=pick([0x6c6458,0x45535b,0x674234,0x918a7f])
 box(X,F+.023,dx*.996,.05,.007,trim,y+.005)
 box(X,F+.046,dx*.99,.005,.026,shade,y+.012)
 for(let a of [-1,1])box(X+a*dx*.455,F+.024,.004,.046,.03,shade,y+.011)
 box(X,F+.048,dx,.005,.003,black,y+.045)
 if(!bad&&r()<.42){box(X,F+.043,dx*.91,.005,.041,0x36454a,y+.038);box(X,F+.048,.004,.005,.042,trim,y+.038)}
 else if(r()<.45)box(X,F+.051,.036,.004,.027,pick([0x8e5238,0xcac1ab,0x526576]),y+.022)
 }else if(r()<.24){box(X+dx*.26,F+.009,.024,.021,.016,0xafa89c,y+.009);box(X+dx*.26,F+.02,.018,.002,.009,steel,y+.012)}
 }}
 if(k==0||k==cols-1){
 let side=X+Math.sign(k-.5)*dx*.51
 for(let j=0;j<N;j++){box(side,z,.003,d,.005,stone,j*step)
 for(let a of [-.22,.19]){box(side,z+d*a,.006,.043,.047,black,j*step+.024);box(side,z+d*a,.009,.004,.048,trim,j*step+.024)}}
 }
 box(X,z,dx+.001,d+.012,.008,steel,H)
 for(let s of [-1,1])box(X,z+s*d*.492,dx,.009,.02,trim,H+.005)
 if(k===broken){
 for(let q=0;q<8;q++){let Z=z+(r()-.5)*d;box(X+(r()-.5)*.045,Z,.036,.021,.021*r(),stone,H+.008,r()*2);pole(X,Z,.0017,.085*r(),rust,H,.0014,3)}
 if(damage>1){let edge=X+(k==0?1:-1)*dx*.4
 for(let f=1;f<damage;f++){
 box(edge,z,dx*.61,d*.96,.008,stone,H+f*step)
 for(let a of [-1,1])rod(V(edge,H+f*step,z+.1*a),V(X,H+f*step-.013,z+.1*a),.002,rust,3)
 }}
 }else if(r()<.35){box(X,z+.02,.038,.045,.043,stone,H+.012);box(X,z+.02,.05,.052,.007,black,H+.053)}
 }
 for(let a of [-1,1]){
 let X=x+a*(w*.5-.007),H=floors[a<0?0:cols-1]
 pole(X,front+.009,.004,H+.012,0x594637,0,.004,5)
 box(X,z,.011,d,.018,stone,H+.007)
 }
 if(!bad&&zone!=10&&r()<.55)roof(x,h+.022,z,w+.038,d+.042,.086,pick([0x594d41,0x4a4741,0x454c4e]))
 else {box(x,z,.124,.084,.056,stone,h+.008);box(x,z,.134,.09,.007,0x333333,h+.063);box(x,z+.043,.035,.005,.051,black,h+.01)}
 let tx=x+.049,ty=h+.068
 pole(tx,z,.0028,.151,steel,ty,.0017,4)
 for(let l=0;l<3;l++)box(tx,z,.088-l*.015,.003,.003,0x736c60,ty+.118+l*.013)
}
function hut(x,z,c){
 let tent=zone==2,market=zone==11,skin=tent?pick([0xc3b9a2,0xe1d7bc,0xc6c0b4]):pick([0x64503b,0x674433,0x574e44]),h=tent?.107:.135+r()*.042
 if(tent){
 for(let s of [-1,1]){
 let F=a=>V(x+s*(a<.01?.155:.123),a,z)
 for(let f of [-1,1]){let p=V(x+s*.155,0,z+f*.157),q=V(x+s*.123,h,z+f*.157)
 tri(p,q,V(x,.21,z+f*.157),skin);tri(p,V(x,.21,z+f*.157),V(x,0,z+f*.157),skin)}
 quad(V(x+s*.155,0,z-.157),V(x+s*.155,0,z+.157),V(x+s*.123,h,z+.157),V(x+s*.123,h,z-.157),skin,.48,1)
 quad(V(x+s*.123,h,z-.157),V(x+s*.123,h,z+.157),V(x,.21,z+.157),V(x,.21,z-.157),skin)
 for(let j=-1;j<=1;j++){let Z=z+j*.15;rod(V(x+s*.183,0,Z),V(x+s*.123,h,Z),.0025,sand,4);rod(V(x+s*.123,h,Z),V(x,.21,Z),.003,stone,4)}
 }
 box(x,z+.16,.084,.005,.117,black);box(x-.043,z+.165,.036,.008,.119,sand);return}
 box(x,z,.302,.287,h,skin)
 for(let f=0;f<9;f++)box(x,z,.312,.293,.003,0x362b20,f*h/9)
 roof(x,h,z,.35,.331,.115,market?pick([0x724436,0x36484a,0x59554a]):0x3b4141)
 box(x-.074,z+.146,.056,.01,.111,0x231e19);box(x+.056,z+.15,.077,.01,.055,lit,.049);box(x+.056,z+.157,.006,.004,.055,black,.049)
 glow(V(x+.056,.076,z+.16),.101);box(x+.09,z-.048,.033,.039,.159,brickTone,h)
 if(market){let s=z>0?-1:1;for(let j of [-1,1])pole(x+j*.129,z+s*.257,.005,.13,steel)
 quad(V(x-.154,h,z+s*.134),V(x+.154,h,z+s*.134),V(x+.154,.124,z+s*.263),V(x-.154,.124,z+s*.263),c)
 box(x,z+s*.212,.242,.067,.049,skin);for(let j=-2;j<3;j++)box(x+j*.045,z+s*.205,.036,.048,.026,pick([sand,rust,0x887046]),.05)}
}
let brickTone=0x704638
function rubble(x,z,w,a){
 let p=V(x,.005,z),q=p.clone().add(V(.21*w,.81*w,-.19*w))
 let edge=k=>V(x+w*cos(a+2*pi*k/5)*.8,.003+.24*w*abs(sin(k*3.1+a)),z+w*sin(a+2*pi*k/5)*.62)
 for(let t=0;t<5;t++){let A=edge(t),B=edge(t+1);tri(B,A,q,0x645d54,.63,.53,1.08);tri(p,A,B,0x5c5148)}
}
function club(){
for(let j=-2;j<=2;j++)glow(V(j*.068,.099,.694),.145,0xff832a);box(0,.438,.552,.42,.252,0x52241a)
box(0,.44,.574,.441,.021,0x292522,.246)
box(0,.44,.475,.285,.054,0x49332b,.27)
for(let i=-3;i<4;i++){let x=i*.061;box(x,.651,.044,.014,.194,0x271f1a)
 box(x,.66,.033,.005,.111,0xe29d52,.041)
 box(x,.669,.003,.008,.113,black,.042)
 box(x,.67,.048,.009,.006,0xd7b67c,.154)}
for(let i=0;i<4;i++)box(0,.727-i*.023,.51,.128-i*.022,.008,stone,.008*i)
for(let j of [-1,1]){for(let x of [.226,.246,.262])pole(x*j,.66,.007,.276,0xa77b44)
for(let z of [.63,.719]){pole(j*.204,z,.01,.198,0xae7a40);glow(V(j*.204,.16,z),.102,lit)}}
for(let j=0;j<20;j++){
 let p=(a,y)=>V(.294*cos(a),y,.643+.163*sin(a)),a=pi*j/20,b=a+pi/20
 let y=.262+.084*sin(a),h=.262+.084*sin(b)
 quad(p(a,.185),p(b,.185),p(b,h),p(a,y),j%2?0x72231b:0x5d1b14)
 tri(p(a,y),p(b,h),V(0,.304,.626),0x6a4836)
 for(let z of [.19,.212,y]){let A=p(a,z),B=p(b,z==y?h:z);rod(A,B,.004,0xbb8945,4);glow(A,.065,0xffac43)}
}
for(let t of [-1,1]){cable(V(t*.54,.423,.433),V(t*.28,.241,.624),.073);for(let n=0;n<6;n++){let X=t*(.35+.098*n);box(X,.56,.052,.061,.039,stone,.003,n)}}
for(let j=0;j<24;j++){let x=r()*.614-.307,z=.79+r()*.12;person(x,z,.067,pick([black,steel,0x442d2c]))}
car(.14,.976,0x372f29)
}
function yard(){
for(let j=-1;j<=1;j++)block(j*.527,-.402+.045*cos(j*2.7),.472,.27,[6,8,5][j+1],[0xad9982,0xa8a290,0x897260][j+1])
for(let k=0;k<29;k++){
 let a=k*2*pi/29,x=.99*cos(a),z=.877*sin(a),t=a+pi/2,H=.151+r()*.075
 if(k==7||k==8)H=.021
 box(x,z,.246,.046,H,pick([0x776a57,stone,0x6c7270,0x5a5a52]),-.005,t)
 box(x,z,.245,.053,.012,steel,H)
 pole(x,z,.011,H+.045,steel)
}
for(let x of [-.79,.79]){
 for(let a of [-1,1])for(let b of [-1,1]){
 let A=V(x+.082*a,0,.45+.082*b)
 rod(A,V(x+.062*a,.38,.45+.062*b),.011,steel,4)
 rod(A,V(x-.062*a,.376,.45+.062*b),.005,steel,4)}
 box(x,.45,.207,.196,.016,steel,.378)
 box(x,.45,.164,.153,.065,0x806851,.394)
 for(let a of [-1,1]){box(x,.45+a*.077,.148,.004,.039,0xf6c987,.412);box(x,.45+a*.081,.007,.004,.049,steel,.404)}
 roof(x,.462,.45,.21,.206,.051,0x584433)
}
for(let j=-2;j<3;j++){
 box(j*.146,.257,.117,.503,.023,0x493424)
 for(let s of [-1,1])box(j*.146+s*.058,.257,.008,.498,.038,0x796244)
 for(let i=0;i<15;i++)pole(j*.146+(r()-.5)*.084,.055+.026*i,.023,.039+r()*.05,pick([0x526134,0x384b2e,0x79733e]),.021,.003,5)}
for(let j=0;j<16;j++)pine(r()*1.14-.57,.521+r()*.086,.092+r()*.146)
for(let x of [-.61,.62])pole(x,.101,.006,.177,steel)
cable(V(-.61,.175,.1),V(.62,.175,.1),.023)
for(let j=0;j<11;j++){let x=-.53+j*.097;box(x,.102,.049,.004,.049,pick([sand,rust,0x30455c]),.124-.023*cos(x*2.5))}
}




function person(x,z,h,c,cloak=false){
 let w=h*.107
 for(let f of [-1,1]){
 let a=x+f*w*.57
 rod(V(a,0,z),V(a,h*.47,z),w*.48,black,4)
 rod(V(x+f*w,h*.736,z),V(x+f*w*1.35,h*.41,z),w*.45,c,4)}
 pole(x,z,w*(cloak?1.69:1.04),h*(cloak?.76:.423),c,h*(cloak?.048:.39),w*1.27,6)
 pole(x,z,h*.076,h*.134,cloak?0x2d2623:0x9c7961,h*.817,h*.073,6)
 pole(x,z,h*.083,h*.069,c,h*.94,.003,6)
}
// Titans. Local coordinates in thousandths of an island unit, +X towards the parade.
function armour(x,z,row){
 const apc=row===2,paint=[0x87836c,0x747861,0x938967,0x777960,0x7d8269][row+2],
 shade=0x535744,edge=0xb3a98b,iron=0x464741,rubber=0x212324,gap=0x0f1518,glass=0x497e88,
 dz=apc?.001:.00092,
 v=(a,h,b)=>V(x+a*.001,.003+h*.001,z+b*dz),
 block=(a,h,b,l,t,w,col)=>box(x+a*.001,z+b*dz,l*.001,w*dz,t*.001,col,.003+h*.001),
 tube=(a,b,w,col,n=7,t=w)=>rod(v(...a),v(...b),w*.001,col,n,t*.001),
 lid=(a,h,b,r,t,k,r2=r)=>tube([a,h,b],[a,h+t,b],r,k,10,r2)
 // Cross sections of the glacis, turret cheeks and rear bustle.
 function shell(rings,col){
  let prev
  for(let [h,rear,front,w,cut,nose] of rings){
   let p=[[rear,-w+cut],[rear+cut,-w],[front-nose,-w],[front,-w+nose*.63],[front,w-nose*.63],[front-nose,w],[rear+cut,w],[rear,w-cut]].map(([a,b])=>v(a,h,b))
   if(prev)for(let i=0;i<8;i++){let j=(i+1)%8;quad(prev[j],prev[i],p[i],p[j],col,.59,1)}
   prev=p
  }
  for(let i=2;i<8;i++)tri(prev[0],prev[i],prev[i-1],col)
 }
 function wheel(a,h,s,r,b,out){
  let disk=(u,t,R,c,n)=>tube([a,h,s*u],[a,h,s*t],R,c,n)
  disk(b,out,r,rubber,apc?16:10)
  disk(out,out+2,r*(apc?.56:.78),apc?edge:paint,9)
  disk(out+2,out+3,r*.41,iron,8)
  disk(out+3,out+5,r*.22,edge,6)
  if(apc)for(let i=0;i<16;i++){
   let point=(t,o)=>v(a+(r+1)*cos(t),h+(r+1)*sin(t),s*o),q=i*pi/8
   quad(point(q,b),point(q+.17,b),point(q+.25,out),point(q+.08,out),0x41403a)
  }
 }
 function gun(h,a,dir,steps){
  let start=a,tip=l=>[l,h+(l-start)*(apc?.135:.073),dir*(l-start)]
  for(let [end,r,k,t=r] of steps){tube(tip(a),tip(end),r,k,9,t);a=end}
 }
 // Headlamps, tow eyes and thin identification bars.
 for(let s of [-1,1]){
  let f=apc?216:207,b=s*(apc?57:87),h=apc?104:90
  block(f-6,h,b,14,13,19,iron);block(f+2,h+3,b,3,7,12,0xffd385)
  tube([f-9,h-25,b],[f+5,h-25,b],4,edge,5)
  block(-203,82,b,6,9,13,0xa13d28)
 }
 if(apc){
  shell([[34,-185,155,56,11,14],[88,-222,234,86,13,29],[102,-219,228,86,11,24],[139,-198,150,64,10,19]],paint)
  shell([[136,-56,151,64,10,16],[166,-45,110,53,9,8]],paint)
  for(let s of [-1,1]){
   for(let a of [-159,-65,65,159])wheel(a,41,s,41,54,93)
   block(0,86,s*85,422,7,10,shade)
   block(0,91,s*89,419,3,5,edge)
   // Side dismount door between axles, ports and steps.
   block(0,37,s*81,44,53,8,iron);block(0,42,s*86,37,44,4,paint)
   block(0,31,s*89,41,4,7,edge)
   for(let a of [-144,-83,9,76]){
    tube([a,116,s*71],[a,116,s*80],9,shade,7)
    tube([a,116,s*80],[a,116,s*82],5,gap,7)
   }
   let pane=(b,t)=>v(153-41*t,140+26*t,s*b)
   quad(pane(4,0),pane(46,0),pane(45,.93),pane(4,.93),0x142830)
   quad(pane(4,.62),pane(46,.62),pane(45,.79),pane(4,.79),glass)
   block(115,165,s*26,18,4,47,shade)
   block(58,143,s*57,34,11,4,gap)
   block(64,156,s*57,42,3,7,edge)
   for(let a of [-151,-104])lid(a,139,s*29,21,5,shade)
   tube([-189,131,s*58],[-72,131,s*58],5,iron)
  }
  lid(12,165,0,45,7,iron);lid(12,172,0,41,31,paint,26);lid(9,203,0,19,5,shade)
  gun(188,37,.04,[[66,9,shade],[149,4,iron],[164,5,rubber]])
  for(let i=0;i<7;i++)block(-184+i*7,140,0,4,4,86,gap)
  for(let s of [-1,1]){
   tube([6,138,s*69],[36,138,s*69],2,edge,5)
   block(102,105,83*s,6,16,2,0xd4caae)
   block(87,105,83*s,6,16,2,0xd4caae)
  }
  tube([-39,152,-34],[-55,266,-34],1.6,iron,4,.6)
  return
 }
 shell([[24,-193,160,63,7,25],[75,-213,222,77,8,16],[105,-208,125,74,6,13]],paint)
 for(let s of [-1,1]){
  // Continuous track belt with angled returns, idlers and six recessed road wheels.
  const path=[[-216,62],[-199,29],[-156,1],[153,1],[201,27],[218,63],[209,76],[-206,76]]
  for(let i=0;i<path.length;i++){
   let [a,h]=path[i],[b,t]=path[(i+1)%path.length],p=(l,w,d=0)=>v(a+l*(b-a),h+l*(t-h)+d,s*w)
   quad(p(0,64),p(1,64),p(1,107),p(0,107),iron)
   quad(p(0,107),p(1,107),p(1,107,7),p(0,107,7),rubber)
   let n=Math.ceil(Math.hypot(b-a,t-h)/15)
   if(i<5)for(let k=0;k<n;k++)quad(p(k/n,108),p((k+.68)/n,108),p((k+.68)/n,108,5),p(k/n,108,5),0x827962)
  }
  block(0,23,s*71,383,51,13,gap)
  for(let i=0;i<6;i++)wheel(-137.5+i*55,33,s,26,73,102)
  for(let a of [-190,190])wheel(a,54,s,21,73,102)
  block(-4,74,s*86,421,14,50,shade)
  for(let i=0;i<7;i++){
   let a=-178+59*i,h=i==0||i==6?56:47
   block(a,h,s*109,57,81-h,8,(i+row+4)%4===0?shade:paint)
   block(a-11,78,s*113,29,4,4,edge)
  }
  for(let a of [-172,-112,132,187])block(a,88,s*87,52,10,38,paint)
  for(let i=0;i<2;i++)block(-119+10*i,55,s*114,5,17,2,0xd7d1b3)
  for(let a of [-184,-128]){lid(a,105,s*33,24,3,iron);for(let t=-14;t<17;t+=7)block(a+t,108,s*33,3,3,35,shade)}
 }
 // Glacis ribs, driver's hatch, removable armour and parade markings.
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
   let f=147+23*i,h=106-7*i
   quad(v(f,h,s*8),v(f+21,h-6.5,s*8),v(f+21,h-6.5,s*59),v(f,h,s*67),i==1?shade:paint,1.25,.78)
   tube([f,h,s*9],[f,h,s*60],1.45,edge,4)
  }
  tube([210,79,s*47],[224,67,s*39],3,iron,5)
  block(165,98,s*88,9,2,34,0xd4caae)
  block(-151,134,s*65,13,7,9,0x993523)
 }
 lid(114,104,0,25,5,shade);block(130,109,0,8,7,26,iron);block(135,111,0,2,4,19,glass)
 lid(-14,105,0,81,10,iron)
 shell([[113,-135,74,68,17,32],[134,-147,95,89,13,48],[164,-127,50,65,15,28]],paint)
 for(let s of [-1,1]){
  block(-93,123,s*87,73,26,18,shade);block(-93,149,s*87,75,4,20,paint)
  tube([-139,155,s*87],[-50,155,s*87],2,edge,4)
  for(let i=0;i<4;i++){
   let a=-51+i*25
   quad(v(a,134,95*s),v(a+23,134,95*s),v(a+23,162,70*s),v(a,162,70*s),i==(row+3)%4?shade:paint,.58,1.22)
   tube([a,135,94*s],[a+22,135,94*s],1.7,edge,4)
  }
  for(let i=0;i<3;i++)tube([46+i*10,133,s*(85-i*6)],[55+i*10,155,s*(91-i*6)],5,iron,6)
  lid(-44,164,s*34,25,6,iron);lid(-44,170,s*34,23,5,paint)
  block(-18,165,33*s,11,12,25,shade);block(-12,169,33*s,3,6,19,glass)
 }
 block(-144,124,0,29,28,131,shade)
 for(let i=-1;i<=1;i++)block(-145,152,i*43,31,5,40,paint)
 block(6,164,-31,30,19,28,paint);block(22,169,-31,3,12,23,gap);block(24,172,-31,2,6,18,glass)
 tube([-109,160,47],[-121+row*4,264+row*8,48],1.8,iron,4,.65)
 lid(-55,175,35,9,14,iron);block(-45,189,35,44,11,13,shade)
 tube([-26,195,35],[35,195,35],3,iron)
 block(73,121,0,56,32,41,shade)
 gun(139,87,.039*row,[[124,16,iron,13],[140,13,paint],[230,9,shade,8],[238,10,edge],[271,12,iron],[282,11,paint,8],[364,7,shade,6],[378,9,iron],[383,9,edge],[384,6,gap]])
}
function car(x,z,k=steel,a=0){
 let y=a+.006
 let van=zone==2||zone==6||zone==4||zone<0,W=.118
 box(x,z,.263,W,.057,k,y+.024);box(x,z,.27,.12,.012,black,y+.028)
 box(x+.029,z,.119,.108,.043,0x192630,y+.077);box(x+.029,z,.121,.113,.009,k,y+.119)
 if(van){box(x-.079,z,.109,.114,.081,zone==2?0xc7c8bb:0x4f4b38,y+.071);box(x-.079,z,.117,.12,.009,steel,y+.146)}
 for(let s of [-1,1]){
 for(let l of [-1,1]){let u=V(x+l*.083,y+.031,z+s*.052),v=u.clone().add(V(0,0,s*.018));rod(u,v,.032,0x101215,9);rod(v,v.clone().add(V(0,0,.003*s)),.016,stone,8)}
 box(x+.024,z+.055*s,.008,.006,.045,k,y+.078)
 box(x+.132,z+s*.037,.007,.024,.014,lit,y+.054);glow(V(x+.138,y+.061,z+s*.037),.069)
 box(x-.133,z+s*.039,.005,.021,.015,red,y+.049)
 }
 box(x+.135,z,.006,.045,.017,black,y+.048)
 if(zone==10)box(x+.024,z,.027,.093,.017,0x215886,y+.128)
}
function aftermath(i){
 if(i===5||i===3||i===10){
 for(let j=0;j<4;j++){let x=-.94+j*.624,z=i==5?.702:.059;pole(x,z,.005,.221,0x4f4635,0,.004,5)
 rod(V(x,.217,z),V(x-.039,.218,z),.005,steel,4)
 glow(V(x-.039,.214,z),.087)
 if(j>0)cable(V(x-.624,.218,z),V(x,.218,z),.042,.002)}
 }
 if(i===5){
 for(let a of [-1,1]){
 let x=a*.874
 for(let j=0;j<6;j++){
 let y=j*.089
 box(x,-.027,.149,.456,.009,stone,y)
 for(let b of [-1,1])pole(x+a*.058,-.026+b*.176,.008,.093,stone,y)
 if(j%2)box(x,-.097,.107,.041,.082,0x553727,y)
 }
 for(let j=0;j<36;j++){let X=a*(.425+(j%8)*.047),Z=.499+Math.floor(j/8)*.065
 rubble(X,Z,.025+.069*abs(sin(j*11)),j*1.12)}
 for(let j=0;j<5;j++)rod(V(x+j*.015,.45,.17),V(x+j*.015+.063*a,.61+j*.023,.21),.003,0x463729,3)
 cable(V(x,.442,.17),V(x*.36,.24,.63),.07)
 }
 }
 if(i===3){for(let k=-1;k<=1;k++){let x=k*.527
 box(x,-.123,.242,.112,.008,0x776b5a,.005);box(x,-.114,.226,.087,.007,0x928670,.014)
 for(let j=0;j<5;j++)box(x+(k==0?.106:0),-.037+j*.04,.078,.037,.006,0x978d77,.001)}
 for(let x of [-.6,.6]){box(x,.249,.107,.247,.037,0x604331);for(let z of [.163,.272,.347])box(x,z,.114,.018,.012,0x8e6e4a,.038)}
 }
















 if(i===9){
 for(let j=0;j<7;j++){
 let x=j===6?0:.66*cos(j*pi/3),z=j===6?0:.66*sin(j*pi/3),h=j===6?.93:.39
 pole(x,z,.221,.038,steel,h,.209,6);pole(x,z,.172,.042,0x253039,h+.038,.155,6)
 for(let n=0;n<6;n++){
 let a=n*pi/3
 for(let q=0;q<5;q++){
 let X=x+.345*(cos(a)+(cos(a+pi/3)-cos(a))*q/5),Z=z+.345*(sin(a)+(sin(a+pi/3)-sin(a))*q/5)
 pole(X,Z,.008,h+.017,0x4d5656,0,.008,4)
 }
 }
 }
 }
}

function road(z,y=0){for(let j=-5;j<=5;j++){let x=j*.204;box(x,z,.213,.44,.066,0x46494a,y-.055);box(x,z,.108,.014,.008,sand,y+.012);for(let s of [-1,1])box(x,z+s*.21,.208,.018,.052,stone,y+.004);if(y&&j%2==0)pole(x,z,.06,y,stone)}}

let soil=0
function works(i){
 const iron=0x594a40,ochre=0xc48c4c,trim=0x888d89,dark=0x202a30
 function conduit(pts,radius,c){
 for(let k=1;k<pts.length;k++){
 let a=V(...pts[k-1]),b=V(...pts[k]);rod(a,b,radius,c,7)
 let d=b.clone().sub(a).normalize()
 rod(a.clone().addScaledVector(d,-.006),a.clone().addScaledVector(d,.01),radius*1.25,steel,7)
 }}
 function walkway(x,z,w,h){
 box(x,z,w,.112,.021,iron,h)
 for(let s of [-1,1]){
 let Z=z+s*.055
 for(let k=0;k<=12;k++)pole(x-w/2+w*k/12,Z,.003,.067,steel,h,.003,4)
 for(let y of [h+.045,h+.068])rod(V(x-w/2,y,Z),V(x+w/2,y,Z),.0035,ochre,4)
 }}
 function truss(x,z,h,w){
 for(let s of [-1,1]){
 for(let t of [-1,1])pole(x+w*s,z+t*w,.008,h,iron,0,.007,4)
 for(let k=0;k<6;k++){
 let y=k*h/6,a=V(x+w*s,y,z+w)
 rod(a,V(x-w*s,y+h/6,z+w),.005,trim,4)
 rod(a,V(x+w*s,y+h/6,z-w),.005,steel,4)
 }}
 box(x,z,w*2.7,w*2.7,.022,iron,h)
 }
 function bay(x,z,w,h,d){
 box(x,z,w,d,h,0x714939)
 roof(x,h,z,w+.02,d+.02,.068,0x3c4041)
 for(let k=0;k<=12;k++){
 let X=x+w*(k/12-.5)
 box(X,z+d/2,.006,.02,h,iron)
 if(k<12){box(X+w/24,z+d/2,w/14,.015,.062,k%5==1?dark:0xffae52,h-.094)}
 }
 box(x,z+d/2,w*.39,.04,h*.58,steel)
 for(let j=0;j<7;j++)box(x,z+d/2+.021,w*.38,.01,.004,black,h*j*.08)
 }
 if(i==4){
 bay(.64,.46,.54,.243,.277)
 bay(-.43,-.698,.76,.35,.28)
 truss(.747,-.31,.887,.075)
 pole(.747,-.31,.056,.148,steel,.91)
 pole(.747,-.31,.053,.012,lit,1.051)
 glow(V(.747,1.076,-.31),.114,0xff6824)
 truss(-.873,-.202,.581,.053)
 walkway(-.067,-.18,1.721,.57)
 for(let k=0;k<3;k++){
 let z=-.174+.037*k
 conduit([[-.87,.05,z],[-.87,.51-k*.039,z],[.742,.51-k*.039,z],[.742,.17,z]],.015,[rust,trim,ochre][k])
 }
 for(let k=0;k<4;k++){
 let x=k*.36-.64,h=[.415,.548,.342,.475][k]
 pole(x,.03,.15,.062,0x706056,h,.032,20)
 pole(x,.03,.04,.027,dark,h+.058)
 for(let s of [-1,1])pole(x+s*.021,.187,.004,h+.047,ochre,0,.004,4)
 for(let m=.043;m<h+.04;m+=.038)rod(V(x-.024,m,.187),V(x+.024,m,.187),.003,trim,4)
 for(let s=0;s<14;s++){let a=pi*s/7;pole(x+.146*cos(a),.03+.146*sin(a),.004,h,iron,0,.004,4)}
 conduit([[x-.07,h+.018,.03],[x-.07,h+.09,.03],[x-.07,h+.09,-.184],[x-.07,.508,-.184]],.011,ochre)
 }
 for(let j=0;j<2;j++){
 let z=.64+j*.094
 rod(V(-.25,.075,z),V(.31,.075,z),.045,0x836044,12)
 for(let k=0;k<4;k++)rod(V(-.23+k*.165,.075,z),V(-.218+k*.165,.075,z),.05,steel,10)
 }
 for(let x of [-.84,.12,.713]){
 pole(x,-.116,.005,.706,iron)
 box(x,-.109,.061,.041,.016,lit,.695);glow(V(x,.688,-.074),.174)
 }
 }
 if(i==9){
 for(let j=0;j<7;j++){
 let x=j==6?0:.66*cos(j*pi/3),z=j==6?0:.66*sin(j*pi/3),h=j==6?.93:.39
 for(let k=0;k<6;k++){
 let a=pi*(k+.5)/3
 let F=(d,y,t)=>V(x+d*cos(a)-t*sin(a),y,z+d*sin(a)+t*cos(a))
 for(let l=0;l<(j==6?4:2);l++){
 let y=h-.049-l*.206
 for(let u=-2;u<=2;u++){
 if((u+2*k+j+3*l)%4==0)continue
 let t=u*.06,clr=(j+k+l+u)%5==0?0xffbd73:0x84b7c8
 quad(F(.302,y,t-.022),F(.302,y+.019,t-.022),F(.302,y+.019,t+.022),F(.302,y,t+.022),clr)
 }}
 rod(F(.299,h+.019,-.166),F(.299,h+.019,.166),.007,trim,4)
 for(let u of [-.161,0,.161])rod(F(.299,h,u),F(.299,h+.023,u),.003,steel,4)
 }
 if(j==6){
 truss(0,0,.37+.99,.034)
 for(let t of [-1,1])cable(V(0,1.34,0),V(.19*t,.97,.11),.014,.003)
 pole(0,0,.012,.097,trim,1.37);glow(V(0,1.47,0),.116,0xff4222)
 for(let s of [-1,1])box(s*.118,0,.055,.198,.067,trim,1)
 }else if(j%2){
 let n=V(.65,.53,.42).normalize(),a=V(x,h+.16,z)
 pole(x,z,.021,.111,trim,h+.075);rod(a,a.clone().addScaledVector(n,.052),.026,0x97a8af,18,.112)
 rod(a,a.clone().addScaledVector(n,.135),.005,steel)
 }else{
 for(let l of [-1,1]){
 let X=x+.091*l
 box(X,z,.131,.189,.045,trim,h+.075)
 pole(X,z,.061,.016,dark,h+.118,.061,12)
 for(let k=0;k<5;k++)box(X,z,.109,.007,.006,steel,h+.136,k*pi/5)
 }}
 }
 }
 if(i==6){
 for(let x of [-.76,.81]){
 truss(x,.018,.54,.037)
 box(x,.018,.153,.168,.11,0x726655,.55)
 box(x,.018,.178,.189,.019,steel,.66)
 box(x,.106,.125,.01,.034,lit,.593)
 glow(V(x,.12+.5,.117),.117)
 }
 cable(V(-.76,.682,.018),V(.81,.682,.018),.144,.005)
 for(let x of [-.96,-.41,.2,.96]){
 for(let j=0;j<2;j++)box(x,.532+j*.15,.35,.144,.146,j?0x5c645e:0x804632)
 for(let l=0;l<12;l++)box(x-.156+.028*l,.759,.009,.009,.132,iron,.005)
 }
 for(let z of [-.33,.27]){
 let h=z<0?.1:.23
 for(let k=0;k<12;k++)rod(V(-1.09+k*.18,.002,z+.194),V(-.91+k*.18,h-.02,z+.194),.011,rust,4)
 }
 }
}

function district(i){zone=i;
soil=pos.length

let rim=pieces[i].rim
for(let j=0;j<rim.length;j+=2){
 let v=rim[j],x=v.x*2.7,z=v.z*2.7,b=Math.hypot(x,z)
 if(b<1.07||i==8)continue
 if(i==0||i==3||i==11||i==2||i==7)pine(x,z,.13+r()*.29)
 else if(i==9){pole(x,z,.106,.08+r()*.24,steel,0,.089,6);glow(P(x,.2,z),.086,0x89eaff)}
 else if(j%6==0&&b>1.3){rubble(x,z,.077+r()*.094,j);rubble(x-.053,z+.066,.067,j+1)}
 else rubble(x,z,.053+r()*.099,j)
}
if([9,10,11,7].includes(i))for(let j=0;j<rim.length;j+=7){
 let x=rim[j].x*2.24,z=rim[j].z*2.24
 if(Math.hypot(x,z)>1.24){if(i==11)hut(x,z,pick([sand,rust,0x396463]));else block(x,z,.29,.27,2+Math.floor(r()*2),i==9?0x779495:0x88847b)}
}

for(let j=0;j<220;j++){let x=r()*2.5-1.25,z=r()*2.5-1.25;if(x*x+z*z>1.55||i==8)continue;let w=r()*.036;rubble(x,z,w,r()*3)}
if(i==0){trunks();for(let j=0;j<161;j++){let a=r()*pi*2,b=.679+r()*.54,x=b*cos(a),z=b*sin(a);if((z<.35||abs(x)>.73)&&x*x+z*z<1.46&&!(x>.35&&z>-.22&&z<.6))pine(x,z,.143+r()*.58+max(-z,0)*.225)}hut(.5,.31,0xb37846);for(let j=0;j<12;j++)person(.23*cos(j*.52),.74+.17*sin(j*.52),.111,black,true);glow(P(0,.09,.74),.48,0xff842e);pole(0,.74,.065,.16,lit,0,0)}
if(i==1){for(let j=-2;j<=2;j++){armour(-.385-.031*j,.302*j+.044,j);for(let k=0;k<8;k++)person(.2+.079*k,j*.24,.093,0x333625)}block(0,-.87,1.05,.32,2);pole(-.95,0,.013,.73,black);box(-.84,0,.22,.02,.13,red,.59)}
if(i==2){for(let x of [-.65,-.23,.19,.61])for(let z of [-.58,-.12,.34])hut(x,z,white);for(let j=0;j<4;j++)pole(.94,j*.19-.44,.082,.23,0x327798);car(-.32,.71,white);car(.33,.71,white);pole(-.91,.37,.012,.67,black);glow(P(-.91,.67,.37),.2)}
if(i==3)yard()

if(i==4){for(let j=0;j<4;j++){let x=j*.36-.64,h=.54+r()*.48;pole(x,-.34,.08,h,rust,0,.056);for(let t=0;t<4;t++)pole(x,-.34,.076,.045,sand,h-.09-t*.117);smoke.push([parent,P(x,h,-.34)]);let H=[.415,.548,.342,.475][j];pole(x,.03,.146,H,[0x574139,0x5c635e,0x68544d,0x4c575c][j],0,.146,20);for(let t=0;t<4;t++)pole(x,.03,.15,.012,rust,t*H/4, .15,20);rod(P(x,.37,.03),P(x+.36,.37,-.34),.023,rust)}car(.36,.43,rust);hut(-.54,.48,rust);glow(P(-.08,.12,.48),.43,0xff660f)}
if(i==5){
for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){if(k==1&&j==0)continue;let X=j*.586,Z=k*.426-.139;
 block(X,Z,.499,.306,[[9,6,4],[12,7,0],[7,9,3]][j+1][k+1],pick([0x86766b,0x625e58,0x938e82,0x9b816a]))
}
club()
}




if(i==6){for(let j=0;j<21;j++)pine(r()*1.6-.8,-.67-r()*.14,.12+r()*.21);road(-.33,.1);road(.27,.23);for(let j=-1;j<2;j++){car(j*.56,.31,steel,.23);car(j*.56+.1,-.28,black,false,.1)}}
if(i==7){for(let x of [-.58,.22]){let p=P(x,.39,0),u=V(.25,.8,.42).normalize();pole(x,0,.056,.38,steel);rod(p,p.clone().addScaledVector(u,.16),.074,white,22,.34);rod(p,p.clone().addScaledVector(u,.42),.016,black);glow(p.clone().addScaledVector(u,.42))}block(.1,.49,.5,.28,1)}
if(i==8)historyTown()
if(i==9){for(let j=0;j<7;j++){let x=j==6?0:.66*cos(j*pi/3),z=j==6?0:.66*sin(j*pi/3),h=j==6?.93:.39;pole(x,z,.333,h,0x324958,0,.33,6);for(let a=0;a<h;a+=.103)pole(x,z,.343,.013,0x92bbc3,a,.343,6);pole(x,z,.29,.03,black,h,.29,6)}}
if(i==10){for(let j=0;j<24;j++)pine(r()*1.74-.87,-.66-r()*.26,.14+r()*.28);block(0,-.32,1.33,.55,6,0x7793a9);box(0,.01,1.4,.11,.08,0x19375f,.29);road(.54);for(let j=-1;j<=1;j++){car(j*.54,.54,white);glow(P(j*.54,.21,.54),.18,0x448aff);glow(P(j*.54+.06,.21,.54),.14,0xff3624)}pole(-.7,-.46,.017,.93,steel)}
if(i==11){for(let j=-2;j<3;j++)for(let z of [-.41,.4])hut(j*.38,z,pick([rust,0x325258,0x997044,sand]));for(let j=0;j<19;j++){let x=r()*1.7-.85;person(x,r()*.25-.12,.097,black);glow(P(x,.29+.15*x*x,.07),.067)}for(let j=0;j<18;j++)pine(r()*1.5-.75,-.78,.41)}
if(i==8||i==0){
 let edge=pieces[i].rim
 for(let k=0;k<144;k++){
 let a=k*pi/72,v=edge[k>>1].clone().lerp(edge[((k>>1)+1)%72],k%2*.5)
 let b=.608+.043*sin(5*a)+.031*sin(9*a)
 let x=i?v.x*2.85:-.15+b*cos(a),z=i?v.z*2.85:b*sin(a)
 if(z>0&&(i?abs(x-.69)<.135:abs(x+.44)<.19))continue
 let t=abs(sin(k*312.42)),w=i?.051+.053*t:.015+.046*t
 rod(V(x,-.073,z),V(x+.058*sin(21*k),i?.067+.062*t+.036*sin(k*.31):.033+.05*t,z+.043*cos(k*8)),w*1.36,[0x645d51,0x596052,0x554b44,0x3e4140,0x666253][k%5],5,w*.74)
 }
}
works(i);extra(i);zone=-1;aftermath(i);bake(parent)}
for(let i=0;i<12;i++){shell(i);district(i)}
const pools=[0,8].map(i=>{
 let {g,rim}=pieces[i],level=i?.105:.037,mirror=new T.Scene(),eye=V(),buf=new T.WebGLRenderTarget(384,384)
 let u={eye:{value:eye},stage:{value:level},image:{value:buf.texture},tm:{value:0},lamp:{value:new T.Vector2(...(i?[-.09,-.14]:[0,.74]))}}
 let m=new T.Mesh(g.children.find(o=>o.geometry?.attributes.siteId).geometry,new T.ShaderMaterial({uniforms:u,vertexColors:true,side:T.DoubleSide,vertexShader:`
 uniform vec3 eye; uniform float stage; varying vec4 tint;
 void main(){float h=position.y-stage;tint=vec4(color,h);
 gl_Position=vec4((position.xz+eye.xz*h/max(.06,eye.y))/3.3*2.,h*.5,1.);}`,
 fragmentShader:`varying vec4 tint;void main(){if(tint.a<.001)discard;gl_FragColor=vec4(tint.rgb,1.);}`}))
 m.frustumCulled=false;mirror.add(m)
 let geo=new T.BufferGeometry,pts=[],center=[i?0:-.15,level,0,0]
 let bank=rim.map((v,k)=>{let a=k*pi/36,b=.594+.043*sin(5*a)+.031*sin(9*a)
 return i?[v.x*2.83,level,v.z*2.83,1]:[-.15+cos(a)*b,level,sin(a)*b,1]})
 function seam(a,b){let A=[a[0],-.02,a[2],1],B=[b[0],-.02,b[2],1];pts.push(a,b,A,A,b,B)}
 bank.forEach((v,k)=>{let b=bank[(k+1)%72];pts.push(center,v,b);seam(v,b)})
 if(!i){let F=(t,s)=>[-.433-.081*t+.04*sin(t*6)+s*(.074+.014*sin(t*12)),level-.001,.32+.854*t,1]
 for(let k=0;k<22;k++){let a=F(k/22,-1),b=F(k/22,1),c=F((k+1)/22,-1),d=F((k+1)/22,1);pts.push(a,b,c,c,b,d);seam(a,c);seam(b,d)}}
 geo.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(a=>a.slice(0,3)),3))
 geo.setAttribute('shore',new T.Float32BufferAttribute(pts.map(a=>a[3]),1))
 let mat=new T.ShaderMaterial({uniforms:u,transparent:true,side:T.DoubleSide,depthWrite:false,vertexShader:`
 attribute float shore;varying vec4 loc;void main(){loc=vec4(position,shore);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec4 loc;uniform sampler2D image;uniform vec3 eye;uniform float tm,stage;uniform vec2 lamp;
 void main(){
 vec2 p=loc.xz,d=normalize(eye.xz+vec2(.0001)),s=vec2(d.y,-d.x);
 float x=dot(p,s),z=dot(p,d),t=tm*1.14;
 float a=sin(z*91.+3.*sin(x*14.+t)+t*2.)+.54*sin(z*181.-x*38.-t*3.)+.39*sin(z*257.+3.*sin(x*31.)+t);
 float b=sin(71.*length(p-vec2(.31,.28))-3.*t)*exp(-4.*length(p-vec2(.31,.28)));
 float wave=.72*a+b+.48*sin(56.*x+sin(z*62.)*2.+t)*cos(129.*z+t);vec4 refl=texture2D(image,.5+(p+.017*wave*d+.005*sin(45.*z+2.*t)*s)/3.3);
 vec3 c=mix(vec3(.016,.11,.136),vec3(.15,.312,.40),.45+.16*wave+.15*sin(x*11.+sin(z*18.)));
 c=mix(c,vec3(.009,.037,.046)+refl.rgb*.55,.93*refl.a);
 float nearEdge=smoothstep(.92,1.,loc.w+.02*wave);
 c+=vec3(.29,.55,.57)*(smoothstep(1.38,1.94,wave)*.63+nearEdge*(.18+.1*a));
 vec2 v=p-lamp;float l=dot(v,d);
 c+=vec3(1.,.47,.128)*exp(-abs(dot(v,s)+.023*wave)*21.-abs(l)*1.6)*(.28+.7*smoothstep(.1,1.48,wave))*(stage>.09?smoothstep(0.,.31,l):1.);
 if(loc.y<stage-.002)c*=.37;
 gl_FragColor=vec4(c*vec3(.47,.57,.65),.74+.18*refl.a);
 #include <colorspace_fragment>
 }`})
 g.add(new T.Mesh(geo,mat))
 return ()=>{if(!g.visible)return;u.tm.value=clock;let dir=V(0,0,1).applyQuaternion(g.quaternion.clone().invert())
 if(dir.distanceTo(eye)<.008)return;eye.copy(dir);gl.setRenderTarget(buf);gl.setClearColor(0,0);gl.render(mirror,cam);gl.setRenderTarget(null)}
})

let routes=[]
function line(i,j,h,bend,passengers){
 let [x,y,z,s]=layout[i],[X,Y,Z,S]=layout[j]
 let a=V(x,y+h*s,z),b=V(X,Y+h*S,Z)
 let path=new T.CatmullRomCurve3([a,V(x+.73,a.y,z+bend*.7),V((x+X)/2,(a.y+b.y)*.5,(z+Z)*.5+bend),V(X-.73,b.y,Z+bend*.7),b])
 let at=(t,w=0,u=0)=>{let p=path.getPointAt(t),d=path.getTangentAt(t);return p.add(V(-d.z*w,u,d.x*w))}
 parent=core
 for(let k=0;k<58;k++){
 let t=k/58,e=(k+1)/58
 for(let f of [-1,1]){
 rod(at(t,.066*f),at(e,.066*f),.013,stone,5)
 rod(at(t,.106*f,-.078),at(e,.106*f,-.078),.016,rust,4)
 rod(at(t,.111*f),at(e,.111*f,-.08),.009,steel,4)
 }
 rod(at(t,-.123,-.019),at(t,.123,-.019),.023,0x634733,4)
 if(k%10==0&&(k<18||k>40)){for(let q of [-1,1]){
 rod(at(t,q*.084,-.057),at(t,q*.07,-.81),.024,steel,4)
 rod(at(t,q*.084,-.32),at(e+.044,q*.09,-.03),.023,rust,5)}
 glow(at(t,.123,.01),.122)}
 }
 for(let side of [-.143,.143]){
 let H=(t,y)=>at(t,side,y)
 for(let k=0;k<28;k++){
 let t=.30+k/70,e=t+1/70
 rod(H(t,-.026),H(e,-.026),.019,0x94816a,5)
 if(k%4==0){rod(H(t,0),H(t,.113),.007,black,4);glow(H(t,.115),.106)}
 if(i==1){
 let height=t=>.038+.268*sin((t-.3)*pi/.4)
 rod(H(t,height(t)),H(e,height(e)),.017,0x83533a,5)
 if(k%2==0){rod(H(t,0),H(t,height(t)),.008,steel,4);rod(H(t,0),H(t+2/70,height(t+2/70)),.01,rust,4)}
 }else{
 let bottom=k=>-.585+.44*Math.sqrt(max(0,1-(k/14-1)**2))
 rod(H(t,bottom(k)),H(e,bottom(k+1)),.033,0x90745c,6)
 rod(H(t,bottom(k)-.078),H(e,bottom(k+1)-.078),.015,steel,4)
 rod(H(t,bottom(k)-.078),H(e,bottom(k+1)),.009,rust,4)
 if(k%2==0)rod(H(t,-.04),H(t,bottom(k)),.014,steel,4)
 }}
}

for(let t of [.306,.694]){
 let A=at(t),D=path.getTangentAt(t).multiplyScalar(t>.5?-1:1)
 for(let k=0;k<16;k++){let F=a=>at(t,.193*cos(a),.048+.197*sin(a));let p=F(pi*k/16),q=F(pi*(k+1)/16)
 rod(p,q,.052,0xb6a189);rod(p.clone().addScaledVector(D,.042),q.clone().addScaledVector(D,.042),.012,0x595046,4);quad(p,q,q.clone().addScaledVector(D,-.26),p.clone().addScaledVector(D,-.26),steel)
 tri(A.clone().addScaledVector(D,-.19),p.clone().addScaledVector(D,-.19),q.clone().addScaledVector(D,-.19),black)}
 glow(at(t,0,.186),.27)}
 bake(core)
 let cars=[]
 for(let n=0;n<passengers;n++){
 let g=new T.Group;core.add(g);parent=g;cars.push(g)
 box(0,0,.331,.143,.132,i==1?0x748591:0xc9beac,.022);box(0,0,.343,.152,.023,steel,.15);box(0,0,.337,.15,.021,i==1?0x395c78:red,.04)
 for(let k=-2;k<=2;k++){box(.059*k,0,.046,.15,.052,lit,.08);for(let z of [-.077,.077])glow(V(.059*k,.104,z),.089)}
 for(let side of [-1,1]){box(.112*side,0,.059,.127,.032,black,.003);box(.163*side,0,.011,.124,.049,black,.081);glow(V(.18*side,.06,0),.15)}
 bake(g)}
 routes.push({cars,path,len:path.getLength()})
}
line(3,4,-.413,1.15,5);line(1,2,-.403,.89,4)
parent=core
let highway=new T.CatmullRomCurve3([V(-1.68,-.44,.65),V(-1.01,-.8,1.34),V(.5,-1.41,1.39),V(2.07,-1.57,.95),V(1.42,-2.27,.73),V(.19,-2.93,1.36),V(-.45,-3.84,1.53)])
function highwayAt(t,w=0,h=0){let d=highway.getTangentAt(t);return highway.getPointAt(t).add(V(-d.z*w,h,d.x*w))}
for(let j=0;j<96;j++){let t=j/96,e=(j+1)/96
 quad(highwayAt(t,-.157),highwayAt(e,-.157),highwayAt(e,.157),highwayAt(t,.157),0x494848)
 for(let f of [-.151,.151]){
 rod(highwayAt(t,f,-.024),highwayAt(e,f,-.024),.035,stone,4)
 rod(highwayAt(t,f,.039),highwayAt(e,f,.039),.008,sand,4)
 if(j%2==0)rod(highwayAt(t,f),highwayAt(t,f,.04),.009,steel,4)}
 if(j%3==0)rod(highwayAt(t,0,.005),highwayAt(e,0,.005),.007,sand,4)
 if(j%12==3){rod(highwayAt(t,0,-.04),highwayAt(t,0,-.47-r()*.52),.06,stone,6);glow(highwayAt(t,.14,.051),.09)}
}
for(let [i,j] of [[0,1],[0,2],[9,10]]){
let a=V(...layout[i]),b=V(...layout[j]);if(i==0){b.x+=j==1?.88:-.87;b.z-=.36;b.y+=.21}let d=b.clone().sub(a).normalize(),n=V(-d.z,0,d.x).normalize()
for(let k=0;k<22;k++){let p=a.clone().lerp(b,k/22).add(V(0,-.21,0)),q=a.clone().lerp(b,(k+1)/22).add(V(0,-.21,0));rod(p,q,.072,0x574e41,4)
for(let w of [-.066,.066]){let l=p.clone().addScaledVector(n,w),h=q.clone().addScaledVector(n,w);rod(l,h,.009,steel);if(k%2==0)rod(l,l.clone().add(V(0,.1,0)),.008,steel);rod(l.add(V(0,.1,0)),h.add(V(0,.1,0)),.008,sand)}}}
for(let [i,j] of [[0,1],[0,2],[9,10],[11,10],[2,4],[1,3],[6,11]]){
 let a=V(...layout[i]),b=V(...layout[j])
 for(let w of [-.068,.068]){
 let F=t=>a.clone().lerp(b,t).add(V(w,-.62*sin(t*pi),w))
 for(let l=0;l<22;l++)rod(F(l/22),F((l+1)/22),.008,black,4)
 }}
bake(core)
let trucks=[]
for(let j=0;j<3;j++){parent=new T.Group;core.add(parent);trucks.push(parent);car(0,0,j?0x7d6346:steel);parent.scale.setScalar(.64);bake(parent)}

let cv=document.createElement('canvas');cv.width=cv.height=128;let ctx=cv.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);[1,.9,.29,.085,0].forEach((a,i)=>grad.addColorStop([0,.09,.21,.53,1][i],'rgba(255,255,255,'+a+')'));ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
let tex=new T.CanvasTexture(cv),materials={}
for(let group of new Set(glows.map(a=>a[0]))){
let pp=[],cc=[],ss=[]
for(let [o,p,s,c] of glows)if(o==group){pp.push(...p.toArray());cc.push(...new T.Color(c).toArray());ss.push(s)}
let g=new T.BufferGeometry
for(let [a,v,n] of [['position',pp,3],['color',cc,3],['diam',ss,1]])g.setAttribute(a,new T.Float32BufferAttribute(v,n))
let m=new T.ShaderMaterial({uniforms:{px:{value:1}},vertexShader:'attribute vec3 color;attribute float diam;varying vec3 tint;uniform float px;void main(){tint=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z-=.0003;gl_PointSize=max(1.,diam*px*length(modelMatrix[0].xyz));}',fragmentShader:'varying vec3 tint;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(sqrt(tint)*1.24,exp(-d*11.)*1.09);}',transparent:true,depthWrite:false,blending:T.AdditiveBlending})
let lights=new T.Points(g,m);lights.onBeforeRender=()=>m.uniforms.px.value=U*gl.getPixelRatio();group.add(lights)}
let mist=[]
for(let [o,p] of smoke)for(let i=0;i<9;i++){let f=new T.Sprite(new T.SpriteMaterial({map:tex,color:0xbbc5c6,transparent:true,opacity:.35,depthWrite:false}));o.add(f);mist.push([f,p,r()])}
let clouds=[]
for(let j=0;j<7;j++){
 let c=document.createElement('canvas');c.width=512;c.height=128;let g=c.getContext('2d')
 for(let n=0;n<240;n++){let x=r()*395+58,y=62+(r()-.5)*36+sin(x*.027)*11,rad=r()*34+8,d=g.createRadialGradient(x,y,0,x,y,rad);d.addColorStop(0,'rgba(174,199,210,.16)');d.addColorStop(1,'rgba(115,150,180,0)');g.fillStyle=d;g.fillRect(x-rad,y-rad,rad*2,rad*2)}
 let f=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:.36,depthWrite:false}));core.add(f);f.scale.set(3.2+r()*2,1.15,1);clouds.push(f)}

let W,H,U,mode=0,focus=8,yaw=0,pitch=0,zoom=1,clock=0,paused=false,drag=null,spin=.039,wait=0,elapsed=0,prevTime=0,transition=0,from=[],oldCore,oldRot,turn=0
const clamp=(v,l,h)=>max(l,min(h,v))
const ids=[8,0,1,2,3,4,5,6,9,10,11]
function size(){W=innerWidth;H=innerHeight;dusk.position.x=W/H<.95?-6:6;sky.position.x=W/H<.95?3:-3;U=min(W*.936/7.38,H*.726/10.47);gl.setPixelRatio(min(devicePixelRatio,2,1700/max(W,H)));gl.setSize(W,H);Object.assign(cam,{left:-W/2/U,right:W/2/U,top:H/2/U,bottom:-H/2/U});cam.updateProjectionMatrix()}
size();onresize=size
// Push past the ruined railings into a second view of the same flooded valley.
const vista=document.createElement('div')
vista.id='vista'
vista.innerHTML='<div class="ruins"></div><picture><source media="(max-aspect-ratio:1/1)" srcset="night-tall.webp?v=11"><img alt="" src="night-wide.webp?v=11" decoding="async"></picture><div class="haze"></div>'
document.body.insertBefore(vista,gl.domElement)
const [ruins,night,haze]=vista.children, moon=night.querySelector('img')
let depth=0,departure=0,destination=0,started=0,ready=0,previousDepth=-1
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
function travel(m){
 departure=depth;destination=m===1?1:m===3?destination:0;started=elapsed
}
function atmosphere(dt){
 const smooth=x=>x*x*x*(x*(6*x-15)+10)
 let k=smooth(clamp((elapsed-started)/1.62,0,1))
 depth=departure+(destination-departure)*k
 if(moon.complete&&moon.naturalWidth)ready=min(1,ready+dt*1.6)
 const alpha=depth*smooth(ready)
 if(previousDepth===alpha)return
 previousDepth=alpha
 const move=quiet.matches?0:alpha
 const fog=4*alpha*(1-alpha)
 ruins.style.transform='scale('+(1+.255*move)+')'
 night.style.opacity=alpha
 night.style.transform='scale('+(quiet.matches?1:1+.105*(1-move))+')'
 haze.style.opacity=quiet.matches?0:fog*.62
 haze.style.transform='translate3d('+(move*17-9)+'%,'+(move*8-4)+'%,0)'
}

function state(m,i=8){travel(m);
from=pieces.map(({g})=>[g.position.clone(),g.quaternion.clone(),g.scale.x]);oldRot=core.quaternion.clone();oldCore=core.scale.x;transition=elapsed;mode=m;focus=i;zoom=1;wait=elapsed+2;pitch=0;yaw=0;turn=0
$('nav').hidden=m!=3;$('open').textContent=m==0?'Разделы':m==1?'Собрать':'К островам'
if(m==3){
 chapterLink($('note'),names[i])
 $('note').append(document.createElement('br'),desc[i])
}else $('note').textContent=m==0?'Поверни архипелаг или выбери остров':''
$('flip').textContent=m==1?'↺':'↻';$('flip').ariaLabel=m==1?'Вернуть ракурс':'Повернуть'
$('list').hidden=m!=1
}
let labels=names.map((s,i)=>{if(i==7)return null
let b=document.createElement('button');b.textContent=s;b.id='island'+i;b.onclick=()=>state(3,i);$('list').append(b);return b})
$('open').onclick=()=>state(mode==1?0:1)
$('pause').onclick=()=>{$('pause').textContent=(paused=!paused)?'▷':'Ⅱ';$('pause').ariaLabel=paused?'Продолжить':'Пауза'}
function change(step){state(3,ids[(ids.indexOf(focus)+step+ids.length)%ids.length])}
$('prev').onclick=()=>change(-1);$('next').onclick=()=>change(1)
$('flip').onclick=()=>{if(mode==1){pieces.forEach(o=>o.angle=0);return}turn+=pi;wait=elapsed+3}
window.onkeydown=e=>{if(e.key=='Escape')state(mode==3?1:0);if(mode==3&&e.key.startsWith('Arrow'))change(e.key=='ArrowLeft'?-1:1)}
let ray=new T.Raycaster
function hit(x,y){ray.setFromCamera({x:x/W*2-1,y:1-y/H*2},cam);let obj=ray.intersectObjects(pieces.map(p=>p.g.children.find(o=>o.isMesh&&o.geometry.attributes.color)),false).find(k=>k.object.parent.visible)
let i=obj?pieces.findIndex(p=>p.g==obj.object.parent):-1
if(i<0&&mode==1)i=pieces.findIndex(p=>p.point&&Math.hypot(p.point[0]-x,p.point[1]-y)<max(21,p.point[2]*1.18))
return i==7?8:i}
window.addEventListener('pointerdown',e=>{if(e.target.closest('button,a'))return;let i=mode==1?hit(e.clientX,e.clientY):-1;drag={x:e.clientX,y:e.clientY,a:yaw,b:pitch,i,initial:pieces[i]?.angle||0,moved:false};wait=elapsed+5})
window.addEventListener('pointermove',e=>{if(!drag)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5)drag.moved=true;if(mode==1){if(pieces[drag.i])pieces[drag.i].angle=drag.initial+dx*.022;return}yaw=drag.a+dx*.009;pitch=clamp(drag.b+dy*.009,-1.52,1.52)})
window.addEventListener('pointerup',e=>{if(!drag)return;if(!drag.moved&&mode<2){let i=hit(e.clientX,e.clientY);if(i>=0)state(3,i)}drag=null})
window.onpointercancel=()=>drag=null;onwheel=e=>{if(mode!=1)zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.6,mode==3&&focus==1?3.5:2.3)}
let pinch=0
gl.domElement.ontouchmove=e=>{if(mode!=1&&e.touches.length==2){let [a,b]=e.touches,v=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(pinch)zoom=clamp(zoom*v/pinch,.6,mode==3&&focus==1?3.5:2.3);pinch=v;drag=null;e.preventDefault()}}
gl.domElement.ontouchend=()=>pinch=0
let quat=(a,b)=>new T.Quaternion().setFromEuler(new T.Euler(a,b,0,'XYZ'))
let tall=[[.5,.085,1.43],[.176,.214,.89],[.819,.223,.935],[.176,.389,.94],[.824,.409,.91],[.5,.913,1.08],[.815,.792,.9],[.50,.48,.134],[.5,.482,1.2],[.177,.778,.92],[.236,.586,.907],[.762,.611,.913]]
let wide=[[.5,.114,1.4],[.166,.149,1.03],[.833,.16,1.01],[.293,.344,1],[.716,.354,1.02],[.495,.866,1.09],[.812,.759,1],[.5,.49,.13],[.5,.501,1.23],[.185,.77,1],[.127,.465,.95],[.874,.467,1]]
function draw(dt){
elapsed+=dt;if(!paused){clock+=dt;if(!drag&&elapsed>wait&&mode!=1)yaw+=dt*spin}
let step=turn*(1-Math.exp(-dt*5));yaw+=step;turn-=step
let u=clamp((elapsed-transition)/1.13,0,1),t=u*u*(3-2*u),q=quat(.32+pitch,yaw),s=zoom
core.scale.setScalar(max(.00001,T.MathUtils.lerp(oldCore,mode==0?zoom:0,t)));core.visible=core.scale.x>.01;core.quaternion.slerpQuaternions(oldRot,q,t)
pieces.forEach(({g,angle},i)=>{
let [x,y,z,k]=layout[i],float=.041*sin(clock*.81+i*2.7),p=V(x,y+float,z).applyQuaternion(q).multiplyScalar(s),rot=q.clone(),sc=k*s
if(mode==1){
let portrait=W/H<.95,aw=min(W,1.56*H),top=H<550?40:max(82,H*.11),bottom=H<550?53:max(85,H*.108),room=H-top-bottom
let [ax,ay,factor]=(portrait?tall:wide)[i]
if(H<550&&i==5)ay=.80;if(portrait&&H<690&&i==5)ay=.891;let unit=portrait?min(aw*.081,room*.062):min(aw*.061,room*.075)
let rad=unit*factor,X=W*.5+(ax-.5)*aw,Y=top+ay*room+1.6*sin(clock+i)
p=V((X-W/2)/U,(H/2-Y)/U,0);rot=quat(.382,(angle||0)+.16*sin(.4*clock+i*3));sc=rad/U
pieces[i].point=[X,Y,rad]
if(labels[i]){
let b=labels[i];b.style.transform='translate3d('+X+'px,'+(Y+rad*1.04+(H<550?7:12))+'px,0) translate(-50%,-50%)';b.style.opacity=clamp((t-.72)/.28,0,1);b.style.pointerEvents=t>.88?'auto':'none'}
}
if(mode==3){p=V(0,.1,0);rot=quat((focus==1?.605:.39)+pitch,yaw-(focus==1?.50:.24));sc=i==focus?zoom*2.1:.00001
// Keep the motor pool under the camera when inspecting either side of the formation.
if(i==1&&focus==1&&zoom>1)p.add(V(.42,-.082,-.070).applyQuaternion(rot).multiplyScalar((zoom-1)*2.1))}
let [a,b,c]=from[i];g.position.lerpVectors(a,p,t);g.scale.setScalar(max(.00001,T.MathUtils.lerp(c,sc,t)));g.quaternion.slerpQuaternions(b,rot,t);g.visible=g.scale.x>.01})
routes.forEach(({path,cars,len},index)=>{let phase=(clock*(index?.125:.113)+.39+index*.28)%2,mid=(phase<1?phase:2-phase)*1.01-.005
cars.forEach((g,j)=>{let a=mid+(.5*(cars.length-1)-j)*.354/len;g.visible=a>.147&&a<.853;if(!g.visible)return;g.position.copy(path.getPointAt(a));let d=path.getTangentAt(a);g.rotation.set(0,-Math.atan2(d.z,d.x),Math.asin(d.y),'YXZ')})})
trucks.forEach((g,i)=>{let a=(clock*.044+.32-i*.058)%1,d=highway.getTangentAt(a);g.position.copy(highwayAt(a,.052,.007));g.rotation.set(0,-Math.atan2(d.z,d.x),Math.asin(d.y),'YXZ')})
sweep(clock);atmosphere(dt)
falls.forEach(o=>{o.uniforms.time.value=clock;o.uniforms.fade.value=T.MathUtils.lerp(o.uniforms.fade.value,mode==1?0:1,t);o.userData.fall.visible=o.uniforms.fade.value>.01})
clouds.forEach((f,i)=>{f.position.set(2.1*sin(clock*.112+i*7.7),3.25-i*1.14+.09*sin(clock*.3+i),i%2?1.69:-.69);f.material.opacity=i%2?.17:.32})

for(let [f,p,v] of mist){let t=(v+clock*.29)%1;f.position.copy(p).add(V(t*t*.34,t*.91,0));f.scale.setScalar(.23+t*.61);f.material.opacity=.39*(1-t)}
closeLight.value=T.MathUtils.lerp(closeLight.value,mode==3?1:0,t)
 sun.intensity=1.41+.71*closeLight.value
 fill.intensity=.39+.28*closeLight.value;dusk.intensity=1.44-.86*depth;sky.intensity=2.74+.34*depth
 pools.forEach(f=>f());gl.render(scene,cam)}
function frame(ms){if(!$('reader').open)draw(clamp((ms-prevTime)/1000,0,.12));prevTime=ms;requestAnimationFrame(frame)}
state(0);draw(2);clock=0;wait=5;document.getElementById("load").remove();requestAnimationFrame(frame)
