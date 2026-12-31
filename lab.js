(() => {
  const section = document.querySelector('#labo');
  if (!section) return;
  const $ = id => document.getElementById(id);
  const tabs = [...section.querySelectorAll('[role="tab"]')];
  const panels = [...section.querySelectorAll('[role="tabpanel"]')];
  let active = 0;
  let playing = false, frame = 0, last = 0, position = 0, speed = 1;
  let lastChord = '', lastBeat = -1;
  const beats = [...$('lab-fret').querySelectorAll('.beat')];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function renderFret(){
    const chord = position < 4 ? 'Am' : 'C', isC = chord === 'C';
    const beat = Math.floor(position) % 4;
    if (chord !== lastChord){
      $('fret-chord').textContent = chord;
      $('fret-next').textContent = 'À suivre : ' + (isC ? 'Am' : 'C');
      $('fret-finger').setAttribute('cx',isC?'228':'161');
      $('fret-finger').setAttribute('cy',isC?'122':'74');
      $('fret-finger-label').setAttribute('x',isC?'228':'161');
      $('fret-finger-label').setAttribute('y',isC?'126':'78');
      lastChord=chord;
    }
    if (beat !== lastBeat){beats.forEach((b,i)=>b.classList.toggle('active',i===beat));lastBeat=beat;}
    $('fret-progress').value = position;
    if ($('fret-seek').valueAsNumber!==position) $('fret-seek').value = position;
  }
  function tick(now){
    if (!playing) return;
    if (last) position = (position + Math.min(now-last,100)*speed/1000)%8;
    last = now;
    renderFret();
    frame = requestAnimationFrame(tick);
  }
  function pause(){
    playing=false;
    cancelAnimationFrame(frame);
    frame=0;last=0;
    $('fret-play').textContent='▶ Jouer';
    $('fret-play').setAttribute('aria-pressed','false');
  }
  $('fret-play').addEventListener('click',()=>{
    if(playing){pause();return}
    playing=true;last=0;
    $('fret-play').textContent='Ⅱ Pause';
    $('fret-play').setAttribute('aria-pressed','true');
    frame=requestAnimationFrame(tick);
  });
  $('fret-seek').addEventListener('input',e=>{
    if (playing) pause();
    position=Math.min(7.99,e.target.valueAsNumber);
    renderFret();
  });
  $('fret-reset').addEventListener('click',()=>{pause();position=0;renderFret()});
  $('fret-speed').addEventListener('input',e=>{speed=Number(e.target.value)/100;$('fret-speed-out').textContent=e.target.value+' %'});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  renderFret();
  if (window.IntersectionObserver) new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting && playing) pause();
  }).observe($('lab-fret'));

  function select(index,focus=false){
    if(index===active||index<0||index>=tabs.length)return;
    if(active===2 && index!==2)pause();
    active=index;
    tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-selected',String(index===i));
      tab.tabIndex=index===i?0:-1;
      panels[i].hidden=index!==i;
      panels[i].classList.remove('lab-enter');
    });
    if(!reduce.matches)panels[index].classList.add('lab-enter');
    panels[index].dispatchEvent(new Event('activate'));
    $('lab-count').textContent=String(index+1).padStart(2,'0')+' / '+String(tabs.length).padStart(2,'0');
    if(focus)tabs[index].focus();
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>select(i));
    tab.addEventListener('keydown',e=>{
      const next={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
      if(next===undefined)return;e.preventDefault();select(next,true);
    });
  });
  document.querySelectorAll('[data-lab-target]').forEach(a=>a.addEventListener('click',()=>{
    const index=tabs.findIndex(t=>t.id==='lab-tab-'+a.dataset.labTarget);
    select(index);
  }));
  section.querySelector('.lab-tabs').hidden=false;

  $('orbit-role').addEventListener('change',()=>{
    $('orbit-user').textContent=$('orbit-role').value==='owner'?'42':'17';
    $('orbit-access').textContent='?';
    $('orbit-access').removeAttribute('data-status');
    $('orbit-status').textContent='En attente du test.';$('orbit-status').removeAttribute('data-status');
  });
  $('orbit-test').addEventListener('click',()=>{
    const ok=$('orbit-role').value==='owner';
    $('orbit-access').textContent=ok?'AUTORISÉ':'REFUSÉ';
    $('orbit-access').dataset.status=ok?'ok':'blocked';
    $('orbit-status').textContent=ok?'Autorisé : seul l’auteur peut modifier sa mission.':'Refusé : cet utilisateur n’est pas l’auteur.';
    $('orbit-status').dataset.status=ok?'ok':'blocked';
  });

  function radius(){
    const n=Number($('orbit-radius').value), period=Math.pow(n,1.5);
    const fmt=v=>v.toLocaleString('fr-FR',{minimumFractionDigits:1,maximumFractionDigits:2})+'×';
    const r=28*n;
    $('radius-out').textContent=fmt(n);
    $('period-out').textContent='Période relative : '+fmt(period);
    $('visual-period').textContent=fmt(period);
    $('lab-orbit-ring').setAttribute('r',String(r));
    $('lab-orbit-planet').setAttribute('cx',String(150+r));
  }
  $('orbit-radius').addEventListener('input',radius);radius();

  let ir=false;
  function light(){
    const value=Number($('rick-light').value);
    $('rick-light-out').textContent=value+' %';$('rick-ldr').textContent=value+' %';
    $('rick-ir').textContent=ir?'1':'0';
    $('rick-mode').textContent=ir?'PORTAIL':'AMBIANCE';
    $('rick-portal').style.setProperty('--portal-hue',String(ir?145:260-value*2.6));
    $('rick-portal').classList.toggle('is-active',ir);
    $('rick-toggle').setAttribute('aria-pressed',String(ir));
    $('rick-toggle').textContent=ir?'Terminer le passage':'Détecter une présence';
  }
  $('rick-light').addEventListener('input',light);
  $('rick-toggle').addEventListener('click',()=>{
    ir=!ir;light();
    $('rick-status').textContent=ir?'Mode portail · présence IR prioritaire.':'Retour au mode ambiance · capteur LDR.';
  });
  light();

  let stock=3, count=0;
  function inventory(){
    const demand=Number($('burger-qty').value);
    $('burger-qty-out').textContent=String(demand);$('burger-demand').textContent=String(demand);
    $('burger-stock').textContent=String(stock);$('burger-count').textContent=String(count);
    section.querySelectorAll('.stock-meter i').forEach((el,i)=>el.classList.toggle('depleted',i>=stock));
  }
  $('burger-qty').addEventListener('input',inventory);
  $('burger-submit').addEventListener('click',()=>{
    const demand=Number($('burger-qty').value);
    if(stock>=demand){stock-=demand;count++;$('burger-status').textContent='Validé : '+stock+' portion(s) restante(s).';$('burger-status').dataset.status='ok'}
    else {$('burger-status').textContent='Refusé : quantité insuffisante. Le stock reste inchangé.';$('burger-status').dataset.status='blocked'}
    inventory();
  });
  $('burger-reset').addEventListener('click',()=>{
    stock=3;count=0;$('burger-qty').value='2';$('burger-status').textContent='Stock initial : 3 portions.';$('burger-status').removeAttribute('data-status');inventory()
  });
  inventory();
})();

(() => {
  const select=document.getElementById('jarvis-state');
  if(!select)return;
  const $=id=>document.getElementById(id);
  const demo=document.querySelector('.jarvis-demo'), panel=$('lab-jarvis');
  const particles=[...$('jarvis-points').querySelectorAll('circle')];
  const levels=[...panel.querySelectorAll('[data-memory]')], views=[...panel.querySelectorAll('[data-jarvis-view]')];
  const range=$('jarvis-memory'), status=$('jarvis-status'), mode=$('jarvis-mode');
  const ns='http://www.w3.org/2000/svg';
  const categories=['Projet','Objectif','Compétence','Décision','Tâche'];
  const states={idle:['VEILLE','Veille : signature du réseau.'],listening:['ÉCOUTE','Écoute simulée : convergence des filaments.'],thinking:['RÉFLEXION','Réflexion simulée : expansion des branches.'],speaking:['RÉPONSE','Réponse simulée : mouvement ondulatoire.'],working:['TRAITEMENT','Traitement simulé : flux directionnel.'],error:['ERREUR','Erreur simulée : contraction du noyau.']};
  let view='core', recalled=-1, graph=[];
  const setSvg=(tag,attrs,cls)=>{
    const el=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
    if(cls)el.setAttribute('class',cls);
    return el;
  };
  function makeGraph(n){
    // Deterministic synthetic nodes: adding a record never moves existing ones.
    return Array.from({length:n},(_,i)=>{
      const group=i%5, depth=Math.floor(i/5), a=group*2*Math.PI/5-Math.PI/2;
      const baseX=155+Math.cos(a)*92, baseY=100+Math.sin(a)*58;
      if(depth===0)return {x:baseX,y:baseY,parent:-1,group};
      const spin=depth*2.39996323+group*.29, r=8+Math.sqrt(depth)*6;
      return {x:baseX+Math.cos(spin)*r,y:baseY+Math.sin(spin)*r*.78,parent:depth>4?i-5:group,group};
    });
  }
  function drawGraph(){
    const n=graph.length, edges=$('jarvis-edges'), stars=$('jarvis-stars');
    const fragEdges=document.createDocumentFragment(), fragStars=document.createDocumentFragment();
    fragStars.append(setSvg('circle',{cx:155,cy:100,r:n?2.5:3.5},'atlas-origin'));
    graph.forEach((g,i)=>{
      const parent=g.parent===-1?{x:155,y:100}:graph[g.parent];
      const active=i===recalled;
      fragEdges.append(setSvg('line',{x1:parent.x,y1:parent.y,x2:g.x,y2:g.y},active?'atlas-link is-recalled':'atlas-link'));
      const node=setSvg('circle',{cx:g.x,cy:g.y,r:i<5?2.8:active?3:1.55},active?'atlas-node is-recalled':'atlas-node');
      fragStars.append(node);
    });
    edges.replaceChildren(fragEdges);stars.replaceChildren(fragStars);
  }
  function render(){
    const n=Number(range.value), state=select.value;
    if(!Object.hasOwn(states,state))return;
    if(recalled>=n)recalled=-1;
    graph=makeGraph(n);
    demo.dataset.state=state;demo.dataset.view=view;
    $('jarvis-kicker').textContent=(view==='core'?'NEURAL CORE':'NEURAL ATLAS')+' · SIMULATION';
    mode.textContent=view==='core'?states[state][0]:'ATLAS';
    $('jarvis-memory-out').textContent=n;
    $('jarvis-stats').textContent=n+' / '+n;
    $('jarvis-source').textContent=recalled<0?'—':categories[graph[recalled].group]+' '+(recalled+1);
    $('jarvis-recall').disabled=n===0;
    select.disabled=view==='atlas';
    levels.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.memory)===n)));
    views.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.jarvisView===view)));
    const source=recalled<0?'':' Source fictive rappelée : '+categories[graph[recalled].group]+' '+(recalled+1)+'.';
    status.textContent=(view==='atlas'?(n?n+' souvenirs fictifs, '+n+' liens illustratifs.':'Atlas vide : un seul point d’origine.'):(n?states[state][1]+' '+n+' souvenirs fictifs modulent la structure.':'Origine : aucun souvenir enregistré. '+states[state][1]))+source;
    if(view==="atlas") drawGraph();
    particles.forEach((point,i)=>{
      const a=i*2.39996323,r=Math.sqrt((i+.5)/particles.length);
      const growth=n/100, groups=Math.min(n,5), lobe=1+growth*.3*Math.sin(a*(groups||1)+r*7);
      let x=Math.cos(a)*r*(76+13*Math.sin(3*a))*lobe,y=Math.sin(a)*r*(57+12*Math.cos(2*a))*(1+growth*.28*Math.cos(a*4+r*5));
      if(state==='listening'){x*=.57;y*=.77;}
      if(state==='thinking'){x=((i%15)-7)*12+(Math.floor(i/15)%2)*6;y=(Math.floor(i/15)-4.5)*12+growth*9*Math.sin(a*4);}
      if(state==='speaking'){x*=1.28;y*=.86;y+=13*Math.sin(x/22);}
      if(state==='working'){x=(i/(particles.length-1)-.5)*214;y=32*Math.sin(x/31)+(i%5-2)*7;}
      if(state==='error'){x*=.39;y*=.39;}
      if(view==='atlas'){
        const g=graph.length?graph[i%graph.length]:{x:155,y:100,parent:-1};
        const p=g.parent===-1?{x:155,y:100}:graph[g.parent];
        const k=graph.length?(Math.floor(i/graph.length)%7+1)/8:0;
        x=p.x+(g.x-p.x)*k-155;y=p.y+(g.y-p.y)*k-100;
      }
      point.style.transform='translate('+(155+x).toFixed(2)+'px,'+(100+y).toFixed(2)+'px)';
    });
  }
  let scheduled=0;
  range.addEventListener('input',()=>{
    recalled=-1;
    if(!scheduled) scheduled=requestAnimationFrame(()=>{scheduled=0;render()});
  });
  select.addEventListener('change',render);
  levels.forEach(b=>b.addEventListener('click',()=>{range.value=b.dataset.memory;recalled=-1;render()}));
  views.forEach(b=>b.addEventListener('click',()=>{view=b.dataset.jarvisView;render()}));
  $('jarvis-recall').addEventListener('click',()=>{const n=Number(range.value);if(!n)return;recalled=(recalled+1+n)%n;view='atlas';render()});
  panel.addEventListener('activate',render,{once:true});
})();
