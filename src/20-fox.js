// ---------- the Fox (original character: lanky, orange, green knit hat) ----------
const FOX = { fur: "#e8772e", furDark: "#b9531c", cream: "#fbecd6", sock: "#2b2220", hat: "#2f8a4e", hatDark: "#1f6638", pom: "#e43d30", scarfA: "#f4c430", scarfB: "#2f8a4e" };

// tapered filled curve along a quadratic bezier
function taper(c, p0, p1, p2, w0, w1, fill, from = 0, to = 1, lw = 3) {
  const L = [], R = [], N = 18;
  for (let i = 0; i <= N; i++) {
    const t = from + (to - from) * i / N, u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
    const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    const dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
    const dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
    const d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    const w = lerp(w0, w1, Math.sin(t * Math.PI * .5 + .0) ** .7) * (t > .85 ? Math.sqrt(Math.max(0, (1 - t) / .15)) * .8 + .2 : 1);
    L.push([x + nx * w, y + ny * w]); R.push([x - nx * w, y - ny * w]);
  }
  c.beginPath(); c.moveTo(L[0][0], L[0][1]);
  L.forEach(p => c.lineTo(p[0], p[1]));
  for (let i = R.length - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]);
  c.closePath(); fillStroke(c, fill, lw);
}

function foxPose(name, ph = 0) {
  const s = Math.sin(ph), co = Math.cos(ph);
  switch (name) {
    case "run": {
      const leg = q => { const th = .95 * Math.sin(q); return [th, th - (.35 + .9 * Math.max(0, Math.cos(q)))]; };
      const arm = q => { const u = -.9 * Math.sin(q); return [u, u + 1.5]; };
      return { lf: leg(ph), lb: leg(ph + Math.PI), af: arm(ph), ab: arm(ph + Math.PI), lean: .32, bob: -Math.abs(s) * 10, head: -.12, tail: .5 + s * .2 };
    }
    case "sneak": {
      const leg = q => { const up = Math.max(0, Math.sin(q)); return [-.15 + 1.25 * up, -.5 + .35 * up]; };
      return { lf: leg(ph), lb: leg(ph + Math.PI), af: [2.0 + s * .1, 2.7], ab: [1.8 - s * .1, 2.5], lean: .25, bob: 6 - Math.max(0, s) * 4, head: .05 + s * .05, tail: .9 };
    }
    case "flail": // scrambling on ice
      return { lf: [1.1 + s * .5, 1.5 + s * .4], lb: [-1.1 + co * .5, -1.4 + co * .4], af: [2.6 + Math.sin(ph * 1.7) * .6, 3.2], ab: [-2.4 + co * .6, -3.0], lean: s * .15, bob: -14, head: -.1, tail: 1.2 + s * .6 };
    case "spread": // airborne star
      return { lf: [.9, 1.1], lb: [-.9, -1.1], af: [2.3 + s * .2, 2.6], ab: [-2.3 - s * .2, -2.6], lean: 0, bob: -6, head: 0, tail: 1.4 };
    case "hug": // clinging to the tree top
      return { lf: [.6, -.2], lb: [-.4, .3], af: [1.45, 2.1], ab: [1.25, 1.9], lean: .05, bob: 0, head: -.08, tail: .2 + s * .3 };
    case "fist": // shaking a fist from the tree
      return { lf: [.6, -.2], lb: [-.4, .3], af: [2.7 + s * .25, 3.1 + s * .3], ab: [1.25, 1.9], lean: -.02, bob: 0, head: -.1, tail: .3 + s * .3 };
    case "sit":
      return { lf: [1.45, 1.6], lb: [1.25, 1.5], af: [.6, 1.3], ab: [-.4, .2], lean: -.15, bob: 36, head: 0, tail: .3 };
    case "lick":
      return { lf: [.06, 0], lb: [-.06, 0], af: [1.2, 2.7 + s * .2], ab: [.9, 2.4 - s * .2], lean: .05, bob: 0, head: .1, tail: .8 + s * .3 };
    case "peek": // hiding, crouched low
      return { lf: [.9, -.6], lb: [.6, -.9], af: [1.7, 2.2], ab: [1.5, 2.0], lean: .45, bob: 34, head: .2, tail: .3 };
    default: // stand
      return { lf: [.05, 0], lb: [-.06, 0], af: [.18, .45], ab: [-.12, .15], lean: .02, bob: 0, head: 0, tail: .7 + s * .15 };
  }
}

function drawFox(c, x, y, o = {}) {
  const s = o.s ?? 1, dir = o.dir ?? 1, ph = o.ph ?? 0;
  const P = Object.assign(foxPose(o.pose || "stand", ph), o.over || {});
  c.save(); c.translate(x, y);
  if (o.rot) c.rotate(o.rot);
  c.scale(s * dir * (o.sx ?? 1), s * (o.sy ?? 1));
  const hipY = -86 + P.bob, LEG = 44, ARM = 36;
  const legCol = FOX.fur;
  // shadow
  if (!o.noShadow) { c.fillStyle = "rgba(20,30,70,.22)"; blob(c, 0, 2, 46, 8); c.fill(); }

  const drawLeg = (a, back) => {
    const hx = back ? -6 : 6, [kx, ky] = joint(hx, hipY, LEG, a[0]), [fx, fy] = joint(kx, ky, LEG, a[1]);
    limb(c, hx, hipY, kx, ky, 15, back ? FOX.furDark : legCol);
    limb(c, kx, ky, fx, fy, 12, back ? "#1e1715" : FOX.sock);
    c.save(); c.translate(fx, fy); c.rotate(-a[1] * .6);
    blob(c, 9, 0, 16, 7.5); fillStroke(c, back ? "#1e1715" : FOX.sock, 3);
    c.restore();
  };
  const torso = (draw) => { c.save(); c.translate(0, hipY); c.rotate(P.lean); draw(); c.restore(); };
  const drawArm = (a, back) => torso(() => {
    const sx = back ? -4 : 8, sy = -60, [ex, ey] = joint(sx, sy, ARM, a[0]), [hx, hy] = joint(ex, ey, ARM, a[1]);
    limb(c, sx, sy, ex, ey, 12, back ? FOX.furDark : FOX.fur);
    limb(c, ex, ey, hx, hy, 10, back ? FOX.furDark : FOX.fur);
    blob(c, hx, hy, 9, 8); fillStroke(c, back ? "#1e1715" : FOX.sock, 3);
  });

  drawArm(P.ab, true);
  drawLeg(P.lb, true);
  // tail
  torso(() => {
    const sw = Math.sin(ph * .5 + 1) * 6;
    const base = [-14, -2], mid = [-70, -10 - P.tail * 30 + sw], tip = [-96, -60 - P.tail * 40 + sw * 2];
    taper(c, base, mid, tip, 14, 30, FOX.fur);
    taper(c, base, mid, tip, 14, 30, FOX.cream, .78, 1, 0);
    c.save(); c.globalAlpha = .9; taper(c, base, mid, tip, 14, 30, null, 0, 1, 3); c.restore();
  });
  // torso
  torso(() => {
    c.beginPath();
    c.moveTo(-20, 4); c.bezierCurveTo(-30, -30, -18, -66, 2, -70);
    c.bezierCurveTo(20, -68, 26, -30, 20, 4); c.quadraticCurveTo(0, 14, -20, 4);
    fillStroke(c, FOX.fur, 3.5);
    c.beginPath(); c.moveTo(2, -62); c.bezierCurveTo(18, -50, 18, -14, 8, 2); c.quadraticCurveTo(0, -24, 2, -62);
    c.fillStyle = FOX.cream; c.fill();
  });
  drawLeg(P.lf, false);
  // head + scarf
  torso(() => {
    c.save(); c.translate(6, -72); c.rotate(P.head + (o.headExtra || 0));
    drawFoxHead(c, o, ph);
    c.restore();
    // scarf wrap + tails
    const fl = Math.sin(ph * 1.3) * 6 + (o.scarfFly ?? 0);
    c.beginPath(); c.moveTo(-6, -70); c.quadraticCurveTo(-40 - fl, -60 + fl * .5, -66 - fl * 1.5, -44 + fl);
    c.lineTo(-60 - fl * 1.5, -30 + fl); c.quadraticCurveTo(-36, -50, -8, -58); c.closePath();
    fillStroke(c, FOX.scarfA, 3);
    c.beginPath(); c.roundRect(-14, -80, 36, 16, 8); fillStroke(c, FOX.scarfA, 3);
    c.fillStyle = FOX.scarfB;
    for (let i = 0; i < 3; i++) { c.fillRect(-8 + i * 11, -78, 5, 12); }
  });
  drawArm(P.af, false);
  // snow cover (after a tree dumps snow on him)
  if (o.snow > 0) torso(() => {
    c.globalAlpha = clamp(o.snow);
    c.fillStyle = "#fff";
    [[6, -128, 34, 16], [-6, -100, 26, 14], [-30, -72, 22, 12], [14, -66, 22, 12], [-70, -80, 24, 13], [-92, -120, 20, 12]].forEach(([bx, by, rx, ry]) => { blob(c, bx, by, rx, ry); c.fill(); });
    c.globalAlpha = 1;
  });
  c.restore();
}

function drawFoxHead(c, o, ph) {
  const eyes = o.eyes || "look", mouth = o.mouth || "smirk";
  // back ear
  c.beginPath(); c.moveTo(-22, -40); c.lineTo(-36, -82); c.lineTo(-6, -50); c.closePath(); fillStroke(c, FOX.furDark, 3);
  // cranium + snout
  c.beginPath();
  c.moveTo(-26, -16); c.bezierCurveTo(-34, -46, -6, -62, 14, -50);
  c.bezierCurveTo(30, -44, 44, -36, 66, -28); // top of snout
  c.quadraticCurveTo(72, -24, 66, -18);
  c.bezierCurveTo(44, -10, 28, -2, 8, 0);
  c.bezierCurveTo(-12, 2, -22, -4, -26, -16);
  fillStroke(c, FOX.fur, 3.5);
  // cream jaw + cheek tufts
  c.beginPath(); c.moveTo(66, -19); c.bezierCurveTo(44, -12, 26, -4, 6, -2);
  c.lineTo(-14, 4); c.lineTo(-8, -4); c.lineTo(-20, -2); c.lineTo(-6, -12);
  c.bezierCurveTo(14, -10, 40, -20, 66, -19); c.fillStyle = FOX.cream; c.fill();
  c.lineWidth = 3; c.strokeStyle = INK; c.beginPath(); c.moveTo(-14, 4); c.lineTo(-8, -4); c.lineTo(-20, -2); c.stroke();
  // nose
  blob(c, 68, -25, 7, 6); fillStroke(c, "#1a1210", 2.5);
  c.fillStyle = "rgba(255,255,255,.7)"; blob(c, 66, -27, 2, 1.5); c.fill();
  // mouth
  c.lineWidth = 3; c.strokeStyle = INK;
  if (mouth === "open" || mouth === "yell") {
    const big = mouth === "yell" ? 1.4 : 1;
    c.beginPath(); c.moveTo(60, -16); c.quadraticCurveTo(40, 4 * big + 6, 22, -4); c.quadraticCurveTo(40, -8, 60, -16);
    fillStroke(c, "#5a1414", 3);
    c.beginPath(); c.moveTo(30, -2 + big * 2); c.quadraticCurveTo(38, 2 + big * 4, 46, -2 + big); c.fillStyle = "#e0566a"; c.fill();
  } else if (mouth === "grin") {
    c.beginPath(); c.moveTo(62, -17); c.quadraticCurveTo(42, -4, 18, -10); c.stroke();
    c.beginPath(); c.moveTo(48, -12); c.lineTo(51, -5); c.lineTo(54, -13); fillStroke(c, "#fff", 2);
  } else if (mouth === "tongue") {
    c.beginPath(); c.moveTo(62, -17); c.quadraticCurveTo(42, -6, 20, -10); c.stroke();
    const tl = Math.sin(ph * 2) * 6;
    c.beginPath(); c.ellipse(58 + tl * .3, -12 + Math.abs(tl) * .2, 7, 5, .5, 0, TAU); fillStroke(c, "#e0566a", 2.5);
  } else if (mouth === "frown") {
    c.beginPath(); c.moveTo(58, -15); c.quadraticCurveTo(40, -18, 22, -8); c.stroke();
  } else { // smirk
    c.beginPath(); c.moveTo(62, -17); c.quadraticCurveTo(44, -9, 26, -12); c.quadraticCurveTo(22, -14, 20, -10); c.stroke();
  }
  // eye
  const ex = 20, ey = -34;
  if (eyes === "happy") {
    c.beginPath(); c.arc(ex, ey + 4, 8, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 3.5; c.stroke();
  } else if (eyes === "dizzy") {
    blob(c, ex, ey, 10, 12); fillStroke(c, "#fff", 3);
    c.beginPath();
    for (let a = 0; a < TAU * 2.2; a += .2) { const r = a * .8; c.lineTo(ex + Math.cos(a + ph * 6) * r, ey + Math.sin(a + ph * 6) * r); }
    c.lineWidth = 2; c.stroke();
  } else {
    const wide = eyes === "wide" ? 1.35 : 1;
    blob(c, ex, ey, 9 * wide, 12 * wide); fillStroke(c, "#fff", 3);
    const lx = o.lookX ?? 3, ly = o.lookY ?? 0;
    blob(c, ex + lx, ey + ly + 1, 4.2 * (eyes === "wide" ? .8 : 1), 5.5 * (eyes === "wide" ? .8 : 1)); c.fillStyle = "#1a1210"; c.fill();
    c.fillStyle = "#fff"; blob(c, ex + lx + 1.5, ey + ly - 1.5, 1.5, 1.5); c.fill();
    if (eyes === "sly" || eyes === "angry") { // heavy lid
      c.beginPath(); c.ellipse(ex, ey, 10, 13, 0, Math.PI * 1.05, Math.PI * 1.95); c.lineTo(ex, ey - 2); c.closePath();
      c.save(); c.clip(); c.fillStyle = FOX.fur; c.fillRect(ex - 12, ey - 14, 24, 13); c.restore();
      c.beginPath(); c.moveTo(ex - 10, ey - (eyes === "angry" ? 2 : 4)); c.lineTo(ex + 10, ey - (eyes === "angry" ? 10 : 4)); c.lineWidth = 3; c.stroke();
    }
  }
  // brow
  c.lineWidth = 4; c.beginPath();
  if (eyes === "angry") { c.moveTo(ex - 12, ey - 20); c.lineTo(ex + 10, ey - 13); }
  else if (eyes === "wide") { c.moveTo(ex - 10, ey - 26); c.quadraticCurveTo(ex, ey - 32, ex + 10, ey - 25); }
  else { c.moveTo(ex - 10, ey - 18); c.quadraticCurveTo(ex, ey - 22, ex + 11, ey - 17); }
  c.stroke();
  // knit hat
  c.beginPath(); c.moveTo(-30, -30); c.bezierCurveTo(-30, -74, 26, -78, 30, -40); c.lineTo(-30, -30);
  fillStroke(c, FOX.hat, 3.5);
  c.strokeStyle = FOX.hatDark; c.lineWidth = 2;
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 9, -34); c.quadraticCurveTo(i * 10, -56, i * 6, -66); c.stroke(); }
  c.beginPath(); c.roundRect(-34, -40, 68, 14, 7); c.save(); c.translate(0, 0); c.restore();
  c.save(); c.translate(0, -33); c.rotate(-.1); c.beginPath(); c.roundRect(-34, -7, 68, 14, 7); fillStroke(c, FOX.hatDark, 3); c.restore();
  // front ear through the hat
  c.beginPath(); c.moveTo(-4, -58); c.lineTo(4, -100); c.lineTo(18, -56); c.closePath(); fillStroke(c, FOX.fur, 3);
  c.beginPath(); c.moveTo(2, -62); c.lineTo(5, -88); c.lineTo(13, -62); c.closePath(); c.fillStyle = "#3a2420"; c.fill();
  // pompom (bounces)
  const pb = Math.sin(ph * 2) * 4;
  c.beginPath(); c.arc(-22 + pb * .4, -72 + pb, 11, 0, TAU); fillStroke(c, FOX.pom, 3);
}
