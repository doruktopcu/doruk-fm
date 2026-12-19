// Draw in the image's own pixel space. Both layers share the same CSS crop.
const cityMotion = (() => {
  const canvas = document.getElementById('night');
  const screen = canvas.getContext('2d');
  // Everything that moves is drawn on the scenes' own grid of 2px blocks (PX in
  // tools/scenes.py). Moving things are drawn at full size and one point is taken
  // per block, which keeps their edges hard; the sky is drawn small to begin with.
  const PX=2,COLS=887,ROWS=444,onGrid=n=>Math.round(n/PX)*PX;
  function grid(full){
    const el=document.createElement('canvas'),k=full?PX:1;el.width=COLS*k;el.height=ROWS*k;
    const g=el.getContext('2d');
    if(!g)return null;
    g.scale(k/PX,k/PX);g.imageSmoothingQuality='high';
    const clear=g.clearRect.bind(g); // whole blocks only, so nothing is left behind
    g.clearRect=(x,y,w,h)=>{const a=Math.floor(x/PX)*PX,b=Math.floor(y/PX)*PX;clear(a,b,Math.ceil((x+w)/PX)*PX-a,Math.ceil((y+h)/PX)*PX-b)};
    return g;
  }
  const blocks=document.createElement('canvas').getContext('2d');
  if(blocks){blocks.canvas.width=COLS;blocks.canvas.height=ROWS;blocks.imageSmoothingEnabled=false}
  function show(from,to){
    let small=from.canvas;
    if(small.width>COLS){blocks.clearRect(0,0,COLS,ROWS);blocks.drawImage(small,0,0,COLS,ROWS);small=blocks.canvas}
    to.imageSmoothingEnabled=false;to.clearRect(0,0,1774,887);
    to.drawImage(small,0,0,COLS*PX,ROWS*PX);
  }
  // A glow in a few flat rings instead of a smooth blur.
  function rings(g,stops,count=4){
    const at=u=>{let k=0;while(k<stops.length-2&&u>stops[k+1][0])k++;const [a,p]=stops[k],[b,q]=stops[k+1],f=(u-a)/(b-a);return p+(q-p)*f};
    return (color,k=1)=>{for(let i=0;i<count;i++){const tone=`rgba(${color},${at((i+.5)/count)*k})`;g.addColorStop(i/count,tone);g.addColorStop((i+1)/count,tone)}return g};
  }
  let c = screen&&grid(true); // the street lends it to one vehicle at a time
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!c) return { transmit(){}, clock(){}, afterHours(){}, morse(){}, daylight(){}, scene(){} };
  let day=false;
  // Which view is showing. 2 and the hidden station share the skyline;
  // the others have their own plate. sun: sun or moon. tip: tower antenna.
  const views={
    0:{sun:[1120,196],tip:[1340,284],scale:.34},
    1:{sun:[1090,172],tip:[1218,420],scale:.3},
    3:{sun:[1290,222],tip:[1097,427],scale:.36}
  };
  const skyline={sun:[1010,172],tip:[1328,219],scale:1};
  let place=0,view=views[0];
  const clamp = n => Math.min(1, Math.max(0,n));
  function smooth(n){
    n=clamp(n);
    return n*n*(3-2*n);
  }

  // These are actual panes. Lowering a shade reveals the ambient blue of
  // the building. Raising it restores the original light, curtains and all.
  // Hacettepe (campus-*.webp) stands over a few of the plate's own windows.
  const clear=([x,y])=>!(x>925&&x<1190&&y>565&&y<660);
  const flats = [
    [[1178,738,11,10]], [[351,746,5,8],[358,746,6,8]],
    [[1273,611,10,5]], [[678,702,8,9]], [[1239,689,6,8],[1248,689,8,7]],
    [[214,760,7,10],[222,760,8,10]], [[1087,752,11,10]],
    [[579,618,8,4]], [[1395,729,10,9]], [[959,656,7,7],[968,657,8,5]],
    [[545,710,9,8]], [[1162,633,11,5]], [[1545,654,8,6]],
    [[248,654,9,6]], [[1280,720,12,10]], [[1648,667,7,7]],
    [[38,730,7,8],[47,730,6,8]], [[839,718,7,7]], [[1322,707,4,6]],
    [[1129,718,7,8]], [[1673,762,7,9]], [[570,692,9,7]],
    [[1219,632,6,6],[1227,632,7,6]], [[995,645,9,6]],
    [[380,653,6,6]], [[1319,632,12,6]], [[1067,689,13,7]]
  ].filter(panes=>clear(panes[0])).concat([ // and windows of Hacettepe itself
    [[1107,605,6,5]],[[1065,635,6,5]],[[1155,615,6,5]],[[1037,605,6,5]],[[1093,615,6,5]],[[1065,615,6,5]],
    [[1155,635,6,5]],[[1037,635,6,5]],[[1135,615,12,5]],[[1065,625,6,5]],[[1093,635,6,5]],[[1135,605,12,5]]
  ]);
  const rooms = flats.map((panes,i)=>({
    panes, shade: i%3===0 || i===4 || i===14 ? 1 : 0,
    depth: .88+.09*Math.random(), start: -1, duration: 0
  }));
  let queue=rooms.slice(), nextSwitch=1.25, previousRoom;
  function paintRoom(room, amount){
    if(day||view!==skyline)return; // no lamps to switch in daylight or elsewhere
    c.globalAlpha=room.depth*amount;
    c.fillStyle='#031721';
    for(const [x,y,w,h] of room.panes){
      c.clearRect(x-1,y-1,w+2,h+2);
      if(amount>0)c.fillRect(x-.55,y-.42,w+1.1,h+.85);
    }
    c.globalAlpha=1;
  }
  function windows(t){
    if(t>=nextSwitch){
      if(!queue.length){
        queue=rooms.slice();
        for(let i=queue.length-1;i>0;i--){
          const j=Math.floor(Math.random()*(i+1));
          [queue[i],queue[j]]=[queue[j],queue[i]];
        }
        if(queue[0]===previousRoom)queue.reverse();
      }
      const room=queue.shift();
      room.start=t;
      room.duration=(room.shade ? .43 : .61)+Math.random()*.25;
      previousRoom=room;
      nextSwitch=t+1.42+Math.random()*1.78;
    }
    for(const room of rooms){
      if(room.start<0)continue;
      const u=(t-room.start)/room.duration;
      paintRoom(room,room.shade ? 1-smooth(u) : smooth(u));
      if(u>=1){room.shade=1-room.shade;room.start=-1}
    }
  }

  // Sparse foreground lights on the Ankara clock. Neighbours retire one
  // at a time, starting at 21:45, and return between 04:45 and 07:00.
  const lateFlats=[
    [245,798,10,8],[637,795,6,9],[1076,638,4,4],[588,777,5,6],[422,785,5,7],[1144,614,4,5],
    [26,675,5,4],[886,669,4,4],[533,730,7,6],[1715,758,4,9],[533,745,9,10],[1216,689,9,7],
    [1089,689,4,7],[1121,633,5,5],[831,676,5,5],[290,680,4,6],[1322,719,4,5],[1154,642,5,6],
    [326,673,4,5],[515,728,6,8],[1193,620,7,4],[1312,689,4,7],[56,675,6,4],[960,701,5,5],
    [1060,638,4,5],[752,705,7,5],[351,766,5,9],[200,689,4,4],[1224,718,6,9],[779,684,7,6],
    [620,776,6,9],[1167,614,5,4],[1042,638,4,6],[986,790,4,6],[1593,769,7,10],[1570,771,4,8],
    [742,638,4,4],[471,710,4,6],[1312,707,4,5],[653,794,12,10],[722,733,5,8],[1220,623,4,4],
    [96,749,5,9],[653,775,5,9],[634,689,6,6],[154,680,4,4],[1223,758,6,9],[903,656,4,4],
    [737,705,8,5],[588,795,10,9],[422,766,5,8],[187,761,5,7],[768,733,6,9],[1058,775,4,5],
    [468,675,5,5],[839,752,6,8],[181,688,5,5],[45,648,4,4],[142,748,8,8],[278,655,4,4],
    [245,779,4,8],[653,704,4,6],[389,672,4,4],[372,654,4,4],[736,750,12,10],[1048,656,4,4],
    [62,748,12,10],[415,673,4,5],[354,681,4,5],[1646,744,5,8],[954,768,8,10],[1646,782,4,9],
    [1204,633,4,6],[1064,731,5,10],[1178,718,6,9],[1352,769,7,7],[1224,738,6,9],[236,689,7,4]
  ].filter(clear).map(pane=>({panes:[pane],depth:.92}));
  let nightCount=0;
  function clock(h,m){
    const minutes=h*60+m;
    const local=minutes<720?minutes+1440:minutes;
    const night=smooth((local-1305)/335)*(1-smooth((local-1725)/135));
    const count=Math.round(night*lateFlats.length);
    if(!reduce.matches&&!document.hidden){
      for(let i=Math.min(count,nightCount);i<Math.max(count,nightCount);i++){
        paintRoom(lateFlats[i],i<count?1:0);
      }
    }
    nightCount=count;
  }

  // Two rooms on the same floor below Atakule. Switch the new room on
  // first. A quick retune can reverse the sequence from either point.
  const kitchen={panes:[[1282,768,14,10]],depth:.96,shade:0};
  const desk={panes:[[1310,768,14,11]],depth:.96,shade:1};
  let working=false,change=null;
  function afterHours(on){
    if(working===on)return;
    working=on;
    change={t:elapsed,desk:desk.shade,kitchen:kitchen.shade};
  }
  function apartment(t){
    if(!change)return;
    const dt=t-change.t;
    const lamp=smooth((dt-.18)/.36);
    const leaving=smooth((dt-1.32)/.53);
    desk.shade=working?change.desk*(1-lamp):change.desk+(1-change.desk)*leaving;
    kitchen.shade=working?change.kitchen+(1-change.kitchen)*leaving:change.kitchen*(1-lamp);
    paintRoom(desk,desk.shade);
    paintRoom(kitchen,kitchen.shade);
    if(dt>=1.85)change=null;
  }

  // Both carriageways are traced from the hills towards the foreground.
  // Integrate travel time once, accounting for perspective and foreshortening.
  function lane(x,y,curves){
    let time=0;
    const samples=[{x,y,time}];
    for(const [ax,ay,bx,by,ex,ey] of curves){
      const sx=x, sy=y;
      for(let i=1;i<=128;i++){
        const u=i/128,v=1-u;
        const nx=v*v*v*sx+3*v*v*u*ax+3*v*u*u*bx+u*u*u*ex;
        const ny=v*v*v*sy+3*v*v*u*ay+3*v*u*u*by+u*u*u*ey;
        const speed=14+22*smooth((ny-465)/256);
        time+=Math.hypot(nx-x,(ny-y)*1.85)/speed;
        x=nx;y=ny;
        samples.push({x,y,time});
      }
    }
    return {samples,time};
  }
  const inbound=lane(1615,476,[
    [1651,481,1680,485,1639,492],[1619,496,1566,501,1566,510],
    [1566,520,1648,532,1673,545],[1690,551,1699,556,1699,562],
    [1699,582,1624,600,1578,609],[1527,618,1423,632,1423,656],
    [1423,681,1552,700,1628,722]
  ]);
  const outbound=lane(1615,477,[
    [1655,483,1686,486,1641,494],[1619,498,1573,504,1573,510],
    [1573,517,1654,531,1680,544],[1698,551,1709,557,1709,562],
    [1709,585,1626,605,1581,613],[1534,623,1438,637,1438,656],
    [1438,676,1559,697,1657,718]
  ]);
  function position(route,time){
    const path=route.samples;
    let low=0,high=path.length-1;
    while(high-low>1){
      const i=(low+high)>>1;
      if(path[i].time<=time)low=i;else high=i;
    }
    const a=path[low],b=path[high],f=(time-a.time)/(b.time-a.time);
    const dx=b.x-a.x,dy=b.y-a.y;
    return [a.x+f*dx,a.y+f*dy,Math.atan2(1.85*dy,dx)];
  }
  function halo(x,y,r,rgb,alpha){
    if(day)alpha*=.3; // lamps barely show by day
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+rgb+','+alpha+')');
    g.addColorStop(.35,'rgba('+rgb+','+(alpha*.47)+')');
    g.addColorStop(1,'rgba('+rgb+',0)');
    c.fillStyle=g;
    c.fillRect(x-r,y-r,2*r,2*r);
  }
  const previousCars=[];
  function vehicle(route,t,offset,coming,bus=false,pullingIn=0){
    const u=((t/route.time+offset)%1);
    const [x,y,heading]=position(route,(coming?u:1-u)*route.time);
    const depth=smooth((y-465)/250);
    const size=.39+.61*depth;
    let visibility=smooth(Math.min(u,1-u)*28);
    // Trailing branches and rooftops briefly mask the nearest stretch.
    if(y>682){
      visibility*=smooth((Math.abs(x-1517)-3.8)/5)*smooth((Math.abs(x-1571)-6)/5);
    }
    if(visibility<=0)return;
    previousCars.push([Math.floor(x),Math.floor(y)]);
    c.save();
    c.translate(x,y-pullingIn*1.35);
    c.scale(size,size*.54);
    c.rotate(heading);
    c.globalAlpha=visibility*(.55+.45*depth);
    // A glimpse of dark bodywork separates headlamps from the road's
    // already bright, continuous amber lines.
    if(bus){
      // A blue dolmuş, a pale roof and a narrow row of lit passenger windows.
      c.fillStyle='#062437';c.fillRect(-9,-4.2,18,8.4);
      c.fillStyle='#30758c';c.fillRect(-8,-3.4,15,5.8);
      c.fillStyle='#88a8a8';c.fillRect(-7.8,-3.4,14,2.9);
      c.fillStyle=day?'#dfe8e2':'#ffcf87';
      for(let i=-6;i<6;i+=3)c.fillRect(i,.5,1.85,1.9);
      if(!day){c.fillStyle='#fff0be';c.fillRect(-9,.2,1.7,2.4)}
      c.translate(4.1,0);
    }else{
      c.fillStyle='rgba(5,22,32,.72)';
      c.fillRect(-4.25,-2.6,8.5,5.2);
      c.fillStyle='rgba(50,62,67,.9)';
      c.fillRect(-2.6,-1.65,3.5,3.3);
    }
    if(day){
      // Windscreen only: headlamps and tail lamps are off.
      if(!bus){c.fillStyle='#dfe8e2';c.fillRect(.6,-1.5,1.3,3)}
      c.restore();
      return;
    }
    const tint=coming?'255,229,170':'255,53,18';
    halo(3.6,0,bus?10+pullingIn*3:11,tint,coming?.75:.89);
    c.fillStyle=coming?'#fffef1':'#ff4222';
    for(const side of [-1,1]){
      c.fillRect(2.45,side*1.8-1.15,3.4,2.3);
      c.fillStyle=coming?'#fffef1':'#ff7350';
      c.fillRect(3.22,side*1.8-.7,1.8,1.4);
      c.fillStyle=coming?'#fffef1':'#ff4222';
    }
    c.restore();
  }
  function dolmus(t){
    // Run in the longer gap between outbound cars. The timetable is tied to
    // that lane so the following car never passes through the parked van.
    const dt=t%(4*outbound.time)-14;
    const braking=1.2, dwell=3.2;
    const arrival=outbound.time*.14;  // lamp at (1475,657)
    let travel=arrival;
    if(dt<0)travel+=dt<-braking?dt+braking/2:-dt*dt/(2*braking);
    if(dt>dwell){
      const d=dt-dwell;
      travel+=d<braking?d*d/(2*braking):d-braking/2;
    }
    if(travel<=0||travel>=outbound.time)return;
    const pullOver=smooth((dt+braking)/braking)*(1-smooth((dt-dwell)/braking));
    vehicle(outbound,travel,0,false,true,pullOver);
  }
  function traffic(t){
    // Clear the last set of lamps before drawing either lane.
    for(const [x,y] of previousCars)c.clearRect(x-22,y-15,45,31);
    previousCars.length=0;
    for(const f of [.07,.37,.58,.80])vehicle(inbound,t,f,true);
    for(const f of [.12,.33,.53,.88])vehicle(outbound,t,f,false);
    dolmus(t);
  }

  // Antenna tip in the original artwork. The beacon only transmits on tune.
  let signal=-1,codeStart=-1;
  function morse(){
    if(!reduce.matches&&!document.hidden)codeStart=performance.now();
  }
  // Its arcs are fine, smooth lines on a layer of their own (#signal): strongest at
  // the sides, gone at the tips, fainter as they travel. The lamp stays in blocks.
  const air=document.getElementById('signal').getContext('2d');
  let airUsed=false;
  function beacon(now){
    if(airUsed){air.clearRect(0,0,1774,887);airUsed=false}
    if(signal<0&&codeStart<0)return;
    airUsed=true;
    const S=2,[x,y]=view.tip.map(n=>Math.floor(n/S)),reach=Math.max(.62,view.scale);
    const cx=(x+.5)*S,cy=(y+.5)*S;
    const lamp=glow=>{
      if(glow<=0)return;
      const size=view===skyline?3:2;
      if(!day){
        const r=size*9,g=air.createRadialGradient(cx,cy,0,cx,cy,r);
        g.addColorStop(0,'rgba(255,60,20,.55)');g.addColorStop(.4,'rgba(255,60,20,.16)');g.addColorStop(1,'rgba(255,60,20,0)');
        air.globalAlpha=glow;air.fillStyle=g;air.fillRect(cx-r,cy-r,2*r,2*r);
      }
      screen.globalAlpha=glow;
      for(let j=-size;j<=size;j++)for(let i=-size;i<=size;i++){
        const d=Math.hypot(i,j);
        if(d>size+.3)continue;
        screen.fillStyle=day?'#ee5a2a':d<.5?'#fff0c4':d<1.5?'#ff8a52':'#f5331a';
        screen.fillRect((x+i)*S,(y+j)*S,S,S);
      }
      screen.globalAlpha=1;
    };
    if(codeStart>=0){
      const t=(now-codeStart)/1000;
      for(const [at,duration] of plateCode)if(t>=at&&t<=at+duration)lamp(smooth((t-at)/.036)*smooth((at+duration-t)/.054));
      if(t>plateCode.at(-1)[0]+plateCode.at(-1)[1])codeStart=-1;
    }
    if(signal>=0){
      const seconds=Math.max(0,(now-signal)/1000);
      if(seconds>=2.42)signal=-1;
      else{
        lamp(smooth(seconds/.12)*(1-smooth((seconds-1.5)/.9)));
        for(let k=0;k<3;k++){
          const p=(seconds-k*.34)/1.74;
          if(p<=0||p>=1)continue;
          const r=(9+115*(1-Math.pow(1-p,1.22)))*reach,rgb=day?'176,84,38':'232,160,92';
          const light=air.createLinearGradient(0,cy-r*.76,0,cy+r*.76);
          for(const [at,a] of [[0,0],[.25,.4],[.5,1],[.75,.4],[1,0]])light.addColorStop(at,`rgba(${rgb},${a})`);
          air.globalAlpha=.85*smooth(p/.14)*(1-smooth((p-.25)/.75));
          air.lineWidth=2.1-.8*p;air.strokeStyle=light;
          for(const angle of [0,Math.PI]){air.beginPath();air.arc(cx,cy,r,angle-.88,angle+.88);air.stroke()}
        }
      }
    }
    air.globalAlpha=1;
  }
  // Far above the ridge, two tiny navigation lights and a soft strobe.
  let nextFlight=30+Math.random()*12, plane=null;
  function sky(t,now){
    if(plane)c.clearRect(plane[0]-10,plane[1]-9,21,19);
    plane=null;
    const dt=t-nextFlight;
    if(dt<0)return;
    if(dt>36){nextFlight=t+135+Math.random()*60;return}
    const x=1790-29*dt,y=95+2.15*dt;
    plane=[Math.floor(x),Math.floor(y)];
    const pulse=Math.pow(Math.max(0,Math.cos(2*Math.PI*dt/1.38)),24);
    c.save();
    c.globalAlpha=smooth(dt/3)*smooth((36-dt)/7)*.85;
    halo(x+2.8,y+1.2,3.2,'254,82,46',.77);
    halo(x-2.8,y-1,2.9,'160,216,209',.7);
    halo(x,y,6,'255,239,217',pulse*.67);
    c.fillStyle=day?'#435862':'rgba(255,241,210,'+(.26+.7*pulse)+')';
    c.fillRect(x-1,y-.8,2,1.6);
    c.restore();
  }
  // Daylight: a sun and slow clouds on their own canvas, behind the hills.
  // Clouds are built from the same blocks as the pixel artwork.
  const skyScreen=document.getElementById('sky').getContext('2d'),sky2d=grid();
  sky2d.imageSmoothingEnabled=false;
  const sunlit=['#ffffff','#f8fbf8','#dfecef','#c3dbe6'],moonlit=['#34525f','#1b3542','#142b37','#0e222d'],indigo=['#3b4576','#1f2750','#181e42','#111634'];
  function cloud(puffs,[rim,body,shade,base]=sunlit){
    const s=PX,el=document.createElement('canvas'),d=el.getContext('2d');
    puffs=puffs.map(p=>p.map(n=>Math.round(n*4/PX)));
    const w=Math.max(...puffs.map(p=>p[0]+p[2]))+1,h=Math.max(...puffs.map(p=>p[1]))+1;
    el.width=w*s;el.height=h*s;
    // A flat base, tucked in at both ends.
    const inside=(x,y)=>{
      const tuck=Math.max(0,y-h+5)*2;
      return y<h&&x>=tuck+1&&x<w-tuck-1&&puffs.some(([a,b,r])=>(x-a)**2+((Math.min(y,b)-b)*1.15)**2<r*r);
    };
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      if(!inside(x,y))continue;
      const edge=!inside(x,y-1)||!inside(x+1,y-1);
      const low=y/h+((x+y)%2)*.07;
      d.fillStyle=edge?rim:low>.86?base:low>.68?shade:body;
      d.fillRect(x*s,y*s,s,s);
    }
    return el;
  }
  const shapes={
    cumulus:[[9,15,8],[20,11,10],[33,9,9],[44,13,8],[54,16,6],[28,17,9]],
    small:[[6,9,5],[14,7,7],[24,9,6],[31,11,4]],
    wisp:[[8,8,6],[17,7,7],[27,6,6],[37,8,7],[47,9,5]]
  };
  // shape, start x, y, pixels per second, opacity
  const flock=(list,tones)=>list.map(([shape,...rest])=>[cloud(shapes[shape],tones),...rest]);
  const clouds=flock([['wisp',120,62,2.2,.7],['cumulus',1440,92,4.2,.96],['small',640,196,3.1,.9],
    ['cumulus',250,236,3.6,.82],['small',1130,74,2.7,.8],['wisp',1500,262,2.4,.75]],sunlit);
  const nightClouds=flock([['cumulus',1430,118,2.6,.9],['wisp',1060,262,1.7,.85],['small',700,92,2.1,.85],
    ['wisp',330,92,1.4,.7],['small',1560,268,1.9,.8]],moonlit);
  const indigoClouds=nightClouds.map(([,...rest],i)=>[cloud(shapes[['cumulus','wisp','small','wisp','small'][i]],indigo),...rest]);
  function drift(d,list,t){
    for(const [sprite,start,top,speed,alpha] of list){
      const span=1774+sprite.width;
      d.globalAlpha=alpha;
      d.drawImage(sprite,onGrid((start+t*speed+sprite.width)%span-sprite.width),onGrid(top));
    }
    d.globalAlpha=1;
  }
  let lastSky=-1;
  // In the window view only the opening shows sky.
  function opening(d){
    d.save();
    if(place!==0)return;
    d.beginPath();d.moveTo(904,110);d.lineTo(1664,80);d.lineTo(1664,768);d.lineTo(904,768);d.clip();
  }
  // By night a crescent takes the sun's place, on the same grid.
  // The same stars every visit. They thin out towards the horizon and stay
  // faint on the left, where the station text sits.
  const stars=[];
  for(let i=1,seed=6;i<=150;i++){
    const next=()=>(seed=seed*16807%2147483647)/2147483647;
    const x=Math.round(next()*1770),y=Math.round(22+next()*400),keep=next(),glow=next(),phase=next()*6.28;
    if(keep<y/520)continue;
    const quiet=x<680&&y>150;
    stars.push([onGrid(x),onGrid(y),glow>.86&&!quiet?3:2,(quiet?.3:.5)+.4*glow*(quiet?.4:1),phase,glow>.55]);
  }
  // The daylight plate has a clear sky, so its outline also cuts the night
  // clouds and stars away from Atakule and the hills.
  const outline=document.querySelector('.panorama img.day');
  function nightSky(t){
    const step=Math.floor(t*6);
    if(step===lastSky||!outline.complete||!outline.naturalWidth)return;
    lastSky=step;
    const d=sky2d,[x,y]=view.sun;
    d.clearRect(0,0,1774,887);
    opening(d);
    d.fillStyle=rings(d.createRadialGradient(x,y,0,x,y,96),[[0,.14],[.4,.08],[1,.02]],3)('210,220,222');
    d.beginPath();d.arc(x,y,96,0,7);d.fill();
    for(const [sx,sy,size,alpha,phase,twinkle] of stars){
      if(Math.hypot(sx-x,sy-y)<62)continue;
      d.globalAlpha=alpha*(twinkle?.68+.32*Math.sin(t*(.7+phase*.12)+phase):1);
      d.fillStyle=phase>5?'#ffd9a0':phase<1.2?'#bfe0e4':'#fff4dc';
      if(size===2)d.globalAlpha*=.7;
      d.fillRect(sx,sy,PX,PX);
      if(size===3){d.globalAlpha*=.3;d.fillRect(sx-PX,sy,PX*3,PX);d.fillRect(sx,sy-PX,PX,PX*3)}
    }
    d.globalAlpha=1;
    for(let v=-18;v<=18;v++)for(let u=-18;u<=18;u++){
      const r=Math.hypot(u,v)/1.5,bite=Math.hypot(u/1.5-5.6,v/1.5+2.4);
      if(r>11.6||bite<10.5)continue;
      d.fillStyle=bite<11.7?'#cdbf9f':r>10.7&&u<0?'#fff8e4':'#ffedc8';
      d.fillRect(onGrid(x)+u*PX,onGrid(y)+v*PX,PX,PX);
    }
    drift(d,view===skyline?nightClouds:indigoClouds,t);
    d.restore();
    if(view===skyline){ // the other plates cover the sky themselves
      d.globalCompositeOperation='destination-out';
      d.drawImage(outline,0,0,1774,887);
      d.globalCompositeOperation='source-over';
    }
    show(d,skyScreen);
  }
  function daySky(t){
    const step=Math.floor(t*8);
    if(step===lastSky)return;
    lastSky=step;
    const d=sky2d,[x,y]=view.sun;
    d.clearRect(0,0,1774,887);
    opening(d);
    if(place===0){
      // Behind the window the page itself is a wall, so paint the sky here.
      const air=d.createLinearGradient(0,60,0,480);
      air.addColorStop(0,'#a6d7ea');air.addColorStop(.6,'#c9e6ec');air.addColorStop(1,'#fdeecb');
      d.fillStyle=air;d.fillRect(880,50,820,740);
    }
    d.fillStyle=rings(d.createRadialGradient(x,y,0,x,y,260),[[0,.8],[.3,.5],[.6,.22],[1,.06]],5)('255,238,182');
    d.beginPath();d.arc(x,y,260,0,7);d.fill();
    // Broad shafts that lean and breathe very slowly.
    for(let i=0;i<9;i++){
      const a=.18+i*.35+.03*Math.sin(t*.11+i),spread=.045+.02*(i%3);
      const shaft=d.createRadialGradient(x,y,40,x,y,620);
      d.fillStyle=rings(shaft,[[0,1],[1,.1]],5)('255,246,208',.3+.06*Math.sin(t*.23+i*1.7));d.beginPath();d.moveTo(x,y);
      d.lineTo(x+620*Math.cos(a-spread),y+620*Math.sin(a-spread));
      d.lineTo(x+620*Math.cos(a+spread),y+620*Math.sin(a+spread));d.fill();
    }
    for(let v=-22;v<=22;v++)for(let u=-22;u<=22;u++){
      const r=Math.hypot(u,v)/1.5;
      if(r>14.7)continue;
      d.fillStyle=r>12.8?'#ffe08a':'#fff6cf';
      d.fillRect(onGrid(x)+u*PX,onGrid(y)+v*PX,PX,PX);
    }
    drift(d,clouds,t);
    d.restore();
    show(d,skyScreen);
  }
  // Drawn by tools/scenes.py, one picture for night and one for day.
  const pictures=name=>['night','day'].map(time=>document.getElementById(name+'-'+time));
  const cats=pictures('cat');
  const ready=el=>el.complete&&el.naturalWidth>0;
  function windowsill(t){
    // Cursors blinking on the desk's two screens.
    if(t%1.1<.62||reduce.matches){
      c.fillStyle=day?'#d9e6ea':'#dfe7ff';
      c.fillRect(546,702,3,6);c.fillRect(222,747,3,6);
    }
    // Steam: a few slow curls that thin out as they climb.
    for(let i=0;i<3;i++)for(let k=0;k<26;k++){
      const u=k/26,x=1326+i*9+(3+15*u)*Math.sin(u*5.2+i*2.1-t*(.75+i*.12)),y=694-k*5;
      const a=Math.sin(Math.PI*Math.min(1,u*1.12))*(.55+.45*Math.sin(u*7-t*1.1+i*1.9));
      if(a<=.04)continue;
      c.globalAlpha=a*(day?.5:.24);c.fillStyle=day?'#ffffff':'#ffe6cf';
      c.beginPath();c.arc(x,y,2+2.6*u,0,7);c.fill();
    }
    c.globalAlpha=1;
  }
  const street=(()=>{
    // Two lanes each way. Every vehicle keeps one steady pace, except the dolmuş
    // and the bus, which pull in at the stop. The whole street repeats every 36 s.
    //
    // near says how close something is: 1 is a few car lengths ahead, .11 is the
    // crest of the hill, 9 is behind us and out of the picture. A steady pace
    // is a steady change in its logarithm.
    const around=36,tuneIn=9.15; // the taxi has just passed when you tune in
    const crest=.11,behind=9,span=Math.log(behind/crest);
    const stop=1.15,toStop=Math.log(behind/stop),brake=4,pace=.3;
    // lane: 0 is the left kerb, 1 the right one, as in tools/scenes.py.
    const groundAt=near=>650+82*near;
    const laneAt=(lane,y)=>(1104-7.667*(y-664))*(1-lane)+(1260+2.677*(y-662))*lane;
    // In step with the road, so a car's edges run along its lane. Only right up
    // close does it stop growing, to leave room for the rest of the picture.
    const sizeAt=near=>near/(1+(near/2.2)**4)**.25;
    const vanish=[1224,649]; // where all the lanes meet
    const vehicle=(name,lane,at,wide,lamp,more)=>({img:pictures(name),lane,at,wide,lamp,...more});
    // Colours are [night, day]: bodywork, then the part above the waistline.
    const yellow=[['#c4761a','#e3a71c']],red=[['#7a1d2a','#ab302c']],white=[['#7b82ac','#d3d7d4']],green=[['#1f4552','#31766f']];
    const blue=[['#335f90','#3474a8'],['#959ec0','#dfe3e0']],city=[['#7c2832','#b23631'],['#9fa6c8','#e2e3dc']];
    const vehicles=[
      vehicle('taxi',.636,0,135,[.155,.62],{sign:{at:.064,room:.62,texts:['TAKSİ']},pace:.24,paint:yellow,band:true}),
      vehicle('hatch',.636,12,135,[.115,.6],{pace:.24,paint:red,hatch:true}),
      vehicle('sedan',.636,24,135,[.155,.62],{pace:.24,paint:white}),
      vehicle('dolmus',.859,5,143,[.11,.68],{sign:{at:.1125,room:.84,texts:['KIZILAY ULUS','KIZILAY']},wait:5,paint:blue,long:3,panes:4}),
      vehicle('bus',.859,22.5,155,[.11,.62],{sign:{at:.126,room:.8,lit:true,texts:['104 BEYTEPE','104']},wait:7.5,paint:city,long:4.4,panes:6}),
      vehicle('front-taxi',.369,3,135,[.16,.61],{sign:{at:.064,room:.62,texts:['TAKSİ']},pace:.34,facing:true,paint:yellow,band:true}),
      vehicle('front-sedan',.369,20,135,[.16,.61],{pace:.34,facing:true,paint:green}),
      vehicle('front-dolmus',.156,11,143,[.16,.66],{sign:{at:.1175,room:.84,texts:['ULUS KIZILAY','ULUS']},pace:.34,facing:true,paint:blue,long:3,panes:4})
    ];
    // Where a vehicle is, some seconds after it set off: how near, how far it has
    // sunk behind the crest (0 to 1), and what its lights are doing.
    function progress(v,age){
      let gone=age*(v.pace||pace),braking=false,blink=0;
      if(v.wait){
        const ramp=pace*brake/2,slowing=(toStop-ramp)/pace,halt=slowing+brake,go=halt+v.wait;
        if(age<slowing)gone=age*pace;
        else if(age<halt){const u=age-slowing;gone=toStop-ramp+pace*u-pace*u*u/(2*brake);braking=true}
        else if(age<go){gone=toStop;braking=true}
        else if(age<go+brake){const u=age-go;gone=toStop+pace*u*u/(2*brake)}
        else gone=toStop+ramp+(age-go-brake)*pace;
        blink=age>slowing-1&&age<halt?1:age>go-1.2&&age<go+2.5?-1:0;
      }
      const sinking=3.2;
      if(v.facing){
        if(age<sinking)return {near:crest,sunk:1-age/sinking};
        gone=(age-sinking)*v.pace;
        return gone<span?{near:crest*Math.exp(gone),sunk:0}:null;
      }
      const left=Math.max(0,gone-span)/(v.pace||pace);
      return left<sinking?{near:behind*Math.exp(-Math.min(gone,span)),sunk:left/sinking,braking,blink}:null;
    }
    function beam(x,y,r,color,strength){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      c.fillStyle=rings(g,[[0,1],[1,0]],3)(color,strength*.8);c.fillRect(x-r,y-r,r*2,r*2);
    }
    // Roof signs, in letters of a few blocks. The panel is always there and grows with
    // the vehicle; it carries the longest text it has room for, or none while far away.
    const letters={T:'xxx.x..x..x..x.',A:'.x.x.xxxxx.xx.x',K:'x.xx.xxx.x.xx.x',S:'.xxx...x...xxx.',I:'xxxxx',İ:'x.xxx',Z:'xxx..x.x.x..xxx',L:'x..x..x..x..xxx',
      Y:'x.xx.x.x..x..x.',U:'x.xx.xx.xx.xxxx',B:'xx.x.xxx.x.xxx.',E:'xxxx..xx.x..xxx',P:'xx.x.xxx.x..x..',1:'.xxx.x.x.x',0:'xxxx.xx.xx.xxxx',4:'x.xx.xxxx..x..x',' ':'.....'};
    const lettersWide=text=>[...text].reduce((sum,ch)=>sum+letters[ch].length/5+1,-1);
    function sign(x,y,room,texts,tone,panel){
      const w=Math.max(2,Math.round(room/PX)),full=lettersWide(texts[0])+2,text=texts.find(each=>lettersWide(each)+2<=w);
      const size=Math.max(1,Math.floor(w/full)); // letters double once there is room
      const h=text?Math.max(7,Math.min(7*size+2,Math.round(w*7/full))):Math.max(1,Math.min(6,Math.round(w*6/(lettersWide(texts[texts.length-1])+2))));
      const left=Math.round(x/PX-w/2),top=Math.round(y/PX-h/2)+1;
      c.fillStyle=panel;c.fillRect(left*PX,(top-1)*PX,w*PX,h*PX);
      if(!text){ // too far to read: a row of specks where the letters will be
        c.fillStyle=tone;const rows=h>4?2:1;
        if(h>2)for(let k=1;k<w-1;k+=k%4===2?2:1)c.fillRect((left+k)*PX,(top-1+Math.floor((h-rows)/2))*PX,PX,rows*PX);
        return;
      }
      let at=left+Math.floor((w-lettersWide(text)*size)/2);
      const first=top-1+Math.round((h-5*size)/2),b=size*PX;
      c.fillStyle=tone;
      for(const ch of text){
        const bits=letters[ch],across=bits.length/5;
        for(let k=0;k<bits.length;k++)if(bits[k]==='x')c.fillRect(at*PX+k%across*b,first*PX+Math.floor(k/across)*b,b,b);
        at+=(across+1)*size;
      }
    }
    // The end nearest to us is a picture; the side that shows is built here, as
    // a solid reaching back towards the point where the lanes meet.
    // Each vehicle is set in blocks on a sheet of its own, then laid down exactly
    // where it is, so it keeps its pixels but glides instead of hopping between them.
    // It is redrawn at a new size only every 7%, and scaled smoothly in between.
    const sheet=grid(true),coarse=grid();
    sheet.imageSmoothingQuality='high';coarse.imageSmoothingEnabled=false;
    function drive(t,v,at){
      const img=v.img[day?1:0];
      if(!ready(img))return;
      const exact=Math.max(PX,v.wide*sizeAt(at.near)),w=Math.max(PX*2,Math.round(Math.exp(Math.round(Math.log(exact)/.07)*.07)/PX/2)*PX*2),size=w/v.wide,tall=img.naturalHeight/img.naturalWidth,h=w*tall;
      const pulledIn=v.wait?.033*Math.exp(-((Math.log(at.near/stop)/.5)**2)):0;
      const ground=groundAt(at.near),realX=laneAt(v.lane+pulledIn,ground),realY=ground+at.sunk*h*1.05,x=onGrid(realX),y=onGrid(realY);
      const reach=(v.long||(v.hatch?2.05:2.35))*v.wide/135/8.5*size;
      const vx=(vanish[0]-realX)*size/at.near,vy=(vanish[1]-ground)*size/at.near;
      const shrink=back=>1/(1+reach*back);
      // across: -.5 to .5 of the width; up: in widths; back: 0 this end, 1 the far one.
      const point=(across,up,back)=>{const k=shrink(back);return [x+vx*(1-k)+across*w*k,y+vy*(1-k)-up*w*k]};
      const shape=(points,tone)=>{c.fillStyle=tone;c.beginPath();for(const p of points)c.lineTo(...point(...p));c.closePath();c.fill()};
      const n=day?1:0,side=x<vanish[0]?1:-1;
      const far=[point(-.8,0,1),point(.8,1.35,1)],even=(n,most)=>Math.min(most,Math.max(0,Math.round(n/PX)*PX));
      const x0=even(Math.min(x-w*.8,far[0][0]),1774),x1=even(Math.max(x+w*.8,far[1][0]),1774),y0=even(Math.min(y-Math.max(h,w)*1.35,far[1][1]),888),y1=even(y+Math.max(w*.3,90*size),888);
      if(x1<=x0||y1<=y0)return;
      const road=c;c=sheet;c.clearRect(0,0,1774,888); // all of it, or a neighbour's edge bleeds in
      c.save();
      if(!at.sunk){
        c.globalAlpha=day?.32:.6;
        shape([[-.5,0,-.03],[.5,0,-.03],[.53,0,.5],[.5,0,1.03],[-.5,0,1.03],[-.53,0,.5]],day?'#39434a':'#03041a');
        if(!day)for(const s of [-1,1])for(let k=0;k<20;k++){
          const wide=(9-k*.28)*(1+.35*Math.sin(k*2.3+t*5+s))*size;
          c.globalAlpha=(v.facing?.4:.7)*(1-k/20);c.fillStyle=v.facing?(k%3?'#b9a67c':'#ffe9b8'):k%3?'#c4231b':'#ff5638';
          c.fillRect(x+s*w*(.5-v.lamp[0])-wide,y+(4+k*4)*size,wide*2,Math.max(.6,2*size));
        }
        c.globalAlpha=1;
      }
      const body=v.paint[0][n],upper=(v.paint[1]||v.paint[0])[n],glass=['#161c42','#3a5059'][n],shine=['#2a3468','#6c8a95'][n],black=['#05060f','#1f2224'][n],seam=['#0d1030','#00000030'][n];
      const edge=(v.panes?.453:.462)*side,flank=(points,tone,across=edge)=>shape(points.map(([back,up,a])=>[a===undefined?across:a*side,up,back]),tone);
      // Wheels are solid too, so the pair at this end and the side agree.
      const long=v.long||(v.hatch?2.05:2.35),rim=v.long>4?.19:v.panes?.17:.165,axles=v.long>4?[.2,.8]:v.panes?[.18,.8]:[.2,.79];
      const round=(b,r)=>Array.from({length:18},(_,k)=>[b+Math.cos(k*Math.PI/9)*r/long,rim+Math.sin(k*Math.PI/9)*r]);
      for(const b of [...axles].reverse())for(const s of [-side,side]){
        if(s!==side&&b>.5)continue; // the far one at the other end would only show as a stray
        const tyre=round(b,rim);
        const out=Math.abs(edge),inn=out-.1,tread=['#030409','#111415'][n];
        shape(tyre.map(([back,up])=>[s*inn,up,back]),tread);
        tyre.forEach(([back,up],k)=>{const [b1,u1]=tyre[(k+1)%18];shape([[s*inn,up,back],[s*out,up,back],[s*out,u1,b1],[s*inn,u1,b1]],tread)});
        shape(tyre.map(([back,up])=>[s*out,up,back]),black);
      }
      shape([[-.36,.1,.3],[-.36,.2,.3],[.36,.2,.3],[.36,.1,.3]],['#05060f','#24282a'][n]); // the dark underneath
      // A car is closed all round: bonnet, boot and roof, then the far screen.
      const f=v.facing,set=f?.25:v.hatch?.02:.13,to=f?.9:v.hatch?.76:.72;
      const low=.425,high=.63,ins=.325,roof=.235;
      const profile=f?[[0,.37],[.06,.39],[.3,.43],[.94,.42],[1,.37]]:[[0,.38],[.05,.42],[.74,.43],[.97,.37],[1,.31]];
      const shoulder=u=>.462-Math.max(0,u-.35)*.95,bumper=['#23264a','#4b5357'][n];
      if(!v.panes){
        const deck=['#ffffff16','#ffffff3d'][n];
        shape([[-.462,.13,1],[-.462,profile[4][1],1],[.462,profile[4][1],1],[.462,.13,1]],body);
        for(let k=3;k>=0;k--){
          const [b0,u0]=profile[k],[b1,u1]=profile[k+1],w0=shoulder(u0),w1=shoulder(u1),quad=[[-w0,u0,b0],[w0,u0,b0],[w1,u1,b1],[-w1,u1,b1]];
          shape(quad,body);shape(quad,deck);
        }
        // Mirrors sit by the front pillar, the far one behind the cabin.
        const mirror=s=>{const b=f?set+.04:to-.1;shape([[s*.36,.45,b],[s*.5,.45,b],[s*.515,.5,b],[s*.5,.545,b],[s*.42,.545,b]],upper);shape([[s*.43,.465,b-.004],[s*.495,.465,b-.004],[s*.505,.5,b-.004],[s*.495,.53,b-.004],[s*.44,.53,b-.004]],f?body:shine)};
        if(!f)mirror(-side);
        shape([[-ins,low,to],[-roof,high,to-.14],[roof,high,to-.14],[ins,low,to]],upper);
        shape([[-roof,high,set],[roof,high,set],[roof,high,to-.14],[-roof,high,to-.14]],upper);
        shape([[-ins,low,set],[-roof,high,set],[-roof,high,to-.14],[-ins,low,to]],upper);
        shape([[ins,low,set],[roof,high,set],[roof,high,to-.14],[ins,low,to]],upper);
        v.mirror=mirror;
      }else{
        const bus=v.long>4,top=bus?1.16:.97,a=bus?.425:.385,crown=bus?1.2:1.018,ca=bus?.385:.35,waist=bus?.63:.53;
        shape([[-.455,.13,1],[-.455,waist,1],[.455,waist,1],[.455,.13,1]],body);
        shape([[-.455,waist,1],[-a,top,1],[-ca,crown,1],[ca,crown,1],[a,top,1],[.455,waist,1]],upper);
        shape([[-ca,crown,0],[ca,crown,0],[ca,crown,1],[-ca,crown,1]],upper);
        for(const s of [-1,1])shape([[s*a,top,0],[s*ca,crown,0],[s*ca,crown,1],[s*a,top,1]],upper);
        shape([[side*a,top,0],[side*ca,crown,0],[side*ca,crown,1],[side*a,top,1]],['#ffffff1c','#ffffff80'][n]);
        if(bus){
          const u=1.232;shape([[-.2,u,.5],[.2,u,.5],[.2,u,.02],[-.2,u,.02]],upper);
          shape([[side*.2,crown,.02],[side*.2,u,.02],[side*.2,u,.5],[side*.2,crown,.5]],['#6f77a3','#b9c0bf'][n]);
        }
        const mh=bus?.86:.62,mirror=s=>{for(const u of [.1,-.03])shape([[s*.36,mh+u+.025,.97],[s*.53,mh+u+.025,.97],[s*.53,mh+u-.005,.97],[s*.36,mh+u-.005,.97]],black);shape([[s*.475,mh+.13,.97],[s*.545,mh+.13,.97],[s*.545,mh-.06,.97],[s*.475,mh-.06,.97]],black);shape([[s*.485,mh+.115,.968],[s*.535,mh+.115,.968],[s*.535,mh-.045,.968],[s*.485,mh-.045,.968]],shine)};
        v.mirror=v.facing?()=>{}:mirror;v.mirror(-side);
      }
      if(side*(point(edge,.2,1)[0]-point(edge,.2,0)[0])>0){
        flank([[.04,.1],[.04,.2],[.96,.2],[.96,.1]],['#05060f','#24282a'][n]);
        if(v.panes){
          const bus=v.long>4,top=bus?1.16:.97,waist=bus?.63:.53,a=bus?.425:.385;
          flank([[0,.13],[0,waist],[1,waist],[1,.13]],body);
          flank([[0,waist],[0,top,a],[1,top,a],[1,waist]],upper);
          const lo=waist+.06,hi=bus?1.0:.86,slope=up=>.462-(.462-a)*(up-waist)/(top-waist);
          for(let k=0;k<v.panes;k++){
            const b0=.05+.9*k/v.panes,b1=.05+.9*(k+.86)/v.panes,b=b0+(b1-b0)*.45;
            flank([[b0,lo,slope(lo)],[b0,hi,slope(hi)],[b1,hi,slope(hi)],[b1,lo,slope(lo)]],glass);
            flank([[b0,lo,slope(lo)],[b0,hi,slope(hi)],[b,hi,slope(hi)],[b0+(b-b0)*.3,lo,slope(lo)]],shine);
          }
          flank([[0,.13],[0,.2],[1,.2],[1,.13]],seam);for(const b of [0,.965])flank([[b,.09],[b,bus?.142:.17],[b+.035,bus?.142:.17],[b+.035,.09]],bumper);
          for(const b of bus?[.12,.46,.72]:[.3,.7])flank([[b,.2],[b,waist-.03],[b+.004,waist-.03],[b+.004,.2]],seam);
          flank([[0,waist-.03],[0,waist],[1,waist],[1,waist-.03]],upper);
        }else{
          const from=set;
          flank([[0,.13],...profile.map(([b,u])=>[b,Math.min(u,.35)]),[1,.13]],body);
          for(let k=0;k<4;k++){
            const [b0,u0]=profile[k],[b1,u1]=profile[k+1];
            const strip=[[b0,Math.min(u0,.35)],[b0,u0,shoulder(u0)],[b1,u1,shoulder(u1)],[b1,Math.min(u1,.35)]];
            flank(strip,body);flank(strip,['#ffffff10','#ffffff2b'][n]);
          }
          const at2=(u,up)=>ins-(ins-roof)*(up-low)/(high-low);
          flank([[from,low,ins],[from,high,roof],[to-.14,high,roof],[to,low,ins]],upper);
          const win=(b0,b1,lean0,lean1)=>{const l=low+.025,u=high-.03;
            flank([[b0,l,at2(0,l)+.004],[b0+lean0,u,at2(0,u)+.004],[b1-lean1,u,at2(0,u)+.004],[b1,l,at2(0,l)+.004]],glass);
            flank([[b0,l,at2(0,l)+.004],[b0+lean0,u,at2(0,u)+.004],[b0+lean0+.06,u,at2(0,u)+.004],[b0+.03,l,at2(0,l)+.004]],shine)};
          const mid=(from+to)/2;win(from+.035,mid-.015,f?.03:.01,0);win(mid+.015,to-.04,0,.08);
          for(const b of [from+.1,mid,to-.05])flank([[b,.16],[b,.41],[b+.008,.41],[b+.008,.16]],seam);
          flank([[0,.13],[0,.19],[1,.19],[1,.13]],seam);for(const b of [0,.93])flank([[b,.11],[b,.18],[b+.07,.18],[b+.07,.11]],bumper);
          if(v.band)for(let k=0;k<22;k++)flank([[k/22,.352+(k%2)*.014],[k/22,.366+(k%2)*.014],[(k+1)/22,.366+(k%2)*.014],[(k+1)/22,.352+(k%2)*.014]],black);
        }
        if(!f)v.mirror(side);
        // Rims and arches only where enough of the side shows to carry them.
        const seenSide=Math.abs(point(edge,.2,1)[0]-point(edge,.2,0)[0])/w;
        for(const b of axles){
          if(seenSide>.1)flank(round(b,rim+.02).filter(([,up])=>up>.13),['#05060f','#15181a'][n]);
          flank(round(b,rim),['#10121f','#2a2e31'][n]);
          if(seenSide>.1){
            flank(round(b,rim*.64),day?'#c3c9ca':'#636a96');flank(round(b,rim*.5),day?'#8f979a':'#454b74');
            flank(round(b,rim*.18),day?'#e4e8e8':'#8087b3');
          }
        }
      }
      // The cabin of a car stands further back than its boot or bonnet.
      const iw=img.naturalWidth,ih=img.naturalHeight;
      const keep=v.long>4?.9325:v.panes?.9:.848;
      if(v.panes)c.drawImage(img,0,0,iw,ih*keep,x-w/2,y-h,w,h*keep);
      else{
        const cut=.5,k=shrink(set),cx=x+vx*(1-k),cy=y+vy*(1-k);
        c.drawImage(img,0,0,iw,ih*cut,cx-w*k/2,cy-h*k,w*k,h*k*cut);
        const join=.4;c.drawImage(img,0,ih*join,iw,ih*(keep-join),x-w/2,y-h*(1-join),w,h*(keep-join));
      }
      if(v.sign){
        const k=v.panes?1:shrink(set),cx=v.panes?x:x+vx*(1-k),cy=v.panes?y:y+vy*(1-k);
        sign(cx,cy-h*k*(1-v.sign.at),w*k*v.sign.room,v.sign.texts,v.sign.lit?'#ffb338':'#14141c',v.sign.lit?['#10121f','#23282a'][n]:['#ffe9b0','#fff6d8'][n]);
      }
      for(const s of [-1,1]){
        const lx=x+s*w*(.5-v.lamp[0]),ly=y-h+h*v.lamp[1];
        if(v.facing&&!day){beam(lx,ly,w*.2,'255,236,190',.55);beam(lx,ly,w*.09,'255,255,240',1)}
        if(at.braking)beam(lx,ly,w*(day?.07:.12),'255,60,40',day?.45:.65);
        if(at.blink===s&&t%.8<.45)beam(lx,ly,w*(day?.09:.12),'255,190,50',.9);
      }
      c.restore();c=road;
      const box=[x0,y0,x1-x0,y1-y0],cells=box.map(n=>n/PX),k=exact/w;
      coarse.clearRect(0,0,1774,888);coarse.drawImage(sheet.canvas,...box,...box);
      sheet.clearRect(0,0,1774,888);sheet.imageSmoothingEnabled=false;sheet.drawImage(coarse.canvas,...cells,...box);sheet.imageSmoothingEnabled=true;
      c.save();
      if(at.sunk){c.beginPath();c.rect(0,0,1774,ground+1);c.clip()}
      c.drawImage(sheet.canvas,...box,realX+(x0-x)*k,realY+(y0-y)*k,box[2]*k,box[3]*k);
      c.restore();
    }
    // People at the stop. Each has a list of [second, x, y] to pass through; the
    // door is hidden by the vehicle, so whoever reaches it has got on.
    const door=[1418,727];
    const looks=[
      {coat:'#3f8a95',hair:'#3a2a22',legs:'#3b4456',bag:'#c98a3a'},
      {coat:'#d9624f',hair:'#7a4a2c',legs:'#4a5a78'},
      {coat:'#e0a93f',hair:'#2d2420',legs:'#34404f',bag:'#8a4a3a'},
      {coat:'#6f8f4c',hair:'#1f1a1a',legs:'#4b4a48'},
      {coat:'#7d68a8',hair:'#5a3524',legs:'#2f3a52',bag:'#d9624f'},
      {coat:'#4f7fc0',hair:'#8a6a3c',legs:'#3d3d44'},
      {coat:'#c77f96',hair:'#2a1f1c',legs:'#5a5f6b',bag:'#3f6f8a'}
    ];
    const people=[
      // two for the dolmuş, which stands at the stop from 13.9 to 18.9
      {look:0,path:[[-3,1800,826],[4,1486,733],[14.8,1486,733],[16.2,...door]]},
      {look:1,path:[[-1,1800,822],[5.5,1514,742],[15.4,1514,742],[17.1,...door]]},
      // late, and running for it
      {look:2,run:true,path:[[9.6,1500,1230],[12,1506,960],[14.4,1508,812],[16.2,1502,746],[17.8,...door]]},
      // two for the bus, from 31.4 to 38.9
      {look:3,path:[[19,1800,826],[26,1486,733],[32.6,1486,733],[34,...door]]},
      {look:4,path:[[21,1800,822],[27.6,1514,742],[33.2,1514,742],[34.9,...door]]},
      {look:5,run:true,path:[[29.6,1500,1230],[32,1506,960],[34.4,1508,812],[36.3,1502,746],[37.9,...door]]},
      // and one who gets off it and walks home
      {look:6,path:[[35,...door],[36.6,1494,740],[44,1800,824]]}
    ];
    const mix=(a,b,k)=>{const at=n=>n[0]==='#'?[1,3,5].map(i=>parseInt(n.slice(i,i+2),16)):n.match(/\d+/g).map(Number),u=at(a),v=at(b);return `rgb(${u.map((n,i)=>Math.round(n+(v[i]-n)*k))})`};
    const atNight=looks.map(look=>Object.fromEntries(Object.entries(look).map(([part,tone])=>[part,mix(tone,'#141a45',.5)])));
    function walk(t,who,age){
      const path=who.path;
      let k=0;
      while(k<path.length-2&&age>path[k+1][0])k++;
      const [a,b]=[path[k],path[k+1]],u=(age-a[0])/(b[0]-a[0]),x=a[1]+(b[1]-a[1])*u,y=a[2]+(b[2]-a[2])*u;
      const moving=a[1]!==b[1]||a[2]!==b[2],side=Math.sign(b[1]-a[1])*Math.min(1,Math.abs(b[1]-a[1])/40);
      const size=sizeAt((y-650)/82)/sizeAt(1.1),h=104*size,tones=(day?looks:atNight)[who.look],skin=day?'#e2b594':'#8d6a72';
      // Built from whole blocks and moved in eight steps, like an old sprite sheet:
      // square head, flat shoulders, and limbs that bend at a marked knee and elbow.
      const tall=Math.max(9,Math.round(h/PX)),part=n=>Math.round(n*tall),least=(n,m)=>Math.max(m,part(n));
      const eighth=Math.PI/4,beat=(Math.floor((t*(who.run?11:6.5)+who.look)/eighth)+.5)*eighth;
      const bob=moving&&Math.abs(Math.sin(beat))>.7?1:0,X=Math.round(x)/PX,Y=Math.round(y)/PX;
      const put=(bx,by,w,h,tone)=>{c.fillStyle=tone;c.fillRect((X+bx)*PX,(Y-by-h)*PX,w*PX,h*PX)}; // by counts up from the ground
      const dark=(tone,k)=>mix(tone,day?'#1d2430':'#05061a',k),light=(tone,k)=>mix(tone,day?'#fff3dc':'#8e96d8',k);
      const bone=([ax,ay],[bx,by],thick,tone)=>{
        const steps=Math.max(Math.abs(bx-ax),Math.abs(by-ay),1);
        for(let k=0;k<=steps;k++)put(Math.round(ax+(bx-ax)*k/steps-thick/2),Math.round(ay+(by-ay)*k/steps),thick,thick,tone);
      };
      c.save();
      c.globalAlpha=day?.25:.5;put(-least(.15,2),-1,least(.3,4),least(.04,1),day?'#39434a':'#03041a');c.globalAlpha=1;
      const run=moving&&who.run,dx=side||.35,swing=moving?(run?.2:.13):0; // going straight up, legs lift rather than swing
      const leg=least(.075,2),sleeve=least(.06,2),body=least(.2,4),hip=part(.46),neck=part(.79);
      const legTo=(s,tone)=>{
        const go=Math.sin(beat)*s*swing,lift=moving?Math.max(0,Math.cos(beat)*s)*(run?.14:.06):0,gap=.045*s;
        const knee=[part(gap+go*dx*.6+(run?side*lift*.5:0)),part(.24+lift*.5)],foot=[part(gap+go*dx-lift*side*.8),part(.03+lift)];
        bone([part(gap),hip],knee,leg,tone);bone(knee,foot,leg,tone);
        put(Math.round(knee[0]-leg/2),knee[1],leg,Math.max(1,Math.round(leg/2)),light(tone,.28));
        put(Math.round(foot[0]-leg/2)+(side<0?-1:0),Math.max(0,foot[1]-1),leg+(side?1:0),least(.04,1),day?'#26262b':'#05061a');
      };
      const armTo=(s,tone)=>{
        const go=-Math.sin(beat)*s*swing,bent=run?.12:0,at=s*(body/2/tall+.015);
        const elbow=[part(at+s*.02+go*dx*.7),part(.6)],hand=[part(at+go*dx*1.4+bent*dx),part(.47+bent*1.3)];
        bone([part(at),neck-sleeve],elbow,sleeve,tone);bone(elbow,hand,sleeve,tone);
        put(Math.round(elbow[0]-sleeve/2),elbow[1],sleeve,1,light(tone,.3));
        put(Math.round(hand[0]-sleeve/2),hand[1]-1,sleeve,least(.045,1),skin);
      };
      legTo(1,dark(tones.legs,.3));legTo(-1,tones.legs);
      const left=-Math.floor(body/2)+(run?Math.sign(side):0);
      armTo(-1,dark(tones.coat,.3));
      put(left,hip+bob,body,neck-hip,tones.coat);                            // coat
      put(left+body-least(.05,1),hip+bob,least(.05,1),neck-hip,dark(tones.coat,.25)); // its far side in shade
      put(left,hip+bob,body,1,dark(tones.coat,.4));put(left,neck-1+bob,body,1,light(tones.coat,.25)); // hem, shoulders
      if(tones.bag){
        const b=least(.11,3);
        for(let k=0;k<neck-hip-1;k++)put(left+Math.round(k*(body-1)/(neck-hip-1)),hip+1+k+bob,1,1,dark(tones.bag,.35));
        put(left-Math.round(b*.6),hip-Math.round(b*.4)+bob,b,b,tones.bag);put(left-Math.round(b*.6),hip-Math.round(b*.4)+b-1+bob,b,1,light(tones.bag,.3));
      }
      armTo(1,tones.coat);
      const head=least(.135,3),hl=-Math.floor(head/2)+(run?Math.sign(side):0),hb=neck+1+bob,hair=Math.max(1,Math.round(head*.4));
      put(hl+1,neck+bob,Math.max(1,head-2),1,dark(skin,.2));                  // neck
      put(hl,hb,head,head,skin);
      put(hl,hb+head-hair,head,hair+1,tones.hair);
      const profile=Math.abs(side)>.4,eye=dark(skin,.75),level=hb+Math.floor(head/2)-(head>5?0:1);
      if(profile)put(side<0?hl+head-Math.max(1,hair-1):hl,hb+1,Math.max(1,hair-1),head-1,tones.hair); // seen from the side
      else if(moving)put(hl,hb+1,head,head-1,tones.hair);                     // from behind
      else if(head>3)for(const e of [1,head-2])put(hl+e,level,1,1,eye);       // waiting, facing the traffic
      if(profile&&head>3)put(side<0?hl+1:hl+head-2,level,1,1,eye);
      c.restore();
    }
    // Posts that stand between us and the pavement: [x, width, top, foot].
    const posts=[[1641,6,560,804]];
    let departed=0; // when this station was tuned in
    function road(t){
      const now=t-departed+tuneIn,seen=[];
      const turn=at=>((now-at)%around+around)%around;
      for(const v of vehicles){
        const at=progress(v,turn(v.at));
        if(at)seen.push([groundAt(at.near),()=>drive(t,v,at)]);
      }
      for(const who of people){
        const start=who.path[0][0],age=start+turn(start),end=who.path[who.path.length-1][0];
        if(age>end)continue;
        let k=0;while(k<who.path.length-2&&age>who.path[k+1][0])k++;
        const [a,b]=[who.path[k],who.path[k+1]];
        seen.push([a[2]+(b[2]-a[2])*(age-a[0])/(b[0]-a[0]),()=>walk(t,who,age)]);
      }
      for(const [x,w,top,foot] of posts)seen.push([foot,()=>c.clearRect(x,top,w,foot-top)]);
      c.save();c.beginPath();c.rect(0,0,1774,867);c.clip(); // behind our own dashboard
      for(const [,paint] of seen.sort((a,b)=>a[0]-b[0]))paint();
      if(!narrow.matches){ // wide screens fade the road into the dial
        const fade=c.createLinearGradient(0,842,0,867);
        fade.addColorStop(0,'rgba(0,0,0,0)');fade.addColorStop(1,'#000');
        c.globalCompositeOperation='destination-out';c.fillStyle=fade;c.fillRect(0,842,1774,25);
      }
      c.restore();
    }
    return {draw:road,tune:now=>{departed=now},images:vehicles.flatMap(v=>v.img),get since(){return departed}};
  })();
  // The flag over the castle: a crescent and star in blocks, waved by the column.
  const flag=['...............','...............','....####.......','...##..#.......','..##.....#.....','..##....###....',
    '..##.....#.....','...##..#.......','....####.......','...............','...............'];
  // Ankara Kalesi stands on the far left summit. Narrow screens crop that
  // side away, so there it moves to the leftmost hill still in view.
  const castles=pictures('castle');
  const narrow=matchMedia('(max-width:900px),(max-height:570px) and (orientation:landscape)');
  function castle(t){
    const el=castles[day?1:0],[x,y]=narrow.matches?[834,482]:[-10,500];
    if(!ready(el))return;
    // Between hills only the rock is needed, not the whole summit.
    if(narrow.matches)c.drawImage(el,20,0,110,82,x+20,y,110,82);else c.drawImage(el,x,y);
    const px=onGrid(x+76),py=onGrid(y+10);
    for(let i=0;i<15;i++){
      const u=i/14,phase=u*5.4-t*3.1,top=py+onGrid(Math.sin(phase)*2.2*u+u*u*2);
      // Folds, and a softer red once the sun is down.
      const fold=(day?0:.16)+Math.max(0,Math.cos(phase)*u)*.26;
      for(let k=0;k<11;k++){c.fillStyle=flag[k][i]==='#'?'#ffffff':'#e30a17';c.fillRect(px+i*PX,top+k*PX,PX,PX)}
      c.globalAlpha=fold;c.fillStyle='#2a0418';c.fillRect(px+i*PX,top,PX,11*PX);c.globalAlpha=1;
    }
  }
  function rooftop(t){
    castle(t);
  }
  // The cat sits closest to us, so it is drawn straight onto the page
  // once everything behind it is there.
  function cat(t){
    const x=1236,ledge=698,el=cats[day?1:0],S=2;
    if(!ready(el))return;
    // The tail hangs over the edge and swings now and then.
    const swing=Math.sin(t*1.15)*(.45+.55*Math.sin(t*.19)**2),tail=[];
    for(let k=0;k<=40;k++){
      const u=k/40;
      tail.push([(x+57+12*Math.sin(u*2.4)+swing*20*u*u-(u>.7?(u-.7)*56:0))/S,(ledge-9+u*74-(u>.78?(u-.78)*52:0))/S,(4.6-1.5*u)/S]);
    }
    for(const [dx,dy,tone] of [[1,0,day?'#54474b':'#2c3770'],[0,-1,day?'#a88a79':'#f39a48'],[-1,0,day?'#a88a79':'#f39a48'],[0,0,day?'#2b2527':'#0a0b1e']]){
      screen.fillStyle=tone;
      for(const [a,b,r] of tail)for(let row=Math.ceil(b-r);row<=b+r;row++){
        const half=Math.sqrt(r*r-(row-b)**2),left=Math.round(a-half);
        screen.fillRect((left+dx)*S,(row+dy)*S,Math.max(1,Math.round(a+half)-left)*S,S);
      }
    }
    screen.imageSmoothingEnabled=false;screen.drawImage(el,x,ledge-106,72,108);
    // An ear flicks every few seconds.
    if(t%6.5>6.28&&!reduce.matches){
      screen.fillStyle=day?'#2b2527':'#0a0b1e';
      [[23,2],[21,4],[19,5],[18,6],[18,5],[18,5]].forEach(([i,w],j)=>screen.fillRect(x+i*S,ledge-100+j*S,w*S,S));
    }
  }
  function present(now){
    // the street has set its own blocks already
    if(place===1){screen.clearRect(0,0,1774,887);screen.drawImage(c.canvas,0,0)}else show(c,screen);
    beacon(now);if(place===3)cat(elapsed);
  }
  const stage={0:windowsill,1:street.draw,3:rooftop};
  let frame=0,last=null,elapsed=0;
  function update(now){
    if(last===null||now-last>=(place===1?15:1000/32)){
      if(last!==null)elapsed+=Math.min(now-last,100)/1000;
      last=now;
      (day?daySky:nightSky)(elapsed);
      if(view===skyline){windows(elapsed);apartment(elapsed);traffic(elapsed);sky(elapsed,now)}
      else{c.clearRect(0,0,1774,887);stage[place](elapsed)}
      present(now);
    }
    frame=requestAnimationFrame(update);
  }
  function sync(){
    cancelAnimationFrame(frame);
    signal=codeStart=-1;last=null;plane=null;
    if(document.hidden)return;
    c.clearRect(0,0,1774,887);
    lastSky=-1;
    (day?daySky:nightSky)(elapsed);
    if(view!==skyline)stage[place](elapsed);
    present();
    if(reduce.matches)return;
    if(view===skyline)for(const room of [...rooms,desk,kitchen])paintRoom(room,room.shade);
    if(view===skyline)for(let i=0;i<nightCount;i++)paintRoom(lateFlats[i],1);
    frame=requestAnimationFrame(update);
  }
  for(const el of [...castles,...cats,...street.images])el.addEventListener('load',()=>{if(view!==skyline)sync()});
  narrow.addEventListener('change',()=>{if(place===3)sync()});
  outline.addEventListener('load',()=>{if(!day){lastSky=-1;nightSky(elapsed)}});
  reduce.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  // Fetch the other views once the page is up, so tuning never shows a gap.
  const plates=[...document.querySelectorAll('.panorama .scene')];
  const fetchViews=()=>{for(const img of plates)if((img.dataset.time==='day')===day)img.loading='eager'};
  if(document.readyState==='complete')fetchViews();else addEventListener('load',fetchViews);
  sync();
  return {
    clock,afterHours,morse,
    daylight(on){if(on!==day){day=on;sync();fetchViews()}},
    scene(n){
      if(n===place)return;
      const tuned=signal,code=codeStart;
      if(n===1)street.tune(elapsed);
      place=n;view=views[n]||skyline;sync();
      signal=tuned;codeStart=code; // a station change announces itself first
    },
    transmit(){
      codeStart=-1;
      if(!reduce.matches&&!document.hidden)signal=performance.now();
    }
  };
})();
