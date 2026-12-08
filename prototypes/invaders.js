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
function invaderPortrait(species,x,y,time) {
  const pose = Math.sin(time*4);
  const rows = portraits[species];
  const left = Math.round(x-8), top = Math.round(y-7);
  for(let j=0;j<rows.length;j++){
    const sway = species===0 && j<8 ? Math.round(pose*.7) : 0;
    for(let i=0;i<rows[j].length;i++){
      const pixel=rows[j][i];
      if(pixel!=='.')rect(left+i+sway,top+j,1,1,ink[Number(pixel)]);
    }
  }
  const limbs=species===1?3:species===2?7:0;
  for(let i=0;i<limbs;i++){
    const spread=i-(limbs-1)/2;
    const length=species===1?8:4;
    for(let j=0;j<length;j++){
      const bend=Math.sin(time*4+i+j*.28)*j*.24;
      rect(Math.round(x+spread*(species===1?3:2)+spread*j*.22+bend),top+rows.length-2+j,2,2,ink[j<2?2:3]);
    }
  }
}

let ship, aliens, shots, bombs, fire, enemyFire, offset, elder;
let attempts=0, attemptWave=-1;
function initInvaders(startX=128){
  const wave=progress.invaders, level=Math.floor(wave/3);
  if(attemptWave!==wave) attempts=0;
  attemptWave=wave;
  ship=startX;aliens=[];shots=[];bombs=[];fire=0;enemyFire=1;offset=0;elapsed=0;
  for(let i=0;i<5+level*2;i++) aliens.push({x:40+(i%5)*43,y:72+Math.floor(i/5)*27,alive:true});
  elder=Math.random()<.4 ? {x:128,y:46,vx:0,vy:0,turn:0,cooldown:1.9,warning:0,freed:false} : null;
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
  if(e.freed)txt('FREE',x+11,y+1,lamp);
}
function updateElder(dt,level){
  if(!elder)return;
  const e=elder;
  if(e.freed){
    e.y-=dt*34;
    if(e.y<18){elder=null;return;}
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
        for(const vx of [-18,0,18])bombs.push({x:e.x,y:e.y+10,vx,speed:attempts>=3?56:77+level*4,heavy:true});
        e.cooldown=attempts>=3?3.6:2.9;
      }
    }else if(e.cooldown<=0)e.warning=.65;
  }
  drawElder(e);
}
function invaders(dt){
  const wave=progress.invaders,level=Math.floor(wave/3),species=wave%3;
  elapsed+=dt;
  ship=Math.max(12,Math.min(244,ship+((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*105*dt));
  fire-=dt;
  if(keys.Space&&fire<=0){shots.push({x:ship,y:203});fire=.19;}
  offset=Math.sin(elapsed*(.65+level*.15))*19;
  const live=aliens.filter(a=>a.alive);
  enemyFire-=dt;
  if(enemyFire<=0&&live.length){
    const a=live[Math.floor(Math.random()*live.length)];
    const spread = level === 0 ? [0] : [-11, 11];
    for(const vx of spread) bombs.push({x:a.x+offset,y:a.y+8,vx,speed:attempts>=3?42:58+level*9});
    enemyFire=attempts>=3?1.6:1.25-level*.12;
  }
  bg();
  for(let i=0;i<45;i++)rect((i*73)%256,35+(i*37)%178,1,1,'#7888ab');
  for(const a of live)invaderPortrait(species,a.x+offset,a.y,elapsed+a.x);
  updateElder(dt,level);
  for(const s of shots){
    s.y-=190*dt;rect(s.x,s.y,2,6,'#8ce9f0');
    const hit=live.find(a=>a.alive&&Math.abs(s.x-a.x-offset)<9&&Math.abs(s.y-a.y)<10);
    if(hit){hit.alive=false;s.y=-20;continue;}
    if(elder&&!elder.freed&&Math.abs(s.x-elder.x)<12&&Math.abs(s.y-elder.y)<11){
      elder.freed=true;elder.warning=0;s.y=-20;
    }
  }
  shots=shots.filter(s=>s.y>29);
  for(const b of bombs){
    b.y+=b.speed*dt;b.x+=b.vx*dt;
    rect(b.x,b.y,b.heavy?5:3,b.heavy?8:5,b.heavy?'#ff815f':'#e8a66e');
    if(Math.abs(b.x-ship)<(b.heavy?11:9)&&Math.abs(b.y-208)<9){attempts++;loseRound();return;}
  }
  bombs=bombs.filter(b=>b.y<240);
  rect(ship-11,207,22,7,'#b5cce7');rect(ship-5,201,10,8,'#78abdc');rect(ship-2,197,4,5,'#b5cce7');
  txt('LEVEL '+(level+1)+'   WAVE '+(species+1)+'/3   '+invaderSpecies[species].toUpperCase(),8,222);
  txt('LEFT/RIGHT: MOVE    HOLD SPACE: PULSE',8,234);
  if (!aliens.some(a=>a.alive)) {
    attempts=0;
    if (species===2) {
      advance();
    } else {
      progress.invaders++;
      save();
      initInvaders(ship);
    }
  }
}
