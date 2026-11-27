// ---------- props & sets ----------
const NIGHT = ["#0e1840", "#23346f", "#3d4f93", "#6c76b4"];

function paintSky(g, w, h, seed = 3) {
  const gr = g.createLinearGradient(0, 0, 0, h * .8);
  gr.addColorStop(0, NIGHT[0]); gr.addColorStop(.55, NIGHT[1]); gr.addColorStop(1, NIGHT[3]);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = rng(seed);
  for (let i = 0; i < w / 6; i++) {
    const x = r() * w, y = r() * h * .5, s = r() * 1.6 + .4;
    g.globalAlpha = .4 + r() * .6; g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}
function paintMoon(g, x, y, r) {
  glow(g, x, y, r * 4, "rgba(255,244,200,.35)");
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = "#fff4cf"; g.fill();
  g.fillStyle = "rgba(220,200,150,.45)";
  [[-.3, -.2, .18], [.25, .15, .14], [-.05, .38, .1]].forEach(([a, b, s]) => { g.beginPath(); g.arc(x + a * r, y + b * r, s * r, 0, TAU); g.fill(); });
}
function fir(g, x, y, h, col = "#1d4a3c", snow = true) {
  const w = h * .42;
  for (let i = 0; i < 4; i++) {
    const ty = y - h * (i * .22), tw = w * (1 - i * .2), th = h * .4;
    g.beginPath(); g.moveTo(x, ty - th); g.lineTo(x + tw, ty); g.quadraticCurveTo(x, ty + h * .06, x - tw, ty); g.closePath();
    g.fillStyle = col; g.fill(); g.lineWidth = 2.5; g.strokeStyle = "rgba(10,20,30,.55)"; g.stroke();
    if (snow) {
      g.beginPath(); g.moveTo(x, ty - th); g.lineTo(x + tw * .55, ty - th * .45);
      g.quadraticCurveTo(x + tw * .2, ty - th * .3, x, ty - th * .42);
      g.quadraticCurveTo(x - tw * .2, ty - th * .3, x - tw * .55, ty - th * .45); g.closePath();
      g.fillStyle = "#eef3ff"; g.fill();
    }
  }
  g.fillStyle = "#4a2e20"; g.fillRect(x - h * .04, y - 2, h * .08, h * .1);
}
function house(g, x, y, w, h, col, roof, r, lit = .7) {
  g.fillStyle = col; g.fillRect(x, y - h, w, h);
  g.lineWidth = 3; g.strokeStyle = "rgba(15,20,45,.6)"; g.strokeRect(x, y - h, w, h);
  // roof with snow
  g.beginPath(); g.moveTo(x - 12, y - h); g.lineTo(x + w / 2, y - h - w * .55); g.lineTo(x + w + 12, y - h); g.closePath();
  g.fillStyle = roof; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x - 14, y - h + 2); g.lineTo(x + w / 2, y - h - w * .55 - 4); g.lineTo(x + w + 14, y - h + 2);
  g.lineTo(x + w + 6, y - h + 10); g.quadraticCurveTo(x + w * .7, y - h - 4, x + w / 2, y - h - w * .4);
  g.quadraticCurveTo(x + w * .3, y - h - 4, x - 6, y - h + 10); g.closePath(); g.fillStyle = "#f2f6ff"; g.fill();
  // windows
  const cols = Math.max(1, Math.floor(w / 46)), rows = Math.max(1, Math.floor(h / 58));
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const wx = x + (w / cols) * (i + .5) - 11, wy = y - h + (h / rows) * (j + .5) - 14;
    const on = r() < lit;
    if (on) glow(g, wx + 11, wy + 14, 34, "rgba(255,200,90,.35)");
    g.fillStyle = on ? (r() < .5 ? "#ffd36b" : "#ffb64a") : "#2a3566";
    g.fillRect(wx, wy, 22, 28); g.lineWidth = 2; g.strokeStyle = "rgba(15,20,45,.7)"; g.strokeRect(wx, wy, 22, 28);
    g.beginPath(); g.moveTo(wx + 11, wy); g.lineTo(wx + 11, wy + 28); g.moveTo(wx, wy + 13); g.lineTo(wx + 22, wy + 13); g.stroke();
    g.fillStyle = "#f2f6ff"; g.fillRect(wx - 3, wy + 27, 28, 4);
  }
}
function snowGround(g, w, y0, h, amp = 10, seed = 5) {
  const r = rng(seed);
  g.beginPath(); g.moveTo(0, h);
  for (let x = 0; x <= w; x += 40) g.lineTo(x, y0 + Math.sin(x * .006 + seed) * amp + r() * 3);
  g.lineTo(w, h); g.closePath();
  const gr = g.createLinearGradient(0, y0 - 20, 0, h); gr.addColorStop(0, "#f4f7ff"); gr.addColorStop(1, "#c5cff0");
  g.fillStyle = gr; g.fill();
  g.strokeStyle = "rgba(120,140,200,.5)"; g.lineWidth = 2; g.stroke();
}
function lamp(g, x, y, h = 200) {
  glow(g, x, y - h + 10, 120, "rgba(255,210,120,.45)");
  g.fillStyle = "#1c2240"; g.fillRect(x - 4, y - h, 8, h);
  g.fillRect(x - 12, y - 8, 24, 8);
  g.beginPath(); g.moveTo(x - 16, y - h); g.lineTo(x + 16, y - h); g.lineTo(x + 10, y - h + 24); g.lineTo(x - 10, y - h + 24); g.closePath();
  g.fillStyle = "#ffe39a"; g.fill(); g.strokeStyle = "#1c2240"; g.lineWidth = 3; g.stroke();
  g.beginPath(); g.moveTo(x - 20, y - h); g.lineTo(x, y - h - 14); g.lineTo(x + 20, y - h); g.closePath(); g.fillStyle = "#1c2240"; g.fill();
  g.fillStyle = "#fff"; g.beginPath(); g.ellipse(x, y - h - 12, 16, 5, 0, 0, TAU); g.fill();
}

// clock tower face: minutes since 23:50
function clockFace(c, x, y, r, minutes, chime = 0) {
  c.save(); c.translate(x, y);
  if (chime > 0) glow(c, 0, 0, r * 2.4, `rgba(255,230,140,${.5 * chime})`);
  c.beginPath(); c.arc(0, 0, r, 0, TAU); fillStroke(c, "#fff6dc", 5, "#1c2240");
  c.fillStyle = "#1c2240";
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.beginPath(); c.arc(Math.sin(a) * r * .8, -Math.cos(a) * r * .8, i % 3 ? 2.5 : 4.5, 0, TAU); c.fill(); }
  const total = 23 * 60 + 50 + minutes; // minutes of day
  const mA = (total % 60) / 60 * TAU, hA = ((total / 60) % 12) / 12 * TAU;
  c.lineCap = "round"; c.strokeStyle = "#1c2240";
  c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(hA) * r * .5, -Math.cos(hA) * r * .5); c.stroke();
  c.lineWidth = 4.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(mA) * r * .78, -Math.cos(mA) * r * .78); c.stroke();
  c.fillStyle = "#c8322b"; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.fill();
  c.restore();
}
function clockTower(g, x, y) {
  g.fillStyle = "#8f3b34"; g.fillRect(x - 70, y - 420, 140, 420);
  g.strokeStyle = "rgba(20,15,30,.6)"; g.lineWidth = 3; g.strokeRect(x - 70, y - 420, 140, 420);
  g.fillStyle = "rgba(0,0,0,.12)"; for (let i = 0; i < 14; i++) g.fillRect(x - 70, y - 420 + i * 30, 140, 3);
  g.fillStyle = "#6e2a25"; g.fillRect(x - 84, y - 440, 168, 26);
  g.beginPath(); g.moveTo(x - 80, y - 440); g.lineTo(x, y - 600); g.lineTo(x + 80, y - 440); g.closePath(); g.fillStyle = "#2c6a4a"; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x - 86, y - 438); g.lineTo(x, y - 606); g.lineTo(x + 86, y - 438); g.lineTo(x + 60, y - 446); g.lineTo(x, y - 560); g.lineTo(x - 60, y - 446); g.closePath();
  g.fillStyle = "#f2f6ff"; g.fill();
  star5(g, x, y - 622, 22, 0, .45); g.fillStyle = "#e03b2e"; g.fill(); g.strokeStyle = "#ffd36b"; g.lineWidth = 3; g.stroke();
  g.fillStyle = "#ffd36b"; g.fillRect(x - 22, y - 120, 44, 70); g.strokeRect(x - 22, y - 120, 44, 70);
}

// the New Year tree: lights k (0..1 how lit), wobble angle, ornaments
function newYearTree(c, x, y, h, lit = 0, wob = 0, t = 0) {
  c.save(); c.translate(x, y); c.rotate(wob);
  c.fillStyle = "#4a2e20"; c.fillRect(-14, -30, 28, 34);
  const tiers = 5;
  for (let i = 0; i < tiers; i++) {
    const ty = -30 - i * h * .17, tw = h * .36 * (1 - i * .16), th = h * .3;
    c.beginPath(); c.moveTo(0, ty - th);
    c.lineTo(tw, ty); c.quadraticCurveTo(tw * .5, ty + 12, 0, ty + 6); c.quadraticCurveTo(-tw * .5, ty + 12, -tw, ty); c.closePath();
    fillStroke(c, i % 2 ? "#20694a" : "#1b5c41", 3, "#0e2a22");
    c.beginPath(); c.moveTo(-tw * .9, ty - 2); c.quadraticCurveTo(-tw * .4, ty + 8, 0, ty + 4); c.quadraticCurveTo(tw * .4, ty + 8, tw * .9, ty - 2);
    c.strokeStyle = "#eef3ff"; c.lineWidth = 5; c.stroke();
  }
  // garland of lights
  const r = rng(11), colors = ["#ff4b3e", "#ffd23a", "#4fc3ff", "#7dff7a", "#ff7bd5"];
  for (let i = 0; i < 46; i++) {
    const f = r(), yy = -40 - f * h * .78, half = h * .34 * (1 - f * .86) * (r() * 1.6 - .8);
    const col = colors[i % colors.length], on = lit > 0 && (i / 46) < lit * 1.4 && (Math.sin(t * 5 + i) > -.6 || lit < 1);
    if (on) glow(c, half, yy, 18, col, .8);
    c.beginPath(); c.arc(half, yy, on ? 5 : 4, 0, TAU); c.fillStyle = on ? col : "#38485e"; c.fill();
  }
  // baubles
  const rb = rng(21);
  for (let i = 0; i < 14; i++) {
    const f = .1 + rb() * .75, yy = -40 - f * h * .74, half = h * .32 * (1 - f * .86) * (rb() * 1.6 - .8);
    c.strokeStyle = "#1a1a1a"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(half, yy - 10); c.lineTo(half, yy - 2); c.stroke();
    c.beginPath(); c.arc(half, yy + 6, 9, 0, TAU); fillStroke(c, ["#d8322b", "#f0b83a", "#3a7be0", "#f0f0f0"][i % 4], 2);
    c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(half - 3, yy + 3, 2.5, 0, TAU); c.fill();
  }
  c.restore();
}
function treeTop(x, y, h, wob) { // world point of the tree tip
  const ty = -30 - 4 * h * .17 - h * .3;
  return [x + Math.sin(wob) * -ty, y + ty * Math.cos(wob)];
}

function snowman(c, x, y, s = 1, hat = true) {
  c.save(); c.translate(x, y); c.scale(s, s);
  [[0, -40, 46], [0, -110, 34], [0, -160, 25]].forEach(([bx, by, r]) => { c.beginPath(); c.arc(bx, by, r, 0, TAU); fillStroke(c, "#f6f8ff", 3, "#7d88b8"); });
  c.fillStyle = "#2a2030";
  [[-8, -166], [9, -166], [0, -118], [0, -100], [0, -82]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 4, 0, TAU); c.fill(); });
  c.beginPath(); c.moveTo(0, -158); c.lineTo(34, -152); c.lineTo(0, -150); c.closePath(); fillStroke(c, "#f07a22", 2);
  c.strokeStyle = "#5a3a22"; c.lineWidth = 4;
  c.beginPath(); c.moveTo(-30, -116); c.lineTo(-70, -140); c.moveTo(-58, -133); c.lineTo(-66, -150); c.moveTo(30, -116); c.lineTo(70, -132); c.stroke();
  if (hat) { c.beginPath(); c.moveTo(-22, -180); c.lineTo(22, -180); c.lineTo(16, -212); c.lineTo(-16, -212); c.closePath(); fillStroke(c, "#4a6fd8", 3); }
  c.restore();
}
function sack(c, x, y, s = 1, rot = 0, open = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.beginPath(); c.moveTo(-36, 0); c.bezierCurveTo(-50, -60, -30, -96, -14 * open, -104);
  c.lineTo(14 * open, -104); c.bezierCurveTo(30, -96, 50, -60, 36, 0); c.quadraticCurveTo(0, 12, -36, 0);
  fillStroke(c, "#c89a5a", 3);
  c.strokeStyle = "rgba(90,60,30,.45)"; c.lineWidth = 2;
  [[-14, -30, 4, -60], [12, -24, 22, -64], [-24, -60, -10, -84]].forEach(([a, b, cc, d]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(cc, d); c.stroke(); });
  c.beginPath(); c.ellipse(0, -104, 16 * open + 2, 5, 0, 0, TAU); fillStroke(c, "#7a5530", 3);
  c.restore();
}
function sled(c, x, y, s = 1, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.strokeStyle = INK; c.lineWidth = 7; c.lineCap = "round";
  c.beginPath(); c.moveTo(-44, 0); c.lineTo(40, 0); c.quadraticCurveTo(58, 0, 56, -16); c.stroke();
  c.strokeStyle = "#c5cbd8"; c.lineWidth = 4; c.stroke();
  c.fillStyle = "#c8322b"; c.strokeStyle = INK; c.lineWidth = 3;
  c.beginPath(); c.roundRect(-40, -22, 80, 12, 3); c.fill(); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.moveTo(-30, -10); c.lineTo(-30, 0); c.moveTo(28, -10); c.lineTo(28, 0); c.stroke();
  c.restore();
}
function goldStar(c, x, y, r, rot = 0, t = 0, shine = 1) {
  if (shine > 0) glow(c, x, y, r * 3.2, `rgba(255,220,90,${.55 * shine})`);
  star5(c, x, y, r, rot, .46); fillStroke(c, "#ffcc33", 3, "#8a5a00");
  star5(c, x - r * .08, y - r * .1, r * .55, rot, .46); c.fillStyle = "#fff0a0"; c.fill();
  if (shine > 0) {
    c.strokeStyle = `rgba(255,255,220,${.8 * shine})`; c.lineWidth = 2;
    const k = (Math.sin(t * 6) + 1) / 2;
    c.beginPath(); c.moveTo(x - r * 1.6 - k * 6, y); c.lineTo(x + r * 1.6 + k * 6, y); c.moveTo(x, y - r * 1.6 - k * 6); c.lineTo(x, y + r * 1.6 + k * 6); c.stroke();
  }
}
// fireworks: list of {t0, x, y, col, seed}
function fireworks(c, t, list) {
  for (const f of list) {
    const dt = t - f.t0;
    if (dt < -0.8 || dt > 2.4) continue;
    if (dt < 0) { // rising shell
      const k = 1 + dt / .8;
      c.fillStyle = "#fff7d0"; c.beginPath(); c.arc(f.x, lerp(H + 10, f.y, easeOut(k)), 3, 0, TAU); c.fill();
      continue;
    }
    const r = rng(f.seed), n = 46;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + r() * .1, v = 150 + r() * 110;
      const px = f.x + Math.cos(a) * v * dt * (1 - dt * .18), py = f.y + Math.sin(a) * v * dt * (1 - dt * .18) + 60 * dt * dt;
      c.globalAlpha = clamp(1 - dt / 2.2);
      c.fillStyle = i % 3 ? f.col : "#fff";
      c.beginPath(); c.arc(px, py, 3.2 - dt, 0, TAU); c.fill();
    }
    if (dt < .25) glow(c, f.x, f.y, 140, f.col, (1 - dt / .25) * .8);
    c.globalAlpha = 1;
  }
}
function tangerine(c, x, y, r = 12) {
  c.beginPath(); c.arc(x, y, r, 0, TAU); fillStroke(c, "#ff8a1e", 2.5);
  c.fillStyle = "#3d8a3a"; c.beginPath(); c.ellipse(x + 3, y - r, 6, 3, -.5, 0, TAU); c.fill();
  c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.arc(x - r * .35, y - r * .35, r * .22, 0, TAU); c.fill();
}
