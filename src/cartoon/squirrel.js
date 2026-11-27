// ---------- the Squirrel (original character: russet, huge tail, blue scarf, red mittens) ----------
const SQ = { fur: "#b8582a", dark: "#8a3c1a", belly: "#f6dfc0", scarf: "#2f6fd0", scarf2: "#bfe0ff", mitt: "#e2332b" };

function drawSquirrel(c, x, y, o = {}) {
  const s = o.s ?? 1, dir = o.dir ?? 1, ph = o.ph ?? 0, pose = o.pose || "stand";
  c.save(); c.translate(x, y);
  if (o.rot) c.rotate(o.rot);
  c.scale(s * dir, s);
  let by = 0, sq = 1, lean = 0, tailLift = 0, feet = "stand";
  if (pose === "hop") {
    const k = Math.abs(Math.sin(ph)); by = -k * 34; sq = 1 + (k - .5) * .16; lean = .25; tailLift = -k * .4; feet = k > .25 ? "air" : "stand";
  } else if (pose === "skate") {
    by = -4 + Math.sin(ph) * 2; lean = .18 + Math.sin(ph) * .08; feet = "skate";
  } else if (pose === "sled") { feet = "sit"; lean = -.08; tailLift = .5; }
  else if (pose === "climb") { lean = -.4; feet = "climb"; by = 0; }
  else if (pose === "wave") { by = Math.sin(ph * 2) * -2; }
  // shadow
  if (!o.noShadow) { c.fillStyle = "rgba(20,30,70,.2)"; blob(c, 0, 2, 26 - Math.abs(by) * .3, 5); c.fill(); }
  c.translate(0, by); c.scale(1 / Math.sqrt(sq), sq);
  c.rotate(lean);

  // tail — big S-curl behind
  const tw = Math.sin(ph * .8) * 8;
  const t0 = [-14, -18], t1 = [-58 - tw, -44 + tailLift * 40], t2 = [-30 + tw, -112 + tailLift * 30];
  taper(c, t0, t1, t2, 12, 26, SQ.fur, 0, 1, 3.5);
  c.save(); c.globalAlpha = .55; taper(c, t0, t1, t2, 4, 12, SQ.dark, .2, .92, 0); c.restore();
  // curl tip
  c.beginPath(); c.arc(t2[0] + 12, t2[1] + 8, 16, Math.PI * .9, Math.PI * 2.3); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  blob(c, t2[0] + 10, t2[1] + 6, 15, 13); c.fillStyle = SQ.fur; c.fill();

  // hind leg / feet
  const footsies = () => {
    if (feet === "sit") {
      blob(c, 16, -6, 18, 8, -.1); fillStroke(c, SQ.dark, 3);
    } else if (feet === "air") {
      blob(c, -8, -4, 13, 6, .5); fillStroke(c, SQ.dark, 3);
      blob(c, 8, -2, 13, 6, .3); fillStroke(c, SQ.dark, 3);
    } else if (feet === "climb") {
      blob(c, 2, -6, 12, 6, -1); fillStroke(c, SQ.dark, 3);
    } else {
      const sk = feet === "skate" ? Math.sin(ph) * 6 : 0;
      blob(c, -6 - sk, -3, 14, 6); fillStroke(c, SQ.dark, 3);
      blob(c, 10 + sk, -3, 14, 6); fillStroke(c, SQ.dark, 3);
      if (feet === "skate") {
        c.strokeStyle = "#cfd9e6"; c.lineWidth = 3;
        c.beginPath(); c.moveTo(-18 - sk, 4); c.lineTo(6 - sk, 4); c.stroke();
        c.beginPath(); c.moveTo(-2 + sk, 4); c.lineTo(24 + sk, 4); c.stroke();
        c.strokeStyle = INK; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(-14 - sk, 4); c.lineTo(-10 - sk, 0); c.moveTo(4 + sk, 4); c.lineTo(8 + sk, 0); c.stroke();
      }
    }
  };
  footsies();
  // body
  c.beginPath(); c.ellipse(0, -30, 19, 26, .12, 0, TAU); fillStroke(c, SQ.fur, 3.5);
  c.beginPath(); c.ellipse(6, -26, 11, 18, .18, 0, TAU); c.fillStyle = SQ.belly; c.fill();
  // haunch
  c.beginPath(); c.ellipse(-6, -14, 14, 12, 0, 0, TAU); fillStroke(c, SQ.fur, 3);

  // head
  c.save(); c.translate(8, -60); c.rotate(o.headTilt || 0);
  // ear tufts
  c.beginPath(); c.moveTo(-10, -12); c.quadraticCurveTo(-16, -34, -6, -40); c.quadraticCurveTo(-2, -26, 0, -14); c.closePath(); fillStroke(c, SQ.dark, 3);
  c.beginPath(); c.moveTo(2, -14); c.quadraticCurveTo(2, -36, 12, -40); c.quadraticCurveTo(12, -26, 10, -12); c.closePath(); fillStroke(c, SQ.fur, 3);
  c.beginPath(); c.ellipse(0, 0, 18, 16, 0, 0, TAU); fillStroke(c, SQ.fur, 3.5);
  c.beginPath(); c.ellipse(14, 4, 10, 8, .2, 0, TAU); fillStroke(c, SQ.belly, 3);
  blob(c, 23, 1, 4, 3.5); c.fillStyle = "#2a1410"; c.fill();
  // teeth + smile
  c.lineWidth = 2.5; c.strokeStyle = INK;
  c.beginPath(); c.moveTo(12, 9); c.quadraticCurveTo(18, 13, 23, 8); c.stroke();
  c.beginPath(); c.rect(15, 10, 6, 6); fillStroke(c, "#fff", 2);
  // eye
  if (o.eyes === "happy") { c.beginPath(); c.arc(6, -2, 6, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 3; c.stroke(); }
  else if (o.eyes === "wink") { c.beginPath(); c.moveTo(1, -3); c.lineTo(11, -3); c.lineWidth = 3; c.stroke(); }
  else {
    blob(c, 6, -3, 7, 8.5); fillStroke(c, "#fff", 2.5);
    blob(c, 8 + (o.lookX ?? 0), -2 + (o.lookY ?? 0), 3.8, 4.8); c.fillStyle = "#1a0f0c"; c.fill();
    c.fillStyle = "#fff"; blob(c, 9 + (o.lookX ?? 0), -4 + (o.lookY ?? 0), 1.4, 1.4); c.fill();
  }
  c.fillStyle = "rgba(230,80,80,.35)"; blob(c, 2, 8, 5, 3); c.fill();
  c.restore();

  // scarf
  const fl = Math.sin(ph * 1.4) * 4 + (o.scarfFly ?? 0);
  c.beginPath(); c.moveTo(-4, -46); c.quadraticCurveTo(-24 - fl, -42, -34 - fl * 1.5, -30 + fl * .5);
  c.lineTo(-28 - fl * 1.5, -22); c.quadraticCurveTo(-18, -34, -2, -40); c.closePath(); fillStroke(c, SQ.scarf, 2.5);
  c.beginPath(); c.roundRect(-10, -52, 28, 11, 5); fillStroke(c, SQ.scarf, 2.5);
  c.fillStyle = SQ.scarf2; c.fillRect(-4, -50, 3, 7); c.fillRect(6, -50, 3, 7);

  // arms + mittens
  const arm = (ax, ay, hx, hy) => { limb(c, ax, ay, hx, hy, 6, SQ.fur); blob(c, hx, hy, 6, 5.5); fillStroke(c, SQ.mitt, 2.5); };
  if (o.hold === "star" || o.hold === "up") {
    arm(4, -40, 12, -78); arm(10, -40, 22, -76);
  } else if (pose === "sled") {
    arm(6, -38, 30, -30); arm(10, -38, 34, -28);
  } else if (pose === "wave") {
    arm(4, -40, 14, -22); arm(10, -40, 26 + Math.sin(ph * 6) * 6, -72);
  } else if (pose === "climb") {
    arm(4, -40, 26, -64); arm(10, -38, 24, -30);
  } else if (o.hold === "front") {
    arm(4, -40, 26, -40); arm(10, -40, 30, -36);
  } else {
    arm(4, -40, 16, -26); arm(10, -40, 22, -28);
  }
  c.restore();
}
