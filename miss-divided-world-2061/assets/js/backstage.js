(() => {
 const scenes = {
  mirror:['Торговая палуба','В зеркале Нимфея и Харпер обмениваются улыбками, пока Вивиан примеряет куртку'],
  sisters:['Крыша над лагуной','Ульяна укутала Лилию в свой халат и целует её в макушку'],
  kitchen:['Номер Бьянки','Бьянка подаёт смеющейся Тенебрии луковицу. Мария принесла чашки, Ольга чистит морковь']
 };
 window.DWstill = key => {
  const [place,alt]=scenes[key];
  return `<figure class="still66"><button type="button" aria-label="Увеличить · ${place}" aria-haspopup="dialog"><img loading="lazy" width="1000" height="1250" src="${window.CB||''}assets/img/backstage-${key}.webp" alt="${alt}"></button><figcaption>${place}</figcaption></figure>`;
 };
 document.addEventListener('click',e=>{
  const button=e.target.closest('.still66 button');
  if(!button)return;
  const d=document.createElement('dialog'), img=button.querySelector('img').cloneNode();
  img.loading='eager';
  d.className='viewer66';
  d.setAttribute('aria-label',img.alt);
  d.innerHTML='<button autofocus aria-label="Закрыть">×</button>';
  d.append(img);
  document.body.append(d);
  d.onclick=()=>d.close();
  d.onclose=()=>{d.remove();button.focus({preventScroll:true})};
  d.showModal();
 });
})();
