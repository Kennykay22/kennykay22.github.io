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
  const notebook = document.querySelector('.workbench');
  if (!notebook) return;
  const tabs = Array.from(notebook.querySelectorAll('[role="tab"]'));
  const panels = Array.from(notebook.querySelectorAll('[role="tabpanel"]'));
  const notes = ['Exemple fictif', 'Explorateur interactif'];
  const steps = [
    [
      ['Twig · Formulaire', 'Saisir une mission', 'Un membre renseigne la destination, l’objectif, la durée et l’équipage de sa mission.', 'destination', 'Mars'],
      ['Symfony · Permissions', 'Vérifier qui peut modifier', 'Un autre membre peut consulter la mission, mais seul son auteur peut la modifier ou la supprimer.', 'action · modifier', 'Auteur uniquement'],
      ['Doctrine · MariaDB', 'Enregistrer la mission', 'Doctrine relie la mission à son auteur. MariaDB conserve les comptes, les missions et les commentaires.', 'relation', 'Mission → Auteur'],
    ],
    [
      ['Carte · Orbites', 'Se repérer dans le système solaire', 'La carte montre les orbites pour situer les planètes autour du Soleil.', 'Repère central', 'Soleil'],
      ['Sélection · Fiche planète', 'Passer de la carte aux données', 'Sélectionner une planète permet de consulter ses données, comme sa distance au Soleil et sa température.', 'Exemple', 'Mars → fiche planète'],
      ['Données · Comparaison', 'Comparer deux planètes', 'La vue de comparaison met les distances et les températures côte à côte sur des critères communs.', 'Exemple', 'Terre ↔ Mars'],
    ],
  ];
  let active = 0;
  function show(index, moveFocus = false) {
    if (index === active) return;
    if (moveFocus || panels[active].contains(document.activeElement)) tabs[index].focus();
    active = index;
    notebook.dataset.project = String(index);
    notebook.querySelector('#bench-figure').textContent = '0' + (index + 1) + ' / 02';
    notebook.querySelector('#bench-note').textContent = notes[index];
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].inert = i !== index;
    });
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => show(i));
    tab.addEventListener('keydown', event => {
      const keys = {ArrowLeft: 1 - i, ArrowRight: 1 - i, Home: 0, End: 1};
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      show(keys[event.key], true);
    });
  });
  panels.forEach((panel, i) => {
    const fields = ['tech','title','desc','label','value'].map(name => panel.querySelector('[data-field="' + name + '"]'));
    const controls = Array.from(panel.querySelectorAll('[data-step]'));
    controls.forEach((control, j) => {
      control.addEventListener('click', () => {
        if (control.getAttribute('aria-pressed') === 'true') return;
        controls.forEach((other, k) => other.setAttribute('aria-pressed', String(j === k)));
        fields.forEach((field, k) => { field.textContent = steps[i][j][k]; });
      });
    });
  });
  const viewport = notebook.querySelector('.bench-viewport');
  let start;
  viewport.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary || event.target.closest('button')) return;
    start = {id:event.pointerId,x:event.clientX,y:event.clientY};
  }, {passive:true});
  viewport.addEventListener('pointercancel', () => { start = undefined; }, {passive:true});
  viewport.addEventListener('pointerup', event => {
    if (!start || event.pointerId !== start.id) return;
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    start = undefined;
    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.4) show(dx < 0 ? 1 : 0);
  }, {passive:true});
  notebook.querySelector('.bench-switch').hidden = false;
})();
