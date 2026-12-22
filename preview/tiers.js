// Follow the real section buttons, including after scrolling or orientation changes.
function tierControl(ready,buttons,invalidate=()=>{},boundary=()=>innerWidth*.45) {
  const state={yaw:Array(16).fill(0),version:0};
  let drag=null,blockClick=false;
  const listen=(name,fn)=>window.addEventListener(name,fn,{capture:true,passive:false});
  listen('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    blockClick=false;
    if(!ready()||e.target.closest('a,header,footer,aside,dialog,[role=dialog],input')||document.querySelector('dialog[open]'))return;
    const items=Array.from(buttons());
    if(!items.length||e.clientX>boundary(items)||e.clientX<Math.max(0,innerWidth/2-465))return;
    const rects=items.map(b=>b.getBoundingClientRect());
    const centers=rects.map(r=>r.top+r.height/2);
    const i=centers.reduce((j,y,k)=>Math.abs(y-e.clientY)<Math.abs(centers[j]-e.clientY)?k:j,0);
    const step=Math.abs(centers[i?i-1:1]-centers[i])||rects[i].height;
    if(!rects[i].width||Math.abs(e.clientY-centers[i])>step*.5||items[i].disabled)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,i,start:state.yaw[i],button:items[i],moved:false};
    e.stopImmediatePropagation();
    e.target.setPointerCapture?.(e.pointerId);
  });
  listen('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    e.stopImmediatePropagation();
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<5)return;
    drag.moved=true;
    if(!drag.turn&&Math.abs(dy)>Math.abs(dx))return;
    drag.turn=true;
    if(e.cancelable)e.preventDefault();
    state.yaw[drag.i]=drag.start+dx*.016;
    state.version++;
    invalidate();
  });
  function end(e){
    if(!drag||drag.id!==e.pointerId)return;
    const old=drag;
    drag=null;
    e.stopImmediatePropagation();
    blockClick=true;
    if(e.type==='pointerup'&&!old.moved&&ready())old.button.click();
  }
  listen('pointerup',end);
  listen('pointercancel',end);
  listen('click',e=>{
    if(blockClick&&e.detail){e.preventDefault();e.stopImmediatePropagation();blockClick=false}
  });
  return state;
}
