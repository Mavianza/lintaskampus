# Catatan sumber dan geometri

## Titik referensi

[Humas UNRAM, 2 Mei 2026](https://unram.ac.id/lokasi-utbk/) memuat 11 entri tujuan. Pada 27 Desember 2026 koordinat dibaca dari tujuan tautan arah pada halaman itu. Nomor `sourceIndex` mengikuti urutan pada halaman tersebut saat diperiksa. Nama tampilan diringkas. Setiap titik hanya menyatakan lokasi acuan. Titik 6 mengacu pada FT B dan 7 pada FT D. Data ini tidak menyertakan ubin, hasil perutean, foto atau citra Google. Hak publikasi ulang media kampus belum dikonfirmasi.

Gunakan GeoJSON WGS84 dengan urutan bujur, lintang. Titik asal komputasi [116.09415, -8.58510] adalah pusat tampilan pilihan pengembang. Sumbu lokal x menuju timur, y menuju utara, satuan meter. Untuk model 3D dengan sumbu Y ke atas gunakan (x, elevasi, −y). Simpan titik referensi secara terpisah dari tapak, akses, simpang dan geometri model. Jangan menarik kesimpulan mengenai pintu gedung dari satu pin.

## Acuan pemeriksaan berikutnya

- [Teknik Informatika UNRAM](https://if.unram.ac.id/id/) untuk memeriksa identitas Gedung A. Alamat prodi tidak menentukan akses ke setiap lab.
- [PPID UNRAM, dokumen kawasan April 2024](https://ppid.unram.ac.id/wp-content/uploads/2024/10/DOKUMEN-STUDI-KELAYAKAN-PAKET-compressed.pdf) untuk konteks kawasan. Pisahkan usulan pembangunan dari kondisi fisik.
- [OpenStreetMap sekitar FT](https://www.openstreetmap.org/#map=18/-8.58720/116.09701) untuk memeriksa geometri. Sebelum mengimpor data, periksa [ketentuan atribusi dan ODbL](https://www.openstreetmap.org/copyright). Versi ini belum menyertakan data OSM.
- [SINAPUS](https://madewithwisnu.github.io/SINAPUS/) sebagai pembanding keterbacaan penanda. Denah evakuasi tidak menetapkan akses harian pengunjung.

Untuk setiap geometri baru simpan ID stabil, asal, waktu pemeriksaan, jenis bukti, kondisi lisensi dan status verifikasi. Dokumentasikan perbedaan antaracuan. Biarkan bagian yang belum diketahui tetap kosong. Jangan unggah identitas atau foto pribadi ke repo publik.

## Maket FT · pemeriksaan 28 Desember 2026 WITA

| Unsur | Bukti dan kepastian | Penerapan |
| --- | --- | --- |
| Pusat FT B dan FT D | [UNRAM, 2 Mei 2026](https://unram.ac.id/lokasi-utbk/), dua tujuan berbeda di arsip | Posisi relatif mengikuti pin. Selisih sekitar 55 m ke barat dan 105 m ke utara dari B ke D. Akurasi titik terhadap pusat fisik belum diukur. |
| Lantai dan pola umum | [SINAPUS FT UNRAM](https://madewithwisnu.github.io/SINAPUS/), tanpa tanggal, [B1](https://madewithwisnu.github.io/SINAPUS/assets/img/B1.png) dan [D1](https://madewithwisnu.github.io/SINAPUS/assets/img/D1.png) | Tersedia tiga lembar lantai B dan empat untuk D. B memiliki lorong di tengah, D selasar di satu sisi dan bentuk lebih memanjang. Skema disederhanakan, tidak memuat sekat maupun petunjuk evakuasi. |
| Sudut kamera | [Jurnal PEPADU, Juli 2023, hlm. 464–466](https://jurnal.unram.ac.id/index.php/pepadu/en/article/download/3653/1856), tabel 1 dan gambar 3 | Penelitian menyebut sisi barat B serta utara D dalam konteks titik kumpul. Ini alasan memilih dua arah pandang virtual. Belum ada bukti arah pintu, simpang atau rute pengunjung saat ini. Artikel dan SINAPUS berkaitan, bukan dua survei independen. |
| Cakupan kawasan | [PPID UNRAM, April 2024](https://ppid.unram.ac.id/wp-content/uploads/2024/10/DOKUMEN-STUDI-KELAYAKAN-PAKET-compressed.pdf#page=8) menempatkan FT di Kampus Baru. [Teknik Informatika](https://if.unram.ac.id/id/) mencantumkan Gedung A. | Belum memasukkan A atau rencana pembangunan sebagai bentuk terbangun. |

Ukuran di `data/ft.json` adalah parameter gambar yang dipilih untuk membedakan proporsi. Orientasi memanjang kedua gedung, pola jendela, warna, bentuk atap, letak pepohonan dan alas terpisah adalah perkiraan visual. Jangan mengukur dari ilustrasi. Gambar dan kode dibuat sendiri, tanpa menyalin piksel denah, foto, ubin atau logo. Izin distribusi ulang media sumber belum dipastikan. Tidak ada data jalan atau graf navigasi yang diimpor.

Sudut pembanding mingguan memakai viewport 1366 × 768, zoom browser 100%, tanpa interaksi setelah buka. Kamera awal berputar 32° dengan faktor proyeksi vertikal 0,52. Gunakan langkah kedua dan ketiga tur untuk tampak dari barat dan utara pada faktor 0,28. Lihat [gambar awal](ft-01.webp).

## Penyempurnaan maket · 28 Desember 2026 · v0.2.1

- [B1](https://madewithwisnu.github.io/SINAPUS/assets/img/B1.png) memperlihatkan tiga tonjolan pada masing-masing sisi panjang. [B3](https://madewithwisnu.github.io/SINAPUS/assets/img/B3.png) memperlihatkan variasi bentuk antarlantai. Versi ini mengulang tiga bidang vertikal untuk menandai maket B. Tinggi dan detail bukaannya masih perkiraan.
- [D1](https://madewithwisnu.github.io/SINAPUS/assets/img/D1.png) dan [D2](https://madewithwisnu.github.io/SINAPUS/assets/img/D2.png) memperlihatkan deret ruang di satu sisi selasar. Maket D menonjolkan selasar lewat deretan kolom dan pagar. Letak selasar terhadap utara belum dikonfirmasi. Lembar SINAPUS tidak bertanggal.
- [Foto FT di repositori SINAPUS](https://github.com/MadeWithWisnu/SINAPUS/blob/main/assets/img/gambar-%20FT.jpg) bertanda 20 Oktober 2008 menunjukkan sebagian fasad berwarna terang, atap gelap dan pepohonan. Nama gedung tidak dipastikan. Foto hanya membantu memilih warna dan karakter lingkungan. Semua gambar dibuat oleh program. Lisensi publikasi ulang foto dan denah belum dikonfirmasi, sehingga berkas aslinya tidak disertakan.
- [PEPADU 2022](https://proceeding.unram.ac.id/index.php/pepadu/article/view/147), [tabel hasil survei](https://unram.sgp1.digitaloceanspaces.com/simlitabmas/kinerja/pengabdian/jurnal/197210261998031002-1671780212-pepadu_2022_compressed_.pdf#page=18) menyebut area di utara B antara A dan B. Keterangan relatif ini belum cukup untuk menempatkan pin A atau menentukan jalan yang dapat dilewati sekarang.

Alas bersama dihitung dari selubung cembung dua alas ilustrasi. Kisi menandai data yang belum ada. Jangan gunakan ukuran kisi untuk pengukuran. Perhitungan jarak tetap memakai koordinat asli.

## Skema lantai dan patokan FT · 29 Desember 2026 WITA · v0.3.0

Pemeriksaan visual menggunakan [indeks SINAPUS](https://madewithwisnu.github.io/SINAPUS/) dan [lembar yang diperiksa](https://github.com/MadeWithWisnu/SINAPUS/tree/f806a8ca81feb25c671107b6f156d7d87deaed61/assets/img). Lembar tidak bertanggal. Situs menampilkan hak cipta 2023. Tanggal ini tidak membuktikan tahun survei. Nomor lantai dan beberapa nama pada denah dipakai sebagai kata pencarian, tanpa menyalin gambar. Tidak ada izin redistribusi media yang terkonfirmasi.

| Bagian | Rujukan dan tanggal bila tersedia | Batas interpretasi |
| --- | --- | --- |
| A, lantai [1](https://madewithwisnu.github.io/SINAPUS/assets/img/a1.png), [2](https://madewithwisnu.github.io/SINAPUS/assets/img/A2.png), [3](https://madewithwisnu.github.io/SINAPUS/assets/img/A3.png) | Denah memperlihatkan ruang administrasi, area luas di lantai 2 dan blok ruang sidang di lantai 3. [Prodi Informatika](https://if.unram.ac.id/id/) mencantumkan kontak di A lantai 2. [Berita fakultas, 9 April 2026](https://ft.unram.ac.id/sinergi-pengelolaan-fasilitas-ft-unram-gelar-rapat-koordinasi-gedung-ormawa-2026/) menyebut ruang sidang Prof. Morisco di lantai 3 untuk kegiatan pada 4 Maret 2026. | Kuat untuk identitas gedung dan lantai pada sumber tersebut. Alamat kontak tidak memastikan lokasi setiap layanan. Posisi A, bentuk luar dan orientasi belum cukup pasti untuk dipetakan. |
| B, lantai [1](https://madewithwisnu.github.io/SINAPUS/assets/img/B1.png), [2](https://madewithwisnu.github.io/SINAPUS/assets/img/B2.png), [3](https://madewithwisnu.github.io/SINAPUS/assets/img/B3.png) | Deret lab dan bengkel B1, ruang B2-01 sampai B2-04 serta bagian kosong bertanda *void* B2, deret lab Elektro B3. [PEPADU, Juli 2023](https://jurnal.unram.ac.id/index.php/pepadu/en/article/download/3653/1856#page=6) menyebut area parkir motor di barat B dan area dekat pos satpam di timur B. | Sedang untuk pola deret. Dua patokan di tur bersifat historis. Tidak ada pin pos satpam, gerbang, rute atau rekomendasi tempat parkir. Artikel dan denah saling berkaitan. |
| D, lantai [1](https://madewithwisnu.github.io/SINAPUS/assets/img/D1.png), [2](https://madewithwisnu.github.io/SINAPUS/assets/img/D2.png), [3](https://madewithwisnu.github.io/SINAPUS/assets/img/D3.png), [4](https://madewithwisnu.github.io/SINAPUS/assets/img/D4.png) | [Prodi Arsitektur](https://ars.ft.unram.ac.id/id/penelitian/fasilitas-penelitian/) mencantumkan alamat D lantai 1. Lembar D2 memperlihatkan tiga ruang kuliah utama. D3 dan D4 masing-masing empat. | Kuat untuk alamat prodi. Jumlah ruang menggambarkan lembar yang dibaca. Belum dicek apakah fungsi dan sekatnya masih sama. |

Skema orisinal memakai bobot relatif untuk menggambarkan deret dan lorong. Setiap bidang bisa mewakili beberapa ruang. Dimensi, jarak antarlantai, sekat kecil, jendela dan warna adalah penyederhanaan. Tidak menunjukkan lokasi pasti ruang, pintu, tangga, jalur evakuasi maupun penempatan peserta ujian. Skema tidak menyumbang koordinat ke diagram jarak.

[Arsip lokasi UNRAM](https://unram.ac.id/lokasi-utbk/) tetap membedakan pin B dan D. Tampilan web OpenStreetMap yang terbaca kali ini tidak memberi geometri yang dapat dicocokkan. PDF PPID dan pembanding Al-Irsyad tidak berhasil dimuat ulang. Tidak ada data baru dari ketiganya. Belum ada pengecekan lapangan.

## Membaca arah di FT · 30 Desember 2026 WITA · v0.4.0

Tanggal pemeriksaan untuk seluruh rujukan di bawah adalah 30 Desember 2026. Kamera dapat melihat tiap maket dari empat sisi. Posisi mata kamera adalah pilihan visual. Belum ada lintasan, pintu, batas persil atau titik kumpul yang bisa digunakan untuk navigasi.

| Bagian | Apa yang didukung sumber | Keputusan dan ketidakpastian |
| --- | --- | --- |
| Posisi A | [OpenStreetMap way 177273023](https://www.openstreetmap.org/way/177273023), dilihat melalui [Mapcarta](https://mapcarta.com/id/W177273023), menampilkan A di 116,09728° BT dan 8,58716° LS. [PEPADU 2022](https://unram.sgp1.digitaloceanspaces.com/simlitabmas/kinerja/pengabdian/jurnal/197210261998031002-1671780212-pepadu_2022_compressed_.pdf#page=18) menyebut area utara B di antara A dan B. | Sedang untuk arah relatif A di utara B. Koordinat mewakili objek peta, dengan tanggal pemetaan yang belum diketahui. Letak tepat dan batas tapak belum diverifikasi. A hanya masuk ke jelajah FT. |
| Sumbu A dan B | [Dielektrika, Februari 2018, hlm. 6](https://download.garuda.kemdikbud.go.id/article.php?article=1280541&title=ANALISIS+EFISIENSI+ENERGI+PADA+BANGUNAN+GEDUNG+UNTUK+MENDUKUNG+PROGRAM+KONSERVASI+ENERGI&val=17083#page=6) mencatat sisi memanjang timur–barat dan jendela yang menghindari paparan langsung dari timur atau barat. | Sedang untuk sumbu umum. Maket menyederhanakan sumbu ke arah mata angin dan menempatkan deret jendela di sisi panjang. Sudut, kisi dan bukaan aktual perlu dicocokkan. Orientasi D masih ilustratif. |
| Pembeda bentuk | [Denah A1 berdimensi](https://madewithwisnu.github.io/SINAPUS/assets/img/gedung-A1.png), [denah B1](https://madewithwisnu.github.io/SINAPUS/assets/img/B1.png) dan [D1](https://madewithwisnu.github.io/SINAPUS/assets/img/D1.png) dari SINAPUS. Foto pada [sampul Pedoman PKL FT](https://ft.unram.ac.id/wp-content/uploads/2024/06/PedomanPKL.pdf#page=1) dan [foto FT tahun 2008](https://github.com/MadeWithWisnu/SINAPUS/blob/main/assets/img/gambar-%20FT.jpg) menunjukkan atap gelap, dinding terang, aksen warna, pagar selasar dan pepohonan di lingkungan FT. | Sedang untuk perbandingan pola denah. A memakai proporsi sekitar 29 × 17 satuan model. Rendah untuk rupa luar. Foto belum mengidentifikasi gedung dan arah secara meyakinkan. Pemilihan warna A, pola dinding B, sisi selasar D, kanopi dan vegetasi merupakan ilustrasi. |
| Patokan dekat B | [PEPADU, Juli 2023, hlm. 466](https://jurnal.unram.ac.id/index.php/pepadu/en/article/download/3653/1856#page=6) menempatkan parkir motor di barat B, area dekat pos satpam di timur B dan parkir mobil di timur A. | Dipakai sebagai ingatan arah dengan tahun di panel. Keterangan bersifat historis, tanpa pin gerbang, petunjuk parkir atau jalur evakuasi. |
| Nama C dan D | [Arsip UNRAM per 2 Mei 2026](https://unram.ac.id/lokasi-utbk/) memberi label D pada 116,0967593° BT dan 8,5867242° LS. [Mapcarta](https://mapcarta.com/id/W1452799303) menampilkan label C untuk [way 1452799303](https://www.openstreetmap.org/way/1452799303) sekitar 4 m dari titik itu. | Kuat untuk isi arsip, rendah untuk identifikasi fisik di titik tersebut. Selisih kecil antara dua titik acuan tidak memastikan keduanya mewakili gedung yang sama. D mengikuti UNRAM dengan peringatan. Mencari C tidak mengalihkan orang ke D. |

**Atribusi dan izin.** [Data titik A](../data/landmarks.geojson) © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), tersedia di bawah [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Atribusi ada di tampilan maket. Data arsip terpisah dari data OSM. Tidak memuat ubin peta. Publikasi kampus dan foto digunakan untuk memeriksa fakta dan mengarahkan ilustrasi orisinal. Lisensi redistribusi gambar sumber belum dipastikan, sehingga gambar tidak dibundel. PDF PPID belum berhasil dibaca ulang. Belum ada survei atau dokumentasi pribadi.

Kamera pembanding tetap memakai 1366 × 768, zoom browser 100%, putaran 32°, proyeksi 0,52 dan titik tengah B–D. Tur mempertahankan urutan B dari barat dan D dari utara pada proyeksi 0,28, kemudian menambah A dari timur. Tombol empat arah memakai proyeksi lebih rendah 0,16. Skala detail menyesuaikan ukuran maket. [Ikhtisar](ft-04.webp) · [Detail A](gedung-a-04.webp) · [Tampak dekat di ponsel](arah-04.gif).

## Gedung C · 30 Desember 2026 WITA · v0.4.1

| Yang diperiksa | Sumber dan cakupan | Keputusan |
| --- | --- | --- |
| Alamat kontak | [Sarana Magister Teknik Sipil](https://mts.ft.unram.ac.id/sarana/), tanpa tanggal, dan [brosur 2026, halaman 1](https://mts.ft.unram.ac.id/wp-content/uploads/2026/03/Brosur-MTS-2026.pdf#page=1) mencantumkan Gedung C lantai 2. Keduanya dari prodi yang sama. | Kepastian tinggi untuk alamat yang dipublikasikan. Kedua sumber ini tidak menetapkan posisi blok, jam layanan atau lokasi tiap perkuliahan. |
| Lantai 1 | [SINAPUS, lembar C1](https://github.com/MadeWithWisnu/SINAPUS/blob/f806a8ca81feb25c671107b6f156d7d87deaed61/assets/img/C1.png), tanpa tanggal. Pada gambar, C3 di kiri, C2 di kanan, C1 menjorok di tengah bawah. | Kepastian sedang untuk pola tiga blok. Di C3 terbaca C1-01, C1-02 dan Lab Hidrolika. Label lab di C2 disederhanakan menjadi Lab Transportasi. Di C1 terbaca Lab Struktur dan Lab Kayu. Kiri dan kanan relatif terhadap lembar. |
| Lantai 2 | [SINAPUS, lembar C2](https://github.com/MadeWithWisnu/SINAPUS/blob/f806a8ca81feb25c671107b6f156d7d87deaed61/assets/img/C2.png), tanpa tanggal. Kode C2-01 hingga C2-07 muncul di C3, C2-08 hingga C2-13 di C2, C2-14 dan ruang magister di C1. | Kepastian sedang untuk pengelompokan pada denah. Dua bidang memuat C2-10. Pencarian menunjukkan blok yang sama dengan peringatan. Tidak ada klaim nomor pintu, posisi persis, akses atau penggunaan terkini. |
| Lokasi fisik | [Situs SINAPUS](https://madewithwisnu.github.io/SINAPUS/) memberi konteks denah evakuasi. Alamat prodi dan bentuk ketiga blok belum menyelesaikan perbedaan label C/D yang dicatat di v0.4.0. | Belum ada koordinat C yang cukup kuat untuk menambah pin. Skema berdiri sendiri. Tur dan perhitungan jarak tetap memakai data terdahulu. |

Dua lembar SINAPUS diperiksa dari revisi yang sama. Skema dibuat ulang sebagai ilustrasi sederhana dengan proporsi relatif, sekat gabungan, warna dan proyeksi pilihan pengembang. Angka pada nama berkas sumber mengacu pada lantai. Tulisan C1, C2 dan C3 di dalam kedua lembar dipakai sebagai nama blok di LintasKampus. Dari 16 kode ruang berbeda, tidak dapat disimpulkan ada tepat 16 ruang fisik.

Gambar sumber hanya ditinjau sebagai acuan. Izin penerbitan ulang belum diketahui. ZIP dan repositori memuat gambar buatan aplikasi dan tangkapan layar aplikasi. Tidak ada penyalinan piksel denah, titik evakuasi, foto pribadi atau hasil survei lapangan. [Contoh tangkapan layar](gedung-c-041.webp) · [Interaksi di ponsel simulasi](blok-c-041.gif).

## Bentuk atap dan arah halaman FT · 31 Desember 2026 WITA · v0.5.0

Sumber utama yang diperiksa pada 31 Desember adalah Supriyatna dkk., [Pemetaan Potensi Energi Surya Berbasis Global Solar Atlas di Fakultas Teknik Universitas Mataram](https://unram.sgp1.digitaloceanspaces.com/simlitabmas/kinerja/penelitian/jurnal/e9d3a715-302a-4e69-900a-092c27df531a-4133-Article%20Text-12922-1-10-20240330_240612_090556.pdf#page=4), JEITECH 2(1), Maret 2024, hlm. 7–14. Studi ini membahas pemanfaatan area atap untuk tenaga surya. Fungsinya di sini sebatas acuan bentuk dan arah.

| Bagian | Pembacaan dan cek silang | Batas penerapan |
| --- | --- | --- |
| D | Bagian 3A, hlm. 10 secara eksplisit menyebut struktur atap D datar dan mengecualikannya dari perhitungan. | Tinggi untuk jenis atap pada saat studi. Model kini memakai bidang datar. Warna, pola permukaan, tinggi tepi, orientasi dan ukuran masih ilustratif. |
| A | Gambar 3 dan Tabel 1 pada hlm. 10–11 memperlihatkan pasangan bidang 1 dan 12 di utara. Posisi keduanya dekat dengan [titik A dari OSM](https://mapcarta.com/id/W177273023). | Satu atap limasan memanjang. Kepastian sedang untuk pola, rendah untuk ukuran. |
| B | Empat pasangan bidang 2/13, 3/14, 4/15 dan 5/16 mengelilingi area [pin B UNRAM](https://unram.ac.id/lokasi-utbk/). Arah umum selaras dengan sumbu timur–barat yang dicatat pada 2018. | Maket memakai empat limasan dalam susunan 2 × 2. Peta studi menomori bidang tanpa nama gedung. Pencocokan pada B adalah interpretasi dengan kepastian sedang. Kesamaan ukuran, kemiringan dan warna merupakan penyederhanaan. |
| Halaman depan FT | Bagian 3B menyebut titik ukur di 116,097621° BT dan 8,588053° LS. Kegiatan pengukuran berlangsung pada Juli 2023. Dibanding pin B, arahnya tenggara. | Kamera melihat B ke barat laut. Arah dihitung dari dua koordinat dengan proyeksi lokal. Ketinggian dan pembingkaian kamera dipilih untuk layar. Tidak ada klaim pandangan bebas, posisi gerbang atau akses dari titik itu. |
| Pos, musala dan C | [PEPADU 2023, hlm. 464–466](https://jurnal.unram.ac.id/index.php/pepadu/en/article/download/3653/1856#page=6) menyebut pos di sisi timur B. Penamaan di tabel dan uraian tidak cukup untuk memetakan gerbang. [OSM melalui Mapcarta](https://mapcarta.com/id/W1452799303) menunjukkan C dekat musala dan dekat pin D versi UNRAM. | Pola beberapa atap di selatan juga belum cukup untuk mengikat blok C1–C3 ke koordinat. Tidak ada pin C, perpindahan pin D, titik gerbang atau jalur baru. Peringatan tetap terlihat dari atas. |

**Hak penggunaan dan batas waktu.** Hanya fakta terpilih dan interpretasi geometri sederhana yang dipakai. Hak membagikan ulang citra satelit dan gambar jurnal belum dipastikan. Aplikasi menggambar ulang maket dengan Canvas dan tidak membundel media sumber. Atribusi dan lisensi titik A tetap mengikuti catatan 30 Desember. Tidak dilakukan survei lapangan. Bentuk sekarang mungkin sudah berubah.

**Pembanding visual.** [Ikhtisar dari sudut mingguan](ft-05.webp) memakai layar 1366 × 768, putaran 32°, proyeksi 0,52 dan pusat B–D yang sama dengan [v0.4.0](ft-04.webp). [Arah halaman menuju B](halaman-05.webp) memakai putaran kamera sekitar −42,84° dari posisi awal yang melihat ke utara, dengan proyeksi 0,37. [Tampak atas](atap-05.webp) mulai dengan utara di atas dan proyeksi 1. [Cuplikan pada layar ponsel](atap-05.gif) dirangkai dari tangkapan aplikasi luring.

## Patokan untuk memilih arah pandang · 1 Januari 2027 WITA

Empat pilihan berikut menggunakan maket yang sama. Panah pada kompas menunjukkan arah kamera menuju gedung. Panjang panah dan posisi kamera di lingkaran tidak menyatakan jarak.

| Sebutan | Gedung dan sisi kamera | Dasar dan tingkat kepastian |
| --- | --- | --- |
| Dekat pos satpam | B dari timur | [PEPADU, Juli 2023, hlm. 466](https://jurnal.unram.ac.id/index.php/pepadu/en/article/download/3653/1856#page=6) menyebut area terbuka di timur B dekat pos. Cukup untuk arah relatif saat studi. Belum ada koordinat pos. |
| Parkir motor | B dari barat | Uraian yang sama menyebut sisi barat B. Tabel sebelumnya memakai kode titik yang tidak konsisten. Hanya arah dalam uraian yang dipakai. |
| Halaman depan FT | B dari tenggara | [JEITECH, Maret 2024, hlm. 10](https://unram.sgp1.digitaloceanspaces.com/simlitabmas/kinerja/penelitian/jurnal/e9d3a715-302a-4e69-900a-092c27df531a-4133-Article%20Text-12922-1-10-20240330_240612_090556.pdf#page=4) memberi titik ukur. Arah terhadap pin B pada [arsip UNRAM 2026](https://unram.ac.id/lokasi-utbk/) dapat dihitung. Belum diketahui apakah pandangan terhalang. |
| Parkir mobil | A dari timur | PEPADU hlm. 466 menyebut sisi timur A. Arah relatif historis, letak A pada maket tetap perkiraan. |

**Pemeriksaan 1 Januari 2027.** [Informatika UNRAM](https://if.unram.ac.id/id/) menyebut fasilitas parkir dan musala tanpa mengunci posisi. [OSM melalui Mapcarta](https://mapcarta.com/id/W1452799303) menempatkan C dekat musala, sedangkan arsip UNRAM membedakan B dan D. Halaman OSM langsung dan dokumen studi kelayakan PPID tidak berhasil dibuka ulang. [SINAPUS](https://madewithwisnu.github.io/SINAPUS/) dan [Jelajah Kampus Al-Irsyad](https://universitasalirsyad.ac.id/id/jelajah-kampus) menjadi pembanding pemilihan lokasi dan pergantian sudut pandang. Belum ditemukan foto bertanggal yang memastikan gerbang atau pos beserta papan nama gedung dalam satu bingkai.

**Batas.** Timur dan barat memakai mata angin utama. Hanya sudut dari halaman yang dihitung dari dua koordinat. Posisi gerbang, musala, parkir aktif, titik kumpul terkini dan jalur belum dipastikan. Tidak ada geometri akses baru. Hanya fakta publik yang diringkas. Hak distribusi ulang media belum dipastikan, sehingga aplikasi memakai ilustrasi sendiri. Atribusi dan lisensi ODbL titik A tetap berlaku.

**Pembanding visual.** [Ikhtisar v0.6.0](ft-06.webp) mempertahankan kamera [v0.5.0](ft-05.webp) pada 1366 × 768, putaran 32°, proyeksi 0,52 dan pusat B–D. [Kompas](patokan-06.webp) menempatkan utara di atas dan menampilkan dua gedung dengan proyeksi yang sama. [Cuplikan 390 × 844](patokan-06.gif) dirangkai dari delapan tangkapan antarmuka luring. Selang antarbingkai diatur untuk membaca keterangan.

## Membaca fasad dan kode ruang · 1 Januari 2027 WITA · sesi manual

[Daftar ruang Prasarana Universitas Mataram](https://prasarana.unram.ac.id/index.php/ruang), bagian F khusus Fakultas Teknik, diperiksa pada 1 Januari 2027. Tanggal pemutakhiran daftar tidak tercantum. Kode di bawah menghubungkan ruang dengan gedung dan lantai. Tingkat keyakinan tinggi untuk pasangan yang tertulis, rendah untuk posisi tepat ruang dan penggunaan terkini.

| Gedung dan lantai | Kode pada daftar FT | Cek silang dan batas |
| --- | --- | --- |
| A lantai 3 | A3-01, A3-02 | SINAPUS memiliki lembar A3. Belum ada dasar untuk menyamakan salah satu kode dengan nama ruang sidang. |
| B lantai 2 | B2-01 sampai B2-05 | [Denah B2](https://madewithwisnu.github.io/SINAPUS/assets/img/B2.png) menjadi dasar bentuk skema. B2-05 bersumber dari Prasarana. Skema tidak menambah sekat untuk kode ini. |
| B lantai 3 | B3-01 sampai B3-06 | [Winaldi, 2022](https://eprints.unram.ac.id/33992/) menyebut koridor B lantai 3 di lingkungan Teknik Elektro. Kode tidak dipasangkan ke laboratorium tertentu. |
| D lantai 1, 2 dan 3 | D1-01, D2-01 sampai D2-03, D3-01 sampai D3-04 | [Daftar S1 Arsitektur, periode 20252](https://prasarana.unram.ac.id/index.php/jadwal/232011?tahun_akademik=20252) juga memuat D1-01 (A), D2-03 (B), D3-01 (C) dan D3-02 (D). Huruf dalam kurung adalah keterangan tambahan. D4 hanya mengikuti denah SINAPUS. Kode tidak menyelesaikan konflik pin C/D. |

Angka 107 saja pada baris B lantai 1 terlalu ambigu untuk pencarian lintas gedung. Di C, daftar Prasarana memisahkan C2-10A dan C2-10B dan mencantumkan C1-01 dalam baris lantai 2. Ini tidak cukup untuk memadankan tiap kode dengan blok pada dua lembar SINAPUS. Pencarian C tetap membaca lembar denah. C tidak memiliki fasad di peta.

**Tampak tegak.** [Dielektrika, Februari 2018, hlm. 6](https://download.garuda.kemdikbud.go.id/article.php?article=1280541&title=ANALISIS+EFISIENSI+ENERGI+PADA+BANGUNAN+GEDUNG+UNTUK+MENDUKUNG+PROGRAM+KONSERVASI+ENERGI&val=17083#page=6) mendukung sumbu panjang timur–barat A dan B serta arah umum jendela. [Sampul pedoman FT](https://ft.unram.ac.id/wp-content/uploads/2024/06/PedomanPKL.pdf#page=1), arsip UTBK, OSM melalui Mapcarta dan dokumen PPID yang ditemukan belum mengikat foto sisi timur B ke pos dan papan gedung. Sudut kamera, tinggi tiap lantai dan detail fasad mengikuti ilustrasi maket. Kepastian rendah untuk detail fisik dan orientasi D. Tidak ada foto lapangan baru.

**Atribusi.** Fakta kode dan tingkat dipilih dari daftar publik UNRAM. Lisensi penerbitan ulang tabel dan media sumber belum dipastikan. Tidak ada penyalinan gambar, jadwal, data individu atau tata letak situs. Gambar fasad dibuat di perangkat dari model yang sama dengan ikhtisar. Atribusi titik A tetap berlaku.

**Motif A.** Sampul [Laporan Tracer Study Fakultas Teknik tahun 2024, hlm. 1](https://ft.unram.ac.id/wp-content/uploads/2025/05/Laporan-Tracer-Study-2024-FT-UNRAM_.pdf#page=1) memperlihatkan bidang lila, bukaan tegak dengan lubang kecil di atasnya dan panel merah di tengah. Palet serupa terlihat pada [sampul Pedoman PKL](https://ft.unram.ac.id/wp-content/uploads/2024/06/PedomanPKL.pdf#page=1). Keduanya dokumen FT. Tahun laporan tidak menentukan tanggal foto. Bentuk atap memanjang dan lantai atas menjadi alasan mencoba motif ini pada A. Nama gedung, sisi kamera, jumlah bukaan dan kondisi sekarang belum dapat dipastikan dari foto. Motif digambar sebagai perkiraan di kedua sisi panjang A agar bisa dibandingkan kemudian. Rupa sisi timur B tetap ilustratif.

[PEPADU, Juli 2023, hlm. 466, Gambar 3](https://jurnal.unram.ac.id/index.php/pepadu/en/article/download/3653/1856#page=6) memperlihatkan tiga bagian yang menjorok di kedua sisi panjang B1. Ini mendukung pola dasar pada maket. Bentuk tingkat di atasnya tidak dapat dipastikan dari denah B1. [SINAPUS](https://madewithwisnu.github.io/SINAPUS/) menjadi acuan pemilihan tingkat dan [jelajah UNAIC](https://universitasalirsyad.ac.id/id/jelajah-kampus) menjadi pembanding perpindahan pandangan. Aset kedua situs tidak disalin.

**Perbandingan visual v0.7.0.** [Ikhtisar mingguan](ft-07.webp) diambil pada 1366×768, 32°, proyeksi 0,52 dengan pusat B–D seperti [v0.6.0](ft-06.webp). [Fasad A, lantai 2](fasad-a-07.webp) dan [B2-05](fasad-b-07.webp) menghadap utara dari sisi selatan dengan proyeksi tegak. [Cuplikan ponsel](fasad-07.gif) berasal dari tangkapan Chromium luring di 390×844. Berkas uji menyimpan ulang sudut-sudut ini dengan variabel LK_SHOTS.

## Keliling 3D · 1 Januari 2027 WITA · sesi manual

**Apa yang bisa dikenali dari dekat?** Sampul [Panduan Kurikulum Teknik Informatika 2022](https://if.unram.ac.id/wp-content/uploads/2023/07/Buku-Panduan-Kurikulum-PSTI-2022.pdf#page=1) memperlihatkan deret bukaan tegak dengan lubang kecil di atasnya, tepian atap bertingkat, bagian bawah teritis yang lebar dan palem. Sampul [Pedoman PKL FT](https://ft.unram.ac.id/wp-content/uploads/2024/06/PedomanPKL.pdf#page=1) memperlihatkan tepian terang di bawah atap gelap dan dinding lila. Keduanya berasal dari lingkungan FT. Tahun dokumen tidak menentukan usia foto. Ciri umum cukup jelas, tetapi nama gedung dan arah pengambilan tidak tertulis pada foto. Penerapan detail tepi atap di A dan B tetap interpretasi.

**Arah kamera.** [JEITECH, Maret 2024, hlm. 10](https://unram.sgp1.digitaloceanspaces.com/simlitabmas/kinerja/penelitian/jurnal/e9d3a715-302a-4e69-900a-092c27df531a-4133-Article%20Text-12922-1-10-20240330_240612_090556.pdf#page=4) dan [titik B pada arsip UNRAM, 2 Mei 2026](https://unram.ac.id/lokasi-utbk/) memberi arah pandang dari tenggara. [PEPADU, Juli 2023, hlm. 466](https://jurnal.unram.ac.id/index.php/pepadu/en/article/download/3653/1856#page=6) menyebut sisi timur B dekat pos dan sisi barat B untuk parkir motor. Posisi kamera, tinggi, vegetasi dan pencahayaan ialah pilihan ilustrasi. Tidak ada bukti seluruh sisi dapat dilalui, pemandangan bebas hambatan, atau akses itu masih berlaku.

**Batas pemeriksaan.** [OSM lewat Mapcarta](https://mapcarta.com/id/W1452799303) dan arsip UNRAM masih berbeda mengenai C dan D. Titik perkiraan A © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). PDF studi kelayakan PPID dan halaman OSM langsung belum berhasil dimuat ulang. [UNAIC](https://universitasalirsyad.ac.id/id/jelajah-kampus) menjadi pembanding pergantian ketinggian dan [SINAPUS](https://madewithwisnu.github.io/SINAPUS/) untuk identitas gedung. Seluruh rujukan bagian ini diperiksa 1 Januari 2027. Hak distribusi ulang media belum dipastikan. Tidak ada aset sumber, geometri akses baru atau dokumentasi pribadi yang disertakan.

### Perbandingan visual v0.8.0 · 2 Januari 2027 WITA

[Ikhtisar FT](ft-08.webp) menggunakan sudut 32°, proyeksi 0,52 dan pusat yang sama dengan [v0.7.0](ft-07.webp). [B dari tenggara](keliling-08.webp) memakai arah halaman dari JEITECH 2024. [D dari udara](udara-08.webp) menggunakan arah yang sama untuk membandingkan atap. Ketiganya diambil pada 1366×768. [Cuplikan 390×844](keliling-08.gif) memuat 12 tangkapan layar Chromium saat uji luring, dengan jeda untuk membaca petunjuk. Untuk mengulang, atur `LK_SHOTS` dan jalankan `tests/browser.py` serta `tests/orbit.py`. Nama berkas sumber masing-masing berakhir dengan `-jelajah`, `-orbit-b` dan `-orbit-d-atas`.

Pemilih patokan memakai empat arah di `src/bearings.mjs`. Hanya arah halaman yang dihitung dari dua acuan koordinat. Pos, parkir motor dan parkir mobil mengikuti sisi gedung yang disebut PEPADU 2023. Bentuk sisi timur dan barat B masih digambar serupa karena belum ada bukti yang membedakan detail tampilan kedua sisi. Gunakan kompas dan keterangan posisi A sebagai pembanding. Belum ada verifikasi kondisi lapangan atau uji pengenalan oleh pengunjung.

## Letak ruang pada skema · v0.11.0 · 2 Januari 2027 WITA

Pemeriksaan ulang [SINAPUS FT UNRAM](https://madewithwisnu.github.io/SINAPUS/) dan [daftar Prasarana UNRAM, Fakultas Teknik](https://prasarana.unram.ac.id/index.php/ruang) pada 2 Januari 2027. Tanggal pemutakhiran denah dan daftar belum diketahui. Kiri, kanan, atas dan bawah mengikuti gambar tiap lembar. Blok C1, C2 dan C3 muncul di kedua lantai. Angka pertama pada kode ruang C mengikuti lantai pada denah.

| Lembar | Kode yang terbaca dan batas penafsiran |
| --- | --- |
| [B2](https://madewithwisnu.github.io/SINAPUS/assets/img/B2.png) | B2-04 berada di kanan atas. Di bawah selasar, B2-01 dan B2-02 bersebelahan di kiri area kosong, B2-03 di kanan. Prasarana mencantumkan B2-05 di lantai ini, tetapi labelnya tidak ditemukan pada lembar B2. |
| [C1](https://madewithwisnu.github.io/SINAPUS/assets/img/C1.png) | Di blok C3, deret atas memuat C1-02 di kiri dan C1-01 di kanan. Prasarana mencatat C1-01 di lantai 2. Skema mengikuti lembar lantai 1 dan menampilkan peringatan. |
| [C2](https://madewithwisnu.github.io/SINAPUS/assets/img/C2.png) | Blok C3 memuat C2-06 dan C2-07 di atas serta C2-01 sampai C2-05 di bawah, berurutan dari kiri. Di blok C2 ada C2-12 dan C2-13 di atas. Deret bawah bertuliskan 08, 09, 10, 10 dan 11. Prasarana membedakan C2-10A dan C2-10B. Aplikasi menandai kedua bidang C2-10 bersama karena belum ada bukti sisi A atau B. Di blok C1, C2-14 berada di deret atas, sebelah kanan area tengah. |
| [A3](https://madewithwisnu.github.io/SINAPUS/assets/img/A3.png), [B3](https://madewithwisnu.github.io/SINAPUS/assets/img/B3.png), [D1](https://madewithwisnu.github.io/SINAPUS/assets/img/D1.png), [D2](https://madewithwisnu.github.io/SINAPUS/assets/img/D2.png), [D3](https://madewithwisnu.github.io/SINAPUS/assets/img/D3.png) | Nama fungsi dan pola sekat belum cukup untuk menghubungkan 16 kode dari Prasarana ke bidang tertentu. Aplikasi mencantumkan kode menurut lantai saja. |

Dalam `data/levels.json`, 20 kode menempati 21 bidang ilustrasi. Untuk 17 kode lain termasuk B2-05, aplikasi hanya menandai lantai. Sekat kecil digabung dan lebar tombol disesuaikan agar bisa disentuh. Skema tanpa skala. Arah mata angin, pintu, akses, penggunaan saat ini dan identitas fisik C/D belum terverifikasi di lapangan. Pin arsip tetap.

Izin redistribusi gambar dan daftar sumber belum dipastikan. Aplikasi merangkum hubungan antarkode dari sumber di atas dan menggambar ulang skema dari bobot ilustrasi. Berkas asli dan jalur evakuasi tidak disertakan. [Contoh pilihan di ponsel](ruang-011.webp) dan [penanda di laptop](skema-011.webp) merupakan tangkapan layar aplikasi.
