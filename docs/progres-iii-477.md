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
  terakhir sebelum posisi data keputusan (perlu konfirmasi pemilik proyek).
- K05 tertahan: butuh contoh PDF buku besar 218111 dan pembaca PDF.

- Tahap 4 bagian 2: III-465 (20261228160000_iii477_periode.sql), III-472, III-468 dan III-475
  (20261228170000_iii477_calk.sql), M02 (AK.bukuOI, satu susunan Excel).

- Tahap 4 bagian 3: M01.1, M05 (daftar jenis lengkap), III-472.
- Tahap 5 bagian 1: III-474 (satu rumus perubahan), L02.1 (label asal Nercob), III-473 (delapan lampiran wajib),
  III-476 (progres dari syarat wajib), A07.1 (tautan pengumpulan per periode; migrasi 20261228180000 memperbaiki
  aturan tautan yang menolak setiap simpan di produksi), L06 (gambar Word sesuai peran).
- Tertahan: K05 (contoh PDF buku besar 218111), A07.2–A07.3 (tanpa pembacaan folder SharePoint),
  E01–E05 (templat LK Eselon I belum dikirim; keputusan 9), L04.3 (penggabungan PDF lampiran belum ada pembacanya).

## Berikutnya (semua butir tahap 1–6 yang bisa dikerjakan sudah; sisa tertahan atau perlu browser)
- L01 selesai sebagian (daftar bertingkat V.A–V.F, rute lama, pemilih sempit; E1 "Dalam reviu" dan TW III menunggu E05). L04.2 selesai; L05.2 sebagian (Word bernomor halaman, PDF browser belum). M03.3 sebagian (alamat lama sesuai hak). Sisa: M03.1, A05.1, A05.3. Regresi T/U dipetakan ke uji (uji.csv); sisa butuh browser.
- Sisa tahap 4: M03, M04, A05–A06.
- Sisa tahap 1: UI06 favicon/logo login, UI08 versi aset (cache), A03 Beranda draf aktif, M03.1/M03.3.
- Tahap 6 regresi sesudah semuanya; bukti visual Chrome menunggu izin push pratinjau t4 (28 Des: belum).
- Belum di produksi: migrasi 20261228100000 sampai 20261228180000, isi master internal.

## Produksi
- 29 Des 06.3x WIB: atas persetujuan pemilik proyek ("Jalankan perbaikan"), migrasi 20261228180000 (aturan tautan SharePoint) dijalankan di produksi lewat konektor Supabase. Diperiksa: aturan lama hilang, setelan_tautan_ok ada, tautan SharePoint contoh lolos, tautan lain ditolak, tabel 0 baris. Migrasi III-477 lain belum dijalankan.
