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
let pickupHalos=[],hitFlashes=[],firedRadius=-1;
// Campaign checkpoints live in progress. Infinite runs only use a private copy.
let infiniteRun=null, run, difficulty, scoreBonus, reserves;
let volleyId=0, shieldGrace=0;
function startInfinite(){
  infiniteRun={
    invaders:9,invaderSpares:2,candles:structuredClone(progress.candles),
    invaderScore:progress.invaderScore,invaderMultiplier:progress.invaderMultiplier
  };
  attempts=0;
  initInvaders();
}
function levelDifficulty(level,waveIndex){
  const n=Math.min(32,level-2);
  // Introduce one patrol wave, then two, then a full patrol every level.
  const patrolWaves=Math.min(6,Math.floor((n+.5)/3.5));
  return {
    size:Math.min(20,9+Math.floor(n*.55)),
    sway:.95+.034*n, speed:76+1.8*n, interval:1.44-.022*n,
    hunters:Math.floor((patrolWaves+waveIndex)/3),
    skill:n/32
  };
}
// Compress the early half of the cycle into its first quarter.
function openingDelay(period){
  const phase=Math.random()-.5;
  return period*(phase<0 ? -phase*.5 : phase);
}
function alienX(a){return a.hunter?a.x:a.x+offset;}
function updateHunter(a,dt,vx){
  const skill=difficulty.skill;
  // Sample a destination periodically. Better pilots lead moving targets.
  a.think-=dt;
  if(a.think<=0){
    a.target=ship+vx*skill*.32;
    a.think=.62-.48*skill;
  }
  const step=(24+42*skill)*dt;
  a.x=Math.max(16,Math.min(240,a.x+Math.max(-step,Math.min(step,a.target-a.x))));
  a.y=47+5*Math.sin(elapsed*2+a.phase);
  a.cooldown-=dt;
  if(a.cooldown<=0){
    const speed=difficulty.speed*1.32;
    const travel=(200-a.y)/speed;
    const error=(Math.random()-.5)*31*(1-skill);
    const aim=(ship+error-a.x)/travel+vx*(.12+skill*.62);
    bombs.push({x:a.x,y:a.y+8,vx:Math.max(-85,Math.min(85,aim)),speed});
    a.cooldown=1.65-.68*skill;
    invaderSound('volley');
  }
}
function drawHunter(a){
  const {x,y}=a, lamp=a.cooldown<.45?'#fff398':'#ff455c';
  invaderPortrait(2,x,y-3,elapsed,0);
  rect(x-12,y+1,25,4,'#ab234e');
  rect(x-9,y,19,2,'#ff7974');
  rect(x-7,y+5,15,2,'#6b2953');
  for(const side of [-1,1]){
    rect(x+side*10-1,y-3,3,5,'#ed4058');
    rect(x+side*8-1,y+4,3,2+Math.floor(elapsed*12)%3,'#65e7ff');
    rect(x+side*3-1,y-5,3,2,'#ff3851');
  }
  rect(x-2,y+5,5,3,lamp);
}
function drawFormalSnood(x,y){
  rect(x-4,y-14,9,7,'#090919');
  rect(x-3,y-14,7,1,'#b4a2e7');
  rect(x-4,y-10,9,2,'#fa476e');
  rect(x-7,y-8,15,2,'#231635');
  rect(x-7,y-7,15,1,'#debbff');
  for(const side of [-1,1]){
    rect(x+side*4-1,y,3,5,'#ec315d');
    rect(x+side*2-1,y+1,3,3,'#ff6686');
  }
  rect(x-1,y+1,3,3,'#ffdc82');
}
function awardInvaderPoints(base){
  const points=Math.round(base*run.invaderMultiplier);
  run.invaderScore+=points;
  scoreBonus={points:points+(scoreBonus?.points??0),age:0};
}
function equipInvader(a,level){
  a.armored=a.species===0 && level>=3 && Math.random()<Math.min(.8,.12+.04*(level-3));
  a.formal=a.species===1 && level>=4 && Math.random()<Math.min(.85,.15+.045*(level-4));
}
// Refill in small groups. Keep the first deadline even if more kills follow.
const refillInterval=1.3;
let refillDelay=0, formationSize=0;
function updateReserves(dt,level){
  if(!reserves)return;
  const rank=aliens.filter(a=>!a.hunter);
  const vacancies=formationSize-rank.length;
  if(!vacancies)return;
  refillDelay-=dt;
  if(rank.length && refillDelay>0)return;

  const slots=Array(20).fill(null);
  for(const a of rank)slots[a.slot]=a;

  // Account for the formation's sway while the new ships descend.
  const futureOffset=Math.sin((elapsed+.65)*(difficulty?.sway??.65+level*.15))*19;
  const columns=[0,1,2,3,4].map(col=>{
    const center=40+43*col;
    const x=center+offset;
    const clear=Math.abs(x-ship)>34 && Math.abs(center+futureOffset-ship)>34
      && shots.every(s=>Math.abs(s.x-x)>23);
    const depth=rank.filter(a=>a.slot%5===col).length;
    return {col,clear,priority:(clear?10:0)-depth+Math.random()};
  });
  columns.sort((a,b)=>b.priority-a.priority);
  // If every lane is busy, still send one so the player can't stall a wave.
  const lanes=Math.max(1,columns.filter(c=>c.clear).length);
  const count=Math.min(3,lanes,vacancies,reserves);
  for(const {col} of columns.slice(0,count)){
    openTopSlot(slots,col);
    const a={alive:true,slot:col,y:18,phase:Math.random()*Math.PI,rate:1,
      gesture:Math.floor(Math.random()*3),species:infiniteRun?Math.floor(Math.random()*3):attemptWave%3};
    equipInvader(a,level);
    moveToSlot(a,0);
    slots[col]=a;
    aliens.push(a);
    reserves--;
  }
  refillDelay=refillInterval;
}

// Shift a full row sideways one place at a time, then lower the column.
// Each occupant travels at most one column across to make space.
function openTopSlot(slots,col){
  let gap=col;
  while(gap<slots.length && slots[gap])gap+=5;
  if(gap>=slots.length){
    gap=slots.findIndex(a=>!a);
    const step=Math.sign(col-gap%5);
    while(gap%5!==col){
      slots[gap]=slots[gap+step];
      if(slots[gap])slots[gap].slot=gap;
      gap+=step;
    }
  }
  while(gap>=5){
    slots[gap]=slots[gap-5];
    slots[gap].slot=gap;
    gap-=5;
  }
}
function moveToSlot(a,dt){
  const col=a.slot%5,row=Math.floor(a.slot/5);
  const pattern=difficulty?(attemptWave+Math.floor(attemptWave/3))%3:-1;
  const x=40+col*43+(pattern===1?(row%2?8:-8):0);
  a.x=a.x===undefined?x:a.x+Math.max(-80*dt,Math.min(80*dt,x-a.x));
  let target=72+row*(difficulty?22:27);
  if(pattern===0)target+=6-4*Math.abs(col-2);
  if(pattern===2)target+=col%2?5:-2;
  a.y=a.y===undefined?target:Math.min(target,a.y+dt*105);
}
function initInvaders(startX=128){
  scoreBonus=null;volleyId=0;shieldGrace=0;
  run=infiniteRun??progress;
  run.invaderScore??=0;
  run.invaderMultiplier??=1;
  const wave=run.invaders, level=Math.floor(wave/3);
  reserves=wave<7?0:1+Math.floor((wave-7)/7);
  difficulty=infiniteRun?levelDifficulty(level,wave%3):null;
  if(!Number.isInteger(run.invaderSpares)) run.invaderSpares=2;
  if(attemptWave!==wave) attempts=0;
  attemptWave=wave;
  firedRadius=-1;hitFlashes=[];pickupHalos=[];waveExit=null;shipHit=null;ship=startX;
  aliens=[];shots=[];bombs=[];fire=0;offset=0;elapsed=0;
  enemyFire=openingDelay(difficulty?.interval??1.25-level*.12);
  const firstGesture=Math.floor(Math.random()*3);
  formationSize=difficulty?.size??5+level*2;
  refillDelay=refillInterval;
  const pattern=(wave+level)%3;
  for(let i=0;i<formationSize;i++){
    const species=difficulty?(firstGesture+i%5+Math.floor(i/5)*(pattern+1))%3:wave%3;
    const a={slot:i,species,alive:true,gesture:(firstGesture+i)%3,
      phase:Math.random()*Math.PI/2,rate:.90+Math.random()*.20};
    equipInvader(a,level);
    moveToSlot(a,0);
    aliens.push(a);
  }
  if(difficulty){
    if(wave%3===0)run.clean=true;
    for(let i=0;i<difficulty.hunters;i++){
      aliens.push({hunter:true,armored:true,alive:true,x:i?218:38,y:47,phase:i*Math.PI,think:0,cooldown:openingDelay(1.65-.68*difficulty.skill)});
    }
  }
  const gear=run.candles??={pairs:0,clock:0};
  gear.drops??=gear.drop?[gear.drop]:[];
  delete gear.drop;
  gear.interval??=candleInterval();
  // Give early infinite levels one wave without the elders' three-way volleys.
  const count=difficulty
    ? Math.min(wave%3+(level>=10?1:0),1+Math.floor((level-3)/9))
    : elderCounts[wave];
  elders=Array.from({length:count},(_,i)=>({
    x:256*(i+1)/(count+1),y:46,vx:0,vy:0,turn:0,
    cooldown:openingDelay(2.9)+(difficulty ? .75 : 0),warning:0,freed:false
  }));
}
function drawMenorah(x,litRadius=4,flashRadius=-1,red=false) {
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
      rect(wick-1,top-1,3,4,red?'#ff1536':pulse?'#77edf4':'#ff913b');
      rect(wick,top-2-((flicker+i)&1),1,5,red?'#ffa49d':pulse?'#f2ffff':'#fff2ac');
    }else rect(wick,top+1,1,2,'#634839');
  }
  rect(x-2,200,5,10,gold);
  rect(x-7,207,15,4,'#9e633b');
  rect(x-10,210,21,3,gold);
  rect(x-3,208,7,2,'#6ac6cf');
}
function drawInvaderShot(x,y,kind) {
  x=Math.round(x);y=Math.round(y);
  if(kind==='red'){
    rect(x-2,y,5,9,'#d50935');rect(x-1,y-3,3,10,'#ff2441');
    rect(x,y-5,1,10,'#fff1d8');rect(x-3,y+4,7,2,'#ff9181');
  }else if(kind==='pulse'){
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
  if(shieldGrace>0)return;
  if(run.candles.shield){
    run.candles.shield=false;
    shieldGrace=.65;
    invaderSound('deactivate');
    return;
  }
  run.candles.red=false;
  const spare=run.invaderSpares>0;
  run.invaderMultiplier=1;
  if(infiniteRun)run.clean=false;
  else markRoundFault(Math.floor(run.invaders/3));
  attempts++;
  run.invaderSpares=spare ? run.invaderSpares-1 : infiniteRun?0:2;
  const lostPairs=run.candles.pairs;
  run.candles.pairs=0;
  if(!infiniteRun)save(spare?player:1-player);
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
    const x=242-run.invaderSpares*22;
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
    for(const a of aliens)if(a.hunter)a.cooldown=Math.max(1.25,a.cooldown);
    invaderSound('spare');
  }else{
    if(infiniteRun){
      showTurn('loss',startInfinite);
      $('handoffTitle').textContent='Game over';
      $('handoffText').textContent=Math.floor(run.invaders/3)+' levels cleared';
      $('handoffDetail').textContent='INFINITE · '+run.invaderScore+' PTS';
      $('continueTurn').textContent='RETRY FROM LEVEL 4';
    }else loseRound();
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
        for(const vx of [-18,0,18])bombs.push({x:e.x,y:e.y+10,vx,speed:attempts>=3?56:difficulty?difficulty.speed+9:77+level*4,heavy:true});
        e.cooldown=attempts>=3?3.6:difficulty?4.1-difficulty.skill:2.9;
      }
    }else if(e.cooldown<=0)e.warning=.65;
  }
  drawElder(e);
}
// Only live Invaders frames advance this clock. Wave initialization leaves it intact.
function candleInterval(){return 5+Math.random()*5;}
function elderDrop(elder){
  if(!infiniteRun)return;
  const roll=Math.random();
  const kind=roll<.07?'red':roll<.14?'shield':null;
  const gear=run.candles;
  if(!kind || gear[kind] || gear.drops.some(d=>d.kind===kind))return;
  gear.drops.push({kind,x:elder.x,y:elder.y+8,sourceX:elder.x,sourceY:elder.y});
}
function drawPickupHalos(dt){
  if(!pickupHalos.length)return;
  g.save();
  g.beginPath();g.rect(0,27,256,187);g.clip();
  for(const halo of pickupHalos){
    halo.age+=dt;
    const t=Math.min(1,halo.age/.72);
    const shield=halo.kind==='shield';
    const color=shield?'#73ffad':'#ff3047';
    const radius=(shield?13:7)+(shield?29:24)*t*(2-t);
    g.save();
    g.globalAlpha=1-t*t;
    g.beginPath();g.arc(halo.x,halo.y,radius,0,Math.PI*2);
    g.lineWidth=3-2*t;g.strokeStyle=color;g.stroke();
    g.globalAlpha*=.18;
    g.fillStyle=color;g.fill();
    g.restore();
  }
  g.restore();
  pickupHalos=pickupHalos.filter(h=>h.age<.72);
}
function collectPowerUp(drop){
  const gear=run.candles;
  awardInvaderPoints(150);
  if(drop.kind){
    gear[drop.kind]=true;
    // Instant catches flash around the freed elder. Later catches also
    // flash at the pickup so the reward is visible near the player.
    pickupHalos.push({kind:drop.kind,x:drop.sourceX,y:drop.sourceY,age:0});
    if(drop.y-drop.sourceY>28)pickupHalos.push({kind:drop.kind,x:drop.x,y:drop.y,age:0});
  }else gear.pairs=Math.min(4,gear.pairs+1);
  gear.drops=gear.drops.filter(d=>d!==drop && (d.kind || gear.pairs<4));
  invaderSound('candle');
  if(!infiniteRun)save(run.nextPlayer??player);
}
function updatePowerUps(dt){
  const gear=run.candles;
  gear.clock+=dt;
  if(gear.clock>=gear.interval){
    gear.clock-=gear.interval;
    gear.interval=candleInterval();
    if(gear.pairs<4)gear.drops.push({x:22+Math.random()*212,y:33});
  }
  for(const drop of gear.drops){
    if(!drop.kind && gear.pairs===4)continue;
    drop.y+=dt*19;
    if(Math.abs(ship-drop.x)<20 && Math.abs(drop.y-202)<11)collectPowerUp(drop);
    else if(drop.y<=217)drawCandleDrop(drop);
  }
  gear.drops=gear.drops.filter(drop=>drop.y<=217);
}
function drawBubble(x,y,r,color){
  g.save();
  g.beginPath();g.arc(x,y,r,0,2*Math.PI);
  g.fillStyle=color+'24';g.fill();
  g.lineWidth=1;g.strokeStyle=color;g.stroke();
  g.beginPath();g.arc(x,y,r-1.5,3.55,4.65);g.strokeStyle='#eaffff';g.stroke();
  g.restore();
}
function drawCandleDrop(drop){
  const x=Math.round(drop.x),y=Math.round(drop.y);
  const red=drop.kind==='red';
  if(drop.kind==='shield'){
    drawBubble(x,y,9,'#73ffad');
    rect(x-5,y-5,11,7,'#54f69b');rect(x-3,y+2,7,2,'#54f69b');
    rect(x-1,y+4,3,2,'#54f69b');rect(x-3,y-3,7,4,'#136a72');
    rect(x-1,y-3,2,6,'#e2ffdf');
    return;
  }
  drawBubble(x,y,red?9:8,red?'#ff3852':'#79dbe3');
  const sway=Math.round(Math.sin(elapsed*9)*1.5);
  const tip=Math.floor(elapsed*8)%2;
  rect(x-3,y,7,3,red?'#d9092a':'#e66934');rect(x-2,y-2,5,6,red?'#ff1735':'#ffa541');
  rect(x-1+sway,y-4-tip,3,4,red?'#ff5350':'#ffb64e');rect(x+sway,y-5-tip,1,2,red?'#ff9a83':'#ffd875');
  rect(x-1,y,3,4,red?'#fff2db':'#fff0a1');rect(x,y-1,1,2,'#fff6c6');
}
function invaders(dt){
  if(shipHit){animateShipHit(dt);return;}
  const wave=attemptWave,level=Math.floor(wave/3),species=wave%3;
  elapsed+=dt;
  shieldGrace=Math.max(0,shieldGrace-dt);
  if(!waveExit)run.invaderMultiplier=Math.max(1,run.invaderMultiplier-dt/50);
  const oldShip=ship;
  ship=Math.max(18,Math.min(238,ship+((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*105*dt));
  fire-=dt;
  if(keys.Space && fire<=0){
    const pairs=run.candles.pairs;
    volleyId++;
    for(let i=-pairs;i<=pairs;i++){
      shots.push({volleyId,red:run.candles.red,x:ship+i*4,y:i===0?185:191});
    }
    firedRadius=pairs;fire=.19;invaderSound('pulse');
  }
  offset=Math.sin(elapsed*(difficulty?.sway??.65+level*.15))*19;
  updateReserves(dt,level);
  const live=aliens.filter(a=>a.alive);
  const formation=live.filter(a=>!a.hunter);
  for(const a of formation)moveToSlot(a,dt);
  const ready=formation.filter(a=>a.y>=64);
  for(const a of live)if(a.hunter)updateHunter(a,dt,dt?(ship-oldShip)/dt:0);
  enemyFire-=dt;
  if(enemyFire<=0&&ready.length){
    const a=ready[Math.floor(Math.random()*ready.length)];
    const spread = level === 0 || (difficulty && Math.random()>.15+difficulty.skill) ? [0] : [-11, 11];
    invaderSound('volley');
    const baseSpeed=attempts>=3?42:difficulty?.speed??58+level*9;
    const speed=baseSpeed*(a.formal?1.34:1);
    const aim=a.formal?Math.max(-95,Math.min(95,(ship-alienX(a))*speed/(200-a.y))):0;
    for(const vx of spread)bombs.push({x:alienX(a),y:a.y+8,vx:aim+vx,speed});
    enemyFire=attempts>=3?1.6:difficulty?.interval??1.25-level*.12;
  }
  rect(0,0,256,240,'#10182b');
  txt(infiniteRun?'INFINITE':'COUNCIL INVADERS',8,12);
  txt(names[player].toUpperCase(),8,24);
  for(let i=0;i<45;i++)rect((i*73)%256,35+(i*37)%178,1,1,'#7888ab');
  for(const a of formation){
    if(a.y<34)continue;
    invaderPortrait(a.species,alienX(a),a.y,elapsed*a.rate+a.phase,a.gesture);
    if(a.armored)drawBubble(alienX(a),a.y,12,'#c397ff');
    if(a.formal)drawFormalSnood(alienX(a),a.y);
  }
  for(const e of elders){
    if(!waveExit)updateElder(e,dt,level);
    else{e.y-=dt*34;drawElder(e);}
  }
  for(const a of live)if(a.hunter){
    drawHunter(a);
    if(a.armored)drawBubble(a.x,a.y,14,'#ff6c9b');
  }
  elders=elders.filter(e=>e.y>=18);
  if(!waveExit || species!==2)updatePowerUps(dt);
  for(const s of shots){
    s.y-=190*dt;drawInvaderShot(s.x,s.y,s.red?'red':'pulse');
    const bubble=run.candles.drops.find(drop=>Math.hypot(s.x-drop.x,s.y-drop.y)<=10);
    if(bubble){
      collectPowerUp(bubble);s.y=-20;continue;
    }
    const hit=live.find(a=>a.alive&&a.y>=34&&Math.abs(s.x-alienX(a))<9&&Math.abs(s.y-a.y)<10);
    if(hit){
      // A spread counts as one shot against armor, even across simulation ticks.
      if(hit.blockedVolley!==undefined && hit.blockedVolley===s.volleyId){
        s.y=-20;
        continue;
      }
      if(hit.armored && !s.red){
        hit.armored=false;
        hitFlashes.push({armor:true,x:alienX(hit),y:hit.y,age:0});
        hit.blockedVolley=s.volleyId;
        s.y=-20;
        awardInvaderPoints(50);
        invaderSound('deactivate');
        continue;
      }
      const base=hit.hunter?250:hit.formal?200:100;
      awardInvaderPoints(base+(hit.armored?50:0));
      invaderSound('deactivate');hit.alive=false;s.y=-20;
      if(!reserves && !aliens.some(a=>a.alive)){
        waveExit={time:0,x:alienX(hit),y:hit.y};
        run.invaders++;
        if(species===2){
          run.invaderMultiplier+=.5;
          run.invaderSpares=2;
          if(run.invaders<9){
            run.candles.pairs=0;
            run.candles.drops=[];
          }
        }
        if(!infiniteRun)save(species===2?1-player:player);
      }else hitFlashes.push({species:hit.hunter?2:hit.species??species,x:alienX(hit),y:hit.y,age:0});
      continue;
    }
    const elder=elders.find(e=>!e.freed&&Math.abs(s.x-e.x)<12&&Math.abs(s.y-e.y)<11);
    if(elder){
      awardInvaderPoints(300);
      elderDrop(elder);
      invaderSound('rescue');elder.freed=true;elder.freedAt=elapsed;elder.warning=0;s.y=-20;
    }
  }
  for(const hit of hitFlashes){
    hit.age+=dt;
    const f=Math.min(1,hit.age/.18);
    g.save();g.globalAlpha=1-f;
    if(hit.armor){
      drawBubble(hit.x,hit.y,12+6*f,'#fff5ad');
      g.restore();
      continue;
    }
    for(const side of [-1,1]){
      if(hit.species===0){
        const x=hit.x+side*6,y=hit.y-2-f*4;
        rect(x-1,y,3,2,ink[4]);rect(x-1,y-2,1,2,ink[5]);rect(x+1,y-2,1,2,ink[5]);
      }else if(hit.species===1){
        const x=hit.x+side*(5-3*f);
        rect(x,hit.y+2,1,4,ink[4]);rect(x-1,hit.y+5,3,1,ink[5]);
      }else{
        for(let j=0;j<3;j++)rect(hit.x+side*(2+j+2*f),hit.y+j*2-3*f,2,1,ink[3+j]);
      }
    }
    g.restore();
  }
  hitFlashes=hitFlashes.filter(hit=>hit.age<.18);
  aliens=aliens.filter(a=>a.alive);
  shots=shots.filter(s=>s.y>29);
  let collided=false;
  for(const b of bombs){
    b.y+=b.speed*dt;b.x+=b.vx*dt;
    drawInvaderShot(b.x,b.y,b.heavy?'heavy':'bolt');
    if(Math.abs(b.x-ship)<(b.heavy?11:9)&&Math.abs(b.y-208)<9)collided=true;
  }
  bombs=bombs.filter(b=>b.y<240);
  drawMenorah(ship,run.candles.pairs,fire>.12?firedRadius:-1,run.candles.red);
  if(run.candles.shield)drawBubble(ship,199,19,'#73ffad');
  else if(shieldGrace>0 && Math.floor(shieldGrace*14)%2)drawBubble(ship,199,20,'#d8ffee');
  drawPickupHalos(dt);
  for(let i=0;i<run.invaderSpares;i++){
    g.save();
    g.translate(242-i*22,16);
    g.scale(.5,.5);
    g.translate(0,-200);
    drawMenorah(0,0);
    g.restore();
  }
  txt('SCORE '+run.invaderScore,96,12,'#ffdc80');
  txt('x'+run.invaderMultiplier.toFixed(2),96,24,'#81f6ec');
  if(scoreBonus){
    txt('+'+scoreBonus.points,171,12,'#ffe490');
    if((scoreBonus.age+=dt)>.45)scoreBonus=null;
  }
  if(difficulty?.hunters)txt('EVIL SNAD',179,222,'#ff8787');
  txt('LEVEL '+(level+1)+'   WAVE '+(species+1)+'/3   '+(infiniteRun?'MIXED':invaderSpecies[species].toUpperCase()),8,222);
  txt('LEFT/RIGHT: MOVE    HOLD SPACE: PULSE',8,234);
  if(!waveExit){
    if(collided){takeInvaderHit();if(shipHit)animateShipHit(0);}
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
    if(infiniteRun){
      player=1-player;
      status();
      showTurn('win',()=>initInvaders());
    }
    else showClearHandoff();
  }else if(exit.time>.34){
    rect(0,0,256,240,'rgba(255,255,255,'+((exit.time-.34)/.2)+')');
  }
}
