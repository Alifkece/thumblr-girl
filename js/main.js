import { SONG, TIMELINE } from "./synchronization.js";
import { Player, bindSeek, bindVolume, fmt } from "./player.js";
import { Waveform, FX } from "./visualizer.js";
import { LyricScene } from "./lyrics.js";
import { Gallery } from "./gallery.js";

const $ = (id) => document.getElementById(id);
const body = document.body;

const player = new Player();
const scene = new LyricScene();
const fx = new FX($("fx"));
const wave = new Waveform($("plWave"));
const gallery = new Gallery($("gallery"));

// ---------- isi teks player ----------
$("plTitle").textContent = SONG.title;
$("plArtist").textContent = SONG.artist;
const cover = $("plCover");
cover.src = SONG.cover;
cover.alt = `${SONG.title} cover`;
cover.addEventListener("error", () => { cover.hidden = true; $("plCoverFallback").classList.add("show"); });
$("plCoverFallback").textContent = SONG.title.toUpperCase();
$("plDur").textContent = $("dkDur").textContent = fmt(SONG.duration);

// ---------- kontrol (card + dock memakai satu player yang sama) ----------
const syncSeekCard = bindSeek($("plBar"), $("plFill"), player);
const syncSeekDock = bindSeek($("dkBar"), $("dkFill"), player);
bindVolume($("plVol"), $("plMute"), player, $("plVolWrap"));
bindVolume($("dkVol"), $("dkMute"), player, $("dkVolWrap"));

let inScene = false;

// ---------- fullscreen (dipanggil sinkron dari klik/tap supaya diizinkan browser) ----------
function requestFS() {
  const el = document.documentElement;
  if (document.fullscreenElement || document.webkitFullscreenElement) return;
  const fn = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!fn) return;   // iPhone Safari tidak mendukung Fullscreen API -> scene tetap memenuhi layar
  try {
    const r = fn.call(el, { navigationUI: "hide" });
    if (r && r.catch) r.catch(() => {});
  } catch (_) {}
}
function exitFS() {
  if (!(document.fullscreenElement || document.webkitFullscreenElement)) return;
  const fn = document.exitFullscreen || document.webkitExitFullscreen;
  try {
    const r = fn && fn.call(document);
    if (r && r.catch) r.catch(() => {});
  } catch (_) {}
}


async function startFromPlayer() {
  const ok = await playAndEnter();
  if (!ok) $("plHint").textContent = "Ketuk play sekali lagi untuk mengizinkan audio";
}
// play() dipanggil sinkron di dalam event klik -> lolos kebijakan autoplay
function playAndEnter() {
  const p = player.play();
  enterScene();
  return p.then((ok) => { if (!ok) leaveScene(); return ok; });
}

function enterScene() {
  if (inScene) return;
  inScene = true;
  requestFS();
  scene.introPush();
  body.classList.add("in-scene");
  $("scene").classList.remove("is-off");
  $("player").classList.add("is-leaving");
  $("player").setAttribute("aria-hidden", "true");
  setTimeout(() => { if (inScene) $("player").classList.add("is-hidden"); }, 1250);
  wakeDock();
}
function leaveScene() {
  inScene = false;
  exitFS();
  body.classList.remove("in-scene");
  $("player").classList.remove("is-hidden");
  void $("player").offsetWidth;
  $("player").classList.remove("is-leaving");
  $("player").removeAttribute("aria-hidden");
  $("scene").classList.add("is-off");
}

$("plPlay").addEventListener("click", () => {
  if (player.playing) player.pause();
  else startFromPlayer();
});
$("plRestart").addEventListener("click", () => { player.restart(); if (!inScene) enterScene(); });
$("dkPlay").addEventListener("click", () => { player.toggle(); wakeDock(); });
$("dkRestart").addEventListener("click", () => { player.restart(); wakeDock(); });
$("dkBack").addEventListener("click", () => { player.pause(); leaveScene(); });
$("endReplay").addEventListener("click", () => { player.restart(); });
$("endBack").addEventListener("click", () => { player.pause(); leaveScene(); });

addEventListener("keydown", (e) => {
  if (e.target.closest("input, [role=slider]")) return;
  if (e.code === "Space") { e.preventDefault(); if (!inScene && !player.playing) startFromPlayer(); else player.toggle(); wakeDock(); }
  else if (e.code === "ArrowRight") player.seek(player.time + 5);
  else if (e.code === "ArrowLeft") player.seek(player.time - 5);
  else if (e.code === "KeyR") player.restart();
  else if (e.code === "KeyT" && inScene) tapSync();
});

// ---------- dock auto-hide (muncul saat disentuh/digerakkan) ----------
let dockTimer = 0;
function wakeDock() {
  $("scene").classList.remove("dock-idle");
  clearTimeout(dockTimer);
  dockTimer = setTimeout(() => { if (player.playing) $("scene").classList.add("dock-idle"); }, 3200);
}
["pointermove", "pointerdown"].forEach((ev) => $("scene").addEventListener(ev, wakeDock, { passive: true }));

// ---------- ending: ikut state audio (seek mundur membatalkan ending) ----------
player.on("ended", () => { scene.setEnding(true); fx.burst(26); setTimeout(() => fx.burst(18), 1800); });
const cancelEnding = () => { if (!player.audio.ended) scene.setEnding(false); };
player.on("seeking", cancelEnding);
player.on("play", () => { if (!player.audio.ended) scene.setEnding(false); });
player.on("loadedmetadata", () => { $("plDur").textContent = $("dkDur").textContent = fmt(player.duration); });
player.on("error", () => { $("plHint").textContent = "Audio tidak ditemukan — cek assets/audio/thumblr girl.mp3"; });

// ---------- tap-sync: tekan T saat vokal tiap baris mulai ----------
let tapMarks = [];
function tapSync() {
  if (tapMarks.length >= TIMELINE.length) tapMarks = [];
  tapMarks.push(+(player.time - SONG.offset).toFixed(2));
  if (tapMarks.length === TIMELINE.length) {
    const out = TIMELINE.map((l, i) => `{ t: ${tapMarks[i]}, text: ${JSON.stringify(l.text)} }`).join(",\n");
    console.log("TIMELINE hasil tap-sync:\n" + out);
    navigator.clipboard?.writeText(out).catch(() => {});
  } else console.log(`tap ${tapMarks.length}/${TIMELINE.length}: ${tapMarks[tapMarks.length - 1]}s -> "${TIMELINE[tapMarks.length - 1].text}"`);
}

window.TG = { player, scene, fx };   // untuk debugging di console

// ---------- satu loop rAF untuk semuanya ----------
let last = performance.now() / 1000;
let lastUI = "";
function frame() {
  const T = performance.now() / 1000, dt = Math.min(0.1, T - last); last = T;
  const t = player.time, playing = player.playing, d = player.duration;

  const level = wave.update(player.spectrum(), playing, T);
  const label = fmt(t);
  if (label !== lastUI) { lastUI = label; $("plCur").textContent = $("dkCur").textContent = label; }
  syncSeekCard(t, d); syncSeekDock(t, d);

  const started = t > 0.05 || playing;
  $("player").classList.toggle("is-playing", playing);
  $("plState").textContent = playing ? "PLAYING" : started && !player.audio.ended ? "PAUSED" : player.audio.ended ? "ENDED" : "READY";
  if (!player.audio.error) $("plHint").textContent = playing ? "Lyric experience berjalan…" : started ? "Paused · tekan play atau Space" : "Tekan play untuk memulai";
  const pb = $("dkPlay");
  pb.classList.toggle("is-playing", playing);
  pb.setAttribute("aria-label", playing ? "Pause" : "Play");
  $("plPlay").setAttribute("aria-label", playing ? "Pause" : "Play");

  if (inScene) {
    $("scene").classList.toggle("is-paused", !playing && !scene.ending);
    scene.update(t, dt, T, playing);
    gallery.update(t, dt, d, player.audio.ended, $("r" + scene.cur));
    fx.draw(dt, T, level, playing ? 1 : scene.ending ? 0.8 : 0.12);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);