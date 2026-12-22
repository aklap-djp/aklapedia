# Laporan QA autentikasi dan portal v2 — 22 Desember 2026

Lingkungan: Node.js 22.24, server sungguhan di port acak, SQLite sementara, mail sandbox `file`, data sintetis. Uji tampilan memakai jsdom (DOM tanpa mesin tata letak). Peramban penuh (Chromium/Firefox) tidak dapat diunduh di lingkungan kerja, sehingga tangkapan layar, kontras, dan tata letak responsif **tidak dijalankan**.

Jalankan ulang: `npm test` (24 uji).

| ID | Skenario | Hasil | Bukti |
|---|---|---|---|
| L01 | Tanpa sesi, termasuk deep link | PASS | `auth.test.js` L01: index → 303 ke `masuk/`; `app/data.js`, `app/narahubung-data.js`, semua `assets/js/*.js`, API → 401 tanpa isi data; `server/`, `data/`, `.env`, `.git`, traversal → 404. `portal.test.js`: halaman masuk tanpa data atau sidebar. |
| L02 | Registrasi domain sah | PASS | OTP tertulis di sandbox ke alamat kanonis; login sebelum password → 401. |
| L03 | Domain tidak sah | PASS | 13 bentuk (gmail, subdomain, akhiran palsu, malformed, panjang, bukan string) → 400 dari server untuk registrasi dan reset. |
| L04 | OTP sah hanya memberi grant | PASS | grant di cookie HttpOnly; `auth/session` dan `app/data.js` tetap 401. |
| L05 | OTP salah, kedaluwarsa, replay, batas | PASS | pesan baku; replay 400; setelah 5 percobaan kode benar ditolak; kedaluwarsa 400; digest bukan teks polos. |
| L06 | Kirim ulang dan race | PASS | jeda 60 detik → 429 + `Retry-After`; kode lama batal; 4 verifikasi serentak → tepat 1 berhasil; kiriman ke-6 per jam → 429. |
| L07 | Buat password | PASS | pendek, beda konfirmasi, umum, berulang, terlalu panjang ditolak; dua permintaan serentak → 1 akun; hash scrypt; Unicode dan spasi tidak dipotong. |
| L08 | Registrasi ulang akun aktif | PASS | respons identik dengan email baru, tanpa email, hash tidak berubah. |
| L09 | Login benar | PASS | tanpa OTP, cookie HttpOnly SameSite=Strict, peran dari server. |
| L10 | Login salah, nonaktif | PASS | pesan sama untuk password salah, email tak terdaftar, bukan email, akun nonaktif; percobaan ke-6 → 429 juga untuk email tak terdaftar. |
| L11 | Reload dan deep link | PASS | sesi bertahan; `next` di luar portal (https://, //, javascript:, jalur lain, halaman masuk, backslash) diganti halaman awal. Fragmen `#hal=` terbawa lewat pengalihan ke halaman masuk. |
| L12 | Logout, idle, absolut, kembali | PASS | logout butuh CSRF; 204, cookie terhapus, `Clear-Site-Data`; data/API 401; idle 30 menit dan batas 12 jam → 401; HTML dan data `no-store`. (Muat ulang saat halaman dipulihkan dari cache maju/mundur ada di kode, tidak diuji.) Tombol Keluar di tampilan diuji di jsdom. |
| L13 | Reset akun terdaftar | PASS | email subjek reset; password lama gagal, baru berhasil tanpa OTP. |
| L14 | Reset tidak terdaftar | PASS | 202 setara, tanpa email, tanpa akun. |
| L15 | Lintas tujuan atau email | PASS | OTP registrasi di jalur reset dan grant registrasi di jalur reset ditolak; kode challenge lain ditolak. |
| L16 | Reset mencabut sesi | PASS | dua sesi lama → 401; grant tidak bisa diulang; notifikasi tanpa kode. |
| L17 | Artefak publik | PASS (branch ini) / **FAIL (main dan riwayat)** | Uji memindai semua berkas yang dilacak git di branch ini: tanpa `MI_DATA` asli, kode satker asli, nomor HP, atau rahasia. Paparan di `main`, GitHub Pages, branch lain, dan riwayat masih ada: [MIGRASI-DATA.md](MIGRASI-DATA.md). |
| L18 | Akses langsung dan lintas cakupan | PASS | tanpa penugasan → data kosong + pemberitahuan; satker dan kanwil hanya cakupannya; isian baris satker lain → 403 (IDOR); satker, pengisi, dan peran tidak bisa diatur dari payload; portal tidak memanggil Apps Script. |
| L19 | CSRF, XSS, fiksasi sesi | PASS | tanpa/salah token, Origin lain, tanpa Origin → 403; cookie buatan penyerang tidak berlaku; token berganti saat login; `</script>` di data di-escape. CSP tanpa skrip inline. |
| L20 | Storage, cache, log | PASS | OTP dan password tidak ada di log maupun audit; skrip klien tidak menyimpan password, kode, token, NIP, atau HP; sisa `mi-isi-pengisi` lama dihapus. |
| L21 | SMTP gagal | PASS | transport uji yang selalu gagal: respons tetap 202 generik tanpa klaim terkirim, kegagalan tercatat, server tetap jalan. |
| L22 | UI semua tahap | SEBAGIAN | Alur halaman masuk dijalankan di jsdom terhadap server: daftar → kode → buat password → selesai → login gagal (password dikosongkan) → login berhasil. Atribut diuji (autocomplete, `one-time-code`, `inputmode`, `aria-live`, logo asli). Tata letak desktop/ponsel, mode gelap, kontras, dan keyboard di peramban sungguhan: NOT RUN. |
| L23 | Regresi dashboard setelah login | PASS | lima modul sesuai keputusan pemilik (Insight, Calendar, Academy tidak ada); halaman awal Aklap Monitor; semua halaman tampil tanpa galat konsol; KPI sama dengan perhitungan dari data; data di klien identik dengan sumber server; deep link satker dan `#bk-…` lama bekerja; isian Telaah Akun lewat dialog tersimpan di server. Diulang dengan data asli per 7 Des 2026: PASS. |
| L24 | Deployment dan paparan lama | NOT RUN | menunggu persetujuan hosting, relay email, matriks akses, dan keputusan paparan. |
| L25 | Rilis | NOT RUN | sengaja: tidak ada merge atau deploy. |
| — | Ekspor XLSX, cetak, pencarian Kamus di peramban | NOT RUN | butuh peramban penuh. Kode ekspor tidak diubah. |
| — | `tests/uji_aklapedia.py` (regresi Playwright versi lama) | NOT RUN | butuh Chromium; skrip itu juga mengasumsikan data di `index.html` sehingga perlu disesuaikan. |

**Kesimpulan:** layak ditinjau sebagai pengembangan. **Belum layak produksi** sampai L17 (paparan lama), L22 (uji peramban), dan L24 selesai.
