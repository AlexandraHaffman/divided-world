(()=>{
'use strict';
if(!DWguard())return;
DWinit('chronology.html');
const el=document.querySelector('#ten');
if(!DWcheckRound(el))return;
const bar=document.querySelector('#topbar');
const fit=()=>el.style.setProperty('--bar',bar.offsetHeight+'px');
fit(); new ResizeObserver(fit).observe(bar);
// Tenths per judge, thousandths for preliminary weights. Round at display only.
const total=(key,slug)=>DW.jury.reduce((s,j)=>s+Math.round(10*DW.scores[key][slug].judges[j.id]),0);
const weights=Object.entries(DW.agg.prelim_weights);
const rows=DW.rankings.prelim.slice(0,20).map(({name,slug})=>{
 const pre=weights.reduce((s,[key,w])=>s+Math.round(w*1000)*total(key,slug),0);
 const m=total('manifesto',slug),p=total('improv',slug);
 return {name,slug,values:[pre/70000,m/70,p/70,(55*pre+25000*m+20000*p)/7000000]};
}).sort((a,b)=>b.values[3]-a.values[3]);
const fmt=(x,n=4)=>x.toLocaleString('ru-RU',{minimumFractionDigits:n,maximumFractionDigits:n});
const labels=['Отбор','Манифест','Пантеон','Итог'];
function compare(){
 const pair=[rows[10],rows[9]];
 return '<table class="pair"><thead><tr><th>Испытание</th><th>Лилия</th><th>Анаиса</th></tr></thead><tbody>'+labels.map((l,i)=>'<tr><th>'+l+'</th>'+pair.map((r,j)=>'<td class="'+(r.values[i]>pair[1-j].values[i]?'ahead':'')+'">'+fmt(r.values[i])+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
function table(){
 return '<p class="formula">Отбор 55 % · Манифест 25 % · Пантеон 20 %</p><table class="final"><thead><tr><th>№</th><th>Участница</th>'+labels.map(l=>'<th>'+l+'</th>').join('')+'</tr></thead><tbody>'+rows.map(({name,values},i)=>
 (i===10?'<tr class="cut"><th colspan="6">Черта отсечения</th></tr>':'')+
 '<tr class="entry '+(i<10?'advance':'')+'"><td>'+(i+1)+'</td><th scope="row">'+name+'</th>'+values.map((v,k)=>'<td data-label="'+labels[k]+'">'+fmt(v,k===3?4:3)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
const ids=['start','hall','award','first','break','five','two','last','exit','jury','results','three','protocol','after','morning'];
const parts=DWten.trim().split(/^# /m).slice(1).map(s=>s.trim().split('\n'));
function line(s){
 if(s==='*')return '<hr>';
 if(s==='%compare')return compare();
 if(s==='%table')return table();
 if(s.startsWith('## '))return '<h3>'+s.slice(3)+'</h3>';
 if(s.startsWith('@')){
  const n=Number(s.slice(1)),r=rows[n-1];
  return '<h3 class="place">'+n+'. '+r.name+' <span>'+fmt(r.values[3])+'</span></h3>';
 }
 if(s.startsWith('!'))return '<p><strong>'+s.slice(1)+'</strong></p>';
 if(s.startsWith('~'))return '<p><em>'+s.slice(1)+'</em></p>';
 return '<p>'+s+'</p>';
}
el.innerHTML='<header><small>Нейтраль-Ат · 17 октября 2061 · 22:40</small><h1>Десять имён</h1><small>Полуфинал &nbsp; 20 → 10</small></header>'+
 '<nav><select aria-label="Сцены церемонии">'+parts.map(([t],i)=>'<option value="'+ids[i]+'">'+t+'</option>').join('')+'</select><a href="#protocol">Таблица ↓</a></nav>'+
 '<article class="twenty61">'+parts.map(([title,...lines],i)=>'<section id="'+ids[i]+'"><h2>'+title+'</h2>'+lines.map(line).join('\n')+'</section>').join('')+'</article>'+
 '<footer><a href="pantheon.html#roman">← Пантеон</a><a href="duets.html">Пять пар →</a><a href="../chronology.html">Все главы</a><a href="top-10-archive.html">Архив · прежний отбор</a></footer>';
const select=el.querySelector('select');
select.onchange=()=>{location.hash=select.value;document.getElementById(select.value).scrollIntoView({behavior:'instant'})};
const sections=[...el.querySelectorAll('section')];
function sync(){
 const current=sections.filter(s=>s.getBoundingClientRect().top<=bar.offsetHeight+80).pop();
 select.value=current?.id||ids[0];
}
addEventListener('scroll',sync,{passive:true});
if(ids.includes(location.hash.slice(1)))document.getElementById(location.hash.slice(1)).scrollIntoView({behavior:'instant'});
sync();
})();
