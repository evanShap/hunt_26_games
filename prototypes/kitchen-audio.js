// Use the media playback route for the score on iOS, including in silent mode.
function createArcadeAudio(){
  try{
    if(navigator.audioSession)navigator.audioSession.type='playback';
  }catch{
    // Some browsers expose the session but restrict route changes.
  }
  return new (window.AudioContext || window.webkitAudioContext)();
}

// Each bar has sixteen steps. Notes are semitone offsets from the bar's bass root.
const kitchenScores = [
  {
    name: 'Neon Bento', bpm: 132, roots: [48,53,50,55], voice: 'square',
    hook: [[0,16],[3,19],[6,21],[10,14],[12,16],[15,11]],
    answer: [[1,19],[4,16],[7,14],[11,21],[14,19]],
    bass: [[0,0],[3,12],[6,7],[10,10],[14,7]], kick:[0,6,10], snare:[4,12], hats:[2,6,9,14],
    chords:[3,11], chord:[4,11], swing:.12
  },
  {
    name: 'Midnight Monorail', bpm: 146, roots: [42,42,38,40], voice:'sawtooth',
    hook:[[2,12],[4,13],[7,19],[10,15],[14,13]], answer:[[0,19],[3,20],[6,19],[9,15],[13,12]],
    bass:[[0,0],[2,0],[4,12],[6,0],[8,7],[10,0],[12,10],[14,0]],
    kick:[0,4,8,12], snare:[4,12], hats:[2,6,10,14,15], chords:[7,15], chord:[3,7], swing:0
  },
  {
    name: 'Lantern Circuit', bpm: 108, roots:[50,46,53,48], voice:'triangle',
    hook:[[0,24],[3,19],[5,17],[9,12],[14,15]], answer:[[1,17],[4,24],[8,22],[11,17],[15,15]],
    bass:[[0,0],[5,7],[8,12],[13,7]], kick:[0,7,11], snare:[8], hats:[3,6,12,14],
    chords:[2,10], chord:[5,10], swing:.21
  },
  {
    name:'Pocket Kaiju', bpm:154, roots:[43,48,46,50], voice:'square',
    hook:[[0,12],[2,12],[5,19],[7,15],[11,22],[14,19]], answer:[[1,24],[3,22],[6,19],[10,15],[12,14],[15,12]],
    bass:[[0,0],[3,7],[7,12],[9,0],[12,10],[15,7]], kick:[0,3,9,14], snare:[4,11,12],
    hats:[1,5,7,10,13,15], chords:[6,13], chord:[3,10], swing:.08
  },
  {
    name:'Last Train to Lettuce', bpm:120, roots:[53,50,46,48], voice:'triangle',
    hook:[[0,16],[6,19],[9,23],[14,21]], answer:[[0,24],[4,21],[7,19],[10,16],[14,14]],
    bass:[[0,0],[6,7],[8,12],[11,4],[14,7]], kick:[0,8,10], snare:[4,12], hats:[2,5,10,13],
    chords:[0,7,12], chord:[4,9], swing:.16
  }
];
const scoreByName = Object.fromEntries(kitchenScores.map(score => [score.name, score]));
const sceneScores = {
  win: {
    name:'Brass Knuckles', bpm:146, roots:[43,46,48,50], voice:'sawtooth',
    hook:[[0,12],[3,12],[6,19],[10,15],[14,22]],answer:[[0,19],[4,22],[7,19],[11,24],[14,22]],
    bass:[[0,0],[2,0],[5,12],[8,7],[10,0],[14,10]],kick:[0,3,8,10,14],snare:[4,12,15],
    hats:[2,6,9,13,14],chords:[0,7,12],chord:[0,7],swing:.04
  },
  loss: {
    name:'Rust and Static', bpm:104, roots:[43,42,39,38], voice:'square',
    hook:[[0,12],[6,10],[10,7],[15,6]],answer:[[1,12],[7,6],[10,5],[14,0]],
    bass:[[0,0],[3,0],[6,6],[9,0],[13,7]],kick:[0,3,10],snare:[8,13,15],
    hats:[2,5,9,12,14],chords:[0,11],chord:[0,6],swing:.16
  },
  menu: {
    name:'Council Challenger', bpm:142, roots:[40,40,43,38], voice:'sawtooth',
    hook:[[0,12],[3,12],[6,19],[10,15],[14,13]],answer:[[0,19],[2,18],[6,15],[9,12],[14,7]],
    bass:[[0,0],[2,0],[5,12],[8,0],[10,7],[14,0]], kick:[0,3,8,10,14], snare:[4,12], hats:[2,6,9,14,15],
    chords:[0,7,12],chord:[0,7],swing:0
  },
  start: {
    name:'Ready Stance', bpm:150, roots:[40,43,38,40], voice:'square',
    hook:[[0,12],[6,19],[12,24]],answer:[[0,19],[3,15],[8,12],[14,19]],
    bass:[[0,0],[4,0],[8,12],[14,7]],kick:[0,6,8,14],snare:[4,12,15],hats:[2,6,10,14],
    chords:[0,8],chord:[0,7],swing:0
  },
  butter: scoreByName['Last Train to Lettuce'],
  reactor: scoreByName['Neon Bento'],
  invaders: scoreByName['Pocket Kaiju']
};
function playScoreBeat(s, step, at, duration) {
  const tick = step % 16;
  const bar = Math.floor(step / 16) % 4;
  const root = s.roots[bar];
  const when = at + (tick % 2 ? duration * s.swing : 0);
  const hook = (bar % 2 ? s.answer : s.hook).find(([index]) => index === tick);
  const bass = s.bass.find(([index]) => index === tick);
  if (hook) tone(root + hook[1] + 12, when, duration * 1.65, s.voice, s.voice === 'triangle' ? .39 : .105);
  if (bass) tone(root + bass[1] - 12, when, duration * 2.1, 'triangle', .76);
  if (s.chords.includes(tick)) {
    for (const interval of s.chord) tone(root + 12 + interval, when, duration * 1.1, 'square', .055);
  }
  if (s.kick.includes(tick)) tone(34, when, .10, 'sine', .85);
  if (s.snare.includes(tick)) kitchenNoise(when, .085, 1300, .35);
  if (s.hats.includes(tick)) kitchenNoise(when, .034, 6400, .18);
}
let percussionBuffer;
function kitchenNoise(at, length, cutoff, gain, endFrequency) {
  if (!percussionBuffer || percussionBuffer.sampleRate !== audioCtx.sampleRate) {
    percussionBuffer = audioCtx.createBuffer(1, Math.ceil(audioCtx.sampleRate * .12), audioCtx.sampleRate);
    const data = percussionBuffer.getChannelData(0);
    let bits = 1;
    for (let i = 0; i < data.length; i++) {
      bits = (bits >>> 1) | (((bits ^ (bits >>> 1)) & 1) << 14);
      data[i] = (bits & 1) ? 1 : -1;
    }
  }
  const source = audioCtx.createBufferSource(), filter = audioCtx.createBiquadFilter(), env = audioCtx.createGain();
  source.buffer = percussionBuffer;
  filter.type = endFrequency ? 'bandpass' : 'highpass';
  filter.frequency.setValueAtTime(cutoff, at);
  if (endFrequency) {
    filter.Q.value = 2.4;
    filter.frequency.exponentialRampToValueAtTime(endFrequency, at + length);
  }
  env.gain.setValueAtTime(gain, at); env.gain.exponentialRampToValueAtTime(.001, at + length);
  source.connect(filter); filter.connect(env); env.connect(audioBus);
  voices.push(source);
  source.onended = () => {
    voices = voices.filter(v => v !== source);
    source.disconnect(); filter.disconnect(); env.disconnect();
  };
  source.start(at); source.stop(at + length);
}
function kitchenEffect(kind) {
  if (!soundOn || !audioCtx) return;
  if (kind === 'squelch') {
    const at = audioCtx.currentTime;
    kitchenNoise(at, .09, 860, .28, 290);
    tone(45, at + .025, .055, 'triangle', .13);
    return;
  }
  const softCues = {tuck:[72,65], peek:[67,74], gripWarning:[79,76]};
  if (softCues[kind]) {
    const warning = kind === 'gripWarning';
    softCues[kind].forEach((pitch,i) => tone(pitch, audioCtx.currentTime + i*(warning ? .105 : .044),
      warning ? .075 : .06, 'triangle', warning ? .36 : .27));
    return;
  }
  if(kind==='munch'){
    const at=audioCtx.currentTime;
    kitchenNoise(at,.095,3300,.94,780);
    kitchenNoise(at+.05,.07,1750,.64,440);
    tone(45,at+.025,.075,'triangle',.32);
    return;
  }
  const notes = {slime:[60,67], landing:[47,40], lettuce:[79,83,88]};
  notes[kind].forEach((pitch,i) => tone(pitch, audioCtx.currentTime + i*.052,
    .09, kind === 'landing' ? 'triangle' : 'square', kind === 'landing' ? .62 : .19));
}

// A short signature for the game just cleared, before the handoff score enters.
function playClearPhrase(game,at){
  if(game==='butter'){
    [72,76,79].forEach((pitch,i)=>tone(pitch,at+i*.085,i===2?.19:.08,'triangle',.48));
    return .40;
  }
  if(game==='invaders'){
    for(const [i,pitch] of [62,69,74,78,81].entries()){
      const beat=[0,.10,.20,.38,.52][i];
      tone(pitch,at+beat,i===4?.22:.08,'square',.21);
      tone(pitch-24,at+beat,.12,'triangle',.44);
    }
    return .80;
  }
  return 0;
}

function crystalGlowChime(order){
  if(!soundOn || !audioCtx)return;
  const pitch=[76,80,83,88][order], strike=audioCtx.currentTime;
  // A short pulse leads each glint, answered by a softer triangle above it.
  tone(pitch,strike,.075,'square',.24);
  tone(pitch+7,strike+.043,.095,'triangle',.42);
  tone(pitch,strike+.088,.09,'square',.085);
  if(order===3){
    // A little turn around the high E lets the last crystal sing out.
    tone(90,strike+.13,.065,'square',.17);
    tone(88,strike+.195,.22,'triangle',.51);
    tone(88,strike+.285,.14,'square',.065);
  }
}

// One-shot fanfares. Each note is [sixteenth, pitch, length in sixteenths].
const arcadeStings = {
  trophy: {
    bpm:144, lead:[[0,72,2],[3,76,1],[4,79,2],[7,83,1],[8,84,3],[12,79,1],[14,88,5]],
    bass:[[0,48,3],[4,52,3],[8,53,3],[12,55,2],[14,48,5]], kick:[0,4,8,14], snare:[3,7,11,12,13]
  }
};
function playArcadeSting(cue,start){
  const step=60/cue.bpm/4;
  for(const [beat,pitch,length] of cue.lead)tone(pitch,start+beat*step,length*step,'square',.17);
  for(const [beat,pitch,length] of cue.bass)tone(pitch,start+beat*step,length*step,'triangle',.64);
  for(const beat of cue.kick)tone(33,start+beat*step,.11,'sine',.85);
  for(const beat of cue.snare)kitchenNoise(start+beat*step,.09,1400,.34);
}

function tone(m,t,d,type,vol){if(m<0||!audioCtx)return;const o=audioCtx.createOscillator(),v=audioCtx.createGain();o.type=type;o.frequency.value=440*2**((m-69)/12);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(vol,t+.008);v.gain.exponentialRampToValueAtTime(.001,t+Math.max(.02,d));o.connect(v);v.connect(audioBus);o.start(t);o.stop(t+d+.01);voices.push(o);o.onended=()=>{voices=voices.filter(x=>x!==o);o.disconnect();v.disconnect();};}
