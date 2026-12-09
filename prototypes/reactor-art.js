// Draw the mineral vault once; animate just its glints, orbitals and beams.
const reactorArt = (() => {
  const backdrop = document.createElement('canvas');
  backdrop.width = 640; backdrop.height = 560;
  const b = backdrop.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let seconds = 0, seed = 1986;
  const glints = [], crystalFaces = [];
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function polygon(ctx, points, fill, edge) {
    ctx.beginPath();
    points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    if (edge) {ctx.strokeStyle=edge;ctx.lineWidth=1;ctx.stroke();}
  }
  function star(ctx,x,y,r,color) {
    polygon(ctx,[[x,y-r],[x+r*.18,y-r*.19],[x+r*.78,y],[x+r*.18,y+r*.19],
      [x,y+r],[x-r*.18,y+r*.19],[x-r*.78,y],[x-r*.18,y-r*.19]],color);
  }
  function spire(ctx,x,y,w,h,tilt,hue,light) {
    crystalFaces.push({x,y,w,h,tilt,hue});
    ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
    const top=[-w*.06,-h], ridge=[-w*.13,-h*.69], left=[-w*.52,-h*.64], right=[w*.45,-h*.7];
    const tint=(delta,l)=>'hsl('+ (hue+delta)+' 78% '+l*light+'%)';
    polygon(ctx,[left,ridge,[-w*.17,0],[-w*.43,0]],tint(0,35));
    polygon(ctx,[ridge,right,[w*.34,0],[-w*.17,0]],tint(25,22));
    polygon(ctx,[left,top,ridge],tint(-12,75));
    polygon(ctx,[ridge,top,right],tint(22,48));
    polygon(ctx,[ridge,[ridge[0]+1.5,ridge[1]],[-w*.14,-h*.12]],tint(-15,86));
    ctx.restore();
  }
  const voidLight=b.createRadialGradient(320,202,18,320,260,390);
  voidLight.addColorStop(0,'#32205e');voidLight.addColorStop(.5,'#140e34');voidLight.addColorStop(1,'#08091c');
  b.fillStyle=voidLight;b.fillRect(0,0,640,560);
  for(let i=0;i<350;i++){
    const x=random()*640,y=random()*560;
    b.fillStyle=i%4===0?'#a791ba':'#534765';b.fillRect(x,y,i%9===0?2:1,1);
  }
  // A stepped amethyst tunnel recedes behind the working crystals.
  for(let i=0;i<7;i++){
    const w=64+i*42,h=45+i*26;
    b.strokeStyle='rgba(129,80,201,'+(.07+i*.013)+')';b.lineWidth=i%2?1:3;
    b.beginPath();
    for(let j=0;j<=8;j++){const a=(j+.5)*Math.PI/4;b.lineTo(320+Math.cos(a)*w,200+Math.sin(a)*h);}
    b.stroke();
  }
  for(let layer=0;layer<3;layer++){
    for(let i=0;i<64;i++){
      const x=random()*680-20,side=Math.abs(x-320)/320;
      const y=562+random()*30;
      const h=25+random()*65+side*side*(140+layer*22);
      spire(b,x,y,12+random()*40,h,(random()-.5)*.72,(x*.61+layer*58+random()*38)%360,.52+layer*.17);
    }
  }
  for(const edge of [0,640]){
    for(let i=0;i<24;i++){
      const y=50+random()*360,dir=edge===0?1:-1;
      spire(b,edge-dir*12,y,14+random()*26,30+random()*60,dir*(.45+random()*.9),y*.81,.7);
    }
  }
  for(let i=0;i<100;i++){
    const x=random()*640, y=random()*510+40;
    glints.push({x,y,r:1+random()*4,delay:random()*8,hue:random()*360});
  }
  function background(now) {
    seconds=motion.matches?0:now/1000;
    rg.drawImage(backdrop,0,0);
    rg.save();
    for(const face of crystalFaces){
      const f=(seconds*.26+face.x*.019+face.y*.013)%1;
      if(f<0 || f>.4)continue;
      const {x,y,w,h,tilt,hue}=face;
      rg.save();rg.translate(x,y);rg.rotate(tilt);
      const band=-h*(.15+f);
      polygon(rg,[[-w*.13,band],[w*.37,band-h*.12],[w*.37,band-h*.145],[-w*.13,band-h*.025]],
        'hsla('+hue+' 95% 84% / '+(.4*Math.sin(Math.PI*f/.4))+')');
      rg.restore();
    }
    for(const p of glints){
      const glow=(1+Math.sin(seconds*1.65+p.delay+p.x))*.5;
      rg.globalAlpha=.22+.73*glow;
      star(rg,p.x,p.y,p.r*(.28+glow),'hsl('+p.hue+' 92% 83%)');
    }
    rg.globalAlpha=1;
    rg.translate(320,210);
    for(let i=0;i<3;i++){
      const radius=46+i*6;
      rg.strokeStyle=['#ae6aee','#61ccd9','#6f4f9c'][i];rg.lineWidth=i===1?2:1;
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4+seconds*.12*(i%2?1:-1);
        rg.beginPath();rg.arc(0,0,radius,a,a+.42);rg.stroke();
      }
    }
    rg.restore();
    rr(8,6,624,40,'#100e27ed');rr(10,7,4,36,'#b28afc');
    rr(13,237,110,22,'#100e27eb');
    rr(176,510,288,29,'#100e27ee');
  }
  function crystal(x,y,color,lit=true) {
    rg.save();rg.translate(x,y);
    const outline=[[-19,-23],[15,-25],[31,-7],[18,11],[0,32],[-26,2],[-31,-7]];
    if(lit){
      const halo=rg.createRadialGradient(0,0,2,0,0,47);
      halo.addColorStop(0,color+'90');halo.addColorStop(1,color+'00');
      rg.fillStyle=halo;rg.fillRect(-48,-48,96,96);
    }
    polygon(rg,outline,lit?color:'#30304c',lit?'#ece6ff':'#706784');
    const facets=[
      [[[-19,-23],[-7,-8],[-31,-7]],'#ffffff59'],
      [[[-19,-23],[15,-25],[-7,-8]],'#ffffff99'],
      [[[15,-25],[11,-7],[-7,-8]],'#ffffff32'],
      [[[15,-25],[31,-7],[11,-7]],'#ffffff70'],
      [[[-31,-7],[-7,-8],[0,32]],'#16082465'],
      [[[11,-7],[31,-7],[0,32]],'#180e3a9c']
    ];
    for(const [points,fill] of facets)polygon(rg,points,lit?fill:'#73678224');
    if(lit)star(rg,-14,-21,3.5+2*Math.sin(seconds*2+x),'#fff5ec');
    rg.restore();
  }
  function laser(x,y,xx,yy,color,frac=1) {
    if(frac<=0)return;
    const dx=(xx-x)*frac,dy=(yy-y)*frac;
    rg.save();rg.lineCap='round';rg.globalCompositeOperation='lighter';
    for(const [width,tint] of [[16,color+'23'],[8,color+'77'],[4,color],[1.6,'#ffffff']]){
      rg.beginPath();rg.moveTo(x,y);rg.lineTo(x+dx,y+dy);rg.strokeStyle=tint;rg.lineWidth=width;rg.stroke();
    }
    for(let i=0;i<4;i++){
      const f=(seconds*1.4+i/4)%1;
      const wobble=Math.sin(f*Math.PI*6)*4;
      star(rg,x+dx*f+wobble,y+dy*f,2+2*f,color);
    }
    star(rg,x+dx,y+dy,6,'#fff5e5');rg.restore();
  }
  function impact(x,y,age,color) {
    const f=Math.min(1,Math.max(0,age/.72));
    rg.save();
    if(!motion.matches && f<1){
      rg.globalAlpha=1-f;rg.strokeStyle=color;rg.lineWidth=2;
      rg.beginPath();rg.arc(x,y,8+f*36,0,2*Math.PI);rg.stroke();
      for(let j=0;j<24;j++){
        const a=j*2.4,r=9+f*(18+(j%5)*7);
        star(rg,x+r*Math.cos(a),y+r*Math.sin(a)+12*f*f,2+(j%4),'hsl('+j*29+' 100% 80%)');
      }
    }
    rg.globalAlpha=1;star(rg,x,y,10,color);star(rg,x,y,5,'white');rg.restore();
  }
  // The current path is the scoring wedge, including both rounded edges and end caps.
  function targetFeedback(success,age,half){
    const color=success?'#ffcb55':'#ff414f';
    let glow=.65;
    if(!motion.matches){
      const beat=age<missBeatSeconds?age:age-missBeatSeconds;
      glow=success?Math.max(.36,1-age*.65):.32+.68*Math.max(0,1-beat/.24);
    }
    rg.save();rg.globalAlpha=glow;
    rg.shadowColor=color;rg.shadowBlur=success?9:14;
    rg.strokeStyle=color;rg.lineWidth=4;rg.stroke();
    rg.restore();
    if(!success||motion.matches)return;
    // Stagger sparks from the middle outwards along both rails of the border.
    for(let i=0;i<28;i++){
      const u=((i*13)%28+.5)/28*2-1;
      const life=(age-.36*Math.abs(u)-.028*(i%4))/.55;
      if(life<0||life>=1)continue;
      const side=i%2?1:-1;
      const radius=ARC_R+side*(ARC_W/2+4+life*(9+i%7));
      const a=TARGET_ANGLE+u*half;
      const x=ARC_CX+radius*Math.cos(a),y=ARC_CY+radius*Math.sin(a);
      const size=(3+i%4)*Math.sin(Math.PI*life);
      star(rg,x,y,size,'#ffbb37');star(rg,x,y,size*.55,'#fff7be');
    }
  }
  function victoryGlow(x,y,age,hue){
    if(age<0)return;
    rg.save();
    rg.globalCompositeOperation='lighter';
    const rise=motion.matches?1:Math.min(1,age*5);
    const halo=rg.createRadialGradient(x,y,5,x,y,30+rise*16);
    halo.addColorStop(0,'hsla('+hue+',100%,65%,.58)');
    halo.addColorStop(1,'hsla('+hue+',100%,55%,0)');
    rg.fillStyle=halo;rg.fillRect(x-48,y-48,96,96);
    if(!motion.matches){
      for(let i=0;i<6;i++){
        const f=(age-i*.055)/.86;
        if(f<0||f>=1)continue;
        rg.globalAlpha=(1-f)*.8;rg.lineWidth=2.5*(1-f)+.5;
        rg.strokeStyle='hsl('+(hue+i*48)+' 96% 66%)';
        rg.beginPath();rg.arc(x,y,13+f*78,0,2*Math.PI);rg.stroke();
      }
    }
    rg.restore();
  }
  return {background,crystal,laser,impact,targetFeedback,victoryGlow};
})();
