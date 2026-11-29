# Thumblr Girl — Cinematic Lyric Website

Liquid Glass music player → lyric scene sinematik (editor virtual yang mengetik lirik, miring 3D, bokeh + hati + kilau).
HTML + CSS + Vanilla JavaScript (ES modules), tanpa build step.

## Menjalankan
Klik kanan `index.html` di VS Code → **Open with Live Server**. (ES modules butuh server, jadi tidak bisa dibuka lewat `file://`.)

## Struktur
```
index.html
css/   style.css · player.css · lyrics.css · animations.css
js/    main.js · player.js · lyrics.js · synchronization.js · visualizer.js
assets/audio/thumblr girl.mp3
assets/images/cover.jpg
```

| File | Peran |
|---|---|
| `js/synchronization.js` | **Satu-satunya file untuk edit timing lirik**, judul/artis, warna section |
| `js/player.js` | Satu instance `<audio>` + Web Audio analyser, seek, volume |
| `js/lyrics.js` | Engine scene: lirik → kode, ketikan, kamera, pill, ending |
| `js/visualizer.js` | Waveform audio-reactive + canvas partikel (bokeh, kilau, hati) |
| `js/main.js` | Penghubung, transisi player → scene, loop `requestAnimationFrame` |

## Mengatur sinkronisasi
Semua tampilan dihitung dari `audio.currentTime`, jadi pause, resume, dan seek otomatis akurat.
Timestamp di `TIMELINE` berasal dari analisis sinyal audio (grid bar ±3,9 dtk + onset band vokal), **bukan** dari mendengarkan vokal.
Untuk menyetel dengan telinga: buka scene, putar lagu, lalu tekan **T** tepat saat vokal tiap baris (12×) mulai.
Hasilnya dicetak di console dan disalin ke clipboard — tempel menggantikan nilai `t` di `TIMELINE`.
Jika semua terasa sedikit cepat/lambat, ubah `SONG.offset`.

## Kontrol
Play/Pause · seek (klik/geser bar, ←/→ ±5 dtk) · restart (R) · volume/mute · Space · tombol kembali ke player.
Dock di scene menghilang otomatis saat idle; sentuh layar untuk memunculkannya lagi.
Di iPhone slider volume disembunyikan (iOS mengunci volume ke tombol fisik).
