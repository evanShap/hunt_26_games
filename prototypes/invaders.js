// Three species waves in each of three levels. Progress counts cleared waves.
const invaderSpecies = ['Sneeds', 'Snoods', 'Snads'];
const ink = ['#191b2a','#383b50','#626a7c','#929daf','#cad0ca','#f4efda'];
const portraits = [
  // Raised hands, five digits between them, tufted hair and a narrow body.
  ['.........23.2....','.......233232....','......233333.....',
   '.....34444443....','....345534553....','....350054005....',
   '....351154115....','.....34544543....','......222222.....',
   '1.1.1...22....1.1','.333...243....33.','..232.24432..23..',
   '...23324433223...','......3443.......','......3443.......','.....233332......'],
  // A tapering head, ringed collar and three free tentacles.
  ['......34443......','....345555543....','...35443334453...',
   '...35005450053...','...35115451153...','....344444443....',
   '.....3440443.....','......34043......','......34443......',
   '......22222......','.....3444443.....','.....2222222.....'],
  // Pear-shaped furry body, button eyes and a tiny downturned mouth.
  ['.......34444......','.....345555543....','....34555555543...',
   '...3455555555543..','...4500544500543..','..345015225015543.',
   '..345555555555543.','.34554555554555443','344545554555455443',
   '343444544454445433','.2323434343434322.']
];
function invaderPortrait(species,x,y,time,gesture=0) {
  const pose = Math.sin(time*4);
  const rows = portraits[species];
  const left = Math.round(x-8), top = Math.round(y-7);
  for(let j=0;j<rows.length;j++){
    const sway = species===0 && j<8 ? Math.round(pose*.7) : 0;
    for(let i=0;i<rows[j].length;i++){
      const pixel=rows[j][i];
      if(pixel==='.')continue;
      let dx=0,dy=0;
      if(species===0){
        if(gesture===0 && j>=9 && (i<6||i>11))dy=Math.round((i<6?pose:-pose)*1.5);
        if(gesture===1 && j<8)dy=Math.round(pose);
        if(gesture===2 && j<3)dx=Math.round(pose*1.5);
      }else if(species===2){
        if(gesture===0 && j<5)dx=Math.round(pose);
        if(gesture===1 && j>5)dx=Math.round(Math.sign(i-8)*pose);
        if(gesture===2 && j>7)dy=Math.round(Math.sin(time*4+i*.6));
      }
      rect(left+i+sway+dx,top+j+dy,1,1,ink[Number(pixel)]);
    }
  }
  const limbs=species===1?3:species===2?7:0;
  for(let i=0;i<limbs;i++){
    const spread=i-(limbs-1)/2;
    const length=species===1?8:4;
    for(let j=0;j<length;j++){
      let bend=Math.sin(time*4+i+j*.28)*j*.24;
      let lift=0;
      if(species===1 && gesture===1)bend=spread*pose*j*.36;
      if(species===1 && gesture===2){
        lift=Math.round((spread===0?pose:-pose)*j*.30);
        bend*=.55;
      }
      rect(Math.round(x+spread*(species===1?3:2)+spread*j*.22+bend),top+rows.length-2+j+lift,2,2,ink[j<2?2:3]);
    }
  }
}

let ship, aliens, shots, bombs, fire, enemyFire, offset, elders;
const elderCounts=[0,0,1, 0,1,2, 1,2,3];
let attempts=0, attemptWave=-1, shipHit=null, waveExit=null;
let hitFlashes=[],firedRadius=-1;
function initInvaders(startX=128){
  const wave=progress.invaders, level=Math.floor(wave/3);
  if(!Number.isInteger(progress.invaderSpares)) progress.invaderSpares=2;
  if(attemptWave!==wave) attempts=0;
  attemptWave=wave;
  firedRadius=-1;hitFlashes=[];waveExit=null;shipHit=null;ship=startX;aliens=[];shots=[];bombs=[];fire=0;enemyFire=1;offset=0;elapsed=0;
  const firstGesture=Math.floor(Math.random()*3);
  for(let i=0;i<5+level*2;i++) aliens.push({x:40+(i%5)*43,y:72+Math.floor(i/5)*27,alive:true,
    gesture:(firstGesture+i)%3,phase:Math.random()*Math.PI/2,rate:.90+Math.random()*.20});
  const gear=progress.candles??={pairs:0,clock:0};
  gear.drops??=gear.drop?[gear.drop]:[];
  delete gear.drop;
  gear.interval??=candleInterval();
  const count=elderCounts[wave];
  elders=Array.from({length:count},(_,i)=>({
    x:256*(i+1)/(count+1),y:46,vx:0,vy:0,turn:0,
    cooldown:1.9+i*.55,warning:0,freed:false
  }));
}
function drawMenorah(x,litRadius=4,flashRadius=-1) {
  const brass='#b7823e', gold='#ffdb7e';
  const flicker=Math.floor(elapsed*8);
  for(let i=-4;i<=4;i++){
    const wick=x+i*4, top=i===0?188:194;
    const join=201+Math.abs(i);
    rect(wick-1,top+3,3,join-top-3,brass);
    rect(wick,top+3,1,join-top-3,gold);
    rect(Math.min(x,wick),join,Math.abs(i)*4+1,2,brass);
    if(Math.abs(i)<=litRadius){
      const pulse=Math.abs(i)<=flashRadius;
      rect(wick-1,top-1,3,4,pulse?'#77edf4':'#ff913b');
      rect(wick,top-2-((flicker+i)&1),1,5,pulse?'#f2ffff':'#fff2ac');
    }else rect(wick,top+1,1,2,'#634839');
  }
  rect(x-2,200,5,10,gold);
  rect(x-7,207,15,4,'#9e633b');
  rect(x-10,210,21,3,gold);
  rect(x-3,208,7,2,'#6ac6cf');
}
function drawInvaderShot(x,y,kind) {
  x=Math.round(x);y=Math.round(y);
  if(kind==='pulse'){
    rect(x-1,y+2,3,7,'#416899');rect(x-2,y,5,3,'#65dcdd');
    rect(x-1,y-2,3,6,'#b7ffff');rect(x,y-3,1,6,'#fff5c1');
  }else if(kind==='heavy'){
    rect(x-1,y-8,3,9,'#b64b61');rect(x-3,y-2,7,5,'#ff7751');
    rect(x-2,y+1,5,4,'#ffc266');rect(x-1,y,3,3,'#fff3b3');
  }else{
    rect(x-2,y-5,2,4,'#ad526e');rect(x,y-2,2,4,'#f18573');
    rect(x-1,y+1,2,3,'#ffd299');
  }
}
const invaderCues={
  pulse:[76,69], volley:[48,44], deactivate:[67,60],
  candle:[76,83,88], rescue:[72,76,83], hit:[53,42,32], spare:[60,67]
};
function invaderSound(kind){
  if(!soundOn||!audioCtx)return;
  if(kind==='heavy'){
    const at=audioCtx.currentTime;
    kitchenNoise(at,.11,1650,.29,420);
    tone(64,at,.085,'sawtooth',.23);
    tone(45,at+.045,.14,'triangle',.55);
    return;
  }
  const quiet=kind==='pulse'||kind==='volley';
  invaderCues[kind].forEach((pitch,i)=>tone(pitch,audioCtx.currentTime+i*(quiet?.024:.055),
    quiet?.045:.085,kind==='pulse'||kind==='deactivate'?'square':'triangle',quiet?.085:.27));
}
function takeInvaderHit(){
  const spare=progress.invaderSpares>0;
  markRoundFault(Math.floor(progress.invaders/3));
  attempts++;
  progress.invaderSpares=spare ? progress.invaderSpares-1 : 2;
  const lostPairs=progress.candles.pairs;
  progress.candles.pairs=0;
  save(spare?player:1-player);
  const snapshot=document.createElement('canvas');
  snapshot.width=c.width;snapshot.height=c.height;
  const ctx=snapshot.getContext('2d');
  ctx.filter='grayscale(1) brightness(0.55)';
  ctx.drawImage(c,0,0);
  shipHit={snapshot,spare,lostPairs,time:0};
  invaderSound('hit');
}
function animateShipHit(dt){
  const hit=shipHit;
  hit.time+=dt;
  g.drawImage(hit.snapshot,0,0,256,240);
  if(hit.spare){
    const x=242-progress.invaderSpares*22;
    rect(x-10,6,21,18,'#11141a');
    g.save();g.translate(x,16);g.scale(.5,.5);g.translate(0,-200);
    g.globalAlpha=.48;drawMenorah(0,-1);g.restore();
  }
  g.save();
  g.globalAlpha=.55+.45*Math.cos(hit.time*Math.PI*6);
  drawMenorah(ship,hit.lostPairs);
  g.restore();
  for(let i=0;i<12;i++){
    const angle=i*Math.PI/6, radius=4+hit.time*(14+(i%3)*9);
    rect(ship+Math.cos(angle)*radius,202+Math.sin(angle)*radius,2,2,i%2?'#ffd276':'#f8efe2');
  }
  if(hit.time<.68)return;
  shipHit=null;
  if(hit.spare){
    ship=128;shots=[];bombs=[];fire=0;enemyFire=1.25;
    elders.forEach((e,i)=>{e.warning=0;e.cooldown=1.9+i*.55;});
    invaderSound('spare');
  }else{
    loseRound();
  }
}

function drawElder(e){
  const x=Math.round(e.x),y=Math.round(e.y);
  // A dark cap, silver beard and striped prayer shawl inside the Council pod.
  rect(x-8,y-8,16,12,'#476b89');rect(x-6,y-10,12,2,'#9ccddc');
  rect(x-5,y-5,10,6,'#cf9c77');rect(x-4,y-8,8,3,'#29243a');rect(x-6,y-6,12,2,'#352e47');
  rect(x-3,y-3,1,1,ink[0]);rect(x+2,y-3,1,1,ink[0]);
  rect(x-4,y,8,3,'#ded7cb');rect(x-2,y+3,4,2,'#ddd9ce');
  rect(x-8,y+2,4,5,'#e2dfc9');rect(x+4,y+2,4,5,'#e2dfc9');
  rect(x-8,y+4,4,1,'#48648e');rect(x+4,y+4,4,1,'#48648e');
  const lamp=e.freed?'#76f2b7':e.warning>0?'#fff0a3':'#ff7760';
  rect(x-11,y+7,22,3,'#788fa9');rect(x-5,y+9,10,2,lamp);
  if(e.freed){
    const age=elapsed-e.freedAt;
    if(age<.32){
      for(const side of [-1,1]){
        const bx=x+side*(3+age*24),by=y+5+age*age*40;
        rect(bx-2,by,5,1,'#dae7f1');rect(bx+side*2,by-2,1,2,'#738fa6');
      }
    }
    const hand=x+7+(Math.floor(age*9)%2)*2;
    rect(x+6,y-2,2,5,'#e2dfc9');rect(hand-1,y-5,3,4,'#cf9c77');
    txt('FREE',x+11,y+1,lamp);
  }else{
    rect(x-5,y+5,11,2,'#718195');rect(x-1,y+4,3,3,'#ccab77');
  }
}
function updateElder(e,dt,level){
  if(e.freed){
    e.y-=dt*34;
    if(e.y<18)return;
  }else{
    e.turn-=dt;
    if(e.turn<=0){
      e.turn=.3+Math.random()*.7;
      e.vx=(Math.random()-.5)*95;
      e.vy=(Math.random()-.5)*32;
    }
    e.x=Math.max(15,Math.min(240,e.x+e.vx*dt));
    e.y=Math.max(41,Math.min(52,e.y+e.vy*dt));
    e.cooldown-=dt;
    if(e.warning>0){
      e.warning-=dt;
      if(e.warning<=0){
        invaderSound('heavy');
        for(const vx of [-18,0,18])bombs.push({x:e.x,y:e.y+10,vx,speed:attempts>=3?56:77+level*4,heavy:true});
        e.cooldown=attempts>=3?3.6:2.9;
      }
    }else if(e.cooldown<=0)e.warning=.65;
  }
  drawElder(e);
}
// Only live Invaders frames advance this clock. Wave initialization leaves it intact.
function candleInterval(){return 5+Math.random()*5;}
function collectCandle(drop){
  progress.candles.pairs=Math.min(4,progress.candles.pairs+1);
  progress.candles.drops=progress.candles.drops.filter(other=>other!==drop && progress.candles.pairs<4);
  invaderSound('candle');
  save(progress.nextPlayer??player);
}
function updateCandleDrop(dt){
  const gear=progress.candles;
  gear.clock+=dt;
  if(gear.clock>=gear.interval){
    gear.clock-=gear.interval;
    gear.interval=candleInterval();
    if(gear.pairs<4)gear.drops.push({x:22+Math.random()*212,y:33});
  }
  for(const drop of gear.drops){
    drop.y+=dt*19;
    if(Math.abs(ship-drop.x)<20 && Math.abs(drop.y-202)<11){
      collectCandle(drop);
      if(gear.pairs===4)break;
    }else if(drop.y<=217)drawCandleDrop(drop);
  }
  gear.drops=gear.drops.filter(drop=>drop.y<=217);
}
function drawCandleDrop(drop){
  const x=Math.round(drop.x),y=Math.round(drop.y);
  g.save();
  g.beginPath();g.arc(x,y,8,0,2*Math.PI);
  g.fillStyle='rgba(80,181,212,.25)';g.fill();
  g.lineWidth=1;g.strokeStyle='#79dbe3';g.stroke();
  g.beginPath();g.arc(x,y,6.5,3.55,4.65);g.strokeStyle='#eaffff';g.stroke();
  const sway=Math.round(Math.sin(elapsed*9)*1.5);
  const tip=Math.floor(elapsed*8)%2;
  rect(x-3,y,7,3,'#e66934');rect(x-2,y-2,5,6,'#ffa541');
  rect(x-1+sway,y-4-tip,3,4,'#ffb64e');rect(x+sway,y-5-tip,1,2,'#ffd875');
  rect(x-1,y,3,4,'#fff0a1');rect(x,y-1,1,2,'#fff6c6');
  g.restore();
}
function invaders(dt){
  if(shipHit){animateShipHit(dt);return;}
  const wave=attemptWave,level=Math.floor(wave/3),species=wave%3;
  elapsed+=dt;
  ship=Math.max(18,Math.min(238,ship+((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*105*dt));
  fire-=dt;
  if(keys.Space && fire<=0){
    const pairs=progress.candles.pairs;
    for(let i=-pairs;i<=pairs;i++){
      shots.push({x:ship+i*4,y:i===0?185:191});
    }
    firedRadius=pairs;fire=.19;invaderSound('pulse');
  }
  offset=Math.sin(elapsed*(.65+level*.15))*19;
  const live=aliens.filter(a=>a.alive);
  enemyFire-=dt;
  if(enemyFire<=0&&live.length){
    const a=live[Math.floor(Math.random()*live.length)];
    const spread = level === 0 ? [0] : [-11, 11];
    invaderSound('volley');
    for(const vx of spread) bombs.push({x:a.x+offset,y:a.y+8,vx,speed:attempts>=3?42:58+level*9});
    enemyFire=attempts>=3?1.6:1.25-level*.12;
  }
  bg();
  for(let i=0;i<45;i++)rect((i*73)%256,35+(i*37)%178,1,1,'#7888ab');
  for(const a of live)invaderPortrait(species,a.x+offset,a.y,elapsed*a.rate+a.phase,a.gesture);
  for(const e of elders){
    if(!waveExit)updateElder(e,dt,level);
    else{e.y-=dt*34;drawElder(e);}
  }
  elders=elders.filter(e=>e.y>=18);
  if(!waveExit || species!==2)updateCandleDrop(dt);
  for(const s of shots){
    s.y-=190*dt;drawInvaderShot(s.x,s.y,'pulse');
    const bubble=progress.candles.drops.find(drop=>Math.hypot(s.x-drop.x,s.y-drop.y)<=10);
    if(bubble){
      collectCandle(bubble);s.y=-20;continue;
    }
    const hit=live.find(a=>a.alive&&Math.abs(s.x-a.x-offset)<9&&Math.abs(s.y-a.y)<10);
    if(hit){
      invaderSound('deactivate');hit.alive=false;s.y=-20;
      if(!aliens.some(a=>a.alive)){
        waveExit={time:0,x:hit.x+offset,y:hit.y};
        progress.invaders++;
        if(species===2){
          progress.invaderSpares=2;
          progress.candles.pairs=0;
          progress.candles.drops=[];
        }
        save(species===2?1-player:player);
      }else hitFlashes.push({x:hit.x+offset,y:hit.y,age:0});
      continue;
    }
    const elder=elders.find(e=>!e.freed&&Math.abs(s.x-e.x)<12&&Math.abs(s.y-e.y)<11);
    if(elder){
      invaderSound('rescue');elder.freed=true;elder.freedAt=elapsed;elder.warning=0;s.y=-20;
    }
  }
  for(const hit of hitFlashes){
    hit.age+=dt;
    const f=Math.min(1,hit.age/.18);
    g.save();g.globalAlpha=1-f;
    for(const side of [-1,1]){
      if(species===0){
        const x=hit.x+side*6,y=hit.y-2-f*4;
        rect(x-1,y,3,2,ink[4]);rect(x-1,y-2,1,2,ink[5]);rect(x+1,y-2,1,2,ink[5]);
      }else if(species===1){
        const x=hit.x+side*(5-3*f);
        rect(x,hit.y+2,1,4,ink[4]);rect(x-1,hit.y+5,3,1,ink[5]);
      }else{
        for(let j=0;j<3;j++)rect(hit.x+side*(2+j+2*f),hit.y+j*2-3*f,2,1,ink[3+j]);
      }
    }
    g.restore();
  }
  hitFlashes=hitFlashes.filter(hit=>hit.age<.18);
  shots=shots.filter(s=>s.y>29);
  let collided=false;
  for(const b of bombs){
    b.y+=b.speed*dt;b.x+=b.vx*dt;
    drawInvaderShot(b.x,b.y,b.heavy?'heavy':'bolt');
    if(Math.abs(b.x-ship)<(b.heavy?11:9)&&Math.abs(b.y-208)<9)collided=true;
  }
  bombs=bombs.filter(b=>b.y<240);
  drawMenorah(ship,progress.candles.pairs,fire>.12?firedRadius:-1);
  for(let i=0;i<progress.invaderSpares;i++){
    g.save();
    g.translate(242-i*22,16);
    g.scale(.5,.5);
    g.translate(0,-200);
    drawMenorah(0,0);
    g.restore();
  }
  txt('LEVEL '+(level+1)+'   WAVE '+(species+1)+'/3   '+invaderSpecies[species].toUpperCase(),8,222);
  txt('LEFT/RIGHT: MOVE    HOLD SPACE: PULSE',8,234);
  if(!waveExit){
    if(collided){takeInvaderHit();animateShipHit(0);}
    return;
  }
  const exit=waveExit;
  exit.time+=dt;
  if(exit.time<.34){
    g.save();g.globalAlpha=1-exit.time/.34;
    for(let i=0;i<16;i++){
      const angle=i*Math.PI/8,radius=3+exit.time*(24+i%3*19);
      rect(exit.x+Math.cos(angle)*radius,exit.y+Math.sin(angle)*radius,2,2,i%2?'#f3f5cb':'#85dafa');
    }
    g.restore();
  }
  if(species<2){
    if(exit.time>.16){
      rect(81,113,94,17,'#15243c');
      txt('NEXT WAVE  '+(species+2)+'/3',92,124,'#aff8ff');
    }
    if(exit.time>=.85)initInvaders(ship);
  }else if(exit.time>=.54){
    waveExit=null;
    showClearHandoff();
  }else if(exit.time>.34){
    rect(0,0,256,240,'rgba(255,255,255,'+((exit.time-.34)/.2)+')');
  }
}
