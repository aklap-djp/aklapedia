# Migrasi data privat dan paparan lama

Branch ini tidak memuat data telaah, daftar narahubung, atau rahasia. Tetapi data itu **masih terbuka untuk umum** di tempat lain. Bagian ini adalah keputusan pemilik; tidak ada yang diubah atau dihapus dari branch ini.

## Paparan yang masih ada (diperiksa 22 Desember 2026)

| Tempat | Isi | Siapa bisa melihat |
|---|---|---|
| Situs GitHub Pages `aklap-djp.github.io/telaah-myintress/` (branch `main`) | `index.html` dengan `window.MI_DATA` lengkap (391 satker, 2.986 baris rincian) | siapa saja di internet |
| Repositori `aklap-djp/telaah-myintress` (publik): `main`, `isian-telaah-akun`, `feat/aklapedia-rebrand`, PR #1 | data yang sama, dan di `feat/aklapedia-rebrand` nama serta nomor HP 12 LO | siapa saja |
| Riwayat Git | setiap commit sejak unggahan pertama memuat data | siapa saja, juga fork dan salinan cache |
| `main:index.html` | URL aplikasi web Apps Script penerima isian | siapa saja; endpoint menerima POST tanpa autentikasi |

`noindex` dan menghapus data di commit terbaru tidak menutup paparan ini.

## Langkah yang disarankan (perlu keputusan dan izin pemilik)

1. Putuskan apakah data telaah dan nomor LO boleh tetap publik. Bila tidak:
   - jadikan repositori privat, atau matikan GitHub Pages sampai hosting resmi siap;
   - pertimbangkan penulisan ulang riwayat (misalnya `git filter-repo`) dan permintaan penghapusan cache ke GitHub. Ini mengubah riwayat semua branch dan perlu persetujuan pemilik; tidak dilakukan di sini.
2. Siapkan hosting resmi untuk server ini (lihat [BACKEND.md](BACKEND.md)), lalu impor data asli ke folder privat server:

   ```
   node server/tools/impor-data.js <index.html lama> /srv/aklapedia/data
   ```

   Skrip ini menulis `mi-data.json` dan `narahubung.json` dengan izin 600. Folder `data/private/` di repositori diabaikan git untuk pemakaian lokal.
3. Isian Telaah Akun sekarang dikirim ke `POST api/followups` di server ini (berotorisasi, identitas dari sesi, baris divalidasi terhadap data). Endpoint Apps Script lama (`apps-script/Code.gs`) tidak diubah dan tidak dipakai lagi oleh portal. Saat peralihan:
   - nonaktifkan atau batasi deployment Apps Script lama (Kelola deployment → arsipkan) setelah situs lama dimatikan;
   - ekspor isian yang sudah ada di Google Sheet bila perlu dipindahkan; kolom NIP dan HP di sheet itu adalah data pribadi, tentukan masa simpannya.
4. Kode `localStorage` lama menyimpan nama, NIP, dan HP pengisi di peramban. Portal baru menghapus sisa itu saat dibuka (`assets/js/akun.js`).

## Memperbarui data telaah

Ganti `mi-data.json` di folder data server (struktur `{ "meta": {posisi, jam, contoh}, "data": {rekap, rincian} }`, sama dengan `MI_META` dan `MI_DATA` lama). Server membaca ulang otomatis saat berkas berubah. Jangan commit data asli ke repositori.

Data sintetis untuk pengembangan dibuat ulang dengan `npm run data:sintetis` (38 satker rekaan, kode satker 99xxxx, `contoh: true`, LO tanpa nomor).

## Uji kesetaraan data

```
node server/tools/impor-data.js <index.html lama> /tmp/aklap-privat
AKLAP_UJI_DATA_ASLI=/tmp/aklap-privat npm test
```

Uji ini memeriksa bahwa `app/data.js` untuk peran nasional identik dengan sumber, semua halaman tampil tanpa galat, dan angka KPI sama dengan perhitungan dari data. Hasil pada 22 Desember 2026 dengan data per 7 Desember 2026: lulus (4.762 Outstanding Issue, 391 satker, 11 belum rekon).
