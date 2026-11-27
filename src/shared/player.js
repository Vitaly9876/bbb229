// ---------- player ----------
const ui = {
  play: document.getElementById("playBtn"), restart: document.getElementById("restartBtn"),
  scrub: document.getElementById("scrub"), time: document.getElementById("time"),
  mute: document.getElementById("muteBtn"), big: document.getElementById("bigPlay"), scenes: document.getElementById("scenes"),
};
const P = { t: 0, playing: false, perf0: 0, t0: 0, audio: null, audioStart: 0, idx: 0, muted: false, dragging: false };

function initAudio() {
  if (P.audio) return P.audio;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  const ac = new AC();
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(ac.destination);
  const vol = ac.createGain(); vol.gain.value = P.muted ? 0 : .9; vol.connect(comp);
  P.audio = { ac, vol, out: null };
  return P.audio;
}
function freshBus() { // a new bus per play/seek, so old scheduled notes can be cut off instantly
  const A = P.audio; if (!A) return;
  if (A.out) { try { A.out.gain.setTargetAtTime(0, A.ac.currentTime, .02); const old = A.out; setTimeout(() => old.disconnect(), 200); } catch (e) {} }
  A.out = A.ac.createGain(); A.out.connect(A.vol);
}
function now() {
  if (!P.playing) return P.t;
  if (P.audio && P.audio.ac.state === "running") return P.audio.ac.currentTime - P.audioStart;
  return P.t0 + (performance.now() - P.perf0) / 1000;
}
function schedule(t) {
  const A = P.audio; if (!A || A.ac.state !== "running") return;
  while (P.idx < EVENTS.length && EVENTS[P.idx].t < t + .3) {
    const ev = EVENTS[P.idx++];
    if (ev.t < t - .05) continue;
    try { ev.fn({ ac: A.ac, out: A.out }, P.audioStart + ev.t); } catch (e) {}
  }
}
function startFrom(t) {
  P.t = t; P.t0 = t; P.perf0 = performance.now();
  P.idx = EVENTS.findIndex(e => e.t >= t - .01); if (P.idx < 0) P.idx = EVENTS.length;
  if (P.audio) { freshBus(); P.audioStart = P.audio.ac.currentTime + .05 - t; }
}
async function play() {
  const A = initAudio();
  if (A && A.ac.state !== "running") { try { await A.ac.resume(); } catch (e) {} }
  if (P.t >= DURATION - .05) P.t = 0;
  P.playing = true; startFrom(P.t);
  ui.big.hidden = true; syncUI();
}
function pause() {
  P.t = now(); P.playing = false;
  if (P.audio && P.audio.out) { P.audio.out.gain.setTargetAtTime(0, P.audio.ac.currentTime, .02); P.audio.out = null; }
  syncUI();
}
function seek(t) {
  P.t = clamp(t, 0, DURATION);
  if (P.playing) startFrom(P.t);
  render(P.t); syncUI();
}
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
let lastScene = null;
function syncUI() {
  ui.play.textContent = P.playing ? "❚❚ Pause" : "▶ Play";
  ui.play.setAttribute("aria-label", P.playing ? "Pause" : "Play");
  if (!P.dragging) ui.scrub.value = P.t.toFixed(2);
  ui.time.textContent = `${fmt(P.t)} / ${fmt(DURATION)}`;
  const s = sceneAt(Math.min(P.t, DURATION - .01));
  if (s !== lastScene) { lastScene = s; [...ui.scenes.querySelectorAll("button")].forEach((b, i) => b.classList.toggle("on", SCENES[i] === s)); }
}
function loop() {
  if (P.playing) {
    P.t = now();
    schedule(P.t);
    if (P.t >= DURATION) { P.t = DURATION; pause(); render(DURATION - .01); ui.big.hidden = false; ui.big.setAttribute("aria-label", "Watch again"); }
    else render(P.t);
    syncUI();
  }
  requestAnimationFrame(loop);
}

// wiring
SCENES.forEach(s => {
  const li = document.createElement("li"), b = document.createElement("button");
  b.textContent = s.ru ? `${s.ru} · ${s.name}` : s.name; b.addEventListener("click", () => seek(s.t0 + .01));
  li.appendChild(b); ui.scenes.appendChild(li);
});
ui.big.addEventListener("click", play);
ui.play.addEventListener("click", () => P.playing ? pause() : play());
ui.restart.addEventListener("click", () => { seek(0); if (!P.playing) play(); });
ui.scrub.addEventListener("input", () => { P.dragging = true; seek(+ui.scrub.value); });
ui.scrub.addEventListener("change", () => { P.dragging = false; seek(+ui.scrub.value); });
ui.mute.addEventListener("click", () => {
  P.muted = !P.muted; ui.mute.setAttribute("aria-pressed", String(P.muted));
  ui.mute.textContent = P.muted ? "🔇" : "🔊"; ui.mute.setAttribute("aria-label", P.muted ? "Unmute sound" : "Mute sound");
  if (P.audio) P.audio.vol.gain.setTargetAtTime(P.muted ? 0 : .9, P.audio.ac.currentTime, .03);
});
document.addEventListener("keydown", e => {
  const tag = e.target && e.target.tagName;
  if (tag === "BUTTON" || tag === "INPUT") return;
  if (e.code === "Space") { e.preventDefault(); P.playing ? pause() : play(); }
  else if (e.key === "ArrowRight") seek(P.t + 5);
  else if (e.key === "ArrowLeft") seek(P.t - 5);
});
document.addEventListener("visibilitychange", () => { if (document.hidden && P.playing) pause(); });

// poster frame once fonts are in
const POSTER = window.FILM_POSTER ?? 2.8;
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { if (!P.playing) { render(P.playing ? P.t : (P.t || POSTER)); } });
P.t = 0; render(POSTER); syncUI();
window.__film = { render, seek, P }; // handy for frame-by-frame checks
requestAnimationFrame(loop);
