/*
  player.js — SATU instance <audio> untuk seluruh website.
  Player card, dock di lyric scene, dan lyric engine semua membaca dari objek ini.
*/
import { SONG } from "./synchronization.js";

export const fmt = (s) => {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60), r = Math.floor(s % 60);
  return `${m}:${r < 10 ? "0" : ""}${r}`;
};
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export class Player {
  constructor() {
    const a = (this.audio = new Audio());
    a.preload = "auto";
    a.playsInline = true;
    a.src = SONG.audio;
    this.ctx = null;
    this.analyser = null;
    this.freq = null;
    this.handlers = {};
    ["play", "pause", "ended", "seeking", "seeked", "loadedmetadata", "error"].forEach((ev) =>
      a.addEventListener(ev, () => this.emit(ev))
    );
    // iOS mengunci audio.volume (read-only) -> sembunyikan slider volume di sana
    const probe = new Audio();
    probe.volume = 0.5;
    this.canVolume = probe.volume === 0.5;
  }

  on(ev, fn) { (this.handlers[ev] ||= []).push(fn); return this; }
  emit(ev) { (this.handlers[ev] || []).forEach((fn) => fn()); }

  get time() { return this.audio.currentTime || 0; }
  get duration() { return Number.isFinite(this.audio.duration) && this.audio.duration > 0 ? this.audio.duration : SONG.duration; }
  get playing() { return !this.audio.paused && !this.audio.ended; }

  initGraph() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      const src = this.ctx.createMediaElementSource(this.audio);
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.74;
      src.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      this.freq = new Uint8Array(this.analyser.frequencyBinCount);
    } catch (_) {
      this.analyser = null;
    }
  }

  // harus dipanggil langsung dari event klik/tap (kebijakan autoplay browser)
  async play() {
    this.initGraph();
    if (this.audio.ended) this.audio.currentTime = 0;
    const p = this.audio.play();
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    try { await p; return true; } catch (_) { return false; }
  }
  pause() { this.audio.pause(); }
  toggle() { return this.audio.paused || this.audio.ended ? this.play() : (this.pause(), true); }
  seek(t) { this.audio.currentTime = clamp(t, 0, this.duration); }
  restart() { this.seek(0); return this.play(); }
  setVolume(v) { this.audio.volume = clamp(v, 0, 1); this.audio.muted = v === 0; this.emit("volume"); }
  toggleMute() { this.audio.muted = !this.audio.muted; this.emit("volume"); }

  spectrum() {
    if (!this.analyser || !this.playing) return null;
    this.analyser.getByteFrequencyData(this.freq);
    return this.freq;
  }
}

/* Progress bar yang bisa di-seek (mouse, touch, keyboard). */
export function bindSeek(bar, fill, player) {
  let dragging = false;
  const ratioOf = (e) => {
    const r = bar.getBoundingClientRect();
    return clamp((e.clientX - r.left) / r.width, 0, 1);
  };
  const apply = (e) => { player.seek(ratioOf(e) * player.duration); };
  bar.addEventListener("pointerdown", (e) => {
    dragging = true;
    bar.setPointerCapture(e.pointerId);
    apply(e);
  });
  bar.addEventListener("pointermove", (e) => { if (dragging) apply(e); });
  const end = () => { dragging = false; };
  bar.addEventListener("pointerup", end);
  bar.addEventListener("pointercancel", end);
  bar.addEventListener("keydown", (e) => {
    const step = e.key === "ArrowRight" ? 5 : e.key === "ArrowLeft" ? -5 : 0;
    if (step) { e.preventDefault(); player.seek(player.time + step); }
  });
  return (t, d) => {
    const pct = d > 0 ? clamp(t / d, 0, 1) * 100 : 0;
    fill.style.width = pct.toFixed(2) + "%";
    bar.setAttribute("aria-valuenow", Math.round(t));
    bar.setAttribute("aria-valuemax", Math.round(d));
  };
}

/* Slider volume + tombol mute. Disembunyikan otomatis di perangkat tanpa kontrol volume. */
export function bindVolume(range, muteBtn, player, wrap) {
  if (!player.canVolume && wrap) wrap.hidden = true;
  const sync = () => {
    const muted = player.audio.muted || player.audio.volume === 0;
    muteBtn.classList.toggle("is-muted", muted);
    muteBtn.setAttribute("aria-label", muted ? "Unmute" : "Mute");
    if (range) range.value = muted ? 0 : player.audio.volume;
  };
  range?.addEventListener("input", () => player.setVolume(parseFloat(range.value)));
  muteBtn.addEventListener("click", () => {
    if (player.audio.volume === 0) player.setVolume(0.8);
    else player.toggleMute();
  });
  player.on("volume", sync);
  sync();
}
