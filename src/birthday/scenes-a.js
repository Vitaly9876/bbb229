// ---------- birthday film: helpers ----------
const FONT_D = '"Fredoka", "Trebuchet MS", sans-serif', FONT_H = '"Caveat", "Segoe Print", cursive', FONT_B = '"Nunito", "Segoe UI", sans-serif';
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`; };
function vGrad(c, stops, y0 = 0, y1 = H) { // stops: [[pos, color], ...]
  const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([p, col]) => g.addColorStop(p, col)); return g;
}
function text(c, s, x, y, o = {}) {
  c.save();
  c.font = `${o.weight || 700} ${o.size || 40}px ${o.font || FONT_D}`;
  c.textAlign = o.align || "center"; c.textBaseline = "middle";
  if (o.spacing) c.letterSpacing = o.spacing + "px";
  c.globalAlpha = o.alpha ?? 1;
  if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = o.blur || 30; }
  if (o.stroke) { c.lineWidth = o.lw || 8; c.strokeStyle = o.stroke; c.lineJoin = "round"; c.strokeText(s, x, y); }
  c.fillStyle = o.fill || "#fff"; c.fillText(s, x, y);
  c.restore();
}
// handwriting-style reveal: wipe the text in from the left
function handText(c, s, x, y, k, o = {}) {
  if (k <= 0) return;
  c.save();
  c.font = `${o.weight || 700} ${o.size || 60}px ${FONT_H}`;
  const w = c.measureText(s).width, left = (o.align === "left") ? x : x - w / 2;
  c.beginPath(); c.rect(left - 20, y - (o.size || 60), (w + 40) * clamp(k), (o.size || 60) * 2); c.clip();
  text(c, s, x, y, Object.assign({ font: FONT_H }, o));
  // the pen tip
  if (k < 1) glow(c, left + w * k, y + 8, 22, "rgba(255,230,160,.9)");
  c.restore();
}
function heartPath(c, x, y, s) { // s ≈ half width
  c.beginPath();
  c.moveTo(x, y + s * .95);
  c.bezierCurveTo(x - s * 1.25, y + s * .15, x - s * 1.05, y - s * .95, x, y - s * .38);
  c.bezierCurveTo(x + s * 1.05, y - s * .95, x + s * 1.25, y + s * .15, x, y + s * .95);
  c.closePath();
}
const STAR_FIELD = (() => { const r = rng(77); return Array.from({ length: 320 }, () => ({ x: r() * W, y: r() * H * .78, s: .4 + r() * 1.8, p: r() * TAU, f: .6 + r() * 2 })); })();
function starField(c, t, alpha = 1) {
  c.fillStyle = "#fff";
  for (const s of STAR_FIELD) {
    c.globalAlpha = alpha * (.35 + .65 * (.5 + .5 * Math.sin(t * s.f + s.p)));
    c.beginPath(); c.arc(s.x, s.y, s.s, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
}
function hills(c, layers, k) { // layers: [{y, amp, freq, seed, night, day}]
  layers.forEach(L => {
    c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) c.lineTo(x, L.y + Math.sin(x * L.freq + L.seed) * L.amp + Math.sin(x * L.freq * 2.7 + L.seed * 3) * L.amp * .35);
    c.lineTo(W, H); c.closePath(); c.fillStyle = mix(L.night, L.day, k); c.fill();
  });
}

// ---------- 1. film leader countdown ----------
function drawLeader(c, lt) {
  const n = Math.min(2, Math.floor(lt / 1.0667)), f = (lt % 1.0667) / 1.0667;
  const fr = Math.floor(lt * 24), r = rng(fr + 3);
  const base = 150 + r() * 14;
  c.fillStyle = `rgb(${base},${base - 6},${base - 16})`; c.fillRect(0, 0, W, H);
  // sweep
  c.fillStyle = "rgba(40,34,28,.35)";
  c.beginPath(); c.moveTo(640, 360); c.arc(640, 360, 900, -Math.PI / 2, -Math.PI / 2 + f * TAU); c.closePath(); c.fill();
  c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 5;
  c.beginPath(); c.arc(640, 360, 250, 0, TAU); c.stroke();
  c.beginPath(); c.arc(640, 360, 214, 0, TAU); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.moveTo(0, 360); c.lineTo(W, 360); c.moveTo(640, 0); c.lineTo(640, H); c.stroke();
  text(c, String(3 - n), 640, 374, { size: 300, weight: 600, fill: "#2a241e" });
  // scratches + dust
  c.strokeStyle = "rgba(30,25,20,.5)"; c.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) { const x = r() * W; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + r() * 6 - 3, H); c.stroke(); }
  c.fillStyle = "rgba(20,15,10,.6)"; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(r() * W, r() * H, r() * 3 + .5, 0, TAU); c.fill(); }
  if (lt > 3.0) { c.fillStyle = `rgba(255,255,255,${seg(lt, 3.0, 3.2)})`; c.fillRect(0, 0, W, H); }
}

// ---------- 2. title ----------
const BOKEH = (() => { const r = rng(5); return Array.from({ length: 40 }, () => ({ x: r() * W, y: r() * H, r: 20 + r() * 70, v: 6 + r() * 16, c: ["255,196,90", "255,120,150", "160,140,255", "255,255,255"][Math.floor(r() * 4)], a: .05 + r() * .12 })); })();
function bokeh(c, t) {
  for (const b of BOKEH) {
    const y = ((b.y - t * b.v) % (H + 200) + H + 200) % (H + 200) - 100;
    c.fillStyle = `rgba(${b.c},${b.a})`; c.beginPath(); c.arc(b.x + Math.sin(t * .3 + b.r) * 12, y, b.r, 0, TAU); c.fill();
  }
}
function drawTitleCard(c, lt) {
  const g = c.createRadialGradient(640, 380, 40, 640, 380, 900);
  g.addColorStop(0, "#3a2a72"); g.addColorStop(.6, "#1a1440"); g.addColorStop(1, "#0b0920");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  bokeh(c, lt);
  text(c, "29 NOVEMBER", 640, 200, { size: 30, weight: 600, spacing: 10, fill: "#ffd8a0", alpha: seg(lt, .3, 1.0) });
  handText(c, "a little film for", 640, 292, seg(lt, .8, 1.9), { size: 66, fill: "#f3ecff" });
  const k = easeOutBack(seg(lt, 1.7, 2.5));
  if (k > 0) {
    c.save(); c.translate(640, 455); c.scale(k, k);
    const gg = c.createLinearGradient(0, -100, 0, 90); gg.addColorStop(0, "#fff2c4"); gg.addColorStop(.55, "#ffc44d"); gg.addColorStop(1, "#ff8a4c");
    text(c, "Luka", 0, 0, { size: 210, weight: 700, fill: gg, glow: "rgba(255,190,80,.7)", blur: 50 });
    c.restore();
  }
  // sparkles orbiting the name
  for (let i = 0; i < 14; i++) {
    const a = lt * .8 + i * TAU / 14, rr = 300 + Math.sin(lt * 2 + i) * 20, al = seg(lt, 2.2, 3) * (.5 + .5 * Math.sin(lt * 4 + i * 1.7));
    c.globalAlpha = al; star5(c, 640 + Math.cos(a) * rr, 455 + Math.sin(a) * rr * .38, 8, a, .4); c.fillStyle = "#ffe08a"; c.fill();
  }
  c.globalAlpha = 1;
}

// ---------- 3. his name in the stars ----------
const LETTERS = {
  L: [[[0, 0], [0, 100], [60, 100]]],
  U: [[[0, 0], [0, 65], [10, 89], [30, 100], [50, 89], [60, 65], [60, 0]]],
  K: [[[0, 0], [0, 100]], [[62, 0], [0, 60]], [[20, 46], [62, 100]]],
  A: [[[0, 100], [30, 0], [60, 100]], [[14, 56], [46, 56]]],
};
const CONST = (() => { // flattened segments with timing
  const segs = [], S = 2.3, x0 = 640 - (3 * 92 + 60) * S / 2, y0 = 150;
  "LUKA".split("").forEach((ch, li) => LETTERS[ch].forEach(stroke => {
    for (let i = 0; i < stroke.length - 1; i++) {
      const p = stroke[i], q = stroke[i + 1];
      segs.push({ a: [x0 + (li * 92 + p[0]) * S, y0 + p[1] * S], b: [x0 + (li * 92 + q[0]) * S, y0 + q[1] * S], first: i === 0 });
    }
  }));
  const t0 = .9, t1 = 6.4, d = (t1 - t0) / segs.length;
  segs.forEach((s, i) => { s.t0 = t0 + i * d; s.t1 = s.t0 + d * .95; });
  return segs;
})();
// local times at which a star lights (for the score's twinkles)
const CONST_TIMES = CONST.flatMap(s => s.first ? [s.t0, s.t1] : [s.t1]);
function nightSky(c, lt, dawn = 0) {
  const top = mix("#090c2a", "#5a76cc", dawn), mid = mix("#1c2160", "#f3a3ad", dawn), bot = mix("#3a3478", "#ffd79c", dawn);
  c.fillStyle = vGrad(c, [[0, top], [.62, mid], [1, bot]]); c.fillRect(0, 0, W, H);
  // milky way haze
  if (dawn < 1) { c.save(); c.globalAlpha = .18 * (1 - dawn); c.translate(640, 300); c.rotate(-.35);
    const mg = c.createRadialGradient(0, 0, 10, 0, 0, 700); mg.addColorStop(0, "#c8b8ff"); mg.addColorStop(1, "rgba(0,0,0,0)");
    c.scale(1, .22); c.fillStyle = mg; c.fillRect(-800, -800, 1600, 1600); c.restore(); }
  starField(c, lt, 1 - dawn);
}
const HILLS = [
  { y: 560, amp: 30, freq: .004, seed: 1, night: "#232453", day: "#8fb7d9" },
  { y: 610, amp: 26, freq: .006, seed: 4, night: "#191a40", day: "#6fa77d" },
  { y: 660, amp: 18, freq: .009, seed: 7, night: "#100f2c", day: "#4f8a5e" },
];
function homeOnHill(c, k, lt) { // a little house with a warm window: home
  const x = 1040, y = 616;
  c.fillStyle = mix("#100f2c", "#e8d3b0", k); c.fillRect(x, y - 46, 66, 46);
  c.beginPath(); c.moveTo(x - 8, y - 46); c.lineTo(x + 33, y - 78); c.lineTo(x + 74, y - 46); c.closePath(); c.fillStyle = mix("#0c0b22", "#c4554a", k); c.fill();
  glow(c, x + 33, y - 24, 60, `rgba(255,200,100,${.6 * (1 - k * .7)})`);
  c.fillStyle = "#ffd36b"; c.fillRect(x + 24, y - 34, 18, 18);
  // chimney smoke curl
  c.strokeStyle = `rgba(255,255,255,${.25 + .2 * k})`; c.lineWidth = 3; c.beginPath();
  for (let i = 0; i < 20; i++) c.lineTo(x + 52 + Math.sin(lt * 1.5 + i * .5) * 6 + i * 1.5, y - 66 - i * 5);
  c.stroke();
  c.fillStyle = mix("#0c0b22", "#7a4a3a", k); c.fillRect(x + 48, y - 74, 10, 18);
}
function drawStars(c, lt) {
  nightSky(c, lt, 0);
  drawConstellation(c, lt, 1);
  hills(c, HILLS, 0);
  homeOnHill(c, 0, lt);
  handText(c, "The whole sky knows your name.", 640, 455, seg(lt, 7.6, 9.4), { size: 50, fill: "#e9e4ff", alpha: 1 - seg(lt, 10.3, 11) });
}
function drawConstellation(c, lt, alpha) {
  if (alpha <= 0) return;
  c.save(); c.globalAlpha = alpha;
  // constellation lines then stars
  c.lineCap = "round";
  for (const s of CONST) {
    const k = seg(lt, s.t0, s.t1); if (k <= 0) continue;
    c.strokeStyle = "rgba(180,200,255,.55)"; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(s.a[0], s.a[1]); c.lineTo(lerp(s.a[0], s.b[0], k), lerp(s.a[1], s.b[1], k)); c.stroke();
  }
  const pulse = lt > 6.4 ? .5 + .5 * Math.sin((lt - 6.4) * 3) : 0;
  const pts = [];
  CONST.forEach(s => { if (s.first) pts.push([s.a, s.t0]); pts.push([s.b, s.t1]); });
  for (const [[x, y], t] of pts) {
    const k = seg(lt, t, t + .35); if (k <= 0) continue;
    const r = 4 + easeOutBack(k) * 3 + pulse * 2;
    glow(c, x, y, 26 + pulse * 14, "rgba(190,210,255,.8)", k * alpha); c.globalAlpha = alpha;
    c.fillStyle = "#fff"; star5(c, x, y, r * 2, lt * .3, .35); c.fill();
  }
  // shooting star
  if (lt > 7.0 && lt < 8.0) {
    const k = seg(lt, 7.0, 8.0), x = lerp(1250, 700, k), y = lerp(60, 330, k);
    const g = c.createLinearGradient(x, y, x + 220, y - 108); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.strokeStyle = g; c.lineWidth = 3.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 220, y - 108); c.stroke();
    glow(c, x, y, 20, "rgba(255,255,255,.9)", 1 - k * .5);
  }
  c.restore();
}

// ---------- 4. sunrise: wish 1, BE HAPPY ----------
const BALLOON_COLS = ["#ff5b6e", "#ffb340", "#4fc1e9", "#a07cf0", "#5fd38d", "#ff7fb8", "#ffcf3a"];
const BE_HAPPY = "BE HAPPY".split("").map((ch, i) => ({ ch, i })).filter(o => o.ch !== " ");
const BALLOON_T = BE_HAPPY.map((o, j) => 2.4 + j * .38); // local rise start times (also used by the score)
function balloon(c, x, y, r, col, ch, sway = 0, strLen = 150) {
  // string
  c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + r * 1.18);
  for (let i = 1; i <= 12; i++) c.lineTo(x + Math.sin(i * .9 + sway * 3) * 6 + sway * i * 2, y + r * 1.18 + i * strLen / 12);
  c.stroke();
  // body
  c.beginPath(); c.ellipse(x, y, r * .86, r, 0, 0, TAU);
  const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.1); g.addColorStop(0, "#fff"); g.addColorStop(.25, col); g.addColorStop(1, mix(col, "#000000", .35));
  c.fillStyle = g; c.fill();
  c.beginPath(); c.moveTo(x - 7, y + r * 1.12); c.lineTo(x + 7, y + r * 1.12); c.lineTo(x, y + r * .98); c.closePath(); c.fillStyle = mix(col, "#000000", .3); c.fill();
  c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.ellipse(x - r * .38, y - r * .45, r * .14, r * .26, -.5, 0, TAU); c.fill();
  if (ch) text(c, ch, x, y + 4, { size: r * 1.05, weight: 700, fill: "#fff", glow: "rgba(0,0,0,.25)", blur: 6 });
}
function bird(c, x, y, s, ph) {
  const f = Math.sin(ph) * .6;
  c.strokeStyle = "#2c2c48"; c.lineWidth = 2.5; c.beginPath();
  c.moveTo(x - s, y - s * f); c.quadraticCurveTo(x - s * .4, y - s * .4, x, y); c.quadraticCurveTo(x + s * .4, y - s * .4, x + s, y - s * f); c.stroke();
}
function drawSunrise(c, lt) {
  const dawn = easeInOut(seg(lt, 0, 4.5));
  nightSky(c, lt + 11, dawn);
  drawConstellation(c, lt + 11, 1 - seg(lt, .2, 2.6)); // his name fades as the day comes
  const sy = lerp(800, 480, easeOut(seg(lt, .4, 5.5)));
  glow(c, 640, sy, 420, `rgba(255,214,140,${.55 * dawn})`);
  c.beginPath(); c.arc(640, sy, 92, 0, TAU); c.fillStyle = "#fff1c9"; c.fill();
  glow(c, 640, sy, 140, "rgba(255,240,200,.6)");
  // sun rays
  c.save(); c.translate(640, sy); c.rotate(lt * .05); c.globalAlpha = .12 * dawn; c.fillStyle = "#fff3c0";
  for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-40, -760); c.lineTo(40, -760); c.closePath(); c.fill(); }
  c.restore();
  hills(c, HILLS, dawn);
  homeOnHill(c, dawn, lt);
  for (let i = 0; i < 5; i++) { const k = seg(lt, 4 + i * .3, 12); if (k > 0 && k < 1) bird(c, lerp(-60, 1340, k), 200 + i * 26 + Math.sin(lt + i) * 10, 12 - i, lt * 9 + i); }
  // the balloons rise, line up, then drift away together
  BE_HAPPY.forEach((o, j) => {
    const tx = 236 + o.i * 115, ty = 255 + (j % 2) * 26;
    const k = easeOut(seg(lt, BALLOON_T[j], BALLOON_T[j] + 2.6)), away = easeIn(seg(lt, 10.2 + j * .06, 12));
    const x = tx + Math.sin(lt * 1.3 + j) * 6, y = lerp(900, ty, k) + Math.sin(lt * 1.7 + j * 1.3) * 8 - away * 760;
    if (k > 0) balloon(c, x, y, 50, BALLOON_COLS[j % BALLOON_COLS.length], o.ch, Math.sin(lt * 1.3 + j) * .3);
  });
  text(c, "WISH 1", 640, 70, { size: 24, weight: 600, spacing: 8, fill: "#ffffff", alpha: seg(lt, 5, 6) * (1 - seg(lt, 10.4, 11.4)) });
}
