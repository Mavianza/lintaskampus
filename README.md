# LintasKampus · UNRAM

Kenali posisi relatif 11 lokasi di Universitas Mataram, cari gedung berdasarkan singkatan dan bandingkan dua titik tanpa koneksi internet.

[Unduh ZIP dari GitHub](https://github.com/Mavianza/lintaskampus/archive/refs/heads/main.zip) · [Lihat contoh bergerak](docs/banding.gif) · [Catatan pengembangan](PROGRESS.md)

![Tangkapan layar perbandingan FT B dan FT D dalam Chromium](docs/posisi.webp)

## Coba dalam 30 detik

1. Ekstrak ZIP, buka `index.html` di browser. Tidak perlu server atau instalasi.
2. Pilih **Coba Contoh**. FT B dan FT D ditandai terpisah. Estimasi jarak lurus keduanya sekitar **118 m**. Klik **Atur ulang** untuk mengembalikan skala awal.
3. Cari `perpus` di daftar atau pilih titik lewat menu **Titik acuan**. Ganti pembanding untuk mengecek lokasi lain. Memilih acuan yang sama dengan pembanding menghapus perbandingan lama.

## Batas cakupan

Ini pratinjau nonresmi v0.1.0. Koordinat berasal dari tujuan tautan [pengumuman UNRAM pada 2 Mei 2026](https://unram.ac.id/lokasi-utbk/), diperiksa 27 Desember 2026. Satu tautan UPA TIK mencakup Timur dan Barat. Arsip tersebut tidak memastikan lokasi ujian tahun berikutnya. Ikuti kartu ujian serta arahan resmi terbaru.

Garis putus-putus hanya mengukur jarak lurus. Skala dalam meter menggunakan pendekatan proyeksi lokal dengan utara di atas. Ketepatan letak fisik tidak diukur di lapangan. Pintu, jalan, bentuk gedung, ruang dan tur 3D belum dipetakan. Lihat [sumber dan aturan pemetaan](docs/sumber.md). Aplikasi tidak meminta GPS, menyimpan data pribadi atau mengirim pencarian ke server.

## Pengembangan

Gunakan Node.js 20+ untuk membangun ulang. Aplikasi tidak membutuhkan paket npm. Edit berkas sumber, lalu jalankan dari akar repo.

```sh
npm run build
npm run check
```

- `data/places.geojson` memisahkan lokasi, alias, dan nomor urut sumber dari gambar.
- `src/geo.mjs` memvalidasi data, mencari nama dan mengubah koordinat menjadi meter lokal. `src/app.js` mengelola pilihan dan menggambar SVG di dalam templat `src/index.html` dengan `src/style.css`.
- `scripts/build.mjs` menyatukan data dan kode menjadi HTML mandiri. Pemeriksaan gagal bila HTML tidak sinkron dengan sumber.
- `tests/places.test.mjs` menguji logika tanpa browser. Untuk uji antarmuka opsional gunakan Python 3, Playwright dan Chromium.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
```

Jika menggunakan Chromium terpisah, isi variabel lingkungan `LK_CHROMIUM` dengan lokasi executable. `LK_SHOTS` memilih direktori tangkapan layar.

**Jaminan versi ini** — memperbesar diagram tidak mengubah jarak dua titik. Jarak dihitung dari koordinat sumber, terpisah dari transformasi tampilan. Dataset dengan ID ganda atau koordinat di luar radius validasi 2,5 km dari pusat acuan ditolak sebelum penulisan HTML.

Lima tes logika lulus dengan Node 24, termasuk pembandingan seluruh pasangan terhadap rumus haversine (selisih di bawah 0,1 m untuk koordinat katalog, bukan ukuran akurasi GPS). Uji Chromium offline lulus di viewport 1366×768 dan 390×844, mencakup pencarian gagal, pemilihan keyboard, pembanding, pengaturan ulang dan visibilitas kedua titik untuk 110 pasangan berurutan pada empat tingkat zoom. Pengujian perangkat fisik dan uji pengunjung belum dilakukan.

## Kalau proyek ini dilanjutkan

1. Pengunjung baru dapat mengenali satu koridor FT dari jauh dan dekat. Gunakan kembali ID, proyeksi dan pencarian untuk menampilkan model gedung berlandaskan bukti. Uji apakah orang baru benar-benar dapat mengenali perbedaan B dan D dari arah kedatangan.
2. Peserta ujian dan panitia dapat menelusuri jalan dan membagikan titik pertemuan. Tambahkan graf jalan terverifikasi serta sketsa acara di atas koordinat yang sama. Periksa apakah patokan yang dipilih mudah dikenali dan apakah estimasi ukuran cukup untuk survei awal.
