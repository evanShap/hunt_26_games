// Paint the menu posters with the arcade's own pixel art, then cache the stills.
const menuPosters=new Map();
function posterFor(game){
  if(!menuPosters.has(game)){
    const w=160,h=76;
    g.save();g.setTransform(1,0,0,1,0,0);
    const skies={butter:['#1c3735','#36625a'],invaders:['#10132c','#393054'],reactor:['#201338','#63386d'],prize:['#442547','#975e38']};
    const gradient=g.createLinearGradient(0,0,w,h);
    skies[game].forEach((color,i)=>gradient.addColorStop(i,color));
    g.fillStyle=gradient;g.fillRect(0,0,w,h);
    for(let i=0;i<48;i++)rect((i*73)%w,(i*i*7+9)%h,1,1,'#cacfba');
    if(game==='butter'){
      for(let i=0;i<4;i++){rect(0,60+i*3,98-i*6,2,'#936e45');rect(0,58,98,3,'#cea869');}
      g.save();g.translate(54,46);g.scale(2.8,2.8);kitchenArt.snail(0,0,1,0,false,0,false,.2,0);g.restore();
      kitchenArt.lettuce(132,35,0);rect(115,35,44,3,'#d4a56b');
    }else if(game==='invaders'){
      g.save();g.translate(41,39);g.scale(1.35,1.35);g.translate(0,-200);drawMenorah(0);g.restore();
      invaderPortrait(0,92,22,0);invaderPortrait(1,119,32,0);invaderPortrait(2,145,20,0);
      drawInvaderShot(41,9,'pulse');drawInvaderShot(105,52,'heavy');
    }else if(game==='reactor'){
      const hues=['#9e75ff','#83eaff','#ff91bd'];
      [39,80,121].forEach((x,i)=>{
        const y=i===1?32:48,col=hues[i];
        g.fillStyle=col;g.beginPath();g.moveTo(x-15,y-6);g.lineTo(x-8,y-20);g.lineTo(x+8,y-20);g.lineTo(x+16,y-6);g.lineTo(x,y+20);g.closePath();g.fill();
        g.fillStyle='#ffffff65';g.beginPath();g.moveTo(x-8,y-20);g.lineTo(x+6,y-5);g.lineTo(x-15,y-6);g.fill();
        g.fillStyle='#180e4466';g.beginPath();g.moveTo(x+6,y-5);g.lineTo(x+16,y-6);g.lineTo(x,y+20);g.fill();
      });
    }else{
      rect(63,18,34,17,'#ffe283');rect(66,35,28,6,'#f1b84a');rect(70,41,20,5,'#e6993d');
      rect(77,46,6,9,'#ffe283');rect(66,55,28,4,'#ffcc68');rect(61,59,38,5,'#765341');
      for(const x of [54,97]){rect(x,20,9,3,'#ffda78');rect(x<80?x:x+6,23,3,10,'#ffda78');rect(x,33,9,3,'#edab43');}
    }
    const art=document.createElement('canvas');art.width=w;art.height=h;
    art.getContext('2d').drawImage(c,0,0,w,h,0,0,w,h);
    g.restore();menuPosters.set(game,art);
  }
  const source=menuPosters.get(game),poster=source.cloneNode();
  poster.getContext('2d').drawImage(source,0,0);poster.setAttribute('aria-hidden','true');return poster;
}
function arcadeChoice(game,label,summary,activate){
  const button=document.createElement('button');button.className='choice '+game;
  button.append(posterFor(game));
  for(const [tag,value] of [['strong',label],['small',summary]]){
    const item=document.createElement(tag);item.textContent=value;button.append(item);
  }
  button.onclick=activate;return button;
}
function drawCouncilBot(){
  const screen=document.getElementById('botMark'),ctx=screen.getContext('2d');
  const palette={x:'#29223d',b:'#536178',s:'#96a7ac',h:'#d7d7c2',a:'#ffbb66',g:'#ffe69b',v:'#e16c5c'};
  const rows=[
    '...........vv...........','..........vaav..........','...........bb...........',
    '.....xbbsssssssbbx......','...xbsshhhhhhhhssbbx....','...bsbbbbbbbbbbbbsbx....',
    '.xbbbsxxxxxxxxxxsbbbx...','.bsbxxaaaxxaaaaxxbbsbx..','.bsbxxgggxxggggxxbbsbx..',
    '.xbbxxaaaxxaaaaxxbbsbx..','...bsxxxxxxxxxxxxsbx....','...xbbssbbbbbbssbbx.....',
    '.....bsbxbxbxbxbsb......','......xbssssssbbx.......','........xbbbbx..........'
  ];
  rows.forEach((row,y)=>[...row].forEach((p,x)=>{if(palette[p]){ctx.fillStyle=palette[p];ctx.fillRect(x,y,1,1);}}));
}

// Keep the action visible around the handoff panel, with the HUD cropped away.
function paintResultBackdrop(game){
  let image=document.getElementById('resultBackdrop');
  if(!image){
    image=document.createElement('canvas');
    image.id='resultBackdrop';image.setAttribute('aria-hidden','true');
    $('handoff').prepend(image);
  }
  const source=game==='reactor'?rc:c;
  const top=game==='reactor'?45:64;
  const bottom=game==='reactor'?505:426;
  image.width=source.width;image.height=bottom-top;
  image.getContext('2d').drawImage(source,0,top,image.width,image.height,0,0,image.width,image.height);
}
