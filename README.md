# LintasKampus · UNRAM

Jelajahi dua maket Fakultas Teknik Universitas Mataram, bandingkan pola lantai dasar dan cek letak relatif 11 titik kampus dari rumah.

[Coba demo](https://mavianza.github.io/lintaskampus/) · [Unduh ZIP](https://github.com/Mavianza/lintaskampus/archive/refs/heads/main.zip) · [Rotasi di ponsel](docs/putar-021.gif) · [Progres](PROGRESS.md)

![Maket FT B dan FT D pada satu alas di layar 1366 × 768](docs/ft-021.webp)

## Coba dalam 30 detik

1. Ekstrak ZIP lalu buka `index.html` di folder utama. Semua fungsi jelajah berjalan tanpa server, login atau koneksi internet.
2. Geser maket, gunakan roda tetikus atau tombol + dan −. Pilih **Mulai tur** lalu **Lanjut** untuk melihat B dari barat dan D dari utara. **Keluar** atau **Selesai** mengembalikan sudut awalmu.
3. Cari `FT B`, tekan Enter dan pilih **Lihat pola lantai 1**. Bandingkan dengan `FT D`. Skema B menyorot lorong di tengah, sedangkan D menyorot selasar di tepi. Gunakan **Ikhtisar** untuk kembali melihat keduanya.
4. Tekan **Jarak B–D** di ikhtisar. Diagram menunjukkan jarak lurus sekitar **118 m** antara kedua titik acuan. Coba ganti salah satu titik dengan Perpustakaan. **Jelajah FT** mengembalikan tampilan maket. Pilihan lain tersedia lewat **11 lokasi**.

Gunakan Tab untuk berpindah kontrol. Saat maket mendapat fokus, tekan tombol panah untuk menggeser, + atau − untuk zoom dan Home untuk kembali ke gambaran umum. Sentuh kompas agar utara kembali ke atas. Preferensi pengurangan gerakan di perangkat mematikan transisi kamera.

## Batas cakupan

Versi 0.2.1 nonresmi ini memakai pin dari [arsip UNRAM 2 Mei 2026](https://unram.ac.id/lokasi-utbk/). Pin dapat berbeda dari pintu masuk. Untuk ujian, ikuti kartu dan pengumuman terbaru. Skala diagram mengukur jarak lurus antarpin. Jarak berjalan bisa berbeda.

Jumlah lantai dan pola dasar mengacu pada denah. Tiga tonjolan di sisi panjang B dan selasar D membantu membedakan maket. Fasad, ukuran, orientasi, atap dan vegetasi adalah interpretasi visual. Kisi pada alas menandai **area yang belum dipetakan**. Jangan menyimpulkan ada jalur langsung atau lapangan kosong di antaranya. Belum ada verifikasi lapangan atau data akses ruang. Lihat [catatan sumber](docs/sumber.md). Aplikasi tidak meminta GPS atau mengirim pencarian ke server.

## Pengembangan

Gunakan Node.js 20+ untuk membangun ulang. Aplikasi tidak membutuhkan paket npm. Edit berkas sumber, lalu jalankan dari akar repo.

```sh
npm run build
npm run check
```

- `data/places.geojson` memisahkan lokasi, alias, dan nomor urut sumber dari gambar.
- `src/geo.mjs` memvalidasi data, mencari nama dan mengubah koordinat menjadi meter lokal. `src/app.js` mengelola pilihan dan menggambar SVG di dalam templat `src/index.html` dengan `src/style.css`.
- `data/ft.json` menyimpan spesifikasi ilustrasi. `src/scene.mjs` menghubungkan model ke pin dan menghitung kamera. `src/render.js` memproyeksikan bentuk ke Canvas 2D. `src/explore.js` mengelola tur dan kontrol bersama `src/explore.css`. Graf jalan belum tersedia.
- `scripts/build.mjs` menyatukan data dan kode menjadi HTML mandiri. Pemeriksaan gagal bila HTML tidak sinkron dengan sumber.
- `tests/places.test.mjs` dan `tests/scene.test.mjs` menguji logika tanpa browser. Untuk uji antarmuka opsional gunakan Python 3, Playwright dan Chromium.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
```

Jika menggunakan Chromium terpisah, isi variabel lingkungan `LK_CHROMIUM` dengan lokasi executable. `LK_SHOTS` memilih direktori tangkapan layar.

**Jaminan versi ini** — keluar atau menyelesaikan tur lewat tombol pada ukuran layar yang sama memulihkan posisi, skala, sudut dan tampilan lantai sebelumnya. Memperbesar diagram tidak mengubah jarak dua titik. Jarak dihitung dari koordinat sumber, terpisah dari transformasi tampilan. Dataset dengan ID ganda atau koordinat di luar radius validasi 2,5 km dari pusat acuan ditolak sebelum penulisan HTML.

Sebelas tes logika lulus dengan Node 24, termasuk pemeriksaan batas maket di delapan sudut pada zoom awal serta pembandingan seluruh pasangan terhadap rumus haversine (selisih di bawah 0,1 m untuk koordinat katalog, bukan ukuran akurasi GPS). Uji Chromium offline lulus di viewport 1366×768 dan 390×844, mencakup tur, pemulihan kamera, skema lantai, pencarian gagal, pemilihan keyboard, pintasan jarak, pengaturan ulang dan visibilitas kedua titik untuk 110 pasangan berurutan pada empat tingkat zoom. Pengujian perangkat fisik dan uji pengunjung belum dilakukan.

## Kalau proyek ini dilanjutkan

1. Pengunjung baru dapat mengenali satu koridor FT dari jauh dan dekat. Pertahankan ID dan kamera saat mencocokkan fasad B dan D dengan foto berizin serta menambah A setelah ada bukti posisi. Uji apakah orang baru benar-benar dapat mengenali perbedaan B dan D dari arah kedatangan.
2. Peserta ujian dan panitia dapat menelusuri jalan dan membagikan titik pertemuan. Tambahkan graf jalan terverifikasi serta sketsa acara di atas koordinat yang sama. Periksa apakah patokan yang dipilih mudah dikenali dan apakah estimasi ukuran cukup untuk survei awal.
