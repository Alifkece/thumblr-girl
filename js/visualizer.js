/*
  visualizer.js
  - Waveform: bar audio-reactive di player card (Web Audio AnalyserNode).
  - FX: canvas partikel untuk lyric scene — bokeh, kilau "+", dan hati melayang.
*/
const rand = (a, b) => a + Math.random() * (b - a);
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

export class Waveform {
  constructor(container, count = 28) {
    this.bars = [];
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      container.appendChild(s);
      this.bars.push(s);
    }
    this.vals = new Float32Array(count).fill(0.16);
    this.level = 0;
  }
  update(spectrum, playing, T) {
    const n = this.bars.length;
    let sum = 0;
    for (let i = 0; i < n; i++) {
      let target = 0.16;
      if (playing) {
        if (spectrum) {
          const bin = 1 + Math.floor(Math.pow(i / n, 1.25) * (spectrum.length * 0.62));
          target = 0.14 + (spectrum[bin] / 255) * 0.86;
        } else {
          // fallback jika Web Audio tidak tersedia
          target = 0.2 + 0.55 * Math.abs(Math.sin(T * 3.1 + i * 0.7) * Math.sin(T * 1.3 + i));
        }
      }
      const v = this.vals[i];
      this.vals[i] = v + (target - v) * (target > v ? 0.5 : 0.16);
      this.bars[i].style.transform = `scaleY(${this.vals[i].toFixed(3)})`;
      sum += this.vals[i];
    }
    this.level = playing ? Math.max(0, sum / n - 0.14) : 0;
    return this.level;
  }
}

/* ---------- sprite helpers (di-render sekali, lalu drawImage -> ringan di HP) ---------- */
function heartSprite(rgb, blur) {
  const S = 64, c = document.createElement("canvas");
  c.width = c.height = S;
  const x = c.getContext("2d");
  const draw = (ox, oy, a) => {
    x.fillStyle = `rgba(${rgb},${a})`;
    x.beginPath();
    const X = S / 2 + ox, Y = S / 2 + 3 + oy, s = 20;
    x.moveTo(X, Y + s * 0.5);
    x.bezierCurveTo(X - s * 1.15, Y - s * 0.15, X - s * 0.55, Y - s * 0.95, X, Y - s * 0.4);
    x.bezierCurveTo(X + s * 0.55, Y - s * 0.95, X + s * 1.15, Y - s * 0.15, X, Y + s * 0.5);
    x.fill();
  };
  if (!blur) { draw(0, 0, 1); }
  else for (let i = 0; i < 10; i++) draw(Math.cos(i * 2.4) * 2.6, Math.sin(i * 2.4) * 2.6, 0.2);
  return c;
}
function bokehSprite(rgb) {
  const S = 128, c = document.createElement("canvas");
  c.width = c.height = S;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, `rgba(${rgb},0.42)`);
  g.addColorStop(0.7, `rgba(${rgb},0.26)`);
  g.addColorStop(0.92, `rgba(${rgb},0.34)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = g;
  x.fillRect(0, 0, S, S);
  return c;
}

const HEART_COLORS = ["255,120,180", "255,190,90", "255,255,255", "255,70,135", "240,150,255"];
const BOKEH_COLORS = ["255,70,200", "90,110,255", "255,160,70", "160,90,255", "70,170,255"];

export class FX {
  constructor(canvas) {
    this.cv = canvas;
    this.x = canvas.getContext("2d");
    this.hearts = [];
    this.sprites = {
      hearts: HEART_COLORS.flatMap((c) => [heartSprite(c, false), heartSprite(c, true)]),
      bokeh: BOKEH_COLORS.map(bokehSprite),
    };
    this.resize();
    addEventListener("resize", () => this.resize());
    const small = innerWidth < 700;
    this.bokeh = Array.from({ length: small ? 12 : 16 }, () => this.newBokeh(true));
    this.sparks = Array.from({ length: small ? 26 : 42 }, () => ({
      x: Math.random(), y: Math.random(), r: rand(3, 8), ph: rand(0, 6.28), sp: rand(0.6, 1.8), a: rand(0.25, 0.7),
    }));
    this.maxHearts = small ? 20 : 34;
    this.spawnAcc = 0;
  }
  resize() {
    const d = Math.min(2, devicePixelRatio || 1);
    this.W = innerWidth; this.H = innerHeight;
    this.cv.width = this.W * d; this.cv.height = this.H * d;
    this.x.setTransform(d, 0, 0, d, 0, 0);
  }
  newBokeh(initial) {
    return {
      x: Math.random(), y: initial ? Math.random() : 1.15, r: rand(0.04, 0.1), vx: rand(-0.004, 0.004), vy: -rand(0.002, 0.008),
      s: Math.floor(Math.random() * BOKEH_COLORS.length), a: rand(0.14, 0.34), ph: rand(0, 6.28),
    };
  }
  spawnHeart(burst) {
    this.hearts.push({
      x: burst ? rand(0.25, 0.75) : rand(0, 1), y: burst ? rand(0.55, 0.8) : 1.06,
      s: rand(8, 19), vy: -rand(0.035, 0.095) * (burst ? 1.6 : 1), sw: rand(0, 6.28), amp: rand(8, 26),
      spr: this.sprites.hearts[Math.floor(Math.random() * this.sprites.hearts.length)],
      age: 0, life: rand(6, 11), tilt: rand(-0.4, 0.4),
    });
  }
  burst(n) { for (let i = 0; i < n && this.hearts.length < this.maxHearts + 24; i++) this.spawnHeart(true); }

  draw(dt, T, level, energy = 1) {
    const { x, W, H } = this;
    x.clearRect(0, 0, W, H);
    const k = REDUCED ? 0.25 : 1;
    const step = dt * energy * k;

    // bokeh (di belakang teks secara visual karena alpha rendah)
    for (const b of this.bokeh) {
      b.x += b.vx * step; b.y += b.vy * step;
      if (b.y < -0.2) Object.assign(b, this.newBokeh(false));
      const pulse = 1 + Math.sin(T * 0.9 + b.ph) * 0.08 + level * 0.5;
      const R = b.r * Math.min(W, H) * pulse;
      x.globalAlpha = Math.min(0.7, b.a * (0.8 + level * 1.4));
      x.drawImage(this.sprites.bokeh[b.s], b.x * W - R, b.y * H - R, R * 2, R * 2);
    }
    // kilau "+"
    x.lineWidth = 1;
    for (const s of this.sparks) {
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(T * s.sp + s.ph));
      const X = s.x * W, Y = s.y * H, r = s.r * (0.7 + tw * 0.5);
      x.strokeStyle = `rgba(255,235,255,${(s.a * tw).toFixed(3)})`;
      x.beginPath();
      x.moveTo(X - r, Y); x.lineTo(X + r, Y); x.moveTo(X, Y - r); x.lineTo(X, Y + r);
      x.stroke();
    }
    // hati melayang
    this.spawnAcc += step * (0.9 + level * 5);
    while (this.spawnAcc > 0.34 && this.hearts.length < this.maxHearts) { this.spawnAcc -= 0.34; this.spawnHeart(false); }
    if (this.spawnAcc > 0.34) this.spawnAcc = 0;
    for (let i = this.hearts.length - 1; i >= 0; i--) {
      const h = this.hearts[i];
      h.age += step; h.y += h.vy * step;
      if (h.age > h.life || h.y < -0.1) { this.hearts.splice(i, 1); continue; }
      const a = Math.min(1, h.age / 1.1) * Math.min(1, (h.life - h.age) / 1.4);
      x.globalAlpha = a * 0.9;
      const px = h.x * W + Math.sin(T * 0.8 + h.sw) * h.amp, py = h.y * H;
      if (h.tilt) { x.save(); x.translate(px, py); x.rotate(h.tilt + Math.sin(T + h.sw) * 0.15); x.drawImage(h.spr, -h.s, -h.s, h.s * 2, h.s * 2); x.restore(); }
      else x.drawImage(h.spr, px - h.s, py - h.s, h.s * 2, h.s * 2);
    }
    x.globalAlpha = 1;
  }
}
