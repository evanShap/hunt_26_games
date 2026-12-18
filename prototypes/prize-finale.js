// A 384-pixel proscenium. Actors and scenery share stage coordinates;
// the camera moves independently so the ballroom stays continuous between shots.
const prizeTiming={extraDance:4.32,crawlStart:10,fanfare:30.24,chord:38.72,end:40.28};
const prizeFilm=(()=>{
  const width=384,height=216;
  const smooth=v=>(v=Math.max(0,Math.min(1,v)),v*v*(3-2*v));
  const fade=(t,a,b)=>smooth((t-a)/(b-a));
  const canvas=document.createElement('canvas');
  canvas.width=width*3;canvas.height=height*3;canvas.id='prizeFilm';
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label','Two rats waltz in a moonlit ballroom. Three parakeets fly past a gold trophy as Butter crosses its face.');
  const p=canvas.getContext('2d');
  const assets=new URL(".",document.currentScript.src);
  function loadArt(file){
    const image=new Image();
    image.src=new URL(file,assets).href;
    return image;
  }
  const hall=loadArt('ballroom-hall.png');
  const cup=loadArt('ballroom-cup.png');
  const animals=loadArt('ballroom-animals.png');
  function sparkle(x,y){
    p.fillStyle='#ffe7a5';
    p.fillRect(x-1.5,y,3.5,.5);p.fillRect(x,y-1.5,.5,3.5);
  }
  const cycle=[0,1,2,3,2,1];
  function animal(row,frame,left,top,w,h){
    if(!animals.naturalWidth)return;
    p.imageSmoothingEnabled=false;
    p.drawImage(animals,128*frame,144*row,128,144,left,top,w,h);
  }
  function rat(x,y,dir,dark,t,bow){
    const beat=t*Math.PI*2/1.44;
    p.save();p.translate(x,y-.65*Math.cos(beat)*(1-bow));p.scale(dir,1);
    p.rotate(.035*Math.sin(beat)*(1-bow)+.25*bow);
    p.scale(1,1-.08*bow);
    animal(dark?3:0,cycle[Math.floor(t/.24)%cycle.length],-28,-48,43,48.375);
    p.restore();
  }
  // Cache the four silver wing poses with a soft wash over the forehead and cheeks.
  let yellowface=null;
  function yellowfaceStrip(){
    if(!yellowface){
      yellowface=document.createElement('canvas');
      yellowface.width=512;yellowface.height=144;
      const ctx=yellowface.getContext('2d');
      ctx.fillStyle='white';ctx.fillRect(0,0,512,144);
      for(let frame=0;frame<4;frame++){
        const x=frame*128+104,y=61;
        const wash=ctx.createRadialGradient(x,y,3,x,y,18);
        wash.addColorStop(0,'rgba(213,228,119,.58)');
        wash.addColorStop(.65,'rgba(218,230,137,.40)');
        wash.addColorStop(1,'rgba(218,230,137,0)');
        ctx.fillStyle=wash;ctx.fillRect(x-18,y-18,36,36);
      }
      // Multiply preserves the eye, beak and dark feather markings.
      ctx.globalCompositeOperation='multiply';
      ctx.drawImage(animals,0,4*144,512,144,0,0,512,144);
      ctx.globalCompositeOperation='destination-in';
      ctx.drawImage(animals,0,4*144,512,144,0,0,512,144);
    }
    return yellowface;
  }
  function bird(x,y,tilt,index,t){
    p.save();p.translate(x,y);p.rotate(tilt);
    const frame=cycle[Math.floor(t*8)%cycle.length];
    if(index===1 && animals.naturalWidth){
      p.drawImage(yellowfaceStrip(),128*frame,0,128,144,-20,-16,28,31.5);
    }else animal(index===0?1:4,frame,-20,-16,28,31.5);
    p.restore();
  }
  // Draw the back portion under the cup, then the leading portion over its face.
  // Both pieces share one pose, so the shell stays whole as it rounds the rim.
  function crawl(t,front){
    if(!animals.naturalWidth || t<prizeTiming.crawlStart)return;
    const age=t-prizeTiming.crawlStart;
    const turn=fade(age,4.6,8.4);
    const across=fade(t,prizeTiming.crawlStart+4.8,prizeTiming.chord);
    const x=363-14*fade(age,0,5.2)+76*across;
    const y=73-3*Math.sin(across*Math.PI);
    const width=(14+21*turn)*(1+.025*Math.sin(t*1.35));
    const split=Math.round(128*(1-turn));
    const first=front?split:0, count=front?128-split:split;
    if(!count)return;
    const frame=cycle[Math.floor(t*1.35)%cycle.length];
    p.save();p.translate(x,y);p.rotate(-.16*(1-turn));
    p.drawImage(animals,frame*128+first,288,count,144,
      (first/128-.5)*width,-19,count/128*width,38);
    p.restore();
  }
  function render(t){
    const cameraTime=t-prizeTiming.extraDance;
    const pull=fade(t,1.5,prizeTiming.extraDance+9),pan=fade(cameraTime,8,14);
    const zoom=2.75-1.54*pull+.17*pan;
    const cx=151+241*pan,cy=143-33*pull+4*pan;
    p.save();p.scale(3,3);p.clearRect(0,0,width,height);p.translate(width/2,height/2);p.scale(zoom,zoom);p.translate(-cx,-cy);
    p.imageSmoothingEnabled=false;
    if(hall.naturalWidth)p.drawImage(hall,-85,-58,804,268);
    // Take one measure for the dancers to face each other and bow on the downbeat.
    const bowTime=Math.max(0,Math.min(1.44,t-10.8));
    const bow=Math.sin(Math.PI*bowTime/1.44)**2;
    const danceTime=t-bowTime;
    const orbit=danceTime*2*Math.PI/4.32;
    const stride=Math.cos(orbit),side=(stride<0?-1:1)*(.83+.17*Math.abs(stride));
    const dx=12*stride,dy=3.6*Math.sin(orbit);
    const first=()=>rat(151-dx,166-dy,side,false,danceTime,bow);
    const second=()=>rat(151+dx,166+dy,-side,true,danceTime+.72,bow);
    p.fillStyle='rgba(38,17,26,.4)';
    p.fillRect(132,166,38,1.5);p.fillRect(137,167.5,28,1);
    if(dy>=0){first();second();}else{second();first();}
    if(cup.naturalWidth){
      crawl(t,false);
      p.drawImage(cup,332,43,136,128);
      crawl(t,true);
      if(Math.sin(t*2.8)>.42)sparkle(373,51);
    }
    for(let i=0;i<3;i++){
      const f=(cameraTime-4.3-i*.52)/7.6;
      const x=47+410*f;
      // Allow for the rotated wing and tail beyond the bird's anchor.
      if(f<0 || x-26>cx+width/(2*zoom))continue;
      bird(x,72+i*8-20*Math.sin(f*2*Math.PI+i*.45),-.16*Math.cos(f*2*Math.PI),i,t+i*.7);
    }
    // Return from the right, between the camera and the trophy bowl.
    for(let i=0;i<3;i++){
      // At 50 stage pixels per second, this stagger leaves 95 pixels between birds.
      const flight=(t-25-i*1.9)/6.8;
      // Let the enlarged trailing wing clear the left edge before retiring the bird.
      if(flight<-.05||flight>1.15)continue;
      const x=558-340*flight,y=92+i*6-13*Math.sin(flight*2*Math.PI+i*.36);
      p.save();p.translate(x,y);p.scale(-2.5,2.5);
      bird(0,0,.22*Math.cos(flight*2*Math.PI+i*.36),i,t+i*.7);
      p.restore();
    }
    for(let i=0;i<30;i++){
      const x=(i*79+11)%575,y=40+(i*43)%107;
      if(Math.sin(t*1.7+i*2.3)>.77)sparkle(x,y);
    }
    p.restore();
  }
  const ballroomLabel=canvas.getAttribute('aria-label');
  const video=document.createElement('video');
  video.muted=true;
  video.playsInline=true;
  video.preload='auto';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let began=0,phase='idle',mix,loading,source;

  // Load only on Prize. A local script also works when opened directly from disk.
  function prepareAudio(){
    if(!audioCtx || loading)return;
    const context=audioCtx;
    const script=document.createElement('script');
    script.src=new URL('council-audio.js',assets);
    loading=true;
    script.onload=async()=>{
      try{
        const bytes=Uint8Array.from(atob(window.prizeAudioBase64),c=>c.charCodeAt(0));
        delete window.prizeAudioBase64;
        mix=await context.decodeAudioData(bytes.buffer);
        if(phase==='feed'||phase==='secret')playMix();
      }catch(error){console.warn('Prize soundtrack unavailable',error);loading=false;}
      finally{script.remove();}
    };
    script.onerror=()=>{script.remove();loading=false;};
    document.head.append(script);
  }
  function playMix(){
    if(!mix || !soundOn || !audioCtx || source)return;
    source=audioCtx.createBufferSource();
    source.buffer=mix;
    // The last phrase loops without replaying the wind or the fuse failure.
    source.loop=true;
    source.loopStart=1884800/48000;
    source.loopEnd=mix.duration;
    source.connect(audioBus);
    source.start(0,video.currentTime);
  }
  function stopMix(){
    if(source){source.stop();source.disconnect();source=null;}
  }
  function stop(){
    phase='idle';
    video.pause();
    stopMix();
    delete $('handoff').dataset.signal;
    $('handoff').setAttribute('aria-labelledby','handoffText');
    canvas.remove();
  }
  function start(){
    began=performance.now();
    phase='ballroom';
    canvas.setAttribute('aria-label',ballroomLabel);
    $('handoff').setAttribute('aria-labelledby','handoffTitle');
    // Reload for replays even on local servers without range requests.
    if(!video.src)video.src=new URL('council-feed.mp4',assets);
    video.currentTime=0;
    video.load();
    render(0);
  }
  function reveal(){
    phase='secret';
    video.pause();
    p.fillStyle='#000';p.fillRect(0,0,canvas.width,canvas.height);
    canvas.setAttribute('aria-label','Signal lost');
    $('handoff').dataset.signal='lost';
    const clue=$('handoffText');
    clue.textContent=window.huntSettings?.prizeClue || 'Council Bot Secret Safe Word: PETUNIA';
    clue.hidden=false;
    $('handoff').setAttribute('aria-labelledby','handoffText');
  }
  function interference(age){
    const w=canvas.width,h=canvas.height;
    if(reduced.matches){
      p.fillStyle='rgba(0,0,0,.12)';p.fillRect(0,0,w,h);return;
    }
    // Drag uneven strips of the last ballroom frame out of horizontal sync.
    for(let i=0;i<12;i++){
      const y=Math.floor(Math.random()*h),size=Math.min(h-y,2+Math.random()*60);
      const dx=(Math.random()-.5)*w*(.05+age);
      p.drawImage(canvas,0,y,w,size,dx,y,w,size);
      p.fillStyle=i%2?'#b4faff66':'#ff488244';
      p.fillRect(0,y,w,Math.random()*4);
    }
    p.fillStyle='rgba(0,0,0,'+age*.42+')';p.fillRect(0,0,w,h);
  }
  function frame(now){
    const age=(now-began)/1000-prizeTiming.end;
    if(phase==='ballroom'){
      if(age<0){render(Math.max(0,age+prizeTiming.end));return;}
      phase='glitch';
      $('handoff').dataset.signal='cut';
      if(soundOn && audioCtx)kitchenNoise(audioCtx.currentTime,.36,2600,.23);
    }
    if(phase==='glitch'){
      if(age<.52){interference(age);return;}
      phase='connecting';
      if(!video.error)video.play().catch(()=>{if(phase==='connecting')reveal();});
    }
    if(phase==='connecting'){
      if(video.error || age>10){reveal();return;}
      if(video.readyState<2 || video.paused)return;
      phase='feed';
      canvas.setAttribute('aria-label','Council security footage from four days ago. A Snad hacks the Council Bot access terminal.');
      playMix();
    }
    if(phase==='feed'){
      if(video.ended || video.error){reveal();return;}
      p.drawImage(video,0,0,canvas.width,canvas.height);
    }
  }
  function music(){
    prepareAudio();
    if(phase==='ballroom')playPrizeFinale((performance.now()-began)/1000);
    if(phase==='feed'||phase==='secret')playMix();
  }
  return {canvas,start,frame,stop,music,stopMix};
})();

// Compose directly against picture: fourteen bars in three, then a climbing victory fanfare.
function playPrizeFinale(offset=0){
  const start=audioCtx.currentTime+.025-offset;
  const note=(m,t,d,voice,gain)=>{if(t+.03>=offset)tone(m,start+t,d,voice,gain);};
  const roots=[50,55,52,57,55,57,55,52,57,50,55,52,55,57];
  const melody=[[74,78,81],[83,78,74],[76,79,83],[81,76,73],[79,83,86],[85,81,76],
    [83,79,74],[79,76,71],[81,76,73],[78,74,69],
    [74,79,83],[83,79,76],[79,83,86],[85,81,76]];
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
    const t=prizeTiming.fanfare+i*.40,gain=.09+i*.009;
    note(pitch,t,.29,'square',gain);note(pitch-12,t+.075,.23,'triangle',gain+.12);
    if(i%2===0)note([38,43,45,50][Math.floor(i/4)],t,.41,'triangle',.55);
    if(i%4===3 && t>=offset)kitchenNoise(start+t,.08,1700,.20);
  });
  [81,83,85,86,90,93].forEach((m,i)=>note(m,prizeTiming.fanfare+6.42+i*.29,.24,'square',.20+i*.014));
  [50,69,78,86].forEach((m,i)=>note(m,prizeTiming.chord+i*.075,1.35-i*.12,i<2?'triangle':'square',i<2?.55:.18));
}
