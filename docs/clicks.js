// Things in the pictures that answer a click: the tea on About, and the cat and
// the pigeons on the After hours roof.
(()=>{
  const plate=$('night'),places=[];
  // Keeps a button over its spot in the picture (its centre and size, on the
  // 1774 x 887 plate), whichever way the page has cropped it.
  function place(){
    const box=plate.getBoundingClientRect(),stage=$('stage').getBoundingClientRect();
    const [px,py]=getComputedStyle(plate).objectPosition.split(' ').map(n=>parseFloat(n)/100);
    const k=Math.max(box.width/1774,box.height/887);
    const left=box.left+(box.width-1774*k)*px-stage.left,top=box.top+(box.height-887*k)*py-stage.top;
    for(const [el,station,spot] of places){
      if(document.body.dataset.i!==station)continue;
      const [x,y,width,height]=spot();
      const w=Math.max(44,width*k),h=Math.max(44,height*k);
      el.style.left=left+x*k-w/2+'px';el.style.top=top+y*k-h/2+'px';
      el.style.width=w+'px';el.style.height=h+'px';
    }
  }
  function say(el,text,duration){
    const says=el.firstElementChild;
    says.textContent=text;
    says.getAnimations().forEach(a=>a.cancel());
    says.animate([{opacity:0,transform:'translate(-50%,6px)'},{opacity:1,transform:'translate(-50%,0)',offset:.15},{opacity:1,transform:'translate(-50%,-6px)',offset:.75},{opacity:0,transform:'translate(-50%,-9px)'}],{duration,easing:'steps(8)'});
  }

  const tea=$('tea');
  let stirring=0;
  places.push([tea,'0',()=>[1338,728,104,152]]);
  tea.onclick=()=>{
    if(performance.now()<stirring)return;
    stirring=performance.now()+2400;
    cityMotion.stir();
    radioSound.stir();
    say(tea,'ting ting ting',2300);
  };

  // The cat likes being petted, up to a point.
  const cat=$('cat'),patience=5;
  let pets=0,busy=0;
  places.push([cat,'3',()=>[1272,644,84,112]]);
  cat.onclick=()=>{
    if(performance.now()<busy)return;
    const cross=++pets>=patience;
    if(cross){pets=0;busy=performance.now()+1700}
    cityMotion.pet(cross?'ksss':'mrr');
    radioSound.cat(cross);
    say(cat,cross?'KSSS!':'mrr',cross?1600:850);
  };

  // Two pigeons. Startled, they come back after ten seconds.
  const pigeons=$('pigeons');
  let away=0;
  places.push([pigeons,'3',cityMotion.pigeons]);
  pigeons.onclick=()=>{
    if(performance.now()<away)return;
    away=performance.now()+10500;
    cityMotion.startle();
    radioSound.flap();
    say(pigeons,document.documentElement.lang==='tr'?'pır pır pır':'flap flap',900);
  };

  new ResizeObserver(place).observe(plate);
  new ResizeObserver(place).observe($('stage'));
  new MutationObserver(()=>{
    const tr=document.documentElement.lang==='tr';
    cat.setAttribute('aria-label',tr?'Kedi':'Cat');
    pigeons.setAttribute('aria-label',tr?'İki güvercin':'Two pigeons');
    tea.setAttribute('aria-label',tr?'Çayı karıştır':'Stir the tea');
    place();
  }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  new MutationObserver(place).observe(document.body,{attributes:true,attributeFilter:['class','data-i']});
  place();
})();
