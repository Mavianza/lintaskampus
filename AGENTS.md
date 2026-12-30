# Aturan kerja LintasKampus

Satu proyek, banyak pengembang/agent. Tidak ada pembagian peran tetap. "Ganyang LintasKampus" berarti lanjutkan secara mandiri dari versi terbaru, bukan mulai dari nol.

## Mulai sesi
1. Baca PROJECT.md, README.md, bagian terbaru PROGRESS.md dan docs/sumber.md (bila menyentuh data kampus). Periksa status Git, HEAD, perubahan lokal, branch/PR aktif dan kondisi aplikasi. Jangan menghapus perubahan lokal atau menganggap catatan lama lebih mutakhir dari kode.
2. Sinkronkan main dari origin secara fast-forward. Buat branch kerja unik (mis. work/nama-tanggal-topik) dari main terbaru. Jika main bergerak saat bekerja, integrasikan perubahan secara aman dan uji ulang; jangan force push, reset destruktif atau menimpa pekerjaan orang lain.
3. Pilih peningkatan paling berdampak terhadap sasaran PROJECT.md; tidak perlu menunggu pembagian tugas. Untuk perubahan kecil cukup tujuan + kriteria penerimaan singkat di commit/PR. Untuk perubahan besar atau kontrak data baru, tulis spesifikasi ringkas (masalah, perilaku, batas, kriteria lulus) di PR sebelum implementasi. Jangan menjadikan dokumentasi sebagai pengganti implementasi.

## Kerjakan
- Bebas memperbaiki bug, UI, motion, data berbukti, aksesibilitas, performa dan refactor yang terukur. Pertahankan perilaku yang sudah lulus. Hindari rewrite tanpa manfaat. Perubahan visi, migrasi stack utama, penghapusan fitur inti, data atau akses berisiko perlu persetujuan pemilik.
- Edit sumber di src/ dan data/, bukan hanya index.html hasil build. Pertahankan web luring mandiri, akses tanpa login, kompatibilitas HP/laptop sederhana. Gunakan Anti Slop Pribadi bila tersedia untuk UI; utamakan kejelasan, keyboard, reduced motion dan bukti visual, bukan dekorasi semata.
- Jangan mengarang geografi, ruang, akses, rute, survei atau hasil tes. Catat bukti, atribusi, lisensi, tanggal dan ketidakpastian di docs/sumber.md. Jangan publikasikan foto pribadi tanpa izin.
- Jangan mengubah .daily-app-publisher.json, publisher, repo lain, atau mengantrekan ulang proyek. Jangan menaruh token, kredensial atau data pribadi di repo.

## Uji dan serahkan
- Jalankan npm run build jika sumber berubah, lalu npm run check. Tes perubahan dan minimal satu kondisi gagal; UI berubah: jalankan python tests/browser.py dengan Playwright/Chromium serta periksa visual desktop/ponsel, keyboard dan reduced motion. Laporkan tepat apa yang lulus, gagal, atau belum dijalankan.
- Tambahkan entri singkat di akhir PROGRESS.md: tanggal WITA, pengembang/agent, tujuan, perubahan, tes aktual, bukti/ketidakpastian, kendala dan peluang berikutnya. Jangan menulis ulang riwayat; saran berikutnya bukan penugasan tetap.
- Commit deskriptif, push branch, buka PR ringkas. Jika bergantian, PR yang telah ditinjau sendiri dan lulus pemeriksaan bisa langsung digabung bila tidak ada konflik/aturan review yang melarang. Jika ada pekerjaan paralel atau perubahan berisiko, koordinasikan review. Jangan merge PR yang gagal atau belum teruji. Jika CI belum berjalan, laporkan status; jangan klaim lulus. Verifikasi HEAD remote dan demo setelah merge bila relevan.
- Jika konflik, jangan timpa: hentikan merge, integrasikan dengan aman atau serahkan branch/PR serta kendala. Jika akses tidak tersedia, simpan patch dari SHA dasar dan catat status. Sesi berikutnya mulai lagi dari main terbaru.
