# Laporan QA tampilan (branch feat/aklapedia-rebrand, sebelum Supabase)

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
| A01 | PASS | lima menu, urutan benar |  |
| A01 | PASS | halaman awal Monitor |  |
| A01 | PASS | semua menu terbuka | beranda,hal-buku,hal-journal,hal-care,hal-update |
| A02 | PASS | logo tidak distorsi | [4.085896691816599, 4.085106382978723] |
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
| A09 | PASS | 18 tautan lama/rusak |  |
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
| A19 | PASS | tiga halaman kosong yang jujur |  |
| A18 | PASS | narahubung: 39 unit, 12 orang, cari satker/kode/nama | [1, 1, 5, 1, 1, 0] |
| A18 | PASS | setiap satker punya narahubung |  |
| A18 | PASS | semua narahubung punya nomor yang sah dan tidak kembar |  |
| A24 | PASS | semua rujukan menuju bagian yang ada |  |
| A18 | PASS | tombol Hubungi narahubung membawa satker yang dibuka |  |
| A18 | PASS | nomor WhatsApp Bagian Keuangan tidak tersisa |  |
| A19 | PASS | materi tampil bila diisi; draf dan tautan berbahaya tidak |  |
| J01 | PASS | 21 kasus unik dan pencarian |  |
| J01 | PASS | saring kategori + jalur, lalu hapus | ['AJ-02'] |
| J02 | PASS | seluruh isi, rujukan, dan pasangan jurnal sama dengan JSON |  |
| J02 | PASS | tanggal/pembalikan/buku dipisah; kasus tanpa jurnal tanpa tabel |  |
| J03 | PASS | AJ-16 hanya dibaca, AJ-09 diberi peringatan, tidak ada tombol posting |  |
| J04 | PASS | 16 nilai uji latihan, termasuk batas |  |
| J05 | PASS | kembali ke daftar: pencarian dan fokus tetap | (1, 'AJ-09') |
| J05 | PASS | kasus tak dikenal kembali ke daftar |  |
| J05 | PASS | 360 px: judul, debit, kredit, peringatan terbaca |  |
| R01 | PASS | 291 entri terbagi ke tab Regulasi dan Arsip | [240, 51, 0] |
| R02 | PASS | cari nomor, judul, kata kunci, masalah |  |
| R02 | PASS | semua tombol masalah umum ada hasilnya |  |
| R02 | PASS | hasil di arsip ditunjukkan | ['PMK 231/PMK.05/2022', 'PMK 57 Tahun 2023'] |
| R03 | PASS | saringan kategori, kelompok, gabungan, A.1 | (6, 83) |
| R04 | PASS | regulasi utama urut prioritas |  |
| R05 | PASS | halaman menampilkan semua entri tepat sekali | 291 |
| R06 | PASS | semua field, badge, sumber, relasi = JSON | 175 relasi bisa diklik, 61 belum ada di database |
| R07 | PASS | klik relasi dan tombol Kembali | ('PMK 41 Tahun 2026', 'PMK 62 Tahun 2023') |
| R08 | PASS | favorit tersimpan, tampil, dan bisa dihapus | ['PMK 100 Tahun 2025', 'PMK 232/PMK.05/2022'] |
| R09 | PASS | entri baru cukup dari database; tautan berbahaya ditolak |  |
| R09 | PASS | id tak dikenal kembali ke daftar |  |
| A20 | PASS | tidak ada geser mendatar di 6 lebar x 18 halaman x 2 tema |  |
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
- Tautan rujukan Aklap Journal dan sumber Regulasi belum dibuka satu per satu. Alamatnya sama persis dengan berkas sumber.
- Kebenaran substansi akuntansi Aklap Journal. Yang diuji hanya kesamaannya dengan berkas sumber.
- Situs GitHub Pages sesudah tayang. Jalur `/telaah-myintress/` diuji di server lokal.
- Kontras di dalam Buku Troubleshooting, karena tampilannya tidak diubah.

## Keputusan desain

- Atas keputusan pemilik (22 Desember 2026), Aklap Insight dan Aklap Academy dihapus, lalu Aklap Calendar juga dihapus. Menu utama menjadi lima, bukan delapan seperti di brief. Tautan ke modul yang dihapus diarahkan ke Beranda.
- Atas permintaan pemilik (22 Desember 2026), sidebar memakai versi PNG transparan dari logo asli: bagian navy menjadi putih, pink dan kuning tetap. Bentuknya tidak digambar ulang, dan berkas asli tetap disimpan.
- Pencarian satker tetap ada di topbar, walau tidak ada di gambar acuan, karena itu kebutuhan utama satker.
- Daftar jenis telaah di sidebar lama diganti tab Jenis Telaah dan pilihan "Ganti jenis" di halaman rincian.
- Atas permintaan pemilik, WhatsApp Bagian Keuangan dihapus dari seluruh situs. Aklap Care berisi Narahubung, dan tombol di bawah halaman mengarah ke sana.
- Tombol Kembali di peramban sekarang berfungsi antarhalaman. Sebelumnya riwayat selalu tertimpa.
- Penjelasan istilah Telaah Akun diperbarui: penjelasan dikirim lewat tombol Isi penjelasan, bukan WhatsApp per baris.
