(() => {
  const p=$('rail'), presets=[...document.querySelectorAll('.preset')],motion=matchMedia('(prefers-reduced-motion: reduce)');
  let current=0,lang=0,sound=false,pointer=null,lastPosition=-1,swipe=null;
  const t=(en,tr)=>lang?tr:en;
  const dial=[.125,.375,.625,.875,.75];
  const stations=[0,1,2,hiddenStation,3];
  function adjacent(direction,all=false){
    if(!all && current===hiddenStation)return direction<0?2:3;
    const order=all?stations:[0,1,2,3];
    return order[(order.indexOf(current)+direction+order.length)%order.length];
  }
  const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit'});
  function updateTime(){
    const local=clock.format(new Date());
    if(local!==$('local').textContent){
      $('local').textContent=local;
      cityMotion.clock(...local.split(':').map(Number));
    }
  }
  updateTime();setInterval(updateTime,5000);
  function audioState(){
    const label=sound?t('Sound on','Ses açık'):t('Sound off','Ses kapalı');
    $('sound').setAttribute('aria-label',label);
    $('sound').querySelector('span').textContent=label;
    $('sound').setAttribute('aria-pressed',sound);
    $('volume').hidden=!sound;$('volume').setAttribute('aria-label',t('Volume','Ses düzeyi'));
    if(current===hiddenStation){
      $('read').firstElementChild.textContent=sound?t('Replay 06 in Morse','06’yı tekrar dinle'):stationData[current].cta[lang];
    }
  }
  function toggleSound(){
    if(sound){radioSound.disable();sound=false}
    else {
      sound=radioSound.enable(current);
      if(current===hiddenStation)cityMotion.morse();
    }
    audioState()
  }
  $('sound').onclick=toggleSound;
  // A quarter to begin with, then wherever it was left.
  const volume=$('volume');
  function setVolume(){
    volume.style.setProperty('--at',volume.value+'%');volume.setAttribute('aria-valuetext',volume.value+'%');
    radioSound.setVolume(volume.value/100)
  }
  try{const kept=localStorage.getItem('doruk-fm-volume');if(/^\d{1,3}$/.test(kept))volume.value=kept}catch{}
  volume.oninput=()=>{setVolume();try{localStorage.setItem('doruk-fm-volume',volume.value)}catch{}};
  setVolume();
  function draw(animated=true){
    const s=stationData[current];
    document.documentElement.lang=t('en','tr');
    document.body.dataset.i=current;
    cityMotion.scene(current);
    reader.setLanguage(lang);
    if(current!==0)desk.close(false);
    desk.setLanguage(lang);
    $('lang').textContent=t('TR','EN');$('lang').setAttribute('aria-label',t('Türkçe','English'));
    $('freq').textContent=freqs[current]+' MHz';
    $('headline').textContent=s.title[lang];
    $('intro').textContent=s.intro[lang];
    $('read').firstElementChild.textContent=s.cta[lang];
    if(current===hiddenStation)$('read').removeAttribute('aria-expanded');
    else $('read').setAttribute('aria-expanded',reader.isOpen());
    presets.forEach((b,i)=>{
      b.setAttribute('aria-pressed',i===current);
      b.lastElementChild.textContent=stationData[i].label[lang]
    });
    p.setAttribute('aria-label',t('Tune to a station','Frekansı değiştir'));
    p.setAttribute('aria-valuetext',freqs[current]+' MHz · '+s.label[lang]);p.setAttribute('aria-valuenow',stations.indexOf(current));
    audioState();
    if(animated&&!motion.matches){
      $('story').getAnimations().forEach(a=>a.cancel());
      $('story').animate([{opacity:.18,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:210,easing:'ease-out'})
    }
  }
  function needle(f){$('needle').style.left=(f*100)+'%'}
  function receive(n){
    cityMotion.transmit();
    cityMotion.afterHours(n===3||n===hiddenStation);
    if(n===hiddenStation)cityMotion.morse();
    radioSound.tune(n);
  }
  function selectStation(n,quiet=false){
    if(n!==current){
      current=n;
      if(!quiet)receive(n);
      draw(!quiet);
      if(window.scrollY>1)window.scrollTo(0,0)
    }
    if(pointer==null)needle(dial[n])
  }
  const stationPages=['about','projects','publication','after-hours'];
  function tune(n){
    desk.close(false);
    if(reader.isOpen()){
      if(n!==hiddenStation){
        reader.open(stationPages[n]);
        return;
      }
      reader.close(false);
    }
    selectStation(n);
  }
  $('lang').onclick=()=>{lang=1-lang;draw(false)};
  $('wordmark').onclick=()=>{desk.close(false);if(reader.isOpen())reader.close(false);selectStation(0)};
  $('read').onclick=()=>{
    if(current===hiddenStation){
      if(sound){cityMotion.morse();radioSound.tune(current)}
      else toggleSound();
      return;
    }
    reader.open(stationPages[current]);
  };
  presets.forEach((b,i)=>b.onclick=()=>tune(i));
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||pointer!==null)return;
    if(document.querySelector('dialog[open]')||e.target.closest?.('input,textarea,select,[contenteditable=true]'))return;
    if(desk.isOpen()&&!e.target.closest?.('footer'))return;
    if(reader.isOpen()&&e.target.closest?.('#reader')&&!/^([1-4]|ArrowLeft|ArrowRight)$/.test(e.key))return;
    let d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
    if(document.activeElement===p){if(e.key==='ArrowUp')d=1;if(e.key==='ArrowDown')d=-1}
    let n=d?adjacent(d,document.activeElement===p):/^[1-4]$/.test(e.key)?+e.key-1:e.key==='Home'?0:e.key==='End'?3:null;
    if(n!=null){
      e.preventDefault();
      if(presets[n]&&document.activeElement.classList.contains('preset'))presets[n].focus({preventScroll:true});
      tune(n)
    }
  });
  // The four printed presets keep their positions. A narrow spot on the
  // long tick halfway between Research and After hours picks up 100.6.
  let beforeDrag=0;
  function slide(e){
    const r=p.getBoundingClientRect(),x=Math.max(0,Math.min(.999999,(e.clientX-r.left)/r.width));
    const secret=Math.abs(x-dial[hiddenStation])<=Math.max(.012,11/r.width);
    const n=secret?hiddenStation:Math.floor(x*4);
    needle(x);
    if(Math.abs(lastPosition-x)>.019){radioSound.step();lastPosition=x}
    if(n!==current)selectStation(n,true);
    let band=0;
    while(band<stations.length-2 && x>dial[stations[band+1]])band++;
    const a=stations[band],b=stations[band+1];
    const f=(x-dial[a])/(dial[b]-dial[a]);
    const reading=secret?freqs[n]:freqs[a]+(freqs[b]-freqs[a])*f;
    $('freq').textContent=reading.toFixed(1)+' MHz';
    const drift=secret?0:Math.min(1,Math.abs(x-dial[n])*8);
    radioSound.sweep(drift);
    if(!motion.matches)$('story').style.filter='blur('+(drift*1.1).toFixed(2)+'px)';
  }
  p.addEventListener('pointerdown',e=>{
    if(pointer!==null||e.button!==0)return;
    beforeDrag=current;
    pointer=e.pointerId;p.setPointerCapture(pointer);p.classList.add('drag');p.focus({preventScroll:true});slide(e)
  });
  p.addEventListener('pointermove',e=>{if(pointer===e.pointerId)slide(e)});
  function release(e){
    if(pointer===null || (e.pointerId!==undefined && pointer!==e.pointerId))return;
    pointer=null;
    radioSound.endSweep();
    p.classList.remove('drag');
    $('story').style.removeProperty('filter');
    if(e.type!=='pointerup')selectStation(beforeDrag,true);
    needle(dial[current]);
    $('freq').textContent=freqs[current]+' MHz';
    if(current!==beforeDrag){
      receive(current);
      if(reader.isOpen()){
        if(current===hiddenStation)reader.close(false);
        else reader.open(stationPages[current]);
      }
    }
    else if(e.type==='pointerup'){
      if(current===hiddenStation)cityMotion.morse();
      radioSound.tune(current);
    }
  }
  p.onpointerup=release;p.onpointercancel=release;p.onlostpointercapture=release;
  window.addEventListener('blur',release);
  const stage=$('stage');
  stage.addEventListener('touchstart',e=>{
    swipe=null;
    if(!reader.isOpen()&&!desk.isOpen()&&!e.target.closest('a,button')&&e.touches.length===1)swipe=e.touches[0]
  },{passive:true});
  stage.addEventListener('touchend',e=>{
    if(!swipe)return;
    const touch=e.changedTouches[0],dx=touch.clientX-swipe.clientX,dy=touch.clientY-swipe.clientY;
    if(Math.abs(dx)>54&&Math.abs(dx)>Math.abs(dy)*1.55)tune(adjacent(dx<0?1:-1));swipe=null
  },{passive:true});
  stage.addEventListener('touchcancel',()=>swipe=null);
  function scale(){
    const h=p.clientHeight,w=p.clientWidth;
    const count=w<500?80:w<850?120:w<1150?160:w<1550?200:240;
    let lines='';
    for(let i=0;i<=count;i++){
      const big=i%(count/8)===0,med=i%5===0,x=(.85+(w-1.7)*i/count).toFixed(2);
      lines+='<line x1="'+x+'" x2="'+x+'" y1="'+h*(big?.24:med?.47:.64)+'" y2="'+h*.9+'" stroke-width="'+(big?1.9:1.1)+'" stroke-opacity="'+(big?1:med?.87:.7)+'"/>'
    }
    $('scale').innerHTML='<g stroke="currentColor">'+lines+'</g>'
  }
  new ResizeObserver(scale).observe(p);
  draw(false);scale();needle(.125);reader.start(selectStation)
})();
