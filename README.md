<div align="center">

<!-- Cover di hero.svg = salinan assets/images/cover.jpg (tertanam, supaya tampil di GitHub) -->
<img src="assets/readme/hero.svg" width="760" alt="Thumblr Girl — Cinematic Lyric Website (cover art)">

<p align="center">
A cinematic lyric website that turns a song into a live-typed code editor,<br>
wrapped in a Liquid Glass music player and floating Polaroid memories.
</p>

<p align="center">
<sub><i>Dibuat untuk menghadirkan pengalaman mendengarkan lagu yang lebih personal<br>melalui animasi, efek visual, galeri foto, dan lirik yang tersinkronisasi dengan audio.</i></sub>
</p>

<p align="center">
<a href="https://thumblr-girl.vercel.app/"><img src="assets/readme/btn-preview.svg" width="280" alt="Live Preview — thumblr-girl.vercel.app"></a>
</p>

<p align="center">
<img src="assets/readme/badge-html.svg" height="36" alt="HTML5">
<img src="assets/readme/badge-css.svg" height="36" alt="CSS3 Liquid Glass">
<img src="assets/readme/badge-js.svg" height="36" alt="Vanilla JavaScript ES Modules">
<br>
<img src="assets/readme/badge-audio.svg" height="36" alt="Web Audio API">
<img src="assets/readme/badge-canvas.svg" height="36" alt="Canvas 2D">
<img src="assets/readme/badge-static.svg" height="36" alt="No build step">
</p>

<p align="center">
<a href="#overview"><img src="assets/readme/nav-overview.svg" height="32" alt="Overview"></a>
<a href="#tech-stack"><img src="assets/readme/nav-tech-stack.svg" height="32" alt="Tech Stack"></a>
<a href="#key-features"><img src="assets/readme/nav-key-features.svg" height="32" alt="Features"></a>
<a href="#how-it-works"><img src="assets/readme/nav-how-it-works.svg" height="32" alt="How It Works"></a>
<a href="#installation"><img src="assets/readme/nav-installation.svg" height="32" alt="Installation"></a>
<a href="#mobile-guide"><img src="assets/readme/nav-mobile-guide.svg" height="32" alt="Mobile"></a>
<a href="#hosting-guide"><img src="assets/readme/nav-hosting-guide.svg" height="32" alt="Hosting"></a>
<a href="#sync-configuration"><img src="assets/readme/nav-sync-configuration.svg" height="32" alt="Configuration"></a>
<a href="#customization-guide"><img src="assets/readme/nav-customization-guide.svg" height="32" alt="Customization"></a>
</p>

</div>

<p align="center"><img src="assets/readme/divider.svg" width="100%" alt=""></p>

<a name="overview"></a>
<img src="assets/readme/h-overview.svg" width="100%" alt="Project Overview">

**Thumblr Girl — Cinematic Lyric Website** adalah halaman web statis yang memutar satu lagu sambil mengubah liriknya menjadi baris-baris kode yang diketik secara live di sebuah editor virtual (`thumblr_girl.js`). Kamera miring ala video, bokeh, kilau, dan hati melayang membuat scene-nya terasa seperti potongan film, sementara 10 foto Polaroid melayang mengikuti irama lagu. Semuanya dibangun dengan **HTML, CSS, dan Vanilla JavaScript (ES Modules)** — tanpa framework, tanpa bundler, tanpa dependency yang perlu di-install.

Pengalamannya dibuka dengan **Liquid Glass music player** (cover, waveform, seek bar, volume), lalu saat tombol play ditekan halaman masuk ke mode layar penuh dan berpindah ke scene lirik sinematik, lengkap dengan ending sequence dan end card.

| | |
|---|---|
| **Song** | Thumblr Girl — Original Sound (ganti di `SONG` pada `js/synchronization.js`) |
| **Live preview** | [thumblr-girl.vercel.app](https://thumblr-girl.vercel.app/) |
| **Entry point** | `index.html` |
| **Stack** | HTML5 · CSS3 · Vanilla JavaScript (ES Modules) |
| **Build / install step** | Tidak ada (`package.json` tidak ada) |
| **Lyrics source** | `TIMELINE` lokal di `js/synchronization.js` (tanpa API eksternal) |
| **Durasi lagu** | 0:48 |
| **Local server** | VS Code Live Server (wajib, karena memakai ES Modules) |

<p align="center"><img src="assets/readme/divider.svg" width="100%" alt=""></p>

<a name="tech-stack"></a>
<img src="assets/readme/h-tech-stack.svg" width="100%" alt="Tech Stack">

Daftar di bawah hanya berisi teknologi yang benar-benar dipakai di source code.

| | Technology | Peran di proyek ini |
|:-:|---|---|
| <img src="assets/readme/icon-html.svg" width="34" height="34" alt="HTML5"> | **HTML5** | `index.html` berisi kerangka tiga bagian: scene lirik, player kaca, dan elemen efek (`canvas`, scanline, grain, vignette), lalu memuat `js/main.js` sebagai ES module. |
| <img src="assets/readme/icon-css.svg" width="34" height="34" alt="CSS3"> | **CSS3** | Efek *liquid glass* (`backdrop-filter`), custom properties, `@keyframes`, transform 3D untuk kamera miring, dan media query untuk layar kecil. `prefers-reduced-motion` dihormati di CSS dan JavaScript. |
| <img src="assets/readme/icon-js.svg" width="34" height="34" alt="JavaScript"> | **Vanilla JavaScript** | Enam modul ES: `main`, `player`, `lyrics`, `synchronization`, `visualizer`, dan `gallery`. Semua tampilan dihitung dari `audio.currentTime`. |
| <img src="assets/readme/icon-font.svg" width="34" height="34" alt="Font"> | **Google Fonts** | **JetBrains Mono** (400, 600, 800) untuk tampilan editor dan **Lora** italic (500, 700) untuk baris lirik bergaya komentar. Ada fallback ke Consolas / Georgia. |
| <img src="assets/readme/icon-audio.svg" width="34" height="34" alt="Audio"> | **HTML5 Audio** | Satu instance `<audio>` dipakai bersama oleh player card, dock di scene, dan lyric engine. |
| <img src="assets/readme/icon-wave.svg" width="34" height="34" alt="Waveform"> | **Web Audio API** | `AnalyserNode` menggerakkan 28 bar waveform di player card. |
| <img src="assets/readme/icon-canvas.svg" width="34" height="34" alt="Canvas"> | **Canvas 2D** | Elemen `#fx`: bokeh, kilau `+`, dan hati melayang yang digambar sebagai sprite. |
| <img src="assets/readme/icon-fullscreen.svg" width="34" height="34" alt="Fullscreen"> | **Fullscreen API** | Tombol play meminta mode layar penuh dan keluar otomatis saat kembali ke player (lihat [Requirements and Notes](#requirements-and-notes)). |

<p align="center"><img src="assets/readme/divider.svg" width="100%" alt=""></p>

<a name="key-features"></a>
<img src="assets/readme/h-key-features.svg" width="100%" alt="Key Features">

| | Feature | Deskripsi |
|:-:|---|---|
| <img src="assets/readme/icon-glass.svg" width="34" height="34" alt="Glass"> | **Liquid Glass Player** | Kartu kaca dengan cover, badge status (`READY` / `LIVE LYRICS`), judul dan artis dari `SONG`, waveform, seek bar, tombol restart, dan kontrol volume. |
| <img src="assets/readme/icon-play.svg" width="34" height="34" alt="Play"> | **Satu Sumber Waktu** | Pause, resume, seek, dan restart selalu akurat karena lirik, foto, dan efek dihitung dari `audio.currentTime`, bukan dari timer terpisah. |
| <img src="assets/readme/icon-wave.svg" width="34" height="34" alt="Waveform"> | **Audio-Reactive Waveform** | 28 bar di player card bergerak mengikuti frekuensi audio lewat Web Audio API. |
| <img src="assets/readme/icon-code.svg" width="34" height="34" alt="Code"> | **Lyrics-to-Code Visualization** | Setiap baris tampil sebagai komentar (`// ...`, italic serif) atau diterjemahkan jadi baris kode JavaScript, dengan nomor baris, tab file, dan kata yang dilingkari atau digarisbawahi bergelombang. |
| <img src="assets/readme/icon-pen.svg" width="34" height="34" alt="Typing"> | **Typing Simulation** | Baris kode diketik dengan caret berkedip dan popup autocomplete yang memakai kata-kata `DECOYS`. |
| <img src="assets/readme/icon-film.svg" width="34" height="34" alt="Camera"> | **Cinematic Camera** | Lima preset kamera (zoom, rotasi 3D, geser) bergantian antar baris, plus shot pembuka khusus. |
| <img src="assets/readme/icon-spark.svg" width="34" height="34" alt="Particles"> | **Particle and Film Effects** | Bokeh, kilau, hati melayang, scanline, film grain, dan vignette. Ending memicu ledakan hati. |
| <img src="assets/readme/icon-canvas.svg" width="34" height="34" alt="Gallery"> | **Polaroid Gallery** | 10 foto Polaroid yang muncul sesuai detik lagu. Di desktop melayang naik di sisi lirik; di HP berubah menjadi film strip yang bergeser dari kanan ke kiri di bawah lirik. |
| <img src="assets/readme/icon-controls.svg" width="34" height="34" alt="Dock"> | **Command Pill and Dock** | Pill `> sing("...")` dengan penghitung baris, dan dock kontrol yang menghilang otomatis saat idle lalu muncul lagi saat layar disentuh. |
| <img src="assets/readme/icon-fullscreen.svg" width="34" height="34" alt="Fullscreen"> | **Fullscreen on Play** | Menekan play meminta mode layar penuh, dan tombol kembali ke player keluar dari mode tersebut. Responsif di mobile dan desktop. |
| <img src="assets/readme/icon-heart.svg" width="34" height="34" alt="Ending"> | **Ending Sequence** | Setelah audio selesai muncul perintah `> song.end()`, baris kredit, lalu end card dengan tombol **putar lagi** dan **player**. Seek mundur membatalkan ending. |
| <img src="assets/readme/icon-keyboard.svg" width="34" height="34" alt="Keyboard"> | **Keyboard Controls and Tap-Sync** | `Space`, `←`, `→`, `R`, dan tombol `T` untuk menyetel timing lirik dengan telinga — lihat [Controls](#controls). |

<p align="center"><img src="assets/readme/divider.svg" width="100%" alt=""></p>

<a name="how-it-works"></a>
<img src="assets/readme/h-how-it-works.svg" width="100%" alt="How It Works">

Semua tampilan membaca satu objek `Player` yang membungkus satu elemen audio, jadi tidak ada timer lain yang bisa melenceng dari lagu.

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#3b0834','primaryTextColor':'#fef4ff','primaryBorderColor':'#f056ff','lineColor':'#f056ff','secondaryColor':'#1d0419','tertiaryColor':'#07040f','fontFamily':'monospace'}}}%%
flowchart TD
    A["Browser opens<br/>index.html"] --> B["Load CSS + js/main.js<br/>(ES module)"]
    B --> C["synchronization.js<br/>SONG · MOODS · TIMELINE · ENDING"]
    C --> D["player.js<br/>one shared audio instance"]
    C --> E["lyrics.js<br/>builds the editor scene"]
    C --> F["gallery.js<br/>10 Polaroid photos"]
    D --> G["Glass player card<br/>cover · waveform · seek"]
    G --> H["User presses Play / Space"]
    H --> I["Audio starts +<br/>fullscreen requested"]
    I --> J["Player → lyric scene"]
    J --> K["requestAnimationFrame loop<br/>reads audio.currentTime"]
    K --> L["Typing · camera · gallery<br/>particles · grain"]
    L --> M["Audio ends →<br/>ending sequence + end card"]
```

**Alur singkat:**

1. Browser membuka `index.html`, memuat lima stylesheet, lalu `js/main.js`.
2. `main.js` mengimpor konfigurasi dari `synchronization.js` dan membuat `Player`, `LyricScene`, `FX`, `Waveform`, dan `Gallery`.
3. Judul, artis, dan cover pada player card diisi dari `SONG`.
4. Saat play ditekan (atau `Space`), audio berjalan, mode layar penuh diminta, dan halaman berpindah ke scene lirik.
5. Setiap frame, `requestAnimationFrame` membaca `audio.currentTime` lalu memperbarui lirik, kamera, galeri, dan partikel.
6. Saat audio selesai, ending sequence berjalan dan end card muncul. Seek mundur membatalkan ending.

<p align="center"><img src="assets/readme/divider.svg" width="100%" alt=""></p>

<a name="getting-started"></a>
<img src="assets/readme/h-getting-started.svg" width="100%" alt="Getting Started">

**Yang dibutuhkan:**

- Browser modern.
- [Visual Studio Code](https://code.visualstudio.com/) + ekstensi **Live Server**.
- Koneksi internet (opsional, untuk Google Fonts — lihat [Requirements and Notes](#requirements-and-notes)).

Ini adalah proyek **static frontend**. Tidak ada `package.json` maupun konfigurasi build, jadi **tidak perlu** `npm install`. ES Modules membutuhkan server, jadi halaman **tidak bisa** dibuka lewat `file://` — gunakan Live Server.

**Entry point:** `index.html`

<p align="center"><img src="assets/readme/divider.svg" width="100%" alt=""></p>

<a name="installation"></a>
<img src="assets/readme/h-installation.svg" width="100%" alt="Installation">

<a name="method-a"></a>
<img src="assets/readme/h-method-a.svg" width="70%" alt="Method A — Download ZIP">


1. Buka [halaman repository GitHub](https://github.com/Alifkece/thumblr-girl) proyek ini.
2. Klik tombol **Code**, lalu pilih **Download ZIP**.
3. Extract file ZIP yang sudah diunduh.
4. Buka **folder root hasil extract** di Visual Studio Code (folder yang berisi `index.html`, karena path asset bersifat relatif terhadap file tersebut).
5. Install ekstensi **Live Server** jika belum ada.
6. Buka `index.html` di root proyek.
7. Klik kanan pada file, lalu pilih **Open with Live Server**.
8. Tekan tombol play di browser dan nikmati pengalamannya.

<a name="method-b"></a>
<img src="assets/readme/h-method-b.svg" width="70%" alt="Method B — Git Clone">


```bash
git clone https://github.com/Alifkece/thumblr-girl.git
```

Masuk ke folder hasil clone:

```bash
cd thumblr-girl
```

Buka di VS Code:

```bash
code .
```

Lanjutkan dengan langkah 5–8 pada Method A.

<a name="controls"></a>
<img src="assets/readme/h-controls.svg" width="70%" alt="Controls">


| Input | Aksi |
|---|---|
| **Play button** | Memulai lagu, meminta mode layar penuh, dan membuka scene lirik. |
| `Space` | Play / pause (dari player: memulai lagu). |
| `←` / `→` | Mundur / maju 5 detik. Juga berlaku saat seek bar sedang fokus. |
| `R` | Putar ulang dari awal. |
| `T` | **Tap-sync** (hanya di scene): tekan tepat saat vokal tiap baris mulai. |
| **Seek bar** | Klik atau geser untuk pindah posisi. |
| **Volume / mute** | Tersedia di player card dan dock. Di iPhone slider volume disembunyikan karena iOS mengunci volume ke tombol fisik. |
| **Tombol kembali** | Kembali ke player dan keluar dari mode layar penuh. |
| **Sentuh layar** | Memunculkan dock yang menghilang otomatis saat idle. |
| **End card** | **putar lagi** mengulang lagu, **player** kembali ke player card. |

> [!NOTE]
> Tap-sync mencatat satu timestamp per baris `TIMELINE`. Setelah semua baris selesai ditekan, hasilnya dicetak di console dan disalin ke clipboard, siap ditempel menggantikan nilai `t` di `TIMELINE`.

<p align="center"><img src="assets/readme/divider.svg" width="100%" alt=""></p>

<a name="mobile-guide"></a>
<img src="assets/readme/h-mobile-guide.svg" width="100%" alt="Mobile Guide">

Website ini dirancang responsif, jadi bisa langsung dinikmati di HP lewat browser — tanpa install aplikasi.

**Cara pakai di HP:**

1. Buka [thumblr-girl.vercel.app](https://thumblr-girl.vercel.app/) di browser HP (Chrome atau Safari).
2. Naikkan **volume media** HP kamu.
3. Ketuk tombol **play** di player kaca. Di Android dan iPad halaman otomatis masuk ke **mode layar penuh**, lalu lirik mulai diketik.
4. Ketuk layar kapan saja untuk memunculkan **dock** kontrol (pause/play, restart, seek bar, volume, dan tombol kembali). Dock menghilang sendiri saat idle.
5. Di akhir lagu, ketuk **putar lagi** untuk mengulang atau **player** untuk kembali ke kartu player.

| Aksi di HP | Fungsi |
|---|---|
| Ketuk **play** | Memulai lagu dan membuka scene lirik. |
| Ketuk layar | Memunculkan dock kontrol. |
| Geser **seek bar** | Pindah ke bagian lagu mana pun. |
| Ketuk **tombol kembali** | Kembali ke player dan keluar dari mode layar penuh. |
| Putar HP | Portrait menampilkan galeri sebagai **film strip** di bawah lirik; landscape memakai tampilan foto melayang seperti desktop. |

> [!NOTE]
> **iPhone (Safari)** tidak mendukung Fullscreen API untuk halaman web biasa, jadi scene tampil memenuhi layar tanpa mode layar penuh sungguhan. Slider volume juga disembunyikan di iPhone; gunakan tombol volume fisik.

**Mencoba dari laptop ke HP (saat development):**

1. Pastikan laptop dan HP terhubung ke **Wi-Fi yang sama**.
2. Jalankan proyek dengan **Live Server** di VS Code.
3. Di HP, buka `http://IP-LAPTOP:PORT/` — misalnya `http://192.168.1.10:5500/`. Port Live Server tampil di status bar VS Code, dan IP laptop bisa dicek dengan `ipconfig` (Windows) atau `ifconfig` / `ip a` (macOS / Linux).
4. Jika halaman tidak terbuka, izinkan koneksi masuk pada port tersebut di firewall laptop.

**Kalau audio tidak berbunyi:** ketuk tombol play sekali lagi (browser membatasi autoplay), lalu cek volume media dan pastikan HP tidak dalam mode senyap.

<p align="center"><img src="assets/readme/divider.svg" width="100%" alt=""></p>

<a name="hosting-guide"></a>
<img src="assets/readme/h-hosting-guide.svg" width="100%" alt="Hosting Guide">

Karena ini situs statis (tanpa build), kamu bisa mem-publish-nya gratis lewat **GitHub** (menyimpan kode) dan **Vercel** (hosting dengan link `.vercel.app`). Alternatifnya, **GitHub Pages**.

> [!IMPORTANT]
> Pastikan `index.html` berada di **root repository** (sejajar dengan folder `css/`, `js/`, dan `assets/`), bukan di dalam folder lain. Kalau hasil extract ZIP punya folder bertingkat, upload isi folder yang berisi `index.html`.

<img src="assets/readme/h-hosting-github.svg" width="70%" alt="Langkah 1 — Upload ke GitHub">


**Cara A — lewat browser (paling mudah):**

1. Login ke [github.com](https://github.com), klik tombol **+** di pojok kanan atas, lalu **New repository**.
2. Isi nama repository (misalnya `thumblr-girl`), pilih **Public**, lalu klik **Create repository**.
3. Klik **uploading an existing file**, lalu **drag & drop seluruh isi folder proyek** (`index.html`, `css/`, `js/`, `assets/`, dan `README.md`).
4. Tunggu upload selesai, tulis pesan commit (misalnya `first commit`), lalu klik **Commit changes**.

**Cara B — lewat Git:**

```bash
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/Alifkece/thumblr-girl.git
git push -u origin main
```

<img src="assets/readme/h-hosting-vercel.svg" width="70%" alt="Langkah 2 — Deploy ke Vercel">


1. Buka [vercel.com](https://vercel.com) lalu **Sign Up** dengan akun GitHub.
2. Klik **Add New…** → **Project**.
3. Pada **Import Git Repository**, pilih repository `thumblr-girl`. Jika belum muncul, klik **Adjust GitHub App Permissions** dan izinkan akses ke repository tersebut.
4. Di halaman konfigurasi, biarkan **Framework Preset** di **Other**. Kosongkan **Build Command** dan **Output Directory**, dan biarkan **Root Directory** di `./`.
5. Klik **Deploy** dan tunggu sekitar satu menit.
6. Selesai! Kamu mendapat link seperti `https://nama-project.vercel.app`. Untuk mengganti nama atau menambah domain sendiri, buka **Settings** → **Domains** di project Vercel.

Setiap kali kamu **push** perubahan ke branch `main`, Vercel otomatis men-deploy ulang.

<img src="assets/readme/h-hosting-pages.svg" width="70%" alt="Alternatif — GitHub Pages">


1. Buka repository di GitHub, lalu **Settings** → **Pages**.
2. Pada **Build and deployment**, pilih **Source: Deploy from a branch**.
3. Pilih **Branch: `main`** dan folder **`/ (root)`**, lalu klik **Save**.
4. Tunggu satu sampai dua menit. Link situs akan tampil di bagian atas halaman Pages, dengan format `https://USERNAME.github.io/NAMA-REPO/`.

**Memperbarui situs setelah ada perubahan:**

- **Lewat browser:** buka repository → **Add file** → **Upload files**, timpa file yang berubah, lalu **Commit changes**.
- **Lewat Git:**

```bash
git add .
git commit -m "update"
git push
```

Vercel atau GitHub Pages akan memperbarui situs secara otomatis setelah push.

**Kalau ada masalah:**

| Masalah | Solusi |
|---|---|
| Muncul **404** atau halaman kosong | `index.html` belum ada di root repository. Pindahkan file ke root, atau atur **Root Directory** di Vercel ke folder yang benar. |
| Foto, audio, atau cover tidak muncul | Hosting membedakan **huruf besar/kecil**. Pastikan nama file sama persis dengan yang ada di kode (misalnya `photo-01.jpg`, bukan `Photo-01.JPG`). |
| Perubahan belum terlihat | Tunggu deploy selesai, lalu **hard refresh** (`Ctrl + Shift + R`). |
| Gagal deploy di Vercel | Buka tab **Deployments**, klik deploy yang gagal, dan baca log-nya. Pastikan Build Command dikosongkan. |

<p align="center"><img src="assets/readme/divider.svg" width="100%" alt=""></p>

<a name="project-structure"></a>
<img src="assets/readme/h-project-structure.svg" width="100%" alt="Project Structure">


```text
thumblr-girl/
├── assets/
│   ├── audio/
│   │   └── thumblr girl.mp3
│   ├── images/
│   │   ├── cover.jpg
│   │   └── gallery/
│   │       ├── photo-01.jpg … photo-10.jpg
│   │       └── README.md
│   └── readme/            # SVG untuk README (hero, heading, badge, ikon)
├── css/
│   ├── style.css
│   ├── player.css
│   ├── lyrics.css
│   ├── animations.css
│   └── gallery.css
├── js/
│   ├── main.js
│   ├── player.js
│   ├── lyrics.js
│   ├── synchronization.js
│   ├── visualizer.js
│   └── gallery.js
├── index.html
└── README.md
```

| Path | Fungsi |
|---|---|
| `js/synchronization.js` | **File utama untuk konfigurasi**: `SONG`, `MOODS`, `TIMELINE`, `DECOYS`, dan `ENDING`. |
| `js/main.js` | Penghubung semua modul: transisi player ↔ scene, fullscreen, keyboard, loop `requestAnimationFrame`. |
| `js/player.js` | Satu instance `<audio>`, seek, volume, dan state play/pause. |
| `js/lyrics.js` | Engine scene: lirik → kode, ketikan, kamera, pill, dan ending. |
| `js/visualizer.js` | Waveform audio-reactive dan canvas partikel (bokeh, kilau, hati). |
| `js/gallery.js` | Galeri Polaroid dan konfigurasi `PHOTOS`. |
| `css/` | Styling: dasar, player kaca, scene lirik, animasi, dan galeri. |
| `assets/audio/` | File audio lagu. |
| `assets/images/` | `cover.jpg` dan 10 foto galeri. Salinan cover tertanam di `assets/readme/hero.svg`. |
| `assets/readme/` | Semua SVG untuk README, memakai palet yang sama dengan web (magenta glass, kursor pink, aksen amber). |

<p align="center"><img src="assets/readme/divider.svg" width="100%" alt=""></p>

<a name="sync-configuration"></a>
<img src="assets/readme/h-sync-configuration.svg" width="100%" alt="Sync Configuration">

Semua pengaturan lagu dan timing ada di `js/synchronization.js`. Ringkasan struktur yang dipakai saat ini:

```js
export const SONG = {
  title: "Thumblr Girl",
  artist: "Original Sound",
  audio: "assets/audio/thumblr%20girl.mp3",
  cover: "assets/images/cover.jpg",
  file: "thumblr_girl.js",   // nama tab di editor virtual
  duration: 48.11,           // cadangan sebelum metadata audio terbaca
  offset: 0,                 // geser semua baris (detik, boleh negatif)
};

export const TIMELINE = [
  { t: 1.2, text: "...", style: "comment", mood: "amber", circle: ["..."] },
  { t: 4.8, text: "...", style: "code", mood: "amber", code: '...' },
  // 12 baris
];
```

| Export | Fungsi |
|---|---|
| `SONG` | Judul, artis, path audio dan cover, nama tab editor, durasi cadangan, dan `offset`. |
| `MOODS` | Warna tiap section: `amber`, `cyan`, `magenta`, `yellow`, `pink` (masing-masing `hex` dan `rgb`). |
| `TIMELINE` | Daftar baris lirik beserta waktunya. |
| `DECOYS` | Kata-kata untuk popup autocomplete saat mengetik (dekoratif). |
| `ENDING` | `command` (perintah di terminal), `credit` (baris kredit), dan `cardAt` (detik sejak lagu berakhir saat end card muncul). |

<details>
<summary><b>Detail field <code>TIMELINE</code></b></summary>

<br>

| Field | Arti |
|---|---|
| `t` | Detik (`audio.currentTime`) saat vokal baris itu mulai terdengar. |
| `text` | Teks lirik sesuai aslinya. |
| `style` | `"comment"` menampilkan lirik apa adanya (italic serif). `"code"` menerjemahkannya jadi baris kode. |
| `code` | (style `"code"`) baris kode yang diketik. |
| `mood` | Warna section, salah satu kunci `MOODS`. |
| `circle` | Kata yang dilingkari setelah selesai diketik. |
| `err` | Kata yang digarisbawahi bergelombang merah. |

</details>

> [!IMPORTANT]
> Path asset di `audio` dan `cover` bersifat **relatif terhadap `index.html`**. Spasi pada nama file audio ditulis sebagai `%20` (`thumblr%20girl.mp3`).

<p align="center"><img src="assets/readme/divider.svg" width="100%" alt=""></p>

<a name="polaroid-gallery"></a>
<img src="assets/readme/h-gallery.svg" width="100%" alt="Polaroid Gallery">

Galeri berisi **10 foto** yang dikonfigurasi di array `PHOTOS` pada `js/gallery.js`. Posisi tiap foto dihitung dari `audio.currentTime`, jadi pause, seek, dan restart selalu sinkron dengan lagu.

| Layar | Perilaku |
|---|---|
| **Desktop / tablet** (lebar ≥ 700px) | Foto melayang dari bawah ke atas di sisi kiri atau kanan area lirik, dengan rotasi dan ayunan halus. |
| **HP** (lebar < 700px) | Foto menjadi **film strip** di bawah lirik: bergeser horizontal dari kanan ke kiri dengan lubang film yang ikut bergerak. |

**Tutorial: mengganti foto**

1. Siapkan foto kamu. Format apa pun boleh (potret, lanskap, atau persegi) dan **tidak perlu di-crop** — rasio aslinya dipertahankan. Saran sisi terpanjang sekitar **1000–1600 px** agar file tetap ringan.
2. Ubah nama file jadi `photo-01.jpg`, `photo-02.jpg`, … sampai `photo-10.jpg`. Urutan nomor = urutan foto muncul mengikuti lagu.
3. Buka folder `assets/images/gallery/` di proyek, lalu **timpa** file lama dengan file baru yang namanya sama. Tidak ada kode yang perlu diubah.
4. Jalankan ulang Live Server dan muat ulang halaman dengan **hard refresh** (`Ctrl + Shift + R`, atau `Cmd + Shift + R` di macOS) supaya browser tidak memakai foto lama dari cache.
5. Tekan play dan cek hasilnya. Foto pertama muncul di sekitar detik ke-2.

**Kalau foto bukan `.jpg`** (misalnya `.png` atau `.webp`): buka `js/gallery.js`, cari array `PHOTOS` di bagian atas, lalu ubah nilai `src` pada foto yang bersangkutan.

```js
{ src: "assets/images/gallery/photo-01.png", at: 1.6, /* ... */ },
```

**Mengganti tulisan di bawah foto** — ubah `caption` pada foto yang bersangkutan di `PHOTOS`. Isi `""` jika ingin foto tanpa tulisan.

**Memakai kurang dari 10 foto** — cukup hapus file fotonya; foto yang tidak ditemukan otomatis disembunyikan dan tidak membuat error. Untuk hasil yang rapi, hapus juga baris foto tersebut dari `PHOTOS`.

**Menambah foto** — tambahkan satu baris baru di `PHOTOS` dengan `src` ke foto barumu dan `at` (detik lagu saat foto mulai muncul) yang berbeda dari foto lain.

**Sudah di-deploy lewat GitHub + Vercel?** Commit dan push foto barumu ke repository. Jika Vercel terhubung ke repo tersebut, situs akan otomatis dideploy ulang dengan foto yang baru.

| Field `PHOTOS` | Arti |
|---|---|
| `src` | Path foto. |
| `at` | Detik lagu saat foto mulai muncul. |
| `side`, `x` | Sisi (`"left"` / `"right"`) dan posisi horizontal (0–1) pada layout desktop. |
| `life` | Lama perjalanan foto (detik audio). |
| `rot`, `swing`, `drift` | Rotasi dasar, ayunan, dan geser horizontal. |
| `size`, `caption` | Skala relatif dan tulisan tangan opsional (`""` = tanpa caption). |

<p align="center"><img src="assets/readme/divider.svg" width="100%" alt=""></p>

<a name="customization-guide"></a>
<img src="assets/readme/h-customization-guide.svg" width="100%" alt="Customization Guide">

Hampir semua perubahan dilakukan di `js/synchronization.js`.

**Judul, artis, cover, dan audio**

```js
title: "Thumblr Girl",
artist: "Original Sound",       // ganti sesuai nama artis
audio: "assets/audio/thumblr%20girl.mp3",
cover: "assets/images/cover.jpg",
```

**Timing lirik** — dua cara:

- Ubah nilai `t` pada `TIMELINE` secara manual.
- Atau buka scene, putar lagu, lalu tekan **T** tepat saat vokal tiap baris mulai (tap-sync), kemudian tempel hasilnya dari clipboard.

Jika semua baris terasa sedikit cepat atau lambat, cukup ubah `SONG.offset`.

**Warna section** — pilih `mood` per baris: `amber`, `cyan`, `magenta`, `yellow`, atau `pink`. Warna masing-masing ada di `MOODS`.

**Ending** — ubah `command`, `credit`, dan `cardAt` pada `ENDING`.

**Foto galeri** — lihat bagian [Polaroid Gallery](#polaroid-gallery).

**Lagu lain** — ganti file audio dan cover, perbarui `SONG`, lalu tulis ulang `TIMELINE` (jumlah baris bebas) dan sesuaikan waktu `at` pada `PHOTOS` dengan durasi lagu baru.

<p align="center"><img src="assets/readme/divider.svg" width="100%" alt=""></p>

<a name="requirements-and-notes"></a>
<img src="assets/readme/h-requirements-and-notes.svg" width="100%" alt="Requirements and Notes">

- Jalankan di **browser modern**. Kompatibilitas lintas browser belum diuji secara menyeluruh.
- **Wajib memakai server lokal** (misalnya Live Server) karena proyek memakai ES Modules; membuka lewat `file://` tidak akan berjalan.
- **Google Fonts** (JetBrains Mono dan Lora) dimuat dari internet. Tanpa koneksi, tampilan memakai fallback Consolas / Georgia.
- **Autoplay dibatasi browser.** Audio dimulai lewat tombol play (interaksi pengguna).
- Menekan play **meminta mode layar penuh**; browser dapat menolaknya. **iPhone (Safari) tidak mendukung Fullscreen API** untuk elemen biasa, jadi di sana scene tetap memenuhi layar tanpa mode layar penuh sungguhan.
- Player punya penyesuaian untuk layar sempit (lebar ≤ 420px), pendek (tinggi ≤ 660px), dan landscape pendek. Scene lirik juga punya penyesuaian untuk orientasi landscape dan layar ≤ 520px.
- Animasi dikurangi atau dimatikan pada perangkat dengan preferensi **reduced motion**.
- Untuk debugging, objek `window.TG` (`player`, `scene`, `fx`) tersedia di console.
- README ini sengaja tidak memuat lirik lagu.

<p align="center"><img src="assets/readme/divider.svg" width="100%" alt=""></p>

<a name="credits"></a>
<img src="assets/readme/h-credits.svg" width="100%" alt="Credits">

- **Lagu:** *Thumblr Girl* — Original Sound.
- **Typography:** [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) dan [Lora](https://fonts.google.com/specimen/Lora) via Google Fonts.
- **Code:** `By Aliftzy-Codes`.

Lagu, foto, dan file audio adalah milik pemiliknya masing-masing. Belum ada file `LICENSE` di repository ini.

<p align="center"><img src="assets/readme/divider.svg" width="100%" alt=""></p>

<div align="center">

<img src="assets/readme/footer.svg" width="760" alt="Thumblr Girl — Code By Aliftzy-Codes">

</div>
