// ---------- shared layers ----------
const LAYERS = {};
function buildLayers() {
  LAYERS.sky = makeLayer(W, H, (g) => { paintSky(g, W, H, 3); paintMoon(g, 1110, 110, 46); });
  LAYERS.town = makeLayer(W, H, (g) => {
    const r = rng(9);
    // far rooftops silhouette
    g.fillStyle = "#2c3a78";
    for (let x = -20; x < W; x += 70 + r() * 40) { const hh = 120 + r() * 120; g.fillRect(x, 560 - hh, 64 + r() * 30, hh); }
    clockTower(g, 170, 600);
    const pal = [["#d9a54a", "#7d3b2e"], ["#5d86c8", "#3c3f6d"], ["#c4655a", "#4a2c2c"], ["#e3c27a", "#6a3c2a"], ["#7fa38a", "#3b4a3a"]];
    const hs = [[300, 150, 190], [470, 130, 150], [960, 170, 200], [1150, 150, 170]];
    hs.forEach(([x, w, h], i) => house(g, x, 600, w, h, pal[i % 5][0], pal[i % 5][1], r, .75));
    snowGround(g, W, 590, H, 6, 2);
    // cobbled square hint
    g.strokeStyle = "rgba(140,160,215,.35)"; g.lineWidth = 2;
    for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(760, 690, 120 + i * 90, 18 + i * 12, 0, Math.PI, TAU); g.stroke(); }
    lamp(g, 600, 640, 190); lamp(g, 1010, 640, 190);
    fir(g, 1240, 650, 160); fir(g, 1190, 676, 110);
  });
  LAYERS.rink = makeLayer(W, H, (g) => {
    paintSky(g, W, H, 17); paintMoon(g, 240, 120, 40);
    // distant forest band
    g.fillStyle = "#1f3567";
    g.beginPath(); g.moveTo(0, 430);
    for (let x = 0; x <= W; x += 24) g.lineTo(x, 400 - Math.abs(Math.sin(x * .05)) * 40 - (x % 48 ? 0 : 20));
    g.lineTo(W, 460); g.lineTo(0, 460); g.closePath(); g.fill();
    snowGround(g, W, 440, H, 8, 4);
    // pond
    const gr = g.createLinearGradient(0, 470, 0, 690);
    gr.addColorStop(0, "#9fc4ef"); gr.addColorStop(.5, "#c8e2ff"); gr.addColorStop(1, "#86aee0");
    g.beginPath(); g.ellipse(640, 585, 600, 120, 0, 0, TAU); g.fillStyle = gr; g.fill();
    g.lineWidth = 6; g.strokeStyle = "#f4f8ff"; g.stroke();
    g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 2;
    for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(560 + i * 30, 590, 220 - i * 18, 40 - i * 3, .05 * i, .3, 2.6); g.stroke(); }
    g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.ellipse(420, 540, 160, 14, -.05, 0, TAU); g.fill();
    // firs around (the right one is the crash tree, drawn live)
    [[60, 470, 190], [150, 455, 150], [980, 455, 160], [40, 700, 230]].forEach(([x, y, h]) => fir(g, x, y, h));
    // little bench & lantern string
    g.strokeStyle = "#1c2240"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 210); g.quadraticCurveTo(640, 300, W, 200); g.stroke();
    const cols = ["#ff4b3e", "#ffd23a", "#4fc3ff", "#7dff7a"];
    for (let i = 0; i < 26; i++) {
      const k = i / 25, x = k * W, y = (1 - k) * (1 - k) * 210 + 2 * (1 - k) * k * 300 + k * k * 200;
      glow(g, x, y + 10, 26, cols[i % 4], .6);
      g.beginPath(); g.ellipse(x, y + 10, 6, 9, 0, 0, TAU); g.fillStyle = cols[i % 4]; g.fill();
    }
  });
  LAYERS.hillSky = makeLayer(W, H, (g) => {
    paintSky(g, W, H, 29); paintMoon(g, 980, 140, 52);
    // distant snowy mountains
    g.fillStyle = "#4b5ea0";
    g.beginPath(); g.moveTo(0, 520);
    [[0, 420], [160, 300], [330, 400], [520, 260], [720, 390], [900, 310], [1100, 420], [1280, 330], [1280, 520]].forEach(([x, y]) => g.lineTo(x, y));
    g.closePath(); g.fill();
    g.fillStyle = "#dfe6ff";
    [[160, 300], [520, 260], [900, 310]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 50, y + 44); g.lineTo(x + 18, y + 36); g.lineTo(x, y + 52); g.lineTo(x - 22, y + 34); g.lineTo(x - 50, y + 44); g.closePath(); g.fill(); });
  });
}

// ---------- S0: title card ----------
function drawTitle(c, lt) {
  c.drawImage(LAYERS.sky, 0, 0);
  c.fillStyle = "rgba(10,16,45,.35)"; c.fillRect(0, 0, W, H);
  drawSnow(c, lt + 3, 14, .8);
  // garland across the top
  const cols = ["#ff4b3e", "#ffd23a", "#4fc3ff", "#7dff7a", "#ff7bd5"];
  c.strokeStyle = "#0e2a22"; c.lineWidth = 3; c.beginPath(); c.moveTo(-10, 40); c.quadraticCurveTo(320, 130, 640, 60); c.quadraticCurveTo(960, 130, 1290, 40); c.stroke();
  for (let i = 0; i < 30; i++) {
    const k = i / 29, half = k < .5, kk = half ? k * 2 : (k - .5) * 2;
    const p0 = half ? [-10, 40] : [640, 60], p1 = half ? [320, 130] : [960, 130], p2 = half ? [640, 60] : [1290, 40];
    const x = (1 - kk) ** 2 * p0[0] + 2 * (1 - kk) * kk * p1[0] + kk * kk * p2[0], y = (1 - kk) ** 2 * p0[1] + 2 * (1 - kk) * kk * p1[1] + kk * kk * p2[1];
    const on = Math.sin(lt * 6 + i * 1.3) > -.3;
    if (on) glow(c, x, y + 12, 24, cols[i % 5], .8);
    c.beginPath(); c.ellipse(x, y + 12, 7, 10, 0, 0, TAU); c.fillStyle = on ? cols[i % 5] : "#3a4560"; c.fill();
  }
  // title
  const k = easeOutBack(seg(lt, .2, 1.1)), wob = Math.sin(lt * 2.2) * .02;
  c.save(); c.translate(640, 300); c.rotate(wob); c.scale(k, k);
  c.textAlign = "center"; c.textBaseline = "middle";
  c.font = '84px "Rubik Mono One", "Arial Black", sans-serif';
  c.lineWidth = 16; c.strokeStyle = "#0b1230"; c.lineJoin = "round";
  c.strokeText("НОВОГОДНЯЯ", 0, -56); c.fillStyle = "#fff4cf"; c.fillText("НОВОГОДНЯЯ", 0, -56);
  c.font = '112px "Rubik Mono One", "Arial Black", sans-serif';
  c.strokeText("ПОГОНЯ", 0, 56); c.fillStyle = "#ff5a4e"; c.fillText("ПОГОНЯ", 0, 56);
  c.restore();
  c.globalAlpha = seg(lt, 1.2, 1.8);
  c.textAlign = "center"; c.fillStyle = "#cfe0ff"; c.font = '700 30px "PT Sans", sans-serif';
  c.fillText("A New Year's Chase", 640, 440);
  c.globalAlpha = 1;
  // characters pop up from the bottom corners
  const fy = 720 + 80 - easeOutBack(seg(lt, 1.6, 2.3)) * 230;
  drawFox(c, 230, fy + 120, { s: 1.25, pose: "stand", eyes: "sly", mouth: "grin", ph: lt * 3, noShadow: true, lookX: 4 });
  const sy = 720 + 40 - easeOutBack(seg(lt, 2.0, 2.6)) * 170;
  drawSquirrel(c, 1060, sy + 60, { s: 1.5, dir: -1, pose: "wave", ph: lt * 3, noShadow: true });
  snowGroundDyn(c, 680);
}
function snowGroundDyn(c, y) {
  c.beginPath(); c.moveTo(0, H);
  for (let x = 0; x <= W; x += 40) c.lineTo(x, y + Math.sin(x * .01) * 8);
  c.lineTo(W, H); c.closePath(); c.fillStyle = "#eef3ff"; c.fill();
}

// ---------- S1: town square, the ambush ----------
function drawSquare(c, lt) {
  const shake = lt > 8.95 && lt < 9.4 ? Math.sin(lt * 90) * 6 * (1 - seg(lt, 8.95, 9.4)) : 0;
  c.save(); c.translate(0, shake);
  // gentle push-in
  const z = 1 + .05 * easeInOut(seg(lt, 0, 11.5));
  c.translate(640, 400); c.scale(z, z); c.translate(-640, -400);
  c.drawImage(LAYERS.sky, 0, 0);
  c.drawImage(LAYERS.town, 0, 0);
  clockFace(c, 170, 260, 46, 7 + seg(lt, 0, 11.5) * 1.5);
  newYearTree(c, 790, 640, 330, 0, Math.sin(lt * 1.3) * .006, lt);
  snowman(c, 420, 650, 1, true);

  // --- squirrel: arrives with the star, sets it down, gets startled, flees
  let sqx, sqPose = "hop", sqDir = -1, sqHold = "star", sqLook = 0, sqY = 652;
  if (lt < 2.4) { sqx = lerp(1360, 930, easeOut(seg(lt, 0, 2.4))); }
  else if (lt < 8.6) { sqx = 930; sqPose = "stand"; sqHold = lt > 3.2 ? "none" : "star"; }
  else { sqx = lerp(930, 1500, easeIn(seg(lt, 8.6, 9.4))); sqDir = 1; sqHold = "star"; }
  if (lt > 3.2 && lt < 8.6) { // star lies on the snow
    goldStar(c, 975, 628, 22, -.3, lt, .8);
  }
  if (lt > 3.6 && lt < 8.2) sqLook = -3; // gazes up at the empty treetop
  const sqPh = lt * 12;
  drawSquirrel(c, sqx, sqY, { s: 1.2, dir: sqDir, pose: sqPose, ph: sqPose === "hop" ? sqPh : lt * 3, hold: sqHold, lookY: sqLook, lookX: 2, headTilt: sqPose === "stand" && lt < 8 ? -.25 : 0, eyes: lt > 8.1 && lt < 8.7 ? "wide" : undefined });
  if (sqHold === "star" && (lt < 3.2 || lt >= 8.6)) {
    const hb = sqPose === "hop" ? -Math.abs(Math.sin(sqPh)) * 34 : 0;
    goldStar(c, sqx + 19 * sqDir, sqY - 110 + hb, 22, lt * 2, lt, .7);
  }
  if (lt > 8.15 && lt < 8.6) { // startle marks (above her head)
    c.strokeStyle = INK; c.lineWidth = 4;
    for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(sqx + i * 16, sqY - 160); c.lineTo(sqx + i * 22, sqY - 186); c.stroke(); }
  }
  if (lt > 8.6 && lt < 9.6) speedLines(c, sqx, sqY - 50, 1, 120, 4, lt);

  // --- fox
  if (lt > 2.2 && lt < 4.2) { // peeks from behind the snowman
    const up = easeOutBack(seg(lt, 2.2, 2.7)) * (1 - easeIn(seg(lt, 3.9, 4.2)));
    c.save(); c.beginPath(); c.rect(0, 0, W, 620); c.clip();
    drawFox(c, 440, 650 + (1 - up) * 140, { s: 1.1, pose: "peek", eyes: "sly", mouth: lt > 3 ? "tongue" : "smirk", ph: lt * 4, lookX: 5, noShadow: true });
    c.restore();
    snowman(c, 420, 650, 1, true);
  } else if (lt >= 4.2 && lt < 8.75) { // sneaks on tiptoe with the sack
    const k = seg(lt, 4.2, 8.75), fx = lerp(470, 770, k);
    const ph = lt * 4.2;
    sack(c, fx + 72, 650 - 140 + Math.sin(ph) * 3, .62, .5, 1);
    drawFox(c, fx, 652, { s: 1.1, pose: "sneak", eyes: "sly", mouth: "grin", ph, lookX: 5 });
  } else if (lt >= 8.75 && lt < 9.25) { // the pounce
    const k = seg(lt, 8.75, 9.25), fx = lerp(770, 905, k), fy = 652 - Math.sin(k * Math.PI) * 110;
    drawFox(c, fx, fy, { s: 1.1, pose: "spread", rot: lerp(-.2, 1.5, k), eyes: "wide", mouth: "open", ph: lt * 8, noShadow: true });
    sack(c, fx + 80, fy - 120, .6, 1.2 + k, 1);
  } else if (lt >= 9.25) {
    const fx = 905;
    if (lt < 10.4) { // flat on the snow, sack on his head
      drawFox(c, fx - 20, 646, { s: 1.1, pose: "spread", rot: 1.52, sy: .9, eyes: "dizzy", mouth: "frown", ph: lt * 3, noShadow: true });
      sack(c, fx + 232, 662, .8, -1.57, .8);
      impact(c, fx + 40, 500, 80, seg(lt, 9.25, 9.95), "БАХ!");
      puffs(c, fx + 60, 650, seg(lt, 9.25, 10), 9, 110, 22, 3);
    } else if (lt < 10.9) { // pulls the sack off, looks around
      drawFox(c, fx, 652, { s: 1.1, pose: "stand", eyes: "wide", mouth: "frown", ph: lt * 5, lookX: 5 });
      sack(c, fx - 70, 650, .5, -.4, 1);
    } else { // zooms off after her
      const k = seg(lt, 10.9, 11.5), rx = lerp(fx, 1500, easeIn(k));
      sack(c, fx - 70, 650, .5, -.4, 1);
      drawFox(c, rx, 652, { s: 1.1, pose: "run", eyes: "angry", mouth: "open", ph: lt * 22, scarfFly: 10 });
      speedLines(c, rx - 60, 560, 1, 160, 5, lt);
    }
  }
  drawSnow(c, lt + 20, 18, 1);
  c.restore();
}
