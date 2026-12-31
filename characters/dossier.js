const FACTION_COLORS = {
  "Тенебрион":              { hex: "#ff9d00", rgb: "255,157,0" },
  "Единая Америка":         { hex: "#4a9eff", rgb: "74,158,255" },
  "Ракшасы":                { hex: "#a55eea", rgb: "165,94,234" },
  "Аркадия":                { hex: "#2ecc71", rgb: "46,204,113" },
  "Forge":                  { hex: "#a8d8ff", rgb: "168,216,255" },
  "Тихая гавань":           { hex: "#38bdf8", rgb: "56,189,248" },
  "Белая зона":             { hex: "#94a3b8", rgb: "148,163,184" },
  "Независимые":            { hex: "#8b8f98", rgb: "139,143,152" },
  "Экваториальная сеть":    { hex: "#d4a843", rgb: "212,168,67" },
  "Гарнизон":               { hex: "#f2f2f2", rgb: "242,242,242" },
  "Ковчег":                 { hex: "#e8e0c9", rgb: "232,224,201" },
  "Титаны":                 { hex: "#8a9a5b", rgb: "138,154,91" },
  "Джамахирия Нар":         { hex: "#B8540A", rgb: "184,84,10" },
  "Австралийский протекторат": { hex: "#a0522d", rgb: "160,82,45" },
  "Отражение бездны":       { hex: "#3d5a3e", rgb: "61,90,62" },
};
const DEFAULT_COLOR = { hex: "#4fc3f7", rgb: "79,195,247" };
const STATUS_COLORS = {
  "Активен":    "#5dd98a",
  "Мёртв":      "#f87171",
  "Неизвестно": "#64748b"
};

const TIER_FILTER_COLORS = {
  common:    { hex: "#6b7280", rgb: "107,114,128" },
  rare:      { hex: "#60a5fa", rgb: "96,165,250" },
  elite:     { hex: "#818cf8", rgb: "129,140,248" },
  epic:      { hex: "#a78bfa", rgb: "167,139,250" },
  legendary: { hex: "#fbbf24", rgb: "251,191,36" },
  mythical:  { hex: "#d946ef", rgb: "217,70,239" },
  divine:    { hex: "#ffffff", rgb: "255,255,255" }
};

const REPO = "AlexandraHaffman/divided-world";
/* Реестр системных портретов (лицо на чёрном), не связан с экспортом
   Obsidian — переживает re-export заметок. См. data/portraits.json */
const PORTRAITS_URL = "../data/portraits.json";
const TOP_FACTIONS = new Set(["Тенебрион", "Единая Америка", "Аркадия", "Forge", "Ракшасы"]);

/* Краткие пояснения характеристик — всплывают по наведению на название
   статы (радар, ползунки в досье, «перетягивание каната» в сравнении).
   Общий словарь, чтобы формулировка не расходилась между режимами. */
const STAT_INFO = {
  intelligence:     "Скорость мышления, эрудиция и способность к анализу и стратегии.",
  combat:           "Боевые навыки, физическая мощь и эффективность в прямом столкновении.",
  influence:        "Авторитет, связи и способность управлять решениями других.",
  meta_power:       "Мощь мета-способностей относительно других мета-людей.",
  cruelty:          "Готовность причинять боль и пренебрежение чужими страданиями.",
  will:             "Устойчивость к давлению, страху, боли и манипуляциям.",
  stealth:          "Умение оставаться незамеченным и действовать в тени.",
  unpredictability: "Хаотичность решений и поведения — трудно просчитать наперёд."
};

/* Порог, с которого персонаж считается легендарным — квалификация
   считается сама по threat_level, вручную ничего добавлять не нужно. */
const LEGENDARY_THREAT_THRESHOLD = 50;
function isLegendaryThreat(c) {
  return typeof c.threat_level === "number" && c.threat_level >= LEGENDARY_THREAT_THRESHOLD;
}

/* Реестр персонажей, для которых физически существует расширенная
   HTML-страница досье (characters/legendary/<slug>.html). Кнопка
   ссылки показывается только тем, кто и легендарен по угрозе, и есть
   в этом реестре — так что при добавлении новой страницы просто
   впиши сюда одну строку, без правки логики отображения. */
const LEGENDARY_DOSSIER_SLUGS = { "Элиас Дорн": "dorn/dorn", "Курт Вистнер": "wistner/wistner", "Эмиль Грант": "emil/emil", "Дариан Сорель": "darian/darian", "Лилия Спасская": "liliya/liliya", "Амели Бертран": "ameli-bertrand/ameli-bertrand", "Ольга Гончарова": "olga-goncharova/olga-goncharova" };

/* Тот же принцип, но для мифического тира (characters/mythical/<slug>.html) —
   показывается вместо легендарной ссылки, когда персонаж числится mythical и есть в реестре. */
const MYTHICAL_DOSSIER_SLUGS = { };

// CounterAPI v1 retired. Historical namespace: divided-world-chars, view-<slug>.
let allChars = [], currentFiltered = [], currentCols = 2;
let currentFaction = "all";
let currentTier = "all";
let metaOnly = false;
let currentSort = "threat";

function hexToRgb(h) {
  const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(h);
  return r ? `${parseInt(r[1],16)},${parseInt(r[2],16)},${parseInt(r[3],16)}` : null;
}
function getFactionColor(c) {
  if (FACTION_COLORS[c.faction]) return FACTION_COLORS[c.faction];
  if (c.faction_color) { const r = hexToRgb(c.faction_color); if (r) return { hex: c.faction_color, rgb: r }; }
  return DEFAULT_COLOR;
}
function isTopFaction(c) { return TOP_FACTIONS.has(c.faction); }
function getTier(c) { return (c.tier || "common").toLowerCase().trim(); }

function sortChars(list) {
  const arr = [...list];
  if (currentSort === "name") {
    arr.sort((a, b) => (a.name || "").localeCompare(b.name || "", "ru"));
  } else {
    arr.sort((a, b) => (b.threat_level || 0) - (a.threat_level || 0));
  }
  return arr;
}

function metaGlowHTML(c) {
  const m = (c.stats && c.stats.meta_power) || 0;
  if (m <= 0) return "";
  let h, str, cls = "meta-glow";
  if (m >= 100)     { h = 40; str = 0.38; cls = "meta-glow meta-glow--pulse"; }
  else if (m >= 10) { h = 32; str = 0.30; cls = "meta-glow meta-glow--pulse"; }
  else              { h = 3 + m * 3.2; str = 0.07 + m * 0.025; }
  h = Math.round(h); str = +str.toFixed(3);
  return `<div class="${cls}" style="--mg-h:${h}px;--mg-str:${str};height:${h}px;background:linear-gradient(to top,rgba(var(--cr),${str}),transparent);"></div>`;
}

function buildRadar(stats, rgb, size = 70) {
  const RADAR_KEYS = ["intelligence","combat","influence","cruelty","will","stealth","unpredictability"];
  const vals = RADAR_KEYS.map(k => stats[k] || 0);
  const EMOJI = ["🧠","⚔","👑","🔪","🛡","🌑","🎲"];
  const n = 7, cx = size/2, cy = size/2, R = size * 0.33;
  const angles = Array.from({length: n}, (_, i) => (Math.PI*2*i/n) - Math.PI/2);
  const pt = arr => arr.map(p => p.map(v => v.toFixed(1)).join(",")).join(" ");
  const poly = r => angles.map(a => [cx + r*Math.cos(a), cy + r*Math.sin(a)]);
  const rings = [0.33, 0.66, 1].map(f =>
    `<polygon points="${pt(poly(R*f))}" fill="none" stroke="rgba(${rgb},${f===1?0.25:0.1})" stroke-width="0.8"/>`
  ).join("");
  const spokes = angles.map(a =>
    `<line x1="${cx}" y1="${cy}" x2="${(cx+R*Math.cos(a)).toFixed(1)}" y2="${(cy+R*Math.sin(a)).toFixed(1)}" stroke="rgba(${rgb},0.12)" stroke-width="0.8"/>`
  ).join("");
  const dp = angles.map((a, i) => {
    const r = (Math.min(vals[i], 10) / 10) * R;
    return [cx + r*Math.cos(a), cy + r*Math.sin(a)];
  });
  const labels = size > 90 ? angles.map((a, i) => {
    const lx = cx + (R+13)*Math.cos(a), ly = cy + (R+13)*Math.sin(a);
    const tip = STAT_INFO[RADAR_KEYS[i]] || "";
    return `<g class="radar-axis-label">
      ${tip ? `<title>${tip}</title>` : ""}
      <circle cx="${lx.toFixed(1)}" cy="${(ly+4).toFixed(1)}" r="11" fill="transparent"/>
      <text x="${lx.toFixed(1)}" y="${(ly+4).toFixed(1)}" text-anchor="middle" font-size="9">${EMOJI[i]}</text>
      <text x="${lx.toFixed(1)}" y="${(ly+14).toFixed(1)}" text-anchor="middle" font-size="7" fill="rgba(${rgb},0.7)" font-family="Share Tech Mono,monospace" font-weight="700">${vals[i]}</text>
    </g>`;
  }).join("") : "";
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="overflow:visible">
    <defs><filter id="rg${size}"><feGaussianBlur stdDeviation="1.5"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    ${rings}${spokes}
    <polygon points="${pt(dp)}" fill="rgba(${rgb},0.12)" stroke="none"/>
    <polygon points="${pt(dp)}" fill="none" stroke="rgba(${rgb},0.8)" stroke-width="1.2" stroke-linejoin="round"/>
    ${dp.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2" fill="rgba(${rgb},1)" filter="url(#rg${size})"/>`).join("")}
    ${labels}
  </svg>`;
}

function buildCard(c, i, cols) {
  const col = getFactionColor(c);
  const hasPhoto = !!c.avatar_web;
  const tier = getTier(c);
  const delay = Math.min(i * 0.035, 0.28);
  const factionLabel = c.faction || '—';
  const metaAttr = ((c.stats && c.stats.meta_power) || 0) >= 100 ? ' data-meta="divine"' : '';
  const globalIdx = allChars.indexOf(c);
  const isDead = (c.status || '').trim() === 'Мёртв';
  const deadAttr = isDead ? ' data-status="dead"' : '';
  const deadDelay = (Math.random() * 6).toFixed(2);
  const deadGlass = isDead ? `<div class="dead-glitch" style="animation-delay:${deadDelay}s"></div>` : '';

  if (cols >= 5 && hasPhoto) {
    return `<div class="char-card compact-5" data-tier="${tier}"${metaAttr}${deadAttr} style="--cr:${col.rgb};animation-delay:${delay}s" data-idx="${i}" data-gidx="${globalIdx}">
      <div class="card-top-bar"></div><div class="tier-corners"></div>
      <div class="card-body">
        <div class="compact-5-photo">
          <img src="${c.avatar_web}" alt="${c.name}" loading="lazy">
          ${deadGlass}
          <div class="compact-5-threat">${c.threat_level || 0}</div>
        </div>
        <div class="compact-5-name-area"><div class="compact-5-name">${c.name}</div></div>
      </div>
    </div>`;
  }

  if (cols >= 3 && hasPhoto) {
    return `<div class="char-card compact-3" data-tier="${tier}"${metaAttr}${deadAttr} style="--cr:${col.rgb};animation-delay:${delay}s" data-idx="${i}" data-gidx="${globalIdx}">
      <div class="card-top-bar"></div><div class="tier-corners"></div>
      <div class="cmp-check"></div>
      <div class="card-body">
        <div class="compact-3-photo">
          <img src="${c.avatar_web}" alt="${c.name}" loading="lazy">
          ${deadGlass}
          <div class="compact-3-overlay">
            <div class="compact-3-threat">
              <span class="compact-3-threat-num">${c.threat_level || 0}</span>
              <span class="compact-3-threat-lbl">THREAT</span>
            </div>
            <div class="compact-3-faction">${factionLabel}</div>
          </div>
        </div>
        <div class="compact-3-name-area"><div class="compact-3-name">${c.name}</div></div>
      </div>
    </div>`;
  }

  if (hasPhoto) {
    const top = isTopFaction(c);
    const factionEl = top
      ? `<div class="faction-badge">${factionLabel}</div>`
      : `<div class="card-photo-faction-bottom">${factionLabel}</div>`;
    return `<div class="char-card has-photo" data-tier="${tier}"${metaAttr}${deadAttr} style="--cr:${col.rgb};animation-delay:${delay}s" data-idx="${i}" data-gidx="${globalIdx}">
      <div class="card-top-bar"></div><div class="tier-corners"></div>
      <div class="card-body">
        <div class="card-photo-wrap">
          <img src="${c.avatar_web}" alt="${c.name}" loading="lazy">
          ${deadGlass}
          <div class="meta-glow-anchor">${metaGlowHTML(c)}</div>
          <div class="card-photo-info">
            <div class="card-photo-name">${c.name}</div>
            <div class="card-photo-role">${c.role || ''}</div>
            <div class="card-photo-bottom">
              <div class="card-photo-threat">
                <div class="card-photo-threat-num">${c.threat_level || 0}</div>
                <div class="card-photo-threat-lbl">THREAT</div>
              </div>
              <div class="gallery-faction">${factionEl}</div>
            </div>
          </div>
        </div>
        ${c.card_quote ? `<div class="card-quote-a"><div class="card-quote-a-text">«${c.card_quote}»</div></div>` : ''}
      </div>
    </div>`;
  }

  const radar = buildRadar(c.stats || {}, col.rgb, 70);
  const top = isTopFaction(c);
  const factionEl = top
    ? `<div class="faction-badge">${factionLabel}</div>`
    : `<div class="card-faction-bottom">${factionLabel}</div>`;
  return `<div class="char-card" data-tier="${tier}"${metaAttr}${deadAttr} style="--cr:${col.rgb};animation-delay:${delay}s" data-idx="${i}" data-gidx="${globalIdx}">
    <div class="card-top-bar"></div><div class="tier-corners"></div>
    ${deadGlass}
    <div class="card-body">
      <div class="card-name">${c.name}</div>
      <div class="card-role">${c.role || ''}</div>
      <div class="card-radar-row">${radar}<div><div class="threat-num">${c.threat_level || 0}</div><div class="threat-label">THREAT</div></div></div>
      <div class="meta-glow-wrap">${metaGlowHTML(c)}</div>
      ${c.card_quote ? `<div class="card-quote">«${c.card_quote}»</div>` : ''}
      <div class="card-footer">${factionEl}<div class="card-arrow">→</div></div>
    </div>
  </div>`;
}

function renderGrid(chars) {
  if (currentCols === 1) { document.getElementById("count-shown").textContent = chars.length; activateCarouselMode(); return; }
  document.getElementById("count-shown").textContent = chars.length;
  const grid = document.getElementById("grid");
  if (!chars.length) { grid.innerHTML = `<div class="empty-state">НЕ НАЙДЕНО</div>`; applySearch(); return; }
  if (currentCols === 5) { network.render(chars); applySearch(); return; }
  if (currentCols === 10) { matrix.render(chars); applySearch(); return; }
  grid.innerHTML = chars.map((c, i) => buildCard(c, i, currentCols)).join("");
  attachCardEvents();
  if (currentCols === 3 && typeof applyCompareSelectionState === "function") applyCompareSelectionState();
  applySearch();
}

function refreshFiltered() {
  let base = currentFaction === "all" ? allChars : allChars.filter(c => c.faction === currentFaction);
  if (collection.active()) base = base.filter(collection.has);
  if (currentTier !== "all") base = base.filter(c => getTier(c) === currentTier);
  if (metaOnly) base = base.filter(c => ((c.stats && c.stats.meta_power) || 0) > 0);
  currentFiltered = sortChars(base);
  renderGrid(currentFiltered);
}

function buildFilters() {
  const factions = [...new Set(allChars.map(c => c.faction).filter(Boolean))].sort();
  const wrap = document.getElementById("filters");
  factions.forEach(f => {
    const col = FACTION_COLORS[f] || DEFAULT_COLOR;
    const btn = document.createElement("button");
    btn.className = "filter-btn"; btn.dataset.faction = f; btn.textContent = f.toUpperCase();
    btn.style.cssText = `--fc:${col.hex};--fr:${col.rgb}`;
    btn.onclick = () => setFilter(f);
    wrap.appendChild(btn);
  });
}

function setFilter(faction) {
  currentFaction = faction;
  document.querySelectorAll("#filters .filter-btn").forEach(b => b.classList.toggle("active", b.dataset.faction === faction));
  refreshFiltered();
}

function buildTierFilters() {
  const wrap = document.getElementById("tier-filters");
  ["common","rare","elite","epic","legendary","mythical","divine"].forEach(t => {
    const col = TIER_FILTER_COLORS[t];
    const btn = document.createElement("button");
    btn.className = "filter-btn"; btn.dataset.tier = t; btn.textContent = t.toUpperCase();
    btn.style.cssText = `--fc:${col.hex};--fr:${col.rgb}`;
    btn.onclick = () => setTierFilter(t);
    wrap.appendChild(btn);
  });
}

function setTierFilter(tier) {
  currentTier = tier;
  document.querySelectorAll("#tier-filters .filter-btn").forEach(b => b.classList.toggle("active", b.dataset.tier === tier));
  refreshFiltered();
}

// The repository builds this catalog on every dossier change.
async function loadRecords() {
  try {
    const res = await fetch("../data/catalog/characters-full.json", {cache:"no-cache"});
    if (res.ok) {
      const {characters, count} = await res.json();
      if (Array.isArray(characters) && count && characters.length === count) return characters;
    }
  } catch { /* Fall back to the original per-file loader. */ }
  const res = await fetch(`https://api.github.com/repos/${REPO}/contents/data/characters`);
  const files = await res.json();
  if (!Array.isArray(files)) throw new Error(files.message || "Неизвестная ошибка API");
  return Promise.all(files.filter(f => f.name.endsWith(".json")).map(async f => {
    const record = await (await fetch(f.download_url)).json();
    record._slug = f.name.replace(/\.json$/, "");
    return record;
  }));
}

async function loadCharacters() {
  try {
    const [records, portraits] = await Promise.all([
      loadRecords(),
      fetch(PORTRAITS_URL).then(r => r.ok ? r.json() : {}).catch(() => ({}))
    ]);
    for (const c of records) {
      c._slug ||= c.id;
      if (portraits[c._slug]) c.portrait_web = portraits[c._slug];
    }
    allChars = records.sort((a,b) => (b.threat_level || 0) - (a.threat_level || 0));
    currentFaction = "all";
    currentFiltered = sortChars(allChars);
    buildFilters();
    buildTierFilters();
    renderGrid(currentFiltered);
    document.getElementById("count-total").textContent = allChars.length;
    if (!location.hash && typeof openLinkedPair === "function" && openLinkedPair()) return;
    openFromHash();
  } catch (e) {
    document.getElementById("grid").innerHTML =
      `<div class="empty-state">ОШИБКА: ${e.message}<br><br>Попробуйте обновить страницу через минуту.</div>`;
  }
}

function escapeDossierText(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
}

function dossierExtrasHTML(c) {
  const sections = Array.isArray(c.dossier_sections) ? c.dossier_sections : [];
  const copy = sections
    .filter(section => section?.title && Array.isArray(section.paragraphs))
    .map(section => `<div class="dossier-divider"></div>
      <section class="dossier-section dossier-extra">
        <h2 class="dossier-section-title">${escapeDossierText(section.title)}</h2>
        <div class="dossier-bio">${section.paragraphs.map(p => `<p>${escapeDossierText(p)}</p>`).join("")}</div>
      </section>`).join("");
  const film = typeof c.cinematic_web === "string" &&
    /^\.\.\/data\/images\/characters\/[a-z0-9-]+\.webp$/i.test(c.cinematic_web)
    ? `<div class="dossier-divider"></div>
      <section class="dossier-section dossier-extra">
        <h2 class="dossier-section-title">Синематик</h2>
        <figure class="dossier-cinematic">
          <img src="${c.cinematic_web}" alt="${escapeDossierText(c.cinematic_caption || c.name)}" loading="lazy" decoding="async">
          ${c.cinematic_caption ? `<figcaption>${escapeDossierText(c.cinematic_caption)}</figcaption>` : ""}
        </figure>
      </section>` : "";
  return copy + film;
}

// Additional cinematic portraits; the original dossier portrait remains first.
const DOSSIER_PORTRAIT_EXTRAS = {
  "айла-аббас": ["ayla-holzer.webp"],
  "арнольд-хольцер": ["holzer-cadiz.webp"],
  "деймон-мур": ["moore-wing.webp"],
  "захир-аль-нар": ["zahir-son.webp"],
  "смотрящий-в-бездну": ["lorenz-taiga.webp"],
  "сюй-лэй": ["lei-arena.webp"],
  "тева-мануа": ["teva-pit.webp"],
  "кристиан-фогель": ["vogel-naya-dhaka.webp"],
  "кайс-аль-нар": ["kais-nura-2049.webp"],
  "александра-вегас": ["vegas-american-dream.webp"],
  "чжао-линь": ["lin-valentina-terrace.webp"],
  "эва-найт": ["eva-station.webp"],
  "сергей-курчатов": ["kurchatov-ice.webp"],
  "адриан-гилберт": ["gilbert-coils.webp"],
  "вильгельм-риверс": ["rivers-300m.webp"],
  "уильям-купер": ["cooper-stop.webp"],
  "юлиан-грей": ["grey-london.webp"],
  "вестник-тишины": ["yan-drones.webp"],
  "ричард-уолш": ["walsh-construction.webp"],
  "тенебриа": ["tenebria-crystal-flower-cinematic.webp", "tenebria-flood-cinematic.webp", "tenebria-weightless-cinematic.webp", "tenebria-blackout-cinematic.webp", "tenebria-above-city-cinematic.webp"],
  "валентина-блажек": ["valentina-cinematic.webp", "valentina-farm.webp"],
  "ульяна-спасская": ["ulyana-north.webp", "ulyana-quartet.webp"],
  "лилия-спасская": ["lilia-cinematic.webp", "lilia-dust.webp", "lilia-breath.webp"],
  "ольга-гончарова": ["olga-factory-cinematic.webp", "olga-arrest.webp"],
  "нимфея-эленис": ["nymphea-board-cinematic.webp", "nymphea-perfume-cinematic.webp", "nymphea-second-place-cinematic.webp", "nymphea-private-archive-cinematic.webp", "nymphea-squash-cinematic.webp"],
  "курт-вистнер": ["kurt-arvenna-cinematic.webp", "kurt-graz.webp"],
  "амели-бертран": ["ameli-decay-cinematic.webp", "ameli-cleanup.webp"],
  "маркус-кросс": ["marcus-broadcast-cinematic.webp", "marcus-fire-cinematic.webp", "marcus-family-cinematic.webp", "marcus-day-off-cinematic.webp", "marcus-frozen-fleet-cinematic.webp"],
  "маро": ["maro-station-cinematic.webp", "maro-bianca-cinematic.webp", "maro-cinema-cinematic.webp", "maro-carousel-cinematic.webp"],
  "артур-остерман": ["arthur-natalie-cinematic.webp", "arthur-live-cinematic.webp", "arthur-fall-line-cinematic.webp", "arthur-sons.webp"],
  "эмиль-грант": ["emil-mirror-cinematic.webp", "emil-ameli-cinematic.webp"],
  "элиас-дорн": ["dorn-meeting-cinematic.webp", "dorn-raid.webp"],
  "дариан-сорель": ["darian-candles-cinematic.webp", "darian-son-cinematic.webp"]
};

function cinematicUrls(c) {
  const primary = c.avatar_web_full || c.avatar_web;
  const extras = DOSSIER_PORTRAIT_EXTRAS[c._slug] || [];
  const scenes = extras.map(file => `../data/images/characters/${file}`);
  if (c._slug === "нимфея-эленис" || c._slug === "маркус-кросс" || c._slug === "лилия-спасская") return scenes;
  return primary ? [primary, ...scenes] : [];
}

function openDossier(idx) {
  const c = allChars[idx];
  const col = getFactionColor(c);
  const tier = getTier(c);
  const isDead = (c.status || '').trim() === 'Мёртв';
  const sc = STATUS_COLORS[c.status] || STATUS_COLORS["Неизвестно"];
  const scRgb = sc === "#5dd98a" ? "93,217,138" : sc === "#f87171" ? "248,113,113" : "100,116,139";
  const portraitUrls = cinematicUrls(c);
  const artUrl = portraitUrls[0];
  const mythicalSlug = tier === "mythical" ? MYTHICAL_DOSSIER_SLUGS[c.name] : null;
  const legendarySlug = !mythicalSlug && isLegendaryThreat(c) ? LEGENDARY_DOSSIER_SLUGS[c.name] : null;
  const stats = c.stats || {};
  const statRows = [
    ["Интеллект",         stats.intelligence,     "intelligence"],
    ["Боевые",            stats.combat,            "combat"],
    ["Влияние",           stats.influence,         "influence"],
    ["Мета-сила",         stats.meta_power,        "meta_power"],
    ["Жестокость",        stats.cruelty,           "cruelty"],
    ["Воля",              stats.will,              "will"],
    ["Скрытность",        stats.stealth,           "stealth"],
    ["Непредсказуемость", stats.unpredictability,  "unpredictability"]
  ];
  const radar = buildRadar(stats, col.rgb, 150);

  const factionBarStyle = (tier === "legendary" || tier === "mythical" || tier === "divine")
    ? `style="--dr:${col.rgb}"`
    : `style="background:linear-gradient(90deg,transparent,rgb(${col.rgb}),transparent)"`;

  document.getElementById("dossier-inner").innerHTML = `
    <div class="dossier-art${mythicalSlug || legendarySlug ? ' has-special-dossier' : ''}" style="--dr:${col.rgb}">
      <div class="dossier-faction-bar" ${factionBarStyle}></div>
      <button class="dossier-close" onclick="closeDossier()">← АРХИВ</button>
      ${mythicalSlug ? `<a class="legendary-link" href="mythical/${mythicalSlug}.html">▸ МИФИЧЕСКОЕ ДОСЬЕ</a>` : legendarySlug ? `<a class="legendary-link" href="legendary/${legendarySlug}.html">▸ ЛЕГЕНДАРНОЕ ДОСЬЕ</a>` : ''}
      <div class="dossier-art-bg" ${portraitUrls.length > 1 ? 'role="button" tabindex="0" aria-label="Сменить портрет"' : ''}>
        ${artUrl
          ? `<img src="${artUrl}" alt="${c.name}">`
          : `<div class="art-placeholder"><span class="art-placeholder-text" style="--dr:${col.rgb}">[ PORTRAIT CLASSIFIED ]</span></div>`
        }
      </div>
      <div class="dossier-art-gradient"></div>
      ${isDead ? `
      <div class="dossier-terminated-stamp">
        <div class="stamp-inner">
          <span class="stamp-line1">TERMINATED</span>
          <span class="stamp-line2">SYS.RECORD CLOSED</span>
        </div>
      </div>` : ''}
      <div class="dossier-art-info">
        <div class="dossier-sys">SYS.RECORD // SUBJECT #${String(idx+1).padStart(3,"0")} // <button class="dossier-share" type="button" aria-label="Поделиться досье" title="Поделиться досье">SHARE ↗</button><span class="dossier-share-status" role="status" aria-live="polite"></span></div>
        <div class="dossier-faction-label">${c.faction || '—'}${c.subfaction && c.subfaction !== c.faction ? ` · ${c.subfaction}` : ''}</div>
        <div class="dossier-name">${c.name}</div>
        <div class="dossier-role">${c.role || ''}</div>
        <div class="dossier-hero-row">
          <div class="dossier-threat-big">
            <div class="dossier-threat-num">${c.threat_level || 0}</div>
            <div class="dossier-threat-lbl">THREAT</div>
          </div>
          <div class="dossier-status" style="--sc2:${sc};--sc-rgb:${scRgb};color:${sc}">${c.status || '—'}</div>
        </div>
        <span class="views"></span>
        <div class="dossier-scroll-hint">
          <span>ДОСЬЕ</span>
          <div class="scroll-arrow" style="--dr:${col.rgb}"></div>
        </div>
      </div>
    </div>
    <div class="dossier-data" style="--dr:${col.rgb}">
      <div class="dossier-data-line"></div>
      <div class="dossier-meta">
        <div class="dossier-meta-cell"><div class="dossier-meta-label">Пол</div><div class="dossier-meta-val">${c.gender || '—'}</div></div>
        <div class="dossier-meta-cell"><div class="dossier-meta-label">Дата рождения</div><div class="dossier-meta-val">${c.birthdate || '—'}</div></div>
        <div class="dossier-meta-cell"><div class="dossier-meta-label">Локация</div><div class="dossier-meta-val">${c.location || '—'}</div></div>
      </div>
      <div class="dossier-divider"></div>
      <div class="dossier-section">
        <div class="dossier-section-title">Характеристики</div>
        <div class="dossier-stats-row">
          <div class="dossier-radar">${radar}</div>
          <div class="stat-bars">
            ${statRows
              .filter(([l, v]) => v !== undefined && !(l === "Мета-сила" && (v || 0) === 0))
              .map(([l, v, key]) => `
                <div class="stat-row">
                  <div class="stat-name" data-tip="${STAT_INFO[key] || ''}">${l}</div>
                  <div class="stat-track"><div class="stat-fill" style="width:${Math.min((v||0)/10*100,100)}%"></div></div>
                  <div class="stat-val">${v || 0}</div>
                </div>`)
              .join("")}
          </div>
        </div>
      </div>
      ${c.card_quote ? `<div class="dossier-divider"></div><div class="dossier-section"><div class="dossier-quote">«${c.card_quote}»</div></div>` : ''}
      ${c.biography ? `<div class="dossier-divider"></div><div class="dossier-section"><div class="dossier-section-title">Биография</div><div class="dossier-bio">${c.biography.replace(/\n/g,"<br>")}</div></div>` : ''}
      ${c.current_status ? `<div class="dossier-divider"></div><div class="dossier-section"><div class="dossier-section-title">Текущий статус</div><div class="dossier-bio">${c.current_status.replace(/\n/g,"<br>")}${c._slug === 'нимфея-эленис' ? '<a class="archive-gate" href="mythical/elenis/elenis.html" aria-label="Архив" title="">⚗</a>' : ''}</div></div>` : ''}
      ${dossierExtrasHTML(c)}
      ${c.abilities?.length ? `<div class="dossier-divider"></div><div class="dossier-section"><div class="dossier-section-title">Способности</div><div class="abilities">${c.abilities.map(a=>`<div class="chip">${a}</div>`).join("")}</div></div>` : ''}
      <div class="dossier-bottom"></div>
    </div>`;

  if (portraitUrls.length > 1) {
    let portraitIndex = 0;
    let switching = false;
    const art = document.querySelector("#dossier-inner .dossier-art");
    const surface = art.querySelector(".dossier-art-bg");
    const picture = surface.querySelector("img");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    portraitUrls.slice(1).forEach(url => { const preload = new Image(); preload.src = url; });
    const nextPortrait = () => {
      if (switching) return;
      switching = true;
      portraitIndex = (portraitIndex + 1) % portraitUrls.length;
      const swap = () => {
        picture.src = portraitUrls[portraitIndex];
        picture.classList.remove("dossier-portrait-out");
        if (reduceMotion.matches) { switching = false; return; }
        picture.classList.add("dossier-portrait-in");
        setTimeout(() => { picture.classList.remove("dossier-portrait-in"); switching = false; }, 400);
      };
      if (reduceMotion.matches) { swap(); return; }
      picture.classList.add("dossier-portrait-out");
      setTimeout(swap, 450);
    };
    art.addEventListener("click", event => {
      if (event.target.closest("a, button, input, select, textarea")) return;
      nextPortrait();
    });
    surface.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); nextPortrait(); }
    });
  }

  document.querySelector("#dossier-inner .dossier-share").addEventListener("click", () => shareDossier(c));

  const overlay = document.getElementById("dossier");
  overlay.dataset.tier = tier;
  overlay.dataset.index = idx;
  overlay.classList.add("open");
  overlay.scrollTop = 0;
  document.body.style.overflow = "hidden";

  collection.attach(c);
  readership.record(c);
}

async function shareDossier(c) {
  const sharePages = {"абигейл-ли":"qszb0m","адриан-гилберт":"1j0xh33","айзек-фримен":"z39pw5","айла-аббас":"4pm54l","айша-хан":"1yzctxz","александра-вегас":"21u5pb","алистер-бер":"9dgm8h","алишер-тагиров":"i7zxsz","амели-бертран":"13bwwr5","амина-аль-нар":"1ijww6a","анаиса-аскирион":"14joc46","андрей-журавлев":"1bug3pc","арнольд-хольцер":"lu92m5","артур-остерман":"17m3196","аша-наир":"27jw3","барон":"114ddsh","бенджамин-вейн":"183o96h","борис-ленский":"17v35pz","борич-дивац":"134hqzi","бьянка-скардино":"1i6fxo5","валентина-блажек":"m88kk5","валерий-воронцов":"q7a444","вероника-рин":"yb7c7b","вестник-тишины":"1g692l","вивиан-мерсер":"1q3jz64","виктор-афанасьев":"1eukfd3","вильгельм-риверс":"13s240u","виталия-ленская":"1sokpoz","давид-блэкуолл":"1vbn3ng","дамиан-кортес":"fewdv1","дариан-сорель":"4a8s0a","деймон-мур":"hu8yo","деннис-картер":"3e0xtf","дерек-вэнс":"hhv30b","джейсон-маккензи":"2foj3x","джо-донован":"1b0rcb4","джон-гарстон":"10f70v4","джонас-блейк":"4krxcw","джулиан-восс":"2908v9","дух-леса":"z2h41b","захир-аль-нар":"14sx65l","изабелла-родригес":"4s64iu","ирэн-штайнер":"1dv7l3","итан-уолш":"16j6sjh","йоханнес-вернер":"pk4at","кавита-рао":"tp4pi0","кайс-аль-нар":"1ca3tdh","кассандра-стерлинг":"d7xf4w","катарина-меланье":"f4k5ch","клара-уолш":"1l0k8s3","клейтон-бёрк":"1uloa92","кристиан-фогель":"p6pky9","кристина-новак":"id7lh7","курт-вистнер":"m67lb0","лахлан-фэйрвезер":"10dpczp","леон-крамер":"fck8eg","лилит-блэквуд":"9lgr3c","лилия-спасская":"j5vh9o","лоуренс-гайслер":"1pfipm6","лукас-вайс":"bkmklr","люцифер":"v5c3mn","максимилиан-варнер":"3dxyaj","марина-элеонора-геррера":"brbryp","мария-жданова":"d2xtao","маркус-кросс":"w3vr0o","маро":"x7k8p3","матео-эрнандес":"mcizqy","мириам-блум":"ushg4f","михаэль-иннос":"166ciru","николас-тёрнер":"1fwhtfe","нимфея-эленис":"7i8tdy","ольга-гончарова":"16a7kij","престон-хейз":"2h1vxw","райан-янсенс":"1fspddm","рауль-рамирес":"1i1o8am","рафаэль-монтальво":"ltucee","ричард-уолш":"56xnlf","росс-пирсон":"14fkh6p","саманта-чен":"3m48yn","селеста-орсини":"bh9r6l","сергей-курчатов":"zorc8n","смотрящий-в-бездну":"1cz0f6i","стефан-дюпон":"725eh7","сюй-лэй":"1ixcm1z","тева-мануа":"1p3og8n","тенебриа":"12z9fsv","уильям-купер":"zruwqy","ульяна-спасская":"1otaiy3","харпер-вэнс":"scbpdk","чжао-линь":"kkf9hj","чэнь-вэй":"rth4qt","эва-найт":"tohik3","элари-уолш":"16qrb1w","элиас-дорн":"2by2y6","эмили-грей":"45qnln","эмили-картер":"1jvgayv","эмилия-эверетт":"snf94","эмиль-грант":"1eo7iuo","эрик-сэнд":"1hfk0di","юлиан-грей":"3x8d4l"};
  const url = new URL(window.location.href);
  const shareId = sharePages[c._slug];
  if (shareId) {
    url.pathname = url.pathname.replace(/(?:index\.html)?$/, "") + "share/" + shareId + ".html";
    url.search = "?v=2";
    url.hash = "";
  } else {
    url.hash = encodeURIComponent(c._slug);
  }
  const link = url.href;
  const status = document.querySelector("#dossier-inner .dossier-share-status");

  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title: c.name + " — Разделённый мир", url: link });
      return;
    } catch (error) {
      if (error && error.name === "AbortError") return;
    }
  }

  try {
    if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(link);
    if (status) {
      status.textContent = "ССЫЛКА СКОПИРОВАНА";
      setTimeout(() => { if (status.isConnected) status.textContent = ""; }, 3000);
    }
  } catch (error) {
    window.prompt("Скопируйте ссылку на досье:", link);
  }
}

// Horizontal gestures move within the visible archive. A tap still changes the picture.
(function enableDossierSwipe() {
  const panel = document.getElementById("dossier");
  let start = null;
  panel.addEventListener("touchstart", e => {
    start = null;
    if (e.touches.length !== 1 || e.target.closest("button,a,input,select,textarea,[contenteditable]")) return;
    const t = e.touches[0];
    if (t.clientX < 22 || t.clientX > innerWidth - 22 || window.visualViewport?.scale > 1) return;
    start = { x: t.clientX, y: t.clientY, idx: panel.dataset.index };
  }, { passive: true });
  panel.addEventListener("touchmove", e => {
    if (!start) return;
    const t = e.touches[0];
    const dy = Math.abs(t.clientY - start.y);
    if (e.touches.length !== 1 || (dy > 12 && dy > Math.abs(t.clientX - start.x))) start = null;
  }, { passive: true });
  panel.addEventListener("touchcancel", () => { start = null; });
  panel.addEventListener("touchend", e => {
    const origin = start;
    start = null;
    if (!origin || e.touches.length || origin.idx !== panel.dataset.index || !panel.classList.contains("open")) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - origin.x;
    if (Math.abs(dx) < 55 || Math.abs(dx) < 1.6 * Math.abs(t.clientY - origin.y)) return;
    if (e.cancelable) e.preventDefault();
    const current = allChars[Number(origin.idx)];
    const matches = getSearchMatches();
    const list = matches.includes(current) ? matches :
      currentFiltered.includes(current) ? currentFiltered : sortChars(allChars);
    if (list.length < 2) return;
    const next = list[(list.indexOf(current) + (dx < 0 ? 1 : -1) + list.length) % list.length];
    if (location.hash) history.replaceState(history.state, "", "#" + encodeURIComponent(next._slug));
    openDossier(allChars.indexOf(next));
  }, { passive: false });
})();

function closeDossier() {
  document.getElementById("dossier").classList.remove("open");
  document.body.style.overflow = "";
  if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
}

// Открыть досье по ссылке вида characters/index.html#слуг-персонажа —
// так на персонажа ссылаются карточки фракций на карте. Слуг совпадает
// с именем файла в data/characters/ (имя строчными буквами, пробелы
// заменены на дефисы). Если слуга нет среди загруженных персонажей —
// например, это не имя, а титул вроде «Верховный Эну» без досье, —
// страница просто остаётся на общем реестре, без ошибки.
function openFromHash() {
  const slug = decodeURIComponent(location.hash.slice(1));
  if (!slug) return;
  const idx = allChars.findIndex(c => c._slug === slug);
  if (idx >= 0) openDossier(idx);
}
window.addEventListener("hashchange", openFromHash);

function attachCardEvents() {
  document.querySelectorAll(".char-card").forEach(el => {
    let startX, startY, moved = false;
    const gidx = parseInt(el.dataset.gidx);
    el.addEventListener("touchstart", e => {
      startX = e.touches[0].clientX; startY = e.touches[0].clientY; moved = false;
      el.classList.add("tap-active");
    }, { passive: true });
    el.addEventListener("touchmove", e => {
      if (Math.abs(e.touches[0].clientX - startX) > 10 || Math.abs(e.touches[0].clientY - startY) > 10) {
        moved = true; el.classList.remove("tap-active");
      }
    }, { passive: true });
    el.addEventListener("touchend", e => {
      el.classList.remove("tap-active");
      if (!moved) {
        e.preventDefault();
        if (currentCols === 3 && typeof toggleCompareSelect === "function") toggleCompareSelect(gidx, el);
        else openDossier(gidx);
      }
    });
    el.addEventListener("click", () => {
      if (!('ontouchstart' in window)) {
        if (currentCols === 3 && typeof toggleCompareSelect === "function") toggleCompareSelect(gidx, el);
        else openDossier(gidx);
      }
    });
  });
}

document.getElementById("cols-slider").addEventListener("click", e => {
  const btn = e.target.closest(".cols-opt");
  if (!btn) return;
  document.querySelectorAll(".cols-opt").forEach(b => b.classList.toggle("active", b === btn));
  document.getElementById("mode-name").textContent = btn.dataset.mode;
  currentCols = parseInt(btn.dataset.cols);
  document.getElementById("grid").dataset.cols = btn.dataset.cols;
  deactivateCarouselMode();
  if (currentCols !== 3 && typeof clearCompareSelection === "function") clearCompareSelection();
  if (currentCols !== 1) renderGrid(currentFiltered);
  else activateCarouselMode();
});

document.getElementById("sort-toggle").addEventListener("click", () => {
  currentSort = currentSort === "threat" ? "name" : "threat";
  document.getElementById("sort-label").textContent = currentSort === "threat" ? "УГРОЗА ↓" : "ИМЯ А-Я";
  refreshFiltered();
});

document.getElementById("filters-toggle").addEventListener("click", () => {
  document.getElementById("filters-toggle").classList.toggle("open");
  document.getElementById("filters").classList.toggle("open");
});
document.querySelector("#filters .filter-btn[data-faction='all']").addEventListener("click", () => setFilter("all"));

document.getElementById("tier-toggle").addEventListener("click", () => {
  document.getElementById("tier-toggle").classList.toggle("open");
  document.getElementById("tier-filters").classList.toggle("open");
});
document.querySelector("#tier-filters .filter-btn[data-tier='all']").addEventListener("click", () => setTierFilter("all"));

document.getElementById("meta-toggle").addEventListener("click", () => {
  metaOnly = !metaOnly;
  document.getElementById("meta-toggle").classList.toggle("active", metaOnly);
  refreshFiltered();
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
    closeDossier();
    if (typeof closeCompare === "function") closeCompare();
  }
});

/* ══════════════════════════════════════════
   ПОИСК ПО ИМЕНИ
   ══════════════════════════════════════════ */
let searchQuery = "";

function highlightMatch(name, query) {
  const i = name.toLowerCase().indexOf(query);
  if (i === -1) return name;
  return name.slice(0, i) + "<mark>" + name.slice(i, i + query.length) + "</mark>" + name.slice(i + query.length);
}

function getSearchMatches() {
  if (!searchQuery) return [];
  const normalize = s => s.toLowerCase().replaceAll('ё','е');
  const query = normalize(searchQuery);
  const former={'Тенебриа':'Натали Рут','Эмили Грей':'Эмили Рут','Смотрящий в бездну':'Лоренц Вейр','Йоханнес Вернер':'Эну'};
  return currentFiltered.filter(c => [c.name, former[c.name] || '', ...(c.aliases || [])].some(s => normalize(s).includes(query)));
}

function applySearch() {
  const wrap = document.getElementById("search-wrap");
  const clearBtn = document.getElementById("search-clear");
  const suggBox = document.getElementById("search-suggestions");
  const input = document.getElementById("search-input");

  document.querySelectorAll(".char-card.search-match").forEach(el => el.classList.remove("search-match"));
  clearBtn.classList.toggle("show", !!searchQuery);

  const matches = getSearchMatches();
  if (currentCols === 5) network.search(matches);
  if (currentCols === 10) matrix.search(matches);
  if (!searchQuery) {
    wrap.classList.remove("no-match");
    suggBox.classList.remove("show");
    suggBox.innerHTML = "";
    document.getElementById("count-shown").textContent = currentFiltered.length;
    return;
  }

  document.getElementById("count-shown").textContent = matches.length;
  wrap.classList.toggle("no-match", matches.length === 0);

  document.querySelectorAll("#grid .char-card").forEach(el => {
    const idx = parseInt(el.dataset.idx);
    if (matches.includes(currentFiltered[idx])) el.classList.add("search-match");
  });

  if (document.activeElement === input && matches.length) {
    suggBox.innerHTML = matches.slice(0, 8).map(c => {
      const gidx = allChars.indexOf(c);
      return `<div class="search-sugg-item" data-gidx="${gidx}">${highlightMatch(c.name, searchQuery)}</div>`;
    }).join("");
    suggBox.classList.add("show");
  } else {
    suggBox.classList.remove("show");
  }

  if (matches.length === 1) {
    const idx = currentFiltered.indexOf(matches[0]);
    const el = document.querySelector(`#grid .char-card[data-idx="${idx}"]`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

function clearSearch() {
  searchQuery = "";
  document.getElementById("search-input").value = "";
  applySearch();
}

document.getElementById("search-input").addEventListener("input", e => {
  searchQuery = e.target.value.trim().toLowerCase();
  applySearch();
});
document.getElementById("search-input").addEventListener("focus", applySearch);

document.getElementById("search-clear").addEventListener("click", () => {
  clearSearch();
  document.getElementById("search-input").focus();
});

document.getElementById("search-suggestions").addEventListener("click", e => {
  const item = e.target.closest(".search-sugg-item");
  if (!item) return;
  const gidx = parseInt(item.dataset.gidx);
  const c = allChars[gidx];
  if (!currentFiltered.includes(c)) setFilter("all");
  document.getElementById("search-input").value = c.name;
  searchQuery = c.name.toLowerCase();
  applySearch();
  document.getElementById("search-suggestions").classList.remove("show");
  document.getElementById("search-input").blur();
  if (currentCols === 5) network.center(c);
  if (currentCols === 10) matrix.search([c]);
});

document.addEventListener("click", e => {
  if (!e.target.closest("#search-wrap")) {
    document.getElementById("search-suggestions").classList.remove("show");
  }
});


loadCharacters();
