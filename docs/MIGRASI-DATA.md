# Migrasi data privat dan paparan lama

Branch ini (`feat/aklapedia-supabase`) tidak memuat data telaah, daftar narahubung, atau rahasia. Tetapi data itu **masih terbuka untuk umum** di tempat lain. Bagian ini adalah keputusan pemilik; tidak ada yang diubah atau dihapus dari branch ini.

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
2. Data telaah dan direktori LO pindah ke tabel Supabase dengan RLS (`telaah_rekap`, `telaah_rincian`, `satker`, `care_contacts`). Gunakan data sintetis sampai penyimpanan data kedinasan di Supabase disetujui. Cara memuat data asli nanti ada di [PEMELIHARAAN.md](PEMELIHARAAN.md#memperbarui-data-telaah); berkas SQL data asli dibuat di folder privat dan tidak pernah di-commit.
3. Isian Telaah Akun sekarang ditulis ke tabel `tindak_lanjut` (RLS, pengisi dari sesi, tanpa NIP/HP), lalu diteruskan ke Google Sheet oleh Edge Function dengan token ([APPS-SCRIPT.md](APPS-SCRIPT.md)). Endpoint Apps Script lama tetap menerima situs lama selama peralihan; matikan dengan `TERIMA_LAMA = tidak` setelah portal baru dipakai. Tentukan masa simpan kolom NIP dan HP di tab "Isian" lama.
4. Kode `localStorage` lama menyimpan nama, NIP, dan HP pengisi di peramban. Portal baru menghapus sisa itu saat dibuka (`assets/js/akun.js`).

## Memperbarui data telaah

Lihat [PEMELIHARAAN.md](PEMELIHARAAN.md#memperbarui-data-telaah). Data sintetis untuk pengembangan: `npm run data:sintetis` lalu `npm run seed:sintetis` (38 satker rekaan, kode satker 99xxxx, `contoh: true`, LO tanpa nomor).

## Uji kesetaraan data

```
node supabase/tools/ambil-data-dari-html.js <index.html lama> /tmp/aklap-privat
AKLAP_UJI_DATA_ASLI=/tmp/aklap-privat npm test
```

Uji P08 membuat seed SQL di folder sementara, memuatnya ke basis data uji (RLS sungguhan), lalu memeriksa bahwa portal untuk akun nasional menerima `MI_DATA` dan `MI_META` identik dengan sumber, KPI sama, dan semua halaman tampil tanpa galat. Hasil 22 Desember 2026 dengan data per 7 Desember 2026: lulus (391 satker, 2.986 rincian, 4.762 Outstanding Issue, 11 belum rekon).
