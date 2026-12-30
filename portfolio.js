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
  const notes = ["Exemple fictif","Explorateur interactif","Exercice de démonstration","Schéma de fonctionnement","Exemple fictif","Projet en développement"];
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
    [["Audio · Timeline","Repérer l’accord actif","Le temps de lecture sélectionne l’accord courant et prépare le suivant dans une timeline de repères.","exercice","Am → C"],["Canvas 2D · Tablature","Synchroniser l’affichage","La tablature, le doigté et le guitariste lisent la même horloge : déplacer la lecture met à jour chaque vue.","source de temps","audio.currentTime"],["Lecture · Boucle","Répéter un passage","Le réglage de vitesse et la boucle permettent de travailler une transition sans recommencer tout le morceau.","exercice lent","50 % · boucle"]],
    [["ESP8266 · Entrées","Observer l’environnement","Une photorésistance mesure la lumière ambiante ; un capteur infrarouge détecte une présence.","entrées","LDR + IR"],["C++ · Filtrage","Stabiliser les signaux","Le lissage exponentiel limite les sauts de luminosité et l’anti-rebond évite les déclenchements parasites.","anti-rebond","200 ms"],["PWM · Séquence","Animer le portail","La détection déclenche le buzzer, un fondu et un effet de respiration avant le retour au mode ambiance.","cycle","Ambiance → Portail"]],
    [["DOM · Formulaire","Ajouter un ingrédient","Le formulaire vérifie le nom et une quantité positive avant d’ajouter l’ingrédient aux choix disponibles.","ingrédient","Cheddar × 3"],["JavaScript · Validation","Contrôler la quantité","Avant de créer un burger, le code compte les occurrences de chaque ingrédient personnalisé et vérifie que le stock suffit.","demande","2 ≤ 3"],["LocalStorage · JSON","Déduire et sauvegarder","Une fois le burger créé, les quantités utilisées sont déduites ; le stock des ingrédients est sauvegardé dans le navigateur.","stock restant","Cheddar × 1"]],
    [["whisper.cpp · Ollama · Windows Speech","Dialoguer sans API cloud","La voix et le texte alimentent un modèle Qwen local. Les états du noyau suivent la transcription, la génération et la restitution vocale.","contexte configuré","8 192 tokens"],["SQLite · Rappel lexical","Retrouver un souvenir choisi","Chaque souvenir est validé, associé à un projet et relié explicitement. Les sources réellement envoyées au modèle sont inspectables.","exemple fictif","Projet → décision"],["Three.js · WebGL","Replier le graphe dans le Core","Les relations et groupes du graphe modulent les bandes de filaments. Le Core retrouve une signature stable à la réouverture de la base.","mémoire","Atlas → Core"]],
  ];
  let active = 0;
  function show(index, moveFocus = false) {
    if (index === active || index < 0 || index >= tabs.length) return;
    if (moveFocus || panels[active].contains(document.activeElement)) tabs[index].focus();
    active = index;
    notebook.dataset.project = String(index);
    notebook.style.setProperty('--project-offset', `${-100 * index}%`);
    notebook.querySelector('#bench-figure').textContent = String(index + 1).padStart(2, '0') + ' / ' + String(tabs.length).padStart(2, '0');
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
      const keys = {ArrowLeft: (i + tabs.length - 1) % tabs.length, ArrowRight: (i + 1) % tabs.length, Home: 0, End: tabs.length - 1};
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
    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.4) show(active + (dx < 0 ? 1 : -1));
  }, {passive:true});
  notebook.querySelector('.bench-switch').hidden = false;
})();

;document.querySelectorAll('.art-switch').forEach(button=>{
 const panel=button.closest('.project-art'), technical=panel.querySelector('.technical-art'), art=panel.querySelector('.concept-art'), label=panel.querySelector('.art-label');
 button.addEventListener('click',()=>{
   const show=button.getAttribute('aria-pressed')!=='true';
   button.setAttribute('aria-pressed',String(show)); technical.hidden=!show; art.hidden=show;
   label.textContent=show?'Schéma technique':'Illustration conceptuelle · IA';
   button.textContent=show?'Illustration ↗':'Schéma ↗';
 });
});
