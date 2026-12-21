// The game on the desk monitor: a taxi, four lanes and everyone else in the way.
const taxi = (function taxiGame(){
  const LANE=24, LANES=4, LENGTH=26, WIDTH=16;
  const traffic=[
    {length:26,body:'#c8493c',dark:'#8c2c2c'},
    {length:26,body:'#4f86c6',dark:'#2f5688'},
    {length:26,body:'#e6e2d8',dark:'#a8a49c'},
    {length:26,body:'#5a9a6a',dark:'#386848'},
    {length:30,body:'#e9e4d2',dark:'#3f78b4',kind:'dolmus'},
    {length:42,body:'#c23a34',dark:'#7e2226',kind:'bus'}
  ];
  let g=null, width=0, height=0, road=0, day=false, changed=()=>{};
  let state='ready', frame=0, last=0;
  let lane, x, speed, distance, cars, gap, travelled, safe, best=0;
  try{best=Math.max(0,Math.floor(+localStorage.getItem('doruk-fm-taxi'))||0)}catch{}

  const laneX=n=>road+n*LANE+(LANE-WIDTH)/2;
  const taxiY=()=>height-LENGTH-12;
  const metres=()=>Math.floor(distance/10);
  function set(next){
    state=next;
    changed(state,metres(),best);
  }
  function reset(){
    lane=1; x=laneX(lane); speed=105; distance=0;
    cars=[]; gap=60; travelled=0; safe=1;
  }

  // One lane always stays open, and it only ever moves over by one. The gap
  // leaves time to see it, change lanes and tuck back in.
  function addRow(){
    safe=Math.max(0,Math.min(LANES-1,safe+Math.floor(Math.random()*3)-1));
    const others=[0,1,2,3].filter(n=>n!==safe).sort(()=>Math.random()-.5);
    const count=Math.random()<Math.min(.55,distance/14000)?3:Math.random()<.6?2:1;
    let longest=0;
    for(const n of others.slice(0,count)){
      const model=traffic[Math.floor(Math.random()*traffic.length)];
      cars.push({...model,lane:n,y:-model.length});
      longest=Math.max(longest,model.length);
    }
    gap=longest+LENGTH+8+speed*.26;
    travelled=0;
  }

  function step(dt){
    speed=Math.min(265,speed+dt*2.1);
    distance+=speed*dt;
    const approach=speed*.62*dt; // the others are moving too, just slower
    travelled+=approach;
    if(travelled>=gap)addRow();
    for(const car of cars)car.y+=approach;
    cars=cars.filter(car=>car.y<height);
    const target=laneX(lane), slide=190*dt;
    x=Math.abs(target-x)<=slide?target:x+Math.sign(target-x)*slide;
    const y=taxiY();
    if(cars.some(car=>Math.abs(laneX(car.lane)-x)<WIDTH-3&&car.y+car.length>y+2&&car.y<y+LENGTH-2)){
      if(metres()>best){
        best=metres();
        try{localStorage.setItem('doruk-fm-taxi',best)}catch{}
      }
      set('over');
    }
  }

  const box=(color,a,b,w,h)=>{g.fillStyle=color;g.fillRect(Math.round(a),Math.round(b),w,h)};
  function vehicle(a,b,{length:l,body,dark,kind}){
    a=Math.round(a);b=Math.round(b);
    box(day?'#00000030':'#00000060',a+1,b+2,WIDTH+1,l);
    for(const wheel of [5,l-9]){box('#15161f',a-1,b+wheel,2,5);box('#15161f',a+WIDTH-1,b+wheel,2,5)}
    box(dark,a,b+1,WIDTH,l-2);box(dark,a+1,b,WIDTH-2,l);
    box(body,a+1,b+1,WIDTH-3,l-3);
    if(kind){                                    // dolmuş and otobüs: one long roof
      box('#22344a',a+2,b+3,WIDTH-4,4);
      box(dark,a+3,b+9,WIDTH-6,1);
      for(let k=13;k<l-6;k+=8)box(dark,a+5,b+k,6,4);
      if(kind==='dolmus')box(dark,a+1,b+l-6,WIDTH-3,2);
    }else{
      box('#22344a',a+2,b+7,WIDTH-4,4);          // windscreen
      box('#22344a',a+3,b+l-7,WIDTH-6,3);        // rear window
      box(dark,a+2,b+12,1,l-20);box(dark,a+WIDTH-3,b+12,1,l-20);
    }
    if(kind==='taxi'){
      for(let k=0;k<6;k++)box(k%2?'#fff1c4':'#1b1b22',a+2+k*2,b+18,2,1);
      box('#1b1b22',a+4,b+13,8,4);box('#fff6d8',a+5,b+14,6,2);
    }
    box('#fff0b8',a+1,b,3,1);box('#fff0b8',a+WIDTH-4,b,3,1);
    box('#e2342c',a+1,b+l-1,3,1);box('#e2342c',a+WIDTH-4,b+l-1,3,1);
  }

  const chance=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)};
  function roadside(){
    const size=40, first=Math.floor(-distance/size), shift=((distance%size)+size)%size;
    box(day?'#8fb26a':'#16243c',0,0,width,height);
    for(let row=-1;row<=height/size+1;row++){
      const y=row*size+shift-size, id=row-Math.floor(distance/size);
      for(let column=0;column<Math.ceil(road/size)+1;column++)for(const side of [0,1]){
        const a=side?road+LANE*LANES+14+column*size:road-14-size-column*size;
        const luck=chance(id*7+column*31+side*101);
        if(luck<.42){                            // a tiled Ankara roof
          const [tile,ridge,wall]=day?['#c8694a','#e08c66','#e8d8b8']:['#3a2f50','#54416a','#262a4e'];
          box(day?'#6f9152':'#0e1a30',a+5,y+6,32,31);
          box(wall,a+3,y+3,32,31);box(tile,a+4,y+4,30,29);box(ridge,a+4,y+17,30,2);
          for(let k=8;k<32;k+=5)if(k!==18)box(day?'#b0573c':'#2f2744',a+4,y+k,30,1);
          box(day?'#7a4436':'#1c1a36',a+24,y+8,5,5);
          if(!day&&luck<.26)box('#ffc266',a+9,y+23,5,4);
        }else if(luck<.86){                      // trees
          for(const [dx,dy] of luck<.62?[[6,6],[21,20]]:[[13,12]]){
            box(day?'#5d7f42':'#0d182c',a+dx+2,y+dy+3,12,11);
            box(day?'#4f8a48':'#1d3b48',a+dx,y+dy+1,13,10);box(day?'#4f8a48':'#1d3b48',a+dx+2,y+dy-1,9,14);
            box(day?'#79b05c':'#2c5560',a+dx+3,y+dy+1,5,4);
          }
        }
      }
    }
  }
  function draw(){
    if(!g||!width)return;
    roadside();
    const w=LANE*LANES;
    box(day?'#cfc8b6':'#3a4064',road-9,0,w+18,height);      // pavement
    for(let y=(distance%12)-12;y<height;y+=12){
      box(day?'#b4ac98':'#2d3354',road-9,y,7,1);box(day?'#b4ac98':'#2d3354',road+w+2,y,7,1);
    }
    box(day?'#efe8d6':'#565c84',road-2,0,2,height);box(day?'#efe8d6':'#565c84',road+w,0,2,height);
    box(day?'#686c74':'#1c2036',road,0,w,height);
    for(let n=1;n<LANES;n++)for(let y=(distance%24)-24;y<height;y+=24)box(day?'#f4efe0':'#a7a9c4',road+n*LANE-1,y,1,11);
    if(!day)for(let k=0;k<5;k++){                // headlights, in flat steps
      g.globalAlpha=.07;box('#ffdf9a',x-k*2+1,taxiY()-(k+1)*11,WIDTH-2+k*4,(k+1)*11);g.globalAlpha=1;
    }
    for(const car of cars)vehicle(laneX(car.lane),car.y,car);
    vehicle(x,taxiY(),{length:LENGTH,body:'#ffc52e',dark:'#c7851a',kind:'taxi'});
    if(state==='over'){                          // bump
      const a=Math.round(x)+WIDTH/2,b=taxiY()-1;
      for(const [dx,dy,s,c] of [[-9,-3,5,'#ff7a3c'],[5,-4,5,'#ff7a3c'],[-4,-8,8,'#ffb23c'],[-2,-4,5,'#fff1c4'],[-13,-9,2,'#ffb23c'],[12,-10,2,'#ffb23c']])box(c,a+dx,b+dy,s,s);
    }
  }

  function tick(now){
    if(state!=='running')return;
    // Short, even steps, so a slow frame never jumps through a car.
    let time=Math.min(.1,(now-last)/1000);last=now;
    while(time>0&&state==='running'){step(Math.min(time,1/60));time-=1/60}
    draw();
    changed(state,metres(),best);
    if(state==='running')frame=requestAnimationFrame(tick);
  }
  function run(){
    cancelAnimationFrame(frame);
    set('running');
    last=performance.now();
    frame=requestAnimationFrame(tick);
  }
  reset();

  return {
    mount(canvas,onChange){g=canvas.getContext('2d');changed=onChange;set(state)},
    // Whole screen pixels per block, so every block comes out the same size.
    fit(w,h){
      if(!g||w<40||h<40)return;
      const scale=h<300?1.5:Math.max(2,Math.round(h/190));
      const place=(x-road)/LANE, before=taxiY();
      width=Math.ceil(w/scale);height=Math.ceil(h/scale);
      road=Math.floor((width-LANE*LANES)/2);
      x=road+place*LANE;
      if(state==='ready')x=laneX(lane);
      for(const car of cars)car.y+=taxiY()-before;
      g.canvas.width=width;g.canvas.height=height;
      g.canvas.style.width=width*scale+'px';g.canvas.style.height=height*scale+'px';
      draw();
    },
    daylight(on){day=on;draw()},
    start(){reset();run()},
    pause(){if(state==='running'){set('paused');draw()}},
    resume(){if(state==='paused')run()},
    steer(direction){if(state==='running')lane=Math.max(0,Math.min(LANES-1,lane+direction))},
    get state(){return state},
    source:()=>taxiGame.toString()
  };
})();
