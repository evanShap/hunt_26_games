// Four bars of original lounge-pop in sixteenth notes. Leave space for the effects.
const kitchenLead = [
  [0,76],[3,79],[6,81],[10,74],[14,76], [17,77],[20,81],[23,84],[28,79],
  [32,83],[35,81],[39,78],[43,74],[46,76], [49,77],[52,74],[55,71],[60,74],[63,75]
];
const kitchenBass = [
  [0,48],[6,55],[10,59],[14,55], [16,53],[22,60],[26,57],[30,59],
  [32,50],[38,57],[42,60],[46,54], [48,55],[54,62],[58,59],[62,55]
];
function kitchenBeat(step, at, duration) {
  const tick = step % 64;
  for (const [pattern, voice, gain] of [[kitchenLead,'square',.12],[kitchenBass,'triangle',.55]]) {
    const note = pattern.find(([index]) => index === tick);
    if (note) tone(note[1], at, duration * 1.8, voice, gain);
  }
  if (tick % 8 === 4) tone(43, at, .045, 'triangle', .4);
  if (tick % 4 === 2) tone(89, at, .019, 'square', .035);
}
function kitchenEffect(kind) {
  if (!soundOn || !audioCtx) return;
  const notes = {slime:[60,67], landing:[47,40], lettuce:[79,83,88]};
  notes[kind].forEach((pitch,i) => tone(pitch, audioCtx.currentTime + i*.052,
    .09, kind === 'landing' ? 'triangle' : 'square', kind === 'landing' ? .62 : .19));
}
