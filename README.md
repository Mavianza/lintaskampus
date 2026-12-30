# LintasKampus · UNRAM

Kenali gedung A, B dan D di Fakultas Teknik Universitas Mataram dari empat arah, lalu cari lantai tujuan sebelum berangkat.

[Coba demo](https://mavianza.github.io/lintaskampus/) · [Unduh ZIP](https://github.com/Mavianza/lintaskampus/archive/refs/heads/main.zip) · [Jelajah di ponsel](docs/arah-04.gif) · [Progres](PROGRESS.md)

![Gambaran tiga gedung di FT pada layar 1366 × 768](docs/ft-04.webp)

## Coba dalam 30 detik

1. Buka demo atau ekstrak ZIP dan buka `index.html` di folder utama. Jelajah berjalan tanpa login, server, maupun koneksi internet.
2. Pilih **FT B → Barat**. Jika melihat B dari barat, A ada di kiri. Ganti ke **Timur**, lalu perhatikan A di sebelah kanan. Titik jingga di peta kecil menunjukkan sisi kamera. Utara tetap di atas pada peta kecil.
3. Ketuk **A** di peta kecil. Kamera berpindah gedung dengan mempertahankan arah. Pilih **Jelajah lantai → Lt. 2** untuk menemukan alamat kontak Informatika. **Tutup** kembali ke luar gedung. Tekan **Ikhtisar** untuk kembali ke posisi jelajah sebelum mendekat.

![Maket gedung A beserta peta kecil dan pemilih arah](docs/gedung-a-04.webp)

### Cara lain menjelajah

- Cari `FT A`, `FT B` atau `FT D` untuk membuka maket. Coba `Informatika`, `Morisco`, `B2-03` atau `Arsitektur` untuk langsung membuka skema lantai. Tombol **Lihat FT A** kembali ke maket dari skema A. [Contoh lapisan lantai](docs/lantai-03.gif) direkam di versi sebelumnya.
- **Mulai tur** menampilkan ikhtisar, B dari barat, D dari utara dan A dari timur. Tekan **Keluar** atau **Selesai** untuk kembali.
- **Jarak B–D** membandingkan dua titik acuan dengan jarak lurus sekitar **118 m**. Gunakan **11 lokasi** untuk memilih pasangan sendiri, atau **Coba Contoh** untuk mengulangi perbandingan B–D. **Jelajah FT** mengembalikan tampilan semula.
- Geser maket dengan jari atau tetikus, cubit atau gunakan roda tetikus untuk zoom. Tombol putar mengubah sudut sebesar 45°.

Gunakan Tab untuk berpindah kontrol. Saat gambar lantai mendapat fokus, gunakan ↑ dan ↓ untuk berpindah tingkat. Esc menutup hasil pencarian atau skema. Saat maket mendapat fokus, tekan tombol panah untuk menggeser, + atau − untuk zoom dan Home untuk kembali ke gambaran umum. Sentuh kompas agar utara kembali ke atas. Preferensi pengurangan gerakan di perangkat mematikan transisi kamera.

## Batas cakupan

Versi 0.4.0 nonresmi ini memakai 11 titik dari [arsip UNRAM 2 Mei 2026](https://unram.ac.id/lokasi-utbk/). Pin dapat berbeda dari pintu masuk. Untuk ujian, ikuti kartu dan pengumuman terbaru. Skala diagram mengukur jarak lurus antarpin. Jarak berjalan bisa berbeda.

**A adalah perkiraan.** Lokasi relatif di utara B mengacu pada [OpenStreetMap melalui Mapcarta](https://mapcarta.com/id/W177273023) dan publikasi kampus. Titik A © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), disertakan terpisah dari arsip UTBK. Lingkaran jingga menunjukkan sudut kamera virtual. Keterangan parkir dan pos berdasarkan studi 2023. Akses saat ini perlu diperiksa di lokasi.

**Periksa nama gedung pada papan setempat.** Arsip UNRAM memberi nama D, sementara [OSM melalui Mapcarta](https://mapcarta.com/id/W1452799303) memuat C di dekat titik ini. Aplikasi mempertahankan label arsip dan memberi peringatan ketika D dipilih. Pencarian C tidak diarahkan ke D.

**Baca skema sebagai gambaran umum.** A dan B masing-masing memiliki tiga lembar lantai dalam sumber, D empat. Strip hijau menandai lorong atau selasar. Arsiran pada B lantai 2 menandai bagian kosong antarlantai. Sekat digabung agar pola mudah dibaca. Pilihan menyorot satu lantai secara keseluruhan. Letak pintu, posisi ruang, kegunaan terkini dan akses belum dikonfirmasi. Nama prodi mengikuti alamat kontak.

Jumlah lantai dan pola dasar mengacu pada denah. Tiga tonjolan di sisi panjang B dan selasar D membantu membedakan maket. Sumbu umum timur–barat A dan B merujuk studi tahun 2018. Fasad, ukuran, sudut presisi, sisi akses, atap dan vegetasi adalah interpretasi visual. Kisi pada alas menandai **area yang belum dipetakan**. Jangan menyimpulkan ada jalur langsung atau lapangan kosong di antaranya. Belum ada verifikasi lapangan atau data akses ruang. Lihat [catatan sumber](docs/sumber.md). Aplikasi tidak meminta GPS atau mengirim pencarian ke server.

## Pengembangan

Gunakan Node.js 20+ untuk membangun ulang. Aplikasi tidak membutuhkan paket npm. Edit berkas sumber, lalu jalankan dari akar repo.

```sh
npm run build
npm run check
```

- `data/places.geojson` memisahkan lokasi, alias, dan nomor urut sumber dari gambar.
- `src/geo.mjs` memvalidasi data, mencari nama dan mengubah koordinat menjadi meter lokal. `src/app.js` mengelola pilihan dan menggambar SVG di dalam templat `src/index.html` dengan `src/style.css`.
- `data/landmarks.geojson` menyimpan titik A, sumber, tanggal pemeriksaan dan lisensi. Fungsi `withLandmarks` hanya menambahkannya ke daftar jelajah.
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

Saat ukuran layar tetap, **Ikhtisar** atau Esc di tampak dekat mengembalikan sudut, skala dan pergeseran sebelum memilih gedung, termasuk setelah berganti sisi dan berpindah gedung melalui peta kecil.

Keluar atau menyelesaikan tur lewat tombol pada ukuran layar yang sama memulihkan posisi, skala, sudut dan tampilan lantai sebelumnya. Memperbesar diagram tidak mengubah jarak dua titik. Jarak dihitung dari koordinat sumber, terpisah dari transformasi tampilan. Dataset dengan ID ganda atau koordinat di luar radius validasi 2,5 km dari pusat acuan ditolak sebelum penulisan HTML.

Delapan belas tes logika lulus dengan Node 24, termasuk pemeriksaan batas maket di delapan sudut pada zoom awal serta pembandingan seluruh pasangan terhadap rumus haversine (selisih di bawah 0,1 m untuk koordinat katalog, bukan ukuran akurasi GPS). Uji Chromium offline lulus di viewport 1366×768 dan 390×844, mencakup pemilihan sepuluh lantai, pencarian nama dan nomor, tur, pemulihan kamera dan lantai, pencarian gagal, pemilihan keyboard, pengurangan gerakan pada layar kecil, 12 kombinasi gedung dan sisi, penolakan pencarian C, pintasan jarak, pengaturan ulang dan visibilitas kedua titik untuk 110 pasangan berurutan pada empat tingkat zoom. Ketiga label juga diuji pada delapan sudut di 320×640, 360×740, 390×844, 1024×768 dan 1366×768. Pengujian perangkat fisik dan uji pengunjung belum dilakukan.

## Kalau proyek ini dilanjutkan

1. Pengunjung baru dapat mengenali satu koridor FT dari jauh dan dekat. Cocokkan identitas fisik C dan D serta arah fasad A dan B dengan foto berizin atau denah kawasan terkini. Gunakan ulang ID, pemilih sisi dan kamera pembanding. Uji apakah orang baru benar-benar dapat mengenali perbedaan B dan D dari arah kedatangan.
2. Peserta ujian dan panitia dapat menelusuri jalan dan membagikan titik pertemuan. Tambahkan graf jalan terverifikasi serta sketsa acara di atas koordinat yang sama. Periksa apakah patokan yang dipilih mudah dikenali dan apakah estimasi ukuran cukup untuk survei awal.
