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
  $('fret-reset').addEventListener('click',()=>{pause();position=0;renderFret()});
  $('fret-speed').addEventListener('input',e=>{speed=Number(e.target.value)/100;$('fret-speed-out').textContent=e.target.value+' %'});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  renderFret();

  function select(index,focus=false){
    if(index<0||index>=tabs.length)return;
    if(active===2 && index!==2)pause();
    active=index;
    tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-selected',String(index===i));
      tab.tabIndex=index===i?0:-1;
      panels[i].hidden=index!==i;
      panels[i].classList.remove('lab-enter');
    });
    if(!reduce.matches)panels[index].classList.add('lab-enter');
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
