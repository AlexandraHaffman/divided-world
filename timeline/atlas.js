/* Отдельный пространственный прототип. Источник фактов — data/events.json. */
const $ = id => document.getElementById(id);
const icons = {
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
const independent={key:'independent',name:'Независимые',col:'#91a4b8'};
const factions=[...window.FACTIONS_INFO,independent];
const factionByName=new Map(factions.map(f=>[f.name,f]));
const defaultFactions=['america','tenebrion','arcadia','forge','rakshasy'];
const state={events:[],portraits:{},enabled:new Set(defaultFactions),center:1999.945,zoom:1,zoomTarget:1,panX:0,zoomAnimation:0,warpPoints:[],expanded:null,markers:[],frame:0,drag:null,sheet:null};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateValue=s=>{const [d,m,y]=s.split('.').map(Number);return y+(Date.UTC(y,m-1,d)-Date.UTC(y,0,1))/(Date.UTC(y+1,0,1)-Date.UTC(y,0,1))};
const dateText=e=>e.endDate||e.end?`${e.date} — ${e.endDate||e.end}`:e.date;
const owned=e=>{const raw=e.factions||e.faction;return (Array.isArray(raw)?raw:[raw]).map(n=>factionByName.get(n)||factions.find(f=>f.key===n)).filter(Boolean)};
const visible=()=>state.events.filter(e=>owned(e).some(f=>state.enabled.has(f.key)));
const gapScore=d=>.25*Math.min(d,1)+.85*Math.log1p(Math.max(0,d));
function rebuildWarp(){
  const years=[...new Set(visible().flatMap(e=>[e.when,...(e.until?[e.until]:[])]))].sort((a,b)=>a-b);
  if(!years.length)years.push(1975,2023);
  let score=0;state.warpPoints=years.map((year,i)=>{if(i)score+=gapScore(year-years[i-1]);return {year,score}});
}
function warp(year){
  const p=state.warpPoints;if(year<=p[0].year)return p[0].score-gapScore(p[0].year-year);
  if(year>=p.at(-1).year)return p.at(-1).score+gapScore(year-p.at(-1).year);
  let lo=0,hi=p.length-1;while(hi-lo>1){let mid=(lo+hi)>>1;if(p[mid].year<=year)lo=mid;else hi=mid}
  const a=p[lo],b=p[hi];return a.score+(b.score-a.score)*(year-a.year)/(b.year-a.year);
}
function unwarp(score){let lo=1700,hi=2300;for(let i=0;i<42;i++){let mid=(lo+hi)/2;if(warp(mid)<score)lo=mid;else hi=mid}return (lo+hi)/2}
function clampYear(y){return Math.max(1800,Math.min(2200,y))}
function setCenter(y){state.center=clampYear(y);requestRender()}
function requestRender(){if(!state.frame)state.frame=requestAnimationFrame(()=>{state.frame=0;render()})}
function icon(cat){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[cat]||icons.other}"/></svg>`}
function shortTitle(title){return title.split(/\s+/).slice(0,3).join(' ')}
function yFor(when,h){let delta=(warp(when)-warp(state.center))/state.zoom;return h*.76-(h*.17*delta)/(1+.16*Math.abs(delta))}
function cameraScale(){return 1+Math.max(0,1/state.zoom-1)*.7}
function render(){
  const world=$('world'),w=world.clientWidth,h=world.clientHeight;if(!w||!h)return;
  const active=factions.filter(f=>state.enabled.has(f.key)),n=active.length,far=h*.22,near=h*1.22,vanish=-h*.20;
  world.classList.toggle('single',n===1);
  world.classList.toggle('close-up',state.zoom<=.78);
  const pitch=(w-8)/n;
  const cameraZoom=cameraScale();
  const spread=y=>{if(y<far)return .10*Math.max(0,(y-vanish)/(far-vanish))*cameraZoom;const t=Math.min(1,(y-far)/(near-far));return (.10+1.64*Math.pow(t,.92))*cameraZoom};
  const laneX=(i,y)=>w/2+state.panX+(i-(n-1)/2)*pitch*spread(y);
  const edge=(i,y,side)=>w/2+state.panX+(i-(n-1)/2+side)*pitch*spread(y);
  let svg='';
  for(let i=0;i<n;i++){
    const f=active[i],col=f.col,ls=edge(i,near,-.46),rs=edge(i,near,.46),lf=edge(i,vanish,-.46),rf=edge(i,vanish,.46);
    svg+=`<path d="M${lf} ${vanish}L${rf} ${vanish}L${rs} ${near}L${ls} ${near}Z" fill="${col}" fill-opacity=".085" stroke="${col}" stroke-opacity=".26" stroke-width=".75"/>`;
    svg+=`<path d="M${laneX(i,vanish)} ${vanish}L${laneX(i,near)} ${near}" stroke="${col}" stroke-opacity=".44" stroke-width="${n===1?2.2:1.15}" fill="none"/>`;
    if(n===1){svg+=`<path d="M${edge(i,vanish,-.24)} ${vanish}L${edge(i,near,-.24)} ${near}M${edge(i,vanish,.24)} ${vanish}L${edge(i,near,.24)} ${near}" stroke="${col}" stroke-opacity=".14" fill="none"/>`}
  }
  const cy=Math.floor(state.center);
  let previousTick=-1000;for(let year=cy-8;year<=cy+8;year++){
    const y=yFor(year,h);if(y<h*.23||y>h*.91||Math.abs(y-previousTick)<45)continue;previousTick=y;
    const current=year===cy;
    const glow=current?'.42':'.19';
    for(let i=0;i<n;i++){
      const left=edge(i,y,-.31),right=edge(i,y,.31);
      svg+=`<path d="M${left} ${y}L${right} ${y}" fill="none" stroke="#b9e8f4" stroke-opacity="${glow}" stroke-width="${current?1.25:.85}" stroke-linecap="round"/>`;
    }
    const outer=edge(0,y,-.48),outside=outer-8,detached=outside>39;
    const labelX=detached?outside:11;
    const labelSize=(9+2*y/h).toFixed(1);
    svg+=`<g class="year-tick"><path d="M${labelX} ${y-2}v5" stroke="#a4d9e8" stroke-opacity="${current?'.7':'.38'}" stroke-width=".9"/><text x="${labelX}" y="${y-8}" text-anchor="${detached?'end':'start'}" fill="${current?'#d8f6ff':'#a7bdc9'}" font-size="${labelSize}" font-family="monospace" stroke="#06131c" stroke-width="3" stroke-linejoin="round" paint-order="stroke fill">${year}</text></g>`;
  }
  const copies=[];
  for(const e of visible()){
    const y=yFor(e.when,h);if(y<Math.max(far+14,h*.20)||y>near+30)continue;
    for(const f of owned(e)){const i=active.findIndex(a=>a.key===f.key);if(i<0)continue;const x=laneX(i,y);if(x<22||x>w-22)continue;copies.push({e,f,i,x,y,dist:Math.abs(warp(e.when)-warp(state.center))})}
  }
  // На одной дорожке близкие даты складываются в раскрываемый знак.
  const groups=[];
  for(const c of copies.sort((a,b)=>a.i-b.i||a.y-b.y)){
    const prev=groups.at(-1);
    if(prev&&prev.i===c.i&&Math.abs(prev.y-c.y)<35){prev.items.push(c);prev.y=(prev.y*(prev.items.length-1)+c.y)/prev.items.length;prev.x=laneX(c.i,prev.y)}
    else groups.push({i:c.i,x:c.x,y:c.y,items:[c]});
  }
  // Отрезки периодов и связи общих событий читаются под значками.
  for(const e of visible()){
    if(e.until){const a=yFor(e.when,h),b=yFor(e.until,h);for(const f of owned(e)){const i=active.findIndex(x=>x.key===f.key);if(i<0)continue;svg+=`<path d="M${laneX(i,Math.max(far,a))} ${Math.max(far,a)}L${laneX(i,Math.max(far,b))} ${Math.max(far,b)}" stroke="${f.col}" stroke-width="5" stroke-opacity=".4" stroke-linecap="round"/>`}}
    const fs=owned(e).filter(f=>state.enabled.has(f.key));if(fs.length<2)continue;
    const y=yFor(e.when,h);if(y<far||y>near)continue;
    const indices=fs.map(f=>active.findIndex(a=>a.key===f.key)).sort((a,b)=>a-b);
    svg+=`<path d="M${laneX(indices[0],y)} ${y-18}L${laneX(indices.at(-1),y)} ${y-18}" stroke="#b5e7f2" stroke-opacity=".4" stroke-width=".8" stroke-dasharray="3 4"/>`;
  }
  $('scene').setAttribute('viewBox',`0 0 ${w} ${h}`);$('scene').innerHTML=svg;
  const labelCandidates=groups.filter(g=>g.items.length===1&&g.y>h*.37&&g.y<h*.81).sort((a,b)=>a.items[0].dist-b.items[0].dist||b.items[0].e.rank-a.items[0].e.rank);
  const labeled=[];if(state.zoom>.78)for(const g of labelCandidates){if(labeled.length>=2)break;if(labeled.every(q=>Math.abs(q.y-g.y)>67||Math.abs(q.x-g.x)>145))labeled.push(g)}
  $('markers').replaceChildren();state.markers=[];
  for(const g of groups){
    const c=g.items[0],e=c.e,f=c.f,m=document.createElement('div'),isGroup=g.items.length>1;
    m.className=`marker${isGroup?' group':''}${g.y<h*.38?' far':''}${c.dist<1?' is-near':''}`;
    m.style.left=g.x+'px';m.style.top=g.y+'px';m.style.setProperty('--fc',f.col);m.dataset.rank=e.rank;
    const topVisibility=g.y<h*.42?Math.max(.08,(g.y-h*.18)/(h*.24)):1;
    const bottomVisibility=g.y>h*.83?Math.max(.22,(h-g.y)/(h*.17)):1;
    m.style.opacity=Math.min(topVisibility,bottomVisibility).toFixed(2);
    m.style.setProperty('--marker-scale',(1/state.zoom).toFixed(2));
    m.style.setProperty('--label-shift',`${Math.max(0,78-g.x)-Math.max(0,g.x-(w-78))}px`);
    const cat=isGroup?'group':(/основан|основани|учрежден/i.test(e.title)?'founding':e.type);
    m.innerHTML=`<i class="stem"></i><div class="badge">${icon(cat)}</div>${isGroup?`<span class="count">${g.items.length}</span>`:''}${labeled.includes(g)?`<span class="marker-label">${esc(shortTitle(e.title))}</span>`:''}`;
    $('markers').append(m);state.markers.push({...g,hitY:g.y-23});
  }
  if(state.expanded){const g=state.markers.find(g=>g.items.some(c=>c.e.id===state.expanded)&&g.items.length>1);if(g)showGroup(g);else state.expanded=null}
  renderPeeks(w,h);
  $('yearLabel').textContent=String(Math.floor(state.center));
  const nearest=visible().slice().sort((a,b)=>Math.abs(a.when-state.center)-Math.abs(b.when-state.center))[0];
  $('nearest').textContent=nearest?`${nearest.date} · ${nearest.title.toUpperCase()}`:'НЕТ ВИДИМЫХ СОБЫТИЙ';
  $('sceneCaption').textContent=active.length===1?active[0].name.toUpperCase():'';
  const decade=Math.floor(state.center/10)*10,decadeCount=visible().filter(e=>e.year>=decade&&e.year<decade+10).length;
  $('periodContext').innerHTML=`<span>ДЕСЯТИЛЕТИЕ</span><strong>${decade}-е</strong><small>${decadeCount} ${decadeCount%10===1&&decadeCount%100!==11?'событие':decadeCount%10>=2&&decadeCount%10<=4&&(decadeCount%100<12||decadeCount%100>14)?'события':'событий'}</small>`;
  $('filterCount').textContent=active.length;
}
function renderPeeks(w,h){
  const box=$('peeks');box.replaceChildren();if(state.zoom>.78)return;
  const candidates=state.markers.filter(g=>g.y>h*.29&&g.y<h*.81&&g.x>25&&g.x<w-25).sort((a,b)=>Math.abs(a.y-h*.65)-Math.abs(b.y-h*.65));
  const used=[];
  for(const g of candidates){
    if(used.length>=3)break;
    const left=Math.max(8,Math.min(w-158,g.x-76)),top=Math.max(35,Math.min(h-95,g.y-89));
    if(used.some(r=>left<r.left+164&&left+164>r.left&&top<r.top+73&&top+73>r.top))continue;
    const c=g.items[0],button=document.createElement('button');button.className='event-peek';
    button.style.left=left+'px';button.style.top=top+'px';button.style.setProperty('--fc',c.f.col);
    button.style.setProperty('--peek-anchor',`${Math.max(12,Math.min(138,g.x-left))}px`);
    const date=document.createElement('small');date.textContent=c.e.date;
    const title=document.createElement('span');title.textContent=g.items.length>1?`${g.items.length} события`:shortTitle(c.e.title);
    button.append(date,title);button.onclick=e=>{e.stopPropagation();if(g.items.length>1){state.expanded=c.e.id;showGroup(g)}else openEvent(c.e,c.f)};
    box.append(button);used.push({left,top});
  }
}
function showGroup(g){
  document.querySelector('.group-options')?.remove();const el=document.createElement('div');el.className='group-options';
  const w=$('world').clientWidth,h=$('world').clientHeight;
  el.style.setProperty('--preview-color',g.items[0].f.col);
  el.style.left=Math.max(115,Math.min(w-115,g.x))+'px';el.style.top=Math.max(190,Math.min(h-15,g.y-24))+'px';
  const head=document.createElement('div');head.className='group-preview-head';head.textContent=`${g.items.length} СОБЫТИЯ · ${g.items[0].e.date}`;el.append(head);
  for(const c of g.items){const b=document.createElement('button');b.style.setProperty('--fc',c.f.col);b.innerHTML=icon(c.e.type);const span=document.createElement('span');span.textContent=c.e.title;const sm=document.createElement('small');sm.textContent=categoryNames[c.e.type]||categoryNames.other;span.append(sm);b.append(span);b.onclick=ev=>{ev.stopPropagation();state.expanded=null;el.remove();openEvent(c.e,c.f)};el.append(b)}
  $('markers').append(el);
}
function closeGroup(){state.expanded=null;document.querySelector('.group-options')?.remove()}
function openSheet(id){closeGroup();if(state.sheet)$(state.sheet).hidden=true;state.sheet=id;$(id).hidden=false;$('scrim').hidden=false}
function closeSheet(){if(state.sheet)$(state.sheet).hidden=true;state.sheet=null;$('scrim').hidden=true}
function openEvent(e,fromFaction){
  const card=$('eventSheet'),f=fromFaction||owned(e)[0]||independent;
  card.style.setProperty('--event-color',f.col);
  card.dataset.category=icons[e.type]?e.type:'other';
  $('eventMeta').textContent=`${dateText(e)} · ${(categoryNames[e.type]||categoryNames.other).toUpperCase()}`;
  const importance=$('eventSignificance');importance.replaceChildren();
  const label=document.createElement('span');label.textContent='ИСТОРИЧЕСКАЯ ЗНАЧИМОСТЬ';
  const meter=document.createElement('div');meter.className='significance-meter';meter.setAttribute('role','img');meter.setAttribute('aria-label',`Значимость: ${e.rank} из 5`);
  for(let i=1;i<=5;i++){const segment=document.createElement('i');if(i<=e.rank)segment.className='lit';meter.append(segment)}
  const value=document.createElement('b');value.textContent=`${e.rank}/5`;
  importance.append(label,meter,value);
  $('eventTitle').textContent=e.title;$('eventText').textContent=e.text||'';
  $('eventPlace').textContent=(Array.isArray(e.loc)?e.loc:[e.loc]).filter(Boolean).join(' · ');
  const people=$('eventPeople');people.replaceChildren();
  for(const p of state.portraits[e.id]||[]){if(!p.img)continue;const a=document.createElement('a');a.className='person';a.href=p.href;const im=document.createElement('img');im.src=p.img;im.alt=p.name;im.loading='lazy';const name=document.createElement('span');name.textContent=p.name;a.append(im,name);people.append(a)}
  openSheet('eventSheet');
}
function openFilter(){const list=$('factionList');list.replaceChildren();for(const f of factions){const l=document.createElement('label');l.style.setProperty('--fc',f.col);const checked=state.enabled.has(f.key);l.className=checked?'':'off';const input=document.createElement('input');input.type='checkbox';input.checked=checked;input.setAttribute('aria-label',f.name);input.onchange=()=>{if(!input.checked&&state.enabled.size===1){input.checked=true;return}if(input.checked)state.enabled.add(f.key);else state.enabled.delete(f.key);l.classList.toggle('off',!input.checked);state.panX=0;rebuildWarp();requestRender();updateSelection()};const sw=document.createElement('i'),name=document.createElement('span'),check=document.createElement('span');name.textContent=f.name;check.className='check';check.textContent=checked?'✓':'';input.onchange=(()=>{const fn=input.onchange;return()=>{fn();check.textContent=input.checked?'✓':''}})();const solo=document.createElement('button');solo.type='button';solo.className='solo';solo.textContent='соло';solo.setAttribute('aria-label',`Только ${f.name}`);solo.onclick=ev=>{ev.preventDefault();ev.stopPropagation();state.enabled=new Set([f.key]);state.panX=0;rebuildWarp();requestRender();openFilter()};l.append(input,sw,name,check,solo);list.append(l)}updateSelection();openSheet('filterSheet')}
function updateSelection(){$('selectionStatus').textContent=`Выбрано ${state.enabled.size} из ${factions.length}`}
function tapAt(x,y){const hits=state.markers.map(g=>({...g,d:Math.hypot(g.x-x,g.hitY-y)})).filter(g=>g.d<(g.items.length>1?39:30)).sort((a,b)=>a.d-b.d);if(!hits.length){closeGroup();return}const g=hits[0];if(g.items.length>1){state.expanded=g.items[0].e.id;showGroup(g)}else openEvent(g.items[0].e,g.items[0].f)}
function attachGestures(){const world=$('world');world.addEventListener('pointerdown',e=>{if(e.target.closest('.group-options,.event-peek'))return;world.setPointerCapture(e.pointerId);state.drag={x:e.clientX,y:e.clientY,lastY:e.clientY,lastT:performance.now(),velocity:0,score:warp(state.center),panX:state.panX,axis:null}});
  world.addEventListener('pointermove',e=>{const d=state.drag;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.axis){if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;d.axis=Math.abs(dx)>Math.abs(dy)*1.1?'x':'y'}if(d.axis==='x'){const limit=world.clientWidth*(cameraScale()-1)/2;state.panX=Math.max(-limit,Math.min(limit,d.panX+dx));requestRender();return}const now=performance.now(),dt=Math.max(1,now-d.lastT);d.velocity=(e.clientY-d.lastY)/dt;d.lastY=e.clientY;d.lastT=now;setCenter(unwarp(d.score+dy/(112*state.zoom)))});
  world.addEventListener('pointerup',e=>{const d=state.drag;if(!d)return;state.drag=null;if(!d.axis){const r=world.getBoundingClientRect();tapAt(e.clientX-r.left,e.clientY-r.top)}else if(d.axis==='y'&&Math.abs(d.velocity)>.35&&!matchMedia('(prefers-reduced-motion: reduce)').matches){let extra=Math.max(-260,Math.min(260,d.velocity*150));setCenter(unwarp(warp(state.center)+extra/(112*state.zoom)))}});
  world.addEventListener('pointercancel',()=>state.drag=null);
  world.addEventListener('wheel',e=>{e.preventDefault();setCenter(unwarp(warp(state.center)-Math.sign(e.deltaY)*.23*state.zoom))},{passive:false});
}
function animateZoom(factor){
  closeGroup();const queued=Boolean(state.zoomAnimation);cancelAnimationFrame(state.zoomAnimation);
  const start=state.zoom,target=Math.max(.56,Math.min(2.5,(queued?state.zoomTarget:start)*factor));state.zoomTarget=target;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){state.zoom=target;const limit=$('world').clientWidth*(cameraScale()-1)/2;state.panX=Math.max(-limit,Math.min(limit,state.panX));requestRender();return}
  const began=performance.now();
  const step=now=>{const t=Math.min(1,(now-began)/360),ease=1-Math.pow(1-t,3);state.zoom=start+(target-start)*ease;const limit=$('world').clientWidth*(cameraScale()-1)/2;state.panX=Math.max(-limit,Math.min(limit,state.panX));render();if(t<1)state.zoomAnimation=requestAnimationFrame(step);else state.zoomAnimation=0};
  state.zoomAnimation=requestAnimationFrame(step);
}
async function init(){
  const [eventResponse,portraitResponse]=await Promise.all([fetch('data/events.json'),fetch('atlas-portraits.json')]);
  if(!eventResponse.ok||!portraitResponse.ok)throw Error('Не удалось загрузить реестр');
  const raw=await eventResponse.json();state.portraits=await portraitResponse.json();
  state.events=raw.filter(e=>!e.hidden&&!e.spoiler&&e.visible!==false).map(e=>({...e,when:dateValue(e.date),until:e.endDate||e.end?dateValue(e.endDate||e.end):null})).sort((a,b)=>a.when-b.when||a.id.localeCompare(b.id));
  const natalie=state.events.find(e=>e.id==='DW-0001');if(natalie)state.center=natalie.when;
  rebuildWarp();render();attachGestures();new ResizeObserver(requestRender).observe($('world'));
  $('openFilter').onclick=openFilter;$('selectAll').onclick=()=>{state.enabled=new Set(factions.map(f=>f.key));state.panX=0;rebuildWarp();requestRender();openFilter()};
  $('yearButton').onclick=()=>{$('yearInput').value=Math.floor(state.center);openSheet('yearSheet');setTimeout(()=>$('yearInput').focus(),80)};
  $('yearForm').onsubmit=e=>{e.preventDefault();const year=Number($('yearInput').value);if(Number.isInteger(year)&&year>=1800&&year<=2200){setCenter(year+.5);closeSheet()}};
  $('zoomIn').onclick=()=>animateZoom(1/1.35);$('zoomOut').onclick=()=>animateZoom(1.35);
  document.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeSheet);$('scrim').onclick=closeSheet;
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(state.sheet)closeSheet();else closeGroup()}else if(!state.sheet&&e.key==='ArrowUp')setCenter(unwarp(warp(state.center)+.5*state.zoom));else if(!state.sheet&&e.key==='ArrowDown')setCenter(unwarp(warp(state.center)-.5*state.zoom))});
  try{if(sessionStorage.getItem('timelineAccess2061')==='yes')$('gate').hidden=true}catch{}
  $('gateForm').onsubmit=e=>{e.preventDefault();if(Number($('pass').value)===2061){$('gate').hidden=true;try{sessionStorage.setItem('timelineAccess2061','yes')}catch{}}else $('gateError').textContent='Неверный код'};
  window.__atlas={state,setCenter,openEvent,openFilter,closeSheet,rebuildWarp,render};
}
init().catch(error=>{$('nearest').textContent=error.message;console.error(error)});
