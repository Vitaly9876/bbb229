// ---------- the birthday film's score ----------
function pad(A, w, f, d, o = {}) {
  const v = o.v ?? .035, g = A.ac.createGain();
  g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(v, w + Math.min(.9, d * .35));
  g.gain.setValueAtTime(v, w + d * .75); g.gain.linearRampToValueAtTime(0, w + d + .4);
  const lp = A.ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1800; lp.connect(g); g.connect(A.out);
  [-7, 0, 7].forEach(dt => { const o2 = A.ac.createOscillator(); o2.type = "triangle"; o2.frequency.value = f; o2.detune.value = dt; o2.connect(lp); o2.start(w); o2.stop(w + d + .5); });
}
function padChord(t, dur, names, v) { names.split("+").forEach(n => at(t, (A, w) => pad(A, w, hz(n), dur, { v }))); }
// [note, beats] list played one after another
function line(t0, beat, list, inst, opts) {
  let t = t0;
  for (const [n, b] of list) { if (n !== "-") { const tt = t, d = b * beat; n.split("+").forEach(x => at(tt, (A, w) => inst(A, w, hz(x), d, opts))); } t += b * beat; }
  return t;
}

(function compose() {
  // 1. film leader: projector rattle + a beep on each number
  for (let t = 0; t < 3.2; t += .083) at(t, (A, w) => noise(A, w, .03, .025, "bandpass", 1800, null, 2));
  [0, 1.067, 2.133].forEach(t => at(t, (A, w) => osc(A, "sine", 1000, w, .14, .1)));

  // 2. title: a warm swell and a sparkle when his name appears
  padChord(3.25, 4.6, "C3+G3+E4+D5", .03);
  line(4.9, .09, [["C6", 1], ["E6", 1], ["G6", 1], ["C7", 1], ["E7", 3]], celesta, { v: .07 });
  at(4.95, (A, w) => bigBell(A, w));

  // 3. stars: a music-box lullaby (3/4) with a twinkle for every star that lights
  const L = .5;
  line(8.3, L, [
    ["E5", 1], ["G5", 1], ["C6", 1], ["B5", 2], ["G5", 1], ["A5", 1], ["F5", 1], ["D5", 1], ["E5", 3],
    ["E5", 1], ["G5", 1], ["C6", 1], ["D6", 2], ["B5", 1], ["C6", 3], ["-", 3],
  ], celesta, { v: .085 });
  [["C3+G3+E4", 0], ["F3+A3+C4", 3], ["G3+B3+D4", 6], ["C3+G3+E4", 9], ["A2+E3+C4", 12], ["F3+C4+A4", 15], ["G3+B3+D4", 18], ["C3+G3+E4", 21]]
    .forEach(([ch, b]) => padChord(8.3 + b * L, 3 * L + .2, ch, .022));
  const penta = ["C6", "D6", "E6", "G6", "A6", "C7", "D7", "E7"];
  CONST_TIMES.forEach((t, i) => at(8 + t, (A, w) => celesta(A, w, hz(penta[i % penta.length]), .1, { v: .03 })));
  at(15.0, (A, w) => { slide(A, w, 2600, 900, .9, .035, "sine"); noise(A, w, .9, .04, "bandpass", 5000, 1200, 2); });

  // 4. sunrise: chords bloom, a gentle tune, a soft "bloop" for every balloon
  const S = .6;
  [["C3+G3+E4", 0], ["A2+E3+C4", 4], ["F2+C3+A3", 8], ["G2+D3+B3", 12], ["C3+G3+E4", 16]].forEach(([ch, b]) => padChord(19.2 + b * S, 4 * S + .2, ch, .03));
  line(21.6, S / 2, [
    ["G4", 1], ["C5", 1], ["E5", 2], ["D5", 1], ["C5", 1], ["E5", 2], ["G5", 3], ["E5", 1], ["C5", 4],
    ["A4", 1], ["C5", 1], ["F5", 2], ["E5", 1], ["D5", 1], ["C5", 2], ["D5", 3], ["B4", 1], ["C5", 4],
  ], celesta, { v: .09 });
  for (let i = 0; i < 18; i++) at(19.2 + i * S, (A, w) => pizz(A, w, hz(["C3", "G2", "A2", "E3", "F2", "C3", "G2", "D3"][Math.floor(i / 2) % 8]), .2, { v: .14 }));
  BALLOON_T.forEach(t => at(19 + t, (A, w) => slide(A, w, 320, 760, .16, .06, "sine")));

  // 5. journey: an upbeat travelling tune, and a little plane droning past
  const E = .25; // eighth at 120 bpm
  const tune = [
    ["C5", 1], ["E5", 1], ["G5", 2], ["A5", 1], ["G5", 1], ["E5", 2], ["F5", 1], ["E5", 1], ["D5", 2], ["G4", 4],
    ["C5", 1], ["E5", 1], ["G5", 2], ["C6", 2], ["B5", 1], ["A5", 1], ["G5", 1], ["F5", 1], ["E5", 1], ["D5", 1], ["C5", 4],
  ];
  const tEnd = line(31.4, E, tune, lead, { v: .05 });
  line(tEnd, E, tune, celesta, { v: .09 }); // second time round on the music box
  for (let i = 0; i < 48; i++) {
    const t = 31.4 + i * E * 2;
    if (t > 43.4) break;
    at(t, (A, w) => { if (i % 2 === 0) kick(A, w); else hat(A, w); });
    at(t, (A, w) => bass(A, w, hz(["C3", "G2", "A2", "E2", "F2", "C3", "G2", "G2"][Math.floor(i / 2) % 8]), E * 1.6, { v: .13 }));
  }
  at(32.6, (A, w) => {
    const o = A.ac.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(96, w); o.frequency.linearRampToValueAtTime(74, w + 10);
    const lp = A.ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420;
    const g = A.ac.createGain(); g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(.045, w + 4); g.gain.linearRampToValueAtTime(0, w + 10);
    o.connect(lp); lp.connect(g); g.connect(A.out); o.start(w); o.stop(w + 10.1);
  });

  // 6. two hearts: tender chords and a heartbeat that grows when they meet
  const Hb = .75;
  [["F3+A3+C4+E4", 0], ["G3+B3+D4", 4], ["E3+G3+B3", 8], ["A2+E3+C4", 12], ["F3+A3+C4", 16]].forEach(([ch, b]) => padChord(44.2 + b * Hb, 4 * Hb + .2, ch, .03));
  line(44.4, Hb, [["A5", 2], ["G5", 1], ["E5", 1], ["D5", 2], ["C5", 2], ["E5", 2], ["G5", 1], ["A5", 1], ["G5", 4]], celesta, { v: .08 });
  for (let i = 0; i < 12; i++) { const t = 44 + i / 1.15; at(t, (A, w) => { kick(A, w); }); at(t + .19, (A, w) => kick(A, w)); }
  at(49.4, (A, w) => { for (let i = 0; i < 12; i++) celesta(A, w + i * .05, hz("C6") * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 28][i] / 12), .3, { v: .05 }); });
  padChord(50.3, 4.5, "C3+G3+E4+G4+C5", .035);
  line(50.6, .6, [["E5", 1], ["D5", 1], ["C5", 2], ["G5", 3]], celesta, { v: .1 });

  // 7. the cake: candles light, then the birthday tune (traditional, public domain melody)
  CANDLE_T.forEach((t, i) => at(55 + t, (A, w) => { noise(A, w, .12, .07, "bandpass", 2500, 600, 1); celesta(A, w + .05, hz(["C6", "E6", "G6", "B6", "C7"][i]), .3, { v: .07 }); }));
  const B = SONG_BEAT, s0 = 55 + SONG_T;
  line(s0, B, [
    ["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2],
    ["G4", .75], ["G4", .25], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
    ["G4", .75], ["G4", .25], ["G5", 1], ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 2],
    ["F5", .75], ["F5", .25], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 3],
  ], lead, { v: .075 });
  const chords = [[1, "C"], [4, "G"], [7, "G"], [10, "C"], [13, "C"], [16, "F"], [19, "C"], [22, "G"], [23, "C"]];
  const CH = { C: ["C3", "E4+G4"], G: ["G2", "D4+B3"], F: ["F2", "A3+C4"] };
  chords.forEach(([b, ch], i) => {
    const next = i < chords.length - 1 ? chords[i + 1][0] : 26;
    at(s0 + b * B, (A, w) => bass(A, w, hz(CH[ch][0]), B, { v: .16 }));
    for (let k = b + 1; k < next; k++) CH[ch][1].split("+").forEach(n => at(s0 + k * B, (A, w) => pizz(A, w, hz(n), .1, { v: .07 })));
  });
  for (let i = 0; i < 26; i++) at(s0 + i * B, (A, w) => jingle(A, w));
  padChord(s0 + 23 * B, 2.2, "C3+G3+E4+C5", .03);
  at(55 + BLOW_T, (A, w) => noise(A, w, .55, .2, "bandpass", 900, 300, .6));
  at(55 + BLOW_T + .25, (A, w) => { pop(A, w, .14); pop(A, w + .12, .1); pop(A, w + .3, .12); });
  line(55 + BLOW_T + .3, .1, [["C5", 1], ["E5", 1], ["G5", 1], ["C6", 1], ["E6", 1], ["G6", 1], ["C7", 4]], celesta, { v: .08 });
  padChord(55 + BLOW_T + .3, 2.6, "C3+G3+E4+G4+C5+E5", .03);

  // 8. signature: a soft ending
  padChord(73.2, 6, "F3+A3+C4+E4", .028);
  line(73.4, .5, [["A5", 1], ["G5", 1], ["E5", 1], ["C5", 2], ["D5", 1], ["E5", 4]], celesta, { v: .08 });
  padChord(77.2, 2.6, "C3+G3+E4+C5", .03);
  at(77.3, (A, w) => bigBell(A, w));
  EVENTS.sort((a, b) => a.t - b.t);
})();
