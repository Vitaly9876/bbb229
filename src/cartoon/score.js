// ---------- the cartoon's score ----------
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
