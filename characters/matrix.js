// The ten-column index uses stable character IDs, even after sorting or filtering.
const matrix = (() => {
  const grid = document.getElementById('grid');
  const metrics = {
    threat_level:'Угроза', intelligence:'Интеллект', combat:'Боевые навыки',
    influence:'Влияние', meta_power:'Мета-сила', cruelty:'Жестокость',
    will:'Воля', stealth:'Скрытность', unpredictability:'Непредсказуемость'
  };
  let cache, selected, cells, preview, metric = '', timer;
  const value = c => metric === 'threat_level' ? c.threat_level : c.stats?.[metric] ?? 0;

  function select(i) {
    const c = currentFiltered[i];
    if (!c) return;
    cells.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
    cells.children[i].setAttribute('aria-pressed', 'true');
    selected = c;
    preview.hidden = false;
    preview.style.setProperty('--cr', getFactionColor(c).rgb);
    preview.querySelector('h2').textContent = c.name;
    preview.querySelector('small').textContent = c.faction;
    preview.querySelector('p').textContent = c.role || '';
    preview.querySelector('blockquote').textContent = c.card_quote ? '«'+c.card_quote+'»' : '';
    preview.querySelector('output').textContent = (metrics[metric] || 'Угроза')+'  '+(metric ? value(c) : c.threat_level);
    // Avoid requesting every large illustration the cursor crosses.
    clearTimeout(timer);
    const image = preview.querySelector('img');
    const thumb = cells.children[i].querySelector('img').getAttribute('src');
    if (thumb) image.src = thumb;
    timer = setTimeout(() => {
      if (currentCols === 10 && c.avatar_web) image.src = c.avatar_web;
    }, 100);
  }

  function paint() {
    // Log scaling keeps ordinary scores distinguishable alongside divine outliers.
    const max = metrics[metric] ? Math.max(1, ...allChars.map(value)) : 1;
    Array.from(cells.children).forEach((btn,i) => {
      const c = currentFiltered[i];
      const intensity = metrics[metric] ? .75 * Math.log1p(value(c)) / Math.log1p(max) : .36;
      btn.style.setProperty('--shade', metric ? intensity : 0);
      btn.style.setProperty('--tone', metric === 'faction' ? getFactionColor(c).hex : '#ff9947');
      btn.title = c.name + (metrics[metric] ? ' · '+metrics[metric]+' '+value(c) : '');
    });
  }

  function search(matches) {
    if (!cells?.isConnected) return;
    const results = new Set(matches);
    Array.from(cells.children).forEach((b,i) => {
      b.classList.toggle('muted', !!searchQuery && !results.has(currentFiltered[i]));
    });
    const chosen = searchQuery ? matches[0] : selected;
    if (searchQuery && !chosen) preview.hidden = true;
    else {
      const i = Math.max(0, currentFiltered.indexOf(chosen));
      select(i);
      if (matches.length === 1 && document.activeElement !== document.getElementById('search-input'))
        cells.children[i].scrollIntoView({block:'nearest'});
    }
  }

  function render(chars) {
    grid.innerHTML = `<div class="matrix-board">
      <label>Подсветка <select><option value="">Без подсветки</option>
      <option value="faction">Фракции</option>
      ${Object.entries(metrics).map(([key,label]) => `<option value="${key}">${label}</option>`).join('')}
      </select></label><div class="matrix-faces"></div></div>
      <aside class="matrix-preview"><img alt=""><div><small></small><h2></h2><p></p>
      <blockquote></blockquote><output></output><button type="button">Досье →</button></div></aside>`;
    cells = grid.querySelector('.matrix-faces');
    preview = grid.querySelector('aside');
    const options = grid.querySelector('select');
    options.value = metric;
    options.onchange = () => { metric = options.value; paint(); select(chars.indexOf(selected)); };
    preview.querySelector('button').onclick = () => openDossier(allChars.indexOf(selected));
    const board = cells;
    preview.hidden = true;
    chars.forEach((c,i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', c.name);
      b.setAttribute('aria-pressed','false');
      const img = new Image();
      img.alt = '';
      img.draggable = false;
      img.onerror = () => { img.onerror = null; img.src = c.avatar_web; };
      b.append(img);
      b.onpointerenter = e => {
        if (e.pointerType === 'mouse' && c !== selected) select(i);
      };
      b.onclick = e => {
        select(i);
        if (e.pointerType === 'mouse' || e.detail === 0) openDossier(allChars.indexOf(c));
      };
      b.onfocus = () => { if (b.matches(':focus-visible')) select(i); };
      b.onkeydown = e => {
        const delta = {ArrowUp:-10, ArrowDown:10, ArrowLeft:-1, ArrowRight:1}[e.key];
        if (delta) { e.preventDefault(); board.children[i+delta]?.focus(); }
      };
      board.append(b);
    });
    board.onpointermove = e => {
      if (e.pointerType === 'mouse' || !e.buttons) return;
      const btn = document.elementFromPoint(e.clientX,e.clientY)?.closest('button');
      if (btn?.parentElement !== board) return;
      const i = Array.prototype.indexOf.call(board.children,btn);
      if (chars[i] !== selected) select(i);
    };
    paint();
    cache ??= fetch('matrix-thumbs.json').then(r=>r.json()).catch(()=>({}));
    cache.then(thumbs => {
      if (!board.isConnected) return;
      chars.forEach((c,i) => {
        board.children[i].firstChild.src = thumbs[c.portrait_web] || c.portrait_web || c.avatar_web;
      });
      search(getSearchMatches());
    });
  }
  return {render, search};
})();
