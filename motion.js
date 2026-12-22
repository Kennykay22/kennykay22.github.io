(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !('IntersectionObserver' in window)) return;
  const root = document.documentElement;
  const progress = document.querySelector('.scroll-progress');
  const revealItems = Array.from(document.querySelectorAll(
    '.profile-heading, .story-row, .skill-panel, .education, .section-head, .project, .details article, .extra-card'
  ));
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({target,isIntersecting}) => {
      if (!isIntersecting) return;
      target.classList.add('is-revealed');
      observer.unobserve(target);
    });
  }, {rootMargin:'0px 0px 36px 0px', threshold:0});
  revealItems.forEach((item, index) => {
    item.dataset.reveal = '';
    if (item.matches('.details article')) item.style.setProperty('--reveal-delay', `${Array.from(item.parentElement.children).indexOf(item)*90}ms`);
    // Content already in view stays available immediately, including restored scroll positions.
    const rect = item.getBoundingClientRect();
    if (rect.top <= innerHeight && rect.bottom >= 0) item.classList.add('is-revealed');
    else observer.observe(item);
  });
  root.classList.add('motion-enabled');
  document.addEventListener('focusin', e => {
    const item = e.target.closest('[data-reveal]');
    if (item) { item.classList.add('is-revealed'); observer.unobserve(item); }
  });
  let frame = 0;
  function updateProgress() {
    frame = 0;
    const max = root.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0})`;
  }
  function queueProgress() {
    if (!frame) frame = requestAnimationFrame(updateProgress);
  }
  addEventListener('scroll', queueProgress, {passive:true});
  addEventListener('resize', queueProgress, {passive:true});
  updateProgress();
  const notebook = document.querySelector('.workbench');
  let activeAnimation;
  notebook?.addEventListener('click', event => {
    const step = event.target.closest('[data-step]');
    if (!step || reduced.matches) return;
    const panel = step.closest('[role="tabpanel"]');
    const card = panel?.querySelector('.bench-result');
    const data = panel?.querySelector('.data-sample');
    if (!card || typeof card.animate !== 'function') return;
    activeAnimation?.cancel();
    activeAnimation = card.animate(
      [{opacity:.62,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],
      {duration:280,easing:'cubic-bezier(.22,1,.36,1)'}
    );
    if (data) data.animate([{opacity:.3,transform:'translateX(-6px)'},{opacity:1,transform:'translateX(0)'}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'});
  });
  reduced.addEventListener?.('change', e => {
    if (!e.matches) return;
    activeAnimation?.cancel();
    revealItems.forEach(item => {item.classList.add('is-revealed');observer.unobserve(item);});
    root.classList.remove('motion-enabled');
  });
})();
