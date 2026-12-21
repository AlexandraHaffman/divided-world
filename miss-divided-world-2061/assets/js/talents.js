if (DWguard()) {
 const $=s=>document.querySelector(s), root=$('#show'), dialog=$('#viewer'), pad=n=>String(n).padStart(2,'0')
 const photo=(id,n)=>'assets/media/acts/'+pad(id)+'-'+pad(n)+'.webp'
 for(const a of DW.addedActs){
   program.splice(program.length-1,0,[a.id,a.title,a.genre,a.color,a.frames])
   chronicle[a.id]=a
 }
 for(const [id,act] of Object.entries(DW.verifiedActs))Object.assign(chronicle[id],{marks:act.marks,voices:act.voices})
 const cast=program.map(([id,title,genre,color,frames],i)=>({id,title,genre,color:'#'+color,frames,i,...{name:DW.contestants[id-1].name}}))
 // Reading and photo routes share the same source frames and viewer.
 let reading=false
 const link=(a,read)=> (read?'#report-':'#act-')+pad(a.id)
 const url=a=>link(a,reading)
 const copy=t=>'<p class="copy">'+t+'</p>'
 const modes=a=>'<nav class="modes" aria-label="Режим просмотра"><a href="'+(a?link(a,false):'#program')+'" '+(!reading?'aria-current="page"':'')+'>'+(a?'Фото':'Программа')+'</a><a href="'+(a?link(a,true):'#reports')+'" '+(reading?'aria-current="page"':'')+'>Репортаж</a></nav>'
 const sum=a=>chronicle[a.id].marks.reduce((s,n)=>s+n,0)
 const score=a=>(sum(a)/70).toFixed(4).replace('.',',')
 function verdict(a){
  const final=a.i===cast.length-1,rows=cast.slice(0,a.i+1).sort((a,b)=>sum(b)-sum(a))
  const rank=x=>rows.findIndex(y=>sum(y)===sum(x))+1
  const {marks,voices}=chronicle[a.id]
  return '<aside class="verdict"><small>Мисс Талант · 2061</small><details><summary>Судейская ложа <span>'+(voices?'7 реплик':'Предварительные оценки')+'</span></summary>'+
  DW.jury.map((j,k)=>'<blockquote><div><b>'+j.name+'</b><strong>'+(marks[k]/10).toFixed(1).replace('.',',')+'</strong></div>'+(voices?'<p>«'+DWesc(voices[k])+'»</p>':'')+'</blockquote>').join('')+
  '</details><details><summary>'+(final?'Итоги вечера':'После '+(a.i+1)+' из 43')+'<span>'+score(a)+' / 10</span></summary>'+
  (final?'<h2>Мисс Талант — 2061</h2><p class="winner">'+rows.filter(x=>sum(x)===sum(rows[0])).map(x=>x.name).join(' и ')+'</p>':'')+
  '<p class="note">Среднее семи оценок из десяти. При равной сумме участницы делят место. Вес номера в предварительном отборе — 10 %. За титул дополнительных баллов нет.</p>'+
  rows.map(x=>'<a class="standing" '+(x===a?'aria-current="true"':'')+' href="'+url(x)+'"><span>'+pad(rank(x))+'</span><span>'+x.name+'</span><b>'+score(x)+'</b></a>').join('')+'</details></aside>'
 }
 function report(a){
  const {intro,body}=chronicle[a.id],id=a.id
  let out=heading(a)
  if(!a.i)out+=copy('В амфитеатре Нейтраль-Ата гаснет свет. Впереди сорок три сольных выхода. Сегодня разрешены мета-силы, и в первых рядах по этому поводу уже шутят, что места на балконе стоило продавать дороже. Семеро судей выбирают «Мисс Талант». За масштаб мета-силы сам по себе баллов не дают.')
  out+='<p class="call">'+intro+'</p>'+copy(body[0])
  if(id===1)return out+nim()+copy(body[1])
  if(id>=39&&a.frames.length>1)return out+story(a).slice(heading(a).length)+copy(body[1]);
  if(a.frames.length===1)return out+'<div class="spread">'+frame(1,a.frames[0][0]<a.frames[0][1]?7:12)+'</div>'+copy(body[1])
  if(id===18)return out+story(a).slice(heading(a).length)+copy(body[1])
  const layouts={
    5:[[5,7],[4,8],[12],[5,7],[12],[6,6],[4,8],[12],[12],[12]],
    4:[[4,8],[9],[12],[12],[7],[10],[12],[12],[8]]
  }
  const slots={
   5:[1,2,3,4,5,6,7,0,8,0],4:[1,2,3,4,5,6,7,8,0],3:[1,2,3,0],2:[1,2,3,4,5,6,7,0],17:[1,2,3,0],
   11:[1,2,0],37:[1,2,0],12:[0,1,0],20:[0,1,0],10:[1,0],36:[1,0]
  }
  let n=1
  const rows=layouts[id]||spreads[id]
  rows.forEach((row,i)=>{
    const cue=id===2&&n>=3?['I','II','III','IV','V','VI','VII'][n-3]+'　'+places[n-3]:cues[id]?.[n]
    if(cue)out+='<h3>'+cue+'</h3>'
    out+='<div class="spread '+(i%2?'odd':'even')+'">'+row.map(w=>frame(n++,w)).join('')+'</div>'
    const k=slots[id]?.[i]??(i===0?1:0)
    if(k)out+=copy(body[k])
  })
  return out
 }

 const labels={39:["Пробуждение","Танец марионетки","Сбой","Бунт","Хозяйка","Механический трон","Семеро новых марионеток"],43:["Зеркальный зал","Найди меня","Рябь","Глубина","Искажение","Десять","Одиннадцатая"],
  26:['Колба','Северное сияние'],27:['Линии','С точки зрителя'],25:['Опора','Флаг','Прогиб','Шпагат'],
  21:['Сеанс','Ход'],20:['На заднем колесе','Вираж','После финиша'],18:['Гортензия','День','Ночь'],
  16:['Геометрия','Изгиб','Поворот'],36:['Перед стартом','Разбег','Кольца'],15:['У заправки','Вираж','Пена','Финал'],
  14:['Искра','Огненный круг','Последний взмах'],12:['Письмо','Жест','Вихрь','Намасте'],
  11:['Голливуд','Рок-звезда','В прямом эфире','Корона','На бис'],9:['Багровый дождь','Всплеск','Алая спираль'],
  10:['Жасмин','Ливень','После дождя'],37:['Первый взмах','Взгляд','Дуга','Крылья'],8:['Первый мазок','Ладони'],
  6:['Два клинка','Разворот','Выпад','Стойка'],7:['Первый разрез','Сквозь кружево','Собор'],
  17:['Погружение','За стеклом','Невесомость','Спираль','Лепестки','Вдох'],
  5:['Соня','Облако','Цветочная принцесса','Повелительница бабочек','Небесный океан','Жидкое золото','Северное сияние','Небесная королева','Любопытство','На ладони богини','Вселенная','Земля','Незваная гостья','Конец света','Пора спать'],
  4:['Собор','Город','Игра','Разрушение','Ульяна','Щелчок','Преображение','Дуэт','Последний поклон','Оценка'],
  3:['Подъём','Флаг','Сталь','Корона'],2:['Альбом','Первая волна','Дом Лазури','Дом Кораллов','Дом Кипарисов','Дом Янтаря','Дом Фьордов','Дом Муссонов','Дом Жемчуга'],
  1:['Серебро','Звонок','Фотография']
 }
 const places=['Пальма-Джумейра · Дубай','Кунфунадху · Атолл Баа','Ялта · Крым','Зеленоградск · Балтика','Свольвер · Лофотены','Порт-Блэр · Южный Андаман','Санья · Хайнань']
 // Each row is a photographic spread. Positive widths are fractions of a 12-column page.
 const spreads={39:[[5,7],[12],[7,5],[12],[12]],40:[[12],[5,7],[7,5]],42:[[6],[12],[12]],43:[[5,7],[12],[5,7],[5],[12]],26:[[5],[12]],27:[[10],[12]],25:[[5,7],[4,8]],21:[[12],[9]],20:[[12],[10],[8]],16:[[5,7],[12]],36:[[4,8],[6]],15:[[4,8],[7,5]],14:[[5,7],[12]],12:[[6,6],[12],[9]],11:[[5,7],[12],[6,6]],9:[[9],[5,7]],10:[[5,7],[6]],37:[[6,6],[10],[12]],8:[[6],[12]],6:[[4,8],[8,4]],7:[[5,7],[12]],17:[[6,6],[12],[5,7],[12]],5:[[5,7],[4,8],[12],[5,7],[12],[6,6],[12],[4,8],[9],[12]],4:[[4,8],[9],[12],[12],[7],[10],[12],[12],[8]],3:[[9],[12],[8],[12]],2:[[6,6],[12],[10],[10],[8],[12],[12],[10]]}
 const cues={5:{1:'I　Засыпая',3:'II　В саду',6:'III　Выше облаков',11:'IV　Вся Вселенная',15:'V　Пробуждение'},4:{1:'I　Город на ладони',5:'II　Портрет сестры',7:'III　Па-де-де',10:'IV　У судей'},17:{1:'I　Под водой',4:'II　Цветение'},3:{1:'I　Высота',3:'II　Изгиб'},11:{1:'I　На сцене',3:'II　Перед камерой'}}
 let current,active=0,cleanup=()=>{}, selected,fromIndex=0
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 function img(a,n,first=false){
  const [w,h]=a.frames[n-1]
  return '<img width="'+w+'" height="'+h+'" '+(first?'fetchpriority="high"':'loading="lazy" decoding="async"')+' src="'+photo(a.id,n)+'" alt="'+a.name+' · '+(labels[a.id]?.[n-1]||a.title)+'">'
 }
 function cover(){
  const pick=(id,n)=>'<a href="#act-'+pad(id)+'">'+img(cast.find(a=>a.id===id),n,true)+'</a>'
  return '<section class="cover"><div class="posters">'+pick(37,2)+pick(5,12)+pick(7,2)+'</div><div class="headline"><small>Нейтраль-Ат　 /　 Амфитеатр</small><h1>Конкурс <i>талантов</i></h1><a class="start" href="'+url(cast[0])+'">Смотреть с начала　→</a><a class="start read" href="'+link(cast[0],true)+'">Читать репортаж　→</a></div></section>'+
  '<div id="program">'+modes()+'<nav><div class="listhead"><h2>'+(reading?'Репортаж':'Программа')+'</h2><small>43 соло</small></div>'+cast.map(a=>'<a class="line" href="'+url(a)+'" style="--ink:'+a.color+'"><small>'+pad(a.i+1)+'</small><span>'+a.name+'<em>'+a.title+'</em></span><b>↗</b></a>').join('')+'</nav></div>'
 }
 // Small engraved marks for the single-image playbills.
 const marks={
  35:'M4 20H39L50 6L61 20H96M43 20L50 11L57 20M50 0V6',
  32:'M0 13H23L26 10L29 16L32 7L35 18L38 4L41 20L44 9L47 16L50 1L53 24L56 8L59 18L62 5L65 19L68 11L71 15L74 13H100',
  33:'M15 22V2H29M71 2H85V22H71M15 22H29M42 12H58M50 4V20',
  34:'M50 24V0M50 20Q30 20 30 4Q50 4 50 20M50 20Q70 20 70 4Q50 4 50 20M12 20H88',
  30:'M0 12H25M75 12H100M38 2a10 10 0 1 0 .1 0M62 2a10 10 0 1 0 .1 0',
  31:'M0 12H30L38 2L46 12L38 22L30 12M46 12H54L62 2L70 12L62 22L54 12M70 12H100',
  29:'M5 22H95M25 22V6H37V22M44 22V1H56V22M63 22V6H75V22',
  28:'M56 2A11 11 0 1 0 60 19Q46 18 56 2M29 5V13M25 9H33M75 12V18M72 15H78',
  23:'M0 21H100M35 16H66L60 21H40ZM50 16V1L38 13H50M54 5L61 13H54Z',
  24:'M0 9Q13 1 25 9T50 9T75 9T100 9M0 18Q13 10 25 18T50 18T75 18T100 18',
  22:'M21 22Q50 -17 79 22ZM50 2V22M34 9L50 22L66 9M24 18H76',
  19:'M0 12H30L58 2L36 22ZM100 12H70L42 22L64 2Z',
  38:'M0 20Q30 16 40 6Q60 20 100 20M37 18Q50 15 64 10L78 15',
  13:'M0 20H100M41 20L27 6L46 13L50 1L54 13L73 6L59 20M50 20V9'
 }
 function heading(a){return '<div class="title">'+(marks[a.id]?'<svg aria-hidden="true" viewBox="0 0 100 25"><path d="'+marks[a.id]+'"/></svg>':'')+'<small>'+a.genre+'</small><h1>'+a.title+'</h1><h2>'+a.name+'</h2></div>'}
 function frame(n,w=12){
  const a=current,cap=labels[a.id]?.[n-1],place=a.id===2&&places[n-3]
  return '<figure style="--w:'+w+'" class="shot '+(a.frames[n-1][1]>a.frames[n-1][0]?'portrait':'wide')+'"><button data-frame="'+n+'">'+img(a,n,n===1)+'</button>'+(cap?'<figcaption><small>'+pad(n)+'</small>'+cap+(place?'<em>'+place+'</em>':'')+'</figcaption>':'')+'</figure>'
 }
 function story(a){
  const id=a.id
  if(a.frames.length===1)return '<section class="solo '+(a.frames[0][0]<a.frames[0][1]?'tall':id%2?'east':'west')+'">'+heading(a)+frame(1)+'</section>'
  if(id===1)return heading(a)+nim()
  if(id===18)return heading(a)+'<div class="spread">'+frame(1,8)+'</div><section class="compare"><div><button data-frame="2">'+img(a,2)+'</button><button data-frame="3">'+img(a,3)+'</button></div><label>День<input type="range" min="0" max="100" value="50" aria-label="От дня к ночи">Ночь</label></section>'
  let n=1
  return heading(a)+spreads[id].map((row,i)=>{
    const cue=cues[id]?.[n],sea=id===2&&n>=3
    return (cue?'<h3>'+cue+'</h3>':'')+(sea?'<h3>'+['I','II','III','IV','V','VI','VII'][n-3]+'　'+places[n-3]+'</h3>':'')+'<div class="spread '+(i%2?'odd':'even')+'">'+row.map(w=>frame(n++,w)).join('')+'</div>'
  }).join('')
 }
 function nim(){
  if(motion.matches)return '<div class="still">'+frame(1)+'<p>— Мам? Да, всё закончилось…</p>'+frame(2)+'<p>— Вторая. Да, мам. Опять.</p><p>— Мам, а ты хоть раз могла бы сначала сказать, что я молодец, а уже потом спросить, кто первая?</p>'+frame(3)+'</div>'
  return '<section id="play"><div class="stage"><div class="layers">'+[1,2,3].map(n=>img(current,n,true)).join('')+'<button aria-label="Увеличить кадр" data-frame="1"></button></div><p></p></div></section>'
 }
 function bindPlay(){
  const play=$('#play');if(!play)return
  let raf
  const layers=play.querySelectorAll('img'),line=play.querySelector('p'),btn=play.querySelector('button')
  function draw(){
   raf=0
   const rect=play.getBoundingClientRect(),t=Math.max(0,Math.min(1,-rect.top/(rect.height-play.firstChild.offsetHeight)))
   const fade=(a,b)=>{let x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
   const call=fade(.06,.17)-fade(.59,.68),end=fade(.78,.96)
   layers[0].style.opacity=1-fade(.06,.17)+fade(.69,.77)
   layers[1].style.opacity=call;layers[2].style.opacity=end
   btn.dataset.frame=call>.45?2:end>.5?3:1
   const phrase=t<.115?'Прокрутите вниз ↓':t<.26?'— Мам? Да, всё закончилось…':t<.4?'— Вторая. Да, мам. Опять.':t<.65?'— Мам, а ты хоть раз могла бы сначала сказать, что я молодец, а уже потом спросить, кто первая?':''
   if(line.textContent!==phrase)line.textContent=phrase
   line.style.opacity=t<.115?1-fade(.04,.1):call
  }
  const go=()=>{if(!raf)raf=requestAnimationFrame(draw)}
  addEventListener('scroll',go,{passive:true});addEventListener('resize',go);draw()
  cleanup=()=>{removeEventListener('scroll',go);removeEventListener('resize',go);cancelAnimationFrame(raf)}
 }
 function render(){
  cleanup();cleanup=()=>{};if(dialog.open)dialog.close()
  reading=/^#report(?:s(?:-back)?$|-)/.test(location.hash)
  const a=cast.find(x=>url(x)===location.hash)
  if(a&&!current)fromIndex=scrollY>($('#program')?.offsetTop||0)-80?scrollY:0
  current=a
  const bill=$('#bill')
  document.documentElement.style.setProperty('--ink',a?.color||'#e9c9a1')
  const index=reading?'#reports':'#program'
  bill.href=a?(reading?'#reports-back':'#playbill'):index
  bill.textContent=a?(reading?'☰　Все главы':'☰　Программа'):'Все номера　↓'
  $('#counter').textContent=a?pad(a.i+1)+' / 43':'2061'
  document.title=(reading?'Репортаж · ':'')+(a?a.name+' · '+a.title:'Конкурс талантов')+' · Мисс Разделённый мир'
  if(a){
   const prev=cast[a.i-1],next=cast[a.i+1]
   root.className='act a'+a.id+(reading?' reading':'')
   root.innerHTML=modes(a)+(reading?report(a)+verdict(a)+(next?'':'<p class="copy"><a href="index.html#top-20">Двадцать имён · Церемония →</a></p>'):story(a))+'<footer><a class="prev" href="'+(prev?url(prev):index)+'" aria-label="Назад">←</a><a href="'+(next?url(next):index)+'"><small>'+(next?'Далее':'Финал')+'</small>'+(next?next.name:reading?'Все главы':'К программе')+'　→</a></footer>'
   const range=$('.compare input')
   if(range)range.oninput=()=>$('.compare').style.setProperty('--cut',range.value+'%')
   bindPlay()
  }else{
   root.className='';root.innerHTML=cover()
   $('#counter').textContent='43 соло'
  }
  if(!a&&location.hash===index)fromIndex=0
  scrollTo(0,a?0:(location.hash===index||(location.hash==='#playbill'||location.hash==='#reports-back')&&!fromIndex)?$('#program').offsetTop-60:fromIndex)
  root.focus({preventScroll:true})
  if(a&&reading){
   const panels=root.querySelectorAll('.verdict details')
   panels.forEach(panel=>panel.ontoggle=()=>{
    if(panel.open&&panels.length===2&&panels[1]===panel&&a.i===37)panel.scrollIntoView({block:'start'})
   })
  }
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');observer.unobserve(e.target)}}),{rootMargin:'60px'})
  root.querySelectorAll('figure').forEach(el=>observer.observe(el))
  const old=cleanup;cleanup=()=>{old();observer.disconnect()}
 }
 function enlarge(n){
  const a=current,total=a.frames.length
  active=(n+total-1)%total+1
  const image=dialog.querySelector('img')
  image.alt=a.name+' · '+(labels[a.id]?.[active-1]||a.title)
  image.src=photo(a.id,active)
  dialog.querySelector('.bar span').textContent=a.name
  dialog.querySelector('.bar:last-child span').textContent=pad(active)+' / '+pad(total)
  dialog.querySelectorAll('[data-step]:not([data-step="0"])').forEach(b=>b.disabled=total===1)
  if(!dialog.open){dialog.showModal();document.body.style.overflow='hidden'}
 }
 root.onclick=e=>{const b=e.target.closest('[data-frame]');if(b)enlarge(+b.dataset.frame)}
 dialog.onclose=()=>document.body.style.overflow=''
 dialog.onclick=e=>{const b=e.target.closest('button');if(b) +b.dataset.step?enlarge(active+Number(b.dataset.step)):dialog.close()}
 dialog.ontouchstart=e=>selected=e.touches.length===1?e.touches[0]:null
 dialog.ontouchend=e=>{if(!selected||e.touches.length||window.visualViewport?.scale>1)return
  const dx=e.changedTouches[0].clientX-selected.clientX,dy=e.changedTouches[0].clientY-selected.clientY
  if(Math.abs(dx)>Math.max(45,Math.abs(dy)*1.6))enlarge(active-Math.sign(dx));selected=null}
 addEventListener('keydown',e=>{
  if(e.target.matches('input')||e.metaKey||e.altKey||e.ctrlKey)return
  let step=({'ArrowRight':1,'ArrowLeft':-1})[e.key];if(!step)return
  if(dialog.open)enlarge(active+step)
  else if(current&&cast[current.i+step])location.hash=url(cast[current.i+step])
 })
 history.scrollRestoration='manual'
 addEventListener('hashchange',render)
 render()
}
