# LintasKampus · UNRAM

Kenali Fakultas Teknik Universitas Mataram dari rumah dengan membandingkan atap tiga gedung, melihatnya dari empat sisi dan membuka 12 skema lantai.

[Coba demo](https://mavianza.github.io/lintaskampus/) · [Unduh ZIP](https://github.com/Mavianza/lintaskampus/archive/refs/heads/main.zip) · [Cuplikan di ponsel](docs/atap-05.gif) · [Progres](PROGRESS.md)

![Maket FT dengan atap datar D, satu limasan A dan empat bagian atap B](docs/ft-05.webp)

## Coba dalam 30 detik

1. Buka demo atau ekstrak ZIP dan buka `index.html` di folder utama. Aplikasi dapat berjalan luring.
2. Pilih **Tampak atas**. Bandingkan atap A yang memanjang, B yang terbagi empat dan D yang datar. Ketuk atap **FT B** atau labelnya.
3. Pilih **Timur** untuk melihat sisi B yang dekat pos menurut studi tahun 2023. Tekan **Atas** dan pilih **D** di peta kecil untuk membandingkan atapnya.
4. Pilih **Ikhtisar** untuk kembali ke tampak atas kawasan. Tekan **Sudut semula** untuk mengembalikan tampilan sebelum beralih ke atas.

![Tampak atas dengan penunjuk yang menjauh dari atap](docs/atap-05.webp)

### Mengenali gedung dari arah halaman

Cari **FT B**, lalu tekan Enter. Dari arah tenggara, dua sisi B terlihat sekaligus. Sudut ini memakai arah dari titik pengukuran halaman depan FT ke pin B. Tinggi kamera dan jarak tampilan disesuaikan agar bangunan terlihat utuh. [Sumber dan batas akurasi](docs/sumber.md).

![Maket Gedung B terlihat dari arah halaman depan FT](docs/halaman-05.webp)

Pilih **Barat**. Dilihat dari barat, A berada di sebelah kiri B. Ganti ke **Timur** dan A berada di kanan. Titik jingga di peta kecil menunjukkan sisi kamera dan hilang pada tampak atas. Utara tetap di atas pada peta kecil. Ketuk **A** di peta kecil untuk mempertahankan arah. Pilih **Jelajah lantai → Lt. 2** untuk menemukan alamat kontak Informatika. Tekan **Tutup** lalu **Ikhtisar** untuk kembali ke posisi jelajah sebelum mendekat.

### Mencari ruang di Gedung C

Cari **C2-01**, lalu tekan Enter. Perhatikan sorotan blok **C3** di **lantai 2**. Tekan ↓ atau pilih **Lt. 1** untuk melihat Lab Hidrolika di blok yang sama. Pilih blok di gambar atau tekan **C1**, **C2** atau **C3** di panel. Cari **Magister Teknik Sipil** untuk kembali ke lantai 2, kali ini di blok C1. **Tutup** memulihkan tampilan luar sebelumnya.

Ketik `FT C lantai 2` untuk memilih tingkat. Ketik `C2` untuk menampilkan dua lantai di blok C2. Pencarian mengenali 16 kode ruang berbeda dari denah. Sorotan hanya menunjukkan blok. Kode `C2-10` muncul dua kali di lembar yang sama sehingga aplikasi meminta pengecekan di gedung. [Pencarian C2-01](docs/gedung-c-041.webp) · [Pemilihan blok di ponsel](docs/blok-c-041.gif).

### Cara lain menjelajah

- Cari `FT A`, `FT B` atau `FT D` untuk membuka maket. Coba `Informatika`, `Morisco`, `B2-03` atau `Arsitektur` untuk langsung membuka skema lantai. Tombol **Lihat FT A** kembali ke maket dari skema A. [Contoh lapisan lantai](docs/lantai-03.gif) direkam di versi sebelumnya.
- **Mulai tur** menampilkan ikhtisar, B dari barat, D dari utara dan A dari timur. Tekan **Keluar** atau **Selesai** untuk kembali.
- **Jarak B–D** membandingkan dua titik acuan dengan jarak lurus sekitar **118 m**. Gunakan **11 lokasi** untuk memilih pasangan sendiri, atau **Coba Contoh** untuk mengulangi perbandingan B–D. **Jelajah FT** mengembalikan tampilan semula.
- Geser maket dengan jari atau tetikus, cubit atau gunakan roda tetikus untuk zoom. Tombol putar mengubah sudut sebesar 45°.

Gunakan Tab untuk berpindah kontrol. Saat gambar lantai mendapat fokus, gunakan ↑ dan ↓ untuk berpindah tingkat. Esc menutup hasil pencarian atau skema. Saat maket mendapat fokus, tekan tombol panah untuk menggeser, + atau − untuk zoom dan Home untuk kembali ke gambaran umum. Sentuh kompas agar utara kembali ke atas. Preferensi pengurangan gerakan di perangkat mematikan transisi kamera.

## Batas cakupan

Versi 0.5.0 nonresmi ini memakai 11 titik dari [arsip UNRAM 2 Mei 2026](https://unram.ac.id/lokasi-utbk/). Pin dapat berbeda dari pintu masuk. Untuk ujian, ikuti kartu dan pengumuman terbaru. Skala diagram mengukur jarak lurus antarpin. Jarak berjalan bisa berbeda.

**A adalah perkiraan.** Lokasi relatif di utara B mengacu pada [OpenStreetMap melalui Mapcarta](https://mapcarta.com/id/W177273023) dan publikasi kampus. Titik A © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), disertakan terpisah dari arsip UTBK. Lingkaran jingga menunjukkan sudut kamera virtual. Keterangan parkir dan pos berdasarkan studi 2023. Akses saat ini perlu diperiksa di lokasi.

**Periksa nama gedung pada papan setempat.** Arsip UNRAM memberi nama D, sementara [OSM melalui Mapcarta](https://mapcarta.com/id/W1452799303) memuat C di dekat titik ini. Aplikasi mempertahankan label arsip dan memberi peringatan ketika D dipilih. Gedung C hanya memiliki skema. Pencarian C tidak mengarahkan pengunjung ke pin D. [Brosur prodi tahun 2026](https://mts.ft.unram.ac.id/wp-content/uploads/2026/03/Brosur-MTS-2026.pdf#page=1) mencantumkan alamat Magister Teknik Sipil di Gedung C lantai 2.

**Baca skema sebagai gambaran umum.** A dan B masing-masing memiliki tiga lembar lantai dalam sumber, C dua dan D empat. Strip hijau menandai lorong atau selasar. Arsiran pada B lantai 2 menandai bagian kosong antarlantai. Sekat digabung agar pola mudah dibaca. Pilihan menyorot satu lantai di A, B dan D, atau satu blok per lantai di C. Letak pintu, posisi ruang, kegunaan terkini dan akses belum dikonfirmasi. Nama prodi mengikuti alamat kontak.

Jumlah lantai dan pola dasar mengacu pada denah. Tiga tonjolan di sisi panjang B dan selasar D membantu membedakan maket. Sumbu umum timur–barat A dan B merujuk studi tahun 2018. Studi JEITECH Maret 2024 menyebut atap D datar. Pencocokan satu limasan A dan empat bagian atap B dengan peta studi masih berupa perkiraan. Fasad, ukuran, sudut presisi, sisi akses, detail atap dan vegetasi juga bersifat ilustratif. Kisi pada alas menandai **area yang belum dipetakan**. Jangan menyimpulkan ada jalur langsung atau lapangan kosong di antaranya. Belum ada verifikasi lapangan atau data akses ruang. Lihat [catatan sumber](docs/sumber.md). Aplikasi tidak meminta GPS atau mengirim pencarian ke server.

## Pengembangan

Gunakan Node.js 20+ untuk membangun ulang. Aplikasi tidak membutuhkan paket npm. Edit berkas sumber, lalu jalankan dari akar repo.

```sh
npm run build
npm run check
```

- `data/places.geojson` memisahkan lokasi, alias, dan nomor urut sumber dari gambar.
- `src/geo.mjs` memvalidasi data, mencari nama dan mengubah koordinat menjadi meter lokal. `src/app.js` mengelola pilihan dan menggambar SVG di dalam templat `src/index.html` dengan `src/style.css`.
- `data/landmarks.geojson` menyimpan titik A, sumber, tanggal pemeriksaan dan lisensi. Fungsi `withLandmarks` hanya menambahkannya ke daftar jelajah.
- `data/ft.json` menyimpan spesifikasi ilustrasi. `src/scene.mjs` menghubungkan model ke pin dan menghitung kamera. `src/render.js` memproyeksikan bentuk ke Canvas 2D. `src/explore.js` mengelola tur dan kontrol bersama `src/explore.css`. Pada tampak atas, proyeksi menghilangkan tinggi dari perhitungan posisi. Uji sentuh membalik rotasi dan zoom untuk menentukan apakah titik berada dalam batas atap. Graf jalan belum tersedia.
- `data/levels.json` menyimpan ringkasan tiap lantai dan alias pencarian. Bobot baris menyatakan proporsi ilustrasi, tanpa koordinat. `src/levels.mjs` memvalidasi skema serta mencocokkan nama dan nomor. `src/stack.js` menggambar tiap lapis pada tombol Canvas. Untuk C, pengecekan titik sentuh membalik proyeksi dari alas hingga puncak dinding supaya sisi yang terlihat juga dapat dipilih. Posisi blok hanya berlaku di gambar.
- `scripts/build.mjs` menyatukan data dan kode menjadi HTML mandiri. Pemeriksaan gagal bila HTML tidak sinkron dengan sumber.
- `tests/places.test.mjs`, `tests/scene.test.mjs` dan `tests/levels.test.mjs` menguji logika tanpa browser. Untuk uji antarmuka opsional gunakan Python 3, Playwright dan Chromium.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
```

Jika menggunakan Chromium terpisah, isi variabel lingkungan `LK_CHROMIUM` dengan lokasi executable. `LK_SHOTS` memilih direktori tangkapan layar.

**Jaminan versi ini**

Pada ukuran layar tetap, **Tampak atas** mengingat sudut, zoom dan pergeseran. Setelah membuka maket, berpindah gedung, masuk ke skema atau mengikuti tur, kembali dengan **Ikhtisar → Sudut semula** untuk memulihkan ketiganya. Tombol **Tampilkan semua gedung** mengatur ulang kamera. Berganti antara tata letak ponsel dan laptop juga menghapus posisi tersimpan.

Pencarian tanpa hasil mempertahankan lantai dan blok aktif. Coba cari `Magister Teknik Sipil`, lalu `C2-99` atau `FT C lantai 3`. Blok C1 lantai 2 tetap terpilih. Misalnya, setelah memilih Informatika, cari `FT A lantai 4` dan tekan Enter. Aplikasi memberi tahu bahwa hanya lantai 1 sampai 3 yang tersedia. A lantai 2 tetap terpilih.

Saat ukuran layar tetap, **Ikhtisar** atau Esc di tampak dekat mengembalikan sudut, skala dan pergeseran sebelum memilih gedung, termasuk setelah berganti sisi dan berpindah gedung melalui peta kecil.

Keluar atau menyelesaikan tur lewat tombol pada ukuran layar yang sama memulihkan posisi, skala, sudut dan tampilan lantai sebelumnya. Memperbesar diagram tidak mengubah jarak dua titik. Jarak dihitung dari koordinat sumber, terpisah dari transformasi tampilan. Dataset dengan ID ganda atau koordinat di luar radius validasi 2,5 km dari pusat acuan ditolak sebelum penulisan HTML.

**Hasil uji v0.5.0**

- Node.js 24 lulus 26/26 tes dan pemeriksaan sinkronisasi HTML. Pemeriksaan mencakup arah halaman ke B, pola atap, ketukan dekat sudut dan di luar atap pada delapan putaran dan dua skala, 16 kode ruang Gedung C, alias, kode ganda atau blok hilang, kesalahan lintas lantai, batas maket di delapan sudut dan pembandingan jarak dengan rumus haversine. Selisih di bawah 0,1 m untuk koordinat katalog hanya menggambarkan kesesuaian perhitungan.
- Chromium 158 luring pada 1366×768 dan 390×844 lulus untuk 12 lantai, ketukan di enam kombinasi lantai dan blok Gedung C, peringatan C2-10, pencarian gagal, keyboard, tur, pemulihan kamera dan lantai, 15 kombinasi maket dan sudut pandang, pemulihan dari tampak atas setelah pencarian lantai yang tidak tersedia, pilihan sisi dan tur, serta 110 pasangan lokasi pada empat skala per ukuran. Pengurangan gerakan diuji di layar kecil.
- Tiga label maket di delapan sudut pada kedua proyeksi, pemilih sisi, peta kecil dan kontrol blok C juga diuji pada 320×640, 360×740, 901×681 dan 1024×768. Ini simulasi ukuran layar. Uji perangkat fisik, kunjungan lapangan dan uji dengan pengunjung belum dilakukan.

## Kalau proyek ini dilanjutkan

1. Pengunjung baru dapat mengenali satu koridor FT dari jauh dan dekat. Cocokkan identitas fisik C dan D serta arah fasad A dan B dengan foto berizin atau denah kawasan terkini. Gunakan ulang ID, pemilih sisi dan kamera pembanding. Uji apakah orang baru benar-benar dapat mengenali perbedaan B dan D dari arah kedatangan.
2. Peserta ujian dan panitia dapat menelusuri jalan dan membagikan titik pertemuan. Tambahkan graf jalan terverifikasi serta sketsa acara di atas koordinat yang sama. Periksa apakah patokan yang dipilih mudah dikenali dan apakah estimasi ukuran cukup untuk survei awal.

## Kolaborasi cepat

Baca [AGENTS.md](AGENTS.md), [PROJECT.md](PROJECT.md) dan [PROGRESS.md](PROGRESS.md). Ambil main terbaru, gunakan branch kerja unik, langsung implementasikan peningkatan, jalankan `npm run check`, catat hasil dan buka PR. Tidak ada pembagian tugas tetap. Lanjutkan dari hasil merge terakhir; jangan menimpa pekerjaan orang lain. Untuk perubahan UI, jalankan juga uji browser yang dijelaskan di atas.
