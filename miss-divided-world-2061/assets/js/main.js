/* ═══════════════════════════════════════════════════════════════════════════
   МИСС РАЗДЕЛЁННЫЙ МИР — 2061 · общий движок фронтенда
   Данные грузятся из data/data.js в window.DW (работает локально, без сервера).
   window.CB — относительный путь к корню проекта конкурса ('' или '../').
   ═══════════════════════════════════════════════════════════════════════════ */
(function(){
"use strict";
const CB = window.CB || "";
const IMGROOT = CB + "../";           // от корня проекта -> корень репозитория
window.DWH = { CB, IMGROOT };

/* ── доступ к данным ── */
const DW = window.DW || {};

const albumIds={"нимфея-эленис": "01", "ульяна-спасская": "02", "валентина-блажек": "03", "лилия-спасская": "04", "тенебриа": "05", "анаиса-аскирион": "06", "амели-бертран": "07", "ольга-гончарова": "08", "эва-найт": "09", "аша-наир": "10", "харпер-вэнс": "11", "кавита-рао": "12", "изабелла-родригес": "13", "лилит-блэквуд": "14", "александра-вегас": "15", "эмили-грей": "16", "кристина-новак": "17", "элари-уолш": "18", "вероника-рин": "19", "айша-хан": "20", "кассандра-стерлинг": "21", "селеста-орсини": "22", "эмилия-эверетт": "23", "марина-элеонора-геррера": "24", "вивиан-мерсер": "25", "эмили-картер": "26", "абигейл-ли": "27", "катарина-меланье": "28", "ирэн-штайнер": "29", "бьянка-скардино": "30", "саманта-чен": "31", "мария-жданова": "32", "мириам-блум": "33", "чэнь-вэй": "34", "клара-уолш": "35", "айла-аббас": "36", "амина-аль-нар": "37", "виталия-ленская": "38"};
for(const c of DW.contestants){
 const id=c.albumId||albumIds[c.slug];
 if(!id)continue;
 c.album=(series,small=false)=>CB+'assets/media/'+series+'/'+id+(small?'-sm':'')+'.webp';
 c.img.system_1x1='miss-divided-world-2061/assets/media/portrait/'+id+'-sm.webp';
}
const closeups={
 'нимфея-эленис':['Нимфея полулежит, развернувшись вполоборота к объективу.','На соседних кадрах почти ничего не меняется. На одном она смотрит на фотографа, на другом — чуть дальше, прямо на зрителя.','Нимфея останавливается на границе света и тени. Линия проходит точно по шву платья.'],
 'ульяна-спасская':['Ульяна выходит из воды, запрокинув голову.','В нижней части кадра ещё видна рябь от шага. Капли над плечами уже неподвижны.','Десять секунд Ульяна стоит без движения. Столько же времени неподвижна вода вокруг неё.'],
 'валентина-блажек':['Валентина смотрит чуть вниз. Камера стоит ниже уровня её глаз.','Пока фотограф меняет свет, с лица Валентины сходит улыбка. В следующую секунду она снова готова к съёмке.','Валентина поднимает руки. Золотые нити тянутся с трибун к её пальцам, и с каждой секундой свет вокруг неё становится ярче.'],
 'лилия-спасская':['Лилия разворачивается в прыжке и ловит брызги ладонью.','На одном из снимков в фокусе остались лицо Лилии и несколько капель. Даже край помоста размыт.','Лилия останавливает ветер. Волосы и ленты опадают одновременно. Несколько секунд на краю помоста совершенно тихо.'],
 'тенебриа':['Тенебриа кружится, смеётся и тянется к объективу.','На пробных снимках лицо освещено изнутри. Фотограф убирает один источник света за другим.','Тенебриа разводит руки. За исчезнувшим куполом начинается рассвет.']
};
for(const [slug,[pose,hot,climax]] of Object.entries(closeups)){
 const item=DW.performances[slug];Object.assign(item.photo,{pose,hot});item.final_look.climax=climax;
}
window.DWget = () => DW;
const titles=[["До эфира","До открытия остаётся неделя. Делегации всё ещё спорят, кто будет управлять трансляцией.","12 октября"],["На причале","У трапа встречают первый паром. За поворотом дорожки уже ждут фотографы. До выхода на сцену ещё несколько часов.","13 октября"],["Первый выход","Выйти на свет, найти свою камеру и успеть представиться. Судьи уже ставят оценки.","13 октября"],["За закрытой дверью","В комнате семь судей и один стул. В коридоре ждут своей очереди и пытаются расслышать вопросы.","14 октября"],["Купальники","На подиуме над лагуной особенно хорошо видно, как каждая из участниц держится и двигается.","15 октября"],["Вечерние платья","На повороте у самой воды свет падает снизу. Только здесь видно, что происходит с тканью в движении.","15 октября"],["Цвета фракций","За кулисами собрались делегации. Сегодня на сцене покажут, как каждая из участниц видит свой дом.","16 октября"],["После отбоя","В полночь в номере Бьянки Скардино закипает бульон. К часу ночи на запах приходит богиня.","16 октября"],["Первые двадцать","На куполе над лагуной загораются имена. Восемнадцать участниц своего так и не увидят.","16 октября"],["Манифест","У каждой из двадцати есть время у микрофона. Кому она хочет сказать самое важное, решает сама.","17 октября"],["Тридцать секунд","Вытянуть задание из ящика, прочитать вслух и выкрутиться. Отсчёт уже идёт.","17 октября"],["Десять имён","Манифест и импровизация меняют расстановку сил. Впереди десять личных вопросов.","17 октября"],["Личный вопрос","Каждой приготовили свой вопрос. Иногда самое интересное происходит в паузе перед ответом.","18 октября"],["Пять минут на сцене","Сегодня участницы сами решают, чем занять сцену. У жюри есть пять минут на каждую.","18 октября"],["Кто выходит в финал","Десять участниц ждут на сцене. К завтрашнему выходу будут готовиться пятеро.","18 октября"],["Ужин у бассейна","Пять финалисток впервые собираются за одним столом. Кто-то произносит тост, не выходя из воды.","18 октября"],["Последний выход","Пять финальных нарядов. От этого выхода зависит сорок процентов оценки за корону.","19 октября"],["Перед объективом","Сцена переходит к фотографу. Время на целый выход сжимается до одного кадра.","19 октября"],["Один вопрос на всех","Почему именно вы должны стать лицом Разделённого мира в 2061 году? Соперницы не слышат ответов друг друга.","19 октября"],["Три места","Жюри сводит оценки за выход, фотосессию и ответ. Слово дадут только троим.","19 октября"],["Минута у микрофона","На этот раз никто не задаёт вопросов. После третьей речи судьи закроют протокол.","19 октября"],["Корона «Разлом»","Семнадцать специальных наград уже розданы. У ведущего осталось одно имя.","19 октября"]];
const arrivals=Object.fromEntries(DW.contestants.map(c=>[c.slug,DW.performances[c.slug].arrival.mode]));
// Keep chapter IDs stable for saved reading progress.
titles[13]=['Без границ','Пять минут на сцене. У всех десяти участниц одинаковый бюджет. Разрешены мета-силы, сценические эффекты и приглашённые артисты.','18 октября'];
titles[22]=['Скрытые таланты','Каждая из '+DW.contestants.length+' участниц выходит на сцену одна. Мета-силы разрешены. За лучший номер жюри вручит титул «Мисс Талант».','16 октября'];
titles[8]=['Двадцать имён','Церемония объявления полуфиналисток · 43 → 20','16 октября'];
const legacyMic=location.pathname.endsWith('/manifesto-archive.html');
if(!legacyMic)titles[9]=['Манифесты','Двадцать полуфиналисток. Один микрофон и полторы минуты на сцене.','17 октября'];
const legacyImprov=location.pathname.endsWith('/improv.html');
if(!legacyImprov){
  titles[10]=['Пантеон','Двадцать богинь. Студийные серии, семь голосов жюри и истории за кулисами.','17 октября'];
  DW.timeline[10].href='chronology/pantheon.html';
}
titles[11]=['Десять имён','Второй отбор · 20 → 10. Церемония, судейская ложа, итоги полуфинала и ночь после эфира.','17 октября'];
for(let i=9;i<=21;i++)if(i>11||(i===9&&legacyMic)||(i===10&&legacyImprov))titles[i][0]='Архив · '+titles[i][0];
const order=titles.map((_,i)=>i);
order.splice(7,0,order.pop());
// Append to keep stored chapter numbers stable.
const liveId=DW.timeline.length;
titles[liveId]=['Красная дорожка','Харпер Вэнс встречает двадцать полуфиналисток на набережной Нейтраль-Ат.','17 октября'];
DW.timeline.push({key:'riviera',date:'17 октября',remaining:20,href:'chronology/riviera.html'});
order.splice(order.indexOf(8)+1,0,liveId);
const duetId=DW.timeline.length;
titles[duetId]=['Пять пар','Жеребьёвка, переговоры, пять фотосессий и решение семи судей. Десять участниц продолжают конкурс.','18 октября'];
DW.timeline.push({key:'duets',date:'18 октября',remaining:10,href:'chronology/duets.html'});
order.splice(order.indexOf(11)+1,0,duetId);
const zodiacId=DW.timeline.length;
titles[zodiacId]=['Знаки зодиака','От Овна до Козерога. Десять индивидуальных фотосессий, семь судей и истории за кулисами.','18 октября'];
DW.timeline.push({key:'zodiac',date:'18 октября',remaining:10,href:'chronology/zodiac.html'});
order.splice(order.indexOf(duetId)+1,0,zodiacId);
const horrorId=DW.timeline.length;
titles[horrorId]=['Королевы крика','Десять фильмов ужасов. Афиши, фотосессии и решение семи судей.','18 октября'];
DW.timeline.push({key:'horror',date:'18 октября',remaining:10,href:'chronology/horror.html'});
order.splice(order.indexOf(zodiacId)+1,0,horrorId);
const musesId=DW.timeline.length;
titles[musesId]=['Десять муз','Жеребьёвка домов высокой моды, тридцать фотографий и семь голосов жюри.','18 октября'];
DW.timeline.push({key:'muses',date:'18 октября',remaining:10,href:'chronology/muses.html'});
order.splice(order.indexOf(horrorId)+1,0,musesId);
const extended=[
 ['civitas','Её правила','Десять государств FORGE. Полгода у власти и протокол семи судей.',10],
 ['five','Пять имён','Кто пройдёт в финал? Церемония, прощальные слова и общий зачёт второго полуфинала.',5],
 ['pool','До рассвета','Ужин пяти финалисток, гости из служебного лифта и четырнадцать снимков с террасы.',5],
 ['sport','VOGUE SPORT','Финал · Первый конкурс. Десять спортивных серий, разговоры за кулисами и протокол жюри.',5],
 ['angels','FALLEN ANGELS','Финал · Второй конкурс. Heaven и Hell, тридцать фотографий и семь сотых секунды.',5]
].map(([key,title,desc,remaining],k)=>{
 const date=k>=2?'19 октября':'18 октября',idx=DW.timeline.length;
 titles[idx]=[title,desc,date];
 DW.timeline.push({key,date,remaining,href:'chronology/'+key+'.html'});
 return idx;
});
order.splice(order.indexOf(musesId)+1,0,...extended);
window.DWorder=order;
DW.timeline.forEach((t,i)=>t.title=titles[i][0]);
DW.agg.prelim_weights=Object.fromEntries(Object.entries(DW.rounds).filter(([k,r])=>r.weight).map(([k,r])=>[k,r.weight]));
window.edition={titles,arrivals};

const bySlug = {};
(DW.contestants||[]).forEach(c=>bySlug[c.slug]=c);
window.DWby = s => bySlug[s];

/* ── утилиты ── */
function esc(s){return (s==null?"":String(s)).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
window.DWesc = esc;
window.DWappearance=c=>{
 const m=c.measure;
 if(!m)return '';
 const rows=[['Рост',m.height+' см'],['Вес',m.weight+' кг'],['Размер груди',m.bust_size?m.bust_size+'-й':''],['Глаза',m.eye_color],['Волосы',m.hair_color]];
 return '<dl class="appearance72">'+rows.filter(([,v])=>v).map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>';
};
function img(path){ return path ? IMGROOT + path : null; }
window.DWimg = img;
function facStyle(c){ return `--fc:${c.faction_color||'#c0c8d4'}`; }
window.DWfac = facStyle;
const FACRGB = {}; // не требуется
function fmt(x){ return (x==null?"—":Number(x).toFixed(4).replace(".",",")); }
window.DWfmt = fmt;

/* ── спойлер-режим ── */
const SP_KEY="dw_miss_spoilers";
window.DWspoilers = ()=> localStorage.getItem(SP_KEY)==="1";
window.DWsetSpoilers = v => { localStorage.setItem(SP_KEY, v?"1":"0"); };

const chapterID=DW.timeline.findIndex(t=>location.pathname.endsWith('/'+t.href));
const progress=()=>JSON.parse(localStorage.getItem('mdw_reader61')||'{"seen":[],"saved":0}');
function markChapter(){
 if(chapterID<0)return;
 const p=progress();p.saved=chapterID;if(!p.seen.includes(chapterID))p.seen.push(chapterID);
 localStorage.setItem('mdw_reader61',JSON.stringify(p));
}
window.DWcanRead=()=>DWspoilers()||(chapterID>=0?progress().seen.includes(chapterID):sessionStorage.getItem('opened:'+location.pathname)==='yes');
window.DWreveal=()=>{if(chapterID>=0)markChapter();else sessionStorage.setItem('opened:'+location.pathname,'yes');location.reload()};
window.DWreadRound=r=>progress().seen.includes(({presentation:2,interview:3,swimwear:4,gown:5,costume:6,hidden:22,manifesto:9,improv:10,stage_question:12,talent:13,final_look:16,photo:17,final_question:18,last_word:20})[r]);
window.DWcheckRound=el=>{
 if(chapterID===22||chapterID<9||DWcanRead()||(extended.slice(2).includes(chapterID)?[extended[1]]:[duetId,zodiacId,horrorId,musesId,...extended].includes(chapterID)?[8,11]:chapterID===liveId?[8]:[8,11,14,19]).filter(n=>n<chapterID).every(n=>progress().seen.includes(n))){markChapter();return true}
 el.innerHTML='<div class="spoiler-shield"><h2>В этой главе видны результаты отбора</h2><button class="btn" onclick="DWreveal()">Открыть главу</button></div>'+DWchapnav(DW.timeline[chapterID].key);return false
};
if(!document.getElementById('app')){
 let style=document.createElement('link');style.rel='stylesheet';style.href=CB+'assets/css/archive61.css';document.head.append(style);
 let meta=document.createElement('meta');meta.name='robots';meta.content='noindex,nofollow';document.head.append(meta);
 document.addEventListener('DOMContentLoaded',()=>{
 if(!DWunlocked())return;
 if(chapterID>=(legacyMic?9:legacyImprov?10:12)&&chapterID<=21)document.getElementById('main')?.insertAdjacentHTML('beforebegin','<p class="muted">Архив конкурса · прежний состав полуфинала и финала</p>');
 if([0,1].includes(chapterID))markChapter();
 document.querySelectorAll('.chip,.rb-head').forEach(el=>{el.tabIndex=0;el.role='button';el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();el.click()}}});
 })
}

/* ── ПАРОЛЬНЫЕ ВОРОТА (SHA-256, как в закрытых разделах мира) ── */
const ACCESS_HASH = "666902c1ce084c518f5480e69e8ec8a424da6351631bfe329686735ffee80eb0";
const GATE_KEY = "dw_miss_access";
window.DWunlocked = ()=> localStorage.getItem(GATE_KEY)===ACCESS_HASH;
async function sha256hex(str){
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");
}
window.DWsha = sha256hex;
window.DWgate = function(onOpen){
  // если уже открыто — просто продолжаем
  if(window.DWunlocked()){ const g=document.getElementById("gate"); if(g) g.remove(); onOpen&&onOpen(); return; }
  const g = document.getElementById("gate");
  if(!g){ onOpen&&onOpen(); return; }
  g.style.display="flex";
  const form=document.getElementById("gateForm"), input=document.getElementById("gateInput"), err=document.getElementById("gateErr");
  setTimeout(()=>input&&input.focus(),80);
  if(!(window.crypto&&crypto.subtle)){ if(err) err.textContent="ОТКРОЙТЕ СТРАНИЦУ ПО HTTPS"; if(input) input.disabled=true; return; }
  form.addEventListener("submit", async e=>{
    e.preventDefault(); err.textContent="";
    const v=input.value.trim(); if(!v) return;
    let h; try{ h=await sha256hex(v); }catch(_){ return; }
    if(h===ACCESS_HASH){
      localStorage.setItem(GATE_KEY, ACCESS_HASH);
      g.classList.add("ok");
      setTimeout(()=>{ g.remove(); onOpen&&onOpen(); }, 480);
    } else {
      err.textContent="НЕВЕРНЫЙ КОД ДОСТУПА";
      g.classList.add("shake"); setTimeout(()=>g.classList.remove("shake"),420);
      input.value=""; input.focus();
    }
  });
};
/* охрана внутренних страниц: если не разблокировано — на индекс с воротами */
window.DWguard = function(){
  if(window.DWunlocked()) return true;
  sessionStorage.setItem("miss_return",location.pathname+location.search+location.hash);location.replace(CB+"index.html");
  return false;
};

/* ── ВЕРХНЯЯ НАВИГАЦИЯ ── */
const NAV = [
  ["Хроника","chronology.html"],
  ["Участницы","contestants.html"],
  ["Рейтинг","leaderboard.html"],
  ["Жюри","jury.html"],
  ["Награды","awards.html"],
  ["Финал","final.html"],
  ["Эпилог","epilogue.html"],
  ["Правила","rules.html"],
];
window.DWtopbar = function(active){
  const host=document.getElementById("topbar"); if(!host) return;
  host.className="topbar";
  host.innerHTML =
    `<a class="brand" href="${CB}index.html">Мисс <b>2061</b></a>`+
    `<span class="live-badge"><i></i>АРХИВ</span>`+
    `<div class="sp"></div>`+
    `<button class="menu-toggle" aria-label="Меню">≡</button>`+
    `<div class="topbar-links">`+
      NAV.map(([t,h])=>`<a class="nav${active===h?' active':''}" href="${CB}${h}">${t}</a>`).join("")+
    `</div>`;
  const btn=host.querySelector(".menu-toggle"), links=host.querySelector(".topbar-links");
  btn.setAttribute("aria-expanded","false");btn.addEventListener("click",()=>btn.setAttribute("aria-expanded",links.classList.toggle("open")));
};

/* ── подвал ── */
window.DWfoot = function(){
  const f=document.getElementById("foot"); if(!f) return;
  f.className="foot";
  f.innerHTML = `MISS DIVIDED WORLD · 2061 &nbsp;//&nbsp; ВНУТРЕННЯЯ ТРАНСЛЯЦИЯ РАЗДЕЛЁННОГО МИРА &nbsp;//&nbsp; `+
    `<a href="${IMGROOT}index.html">← ТЕРМИНАЛ МИРА</a>`;
};

/* ════════════ ОБЩИЕ РЕНДЕРЕРЫ ════════════ */

/* детерминированный хэш слуга — «почерк» участницы в дизайне */
function slugHash(s){ let h=7; for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return h; }
const SIGILS=["✦","❖","✧","◆","❋","✺","☩","♆","⚚","✵","❂","✤"];

/* карточка участницы для сеток — с индивидуальным почерком */
window.DWcard = function(c, opts={}){
  const spoil = opts.showPlace!==false && window.DWspoilers();
  const src = img(c.img.system_1x1) || img(c.img.reference);
  const ph = src
    ? `<img src="${src}" alt="${esc(c.name)}" loading="lazy">`
    : `<div class="noimg"><span class="glyph">◈</span><span class="mono">ПОРТРЕТ 1:1<br>ОЖИДАЕТСЯ</span></div>`;
  const place = spoil ? `<div class="place">Отбор · #${c.prelim_rank}</div>` : "";
  const href = `${opts.base||CB}contestants/participant.html?slug=${c.slug}`;
  const h = slugHash(c.slug);
  const sigil = SIGILS[h%SIGILS.length];
  const initial = (c.name||"?").charAt(0);
  const leg = c.tier==="legendary" ? " leg" : "";
  return `<a class="pcard pat${h%4}${leg}" style="${facStyle(c)};--ang:${h%360}deg" href="${href}">`+
    `<div class="facbar"></div>${place}`+
    `<span class="sigil">${sigil}</span>`+
    `<div class="ph">${ph}</div>`+
    `<div class="meta"><span class="initial">${esc(initial)}</span>`+
    `<div class="nm">${esc(c.name)}</div>`+
    `<div class="rl">${esc(c.arch)}</div>`+
    `<div class="fc">${esc(c.faction)}</div></div></a>`;
};

/* палитра-полоса из массива названий цветов -> приблизительные хексы */
const COLORMAP = {
 'золот':'#d9b678','золото':'#d9b678','золотой':'#d9b678','старое золото':'#b8945a','тёплое золото':'#d9b678','белое золото':'#e8e0c8','тёмное золото':'#a8863f',
 'серебро':'#c8d2e2','жидкое серебро':'#c8d2e2','эфирное серебро':'#cdd6e4','тёмное серебро':'#8b93a3','тусклое серебро':'#9aa0ab','ледяное серебро':'#dfe6f0',
 'чёрн':'#111318','чёрный':'#14161c','обсидиан':'#0d0f14','полночный чёрный':'#0e1016','чернильн':'#161b28','чернильный':'#141826',
 'бел':'#f0f2f6','белый':'#f0f2f6','чистейший белый':'#fbfcff','снежно-белый':'#f4f7fc','белоснежный':'#f6f8fc','стерильно-белый':'#eef1f6','молочный жемчуг':'#e9e5da','кремовый':'#ece3d0','слоновая кость':'#efe7d3',
 'графит':'#3a4150','графитово-синий':'#2a3346','антрацит':'#2b303b',
 'сталь':'#7f8b9c','стальной':'#7f8b9c','вороненый металл':'#3d434e','вороненая сталь':'#4a515e','светлый титан':'#b9c6d6','гранёный титан':'#9fb0c3','хромовый':'#cfd6e0',
 'лазурь':'#2aa7c9','лазурный':'#2aa7c9','глубокая лазурь':'#1f7fa0','аквамарин':'#57c7c2','бирюза':'#3fb8b0','бирюзовый':'#3fb8b0','глубокий бирюзовый':'#2a8f95','перламутр':'#dfe6e8','перламутровый':'#dfe6e8',
 'изумруд':'#2e9e6a','изумрудн':'#2e9e6a','изумрудно-синий':'#1f7a86','росток-зелёный':'#6bbf6b','живая зелень':'#5fae5f','нежно-зелёный':'#a9d6a9','светло-серо-зелёный':'#b9c9b6','зелёный кристалл':'#3fbf7a',
 'пурпур':'#8e44ad','королевский пурпур':'#7d3ca0','фиолетов':'#a55eea',
 'алый':'#d64545','кроваво-алый':'#c0392b','кроваво-чёрный':'#5a1e1e','тёмно-алый':'#8f2d2d','кроваво-золотой':'#b5762e','кроваво-красный':'#b22222','красный оттиск':'#a33',
 'синий':'#3d6fb0','тёмно-синий':'#2d4a72','полночно-синий':'#1e2c48','полночная синь':'#1c2740','имперский синий':'#2b4a80','электрик-синий':'#2f7de0','технический синий':'#2e5a86','глубокий синий':'#274b78',
 'индиго':'#33406b','глубокий индиго':'#2a3560','сливовый':'#5a3a55','глубокий сливовый':'#4d2f48',
 'песок':'#c9b48a','тёплый песок':'#cdb98f','песочный':'#c9b48a','обнажённое золото':'#d8bd8f','шампань':'#e6d3ab','телесный':'#dcc3a8','охр':'#b4884a','охристый':'#c19653','землисто-охристый':'#a67f4a','закатно-золотой':'#cf9f52',
 'коралл':'#e07a5f','шафран':'#e0a83a','приглушённый шафран':'#c79a52','янтар':'#d99f5a','тёмно-янтарный':'#a5763a','медь':'#b87333','медный акцент':'#b87333',
 'серый':'#7a8394','дымчатый серый':'#8a8f99','пепел':'#9aa0a8','пепельно-серый':'#8d939c','штормовой серый':'#6d7681','газетно-серый':'#8b929c','бетонно-серый':'#7c828b','дорожно-серый':'#8a8f96',
 'неон':'#39d3c0','неоновый циан':'#26e0d0','неоновая бирюза':'#2fe0d0','святой неон':'#4fd6c8','неоновый зелёный':'#5fe07a',
 'хаки':'#7a7a4e','выцветший хаки':'#8a8a5c','выцветшая охра':'#b39a63','ржавое серебро':'#9a8f7f','ржаво-серый':'#8a7f70','ржаво-красный':'#a5563a','ржаво-серый':'#8a7f70',
 'бордовый':'#7a2438','глубокий бордовый':'#6a1f30','винный':'#5c2333','пастельн':'#cbd0c9','бледный жемчуг':'#e4e0d6','бледное золото':'#d8c68f','бледно-голубой':'#bcd4e6','небесно-голубой':'#8fb8d8','небесный':'#8fb8d8','маячно-золотой':'#e0b24a',
 'платина':'#d6dbe4','платиновый блеск':'#dfe4ec','хромовый блеск':'#d5dbe4','хромовый белый':'#e6eaf0','дисциплинарный белый':'#eef1f6',
 'мятный':'#9fe0c0','ярко-зелёный':'#3fbf5a','мертвенно-белый':'#e8ecef','пепел розы':'#b79aa0','приглушённое серебро':'#a6adba','приглушённое золото':'#c4a86a','серебро схемы':'#aeb8c9','серебро галуна':'#d9c78a',
 'тревожный чёрный':'#12141a','тревожная бирюза':'#2f9fb0','энергетическая бирюза':'#33b7c0','стеклянный блик':'#cfe0ee','холодный блик':'#dfe8f2','радужный блик':'#b9c6d6','радужный перелив':'#8fd0c4','золотая заря':'#e6c98a','звёздное серебро':'#cdd6e6','сумеречно-синий':'#2a3554','божественный свет':'#f2e6c0','святой':'#e6d9b0',
 'траурный шафран':'#b78a3a','приглушённый чёрный':'#141821','дымчатое серебро':'#b8c0cd','прозрачный хрусталь':'#dfe8f2','тёплый пепел':'#b7ab97','холодный белый':'#eef1f6','холодная синь':'#4a6a9a','гранёное серебро':'#b8c2d0'
};
function colorFor(name){
  const n=(name||"").toLowerCase().trim();
  if(COLORMAP[n]) return COLORMAP[n];
  for(const k in COLORMAP){ if(n.indexOf(k)>=0) return COLORMAP[k]; }
  return '#5a687e';
}
window.DWpalette = function(arr){
  return `<div class="palette">`+(arr||[]).map(c=>`<span style="background:${colorFor(c)}" title="${esc(c)}"></span>`).join("")+`</div>`;
};

/* модное досье (купальник/платье/костюм/финальный образ) */
window.DWdossier = function(d, fc, photo){
  if(!d) return "";
  if(d.comments && d.kind==="Купальник")return `<div class="dossier" style="${fc||''}"><div class="dh"><div class="dkind">Купальник</div><div class="dconcept">${esc(d.concept)}</div></div><div style="padding:0 1rem 1rem;line-height:1.55"><p>${esc(d.silhouette)}</p><p>${esc(d.detail)}</p>${d.climax&&d.climax!==d.detail?'<p>'+esc(d.climax)+'</p>':''}</div></div>`;
  const rowsSpec = d.kind==="Фракционный костюм"
    ? [["Силуэт","silhouette"],["Материалы","materials"],["Символы","symbols"],["Головной убор","headpiece"],["Появление","entrance"],["Техника","tech"],["Свет","light"],["Музыка","music"]]
    : d.kind==="Купальник"
    ? [["Силуэт","silhouette"],["Деталь","detail"],["Обувь","footwear"],["Причёска","hair"],["Свет","light"],["Музыка","music"],["Походка","walk"]]
    : [["Силуэт","silhouette"],["Ткань","fabric"],["Деталь","detail"],["Спина","back"],["Обувь","footwear"],["Украшения","jewelry"],["Свет","light"],["Музыка","music"],["Поворот","turn"]];
  const rows = rowsSpec.filter(([_,k])=>!d.focus||["silhouette","detail","music","light","footwear"].includes(k)).filter(([_,k])=>d[k]).map(([lbl,k])=>
    `<div class="drow"><div class="k">${lbl}</div><div class="v">${esc(d[k])}</div></div>`).join("");
  const extra = [];
  if(d.faction_reaction) extra.push(`<div class="drow"><div class="k">Реакция фракции</div><div class="v">${esc(d.faction_reaction)}</div></div>`);
  if(d.controversy) extra.push(`<div class="drow"><div class="k">Полемика</div><div class="v">${esc(d.controversy)}</div></div>`);
  if(d.crowd&&!d.focus) extra.push(`<div class="drow"><div class="k">Реакция зала</div><div class="v">${esc(d.crowd)}</div></div>`);
  const photoBlock = photo?`<div class="dphoto"><img src="${photo}" alt="${esc(d.concept||'')}" loading="lazy"><span class="dptag">Финальный выход</span></div>`:"";
  return `<div class="dossier" style="${fc||''}">`+
    photoBlock+
    `<div class="dh"><div class="dkind">${esc(d.kind)}</div>`+
    `<div class="dconcept">${esc(d.concept)}</div>`+
    window.DWpalette(d.palette)+`</div>`+
    `<div class="drows">${rows}${extra.join("")}</div>`+
    (d.climax&&(d.climax!==d.detail||d.kind==="Фракционный костюм")?`<div class="climax">На сцене · ${esc(d.climax)}</div>`:"")+
    (d.impression&&!d.focus?`<div class="impression"><b>Впечатление</b>${esc(d.impression)}</div>`:"")+
  `</div>`;
};

/* протокол баллов раунда (7 судей) */
window.DWtalentResults = rk=>{
 if(!['hidden','talent'].includes(rk))return '';
 let last,rank;
 const rows=Object.entries(DW.scores[rk]).sort((a,b)=>b[1].avg-a[1].avg).map(([slug,score],i)=>{
  if(score.avg!==last)rank=i+1;
  last=score.avg;
  const c=DWby(slug),act=DW.performances[slug][rk].act;
  const dest=document.getElementById('app')?'onclick="go(\'perf\','+DW.contestants.indexOf(c)+','+(rk==='hidden'?22:13)+')"':'href="#p-'+slug+'"';
  const tag=document.getElementById('app')?'button':'a';
  return '<'+tag+' '+dest+' style="display:grid;width:100%;grid-template-columns:24px minmax(0,1fr) auto;gap:8px;align-items:center;text-align:left;padding:13px 0;border-bottom:1px solid #ffffff20;color:inherit"><span style="color:var(--gold)">'+rank+'</span><span>'+esc(c.name)+'<small style="display:block;opacity:.76">'+esc(act)+'</small></span><b>'+fmt(score.avg)+'</b></'+tag+'>';
 }).join('');
 return '<details style="margin:12px 0 20px"><summary style="cursor:pointer;color:var(--gold);padding:12px 0">'+(rk==='hidden'?'Итоги и «Мисс Талант»':'Итоги шоу «Без границ»')+'</summary>'+rows+'</details>';
};
window.DWtalentInfo = rk=>{
 const r=DW.rounds[rk];
 if(!r?.criteria)return '';
 return '<details class="talentRules"><summary style="cursor:pointer;padding:14px 0;color:var(--gold)">Критерии и вес оценок</summary>'+Object.entries(r.criteria).map(([name,value])=>'<div style="display:flex;justify-content:space-between;gap:12px;padding:7px 0"><span>'+name+'</span><b>'+value+'%</b></div>').join('')+'<p>'+(rk==='hidden'?'10 % предварительного балла.':'30 % балла при отборе в пятёрку.')+'</p></details>';
};
window.DWmarks=(rk,slug,id)=>{
 const marks=DW.scores[rk][slug].marks?.[id];
 if(!marks)return '';
 return '<details><summary style="cursor:pointer;padding:10px 0">По критериям</summary>'+Object.keys(DW.rounds[rk].criteria).map((label,i)=>'<div style="display:flex;gap:12px;justify-content:space-between;font-size:14px;padding:5px 0"><span>'+label+'</span><b>'+marks[i].toFixed(1).replace('.',',')+'</b></div>').join('')+'</details>';
};
window.DWprotocol = function(rk, slug, title){
  const sc = (DW.scores[rk]||{})[slug]; if(!sc) return "";
  const remarks=DW.performances[slug][rk]?.comments;
  const jmap = {}; (DW.jury||[]).forEach(j=>jmap[j.id]=j);
  const rows = Object.entries(sc.judges).map(([jid,val])=>{
    const j=jmap[jid]||{name:jid,role:""};
    return `<div class="jrow"><div class="jn"><b>${esc(j.name)}</b><span>${esc(j.role)}</span></div>`+
      `<div class="bar"><i style="width:${val*10}%"></i></div><div class="sc">${fmt(val)}</div></div>`+DWmarks(rk,slug,jid)+(remarks?.[jid]?`<p data-judge="${jid}" style="margin:0 0 1rem;line-height:1.55">${esc(remarks[jid])}</p>`:"");
  }).join("");
  return DWtalentInfo(rk)+`<div class="protocol"><div class="ph"><span class="ttl">${esc(title||'Официальный протокол')}</span>`+
    `<span class="avg">${fmt(sc.avg)}</span></div>${remarks?`<details><summary style="cursor:pointer;padding:.85rem 0">Оценки и комментарии семи судей</summary>${rows}</details>`:rows}</div>`;
};

/* интервью Q&A */
window.DWinterview = function(iv, fc){
  if(!iv) return "";
  const qa = (iv.questions||[]).map(p=>
    `<div class="qa" style="${fc||''}"><div class="q">— ${esc(p.q)}</div><div class="a">${esc(p.a)}</div></div>`).join("");
  const notes=[];
  if(iv.strongest) notes.push(`<div class="drow"><div class="k">Из разговора</div><div class="v">${esc(iv.strongest)}</div></div>`);
  if(iv.weakest) notes.push(`<div class="drow"><div class="k">Что вызвало вопросы</div><div class="v">${esc(iv.weakest)}</div></div>`);
  if(iv.jury_note) notes.push(`<div class="drow"><div class="k">Комментарий жюри</div><div class="v">${esc(iv.jury_note)}</div></div>`);
  return qa + (notes.length?`<div class="drows" style="padding-left:0">${notes.join("")}</div>`:"");
};

/* речь / манифест / последнее слово */
window.DWspeech = function(sp){
  if(!sp) return "";
  const meta=[];
  const M=[["Постановка","staging"],["Появление","entrance"],["Свет","light"],["Музыка","music"],
           ["Тишина","silence"],["Выражение","face"],["Жесты","gestures"],["Реакция зала","crowd"],
           ["Соперницы","rivals"],["Фракция","faction"],["Комментарий жюри","jury"]];
  M.forEach(([lbl,k])=>{ if(sp[k]) meta.push(`<div class="m"><b>${lbl}</b>${esc(sp[k])}</div>`); });
  return `<div class="speech">`+
    (sp.text?`<div class="txt">«${esc(sp.text).replace(/^«|»$/g,"")}»</div>`:"")+
    (meta.length?`<div class="meta">${meta.join("")}</div>`:"")+
  `</div>`;
};

/* блок атрибутов */
const ATTR_RU = {beauty:"Красота",sex:"Сексуальность",physique:"Пластика/форма",individ:"Индивидуальность",
  charisma:"Харизма",intellect:"Интеллект",rhetoric:"Речь",style:"Стиль",command:"Владение залом",
  coherence:"Цельность",memorable:"Запоминаемость",presence:"Сцен. сила"};
// порядок показа: красота и чувственность впереди (конкурс красоты)
const ATTR_ORDER = ["beauty","sex","physique","style","individ","charisma","command","presence","memorable","coherence","intellect","rhetoric"];
window.DWattrs = function(attrs, fc){
  const keys = ATTR_ORDER.filter(k=>k in attrs).concat(Object.keys(attrs).filter(k=>ATTR_ORDER.indexOf(k)<0));
  return `<div class="attrs" style="${fc||''}">`+keys.map(k=>{const v=attrs[k];
    return `<div class="attr"><div class="k">${ATTR_RU[k]||k}</div><div class="bar"><i style="width:${v*10}%"></i></div><div class="n">${v}</div></div>`;
  }).join("")+`</div>`;
};

/* глава: навигация prev/next по хронологии */
window.DWchapnav = function(currentKey){
  const tl = order.map(i=>DW.timeline[i]);
  const i = tl.findIndex(t=>t.key===currentKey);
  const prev = i>0?tl[i-1]:null, next = i>=0&&i<tl.length-1?tl[i+1]:{href:"epilogue.html",title:"Эпилог"};
  const link = (t,dir,cls)=> t
    ? `<a class="${cls}" href="${CB}${t.href}"><span class="dir">${dir}</span><span class="t">${esc(t.title)}</span></a>`
    : `<a class="${cls} disabled"><span class="dir">${dir}</span><span class="t">—</span></a>`;
  return `<div class="chapnav">${link(prev,"← ПРЕДЫДУЩАЯ","")}${link(next,"СЛЕДУЮЩАЯ →","next")}</div>`;
};

/* индикатор прогресса конкурса */
window.DWprogress = function(currentKey){
  const tl=order.map(i=>DW.timeline[i]); const i=tl.findIndex(t=>t.key===currentKey);
  return `<div class="progress">`+tl.map((t,j)=>`<i class="${j<i?'done':j===i?'here':''}"></i>`).join("")+`</div>`;
};

/* инициализация каркаса страницы */
window.DWinit = function(active){
  window.DWtopbar(active);
  window.DWfoot();
};
})();
