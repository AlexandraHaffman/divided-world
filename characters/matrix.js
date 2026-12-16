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
    preview.querySelector('output').textContent = (metrics[metric] || 'Угроза')+'  '+(metrics[metric] ? value(c) : c.threat_level);
    // Avoid requesting every large illustration the cursor crosses.
    clearTimeout(timer);
    const image = preview.querySelector('img');
    const thumb = cells.children[i].querySelector('img').getAttribute('src');
    if (thumb) image.src = thumb;
    preview.style.setProperty('--backdrop',thumb?.startsWith('data:image/') ? 'url("'+thumb+'")' : 'none');
    timer = setTimeout(() => {
      if (currentCols === 10 && c.avatar_web) {
        const full = new Image();
        full.onload = () => {
          if (selected === c && image.isConnected) image.src = full.src;
        };
        full.src = c.avatar_web;
      }
    }, 100);
  }

  // Fixed bands across the entire archive. Exceptional scores don't rescale the others.
  const colors = ['#628ad3', '#31cfca', '#ffde76', '#ff863e', '#ff354f'];
  const limits = {
    threat_level: [34, 39, 44, 49, 60],
    combat: [2, 4, 6, 8, 10],
    meta_power: [2, 4, 6, 8, 10],
    will: [5, 6, 7, 8, 10]
  };
  let showScores = false;

  function paint() {
    const numeric = !!metrics[metric];
    const bands = limits[metric] || [2, 4, 6, 8, 11];
    const legend = grid.querySelector('.matrix-scale');
    const toggle = grid.querySelector('.matrix-scores');
    toggle.hidden = legend.hidden = !numeric;
    toggle.setAttribute('aria-pressed', showScores);
    cells.classList.toggle('with-scores', numeric && showScores);
    legend.replaceChildren();
    if (numeric) {
      const labels = bands.map((end, i) => {
        if (!i) return end === 2 ? '1–2' : '≤' + end;
        const start = bands[i-1]+1;
        return start === end ? String(end) : start+'–'+end;
      });
      const key = (color, label) => {
        const span = document.createElement('span');
        span.style.setProperty('--tone', color);
        span.textContent = label;
        legend.append(span);
      };
      if (allChars.some(c => value(c) === 0)) key('#384150','0');
      labels.forEach((label, i) => key(colors[i], label));
      if (allChars.some(c => value(c) > bands[4])) key('#f7f2fa','>'+bands[4]);
    }
    Array.from(cells.children).forEach((btn,i) => {
      const c = currentFiltered[i];
      const score = numeric ? value(c) : 0;
      const band = bands.findIndex(max => score <= max);
      const tone = metric === 'faction' ? getFactionColor(c).hex :
        !numeric ? 'transparent' : !score ? '#384150' : colors[band] || '#fff4dc';
      btn.style.setProperty('--tone', tone);
      btn.dataset.score = score;
      btn.classList.toggle('exceptional', band === -1);
      btn.classList.toggle('zero', numeric && !score);
      btn.title = c.name + (numeric ? ' · '+metrics[metric]+' '+score : '');
      btn.setAttribute('aria-label', btn.title);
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
      <div class="matrix-tools"><label>Подсветка <select><option value="">Без подсветки</option>
      <option value="faction">Фракции</option>
      ${Object.entries(metrics).map(([key,label]) => `<option value="${key}">${label}</option>`).join('')}
      </select></label>
      <button type="button" class="matrix-scores" aria-label="Показать значения на портретах" title="Числа на портретах">123</button></div>
      <div class="matrix-scale"></div><div class="matrix-faces"></div></div>
      <aside class="matrix-preview"><img alt=""><div><small></small><h2></h2><p></p>
      <blockquote></blockquote><output></output><button type="button">Досье →</button></div></aside>`;
    cells = grid.querySelector('.matrix-faces');
    preview = grid.querySelector('aside');
    const options = grid.querySelector('select');
    grid.querySelector('.matrix-scores').onclick = () => {
      showScores = !showScores;
      paint();
    };
    options.value = metric;
    options.onchange = () => { metric = options.value; paint(); if (!preview.hidden) select(chars.indexOf(selected)); };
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
      b.onclick = () => select(i);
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
