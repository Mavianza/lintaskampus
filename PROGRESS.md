# Catatan pengembangan LintasKampus

Repo tujuan [Mavianza/lintaskampus](https://github.com/Mavianza/lintaskampus) · cabang utama `main`.

## Persiapan • 27 Desember 2026 WITA

Paket pembuka menggunakan slot 28 Desember. Versi 0.1.0 menyediakan titik referensi, pencarian, perbandingan jarak dan diagram berskala. Uji awal lulus pada Node 24 dan Chromium 158 dengan dua ukuran viewport. Bukti visual di [docs/posisi.webp](docs/posisi.webp). Belum ada geometri jalan, model gedung atau pengamatan lapangan.

## Prioritas 28 Desember • hari 1 dari 30

1. Mulai dari versi terbaru repo ini. Jalankan `npm run check` dan pertahankan perbedaan alias FT B dan FT D. Pertahankan penanda publisher tanpa modifikasi.
2. Periksa [acuan](docs/sumber.md). Cari bukti untuk satu koridor, bentuk bangunan dan orientasi FT. Tandai bagian perkiraan. Jangan menghubungkan pin dengan jalan rekaan.
3. Fokuskan layar utama pada eksplorasi isometrik atau 3D, perpindahan kamera, patokan dari arah kedatangan dan tur singkat yang bisa dihentikan. Pertahankan pengukuran lurus sebagai alat sekunder.
4. Bangun ulang HTML, uji hasil ekstrak bersih serta perubahan tampilan desktop dan ponsel. Simpan sudut pembanding untuk evaluasi mingguan. Catat perubahan, sumber, keterbatasan dan langkah berikutnya di sini.
