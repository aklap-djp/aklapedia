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

## Berikutnya (ID kerja berikutnya: I01)
- Tahap 3 impor: I01–I04, III-464–467, III-470.
- Sisa tahap 1: UI06 favicon/logo login, UI08 versi aset (cache), A03 Beranda draf aktif, M03.1/M03.3.
- Belum di produksi: migrasi 20261228100000 dan 20261228110000, isi master internal.
