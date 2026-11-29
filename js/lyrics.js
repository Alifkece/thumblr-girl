/*
  lyrics.js — Cinematic lyric scene (editor virtual yang mengetik lirik).
  Semua state dihitung dari audio.currentTime (lewat parameter t) -> pause/resume/seek
  otomatis akurat, tidak ada timer sendiri yang bisa melenceng dari audio.
*/
import { SONG, MOODS, TIMELINE, DECOYS, ENDING } from "./synchronization.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const hash = (a, b) => {
  let h = (Math.floor(a * 1000) * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

// posisi kamera miring seperti video (zoom, rotX, rotY, rotZ, geser x/y dalam %)
const SHOTS = [
  { z: 1.0,  rx: 7, ry: -6,  rz: -1.0, x: 0,  y: 0 },
  { z: 1.14, rx: 5, ry: -4,  rz: -0.6, x: -1, y: 0 },
  { z: 0.9,  rx: 9, ry: -9,  rz: -1.6, x: 2,  y: 1 },
  { z: 1.08, rx: 6, ry: -5,  rz: -3.4, x: 0,  y: 0 },
  { z: 1.02, rx: 4, ry: -13, rz: -1.0, x: 3,  y: 0 },
];
const INTRO_SHOT = { z: 0.72, rx: 12, ry: -10, rz: -2.2, x: 4, y: 3 };

/* ---------- tokenizer: kode & komentar ---------- */
function tokenize(str, style, circle = [], err = []) {
  const C = circle.map((w) => w.toLowerCase()), E = err.map((w) => w.toLowerCase());
  const deco = (w) => (C.includes(w.toLowerCase()) ? "circ" : E.includes(w.toLowerCase()) ? "err" : null);
  const out = [];
  if (style === "comment") {
    for (const m of str.matchAll(/(\s+)|([A-Za-z0-9]+(?:'[A-Za-z]+)?)|([^A-Za-z0-9\s]+)/g)) {
      const w = m[2] ? m[2].replace(/'/g, "") : null;
      out.push({ c: "cm", s: m[0], deco: w ? deco(w) : null });
    }
  } else {
    for (const m of str.matchAll(/("[^"]*")|([A-Za-z_][A-Za-z0-9_]*)|(\.)|([^A-Za-z_."]+)/g)) {
      if (m[1]) out.push({ c: "str", s: m[1] });
      else if (m[2]) {
        const next = str[m.index + m[2].length];
        out.push({ c: next === "(" ? "fn" : "id", s: m[2], deco: deco(m[2]) });
      } else if (m[3]) out.push({ c: "dot", s: "." });
      else out.push({ c: "pu", s: m[4] });
    }
  }
  let pos = 0;
  out.forEach((t) => { t.start = pos; pos += t.s.length; });
  return out;
}

export class LyricScene {
  constructor() {
    this.el = $("scene");
    this.linesEl = $("lines");
    this.tilt = $("tilt");
    this.pillText = $("pillText");
    this.pillNum = $("pillNum");
    this.sr = $("srLyric");
    this.tabEl = $("tab");
    $("tabName").textContent = SONG.file;

    const durTotal = SONG.duration;
    this.lines = TIMELINE.map((l, i) => {
      const t = l.t + SONG.offset;
      const next = TIMELINE[i + 1];
      const gap = (next ? next.t + SONG.offset : durTotal) - t;
      const raw = l.style === "code" ? l.code : "// " + l.text;
      const tokens = tokenize(raw, l.style, l.circle, l.err);
      const len = raw.length;
      const dur = clamp(len * 0.058, 0.7, Math.min(gap * 0.8, 3.2));
      // jadwal ketikan manusiawi (tidak rata), deterministik
      const w = [];
      for (let j = 0; j < len; j++) {
        let v = 0.55 + hash(i, j) * 0.95;
        const p = raw[j - 1];
        if (p === " ") v *= 1.7;
        if (p && "(.,\"".includes(p)) v *= 1.35;
        if (j === 0) v = 0.3;
        w.push(v);
      }
      const sum = w.reduce((a, b) => a + b, 0);
      let acc = 0;
      const ks = w.map((v) => { acc += v; return 0.04 + (dur - 0.04) * (acc / sum); });
      return { ...l, t, gap, tokens, len, dur, ks, cmd: `> sing("${l.text}")` };
    });

    this.linesEl.insertAdjacentHTML("beforeend", this.lines.map((L, i) =>
      `<div class="row ${L.style}" id="r${i}"><span class="ln">${i + 1}</span><span class="code"></span></div>`).join(""));
    this.rows = this.lines.map((_, i) => $("r" + i));
    this.codes = this.rows.map((r) => r.querySelector(".code"));
    this.rowState = this.lines.map(() => "");

    this.cur = -99;
    this.cam = { ...INTRO_SHOT };
    this.shot = SHOTS[0];
    this.panX = 0; this.panTarget = 0; this.punch = 0;
    this.lineH = 0; this.lastN = 0; this.lastPill = "";
    this.ending = false; this.endT = 0; this.endShown = "";
    this.measure();
    addEventListener("resize", () => { this.measure(); this.cur = -99; });
  }

  measure() { this.lineH = this.rows[0].offsetHeight || 60; }
  introPush() { Object.assign(this.cam, INTRO_SHOT); this.punch = 0.6; }

  indexAt(t) {
    let idx = -1;
    for (let i = 0; i < this.lines.length; i++) { if (this.lines[i].t <= t) idx = i; else break; }
    return idx;
  }

  setMood(name) {
    const m = MOODS[name] || MOODS.amber;
    const [r, g, b] = m.rgb.split(",");
    this.el.style.setProperty("--mr", r); this.el.style.setProperty("--mg", g); this.el.style.setProperty("--mb", b);
    this.el.style.setProperty("--mood", m.hex);
    this.el.style.setProperty("--mood-rgb", m.rgb);
  }

  /* HTML satu baris yang sudah diketik sebanyak n karakter */
  html(L, n, withCursor, idle) {
    let out = "", left = n;
    for (const t of L.tokens) {
      if (left <= 0) break;
      const s = t.s.slice(0, left); left -= s.length;
      let h = `<span class="${t.c}">${esc(s)}</span>`;
      if (t.deco && s.length === t.s.length) {
        // Decoration appears only after the last character, just like the white circle.
        const at = L.t + L.ks[t.start + t.s.length - 1];
        const heart = t.deco === "circ" ? `<svg class="lyric-heart" viewBox="0 0 48 44" aria-hidden="true" focusable="false" data-heart-at="${at}"><path fill="none" pathLength="100" d="M24 38 C20 34 5 24 5 14 C5 4 18 2 24 12 C29 1 43 5 42 15 C41 25 29 34 24 38"/></svg>` : "";
        h = `<span class="${t.deco}">${h}${heart}</span>`;
      }
      out += h;
    }
    if (withCursor) out += `<span class="cur${idle ? " idle" : ""}">${this.popup(L, n)}</span>`;
    return out;
  }

  popup(L, n) {
    if (L.style !== "code" || n < 3 || n >= L.len) return "";
    const tok = L.tokens.find((t) => n > t.start && n < t.start + t.s.length);
    if (!tok || !["fn", "id", "str"].includes(tok.c)) return "";
    const typed = tok.s.slice(0, n - tok.start).replace(/"/g, "");
    if (typed.length < 2) return "";
    const word = tok.s.replace(/"/g, "");
    const d = DECOYS[Math.floor(hash(L.t, tok.start) * DECOYS.length)];
    return `<span class="ac"><span class="it sel"><i>ab</i>${esc(word)}</span><span class="it"><i>ab</i>${esc(d)}</span></span>`;
  }

  /* dipanggil setiap kali baris aktif berganti (termasuk loncat/seek) */
  setCurrent(cur, idx, forward) {
    this.cur = cur;
    this.rows.forEach((row, i) => {
      const d = cur - i;
      row.classList.toggle("is-cur", d === 0);
      row.style.visibility = d > 7 || d < 0 ? "hidden" : "visible";
      row.style.opacity = d < 0 ? 0 : d === 0 ? 1 : Math.max(0, 0.62 - d * 0.12);
      row.style.filter = d <= 0 ? "none" : `blur(${Math.min(6, d * 1.7).toFixed(1)}px)`;
      if (d > 0 && this.rowState[i] !== "full") { this.codes[i].innerHTML = this.html(this.lines[i], 1e9, false); this.rowState[i] = "full"; }
      if (d < 0 && this.rowState[i] !== "") { this.codes[i].innerHTML = ""; this.rowState[i] = ""; }
    });
    this.rowState[cur] = "";                       // paksa render ulang baris aktif
    this.tabEl.style.opacity = Math.max(0, 0.85 - cur * 0.22);
    this.tabEl.style.filter = cur ? `blur(${Math.min(6, cur * 1.6)}px)` : "none";
    const L = this.lines[cur];
    this.setMood(L.mood);
    this.pillNum.textContent = cur + 1;
    this.shot = cur === 0 && idx < 0 ? SHOTS[0] : SHOTS[Math.floor(hash(cur, 3) * SHOTS.length)];
    if (forward) { this.punch = 1; Object.assign(this.cam, { z: this.shot.z * 0.97 }); }
    if (idx >= 0) this.sr.textContent = L.text;
    // Baris baru selalu mulai dari awal barisnya: pan horizontal sisa baris panjang sebelumnya
    // (mis. "and.deny(...)") direset, lalu update() kembali mengikuti kursor dengan halus.
    const startX = this.codes[cur].offsetLeft;
    this.panTarget = Math.min(0, (innerWidth * 0.64 - this.linesEl.offsetLeft) / this.cam.z - startX);
    this.panX = this.panTarget;
  }

  update(t, dt, T, playing) {
    const idx = this.indexAt(t), cur = Math.max(0, idx);
    if (cur !== this.cur) this.setCurrent(cur, idx, cur > this.cur && this.cur !== -99);

    const L = this.lines[cur], el = t - L.t;
    let n = 0;
    if (idx >= 0) { const ks = L.ks; let lo = 0, hi = ks.length; while (lo < hi) { const m = (lo + hi) >> 1; if (ks[m] <= el) lo = m + 1; else hi = m; } n = lo; }
    const idle = n >= L.len || idx < 0 || !playing;
    const state = n + (idle ? "i" : "t");
    if (state !== this.rowState[cur]) {
      if (n > this.lastN && playing) this.punch = Math.max(this.punch, 0.22);
      this.rowState[cur] = state;
      const code = this.codes[cur];
      code.innerHTML = this.html(L, n, true, idle);
      const c = code.querySelector(".cur");
      if (c) {
        const x = code.offsetLeft + c.offsetLeft;
        const cl = this.linesEl.offsetLeft;
        this.panTarget = Math.min(0, (innerWidth * 0.64 - cl) / this.cam.z - x);
      }
    }
    // The existing renderer replaces HTML as each character is typed. Scrub only
    // the new stroke animation from audio time so those replacements never restart
    // the drawing, and pause/backward seeks/replay remain deterministic.
    for (const heart of this.linesEl.querySelectorAll(".lyric-heart")) {
      const path = heart.querySelector("path");
      const animation = path?.getAnimations()[0];
      if (animation) animation.currentTime = clamp((t - Number(heart.dataset.heartAt)) * 1000, 0, 720);
    }
    this.lastN = n;

    // command pill (diketik mengikuti baris)
    if (!this.ending) {
      const p = idx < 0 ? 0 : clamp(el / (L.dur * 1.1), 0, 1);
      const txt = L.cmd.slice(0, Math.ceil(L.cmd.length * p) || 2);
      if (txt !== this.lastPill) { this.lastPill = txt; this.pillText.textContent = txt; }
    } else this.updateEnding(dt);

    // kamera + pan
    const k = REDUCED ? 1 : 1 - Math.exp(-dt * 3);
    const c = this.cam, s = this.shot;
    const portrait = innerHeight > innerWidth ? 0.72 : 1;
    const sway = playing && !REDUCED ? 1 : 0;
    c.z += (s.z - c.z) * k;
    c.rx += (s.rx * portrait - c.rx) * k;
    c.ry += (s.ry * portrait + Math.sin(T * 0.37) * 0.9 * sway - c.ry) * k;
    c.rz += (s.rz + Math.sin(T * 0.5) * 0.35 * sway - c.rz) * k;
    c.x += (s.x - c.x) * k; c.y += (s.y - c.y) * k;
    this.punch *= Math.exp(-dt * 6);
    this.panX += (this.panTarget - this.panX) * (REDUCED ? 1 : 1 - Math.exp(-dt * 6));
    const z = c.z + this.punch * 0.02;
    this.tilt.style.transform = `translate3d(${c.x.toFixed(2)}%,${c.y.toFixed(2)}%,0) scale(${z.toFixed(4)}) rotateX(${c.rx.toFixed(2)}deg) rotateY(${c.ry.toFixed(2)}deg) rotateZ(${c.rz.toFixed(2)}deg)`;
    this.linesEl.style.transform = `translate3d(${this.panX.toFixed(1)}px,${(-cur * this.lineH).toFixed(1)}px,0)`;
  }

  /* ---------- ending ---------- */
  setEnding(on) {
    if (on === this.ending) return;
    this.ending = on; this.endT = 0; this.endShown = "";
    this.el.classList.toggle("is-ending", on);
    if (!on) { this.el.classList.remove("show-end"); this.lastPill = ""; }
  }
  updateEnding(dt) {
    this.endT += dt;
    const e = this.endT, cmd = ENDING.command, cr = ENDING.credit;
    let txt = cmd.slice(0, Math.min(cmd.length, Math.floor(e * 14)));
    if (e > 1.9) txt = cr.slice(0, Math.min(cr.length, Math.floor((e - 1.9) * 10)));
    if (txt !== this.endShown) { this.endShown = txt; this.pillText.textContent = txt || "> "; }
    if (e > ENDING.cardAt) this.el.classList.add("show-end");
  }
}
