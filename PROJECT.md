# LintasKampus · UNRAM

## Tujuan produk
Pengunjung baru dapat menjelajahi Kampus Baru Universitas Mataram dari rumah, mengenali gedung, arah dan patokan sebelum datang. UTBK, survei, dan acara adalah contoh penggunaan peta yang sama. Aplikasi nonresmi, publik, ringan, bisa digunakan tanpa login dan luring.

## Batas dan prinsip
- Mulai dari FT dan perluas hanya berdasarkan bukti. Model ilustratif tidak boleh disajikan sebagai ukuran, lokasi pintu atau jalur aktual. FT B dan FT D tetap berbeda; identitas fisik C/D yang belum pasti diberi peringatan. Pin arsip bukan pintu masuk.
- Jelajah bebas adalah pengalaman utama: ikhtisar, geser/zoom/putar, detail gedung, pencarian, skema lantai, patokan, tur yang bisa dihentikan dan pemulihan kamera.
- Jangan mengubah peta lurus menjadi rute berjalan tanpa graf jalan berbukti. Catat sumber dan keterbatasan di docs/sumber.md.
- Pertahankan antarmuka responsif, keyboard, fokus, reduced motion, fungsi luring dan performa di perangkat sederhana.

## Arsitektur saat ini
HTML statis mandiri, JavaScript ES modules, Canvas 2D/SVG, data JSON/GeoJSON, Node.js >=20 tanpa dependensi npm. scripts/build.mjs membangun index.html dari sumber; tests/ memuat unit test dan uji browser Python/Playwright. README menjelaskan struktur teknis aktual. Jangan migrasi stack hanya demi tren.

## Arah pengembangan (fleksibel, bukan pembagian tugas)
1. Perjelas koridor FT: verifikasi C/D terhadap musala, gerbang dan patokan timur B; tingkatkan kemiripan A/B/D dari bukti.
2. Perluas cakupan koridor, Perpustakaan, UPA TIK dan lokasi terdokumentasi. Graf jalan, rute asal-tujuan, penutupan dan estimasi jarak hanya jika geometri cukup.
3. Tur dan berbagi titik/rute; contoh UTBK bertanggal dan sketsa acara lokal/ekspor bila bermanfaat.
4. Audit akurasi, regresi, aksesibilitas, performa, dan stabilitas. Verifikasi lapangan hanya bila diperlukan dan dengan izin.

Sprint Daily Agent berlangsung 28 Desember 2026–26 Januari 2027 inklusif; mulai 27 Januari tugas kembali ke Daily Mini Apps. Kontributor manusia boleh melanjutkan LintasKampus setelah sprint. Prioritas aktual dan bukti terbaru ada di PROGRESS.md. Semua agent mengikuti AGENTS.md.
