/* Страница участницы: participant.html?slug=<slug> */
(function(){
"use strict";
const DW=window.DWget(), esc=window.DWesc, img=window.DWimg, fac=window.DWfac, fmt=window.DWfmt;
const CB=window.DWH.CB;
const by=window.DWby;

function qs(k){ return new URLSearchParams(location.search).get(k); }
const ROUND_TITLE={presentation:"Представление",interview:"Закрытое интервью",swimwear:"Выход в купальнике",
  gown:"Вечернее платье",costume:"Фракционный костюм",manifesto:"Манифест",improv:"Импровизация",stage_question:"Персональный вопрос",
  talent:"Конкурс талантов",final_look:"Финальный образ",photo:"Фотосессия",final_question:"Общий финальный вопрос",last_word:"Последнее слово"};
const SECTION={presentation:"opening",interview:"interview",swimwear:"swimwear",gown:"gown",costume:"costume",
  manifesto:"manifesto",improv:"improv",stage_question:"stage_question",talent:"talent",final_look:"final_look",photo:"photo",final_question:"final_answer",last_word:"last_word"};
const ORDER=["presentation","interview","swimwear","gown","costume","manifesto","improv","stage_question","talent","final_look","photo","final_question","last_word"];

function portrait(frameCls,src,capText,noimgText,c){
  const inner = src
    ? `<img src="${src}" alt="${esc(c.name)}">`
    : `<div class="noimg" style="${fac(c)}"><span class="g">◈</span><span>${noimgText}</span></div>`;
  return `<figure><div class="frame">${inner}</div><figcaption class="cap">${capText}</figcaption></figure>`;
}

function roundBody(rk,c,p){
  const sec=SECTION[rk], d=p[sec];
  if(["swimwear","gown","costume","final_look"].includes(rk))
    return window.DWdossier(d,fac(c),rk==="final_look"?img(c.img.final_look):null)+window.DWprotocol(rk,c.slug,"Протокол");
  if(rk==="interview") return window.DWinterview(p.interview,fac(c))+window.DWprotocol(rk,c.slug,"Протокол");
  if(rk==="presentation"){ const op=p.opening||{};
    return `<div class="chron">`+
      (op.outfit?`<p><b>Наряд.</b> ${esc(op.outfit)}</p>`:"")+
      (op.walk?`<p><b>Выход.</b> ${esc(op.walk)} ${esc(op.pose||"")}</p>`:"")+
      (op.line?`<p class="lead">«${esc(op.line).replace(/^«|»$/g,'')}»</p>`:"")+
      (op.jury?`<p class="muted">${esc(op.jury)}</p>`:"")+`</div>`+window.DWprotocol(rk,c.slug,"Протокол");
  }
  if(["manifesto","last_word"].includes(rk)) return window.DWspeech(p[sec])+window.DWprotocol(rk,c.slug,"Протокол");
  if(rk==="stage_question"){ const q=p.stage_question||{};
    return `<div class="qa" style="${fac(c)}"><div class="q">— ${esc(q.q)}</div><div class="a">${esc(q.answer)}</div></div>`+
      (q.jury?`<p class="muted">${esc(q.jury)}</p>`:"")+window.DWprotocol(rk,c.slug,"Протокол");
  }
  if(rk==="improv"){ const q=p.improv||{};
    return `<div class="qa" style="${fac(c)}"><div class="q">🎲 ${esc(q.task)}</div><div class="a">${esc(q.answer)}</div></div>`+
      (q.crowd?`<p><b>Зал.</b> ${esc(q.crowd)}</p>`:"")+
      (q.jury?`<p class="muted">${esc(q.jury)}</p>`:"")+window.DWprotocol(rk,c.slug,"Протокол");
  }
  if(rk==="talent"){ const tl=p.talent||{};
    return `<div class="chron talent-chron">`+
      (tl.act?`<p class="lead">${esc(tl.act)}</p>`:"")+
      (tl.staging?`<p><b>Постановка.</b> ${esc(tl.staging)}</p>`:"")+
      (tl.climax?`<p><b>Кульминация.</b> ${esc(tl.climax)}</p>`:"")+
      (tl.crowd?`<p><b>Зал.</b> ${esc(tl.crowd)}</p>`:"")+
      (tl.jury?`<p class="muted">${esc(tl.jury)}</p>`:"")+
      `</div>`+window.DWprotocol(rk,c.slug,"Протокол");
  }
  if(rk==="photo"){ const ph=p.photo||{};
    return `<div class="dossier" style="${fac(c)}">`+
      `<div class="dh"><div class="dkind">Фотосессия</div><div class="dconcept">${esc(ph.concept||"")}</div></div>`+
      `<div class="drows">`+
      (ph.look?`<div class="drow"><div class="k">Образ</div><div class="v">${esc(ph.look)}</div></div>`:"")+
      (ph.pose?`<div class="drow"><div class="k">Кадр</div><div class="v">${esc(ph.pose)}</div></div>`:"")+
      (ph.crowd?`<div class="drow"><div class="k">Площадка</div><div class="v">${esc(ph.crowd)}</div></div>`:"")+
      `</div>`+
      (ph.hot?`<div class="impression"><b>Чувственность</b>${esc(ph.hot)}</div>`:"")+
      (ph.jury?`<div class="climax">${esc(ph.jury)}</div>`:"")+
      `</div>`+window.DWprotocol(rk,c.slug,"Протокол");
  }
  if(rk==="final_question"){ const q=p.final_answer||{};
    return `<div class="speech"><div class="txt">«${esc(q.text).replace(/^«|»$/g,'')}»</div>`+
      (q.jury?`<div class="meta"><div class="m"><b>Жюри</b>${esc(q.jury)}</div></div>`:"")+`</div>`+window.DWprotocol(rk,c.slug,"Протокол");
  }
  return "";
}

window.DWrenderParticipant=function(){
  const slug=qs("slug"); const c=by(slug);
  const host=document.getElementById("main");
  if(!c){ host.innerHTML=`<div class="section center"><h2>Участница не найдена</h2><p class="muted">Проверьте ссылку.</p><p style="margin-top:16px"><a class="btn ghost" href="${CB}contestants.html">← Ко всем участницам</a></p></div>`; return; }
  document.title=c.name+" · Мисс Разделённый мир 2061";
  const p=(DW.performances||{})[slug]||{};
  const spoil=window.DWspoilers();
  const outfits={"харпер-вэнс":"harper","нимфея-эленис":"look-00","ульяна-спасская":"look-01","валентина-блажек":"look-02","лилия-спасская":"look-03","тенебриа":"look-04","анаиса-аскирион":"look-05","амели-бертран":"look-06","ольга-гончарова":"look-07","эва-найт":"look-08","аша-наир":"look-09","кавита-рао":"look-11","изабелла-родригес":"look-12","лилит-блэквуд":"look-13","александра-вегас":"look-14","эмили-грей":"look-15","кристина-новак":"look-16","элари-уолш":"look-17","вероника-рин":"look-18","айша-хан":"look-19","кассандра-стерлинг":"look-20","селеста-орсини":"look-21","эмилия-эверетт":"look-22","марина-элеонора-геррера":"look-23","вивиан-мерсер":"look-24","эмили-картер":"look-25","абигейл-ли":"look-26","катарина-меланье":"look-27","ирэн-штайнер":"look-28","бьянка-скардино":"look-29","саманта-чен":"look-30","мария-жданова":"look-31","мириам-блум":"look-32","чэнь-вэй":"look-33","клара-уолш":"look-34"};const cin=img(c.img.cinematic);
  const av=img(c.img.system_1x1)||img(c.img.reference);
  const arrival=p.arrival||{};

  // hero
  const heroImg = cin?`<div class="cbg" style="background-image:url('${cin}')"></div><img src="${cin}" alt="${esc(c.name)}">`:`<div class="noimg" style="${fac(c)}">КИНЕМАТОГРАФИЧЕСКИЙ ПОРТРЕТ ОЖИДАЕТСЯ</div>`;
  const avatarEl = av?`<img class="avatar" src="${av}" alt="${esc(c.name)}">`:`<div class="avatar noimg" style="${fac(c)}">◈</div>`;
  const placeBadge = spoil
    ? `<span class="place-badge ${c.placement===1?'win':''}">${c.placement===1?'♛ ':''}#${c.placement} · ${esc(c.elim_band)}</span>`
    : `<span class="tag gold">РЕЗУЛЬТАТ СКРЫТ · режим последовательного чтения</span>`;
  const awards = spoil && c.awards.length
    ? c.awards.map(a=>`<span class="tag gold">★ ${esc(a)}</span>`).join("")
    : "";

  // портреты 3
  const portraits =
    portrait("", img(c.img.system_1x1), "Портрет", `1:1 ОЖИДАЕТСЯ<br>${esc(c.img.system_1x1_expected.split('/').pop())}`, c)+
    portrait("", img(c.img.reference), "Из архива", "РЕФЕРЕНС ОЖИДАЕТСЯ", c)+
    portrait("", img(c.img.cinematic), "За кадром", "КИНОПОРТРЕТ ОЖИДАЕТСЯ", c);

  // профиль
  const prof=[["Конкурсный архетип",c.arch],["Причина участия",c.motive],["Стратегия",c.strategy],
    ["Сценический темперамент",c.temper],["Речевой стиль",c.speech],["Тип образа",c.sensual],
    ["Сильные стороны",c.strengths],["Слабые стороны",c.weaknesses]]
    .map(([k,v])=>`<div class="drow"><div class="k">${k}</div><div class="v">${esc(v)}</div></div>`).join("");

  // раунды, в которых участвовала (есть балл) + arrival
  const rounds = ORDER.filter(rk=>(spoil||DWreadRound(rk))&&(DW.scores[rk]||{})[slug]);
  const roundBlocks = rounds.map(rk=>{
    const sc=DW.scores[rk][slug];
    return `<div class="round-block"><div class="rb-head" onclick="this.classList.toggle('open');this.nextElementSibling.classList.toggle('collapsed')">`+
      `<span class="rt">${ROUND_TITLE[rk]}</span><span class="ravg">${fmt(sc.avg)}</span><span class="chev">▶</span></div>`+
      `<div class="rb-body collapsed">${roundBody(rk,c,p)}</div></div>`;
  }).join("");

  // прибытие блок
  const arrivalBlock = arrival.mode?
    `<div class="card"><h3>Прибытие</h3><div class="chron">`+
    `<p>${esc(edition.arrivals[slug]||arrival.mode)}</p>`+
    (arrival.first_line?`<p class="lead">«${esc(arrival.first_line).replace(/^«|»$/g,'')}»</p>`:"")+
    (arrival.gesture&&!edition.arrivals[slug]?`<p class="muted">${esc(arrival.gesture)}</p>`:"")+`</div></div>`:"";

  // реакция на результат (спойлер) — динамический итог + характер
  function outcome(pl){
    if(pl===1) return "Корона «Разлом» — её: Мисс Разделённый мир 2061.";
    if(pl===2) return "Первая вице-мисс.";
    if(pl===3) return "Вторая вице-мисс.";
    if(pl<=5) return `В шаге от тройки — ${pl}-е место.`;
    if(pl<=10) return `Дошла до десятки — ${pl}-е место.`;
    if(pl<=20) return `Вошла в двадцатку — ${pl}-е место.`;
    return `Завершила конкурс на ${pl}-м месте.`;
  }
  const reactionBlock = spoil && p.reaction?
    `<div class="card" style="border-color:var(--gold-dim)"><h3>Итог и реакция</h3><div class="chron"><p><b style="color:var(--gold)">${outcome(c.placement)}</b> ${esc(p.reaction)}</p></div></div>`:"";

  host.innerHTML =
    `<div class="participant-hero" style="${fac(c)}"><div class="facbar"></div>`+
      `<div class="cinema">${heroImg}<div class="grad"></div></div>`+
      `<div class="hinfo">${avatarEl}`+
      `<div class="pname">${esc(c.name)}</div>`+
      `<div class="parch">${esc(c.arch)}</div>`+
      `<div class="pmeta"><span class="tag fac" style="${fac(c)}">${esc(c.faction)}</span>`+
      (c.role?`<span class="tag">${esc(c.role)}</span>`:"")+
      `<span class="tag">${esc(c.tier)}</span>`+
      `<span class="tag">г.р. ${esc(c.birthdate)}</span>`+
      `<span class="tag">статус: ${esc(c.status)}</span></div>`+
      (c.measure?`<div class="pmeta"><span class="tag gold">рост ${c.measure.height} см</span>`+
        `<span class="tag gold">${c.measure.bust}–${c.measure.waist}–${c.measure.hips}</span>`+
        `<span class="tag gold">вес ${c.measure.weight} кг</span></div>`:"")+
      `<div class="pmeta">${placeBadge}</div>`+
      (awards?`<div class="pmeta">${awards}</div>`:"")+
      `</div></div>`+

    `<div class="section"><div class="shead"><span class="n">Портреты</span></div>`+
      (outfits[slug]?'<div class="two-col"><img class="look61" alt="Купальник" src="../assets/img/'+outfits[slug]+'-4.webp"><img class="look61" alt="Вечернее платье" src="../assets/img/'+outfits[slug]+'-5.webp"></div>':'')+
      `<div class="portraits3">${portraits}</div>`+
    `</div>`+

    ((c.appear||c.soul)?`<div class="section"><div class="card" style="border-left:3px solid var(--fc,var(--gold))">`+
      `<h3>Внешность и манеры</h3><div class="chron">`+
      (c.appear?`<p class="lead">${esc(c.appear)}</p>`:"")+
      (c.soul?`<p><b class="mono" style="font-size:9px;letter-spacing:2px;color:var(--gold)">ДУША</b> ${esc(c.soul)}</p>`:"")+
      `</div></div></div>`:"")+

    ((p.voices&&p.voices.length)?`<div class="section"><div class="shead"><span class="n">Голоса соперниц</span></div>`+
      `<div class="voices">`+p.voices.map(v=>{
        const a=by(v.by); if(!a) return "";
        const av=img(a.img.system_1x1)||img(a.img.reference);
        const ph=av?`<img src="${av}" alt="${esc(a.name)}" loading="lazy">`:`<div class="vph noimg" style="${fac(a)}">◈</div>`;
        return `<div class="voice" style="${fac(a)}"><div class="vhead">`+
          `<a class="vph" href="${CB}contestants/participant.html?slug=${a.slug}">${ph}</a>`+
          `<div class="vwho"><a href="${CB}contestants/participant.html?slug=${a.slug}"><b>${esc(a.name)}</b></a>`+
          `<span>${esc(a.faction)}</span></div></div>`+
          `<div class="vtxt">«${esc(v.text).replace(/^«|»$/g,'')}»</div></div>`;
      }).join("")+`</div></div>`:"")+

    `<div class="section"><div class="two-col">`+
      `<div class="card"><h3>Досье</h3><div class="chron">`+
        `<p class="lead">${esc(c.card_quote?('«'+c.card_quote.replace(/^«|»$/g,'')+'»'):c.arch)}</p>`+
        `<p>${esc((c.card_bio||c.biography||"").split("\n\n")[0])}</p>`+
        `<div class="chips" style="margin-top:10px">`+(c.abilities||[]).slice(0,6).map(a=>`<span class="tag">${esc(a)}</span>`).join("")+`</div>`+
      `</div></div>`+
      `<div class="card"><h3>Конкурсный профиль</h3><div class="drows" style="padding:0">${prof}</div></div>`+
    `</div></div>`+

    `<div class="section"><div class="shead"><span class="n">Базовые конкурсные атрибуты</span></div>`+
      window.DWattrs(c.attrs,fac(c))+`</div>`+

    (arrivalBlock?`<div class="section">${arrivalBlock}</div>`:"")+

    `<div class="section"><div class="shead big"><span class="n">Выступления по раундам</span></div>`+
      `<p class="muted" style="margin-bottom:12px">Нажмите на раунд, чтобы раскрыть образ, баллы и комментарии жюри.</p>`+
      (roundBlocks||"<p>Здесь появятся выступления из открытых глав.</p>")+`</div>`+

    (reactionBlock?`<div class="section">${reactionBlock}</div>`:"")+

    `<div class="section center"><a class="btn ghost" href="${CB}contestants.html">← Ко всем участницам</a></div>`;
};
})();
