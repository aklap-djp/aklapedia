# Aklapedia

Portal pengetahuan dan monitoring Akuntansi dan Pelaporan Keuangan DJP, dengan lima modul: Aklap Monitor, Aklap Library, Aklap Journal, Aklap Care, dan Aklap Update. Aklap Insight, Calendar, dan Academy dari brief v2 tidak dipakai (keputusan pemilik, 22 Des 2026).

Versi 2 dengan Supabase (branch `feat/aklapedia-supabase`): frontend statis di GitHub Pages, login dan data di Supabase paket Free (Rp0). Pendaftaran baru hanya untuk email `@kemenkeu.go.id` (sejak 23 Des 2026); akun `@pajak.go.id` yang sudah terdaftar tetap bisa masuk. Hanya akun yang sudah memverifikasi email dengan kode OTP dan membuat password yang bisa masuk. Data telaah hanya bisa dibaca lewat Supabase dengan sesi sah, dan Row Level Security di basis data menentukan baris mana yang boleh dibaca. Peran dan cakupan ditetapkan Super Admin; domain email tidak memberi hak admin.

> Status: pengembangan dengan data sintetis. Belum ada proyek Supabase, SMTP, atau deployment produksi. Data lama masih terbuka di `main` dan GitHub Pages: [docs/MIGRASI-DATA.md](docs/MIGRASI-DATA.md).

## Panduan

| Dokumen | Isi |
|---|---|
| [docs/SUPABASE.md](docs/SUPABASE.md) | Menyiapkan proyek Supabase langkah demi langkah, peran, dan setelan yang tidak tersedia di paket Free |
| [docs/SMTP.md](docs/SMTP.md) | Email OTP: SMTP resmi DJP atau Resend, template email |
| [docs/APPS-SCRIPT.md](docs/APPS-SCRIPT.md) | Isian Telaah Akun ke Google Sheet lewat Edge Function bertoken |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Uji lokal dan deploy GitHub Pages lewat GitHub Actions (manual, perlu persetujuan) |
| [docs/PEMELIHARAAN.md](docs/PEMELIHARAAN.md) | Jeda proyek Free, kuota, cadangan, data telaah, akses |
| [docs/LAPORAN-QA.md](docs/LAPORAN-QA.md) | Hasil uji otomatis dan yang belum diuji |
| [docs/CHECKLIST-MANUAL.md](docs/CHECKLIST-MANUAL.md) | Uji manual di proyek Supabase uji |

## Menjalankan di komputer sendiri

```
npm ci
npm test
```

Untuk membuka portal dengan proyek Supabase uji, isi Project URL dan Publishable key di `assets/js/config.js` (jangan di-commit), lalu sajikan folder induk repositori dengan server statis: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Struktur

| Berkas | Isi |
|---|---|
| `index.html` | Kerangka halaman portal. Tidak memuat data. |
| `masuk/` | Halaman masuk, daftar, verifikasi OTP, buat password, lupa password |
| `admin/` | Kelola akses: peran, cakupan, dan status akun (Super Admin mengubah, Admin AKLAP melihat) |
| `assets/js/config.js` | Project URL dan Publishable key (publik). Tanpa rahasia. |
| `assets/js/supabase-client.js`, `boot.js` | Klien Supabase (sesi di sessionStorage), penjaga sesi dan pemuat data portal |
| `assets/vendor/` | supabase-js 2.119.2 (MIT), disimpan lokal |
| `supabase/migrations/` | Tabel, RLS, fungsi, trigger, hook domain, storage |
| `supabase/seed/sintetis.sql` | Data sintetis untuk proyek uji |
| `supabase/functions/sinkron-sheet/` | Edge Function penerus isian ke Apps Script |
| `supabase/templates/` | Template email OTP |
| `supabase/tools/` | Pembuat data sintetis, pengambil data dari HTML lama, pembuat seed SQL |
| `supabase/test/`, `tests/` | Uji otomatis (`npm test`) |
| `.github/workflows/` | Uji di setiap PR; deploy Pages manual |
| `data/sintetis/` | Data rekaan untuk pengembangan. Data asli tidak pernah di repositori. |
| `assets/js/menu.js` | Lima modul dan halaman di dalamnya (satu-satunya sumber menu) |
| `assets/js/konten.js` | Isi Aklap Update |
| `assets/js/akun.js` | Menu akun (email, peran, cakupan, Keluar), keluar otomatis 30 menit, pemeriksaan sesi |
| `assets/js/dash.js`, `jenis-telaah.js`, `dashboard.js`, `periode.js` | Mesin hitung `dash`, periodisasi jenis, tampilan Monitor, isian, ekspor Excel |
| `assets/js/cek-telaah.js`, `monitoring-lo.js`, `beranda.js` | Cek Telaah, Monitoring LO, Beranda |
| `assets/js/kamus-data.js`, `kamus.js`, `alamat-lama.js` | Kamus Troubleshooting; tautan buku lama dialihkan |
| `assets/js/regulasi-data.js`, `regulasi.js` | Database dan tampilan Regulasi |
| `assets/js/jurnal-data.js`, `jurnal.js` | Aklap Journal |
| `assets/js/narahubung.js`, `care.js` | Narahubung dan formulir konsultasi (direktori LO dari tabel `care_contacts`) |
| `assets/css/` | `tokens.css` (warna navy-pink-gold, terang dan gelap), `portal.css`, `dashboard.css`, `dasar.css` |
| `assets/brand/` | Logo asli dan ikon |
| `apps-script/Code.gs` | Penerima isian: jalur bertoken dari Edge Function, jalur lama untuk masa peralihan |

## Mengisi modul

Tambahkan ke `item` di `assets/js/konten.js`, misalnya untuk Aklap Update:

```js
{ id: 'reg-001', judul: 'Judul', kategori: 'Pengumuman', deskripsi: 'Ringkasan', terbit: '2026-01-31', sumber: 'Nama instansi', status: 'published' }
```

Jangan mengisi modul dengan contoh rekaan. Berkas di `assets/` tayang publik di GitHub Pages (tanpa login), jadi hanya untuk materi yang memang boleh publik. Materi internal masuk ke tabel `library`, `journal_guides`, `announcements`, atau bucket privat `dokumen-internal` (dibaca setelah login).

Regulasi: ubah `assets/js/regulasi-data.js` (aturan di bagian atas berkas). Jurnal: `assets/js/jurnal-data.js`. Kamus: `assets/js/kamus-data.js`.

## Memperbarui data telaah

Data ada di tabel Supabase, bukan di repositori. Lihat [docs/PEMELIHARAAN.md](docs/PEMELIHARAAN.md#memperbarui-data-telaah) dan [docs/MIGRASI-DATA.md](docs/MIGRASI-DATA.md#memperbarui-data-telaah). Jumlah di `rekap` dan banyaknya baris `rincian` memang bisa berbeda; jangan disamakan paksa.

## Alamat halaman

Format: `#hal=<id>&satker=<kode>&jenis=<nama>&wilayah=<nama>`. Kasus jurnal: `#hal=hal-journal&kasus=AJ-06`. Regulasi: `#hal=hal-regulasi&reg=pmk-100-tahun-2025`. Tautan lama (`#hal=hal-satker&satker=…`, `#jenis=…`, `#hal-buku`, `#bk-a10`, `#hal=hal-wilayah`) tetap berfungsi, termasuk bila dibuka sebelum login: setelah masuk, pengguna dibawa ke alamat itu.

## Menguji

```
npm test
```

34 uji: migration dan RLS di PostgreSQL (PGlite), halaman masuk, portal, dan Kelola akses di jsdom dengan RLS sungguhan, Edge Function, Apps Script, dan pemindaian berkas publik. Laporan: [docs/LAPORAN-QA.md](docs/LAPORAN-QA.md). Supabase Auth sungguhan, SMTP, dan peramban sungguhan belum diuji ([docs/CHECKLIST-MANUAL.md](docs/CHECKLIST-MANUAL.md)).

## Membatalkan rilis

Di halaman pull request yang sudah digabung, tekan **Revert**, lalu gabungkan pull request pembatalannya. Lewat git: `git revert -m 1 <commit-merge>` lalu `git push`. Jangan memakai force-push.
