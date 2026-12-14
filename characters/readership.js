// Only full dossier opens count. The reader is never assigned an ID.
// CounterAPI v1 totals were unavailable at cutover. These are new public counters.
const readership = (() => {
  const endpoint = 'https://countapi.mileshilliard.com/api/v1/';
  const memory = new Map();
  function key(c) {
    let n = 2166136261;
    for (const ch of c._slug) n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
    return 'dw2061_6be49c_v2_' + (n >>> 0).toString(36);
  }
  async function request(c, method, signal) {
    const abort = new AbortController();
    const cancel = () => abort.abort();
    const timer = setTimeout(cancel, 12000);
    signal?.addEventListener('abort',cancel);
    try {
      const response = await fetch(endpoint+method+'/'+key(c), {
        signal:abort.signal, credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store'
      });
      if (response.status === 429) throw new Error('rate');
      const data = await response.json();
      const missing = method==='get' && response.status===404 && data.error==='Key not found';
      const value = missing ? 0 : Number(data.value);
      if (!missing && (!response.ok || data.key!==key(c) || !Number.isSafeInteger(value) || value<0))
        throw new Error('counter');
      memory.set(c,{value,time:Date.now()});
      return value;
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort',cancel);
    }
  }
  async function record(c) {
    const out = document.querySelector('#dossier .views');
    if (!out || !c._slug) return;
    try {
      const value = await request(c,'hit');
      out.textContent='Просмотры · '+value.toLocaleString('ru');
    } catch { out.textContent=''; }
  }

  const dialog=document.createElement('dialog');
  dialog.className='readership';
  dialog.setAttribute('aria-label','Рейтинг досье');
  dialog.innerHTML=`<header><span>PERSONNEL_DB / 2061</span><button aria-label="Закрыть">×</button></header>
    <h2>Рейтинг досье</h2><p>Открытия полных досье с 14 декабря 2026 года</p>
    <div role="status"></div><ol></ol><button class="retry" hidden>Повторить недостающие</button>`;
  document.body.append(dialog);
  const list=dialog.querySelector('ol'), status=dialog.querySelector('[role=status]'), retry=dialog.querySelector('.retry');
  let run;
  dialog.querySelector('header button').onclick=()=>dialog.close();
  dialog.onclose=()=>{run?.abort();list.replaceChildren();};
  function draw(final=false) {
    const known=allChars.filter(c=>memory.has(c));
    const entries=known.filter(c=>memory.get(c).value>0).sort((a,b)=>memory.get(b).value-memory.get(a).value||a.name.localeCompare(b.name,'ru'));
    status.textContent=known.length===allChars.length
      ? (entries.length?'Все досье проверены · '+known.length:'Открытий пока нет')
      : (final?'Неполные данные · ':'Загружено · ')+known.length+' / '+allChars.length;
    retry.hidden=!final||known.length===allChars.length;
    let last, rank;
    list.innerHTML=entries.map((c,i)=>{
      const value=memory.get(c).value;
      if(value!==last)rank=i+1;
      last=value;
      return `<li style="--tone:${getFactionColor(c).hex};--share:${100*value/memory.get(entries[0]).value}%">
      <span>${String(rank).padStart(2,'0')}</span><img loading="lazy" alt="" src="${c.portrait_web||c.avatar_web}">
      <div>${escapeDossierText(c.name)}<small>${escapeDossierText(c.faction||'')}</small></div><b>${value.toLocaleString('ru')}</b></li>`;
    }).join('');
  }
  async function read() {
    run?.abort();
    run=new AbortController();
    const {signal}=run;
    const pending=allChars.filter(c=>!memory.has(c));
    let limited=false;
    draw();
    async function worker() {
      while(pending.length && !signal.aborted && !limited) {
        const c=pending.shift();
        try {await request(c,'get',signal);} catch(e) {if(e.message==='rate') limited=true;}
        if(!signal.aborted && memory.size%5===0) draw();
        await new Promise(resolve=>setTimeout(resolve,220));
      }
    }
    await Promise.all([worker(),worker(),worker()]);
    if(!signal.aborted) draw(true);
  }
  retry.onclick=read;
  const gate=document.querySelector('#reader-gate');
  let taps=0, reset;
  gate.onclick=()=>{
    clearTimeout(reset);
    reset=setTimeout(()=>{taps=0;},950);
    if(++taps<3 || !allChars.length)return;
    taps=0;
    for(const [c,item] of memory) if(Date.now()-item.time>60000) memory.delete(c);
    dialog.showModal();
    read();
  };
  return {record};
})();
