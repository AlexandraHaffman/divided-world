/* ══════════════════════════════════════════
   РЕЖИМ «ПО 1» — КАРУСЕЛИ ПО ТИРАМ
   ══════════════════════════════════════════ */

const TIER_ORDER = ["divine", "mythical", "legendary", "epic", "elite", "rare", "common"];
const TIER_LABELS = { divine:"DIVINE", mythical:"MYTHICAL", legendary:"LEGENDARY", epic:"EPIC", elite:"ELITE", rare:"RARE", common:"COMMON" };
const TIER_COLORS = { divine:"255,157,0", mythical:"217,70,239", legendary:"200,160,255", epic:"79,195,247", elite:"79,195,247", rare:"79,195,247", common:"79,195,247" };

function injectCarouselContainer() {
  if (document.getElementById("carousel-mode")) return;
  const el = document.createElement("div");
  el.className = "carousel-mode";
  el.id = "carousel-mode";
  el.innerHTML = `
    <div class="carousel-group-switch">
      <button class="watch" onclick="openCinema()">▷ Крупный план</button>
      <button class="carousel-group-btn active" data-group="tier">ПО ТИРАМ</button>
      <button class="carousel-group-btn" data-group="faction">ПО ФРАКЦИЯМ</button>
    </div>
    <div id="carousel-shelves"></div>
  `;
  const grid = document.getElementById("grid");
  grid.parentNode.insertBefore(el, grid);
  el.querySelectorAll(".carousel-group-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      el.querySelectorAll(".carousel-group-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderCarousel(currentFiltered, btn.dataset.group);
    });
  });
}

// Keep the draw stable across sorting, filtering and regrouping.
let carouselFrames = new WeakMap();

function pickCinematic(slug, count) {
  const key = 'carousel:frame:' + slug;
  let last = -1;
  try { last = parseInt(sessionStorage.getItem(key), 10); } catch {}
  const skip = last >= 0 && last < count;
  let index = Math.floor(Math.random() * (count - (skip ? 1 : 0)));
  if (skip && index >= last) index++;
  try { sessionStorage.setItem(key, String(index)); } catch {}
  return index;
}

function carouselPortrait(c) {
  if (!carouselFrames.has(c)) {
    const urls = cinematicUrls(c);
    const index = urls.length > 1 ? pickCinematic(c._slug, urls.length) : 0;
    carouselFrames.set(c, urls[index] || "");
  }
  return carouselFrames.get(c);
}

function buildCarouselCard(c, idx) {
  const col = getFactionColor(c);
  const tier = getTier(c);
  const stats = c.stats || {};
  const photoUrl = carouselPortrait(c);

  const radarFace = buildRadar(stats, col.rgb, 120);

  const statsHTML = [
    ["Интеллект",   stats.intelligence,     "intelligence"],
    ["Боевые",      stats.combat,           "combat"],
    ["Влияние",     stats.influence,        "influence"],
    ["Жестокость",  stats.cruelty,          "cruelty"],
    ["Воля",        stats.will,             "will"],
    ["Скрытность",  stats.stealth,          "stealth"],
    ["Непредсказ.", stats.unpredictability, "unpredictability"],
    ["Мета-сила",   stats.meta_power,       "meta_power"]
  ].filter(([, v]) => v > 0).map(([l, v, key]) =>
    `<div class="c-stat-row">
      <span class="c-stat-name" data-tip="${STAT_INFO[key] || ''}">${l}</span>
      <div class="c-stat-track"><div class="c-stat-fill${v>10?" over":""}" style="width:${Math.min(v/10*100,100)}%"></div></div>
      <span class="c-stat-val">${v}</span>
    </div>`
  ).join("");

  const abilitiesHTML = c.abilities?.length
    ? `<div class="c-back-abilities">${c.abilities.map(a=>`<div class="c-back-chip">${a}</div>`).join("")}</div>` : "";

  /* Биографию НЕ режем: оборот карточки прокручивается (см. .c-card-back),
     раньше обрезка на 300 символах обрывала текст на полуслове. */
  const bioHTML = c.biography
    ? `<div class="c-back-bio">${c.biography.replace(/\n/g,"<br>")}</div>` : "";

  /* На лицевой стороне служебной строки SYS.RECORD нет намеренно — она
     ложилась поверх портрета. Осталась только на обороте (c-back-sys). */
  const faceContent = photoUrl
    ? `<div class="c-card-photo">
        <img src="${photoUrl}" alt="${c.name}" loading="lazy">
        <div class="c-card-gradient"></div>
        <div class="c-card-overlay">
          <div class="c-card-top">
            <div class="c-face-faction">${c.faction || "—"}</div>
          </div>
          <div class="c-card-bottom">
            <div class="c-card-text">
              <div class="c-card-name">${c.name}</div>
              <div class="c-card-role">${c.role || ""}</div>
              <div class="c-card-threat">
                <div class="c-card-threat-num">${c.threat_level || 0}</div>
                <div class="c-card-threat-lbl">THREAT</div>
              </div>
            </div>
            <div class="c-face-radar">${radarFace}</div>
          </div>
        </div>
      </div>`
    : `<div class="c-card-no-photo">
        <div class="c-card-overlay">
          <div class="c-card-top">
            <div class="c-face-faction">${c.faction || "—"}</div>
          </div>
          <div class="c-card-bottom">
            <div class="c-card-text">
              <div class="c-card-name">${c.name}</div>
              <div class="c-card-role">${c.role || ""}</div>
              <div class="c-card-threat">
                <div class="c-card-threat-num">${c.threat_level || 0}</div>
                <div class="c-card-threat-lbl">THREAT</div>
              </div>
            </div>
            <div class="c-face-radar">${radarFace}</div>
          </div>
        </div>
        <span class="c-card-no-photo-text">NO SIGNAL</span>
      </div>`;

  return `<div class="c-card" data-tier="${tier}" data-idx="${idx}" style="--cr:${col.rgb}">
    <div class="c-card-face" style="border:1px solid rgba(${col.rgb},0.35);background:linear-gradient(160deg,#0d1020,#05080f);">
      <div class="c-card-bar"></div>
      ${faceContent}
    </div>
    <div class="c-card-back" style="--cr:${col.rgb}">
      <div class="c-card-bar"></div>
      <div class="c-back-header">
        <img loading="lazy" alt="" src="${c.avatar_web || photoUrl}">
        <div class="c-back-id">
          <div class="c-back-faction">${c.faction||"—"}</div>
          <div class="c-back-name">${c.name}</div>
          <div class="c-back-role">${c.role||""}</div>
        </div>
        <div class="back-threat">${c.threat_level||0}<small>УГРОЗА</small></div>
      </div>
      <div class="record-tabs">
        <img alt="" loading="lazy" src="${c.portrait_web||c.avatar_web||photoUrl}">
        <button data-part="profile" aria-pressed="true">Профиль</button>
        <button data-part="history" aria-pressed="false">Биография</button>
        ${abilitiesHTML?'<button data-part="powers" aria-pressed="false">Силы</button>':''}
        <button class="full-record" aria-label="Открыть полное досье"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 16 16 4M5 4h11v11"/></svg></button>
      </div>
      <div class="record-page" data-page="profile">
        ${c.card_quote ? `<div class="c-back-quote">«${c.card_quote}»</div>` : ""}
        <div class="c-back-meta">
          ${c.gender ? `<div class="c-back-meta-cell"><div class="c-back-meta-label">Пол</div><div class="c-back-meta-val">${c.gender}</div></div>` : ""}
          ${c.birthdate ? `<div class="c-back-meta-cell"><div class="c-back-meta-label">Рождение</div><div class="c-back-meta-val">${c.birthdate}</div></div>` : ""}
          ${c.location ? `<div class="c-back-meta-cell"><div class="c-back-meta-label">Локация</div><div class="c-back-meta-val">${c.location}</div></div>` : ""}
        </div>
        ${statsHTML ? `<div class="c-back-stats">${statsHTML}</div>` : ""}
      </div>
      <div class="record-page" data-page="history" hidden>${bioHTML || 'Биография пока не опубликована.'}</div>
      ${abilitiesHTML?`<div class="record-page" data-page="powers" hidden>${abilitiesHTML}</div>`:''}
    </div>
  </div>`;
}

function renderCarousel(chars, groupBy = "tier") {
  const container = document.getElementById("carousel-shelves");
  if (!container) return;
  document.querySelector(".watch").disabled = !chars.length;
  if (!chars.length) { container.innerHTML = '<div class="empty-state">НЕТ СОВПАДЕНИЙ</div>'; return; }
  let groups = [];
  if (groupBy === "tier") {
    TIER_ORDER.forEach(tier => {
      const items = chars.filter(c => getTier(c) === tier);
      if (items.length) groups.push({ label: TIER_LABELS[tier], items, color: TIER_COLORS[tier] });
    });
  } else {
    const factionMap = {};
    chars.forEach(c => { const f = c.faction||"Без фракции"; if(!factionMap[f]) factionMap[f]=[]; factionMap[f].push(c); });
    const top5 = ["Тенебрион","Единая Америка","Аркадия","Forge","Ракшасы"];
    [...top5.filter(f=>factionMap[f]), ...Object.keys(factionMap).filter(f=>!top5.includes(f)).sort()]
      .forEach(f => { const col=FACTION_COLORS[f]||DEFAULT_COLOR; groups.push({label:f.toUpperCase(),items:factionMap[f],color:col.rgb}); });
  }
  container.innerHTML = groups.map(({ label, items, color }) => `
    <div class="carousel-shelf" style="--shelf-cr:${color}">
      <div class="carousel-shelf-header">
        <div class="carousel-shelf-title">${label}</div>
        <div class="carousel-shelf-count">${items.length} ${typeof pluralRu === "function" ? pluralRu(items.length, "ЗАПИСЬ", "ЗАПИСИ", "ЗАПИСЕЙ") : "ЗАПИСЕЙ"}</div>
      </div>
      <div class="carousel-shelf-line"></div>
      <button type="button" class="carousel-nav prev" aria-label="Прокрутить назад">‹</button>
      <button type="button" class="carousel-nav next" aria-label="Прокрутить вперёд">›</button>
      <div class="carousel-track ${items.length === 1 ? 'carousel-track--single' : ''}">
        ${items.map(c => buildCarouselCard(c, allChars.indexOf(c))).join("")}
      </div>
    </div>
  `).join("");
  attachCarouselEvents();
  attachCarouselScrollControls();
}

function glitchFlip(card) {
  if (card.dataset.glitching) return;
  card.dataset.glitching = "1";
  const isFlipped = card.classList.contains("flipped");
  if (!isFlipped) {
    card.classList.add("glitch-out");
    setTimeout(() => {
      card.classList.remove("glitch-out");
      card.classList.add("flipped","glitch-in");
      setTimeout(() => { card.classList.remove("glitch-in"); delete card.dataset.glitching; }, 400);
    }, 450);
  } else {
    card.classList.add("glitch-out-rev");
    setTimeout(() => {
      card.classList.remove("glitch-out-rev","flipped");
      card.classList.add("glitch-in-rev");
      setTimeout(() => { card.classList.remove("glitch-in-rev"); delete card.dataset.glitching; }, 400);
    }, 450);
  }
}

function attachCarouselEvents() {
  document.querySelectorAll(".c-card").forEach(card => {
    const reverse=card.querySelector(".c-card-back");
    reverse.addEventListener("scroll",()=>{
      reverse.classList.toggle("reading", reverse.scrollTop>=reverse.querySelector(".c-back-header").offsetHeight);
    },{passive:true});
    let startX, startY, moved = false, lastTouch = 0;
    card.addEventListener("touchstart", e => { startX=e.touches[0].clientX; startY=e.touches[0].clientY; moved=false; }, {passive:true});
    card.addEventListener("touchmove", e => { if(Math.abs(e.touches[0].clientX-startX)>8||Math.abs(e.touches[0].clientY-startY)>8) moved=true; }, {passive:true});
    card.addEventListener("touchend", e => { if(!moved && !e.target.closest("button")){e.preventDefault(); lastTouch=Date.now(); glitchFlip(card);} });
    // Клик мышью (десктоп). Игнорируем «синтетический» клик сразу после тача,
    // чтобы на телефоне переворот не срабатывал дважды.
    card.addEventListener("click", e => {
      const button=e.target.closest("button");
      if (button) {
        if (button.matches(".full-record")) {openDossier(Number(card.dataset.idx));return;}
        const back=card.querySelector(".c-card-back");
        back.querySelectorAll("[data-part]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
        back.querySelectorAll("[data-page]").forEach(page=>page.hidden=page.dataset.page!==button.dataset.part);
        back.scrollTop=0;
        return;
      }
      if (Date.now() - lastTouch < 700) return;
      glitchFlip(card);
    });
  });
}

/* Оборот карточки прокручивается сам: если курсор над ним и там ещё есть
   куда мотать, полка колесо не перехватывает. */
function scrollableBackUnder(target) {
  const back = target && target.closest ? target.closest(".c-card-back") : null;
  return !!back && back.scrollHeight > back.clientHeight + 2;
}

/* Полка открывается «с середины»: если карточки не влезают, ставим прокрутку
   в центр — листать можно и вправо, и влево. Если влезают, центрирование
   делает сам flex (justify-content), скроллить нечего. */
function centerTrack(track) {
  const center = () => {
    const extra = track.scrollWidth - track.clientWidth;
    if (extra > 4 && !track.dataset.centered) {
      track.scrollLeft = extra / 2;
      track.dataset.centered = "1";
      track.dispatchEvent(new Event("scroll"));
    }
  };
  center();
  // картинки грузятся лениво и меняют ширину полки — доцентровываем после них
  requestAnimationFrame(center);
  setTimeout(center, 400);
}

/* Десктоп: колесо мыши, драг мышью и стрелки для горизонтального
   скролла полок — на тачскрине им не пользуются, там свайп и так работает. */
function attachCarouselScrollControls() {
  document.querySelectorAll(".carousel-shelf").forEach(shelf => {
    const track = shelf.querySelector(".carousel-track");
    const prevBtn = shelf.querySelector(".carousel-nav.prev");
    const nextBtn = shelf.querySelector(".carousel-nav.next");
    if (!track) return;

    const updateNavState = () => {
      if (!prevBtn || !nextBtn) return;
      const scrollable = track.scrollWidth > track.clientWidth + 4;
      prevBtn.disabled = !scrollable || track.scrollLeft <= 4;
      nextBtn.disabled = !scrollable || track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
    };
    track.addEventListener("scroll", updateNavState, { passive: true });
    updateNavState();
    window.addEventListener("resize", updateNavState);

    const scrollByCard = dir => {
      const card = track.querySelector(".c-card");
      const gap = parseFloat(getComputedStyle(track).columnGap) || 12;
      const step = card ? card.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
      track.scrollBy({ left: dir * step, behavior: "smooth" });
    };
    prevBtn?.addEventListener("click", () => scrollByCard(-1));
    nextBtn?.addEventListener("click", () => scrollByCard(1));

    // колесо мыши -> горизонтальный скролл (только если есть чем скроллить).
    // ВАЖНО: над перевёрнутой карточкой колесо не перехватываем — там своя
    // вертикальная прокрутка биографии, иначе текст промотать невозможно.
    track.addEventListener("wheel", e => {
      if (scrollableBackUnder(e.target)) return;
      if (track.scrollWidth <= track.clientWidth) return;
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      track.scrollLeft += e.deltaY;
    }, { passive: false });

    centerTrack(track);

    // драг мышью.
    // ВАЖНО: класс .dragging (а с ним pointer-events:none на карточках)
    // навешиваем только когда пользователь реально потянул, а не сразу по
    // нажатию. Иначе цель click уходит с карточки на трек и переворот
    // (glitchFlip) на десктопе не срабатывает.
    let isDown = false, dragged = false, startX = 0, startScroll = 0;
    track.addEventListener("mousedown", e => {
      isDown = true; dragged = false;
      startX = e.clientX; startScroll = track.scrollLeft;
    });
    window.addEventListener("mousemove", e => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4 && !dragged) { dragged = true; track.classList.add("dragging"); }
      if (dragged) track.scrollLeft = startScroll - dx;
    });
    const endDrag = () => {
      if (!isDown) return;
      isDown = false;
      track.classList.remove("dragging");
      if (dragged) {
        // подавляем клик по карточке сразу после драга
        const suppress = ev => { ev.stopPropagation(); track.removeEventListener("click", suppress, true); };
        track.addEventListener("click", suppress, true);
      }
    };
    window.addEventListener("mouseup", endDrag);
    track.addEventListener("mouseleave", () => { if (isDown) endDrag(); });
  });
}

function activateCarouselMode() {
  injectCarouselContainer();
  document.getElementById("carousel-mode").classList.add("active");
  document.getElementById("grid").style.display = "none";
  const chars = currentFiltered;
  const activeGroup = document.querySelector(".carousel-group-btn.active");
  renderCarousel(chars, activeGroup ? activeGroup.dataset.group : "tier");
}

function deactivateCarouselMode() {
  carouselFrames = new WeakMap();
  const cm = document.getElementById("carousel-mode");
  if (cm) cm.classList.remove("active");
  document.getElementById("grid").style.display = "";
}
