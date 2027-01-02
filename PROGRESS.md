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

## 29 Desember 2026 WITA · hari 2/30 · v0.3.0

- [Jelajah lantai](docs/lantai-03.webp) mengganti dua skema lantai dasar dengan sepuluh lapisan yang bisa dipilih. Cari Informatika, Morisco, B2-03 atau Arsitektur. Pindah lantai lewat gambar, nomor atau panah keyboard. Skema yang dipilih tetap ada ketika kembali dari tur dan diagram. [Cuplikan ponsel](docs/lantai-03.gif).
- [Bukti dan batas data](docs/sumber.md) mencakup sepuluh lembar SINAPUS, tiga keterangan dari UNRAM dan patokan historis dalam tur B. Belum ada bukti cukup untuk koordinat A, gerbang atau perubahan fasad. A hanya bisa dibuka sebagai skema. Posisi 11 titik acuan tidak berubah. Belum diperlukan dokumentasi pribadi.
- Node 24 lulus 14/14 serta pemeriksaan HTML. Chromium 158 offline di 1366×768 dan 390×844 lulus untuk sepuluh pilihan lantai, pencarian prodi dan kode, penolakan lantai yang tidak tersedia tanpa kehilangan pilihan, tur, kamera, keyboard, diagram dan 110 pasangan × 4 skala per ukuran. Pengurangan gerakan diuji di viewport kecil. Sudut penggambaran koridor diperbaiki setelah pemeriksaan visual. Uji memakai simulasi viewport, belum memakai perangkat fisik atau melibatkan pengunjung.
- Hari 3 perlu mencocokkan tampak barat dan timur B serta posisi A terhadap B dari foto yang dapat diidentifikasi. Periksa keterbacaan patokan dengan kamera pembanding hari 1. Pertahankan gerbang, lintasan dan titik yang belum jelas di luar peta. Mulai dari main terbaru dan pertahankan marker penerbit.

## 30 Desember 2026 WITA · hari 3/30 · v0.4.0

- [Tiga maket](docs/ft-04.webp) kini tersedia. A bisa dipilih dari label, pencarian gedung dan skema lantai, termasuk Informatika. [Peta kecil](docs/gedung-a-04.webp) menghadap utara dan memperlihatkan sisi kamera. Pilih sisi barat atau timur B untuk membandingkan patokan historis. Berpindah gedung di peta kecil mempertahankan arah. Ikhtisar dan Esc memulihkan posisi semula. [Cuplikan ponsel](docs/arah-04.gif).
- [Catatan sumber](docs/sumber.md) membedakan titik perkiraan A, orientasi memanjang A/B, interpretasi fasad serta perbedaan nama C/D. Pin UNRAM tetap utuh. Kamera pembanding mingguan dipertahankan. Posisi pohon disesuaikan untuk memperjelas fasad. Peta kecil dipindahkan ke panel informasi di layar sempit agar atap terlihat.
- Node 24 lulus 18/18 dan pemeriksaan HTML. Chromium 158 offline lulus pada 1366×768 dan 390×844 untuk 12 kombinasi gedung dan sisi, pertukaran gedung, pemulihan kamera, sepuluh lantai, pencarian C dan lantai yang tidak tersedia, keyboard, tur empat langkah dan 110 pasangan × 4 skala per ukuran. Pengurangan gerakan diuji di ponsel simulasi. Label A/B/D dapat dipilih di delapan sudut pada lima ukuran layar dari 320 hingga 1366 piksel. Belum ada uji perangkat fisik atau pengunjung.
- Hari 4 prioritaskan verifikasi letak C dan D terhadap musala FT dan posisi gerbang atau pos terhadap sisi timur B dari sumber publik yang dapat diidentifikasi. Belum ada permintaan dokumentasi pribadi. Jangan menyimpulkan jalan, pintu atau tempat parkir aktif dari ilustrasi. Lanjutkan dari main terbaru, tanpa mengubah marker.

### Tambahan hari 3 · 30 Desember 2026 WITA · v0.4.1

- [Gedung C](docs/gedung-c-041.webp) dapat dijelajahi dari pencarian dan menu lantai. Dua lembar denah melengkapi skema FT menjadi 12 lantai. Coba `C2-01` untuk menyorot C3 lantai 2. Tekan ↓ untuk berpindah lantai dengan blok yang sama. Gambar, tombol blok dan keyboard bisa dipakai. [Cuplikan ponsel](docs/blok-c-041.gif).
- [Catatan sumber](docs/sumber.md) membedakan alamat resmi Magister Teknik Sipil dari interpretasi tiga blok pada SINAPUS. Pencarian 16 kode unik menyorot blok. Label ganda C2-10 diberi peringatan. Titik C belum cukup jelas. Tetap tiga maket, 11 pin arsip, tanpa pengalihan ke D. Belum meminta dokumentasi pribadi.
- Node 24 lulus 21/21 tes dan pemeriksaan HTML. Chromium 158 offline lulus untuk alur utama, kegagalan pencarian, tur, pemulihan pilihan, navigasi keyboard dan 110 pasangan × 4 skala di 1366×768 dan 390×844. Uji awal menemukan sentuhan tepi C1 tidak terbaca di layar kecil. Perhitungan sekarang memperhitungkan muka alas dan tinggi dinding. Pengujian ulang termasuk titik yang semula gagal lulus. Kontrol dan label juga lolos pada 320×640, 360×740, 901×681 dan 1024×768. Belum diuji di lapangan atau perangkat fisik.
- Hari 4 lanjutkan verifikasi C/D terhadap musala dan patokan timur B. Prioritaskan bukti letak dari luar sebelum menarik jalur atau menambahkan maket C. Gunakan main terbaru dan pertahankan penanda penerbit.

## 30 Desember 2026 WITA · fondasi kolaborasi

- Agent ChatGPT menambahkan AGENTS.md dan PROJECT.md sebagai aturan serta visi bersama, tautan kolaborasi di README, dan CI untuk tes Node, konsistensi HTML serta marker publisher. PROGRESS.md tetap menjadi satu-satunya catatan handoff. Tidak ada perubahan fitur, data kampus, versi produk atau marker.
- Pengujian aplikasi belum dijalankan ulang oleh sesi ini; hasil CI harus diperiksa di PR/Actions. Hasil 21/21 sebelumnya tetap hasil versi 0.4.1, bukan klaim pengujian baru.
- Berikutnya lanjutkan prioritas v0.4.1: verifikasi C/D dan patokan timur B dari bukti publik; atau pilih peningkatan lain yang lebih berdampak sesuai PROJECT.md. Sinkronkan main sebelum mulai.

## 31 Desember 2026 WITA · hari 4/30 · v0.5.0 · Codex

- [Tampak atas](docs/atap-05.webp) memudahkan pengunjung membandingkan tiga gedung. Ketuk atap atau label, ganti gedung dan arah, lalu tekan **Ikhtisar → Sudut semula**. Kamera awal B kini melihat dari [arah halaman depan](docs/halaman-05.webp). [Sudut pembanding](docs/ft-05.webp) · [Cuplikan ponsel](docs/atap-05.gif).
- [JEITECH Maret 2024 dan cek silang](docs/sumber.md) mendukung atap datar D serta arah halaman terhadap B. Satu limasan A dan empat bagian atap B merupakan interpretasi pola pada peta studi. Belum ada dasar cukup untuk memindah D, menaruh pin C atau menggambar gerbang dan lintasan. Sebelas titik arsip dan marker penerbit tetap.
- Node 24 lulus 26/26 dan pemeriksaan HTML. Chromium 158 luring lulus pada 1366×768 dan 390×844 untuk ketukan di tepi atap D, putaran, kompas, lima tampak tiap maket, pemulihan kamera setelah tur, pencarian lantai C yang tidak tersedia, keyboard, 12 lantai dan 110 pasangan × 4 skala per ukuran. Gerak dikurangi pada ponsel simulasi. Pada 901×681 panel sempat menutupi sebagian kontrol B. Peta kecil kini bergeser pada layar pendek. Label dua proyeksi di delapan sudut serta kontrol juga lulus pada 320×640, 360×740, 901×681 dan 1024×768. Belum diuji bersama pengunjung atau di perangkat fisik.
- Berikutnya cari gambar bertanggal yang memperlihatkan pos timur B dan papan nama dalam satu bingkai. Cek silang letak blok C, D dan musala dengan denah kawasan sebelum menambah titik. Belum meminta dokumentasi pribadi.

## 1 Januari 2027 WITA · hari 5/30 · v0.6.0 · Daily Agent

- Edisi terjadwal 01.30 WITA, mulai tercatat 01.29.27. Sesi ini melanjutkan [v0.5.0](https://github.com/Mavianza/lintaskampus/commit/bbfb1f43f56da00ab59a48ffcc15bdf1e191aa2b) dari 31 Desember. Baseline `bbfb1f43f56da00ab59a48ffcc15bdf1e191aa2b`. Hasil implementasi [`d1dc5da34ea2be90157cf9dcda466ed2db0fc8ec`](https://github.com/Mavianza/lintaskampus/commit/d1dc5da34ea2be90157cf9dcda466ed2db0fc8ec) di [PR #3](https://github.com/Mavianza/lintaskampus/pull/3). Branch lama patokan masih sama dengan baseline saat mulai. Tidak ada perubahan pengguna atau PR lain yang perlu diintegrasikan.
- [Patokan FT](docs/patokan-06.webp) menampilkan dua maket pada kompas dengan empat pilihan kamera. Dari sisi pos di timur B, A ada di kanan. Dari parkir motor di barat B, A ada di kiri. Pencarian patokan dan pintasan A/B menjaga arah saat beralih dan memungkinkan kembali ke ikhtisar. [Cuplikan ponsel](docs/patokan-06.gif) · [Kamera mingguan](docs/ft-06.webp).
- Node 24 lulus 30/30 tes serta pemeriksaan HTML. Chromium 158 luring lulus pada 1366×768 dan 390×844 untuk pratinjau, Esc, pencarian ambigu dan gagal, perpindahan A/B, pemulihan kamera, FT B dan D, tur, 12 lantai, dan 110 pasangan × 4 skala per ukuran. Gerak dikurangi pada layar ponsel. Tombol konfirmasi sempat terpotong di 320×640. Setelah perbaikan, dialog lolos pada 12 ukuran layar dan simulasi sentuh di 390×844. Belum ada uji pengunjung, perangkat fisik, atau survei.
- [PEPADU 2023 dan JEITECH 2024](docs/sumber.md) mendukung arah historis. Pencarian gerbang memberi peringatan dan mempertahankan kamera. Sebelas titik arsip dan marker penerbit tetap. Belum ada permintaan dokumentasi pribadi. Berikutnya cocokkan foto fasad yang bertanggal dengan denah FT, terutama sisi timur B. Periksa kaitan musala dengan C/D sebelum memberi pin atau rute.

## 1 Januari 2027 WITA · hari 5/30 · v0.7.0 · Codex, sesi manual

- Tambahan setelah slot Daily Agent 01.30 WITA dan [PR #3](https://github.com/Mavianza/lintaskampus/pull/3). Baseline `21cd9d4819dcb944058462a6ad7d1f074fc19d37`. Implementasi [`caa495bdf5b2cac3004d439261076311c9af0a6c`](https://github.com/Mavianza/lintaskampus/commit/caa495bdf5b2cac3004d439261076311c9af0a6c) di [PR #4](https://github.com/Mavianza/lintaskampus/pull/4). Tidak ada PR lain saat mulai. Jadwal dan marker penerbit tetap.
- Dari maket A, B atau D, pilih **Lihat fasad**, sentuh satu tingkat dan buka skemanya. A mendapat [motif jendela dan ventilasi](docs/fasad-a-07.webp) berdasarkan sampul laporan FT. Pencarian `B2-` menampilkan lima kode termasuk [B2-05](docs/fasad-b-07.webp). Pilihan **Fasad** di skema memperlihatkan letak tingkatnya. [Cuplikan ponsel](docs/fasad-07.gif) · [Sudut mingguan](docs/ft-07.webp).
- Lulus 35/35 tes Node 24 dan pemeriksaan HTML. Chromium 158 luring pada 1366×768 dan simulasi sentuh 390×844 dengan pengurangan gerak di ponsel. Per ukuran teruji 40 pilihan lantai, 12 ketukan atap, 10 skema dari fasad, pemulihan kamera, keyboard, B2-06 yang belum terdaftar, D3-01 (C) dan konflik C1-01. Regresi mencakup FT B/D, kompas, tur, 12 skema serta 110 pasangan × 4 skala. Dialog D muat tanpa gulir pada 12 ukuran. Belum ada uji pengguna atau perangkat fisik.
- [Prasarana UNRAM dan rujukan visual](docs/sumber.md) mendukung 21 pasangan kode dan tingkat A/B/D, termasuk 17 kode di luar empat alias B2 sebelumnya. Lantai C1-01 berbeda antaracuan. Identitas dan sisi foto pada sampul belum terkonfirmasi. Belum menambah pin, gerbang atau lintasan. Belum meminta dokumentasi pribadi. Berikutnya cocokkan sisi panjang A dan sisi timur B dengan foto bertanggal yang mengidentifikasi gedung. Periksa revisi denah C sebelum mengubah penempatan blok.

## 2 Januari 2027 WITA · hari 6/30 · v0.8.0 · Codex, sesi manual

- Lanjutan sesi manual 1 Januari pukul 21.48 WITA, dilanjutkan 2 Januari pukul 10.55 WITA. Terpisah dari slot Daily Agent 01.30 WITA. Baseline `b1f431663cdc6b84d6415d0cd33214660ce59b90` tetap sama saat dilanjutkan. Implementasi [`4e71eef7f5545e05ec21f11280ef7b7f270919cd`](https://github.com/Mavianza/lintaskampus/commit/4e71eef7f5545e05ec21f11280ef7b7f270919cd) di [PR #5](https://github.com/Mavianza/lintaskampus/pull/5). Tidak ada PR lain yang terbuka saat pengecekan. Marker penerbit dan 11 pin asli tidak berubah.
- [Keliling 3D](docs/keliling-08.webp) membuka B dari arah halaman. Putar dan ubah tinggi kamera, lalu beralih A/B/D dengan arah yang sama. Pilih patokan untuk berpindah pandangan dari pos ke parkir motor atau mobil. **Kembali** mempertahankan peta dan **Lihat di peta** membawa gedung serta arah. Atap yang sempat menutup lantai atas dan pohon di belakang D yang sempat tergambar di atas atap sudah dikoreksi. [D dari udara](docs/udara-08.webp) · [Cuplikan ponsel](docs/keliling-08.gif) · [Sudut mingguan](docs/ft-08.webp).
- Lulus 40/40 tes Node 24 dan pemeriksaan HTML. Chromium 158 luring pada 1366×768 dan simulasi sentuh 390×844 menguji empat patokan, pergantian gedung, interupsi saat putaran, Esc, keyboard, pengurangan gerak, pemulihan kamera, FT B dan FT D, pencarian B2-06 gagal, tur, 12 skema serta 110 pasangan titik × 4 skala per ukuran. Kontrol Keliling 3D lulus di 12 ukuran. Tidak ada uji pengunjung atau perangkat fisik.
- [Rujukan arah dan detail atap](docs/sumber.md) belum memastikan bentuk kedua sisi pendek B, akses aktual, atau letak pintu. Sudut bebas hanya simulasi. Belum ada permintaan dokumentasi pribadi baru. Prioritas berikutnya mencari foto bertanggal yang membedakan sisi dekat pos dari sisi parkir motor dan memeriksa identitas C/D sebelum memetakan akses.

## 2 Januari 2027 WITA · hari 6/30 · v0.9.0 · Claude Code, sesi manual

- Baseline `631e78c`, tanpa PR terbuka atau perubahan lokal. Audit: build, 40/40 tes Node dan empat suite Chromium lulus; celah terbesar ada di pemakaian dari ponsel (tampilan tidak bisa dibagikan, tombol Kembali langsung keluar, demo butuh jaringan).
- Tombol **Bagikan** dan alamat `#` untuk gedung beserta arah, skema lantai/ruang, tampak atas, tur dan pasangan lokasi. Tautan tidak dikenal membuka ikhtisar. Kembali menutup dialog atau naik satu tingkat. `sw.js` menyediakan cadangan luring untuk demo web (jaringan didahulukan).
- Lulus 43/43 tes Node 22 dan pemeriksaan HTML. Chromium 153: `browser.py`, `touch.py`, `facade.py`, `orbit.py` serta `link.py` baru (1366×768, 390×844, 320×640; server lokal dan berkas lokal; cadangan luring). Tidak ada data kampus, pin atau marker penerbit yang berubah.
- Belum diuji: tombol Kembali dan menu berbagi di ponsel fisik, Safari/Firefox, dan demo GitHub Pages sebelum merge. Belum ada uji pengunjung.
- Berikutnya: coba tautan dan Kembali di ponsel nyata; lalu lanjutkan verifikasi foto bertanggal untuk sisi timur B dan identitas C/D.

## 2 Januari 2027 WITA · hari 6/30 · v0.10.0 · Codex, sesi manual

- Dari `9bada8c` tanpa PR terbuka. [PR #7](https://github.com/Mavianza/lintaskampus/pull/7) menambahkan [Bagikan di Keliling 3D](docs/bagikan-010.webp). Tautan menyimpan gedung, arah dan tinggi kamera. Saat masuk dari ikhtisar, tombol Kembali di browser kini menutup Keliling 3D. Membuka tautan di tab yang sama tidak lagi mengulang entri riwayat.
- Lulus build, 45/45 tes Node 24 dan pemeriksaan HTML. Chromium 151 lulus `browser.py`, `touch.py`, `facade.py`, `orbit.py` dan `link.py`. Empat patokan berhasil disalin lewat papan klip Chromium ke tab 390×844 dan dimuat ulang. Uji sentuh mencakup pembatalan serta kegagalan berbagi dan salin. Tombol lolos di 12 ukuran dengan pengurangan gerak. Bingkai menyisakan ruang untuk petunjuk di 320×640.
- `link.py` juga lulus di Firefox 153 dan WebKit 26.5 pada HTTP lokal dan berkas langsung. Cadangan luring diuji dengan server mati pada ketiga mesin. Simulasi `set_offline` menyebabkan galat internal di WebKit sehingga hanya diaktifkan di Chromium dan Firefox.
- Menu berbagi sistem memakai simulasi. Chromium 151 kadang tidak mengirim `click` saat tes mengetuk tepat setelah usapan cepat. Enam percobaan lulus dengan jeda 400 ms di tes. Belum ada uji ponsel fisik atau Safari iOS. Berikutnya uji kirim setelah menggeser, batal dan Kembali di perangkat nyata. Verifikasi lapangan sisi timur B dan identitas C/D masih terbuka. Data kampus, 11 pin dan marker penerbit tetap.

## 2 Januari 2027 WITA · hari 6/30 · v0.11.0 · Codex, sesi manual

- Dari `965377e` tanpa PR aktif. [PR #8](https://github.com/Mavianza/lintaskampus/pull/8) menambahkan [Pilih ruang](docs/ruang-011.webp) di delapan lantai. Pengunjung dapat memilih 37 kode. [Skema](docs/skema-011.webp) menandai 20 kode berdasarkan letak relatif di B2, C1 dan C2. Sisanya hanya diketahui lantainya. Pencarian `C2-` menawarkan 14 kode lintas blok. `C2` tetap mencari blok.
- [Bukti dan batas](docs/sumber.md) diperiksa ulang. Dua bidang C2-10 ditandai bersama, lantai C1-01 masih diperselisihkan, dan B2-05 tetap di luar gambar. Pada 568×320 peringatan sempat terpotong. Tata letak mendatar kini memuatnya bersama tombol minimal 44×44 piksel. Sebelas pin dan marker penerbit tetap.
- Build, 48/48 tes Node 24 dan pemeriksaan HTML lulus. Chromium 151 lulus `browser.py`, `touch.py`, `facade.py`, `orbit.py`, `link.py` dan `rooms.py`. Uji pemilih di Chromium 151, Firefox 153 dan WebKit 26.5 mencakup 37 kode, keyboard, sentuh, Esc, Kembali, pencarian gagal, pengurangan gerak dan 15 ukuran. Berkas dibuka langsung, dengan jaringan dimatikan lewat Playwright di Chromium dan Firefox saja.
- Uji tambahan Chromium memeriksa 20 posisi penanda dan 17 kode tanpa penanda di 320×640, 390×844 dan 1366×768. Di HTTP lokal, tautan B2-04 serta C2-10 dari papan klip membuka pilihan semula di tab 390×844 setelah muat ulang. Belum ada uji ponsel fisik, Safari iOS atau pengecekan lapangan. Berikutnya cari denah bertanggal yang membedakan 10A dan 10B, mengonfirmasi C1-01 dan memuat B2-05.
