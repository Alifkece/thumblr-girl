# Galeri Polaroid — cara mengganti 10 foto

## Di mana
Ganti file di folder ini dengan foto Anda, **dengan nama yang sama**:
`photo-01.jpg` … `photo-10.jpg`. Tidak perlu mengubah kode apa pun.

## Dimensi asli dipertahankan
Ukuran foto bebas — potret, lanskap, atau persegi. Jangan crop/resize ke ukuran seragam.
`js/gallery.js` membaca `naturalWidth` dan `naturalHeight` setiap foto, lalu bingkai Polaroid
mengikuti rasio foto itu (tidak di-crop, tidak ditarik). Foto hanya diperkecil secara
proporsional agar muat di layar. Saran: sisi terpanjang ±1000–1600 px agar file tetap ringan.

## Ganti ekstensi (mis. .png / .webp)
Buka `js/gallery.js`, cari array `PHOTOS` di bagian atas, ubah nilai `src`, misalnya
`"assets/images/gallery/photo-01.png"`.

## Cara galeri memuat foto
`PHOTOS` (satu tempat konfigurasi) berisi path, waktu muncul (`at`, detik lagu), sisi, rotasi,
kecepatan, dan caption opsional. Posisi setiap foto dihitung dari `audio.currentTime`,
jadi pause/seek/restart selalu sinkron dengan lagu.
