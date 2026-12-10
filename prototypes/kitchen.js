// Original one-pixel tiles. Coordinates are in the 256 × 240 playfield.
const kitchenArt = (() => {
  const colors = {
    x: '#282139', o: '#9a4738', a: '#e88846', g: '#ffbf68', h: '#ffe59b',
    y: '#e4b657', c: '#a6e65b', l: '#e6ff93', v: '#50a55c', d: '#30725c',
    r: '#85798c', s: '#c6b1ad', p: '#f4a797', w: '#f1ddb9'
  };
  function tile(rows, x, y, palette = colors) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== '.') rect(x + i, y + j, 1, 1, palette[row[i]]);
      }
    });
  }
  const shell = [
    '....xxxxxx....','..xxggggggxx..','.xgghhhaaaagx.',
    'xgghaaoooxaagx','xggaoxxxaoxagx','xgaoxggxaoxagx',
    'xgaoxgaxooxagx','xgaooxxxoaagx.','.xgaaoooaagx..','..xxgggggxx...'
  ];
  const wallShell = [
    '....xxxxx....','..xxgggggxx..','.xghhhaaagax.',
    '.xghaooooagx.','xggaoxxxoaagx','xgaoagggxoagx',
    'xgaoxgaxxoagx','xgaoxgggoaagx','.xgaooooaagx.',
    '.xxgaaaaagxx.','..xxgggggxx..','....xxxxx....'
  ];
  const leaf = [
    '....xx...xx....','..xxllx.xlcxx..','.xllcclxcllccx.',
    'xlcccclcclcccvx','xvcclclclccvcvx','.xvclcllccvcvx.',
    '..xvcclclcvcx..','...xvcclcvcx...','....xxlvvxx....','......xxx......'
  ];
  const mouse = [
    '........xxx....','.......xpppx...','...xxxxxspsxx..',
    '..xrrrrrsssswx.','.xrrssrrssxsssx','xrrssrrrssssspp',
    '.xrrrrrrssssxx.','..xxrrrssxxx...','....xxxxx......'
  ];
  const parakeet = [
    '.........xxxxx..','........xwwwwwx.','.......xrxwwxwwx',
    '......xwrwwwwagx','.....xrrswpwxgg.','....xsrsrswssg..',
    '...xssrsrswssx..','..xssrsrssssx...','.xssrsrssssx....',
    '.xsssrssspx.....','xsssx..pp.......','xssx............',
    'xsx.............'
  ];
  let tuck = 0, facing = 1;
  function snail(x, y, dx, dy, climbing, angle, hidden, dt, time) {
    tuck += Math.sign(Number(hidden) - tuck) * Math.min(dt * 12, Math.abs(Number(hidden) - tuck));
    if (dx) facing = Math.sign(dx);
    const stride = !hidden && (dx || dy) ? Math.floor(time * 8) % 2 : 0;
    g.save();
    g.translate(Math.round(x), Math.round(y));
    if (climbing) {
      g.rotate(angle);
      const nose = Math.round(10 - tuck * 8);
      rect(-9 + stride, -2, nose + 10 - stride, 5, colors.y);
      for (const side of [-1, 1]) {
        rect(nose - 1, side * 2, 3, 1, colors.h);
        rect(nose + 1, side * 3, 2, 1, colors.h);
        rect(nose + 3, side * 4, 2, 2, colors.x);
      }
      tile(wallShell, -7, -6);
      g.restore();
      return;
    }
    g.scale(facing, 1);
    const head = Math.round(9 - tuck * 11);
    rect(-8 + stride, 3, 16 - Math.round(tuck * 7), 3, colors.x);
    rect(-7 + stride, 3, 14 - Math.round(tuck * 7), 2, colors.y);
    rect(head - 4, 0, 8, 5, colors.y);
    rect(head, -4 + stride, 1, 5, colors.h);
    rect(head + 3, -5 + stride, 1, 6, colors.h);
    rect(head + 2, -6 + stride, 3, 2, colors.x);
    rect(head + 3, -6 + stride, 1, 1, colors.h);
    tile(shell, -8, -6 + stride);
    g.restore();
  }
  const ratCoats = [
    {...colors, r: '#b78555', s: '#dbb382'},
    {...colors, r: '#513024', s: '#855740'}
  ];
  const birdHead=parakeet.slice(0,6).map(row=>row.slice(8));
  const birdBody=parakeet.map((row,j)=>j<6?row.slice(0,8):row);
  function pet(x, y, flip, time, feather, coat, reaction=0) {
    const beat = Math.floor(time * (feather ? 7 : 9)) % 2;
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.scale(flip ? -1 : 1, 1);
    if (feather) {
      const palette={...colors,s:feather,p:'#836698',r:'#454861'};
      tile(birdBody,-8,-7,palette);
      g.save();g.translate(1,-2);g.rotate(reaction*.38);
      const headPalette=coat===1?{...palette,w:'#dce5a0'}:palette;
      tile(birdHead,-1,-5,headPalette);g.restore();
      rect(-5, beat ? -5 : -1, 6, 2, '#426889');
      rect(-7, beat ? -7 : 1, 4, 2, feather);
    } else {
      g.translate(0, -1);
      g.scale(2, 2);
      rect(-13, 0, 6, 1, colors.p);
      rect(-16, beat ? -1 : 1, 4, 1, colors.p);
      g.save();g.translate(-4,1);g.scale(1+.13*reaction,1-.08*reaction);
      tile(mouse,-4,-7,ratCoats[coat]);g.restore();
      rect(-5 + beat, 2, 3, 2, colors.p);
      rect(2 - beat, 2, 3, 2, colors.p);
    }
    g.restore();
  }
  function room() {
    rect(0, 32, 256, 176, '#364052');
    for (let y = 33; y < 207; y += 16) {
      rect(0, y, 256, 1, '#41495a');
      for (let x = (y % 32 === 1 ? 0 : 12); x < 256; x += 24) rect(x, y, 1, 16, '#41495a');
    }
    // A moonlit sash window, hanging copper pans, and a crock of spoons.
    rect(17, 44, 58, 57, '#302d40');
    rect(20, 47, 52, 51, '#536a86');
    rect(56, 51, 9, 8, '#d1c293');
    rect(54, 49, 8, 8, '#536a86');
    for (let i = 0; i < 7; i++) rect(23 + i * 7, 53 + (i * 13) % 31, 1, 1, '#b8c8b8');
    rect(45, 47, 3, 51, '#39374a'); rect(20, 71, 52, 3, '#39374a');
    rect(13, 100, 65, 3, '#675653');
    rect(169, 43, 69, 3, '#74615d');
    for (const [x, y] of [[180, 61], [200, 68], [221, 59]]) {
      rect(x, 46, 2, y - 46, '#9e7966'); rect(x-6,y,14,11,'#7c5957');
      rect(x-8,y+2,18,7,'#7c5957'); rect(x-5,y+1,10,2,'#a27865');
    }
    rect(105, 180, 2, 18, '#96877a'); rect(103, 175, 6, 7, '#96877a');
    rect(115, 178, 2, 18, '#96877a'); rect(113, 172, 6, 7, '#96877a');
    rect(99, 191, 23, 15, '#586670'); rect(97, 190, 27, 3, '#829095');
  }
  function lettuce(x, y, time) {
    tile(leaf, Math.round(x) - 7, y - 10);
    const glint = Math.floor(time * 3) % 4;
    if (glint < 2) {
      rect(x + 8, y - 14, 1, glint ? 5 : 3, colors.h);
      rect(x + 7, y - 13, 3, 1, colors.h);
    }
  }
  return {snail, pet, room, lettuce, reset() {tuck = 0; facing = 1;}};
})();
