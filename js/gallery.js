/*
  gallery.js — 10 Polaroid melayang (bawah -> atas), disinkronkan ke audio.currentTime.
  Tidak ada timer sendiri: posisi setiap foto = f(waktu audio), jadi pause, resume,
  seek, restart, dan replay otomatis akurat. Ganti foto cukup di PHOTOS di bawah.
*/
import { SONG } from "./synchronization.js";

// ===== SATU-SATUNYA tempat konfigurasi galeri =====
// src     : path foto (ganti file di assets/images/gallery/, atau ubah ekstensi di sini)
// at      : detik lagu saat foto mulai muncul dari bawah (berdasarkan durasi 48.11 dtk)
// side    : "left" | "right" -> area kosong di sisi lirik
// x       : posisi horizontal dalam lajur sisi (0..1)
// life    : lama perjalanan bawah -> atas (detik audio)
// rot     : rotasi dasar (deg), swing: ayunan (deg), drift: geser horizontal (px)
// size    : skala relatif, caption: tulisan tangan opsional ("" = tanpa caption)
export const PHOTOS = [
  { src: "assets/images/gallery/photo-01.jpg", at: 1.6,  side: "left",  x: 0.35, life: 13.5, rot: -6, swing: 3.2, drift: 26, size: 1.0,  caption: "you make ordinary days glow" },
  { src: "assets/images/gallery/photo-02.jpg", at: 5.4,  side: "right", x: 0.55, life: 12.5, rot: 5,  swing: 2.6, drift: 22, size: 0.95, caption: "my favorite kind of beautiful" },
  { src: "assets/images/gallery/photo-03.jpg", at: 9.3,  side: "left",  x: 0.6,  life: 14.0, rot: 4,  swing: 3.8, drift: 30, size: 0.9,  caption: "a little closer to forever" },
  { src: "assets/images/gallery/photo-04.jpg", at: 13.2, side: "right", x: 0.3,  life: 13.0, rot: -7, swing: 2.9, drift: 24, size: 1.05, caption: "you feel like my favorite place" },
  { src: "assets/images/gallery/photo-05.jpg", at: 17.4, side: "left",  x: 0.4,  life: 12.0, rot: -3, swing: 2.2, drift: 32, size: 0.95, caption: "every little thing reminds me of you" },
  { src: "assets/images/gallery/photo-06.jpg", at: 21.3, side: "right", x: 0.65, life: 13.8, rot: 8,  swing: 3.5, drift: 20, size: 1.0,  caption: "my sweetest hello" },
  { src: "assets/images/gallery/photo-07.jpg", at: 25.2, side: "left",  x: 0.5,  life: 12.6, rot: 6,  swing: 2.7, drift: 28, size: 0.9,  caption: "if only moments could stay" },
  { src: "assets/images/gallery/photo-08.jpg", at: 29.4, side: "right", x: 0.4,  life: 13.2, rot: -5, swing: 3.1, drift: 26, size: 0.95, caption: "still choosing you, every day" },
  { src: "assets/images/gallery/photo-09.jpg", at: 33.5, side: "left",  x: 0.3,  life: 12.4, rot: -8, swing: 3.6, drift: 22, size: 1.0,  caption: "my favorite memory is you" },
  { src: "assets/images/gallery/photo-10.jpg", at: 38.0, side: "right", x: 0.5,  life: 12.0, rot: 3,  swing: 2.4, drift: 30, size: 1.0,  caption: "always a little more, with you" },
];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (p) => p * p * (3 - 2 * p);
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
// HP: selisih waktu terkecil antar foto -> menentukan kecepatan slide agar foto tidak saling tindih
const MIN_GAP = Math.min(...PHOTOS.slice(1).map((p, i) => p.at - PHOTOS[i].at));

export class Gallery {
  constructor(root) {
    this.root = root;
    this.after = 0;        // detik sejak lagu selesai (hanya agar foto terakhir selesai dengan anggun)
    this.items = PHOTOS.map((cfg, i) => {
      const el = document.createElement("figure");
      el.className = "polaroid";
      const img = new Image();
      img.alt = "";
      img.decoding = "async";
      el.appendChild(img);
      if (cfg.caption) {
        const cap = document.createElement("figcaption");
        cap.textContent = cfg.caption;
        el.appendChild(cap);
      }
      root.appendChild(el);
      const it = { cfg, el, img, i, ready: false, ar: 1, w: 0, h: 0, shown: false };
      img.addEventListener("load", () => { it.ready = true; it.ar = img.naturalWidth / img.naturalHeight; this.size(it); });
      img.addEventListener("error", () => { it.ready = false; el.hidden = true; });
      img.src = cfg.src;
      return it;
    });
    // film strip (hanya tampil di HP): bingkai bergerak + lubang film di belakang foto
    this.strip = document.createElement("div");
    this.strip.id = "filmStrip";
    this.strip.setAttribute("aria-hidden", "true");
    root.prepend(this.strip);
    this.measure();
    document.fonts.ready.then(() => this.items.forEach((it) => it.ready && this.size(it)));
    addEventListener("resize", () => this.measure());
  }

  measure() {
    this.W = innerWidth; this.H = innerHeight;
    this.small = this.W < 700;
    if (this.small) {
      // HP: foto jadi film strip yang meluncur kanan -> kiri di bawah lirik, di atas command pill
      const top = this.H * 0.52 + 58, bottom = this.H - 72;
      const avail = Math.max(110, bottom - top);
      this.base = clamp((avail - 28) / 1.3, 64, Math.min(this.W * 0.3, 120));
      this.stripH = this.base * 1.3 + 28;
      this.stripTop = top + Math.max(0, (avail - this.stripH) / 2);
      this.speed = (this.base * 1.3) / MIN_GAP;     // px per detik lagu (konstan -> jarak antar foto rapi)
      this.strip.style.display = "block";
      this.strip.style.top = this.stripTop.toFixed(1) + "px";
      this.strip.style.height = this.stripH.toFixed(1) + "px";
    } else {
      // sisi terpanjang foto (px) — proporsional viewport, bukan ukuran tetap per foto
      this.base = clamp(Math.min(this.W * 0.12, this.H * 0.24), 110, 210);
      this.strip.style.display = "none";
    }
    this.items.forEach((it) => it.ready && this.size(it));
  }

  /* bingkai mengikuti foto: lebar/tinggi dihitung dari naturalWidth/naturalHeight */
  size(it) {
    const L = this.base * it.cfg.size;
    const w = it.ar >= 1 ? L : L * it.ar;
    const h = it.ar >= 1 ? L / it.ar : L;
    it.img.style.width = w.toFixed(1) + "px";
    it.img.style.height = h.toFixed(1) + "px";
    it.el.style.setProperty("--pad", Math.max(5, L * 0.055).toFixed(1) + "px");
    // Fit only the caption within the existing bottom border; never resize the photo/frame.
    const cap = it.el.querySelector("figcaption");
    if (cap) {
      let fontSize = Math.max(5, L * 0.055) * 1.75;
      cap.style.fontSize = fontSize.toFixed(2) + "px";
      while (cap.scrollHeight > cap.clientHeight || cap.scrollWidth > cap.clientWidth) {
        if (fontSize <= 3) break;
        fontSize -= 0.25;
        cap.style.fontSize = fontSize.toFixed(2) + "px";
      }
    }
    it.w = it.el.offsetWidth || w; it.h = it.el.offsetHeight || h;
  }

  update(t, dt, duration, ended, activeRow) {
    // waktu galeri = waktu audio; setelah lagu selesai, lanjut sebentar agar foto keluar dengan halus
    this.after = ended ? this.after + dt : 0;
    const scale = duration > 0 ? duration / SONG.duration : 1;
    const time = ended ? duration + this.after : t;

    // kotak lirik aktif (untuk melindungi teks)
    let box = null;
    if (activeRow) {
      const code = activeRow.querySelector(".code");
      const r = (code || activeRow).getBoundingClientRect();
      if (r.width > 0) box = { l: r.left - 24, r: r.right + 40, t: r.top - 24, b: r.bottom + 24 };
    }

    if (this.small) { this.slide(time / scale, box); return; }

    for (const it of this.items) {
      const c = it.cfg;
      const skip = false;
      const start = c.at * scale;
      const life = c.life;
      const p = (time - start) / life;
      const vis = it.ready && !skip && p >= 0 && p <= 1;
      if (!vis) { if (it.shown) { it.el.style.opacity = 0; it.el.style.visibility = "hidden"; it.shown = false; } continue; }
      if (!it.shown) { it.el.style.visibility = "visible"; it.shown = true; }

      const W = this.W, H = this.H;
      const w = it.w, h = it.h;
      // lajur sisi kiri / kanan (zona tengah dibiarkan untuk lirik)
      const lane = 0.24;
      const laneL = c.side === "left" ? 0.02 * W : W - lane * W - 0.02 * W;
      const xBase = laneL + (lane * W - w) * c.x;
      const k = REDUCED ? 0.3 : 1;
      const yy = H + 30 - ease(p) * 0.15 * (H + h) - p * 0.85 * (H + h + 60);
      const ph = c.at * 1.7 + it.i;
      const xx = xBase + Math.sin(p * Math.PI * (1.4 + it.i * 0.07) + ph) * c.drift * k;
      const rot = c.rot + Math.sin(p * Math.PI * (2.2 + (it.i % 3) * 0.35) + ph) * c.swing * k;
      const fade = clamp(p / 0.1, 0, 1) * clamp((1 - p) / 0.14, 0, 1);

      // jangan menutupi lirik aktif: redupkan bila bertabrakan
      let guard = 1;
      if (box && xx < box.r && xx + w > box.l && yy < box.b && yy + h > box.t) guard = 0.18;

      it.el.style.opacity = (ease(fade) * guard).toFixed(3);
      it.el.style.transform = `translate3d(${xx.toFixed(1)}px,${yy.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg)`;
    }
  }

  /* HP: film strip — posisi x murni fungsi waktu audio (pause/seek/restart tetap sinkron) */
  slide(tt, box) {
    const W = this.W, k = REDUCED ? 0.3 : 1;
    this.strip.style.setProperty("--sx", (-(tt * this.speed) % 20).toFixed(1) + "px");
    const yc = this.stripTop + this.stripH / 2;
    for (const it of this.items) {
      const c = it.cfg;
      const x = W + 24 - (tt - c.at) * this.speed;
      const vis = it.ready && tt >= c.at && x > -it.w - 30;
      if (!vis) { if (it.shown) { it.el.style.opacity = 0; it.el.style.visibility = "hidden"; it.shown = false; } continue; }
      if (!it.shown) { it.el.style.visibility = "visible"; it.shown = true; }
      const y = yc - it.h / 2 + Math.sin(tt * 1.7 + it.i * 2.1) * 1.6 * k;      // getar halus ala proyektor film
      const rot = c.rot * 0.22 + Math.sin(tt * 1.1 + it.i) * 0.7 * k;
      let guard = 1;
      if (box && x < box.r && x + it.w > box.l && y < box.b && y + it.h > box.t) guard = 0.5;
      it.el.style.opacity = guard.toFixed(3);
      it.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg)`;
    }
  }
}