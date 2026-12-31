/* Six closed space curves. Their normal sections are rendered back to front. */
(() => {
  const canvas = document.querySelector('#sculpture');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI,hypot,atan2,abs}=Math;
  const tau=2*PI;
  const caption=document.querySelector('.forms span');
  const rail=[...document.querySelectorAll('.form-rail i')];
  const names=['Trèfle','Infini','Rosace','Orbite','Entrelacs','Étoile'];
  const curves=[
    t=>[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.2*sin(3*t)],
    t=>[3.15*cos(t),1.65*sin(2*t),1.2*sin(t)],
    t=>[(2.15+.68*cos(4*t))*cos(t),(2.15+.68*cos(4*t))*sin(t),1.38*sin(4*t)],
    t=>[3.1*cos(t),1.75*sin(t)+.52*cos(2*t),1.3*sin(2*t+.45)],
    t=>[2.62*sin(3*t+.52),2.24*sin(2*t),1.1*cos(5*t)],
    t=>[(2.38+.63*cos(5*t))*cos(t),(2.38+.63*cos(5*t))*sin(t),.92*sin(5*t)]
  ];
  const count=248;
  const samples=curves.map(fn=>Array.from({length:count},(_,i)=>fn(i*tau/count)));
  const shape=samples[0].map(point=>point.slice());
  const playback=document.querySelector('.playback');
  let current=0, source=null, elapsed=0, timer=0, auto=true, manual=false;
  const hold=2000, duration=2250;

  function label(index){
    caption.textContent='0'+(index+1)+' / 06 · '+names[index];
    rail.forEach((bar,i)=>bar.classList.toggle('active',i===index));
  }

  // Start at the current geometry, even if a button interrupts a morph.
  function change(direction,byHand=true){
    clearTimeout(timer);
    timer=0;
    source=shape.map(p=>p.slice());
    current=(current+direction+names.length)%names.length;
    elapsed=0;
    manual=byHand;
    last=0;
    if(byHand)label(current);
    queue();
  }

  function sample(t){
    const mix=t*t*t*(10+t*(-15+6*t));
    const dest=samples[current];
    for(let i=0;i<count;i++){
      for(let k=0;k<3;k++)shape[i][k]=source[i][k]+(dest[i][k]-source[i][k])*mix;
    }
    twist=.12*sin(PI*mix);
    if(t>=.5&&!rail[current].classList.contains('active'))label(current);
    if(t===1){source=null;manual=false;twist=0}
  }
  let width,height,dpr,frame=0,last=0,visible=true;
  let ax=0,ay=0,targetX=0,targetY=0,turn=0,start=null;
  const began=performance.now();
  let intro=reduced.matches?1:0,twist=0;

  function draw(){
    const a=ay+.1, b=ax-.22+(1-intro)**3*1.1;
    const c=.13+twist;
    const points=shape.map(([x,y,z],i)=>{
      const u=x*cos(b)-z*sin(b), w=x*sin(b)+z*cos(b);
      const v=y*cos(a)-w*sin(a);
      return {x:u*cos(c)-v*sin(c),y:v*cos(c)+u*sin(c),z:y*sin(a)+w*cos(a),i};
    });
    let x0=10,x1=-10,y0=10,y1=-10;
    for(const p of points){
      const prev=points[(p.i+count-1)%count],next=points[(p.i+1)%count];
      const dx=next.x-prev.x,dy=next.y-prev.y,dz=next.z-prev.z;
      const len=hypot(dx,dy,dz)||1;
      p.tilt=atan2(dy,dx);
      // A little thickness keeps the core connected at the edge-on angle.
      p.aspect=Math.max(.074,abs(dz)/len);
      p.r=(.71+.12*sin(p.i*tau*3/count+.6))*(.45+.55*(1-(1-intro)**3));
      const rx=p.r*Math.sqrt(Math.max(0,1-(dx/len)**2));
      const ry=p.r*Math.sqrt(Math.max(0,1-(dy/len)**2));
      x0=Math.min(x0,p.x-rx);x1=Math.max(x1,p.x+rx);
      y0=Math.min(y0,p.y-ry);y1=Math.max(y1,p.y+ry);
    }
    const scale=Math.min(width*.95/(x1-x0),height*.89/(y1-y0));
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    ctx.save();ctx.translate(width/2,height*.93);ctx.scale(width*.41,height*.047);
    const shadow=ctx.createRadialGradient(0,0,0,0,0,1);
    shadow.addColorStop(0,'#39170232');shadow.addColorStop(1,'#39170200');
    ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();
    points.sort((p,q)=>p.z-q.z);
    for(const p of points){
      const x=width*.5+scale*(p.x-(x0+x1)/2);
      const y=height*.461+scale*(p.y-(y0+y1)/2);
      const r=p.r*scale;
      const t=p.i/count;
      const red=t<.30||t>.94;
      const light= .73+p.z*.15;
      const tone=(v)=>Math.max(0,Math.min(255,Math.round(v*light)));
      const rgb=(r,g,b)=>'rgb('+tone(r)+','+tone(g)+','+tone(b)+')';
      const material=ctx.createLinearGradient(x-r*.48,y-r*.88,x+r*.48,y+r*.88);
      material.addColorStop(0,red?rgb(255,132,74):rgb(202,198,181));
      material.addColorStop(.24,red?rgb(237,70,26):rgb(83,83,76));
      material.addColorStop(.60,red?rgb(151,38,10):rgb(26,26,24));
      material.addColorStop(1,red?rgb(83,19,6):rgb(8,9,8));
      ctx.beginPath();ctx.ellipse(x,y,r*p.aspect,r,p.tilt,0,tau);
      ctx.fillStyle=material;ctx.fill();
      ctx.strokeStyle=red?rgb(255,155,95):rgb(230,225,206);
      ctx.lineWidth=Math.max(.65,width/660);ctx.stroke();
    }
  }

  function tick(now){
    frame=0;
    if(!visible||document.hidden)return;
    const dt=Math.min(40,last?now-last:16);last=now;
    const ease=reduced.matches?1:1-Math.exp(-dt/105);
    ax+=(targetX-ax)*ease;ay+=(targetY-ay)*ease;
    intro=reduced.matches?1:Math.max(intro,Math.min(1,(now-began)/850));
    if(source && (manual||auto||reduced.matches)){
      elapsed+=dt;
      sample(reduced.matches?1:Math.min(1,elapsed/(manual?800:duration)));
    }
    draw();
    if(intro<1||(source&&(manual||auto))||abs(targetX-ax)+abs(targetY-ay)>.001)queue();
    else { last=0; schedule(); }
  }
  function queue(){
    if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  // No drawing loop during holds, when paused or outside the viewport.
  function schedule(){
    if(auto&&!reduced.matches&&visible&&!document.hidden&&!source&&!timer&&!start){
      timer=setTimeout(()=>change(1,false),hold);
    }
  }
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    if(!width||!height)return;
    dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);queue();
  }
  playback.onclick=()=>{
    auto=!auto;
    clearTimeout(timer);
    timer=0;
    last=0;
    const hint=auto?'Mettre en pause':'Reprendre l’animation';
    playback.setAttribute('aria-label',hint);
    playback.title=hint;
    playback.querySelector('path').setAttribute('d',auto?'M3 2h3v12H3zm7 0h3v12h-3z':'M3 1l11 7-11 7z');
    queue();
  };
  document.querySelectorAll('.forms button[data-dir]').forEach(button=>button.onclick=()=>change(Number(button.dataset.dir)));
  canvas.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();
      if(!e.repeat)change(1);
    }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      turn+=e.key==='ArrowLeft'?-.32:.32;
      targetX=turn;queue();
    }
  };
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return;
    clearTimeout(timer);timer=0;
    start={x:e.clientX,y:e.clientY,angle:turn};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!e.isPrimary)return;
    if(start){
      turn=start.angle+(e.clientX-start.x)*tau/width;
      targetX=turn;targetY=(e.clientY-start.y)*PI/height;
    }else if(!reduced.matches && e.pointerType!=='touch'){
      targetX=turn+(e.offsetX/width-.5)*.8;
      targetY=(e.offsetY/height-.5)*.65;
    }else return;
    queue();
  };
  canvas.onpointerup=e=>{
    if(start&&hypot(e.clientX-start.x,e.clientY-start.y)<5)change(1);
    start=null;queue();
  };
  canvas.onpointercancel=()=>{start=null;targetY=0;queue()};
  canvas.onpointerleave=()=>{if(!start){targetX=turn;targetY=0;queue()}};
  function refresh(){
    clearTimeout(timer);timer=0;last=0;
    if(!visible||document.hidden){
      cancelAnimationFrame(frame);frame=0;
    }else queue();
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    refresh();
  }).observe(canvas);
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener('change',refresh);
  label(0);
  resize();
})();
