"use strict";
// ---------- core helpers ----------
const W = 1280, H = 720, DURATION = window.FILM_DURATION || 60;
const cv = document.getElementById("film");
const ctx = cv.getContext("2d");
const TAU = Math.PI * 2;
const INK = "#2a1d18";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const easeInOut = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const easeOut = k => 1 - Math.pow(1 - k, 3);
const easeIn = k => k * k * k;
const easeOutBack = k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const bounce = k => { // 0..1 bouncy settle
  const n = 7.5625, d = 2.75;
  if (k < 1 / d) return n * k * k;
  if (k < 2 / d) return n * (k -= 1.5 / d) * k + .75;
  if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + .9375;
  return n * (k -= 2.625 / d) * k + .984375;
};
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
// keyframe track: [[t, v], ...] with optional easing per segment
function track(keys, t, ease = easeInOut) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1, e] = keys[i];
      const k = (e || ease)((t - t0) / (t1 - t0));
      return lerp(v0, v1, k);
    }
  }
  return keys[keys.length - 1][1];
}

function blob(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); }
function fillStroke(c, fill, lw = 3, stroke = INK) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = "round"; c.lineCap = "round"; c.stroke(); }
}
// a thick limb segment with outline
function limb(c, x1, y1, x2, y2, w, color) {
  c.lineCap = "round";
  c.strokeStyle = INK; c.lineWidth = w + 5;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  c.strokeStyle = color; c.lineWidth = w;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
// two-segment limb from absolute angles (0 = straight down, + = forward)
function joint(x, y, len, a) { return [x + Math.sin(a) * len, y + Math.cos(a) * len]; }
function star5(c, x, y, r, rot = 0, inner = .45) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * inner : r, a = rot - Math.PI / 2 + i * Math.PI / 5;
    c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.closePath();
}
function glow(c, x, y, r, color, alpha = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)");
  c.globalAlpha = alpha; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1;
}
function makeLayer(w, h, draw) {
  const l = document.createElement("canvas"); l.width = w; l.height = h;
  draw(l.getContext("2d"), w, h); return l;
}

// ---------- falling snow (pure function of time) ----------
const SNOW = (() => { const r = rng(7); return Array.from({ length: 230 }, () => ({
  x: r() * W, y: r() * H, z: .35 + r() * .9, ph: r() * TAU, sw: 10 + r() * 30 })); })();
function drawSnow(c, t, wind = 18, density = 1, fall = 1) {
  c.fillStyle = "#fff";
  const n = Math.floor(SNOW.length * density);
  for (let i = 0; i < n; i++) {
    const f = SNOW[i];
    const y = ((f.y + t * (38 + 55 * f.z) * fall) % (H + 20) + H + 20) % (H + 20) - 10;
    const x = ((f.x + t * wind * f.z + Math.sin(t * .9 + f.ph) * f.sw) % (W + 20) + W + 20) % (W + 20) - 10;
    c.globalAlpha = .45 + .55 * f.z;
    c.beginPath(); c.arc(x, y, 1.1 + f.z * 2.4, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
}

// ---------- speech bubble & captions ----------
function bubble(c, x, y, text, sub, k, tailX, tailY, size = 30) {
  if (k <= 0) return;
  const s = easeOutBack(clamp(k));
  c.save(); c.translate(x, y); c.scale(s, s);
  c.font = `${size}px "Rubik Mono One", "Arial Black", sans-serif`;
  const tw = c.measureText(text).width;
  c.font = `700 ${Math.round(size * .62)}px "PT Sans", sans-serif`;
  const sw = sub ? c.measureText(sub).width : 0;
  const bw = Math.max(tw, sw) + 56, bh = sub ? size * 2.5 : size * 1.8;
  c.beginPath();
  c.moveTo(-bw * .12, bh / 2 - 6);
  c.lineTo((tailX - x) / s, (tailY - y) / s);
  c.lineTo(bw * .08, bh / 2 - 6);
  c.fillStyle = "#fff"; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.roundRect(-bw / 2, -bh / 2, bw, bh, bh / 2.2);
  fillStroke(c, "#fff", 4);
  c.beginPath(); c.moveTo(-bw * .12 + 3, bh / 2 - 4); c.lineTo(bw * .08 - 3, bh / 2 - 4);
  c.strokeStyle = "#fff"; c.lineWidth = 6; c.stroke();
  c.fillStyle = INK; c.textAlign = "center"; c.textBaseline = "middle";
  c.font = `${size}px "Rubik Mono One", "Arial Black", sans-serif`;
  c.fillText(text, 0, sub ? -size * .42 : 2);
  if (sub) { c.fillStyle = "#6a5a50"; c.font = `700 ${Math.round(size * .62)}px "PT Sans", sans-serif`; c.fillText(sub, 0, size * .62); }
  c.restore();
}
// cartoon impact star burst ("БАХ!")
function impact(c, x, y, r, k, word) {
  if (k <= 0 || k >= 1) return;
  const s = easeOutBack(clamp(k * 3)) * (1 - easeIn(seg(k, .7, 1)));
  c.save(); c.translate(x, y); c.rotate(-.12); c.scale(s, s);
  c.beginPath();
  for (let i = 0; i < 24; i++) { const rr = i % 2 ? r * .62 : r, a = i * Math.PI / 12; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * .8); }
  c.closePath(); fillStroke(c, "#ffd23a", 4);
  c.beginPath();
  for (let i = 0; i < 24; i++) { const rr = i % 2 ? r * .42 : r * .66, a = i * Math.PI / 12 + .1; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * .8); }
  c.closePath(); c.fillStyle = "#ff7a2a"; c.fill();
  c.fillStyle = "#fff"; c.strokeStyle = INK; c.lineWidth = 5; c.textAlign = "center"; c.textBaseline = "middle";
  c.font = `${Math.round(r * .42)}px "Rubik Mono One", "Arial Black", sans-serif`;
  c.strokeText(word, 0, 2); c.fillText(word, 0, 2);
  c.restore();
}
// speed lines behind a moving thing
function speedLines(c, x, y, dir, len, n, t, color = "rgba(255,255,255,.8)") {
  c.strokeStyle = color; c.lineWidth = 3; c.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const oy = (i - (n - 1) / 2) * 14, j = (Math.sin(t * 40 + i * 2.1) * .5 + .5);
    const l = len * (.5 + .5 * j);
    c.beginPath(); c.moveTo(x - dir * 20, y + oy); c.lineTo(x - dir * (20 + l), y + oy); c.stroke();
  }
}
// little dust/snow puffs
function puffs(c, x, y, k, n = 6, spread = 60, size = 18, seed = 1) {
  if (k <= 0 || k >= 1) return;
  const r = rng(seed);
  c.fillStyle = "#fff";
  for (let i = 0; i < n; i++) {
    const a = Math.PI + r() * Math.PI, d = spread * easeOut(k) * (.6 + r() * .6);
    c.globalAlpha = (1 - k) * .95;
    c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * .5, size * (.6 + r() * .5) * (1 - k * .4), 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
}
