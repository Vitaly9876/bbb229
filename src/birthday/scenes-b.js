// ---------- 5. journey: wish 2, ENJOY YOUR LIFE ----------
const PAN = 1800;
const JL = {}; // pre-painted parallax layers
function cloud(g, x, y, s) {
  g.fillStyle = "rgba(255,255,255,.95)";
  [[0, 0, 40], [38, -16, 48], [84, 0, 38], [46, 12, 40], [-30, 10, 28]].forEach(([a, b, r]) => { g.beginPath(); g.arc(x + a * s, y + b * s, r * s, 0, TAU); g.fill(); });
  g.fillStyle = "rgba(170,200,235,.35)"; g.fillRect(x - 50 * s, y + 18 * s, 170 * s, 10 * s);
}
function buildJourney() {
  JL.mount = makeLayer(W + PAN * .35 + 40, H, (g, w) => {
    const r = rng(12);
    g.beginPath(); g.moveTo(0, 520);
    for (let x = 0; x <= w; x += 120) { g.lineTo(x + 60, 300 + r() * 120); g.lineTo(x + 120, 470 + r() * 50); }
    g.lineTo(w, H); g.lineTo(0, H); g.closePath(); g.fillStyle = "#8aa6d8"; g.fill();
  });
  JL.hills = makeLayer(W + PAN * .65 + 40, H, (g, w) => {
    g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= w; x += 16) g.lineTo(x, 500 + Math.sin(x * .004) * 40 + Math.sin(x * .011) * 16);
    g.lineTo(w, H); g.closePath(); g.fillStyle = "#79b87a"; g.fill();
    const r = rng(3);
    for (let i = 0; i < 40; i++) { const x = r() * w, y = 520 + Math.sin(x * .004) * 40 + r() * 30; g.fillStyle = "#4f9460"; g.beginPath(); g.arc(x, y, 14 + r() * 12, 0, TAU); g.fill(); }
  });
  JL.ground = makeLayer(W + PAN + 40, H, (g, w) => {
    // meadow
    g.fillStyle = vGrad(g, [[0, "#8fd17a"], [1, "#5aa35a"]], 590, H); g.fillRect(0, 590, w, H - 590);
    // river winding to the sea
    g.fillStyle = "#5cb7e8"; g.beginPath(); g.moveTo(0, 650);
    for (let x = 0; x <= 2200; x += 20) g.lineTo(x, 640 + Math.sin(x * .006) * 18);
    for (let x = 2200; x >= 0; x -= 20) g.lineTo(x, 672 + Math.sin(x * .006 + .4) * 16);
    g.closePath(); g.fill();
    // the sea at the end of the journey
    g.fillStyle = vGrad(g, [[0, "#68c3f0"], [1, "#2f86c8"]], 600, H); g.beginPath(); g.moveTo(2200, 600); g.quadraticCurveTo(2160, 660, 2200, H); g.lineTo(w, H); g.lineTo(w, 600); g.closePath(); g.fill();
    g.fillStyle = "#f3e2b0"; g.beginPath(); g.moveTo(2140, 600); g.quadraticCurveTo(2110, 660, 2160, H); g.lineTo(2210, H); g.quadraticCurveTo(2170, 660, 2200, 600); g.closePath(); g.fill();
    // forest
    const r = rng(8);
    for (let i = 0; i < 26; i++) { const x = 60 + i * 26 + r() * 12, h = 60 + r() * 50; g.fillStyle = "#3b7f4d"; g.beginPath(); g.moveTo(x, 610 - h); g.lineTo(x + 22, 612); g.lineTo(x - 22, 612); g.closePath(); g.fill(); g.fillStyle = "#6b4a2f"; g.fillRect(x - 3, 610, 6, 10); }
    // a little town
    const cols = ["#ffb35c", "#ff7b7b", "#7fc8ff", "#ffe07a", "#b79cff", "#8be0b0"];
    for (let i = 0; i < 9; i++) {
      const x = 1000 + i * 62, hh = 60 + (i * 37 % 50), y = 612;
      g.fillStyle = cols[i % 6]; g.fillRect(x, y - hh, 50, hh);
      g.fillStyle = "#c4554a"; g.beginPath(); g.moveTo(x - 6, y - hh); g.lineTo(x + 25, y - hh - 28); g.lineTo(x + 56, y - hh); g.closePath(); g.fill();
      g.fillStyle = "#fff8de"; for (let j = 0; j < Math.floor(hh / 26); j++) { g.fillRect(x + 9, y - hh + 10 + j * 26, 12, 12); g.fillRect(x + 29, y - hh + 10 + j * 26, 12, 12); }
    }
    // flower field
    for (let i = 0; i < 260; i++) { const x = 1600 + r() * 520, y = 690 + r() * 30; g.fillStyle = ["#ff6b8a", "#ffd23a", "#ffffff", "#b58cff"][i % 4]; g.beginPath(); g.arc(x, y, 3 + r() * 2.5, 0, TAU); g.fill(); }
    // lighthouse
    const lx = 2440;
    g.fillStyle = "#fff"; g.beginPath(); g.moveTo(lx - 26, 610); g.lineTo(lx - 16, 430); g.lineTo(lx + 16, 430); g.lineTo(lx + 26, 610); g.closePath(); g.fill();
    g.fillStyle = "#e2475e"; [[560, 590], [500, 530], [455, 470]].forEach(([a, b]) => { g.fillRect(lx - 30, b, 60, 22); });
    g.fillStyle = "#2c2c48"; g.fillRect(lx - 22, 408, 44, 24); g.fillStyle = "#ffe08a"; g.fillRect(lx - 16, 412, 32, 16);
    g.fillStyle = "#e2475e"; g.beginPath(); g.moveTo(lx - 26, 408); g.lineTo(lx, 384); g.lineTo(lx + 26, 408); g.closePath(); g.fill();
    g.fillStyle = "#7d7d93"; g.beginPath(); g.ellipse(lx, 612, 70, 16, 0, 0, TAU); g.fill();
  });
  // the banner, painted once and drawn in waving strips
  JL.banner = makeLayer(560, 76, (g, w, h) => {
    g.fillStyle = "#fff8ec"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#e2475e"; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    text(g, "ENJOY YOUR LIFE", w / 2, h / 2 + 3, { size: 46, weight: 700, fill: "#e2475e", spacing: 2 });
  });
}
function hotAirBalloon(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  // ropes + basket
  c.strokeStyle = "#5a3a22"; c.lineWidth = 2.5;
  [[-52, 62, -24, 132], [52, 62, 24, 132], [-18, 74, -10, 132], [18, 74, 10, 132]].forEach(([a, b, cc, d]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(cc, d); c.stroke(); });
  c.fillStyle = "#b07a45"; c.beginPath(); c.roundRect(-30, 130, 60, 40, 6); c.fill();
  c.strokeStyle = "#7a4f2a"; c.lineWidth = 2; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(-30, 130 + i * 10); c.lineTo(30, 130 + i * 10); c.stroke(); }
  // envelope with gores
  const cols = ["#e2475e", "#ffcf3a", "#2fb6c8", "#ffffff", "#e2475e", "#ffcf3a", "#2fb6c8"];
  c.save(); c.beginPath(); c.moveTo(-26, 80);
  c.bezierCurveTo(-110, 20, -100, -110, 0, -112); c.bezierCurveTo(100, -110, 110, 20, 26, 80); c.closePath(); c.clip();
  for (let i = 0; i < 7; i++) { c.fillStyle = cols[i]; c.beginPath(); c.ellipse(0, -16, 105 - i * 15, 100, 0, 0, TAU); c.fill(); }
  c.fillStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.ellipse(-40, -50, 22, 46, -.3, 0, TAU); c.fill();
  c.restore();
  // a little heart on the envelope
  heartPath(c, 0, -20, 20); c.fillStyle = "#fff"; c.fill();
  // burner flicker
  glow(c, 0, 92, 18 + Math.sin(t * 30) * 4, "rgba(255,170,60,.9)");
  c.restore();
}
function plane(c, x, y, t) {
  // rope to the banner
  c.strokeStyle = "#3a3a52"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 52, y + 6); c.lineTo(x - 110, y + 10); c.stroke();
  // banner strips
  const B = JL.banner, sw = 20;
  for (let i = 0; i < B.width; i += sw) {
    const dy = Math.sin(t * 7 - i * .02) * 6 * (i / B.width + .3);
    c.drawImage(B, i, 0, sw, B.height, x - 110 - B.width + i, y - 28 + dy, sw + 1, B.height);
  }
  // body
  c.fillStyle = "#ffcf3a"; c.beginPath(); c.ellipse(x, y, 56, 16, 0, 0, TAU); c.fill();
  c.fillStyle = "#e2475e"; c.beginPath(); c.moveTo(x - 50, y - 4); c.lineTo(x - 66, y - 30); c.lineTo(x - 40, y - 8); c.closePath(); c.fill();
  c.fillStyle = "#e2475e"; c.beginPath(); c.ellipse(x - 2, y + 4, 34, 8, .1, 0, TAU); c.fill();
  c.fillStyle = "#bfe6ff"; c.beginPath(); c.ellipse(x + 18, y - 10, 13, 9, 0, Math.PI, TAU); c.fill();
  c.fillStyle = "#3a3a52"; c.fillRect(x + 54, y - 3, 6, 6);
  c.fillStyle = "rgba(60,60,80,.35)"; c.beginPath(); c.ellipse(x + 60, y, 4, 22 * Math.abs(Math.sin(t * 40)) + 4, 0, 0, TAU); c.fill();
}
function drawJourney(c, lt) {
  if (!JL.ground) buildJourney();
  const p = easeInOut(seg(lt, 0, 13)) * PAN;
  c.fillStyle = vGrad(c, [[0, "#4fa7e6"], [.7, "#bfe6ff"], [1, "#e8f7ff"]]); c.fillRect(0, 0, W, H);
  glow(c, 1080, 120, 260, "rgba(255,240,190,.75)"); c.fillStyle = "#fff6d6"; c.beginPath(); c.arc(1080, 120, 54, 0, TAU); c.fill();
  [[200, 130, .9], [620, 90, 1.2], [980, 210, .8], [1400, 120, 1], [1800, 180, .9], [2200, 100, 1.1]].forEach(([x, y, s]) => cloud(c, x - p * .2, y, s));
  c.drawImage(JL.mount, -p * .35, 0);
  c.drawImage(JL.hills, -p * .65, 0);
  c.drawImage(JL.ground, -p, 0);
  // windmill + sailboat (moving parts)
  const wx = 1760 - p, wy = 610;
  c.fillStyle = "#f4ead6"; c.beginPath(); c.moveTo(wx - 22, wy); c.lineTo(wx - 14, wy - 110); c.lineTo(wx + 14, wy - 110); c.lineTo(wx + 22, wy); c.closePath(); c.fill();
  c.fillStyle = "#c4554a"; c.beginPath(); c.moveTo(wx - 18, wy - 108); c.lineTo(wx, wy - 132); c.lineTo(wx + 18, wy - 108); c.closePath(); c.fill();
  c.save(); c.translate(wx, wy - 112); c.rotate(lt * 1.6); c.fillStyle = "#fff";
  for (let i = 0; i < 4; i++) { c.rotate(TAU / 4); c.fillRect(-6, 6, 12, 70); }
  c.restore();
  const bx = 2620 - p + Math.sin(lt * .6) * 20, by = 640 + Math.sin(lt * 2) * 3;
  c.fillStyle = "#8a4b2f"; c.beginPath(); c.moveTo(bx - 40, by); c.lineTo(bx + 40, by); c.lineTo(bx + 28, by + 16); c.lineTo(bx - 28, by + 16); c.closePath(); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.moveTo(bx, by - 70); c.lineTo(bx + 34, by - 6); c.lineTo(bx, by - 6); c.closePath(); c.fill();
  c.fillStyle = "#e2475e"; c.beginPath(); c.moveTo(bx - 4, by - 60); c.lineTo(bx - 30, by - 6); c.lineTo(bx - 4, by - 6); c.closePath(); c.fill();
  // the hot-air balloon drifting along
  hotAirBalloon(c, 470 + Math.sin(lt * .4) * 40, 340 + Math.sin(lt * .9) * 16, 1.05, lt);
  // the banner plane crosses the sky
  const k = seg(lt, 1.6, 11.6);
  if (k > 0 && k < 1) plane(c, lerp(-80, 2000, k), 128 + Math.sin(lt * 1.4) * 8, lt);
  text(c, "WISH 2", 640, 44, { size: 24, weight: 700, spacing: 8, fill: "#1f3f6e", alpha: seg(lt, .6, 1.4) * (1 - seg(lt, 12, 13)) });
}

// ---------- 6. two hearts: wish 3, STAY LOVED ----------
const FLOATERS = (() => { const r = rng(31); return Array.from({ length: 34 }, () => ({ x: r() * W, y: r() * H, s: 6 + r() * 12, v: 20 + r() * 40, p: r() * TAU, c: ["#ff8fb1", "#ffd1dc", "#ffb36b", "#ffffff"][Math.floor(r() * 4)] })); })();
function drawHearts(c, lt) {
  c.fillStyle = vGrad(c, [[0, "#2a1f5c"], [.55, "#9c4b8c"], [1, "#ff9e7a"]]); c.fillRect(0, 0, W, H);
  starField(c, lt, .35);
  for (const f of FLOATERS) {
    const y = ((f.y - lt * f.v) % (H + 60) + H + 60) % (H + 60) - 30;
    c.globalAlpha = .35; heartPath(c, f.x + Math.sin(lt + f.p) * 14, y, f.s); c.fillStyle = f.c; c.fill();
  }
  c.globalAlpha = 1;
  const beat = t => { const ph = (t * 1.15) % 1; return Math.exp(-ph * 9) + .6 * Math.exp(-Math.abs(ph - .22) * 14) * (ph > .18 ? 1 : 0); };
  const merge = 5.4;
  if (lt < merge) {
    const toC = easeInOut(seg(lt, 3.2, merge));
    const lx = lerp(lerp(-160, 450, easeOut(seg(lt, 0, 2.6))), 640, toC), rx = lerp(lerp(1440, 830, easeOut(seg(lt, .4, 3))), 640, toC);
    const y = 330 + Math.sin(lt * 1.4) * 10, s = 70 * (1 + beat(lt) * .08);
    [[lx, "#e2475e", "Dad", 0], [rx, "#ff8fb1", "Anna", 1.3]].forEach(([x, col, name, ph]) => {
      glow(c, x, y, 150, "rgba(255,140,170,.35)");
      heartPath(c, x, y + Math.sin(lt * 1.4 + ph) * 6, s);
      const g = c.createLinearGradient(x - s, y - s, x + s, y + s); g.addColorStop(0, "#ffffff"); g.addColorStop(.18, col); g.addColorStop(1, mix(col, "#5a0a2a", .35));
      c.fillStyle = g; c.fill();
      text(c, name, x, y + 120, { font: FONT_H, size: 52, fill: "#fff", alpha: 1 - seg(lt, 3.2, 4.2) });
    });
  } else {
    const k = easeOutBack(seg(lt, merge, merge + .7)), s = 150 * k * (1 + beat(lt) * .07);
    if (lt < merge + .5) glow(c, 640, 330, 600, `rgba(255,255,255,${.9 * (1 - seg(lt, merge, merge + .5))})`);
    glow(c, 640, 330, 380, "rgba(255,150,180,.5)");
    heartPath(c, 640, 330, s);
    const g = c.createLinearGradient(500, 180, 780, 480); g.addColorStop(0, "#ff9ab8"); g.addColorStop(.5, "#e2475e"); g.addColorStop(1, "#b02050");
    c.fillStyle = g; c.fill();
    c.fillStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.ellipse(640 - s * .5, 330 - s * .38, s * .16, s * .26, -.6, 0, TAU); c.fill();
    text(c, "Luka", 640, 318, { size: 70 * k, weight: 700, fill: "#fff", alpha: seg(lt, merge + .4, merge + 1) });
    // ring of little hearts
    for (let i = 0; i < 12; i++) {
      const a = lt * .6 + i * TAU / 12, al = seg(lt, merge + .6, merge + 1.6);
      c.globalAlpha = al; heartPath(c, 640 + Math.cos(a) * 250, 330 + Math.sin(a) * 200, 10); c.fillStyle = i % 2 ? "#ffd1dc" : "#ffc35a"; c.fill();
    }
    c.globalAlpha = 1;
    handText(c, "Stay loved.", 640, 600, seg(lt, merge + 1.2, merge + 2.6), { size: 84, fill: "#fff" });
  }
  text(c, "WISH 3", 640, 64, { size: 24, weight: 600, spacing: 8, fill: "#ffffff", alpha: seg(lt, .6, 1.4) * (1 - seg(lt, 10, 11)) });
}

// ---------- 7. the cake ----------
const CANDLES = [-84, -42, 0, 42, 84];
const CANDLE_T = CANDLES.map((_, i) => .6 + i * .45); // local light-up times
const SONG_T = 3.0, SONG_BEAT = .46, BLOW_T = 15.3, LUKA_T = SONG_T + 12 * SONG_BEAT; // the name lands on the third line of the tune
const CONFETTI = (() => { const r = rng(55); return Array.from({ length: 170 }, () => ({ a: -Math.PI / 2 + (r() - .5) * 2.4, v: 380 + r() * 520, s: 5 + r() * 6, rot: r() * TAU, w: 3 + r() * 9, c: ["#ff5b6e", "#ffcf3a", "#4fc1e9", "#a07cf0", "#5fd38d", "#ff7fb8"][Math.floor(r() * 6)] })); })();
function drawCake(c, lt) {
  const lit = CANDLE_T.filter(t => lt > t).length, out = lt > BLOW_T + .15;
  const bright = out ? lerp(1, .82, seg(lt, BLOW_T, BLOW_T + .4)) : lerp(.35, 1, seg(lt, .4, 3));
  const z = 1 + .06 * easeInOut(seg(lt, SONG_T, BLOW_T));
  c.save(); c.translate(640, 420); c.scale(z, z); c.translate(-640, -420);
  // wall
  c.fillStyle = vGrad(c, [[0, "#fbe3ef"], [1, "#f1cfe0"]]); c.fillRect(0, 0, W, 600);
  c.fillStyle = "rgba(255,255,255,.35)"; for (let x = 0; x < W; x += 64) c.fillRect(x, 0, 28, 600);
  // corner balloons
  [[90, 300, "#4fc1e9"], [180, 250, "#ffcf3a"], [1110, 260, "#ff7fb8"], [1200, 310, "#a07cf0"]].forEach(([x, y, col], i) => balloon(c, x + Math.sin(lt + i) * 6, y + Math.sin(lt * 1.3 + i) * 8, 52, col, "", Math.sin(lt + i) * .2, 260));
  // bunting: HAPPY BIRTHDAY, flags drop in one by one during the song
  const flags = "HAPPY BIRTHDAY".split("");
  c.strokeStyle = "#7a5a8a"; c.lineWidth = 3; c.beginPath(); c.moveTo(20, 26); c.quadraticCurveTo(640, 130, 1260, 26); c.stroke();
  flags.forEach((ch, i) => {
    if (ch === " ") return;
    const u = (i + .5) / flags.length, x = lerp(80, 1200, u), y0 = (1 - u) * (1 - u) * 26 + 2 * (1 - u) * u * 130 + u * u * 26;
    const k = seg(lt, SONG_T + .2 + i * .22, SONG_T + .9 + i * .22); if (k <= 0) return;
    const y = y0 - (1 - bounce(k)) * 160, sw = Math.sin(lt * 2 + i) * .05;
    c.save(); c.translate(x, y); c.rotate(sw);
    c.beginPath(); c.moveTo(-32, 0); c.lineTo(32, 0); c.lineTo(0, 66); c.closePath(); c.fillStyle = BALLOON_COLS[i % BALLOON_COLS.length]; c.fill();
    text(c, ch, 0, 22, { size: 31, weight: 700, fill: "#fff" });
    c.restore();
  });
  // table + cloth
  c.fillStyle = "#cfe6ff"; c.fillRect(0, 590, W, H - 590);
  c.fillStyle = "rgba(255,255,255,.7)"; for (let x = 20; x < W; x += 60) for (let y = 620; y < H; y += 50) { c.beginPath(); c.arc(x + ((y / 50) % 2) * 30, y, 6, 0, TAU); c.fill(); }
  c.fillStyle = "#b8d6f5"; c.fillRect(0, 586, W, 10);
  // cake (a touch smaller, so the flames clear the bunting)
  c.save(); c.translate(640, 594); c.scale(.9, .9); c.translate(-640, -594);
  c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(640, 594, 270, 26, 0, 0, TAU); c.fill(); c.fillStyle = "#dfe9f5"; c.beginPath(); c.ellipse(640, 598, 250, 18, 0, 0, TAU); c.fill();
  const tier = (cx, top, w, h, body, drip, seed) => {
    c.fillStyle = body; c.beginPath(); c.roundRect(cx - w / 2, top, w, h, 12); c.fill();
    c.fillStyle = "rgba(0,0,0,.06)"; c.fillRect(cx - w / 2, top + h - 14, w, 14);
    c.fillStyle = drip; c.beginPath(); c.moveTo(cx - w / 2, top + 12);
    const r = rng(seed);
    for (let x = -w / 2; x <= w / 2; x += 22) { const d = 14 + r() * 22; c.lineTo(cx + x, top + 10); c.quadraticCurveTo(cx + x + 5, top + d + 10, cx + x + 11, top + d); c.quadraticCurveTo(cx + x + 17, top + d + 10, cx + x + 22, top + 10); }
    c.lineTo(cx + w / 2, top); c.lineTo(cx - w / 2, top); c.closePath(); c.fill();
    c.beginPath(); c.roundRect(cx - w / 2, top - 4, w, 18, 9); c.fill();
    for (let i = 0; i < w / 9; i++) { c.save(); c.translate(cx - w / 2 + 12 + r() * (w - 24), top + 34 + r() * (h - 52)); c.rotate(r() * TAU); c.fillStyle = BALLOON_COLS[i % 7]; c.fillRect(-4, -1.5, 8, 3); c.restore(); }
  };
  tier(640, 470, 430, 120, "#ff9fb8", "#ffffff", 1);
  tier(640, 372, 330, 104, "#fff1d6", "#ff9fb8", 2);
  tier(640, 290, 230, 88, "#a8e6cf", "#ffffff", 3);
  // his name piped in icing on the bottom tier, on the third line of the tune
  handText(c, "Luka", 640, 540, seg(lt, LUKA_T, LUKA_T + 1.1), { size: 92, fill: "#ffffff", stroke: "#e2475e", lw: 7 });
  // candles + flames
  CANDLES.forEach((dx, i) => {
    const x = 640 + dx, top = 226;
    c.fillStyle = "#fff"; c.fillRect(x - 7, top, 14, 66);
    c.save(); c.beginPath(); c.rect(x - 7, top, 14, 66); c.clip(); c.strokeStyle = BALLOON_COLS[i]; c.lineWidth = 5;
    for (let j = -2; j < 8; j++) { c.beginPath(); c.moveTo(x - 10, top + j * 12); c.lineTo(x + 10, top + j * 12 + 10); c.stroke(); }
    c.restore();
    c.strokeStyle = "#3a2a2a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, top); c.lineTo(x, top - 9); c.stroke();
    const on = lt > CANDLE_T[i] && !out;
    const blowing = lt > BLOW_T && lt < BLOW_T + .15;
    if (on || blowing) {
      const f = Math.sin(lt * 23 + i * 2) * .12 + Math.sin(lt * 9 + i) * .08, kk = easeOutBack(seg(lt, CANDLE_T[i], CANDLE_T[i] + .3)) * (blowing ? 1 - seg(lt, BLOW_T, BLOW_T + .15) : 1);
      const lean = blowing ? -.6 : f;
      c.save(); c.globalCompositeOperation = "lighter"; glow(c, x, top - 26, 64 * kk, "rgba(255,190,90,.32)"); c.restore();
      c.save(); c.translate(x, top - 8); c.rotate(lean); c.scale(kk, kk * (1 + f * .3));
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-11, -8, -8, -26, 0, -40); c.bezierCurveTo(8, -26, 11, -8, 0, 0); c.fillStyle = "#ffb43a"; c.fill();
      c.beginPath(); c.moveTo(0, -2); c.bezierCurveTo(-5, -8, -4, -18, 0, -26); c.bezierCurveTo(4, -18, 5, -8, 0, -2); c.fillStyle = "#fff4c8"; c.fill();
      c.restore();
    }
    if (out) { // smoke curls
      const k = seg(lt, BLOW_T + .15, BLOW_T + 2.6);
      if (k < 1) { c.strokeStyle = `rgba(120,110,130,${.5 * (1 - k)})`; c.lineWidth = 3; c.beginPath();
        for (let j = 0; j < 16; j++) c.lineTo(x + Math.sin(j * .7 + lt * 3 + i) * 6 * (j / 16) * 3, top - 10 - j * 7 * (.4 + k)); c.stroke(); }
    }
  });
  c.restore();
  // dim room until the candles are lit
  if (bright < 1) {
    c.fillStyle = `rgba(30,15,50,${(1 - bright) * .85})`; c.fillRect(0, 0, W, H);
    c.save(); c.globalCompositeOperation = "lighter"; // candlelight adds light to the dark room
    CANDLES.forEach((dx, i) => { if (lt > CANDLE_T[i] && !out) glow(c, 640 + dx * .9, 210, 170, `rgba(255,170,70,${.28 * (1 - bright)})`); });
    c.restore();
  }
  c.restore();
  handText(c, "Make a wish…", 640, 668, seg(lt, 14.0, 15.0), { size: 56, fill: "#7a3b6e", alpha: 1 - seg(lt, 15.6, 16.2) });
  // confetti after the candles go out
  const ct = lt - (BLOW_T + .2);
  if (ct > 0) for (const p of CONFETTI) {
    const x = 640 + Math.cos(p.a) * p.v * ct * .9 + Math.sin(ct * 5 + p.rot) * 20, y = 260 + Math.sin(p.a) * p.v * ct + 420 * ct * ct;
    if (y > H + 20) continue;
    c.save(); c.translate(x, y); c.rotate(p.rot + ct * 8); c.scale(1, Math.cos(ct * 10 + p.rot)); c.fillStyle = p.c; c.fillRect(-p.w / 2, -p.s / 2, p.w, p.s); c.restore();
  }
}

// ---------- 8. signature ----------
function drawSignature(c, lt) {
  const g = c.createRadialGradient(640, 360, 30, 640, 360, 820); g.addColorStop(0, "#3b2450"); g.addColorStop(1, "#120b22");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  starField(c, lt + 40, .6);
  // a heart drawn in one line
  const hk = easeInOut(seg(lt, .2, 1.4));
  if (hk > 0) {
    c.save(); heartPath(c, 640, 170, 46); c.strokeStyle = "#ff6f86"; c.lineWidth = 5; c.setLineDash([400 * hk, 400]); c.stroke(); c.restore();
    if (hk >= 1) { heartPath(c, 640, 170, 46); c.fillStyle = `rgba(255,111,134,${seg(lt, 1.4, 1.9)})`; c.fill(); }
  }
  handText(c, "With heartfelt wishes,", 640, 320, seg(lt, .9, 2.4), { size: 64, fill: "#f3ecff" });
  handText(c, "Dad & Anna", 640, 432, seg(lt, 2.4, 3.8), { size: 112, fill: "#ffc35a", glow: "rgba(255,195,90,.45)", blur: 24 });
  text(c, "29 NOVEMBER 2026", 640, 548, { size: 22, weight: 700, font: FONT_B, spacing: 8, fill: "#c9bfe8", alpha: seg(lt, 4.0, 4.8) });
  if (lt > 6.0) { c.fillStyle = `rgba(8,5,18,${seg(lt, 6.0, 7)})`; c.fillRect(0, 0, W, H); }
}

// ---------- timeline ----------
const SCENES = [
  { name: "Countdown", t0: 0, t1: 3.2, draw: drawLeader, fade: [0, 0] },
  { name: "Title", t0: 3.2, t1: 8, draw: drawTitleCard, fade: [0, 1] },
  { name: "Stars", t0: 8, t1: 19, draw: drawStars, fade: [1, 0] },
  { name: "Be happy", t0: 19, t1: 31, draw: drawSunrise, fade: [0, 1] },
  { name: "Enjoy your life", t0: 31, t1: 44, draw: drawJourney, fade: [1, 1] },
  { name: "Stay loved", t0: 44, t1: 55, draw: drawHearts, fade: [1, 1] },
  { name: "Cake", t0: 55, t1: 73, draw: drawCake, fade: [1, 1] },
  { name: "From Dad & Anna", t0: 73, t1: 80, draw: drawSignature, fade: [1, 0] },
];
function sceneAt(t) { return SCENES.find(s => t < s.t1) || SCENES[SCENES.length - 1]; }
function render(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  const s = sceneAt(t), lt = t - s.t0, len = s.t1 - s.t0;
  ctx.save(); ctx.clearRect(0, 0, W, H); s.draw(ctx, lt, t); ctx.restore();
  const f = Math.max(s.fade[0] ? 1 - seg(lt, 0, .45) : 0, s.fade[1] ? seg(lt, len - .4, len) : 0);
  if (f > 0) { ctx.fillStyle = `rgba(8,5,18,${f})`; ctx.fillRect(0, 0, W, H); }
  const vg = ctx.createRadialGradient(640, 360, 320, 640, 360, 820);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(10,0,20,.3)");
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}
