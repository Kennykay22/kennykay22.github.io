(() => {
  const links = Array.from(document.querySelectorAll('.top nav a[href^="#"]'));
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  function mark() {
    const threshold = 160;
    const active = sections.reduce((current, section, index) =>
      section && section.getBoundingClientRect().top <= threshold ? index : current, -1);
    links.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  let pending = false;
  function refresh() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; mark(); });
  }
  addEventListener('scroll', refresh, {passive:true});
  addEventListener('resize', refresh, {passive:true});
  addEventListener('hashchange', refresh);
  mark();
})();
