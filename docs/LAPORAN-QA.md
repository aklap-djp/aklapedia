# Laporan QA: Aklapedia dengan Supabase (branch feat/aklapedia-supabase)

Dijalankan 22 Desember 2026, Node 22.24, `npm test`: **33 lulus, 0 gagal, 1 dilewati** (P08 opsional, dijalankan terpisah dengan data asli di folder lokal dan lulus).

Basis data uji adalah PostgreSQL 16.4 (PGlite, WASM) dengan tiruan schema `auth` dan `storage` Supabase (`supabase/test/stub-supabase.sql`), lalu migration Aklapedia apa adanya. Query dijalankan sebagai peran `authenticated` atau `anon` dengan klaim JWT, sehingga RLS yang diuji adalah RLS sungguhan. Halaman masuk dan portal dimuat di jsdom dari server statis lokal di jalur `/telaah-myintress/`; klien Supabase diganti tiruan yang meneruskan query data ke PGlite dan meniru Supabase Auth di memori (kode OTP ke kotak keluar uji). Tidak ada permintaan ke internet.

## Hasil

| ID | Hasil | Pemeriksaan |
|---|---|---|
| R1 | PASS | Hook Before User Created: hanya domain persis `pajak.go.id` (`sub.pajak.go.id`, `pajak.go.id.evil.example`, `evilpajak.go.id`, `pajak.go.idx` ditolak) |
| R2 | PASS | Trigger akun baru: profil `pending`, peran `user` tanpa cakupan; domain lain gagal walau hook dilewati |
| R3 | PASS | `anon` dan sesi OTP sebelum password tidak bisa membaca tabel apa pun; aktif setelah password dibuat |
| R4 | PASS | Cakupan: tanpa cakupan kosong; satker; kanwil; nasional |
| R5 | PASS | Eskalasi ditolak: menambah peran sendiri, mengubah status, email, atau peran |
| R6 | PASS | Tindak lanjut: hanya baris Telaah Akun dalam cakupan; satker, pengisi, posisi data, salinan baris diisi server; batas panjang dan status |
| R7 | PASS | Sesi lebih dari 12 jam, `session_id` palsu atau milik orang lain, dan akun nonaktif: tidak ada data |
| R8 | PASS | Konten draf hanya untuk editor; direktori LO hanya pengguna aktif; audit hanya admin |
| R9 | PASS | Storage `dokumen-internal` privat; unduh pengguna aktif, unggah editor |
| M01 | PASS | Atribut kolom (autocomplete username, current-password, one-time-code, new-password); tanpa data portal |
| M02 | PASS | Daftar: domain lain ditolak; OTP 6 angka; kode salah ditolak; sesi OTP tanpa data; password < 15 dan konfirmasi beda ditolak; akun aktif; semua sesi dicabut; masuk dengan password tanpa OTP |
| M03 | PASS | Daftar ulang email aktif: tidak ada akun kedua, sesi OTP dikeluarkan |
| M04 | PASS | Lupa password: pesan sama untuk email terdaftar dan tidak, tanpa membuat akun; kode recovery; password lama ditolak; sesi di perangkat lain kehilangan data |
| M05 | PASS | Akun nonaktif tidak bisa masuk |
| M06 | PASS | Tujuan setelah masuk hanya di dalam portal (`#//evil.example` diabaikan) |
| P01 | PASS | Tanpa sesi: tidak ada data, isi tertutup, diarahkan ke masuk dengan `#hal=` |
| P02 | PASS | Akun nasional: lima modul (Monitor, Library, Journal, Care, Update), data identik dengan seed, KPI, semua halaman tampil, Insight/Calendar/Academy tidak ada |
| P03 | PASS | Satker dan kanwil hanya melihat cakupannya; tanpa cakupan muncul pemberitahuan |
| P04 | PASS | Isian Telaah Akun tersimpan lewat RLS tanpa NIP/HP; baris satker lain ditolak walau id diketahui |
| P05 | PASS | Keluar: sesi dicabut, data dibersihkan |
| P06 | PASS | Akun pending dikeluarkan penjaga portal |
| P07 | PASS | Berkas repositori tanpa data asli, nomor HP, kunci rahasia, atau URL Apps Script asli; `config.js` tanpa kunci |
| P08 | PASS (lokal) | Data asli di folder privat (tidak di-commit): 391 satker, 2.986 rincian, total 4.762, 11 belum rekon; identik dengan sumber dan semua halaman tampil |
| P09 | PASS | Sesi lebih dari 12 jam: status `expired`, data kosong, diarahkan ke masuk |
| K01 | PASS | Kelola akses (Super Admin): beri cakupan satker (kode divalidasi, dasar penetapan dan penyetuju tersimpan), pengguna langsung melihat satker itu; cabut; nonaktifkan dan aktifkan; akun pending tidak bisa diaktifkan; status sendiri tidak bisa diubah; Super Admin terakhir tidak bisa dicabut |
| K02 | PASS | Admin AKLAP hanya melihat; pengguna biasa ditolak halaman; perubahan status dan kenaikan peran lewat API ditolak basis data |
| K03 | PASS | Tautan Kelola akses di menu akun hanya untuk admin |
| S01-S04 | PASS | Edge Function: tanpa rahasia 401; baris dibaca ulang dari DB; token; tanpa NIP/HP; ditandai tersinkron; kirim ulang; gagal tidak ditandai |
| A01-A03 | PASS | Apps Script: token wajib (minimal 32 karakter); tab "Isian v2"; rumus dinetralkan; tidak ganda; jalur lama bisa dimatikan |

## Tidak dijalankan (NOT RUN)

| Hal | Alasan | Cara memastikan |
|---|---|---|
| Supabase Auth sungguhan (pengiriman OTP, masa berlaku 10 menit, kirim ulang 60 detik, batas laju, hook di server Auth) | belum ada proyek Supabase; tidak ada kredensial | CHECKLIST-MANUAL K01-K09, K14-K15 |
| SMTP / Resend | belum ada domain terverifikasi atau SMTP resmi | SMTP.md |
| Edge Runtime Deno, Database Webhook, Apps Script sungguhan | belum dideploy | APPS-SCRIPT.md, K13 |
| Peramban sungguhan (tata letak, kontras, ponsel) | Playwright/Chromium tidak bisa diunduh di lingkungan ini; `tests/uji_aklapedia.py` masih untuk versi lama | K22 |
| Workflow GitHub Actions | belum di-push dan dijalankan | jalankan di PR |
| CAPTCHA | belum dipasang | SUPABASE.md langkah 10 |

## Catatan

- `npm audit`: 2 temuan tingkat tinggi pada `jsdom`/`parse5`, hanya alat uji (devDependency), tidak ikut ke situs.
- Supabase-js 2.119.2 disimpan di `assets/vendor/` dengan lisensi MIT.
