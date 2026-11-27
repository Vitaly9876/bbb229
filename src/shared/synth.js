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

