(() => {
  const panel = document.querySelector('.hero-art-stage');
  const canvas = panel?.querySelector('canvas');
  if (!canvas || !('IntersectionObserver' in window) || !('ResizeObserver' in window)) return;
  const ctx=canvas.getContext('2d',{alpha:true});
  if (!ctx) return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(pointer: fine) and (hover: hover)');
  let width=0,height=0,frame=0,visible=false,mouse=null,elapsed=0,last=0;
  let points=[];
  function seed(n){let a=n*279470273%4294967291;return a/4294967291;}
  function resize(){
    const r=panel.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);
    const dpr=Math.min(1.5,devicePixelRatio||1);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
    // Keep almost all dots around the periphery, preserving the artwork.
    points=Array.from({length:44},(_,i)=>{const a=seed(i*13+1), b=seed(i*19+3), edge=i%4;
      return {x:(edge===0?a*.12:edge===1?1-a*.12:b)*width,y:(edge===2?a*.14:edge===3?1-a*.14:b)*height, phase:seed(i*23+5)*Math.PI*2, radius:i%11===0?1.35:.65};});
  }
  function stop(){if(frame) cancelAnimationFrame(frame);frame=0;last=0;ctx.clearRect(0,0,width,height);}
  function running(){return visible&&!reduced.matches&&!document.hidden;}
  function tick(now){
    if (!running()) {stop();return;}
    elapsed+=last?Math.min(50,now-last):0;last=now;
    const t=elapsed*.001;ctx.clearRect(0,0,width,height);
    const locations=points.map(p=>{let x=p.x+Math.sin(t*.3+p.phase)*4;let y=p.y+Math.cos(t*.26+p.phase)*5;
      if(mouse){const dx=mouse.x-x,dy=mouse.y-y,d=Math.hypot(dx,dy);if(d<115&&d>0){const f=(1-d/115)*8;x+=dx/d*f;y+=dy/d*f;}}
      return {x,y,r:p.radius,p:p.phase};});
    for(let i=0;i<locations.length;i++){
      const p=locations[i];ctx.fillStyle=i%11===0?'rgba(246,140,96,.74)':'rgba(245,242,234,.30)';
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();
      if(mouse&&Math.hypot(p.x-mouse.x,p.y-mouse.y)<95){
        ctx.strokeStyle='rgba(233,134,88,.19)';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(mouse.x,mouse.y);ctx.stroke();
      }
    }
    frame=requestAnimationFrame(tick);
  }
  function refresh(){if(running()){if(!frame)frame=requestAnimationFrame(tick);}else stop();}
  new ResizeObserver(()=>{resize();refresh();}).observe(panel);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh();},{threshold:.03}).observe(panel);
  panel.addEventListener('pointermove',e=>{
    if(!fine.matches||reduced.matches)return;const rect=panel.getBoundingClientRect();
    mouse={x:e.clientX-rect.left,y:e.clientY-rect.top};
    panel.style.setProperty('--art-x',((mouse.x/width-.5)*8).toFixed(2)+'px');
    panel.style.setProperty('--art-y',((mouse.y/height-.5)*8).toFixed(2)+'px');
  },{passive:true});
  function reset(){mouse=null;panel.style.setProperty('--art-x','0px');panel.style.setProperty('--art-y','0px');}
  panel.addEventListener('pointerleave',reset,{passive:true});
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener?.('change',()=>{reset();refresh();});
  window.addEventListener('pagehide',stop,{once:true});
  resize();refresh();
})();
