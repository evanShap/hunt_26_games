// A 384-pixel proscenium. Actors and scenery share stage coordinates;
// the camera moves independently so the ballroom stays continuous between shots.
const prizeFilm=(()=>{
  const width=384,height=216, floor=166;
  const smooth=v=>(v=Math.max(0,Math.min(1,v)),v*v*(3-2*v));
  const fade=(t,a,b)=>smooth((t-a)/(b-a));
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;canvas.id='prizeFilm';
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label','Two rats waltz in a moonlit ballroom. Three parakeets fly past a gold trophy as Butter crosses its face.');
  const p=canvas.getContext('2d');
  function box(x,y,w,h,c){p.fillStyle=c;p.fillRect(x,y,w,h);}
  function oval(x,y,rx,ry,c){p.fillStyle=c;p.beginPath();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);p.fill();}
  function shape(points,c){p.beginPath();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();p.fillStyle=c;p.fill();}
  function line(points,c,w=1){p.beginPath();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.strokeStyle=c;p.lineWidth=w;p.stroke();}
  function glint(x,y,r,c){
    shape([[x,y-r],[x+1,y-1],[x+r*.8,y],[x+1,y+1],[x,y+r],[x-1,y+1],[x-r*.8,y],[x-1,y-1]],c);
  }
  function grad(y1,y2,stops){
    const fill=p.createLinearGradient(0,y1,0,y2);
    stops.forEach(([n,c])=>fill.addColorStop(n,c));return fill;
  }
  function room(){
    box(-180,-80,900,248,grad(-35,170,[[0,'#10132f'],[.56,'#29324e'],[1,'#794b69']]));
    for(let i=-1;i<8;i++){
      const x=i*92;
      // Arched windows with a moonlit city behind the mullions.
      p.save();p.beginPath();p.arc(x,72,34,Math.PI,0);p.lineTo(x+34,140);p.lineTo(x-34,140);p.closePath();
      p.strokeStyle='#bb8c73';p.lineWidth=5;p.stroke();p.clip();
      box(x-36,35,72,108,grad(38,140,[[0,'#212d58'],[.55,'#5c6692'],[1,'#cab195']]));
      for(let j=0;j<18;j++)box(x-32+(j*27)%63,48+(j*17)%64,j%4?1:2,1,'#eadbd4');
      if(i===2||i===5){oval(x+10,61,8,8,'#ffdda7');oval(x+13,58,7,7,'#3b456d');}
      for(let j=0;j<9;j++){
        const y=113+Math.sin(j*8+i)*8;
        box(x-36+j*9,y,10,30,'#384468');box(x-33+j*9,y+5,2,2,'#c69f83');
      }
      line([[x,38],[x,142]],'#594e62',2);line([[x-36,93],[x+36,93]],'#594e62',2);
      line([[x-32,74],[x,56],[x+32,74]],'#938079');p.restore();
      box(x+38,58,11,86,'#3a3049');box(x+40,60,2,82,'#998075');box(x+36,53,15,5,'#c59679');
      box(x-37,140,74,4,'#b58a76');box(x-36,144,72,3,'#4f394b');
    }
    box(-180,150,900,16,'#432c42');box(-180,153,900,2,'#b69273');
    box(-180,floor,900,120,grad(floor,230,[[0,'#83576a'],[.3,'#514059'],[1,'#28283f']]));
    for(let j=-10;j<23;j++)line([[j*30,166],[j*44-93,242]],'#906b77',.8);
    for(const y of [167,170,177,189,209,238])box(-180,y,900,1,'#b18a87');
    for(let j=-2;j<10;j++){
      const x=j*76;
      shape([[x-40,-30],[x+43,-30],[x+43,10],[x+23,31],[x,38],[x-22,33],[x-40,18]],'#54213e');
      line([[x-40,18],[x-22,33],[x,38],[x+23,31],[x+42,11]],'#cc9767',2);
      for(let k=-2;k<=2;k++)line([[x+k*6,-8],[x+k*13,26-Math.abs(k)*4]],'#78354c',3);
    }
  }
  function rat(x,y,dir,dark,t){
    const fur=dark?'#523128':'#c08d62', light=dark?'#91634e':'#eac49a';
    const coat=dark?'#263147':'#647d89', trim=dark?'#c89762':'#edc98c';
    const step=Math.sin(t*Math.PI*2/.72),lean=Math.sin(t*2.9)*.07;
    p.save();p.translate(x,y-Math.cos(t*2.9)*.9);p.scale(dir,1);p.rotate(lean);
    line([[-4,-7],[-10,-4],[-18,-3],[-24,-6],[-26,-9+step]],'#c78d8d',1.6);
    oval(-3+step*2,-1,4,1.6,'#231f32');oval(3-step*2,-1,4,1.6,'#231f32');
    shape([[-5,-24],[3,-23],[7,-10],[5,-3],[-1,-4],[-7,-5],[-9,-9]],coat);
    shape([[0,-22],[5,-21],[3,-13]],'#f3e1b9');line([[-5,-7],[4,-5]],trim,1);
    oval(-1,-26,7,6,fur);shape([[2,-30],[12,-25],[13,-23],[5,-22]],light);
    oval(-5,-32,3.8,4.2,fur);oval(-5,-32,2.3,2.7,'#d7998e');
    oval(4,-28,1.4,1.8,'#211929');box(4,-29,.8,.8,'#fff5d4');oval(12,-24,1.4,1.1,'#482a39');
    line([[8,-23],[15,-21]],'#dbb9a8',.6);line([[9,-24],[16,-24]],'#dbb9a8',.6);
    shape([[-1,-22],[2,-20],[5,-22],[5,-18],[2,-19],[-1,-18]],dark?'#cf7978':'#f6c65c');
    line([[2,-18],[7,-15],[12,-19]],coat,3);oval(12,-19,2,1.4,'#e2ac9d');
    p.restore();
  }
  function bird(x,y,tilt,color,t){
    p.save();p.translate(x,y);p.rotate(tilt);
    const flap=Math.sin(t*7);
    shape([[-3,1],[-16,6],[-9,1],[-3,-2]],'#53678a');
    oval(0,0,6,3.8,color);oval(4,-2,3.6,4,'#e0dfd8');
    shape([[6,-3],[10,-2],[7,0]],'#edbc71');box(5,-4,1,1,'#242236');
    shape([[-4,0],[-11,-3+flap*9],[-5,-3+flap*7],[2,-1]],color);
    line([[-5,-1],[-8,-3+flap*6]],'#516383',.9);box(2,-2,1,1,'#877da3');p.restore();
  }
  function trophy(t){
    const gold=grad(63,157,[[0,'#fff3a9'],[.24,'#f8c65f'],[.57,'#ce812e'],[.74,'#ffe084'],[1,'#bc722e']]);
    oval(400,170,55,5,'#4c3448');
    // Stepped onyx plinth with inset brass.
    box(360,155,80,11,'#2c2535');box(357,165,86,5,'#503948');box(360,164,80,2,'#c69965');
    box(376,157,48,6,'#ba8f59');box(379,159,42,1,'#ebcf8a');
    for(const dir of [-1,1]){
      p.save();p.translate(400,0);p.scale(dir,1);
      line([[25,77],[46,74],[48,83],[44,95],[34,101],[23,102]],'#92532e',6);
      line([[25,75],[46,72],[48,81],[44,93],[34,99],[23,100]],'#f8cc73',3);
      p.restore();
    }
    shape([[368,69],[432,69],[430,89],[424,105],[413,117],[405,121],[404,139],[416,145],[420,151],[380,151],[384,145],[396,139],[395,121],[385,117],[375,107],[370,90]],gold);
    shape([[372,74],[378,75],[380,92],[385,105],[380,100],[375,90]],'#fff0a4');
    shape([[420,76],[429,73],[427,91],[420,103],[412,110],[418,98]],'#bf742d');
    oval(400,70,32,5,'#fff2a7');oval(400,69,28,2.7,'#95602f');box(380,150,40,4,'#ffdc87');
    for(const side of [-1,1]){
      line([[400+side*3,108],[400+side*10,103],[400+side*15,95]],'#b17a38',.9);
      for(let i=0;i<4;i++){
        const x=400+side*(6+i*2.5),y=106-i*2.8;
        shape([[x,y],[x+side*4,y-1],[x+side*5,y-3],[x+side,y-2]],'#f8cd76');
      }
    }
    glint(400,95,10,'#b57c3b');glint(400,94,7,'#ffe08a');
    glint(373,73,2+2*(1+Math.sin(t*2.6)),'#fff8cf');
  }
  function snail(x,y,t){
    const wave=Math.sin(t*6);
    oval(x,y+2,8+wave*.65,2,'#e8bd6a');oval(x-1,y-2,5,5,'#885136');oval(x-1,y-3,4,4,'#e69d54');
    line([[x+1,y-5],[x-2,y-6],[x-4,y-4],[x-3,y-1],[x,y-1],[x,y-3],[x-1,y-3]],'#985934',1.2);
    line([[x+4,y+1],[x+6,y-3]],'#ebd082');line([[x+6,y+1],[x+9,y-2]],'#ebd082');
    box(x+6,y-4,1.4,1.4,'#372a32');box(x+9,y-3,1.4,1.4,'#372a32');
  }
  function render(t){
    const pull=fade(t,3,9),pan=fade(t,8,14);
    const zoom=2.75-1.54*pull+.17*pan;
    const cx=151+241*pan,cy=143-33*pull+4*pan;
    p.save();p.clearRect(0,0,width,height);p.translate(width/2,height/2);p.scale(zoom,zoom);p.translate(-cx,-cy);
    room();
    const orbit=t*2*Math.PI/4.32;
    const stride=Math.cos(orbit),side=stride<0?-1:1;
    const dx=12*stride,dy=3.6*Math.sin(orbit);
    const first=()=>rat(151-dx,166-dy,side,false,t);
    const second=()=>rat(151+dx,166+dy,-side,true,t+.72);
    oval(151,167,22,3,'#4f3947');
    if(dy>=0){first();second();}else{second();first();}
    const crawl=fade(t,13,22),sx=365+63*crawl,sy=93-11*Math.sin(crawl*Math.PI);
    if(t>=13)snail(sx,sy,t);
    trophy(t);
    if(t>=13){
      // Clip the first few pixels behind the handle so the head emerges first.
      p.save();p.beginPath();p.rect(350,65,Math.max(0,(t-13)*17),58);p.clip();
      line([[365,96],[365+23*crawl,96-6*crawl],[sx-6,sy+2]],'#a5d7a4',1.5);
      snail(sx,sy,t);p.restore();
    }
    for(let i=0;i<3;i++){
      const f=(t-4.3-i*.52)/7.6;
      if(f<0||f>1)continue;
      bird(47+410*f,72+i*8-20*Math.sin(f*2*Math.PI+i*.45),-.16*Math.cos(f*2*Math.PI),i===0?'#69bcea':'#c8cad2',t+i*.7);
    }
    for(let i=0;i<30;i++){
      const x=(i*79+11)%575,y=40+(i*43)%107;
      if(Math.sin(t*1.7+i*2.3)>.77)glint(x,y,1.6,'#e3bf8c');
    }
    p.restore();
  }
  let began=0,finished=false;
  function start(){began=performance.now();finished=false;render(0);}
  function frame(now){
    if(finished)return;
    const t=Math.max(0,(now-began)/1000);
    render(Math.min(t,23));
    if(t>=21.8)$('handoffText').hidden=false;
    finished=t>=23;
  }
  return {canvas,start,frame,elapsed:()=>Math.max(0,(performance.now()-began)/1000)};
})();

// Compose directly against picture: six bars in three, then a climbing victory fanfare.
function playPrizeFinale(offset=0){
  const start=audioCtx.currentTime+.025-offset;
  const note=(m,t,d,voice,gain)=>{if(t+.03>=offset)tone(m,start+t,d,voice,gain);};
  const roots=[50,55,52,57,55,57];
  const melody=[[74,78,81],[83,78,74],[76,79,83],[81,76,73],[79,83,86],[85,81,76]];
  roots.forEach((root,bar)=>{
    const t=bar*2.16;
    note(root-12,t,.56,'triangle',.62);
    for(let i=0;i<3;i++){
      note(melody[bar][i],t+i*.72,i===0?.61:.42,'triangle',.56);
      if(i){note(root+7,t+i*.72,.24,'square',.07);note(root+12,t+i*.72,.27,'triangle',.26);}
    }
  });
  const up=[62,66,69,74,71,74,78,81,73,76,81,85,74,78,81,86];
  up.forEach((pitch,i)=>{
    const t=12.96+i*.40,gain=.09+i*.009;
    note(pitch,t,.29,'square',gain);note(pitch-12,t+.075,.23,'triangle',gain+.12);
    if(i%2===0)note([38,43,45,50][Math.floor(i/4)],t,.41,'triangle',.55);
    if(i%4===3 && t>=offset)kitchenNoise(start+t,.08,1700,.20);
  });
  [81,83,85,86,90,93].forEach((m,i)=>note(m,19.38+i*.29,.24,'square',.20+i*.014));
  [50,69,78,86].forEach((m,i)=>note(m,21.44+i*.075,1.35-i*.12,i<2?'triangle':'square',i<2?.55:.18));
}
