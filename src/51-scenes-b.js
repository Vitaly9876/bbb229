// ---------- S2: skating rink ----------
function drawRink(c, lt) {
  const crash = 7.4;
  const shake = lt > crash && lt < crash + .5 ? Math.sin(lt * 80) * 8 * (1 - seg(lt, crash, crash + .5)) : 0;
  c.save(); c.translate(shake, 0);
  c.translate(640, 560); c.scale(1.12, 1.12); c.translate(-640, -560);
  c.drawImage(LAYERS.rink, 0, 0);

  // the crash tree (right side) shakes and dumps its snow
  const tw = lt > crash ? Math.sin((lt - crash) * 26) * .06 * Math.exp(-(lt - crash) * 2.2) : 0;
  c.save(); c.translate(1170, 520); c.rotate(tw); fir(c, 0, 0, 260, "#1d4a3c", lt < crash + .15); c.restore();

  // squirrel: graceful figure-eights, hops aside at 5.4, glides to a stop, waves, skates off left
  let sx, sy, sdir, spose = "skate";
  const loopAt = tt => { const a = tt * .75 + .6; return [640 + Math.sin(a) * 340, 590 + Math.sin(a * 2) * 34, Math.cos(a) >= 0 ? 1 : -1]; };
  if (lt < 8.0) {
    [sx, sy, sdir] = loopAt(lt);
    if (lt > 5.4 && lt < 6.6) sy -= Math.sin(seg(lt, 5.4, 6.6) * Math.PI) * 70; // little hop aside
  } else if (lt < 10.4) {
    const [ax, ay] = loopAt(8.0), k = easeOut(seg(lt, 8.0, 8.6));
    sx = lerp(ax, 760, k); sy = lerp(ay, 604, k); sdir = 1;
  } else { sx = lerp(760, -200, easeIn(seg(lt, 10.4, 12))); sy = 604; sdir = -1; }
  if (lt > 8.6 && lt < 10.4) spose = "wave";
  // fox path: runs in, hits the ice, spins across, crashes into the fir
  let fx, fy = 610, fpose = "run", frot = 0, fo = {}, fdir = 1;
  if (lt < 2.2) { fx = lerp(-160, 210, seg(lt, .6, 2.2)); fo = { eyes: "angry", mouth: "open" }; }
  else if (lt < crash) {
    const k = seg(lt, 2.2, crash);
    fx = lerp(210, 1080, k * k * .3 + k * .7); fy = 610 + Math.sin(k * Math.PI * 2) * 22;
    fpose = "flail"; fo = { eyes: "wide", mouth: "open" };
    if (lt > 4.2) { frot = Math.sin((lt - 4.2) * 9) * .5; }
  } else if (lt < 9.6) { fx = 1090; fy = 612; fpose = "sit"; fo = { eyes: "dizzy", mouth: "frown", snow: seg(lt, crash + .2, crash + .7) }; }
  else if (lt < 10.6) { fx = 1090; fy = 612; fpose = "stand"; fo = { eyes: "angry", mouth: "frown", snow: 1 - seg(lt, 9.6, 10.1), headExtra: Math.sin(lt * 40) * .15 * (1 - seg(lt, 9.6, 10.3)) }; }
  else { fx = lerp(1090, -260, easeIn(seg(lt, 10.9, 12.8))); fpose = "run"; fdir = -1; fo = { eyes: "angry", mouth: "open" }; }

  // ice reflections
  const refl = (x, y, fn) => { c.save(); c.globalAlpha = .18; c.translate(0, y * 2 + 8); c.scale(1, -1); fn(x, y); c.restore(); };
  const drawSq = (x, y) => drawSquirrel(c, x, y, { s: 1, dir: sdir, pose: spose, ph: lt * 5, hold: spose === "wave" ? undefined : "front", noShadow: true, eyes: lt > 5.4 && lt < 6.6 ? "wink" : (spose === "wave" ? "happy" : undefined) });
  const drawFx = (x, y) => drawFox(c, x, y, Object.assign({ s: .9, dir: fdir, pose: fpose, ph: lt * (fpose === "run" ? 20 : 9), rot: frot, noShadow: true }, fo));
  refl(sx, sy, drawSq); refl(fx, fy, drawFx);
  // skate trail
  c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 2;
  c.beginPath();
  for (let i = 0; i < 30; i++) { const tt = Math.max(0, Math.min(lt, 8.0) - i * .06), a = tt * .75 + .6; c.lineTo(640 + Math.sin(a) * 340, 594 + Math.sin(a * 2) * 34); }
  c.stroke();
  const sqDraw = () => { drawSq(sx, sy); if (spose !== "wave") goldStar(c, sx + 30 * sdir, sy - 40, 13, lt, lt, .5); };
  if (sy > fy) { drawFx(fx, fy); sqDraw(); } else { sqDraw(); drawFx(fx, fy); }
  if (lt > 2.4 && lt < crash) { // sparkles from scraping claws
    for (let i = 0; i < 6; i++) { const a = lt * 30 + i; c.fillStyle = "#fff"; c.globalAlpha = .7; c.beginPath(); c.arc(fx - 30 - (i * 13) % 50, fy - 4 - (a * 7 % 14), 3, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }
  // falling snow lump
  if (lt > crash + .05 && lt < crash + .8) {
    const k = seg(lt, crash + .05, crash + .55);
    c.fillStyle = "#f6f9ff";
    for (let i = 0; i < 7; i++) { blob(c, 1100 + (i - 3) * 22 + Math.sin(i) * 8, lerp(300, 520, easeIn(k)) - i * 6, 34, 22); c.fill(); }
  }
  puffs(c, 1100, 600, seg(lt, crash + .45, crash + 1.3), 10, 120, 26, 8);
  impact(c, 1150, 430, 120, seg(lt, crash, crash + .9), "БУМ!");
  puffs(c, 1090, 520, seg(lt, 9.6, 10.4), 9, 140, 18, 12);
  if (lt > 8.6 && lt < 10.4) bubble(c, sx - 20, sy - 190, "ПОКА!", "Bye-bye!", seg(lt, 8.7, 9) * (1 - seg(lt, 10.1, 10.4)), sx, sy - 105, 26);
  if (lt > 10.9) speedLines(c, fx + 40, 530, -1, 140, 5, lt);
  drawSnow(c, lt + 40, 22, .8);
  c.restore();
}

// ---------- S3: sledding hill ----------
const HILL = { top: 250, bottom: 615, x0: 520, x1: 2150 };
function hillY(x) {
  if (x >= HILL.x1) return HILL.top - (x - HILL.x1) * .02;
  if (x <= HILL.x0) return HILL.bottom;
  return HILL.bottom - (HILL.bottom - HILL.top) * easeInOut((x - HILL.x0) / (HILL.x1 - HILL.x0));
}
function hillSlope(x) { return Math.atan2(hillY(x + 2) - hillY(x - 2), 4); }
function drawHill(c, lt) {
  // timings
  const sqX = track([[0, 2290], [1.8, 2290], [2.6, 2160, easeOut], [5, 1900, easeIn], [8.2, 900, k => k], [9.3, 640, easeOut]], lt);
  const ballX = track([[4, 2170], [6, 1850, easeIn], [9.9, 600, k => k], [11.6, -600, k => k]], lt);
  const ballR = 34 + 116 * easeInOut(seg(lt, 4.2, 9));
  const foxX = track([[0, 3050], [2.4, 3050], [3.6, 2240, easeOut], [4, 2190]], lt);
  // camera
  const focus = lt < 4 ? lerp(2200, 2050, seg(lt, 2.5, 4)) : Math.min(sqX, ballX) * .55 + Math.max(sqX, ballX) * .45;
  const camX = clamp(focus, 520, 2250), camY = hillY(camX) - lerp(430, 520, easeInOut(seg(lt, 8, 9.3)));
  const zoom = lerp(1, .86, easeInOut(seg(lt, 4, 7))) * lerp(1, 1.08, seg(lt, 10.4, 13));
  const shake = lt > 9.8 && lt < 10.4 ? Math.sin(lt * 70) * 6 : 0;

  c.drawImage(LAYERS.hillSky, -((camX * .08) % 200) - 20, 0, W + 200, H);
  c.save();
  c.translate(W / 2 + shake, H * .6); c.scale(zoom, zoom); c.translate(-camX, -(camY + H * .6));
  // town lights far left at the bottom (foreshadow)
  // the hill
  const left = camX - W / zoom, right = camX + W / zoom;
  c.beginPath(); c.moveTo(left, camY + 1400);
  for (let x = left; x <= right; x += 20) c.lineTo(x, hillY(x));
  c.lineTo(right, camY + 1400); c.closePath();
  const gr = c.createLinearGradient(0, HILL.top - 40, 0, HILL.bottom + 200); gr.addColorStop(0, "#f6f8ff"); gr.addColorStop(1, "#bcc8ee");
  c.fillStyle = gr; c.fill(); c.strokeStyle = "rgba(110,130,200,.6)"; c.lineWidth = 3; c.stroke();
  // firs along the slope
  for (let i = 0; i < 18; i++) { const x = 200 + i * 150 + (i % 3) * 40; fir(c, x, hillY(x) + 60, 120 + (i % 4) * 30, "#1f5242"); }
  // sled track
  if (lt > 2.6) { c.strokeStyle = "rgba(130,150,210,.5)"; c.lineWidth = 3; c.beginPath(); for (let x = Math.max(sqX, 500); x <= 2160; x += 20) c.lineTo(x, hillY(x) + 2); c.stroke(); }
  // a signpost at the top
  c.fillStyle = "#5a3a22"; c.fillRect(2380, HILL.top - 120, 8, 120);
  c.save(); c.translate(2384, HILL.top - 110); c.beginPath(); c.moveTo(-60, -16); c.lineTo(50, -16); c.lineTo(66, 0); c.lineTo(50, 16); c.lineTo(-60, 16); c.closePath(); fillStroke(c, "#e8c27a", 3);
  c.fillStyle = INK; c.font = '16px "Rubik Mono One", sans-serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("ГОРКА", 0, 1); c.restore();

  // squirrel + sled
  const sJump = lt > 9.3 && lt < 10.5 ? Math.sin(seg(lt, 9.3, 10.5) * Math.PI) * 340 : 0;
  const sledFly = lt > 9.95;
  const sa = hillSlope(sqX);
  if (!sledFly) sled(c, sqX, hillY(sqX) - 4, 1, sa);
  else { const k = seg(lt, 9.95, 11.2); sled(c, lerp(640, 980, k), hillY(640) - 4 - Math.sin(k * Math.PI) * 300, 1, k * 9); }
  const sqY = hillY(sqX) - 22 - sJump;
  if (lt < 2.0) drawSquirrel(c, sqX + 60, hillY(sqX + 60), { dir: -1, pose: lt < 1.2 ? "hop" : "stand", ph: lt * 10, hold: "front" });
  else if (lt < 9.3) drawSquirrel(c, sqX - 4, sqY, { dir: -1, pose: "sled", ph: lt * 6, rot: sa, scarfFly: lt > 4 ? 10 : 0, eyes: lt > 6 && lt < 9 ? "wide" : undefined, lookX: lt > 6 ? -4 : 0 });
  else drawSquirrel(c, sqX, lt < 10.5 ? sqY + 22 : hillY(sqX), { dir: -1, pose: lt < 10.5 ? "hop" : "stand", ph: lt < 10.5 ? Math.PI / 2 : lt * 3, hold: lt > 10.5 ? "front" : "up", eyes: lt > 10.5 ? "happy" : "wide", noShadow: lt < 10.5 });
  if (lt < 9.3 || lt > 10.5) goldStar(c, sqX - 30, (lt < 9.3 ? sqY : hillY(sqX)) - 40, 12, lt, lt, .5);
  else goldStar(c, sqX + 14, sqY - 80, 14, lt * 3, lt, .6);
  if (lt > 2.8 && lt < 9.3) speedLines(c, sqX + 40, sqY - 30, -1, 100, 3, lt, "rgba(140,160,220,.7)");

  // fox: arrives, leaps, becomes the snowball
  if (lt < 4.2) {
    const air = lt > 3.5 ? Math.sin(seg(lt, 3.5, 4.2) * Math.PI) * 60 : 0;
    drawFox(c, foxX, hillY(foxX) - air, { dir: -1, pose: lt > 3.5 ? "spread" : "run", ph: lt * 20, rot: lt > 3.5 ? -seg(lt, 3.5, 4.2) * 1.4 : 0, eyes: "angry", mouth: lt > 3.5 ? "open" : "grin" });
  } else if (lt < 11.7) {
    const by = hillY(ballX) - ballR + 4, roll = -(2170 - ballX) / Math.max(ballR, 40);
    snowball(c, ballX, by, ballR, roll, lt);
    puffs(c, ballX + ballR * .6, hillY(ballX), (lt * 3) % 1, 5, 60 + ballR * .4, 12 + ballR * .08, Math.floor(lt * 3));
    if (lt > 6) speedLines(c, ballX + ballR + 10, by, -1, 120, 5, lt, "rgba(140,160,220,.7)");
  }
  c.restore();
  // screen position of the squirrel for her line
  const scX = W / 2 + (sqX - camX) * zoom, scY = H * .6 + (hillY(sqX) - 90 - (camY + H * .6)) * zoom;
  if (lt > 10.8) bubble(c, scX + 110, scY - 130, "ФУХ!", "Phew!", seg(lt, 10.8, 11.1), scX + 20, scY - 30, 26);
  drawSnow(c, lt + 60, -30, .9, 1.2);
}
function snowball(c, x, y, r, roll, t) {
  c.save(); c.translate(x, y);
  // fox bits poking out, rotating with the ball
  const bit = (a, fn) => { c.save(); c.rotate(roll + a); c.translate(0, -r); fn(); c.restore(); };
  bit(0, () => { c.save(); c.scale(.55 + r / 400, .55 + r / 400); c.translate(0, 10); drawFoxHead(c, { eyes: "dizzy", mouth: "open" }, t * 6); c.restore(); });
  bit(2.3, () => taper(c, [0, 6], [-10, -40], [10, -80 - r * .1], 8, 18, FOX.fur));
  bit(3.6, () => { limb(c, 0, 8, 6, -30, 10, FOX.sock); blob(c, 10, -36, 12, 7, .8); fillStroke(c, FOX.sock, 3); });
  bit(4.4, () => { limb(c, 0, 8, -6, -30, 10, FOX.sock); blob(c, -10, -36, 12, 7, -.8); fillStroke(c, FOX.sock, 3); });
  bit(1.2, () => { limb(c, 0, 8, 0, -26, 9, FOX.fur); blob(c, 0, -30, 8, 8); fillStroke(c, FOX.sock, 3); });
  c.beginPath(); c.arc(0, 0, r, 0, TAU);
  const g = c.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#c9d4f2");
  fillStroke(c, g, 3.5, "#7d88b8");
  c.strokeStyle = "rgba(125,136,184,.55)"; c.lineWidth = 2.5;
  for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(0, 0, r * (.3 + i * .13), roll + i * 1.3, roll + i * 1.3 + 1.4); c.stroke(); }
  c.restore();
}
