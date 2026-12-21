const reader = (function cvReader(){
  const {work,education,skills,social,certs,projects,paper}=catalog;
  const root=$('reader'), pages=$('pages'), quick=$('quick'), query=$('query');
  const photo=$('photoViewer'), bar=root.querySelector('.readerbar');
  const intro=document.querySelector('.info'), frequency=intro.querySelector('.frequency');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let selectStation;
  const names={
    about:['Profile','Profil'], timeline:['Experience','Deneyim'], education:['Education','Eğitim'],
    projects:['Projects','Projeler'], skills:['Skills','Beceriler'], certifications:['Certifications','Sertifikalar'],
    publication:['Research','Araştırma'], 'after-hours':['After hours','Mesai dışı']
  };
  const band={about:0,timeline:0,education:0,projects:1,skills:1,certifications:1,publication:2,'after-hours':3};
  const filters={
    projects:['All','Tümü'],extensions:['Extensions','Eklentiler'],
    bioinformatics:['ML & bioinformatics','Yapay zekâ ve biyoinformatik'],vision:['Vision & perception','Görü ve algı']
  };
  let language=0,route='',opener=null,term='',light=document.documentElement.dataset.theme==='light';
  const t=(en,tr)=>language?tr:en;
  const label=key=>names[key][language];
  const isOpen=()=>!root.hidden;
  const safe=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const fold=value=>String(value).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i');
  const match=(str,q)=>fold(q).trim().split(/\s+/).every(word=>fold(str).includes(word));
  const link=(url,text,cls='ink')=>`<a class="${cls}" href="${safe(url)}" rel="noopener noreferrer" target="_blank">${safe(text)}</a>`;
  const jump=(key,text,cls='ink')=>`<a class="${cls}" href="#${key}" data-go="${key}">${safe(text)}</a>`;
  const active=key=>key==='paper'?'publication':Object.hasOwn(filters,key)?'projects':key;
  const air=key=>freqs[band[active(key)]]+' MHz';
  const note=words=>`<div class="tags">${words.map(safe).join(' <b>·</b> ')}</div>`;
  function mode(){
    if(light)document.documentElement.dataset.theme='light';
    else delete document.documentElement.dataset.theme;
    document.querySelector('meta[name=theme-color]').content=light?'#a6d7ea':'#000f1a';
    cityMotion.daylight(light);
    const title=light?t('Dark theme','Koyu tema'):t('Light theme','Açık tema');
    $('contrast').title=title;
    $('contrast').setAttribute('aria-label',title);
  }
  function tools(){
    const txt={closeCV:t('Close CV','Özgeçmişi kapat'),closeQuick:t('Close search','Aramayı kapat'),
      closePhoto:t('Close photo','Fotoğrafı kapat'),find:t('Search CV','Özgeçmişte ara'),
      indexButton:t('CV index','Özgeçmiş dizini'),query:t('Search CV','Özgeçmişte ara')};
    for(const [id,text] of Object.entries(txt)){
      $(id).setAttribute('aria-label',text);
      $(id).title=text+(id==='find'?' (Ctrl / ⌘ K)':'');
    }
    $('indexButton').textContent=t('Index','Dizin');
    query.placeholder=t('Projects, skills, papers, certificates…','Proje, beceri, yayın, sertifika…');
    mode();
  }
  function sectionHead(next){
    return `<div class="section-head"><h2>${label(route)}</h2>${jump(next,label(next),'next')}</div>`;
  }
  function indexLink(key,title,detail){
    return `<a href="#${key}" data-go="${key}"><span>${title}</span><span class="aside">${detail}</span><i aria-hidden="true"></i></a>`;
  }
  function profile(){
    return `<div class="personal"><button id="openPhoto" aria-haspopup="dialog" aria-label="${t('Enlarge profile photo','Fotoğrafı büyüt')}"><img alt="Doruk Topcu" width="1001" height="1024"></button>
      <div><div class="eyeline">Ankara, Türkiye</div><h2>Doruk Topcu</h2>
      <div class="rowlinks">${social.slice(0,2).map(([name,url])=>link(url,name)).join('')}</div></div></div>
      <p class="lead">${catalog.profile[language]}</p>
      <div class="contents">
        ${indexLink('timeline',t('Work & education','İş ve eğitim'),t('Software Engineer · QA & Scrum','Yazılım Mühendisi · QA ve Scrum'))}
        ${indexLink('paper',t('IEEE publication','IEEE yayını'),'ASAP-ML · TCBB, 2026')}
        ${indexLink('projects',t('Projects','Projeler'),t('9 extensions · ML & vision','9 eklenti · ML ve görü'))}
        ${indexLink('skills',t('Skills & certifications','Beceriler ve sertifikalar'),t('5 professional · AWS, Google, Anthropic','5 profesyonel · AWS, Google, Anthropic'))}
      </div>
      <div class="rowlinks social">${social.slice(2).map(([name,url])=>link(url,name)).join('')}</div>
      <div class="credit">${t('Designed by','Tasarım:')} ${link('https://talattutar.com/','Talat Tutar')} · ${t('Music by','Müzik:')} ${link('https://freemusicarchive.org/music/holiznacc0/','HoliznaCC0')}</div>
      <div class="credit">© 2026 Doruk Topcu <b>·</b> ${link('https://doruktopcu.github.io/CV/',t('Original CV on GitHub Pages','GitHub Pages’teki orijinal CV'))}</div>`;
  }
  function career(){
    const entries=route==='education'?education:work;
    return sectionHead(route==='education'?'timeline':'education')+entries.map((item,i)=>`
      <article class="entry" id="entry-${i}">
        <div class="eyeline">${item.when[language]}</div>
        <h3>${item.title[language]}</h3>
        <div class="subhead">${item.url?link(item.url,item.org[language],'org'):item.org[language]}</div>
        ${item.text[language].map(s=>`<p>${safe(s)}</p>`).join('')}
        ${item.tags?note(item.tags):''}
        ${item.paper?jump('paper',t('Read about ASAP-ML','ASAP-ML makalesi')):''}
      </article>`).join('');
  }
  function research(){
    return `<h2 class="question">${stationData[2].intro[language]}</h2>
      <p class="lead">${t('At Hacettepe, I work on machine learning for genetic and biomedical data. These projects look at variants, medical images and changes in the skin.','Hacettepe’de genetik ve biyomedikal veriler için makine öğrenmesi üzerine çalışıyorum. Bu projeler genetik varyantlar, tıbbi görüntüler ve ciltteki değişimler üzerine.')}</p>
      ${projects.filter(p=>p.category==='bioinformatics').map(projectRow).join('')}
      <article id="asap-ml"><div class="eyeline">${t('Journal article','Dergi makalesi')} <b>·</b> IEEE TCBB <b>·</b> ${t('Jan–Feb','Oca–Şub')} 2026</div>
      <h3 class="paper-title" lang="en">${safe(paper.title)}</h3>
      <div class="byline">${paper.authors.join(' · ')}</div>
      <p>${safe(paper.text[language])}</p>
      <div class="publication-meta">${paper.journal}<br>${t('Vol. 23, No. 1, pp. 65–74','Cilt 23, Sayı 1, s. 65–74')} <b>·</b>
      ${link('https://pubmed.ncbi.nlm.nih.gov/'+paper.pmid+'/','PMID '+paper.pmid)}</div>
      <div class="rowlinks cite">${link('https://doi.org/'+paper.doi,t('Read IEEE article','IEEE makalesini oku'))}
      <button class="ink" id="showBib" aria-controls="citation" aria-expanded="false">${t('BibTeX citation','BibTeX atfı')}</button></div>
      <div id="citation" hidden>
        <pre tabindex="0" id="bib">${safe(paper.bib)}</pre>
        <button class="ink" id="copyBib">${t('Copy citation','Atfı kopyala')}</button><span role="status" id="copyStatus"></span>
      </div>
      </article>
      <p>${t('In preparation: missense variant pathogenicity classification','Hazırlanıyor: yanlış anlamlı varyantlarda patojenlik sınıflandırması')} (${jump('bioinformatics',t('see MissVarPath','MissVarPath projesi'))}).</p>
      <h3>${t('Vision & perception','Görü ve algı')}</h3>
      ${projects.filter(p=>p.category==='vision').map(projectRow).join('')}`;
  }
  const projectText=p=>[p.title,p.short,p.body,p.categoryLabel,p.version||'',p.tags,filters[p.category],p.id,p.id==='ext-personalized-profiler'?'LLM':''].flat().join(' ');
  function projectRow(p){
    const firefox=p.categoryLabel==='Firefox Add-on';
    const source=p.version?(firefox?'Firefox Add-ons':'Chrome Web Store'):'GitHub';
    const title=p.title.split(' - ')[0];
    const platform=p.version?(firefox?'Firefox':'Chrome'):p.category==='vision'?t('Vision','Görü'):t('ML','YZ');
    const progress=p.id==='ben-mole';
    return `<details class="project" id="item-${p.id}">
      <summary><span class="projectname">${safe(title)}</span><span class="platform">${platform}</span><span class="expander" aria-hidden="true"></span>
      <span class="blurb">${progress?`<em>${t('In progress','Devam ediyor')} · </em>`:''}${safe(p.short[language])}</span></summary>
      <div class="explain">
        <div class="eyeline">${p.title!==title?safe(p.title):safe(p.categoryLabel)}${p.version?' · v'+p.version:''}</div>
        <p>${safe(p.body[language])}</p>
        ${note(p.tags)}${link(p.url,source)}
      </div></details>`;
  }
  function projectList(){
    const compact={bioinformatics:t('Bioinformatics','Biyoinformatik'),vision:t('Vision','Görü')};
    return `<div class="project-tools"><div class="section-head"><h2>${label('projects')}</h2><label class="lookup"><span aria-hidden="true"></span>
      <input type="search" id="projectTerm" autocomplete="off" spellcheck="false" aria-label="${t('Search projects','Projelerde ara')}" placeholder="${t('Search projects','Projelerde ara')}">
      <output id="total" aria-live="polite"></output></label></div>
      <div class="filters">${Object.entries(filters).map(([key,value])=>`<button aria-pressed="${key===route}" data-filter="${key}">${compact[key]?`<span class="full-label">${value[language]}</span><span class="short-label">${compact[key]}</span>`:value[language]}</button>`).join('')}</div></div>
      <div id="results"></div>
      <div class="rowlinks social">${jump('skills',t('Skills & certifications','Beceriler ve sertifikalar'),'next')}${link(social[0][1],t('More on GitHub','GitHub’da daha fazlası'))}${link(social[2][1],social[2][0])}${link(social[3][1],social[3][0])}</div>`;
  }
  function showProjects(){
    const selected=projects.filter(p=>(route==='projects'||p.category===route)&&match(projectText(p),term));
    const first=route==='extensions'?['ext-coffee-brew-tracker','ext-bookworm','ext-derin-bir-nefes']:['ext-omniqa-testing-companion','ext-number-theory-lab','ext-deep-hour'];
    const priority=p=>first.includes(p.id)?first.indexOf(p.id):first.length;
    selected.sort((a,b)=>priority(a)-priority(b));
    $('total').textContent=`${selected.length} / ${projects.length}`;
    $('results').innerHTML=selected.length?selected.map(projectRow).join(''):`<div class="empty">${t('No matching projects.','Eşleşen proje yok.')} ${jump('projects',t('Show all','Tümünü göster'))}</div>`;
  }
  // Small enamel cup on the same pixel grid as the station lettering.
  const cup=`<svg class="cup" viewBox="0 0 29 25" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">
    <g fill="var(--tone)"><path class="steam" d="M8 7V5H7V3H6V1H7V3H8V5H9V7Z"/>
      <path class="steam" d="M14 7V4H13V2H12V0H13V2H14V4H15V7Z"/></g>
    <path d="M2 9H20V10H24V11H25V16H24V17H20V19H18V21H5V19H3V17H2ZM20 12V15H23V12Z" fill-rule="evenodd"/>
    <path fill="var(--tone)" d="M4 10H18V12H4ZM0 22H24V23H22V24H2V23H0Z"/>
    <path fill="#976d48" d="M4 10H18V11H4Z"/>
    <path fill="#4a7476" d="M2 13H4V17H5V19H9V20H18V21H5V19H3V17H2Z"/>
  </svg>`;
  function late(){
    const ids=['ext-coffee-brew-tracker','ext-bookworm','ext-eye-health-tracker','ext-derin-bir-nefes'];
    return `<div class="break-title"><h2 lang="tr">Kahve molası.</h2>${cup}</div>
      <p class="lead">${t('A timer for coffee, a shelf for books and two good excuses to look away from the screen.','Kahve için bir sayaç, kitaplar için bir raf, ekrandan başını kaldırmak için iki iyi bahane.')}</p>
      ${ids.map(id=>projectRow(projects.find(p=>p.id===id))).join('')}
      <div class="rowlinks social">${jump('extensions',t('All nine browser extensions','Dokuz eklentinin hepsi'),'next')}</div>`;
  }
  function qualifications(){
    const top=sectionHead(route==='skills'?'certifications':'skills');
    if(route==='skills'){
      return top+skills.map((group,i)=>`<article id="skill-${i}" class="skill">
        <h3>${group[0][language]}</h3>
        <p>${group[1].map(s=>safe(Array.isArray(s)?s[language]:language===1&&s==='Python (Advanced)'?'Python (İleri)':s)).join(' <b>·</b> ')}</p>
      </article>`).join('')+jump('projects',t('Browse projects','Projelere göz at'),'next');
    }
    return top+`<div class="certinfo"><span>${t('5 professional certifications, plus course certificates','5 profesyonel sertifika ve kurs sertifikaları')}</span>${link(social[4][1],t('Credly profile','Credly profili'))}</div>`+
      certs.map((c,i)=>`<article id="cert-${i}" class="cert"><div><h4>${safe(c.title)}</h4><div class="meta">${safe(c.provider)} <b>·</b> ${c.date[language]}</div></div>
      ${c.url?link(c.url,t('Verify','Doğrula')):''}</article>`).join('')+
      `<p class="meta">${t('In progress','Devam ediyor')}: Scrum.org PSM I <b>·</b> ISTQB Certified Tester Foundation Level (CTFL v4.0) <b>·</b> Google Cloud Associate Cloud Engineer <b>·</b> Google Cloud Professional Machine Learning Engineer <b>·</b> Claude Certified Developer - Foundations</p>`;
  }
  function render(preserve=false){
    const before=pages.scrollTop;
    const expanded=preserve?Array.from(pages.querySelectorAll('details[open]'),el=>el.id):[];
    const bib=preserve&&$('citation')&&!$('citation').hidden;
    const section=active(route);
    pages.setAttribute('aria-label',label(section));
    const views={about:profile,timeline:career,education:career,publication:research,projects:projectList,
      skills:qualifications,certifications:qualifications,'after-hours':late};
    pages.innerHTML=views[section]();
    if(section==='about')$('openPhoto').querySelector('img').src=$('portrait').src;
    if(section==='projects'){
      $('projectTerm').value=term;
      $('projectTerm').oninput=e=>{term=e.target.value;showProjects()};
      showProjects();
    }
    if(bib){$('citation').hidden=false;$('showBib').setAttribute('aria-expanded','true')}
    for(const id of expanded)if($(id))$(id).open=true;
    pages.scrollTop=preserve?before:0;
    if(!preserve&&!motion.matches){
      pages.getAnimations().forEach(a=>a.cancel());
      pages.animate([{opacity:.12,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'});
    }
  }
  function setLanguage(newLanguage){
    if(newLanguage===language)return;
    language=newLanguage;tools();
    if(isOpen())render(true);
  }
  function readHash(){
    const key=location.hash.slice(1);
    if(key==='paper'||Object.hasOwn(names,key)||Object.hasOwn(filters,key))open(key,null,false);
    else if(isOpen())close(true,false);
  }
  function address(key){
    try{
      const url=key?'#'+key:location.href.split('#')[0];
      if(key&&!location.hash)history.pushState({cv:true},'',url);
      else history.replaceState(key?{cv:true}:null,'',url);
    }catch{}
  }
  function open(key,target=null,changeHash=true){
    if(!isOpen()){
      desk.close(false);
      opener=document.activeElement;
      bar.prepend(frequency);
    }
    route=key;
    if(key==='paper')target='asap-ml';
    term='';
    root.hidden=false;
    document.body.classList.add('expanded');
    $('cv').setAttribute('aria-expanded','true');
    if($('read').hasAttribute('aria-expanded'))$('read').setAttribute('aria-expanded','true');
    selectStation(band[active(key)]);
    if(changeHash)address(key);
    render();
    if(window.scrollY)window.scrollTo(0,0);
    const focus=document.activeElement;
    if(focus!==$('rail')&&!focus?.classList.contains('preset'))pages.focus({preventScroll:true});
    if(target&&$(target)){
      const el=$(target);
      if(el.tagName==='DETAILS')el.open=true;
      el.tabIndex=-1;
      el.focus({preventScroll:true});
      // Only scroll this column, even when opened inside an embedded preview.
      const offset=el.getBoundingClientRect().top-pages.getBoundingClientRect().top;
      pages.scrollTop+=offset-(key==='paper'?0:14);
    }
  }
  function close(focus=true,clear=true){
    const inside=root.contains(document.activeElement);
    route='';term='';
    document.body.classList.remove('expanded');
    root.hidden=true;
    intro.prepend(frequency);
    pages.replaceChildren();
    $('cv').setAttribute('aria-expanded','false');
    if($('read').hasAttribute('aria-expanded'))$('read').setAttribute('aria-expanded','false');
    if(clear)address('');
    if(focus||inside){
      const dest=opener&&opener!==document.body&&opener.isConnected?opener:$('read');
      dest.focus({preventScroll:true});
    }
    opener=null;
  }
  async function copy(){
    const status=$('copyStatus'),citation=$('bib');
    if(!citation)return;
    const done=t('Copied','Kopyalandı');
    try{
      await navigator.clipboard.writeText(citation.textContent);
      status.textContent=done;
    }catch{
      const sel=window.getSelection(),range=document.createRange();
      range.selectNodeContents(citation);sel.removeAllRanges();sel.addRange(range);
      let result=false;
      try{result=document.execCommand('copy')}catch{}
      status.textContent=result?done:t('Selected. Press Ctrl / ⌘ C.','Seçildi. Ctrl / ⌘ C ile kopyala.');
      if(result)sel.removeAllRanges();
    }
  }
  // Shared with the laptop on the desk.
  function find(q){
    const rows=[];
    const add=(title,kind,key,id='',more='')=>{
      if(!match([title,kind,key,more].join(' '),q))return;
      rows.push({title,kind,key,id});
    };
    for(const k of Object.keys(names)){
      const aliases={about:'Doruk Topcu Ankara Hacettepe CV '+catalog.profile.join(' '),
        timeline:'job work experience career kariyer',publication:'genetics genomics variants biomedical genetik varyant road traffic vision perception trafik',
        projects:'browser extensions tarayıcı eklentileri',skills:'programming languages tools Turkish English German diller',certifications:'Credly badges AWS certificates'};
      add(label(k),air(k),k,'',names[k].join(' ')+' '+(aliases[k]||''));
    }
    if(q){
      add(paper.title,'IEEE TCBB','paper','asap-ml','publication paper research citation BibTeX makale yayın '+paper.authors.join(' ')+' '+paper.pmid+' '+paper.doi);
      for(const p of projects)add(p.title,p.categoryLabel,'projects','item-'+p.id,projectText(p));
      for(const [key,list] of [['timeline',work],['education',education]]){
        list.forEach((entry,i)=>add(entry.title[language]+' · '+entry.org[language],label(key),key,'entry-'+i,JSON.stringify(entry)));
      }
      skills.forEach((s,i)=>add(s[0][language],label('skills'),'skills','skill-'+i,JSON.stringify(s)));
      certs.forEach((c,i)=>add(c.title,c.provider,'certifications','cert-'+i,c.date.join(' ')));
      for(const [title,url] of social)if(match(title,q))rows.push({title,url,kind:t('Profile','Profil')});
    }
    return rows.length?rows.map(r=>{
      const caption=`<span>${safe(r.title)}</span><small>${safe(r.kind)}</small>`;
      return r.url?`<a href="${safe(r.url)}" target="_blank" rel="noopener noreferrer">${caption}</a>`:`<button data-go="${r.key}" data-id="${r.id}">${caption}</button>`;
    }).join(''):`<p class="empty">${t('Nothing found. Try a project or skill.','Sonuç yok. Bir proje ya da beceri ara.')}</p>`;
  }
  function results(){
    const q=query.value.trim();
    $('hits').innerHTML=find(q);
    $('hits').scrollTop=0;
    if(!q&&route){
      const selected=$('hits').querySelector(`[data-go="${active(route)}"]`);
      if(selected)selected.setAttribute('aria-current','page');
    }
  }
  function search(index=false){
    if(quick.open){quick.close();return}
    if(photo.open)photo.close();
    $('searchTitle').textContent=$(index?'indexButton':'find').getAttribute('aria-label');
    query.value='';
    results();
    // Opening the station index on a phone should leave the keyboard down.
    const focus=index?$('hits').querySelector('[aria-current]')||$('hits').firstElementChild:query;
    focus.setAttribute('autofocus','');
    quick.showModal();
    focus.removeAttribute('autofocus');
    focus.focus();
  }
  $('find').onclick=()=>search();
  query.oninput=results;
  $('hits').onclick=e=>{
    const button=e.target.closest('button,a');
    if(!button)return;
    quick.close();
    if(button.dataset.go)open(button.dataset.go,button.dataset.id);
  };
  quick.addEventListener('keydown',e=>{
    const rows=Array.from($('hits').children).filter(r=>r.matches('button,a'));
    if(!rows.length)return;
    if(e.key==='Enter'&&e.target===query){e.preventDefault();rows[0].click();return}
    if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
    e.preventDefault();
    const i=rows.indexOf(e.target);
    if(i===0&&e.key==='ArrowUp'){query.focus();return}
    rows[e.key==='ArrowDown'?(i+1)%rows.length:(i<0?rows.length-1:i-1)].focus();
  });
  for(const [dialog,btn] of [[quick,'closeQuick'],[photo,'closePhoto']]){
    $(btn).onclick=()=>dialog.close();
    dialog.onclick=e=>{
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
    };
  }
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault();search();return;
    }
    if(e.key==='Escape'&&!quick.open&&!photo.open&&isOpen()){
      if(e.target.id==='projectTerm'&&term){
        e.preventDefault();term='';e.target.value='';showProjects();return;
      }
      e.preventDefault();close();
    }
  });
  root.addEventListener('click',e=>{
    const a=e.target.closest('[data-go],[data-filter],button');
    if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    if(a.dataset.go){e.preventDefault();open(a.dataset.go,a.dataset.id);return}
    if(a.dataset.filter){
      route=a.dataset.filter;address(route);
      root.querySelectorAll('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',el===a));
      showProjects();pages.scrollTop=0;
    }
    if(a.id==='openPhoto')photo.showModal();
    if(a.id==='showBib'){
      const block=$('citation');
      block.hidden=!block.hidden;
      a.setAttribute('aria-expanded',!block.hidden);
      if(!block.hidden)block.scrollIntoView({block:'nearest'});
    }
    if(a.id==='copyBib')copy();
  });
  $('indexButton').onclick=()=>search(true);
  $('cv').onclick=()=>isOpen()?close():open('about');
  $('closeCV').onclick=()=>close();
  $('contrast').onclick=()=>{
    light=!light;mode();
    try{localStorage.setItem('doruk-fm-theme',light?'light':'dark')}catch{}
  };
  function start(tune){
    selectStation=tune;
    tools();readHash();
    window.addEventListener('hashchange',readHash);
  }
  return {open,close,isOpen,setLanguage,start,find};
})();
