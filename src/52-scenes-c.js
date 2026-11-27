// ---------- S4: midnight in the square ----------
const FIREWORKS = (() => { const r = rng(42), cols = ["#ff5a4e", "#ffd23a", "#4fc3ff", "#7dff7a", "#ff7bd5", "#ffffff"], out = [];
  for (let i = 0; i < 16; i++) out.push({ t0: 7.9 + i * .38 + r() * .2, x: 120 + r() * 1040, y: 90 + r() * 190, col: cols[i % cols.length], seed: 100 + i });
  return out; })();
const TREE = { x: 790, y: 640, h: 330 };

function drawFinale(c, lt) {
  const hit = 3.6, land = 5.0;
  const shake = (lt > hit && lt < hit + .5) ? Math.sin(lt * 80) * 10 * (1 - seg(lt, hit, hit + .5)) : 0;
  // camera: wide, then tilt up toward the tree top for the payoff, then back out a touch
  const zoom = track([[0, 1], [4.8, 1], [6.2, 1.28], [8, 1.28], [9.2, 1.12], [13, 1.2]], lt);
  const fyRaw = track([[0, 400], [4.8, 400], [6.2, 300], [8, 300], [9.2, 400], [13, 380]], lt);
  // keep the zoomed frame inside the painted set (no black edges)
  const fxCam = clamp(track([[0, 640], [4.8, 640], [6.2, 760], [13, 760]], lt), 640 / zoom, W - 640 / zoom);
  const fy = clamp(fyRaw, 400 / zoom, H - 320 / zoom);
  const toS = (x, y) => [(x - fxCam) * zoom + 640, (y - fy) * zoom + 400];
  c.save(); c.translate(shake, 0);
  c.translate(640, 400); c.scale(zoom, zoom); c.translate(-fxCam, -fy);
  c.drawImage(LAYERS.sky, 0, 0);
  fireworks(c, lt, FIREWORKS);
  c.drawImage(LAYERS.town, 0, 0);
  const minutes = 9 + clamp((lt - 1) / 6.2) * .999 + (lt > 7.2 ? .001 : 0); // 23:59 → 00:00 at 7.2s
  const chime = lt > 7.2 && lt < 11 ? (Math.sin((lt - 7.2) * Math.PI * 2.6) * .5 + .5) * (1 - seg(lt, 7.2, 11)) : 0;
  clockFace(c, 170, 260, 46, minutes, chime);

  // tree wobble after impacts
  let wob = 0;
  if (lt > hit) wob += Math.sin((lt - hit) * 14) * .05 * Math.exp(-(lt - hit) * 2.5);
  if (lt > land) wob += Math.sin((lt - land) * 7) * .09 * Math.exp(-(lt - land) * 1.1);
  const lit = seg(lt, 7.35, 8.6);
  newYearTree(c, TREE.x, TREE.y, TREE.h, lit, wob, lt);
  snowman(c, 420, 650, 1, true);
  const [tx, ty] = treeTop(TREE.x, TREE.y, TREE.h, wob);

  // squirrel: hops in, waits, tosses the star up, waves, tosses a tangerine
  const sqx = lt < 1.6 ? lerp(1400, 610, easeOut(seg(lt, 0, 1.6))) : 610;
  const sqPose = lt < 1.6 ? "hop" : (lt > 8.6 && lt < 10.2 ? "wave" : "stand");
  const tossing = (lt > 5.9 && lt < 6.3) || (lt > 10.3 && lt < 10.7);
  drawSquirrel(c, sqx, 652, { s: 1.05, dir: lt < 1.6 ? -1 : 1, pose: sqPose, ph: sqPose === "hop" ? lt * 12 : lt * 3, hold: tossing ? "up" : (lt < 5.9 ? "star" : "none"), lookY: lt > 2 ? -3 : 0, lookX: 2, eyes: lt > 8.6 ? "happy" : (lt > 2.4 && lt < 3.7 ? "wide" : undefined), headTilt: lt > 4 ? -.3 : 0 });
  if (lt < 5.9) { const hb = sqPose === "hop" ? -Math.abs(Math.sin(lt * 12)) * 34 : 0; goldStar(c, sqx + (lt < 1.6 ? -16 : 16), 556 + hb, 20, 0, lt, .7); }
  // the star flies up in an arc and lands on the fox's head
  const headX = tx + 2, headY = ty - 132;
  if (lt >= 5.9 && lt < 7.0) {
    const k = seg(lt, 5.9, 7.0);
    goldStar(c, lerp(sqx + 20, headX, k), lerp(560, headY, k) - Math.sin(k * Math.PI) * 140, 22, k * 8, lt, .8);
  }

  // the snowball rolls in from the right and smashes into the tree
  if (lt > 2.0 && lt < hit) {
    const k = seg(lt, 2.0, hit), bx = lerp(1450, TREE.x + 140, k), r = 140;
    snowball(c, bx, 650 - r + 4, r, -(1450 - bx) / r, lt);
    speedLines(c, bx + r + 10, 500, -1, 140, 6, lt);
  }
  puffs(c, TREE.x + 90, 600, seg(lt, hit, hit + 1.4), 14, 260, 40, 31);
  impact(c, TREE.x + 120, 470, 130, seg(lt, hit, hit + 1), "БУМ!");

  // fox: launched in an arc, lands on the tree top, gets crowned, then the payoff
  if (lt > hit && lt < land) {
    const k = seg(lt, hit, land);
    const x = lerp(TREE.x + 160, tx, k), y = lerp(560, ty + 70, k) - Math.sin(k * Math.PI) * 200;
    drawFox(c, x, y, { s: .8, dir: -1, pose: "spread", rot: k * TAU * 1.5, eyes: "wide", mouth: "yell", ph: lt * 10, noShadow: true });
  } else if (lt >= land) {
    const pose = lt > 9.4 && lt < 10.4 ? "fist" : "hug";
    const eyes = lt < 7 ? "dizzy" : (lt < 8.8 ? "wide" : (lt > 11.2 ? "happy" : "sly"));
    const mouth = lt < 8.8 ? "open" : (lt > 11.2 ? "grin" : (lt > 9.4 && lt < 10.4 ? "yell" : "frown"));
    c.save(); c.translate(tx, ty); c.rotate(wob);
    drawFox(c, -10, 70, { s: .78, dir: 1, pose, ph: lt * (pose === "fist" ? 10 : 3), eyes, mouth, noShadow: true, lookY: lt < 8.8 ? -3 : 0, sy: 1 - Math.max(0, Math.sin((lt - land) * 12) * .12 * Math.exp(-(lt - land) * 4)) });
    c.restore();
    if (lt >= 7.0) goldStar(c, headX + Math.sin(wob) * 60, headY + Math.sin((lt - 7) * 18) * 6 * Math.exp(-(lt - 7) * 4), 24, wob, lt, lit);
    if (lt > 7.0 && lt < 7.6) impact(c, headX + 40, headY - 30, 60, seg(lt, 7.0, 7.6), "ДЗЫНЬ!");
  }
  // the tangerine
  if (lt > 10.5 && lt < 11.3) { const k = seg(lt, 10.5, 11.3); tangerine(c, lerp(sqx + 20, tx + 30, k), lerp(560, ty + 20, k) - Math.sin(k * Math.PI) * 160); }
  if (lt >= 11.3) tangerine(c, tx + 32, ty + 22);
  c.restore();

  // midnight caption + dialogue (screen space)
  if (lt > 7.2 && lt < 9.2) {
    const k = seg(lt, 7.2, 7.6) * (1 - seg(lt, 8.8, 9.2)), s = easeOutBack(seg(lt, 7.2, 7.6));
    c.save(); c.globalAlpha = k; c.textAlign = "center"; c.textBaseline = "middle"; c.translate(250, 120); c.rotate(-.08); c.scale(s, s);
    c.font = '72px "Rubik Mono One", "Arial Black", sans-serif'; c.lineWidth = 14; c.strokeStyle = "#0b1230"; c.lineJoin = "round";
    c.strokeText("00:00", 0, 0); c.fillStyle = "#ffd23a"; c.fillText("00:00", 0, 0); c.restore();
  }
  const [hx, hy] = toS(headX, headY), [qx, qy] = toS(sqx, 560);
  if (lt > 9.3 && lt < 11.2) bubble(c, Math.min(hx + 250, 1000), hy + 10, "ЭХ! В СЛЕДУЮЩЕМ ГОДУ!", "Fine… next year!", seg(lt, 9.3, 9.6) * (1 - seg(lt, 10.9, 11.2)), hx + 40, hy + 50, 24);
  if (lt > 8.6 && lt < 10.2) bubble(c, Math.max(qx - 60, 230), qy - 150, "С НОВЫМ ГОДОМ!", "Happy New Year!", seg(lt, 8.6, 8.9) * (1 - seg(lt, 9.9, 10.2)), qx + 10, qy - 40, 24);
  drawSnow(c, lt + 80, 16, .8, .8);
  // iris-out on the fox
  if (lt > 12.0) iris(c, hx, hy + 60, lerp(1100, 0, easeIn(seg(lt, 12.0, 13))));
}
function iris(c, x, y, r) {
  c.save(); c.beginPath(); c.rect(0, 0, W, H); c.arc(x, y, Math.max(0, r), 0, TAU, true); c.fillStyle = "#05070f"; c.fill(); c.restore();
}

// ---------- S5: end card ----------
function drawEnd(c, lt) {
  c.fillStyle = "#05070f"; c.fillRect(0, 0, W, H);
  const k = seg(lt, .2, 1.2);
  c.save(); c.globalAlpha = k;
  c.drawImage(LAYERS.sky, 0, 0); c.fillStyle = "rgba(5,7,15,.45)"; c.fillRect(0, 0, W, H);
  fireworks(c, lt + 8, FIREWORKS);
  drawSnow(c, lt + 100, 10, .7, .7);
  c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
  const s = easeOutBack(seg(lt, .3, 1.1));
  c.translate(640, 300); c.scale(s, s);
  c.font = '92px "Rubik Mono One", "Arial Black", sans-serif'; c.lineWidth = 16; c.strokeStyle = "#0b1230";
  c.strokeText("С НОВЫМ", 0, -60); c.fillStyle = "#fff4cf"; c.fillText("С НОВЫМ", 0, -60);
  c.strokeText("ГОДОМ!", 0, 50); c.fillStyle = "#ff5a4e"; c.fillText("ГОДОМ!", 0, 50);
  c.restore();
  c.save(); c.globalAlpha = seg(lt, 1.2, 1.8); c.textAlign = "center";
  c.fillStyle = "#cfe0ff"; c.font = '700 30px "PT Sans", sans-serif'; c.fillText("Happy New Year!", 640, 450);
  c.fillStyle = "#ffd23a"; c.font = '28px "Rubik Mono One", "Arial Black", sans-serif'; c.fillText("КОНЕЦ", 640, 540);
  c.restore();
  goldStar(c, 640, 610, 18, lt, lt, seg(lt, 1.5, 2));
  if (lt > 3.4) { c.fillStyle = `rgba(5,7,15,${seg(lt, 3.4, 4)})`; c.fillRect(0, 0, W, H); }
}

// ---------- timeline ----------
const SCENES = [
  { name: "Title", ru: "Титры", t0: 0, t1: 4.5, draw: drawTitle },
  { name: "Town square", ru: "Площадь", t0: 4.5, t1: 16, draw: drawSquare },
  { name: "Skating rink", ru: "Каток", t0: 16, t1: 30, draw: drawRink },
  { name: "Sledding hill", ru: "Горка", t0: 30, t1: 43, draw: drawHill },
  { name: "Midnight", ru: "Полночь", t0: 43, t1: 56, draw: drawFinale },
  { name: "The end", ru: "Конец", t0: 56, t1: 60, draw: drawEnd },
];
function sceneAt(t) { return SCENES.find(s => t < s.t1) || SCENES[SCENES.length - 1]; }
function render(t) {
  t = clamp(t, 0, DURATION - 1e-3);
  if (!LAYERS.sky) buildLayers();
  const s = sceneAt(t), lt = t - s.t0;
  ctx.save(); ctx.clearRect(0, 0, W, H);
  s.draw(ctx, lt, t);
  ctx.restore();
  // short dip to black at each cut
  const fadeIn = 1 - seg(lt, 0, .3), fadeOut = seg(lt, s.t1 - s.t0 - .25, s.t1 - s.t0);
  const f = Math.max(s === SCENES[0] ? 0 : fadeIn, s === SCENES[SCENES.length - 1] || s.name === "Midnight" ? 0 : fadeOut);
  if (f > 0) { ctx.fillStyle = `rgba(5,7,15,${f})`; ctx.fillRect(0, 0, W, H); }
  // film grain + vignette for that hand-painted feel
  const vg = ctx.createRadialGradient(640, 360, 300, 640, 360, 820);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,10,.38)");
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}
