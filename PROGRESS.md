# Catatan pengembangan LintasKampus

Repo tujuan [Mavianza/lintaskampus](https://github.com/Mavianza/lintaskampus) · cabang utama `main`.

## Persiapan • 27 Desember 2026 WITA

Paket pembuka menggunakan slot 28 Desember. Versi 0.1.0 menyediakan titik referensi, pencarian, perbandingan jarak dan diagram berskala. Uji awal lulus pada Node 24 dan Chromium 158 dengan dua ukuran viewport. Bukti visual di [docs/posisi.webp](docs/posisi.webp). Belum ada geometri jalan, model gedung atau pengamatan lapangan.

## Prioritas 28 Desember • hari 1 dari 30

1. Mulai dari versi terbaru repo ini. Jalankan `npm run check` dan pertahankan perbedaan alias FT B dan FT D. Pertahankan penanda publisher tanpa modifikasi.
2. Periksa [acuan](docs/sumber.md). Cari bukti untuk satu koridor, bentuk bangunan dan orientasi FT. Tandai bagian perkiraan. Jangan menghubungkan pin dengan jalan rekaan.
3. Fokuskan layar utama pada eksplorasi isometrik atau 3D, perpindahan kamera, patokan dari arah kedatangan dan tur singkat yang bisa dihentikan. Pertahankan pengukuran lurus sebagai alat sekunder.
4. Bangun ulang HTML, uji hasil ekstrak bersih serta perubahan tampilan desktop dan ponsel. Simpan sudut pembanding untuk evaluasi mingguan. Catat perubahan, sumber, keterbatasan dan langkah berikutnya di sini.

## 28 Desember 2026 WITA · hari 1/30 · v0.2.0

- Dua maket FT B dan D kini membuka aplikasi. Ada geser, perbesar, putar, kompas, pencarian, skema lantai dasar dan tur tiga tahap. Diagram 11 lokasi tetap bisa dibuka. Gambar acuan mingguan ada di [ft-01.webp](docs/ft-01.webp).
- Uji Node lulus 9/9. Chromium offline di 1366×768 dan 390×844 lulus untuk tur lengkap, keluar di tengah tur, pemulihan tampilan lantai, keyboard, pencarian gagal, alias B/D serta 110 pasangan × 4 zoom per ukuran. Preferensi gerakan dikurangi diuji pada viewport kecil. Regresi Enter pada hasil Perpustakaan diperbaiki. Belum ada uji pengguna atau ponsel fisik.
- [Sumber](docs/sumber.md) mendukung perbandingan posisi dan pola dasar. Fasad dan arah model masih berupa ilustrasi. Persimpangan, gerbang dan akses belum dimodelkan karena bukti belum memadai. Belum ada permintaan foto pribadi.
- Berikutnya cocokkan satu tampak luar B dan D dengan referensi yang dapat diidentifikasi, cek posisi A dan simpang dari sumber publik, lalu bandingkan dengan kamera yang sama. Pertahankan geometri yang meragukan di luar graf. Lanjutkan dari main, jaga penanda penerbit dan uji ulang paket.

### Tambahan hari 1 · 28 Desember 2026 WITA · v0.2.1

- [Ikhtisar baru](docs/ft-021.webp) menyatukan dua maket, memperjelas tonjolan B dan selasar D, serta memberi tanda pada area yang belum dipetakan. Tombol **Jarak B–D** membuka diagram tanpa kehilangan posisi kamera ketika kembali.
- Uji Node 11/11. Chromium offline lulus di 1366×768 dan 390×844. Kamera ikhtisar menyesuaikan skala saat diputar. Kedua label bisa dipilih pada [delapan sudut](docs/putar-021.gif) di layar 360×740. Ini hasil simulasi viewport.
- Pin dan penanda publisher tetap. Bukti posisi A baru relatif terhadap B. Belum ada foto teridentifikasi untuk memastikan fasad atau bukti lintasan. Lanjutkan pemeriksaan itu pada hari 2. Belum perlu dokumentasi pribadi.
