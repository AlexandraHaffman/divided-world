// A local filter. Never send the reader's collection to the server.
const collection = (() => {
  const tab = document.querySelector('#saved'), key = 'dw.favorite.slugs';
  let ids = new Set(), enabled = false;
  try { ids = new Set(JSON.parse(localStorage.getItem(key) || '[]')); } catch {}
  function sync() {
    if (!ids.size) enabled = false;
    tab.querySelector('b').textContent = ids.size || '';
    tab.setAttribute('aria-label','Избранное · '+ids.size);
    document.querySelector('#saved-help').hidden = true;
    tab.setAttribute('aria-pressed', String(enabled));
    tab.title = 'Избранное · ' + ids.size;
  }
  sync();
  tab.onclick = () => {
    if (!ids.size) {
      const help = document.querySelector('#saved-help');
      help.hidden = !help.hidden;
      return;
    }
    enabled = !enabled;
    sync();
    refreshFiltered();
  };
  const has = c => ids.has(c._slug);
  function attach(c) {
    const button = document.createElement('button');
    button.className = 'heart';
    const draw = () => {
      button.textContent = has(c) ? '♥' : '♡';
      button.title = has(c) ? 'Убрать из избранного' : 'В избранное';
      button.setAttribute('aria-label',button.title);
      button.setAttribute('aria-pressed',String(has(c)));
    };
    draw();
    document.querySelector('#dossier .dossier-hero-row').append(button);
    button.onclick = () => {
      const refresh = enabled;
      if (has(c)) ids.delete(c._slug); else ids.add(c._slug);
      try { localStorage.setItem(key,JSON.stringify([...ids])); }
      catch { document.querySelector('.dossier-share-status').textContent = 'Только до перезагрузки'; }
      sync(); draw();
      if (refresh) refreshFiltered();
    };
  }
  return {active:()=>enabled, has, attach};
})();

function openCinema() {
  if (!currentFiltered.length) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'theatre';
  const overflow = document.body.style.overflow;
  window.currentCinema = {
    group: document.querySelector('.carousel-group-btn.active').dataset.group,
    cast: currentFiltered.map(c => ({...c, color:getFactionColor(c), tier:getTier(c),
      faction:c.faction||'Без фракции', stats:c.stats||{}, pic:carouselPortrait(c), thumb:c.portrait_web||c.avatar_web})),
    escape:escapeDossierText, close:()=>dialog.close()
  };
  dialog.onclose = () => { document.body.style.overflow=overflow; dialog.remove(); delete window.currentCinema; };
  document.body.append(dialog);
  dialog.innerHTML='<iframe title="Крупный план" src="cinema.html?v=1"></iframe>';
  dialog.showModal();
  document.body.style.overflow='hidden';
}

// Curated biographical ties. Co-occurrence in the timeline is a separate layer.
const network = (() => {
  const ties = [
    ["Элиас Дорн","Алистер Бер","Переговоры","Дорн и Бер ведут переговоры через доверенных лиц. Окончательные решения они принимают сами."],
    ["Эмиль Грант","Сюй Лэй","Командование","Сюй Лэй может открыто оспаривать решения Эмиля. Грант прислушивается к его доводам."],
    ["Эмиль Грант","Аша Наир","Командование","Аша держит юго-западный рубеж. Эмиль позволяет ей действовать самостоятельно."],
    ["Тенебриа", "Эмили Грей", "Семья", "Эмили и Натали — сёстры. После разрыва с Натали Эмили уехала на Британские острова и позже взяла фамилию Грей."],
    ["Тенебриа", "Эрик Сэнд", "Защита", "Эрик пообещал защищать Натали. Во время Американского кризиса он спас ей жизнь."],
    ["Тенебриа", "Кристина Новак", "Доверие", "Кристина входит в узкий круг близких Натали. После мятежа Тенебриа провозгласила её второй Святой."],
    ["Тенебриа", "Артур Остерман", "Доверие", "Артур — один из самых близких Натали людей. В Тенебрионе он принял на себя управление государством."],
    ["Тенебриа", "Джон Гарстон", "Подчинение", "Джон связан с Натали против своей воли. Он предпочитает долгие экспедиции вдали от неё."],
    ["Тенебриа", "Деймон Мур", "Конфликт", "Натали была воспитанницей «Крыла нового дня». Позже она выступила против Мура."],
    ["Эмили Грей", "Джон Гарстон", "Помощь", "Джон помог Эмили тайно уехать на Британские острова. После изоляции островов он потерял с ней связь."],
    ["Эмили Грей", "Юлиан Грей", "Помолвка", "Эмили и Юлиан обручились. После помолвки Эмили сменила фамилию Рут на Грей."],
    ["Артур Остерман", "Элиас Дорн", "Преследование", "Во время службы в Европоле Артур охотился за Элиасом Дорном."],
    ["Артур Остерман", "Ирэн Штайнер", "Спасение", "Ирэн спасла жизнь Остерману во время прорыва к собору Тенебриона."],
    ["Лилия Спасская", "Ульяна Спасская", "Семья", "Лилия и Ульяна — сёстры-близнецы. Они выросли вместе в Москве."],
    ["Курт Вистнер", "Элиас Дорн", "Партнёрство", "Вистнер и Дорн вместе работали над исследовательским комплексом. Позже они стали сооснователями Аркадии."],
    ["Курт Вистнер", "Юлиан Грей", "Союз", "Курт и Юлиан вошли в тройку основателей Аркадии."],
    ["Элиас Дорн", "Юлиан Грей", "Союз", "Элиас и Юлиан вместе с Куртом Вистнером основали Аркадию."],
    ["Маро", "Бьянка Скардино", "Знакомство", "Когда глава группировки скрылся, Бьянка сама вышла навстречу Маро."],
    ["Маро", "Сергей Курчатов", "Бегство", "После поражения Натали Маро и Сергей покинули Америку на одном корабле."],
    ["Маро", "Андрей Журавлев", "Бегство", "После поражения Натали Маро и Андрей покинули Америку на одном корабле."],
    ["Дариан Сорель", "Кавита Рао", "Плен", "Дариан уничтожил семью Кавиты и увёз её в Куньмин. Он заставляет её вести хронику уничтожения собственного народа."],
    ["Амели Бертран", "Эмиль Грант", "Чувства", "Эмиль называет своё чувство к Амели любовью. Трофеи с фронта дают ему повод приезжать к ней в Бастион."],
    ["Ричард Уолш", "Элари Уолш", "Семья", "Ричард воспитывал дочь Элари один. Девочкой она часто бывала с ним на рабочих объектах."],
    ["Ричард Уолш", "Итан Уолш", "Семья", "Итан — сын Ричарда Уолша. На производстве ему приходится жить с репутацией сына генерального директора."],
    ["Захир Аль-Нар", "Кайс Аль-Нар", "Семья", "Кайс — сын Захира Аль-Нара и старший брат Амины."],
    ["Захир Аль-Нар", "Амина Аль-Нар", "Семья", "Амина — дочь Захира Аль-Нара и младшая сестра Кайса."],
    ["Кайс Аль-Нар", "Амина Аль-Нар", "Семья", "Кайс и Амина — брат и сестра."],
    ["Нимфея Эленис", "Деймон Мур", "Программа", "Родители Нимфеи передали её в программу Деймона Мура «Крыло нового дня»."],
    ["Ричард Уолш", "Клара Уолш", "Семья", "Ричард женился на Кларе, когда его дочери Элари было шесть лет."],
    ["Клара Уолш", "Элари Уолш", "Семья", "Клара стала мачехой Элари, когда девочке было шесть."],
    ["Клара Уолш", "Итан Уолш", "Семья", "Клара часто понимает, что тревожит сына, ещё до того, как Итан подберёт слова."],
    ["Элари Уолш", "Итан Уолш", "Семья", "У Элари и Итана общий отец — Ричард Уолш."],
    ["Клара Уолш", "Матео Эрнандес", "Защита", "Матео взялся за дело Клары как государственный защитник и выиграл процесс."],
    ["Нимфея Эленис", "Адриан Гилберт", "Партнёрство", "В первые месяцы Американского кризиса Нимфея сама пришла к Гилберту и осталась рядом. Адриан никогда публично не объяснял характер их отношений."],
    ["Нимфея Эленис", "Дерек Вэнс", "Служба", "Нимфея дала убежище Дереку и его сестре. Теперь Вэнс защищает интересы Эленис."],
    ["Нимфея Эленис", "Харпер Вэнс", "Роман", "Харпер скрывает роман с Нимфеей. Эленис наказывает её молчанием за любое неповиновение."],
    ["Нимфея Эленис", "Кассандра Стерлинг", "Зависимость", "Нимфея поставляет Кассандре экспериментальный препарат."],
    ["Нимфея Эленис", "Айзек Фримен", "Влияние", "В делах корпорации «Эленис» Айзек оставляет последнее слово за Нимфеей."],
    ["Дерек Вэнс", "Харпер Вэнс", "Семья", "Дерек дезертировал из армии Мура, чтобы спасти младшую сестру Харпер."],
    ["Адриан Гилберт", "Борич Дивац", "Благодарность", "Гилберт помнит, кому обязан жизнью. Раз в несколько лет он встречается с Боричем без камер и протокола."],
    ["Тенебриа", "Александра Вегас", "Конфликт", "Во время столкновения с Натали Александра Вегас начала разрушать её память."],
    ["Сергей Курчатов", "Андрей Журавлев", "Бегство", "Сергей и Андрей вместе покинули Америку после поражения Натали."],
  ];
  let events, loading, center, layer='Личные', page=0, selected, history=[];
  const grid = document.getElementById('grid');
  const norm = s => s.toLowerCase().replaceAll('ё','е');
  function neighbors(c) {
    const rows = {'Личные':[], 'События':[], 'Фракция':[]};
    const names=new Map();
    for (const p of allChars) for (const n of [p.name,...(p.aliases||[])]) names.set(norm(n),p);
    for (const [a,b,type,text] of ties) {
      const peer=names.get(norm(a===c.name?b:b===c.name?a:''));
      if(peer) rows.Личные.push({peer,type,text});
    }
    const common=new Map();
    for (const e of events||[]) {
      const people=new Set((e.chars||[]).map(n=>names.get(norm(n))));
      if (!people.has(c)) continue;
      for (const p of people) if (p && p!==c) {
        if(!common.has(p)) common.set(p,[]);
        common.get(p).push(e);
      }
    }
    for (const [peer,list] of common) rows.События.push({peer,type:'Хронология',text:list.map(e=>e.year+' · '+e.title).join('\n')});
    if (c.faction && c.faction!=='Независимые') for(const peer of allChars)
      if(peer!==c && peer.faction===c.faction) rows.Фракция.push({peer,type:c.faction,text:peer.role});
    return rows;
  }
  function move(c,remember=true) {
    if (!c || currentCols!==5 || !currentFiltered.length) return;
    if (center && center!==c && remember) history.push(center);
    center=c; page=0; selected=null;
    draw();
  }
  function draw() {
    const rows=neighbors(center);
    if(!rows[layer].length) layer=Object.keys(rows).find(k=>rows[k].length)||'Личные';
    const list=rows[layer], chunk=list.slice(page*6,page*6+6);
    const item=chunk.find(x=>x.peer===selected)||chunk[0];
    const esc=escapeDossierText;
    const nodes=[center,...chunk.map(x=>x.peer)];
    const coords=nodes.map((p,i)=>{
      const a=(i-1)*2*Math.PI/chunk.length+(chunk.length===2?Math.PI/2:0);
      return i?[50+38*Math.sin(a),50-37*Math.cos(a)]:[50,50];
    });
    const html=nodes.map((p,i)=>`<button class="vertex ${i?'':'origin'}" data-node="${i}" aria-pressed="${item?.peer===p}" style="left:${coords[i][0]}%;top:${coords[i][1]}%;--ink:${getFactionColor(p).hex}"><img src="${p.portrait_web||p.avatar_web}" alt=""><span>${esc(p.name)}</span></button>`).join('');
    grid.innerHTML=`<div class="atlas">
      <div class="netbar"><button aria-label="Предыдущий персонаж" class="undo" ${history.length?'':'disabled'}>↶</button>${Object.keys(rows).map(k=>`<button data-layer="${k}" aria-pressed="${k===layer}" ${rows[k].length?'':'disabled'}>${k} ${rows[k].length}</button>`).join('')}</div>
      <div class="constellation" style="--ink:${getFactionColor(center).hex}">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><circle cx="50" cy="50" r="37" stroke-dasharray=".35 1.3"/><circle cx="50" cy="50" r="21"/>${chunk.map(({peer},i)=>`<line x1="50" y1="50" x2="${coords[i+1][0]}" y2="${coords[i+1][1]}" class="${peer===item.peer?'lit':''}"/>`).join('')}</svg>${html}</div>
      <article aria-live="polite">
      ${list.length>6?`<div class="pages"><button data-step="-1">‹</button>${page+1} / ${Math.ceil(list.length/6)}<button data-step="1">›</button></div>`:''}
      <small>${esc(item?.type||'Связи')}</small><h2>${esc(center.name)}${item?' <i>·</i> '+esc(item.peer.name):''}</h2>
      <p>${esc(item?.text||'Для этого персонажа связи пока не описаны.')}</p>
      ${item?'<button class="recenter">В центр · '+esc(item.peer.name)+'</button>':''}
      <button class="openfile">Досье →</button></article></div>
      <div class="roster"></div>`;
    const box=grid.querySelector('.atlas');
    box.onclick=e=>{
      const b=e.target.closest('button'); if(!b)return;
      if(b.matches('.undo')) move(history.pop(),false);
      else if(b.dataset.layer){layer=b.dataset.layer;page=0;selected=null;draw();}
      else if(b.dataset.step){const n=Math.ceil(list.length/6);page=(page+n+Number(b.dataset.step))%n;draw();}
      else if(b.matches('.recenter'))move(item.peer);
      else if(b.matches('.openfile'))openDossier(allChars.indexOf(item?.peer||center));
      else if(b.dataset.node==='0')openDossier(allChars.indexOf(center));
      else if(b.dataset.node){
        selected=nodes[b.dataset.node];draw();
        grid.querySelector('.vertex[aria-pressed=true]').focus({preventScroll:true});
        if (matchMedia('(max-width:1023px)').matches)
          grid.querySelector('.atlas article').scrollIntoView({block:'nearest'});
      }
    };
    const roster=grid.querySelector('.roster');
    roster.innerHTML=currentFiltered.map((p,i)=>`<button value="${i}" aria-pressed="${p===center}" title="${esc(p.name)}"><img loading="lazy" src="${p.portrait_web||p.avatar_web}" alt="${esc(p.name)}"></button>`).join('');
    roster.onclick=e=>{const b=e.target.closest('button');if(b)move(currentFiltered[+b.value]);};
    const active=roster.querySelector('[aria-pressed=true]');
    if(active)roster.scrollLeft=active.offsetLeft-roster.clientWidth/2+25;
  }
  function render(chars){
    history=[];
    move(chars.includes(center)?center:chars[0],false);
    timeline();
  }
  function timeline(){
    return loading??=fetch('../timeline/data/events.json').then(r=>r.json()).then(data=>{
      events=data;
      if(currentCols===5 && currentFiltered.length)draw();
      return events;
    }).catch(()=>{loading=null;});
  }
  return {render,center:move,neighbors,timeline};
})();
