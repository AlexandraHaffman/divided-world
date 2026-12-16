// The same pair can be selected in either order. These notes describe published events.
const compareNotes = [
  [['Лилия Спасская','Ульяна Спасская'],'К Чёрному морю','За Лилией пришли в день шестнадцатилетия близняшек. На Чёрное море сёстры добрались вместе. Лилия могла в любой момент подхватить ветер и улететь. Ульяне на побережье понравилось. Вскоре за тем, чтобы ей и дальше здесь нравилось, следил целый город.'],
  [['Тенебриа','Эмили Грей'],'Фамилия Рут','Когда Натали ушла из «Крыла нового дня», Эмили разыскала её и предложила пожить у себя. В следующий раз помощь понадобилась самой Эмили. Джон организовал её тайный отъезд на Британские острова. Фамилию Грей она взяла уже после помолвки.'],
  [['Элиас Дорн','Артур Остерман'],'Старое дело','Ещё в Европоле Остерман пытался добраться до Дорна. С тех пор один стал Апостолом Тенебриона, другой — Спасителем Аркадии. Теперь между ними Ла-Манш и купол.'],
  [['Маро','Бьянка Скардино'],'Кто вышел навстречу','В день их знакомства у группировки был другой глава. Когда появился Маро, тот предпочёл скрыться. Разговаривать с Маро вышла Бьянка.'],
  [['Эмиль Грант','Амели Бертран'],'Повод вернуться','Из походов Эмиль везёт в Бастион трофеи. Ему важно услышать, что работа сделана чисто. Амели говорит это редко. Несколько дней после поездки Грант счастлив. Потом на фронте снова ждут вспышек ярости.'],
  [['Курт Вистнер','Элиас Дорн'],'Первый инвестор','Дорн узнал о людях со сверхъестественными способностями от своих информаторов. К Вистнеру он пришёл с предложением финансировать исследования. Задолго до Аркадии у них уже было общее дело — частный комплекс под вывеской медицинского центра.'],
  [['Курт Вистнер','Элиас Дорн','Юлиан Грей'],'Три Спасителя','Дорн вложился в исследования Вистнера ещё до Коллапса. На Британских островах к их союзу присоединился Грей. Вистнеру предстояло закрыть острова щитом, Дорну — договориться о том, как жить под ним. Грей возглавил вооружённые силы Аркадии.']
];

// Each WebP has two halves. Bind to dossier IDs so sorting and new entries cannot change faces.
const versusFaces = new Map([
  ['тенебриа', [0, 0]],
  ['нимфея-эленис', [0, 1]],
  ['маро', [1, 0]],
  ['маркус-кросс', [2, 0]],
  ['артур-остерман', [1, 1]],
  ['лилия-спасская', [3, 0]],
  ['ульяна-спасская', [3, 1]],
  ['валентина-блажек', [2, 1]],
  ['ольга-гончарова', [6, 0]],
  ['амели-бертран', [4, 1]],
  ['дариан-сорель', [6, 1]],
  ['курт-вистнер', [5, 0]],
  ['эмиль-грант', [4, 0]],
  ['элиас-дорн', [5, 1]],
  ['адриан-гилберт', [15, 0]],
  ['вильгельм-риверс', [10, 1]],
  ['уильям-купер', [16, 0]],
  ['юлиан-грей', [15, 1]],
  ['вестник-тишины', [12, 0]],
  ['ричард-уолш', [16, 1]],
  ['сергей-курчатов', [9, 0]],
  ['эва-найт', [7, 0]],
  ['айла-аббас', [8, 0]],
  ['арнольд-хольцер', [10, 0]],
  ['деймон-мур', [7, 1]],
  ['захир-аль-нар', [11, 0]],
  ['смотрящий-в-бездну', [12, 1]],
  ['сюй-лэй', [13, 0]],
  ['чжао-линь', [13, 1]],
  ['александра-вегас', [8, 1]],
  ['кайс-аль-нар', [11, 1]],
  ['кристиан-фогель', [14, 0]],
  ['тева-мануа', [14, 1]],
  ['дамиан-кортес', [24, 0]],
  ['дух-леса', [24, 1]],
  ['леон-крамер', [25, 0]],
  ['лилит-блэквуд', [20, 0]],
  ['николас-тёрнер', [23, 0]],
  ['эрик-сэнд', [9, 1]],
  ['анаиса-аскирион', [21, 0]],
  ['аша-наир', [22, 0]],
  ['дерек-вэнс', [22, 1]],
  ['джонас-блейк', [26, 0]],
  ['джулиан-восс', [27, 0]],
  ['максимилиан-варнер', [25, 1]],
  ['рафаэль-монтальво', [26, 1]],
  ['стефан-дюпон', [27, 1]],
  ['вероника-рин', [21, 1]],
  ['виталия-ленская', [20, 1]],
  ['люцифер', [23, 1]],
  ['алистер-бер', [35, 0]],
  ['амина-аль-нар', [29, 1]],
  ['деннис-картер', [36, 0]],
  ['йоханнес-вернер', [35, 1]],
  ['лукас-вайс', [34, 0]],
  ['михаэль-иннос', [33, 0]],
  ['росс-пирсон', [36, 1]],
  ['эмили-грей', [37, 0]],
  ['бьянка-скардино', [40, 1]],
  ['престон-хейз', [38, 0]],
  ['рауль-рамирес', [39, 0]],
  ['абигейл-ли', [30, 1]],
  ['джейсон-маккензи', [38, 1]],
  ['кристина-новак', [40, 0]],
  ['эмилия-эверетт', [30, 0]],
  ['давид-блэкуолл', [39, 1]],
  ['ирэн-штайнер', [37, 1]],
  ['селеста-орсини', [28, 1]],
  ['андрей-журавлев', [32, 1]],
  ['борис-ленский', [32, 0]],
  ['джон-гарстон', [33, 1]],
  ['катарина-меланье', [34, 1]],
  ['райан-янсенс', [31, 0]],
  ['алишер-тагиров', [31, 1]],
  ['барон', [45, 0]],
  ['борич-дивац', [46, 0]],
  ['лоуренс-гайслер', [47, 0]],
  ['эмили-картер', [48, 0]],
  ['кассандра-стерлинг', [48, 1]],
  ['клейтон-бёрк', [47, 1]],
  ['лахлан-фэйрвезер', [49, 0]],
  ['матео-эрнандес', [50, 0]],
  ['саманта-чен', [50, 1]],
  ['айша-хан', [51, 0]],
  ['изабелла-родригес', [51, 1]],
  ['мириам-блум', [52, 0]],
  ['чэнь-вэй', [49, 1]],
  ['элари-уолш', [43, 0]],
  ['бенджамин-вейн', [46, 1]],
  ['мария-жданова', [41, 0]],
  ['харпер-вэнс', [42, 0]],
  ['айзек-фримен', [42, 1]],
  ['вивиан-мерсер', [53, 1]],
  ['виктор-афанасьев', [41, 1]],
  ['клара-уолш', [53, 0]],
  ['валерий-воронцов', [45, 1]],
  ['джо-донован', [52, 1]],
  ['марина-элеонора-геррера', [44, 0]],
  ['кавита-рао', [44, 1]],
  ['итан-уолш', [43, 1]],
]);
const versusReactions = new Map([
  ['тенебриа', new Map([['эрик-сэнд',[18,0]]])],
  ['эрик-сэнд', new Map([['тенебриа',[18,1]]])],
  ['лилия-спасская', new Map([['ульяна-спасская',[57,0]],['смотрящий-в-бездну',[57,1]]])],
  ['ульяна-спасская', new Map([['лилия-спасская',[58,1]]])],
  ['нимфея-эленис', new Map([
    ['тенебриа',[54,0]], ['валентина-блажек',[54,1]],
    ['адриан-гилберт',[55,0]], ['артур-остерман',[55,1]],
    ['харпер-вэнс',[56,0]], ['деймон-мур',[56,1]]
  ])]
]);

function versusFace(id, other, position) {
  let slot=versusReactions.get(id)?.get(other) || versusFaces.get(id);
  if(id==='арнольд-хольцер') slot=[19,position];
  if(id==='вильгельм-риверс' && position===0) slot=[17,0];
  if(!slot) return null;
  const [sheet,side]=slot;
  const personal=id==='эмиль-грант' && other==='амели-бертран';
  const file=personal?'portrait-sheet4-personal':
    sheet===2 && side===1?'portrait-sheet2-side1':
    sheet===5 && side===0?'portrait-sheet5-side0':'sheet'+sheet;
  return {file, classes:'sheet'+sheet+' side'+side+(side===position?'':' reverse')+(personal?' personal':'')};
}

// Open a public comparison link once. A dossier hash takes priority.
function openLinkedPair() {
  const url = new URL(location.href);
  const ids = url.searchParams.get('vs')?.split(',');
  if (ids?.length !== 2 || ids[0] === ids[1]) return false;
  const pair = ids.map(id => allChars.findIndex(c => c._slug === id));
  if (pair.includes(-1)) return false;
  compareSelection = pair;
  document.querySelector('.cols-opt[data-cols="3"]').click();
  updateCompareBar();
  openCompare();
  url.searchParams.delete('vs');
  history.replaceState(history.state, '', url);
  return true;
}

function openCompare() {
  if(compareSelection.length<2) return;
  const team=compareSelection.map(i=>allChars[i]), n=team.length;
  const host=document.getElementById('compare-inner'), overlay=host.parentElement;
  const esc=escapeDossierText;
  const palette=['#78d8ff','#ffc782','#abefbc','#ebacff','#ff8d97'];
  const defs=[['combat','Боевые навыки'],['meta_power','Мета-сила'],['will','Воля'],['stealth','Скрытность'],['intelligence','Интеллект'],['influence','Влияние'],['cruelty','Жестокость'],['unpredictability','Непредсказуемость']];
  const note=compareNotes.find(([names])=>names.length===n&&team.every(c=>names.includes(c.name)));
  const selected=new Set(team);
  const pictures=team.map((c,i)=>`<figure style="--id:${palette[i]};--f:${getFactionColor(c).hex}">
    <img alt="">
    <figcaption><small>${esc(c.faction)}</small><strong>${esc(c.name)}</strong>
    <div><b>${c.threat_level}</b> угроза</div></figcaption></figure>`).join('');
  const key=team.map((c,i)=>`<button style="--id:${palette[i]}" data-series="${i}" aria-pressed="false">${esc(c.name)}</button>`).join('');
  const root=document.createElement('section');
  root.className='versus group-'+n;
  root.style.setProperty('--n',n);
  root.innerHTML=`<header><button class="leave">← Назад</button><h2>Сравнение</h2><span>0${n}</span></header>
    <div class="v-art">${pictures}</div>
    <div class="v-nav"><button data-view="stats" aria-pressed="true">Показатели</button><button data-view="story" aria-pressed="false">Связи${note?' ✦':''}</button><button data-view="traits" aria-pressed="false">Способности</button></div>
    <div class="v-slot"></div>
    <button class="v-legacy">Расширенный отчёт · Дуэль и сценарии →</button>`;
  root.querySelectorAll('.v-art img').forEach((img,i)=>{
    const c=team[i];
    function standardPhoto(){
      const photos=[...new Set([c.avatar_web,...cinematicUrls(c)].filter(Boolean))];
      img.onerror=()=>{if(photos.length)img.src=photos.shift();else img.remove()};
      img.onerror();
    }
    const face=n===2 && versusFace(c._slug,team[1-i]._slug,i);
    if(!face) return standardPhoto();
    const photo=new Image();
    photo.onload=()=>{
      const portrait=document.createElement('div');
      portrait.className='v-face '+face.classes;
      portrait.setAttribute('aria-hidden','true');
      portrait.style.backgroundImage='url("'+photo.src+'")';
      img.replaceWith(portrait);
    };
    photo.onerror=standardPhoto;
    photo.src='faces/'+face.file+'.webp';
  });
  host.replaceChildren(root);
  overlay.classList.add('open');overlay.scrollTop=0;document.body.style.overflow='hidden';
  const slot=root.querySelector('.v-slot');
  root.querySelector('.leave').onclick=closeCompare;
  root.querySelector('.v-legacy').onclick=()=>openClassicCompare();
  let focus=-1,mode=0;
  function paint() {
    const rows=mode===0?defs:mode===1?defs.slice(0,4):defs.slice(4);
    const point=(i,r)=>[170+Math.sin(i*Math.PI/4)*r,148-Math.cos(i*Math.PI/4)*r];
    const polygon=f=>defs.map((d,i)=>point(i,f(d[0],i)).join(',')).join(' ');
    const radar=`<svg viewBox="0 0 340 297" role="img" aria-label="Все восемь характеристик. Числа приведены в шкалах.">
    ${[20,40,60,80,100].map(r=>`<polygon points="${polygon(()=>r)}" fill="none" stroke="#688ca65c"/>`).join('')}
    ${defs.map(([k,label],i)=>{
      const [x,y]=point(i,100),[tx,ty]=point(i,127);
      return `<path d="M170 148L${x} ${y}" stroke="#58738b66"/><text x="${tx}" y="${ty+4}" fill="${rows.some(r=>r[0]===k)?'#dceaf5':'#8291a3'}" text-anchor="middle">${['Бой','Мета-сила','Воля','Скрытность','Интеллект','Влияние','Жестокость','Непредсказ.'][i]}</text>`;
    }).join('')}
    ${team.map((c,i)=>`<polygon data-line="${i}" points="${polygon(k=>100*st(c,k)/Math.max(10,...team.map(p=>st(p,k))))}" stroke="${palette[i]}" fill="${palette[i]}" fill-opacity=".09" stroke-width="2" stroke-linejoin="round"/>`).join('')}</svg>`;
    const bars=rows.map(([k,label])=>{
      const vals=team.map(c=>st(c,k)),max=Math.max(...vals);
      return `<div class="v-row"><div>${esc(label)}</div><section>${vals.map((v,i)=>`<span data-line="${i}" style="--id:${palette[i]};--val:${v*100/Math.max(10,max)}%" class="${max&&v===max?'best':''}"><b>${v}</b><i></i></span>`).join('')}</section></div>`;
    }).join('');
    slot.innerHTML=`<div class="v-key">${key}</div><div class="v-plot"><div class="v-radar">${radar}</div><div class="v-table"><div class="v-modes">${['Все','Боевые','Личность'].map((l,i)=>`<button aria-pressed="${mode===i}" data-mode="${i}">${l}</button>`).join('')}</div>${bars}</div></div>
    <p class="scale">Шкала каждой оси — до 10 или до наибольшего значения, если оно выше. Жирным выделены максимумы.</p>`;
    function mark(){
      slot.querySelectorAll('[data-line]').forEach(x=>x.classList.toggle('muted',focus>=0&&+x.dataset.line!==focus));
      slot.querySelectorAll('[data-series]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.series===focus));
    }
    mark();
    slot.querySelectorAll('[data-series]').forEach(b=>b.onclick=()=>{focus=focus===+b.dataset.series?-1:+b.dataset.series;mark()});
    slot.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=+b.dataset.mode;paint()});
  }
  function article(title,text){
    return `<article><h3>${esc(title)}</h3><p>${esc(text)}</p></article>`;
  }
  async function story(){
    const area=document.createElement('div');area.className='v-story';
    slot.replaceChildren(area);
    const personal=[], friends=new Map(), factions=new Map();
    team.forEach((c,i)=>{
      if(c.faction&&c.faction!=='Независимые'){
        if(!factions.has(c.faction))factions.set(c.faction,[]);
        factions.get(c.faction).push(c.name);
      }
      for(const {peer,type,text} of network.neighbors(c).Личные){
        if(selected.has(peer)){
          if(i<team.indexOf(peer)&&!(note&&n===2))personal.push(article(c.name+' · '+peer.name+' / '+type,text));
        }else{
          if(!friends.has(peer))friends.set(peer,[]);
          friends.get(peer).push(c.name);
        }
      }
    });
    const blocks=[...personal];
    for(const [f,names] of factions)if(names.length>1)blocks.push(article(f,names.join(' · ')));
    for(const [peer,names] of friends)if(names.length>1)blocks.push(article('Общая связь · '+peer.name,names.join(' · ')));
    area.innerHTML=(note?`<div class="v-note">${article(note[1],note[2])}</div>`:'')+blocks.join('')+'<p class="v-loading">Проверяю хронологию…</p>';
    const events=await network.timeline();
    if(!area.isConnected)return;
    const match=s=>s.toLowerCase().replaceAll('ё','е');
    const cards=[];
    for(const e of events||[]){
      const participants=new Set((e.chars||[]).map(match));
      const shared=team.filter(c=>[c.name,...(c.aliases||[])].some(x=>participants.has(match(x))));
      if(shared.length<2)continue;
      cards.push(`<details><summary><time>${esc(e.date||e.year)}</time> ${esc(e.title)}</summary><small>${esc(shared.map(c=>c.name).join(' · '))}</small><p>${esc(e.text)}</p></details>`);
    }
    area.querySelector('.v-loading').remove();
    area.insertAdjacentHTML('beforeend',cards.length?'<h3>Общие события</h3>'+cards.join(''):article(events?'В хронологии пока нет общих событий':'Хронология временно недоступна',''));
  }
  function traits(){
    slot.innerHTML='<div class="v-story">'+team.map((c,i)=>`<article style="--id:${palette[i]}"><h3>${esc(c.name)}</h3><p>${esc(c.role)}</p><ul>${(c.abilities||[]).flat().map(x=>`<li>${esc(x)}</li>`).join('')||'<li>Нет записей</li>'}</ul></article>`).join('')+'</div>';
  }
  root.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{
    root.querySelectorAll('[data-view]').forEach(x=>x.setAttribute('aria-pressed',x===b));
    ({story,stats:paint,traits})[b.dataset.view]();
  });
  paint();
}
