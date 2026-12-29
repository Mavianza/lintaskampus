# LintasKampus · UNRAM

Cari prodi atau ruang di Fakultas Teknik Universitas Mataram, kenali pola 10 lantai di tiga gedung, lalu bandingkan letak 11 titik kampus dari rumah.

[Coba demo](https://mavianza.github.io/lintaskampus/) · [Unduh ZIP](https://github.com/Mavianza/lintaskampus/archive/refs/heads/main.zip) · [Cuplikan jelajah lantai](docs/lantai-03.gif) · [Tampilan ponsel](docs/lantai-03-hp.webp) · [Progres](PROGRESS.md)

![Lantai 2 Gedung A dipilih di LintasKampus pada layar 1366 × 768](docs/lantai-03.webp)

## Coba dalam 30 detik

1. Ekstrak ZIP lalu buka `index.html` di folder utama. Semua fungsi jelajah berjalan tanpa server, login atau koneksi internet.
2. Ketik `Informatika` dan tekan Enter. **Gedung A, lantai 2** akan terpilih. Klik tingkat di atasnya untuk membaca keterangan tentang ruang sidang Prof. Morisco. Coba juga pencarian `B2-03` atau `Arsitektur`.
3. Pilih **FT B** atau **FT D** di atas skema. Bandingkan lorong tengah B dengan selasar di tepi D. Tekan **Tutup** untuk kembali ke sudut maket semula. Dari layar awal, **Jelajah lantai A, B, D** membuka pemilih tanpa perlu mengetik.
4. Tekan **Jarak B–D** di ikhtisar. Diagram menunjukkan jarak lurus sekitar **118 m** antara kedua titik acuan. Coba ganti salah satu titik dengan Perpustakaan. **Jelajah FT** mengembalikan tampilan maket. Pilihan lain tersedia lewat **11 lokasi**.

Geser maket, gunakan roda tetikus atau tombol + dan −. **Mulai tur** dan **Lanjut** menampilkan B dari barat, lalu D dari utara. Tekan **Keluar** atau **Selesai** untuk kembali. Pencarian `FT B` dan `FT D` membuka maket masing-masing.

Gunakan Tab untuk berpindah kontrol. Saat gambar lantai mendapat fokus, gunakan ↑ dan ↓ untuk berpindah tingkat. Esc menutup hasil pencarian atau skema. Saat maket mendapat fokus, tekan tombol panah untuk menggeser, + atau − untuk zoom dan Home untuk kembali ke gambaran umum. Sentuh kompas agar utara kembali ke atas. Preferensi pengurangan gerakan di perangkat mematikan transisi kamera.

## Batas cakupan

Versi 0.3.0 nonresmi ini memakai pin dari [arsip UNRAM 2 Mei 2026](https://unram.ac.id/lokasi-utbk/). Pin dapat berbeda dari pintu masuk. Untuk ujian, ikuti kartu dan pengumuman terbaru. Skala diagram mengukur jarak lurus antarpin. Jarak berjalan bisa berbeda.

**Baca skema sebagai gambaran umum.** A dan B masing-masing memiliki tiga lembar lantai dalam sumber, D empat. Strip hijau menandai lorong atau selasar. Arsiran pada B lantai 2 menandai bagian kosong antarlantai. Sekat digabung agar pola mudah dibaca. Pilihan menyorot satu lantai secara keseluruhan. Letak pintu, posisi ruang, kegunaan terkini dan akses belum dikonfirmasi. Nama prodi mengikuti alamat kontak. Gedung A belum punya koordinat yang cukup pasti sehingga hanya tampil di skema.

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
- `data/levels.json` menyimpan ringkasan tiap lantai dan alias pencarian. Bobot baris menyatakan proporsi ilustrasi, tanpa koordinat. `src/levels.mjs` memvalidasi skema serta mencocokkan nama dan nomor. `src/stack.js` menggambar tiap lapis pada tombol Canvas dan menangani navigasi antarlantai.
- `scripts/build.mjs` menyatukan data dan kode menjadi HTML mandiri. Pemeriksaan gagal bila HTML tidak sinkron dengan sumber.
- `tests/places.test.mjs`, `tests/scene.test.mjs` dan `tests/levels.test.mjs` menguji logika tanpa browser. Untuk uji antarmuka opsional gunakan Python 3, Playwright dan Chromium.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
```

Jika menggunakan Chromium terpisah, isi variabel lingkungan `LK_CHROMIUM` dengan lokasi executable. `LK_SHOTS` memilih direktori tangkapan layar.

**Jaminan versi ini**

Pencarian tanpa hasil mempertahankan lantai aktif. Misalnya, setelah memilih Informatika, cari `FT A lantai 4` dan tekan Enter. Aplikasi memberi tahu bahwa hanya lantai 1 sampai 3 yang tersedia. A lantai 2 tetap terpilih.

Keluar atau menyelesaikan tur lewat tombol pada ukuran layar yang sama memulihkan posisi, skala, sudut dan tampilan lantai sebelumnya. Memperbesar diagram tidak mengubah jarak dua titik. Jarak dihitung dari koordinat sumber, terpisah dari transformasi tampilan. Dataset dengan ID ganda atau koordinat di luar radius validasi 2,5 km dari pusat acuan ditolak sebelum penulisan HTML.

Empat belas tes logika lulus dengan Node 24, termasuk pemeriksaan batas maket di delapan sudut pada zoom awal serta pembandingan seluruh pasangan terhadap rumus haversine (selisih di bawah 0,1 m untuk koordinat katalog, bukan ukuran akurasi GPS). Uji Chromium offline lulus di viewport 1366×768 dan 390×844, mencakup pemilihan sepuluh lantai, pencarian nama dan nomor, tur, pemulihan kamera dan lantai, pencarian gagal, pemilihan keyboard, pengurangan gerakan pada layar kecil, pintasan jarak, pengaturan ulang dan visibilitas kedua titik untuk 110 pasangan berurutan pada empat tingkat zoom. Pengujian perangkat fisik dan uji pengunjung belum dilakukan.

## Kalau proyek ini dilanjutkan

1. Pengunjung baru dapat mengenali satu koridor FT dari jauh dan dekat. Pertahankan ID dan kamera saat mencocokkan fasad B dan D dengan foto berizin serta menambah A setelah ada bukti posisi. Uji apakah orang baru benar-benar dapat mengenali perbedaan B dan D dari arah kedatangan.
2. Peserta ujian dan panitia dapat menelusuri jalan dan membagikan titik pertemuan. Tambahkan graf jalan terverifikasi serta sketsa acara di atas koordinat yang sama. Periksa apakah patokan yang dipilih mudah dikenali dan apakah estimasi ukuran cukup untuk survei awal.
