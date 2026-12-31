(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const progress = document.querySelector('.scroll-progress');
  const ease = 'cubic-bezier(.2,.8,.2,1)';
  root.classList.add('motion-enabled');
  let frame = 0;
  function refresh() {
    if (frame || reduced.matches) return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      const max = root.scrollHeight-innerHeight;
      progress.style.transform = 'scaleX('+ Math.min(1,Math.max(0,scrollY/(max || 1))) +')';
    });
  }
  addEventListener('scroll',refresh,{passive:true});
  if (window.ResizeObserver) new ResizeObserver(refresh).observe(document.body);
  refresh();

  // Play on arrival without hiding content from anchor navigation or search.
  if (window.IntersectionObserver) {
    const observer = new IntersectionObserver(entries=>{
      for (const {target,isIntersecting} of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (!reduced.matches) target.classList.add('entered');
      }
    },{threshold:0.03});
    document.querySelectorAll('.profile-heading,.story-row,.section-head,.project,.extra-card,.contact-card,.workbench').forEach(el=>observer.observe(el));
  }

  function play(el,frames,duration,delay=0) {
    if (!el.animate || reduced.matches) return;
    return el.animate(frames,{duration,delay,easing:ease,fill:'backwards'});
  }
  document.querySelectorAll('[data-step]').forEach(step=>{
    step.addEventListener('click',()=>{
      const card=step.closest('.bench-main').querySelector('.bench-result');
      play(card,[{transform:'translateY(7px)',opacity:.55},{transform:'none',opacity:1}],290);
      play(card.querySelector('.data-sample'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],370);
    });
  });

  document.querySelectorAll('.art-switch').forEach(button=>{
    const panel=button.closest('.project-art');
    const technical=panel.querySelector('.technical-art');
    const art=panel.querySelector('.concept-art');
    const label=panel.querySelector('.art-label');
    let transition;
    button.addEventListener('click',()=>{
      transition?.cancel();
      const diagram=button.getAttribute('aria-pressed')!=='true';
      button.setAttribute('aria-pressed',String(diagram));
      label.textContent=diagram?'Schéma technique':'Illustration conceptuelle · IA';
      button.textContent=diagram?'Illustration ↗':'Schéma ↗';
      const [incoming,outgoing]=diagram?[technical,art]:[art,technical];
      incoming.hidden=false;
      incoming.style.zIndex=1;
      outgoing.style.zIndex=0;
      outgoing.setAttribute('aria-hidden','true');
      incoming.removeAttribute('aria-hidden');
      transition=play(incoming,[
        {clipPath:diagram?'inset(0 100% 0 0)':'inset(0 0 0 100%)'},
        {clipPath:'inset(0)'}
      ],420);
      if (transition) transition.onfinish=()=>{outgoing.hidden=true};
      else outgoing.hidden=true;
      if (diagram) {
        const shapes=technical.querySelectorAll('svg > g,svg > path,svg > rect,svg > circle');
        Array.from(shapes).slice(0,12).forEach((el,i)=>{
          play(el,[{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],350,75+i*24);
        });
      }
    });
  });

  // Keep the native summary keyboard action, with reversible height interpolation.
  document.querySelectorAll('.case-study').forEach(details=>{
    const summary=details.querySelector('summary');
    const content=details.querySelector('.case-inner');
    let tween;
    summary.addEventListener('click',event=>{
      if (reduced.matches || !details.animate) return;
      event.preventDefault();
      const opening=tween ? details.dataset.action!=='opening' : !details.open;
      const from=details.getBoundingClientRect().height;
      tween?.cancel();
      details.dataset.action=opening?'opening':'closing';
      details.open=true;
      content.inert=!opening;
      const to=opening ? details.offsetHeight : summary.offsetHeight+1;
      tween=play(details,[{height:from+'px'},{height:to+'px'}],opening?440:300);
      tween.onfinish=()=>{
        details.open=opening;
        content.inert=false;
        delete details.dataset.action;
        tween=null;
      };
    });
  });
  reduced.addEventListener('change',()=>{
    if (reduced.matches) {
      document.getAnimations().filter(a=>a.timeline===document.timeline && !a.animationName && a.playState==='running').forEach(a=>a.finish());
    } else refresh();
  });

  const copy=document.querySelector('.copy-mail');
  if (navigator.clipboard?.writeText) {
    copy.hidden=false;
    let timer;
    copy.onclick=async()=>{
      try {
        await navigator.clipboard.writeText(document.querySelector('.contact-email').href.slice(7));
        copy.textContent='Adresse copiée ✓';
      } catch {
        copy.textContent='Sélectionnez l’adresse pour la copier';
      }
      clearTimeout(timer);
      timer=setTimeout(()=>{copy.textContent='Copier l’adresse'},2600);
    };
  }
})();

// Repeat the sculpture's section lines in a flat drawing at the end of the page.
const wave=document.querySelector('.wave');
for (let i=0;i<36;i++) {
  const curve=document.createElementNS('http://www.w3.org/2000/svg','path');
  const u=i/35;
  curve.setAttribute('d','M0 '+(126-94*u)+' C125 '+(-162+405*u)+' 305 '+(330-491*u)+' 480 '+(33+72*u));
  curve.setAttribute('pathLength','1');
  curve.style.setProperty('--wait',i*11+'ms');
  wave.append(curve);
}
