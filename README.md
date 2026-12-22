# Aklapedia

Portal pengetahuan dan monitoring Akuntansi dan Pelaporan Keuangan DJP, dengan delapan menu: Aklap Monitor, Aklap Library, Aklap Insight, Aklap Journal, Aklap Calendar, Aklap Care, Aklap Academy, dan Aklap Update.

Mulai versi 2 (branch `feat/aklapedia-auth`), Aklapedia adalah portal internal: hanya pegawai dengan email `@pajak.go.id` yang sudah memverifikasi emailnya dan membuat password yang bisa masuk. Halaman, data, dan API dilayani oleh server (`server/`) setelah sesi diperiksa. **GitHub Pages tidak bisa menjalankan versi ini**: situs statis tidak dapat memeriksa login. Lihat [docs/BACKEND.md](docs/BACKEND.md).

> Status: pengembangan dengan data sintetis. Belum ada hosting, relay email, atau penugasan akses yang disetujui. Data lama masih terbuka di `main` dan GitHub Pages: [docs/MIGRASI-DATA.md](docs/MIGRASI-DATA.md).

## Menjalankan di komputer sendiri

```
npm install
npm start
```

Buka http://localhost:8080/telaah-myintress/, daftar dengan alamat `@pajak.go.id` apa saja, lalu ambil kode verifikasi dari berkas terbaru di `server/var/outbox/` (tidak ada email sungguhan yang dikirim). Beri akses data: `npm run admin -- akses-beri <email> nasional --oleh "<penyetuju>"`. Rincian di [docs/BACKEND.md](docs/BACKEND.md); email di [docs/EMAIL.md](docs/EMAIL.md).

## Struktur

| Berkas | Isi |
|---|---|
| `index.html` | Kerangka halaman portal. Tidak memuat data. |
| `masuk/` | Halaman masuk, daftar, verifikasi OTP, buat password, lupa password (publik) |
| `server/app.js`, `server/lib/` | Server: autentikasi, sesi, otorisasi, data, email, header keamanan |
| `server/admin.js` | Penugasan akses dan status akun lewat baris perintah |
| `server/tools/` | Pembuat data sintetis dan pengimpor data asli ke folder privat |
| `server/test/` | Uji otomatis (`npm test`) |
| `data/sintetis/` | Data rekaan untuk pengembangan. Data asli tidak pernah di repositori. |
| `assets/js/menu.js` | Delapan menu dan halaman di dalamnya (satu-satunya sumber menu) |
| `assets/js/konten.js` | Isi Aklap Update, Insight, Calendar, Academy |
| `assets/js/akun.js` | Menu akun (email dan Keluar), pemeriksaan sesi, fetch ber-CSRF |
| `assets/js/dash.js`, `jenis-telaah.js`, `dashboard.js`, `periode.js` | Mesin hitung `dash`, periodisasi jenis, tampilan Monitor, isian, ekspor Excel |
| `assets/js/cek-telaah.js`, `monitoring-lo.js`, `beranda.js` | Cek Telaah, Monitoring LO, Beranda |
| `assets/js/kamus-data.js`, `kamus.js`, `alamat-lama.js` | Kamus Troubleshooting; tautan buku lama dialihkan |
| `assets/js/regulasi-data.js`, `regulasi.js` | Database dan tampilan Regulasi |
| `assets/js/jurnal-data.js`, `jurnal.js` | Aklap Journal |
| `assets/js/narahubung.js`, `care.js` | Narahubung dan formulir konsultasi (datanya dari server) |
| `assets/css/` | `tokens.css` (warna navy-pink-gold, terang dan gelap), `portal.css`, `dashboard.css`, `dasar.css` |
| `assets/brand/` | Logo asli dan ikon |
| `apps-script/Code.gs` | Penerima isian lama (tidak dipakai portal v2; lihat migrasi) |

## Mengisi modul

Tambahkan ke `item` di `assets/js/konten.js`, misalnya untuk Aklap Update:

```js
{ id: 'reg-001', judul: 'Judul', kategori: 'Pengumuman', deskripsi: 'Ringkasan', terbit: '2026-01-31', sumber: 'Nama instansi', status: 'published' }
```

Aklap Insight, Calendar, dan Academy sengaja kosong sampai ada materi resmi. Jangan mengisinya dengan contoh rekaan. Berkas di `assets/` hanya dilayani setelah login, tetapi repositori ini publik, jadi jangan menaruh materi rahasia di sana.

Regulasi: ubah `assets/js/regulasi-data.js` (aturan di bagian atas berkas). Jurnal: `assets/js/jurnal-data.js`. Kamus: `assets/js/kamus-data.js`.

## Memperbarui data telaah

Data ada di folder data server, bukan di repositori. Lihat [docs/MIGRASI-DATA.md](docs/MIGRASI-DATA.md#memperbarui-data-telaah). Jumlah di `rekap` dan banyaknya baris `rincian` memang bisa berbeda; jangan disamakan paksa.

## Alamat halaman

Format: `#hal=<id>&satker=<kode>&jenis=<nama>&wilayah=<nama>`. Kasus jurnal: `#hal=hal-journal&kasus=AJ-06`. Regulasi: `#hal=hal-regulasi&reg=pmk-100-tahun-2025`. Tautan lama (`#hal=hal-satker&satker=…`, `#jenis=…`, `#hal-buku`, `#bk-a10`, `#hal=hal-wilayah`) tetap berfungsi, termasuk bila dibuka sebelum login: setelah masuk, pengguna dibawa ke alamat itu. Modul baru: `#hal=hal-insight`, `#hal=hal-calendar`, `#hal=hal-academy`.

## Menguji

```
npm test
```

23 uji: alur autentikasi dan keamanan (L01–L21), regresi portal setelah login di jsdom, dan pemindaian berkas publik. Laporan: [docs/LAPORAN-QA-AUTH.md](docs/LAPORAN-QA-AUTH.md). Uji di peramban sungguhan belum dijalankan.

## Membatalkan rilis

Di halaman pull request yang sudah digabung, tekan **Revert**, lalu gabungkan pull request pembatalannya. Lewat git: `git revert -m 1 <commit-merge>` lalu `git push`. Jangan memakai force-push.
