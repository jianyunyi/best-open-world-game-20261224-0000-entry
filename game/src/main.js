'use strict';
const canvas = document.querySelector('canvas');
let ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed')) || 1;
const saveKey = `ashfall.road.2.${seed}`;
const {sin,cos,PI,hypot,atan2,floor,min,max,abs,sqrt} = Math;
const tau = 2*PI;
const clamp = (value,low,high) => max(low,min(high,value));
const dist = (one,two) => hypot(one.x-two.x,one.y-two.y);
const point = (x,y) => ({x,y});
function randomStream(start) {
  let state = start|0;
  return () => ((state = Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
}
const rand = randomStream(seed);
const pick = list => list[floor(rand()*list.length)];
const size = 5200;
const towns = [
  {name:'Bramblewick',x:1600,y:3200},
  {name:'Saltmere Port',x:3510,y:2510},
  {name:'Cinderwatch',x:3640,y:1280}
];
const beacons = [
  {name:'Reedlight Lighthouse',x:2380,y:3070,region:'Mirrorwater',note:'A lamp in the reeds. The ferry bells rang again.'},
  {name:'Windmill Hill',x:760,y:2040,region:'Elderpine',note:'The sails caught a wind that tasted of rain.'},
  {name:'Sunken Shrine',x:3140,y:1660,region:'Mirrorwater',note:'Under the water, a whole city answered in gold.'},
  {name:'The Sky Arch',x:1990,y:590,region:'Frostcap Ridge',note:'I could see every road I had taken from here.'},
  {name:'Volcano Rim',x:4550,y:750,region:'Ash Highlands',note:'The last light turned the storm into falling stars.'}
];
const objectives=[
  'Kindle the coast light',
  'Wake the mill flame',
  'Light the shrine',
  'Ignite the sky lantern',
  'Seal the ash storm'
];
const roads = [
  [[120,4400],[800,3810],[1300,3370],[1600,3200],[1830,3160],[2170,3160],[2380,3100],[2910,3250],[3530,3020],[3510,2510],[3640,1280],[4100,1100],[4550,750]],
  [[1600,3200],[1480,2980],[1130,2680],[760,2040],[1190,1520],[1640,1120],[1990,590],[2510,960],[3140,1660],[3640,1280]],
  [[3510,2510],[3800,3250],[4470,3930],[4020,4750],[3020,4440],[2380,4020],[2170,3160]],
  [[1190,1520],[2050,1400],[2720,1400],[3140,1660]]
];
const bridges = [{x:1990,y:3160},{x:2380,y:1400}];
function river(y) {
  return y<2200 ? 2380+105*sin((y-1400)/250) : 1990+100*sin((3160-y)/270)+max(0,3000-y)*.66;
}
function bank(y) {return 85+9*sin(y/65)+5*cos(y/34)}
function water(x,y) {
  return abs(x-river(y))<bank(y) || ((x-2680)/670)**2+((y-2300)/650)**2<1;
}
function wet(x,y) {
  return water(x,y) && !bridges.some(bridge=>abs(x-bridge.x)<175 && abs(y-bridge.y)<44);
}
function biome(x,y) {
  const bend = 85*sin(x/170)+46*cos(x/79);
  if (x>3300+140*sin(y/210) && y<2040+bend) return 4;
  if (y<960+bend) return 5;
  if (y>3500+bend && x>2120+120*cos(y/172)) return 3;
  if (x<1700+180*sin(y/240) && y<2750+bend) return 1;
  if (water(x,y)) return 2;
  return 0;
}
const regions = ['Honeymead','Elderpine','Mirrorwater','Saffron Flats','Ash Highlands','Frostcap Ridge'];
function roadDistance(x,y) {
  let best=Infinity;
  for (const road of roads) for (let index=1;index<road.length;index++) {
    const [ax,ay]=road[index-1], [bx,by]=road[index];
    const dx=bx-ax,dy=by-ay;
    const ratio=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy),0,1);
    best=min(best,hypot(x-ax-ratio*dx,y-ay-ratio*dy));
  }
  return best;
}
const scenery=[], villagers=[], animals=[], enemies=[], loot=[], vehicles=[];
function prop(type,x,y,scale=1,variant=0) {
  const item={type,x,y,scale,variant,id:scenery.length+31};
  scenery.push(item);
  return item;
}
const voices = [
  ['Mira','The east bridge leads to Reedlight. Strike the shadows before they reach you.','The red sail is yours. Press F beside the cart, then follow the road.'],
  ['Pip','Thirty lost scraps of your atlas, Wren. Watch for blue glints.','Herbs heal one heart. Leave them growing until you need one.'],
  ['Tove','We tied a skiff to the bank north of the bridge.','Step ashore with F. The boat will wait where you left it.'],
  ['Ivo','The shrine rose out of Mirrorwater at dawn.','There is a crossing in the north, beyond the lake.'],
  ['Sela','The high road leads north to Cinderwatch.','Even the flats hide treasure. Find the old brass locks.'],
  ['Fen','The ash drifts faster with every flame you wake.','Wraiths recoil from a well-aimed staff.'],
  ['Orla','Follow the switchback east to the rim.','Five lights will stitch the torn sky closed.'],
  ['Kit','Snow swallowed the upper pass. The arch still stands.','The lamps here burn with the last of our oil.'],
  ['Rowan','Rest here, Wren. If you fall you will wake in town.','You can keep exploring after the storm breaks.']
];
towns.forEach(({x,y},town)=>{
  for (const [dx,dy,scale,color] of [[-315,-58,1.18,0],[-66,-144,.94,1],[170,-97,1.04,0],[245,225,1.12,2],[-130,300,1,0],[-520,126,.88,2]]) {
    if (!water(x+dx,y+dy)) prop('house',x+dx,y+dy,scale,(color+town)%3);
  }
  for (const [dx,dy] of [[-217,-51],[105,-103],[87,138],[-422,180],[-308,198]]) prop('fence',x+dx,y+dy);
  for (const [dx,dy] of [[-198,-41],[210,55],[-65,154],[285,-95]]) prop('lamp',x+dx,y+dy);
  prop('sign',x-84,y-34);
  for (const [index,[dx,dy]] of [[-153,52],[134,-37],[82,190]].entries()) {
    villagers.push({type:'person',x:x+dx,y:y+dy,voice:voices[town*3+index],variant:index+1,line:0});
  }
  vehicles.push({type:'cart',x:x+118,y:y+85});
});
for (const [x,y] of [[river(3020)-65,3020],[3320,2390],[2690,1690],[river(4150)+60,4150]]) vehicles.push({type:'boat',x,y});
for (const [x,y] of [[-430,-55],[-215,-165],[60,-190],[288,-145],[-340,300],[-396,247],[15,310],[226,335],[-490,-190],[-470,333],[-560,-80],[530,162],[605,60],[580,242]]) prop('tree',1600+x,3200+y,1+rand()*.45,pick([0,1,2]));
function openSpot(x,y) {
  return !water(x,y) && !towns.some(town=>dist(town,{x,y})<360) && !beacons.some(site=>dist(site,{x,y})<132);
}
for (let index=0;index<1300;index++) {
  const x=rand()*size,y=rand()*size,zone=biome(x,y);
  if (!openSpot(x,y) || roadDistance(x,y)<66) continue;
  const type=rand()<.23 || zone===4?'rock':zone===3?'cactus':zone===1 || zone===5?'pine':'tree';
  prop(type,x,y,.63+rand()*.83,zone===5?3:pick([0,0,1,2]));
}
for (let index=0;index<96;index++) {
  const x=rand()*size,y=rand()*size;
  if (!water(x,y)) animals.push({type:pick(['deer','fox','bird']),x,y,angle:rand()*tau,phase:rand()*10});
}
animals.push({type:'fox',x:1350,y:3368,angle:0,phase:1});
function addLoot(type,x,y) {loot.push({type,x,y,id:loot.length})}
addLoot('shard',1815,3203);
addLoot('shard',1230,3310);
addLoot('herb',1510,3330);
addLoot('chest',1335,3180);
for (const [type,count] of [['shard',28],['herb',11],['chest',16]]) {
  for (let index=0;index<count;index++) {
    let x,y;
    do {
      x=130+rand()*4940;
      y=130+rand()*4940;
    } while (!openSpot(x,y) || (index<count*.6 && roadDistance(x,y)>135));
    addLoot(type,x,y);
  }
}
function spawn(x,y) {
  enemies.push({type:'wraith',x,y,home:point(x,y),hp:3,hit:0,phase:rand()*tau});
}
beacons.forEach((site,index)=>{
  site.type='beacon';
  site.index=index;
  for (let count=0;count<3+index;count++) {
    const angle=count*tau/(3+index)+.42;
    spawn(site.x+195*cos(angle),site.y+155*sin(angle));
  }
});
for (let index=0;index<15;index++) spawn(3900+rand()*1150,140+rand()*1750);
let player,stage,clock,coins,shards,elapsed,slain,deaths,lastTown,visited,taken,ride;
let surveyed=new Set();
let mode='title',previous='play',dialogue=null,notice='',noticeTime=0,flash=0,time=3;
let facing=0,walking=false,swing=0,cooldown=0,immune=0,step=0,saveTimer=0,exhausted=false;
let muted=false,holding=false,mouse=null,resume=false,particles=[];
const keys=new Set();
const maxLife=()=>5+Math.ceil(stage/2);
const capacity=()=>100+floor(stage/2)*25;
function reset() {
  player={type:'player',x:1600,y:3200,hp:5,energy:100};
  stage=coins=shards=elapsed=slain=deaths=lastTown=0;
  visited=new Set(['Bramblewick']);
  taken=new Set();
  ride=null;
  clock=17.4;
}
function save() {
  if (shot || !resume) return;
  try {
    localStorage.setItem(saveKey,JSON.stringify({
      player,stage,clock,coins,shards,elapsed,slain,deaths,lastTown,vehicles,
      ride:vehicles.indexOf(ride),
      visited:[...visited],
      surveyed:[...surveyed],
      taken:[...taken],
      dead:enemies.map(enemy=>enemy.hp<=0),
      muted
    }));
  } catch {}
}
function validSave(data) {
  if(!data || !data.player) return false;
  const inBounds=position=>Number.isFinite(position?.x)&&Number.isFinite(position?.y)
    && position.x>=0 && position.y>=0 && position.x<=size && position.y<=size;
  if(!inBounds(data.player)) return false;
  if(!Number.isInteger(data.stage)||data.stage<0||data.stage>beacons.length) return false;
  if(!Number.isInteger(data.lastTown)||!towns[data.lastTown]) return false;
  if(!Number.isInteger(data.ride)||data.ride< -1||data.ride>=vehicles.length) return false;
  if(!Array.isArray(data.vehicles)||data.vehicles.length!==vehicles.length) return false;
  if(!data.vehicles.every((item,index)=>inBounds(item)&&item.type===vehicles[index].type)) return false;
  if(![data.visited,data.taken,data.dead,data.surveyed].every(Array.isArray)) return false;
  if(data.dead.length!==enemies.length) return false;
  const stats=[data.clock,data.coins,data.shards,data.elapsed,data.slain,data.deaths,data.player.hp,data.player.energy];
  return stats.every(value=>Number.isFinite(value)&&value>=0) && data.player.hp>0;
}
reset();
if (!shot) {
  try {
    const data=JSON.parse(localStorage.getItem(saveKey));
    if (validSave(data)) {
      ({player,stage,clock,coins,shards,elapsed,slain,deaths,lastTown,muted}=data);
      visited=new Set(data.visited);
      surveyed=new Set(data.surveyed);
      taken=new Set(data.taken);
      vehicles.splice(0,vehicles.length,...data.vehicles);
      ride=vehicles[data.ride]||null;
      enemies.forEach((enemy,index)=>{if(data.dead[index]) enemy.hp=0});
      resume=true;
    }
  } catch {reset()}
} else if (shot!=='title') {
  mode=shot==='map'?'map':'play';
  shards=7;
  coins=46;
  if (shot==='map') {
    stage=2;
    Object.assign(player,point(1350,1500));
    visited.add('Saltmere Port');
    visited.add(beacons[0].name);
    visited.add(beacons[1].name);
  }
  if (shot==='beacon') {
    stage=1;
    clock=22;
    player.hp=6;
    Object.assign(player,point(2260,3020));
    Object.assign(enemies[1],point(2410,3235));
    Object.assign(enemies[2],point(2140,2960));
    flash=2;
    notice='Reedlight Lighthouse  •  +1 heart';
    noticeTime=3;
  }
}
let audio,wind;
function soundOn() {
  if (shot || !window.AudioContext) return;
  if (!audio) {
    audio=new AudioContext();
    const buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
    const samples=buffer.getChannelData(0);
    for (let index=0;index<samples.length;index++) samples[index]=Math.random()*2-1;
    const source=audio.createBufferSource(),filter=audio.createBiquadFilter();
    wind=audio.createGain();
    source.buffer=buffer;
    source.loop=true;
    filter.frequency.value=390;
    source.connect(filter).connect(wind).connect(audio.destination);
    source.start();
  }
  wind.gain.value=muted?0:.045;
  audio.resume();
}
function tone(freq,end,duration,volume=.055,delay=0,wave='sine') {
  if (!audio || muted) return;
  const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+delay;
  osc.type=wave;
  osc.frequency.setValueAtTime(freq,start);
  osc.frequency.exponentialRampToValueAtTime(end,start+duration);
  gain.gain.setValueAtTime(volume,start);
  gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(start+duration);
}
function chime(big=false) {
  (big?[330,495,660,825,990]:[660,990]).forEach((freq,index)=>tone(freq,freq,big?1.6:.45,.09,index*.12));
}
function tell(message) {notice=message;noticeTime=2.7}
function burst(target,color,count=12) {
  for(let index=0;index<count;index++) particles.push({x:target.x,y:target.y-20,vx:rand()*170-85,vy:-rand()*160,life:.3+rand()*.6,color});
}
function nearest(items,radius) {
  let result=null;
  for(const item of items) {
    const distance=dist(item,player);
    if(distance<radius) {result=item;radius=distance}
  }
  return result;
}
function focus() {
  return ride || nearest(beacons,100) || nearest(villagers,76) || nearest(vehicles,90) || nearest(loot.filter(item=>item.type==='chest'&&!taken.has(item.id)),65);
}
function interact(vehicleOnly=false) {
  const item=vehicleOnly?ride||nearest(vehicles,90):focus();
  if (!item) return tell(vehicleOnly?'Stand beside a sail-cart or skiff':'Move closer to interact');
  if (ride) {
    if (ride.type==='boat') {
      let shore;
      for(let radius=12;radius<=96 && !shore;radius+=6) for(let index=0;index<32;index++) {
        const x=ride.x+radius*cos(index*tau/32),y=ride.y+radius*sin(index*tau/32);
        if (walkable(x,y)) {shore=point(x,y);break}
      }
      if(!shore) return tell('Row closer to shore to disembark');
      Object.assign(player,shore);
    }
    ride=null;
    tell('On foot');
  } else if (vehicles.includes(item)) {
    ride=item;
    Object.assign(player,point(item.x,item.y));
    tell(item.type==='cart'?'Sail-cart  •  Faster on roads':'Rowboat  •  F near shore to land');
  } else if(item.type==='person') {
    dialogue={name:item.voice[0],text:item.voice[1+item.line++%2]};
    mode='talk';
  } else if(item.type==='chest') {
    coins+=12;
    taken.add(item.id);
    burst(item,'#ffdc65');
    chime();
    tell('Brass chest  •  +12 coins');
  } else if(item.index===stage) {
    visited.add(item.name);
    stage++;
    flash=3;
    player.hp=maxLife();
    player.energy=capacity();
    burst(item,'#fff7ac',60);
    chime(true);
    tell(item.name+(stage%2?'  •  +1 heart':'  •  +25 stamina'));
  } else tell(item.index<stage?'This flame burns bright':'First light '+beacons[stage].name);
  save();
}
function strike() {
  if (cooldown>0 || ride) return;
  swing=.26;
  cooldown=.39;
  tone(360,55,.2,.08,0,'triangle');
  for (const enemy of enemies) {
    if(enemy.hp<=0 || dist(enemy,player)>112) continue;
    const angle=atan2(enemy.y-player.y,enemy.x-player.x);
    if (cos(angle-facing)<.12) continue;
    enemy.hp--;
    enemy.hit=.25;
    enemy.x+=cos(angle)*30;
    enemy.y+=sin(angle)*30;
    burst(enemy,'#ffb265');
    tone(145,40,.22,.1);
    if(!enemy.hp) {slain++;coins+=5;tell('Wraith dispersed  •  +5 coins')}
  }
}
function update(dt) {
  elapsed+=dt;
  time+=dt;
  clock=(clock+dt/15)%24;
  noticeTime-=dt;
  swing-=dt;
  cooldown-=dt;
  immune-=dt;
  if(flash>0 && (flash-=dt)<=0 && stage===5) mode='ending';
  if ((saveTimer+=dt)>4) {saveTimer=0;save()}
  const dx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
  const dy=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
  walking=!!(dx||dy);
  const angle=atan2(dy,dx);
  if(mouse) facing=atan2(mouse.y-height/2,mouse.x-width/2);
  else if(walking) facing=angle;
  if(holding || keys.has(' ')) strike();
  if(player.energy>25) exhausted=false;
  const running=walking && !ride && keys.has('shift') && !exhausted;
  player.energy=clamp(player.energy+dt*(running?-22:15),0,capacity());
  if(!player.energy) exhausted=true;
  if(walking) {
    const speed=ride?(ride.type==='boat'?315:roadDistance(player.x,player.y)<66?480:255):running?265:157;
    const x=clamp(player.x+cos(angle)*speed*dt,20,size-20),y=clamp(player.y+sin(angle)*speed*dt,20,size-20);
    const canGo=ride?.type==='boat'?water:walkable;
    if(canGo(x,player.y)) player.x=x;
    if(canGo(player.x,y)) player.y=y;
    if(ride) {
      Object.assign(ride,point(player.x,player.y));
      particles.push({x:player.x+rand()*18,y:player.y,vx:-cos(angle)*90,vy:-sin(angle)*90,life:.35,color:'#fff5ca'});
    }
    if((step-=dt)<=0) {tone(ride?125:90,40,.095,.04);step=running?.21:.32}
  }
  for (const [index,town] of towns.entries()) if(dist(town,player)<240) {
    if(!visited.has(town.name)) tell('Discovered  •  '+town.name);
    lastTown=index;
    visited.add(town.name);
  }
  for (const site of beacons) if(dist(site,player)<260) visited.add(site.name);
  for (const item of loot) {
    if(taken.has(item.id)) continue;
    const distance=dist(player,item);
    if(distance<330+shards*12) surveyed.add(item.id);
    if(distance>37||item.type==='chest') continue;
    if(item.type==='herb') {
      if(player.hp===maxLife()) continue;
      player.hp++;
      tell('Wild mint  •  +1 heart');
    } else {
      shards++;
      tell(shards===30?'Atlas restored  •  All 30 shards':`Map shard  •  ${shards} / 30`);
    }
    taken.add(item.id);
    burst(item,'#a5fff5');
    chime();
  }
  for(const enemy of enemies) {
    if(enemy.hp<=0) continue;
    enemy.hit-=dt;
    if(enemy.hit>0) continue;
    const distance=dist(player,enemy);
    const hunting=distance<295 && dist(player,enemy.home)<510;
    const target=hunting?player:enemy.home;
    const dir=atan2(target.y-enemy.y,target.x-enemy.x);
    if(dist(enemy,target)>12) {
      enemy.x+=cos(dir)*dt*(hunting?72:44);
      enemy.y+=sin(dir)*dt*(hunting?72:44);
    }
    if(distance<35 && immune<=0) {
      immune=1.4;
      player.hp--;
      tone(190,33,.45,.14,0,'triangle');
      burst(player,'#ff6947');
      if(player.hp<=0) {
        deaths++;
        mode='fallen';
        ride=null;
        Object.assign(player,point(towns[lastTown].x,towns[lastTown].y),{hp:maxLife()});
        save();
        break;
      }
    }
  }
  for(const animal of animals) {
    animal.angle+=sin(time*1.5+animal.phase)*dt;
    const speed=animal.type==='bird'?53:dist(animal,player)<90?93:17;
    const x=animal.x+cos(animal.angle)*speed*dt,y=animal.y+sin(animal.angle)*speed*dt;
    if(x<0||x>size||y<0||y>size||(animal.type!=='bird'&&water(x,y))) animal.angle+=PI;
    else Object.assign(animal,point(x,y));
  }
  if(rand()<dt*.18 && clock>6 && clock<19) {
    tone(1390,2010,.13,.018);
    tone(1810,1520,.18,.016,.15);
  }
  particles=particles.filter(part=>{
    part.x+=part.vx*dt;part.y+=part.vy*dt;part.vy+=125*dt;
    return (part.life-=dt)>0;
  });
}
const houses=scenery.filter(item=>item.type==='house');
function walkable(x,y) {
  return x>=20 && y>=20 && x<=size-20 && y<=size-20 && !wet(x,y) && !houses.some(house=>abs(x-house.x)<66*house.scale && y<house.y && y>house.y-66*house.scale);
}
const ink='#142e32',gold='#ecc173',cream='#fff1ca',dark='#0e2429',wood='#653d2f';
let width,height,zoom,camX,camY,night;
function resize() {
  const ratio=min(2,devicePixelRatio||1);
  canvas.width=innerWidth*ratio;
  canvas.height=innerHeight*ratio;
  zoom=min(canvas.width/1100,canvas.height/690);
  width=canvas.width/zoom;
  height=canvas.height/zoom;
  ctx.setTransform(zoom,0,0,zoom,0,0);
  ctx.lineJoin=ctx.lineCap='round';
}
function fill(color) {ctx.fillStyle=color;ctx.fill()}
function stroke(color,weight) {ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke()}
function rect(x,y,w,h,color) {ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function box(x,y,w,h,radius,color,border,weight=1) {
  ctx.beginPath();ctx.roundRect(x,y,w,h,radius);
  if(color) fill(color);
  if(border) stroke(border,weight);
}
function oval(x,y,rx,ry,color,border,weight=1) {
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,tau);
  if(color) fill(color);
  if(border) stroke(border,weight);
}
function path(points) {
  ctx.beginPath();ctx.moveTo(points[0],points[1]);
  for(let index=2;index<points.length;index+=2) ctx.lineTo(points[index],points[index+1]);
}
function poly(points,color,border,weight=1) {
  path(points);ctx.closePath();fill(color);
  if(border) stroke(border,weight);
}
function line(points,color,weight=1) {path(points);stroke(color,weight)}
function local(x,y,scale=1,angle=0) {ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.rotate(angle)}
function end() {ctx.restore()}
function grad(y,stop,...colors) {
  const gradient=ctx.createLinearGradient(0,y,0,stop);
  colors.forEach((color,index)=>gradient.addColorStop(index/(colors.length-1),color));
  return gradient;
}
function glow(x,y,radius,color) {
  const light=ctx.createRadialGradient(x,y,0,x,y,radius);
  light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00');
  rect(x-radius,y-radius,radius*2,radius*2,light);
}
function shadow(x,y,rx,ry) {
  oval(x+4,y+3,rx,ry,'#22273434');
  oval(x,y+2,rx*.72,ry*.72,'#2b22382b');
}
function diamond(x,y,radius,color,border) {poly([x,y-radius,x+radius,y,x,y+radius,x-radius,y],color,border,1.6)}
function star(x,y,radius,color) {
  poly([x,y-radius,x+radius*.19,y-radius*.19,x+radius*.72,y,x+radius*.19,y+radius*.19,x,y+radius,x-radius*.19,y+radius*.19,x-radius*.72,y,x-radius*.19,y-radius*.19],color);
}
function text(value,x,y,size,color=cream,align='left',font='Georgia,serif',weight='normal',outline=0) {
  ctx.textAlign=align;ctx.textBaseline='middle';ctx.font=`${weight} ${size}px ${font}`;
  if(outline) {ctx.lineWidth=outline;ctx.strokeStyle=dark;ctx.strokeText(value,x,y)}
  ctx.fillStyle=color;ctx.fillText(value,x,y);
}
function label(value,x,y,size=13,color=cream,align='left',outline=0) {
  text(value,x,y,size,color,align,'Arial,sans-serif',700,outline);
}
const ground=['#9fae52','#537c4c','#479d9b','#dda759','#826663','#c1d8d8'];
const grass=['#617e39','#2f5943','#478f87','#b67a45','#55444b','#829fab'];
const bright=['#e4d76c','#a2b952','#8cd4c0','#ffe39c','#cc9070','#fffbe0'];
const tiles=new Map();
const lakePath=new Path2D();
lakePath.ellipse(2680,2300,670,650,0,0,tau);
lakePath.closePath();
const streamPath=new Path2D();
for(let y=-600;y<=5800;y+=12) streamPath.lineTo(river(y)-bank(y),y);
for(let y=5796;y>=-600;y-=12) streamPath.lineTo(river(y)+bank(y),y);
streamPath.closePath();
function tile(tx,ty) {
  const key=tx+':'+ty;
  if(tiles.has(key)) return tiles.get(key);
  const original=ctx,texture=document.createElement('canvas');
  texture.width=texture.height=512;
  ctx=texture.getContext('2d');ctx.lineCap=ctx.lineJoin='round';
  const noise=randomStream(seed+tx*9359+ty*817);
  const left=tx*512,top=ty*512;
  ctx.translate(-left,-top);
  for(let row=0;row<512;row+=16) for(let col=0;col<512;col+=16) {
    const x=left+col,y=top+row,zone=biome(x,y);
    rect(x,y,16,16,ground[zone]);
  }
  for(let index=0;index<3200;index++) {
    const x=left+noise()*512,y=top+noise()*512,zone=biome(x,y),radius=noise();
    if(index<300) {
      oval(x,y,4+radius*42,3+radius*19,(noise()<.5?bright:grass)[zone]+'26');
    } else if(index<900) {
      line([x-3,y-3,x,y,x+2,y-5],grass[zone]+'90',1.3);
      if(noise()<.13) {
        const color=noise()<.5?'#fff3bd':'#ffb641';
        oval(x+2,y-5,2.6,2,color);oval(x-4,y-3,1.7,1.6,color);
      }
    } else oval(x,y,1+radius*4,1+radius,(noise()<.55?bright:grass)[zone]+'72');
  }
  for(const [weight,color] of [[99,'#7f733c69'],[89,'#cc9957'],[79,'#e6b66c'],[61,'#efc47b']]) {
    for(const road of roads) line(road.flat(),color,weight);
  }
  for(let index=0;index<800;index++) {
    const x=left+noise()*512,y=top+noise()*512,distance=roadDistance(x,y);
    if(distance<55) oval(x,y,noise()*6+1,noise()*2.8+1,noise()<.5?'#a6603850':'#fff4b652');
  }
  for(const [weight,color] of [[40,'#576735'],[32,'#c59655'],[24,'#f1d18b'],[9,'#a9e1bd']]) {
    ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke(lakePath);ctx.stroke(streamPath);
  }
  const aqua=grad(0,5200,'#70bdd1','#248891','#257e91','#3caa9c');
  ctx.fillStyle=aqua;ctx.fill(lakePath);ctx.fill(streamPath);
  for(let index=0;index<1150;index++) {
    const x=left+noise()*512,y=top+noise()*512;
    if(!water(x,y)) continue;
    const edge=abs(x-river(y))/bank(y);
    oval(x,y,noise()*23+2,noise()*3+.7,edge>.7&&edge<1?'#90ffe134':noise()<.5?'#b4ffff25':'#15477422');
  }
  terrainDetails(left,top,noise);
  ctx=original;
  if(tiles.size>28) tiles.delete(tiles.keys().next().value);
  tiles.set(key,texture);
  return texture;
}
function terrainDetails(left,top,noise) {
  for(let index=0;index<54;index++) {
    const x=left+noise()*512,y=top+noise()*512;
    if(water(x,y)||roadDistance(x,y)<56) continue;
    const zone=biome(x,y);
    if(zone===4) {
      const crack=[x,y,x+10,y-9,x+22,y-7,x+32,y-15,x+42,y-13];
      line(crack,'#423644',5);
      line(crack,'#f88242',1.8);
      if(index%3===0) glow(x+15,y-8,32,'#fe602b80');
    } else if(zone===5) {
      oval(x,y,29,9,'#84a7b455');
      oval(x-3,y-4,27,9,'#edf1dd');
      star(x,y-8,4,'#fffef1');
    } else if(zone===3) {
      for(let row=0;row<3;row++) {
        const offset=y+row*6;
        line([x,offset,x+22,offset-4,x+42,offset-3,x+66,offset+1],row===0?'#ffe08f':'#bc793847',2);
      }
    } else {
      const tint=noise()<.45?'#fba338':noise()<.5?'#fff3bb':'#fa7745';
      for(let stem=0;stem<6;stem++) {
        const px=x+noise()*35,py=y+noise()*14;
        line([px-4,py-4,px,py,px+2,py-8],'#496935',1.7);
        oval(px+2,py-8,2.6,2,tint);
        oval(px+3,py-9,1.2,1,'#ffe89b');
      }
    }
  }
  for(let index=0;index<80;index++) {
    const y=top+noise()*512,side=index%2?-1:1;
    const x=river(y)+side*(bank(y)+noise()*14-5);
    if(x<left||x>left+512||abs(y-3160)<57||abs(y-1400)<57) continue;
    if(((x-2680)/670)**2+((y-2300)/650)**2<1) continue;
    if(index%3===0) {
      oval(x,y,6,4,'#786242');oval(x-1,y-2,5,3,'#ddc48b');
    } else {
      const h=7+noise()*18;
      line([x-4,y-11,x,y,x+3,y-h],'#456133',2.2);
      line([x+3,y-h,x+3,y-h-6],'#894e28',3);
      line([x,y,x-1,y-h],'#a6b849',1.6);
    }
  }
}
function drawGround() {
  const left=floor(camX/512),top=floor(camY/512);
  for(let col=left;col*512<camX+width;col++) for(let row=top;row*512<camY+height;row++) {
    ctx.drawImage(tile(col,row),col*512,row*512,512.5,512.5);
  }
  for(let row=floor(camY/23);row*23<camY+height;row++) for(let col=floor(camX/36);col*36<camX+width;col++) {
    const x=col*36+sin(row*7+col)*16,y=row*23+cos(col*4)*11;
    if(!water(x,y)) continue;
    const power=sin(time*2+col+row*7);
    if(power>.87) star(x,y,5*power,'#fffed0');
    line([x-4,y+1,x+6+power*6,y+1],'#b1f6dd99',1.5);
  }
  for(const [x,y,w,h] of [[-2500,-2500,2500,10200],[size,-2500,2500,10200],[0,-2500,size,2500],[0,size,size,2500]]) {
    rect(x,y,w,h,'#122c38b5');
  }
  box(8,8,size-16,size-16,15,null,'#edd082',4);
  for(const bridge of bridges) {
    local(bridge.x,bridge.y);
    rect(-146,-42,292,102,'#15252c66');
    for(let index=-8;index<8;index++) {
      const x=index*18;
      box(x,-44+sin(index)*2,18,90,2,index%2?'#bc7948':'#d59454',wood,2);
      line([x+5,-27,x+6,21],'#ffe09375',2);
    }
    for(const y of [-58,32]) {
      line([-145,y,145,y],wood,9);line([-145,y-3,145,y-3],'#ecae62',3);
      for(let x=-144;x<=144;x+=48) {
        rect(x-5,y-9,10,25,wood);oval(x,y-9,6,4,'#fbc97d',wood,2);
      }
    }
    end();
  }
  for(const site of beacons) {
    local(site.x,site.y);
    oval(0,0,125,70,'#5c645c88');
    for(let index=0;index<20;index++) {
      const angle=index*tau/20;
      local(106*cos(angle),56*sin(angle),1,atan2(56*cos(angle),-106*sin(angle)));
      box(-15,-9,30,18,4,'#aaa080','#665d50',2);line([-11,-6,9,-6],'#e2c796',2);
      end();
    }
    oval(0,0,81,43,'#756e61','#ead391',3);
    oval(0,0,70,37,null,gold,1.5);
    end();
  }
}
const leafSets=[['#214c3a','#397338','#69983d','#afbd45','#ebd864'],['#553e2d','#a6532c','#d9792d','#f6aa36','#ffdb69'],['#204638','#2c6648','#46874b','#88ac49','#bdcf59']];
function tree(item) {
  const noise=randomStream(item.id*37),colors=leafSets[item.variant];
  shadow(6,0,53,19);
  poly([-17,2,-7,-19,-9,-74,9,-68,8,-19,18,3,3,-3,-3,4],wood,'#503526',2);
  line([-4,-7,-4,-39,-22,-58],'#bd7441',4);
  for(const [x,y,radius] of [[0,-63,46],[-28,-64,30],[29,-67,30],[-18,-91,33],[17,-92,32],[0,-113,25]]) {
    for(let layer=0;layer<3;layer++) {
      const tint=colors[layer+(y<-85?1:0)];
      oval(x-layer*2,y-layer*5,radius*(1-layer*.1),radius*.79,tint);
      for(let index=0;index<10;index++) {
        const angle=index*tau/10;
        const blob=radius*(.19+noise()*.23);
        oval(x+cos(angle)*radius*(.82-layer*.1)-layer*2,y+sin(angle)*radius*.59-layer*6,blob,blob*.85,tint);
      }
    }
    for(let index=0;index<19;index++) {
      const px=x+(noise()-.55)*radius*1.55,py=y-noise()*radius*.89;
      line([px,py,px+3,py-3,px+7,py-2],colors[noise()<.5?4:3],2.5);
    }
  }
}
function pine(snow=false) {
  shadow(0,0,44,14);
  rect(-6,-49,12,51,wood);
  for(let layer=0;layer<4;layer++) {
    const y=-18-layer*27,radius=48-layer*8;
    poly([-radius,y,0,y-73,radius,y,17,y-5,22,y+4,1,y-3,-16,y+7,-14,y-6],['#183d37','#235040','#2e6749','#44835a'][layer]);
    poly([-radius,y,0,y-73,-5,y-21,-17,y-13,-12,y-27],snow?'#ddecdf':'#65964e');
    poly([-radius*.7,y-16,0,y-73,radius*.54,y-27,3,y-38,-6,y-20,-8,y-33],snow?'#f5f5dd':'#8cac52');
  }
}
function rock() {
  shadow(0,0,29,10);
  poly([-26,0,-22,-19,-7,-33,14,-27,27,-6,19,4,-12,6],'#57555a','#43434a',2);
  poly([-26,0,-22,-19,-7,-33,14,-27,4,-12,-12,-8],'#938678');
  poly([-22,-19,-7,-33,14,-27,-6,-23],'#d3ba92');
  line([4,-12,9,-5,8,3],'#746667',2);
}
function windowPane(x,y) {
  box(x-13,y-16,26,32,3,wood,'#f6cb80',3);
  for(const dx of [-9,2]) for(const dy of [-12,2]) rect(x+dx,y+dy,8,10,'#ffda74');
  rect(x-17,y+15,34,5,'#4f392e');
  for(let index=-3;index<4;index++) oval(x+index*4,y+12+sin(index)*2,4,4,index%2?'#e56b42':'#71923a');
}
function house(item) {
  const roof=[['#843b2a','#bc4c2c','#e87539','#ffac53'],['#22484a','#326567','#498889','#78af95'],['#673932','#a24a38','#cf6841','#f49957']][item.variant];
  shadow(16,3,107,27);
  poly([-82,-74,76,-74,113,-30,110,4,67,14,-65,10],'#30242e40');
  box(-78,-86,156,90,3,'#e9bd79',wood,4);
  rect(-75,-83,150,37,'#92513155');
  rect(-77,-12,154,13,'#82705a');
  for(const x of [-75,-25,23,70]) rect(x,-72,6,70,wood);
  for(const x of [-48,48]) windowPane(x,-34);
  box(-17,-46,34,48,[16,16,1,1],'#70422b','#ffdf92',3);
  for(let x=-10;x<15;x+=7) line([x,-38,x,0],'#a16a43',2);
  oval(9,-17,3,3,gold);
  rect(-24,1,48,6,'#b59468');rect(-28,7,56,6,'#f0cc8c');
  rect(40,-151,23,62,'#9a5a3d');rect(40,-151,7,58,'#d18856');
  box(35,-157,33,11,2,'#57382c','#e2a46b',2);
  poly([-97,-59,-65,-131,65,-131,97,-59,95,-51,-94,-51],roof[0],wood,4);
  for(let row=0;row<6;row++) {
    const y=-126+row*12,half=64+row*5;
    for(let index=0;index<11;index++) {
      const x=-half+index*half*2/11,w=half*2/11;
      box(x,y,w+1,16,[0,0,5,5],roof[(index+row*7)%5===0?1:2],roof[0],1.4);
      line([x+3,y+11,x+w-3,y+11],roof[3],1.7);
    }
  }
  line([-66,-130,66,-130],roof[0],9);line([-67,-133,66,-133],roof[3],4);
  poly([-34,-59,0,-98,34,-59],'#ffd48b',wood,4);
  line([-39,-59,0,-103,39,-59],roof[0],9);line([-39,-62,0,-106,39,-62],roof[3],3);
  oval(0,-74,9,9,wood);diamond(0,-74,6,'#ffe886');
}
function lantern(x,y) {
  glow(x,y,31,'#ffb12dbb');
  box(x-6,y-9,12,18,3,'#ffbf39',wood,2);
  rect(x-3,y-6,6,11,'#fffbc4');
  line([x-7,y-8,x,y-14,x+7,y-8],wood,3);
}
function person(item) {
  const hero=item===player,variant=item.variant||0;
  const scarf=['#ed5031','#428c97','#9b4260','#e49329'][variant];
  const hood=['#23656a','#a35038','#593d53','#456448'][variant];
  const stride=hero&&walking?sin(time*15)*4:0;
  shadow(0,0,19,7);
  local(0,-abs(stride)*.65);
  for(const side of [-1,1]) {
    box(side*7-5,-15+stride*side,10,17,4,'#472f29',dark,2);
  }
  if(hero) {
    line([17,-2,26,-52],wood,6);line([15,-3,24,-52],gold,2);
    line([25,-50,34,-50,34,-41],wood,3);lantern(34,-34);
    poly([-7,-39,-30,-43,-45,-35+stride,-38,-34,-46,-28,-22,-33,-4,-29],scarf,'#802f23',2);
  }
  poly([-10,-38,-22,-9,-9,-11,-6,-6,19,-10,11,-38],hood,dark,2.6);
  line([-18,-13,-9,-15,-5,-11,14,-14],gold,2);
  line([-9,-31,10,-18],'#733923',5);
  box(-17,-26,13,12,3,'#bf733b',wood,2);
  oval(14,-25,5,5,'#eaac71',wood,2);
  oval(0,-46,17,18,hood,dark,2.5);
  oval(2,-44,13,11,hero?'#332b2b':'#e6a66c',wood,1.5);
  for(const x of [-3,7]) oval(x,-44,1.7,2.8,hero?'#ffe995':dark);
  if(hero) {
    poly([-21,-48,-14,-61,1,-70,14,-60,19,-49,1,-55],hood,dark,2);
    line([-19,-48,1,-55,17,-49],gold,2);diamond(1,-56,4,gold);
  } else if(variant===2) {
    oval(0,-54,21,5,'#dfae56',wood,2);box(-13,-66,26,12,5,'#e5b95c',wood,2);
  } else {
    for(let index=-2;index<=2;index++) oval(index*6,-55+abs(index)*2,6,6,variant===1?'#9d492e':'#dfce9c');
  }
  line([-12,-35,-2,-31,12,-34],scarf,7);
  end();
  if(hero && swing>0) {
    local(0,-23,1,facing);
    ctx.beginPath();ctx.arc(0,0,96,-1.35,1.35);stroke('#ffda6277',17);stroke('#fffac2',4);
    const angle=1.35-swing*10;
    line([0,0,94*cos(angle),94*sin(angle)],gold,6);end();
  }
}
function vehicle(boat,occupied) {
  shadow(0,1,54,15);
  if(boat) {
    const rowing=occupied&&walking;
    local(0,1.8*sin(time*2),1,.025*sin(time*3));
    if(rowing) {
      for(let index=0;index<3;index++) {
        const phase=(time*1.6+index/3)%1;
        oval(0,3,52+24*phase,15+11*phase,null,`rgba(193,255,242,${.6-phase*.6})`,2);
      }
    }
    poly([-54,-16,-30,-28,31,-28,58,-12,25,9,-36,6],'#aa6337',wood,4);
    poly([-51,-16,-21,-30,32,-27,53,-14,23,-7,-28,-9],wood,gold,3);
    for(const x of [-22,8]) line([x,-25,x+6,-10],'#c79151',7);
    local(-15,-20,1,rowing?sin(time*6)*.45:0);
    line([0,0,39,37],gold,4);
    line([35,34,46,43],wood,8);
    end();end();
  } else {
    for(const x of [-33,33]) oval(x,-26,15,16,wood,dark,3);
    line([-41,-22,67,-22],wood,8);
    box(-48,-36,95,28,4,'#ae5b2e',wood,3);
    for(const y of [-32,-22]) line([-44,y,43,y],'#f6ad52',3);
    for(const x of [-32,32]) {
      oval(x,-8,17,17,'#683a28',dark,3);
      oval(x,-8,13,13,null,'#e9a251',3);
      for(let index=0;index<8;index++) line([x,-8,x+12*cos(index*PI/4),-8+12*sin(index*PI/4)],'#d89547',2);
      oval(x,-8,5,5,gold,wood,2);
    }
    line([-12,-35,-12,-139],wood,6);
    const flutter=sin(time*(occupied?11:5))*4;
    poly([-12,-139,-49,-134+flutter,-35,-129,-49,-122+flutter,-12,-126],'#dc4627',wood,1.5);
    poly([-7,-126,39,-86,51,-47,-7,-39],'#fff0bb',wood,2.5);
    poly([-7,-109,39,-86,45,-67,-7,-88],'#e04827');
    poly([-7,-62,49,-54,51,-47,-7,-39],'#e04827');
    poly([-17,-112,-49,-50,-17,-43],'#f1ce86',wood,2);
    diamond(12,-71,9,'#247174',wood);diamond(12,-71,4,cream);
  }
  if(occupied) {
    local(boat?-5:-29,-19,.72);
    person(player);
    end();
  }
}
function landmark(site) {
  const lit=site.index<stage;
  shadow(0,1,76,23);
  if(site.index===0 || site.index===1) {
    poly([-49,0,-26,-161,26,-161,49,0,0,9],'#e9cb95',wood,4);
    for(let row=0;row<3;row++) {
      const y=-143+row*52,half=29+row*7;
      poly([-half,y,0,y+6,half,y,half+3,y+23,0,y+29,-half-3,y+23],'#bc492e');
    }
    poly([7,-158,26,-158,49,0,12,6],'#53344461');
    for(const y of [-124,-75,-28]) box(-9,y,18,27,[9,9,0,0],ink,wood,2);
    box(-46,-164,92,12,3,wood,gold,2);
    box(-27,-205,54,40,3,lit?'#ffe268':'#4c625e',wood,4);
    for(const x of [-17,17]) rect(x,-205,4,40,wood);
    poly([-42,-205,0,-236,42,-205],'#a94632',wood,3);
    line([0,-235,0,-251],wood,4);
    poly([0,-252,36,-247,25,-241,0,-241],'#ef5c37');
    if(site.index===1) {
      local(0,-119,1,time*.35);
      for(let side=0;side<4;side++) {
        ctx.rotate(PI/2);
        poly([0,-23,0,-121,29,-121,19,-31],cream,wood,4);
        line([0,0,0,-125],wood,6);
        for(let y=-45;y>-120;y-=17) line([0,y,21,y],'#a1714a',3);
      }
      oval(0,0,12,12,gold,wood,4);end();
    }
  } else {
    const stone=site.index===4?'#493d49':'#537074';
    if(site.index===4) {
      glow(0,-34,175,'#ff632799');
      for(let index=0;index<36;index++) {
        const angle=index*tau/36;
        const radius=99+14*sin(index*4);
        const x=radius*cos(angle),y=radius*.48*sin(angle);
        line([x,y,x*1.19+4,y*1.2,x*1.35,y*1.4],'#562c36',7);
        line([x,y,x*1.19+4,y*1.2,x*1.35,y*1.4],'#ff9244',2);
      }
    }
    if(site.index===2) {
      oval(0,-4,117,52,'#368894','#9bd7bd',4);
      for(let index=0;index<14;index++) {
        const angle=index*2.4;
        const x=99*cos(angle),y=36*sin(angle);
        oval(x,y,11,6,'#75a753','#365b46',1.5);
        if(index%3===0) star(x,y-4,8,'#ffd5a6');
      }
    }
    for(let row=0;row<4;row++) box(-79+row*9,-row*12-9,158-row*18,15,3,stone,'#c4ae80',2);
    for(const side of [-1,1]) {
      const x=side*49;
      for(let row=0;row<(site.index===3?7:4);row++) {
        box(x-14,-64-row*21,28,22,3,stone,'#b7a47f',2);
        diamond(x,-53-row*21,5,lit?gold:'#304145');
      }
      if(site.index===4) poly([x-26,-34,x-14,-154,x+14,-80,x+29,-34],'#352e3d','#f76532',3);
    }
    if(site.index===3) {
      ctx.beginPath();
      ctx.arc(0,-168,49,PI,tau);
      stroke(stone,32);
      stroke('#e9cc8f',20);
      stroke('#639297',15);
      for(let index=0;index<9;index++) {
        const angle=PI+index*PI/8;
        line([37*cos(angle),-168+37*sin(angle),63*cos(angle),-168+63*sin(angle)],cream,3);
      }
      diamond(0,-218,18,ink,gold);
      star(0,-218,14,gold);
      for(const side of [-1,1]) {
        const x=70*side;
        line([side*47,-168,x,-168],wood,5);
        poly([x-7,-167,x+7,-167,x+8,-89,x,-98,x-8,-88],'#b54d33',gold,1.5);
        diamond(x,-139,6,gold);
      }
    } else if(site.index===2) {
      const top=site.index===3?-188:-132;
      poly([-80,top,0,top-42,80,top,65,top+12,-65,top+12],stone,gold,3);
      diamond(0,top-8,18,ink,gold);star(0,top-8,14,gold);
    }
    diamond(0,-81,28,lit?'#ffe67a':'#2d4951',gold);
    star(0,-81,18,lit?cream:'#9ecabb');
  }
}
function beaconLight(site) {
  local(site.x,site.y);
  const source=site.index<2?-185:-81;
  ctx.globalCompositeOperation='lighter';
  glow(0,source,200,'#ff942e77');
  for(const radius of [68,32,13,4]) {
    poly([-radius*.4,source,-radius,-height,radius,-height,radius*.4,source],grad(-height,source,'#ffeeb32a',radius>32?'#ffac323e':'#ffe87599'));
  }
  glow(0,source,72,'#ffe276ff');star(0,source,58,'#fffccb');
  for(let index=0;index<62;index++) {
    const phase=(index/62+time*.23)%1;
    const x=sin(index*167+time)*100*(1-phase);
    star(x,-phase*365,2+4*abs(sin(index*14+time)),index%2?gold:cream);
  }
  for(let index=0;index<3;index++) {
    const phase=(time*.5+index/3)%1;
    oval(0,-phase*75,60+phase*63,23+phase*22,null,`rgba(255,205,94,${1-phase})`,2);
  }
  end();
}
function wraith(item) {
  const drift=sin(time*3+item.phase);
  shadow(0,0,28,10);
  local(0,drift*5-7);
  glow(0,-25,65,'#ba45ff77');
  for(const side of [-1,1]) {
    poly([side*9,-37,side*38,-20,side*45,-36,side*41,-7,side*15,-14],'#352447','#a862b9',2);
  }
  poly([-26,2,-18,-44,0,-68,18,-48,28,5,8,-5,1,7,-8,-4],item.hit>0?'#fff0ac':'#37234b','#c673ca',2.5);
  poly([-16,-30,-12,-45,0,-56,14,-42,16,-29,0,-18],'#170f29');
  for(const side of [-1,1]) {
    glow(side*7,-36,17,'#fa3289aa');line([side*4,-35,side*11,-39],'#ff7792',3);
  }
  diamond(0,-15,5,'#ec5798');
  if(item.hp<3 || dist(item,player)<245) {
    box(-18,-79,36,5,2,dark);rect(-17,-78,34*item.hp/3,3,'#ff695b');
  }
  end();
}
function bird(x,y,scale,color) {
  local(x,y,scale);
  const wing=sin(time*6+x)*3;
  line([-11,wing-4,-5,wing-3,0,2,6,-4-wing,12,-5-wing],color,2.3);
  end();
}
function wildlife(item) {
  if(item.type==='bird') return bird(0,-61,1,ink);
  const fox=item.type==='fox',coat=fox?'#df5723':'#b86a37';
  ctx.scale(cos(item.angle)>0?1:-1,1);
  shadow(0,0,24,7);
  if(fox) {
    poly([-9,-12,-26,-26,-39,-23,-31,-13,-20,-8],coat,wood,2);
    poly([-31,-24,-39,-23,-31,-13,-27,-14],cream);
  }
  const y=fox?-12:-22;
  for(const x of [-11,9]) line([x,y,x+sin(time*8+x)*3,0],wood,4);
  oval(0,y,18,9,coat,wood,2);
  if(!fox) {
    line([11,-22,17,-41],coat,10);
    for(const x of [12,21]) line([x,-39,x-6,-54,x-2,-59],wood,2);
  }
  local(17,fox?-20:-38);
  poly([-9,1,-9,-14,0,-7,8,-14,9,-3,16,4,3,10],coat,wood,2);
  poly([-6,2,13,4,3,10],cream);oval(5,-2,2,2,dark);oval(15,4,2,2,dark);
  end();
}
function shardIcon(x,y,scale) {
  local(x,y,scale);
  poly([-8,-2,2,-13,8,-5,3,10,-6,6],'#53d5d4',ink,1.6);
  poly([-8,-2,2,-13,0,0,-6,6],'#d7ffea');poly([0,0,8,-5,3,10],'#208697');end();
}
const sprites=new Map();
function cachedScenery(item) {
  const variant=item.type==='tree'?item.id%7:0;
  const key=`${item.type}-${item.variant}-${variant}`;
  if(!sprites.has(key)) {
    const sprite=document.createElement('canvas');
    const original=ctx;
    sprite.width=360;
    sprite.height=300;
    ctx=sprite.getContext('2d');
    ctx.scale(1.5,1.5);
    ctx.translate(112,168);
    ctx.lineJoin=ctx.lineCap='round';
    if(item.type==='tree') tree(item);
    if(item.type==='house') house(item);
    if(item.type==='pine') pine(item.variant===3);
    if(item.type==='rock') rock();
    ctx=original;
    sprites.set(key,sprite);
  }
  ctx.drawImage(sprites.get(key),-112,-168,240,200);
  if(item.type==='house') {
    for(let index=0;index<5;index++) {
      const phase=(time*.35+index/5+item.id*.17)%1;
      oval(51+phase*25,-162-phase*55,6+phase*10,6+phase*8,`rgba(255,243,215,${.4-phase*.4})`);
    }
  }
}
function renderItem(item) {
  local(item.x,item.y,item.scale||1);
  switch(item.type) {
    case 'tree': case 'pine': case 'rock': case 'house':
      cachedScenery(item);break;
    case 'cactus':
      shadow(0,0,24,9);
      for(const [color,weight] of [['#325138',20],['#61944e',15],['#a5c05a',5]]) {
        line([0,-6,0,-68],color,weight);line([-23,-50,-23,-26,0,-26,21,-36,21,-56],color,weight*.68);
      }
      oval(0,-76,7,5,'#f05d3b');break;
    case 'fence':
      shadow(0,0,53,7);
      for(const y of [-21,-10]) {
        rect(-52,y,104,8,wood);rect(-52,y,104,4,'#dc9750');
      }
      for(let x=-48;x<50;x+=24) box(x-4,-27,9,29,2,'#d49352',wood,2);
      break;
    case 'lamp':
      shadow(0,0,12,5);line([0,0,0,-86,20,-86,20,-75],wood,6);
      line([-2,-4,-2,-84,19,-84],'#e7a454',2);lantern(20,-66);break;
    case 'sign':
      shadow(0,0,19,6);rect(-4,-52,9,54,wood);
      poly([-29,-48,21,-48,33,-38,21,-28,-29,-28],'#ab6232',wood,3);
      line([-17,-38,20,-38,11,-44],cream,2);line([20,-38,11,-32],cream,2);break;
    case 'player':
      if(immune>0 && sin(time*28)<0) ctx.globalAlpha=.47;
      person(item);break;
    case 'person': person(item);break;
    case 'cart': case 'boat': vehicle(item.type==='boat',ride===item);break;
    case 'beacon': landmark(item);break;
    case 'wraith': wraith(item);break;
    case 'shard':
      shadow(0,0,11,4);glow(0,-20,30,'#cbfffcdd');shardIcon(0,-19+sin(time*3)*4,1.2);star(9,-33,6,'#fff');break;
    case 'herb':
      shadow(0,0,13,5);
      for(let index=-1;index<2;index++) {
        line([0,0,index*10,-17],'#225834',5);oval(index*10,-17,5,5,'#e94442',wood,1);
      }
      star(0,-28,5,cream);break;
    case 'chest':
      shadow(0,0,24,7);box(-20,-29,40,29,[9,9,2,2],'#9a4524',wood,3);
      for(const x of [-15,9]) rect(x,-28,5,27,gold);
      rect(-20,-17,40,3,gold);box(-4,-19,9,9,2,gold,wood,1);star(13,-35,6,cream);break;
    default: wildlife(item);
  }
  end();
}
function visible(item) {
  return item.x>camX-170 && item.x<camX+width+170 && item.y>camY-60 && item.y<camY+height+300;
}
function fireflies() {
  for(let index=0;index<36;index++) {
    const x=(index*231.7+time*6)%width;
    const y=(index*139.37+height*.5+sin(time*1.2+index)*9)%height;
    const intensity=.5+.5*sin(index*3.1+time*2.6);
    if(intensity<.15) continue;
    glow(x,y,16*intensity,'#d9f94a66');
    oval(x,y,2*intensity,2*intensity,'#fff6a3');
  }
}
function windTrails() {
  if(!ride||ride.type!=='cart'||!walking) return;
  const dx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
  const dy=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
  local(player.x,player.y-29,1,atan2(dy,dx));
  for(let index=0;index<9;index++) {
    const phase=(time*2+index/9)%1;
    const x=-15-phase*119,y=(21+index*4)*(index%2?-1:1);
    line([x,y,x-18,y+2,x-36,y],`rgba(255,243,186,${.8-phase*.8})`,2);
  }
  end();
}
function trailMarker() {
  const trail=route();
  if(!trail.length||ride?.type==='boat'||dist(player,trail.at(-1))<300) return;
  let remaining=245;
  for(let index=1;index<trail.length;index++) {
    const from=trail[index-1],to=trail[index];
    const length=dist(from,to);
    if(length<remaining) {
      remaining-=length;
      continue;
    }
    const angle=atan2(to.y-from.y,to.x-from.x);
    const x=from.x+cos(angle)*remaining;
    const y=from.y+sin(angle)*remaining;
    local(x,y);
    oval(0,0,17,7,'#543d2744');
    oval(0,0,12,5,null,'#ffeca4',1.5);
    const rise=sin(time*3)*4;
    line([0,-4,0,-28+rise],'#fff3b6',2);
    glow(0,-39+rise,34,'#ffb230ab');
    diamond(0,-39+rise,15,'#804425',cream);
    local(0,-39+rise,1,angle);
    poly([-6,-7,8,0,-6,7,-3,0],gold);
    end();end();
    break;
  }
}
function atmosphere() {
  if(clock>15&&clock<19) {
    glow(50,0,width*.75,'#ffba3c3c');
    rect(0,0,width,height,grad(0,height,'#ffb23112','#b948230d'));
  }
  if(clock>=4 && clock<8) {
    const light=sin((clock-4)*PI/4);
    ctx.globalAlpha=light;
    rect(0,0,width,height,grad(0,height,'#ffae9140','#978ffe22'));
    glow(width,height*.5,width*.63,'#ffdd965c');
    ctx.globalAlpha=1;
  }
  const zone=biome(player.x,player.y);
  if(zone===5) {
    for(let index=0;index<94;index++) {
      const x=(index*94.7+time*18+sin(time+index)*11+width)%width;
      const y=(index*131.4+time*(22+index%17))%height;
      oval(x,y,1+index%3,1+index%3,'#fffeebbf');
    }
  }
  if(zone===3) {
    for(let index=0;index<18;index++) {
      const x=(index*294+time*112)%(width+180)-120;
      const y=(index*53+sin(time+index)*13+height)%height;
      line([x,y,x+47,y+3,x+83,y],'#ffedb260',2);
    }
  }
  if(zone===4) {
    for(let index=0;index<52;index++) {
      const x=(index*113+time*34)%width;
      const y=height-(index*89+time*49)%height;
      glow(x,y,9,'#fa501b77');
      line([x,y,x+2,y-4],'#ffbb52',1.5);
    }
  }
}
function world() {
  camX=player.x-width/2;camY=player.y-height/2;
  night=clamp((abs(clock-12)-5)/2.7,0,1);
  local(-camX,-camY);
  drawGround();
  windTrails();
  const items=[...scenery,...vehicles,...beacons,...villagers,...animals,...loot.filter(item=>!taken.has(item.id)),...enemies.filter(item=>item.hp>0)].filter(visible);
  if(!ride) items.push(player);
  items.sort((one,two)=>one.y-two.y);
  for(const item of items) {
    const fade=['tree','pine','house','beacon'].includes(item.type)&&item.y>player.y&&item.y-player.y<165&&abs(item.x-player.x)<77;
    if(fade) ctx.globalAlpha=.43;
    if(item!==player || night===0) renderItem(item);
    ctx.globalAlpha=1;
  }
  if(night>0) {
    rect(camX,camY,width,height,`rgba(11,24,66,${night*.68})`);
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=night*.84;
    for(const item of items) {
      if(item.type==='lamp') glow(item.x+20,item.y-65,105,'#ff9b3799');
      if(item.type==='house') for(const dx of [-48,48]) glow(item.x+dx*item.scale,item.y-35,57,'#ff9a3277');
      if(item.type==='wraith') glow(item.x,item.y-44,39,'#ec459477');
    }
    glow(player.x,player.y-22,184,'#ff942c8a');
    glow(player.x+34,player.y-34,38,'#ffbd4acc');
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation='source-over';
    if(!ride) renderItem(player);
  }
  for(const site of beacons) if(visible(site)&&site.index<stage) beaconLight(site);
  trailMarker();
  for(const item of items) {
    if(item.type==='person') {
      label(item.voice[0],item.x,item.y-81,14,cream,'center',4);
      diamond(item.x,item.y-97,4,gold,ink);
    }
    if(item.type==='beacon' && item.index===stage) {
      diamond(item.x,item.y-275,17,dark,gold);star(item.x,item.y-275,12,gold);
    }
  }
  for(const part of particles) oval(part.x,part.y,3,2,part.color);
  end();
  atmosphere();
  const shade=ctx.createRadialGradient(width/2,height/2,height*.29,width/2,height/2,width*.62);
  shade.addColorStop(0,'#0c142800');shade.addColorStop(1,'#091b2b73');rect(0,0,width,height,shade);
  for(let index=0;index<52+stage*28;index++) {
    const x=(index*151.37+time*(16+index%18))%width,y=(index*71.63+time*15+10*sin(time+index)+height)%height;
    if(night>.5 && index%2) {
      glow(x,y,12,'#ffc74e87');star(x,y,3+sin(time*2+index)*2,'#fff59f');
    } else line([x,y,x+2+index%5,y-1],index%4?'#fff4c280':'#4f393280',1.7);
  }
  if(night>.6) fireflies();
  if(immune>1.1) rect(0,0,width,height,'#bf36272b');
}
function panel(x,y,w,h,radius=12) {
  box(x+1,y+4,w,h,radius,'#0f182d45');
  box(x,y,w,h,radius,'#11282af2','#0c1d23',3);
  box(x+2,y+2,w-4,h-4,radius-2,null,'#c19e64',1.5);
}
function heart(x,y,full) {
  local(x,y);
  ctx.beginPath();ctx.moveTo(0,10);
  ctx.bezierCurveTo(-22,-4,-8,-16,0,-7);
  ctx.bezierCurveTo(8,-16,22,-4,0,10);
  fill(full?'#ed5842':'#493b3d');stroke(full?'#ffab6a':'#876857',1.5);
  if(full) oval(-5,-5,2.5,1.6,'#ffdb9c');end();
}
const cellSize=40,columns=size/cellSize;
const cells=Array.from({length:columns**2},(_,index)=>{
  const x=index%columns*cellSize+20,y=floor(index/columns)*cellSize+20;
  return {x,y,open:walkable(x,y)};
});
function cellIndex({x,y}) {return floor(y/cellSize)*columns+floor(x/cellSize)}
function trailField(target) {
  const next=new Int32Array(cells.length).fill(-1);
  const first=cellIndex(target),queue=[first];
  next[first]=first;
  for(let index=0;index<queue.length;index++) {
    const current=queue[index];
    for(const offset of [1,-1,columns,-columns]) {
      const neighbor=current+offset;
      if(next[neighbor]!==-1 || !cells[neighbor].open) continue;
      if(abs(cells[neighbor].x-cells[current].x)>cellSize) continue;
      next[neighbor]=current;
      queue.push(neighbor);
    }
  }
  return next;
}
function clearTrail(from,to) {
  const count=Math.ceil(dist(from,to)/12);
  for(let index=1;index<count;index++) {
    const ratio=index/count;
    if(!walkable(from.x+(to.x-from.x)*ratio,from.y+(to.y-from.y)*ratio)) return false;
  }
  return true;
}
let field,fieldStage=-1,cachedTrail=[],trailStart;
function route() {
  const target=beacons[stage];
  if(!target) return [];
  if(ride?.type==='boat') return [player,target];
  if(fieldStage!==stage) {
    fieldStage=stage;field=trailField(target);trailStart=null;
  }
  if(trailStart && dist(player,trailStart)<15) return cachedTrail;
  trailStart=point(player.x,player.y);
  let index=cellIndex(player);
  if(field[index]===-1) {
    const nearby=nearest(cells.filter(cell=>cell.open),92);
    if(!nearby) return [player,target];
    index=cellIndex(nearby);
  }
  const raw=[player];
  while(field[index]>=0 && field[index]!==index) {
    index=field[index];raw.push(cells[index]);
  }
  raw.push(target);
  cachedTrail=[player];
  for(let start=0;start<raw.length-1;) {
    let next=raw.length-1;
    while(next>start+1 && !clearTrail(raw[start],raw[next])) next--;
    cachedTrail.push(raw[next]);start=next;
  }
  return cachedTrail;
}
function chart(scale,mini) {
  const units=1/scale;
  rect(0,0,size,size,mini?'#899855':'#c5b77b');
  poly([0,0,3400,0,3300,900,2680,1020,1800,880,1270,1060,0,900],'#d9d8b8');
  poly([0,900,1250,1040,1700,920,1640,1570,1820,2250,1500,2770,800,2660,0,2890],mini?'#456c43':'#839563');
  poly([3300,0,5200,0,5200,2070,4210,1980,3230,2130,3420,1300],'#ae7357');
  poly([2220,3500,3440,3590,4250,3390,5200,3500,5200,5200,2050,5200],'#dbab5e');
  if(!mini) {
    const noise=randomStream(14);
    for(let index=0;index<580;index++) {
      const x=noise()*5200,y=noise()*5200;
      oval(x,y,30+noise()*140,16+noise()*55,noise()<.5?'#f5e2a52b':'#75532515');
    }
    for(let index=0;index<430;index++) {
      const x=noise()*5100+50,y=noise()*5050+80,zone=biome(x,y);
      if(zone===4||zone===5) {
        const radius=65+noise()*120;
        poly([x-radius,y,x,y-radius*1.35,x+radius,y],zone===5?'#9da49a':'#865949','#644e3c',8);
        poly([x-radius*.59,y-radius*.55,x,y-radius*1.35,x+radius*.53,y-radius*.64,x,y-radius*.84],zone===5?'#fff0c8':'#dc9662');
      } else if(zone===1||zone===0&&noise()<.35) {
        line([x,y,x,y-50],'#524e35',12);
        poly([x-39,y-25,x,y-128,x+39,y-25],'#496847','#3f5039',6);
      } else if(zone===3) line([x-52,y,x,y-27,x+80,y+5],'#aa763f',8);
    }
  }
  for(const road of roads) {
    line(road.flat(),'#865b39',mini?48:31);line(road.flat(),'#ffe6a7',mini?27:17);
  }
  for(const shape of [lakePath,streamPath]) {
    ctx.strokeStyle='#f3d898';ctx.lineWidth=40;ctx.stroke(shape);
  }
  ctx.fillStyle=mini?'#317d88':'#579694';ctx.fill(lakePath);ctx.fill(streamPath);
  for(const {x,y} of bridges) {
    line([x-155,y,x+155,y],wood,mini?60:41);line([x-155,y,x+155,y],gold,20);
  }
  if(!mini) {
    for(let index=1;index<10;index++) {
      line([index*520,0,index*520,size],'#57492e32',6);
      line([0,index*520,size,index*520],'#57492e32',6);
    }
    for(const [value,x,y] of [['F R O S T C A P',1000,470],['ASH HIGHLANDS',4140,1710],['E L D E R P I N E',850,1270],['Mirrorwater',2680,2330],['H O N E Y M E A D',1150,3890],['S A F F R O N   F L A T S',3710,4100]]) {
      text(value,x,y,13*units,value==='Mirrorwater'?'#f9eac4':'#473e2b','center','Georgia,serif',700);
    }
  }
  const points=route().flatMap(item=>[item.x,item.y]);
  if(points.length) {
    ctx.setLineDash([1*units,7*units]);
    line(points,mini?'#fff073':'#ac3926',4*units);ctx.setLineDash([]);
  }
  for(const town of towns) {
    const {x,y}=town;
    local(x,y,units*(mini?.65:1));
    box(-8,-7,16,15,1,cream,wood,2);poly([-12,-6,0,-17,12,-6],'#ac432a',wood,2);rect(-2,0,4,8,wood);
    if(!mini) {
      box(-52,10,104,21,5,'#f8e3b4dd');
      text(town.name,0,21,14,wood,'center','Georgia,serif',700);
      if(visited.has(town.name)) diamond(-48,-1,4,cream,wood);
    }
    end();
  }
  for(const site of beacons) {
    const {x,y,index}=site;
    local(x,y,units*(mini?.61:1));
    diamond(0,0,16,index===stage?'#b24229':ink,cream);
    if(index<stage) star(0,0,11,gold);
    else label(index+1,0,1,14,cream,'center');
    end();
  }
  for(const item of loot) {
    if(taken.has(item.id)||!surveyed.has(item.id)) continue;
    if(item.type==='shard') diamond(item.x,item.y,4*units,'#80f5f3',ink);
    if(item.type==='chest') box(item.x-4*units,item.y-3*units,8*units,6*units,units,'#ffce62',wood,units);
    if(item.type==='herb' && mini) oval(item.x,item.y,3*units,3*units,'#ff7553',ink,units);
  }
  if(mini) for(const item of vehicles) oval(item.x,item.y,3*units,3*units,'#ec9646',ink,units);
  local(player.x,player.y,units,facing);
  oval(0,0,10,10,'#13454899',cream,1.5);
  poly([13,0,-7,-7,-4,0,-7,7],'#6dffff',ink,1.5);end();
}
function miniMap() {
  local(width-119,118);
  oval(0,3,98,98,'#12242c77');oval(0,0,96,96,dark,gold,2);
  local(0,0);oval(0,0,89,89,ink);ctx.clip();
  const scale=.104;
  local(-player.x*scale,-player.y*scale,scale);
  chart(scale,true);end();end();
  oval(0,0,89,89,null,'#f6cd84',2);
  for(let index=0;index<4;index++) {
    local(0,0,1,index*PI/2);diamond(0,-94,index===0?11:5,index===0?ink:gold,gold);end();
  }
  label('N',0,-94,12,cream,'center');
  panel(-79,80,158,32,12);
  const nearby=nearest(towns,425);
  text(nearby?.name||regions[biome(player.x,player.y)],0,96,16,cream,'center','Georgia,serif',700);
  end();
}
function clockText() {return `${String(floor(clock)).padStart(2,'0')}:${String(floor(clock%1*60)).padStart(2,'0')}`}
function hud() {
  panel(22,22,268,106);
  for(let index=0;index<maxLife();index++) heart(48+index*29,46,index<player.hp);
  box(40,66,232,10,5,'#091a20','#928462');
  box(42,68,max(1,228*player.energy/capacity()),6,3,'#69d8b3');
  oval(48,101,9,9,'#df8e27','#ffe489',2);diamond(48,101,5,'#ffe489');
  label(coins,64,102,16);shardIcon(116,102,.85);label(`${shards}/30`,132,102,15);
  star(211,101,10,gold);label(clockText(),225,102,15);
  const target=beacons[stage];
  panel(22,141,268,91);
  label('THE FIVE FLAMES',41,163,12,gold);
  label(`${stage} / 5`,269,163,13,gold,'right');
  text(target?.name||'The storm has passed',40,189,20,cream,'left','Georgia,serif',700);
  label(objectives[stage]||'Explore the vale',41,214,13,'#cee0c8');
  if(target) label(`${Math.round(dist(player,target))} m`,270,214,14,'#ffcf72','right');
  local(width/2,41);
  panel(-178,-18,356,39,17);
  for(let index=-8;index<=8;index++) {
    const x=index*19;
    if(index%4===0) label(['S','W','N','E','S'][index/4+2],x,1,13,cream,'center');
    else line([x,-4,x,index%2?1:5],'#cbb98b',1.5);
  }
  if(target) {
    const dest=route()[1];
    const offset=atan2(dest.x-player.x,player.y-dest.y)*152/PI;
    diamond(offset,17,10,'#c45528',gold);diamond(offset,17,4,cream);
  }
  end();
  miniMap();
  const item=focus();
  if(item && mode==='play' && !shot) {
    const action=ride?'Disembark':item.type==='person'?'Talk to '+item.voice[0]:item.type==='chest'?'Open chest':item.type==='beacon'?item.index===stage?'Relight beacon':'Inspect beacon':item.type==='cart'?'Board sail-cart':'Board rowboat';
    panel(width/2-111,height/2+39,222,37,14);
    label('E   /   '+action,width/2,height/2+58,15,cream,'center');
  }
  if(noticeTime>0) {
    panel(width/2-194,height-128,388,49,14);
    text(notice,width/2,height-103,18,gold,'center','Georgia,serif',700);
  }
  panel(22,height-62,354,41,12);
  for(const [key,name,x] of [['M','Map',36],['Tab','Journal',121],['H','Help',241]]) {
    box(x,height-53,33,23,5,'#334841','#aa9768');label(key,x+16,height-41,13,gold,'center');label(name,x+40,height-41,14);
  }
  panel(width-262,height-62,240,41,12);
  label(ride?'F   Disembark':'Space   Strike     E   Interact',width-142,height-41,15,cream,'center');
}
function compassRose(x,y,radius,color,light) {
  local(x,y,radius/60);
  oval(0,0,45,45,null,color,1.5);oval(0,0,40,40,null,color,1);
  for(let index=0;index<32;index++) {
    ctx.rotate(PI/16);line([0,-40,0,-45],color,1);
  }
  for(let index=0;index<8;index++) {
    const tip=index%2?-36:-61;
    poly([-8,0,0,tip,8,0],light,color,1.5);poly([0,0,0,tip,8,0],color);
    ctx.rotate(PI/4);
  }
  oval(0,0,6,6,color,light,1.5);end();
}
function mapScreen() {
  rect(0,0,width,height,'#0b1d22cc');
  local(width/2,height/2);
  box(-513,-313,1026,626,18,'#3c2c25','#b98548',4);
  box(-504,-304,1008,608,12,grad(-304,304,'#d7aa68','#f2d397','#d5a36a'),'#ffdf90',2);
  const noise=randomStream(39);
  for(let index=0;index<7000;index++) {
    const x=noise()*990-495,y=noise()*596-298;
    oval(x,y,noise()*4,noise()*1.5,'#82512b16');
  }
  box(-490,-290,980,580,4,null,'#805738',2);
  box(-485,-285,970,570,3,null,'#905d36');
  for(const x of [-487,487]) for(const y of [-287,287]) diamond(x,y,9,wood,gold);
  local(-466,-264);
  box(-4,-4,536,536,2,wood,'#f7e4b6',2);
  rect(0,0,528,528,'#dac687');ctx.beginPath();ctx.rect(0,0,528,528);ctx.clip();
  const scale=528/size;
  local(0,0,scale);chart(scale,false);end();
  compassRose(52,464,41,wood,'#ead3a1');
  label('N',52,413,13,wood,'center');
  for(let index=0;index<8300;index++) rect(noise()*528,noise()*528,noise()*3,1,'#5637141a');
  end();
  local(278,0);
  text('ASHFALL VALE',0,-231,38,ink,'center','Georgia,serif',700);
  label('F I E L D   A T L A S     /     0 1',0,-194,12,wood,'center');
  line([-164,-169,164,-169],wood,1.5);diamond(0,-169,6,wood,gold);
  label('BEACON ROUTE',-160,-143,14,wood);
  label(`${stage} OF 5 LIT`,158,-143,13,wood,'right');
  for(const site of beacons) {
    const y=-100+site.index*48,active=stage===site.index;
    if(active) box(-176,y-21,352,42,6,'#913e28');
    diamond(-143,y,15,ink,gold);
    if(site.index<stage) star(-143,y,11,gold);
    else label(site.index+1,-143,y,13,cream,'center');
    text(site.name,-114,y,19,active?cream:ink,'left','Georgia,serif',700);
    if(active) label(`${Math.round(dist(player,site))} m`,160,y,13,cream,'right');
    else if(site.index<stage || visited.has(site.name)) label(site.index<stage?'LIT':'SEEN',158,y,12,wood,'right');
  }
  line([-164,130,164,130],wood,1);
  diamond(-150,160,7,'#60dacf',ink);label('You',-133,161,14,ink);
  oval(-60,161,6,6,'#b3492e');label('Route',-46,161,14,ink);
  label(`${visited.size} / 8  surveyed`,160,161,14,wood,'right');
  box(-165,194,330,50,5,'#59382117','#956139');
  label('M   Close map       Tab   Journal',0,219,15,ink,'center');
  end();end();
}
function fir(x,y,h,color,noise) {
  local(x,y,h/100);
  poly([-2,0,0,-101,2,0],color);
  for(let branch=0;branch<10;branch++) {
    const py=-99+branch*8,span=4+branch*1.7;
    for(const side of [-1,1]) {
      const dx=side*span*(.68+noise()*.6);
      poly([0,py,dx*.54,py+11,dx,py+15+noise()*4,dx*.56,py+16,dx*.76,py+20,0,py+16],color);
    }
  }
  end();
}
function summit(x,y,radius,base,shade,light,snow,noise) {
  const profile=[];
  for(let index=-30;index<=30;index++) {
    const ratio=index/30;
    const py=y+abs(ratio)*(base-y)+(noise()-.5)*12+sin(ratio*17)*6;
    profile.push(x+radius*ratio,py);
  }
  poly([...profile,x+radius,base+50,x-radius,base+50],shade);
  const side=x<625?1:-1;
  const ridge=[x,y,x+side*radius*.17,y+(base-y)*.46,x+side*radius*.11,y+(base-y)*.44,x+side*radius*.32,y+(base-y)*.78,x+side*radius*.27,y+(base-y)*.75,x+side*radius*.42,base];
  poly([...ridge,x+side*radius,base],light);
  for(let index=0;index<19;index++) {
    const ratio=noise()*.8;
    const px=x+side*radius*ratio,py=y+ratio*(base-y);
    poly([px,py,px+side*radius*.18,py+(base-y)*.32,px+side*radius*.09,py+(base-y)*.12],index%2?shade:light);
  }
  if(snow) {
    poly([...profile.slice(40,82),x+radius*.19,y+(base-y)*.26,x+radius*.23,y+(base-y)*.42,x+radius*.06,y+(base-y)*.17,x+radius*.07,y+(base-y)*.26,x-radius*.06,y+(base-y)*.11,x-radius*.24,y+(base-y)*.35,x-radius*.17,y+(base-y)*.24],snow);
  }
}
function traveler() {
  local(903,537,1.05);
  line([52,0,42,-155],'#261f25',7);line([49,-6,39,-154],'#da8947',2);
  line([42,-144,65,-144,65,-124],dark,4);
  glow(65,-109,62,'#ff9024aa');
  box(55,-124,20,31,4,'#ffc750',dark,3);rect(60,-120,9,23,'#fffbb6');
  poly([51,-123,65,-136,79,-123],dark);
  for(const side of [-1,1]) {
    poly([side*8,-57,side*29,-51,side*23,-13,side*30,-2,side*5,-2],dark);
    line([side*9,-26,side*24,-29],'#8b482b',4);
  }
  poly([-20,-109,-34,-89,-47,-45,-67,-24,-26,-32,-12,-25,33,-42,23,-97,0,-113],'#102e32','#101f27',4);
  poly([-19,-101,-38,-48,-59,-29,-29,-39,0,-95],'#337074');
  poly([4,-96,-19,-48,-11,-40,12,-74,22,-47,15,-81],'#20464a');
  line([-62,-27,-27,-36,-12,-30,30,-45],'#e59544',3);
  line([19,-96,28,-73,43,-86],dark,15);line([18,-95,28,-76,41,-86],'#377075',7);
  oval(46,-87,6,8,'#b46535',dark,2);
  poly([-27,-111,-34,-133,-21,-161,-3,-174,19,-152,24,-123,15,-108],'#163c43',dark,3);
  poly([-33,-132,-21,-161,-3,-174,-12,-152,-15,-140,-28,-121],'#447b73');
  line([-33,-132,-21,-161,-3,-174],'#ffcb6b',3);
  poly([-25,-111,-4,-112,20,-106,32,-114,23,-94,-9,-94,-31,-100],'#b63622',dark,2);
  poly([-21,-110,-64,-118,-98,-110,-147,-123,-178,-115,-154,-110,-166,-98,-135,-104,-97,-89,-62,-99,-19,-95],'#d34524','#6c3126',2);
  line([-22,-110,-64,-118,-98,-110,-147,-123,-178,-115],'#ff9b39',4);
  line([-16,-103,9,-97,24,-102],'#ff882e',5);
  local(-5,-75,1,-.13);
  box(-19,-14,38,42,6,'#914928',dark,4);box(-21,-15,42,18,5,'#bc7138',dark,2);
  rect(-4,-3,8,12,gold);line([-24,-18,23,-18],'#603223',11);line([-24,-20,23,-20],'#e1b26d',6);
  end();end();
}
let backdrop;
function vista() {
  if(backdrop) {ctx.drawImage(backdrop,0,0,1280,720);return}
  const original=ctx,noise=randomStream(seed+99);
  backdrop=document.createElement('canvas');backdrop.width=1920;backdrop.height=1080;
  ctx=backdrop.getContext('2d');ctx.scale(1.5,1.5);ctx.lineCap=ctx.lineJoin='round';
  rect(0,0,1280,720,grad(0,445,'#102836','#24515b','#bf7c57','#ffb750','#ffdc86'));
  glow(654,337,360,'#ffad4eb0');
  for(let index=0;index<210;index++) {
    const x=noise()*1280,y=noise()*260;
    star(x,y,noise()*2.3,'#ffedbc99');
  }
  for(let index=0;index<55;index++) {
    const x=noise()*1400-60,y=190+noise()*154,span=noise()*210;
    poly([x-span,y,x-21,y-4,x+10,y-9,x+42,y-4,x+span,y],index%3?'#ffcc8145':'#99505a38');
  }
  glow(657,321,151,'#fff377d9');oval(657,321,59,59,'#fff4ba');
  for(let index=0;index<14;index++) {
    const x=index*99;
    summit(x,260+noise()*76+sin(x/240)*32,145,405,'#a96152','#dc8650','#ffca76',noise);
  }
  summit(250,215,298,413,'#454353','#975552','#ffbf76',noise);
  summit(365,262,216,409,'#624558','#ab5a4c','#f7a659',noise);
  summit(1012,181,295,418,'#374052','#875250','#ffca83',noise);
  summit(866,247,227,401,'#564454','#a3594e','#f3ab66',noise);
  rect(0,339,1280,73,grad(339,412,'#ffae5700','#ffb65999'));
  rect(0,397,1280,270,grad(397,620,'#ffc06b','#c57956','#354c56','#16333c'));
  for(let index=0;index<460;index++) {
    const y=398+noise()*168,x=658+(noise()-.5)*(110+(y-398)*2.5);
    rect(x,y,noise()*53,noise()*2,noise()<.5?'#ffe791a8':'#ffcf6488');
  }
  for(let layer=0;layer<4;layer++) {
    const color=['#7f4846','#483e48','#233b43','#122e36'][layer];
    for(const side of [-1,1]) {
      const start=side===-1?0:1280,span=605-layer*48+(side===-1?30:-14)+sin(layer*8)*52;
      const base=398+layer*44+(side===1?15:0),points=[start,base];
      for(let index=0;index<=120;index++) {
        const ratio=index/120,x=start-side*span*ratio;
        const y=base-(1-ratio)*(157+34*sin(x*.018+layer)+16*sin(x*.04))+noise()*5;
        points.push(x,y);
        fir(x,y+3,(3+noise()*14+layer*7)*(1.2-ratio*.8),color,noise);
      }
      poly(points,color);
      for(let index=0;index<30;index++) {
        const x=start-side*span*noise();
        rect(x,base+noise()*14,noise()*70,1.6,color+'88');
      }
    }
  }
  for(const [x,y,h] of [[367,380,110],[776,398,55],[553,397,40]]) {
    local(x,y,h/100);
    poly([-17,0,-9,-82,9,-82,17,0],'#243441');
    rect(-13,-94,26,15,'#ffdf73');
    poly([-20,-94,0,-113,20,-94],'#253340');
    line([0,-109,0,-128],'#352e33',2);poly([0,-128,26,-124,0,-120],'#a54326');
    for(let row=0;row<3;row++) rect(-2,-68+row*18,5,8,'#ffc269');
    glow(0,-86,55,'#ffa42eab');star(0,-86,17,'#fff7b5');
    poly([-7,-85,0,-260,8,-85],grad(-260,-85,'#ffcf6400','#fff399ae'));end();
  }
  for(let index=0;index<42;index++) {
    const x=270+noise()*250,y=430+noise()*26;
    rect(x,y-11,16,12,'#32323b');poly([x-3,y-10,x+7,y-21,x+19,y-10],'#633936');
    rect(x+3,y-7,3,5,'#ffcf68');rect(x+10,y-7,3,4,'#ffad4e');
  }
  for(let index=0;index<11;index++) bird(465+index*17,270+sin(index*.56)*16+noise()*12,.4+noise()*.43,'#4d3735');
  for(const side of [-1,1]) for(let index=0;index<42;index++) {
    const ratio=noise(),x=side===1?1280-ratio*360:ratio*360;
    fir(x,562+noise()*63,50+(1-ratio)*noise()*456,'#0d262e',noise);
  }
  poly([0,440,180,502,321,555,493,590,728,568,785,538,858,532,909,521,977,529,1055,493,1280,416,1280,720,0,720],'#0c232b');
  poly([722,573,785,538,858,532,909,521,977,529,1033,510,951,543,877,548,837,566],'#5b4840');
  line([755,556,785,538,858,532,909,521,977,529],'#dd8c43',3);
  for(let index=0;index<310;index++) {
    const x=noise()*1280,y=532+noise()*89-abs(x-640)*.15;
    if(x>368&&x<999) continue;
    line([x,y+59,x+noise()*27-14,y],'#10262a',3);
    if(index%5===0) oval(x,y,4,2,'#e99236');
  }
  traveler();
  rect(0,538,1280,182,grad(538,720,'#0b202800','#0b2028','#081c23'));
  for(let index=0;index<215;index++) {
    const x=noise()*1280,y=noise()*570;
    if(y<300&&abs(x-640)<415) continue;
    star(x,y,noise()*4+1,'#ffc356bb');
  }
  for(let index=0;index<45000;index++) rect(noise()*1280,noise()*720,1.5,1,'#fff1b411');
  ctx=original;ctx.drawImage(backdrop,0,0,1280,720);
}
function titleScreen() {
  rect(0,0,width,height,dark);
  local(width/2,height/2,min(width/1280,height/720));ctx.translate(-640,-360);
  vista();
  for(let index=0;index<50;index++) {
    const x=(index*427+time*14)%1280,y=550-(index*31+time*12)%280;
    star(x,y,2.5+sin(index+time),gold);
  }
  compassRose(640,43,31,gold,ink);
  for(const side of [-1,1]) {
    line([640+side*42,43,640+side*183,43],gold,1.5);diamond(640+side*185,43,4,gold);
  }
  ctx.shadowColor='#101d29';ctx.shadowBlur=11;ctx.shadowOffsetY=5;
  text('ASHFALL VALE',640,133,100,grad(83,177,'#fffbdc','#ffedb5','#e9ae58'),'center','Georgia,serif',700,3);
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  text("T H E   C A R T O G R A P H E R ’ S   R O A D",640,207,21,cream,'center','Georgia,serif',700,3);
  for(const x of [353,927]) star(x,206,11,gold);
  text('Five beacons lie dark. Carry the flame before the ash returns.',640,557,21,cream,'center','Georgia,serif',400,4);
  const hover=mouse && abs(mouse.x-width/2)<156 && abs(mouse.y-height/2-244)<32;
  box(483,578,314,61,10,'#091b20',gold,2);
  box(489,584,302,49,6,hover?'#ffe8a2':grad(584,633,'#ffdc86','#e7a64f'),'#fff1b4');
  text(resume?'Continue Journey':'Begin Journey',640,608,25,ink,'center','Georgia,serif',700);
  for(const x of [513,767]) diamond(x,608,7,ink,gold);
  label('ENTER   Start      /      WASD   Move      /      Shift   Sprint      /      E   Interact      /      F   Board      /      Space   Strike',640,664,14,cream,'center');
  label('M   Map     ·     Shift + M   Mute     ·     Tab   Journal     ·     P   Pause     ·     R   Restart     ·     H   Field guide',640,691,14,'#d3bd91','center');
  end();
}
const guide=[
  ['WASD  /  Arrows','Walk in eight directions'],['Shift','Sprint until your stamina runs low'],
  ['Mouse  /  Click','Aim and swing the lantern-staff'],['Space','Strike in the facing direction'],
  ['E','Talk, open chests, board or light a beacon'],['F','Board or leave a cart or boat near shore'],
  ['M  /  Shift + M','Open the atlas  /  toggle sound'],['Tab','Read the field journal'],
  ['P  /  Esc','Pause or return'],['R','Restart with confirmation']
];
function overlay() {
  const center=width/2;
  if(mode==='talk') {
    panel(center-348,height-192,696,125);
    text(dialogue.name,center-318,height-162,23,gold,'left','Georgia,serif',700);
    text(dialogue.text,center-318,height-127,18);
    label('E   Continue',center+315,height-91,14,gold,'right');return;
  }
  rect(0,0,width,height,'#07191ec2');
  local(center,height/2);
  const big=['journal','help'].includes(mode),h=big?566:370;
  panel(-341,-h/2,682,h,20);
  const titles={journal:'Field Journal',help:'Field Guide',pause:'Journey Paused',fallen:'Lost in the Ash',ending:'The Vale Awakens',restart:'Begin Again?'};
  text(titles[mode],0,-h/2+53,37,cream,'center','Georgia,serif',700);
  line([-278,86-h/2,278,86-h/2],'#bb9b62');diamond(0,86-h/2,7,gold,ink);
  if(mode==='help') {
    guide.forEach(([key,action],index)=>{
      const y=-159+index*37;
      label(key,-276,y,16,gold);text(action,-86,y,18);
    });
    label('H   Close guide',0,238,16,gold,'center');
  } else if(mode==='journal') {
    for(const site of beacons) {
      const y=-152+site.index*71;
      diamond(-275,y,14,site.index<=stage?gold:ink,gold);
      label(site.index+1,-275,y,14,site.index<=stage?ink:gold,'center');
      text(site.name,-243,y,22,site.index<=stage?cream:'#aca987','left','Georgia,serif',700);
      text(site.index<stage?site.note:site.index===stage?`Relight the beacon in ${site.region}.`:'Not yet lit  /  '+site.region,-243,y+26,17,site.index===stage?gold:'#bad0ba');
    }
    label(`${shards} / 30 shards      •      ${coins} coins      •      ${slain} wraiths dispersed`,0,205,16,cream,'center');
    label('Tab   Close journal       M   View atlas',0,247,15,gold,'center');
  } else {
    const content={
      pause:['Wren’s lantern rests beside the road.',`H   Field guide      M   Sound: ${muted?'off':'on'}      R   Restart`,'Esc   Resume'],
      fallen:['Your lantern fades, but the road remains.',`Return to ${towns[lastTown].name} with your discoveries.`,'Enter   Wake up'],
      ending:['Five flames shine through the ash. The valley is safe.',`${floor(elapsed/60)}m ${floor(elapsed%60)}s   •   ${shards}/30 shards   •   ${slain} wraiths   •   ${deaths} falls`,'Enter   Keep exploring'],
      restart:['Your current map and progress will be erased.','The road will begin again in Bramblewick.','Enter   Restart       Esc   Cancel']
    }[mode];
    text(content[0],0,-36,21,cream,'center');text(content[1],0,14,18,cream,'center');
    box(-223,73,446,55,8,'#29403a','#b39862');label(content[2],0,101,18,gold,'center');
  }
  end();
}
function render() {
  if(mode==='title'||previous==='title'&&['help','restart'].includes(mode)) titleScreen();
  else {world();if(mode!=='map') hud()}
  if(mode==='map') mapScreen();
  else if(mode!=='title'&&mode!=='play') overlay();
}
function start() {
  const continuing=resume;
  resume=true;mode='play';previous='play';soundOn();save();
  tell(continuing?'Welcome back, Wren':'Follow the gold marker to the east bridge');
}
function input(key,shift) {
  if(key==='m'&&(shift||mode==='pause')) {
    muted=!muted;
    soundOn();
    tell(muted?'Sound off':'Sound on');
    lastMode='';
    save();
    return;
  }
  if(mode==='restart') {
    if(key==='enter') {
      try {localStorage.removeItem(saveKey)} catch {}
      resume=false;location.reload();
    } else if(key==='escape') mode=previous;
    return;
  }
  if(key==='r' && ['title','play','pause'].includes(mode)) {previous=mode;mode='restart';return}
  if(mode==='help') {
    if(['h','escape','enter'].includes(key)) mode=previous;
    return;
  }
  if(key==='h' && ['title','play','pause'].includes(mode)) {previous=mode;mode='help';return}
  if(mode==='title') {
    if(key==='enter'||key===' ') start();
    return;
  }
  if(['fallen','ending','talk'].includes(mode)) {
    if(['enter','e','escape',' '].includes(key)) mode='play';
    return;
  }
  if(key==='escape'||key==='p') {
    mode=mode==='play'?'pause':'play';
    save();
    return;
  }
  if(mode==='pause') {if(key==='enter') mode='play';return}
  if(key==='m') {
    mode=mode==='map'?'play':'map';
    return;
  }
  if(key==='tab') {
    mode=mode==='journal'?'play':'journal';
    return;
  }
  if(mode!=='play') return;
  if(key==='e'||key==='f') interact(key==='f');
  if(key===' ') strike();
}
function pointer(event) {mouse=point(event.clientX*width/innerWidth,event.clientY*height/innerHeight)}
if(!shot) {
  addEventListener('keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey) return;
    const key=event.key.toLowerCase();
    if(['tab',' ','arrowup','arrowdown','arrowleft','arrowright'].includes(key)) event.preventDefault();
    if(event.repeat) return;
    keys.add(key);
    if(['w','a','s','d'].includes(key)||key.startsWith('arrow')) mouse=null;
    input(key,event.shiftKey);
  });
  addEventListener('keyup',event=>keys.delete(event.key.toLowerCase()));
  addEventListener('pointermove',pointer);
  addEventListener('pointerdown',event=>{
    pointer(event);
    if(mode==='title') {
      const scale=min(width/1280,height/720);
      if(abs(mouse.x-width/2)<158*scale && abs(mouse.y-height/2-248*scale)<32*scale) start();
    } else if(mode==='play') {
      facing=atan2(mouse.y-height/2,mouse.x-width/2);holding=true;strike();
    } else if(mode==='talk') mode='play';
  });
  addEventListener('pointerup',()=>holding=false);
  addEventListener('blur',()=>{
    keys.clear();holding=false;
    if(mode==='play') mode='pause';save();
  });
  addEventListener('pagehide',save);
}
let last=performance.now(),lastMode='';
function frame(now) {
  const dt=clamp((now-last)/1000,0,.2);
  last=now;
  if(mode==='play') {
    let remaining=dt;
    while(remaining>0 && mode==='play') {
      const stepTime=min(remaining,1/50);
      update(stepTime);
      remaining-=stepTime;
    }
  }
  else if(mode==='title') time+=dt;
  if(mode==='play'||mode==='title'||lastMode!==mode) render();
  lastMode=mode;
  requestAnimationFrame(frame);
}
addEventListener('resize',()=>{resize();render()});
resize();
render();
window.__ashfall={ready:true};
if(!shot) requestAnimationFrame(frame);
