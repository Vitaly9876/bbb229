// ---------- sound: an original score + cartoon effects, all synthesized ----------
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function hz(n) { // "C#5" → Hz
  const m = /^([A-G])(#|b)?(\d)$/.exec(n); if (!m) return 0;
  const midi = 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  return 440 * Math.pow(2, (midi - 69) / 12);
}
const EVENTS = [];
const at = (t, fn) => EVENTS.push({ t, fn });
// pattern: space-separated steps; note name, "-" rest, "~" hold previous
function seq(t0, step, pattern, inst, opts = {}) {
  const toks = pattern.trim().split(/\s+/);
  for (let i = 0; i < toks.length; i++) {
    const tk = toks[i]; if (tk === "-" || tk === "~") continue;
    let len = 1; while (toks[i + len] === "~") len++;
    const notes = tk.split("+");
    notes.forEach(n => at(t0 + i * step, (A, w) => inst(A, w, hz(n), len * step, opts)));
  }
}

// --- instruments (A = {ac, out}) ---
function env(A, w, dur, peak, attack = .006) {
  const g = A.ac.createGain(); g.gain.setValueAtTime(0, w);
  g.gain.linearRampToValueAtTime(peak, w + attack); g.gain.exponentialRampToValueAtTime(.0008, w + dur);
  g.connect(A.out); return g;
}
function osc(A, type, f, w, dur, peak, dest) {
  const o = A.ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, w);
  o.connect(dest || env(A, w, dur, peak)); o.start(w); o.stop(w + dur + .05); return o;
}
const lead = (A, w, f, d, o = {}) => { const g = env(A, w, Math.max(.12, d * .95), o.v ?? .1); osc(A, "square", f, w, d, 0, lpf(A, g, 2600)); osc(A, "triangle", f * 2, w, d, 0, g); };
const celesta = (A, w, f, d, o = {}) => { [1, 2, 3.01, 4.16].forEach((m, i) => osc(A, "sine", f * m, w, Math.min(1.6, .5 + d) / (i + 1), (o.v ?? .09) / (i * 1.6 + 1))); };
const pizz = (A, w, f, d, o = {}) => osc(A, "triangle", f, w, .22, o.v ?? .22);
const bass = (A, w, f, d, o = {}) => { const g = env(A, w, Math.max(.15, d * .9), o.v ?? .2); osc(A, "triangle", f, w, d, 0, g); osc(A, "sine", f / 2, w, d, 0, g); };
const chord = (A, w, f, d, o = {}) => { const g = env(A, w, Math.max(.1, d * .8), o.v ?? .05, .01); osc(A, "sawtooth", f, w, d, 0, lpf(A, g, 1400)); };
function lpf(A, dest, f) { const b = A.ac.createBiquadFilter(); b.type = "lowpass"; b.frequency.value = f; b.connect(dest); return b; }
let NOISE;
function noise(A, w, dur, peak, type = "bandpass", f = 3000, f2 = null, q = 1) {
  if (!NOISE) { NOISE = A.ac.createBuffer(1, A.ac.sampleRate * 2, A.ac.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = A.ac.createBufferSource(); s.buffer = NOISE;
  const b = A.ac.createBiquadFilter(); b.type = type; b.frequency.setValueAtTime(f, w); b.Q.value = q;
  if (f2) b.frequency.exponentialRampToValueAtTime(f2, w + dur);
  s.connect(b); b.connect(env(A, w, dur, peak, .004)); s.start(w); s.stop(w + dur + .05);
}
const hat = (A, w) => noise(A, w, .05, .05, "highpass", 7000);
const snare = (A, w) => { noise(A, w, .14, .12, "bandpass", 2200, null, .7); osc(A, "triangle", 190, w, .08, .08); };
const kick = (A, w) => { const o = A.ac.createOscillator(); o.frequency.setValueAtTime(140, w); o.frequency.exponentialRampToValueAtTime(45, w + .12); o.connect(env(A, w, .18, .3)); o.start(w); o.stop(w + .25); };
const jingle = (A, w) => { noise(A, w, .12, .05, "bandpass", 9000, null, 4); noise(A, w + .03, .1, .04, "bandpass", 7000, null, 4); };
function slide(A, w, f0, f1, dur, v = .12, type = "sine") {
  const o = A.ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, w); o.frequency.exponentialRampToValueAtTime(f1, w + dur);
  const g = A.ac.createGain(); g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(v, w + .03); g.gain.setValueAtTime(v, w + dur - .05); g.gain.linearRampToValueAtTime(0, w + dur);
  g.connect(A.out); o.connect(g); o.start(w); o.stop(w + dur + .05);
  const vib = A.ac.createOscillator(), vg = A.ac.createGain(); vib.frequency.value = 7; vg.gain.value = f0 * .02; vib.connect(vg); vg.connect(o.frequency); vib.start(w); vib.stop(w + dur);
}
const crash = (A, w, v = .35) => { noise(A, w, .9, v, "lowpass", 3000, 200); kick(A, w); noise(A, w, .5, v * .5, "highpass", 4000); };
const boing = (A, w) => { const o = A.ac.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(110, w); o.frequency.exponentialRampToValueAtTime(330, w + .5);
  const lfo = A.ac.createOscillator(), lg = A.ac.createGain(); lfo.frequency.value = 18; lg.gain.value = 60; lfo.connect(lg); lg.connect(o.frequency);
  o.connect(env(A, w, .6, .2)); o.start(w); o.stop(w + .65); lfo.start(w); lfo.stop(w + .65); };
const whoosh = (A, w, d = .4, v = .14) => noise(A, w, d, v, "bandpass", 600, 4000, .8);
const pop = (A, w, v = .14) => { noise(A, w, .35, v, "lowpass", 1800, 120); noise(A, w + .05, .5, v * .4, "highpass", 6000); };
const bigBell = (A, w) => { [1, 2.76, 5.4, 8.9].forEach((m, i) => osc(A, "sine", 196 * m, w, 2.6 / (i + 1), .16 / (i + 1))); };
const tweet = (A, w) => { for (let i = 0; i < 3; i++) slide(A, w + i * .16, 2400, 3400, .1, .04); };

// --- the score (times in seconds on the film's clock) ---
(function compose() {
  const T = 60 / 132 / 2; // eighth note at 132 bpm
  // Title fanfare
  seq(.15, T, "C4+E4+G4 ~ - C4+E4+G4 C4+F4+A4 ~ G4+B4+D5 ~ ~ ~ C4+E4+G4+C5 ~ ~ ~ ~ ~", chord, { v: .045 });
  seq(.15, T, "G5 ~ - G5 A5 ~ B5 ~ ~ ~ C6 ~ ~ ~ ~ ~", lead, { v: .08 });
  for (let i = 0; i < 12; i++) at(.15 + i * .05, (A, w) => celesta(A, w + 1.8, hz("C6") * Math.pow(2, (i % 8) / 12 * 1.5), .3, { v: .05 }));
  seq(.15, T * 2, "C2 G2 C2 G2 C2 G2 C2 G2", bass, { v: .18 });
  // Town square: the theme on celesta while the squirrel arrives
  const A1 = "E5 ~ G5 E5 C5 ~ D5 E5 F5 ~ A5 F5 D5 ~ E5 F5 G5 E5 C5 E5 D5 B4 G4 B4 C5 ~ ~ ~ - - - -";
  seq(4.5, T, A1, celesta, { v: .1 });
  seq(4.5, T * 2, "C3 G3 F3 C3 G2 D3 C3 G2", pizz, { v: .2 });
  for (let i = 0; i < 16; i++) at(4.5 + i * T * 2, (A, w) => jingle(A, w));
  // the fox peeks: a sly low figure
  seq(6.6, .19, "B2 C3 B2 - E2", pizz, { v: .25 });
  // tiptoe sneak (synced to his steps)
  const S = .374;
  for (let i = 0; i < 12; i++) {
    const n = ["A2", "E3", "A2", "F3", "A2", "E3", "A2", "G#2"][i % 8];
    at(8.7 + i * S, (A, w) => pizz(A, w, hz(n), .2, { v: .28 }));
    if (i % 2 === 1) at(8.7 + i * S, (A, w) => celesta(A, w, hz(i % 4 === 1 ? "E6" : "D#6"), .1, { v: .05 }));
  }
  // pounce, crash, recovery, dash
  at(13.2, (A, w) => slide(A, w, 300, 1500, .5, .1, "triangle"));
  at(13.75, (A, w) => crash(A, w, .3));
  at(13.85, (A, w) => tweet(A, w + .4));
  at(14.9, (A, w) => pop(A, w, .08));
  at(15.35, (A, w) => whoosh(A, w, .5, .18));
  for (let i = 0; i < 6; i++) at(15.4 + i * T, (A, w) => (i % 2 ? snare : kick)(A, w));

  // Rink: a lilting waltz (3/4)
  const B = .4; // beat
  const waltz = "G4 ~ ~ C5 ~ E5 G5 ~ ~ E5 ~ C5 A4 ~ ~ D5 ~ F5 A5 ~ ~ G5 ~ ~ F5 ~ ~ E5 ~ D5 C5 ~ ~ D5 ~ E5 F5 ~ ~ E5 ~ D5 G4 ~ ~ B4 ~ D5 C5 ~ ~ ~ ~ ~";
  seq(16, B / 2, waltz + " " + waltz.replace(/5/g, "6").replace(/4/g, "5"), celesta, { v: .085 });
  for (let bar = 0; bar < 11; bar++) {
    const root = ["C3", "A2", "F2", "G2"][bar % 4], ch = ["C4+E4+G4", "A3+C4+E4", "F3+A3+C4", "G3+B3+D4"][bar % 4];
    at(16 + bar * B * 3, (A, w) => bass(A, w, hz(root), B * .9, { v: .16 }));
    ch.split("+").forEach(n => { at(16 + bar * B * 3 + B, (A, w) => pizz(A, w, hz(n), .1, { v: .06 })); at(16 + bar * B * 3 + B * 2, (A, w) => pizz(A, w, hz(n), .1, { v: .06 })); });
  }
  // fox scrambling on the ice
  for (let i = 0; i < 40; i++) at(18.2 + i * .13, (A, w) => { noise(A, w, .05, .05, "bandpass", 5000 + (i % 3) * 1500, null, 3); if (i % 4 === 0) osc(A, "square", 180 + (i % 8) * 30, w, .06, .03); });
  at(20.2, (A, w) => slide(A, w, 800, 200, 1.2, .06, "triangle"));
  at(23.4, (A, w) => crash(A, w, .35));
  at(23.5, (A, w) => noise(A, w, .7, .15, "lowpass", 900, 200));
  at(23.9, (A, w) => tweet(A, w)); at(24.7, (A, w) => tweet(A, w));
  at(24.75, (A, w) => slide(A, w, 900, 1400, .25, .06));
  at(25.6, (A, w) => { for (let i = 0; i < 8; i++) noise(A, w + i * .06, .05, .06, "bandpass", 1800, null, 2); });
  at(26.9, (A, w) => whoosh(A, w, .5, .16));
  for (let i = 0; i < 12; i++) at(26.95 + i * T, (A, w) => (i % 2 ? snare : kick)(A, w));
  seq(26.95, T, "A4 B4 C5 D5 E5 F5 G5 A5 B5 C6 D6 E6", lead, { v: .05 });

  // Hill: suspense, then the downhill gallop
  for (let i = 0; i < 16; i++) at(30 + i * .15, (A, w) => osc(A, "triangle", hz(i % 2 ? "E3" : "D#3"), w, .14, .07));
  at(32.5, (A, w) => slide(A, w, 400, 900, .3, .08, "triangle"));
  const F = 60 / 168 / 2;
  const gallop = "C5 ~ E5 G5 C6 ~ G5 E5 D5 ~ F5 A5 D6 ~ A5 F5 E5 ~ G5 C6 E6 ~ C6 G5 F5 E5 D5 C5 B4 C5 D5 ~";
  seq(32.7, F, gallop, lead, { v: .075 });
  seq(32.7 + 32 * F, F, gallop.replace(/C5/g, "D5").replace(/E5/g, "F#5").replace(/G5/g, "A5").replace(/C6/g, "D6").replace(/F5/g, "G5").replace(/A5/g, "B5").replace(/D6/g, "E6").replace(/B4/g, "C#5").replace(/E6/g, "F#6"), lead, { v: .075 });
  for (let i = 0; i < 64; i++) {
    const tt = 32.7 + i * F;
    if (tt > 39.2) break;
    at(tt, (A, w) => { if (i % 4 === 0) kick(A, w); if (i % 4 === 2) snare(A, w); hat(A, w); });
    if (i % 2 === 0) at(tt, (A, w) => bass(A, w, hz((i < 32 ? ["C3", "G2", "D3", "G2"] : ["D3", "A2", "E3", "A2"])[(i / 2) % 4]), F * 1.6, { v: .16 }));
  }
  for (let i = 0; i < 12; i++) at(34.2 + i * .45, (A, w) => noise(A, w, .5, .03 + i * .012, "lowpass", 220, null, 1)); // growing rumble
  at(33.5, (A, w) => slide(A, w, 500, 180, .6, .08, "triangle"));
  at(39.3, (A, w) => slide(A, w, 300, 1600, .6, .1, "sine"));
  at(39.9, (A, w) => slide(A, w, 1600, 300, .6, .1, "sine"));
  at(39.95, (A, w) => { boing(A, w); noise(A, w, .5, .15, "lowpass", 600, 100); });
  at(40.5, (A, w) => kick(A, w));
  at(40.8, (A, w) => noise(A, w, .6, .06, "bandpass", 900, 300, .7)); // phew
  seq(41.1, .2, "G4 E4 C4", celesta, { v: .08 });

  // Finale: midnight
  seq(43, .14, "C6 - E6 - G6 - C6 - E6 - G6", celesta, { v: .06 });
  for (let i = 0; i < 10; i++) at(44.6 + i * .2, (A, w) => noise(A, w, .3, .04 + i * .02, "lowpass", 180, null, 1));
  at(46.6, (A, w) => crash(A, w, .45));
  at(46.65, (A, w) => slide(A, w, 250, 1800, 1.3, .1, "triangle"));
  at(48.0, (A, w) => { kick(A, w); boing(A, w + .05); });
  at(48.9, (A, w) => { for (let i = 0; i < 8; i++) celesta(A, w + i * .09, hz("C5") * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12][i] / 12), .2, { v: .06 }); });
  at(50.0, (A, w) => { celesta(A, w, hz("E6"), .8, { v: .14 }); celesta(A, w, hz("C7"), .8, { v: .06 }); });
  for (let i = 0; i < 12; i++) at(50.2 + i * .42, (A, w) => bigBell(A, w));
  FIREWORKS.forEach(f => at(43 + f.t0, (A, w) => pop(A, w, .12)));
  const Q = 60 / 132 / 2;
  seq(51.0, Q, A1.replace(/ - - - -$/, "") + " " + "E5 ~ G5 E5 C5 ~ D5 E5 F5 ~ A5 F5 G5 ~ C6 ~", lead, { v: .055 });
  seq(51.0, Q * 2, "C3 G3 F3 C3 G2 D3 C3 G2 C3 G3 F3 C3 G2 G2 C3 C3", bass, { v: .14 });
  for (let i = 0; i < 30; i++) at(51 + i * Q, (A, w) => jingle(A, w));
  at(52.4, (A, w) => { const o = slide; o(A, w, 160, 120, .45, .06, "sawtooth"); o(A, w + .5, 150, 110, .45, .06, "sawtooth"); });
  at(53.5, (A, w) => slide(A, w, 500, 1100, .5, .07, "triangle"));
  at(54.3, (A, w) => celesta(A, w, hz("G6"), .4, { v: .08 }));
  seq(55.0, .11, "C6 G5 E5 C5 G4 E4 C4", celesta, { v: .07 });
  // End card cadence
  seq(56.2, .5, "G3+B3+D4 ~ C4+E4+G4+C5 ~ ~ ~ ~", chord, { v: .05 });
  seq(56.2, .5, "D5 ~ C5 ~ ~ ~ ~", lead, { v: .07 });
  for (let i = 0; i < 10; i++) at(57.2 + i * .07, (A, w) => celesta(A, w, hz("C6") * Math.pow(2, [0, 4, 7, 12, 16, 19, 24, 19, 16, 12][i] / 12), .3, { v: .045 }));
  EVENTS.sort((a, b) => a.t - b.t);
})();
