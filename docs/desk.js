// Up close at the desk in About: a laptop and a monitor that work.
const desk = (()=>{
  const root=$('desk'),room=$('room'),sit=$('sit'),laptop=$('laptop'),monitor=$('monitor');
  const board=$('board'),lookup=$('deskQuery'),found=$('deskHits'),files=$('files'),code=$('code');
  const game=$('game'),cover=$('gameCover'),go=$('gameGo'),hold=$('gamePause');
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const compact=matchMedia('(max-width:900px),(max-aspect-ratio:1/1),(max-height:570px) and (orientation:landscape)');
  let language=0,opener=null,file='about.py';
  const t=(en,tr)=>language?tr:en;
  const day=()=>document.documentElement.dataset.theme==='light';
  const isOpen=()=>!root.hidden;
  const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

  /* ---------- the arrow in the room ---------- */
  // Laptop and monitor, in the scene's own pixels.
  const spot={x:170,y:566,w:490,h:276};
  function place(){
    const plate=$('night').getBoundingClientRect(),stage=$('stage').getBoundingClientRect(),k=plate.width/1774;
    sit.style.left=plate.left-stage.left+spot.x*k+'px';
    sit.style.top=plate.bottom-stage.top-(887-spot.y)*k+'px';
    sit.style.width=spot.w*k+'px';sit.style.height=spot.h*k+'px';
  }
  function zoom(closer){
    if(still.matches)return;
    const x=(spot.x+spot.w/2)/17.74,y=(spot.y+spot.h*.4)/8.87;
    const near={transform:'scale(2.6)',transformOrigin:`${x}% ${y}%`},far={transform:'scale(1)',transformOrigin:`${x}% ${y}%`};
    for(const plate of document.querySelectorAll('.panorama .plate'))plate.animate(closer?[far,near]:[near,far],{duration:closer?520:340,easing:'cubic-bezier(.5,0,.3,1)'});
    if(closer)root.animate([{opacity:0},{opacity:0,offset:.35},{opacity:1}],{duration:560,easing:'ease-out'});
  }
  function open(){
    if(isOpen())return;
    opener=document.activeElement;
    zoom(true);
    root.hidden=false;
    document.body.classList.add('seated');
    window.scrollTo(0,0);
    layout();
    powerPhone(true);
    $('leave').focus({preventScroll:true});
  }
  function close(focus=true){
    if(!isOpen())return;
    taxi.pause();
    powerPhone(false);
    root.hidden=true;
    document.body.classList.remove('seated');
    place();
    if(focus){
      zoom(false);
      (opener&&opener.isConnected&&opener.offsetParent?opener:compact.matches?$('sitLink'):sit).focus({preventScroll:true});
    }
    opener=null;
  }

  /* ---------- tabs ---------- */
  const groups=[...root.querySelectorAll('[role=tablist]')];
  function show(tab,focus=false){
    for(const other of tab.parentElement.children){
      const on=other===tab;
      other.setAttribute('aria-selected',on);other.tabIndex=on?0:-1;
      $(other.getAttribute('aria-controls')).hidden=!on;
    }
    if(focus)tab.focus();
    if(tab.id==='tabGame')fit();else if(tab.closest('#monitor'))taxi.pause();
    if(tab.id==='tabCode'&&file==='taxi.js')tick('code');
  }
  for(const list of groups){
    list.onclick=e=>{const tab=e.target.closest('[role=tab]');if(tab)show(tab)};
    list.onkeydown=e=>{
      const d={ArrowRight:1,ArrowLeft:-1}[e.key];
      if(!d||taxi.state==='running')return;
      e.preventDefault();e.stopPropagation();
      const tabs=[...list.children];
      show(tabs[(tabs.indexOf(e.target)+d+tabs.length)%tabs.length],true);
    };
  }
  // On a phone there is room for one screen at a time.
  function face(which){
    root.dataset.face=which;
    for(const b of $('which').children)b.setAttribute('aria-pressed',b.dataset.face===which);
    if(which==='laptop'&&compact.matches)taxi.pause();
    layout();
  }
  $('which').onclick=e=>{const b=e.target.closest('button');if(b)face(b.dataset.face)};

  /* ---------- laptop: tasks ---------- */
  const visitor={taxi:false,code:false};
  const tasks=()=>[
    [t('Your turn','Sıra sende'),[
      [t('Take the taxi for a drive','Taksiyle bir tur at'),t('Game','Oyun'),'@taxi'],
      [t('Read the code behind it','Oyunun kodunu oku'),'taxi.js','@code']]],
    [t('In progress','Devam eden'),[
      [t('Missense variant paper','Yanlış anlamlı varyant makalesi'),t('Research','Araştırma'),'publication'],
      ['Ben Mole Tracker',t('Project','Proje'),'projects','item-ben-mole'],
      ['Scrum.org PSM I',t('Exam','Sınav'),'certifications'],
      ['ISTQB CTFL v4.0',t('Exam','Sınav'),'certifications'],
      ['Google Associate Cloud Engineer',t('Exam','Sınav'),'certifications'],
      ['Google Professional ML Engineer',t('Exam','Sınav'),'certifications'],
      ['Claude Certified Developer',t('Exam','Sınav'),'certifications']]],
    [t('Done','Biten'),[
      ['ASAP-ML','IEEE TCBB','paper','asap-ml'],
      [t('Nine browser extensions','Dokuz tarayıcı eklentisi'),t('Projects','Projeler'),'extensions'],
      [t('MSc, with honours','Yüksek lisans, onur derecesiyle'),'Hacettepe','education']]]
  ];
  function paintTasks(){
    board.innerHTML=tasks().map(([name,rows],i)=>`<section><h3>${name} <span>${rows.length}</span></h3>`+rows.map(([title,note,key,id])=>{
      const done=i===2||visitor[key.slice(1)];
      return `<button data-key="${key}" data-id="${id||''}"${done?' class="done"':''}><i aria-hidden="true"></i><span>${title}${done?`<em class="unseen"> (${t('done','bitti')})</em>`:''}</span><small>${note}</small></button>`;
    }).join('')+'</section>').join('');
  }
  function tick(name){
    if(visitor[name])return;
    visitor[name]=true;
    const inside=board.contains(document.activeElement)&&document.activeElement.dataset.key;
    paintTasks();
    if(inside)board.querySelector(`[data-key="${inside}"]`).focus();
  }
  function follow(key,id){
    if(key[0]==='@'){
      if(compact.matches)face('monitor');
      if(key==='@code'){pick('taxi.js');show($('tabCode'),true)}
      else {show($('tabGame'));go.focus({preventScroll:true})}
      return;
    }
    close(false);reader.open(key,id||null);
  }
  board.onclick=e=>{const b=e.target.closest('button');if(b)follow(b.dataset.key,b.dataset.id)};

  /* ---------- laptop: search ---------- */
  function search(){found.innerHTML=reader.find(lookup.value.trim());found.scrollTop=0}
  lookup.oninput=search;
  lookup.onkeydown=e=>{if(e.key==='Enter')found.querySelector('button,a')?.click()};
  found.onclick=e=>{const b=e.target.closest('button');if(b)follow(b.dataset.go,b.dataset.id)};

  /* ---------- monitor: editor ---------- */
  const quote=s=>JSON.stringify(s);
  const sources={
    'about.py':()=>{
      const job=catalog.work[0],phd=catalog.education[0];
      return `# ${t('The short version. The long one is under CV.','Kısa hâli. Uzunu CV sayfasında.')}

class Doruk:
    city = "Ankara"
    job = ${quote(job.title[0])}
    studies = ${quote(phd.title[0])}
    university = ${quote(phd.org[0])}
    languages = ["Turkish", "English", "German (beginner)"]

    def research(self, data):
        """Machine learning for genetic and biomedical data."""
        return self.compare(data, models=10)

    def test(self, request):
        while request.is_ambiguous():
            request = self.ask(request)
        return request.as_testable_spec()

    def after_hours(self):
        return ["coffee", "books", "a taxi game"]


if __name__ == "__main__":
    print("Merhaba.")
`},
    'skills.json':()=>JSON.stringify(Object.fromEntries(catalog.skills.map(([name,list])=>[name[language],list.map(s=>Array.isArray(s)?s[language]:s)])),null,2),
    'asap_ml.bib':()=>catalog.paper.bib,
    'taxi.js':()=>taxi.source()
  };
  const words=/^(?:class|def|return|while|if|else|for|in|of|let|const|function|try|catch|new|get|true|false|null|and|not|self)$/;
  function colour(line,js){
    const token=new RegExp((js?'(\\/\\/.*$)':'(#.*$)')+`|("""[^"]*"""|"(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*')|(\\b\\d+(?:\\.\\d+)?\\b|\\B\\.\\d+)|([A-Za-z_$][\\w$]*)(?=(\\()?)`,'g');
    let out='',at=0;
    for(const m of line.matchAll(token)){
      const kind=m[1]?'c':m[2]?'s':m[3]?'n':words.test(m[4])?'k':m[5]?'f':'';
      out+=safe(line.slice(at,m.index))+(kind?`<b class="${kind}">${safe(m[0])}</b>`:safe(m[0]));
      at=m.index+m[0].length;
    }
    return out+safe(line.slice(at));
  }
  function pick(name){
    file=name;
    for(const b of files.children)b.setAttribute('aria-pressed',b.textContent===name);
    const lines=sources[name]().trimEnd().split('\n');
    code.innerHTML=lines.map(line=>`<span>${colour(line,name==='taxi.js')||' '}</span>`).join('');
    code.scrollTo(0,0);
    code.setAttribute('aria-label',name);
  }
  files.innerHTML=Object.keys(sources).map(name=>`<button>${name}</button>`).join('');
  files.onclick=e=>{const b=e.target.closest('button');if(!b)return;pick(b.textContent);if(file==='taxi.js')tick('code')};

  /* ---------- monitor: game ---------- */
  function paintGame(state,metres,best){
    $('gameScore').textContent=metres+' m';
    $('gameBest').textContent=best?t('Best ','Rekor ')+best+' m':'';
    if(cover.dataset.state===state&&cover.dataset.language===String(language))return;
    const moved=cover.dataset.state!==state;
    cover.dataset.state=state;cover.dataset.language=language;
    cover.hidden=state==='running';hold.hidden=state!=='running';
    $('gameHud').hidden=state==='ready';
    $('gameTitle').textContent={ready:t('Taxi Game','Taksi Oyunu'),paused:t('Paused','Durakladı'),over:t('Bump!','Çarptın!')}[state]||'';
    $('gameNote').textContent=state==='over'?t(`You drove ${metres} m.`,`${metres} m gittin.`)
      :compact.matches?t('Tap the left or right side to change lanes.','Şerit değiştirmek için sola ya da sağa dokun.')
      :t('Change lanes with ← and →. Space pauses.','Şerit değiştirmek için ← ve →. Boşluk duraklatır.');
    go.textContent={ready:t('Start','Başla'),paused:t('Continue','Devam et'),over:t('Drive again','Yeniden sür')}[state]||'';
    hold.setAttribute('aria-label',t('Pause','Duraklat'));hold.title=t('Pause','Duraklat');
    game.setAttribute('aria-label',t('Taxi Game','Taksi Oyunu'));
    if(moved&&isOpen()&&(state==='paused'||state==='over')&&(monitor.contains(document.activeElement)||document.activeElement===document.body))go.focus({preventScroll:true});
  }
  function fit(){
    if(isOpen()&&!$('paneGame').hidden)taxi.fit($('paneGame').clientWidth,$('paneGame').clientHeight);
  }
  function play(){
    if(taxi.state==='paused')taxi.resume();else taxi.start();
    tick('taxi');
    game.focus({preventScroll:true});
  }
  go.onclick=play;
  hold.onclick=()=>taxi.pause();
  game.onpointerdown=e=>{
    if(taxi.state!=='running'||e.button)return;
    e.preventDefault();
    const r=game.getBoundingClientRect();
    taxi.steer(e.clientX<r.left+r.width/2?-1:1);
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)taxi.pause()});
  window.addEventListener('blur',()=>taxi.pause());
  // Doing something else counts as pulling over.
  document.addEventListener('focusin',e=>{if(!monitor.contains(e.target))taxi.pause()});
  document.addEventListener('keydown',e=>{
    if(!isOpen()||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return;
    if(e.key==='Escape'){
      e.preventDefault();
      if(e.target===lookup&&lookup.value){lookup.value='';search()}
      else if(taxi.state==='running')taxi.pause();
      else close();
      return;
    }
    if($('paneGame').hidden||e.target.closest?.('input,footer'))return;
    const key=e.key.toLowerCase(),side={arrowleft:-1,a:-1,arrowright:1,d:1}[key];
    if(side&&taxi.state==='running'){
      e.preventDefault();
      if(!e.repeat)taxi.steer(side);
    }else if(key===' '&&(e.target===game||e.target===document.body)||key==='p'){
      e.preventDefault();
      if(e.repeat)return;
      if(taxi.state==='running')taxi.pause();else play();
    }
  });

  /* ---------- the phone ---------- */
  // Every ten seconds, one of the extensions has something to say.
  const phone=$('phone');
  const notes=[
    ['ext-eye-health-tracker','Eye Health',['Rest your eyes.','Gözlerini dinlendir.']],
    ['ext-coffee-brew-tracker','Coffee Brew',['Time to pour.','Dökme zamanı.']],
    ['ext-derin-bir-nefes','Derin Bir Nefes',['Take a slow breath.','Yavaşça nefes al.']],
    ['ext-bookworm','Book Worm',['One more chapter?','Bir bölüm daha?']],
    ['ext-deep-hour','Deep Hour',['Still counting.','Saymaya devam.']]
  ];
  let noted=-1,ringing=0,sleeping=0;
  function paintPhone(){
    const [,app,text]=notes[Math.max(0,noted)];
    $('phoneTime').textContent=$('local').textContent;
    $('phoneApp').textContent=app;$('phoneText').textContent=text[language];
    phone.setAttribute('aria-label',t('Phone','Telefon')+': '+app+'. '+text[language]);
  }
  function ring(){
    clearTimeout(sleeping);
    if(!phone.matches(':hover,:focus-visible')||noted<0||!phone.classList.contains('lit'))noted=(noted+1)%notes.length;
    paintPhone();phone.classList.add('lit');
    sleeping=setTimeout(function sleep(){
      if(phone.matches(':hover,:focus-visible'))sleeping=setTimeout(sleep,1000);
      else phone.classList.remove('lit');
    },5000);
  }
  function powerPhone(on){
    clearTimeout(ringing);clearTimeout(sleeping);phone.classList.remove('lit');
    if(on)ringing=setTimeout(function again(){ring();ringing=setTimeout(again,10000)},1800);
  }
  phone.onclick=()=>{if(phone.classList.contains('lit'))follow('projects','item-'+notes[noted][0]);else ring()};

  /* ---------- the desk itself, drawn around the two screens ---------- */
  function paintRoom(){
    const B=3,W=Math.ceil(root.clientWidth/B),H=Math.ceil(root.clientHeight/B);
    if(!W||!H)return;
    room.width=W;room.height=H;room.style.width=W*B+'px';room.style.height=H*B+'px';
    const g=room.getContext('2d'),n=!day(),at=root.getBoundingClientRect();
    const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
    const oval=(c,x,y,w,h)=>{for(let r=0;r<h;r++){const half=w/2*Math.sqrt(1-((r+.5)/h*2-1)**2);box(c,x+w/2-half,y+r,half*2,1)}};
    const slab=(c,x,y,w,h,flare)=>{for(let r=0;r<h;r++){const f=flare*r/h;box(c,x-f,y+r,w+2*f,1)}};
    // A frame with stepped corners and a lit edge all the way round.
    const plate=(c,x,y,w,h)=>[3,1,1].reduce((r,inset)=>{box(c,x+inset,y+r,w-2*inset,1);box(c,x+inset,y+h-1-r,w-2*inset,1);return r+1},0)&&box(c,x,y+3,w,h-6);
    const frame=(edge,shell,x,y,w,h)=>{plate(edge,x,y,w,h);plate(shell,x+1,y+1,w-2,h-2)};
    const area=el=>{const r=el.getBoundingClientRect();if(!r.width)return null;const [x,y,e,f]=[r.left-at.left,r.top-at.top,r.right-at.left,r.bottom-at.top].map(v=>Math.round(v/B));return {x,y,w:e-x,h:f-y}};
    const L=area(laptop),M=area(monitor),P=area(phone),foot=L?L.y+L.h:M.y+M.h+15,back=Math.round(foot-(L&&M?10:7));
    const glow=(c,x,y,rx,ry,a)=>{g.fillStyle=c;g.globalAlpha=a/5;for(let k=5;k;k--)for(let r=-ry*k/5;r<ry*k/5;r++){const half=rx*k/5*Math.sqrt(Math.max(0,1-(r/(ry*k/5))**2));g.fillRect(Math.round(x-half),Math.round(y+r),Math.round(half*2),1)}g.globalAlpha=1};

    // wall
    const tones=n?['#070822','#090a28','#0b0c2d','#0d0e33']:['#f3e8d6','#f5ebda','#f6eedf','#f8f1e4'];
    tones.forEach((c,k)=>box(c,0,back*k/4,W,back/4+1));
    if(!n){g.globalAlpha=.4;for(let y=0;y<back;y++)box('#fffaf0',W*.98-y*.75,y,W*.13,1);g.globalAlpha=1}
    // desk
    const wood=n?['#2a2038','#33253c','#3c2b41']:['#c4986b','#cda277','#d6ae84'];
    wood.forEach((c,k)=>box(c,0,back+(H-back)*k/3,W,(H-back)/3+1));
    box(n?'#a8684a':'#f2d8b0',0,back,W,1);
    for(let k=0;k<70;k++){const u=Math.sin(k*91.7)*.5+.5,v=Math.sin(k*37.3+2)*.5+.5;box(n?(k%2?'#241b33':'#45314a'):(k%2?'#b98c60':'#e0ba90'),u*W*1.1-20,back+2+v*(H-back-3),12+u*30,1)}

    if(M){
      const cx=M.x+M.w/2,base=back+(L?7:4);
      if(n){glow('#5a78d8',cx,M.y+M.h/2,M.w*.72,M.h*.78,.2);glow('#6f8ae0',cx,base+7,M.w*.5,8,.22)}
      const [edge,shell,shade,lip]=n?['#4d568a','#1d2350','#141939','#363d6a']:['#69757a','#262d31','#171c1f','#aab0b0'];
      slab(lip,cx-11,M.y+M.h+2,22,base-M.y-M.h+1,2);box(n?'#5b648f':'#ced3d1',cx+4,M.y+M.h+5,7,base-M.y-M.h-3);
      oval(n?'#1c1531':'#a97f57',cx-35,base-2,74,9);oval(n?'#2b315c':'#98a0a0',cx-32,base-3,64,8);oval(n?'#4a527f':'#c6cbca',cx-32,base-4,64,7);
      frame(edge,shell,M.x-5,M.y-5,M.w+10,M.h+12);box(shade,M.x-2,M.y+M.h+5,M.w+4,1);
      box(n?'#b0704e':'#8d999c',M.x+M.w+4,M.y-2,1,M.h+6);box(n?'#7fb4f0':'#9fb0b4',cx-1,M.y+M.h+2,2,2);
      // Keyboard, mat and mouse, as wide against the monitor as they are in the room.
      const k=(M.w+8)/132,ky=base+7,free=H-ky-3;
      if(free>9){
        const kw=Math.round(92*k),kx=Math.round(cx-kw/2),kh=Math.min(Math.round(14*k),free),lean=3*k;
        slab(n?'#1c1531':'#a97f57',kx-1,ky+2,kw+5,kh,lean+1);slab(n?'#4d5583':'#e8e9e5',kx,ky,kw,kh-2,lean);box(n?'#2a3060':'#b4b9b6',kx-lean,ky+kh-2,kw+2*lean,2);
        const pitch=Math.max(3,Math.floor((kh-3)/4)),rows=Math.min(4,Math.floor((kh-3)/pitch)),keys=18;
        for(let r=0;r<rows;r++){
          const f=lean*(1+r*pitch)/kh,x0=kx+2-f,x1=kx+kw-1+f,at=q=>Math.round(x0+(x1-x0)*q/keys),y=ky+1+r*pitch;
          for(let q=0;q<keys;q++){
            if(r===3&&q>4&&q<12)continue;
            box(n?(r+q?'#232954':'#d9814a'):(r+q?'#ffffff':'#e99a62'),at(q),y,at(q+1)-at(q)-1,pitch-1);
          }
          if(r===3)box(n?'#232954':'#ffffff',at(5),y,at(12)-at(5)-1,pitch-1);
        }
        const mw=Math.round(30*k),mx=Math.round(kx+kw+lean+6*k),my=ky-Math.round(k),mh=Math.min(Math.round(17*k),H-my-3);
        if(mx+mw+3<W){
          slab(n?'#1c1531':'#a97f57',mx+1,my+2,mw+1,mh,2*k);slab(n?'#171a3e':'#59666b',mx,my,mw,mh,2*k);
          const w=Math.round(12*k),h=Math.min(Math.round(12*k),mh-4),x=Math.round(mx+mw/2-w/2),y=my+Math.round((mh-h)/2)-1;
          oval(n?'#10122c':'#3c464a',x+1,y+2,w,h);oval(n?'#5d6694':'#f3f4f1',x,y,w,h);
          box(n?'#2a3060':'#aab1b0',x+w/2-1,y+2,1,h*.35);
        }
      }
    }
    if(P){                                       // the phone's stand
      const cx=P.x+P.w/2,y=P.y+P.h;
      oval(n?'#1c1531':'#a97f57',cx-15,y-1,34,6);box(n?'#363d6a':'#aab0b0',cx-10,y-4,20,5);oval(n?'#4a527f':'#c6cbca',cx-14,y-1,28,4);
    }
    if(L){
      const cx=L.x+L.w/2,y=L.y+L.h,dh=Math.min(Math.round(L.h*.33),H-y-5);
      // The lamp and the plant, left of the laptop: the room's own, scaled with the monitor, a
      // step further back and always clear of the way out above it.
      if(M&&L.x>=24){
        const bar=($('leave').getBoundingClientRect().bottom-at.top)/B+3;
        const k=Math.min((M.w+8)/132*.88,(foot-bar)/121),px=Math.round(L.x-6-13*k),x=Math.round(Math.max(px-19*k,Math.min(px-4,17*k)));
        const top=Math.round(foot-119*k),rim=Math.round(top+34*k);
        glow(n?'#ffb765':'#ffdf9a',x,top+24*k,74*k,66*k,n?.45:.4);
        oval(n?'#241a2c':'#a97f57',x-20*k,foot-3*k,43*k,7*k);oval(n?'#4a3138':'#8f6a3e',x-14*k,foot-4.5*k,28*k,7*k);oval(n?'#c98a4c':'#d9ab63',x-14*k,foot-6*k,28*k,6.5*k);
        box(n?'#a06a3e':'#b98a4a',x-1.5*k,rim,3*k,foot-3*k-rim);box(n?'#e8ad68':'#ecca88',x,rim,k,foot-3*k-rim);
        oval(n?'#fff1c8':'#fff6d8',x-20*k,rim-3*k,40*k,7*k);
        for(const [f,dark,light] of [[1,'#f2a552','#f3cf8d'],[.78,'#f9b966','#f8dba0'],[.54,'#ffcf85','#fde7b6'],[.28,'#ffe2a8','#fff2cf']])slab(n?dark:light,x-11*k*f,top,22*k*f,rim-top,9.5*k*f);
        box(n?'#d98a45':'#d9ab63',x-11*k,top,22*k,k);box(n?'#ffe0a0':'#e3b870',x-20.5*k,rim-k,41*k,k);box(n?'#c98a4c':'#c99a52',x-k,top-3.5*k,2*k,3.5*k);
        // Leaves and pot, in the measurements of tools/scenes.py.
        const u=.72*k,py=foot+4*k,to=(a,b)=>[px+(a-48)*u,py+(b-402)*u];
        const fill=(c,points)=>{
          const ys=points.map(q=>q[1]);
          for(let row=Math.floor(Math.min(...ys));row<=Math.max(...ys);row++){
            const cut=[];
            points.forEach(([a,b],i)=>{const [e,f]=points[(i+1)%points.length];if((b<=row+.5)!==(f<=row+.5))cut.push(a+(row+.5-b)*(e-a)/(f-b))});
            cut.sort((a,b)=>a-b);
            for(let i=0;i+1<cut.length;i+=2)box(c,cut[i],row,cut[i+1]-cut[i],1);
          }
        };
        const shape=(c,...points)=>fill(c,points.map(q=>to(...q)));
        const stalk=(c,a,b)=>{const steps=Math.ceil(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))*u);for(let i=0;i<=steps;i++)box(c,...to(a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps),1,1)};
        oval(n?'#241a2c':'#a97f57',px-19*u,py-4*u,44*u,9*u);
        for(const [a,b,w,back] of [[22,338,6,1],[74,342,6,1],[34,316,6.5,1],[64,318,6.5,1],[47,306,6.5,0],[25,355,5.5,0],[72,358,5.5,0],[38,332,6,0],[58,334,6,0]]){
          const from=[48+(a-48)*.45,371-(371-b)*.5],dx=a-from[0],dy=b-from[1],d=Math.hypot(dx,dy);
          const edge=[[0,0],[.18,.62],[.42,1],[.7,.8],[.9,.34],[1,0],[.9,-.34],[.7,-.8],[.42,-1],[.18,-.62]].map(([v,f])=>[from[0]+dx*v-dy/d*w*f,from[1]+dy*v+dx/d*w*f]);
          stalk(n?'#1c2856':'#5f8a4e',[48,371],from);
          shape(back?(n?'#141d47':'#4f7c46'):(n?'#1f2c62':'#6f9e54'),...edge);
          shape(back?(n?'#18224f':'#5d8c50'):(n?'#2b3a74':'#8fb866'),...edge.slice(0,6));
          stalk(n?'#46548c':'#c5dc9c',from,[a,b]);
        }
        shape(n?'#5e3340':'#c4714a',[34,373],[62,373],[58.5,402],[37.5,402]);shape(n?'#94513f':'#dd8d62',[52,373],[62,373],[58.5,402],[51,402]);shape(n?'#3c2238':'#a85c3c',[34,373],[38,373],[40.5,402],[37.5,402]);
        shape(n?'#7a4342':'#d27e55',[32,369],[64,369],[64,375],[32,375]);shape(n?'#b5684a':'#eaa076',[54,369],[64,369],[64,375],[54,375]);box(n?'#371f33':'#9a5436',...to(32,375),32*u,1);
      }
      if(n){glow('#4f72cc',cx,L.y+L.h/2,L.w*.75,L.h*.8,.18)}
      slab(n?'#1c1531':'#a97f57',L.x-4,y+5,L.w+10,dh,10);
      frame(n?'#9aa3cf':'#f4f6f4',n?'#59618f':'#c9cecd',L.x-5,L.y-5,L.w+10,L.h+9);plate(n?'#0a0c22':'#1f2629',L.x-2,L.y-2,L.w+4,L.h+4);
      // Hinge, then the deck: five rows of keys over a trackpad, as deep as in the room.
      box(n?'#2a3060':'#969d9c',L.x-3,y+3,L.w+6,2);
      slab(n?'#6b74a4':'#dde0de',L.x-4,y+5,L.w+8,dh-3,9);box(n?'#a3abd6':'#ffffff',L.x-13,y+dh+1,L.w+26,1);box(n?'#3a4170':'#b4bab8',L.x-12,y+dh+2,L.w+24,1);
      const pitch=Math.max(3,Math.floor((dh-3)*.66/5)),rows=Math.max(1,Math.min(5,Math.floor((dh-9)/pitch))),kh=rows*pitch+1,keys=15;
      slab(n?'#262c56':'#59656a',L.x+1,y+7,L.w-2,kh,9*kh/dh);
      for(let r=0;r<rows;r++){
        const f=9*(1+r*pitch)/dh,x0=L.x+2-f,x1=L.x+L.w-1+f,at=q=>Math.round(x0+(x1-x0)*q/keys),row=y+8+r*pitch;
        for(let q=0;q<keys;q++)if(r<4||q<4||q>9)box(n?'#4a5488':'#8b989d',at(q),row,at(q+1)-at(q)-1,pitch-1);
        if(r===4)box(n?'#4a5488':'#8b989d',at(4),row,at(10)-at(4)-1,pitch-1);
      }
      const pad=dh-kh-6;if(pad>2)slab(n?'#59618f':'#c4c9c7',cx-L.w*.16,y+kh+8,L.w*.32,pad-1,1);
    }
  }
  function layout(){
    if(!isOpen()){place();return}
    paintRoom();fit();
  }

  /* ---------- words ---------- */
  function setLanguage(next){
    language=next;
    const text={leave:t('Back to the room','Odaya dön'),tabTasks:t('Tasks','Görevler'),tabSearch:t('Search','Arama'),
      tabCode:t('Code','Kod'),tabGame:t('Game','Oyun'),sitLink:t('My desk','Masam')};
    for(const [id,s] of Object.entries(text))$(id).lastElementChild.textContent=s;
    sit.setAttribute('aria-label',t('Sit at my desk','Masama otur'));
    sit.querySelector('span').textContent=t('Take a closer look','Yakından bak');
    root.setAttribute('aria-label',t('Doruk’s desk','Doruk’un masası'));
    laptop.setAttribute('aria-label',t('Laptop','Dizüstü'));monitor.setAttribute('aria-label',t('Monitor','Monitör'));
    groups[0].setAttribute('aria-label',t('Laptop tabs','Dizüstü sekmeleri'));groups[1].setAttribute('aria-label',t('Monitor tabs','Monitör sekmeleri'));
    $('which').children[0].textContent=t('Laptop','Dizüstü');$('which').children[1].textContent=t('Monitor','Monitör');
    lookup.setAttribute('aria-label',t('Search CV','Özgeçmişte ara'));lookup.placeholder=t('Projects, skills, papers…','Proje, beceri, yayın…');
    files.setAttribute('aria-label',t('Files','Dosyalar'));
    paintTasks();search();pick(file);paintPhone();
    const [metres,best]=[parseInt($('gameScore').textContent)||0,parseInt($('gameBest').textContent.replace(/\D/g,''))||0];
    paintGame(taxi.state,metres,best);
  }

  sit.onclick=open;$('sitLink').onclick=open;$('leave').onclick=()=>close();
  taxi.mount(game,paintGame);
  taxi.daylight(day());
  new MutationObserver(()=>{taxi.daylight(day());if(isOpen())paintRoom()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  new ResizeObserver(layout).observe($('stage'));
  compact.addEventListener('change',()=>{taxi.pause();cover.dataset.language='';setLanguage(language);layout()});
  face('monitor');place();
  return {isOpen,close,setLanguage};
})();
