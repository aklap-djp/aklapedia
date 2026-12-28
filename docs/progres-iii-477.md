# Progres III-477 (cabang fix/iii-477)

Acuan: paket Aklapedia-Handover-III-477 (disimpan internal di /mnt/project-files/aklapedia-dokumen/batch-III-477/, tidak masuk repo).
Aturan paket: tanpa push ke main, tanpa deploy, tanpa migrasi produksi, data sintetis saja.

## Selesai di kode (uji otomatis lulus)
- III-462 dialog portal: `assets/js/dialog.js` (akar tema, tombol tutup, kunci halaman, fokus kembali, Esc tidak menyimpan).
- Tema (UI01, A04): kartu palet, centang, grid 3/2/1, hierarki tombol, motif Mix & Match.
- Verifikasi (UI04): urutan ringkasan, jawaban, bukti, keputusan, catatan, CaLK; galat dekat isian, cegah simpan ganda.
- Angka Beranda (UI02): kolom angka/label, ukuran seragam dari nilai terpanjang, label per kata.
- Kanwil (UI03): ringkasan sama tinggi dengan Nasional, satu chevron, Esc.
- A04 kartu Satker berikon SVG dan status rekon berbeda; UI05 kartu Monitor sejajar.
- M03: Susun Pesan dibuka di Monitoring; checklist kesiapan dihapus. M04: satker tunggal dari akun.
- III-463 master 53 kode: migrasi 20261228100000 (46/1/6, aman berulang, konflik dicatat); UI07 Kelola Data.

- Tahap 2 (III-477, A01, A02, III-469): migrasi 20261228110000, Masuk meminta kode satker, Admin memutus permohonan.
- Master: repo hanya mekanisme (pasang_master_awal); isi 53 kode di berkas internal migrasi-master53-isi.sql.

## Bukti visual
- `tools/pratinjau.mjs` membuat halaman statis data sintetis; diukur di Chrome 28 Des: 120 kasus sesudah lulus semua.
- Tangkapan: aklapedia-dokumen/batch-III-477/bukti-sesudah/ (internal).

- Tahap 3 (I01–I03, III-467, III-470, I02): migrasi 20261228120000_iii477_impor.sql, assets/js/impor-cetakan.js,
  assets/js/kelola-impor.js. Pengenal 16 jenis diuji lokal terhadap pengurai lama: jumlah baris sama untuk semua jenis.

- Tahap 4 bagian 1 (V01–V05, III-466, K01–K04, III-471 deteksi): migrasi 20261228140000_iii477_hak_kirim.sql dan
  20261228150000_iii477_khusus.sql; dashboard.js (hak kirim per baris, bukti, draf, baca per 1.000 baris), lk.html (usulan
  CaLK per periode laporan), khusus.js (jenis permintaan, pengelompokan, deteksi UYBDT). Aturan periode CaLK: akhir bulan
  terakhir sebelum posisi data keputusan (perlu konfirmasi Thohir).
- K05 tertahan: butuh contoh PDF buku besar 218111 dan pembaca PDF.

- Tahap 4 bagian 2: III-465 (20261228160000_iii477_periode.sql), III-472, III-468 dan III-475
  (20261228170000_iii477_calk.sql), M02 (AK.bukuOI, satu susunan Excel).

## Berikutnya (ID kerja berikutnya: M01.1, tahap 4)
- Sisa tahap 4: M01, M03–M05, A05–A06.
- Sisa tahap 1: UI06 favicon/logo login, UI08 versi aset (cache), A03 Beranda draf aktif, M03.1/M03.3.
- Tertahan: K05 (contoh PDF buku besar 218111).
- Belum di produksi: migrasi 20261228100000 sampai 20261228170000, isi master internal.
