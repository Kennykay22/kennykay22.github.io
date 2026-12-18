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

(() => {
  const steps = [
    ['Twig · Formulaire', 'Saisir une mission', 'Un membre renseigne la destination, l’objectif, la durée et l’équipage de sa mission.', 'destination', 'Mars'],
    ['Symfony · Permissions', 'Vérifier qui peut modifier', 'Un autre membre peut consulter la mission, mais seul son auteur peut la modifier ou la supprimer.', 'action · modifier', 'Auteur uniquement'],
    ['Doctrine · MariaDB', 'Enregistrer la mission', 'Doctrine relie la mission à son auteur. MariaDB conserve les comptes, les missions et les commentaires.', 'relation', 'Mission → Auteur'],
  ];
  const fields = ['tech','title','desc','label','value'].map(name => document.getElementById('step-' + name));
  const buttons = Array.from(document.querySelectorAll('.pipeline [data-step]'));
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      buttons.forEach((other, i) => other.setAttribute('aria-pressed', String(i === index)));
      fields.forEach((field, i) => { field.textContent = steps[index][i]; });
    });
  });
})();
