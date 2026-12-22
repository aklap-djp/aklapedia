# Aklapedia

Portal pengetahuan dan monitoring Akuntansi dan Pelaporan Keuangan DJP. Situs statis (HTML, CSS, JavaScript tanpa framework) di GitHub Pages: https://aklap-djp.github.io/telaah-myintress/

## Menjalankan di komputer sendiri

```
python -m http.server 8000
```

Jalankan di folder repositori, lalu buka http://localhost:8000. Tombol **Kirim penjelasan** di salinan lokal tetap mengirim ke Google Sheet asli, jadi jangan dipakai untuk coba-coba. Gunakan uji otomatis di bawah, yang memakai tiruan.

## Struktur

| Berkas | Isi |
|---|---|
| `index.html` | Halaman, buku, dataset (`MI_DATA`), posisi data (`MI_META`), mesin hitung `dash`, isian, ekspor Excel |
| `assets/js/menu.js` | Lima menu dan halaman di dalamnya (satu-satunya sumber menu) |
| `assets/js/konten.js` | Materi Library dan Update |
| `assets/js/narahubung.js` | Daftar LO per Kanwil dan unit, beserta pencariannya |
| `assets/js/jurnal-data.js` | Materi Aklap Journal: 21 kasus, latihan, templat, singkatan, rujukan |
| `assets/js/jurnal.js` | Pencarian, rincian kasus, dan latihan hitung |
| `assets/js/regulasi-data.js` | Database regulasi. Cara menambah entri ada di bagian atas berkas |
| `assets/js/regulasi.js` | Pencarian, saringan, arsip, favorit, dan rincian regulasi |
| `assets/js/portal.js` | Sidebar, subnavigasi, topbar, halaman modul |
| `assets/css/tokens.css` | Warna dan ukuran, terang dan gelap |
| `assets/css/portal.css` | Tampilan kerangka dan komponen, termasuk aturan cetak |
| `assets/brand/` | Logo asli (`logo-aklapedia.webp`) dan ikon tab. Berakhiran `-putih`: versi transparan untuk latar navy, bagian navy menjadi putih |
| `buku.css` | Tampilan Buku Troubleshooting (`.bk`) |
| `apps-script/Code.gs` | Penerima isian Telaah Akun |
| `tests/uji_aklapedia.py` | Uji regresi terhadap versi sebelum rebranding |

## Memperbarui data telaah

1. Di `index.html`, ganti baris `window.MI_DATA = {...}`. Struktur `rekap` dan `rincian`, nama kolom 16 jenis, dan format `id` harus tetap.
2. Ganti `window.MI_META` tepat di atasnya: `posisi` (YYYY-MM-DD), `jam`, dan `contoh` (`true` hanya untuk data contoh). Semua tanggal di halaman, Excel, dan isian mengikuti baris ini.
3. Periksa bahwa uraian tidak memuat data pribadi sebelum mengunggah.

Jumlah di `rekap` dan banyaknya baris `rincian` memang bisa berbeda. Jangan disamakan paksa.

## Mengisi modul

Tambahkan ke `item` di `assets/js/konten.js`, misalnya:

```js
{ id: 'reg-001', judul: 'Judul peraturan', deskripsi: 'Ringkasan', url: 'https://…', terbit: '2026-01-31', sumber: 'Nama instansi', status: 'published' }
```

Hanya `status: 'published'` yang tampil, tetapi seluruh isi berkas bisa dibaca siapa pun. Menyembunyikan item bukan pengamanan.

## Memperbarui Aklap Journal

Ubah `assets/js/jurnal-data.js`. Satu entri `jurnal` berarti satu pasangan debit dan kredit dengan nilai yang sama. Kasus tanpa jurnal memakai `jurnal: []`. Aturan khusus AJ-03, AJ-08, AJ-09, AJ-13, AJ-16, dan rumus latihan ada di `assets/js/jurnal.js`. Semua kasus berstatus draf edukasi.

## Menambah regulasi

Cukup ubah `assets/js/regulasi-data.js`: salin satu blok di `entri`, isi, lalu perbarui `tanggal_kurasi`. Jumlah, kategori, badge, relasi, dan halaman dihitung sendiri. Aturan pengisian ada di komentar bagian atas berkas.

## Alamat halaman

Format: `#hal=<id>&satker=<kode>&jenis=<nama>&wilayah=<nama>`. Kasus jurnal: `#hal=hal-journal&kasus=AJ-06`. Regulasi: `#hal=hal-regulasi&reg=pmk-100-tahun-2025`. Tautan lama (`#hal=hal-satker&satker=…`, `#jenis=…`, `#hal-buku`, `#bk-a10`) tetap berfungsi. Jangan mengganti id `beranda`, `hal-satker`, `hal-jenis`, `hal-wilayah`, `hal-istilah`, `hal-buku`, dan `bk-*`.

## Menguji

```
pip install playwright openpyxl
playwright install chromium
python tests/uji_aklapedia.py --foto folder-screenshot
```

Uji ini membandingkan data, angka, Excel, isian, dan buku dengan commit `f597b40`. Setelah data diperbarui, beri `--dasar <commit>` yang datanya sama.

## Membatalkan rilis

Di halaman pull request yang sudah digabung, tekan **Revert**, lalu gabungkan pull request pembatalannya. Lewat git: `git revert -m 1 <commit-merge>` lalu `git push`. Jangan memakai force-push.
