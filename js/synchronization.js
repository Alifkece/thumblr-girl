/*
  synchronization.js — SATU-SATUNYA file yang perlu diedit untuk mengatur timing lirik.

  t      : detik (audio.currentTime) saat vokal baris itu MULAI terdengar
  text   : lirik persis seperti aslinya (jangan diubah)
  style  : "comment" -> lirik tampil apa adanya (italic serif, seperti baris "// ..." di video)
           "code"    -> lirik diterjemahkan jadi baris kode (kata & urutan sama)
  code   : (style "code") baris kode yang diketik
  circle : kata yang dilingkari setelah selesai diketik
  err    : kata yang digarisbawahi bergelombang merah
  mood   : warna section -> amber | cyan | magenta | yellow | pink

  Cara menyetel ulang timing dengan telinga: buka scene, tekan tombol T tepat saat
  vokal tiap baris mulai. Hasilnya muncul di console (dan dicopy ke clipboard)
  dalam format yang bisa langsung ditempel ke TIMELINE di bawah.
*/

export const SONG = {
  title: "Thumblr Girl",
  artist: "G-Eazy",            // ganti sesuai nama artis
  audio: "assets/audio/thumblr%20girl.mp3",
  cover: "assets/images/cover.jpg",
  file: "thumblr_girl.js",             // nama tab di editor virtual
  duration: 48.11,                      // fallback sebelum metadata audio terbaca
  // Cadangan kalau vokal terlambat/terlalu cepat: geser semua baris (detik, bisa negatif)
  offset: 0,
};

export const MOODS = {
  amber:   { hex: "#ffc24a", rgb: "255,170,60"  },
  cyan:    { hex: "#3fe3ff", rgb: "60,200,255"  },
  magenta: { hex: "#ff52d9", rgb: "255,70,210"  },
  yellow:  { hex: "#fff04a", rgb: "255,230,60"  },
  pink:    { hex: "#ff7cc4", rgb: "255,110,190" },
};

export const TIMELINE = [
  { t: 1.2,  text: "Missing everything you say",               style: "comment", mood: "amber",   circle: ["you"] },
  { t: 4.8,  text: "It's not important what you stand for",    style: "code",    mood: "amber",   circle: ["you"],
    code: 'its.not("important"), what(you.stand.for);' },
  { t: 8.9,  text: "You're asking will he be the one",         style: "comment", mood: "cyan",    circle: ["he"] },
  { t: 12.5, text: "I'll be gone before you're done tonight",  style: "code",    mood: "cyan",    err: ["done"],
    code: 'ill.be(gone("before"), youre.done("tonight"));' },
  { t: 16.5, text: "Waiting for another day",                  style: "comment", mood: "magenta", circle: ["day"] },
  { t: 20.5, text: "You're not getting what you paid for",     style: "code",    mood: "magenta", circle: ["you"],
    code: 'youre.not.getting(what.you.paid("for"));' },
  { t: 24.3, text: "Trying to salvage what's undone",          style: "comment", mood: "yellow",  err: ["undone"] },
  { t: 28.4, text: "And deny you got outrun tonight",          style: "code",    mood: "yellow",  err: ["outrun"],
    code: 'and.deny(you.got.outrun("tonight"));' },
  { t: 34.7, text: "Never knew her name",                      style: "code",    mood: "pink",
    code: 'never.knew("her.name");' },
  { t: 36.6, text: "They're looking all the same to me",       style: "comment", mood: "pink",    circle: ["me"] },
  { t: 42.3, text: "They only chase the fame",                 style: "code",    mood: "magenta",
    code: 'they.only.chase("the.fame");' },
  { t: 44.6, text: "There's no one left to blame but me",      style: "comment", mood: "pink",    circle: ["me"] },
];

// kata tebakan untuk popup autocomplete (dekoratif)
export const DECOYS = ["falling", "fame", "name", "tonight", "stand", "salvage", "undone", "chase", "paid", "done", "gone", "blame"];

// urutan ending setelah audio selesai (detik sejak lagu berakhir)
export const ENDING = {
  command: '> song.end() // thumblr girl',
  credit: "// Code By Aliftzy-Codes",
  cardAt: 3.2,
};
