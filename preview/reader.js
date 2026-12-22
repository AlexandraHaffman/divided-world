(()=>{
 const root=document.getElementById('reader'),get=q=>root.querySelector(q)
 const pages=[...root.querySelectorAll('article')],scroll=get('.scroll'),list=get('.directory'),pager=get('.pager'),toc=get('.list-link')
 const names=pages.map(el=>el.querySelector('h2').textContent)
 const n=pages.length,number=i=>String(i+1).padStart(2,'0')
 function show(i=-1){
  const menu=i<0
  list.hidden=!menu
  toc.hidden=menu
  get('.rail .kicker').hidden=!menu
  pager.hidden=menu
  pages.forEach((article,k)=>article.hidden=k!==i)
  const title=menu?get('.directory h2'):pages[i].querySelector('h2')
  root.setAttribute('aria-labelledby',title.id)
  if(!menu){
   const next=(i+1)%n,prev=(i+n-1)%n
   get('.next').textContent=names[next]
   get('.prev').ariaLabel='Назад — '+names[prev]
   get('.next').onclick=()=>show(next)
   get('.prev').onclick=()=>show(prev)
  }
  if(!root.open)root.showModal()
  scroll.scrollTop=0
  title.focus({preventScroll:true})
 }
 pages.forEach((page,i)=>{
  const button=document.createElement('button')
  button.textContent=names[i]
  button.dataset.number=number(i)
  button.onclick=()=>show(i)
  list.append(button)
 })
 const index=title=>names.indexOf(title)
 window.chapterLink=(host,title)=>{
  const i=index(title)
  const btn=document.createElement('button'),label=document.createElement('span')
  btn.type='button';btn.className='chapter-link';btn.textContent=title
  label.textContent='Читать';btn.append(label)
  btn.setAttribute('aria-haspopup','dialog')
  btn.onclick=()=>show(i)
  host.replaceChildren(btn)
 }
 document.getElementById('contents').onclick=toc.onclick=()=>show()
 get('.close-link').onclick=()=>root.close()
 root.addEventListener('click',e=>{
  if(e.target!==root)return
  const b=root.getBoundingClientRect()
  if(e.clientY<b.top||e.clientY>b.bottom||e.clientX<b.left||e.clientX>b.right)root.close()
 })
 for(const type of ['pointerdown','pointermove','pointerup','wheel','keydown'])root.addEventListener(type,e=>e.stopPropagation())
})()
