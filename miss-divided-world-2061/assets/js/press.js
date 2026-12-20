(()=>{
 const {contestants,jury,performances}=DWget(),esc=DWesc,root=(window.CB||'')+'assets/media/';
 const order=["абигейл-ли", "мария-жданова", "чэнь-вэй", "ирэн-штайнер", "мириам-блум", "кассандра-стерлинг", "клара-уолш", "лилит-блэквуд", "саманта-чен", "селеста-орсини", "эмили-картер", "эмилия-эверетт", "вероника-рин", "айша-хан", "амели-бертран", "катарина-меланье", "вивиан-мерсер", "элари-уолш", "аша-наир", "марина-элеонора-геррера", "бьянка-скардино", "лилия-спасская", "айла-аббас", "александра-вегас", "изабелла-родригес", "кавита-рао", "ольга-гончарова", "эмили-грей", "амина-аль-нар", "ульяна-спасская", "кристина-новак", "эва-найт", "анаиса-аскирион", "тенебриа", "виталия-ленская", "валентина-блажек", "харпер-вэнс", "нимфея-эленис"];
 const pad=n=>String(n).padStart(2,'0');
 order.push(...contestants.filter(c=>c.albumId).map(c=>c.slug));
 const people=order.map(slug=>contestants.find(c=>c.slug===slug));
 const panel={"j_gilbert": "Председатель. Гилберт следит за выступлением целиком. Землячкам из Единой Америки поблажек от него ждать не приходится.", "j_osterman": "Остерман слушает, как меняется зал, когда участница берёт слово. Своих слышит охотнее. Грубая лесть у него почти наверняка отнимет баллы.", "j_walsh": "Уолш замечает, как скроено платье и что с ним происходит в движении. У двух участниц его фамилия.", "j_sorel": "У Сореля свои фаворитки среди Ракшасов. В первую очередь он смотрит, насколько эффектным получился выход. К Кавите Рао он особенно холоден.", "j_wistner": "Вистнер проверяет, сходится ли сказанное со сцены с тем, что он только что увидел. Представительницам Аркадии он готов простить чуть больше.", "j_dorn": "Дорн ждёт момента, когда у собеседницы кончатся заученные ответы. Ему интереснее всего, что она рискнёт сказать после паузы.", "j_grey": "Грей следит за движением. Одну из участниц он старается судить особенно строго. Все в зале знают, что она его невеста."};
 function photo(kind,i,small=true){
   const person=kind==='arrivals'?people[i]:jury[i-1];
   const name=person?.name||'Семь судей';
   const url=kind==='arrivals'?person.album(kind,small):root+'jury/'+pad(i)+(small&&i?'-sm':'')+'.webp';
   return '<button type="button" class="pressPhoto" data-book="'+kind+'" data-pos="'+i+'" aria-label="Открыть фото · '+esc(name)+'"><img loading="lazy" decoding="async" src="'+url+'" alt="'+esc(name)+'"></button>';
 }
 function carpet(){
  return '<div class="carpet">'+people.map((c,i)=>'<figure>'+photo('arrivals',i,i!==0)+'<figcaption><span>'+pad(i+1)+'</span><div><button onclick="go(\'profile\','+contestants.indexOf(c)+')">'+esc(c.name)+'</button><small>'+esc(c.faction)+'</small></div></figcaption></figure>').join('')+'</div>';
 }
 function judges(){
  return '<div class="bench">'+photo('jury',0)+'<div class="seats">'+jury.map((j,i)=>'<section>'+photo('jury',i+1,i!==0)+'<div class="k">'+(i?'Судья · '+pad(i+1):'Председатель')+'</div><h3>'+esc(j.name)+'</h3><p>'+esc(panel[j.id])+'</p></section>').join('')+'</div></div>';
 }
 window.Press61={carpet,judges,photo,index:slug=>order.indexOf(slug)};
 let dialog,book,pos,swipe;
 function show(step){
  const red=book==='arrivals',count=red?people.length:jury.length+1;
  pos=(pos+step+count)%count;
  const person=red?people[pos]:jury[pos-1];
  const a=red?performances[person.slug].arrival:null;
  const caption=red?edition.arrivals[person.slug]||a.mode:person?panel[person.id]:'';
  const image=dialog.querySelector('img');
  dialog.classList.toggle('portraitView',!red&&!!pos);
  dialog.classList.toggle('tableView',!red&&!pos);
  image.src=red?person.album('arrivals'):root+'jury/'+pad(pos)+'.webp';
  image.alt=person?.name||'Судейская ложа';
  dialog.querySelector('strong').textContent=image.alt;
  dialog.querySelector('small').textContent=red?pad(pos+1)+' / '+people.length+'  ·  '+person.faction:pos?pad(pos)+' / 07  ·  '+person.role:'Мисс Разделённый мир · 2061';
  dialog.querySelector('p').textContent=caption;
  dialog.querySelector('blockquote').textContent=a?.first_line?'«'+a.first_line.replace(/^«|»$/g,'')+'»':'';
  const link=dialog.querySelector('a');
  link.hidden=!red;
  if(red)link.href=(window.CB||'')+'contestants/participant.html?slug='+encodeURIComponent(person.slug);
  dialog.scrollTop=0;
  const strip=dialog.querySelector('.pressScroll');
  requestAnimationFrame(()=>strip.scrollLeft=(strip.scrollWidth-strip.clientWidth)/2);
 }
 document.addEventListener('click',e=>{
  const btn=e.target.closest('button[data-book]');if(!btn)return;
  if(!dialog){
   dialog=document.createElement('dialog');dialog.className='pressView';dialog.setAttribute('aria-label','Просмотр фотографий');
   dialog.innerHTML='<div class="pressControls"><button aria-label="Предыдущий кадр">←</button><small></small><button aria-label="Следующий кадр">→</button><button aria-label="Закрыть">×</button></div><div class="pressInner"><div class="pressScroll"><img alt=""></div><article aria-live="polite"><strong></strong><p></p><blockquote></blockquote><a>Полное досье ↗</a></article></div>';
   document.body.append(dialog);
   const [prev,next,close]=dialog.querySelectorAll('button');
   prev.onclick=()=>show(-1);next.onclick=()=>show(1);close.onclick=()=>dialog.close();
   dialog.onkeydown=ev=>{if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){ev.preventDefault();show(ev.key==='ArrowRight'?1:-1)}};
   dialog.ontouchstart=ev=>{swipe=ev.touches.length===1&&!(ev.target.closest('.pressScroll')&&dialog.classList.contains('tableView'))?ev.touches[0]:null};
   dialog.ontouchend=ev=>{
    if(!swipe||window.visualViewport?.scale>1)return;
    const t=ev.changedTouches[0],dx=t.clientX-swipe.clientX;
    if(swipe.clientX>26&&swipe.clientX<innerWidth-26&&Math.abs(dx)>55&&Math.abs(dx)>1.6*Math.abs(t.clientY-swipe.clientY))show(dx<0?1:-1);
    swipe=null;
   };
  }
  book=btn.dataset.book;pos=Number(btn.dataset.pos);show(0);dialog.showModal();
 });
})();
