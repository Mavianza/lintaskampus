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
