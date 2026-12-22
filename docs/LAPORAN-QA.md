# Laporan QA: Aklapedia

Dijalankan 22 Desember 2026 dengan Chromium lewat `tests/uji_aklapedia.py`, membandingkan branch ini dengan commit dasar `f597b40`. Endpoint isian selalu diganti tiruan; tidak ada kiriman ke Sheet asli.

## Data dasar

| Ukuran | Sebelum | Sesudah |
|---|---:|---:|
| Baris rekap (satker) | 391 | 391 |
| Baris rincian | 2.986 | 2.986 |
| Total PR | 4.762 | 4.762 |
| Satker dengan PR | 351 | 351 |
| Rekon belum selesai | 11 | 11 |
| Kelompok wilayah | 36 | 36 |

SHA-256 teks JSON `MI_DATA`, sebelum dan sesudah: `09e3623e1e3b08093133a3967495bc47d444afc739d2d4df67979853b96550f7`

## Hasil

| ID | Hasil | Pemeriksaan | Bukti |
|---|---|---|---|
| A01 | PASS | enam menu, urutan benar |  |
| A01 | PASS | halaman awal Monitor |  |
| A01 | PASS | semua menu terbuka | beranda,hal-buku,hal-journal,hal-calendar,hal-care,hal-update |
| A02 | PASS | logo tidak distorsi | [3.0023455824863174, 3.0018761726078798] |
| A02 | PASS | strip pink menu aktif |  |
| A02 | PASS | ciut ke rail dan tersimpan |  |
| A02 | PASS | label rail tetap terbaca pembaca layar |  |
| A10 | PASS | dataset identik | 989361 karakter |
| A05 | PASS | KPI, jenis, satker sama untuk semua wilayah + seluruh satker | 429 keadaan |
| A05 | PASS | angka kartu mengikuti saringan wilayah | [4762, 351, 11] |
| A05 | PASS | pilihan wilayah lengkap |  |
| A04 | PASS | pil Data contoh tersembunyi, tanggal dari MI_META |  |
| A06 | PASS | pil frekuensi | ['Semua (16)', 'Bulanan (7)', 'Triwulanan (1)', 'Tahunan (8)'] |
| A06 | PASS | isi tiap frekuensi | [True, True, True, True] |
| A07 | PASS | Lihat semua jenis membuka 16 jenis |  |
| A07 | PASS | jenis bernilai nol tetap tampil |  |
| A07 | PASS | rincian jenis terbuka |  |
| A08 | PASS | tidak cocok ada pesan; nama tunggal langsung terbuka | KPP Pratama Garut |
| A08 | PASS | beberapa hasil bisa dipilih | 3 |
| A08 | PASS | profil, status, rincian satker = versi dasar | 2183 sel |
| A11 | PASS | Excel satker = versi dasar (isi dan tipe) | To do list 119091 Kantor Pusat DJP.xlsx |
| A12 | PASS | Excel jenis = versi dasar (tanpa/dengan saringan) | [True, True, True] |
| A09 | PASS | 17 tautan lama/rusak |  |
| A23 | PASS | wilayah tak dikenal diabaikan |  |
| A23 | PASS | kode satker tak dikenal diberi pesan |  |
| A09 | PASS | jangkar buku tergulir | 144 |
| A09 | PASS | kembali/maju/muat ulang | ['hal-satker', 'hal-jenis', 'beranda', 'hal-jenis', 'hal-jenis'] |
| A08 | PASS | Ctrl+K dari Monitor dan modul lain |  |
| A13 | PASS | isian valid: muatan sama dengan versi dasar |  |
| A15 | PASS | penyimpanan lokal tidak bertambah, tombol berubah | 2 |
| A14 | PASS | isian salah/galat tidak diklaim terkirim |  |
| A16 | PASS | isi buku dan semua jangkar identik | 137 id |
| A16 | PASS | pencarian buku | 1 dari 21 hasil |
| A16 | PASS | cetak: kerangka hilang, buku tampil | 1270 KB |
| A17 | PASS | tab Library |  |
| A17 | PASS | saring istilah |  |
| A19 | PASS | tujuh halaman kosong yang jujur |  |
| A19 | PASS | tampilan bulan |  |
| A24 | PASS | semua rujukan menuju bagian yang ada |  |
| A18 | PASS | WhatsApp Care (tanpa dikirim) |  |
| A19 | PASS | materi tampil bila diisi; draf dan tautan berbahaya tidak |  |
| A20 | PASS | tidak ada geser mendatar di 6 lebar x 12 halaman x 2 tema |  |
| A21 | PASS | kontras teks AA (terang + gelap) |  |
| A20 | PASS | area sentuh ponsel >= 44 px |  |
| A21 | PASS | tema tersimpan |  |
| A22 | PASS | laci: fokus masuk, latar inert, Escape menutup | ['ak-menu', True, 'true'] |
| A22 | PASS | tab dengan panah |  |
| A22 | PASS | baris wilayah dengan keyboard, fokus bertahan |  |
| A22 | PASS | tautan lompat ke isi |  |
| A22 | PASS | semua kontrol bernama, id unik |  |
| A22 | PASS | gerak dikurangi |  |
| A23 | PASS | data hilang: ada pesan, angka bukan nol palsu | ['gagal dimuat', 'gagal dimuat', 'gagal dimuat'] |
| A24 | PASS | tidak ada galat konsol / 404 |  |
| A25 | PASS | tidak ada permintaan ke luar situs |  |
| A25 | PASS | endpoint isian dan Apps Script tidak berubah |  |
| A03 | PASS | Susunan Beranda dibandingkan dengan gambar acuan secara visual | `docs/tangkapan/` |
| A26 | PASS | README, laporan QA, cara membatalkan | |
| A27 | PASS | Hanya branch dan draft PR; tidak digabung atau ditayangkan | |

## Belum diuji (NOT RUN)

- Safari, Firefox, dan ponsel fisik. Hanya Chromium yang dipakai.
- Pembaca layar sungguhan. Yang diperiksa hanya struktur, nama kontrol, fokus, dan keyboard.
- Pengiriman isian ke Google Sheet asli.
- Situs GitHub Pages sesudah tayang. Jalur `/telaah-myintress/` diuji di server lokal.
- Kontras di dalam Buku Troubleshooting, karena tampilannya tidak diubah.

## Keputusan desain

- Atas keputusan pemilik (22 Desember 2026), Aklap Insight dan Aklap Academy dihapus, jadi menu utama menjadi enam, bukan delapan seperti di brief. Tautan ke kedua modul itu diarahkan ke Beranda.
- Atas permintaan pemilik (22 Desember 2026), sidebar memakai versi PNG transparan dari logo asli: bagian navy menjadi putih, pink dan kuning tetap. Bentuknya tidak digambar ulang, dan berkas asli tetap disimpan.
- Pencarian satker tetap ada di topbar, walau tidak ada di gambar acuan, karena itu kebutuhan utama satker.
- Daftar jenis telaah di sidebar lama diganti tab Jenis Telaah dan pilihan "Ganti jenis" di halaman rincian.
- "Tanya via WhatsApp" pindah dari sidebar ke Aklap Care. Tombol di bawah halaman tetap ada.
- Tombol Kembali di peramban sekarang berfungsi antarhalaman. Sebelumnya riwayat selalu tertimpa.
- Penjelasan istilah Telaah Akun diperbarui: penjelasan dikirim lewat tombol Isi penjelasan, bukan WhatsApp per baris.
