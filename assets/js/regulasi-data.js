/* Database Aklap Regulasi (Aklap Library > Regulasi). Sumber: Aklap_Regulasi.json, kurasi 22 Desember 2026.

   Menambah regulasi: salin satu blok { ... } di dalam `entri`, tempel, lalu ubah isinya. Tidak perlu mengubah berkas lain;
   jumlah, kategori, kelompok, badge, relasi, dan halaman dihitung sendiri.

   Wajib : id (unik, huruf kecil dan tanda hubung), nomor (unik), judul, topik, kelompok, jenis_sumber, url (https://)
   Boleh kosong: catatan "", kata_kunci [], relasi [], mulai_menurut_jdih null, lk_djp_2025_A1 null, prioritas null

   kelompok  : "Arsip" masuk tab Arsip. "Khusus periode" dan "Cek naskah" memunculkan badge. Kelompok baru dijelaskan di `kelompok` di bawah.
   relasi    : awali dengan "mengubah", "diubah oleh", "mencabut", "dicabut oleh", "dicabut sebagian oleh", "diganti", atau "lihat juga",
               lalu tulis nomornya persis seperti `nomor` entri tujuan supaya bisa diklik.
   prioritas : angka urutan di Regulasi utama.
   Perbarui juga `tanggal_kurasi`. Jangan menulis nomor, judul, alamat, atau status yang belum dicek ke sumbernya. Berkas ini bisa dibaca publik. */
window.AK_REGULASI = {
  "judul": "Aklapedia • Aklap Library / Regulasi",
  "tanggal_kurasi": "2026-12-22",
  "cakupan": "Pilihan rujukan publik untuk akuntansi dan pelaporan keuangan satker DJP dan konsolidasi BA 015. Termasuk 86 butir A.1 LK DJP 2025 audited. Belum mencakup semua perubahan, ND, petunjuk internal atau surat periodik. Tidak ada penetapan menyeluruh atas status berlaku.",
  "keterangan": "Nomor dan judul memuat singkatan atau ringkasan. Label dan kata kunci adalah alat bantu pencarian. Relasi terpilih dapat mencakup perubahan sebagian. Tanggal mulai dari metadata JDIH, jika ada, tidak menentukan tahun penerapan transaksi. Periksa ketentuan peralihan dan lampiran sebelum menggunakan dokumen.",
  "sumber_pembanding": {
    "LK DJP 2025 audited • CaLK A.1": "https://www.pajak.go.id/id/transparansi-informasi/laporan-keuangan",
    "LK Kemenkeu BA 015 2025 audited • CaLK A.1": "https://media.kemenkeu.go.id/getmedia/4742e6ae-21fb-4acc-ac3b-b789ee6d19fb/CALK_BA015_TA_2025_Audited.pdf?ext=.pdf#page=40"
  },
  "kelompok": {
    "Rujukan": "Rujukan umum dan khusus yang bisa ditelusuri melalui portal resmi. Periksa perubahan, lampiran dan kewenangan penerapannya.",
    "Cek naskah": "Cocokkan dengan naskah lengkap dan lampiran terbaru. Sebagian tautan hanya menunjukkan dokumen yang menyebut aturan.",
    "Khusus periode": "Terbatas pada tahun atau periode pelaporan yang disebut. Periksa surat resmi untuk jadwal dan tenggat.",
    "Panduan": "Bahan interpretasi, kompilasi atau petunjuk teknis. Gunakan bersama ketentuan terkait.",
    "Mulai TA 2027": "Tahun penerapan standar berbeda dari tanggal berlakunya peraturan.",
    "Konteks LK 2025": "Latar penyusunan LK DJP tahun 2025, termasuk fasilitas dan peraturan sektoral. Periksa kembali sebelum digunakan pada periode lain.",
    "Arsip": "Riwayat pencabutan atau penggantian. Lihat relasi untuk melanjutkan penelusuran."
  },
  "akses_cepat": [
    "Kebijakan akuntansi",
    "Laporan keuangan",
    "BMN",
    "BAS",
    "Rekonsiliasi",
    "Piutang",
    "Akhir tahun",
    "PIPK",
    "BDDM",
    "TDK",
    "Resiprokal",
    "UKPP",
    "TGR",
    "RPATA"
  ],
  "entri": [
    {
      "id": "pmk-100-tahun-2025",
      "nomor": "PMK 100 Tahun 2025",
      "judul": "Kebijakan Akuntansi Pemerintah Pusat",
      "topik": "Akuntansi dan LK",
      "kelompok": "Rujukan",
      "catatan": "Mulai di sini untuk menentukan kapan transaksi diakui, berapa nilainya, serta cara menyajikan dan mengungkapkannya di LK pemerintah pusat.",
      "kata_kunci": [
        "KAPP",
        "BDDM",
        "belanja dibayar di muka",
        "beban dibayar dimuka",
        "UMB",
        "PDDM",
        "akrual",
        "CaLK",
        "persediaan",
        "penyusutan",
        "piutang",
        "kapitalisasi",
        "KDP",
        "ATB",
        "jurnal penyesuaian",
        "resiprokal",
        "belanja dibayar dimuka",
        "beban dibayar di muka",
        "pendapatan diterima di muka",
        "uang muka belanja",
        "sewa",
        "persekot"
      ],
      "relasi": [
        "mencabut PMK 231/PMK.05/2022",
        "mencabut PMK 57 Tahun 2023"
      ],
      "lk_djp_2025_A1": 73,
      "mulai_menurut_jdih": "31 Des 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-100-tahun-2025",
      "prioritas": 1
    },
    {
      "id": "pmk-232-pmk-05-2022",
      "nomor": "PMK 232/PMK.05/2022",
      "judul": "Sistem Akuntansi dan Pelaporan Keuangan Instansi",
      "topik": "Akuntansi dan LK",
      "kelompok": "Rujukan",
      "catatan": "Rujukan penyusun LK instansi untuk alur pelaporan dari satker sampai kementerian. Cek lampiran saat menyiapkan struktur LK dan CaLK.",
      "kata_kunci": [
        "SAI",
        "SAKTI",
        "UAKPA",
        "UAPPA-W",
        "UAPPA-E1",
        "UAPA",
        "LRA",
        "LO",
        "LPE",
        "Neraca",
        "CaLK",
        "rekonsiliasi",
        "telaah",
        "Studio LK",
        "Catatan atas Laporan Keuangan",
        "Laporan Operasional",
        "Laporan Perubahan Ekuitas",
        "Laporan Realisasi Anggaran"
      ],
      "relasi": [],
      "lk_djp_2025_A1": 57,
      "mulai_menurut_jdih": "30 Des 2022",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/232-pmk-05-2022",
      "prioritas": 2
    },
    {
      "id": "per-8-pb-2023",
      "nomor": "PER-8/PB/2023",
      "judul": "Monitoring kualitas data LK, rekonsiliasi dan penyampaian LK kementerian/lembaga",
      "topik": "Akuntansi dan LK",
      "kelompok": "Rujukan",
      "catatan": "Untuk selisih data SAKTI dan SPAN, pemantauan kualitas data serta rekonsiliasi. Cocokkan jadwal dengan surat periode terkait.",
      "kata_kunci": [
        "PER-08/PB/2023",
        "MyIntress",
        "MonSAKTI",
        "rekon",
        "TDK",
        "TDL",
        "To Do List",
        "SHR",
        "telaah akun",
        "SAKTI",
        "SPAN",
        "suspen",
        "rekonsiliasi",
        "RK-RM",
        "TK-TM",
        "to do list",
        "Tutup buku"
      ],
      "relasi": [],
      "lk_djp_2025_A1": 80,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Publikasi DJPb",
      "url": "https://djpb.kemenkeu.go.id/kppn/tapaktuan/id/unduh/peraturan-terbaru/2867-perdirjen-perbendaharaan-no-per-8-pb-2023-tentang-tata-cara-monitoring-kualitas-data-laporan-keuangan%2C-rekonsiliasi%2C-dan-penyampaian-laporan-keuangan-pada-kementerian-negara-lembaga.html",
      "prioritas": 3
    },
    {
      "id": "per-25-pj-2025",
      "nomor": "PER-25/PJ/2025",
      "judul": "Kebijakan Akuntansi Modul Revenue Accounting",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "Pasal 5 mengatur penerapan mulai TA 2025. Pasal 6 mencabut empat pedoman DJP sebelumnya. Buka lampiran untuk kebijakan per jenis saldo.",
      "kata_kunci": [
        "UKPP",
        "utang kelebihan pembayaran",
        "piutang pajak",
        "penyisihan",
        "pendapatan pajak",
        "beban",
        "Coretax",
        "RA",
        "piutang perpajakan"
      ],
      "relasi": [
        "mencabut PER-21/PJ/2017",
        "mencabut PER-13/PJ/2018",
        "mencabut PER-01/PJ/2020",
        "mencabut PER-20/PJ/2020"
      ],
      "lk_djp_2025_A1": 81,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Naskah DJP",
      "url": "https://stats.pajak.go.id/id/peraturan/j2lWVkodam-per-25-pj-2025",
      "prioritas": 4
    },
    {
      "id": "kmk-393-tahun-2025",
      "nomor": "KMK 393 Tahun 2025",
      "judul": "Petunjuk teknis akuntansi lingkup Kementerian Keuangan BA 015",
      "topik": "Akuntansi dan LK",
      "kelompok": "Cek naskah",
      "catatan": "Prioritas untuk tim Aklap. Cek salinan internal beserta lampiran untuk perlakuan transaksi khas BA 015.",
      "kata_kunci": [
        "BA015",
        "BA 015",
        "juknis",
        "Kemenkeu",
        "CaLK",
        "pendapatan LO"
      ],
      "relasi": [],
      "lk_djp_2025_A1": 78,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK DJP 2025 · A.1",
      "url": "https://www.pajak.go.id/media/laporan-keuangan-djp-ta-2025-3eb78091",
      "prioritas": 5
    },
    {
      "id": "pp-71-tahun-2010",
      "nomor": "PP 71 Tahun 2010",
      "judul": "Standar Akuntansi Pemerintahan",
      "topik": "Landasan keuangan negara",
      "kelompok": "Rujukan",
      "catatan": "Lihat Lampiran I untuk SAP berbasis akrual. Gunakan revisi PSAP 06 dan 10 serta standar tambahan sesuai periode.",
      "kata_kunci": [
        "SAP",
        "PSAP 01 penyajian",
        "PSAP 02 LRA",
        "PSAP 03 arus kas",
        "PSAP 04 CaLK",
        "PSAP 05 persediaan",
        "PSAP 06 investasi",
        "PSAP 07 aset tetap",
        "PSAP 08 KDP",
        "PSAP 09 kewajiban",
        "PSAP 10 koreksi",
        "PSAP 11 konsolidasi",
        "PSAP 12 LO"
      ],
      "relasi": [],
      "lk_djp_2025_A1": 15,
      "mulai_menurut_jdih": "22 Okt 2010",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-71-tahun-2010",
      "prioritas": 6
    },
    {
      "id": "pmk-217-pmk-05-2022",
      "nomor": "PMK 217/PMK.05/2022",
      "judul": "Sistem Akuntansi dan Pelaporan Keuangan Pemerintah Pusat",
      "topik": "Akuntansi dan LK",
      "kelompok": "Rujukan",
      "catatan": "Lihat hubungan pelaporan instansi dengan pelaporan Bendahara Umum Negara.",
      "kata_kunci": [
        "SAPP",
        "rekonsiliasi",
        "LKPP",
        "konsolidasi",
        "BUN"
      ],
      "relasi": [],
      "lk_djp_2025_A1": 56,
      "mulai_menurut_jdih": "30 Des 2022",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/217-pmk-05-2022",
      "prioritas": 7
    },
    {
      "id": "pmk-212-pmk-05-2019",
      "nomor": "PMK 212/PMK.05/2019",
      "judul": "Jurnal Akuntansi Pemerintahan pada Pemerintah Pusat",
      "topik": "Akuntansi dan LK",
      "kelompok": "Rujukan",
      "catatan": "Telusuri jurnal sesuai jenis transaksi. Cocokkan kode akun dengan BAS dan referensi SAKTI pada periode transaksi.",
      "kata_kunci": [
        "GLP",
        "debit",
        "kredit",
        "jurnal balik",
        "jurnal manual",
        "reklasifikasi",
        "koreksi",
        "penyesuaian",
        "JV"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "31 Des 2019",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/212-pmk-05-2019",
      "prioritas": 8
    },
    {
      "id": "pmk-214-pmk-05-2013",
      "nomor": "PMK 214/PMK.05/2013",
      "judul": "Bagan Akun Standar",
      "topik": "Akuntansi dan LK",
      "kelompok": "Rujukan",
      "catatan": "Kerangka BAS. Periksa pemutakhiran segmen akun sebelum memilih kode transaksi.",
      "kata_kunci": [
        "BAS",
        "COA",
        "kode akun",
        "segmen",
        "521115",
        "521213",
        "5231",
        "belanja barang",
        "belanja modal",
        "honor pokja"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "31 Des 2013",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/214-pmk-05-2013",
      "prioritas": 9
    },
    {
      "id": "pmk-62-tahun-2023",
      "nomor": "PMK 62 Tahun 2023",
      "judul": "Perencanaan Anggaran, Pelaksanaan Anggaran, serta Akuntansi dan Pelaporan Keuangan",
      "topik": "SAKTI dan anggaran",
      "kelompok": "Rujukan",
      "catatan": "Baca bersama PMK 107 Tahun 2024 dan PMK 41 Tahun 2026. Periksa ketentuan peralihan untuk transaksi lintas periode.",
      "kata_kunci": [
        "anggaran",
        "DIPA",
        "belanja",
        "pagu minus",
        "UP",
        "TUP",
        "pembayaran",
        "SPM",
        "SP2D",
        "PPK",
        "KPA"
      ],
      "relasi": [
        "diubah oleh PMK 41 Tahun 2026",
        "diubah oleh PMK 107 Tahun 2024"
      ],
      "lk_djp_2025_A1": 60,
      "mulai_menurut_jdih": "23 Jun 2023",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-62-tahun-2023",
      "prioritas": 10
    },
    {
      "id": "pmk-41-tahun-2026",
      "nomor": "PMK 41 Tahun 2026",
      "judul": "Perubahan Kedua atas Peraturan Menteri Keuangan Nomor 62 Tahun 2023 tentang Perencanaan Anggaran, Pelaksanaan Anggaran, serta Akuntansi dan Pelaporan Keuangan",
      "topik": "SAKTI dan anggaran",
      "kelompok": "Rujukan",
      "catatan": "Perubahan kedua PMK 62 Tahun 2023. Telusuri pasal yang berubah sebelum menggunakan ketentuan induk.",
      "kata_kunci": [
        "DIPA",
        "belanja",
        "pembayaran",
        "revisi anggaran"
      ],
      "relasi": [
        "mengubah PMK 62 Tahun 2023",
        "mengubah PMK 107 Tahun 2024"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "22 Jun 2026",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-41-tahun-2026",
      "prioritas": 11
    },
    {
      "id": "pmk-171-pmk-05-2021",
      "nomor": "PMK 171/PMK.05/2021",
      "judul": "Pelaksanaan Sistem Sakti",
      "topik": "SAKTI dan anggaran",
      "kelompok": "Rujukan",
      "catatan": "Cek peran pengguna dan modul terkait bersama PMK 158 Tahun 2023.",
      "kata_kunci": [
        "SAKTI",
        "GLP",
        "modul",
        "tutup buku",
        "jurnal manual",
        "operator"
      ],
      "relasi": [
        "diubah oleh PMK 158 Tahun 2023"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "29 Nov 2021",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/171-pmk-05-2021",
      "prioritas": 12
    },
    {
      "id": "pmk-17-pmk-09-2019",
      "nomor": "PMK 17/PMK.09/2019",
      "judul": "Pedoman Penerapan, Penilaian, dan Reviu Pengendalian Intern atas Pelaporan Keuangan Pemerintah Pusat",
      "topik": "PIPK dan pemeriksaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "PIPK",
        "pengendalian intern",
        "Tabel A",
        "penilaian",
        "reviu",
        "pengujian"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "22 Feb 2019",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/17-pmk-09-2019",
      "prioritas": 13
    },
    {
      "id": "pmk-181-pmk-06-2016",
      "nomor": "PMK 181/PMK.06/2016",
      "judul": "Penatausahaan Barang Milik Negara",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "BMN",
        "inventarisasi",
        "persediaan",
        "opname",
        "KDP",
        "pembukuan",
        "kapitalisasi",
        "stok opname",
        "stock opname"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "28 Nov 2016",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/181-pmk-06-2016",
      "prioritas": 14
    },
    {
      "id": "pmk-87-tahun-2026",
      "nomor": "PMK 87 Tahun 2026",
      "judul": "Mekanisme Pelaksanaan Anggaran atas Pekerjaan yang Belum Diselesaikan pada Akhir Tahun Anggaran",
      "topik": "Tahun anggaran",
      "kelompok": "Rujukan",
      "catatan": "Berlaku mulai 11 Desember 2026. Periksa ketentuan peralihan dan jadwal akhir tahun yang sesuai.",
      "kata_kunci": [
        "RPATA",
        "akhir tahun",
        "kontrak",
        "pekerjaan belum selesai",
        "LLAT"
      ],
      "relasi": [
        "mencabut PMK 84 Tahun 2025",
        "mencabut PMK 116 Tahun 2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "11 Des 2026",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-87-tahun-2026",
      "prioritas": 15
    },
    {
      "id": "pmk-42-tahun-2025",
      "nomor": "PMK 42 Tahun 2025",
      "judul": "Sinergi Bagan Akun Standar pada Pemerintah Pusat dan Pemerintah Daerah",
      "topik": "Akuntansi dan LK",
      "kelompok": "Rujukan",
      "catatan": "Untuk sinergi BAS pusat dan daerah. Gunakan referensi kode akun satker ketika memeriksa transaksi DJP.",
      "kata_kunci": [
        "BAS",
        "pusat daerah"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "26 Jun 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-42-tahun-2025",
      "prioritas": null
    },
    {
      "id": "pmk-173-tahun-2023",
      "nomor": "PMK 173 Tahun 2023",
      "judul": "Sistem Akuntansi dan Pelaporan Keuangan Pusat",
      "topik": "Akuntansi dan LK",
      "kelompok": "Rujukan",
      "catatan": "Terkait sisi pelaporan pusat. Untuk alur LK satker lihat PMK 232/PMK.05/2022.",
      "kata_kunci": [
        "SiAP",
        "BUN"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "29 Des 2023",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-173-tahun-2023",
      "prioritas": null
    },
    {
      "id": "pmk-48-pmk-05-2017",
      "nomor": "PMK 48/PMK.05/2017",
      "judul": "Pelaksanaan Likuidasi Entitas Akuntansi dan Entitas Pelaporan",
      "topik": "Akuntansi dan LK",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "likuidasi",
        "reorganisasi",
        "satker tutup"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "31 Mar 2017",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/48-pmk-05-2017",
      "prioritas": null
    },
    {
      "id": "pmk-128-tahun-2024",
      "nomor": "PMK 128 Tahun 2024",
      "judul": "Sistem Akuntansi dan Pelaporan Keuangan Badan Layanan Umum",
      "topik": "Akuntansi dan LK",
      "kelompok": "Rujukan",
      "catatan": "Khusus badan layanan umum. Pastikan kesesuaian entitas.",
      "kata_kunci": [
        "BLU"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "31 Des 2024",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-128-tahun-2024",
      "prioritas": null
    },
    {
      "id": "pmk-201-pmk-05-2021",
      "nomor": "PMK 201/PMK.05/2021",
      "judul": "Sistem Akuntansi Hibah",
      "topik": "Akuntansi dan LK",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "29 Des 2021",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/201-pmk-05-2021",
      "prioritas": null
    },
    {
      "id": "pmk-99-pmk-05-2017",
      "nomor": "PMK 99/PMK.05/2017",
      "judul": "Administrasi Pengelolaan Hibah",
      "topik": "Akuntansi dan LK",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "18 Jul 2017",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/99-pmk-05-2017",
      "prioritas": null
    },
    {
      "id": "pmk-65-pmk-06-2017",
      "nomor": "PMK 65/PMK.06/2017",
      "judul": "Penyusutan Barang Milik Negara Berupa Aset Tetap pada Entitas Pemerintah Pusat",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "Cocokkan kode barang dengan tabel masa manfaat beserta perubahannya.",
      "kata_kunci": [
        "BMN",
        "penyusutan",
        "aset tetap",
        "masa manfaat",
        "akumulasi",
        "nilai buku"
      ],
      "relasi": [],
      "lk_djp_2025_A1": 40,
      "mulai_menurut_jdih": "12 Mei 2017",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/65-pmk-06-2017",
      "prioritas": null
    },
    {
      "id": "pp-27-tahun-2014",
      "nomor": "PP 27 Tahun 2014",
      "judul": "Pengelolaan Barang Milik Negara/Daerah",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh PP 28 Tahun 2020"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "24 Apr 2014",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-27-tahun-2014",
      "prioritas": null
    },
    {
      "id": "pp-28-tahun-2020",
      "nomor": "PP 28 Tahun 2020",
      "judul": "Perubahan atas Peraturan Pemerintah Nomor 27 Tahun 2014 tentang Pengelolaan Barang Milik Negara/Daerah",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah PP 27 Tahun 2014"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "08 Jun 2020",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-28-tahun-2020",
      "prioritas": null
    },
    {
      "id": "pmk-118-pmk-06-2018",
      "nomor": "PMK 118/PMK.06/2018",
      "judul": "Tata Cara Rekonsiliasi Barang Milik Negara dalam Rangka Penyusunan Laporan Keuangan Pemerintah Pusat",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "BMN",
        "rekonsiliasi",
        "selisih",
        "saldo awal"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "17 Sep 2018",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/118-pmk-06-2018",
      "prioritas": null
    },
    {
      "id": "pmk-118-tahun-2023",
      "nomor": "PMK 118 Tahun 2023",
      "judul": "Pedoman Pengelolaan Barang Milik Negara dengan Menggunakan Sistem Informasi Manajemen Aset Negara;",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "SIMAN",
        "BMN"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "13 Nov 2023",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-118-tahun-2023",
      "prioritas": null
    },
    {
      "id": "pmk-29-pmk-06-2010",
      "nomor": "PMK 29/PMK.06/2010",
      "judul": "Penggolongan dan Kodefikasi Barang Milik Negara",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "Periksa lampiran terbaru sebelum menentukan kode barang. Lihat juga KMK 412/MK/KN/2025.",
      "kata_kunci": [
        "BMN",
        "kode barang",
        "kodefikasi"
      ],
      "relasi": [
        "lihat juga KMK 412/MK/KN/2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "04 Feb 2010",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/29-pmk-06-2010",
      "prioritas": null
    },
    {
      "id": "kmk-241-km-6-2022",
      "nomor": "KMK 241/KM.6/2022",
      "judul": "Perubahan Kedua Belas atas Lampiran Peraturan Menteri Keuangan Nomor 29/PMK.06/2010 Tentang Penggolongan dan Kodefikasi Barang Milik Negara",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "20 Des 2022",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/241-km-6-2022",
      "prioritas": null
    },
    {
      "id": "kmk-266-km-6-2023",
      "nomor": "KMK 266/KM.6/2023",
      "judul": "Perubahan Atas Keputusan Menteri Keuangan Nomor 295/KM.6/2019 Tentang Tabel Masa Manfaat Dalam Rangka Penyusutan Barang Milik Negara Berupa Aset Tetap Pada Entitas Pemerintah Pusat",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/266-km-6-2023",
      "prioritas": null
    },
    {
      "id": "pmk-251-pmk-06-2015",
      "nomor": "PMK 251/PMK.06/2015",
      "judul": "Tata Cara Amortisasi Barang Milik Negara Berupa Aset Tak Berwujud pada Entitas Pemerintah Pusat",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "Lihat juga tabel masa manfaat ATB beserta perubahannya.",
      "kata_kunci": [
        "BMN",
        "ATB",
        "amortisasi",
        "lisensi",
        "software"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "29 Des 2015",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/251-pmk-06-2015",
      "prioritas": null
    },
    {
      "id": "kmk-240-km-6-2022",
      "nomor": "KMK 240/KM.6/2022",
      "judul": "Perubahan Kedua atas Keputusan Menteri Keuangan Nomor 620/KM.6/2015 Tentang Masa Manfaat Dalam Rangka Amortisasi Barang Milik Negara Berupa Aset Tak Berwujud Pada Entitas Pemerintah Pusat",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "20 Des 2022",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/240-km-6-2022",
      "prioritas": null
    },
    {
      "id": "pmk-115-pmk-06-2020",
      "nomor": "PMK 115/PMK.06/2020",
      "judul": "Pemanfaatan Barang Milik Negara",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "31 Agu 2020",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/115-pmk-06-2020",
      "prioritas": null
    },
    {
      "id": "pmk-83-pmk-06-2016",
      "nomor": "PMK 83/PMK.06/2016",
      "judul": "Tata Cara Pelaksanaan Pemusnahan dan Penghapusan Barang Milik Negara",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "BMN",
        "penghapusan",
        "pemusnahan",
        "bongkaran"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "16 Mei 2016",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/83-pmk-06-2016",
      "prioritas": null
    },
    {
      "id": "pmk-111-pmk-06-2016",
      "nomor": "PMK 111/PMK.06/2016",
      "judul": "Tata Cara Pelaksanaan Pemindahtanganan Barang Milik Negara",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "BMN",
        "lelang",
        "pemindahtanganan"
      ],
      "relasi": [
        "diubah oleh PMK 165/PMK.06/2021"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "12 Jul 2016",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/111-pmk-06-2016",
      "prioritas": null
    },
    {
      "id": "pmk-165-pmk-06-2021",
      "nomor": "PMK 165/PMK.06/2021",
      "judul": "Perubahan atas Peraturan Menteri Keuangann Nomor 111/PMK.06/2016 tentang Tata Cara Pelaksanaan Pemindahtanganan Barang Milik Negara",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah PMK 111/PMK.06/2016"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "23 Nov 2021",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/165-pmk-06-2021",
      "prioritas": null
    },
    {
      "id": "pmk-40-tahun-2024",
      "nomor": "PMK 40 Tahun 2024",
      "judul": "Tata Cara Penggunaan Barang Milik Negara",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "02 Jul 2024",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-40-tahun-2024",
      "prioritas": null
    },
    {
      "id": "pmk-207-pmk-06-2021",
      "nomor": "PMK 207/PMK.06/2021",
      "judul": "Pengawasan dan Pengendalian Barang Milik Negara",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "01 Jan 2022",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/207-pmk-06-2021",
      "prioritas": null
    },
    {
      "id": "pmk-43-tahun-2025",
      "nomor": "PMK 43 Tahun 2025",
      "judul": "Pengasuransian Barang Milik Negara",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "BMN",
        "bencana",
        "asuransi",
        "klaim"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "14 Jul 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-43-tahun-2025",
      "prioritas": null
    },
    {
      "id": "pmk-99-tahun-2024",
      "nomor": "PMK 99 Tahun 2024",
      "judul": "Penilaian oleh Penilai Pemerintah di Lingkungan Direktorat Jenderal Kekayaan Negara",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "17 Jan 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-99-tahun-2024",
      "prioritas": null
    },
    {
      "id": "pmk-118-pmk-06-2017",
      "nomor": "PMK 118/PMK.06/2017",
      "judul": "Pedoman Pelaksanaan Penilaian Kembali Barang Milik Negara",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh PMK 107/PMK.06/2019",
        "diubah oleh PMK 57/PMK.06/2018"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "28 Agu 2017",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/118-pmk-06-2017",
      "prioritas": null
    },
    {
      "id": "pmk-57-pmk-06-2018",
      "nomor": "PMK 57/PMK.06/2018",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 118/PMK. 06/2017 tentang Pedoman Pelaksanaan Penilaian Kembali Barang Milik Negara",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah PMK 118/PMK.06/2017"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "30 Mei 2018",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/57-pmk-06-2018",
      "prioritas": null
    },
    {
      "id": "pmk-107-pmk-06-2019",
      "nomor": "PMK 107/PMK.06/2019",
      "judul": "Perubahan Kedua atas Peraturan Menteri Keuangan Nomor 118/PMK.06/2017 tentang Pedoman Pelaksanaan Penilaian Kembali Barang Milik Negara",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah PMK 118/PMK.06/2017"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "30 Jul 2019",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/107-pmk-06-2019",
      "prioritas": null
    },
    {
      "id": "kmk-295-km-6-2019",
      "nomor": "KMK 295/KM.6/2019",
      "judul": "Tabel masa manfaat penyusutan aset tetap pemerintah pusat",
      "topik": "BMN dan persediaan",
      "kelompok": "Rujukan",
      "catatan": "Cek perubahannya, termasuk KMK 266/KM.6/2023 dan KMK 413/MK/KN/2025, sesuai periode.",
      "kata_kunci": [
        "BMN",
        "penyusutan",
        "masa manfaat"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Publikasi DJKN",
      "url": "https://www.djkn.kemenkeu.go.id/peraturan/baca/311/Keputusan-Menteri-Keuangan-Nomor-295KMK62019.html",
      "prioritas": null
    },
    {
      "id": "uu-9-tahun-2018",
      "nomor": "UU 9 Tahun 2018",
      "judul": "Penerimaan Negara Bukan Pajak",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "23 Agu 2018",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/uu-9-tahun-2018",
      "prioritas": null
    },
    {
      "id": "pp-44-tahun-2025",
      "nomor": "PP 44 Tahun 2025",
      "judul": "Tata Cara Penetapan Tarif, Pengelolaan, dan Penyelesaian Keberatan, Keringanan, dan Pengembalian Penerimaan Negara Bukan Pajak",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "PNBP",
        "tarif",
        "pengelolaan",
        "keberatan",
        "keringanan",
        "pengembalian"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "19 Sep 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-44-tahun-2025",
      "prioritas": null
    },
    {
      "id": "pmk-155-pmk-02-2021",
      "nomor": "PMK 155/PMK.02/2021",
      "judul": "Tata Cara Pengelolaan Penerimaan Negara Bukan Pajak",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "PNBP",
        "setoran"
      ],
      "relasi": [
        "diubah oleh PMK 58 Tahun 2023"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "09 Nov 2021",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/155-pmk-02-2021",
      "prioritas": null
    },
    {
      "id": "pmk-58-tahun-2023",
      "nomor": "PMK 58 Tahun 2023",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 155/PMK.02/2021 Tentang Tata Cara Pengelolaan Penerimaan Negara Bukan Pajak",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah PMK 155/PMK.02/2021"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "29 Mei 2023",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-58-tahun-2023",
      "prioritas": null
    },
    {
      "id": "pmk-225-pmk-05-2020",
      "nomor": "PMK 225/PMK.05/2020",
      "judul": "Sistem Penerimaan Negara secara Elektronik",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "MPN",
        "NTPN",
        "billing",
        "setoran",
        "BPN"
      ],
      "relasi": [
        "diubah oleh PMK 213/PMK.05/2022"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "01 Jan 2021",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/225-pmk-05-2020",
      "prioritas": null
    },
    {
      "id": "pmk-213-pmk-05-2022",
      "nomor": "PMK 213/PMK.05/2022",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 225/PMK.05/2020 tentang Sistem Penerimaan Negara secara Elektronik",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah PMK 225/PMK.05/2020"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "01 Jan 2023",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/213-pmk-05-2022",
      "prioritas": null
    },
    {
      "id": "pmk-188-pmk-05-2021",
      "nomor": "PMK 188/PMK.05/2021",
      "judul": "Tata Cara Pembayaran atas Pengembalian Penerimaan Negara",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "pengembalian",
        "penerimaan",
        "restitusi"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "17 Des 2021",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/188-pmk-05-2021",
      "prioritas": null
    },
    {
      "id": "per-37-pb-2018",
      "nomor": "PER-37/PB/2018",
      "judul": "Rekonsiliasi Data Transaksi Penerimaan Negara",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "rekon",
        "MPN",
        "penerimaan",
        "NTPN"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "31 Des 2018",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/perdjpb-per-37-pb-2018",
      "prioritas": null
    },
    {
      "id": "pmk-183-pmk-05-2019",
      "nomor": "PMK 183/PMK.05/2019",
      "judul": "Pengelolaan Rekening Pengeluaran Milik Kementerian Negara/Lembaga",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "rekening",
        "bendahara pengeluaran"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "05 Des 2019",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/183-pmk-05-2019",
      "prioritas": null
    },
    {
      "id": "pmk-182-pmk-05-2017",
      "nomor": "PMK 182/PMK.05/2017",
      "judul": "Pengelolaan Rekening Milik Satuan Kerja Lingkup Kementerian Negara/Lembaga",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "Sebagian ketentuan dicabut. Periksa pasal yang masih relevan.",
      "kata_kunci": [],
      "relasi": [
        "dicabut sebagian oleh PMK 183/PMK.05/2019"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/182-pmk-05-2017",
      "prioritas": null
    },
    {
      "id": "pmk-162-pmk-05-2013",
      "nomor": "PMK 162/PMK.05/2013",
      "judul": "Kedudukan dan Tanggung Jawab Bendahara pada Satuan Kerja Pengelola Anggaran Pendapatan dan Belanja Negara",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "LPJ",
        "bendahara",
        "kas",
        "UP",
        "TUP"
      ],
      "relasi": [
        "diubah oleh PMK 230/PMK.05/2016"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "15 Nov 2013",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/162-pmk-05-2013",
      "prioritas": null
    },
    {
      "id": "pmk-230-pmk-05-2016",
      "nomor": "PMK 230/PMK.05/2016",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 162/PMK.05/2013 Tentang Kedudukan dan Tanggung Jawab Bendahara pada Satuan Kerja Pengelola Anggaran Pendapatan dan Belanja Negara",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah PMK 162/PMK.05/2013"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "30 Des 2016",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/230-pmk-05-2016",
      "prioritas": null
    },
    {
      "id": "pmk-196-pmk-05-2018",
      "nomor": "PMK 196/PMK.05/2018",
      "judul": "Tata Cara Pembayaran dan Penggunaan Kartu Kredit Pemerintah",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "KKP",
        "kartu kredit pemerintah"
      ],
      "relasi": [
        "diubah oleh PMK 97/PMK.05/2021"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "31 Des 2018",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/196-pmk-05-2018",
      "prioritas": null
    },
    {
      "id": "pmk-97-pmk-05-2021",
      "nomor": "PMK 97/PMK.05/2021",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 196/PMK.05/2018 tentangTata Cara Pembayaran dan Penggunaan Kartu Kredit Pemerintah",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah PMK 196/PMK.05/2018"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "27 Jul 2021",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/97-pmk-05-2021",
      "prioritas": null
    },
    {
      "id": "pmk-113-pmk-05-2012",
      "nomor": "PMK 113/PMK.05/2012",
      "judul": "Perjalanan Dinas dalam Negeri Bagi Pejabat Negara, Pegawai Negeri, dan Pegawai Tidak Tetap",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh PMK 119 Tahun 2023"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "03 Jul 2012",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/113-pmk-05-2012",
      "prioritas": null
    },
    {
      "id": "pmk-119-tahun-2023",
      "nomor": "PMK 119 Tahun 2023",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 113/PMK.05/2012 tentang Perjalanan Dinas Dalam Negeri bagi Pejabat Negara, Pegawai Negeri, dan Pegawai Tidak Tetap",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah PMK 113/PMK.05/2012"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "15 Nov 2023",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-119-tahun-2023",
      "prioritas": null
    },
    {
      "id": "pmk-155-tahun-2023",
      "nomor": "PMK 155 Tahun 2023",
      "judul": "Perencanaan Kas Pemerintah Pusat",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "28 Des 2023",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-155-tahun-2023",
      "prioritas": null
    },
    {
      "id": "pmk-110-pmk-05-2021",
      "nomor": "PMK 110/PMK.05/2021",
      "judul": "Tata Cara Penetapan Maksimum Pencairan Penerimaan Negara Bukan Pajak",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "10 Agu 2021",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/110-pmk-05-2021",
      "prioritas": null
    },
    {
      "id": "per-9-pb-2018",
      "nomor": "PER-9/PB/2018",
      "judul": "Tata Cara Penyelesaian Retur Surat Perintah Pencairan Dana",
      "topik": "Kas dan penerimaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "retur",
        "SP2D"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "29 Jun 2018",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/perdjpb-per-9-pb-2018",
      "prioritas": null
    },
    {
      "id": "uu-17-tahun-2003",
      "nomor": "UU 17 Tahun 2003",
      "judul": "Keuangan negara",
      "topik": "Landasan keuangan negara",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 9,
      "mulai_menurut_jdih": "04 Mei 2003",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/uu-17-tahun-2003",
      "prioritas": null
    },
    {
      "id": "uu-1-tahun-2004",
      "nomor": "UU 1 Tahun 2004",
      "judul": "Perbendaharaan Negara",
      "topik": "Landasan keuangan negara",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 10,
      "mulai_menurut_jdih": "14 Jan 2004",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/uu-1-tahun-2004",
      "prioritas": null
    },
    {
      "id": "pp-8-tahun-2006",
      "nomor": "PP 8 Tahun 2006",
      "judul": "Pelaporan Keuangan dan Kinerja Instansi Pemerintah",
      "topik": "Landasan keuangan negara",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "pertanggungjawaban",
        "pelaporan kinerja",
        "LK"
      ],
      "relasi": [],
      "lk_djp_2025_A1": 14,
      "mulai_menurut_jdih": "03 Apr 2006",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-8-tahun-2006",
      "prioritas": null
    },
    {
      "id": "pp-45-tahun-2013",
      "nomor": "PP 45 Tahun 2013",
      "judul": "Tata Cara Pelaksanaan Anggaran Pendapatan dan Belanja Negara",
      "topik": "Landasan keuangan negara",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh PP 50 Tahun 2018"
      ],
      "lk_djp_2025_A1": 19,
      "mulai_menurut_jdih": "07 Jun 2013",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-45-tahun-2013",
      "prioritas": null
    },
    {
      "id": "uu-15-tahun-2006",
      "nomor": "UU 15 Tahun 2006",
      "judul": "Badan Pemeriksa Keuangan",
      "topik": "Landasan keuangan negara",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "30 Okt 2006",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/uu-15-tahun-2006",
      "prioritas": null
    },
    {
      "id": "pp-60-tahun-2008",
      "nomor": "PP 60 Tahun 2008",
      "judul": "Sistem Pengendalian Intern Pemerintah",
      "topik": "Landasan keuangan negara",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "SPIP",
        "pengendalian intern"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "28 Agu 2008",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-60-tahun-2008",
      "prioritas": null
    },
    {
      "id": "pp-50-tahun-2018",
      "nomor": "PP 50 Tahun 2018",
      "judul": "Perubahan atas Peraturan Pemerintah Nomor 45 Tahun 2013 tentang Tata Cara Pelaksanaan Anggaran Pendapatan dan Belanja Negara",
      "topik": "Landasan keuangan negara",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah PP 45 Tahun 2013"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "07 Des 2018",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-50-tahun-2018",
      "prioritas": null
    },
    {
      "id": "uu-15-tahun-2004",
      "nomor": "UU 15 Tahun 2004",
      "judul": "Pemeriksaan pengelolaan dan tanggung jawab keuangan negara",
      "topik": "Landasan keuangan negara",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "BPK",
        "pemeriksaan",
        "tindak lanjut"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Database BPK",
      "url": "https://peraturan.bpk.go.id/Details/40509/uu-no-15-tahun-2004",
      "prioritas": null
    },
    {
      "id": "pmk-255-pmk-09-2015",
      "nomor": "PMK 255/PMK.09/2015",
      "judul": "Standar Reviu Laporan Keuangan Kementerian Negara/Lembaga",
      "topik": "PIPK dan pemeriksaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "APIP",
        "Itjen",
        "reviu",
        "LKKL"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "31 Des 2015",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/255-pmk-09-2015",
      "prioritas": null
    },
    {
      "id": "pmk-83-tahun-2024",
      "nomor": "PMK 83 Tahun 2024",
      "judul": "Sistem Pengendalian Intern Terintegrasi di Lingkungan Kementerian Keuangan",
      "topik": "PIPK dan pemeriksaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "SPI",
        "pengendalian intern",
        "Kemenkeu"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "01 Jan 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-83-tahun-2024",
      "prioritas": null
    },
    {
      "id": "peraturan-bpk-3-tahun-2007",
      "nomor": "Peraturan BPK 3 Tahun 2007",
      "judul": "Penyelesaian ganti kerugian negara terhadap bendahara",
      "topik": "PIPK dan pemeriksaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "TGR",
        "TP",
        "tuntutan perbendaharaan"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Database BPK",
      "url": "https://jdih.bpk.go.id/dokumen/peraturan/bf9ee7c0-d995-425b-a666-00fbb1bcb390",
      "prioritas": null
    },
    {
      "id": "peraturan-bpk-2-tahun-2017",
      "nomor": "Peraturan BPK 2 Tahun 2017",
      "judul": "Pemantauan tindak lanjut rekomendasi hasil pemeriksaan BPK",
      "topik": "PIPK dan pemeriksaan",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "TLHP",
        "TLRHP",
        "tindak lanjut",
        "rekomendasi"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Database BPK",
      "url": "https://peraturan.bpk.go.id/Details/31514/peraturan-bpk-no-2-tahun-2017-pemantauan-pelaksanaan-tindak-lanjut-rekomendasi-h",
      "prioritas": null
    },
    {
      "id": "peraturan-bpk-1-tahun-2026",
      "nomor": "Peraturan BPK 1 Tahun 2026",
      "judul": "Standar Pemeriksaan Keuangan Negara",
      "topik": "PIPK dan pemeriksaan",
      "kelompok": "Rujukan",
      "catatan": "Cek perubahan Pasal 9 dalam Peraturan BPK 7 Tahun 2026 terkait tanggal berlaku.",
      "kata_kunci": [
        "SPKN"
      ],
      "relasi": [
        "diubah oleh Peraturan BPK 7 Tahun 2026"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Database BPK",
      "url": "https://jdih.bpk.go.id/dokumen/peraturan/275160ed-be4b-4c07-ba71-2a75fff2d017",
      "prioritas": null
    },
    {
      "id": "peraturan-bpk-7-tahun-2026",
      "nomor": "Peraturan BPK 7 Tahun 2026",
      "judul": "Perubahan atas Peraturan BPK 1 Tahun 2026 tentang standar pemeriksaan",
      "topik": "PIPK dan pemeriksaan",
      "kelompok": "Rujukan",
      "catatan": "Cek perubahan Pasal 9 dalam Peraturan BPK 7 Tahun 2026 terkait tanggal berlaku.",
      "kata_kunci": [
        "SPKN"
      ],
      "relasi": [
        "mengubah Peraturan BPK 1 Tahun 2026"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Database BPK",
      "url": "https://jdih.bpk.go.id/dokumen/peraturan/714b4cf9-7395-40b3-b50c-f1b3e5b5307d",
      "prioritas": null
    },
    {
      "id": "uu-6-tahun-1983",
      "nomor": "UU 6 Tahun 1983",
      "judul": "Ketentuan Umum dan Tata Cara Perpajakan",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh UU 7 Tahun 2021",
        "diubah oleh UU 16 Tahun 2009",
        "diubah oleh PERPU 5 Tahun 2008",
        "diubah oleh UU 28 Tahun 2007",
        "diubah oleh UU 16 Tahun 2000",
        "diubah oleh UU 9 Tahun 1994"
      ],
      "lk_djp_2025_A1": 1,
      "mulai_menurut_jdih": "31 Des 1983",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/uu-6-tahun-1983",
      "prioritas": null
    },
    {
      "id": "pmk-179-pmk-011-2013",
      "nomor": "PMK 179/PMK.011/2013",
      "judul": "Pajak Penghasilan Ditanggung Pemerintah dan Penghitungan Penerimaan Negara Bukan Pajak atas Hasil Pengusahaan Sumber Daya Panas Bumi untuk Pembangkitan Energi/Listrik",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 34,
      "mulai_menurut_jdih": "09 Des 2013",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/179-pmk-011-2013",
      "prioritas": null
    },
    {
      "id": "pmk-61-tahun-2023",
      "nomor": "PMK 61 Tahun 2023",
      "judul": "Tata Cara Pelaksanaan Penagihan Pajak atas Jumlah Pajak yang Masih Harus Dibayar",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 59,
      "mulai_menurut_jdih": "12 Jun 2023",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-61-tahun-2023",
      "prioritas": null
    },
    {
      "id": "pmk-81-tahun-2024",
      "nomor": "PMK 81 Tahun 2024",
      "judul": "Ketentuan Perpajakan dalam Rangka Pelaksanaan Sistem Inti Administrasi Perpajakan",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "Gunakan ketentuan beserta perubahannya, termasuk PMK 1 Tahun 2026. Periksa pasal yang spesifik terhadap tanggal transaksi.",
      "kata_kunci": [
        "Coretax",
        "deposit",
        "pembayaran",
        "penyetoran",
        "restitusi",
        "VAT refund"
      ],
      "relasi": [
        "diubah oleh PMK 1 Tahun 2026",
        "diubah oleh PMK 53 Tahun 2025",
        "diubah oleh PMK 54 Tahun 2025"
      ],
      "lk_djp_2025_A1": 64,
      "mulai_menurut_jdih": "01 Jan 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-81-tahun-2024",
      "prioritas": null
    },
    {
      "id": "pmk-117-tahun-2024",
      "nomor": "PMK 117 Tahun 2024",
      "judul": "Tata Cara Penghapusan Piutang Pajak",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "Bedakan penghapusan piutang dari kebijakan penyisihan. Baca juga PER-25/PJ/2025.",
      "kata_kunci": [
        "piutang pajak",
        "daluwarsa",
        "penghapusan",
        "penyisihan"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "01 Jan 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-117-tahun-2024",
      "prioritas": null
    },
    {
      "id": "pmk-54-tahun-2025",
      "nomor": "PMK 54 Tahun 2025",
      "judul": "Perubahan Ketiga atas Peraturan Menteri Keuangan Nomor 81 Tahun 2024 tentang Ketentuan Perpajakan dalam Rangka Pelaksanaan Sistem Inti Administrasi Perpajakan",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh PMK 1 Tahun 2026",
        "mengubah PMK 81 Tahun 2024",
        "mengubah PMK 53 Tahun 2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "01 Agu 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-54-tahun-2025",
      "prioritas": null
    },
    {
      "id": "pmk-1-tahun-2026",
      "nomor": "PMK 1 Tahun 2026",
      "judul": "Perubahan Keempat atas Peraturan Menteri Keuangan Nomor 81 Tahun 2024 Tentang Ketentuan Perpajakan dalam rangka Pelaksanaan Sistem Inti Administrasi Perpajakan",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "Coretax"
      ],
      "relasi": [
        "mengubah PMK 81 Tahun 2024",
        "mengubah PMK 53 Tahun 2025",
        "mengubah PMK 54 Tahun 2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "22 Jan 2026",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-1-tahun-2026",
      "prioritas": null
    },
    {
      "id": "per-8-pj-2026",
      "nomor": "PER-8/PJ/2026",
      "judul": "Perubahan atas Peraturan Direktur Jenderal Pajak Nomor PER-10/PJ/2024 tentang Ketentuan Pembayaran dan Penyetoran Pajak serta Pengembalian Kelebihan Pembayaran Pajak dalam Rangka Pelaksanaan Sistem Inti Administrasi Perpajakan",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah PER-10/PJ/2024"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "28 Jul 2026",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/per-8pj2026",
      "prioritas": null
    },
    {
      "id": "pmk-28-tahun-2026",
      "nomor": "PMK 28 Tahun 2026",
      "judul": "Tata Cara Pengembalian Pendahuluan Kelebihan Pembayaran Pajak",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "01 Mei 2026",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-28-tahun-2026",
      "prioritas": null
    },
    {
      "id": "pmk-92-tahun-2023",
      "nomor": "PMK 92 Tahun 2023",
      "judul": "Peraturan Menteri Keuangan tentang Mekanisme Pelaksanaan dan Pertanggungjawaban atas Pajak Ditanggung Pemerintah",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "DTP",
        "subsidi",
        "pajak ditanggung pemerintah"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "18 Sep 2023",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-92-tahun-2023",
      "prioritas": null
    },
    {
      "id": "pmk-145-pmk-05-2011",
      "nomor": "PMK 145/PMK.05/2011",
      "judul": "Mekanisme Pengelolaan Dana Operasional Khusus Pengamanan Penerimaan Negara",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "05 Sep 2011",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/145-pmk-05-2011",
      "prioritas": null
    },
    {
      "id": "pp-50-tahun-2022",
      "nomor": "PP 50 Tahun 2022",
      "judul": "Tata Cara Pelaksanaan Hak dan Pemenuhan Kewajiban Perpajakan",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "12 Des 2022",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-50-tahun-2022",
      "prioritas": null
    },
    {
      "id": "uu-7-tahun-2021",
      "nomor": "UU 7 Tahun 2021",
      "judul": "Harmonisasi Peraturan Perpajakan",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah UU 16 Tahun 2009",
        "mengubah UU 5 Tahun 2008",
        "mengubah UU 16 Tahun 2000",
        "mengubah UU 28 Tahun 2007",
        "mengubah UU 6 Tahun 1983",
        "mengubah UU 7 Tahun 1983",
        "mengubah UU 17 Tahun 2000",
        "mengubah UU 36 Tahun 2008",
        "mengubah UU 7 Tahun 1991",
        "mengubah UU 10 Tahun 1994",
        "mengubah UU 8 Tahun 1983",
        "mengubah UU 11 Tahun 1994",
        "mengubah UU 18 Tahun 2000",
        "mengubah UU 42 Tahun 2009",
        "mengubah UU 11 Tahun 1995",
        "mengubah UU 39 Tahun 2007"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "29 Okt 2021",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/uu-7-tahun-2021",
      "prioritas": null
    },
    {
      "id": "uu-6-tahun-2023",
      "nomor": "UU 6 Tahun 2023",
      "judul": "Penetapan Peraturan Pemerintah Pengganti Undang-Undang Nomor 2 Tahun 2022 tentang Cipta Kerja menjadi Undang-Undang",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh UU 16 Tahun 2025",
        "diubah oleh UU 1 Tahun 2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "30 Des 2022",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/uu-6-tahun-2023",
      "prioritas": null
    },
    {
      "id": "pmk-80-tahun-2023",
      "nomor": "PMK 80 Tahun 2023",
      "judul": "Tata Cara Penerbitan Surat Ketetapan Pajak dan Surat Tagihan Pajak",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "24 Agu 2023",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-80-tahun-2023",
      "prioritas": null
    },
    {
      "id": "pmk-18-tahun-2026",
      "nomor": "PMK 18 Tahun 2026",
      "judul": "Organisasi dan Tata Kerja Instansi Vertikal Direktorat Jenderal Pajak",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "Periksa waktu mulai pelaksanaan organisasi baru dan ketentuan transisi sebelum mengubah pemetaan unit pelaporan.",
      "kata_kunci": [
        "OTK",
        "vertikal",
        "Kanwil",
        "KPP",
        "reorganisasi"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "01 Apr 2026",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-18-tahun-2026",
      "prioritas": null
    },
    {
      "id": "pmk-53-tahun-2025",
      "nomor": "PMK 53 Tahun 2025",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 11 Tahun 2025 tentang Ketentuan Nilai Lain sebagai Dasar Pengenaan Pajak dan Besaran Tertentu Pajak Pertambahan Nilai",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh PMK 1 Tahun 2026",
        "mengubah PMK 11 Tahun 2025",
        "mengubah PMK 81 Tahun 2024",
        "diubah oleh PMK 54 Tahun 2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "01 Agu 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-53-tahun-2025",
      "prioritas": null
    },
    {
      "id": "pp-20-tahun-2026",
      "nomor": "PP 20 Tahun 2026",
      "judul": "Perubahan atas Peraturan Pemerintah Nomor 55 Tahun 2022 tentang Penyesuaian Pengaturan di Bidang Pajak Penghasilan",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah PP 55 Tahun 2022"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "22 Apr 2026",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-20-tahun-2026",
      "prioritas": null
    },
    {
      "id": "pmk-11-tahun-2025",
      "nomor": "PMK 11 Tahun 2025",
      "judul": "Ketentuan Nilai Lain sebagai Dasar Pengenaan Pajak dan Besaran Tertentu Pajak Pertambahan Nilai",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh PMK 53 Tahun 2025",
        "diubah oleh PMK 52 Tahun 2025",
        "mengubah PMK 75/PMK.03/2010",
        "mengubah PMK 121/PMK.03/2015",
        "mengubah PMK 102/PMK.011/2011",
        "mengubah PMK 6/PMK.03/2021",
        "mengubah PMK 173/PMK.03/2021",
        "mengubah PMK 62/PMK.03/2022",
        "mengubah PMK 63/PMK.03/2022",
        "mengubah PMK 66/PMK.03/2022",
        "mengubah PMK 79 Tahun 2024"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "04 Feb 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-11-tahun-2025",
      "prioritas": null
    },
    {
      "id": "per-10-pj-2024",
      "nomor": "PER-10/PJ/2024",
      "judul": "Pembayaran, penyetoran dan pengembalian kelebihan pembayaran pajak dalam sistem inti administrasi perpajakan",
      "topik": "Perpajakan DJP",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "Coretax",
        "deposit",
        "restitusi"
      ],
      "relasi": [
        "diubah oleh PER-8/PJ/2026"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Publikasi DJP",
      "url": "https://stats.pajak.go.id/id/peraturan/e3DnFkkzdE",
      "prioritas": null
    },
    {
      "id": "pmk-69-pmk-06-2014",
      "nomor": "PMK 69/PMK.06/2014",
      "judul": "Penentuan Kualitas Piutang dan Pembentukan Penyisihan Piutang Tidak Tertagih pada Kementerian Negara/Lembaga dan Bendahara Umum Negara",
      "topik": "Piutang dan TGR",
      "kelompok": "Rujukan",
      "catatan": "Periksa ruang lingkup jenis piutang. Untuk piutang pajak cek kebijakan khusus DJP.",
      "kata_kunci": [
        "penyisihan",
        "piutang tak tertagih"
      ],
      "relasi": [
        "diubah oleh PMK 207/PMK.06/2019"
      ],
      "lk_djp_2025_A1": 35,
      "mulai_menurut_jdih": "24 Apr 2014",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/69-pmk-06-2014",
      "prioritas": null
    },
    {
      "id": "pmk-207-pmk-06-2019",
      "nomor": "PMK 207/PMK.06/2019",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 69/PMK.06/2014 tentang Penentuan Kualitas Piutang dan Pembentukan Penyisihan Piutang Tidak Tertagih pada Kementerian Negara/Lembaga dan Bendahara Umum Negara",
      "topik": "Piutang dan TGR",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah PMK 69/PMK.06/2014"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "31 Des 2019",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/207-pmk-06-2019",
      "prioritas": null
    },
    {
      "id": "pmk-163-pmk-06-2020",
      "nomor": "PMK 163/PMK.06/2020",
      "judul": "Pengelolaan Piutang Negara pada Kementerian Negara/Lembaga, Bendahara Umum Negara dan Pengurusan Sederhana oleh Panitia Urusan Piutang Negara",
      "topik": "Piutang dan TGR",
      "kelompok": "Rujukan",
      "catatan": "Periksa jenis piutang dan pengecualian sebelum menerapkan prosedur.",
      "kata_kunci": [
        "piutang negara",
        "PNBP"
      ],
      "relasi": [
        "diubah oleh PMK 150/PMK.06/2022"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "21 Okt 2020",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/163-pmk-06-2020",
      "prioritas": null
    },
    {
      "id": "pmk-150-pmk-06-2022",
      "nomor": "PMK 150/PMK.06/2022",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 163/PMK.06/2020 Pengelolaan Piutang Negara pada Kementerian Negara/Lembaga, Bendahara Umum Negara dan Pengurusan Sederhana oleh Panitia Urusan Piutang Negara",
      "topik": "Piutang dan TGR",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah PMK 163/PMK.06/2020"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "27 Okt 2022",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/150-pmk-06-2022",
      "prioritas": null
    },
    {
      "id": "pmk-240-pmk-06-2016",
      "nomor": "PMK 240/PMK.06/2016",
      "judul": "Pengurusan Piutang Negara",
      "topik": "Piutang dan TGR",
      "kelompok": "Rujukan",
      "catatan": "Baca bersama PMK 23 Tahun 2026.",
      "kata_kunci": [
        "PUPN",
        "pengurusan piutang"
      ],
      "relasi": [
        "diubah oleh PMK 23 Tahun 2026"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "30 Des 2016",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/240-pmk-06-2016",
      "prioritas": null
    },
    {
      "id": "pmk-23-tahun-2026",
      "nomor": "PMK 23 Tahun 2026",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 240/PMK.06/2016 tentang Pengurusan Piutang Negara",
      "topik": "Piutang dan TGR",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah PMK 240/PMK.06/2016"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "24 Apr 2026",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-23-tahun-2026",
      "prioritas": null
    },
    {
      "id": "pp-14-tahun-2005",
      "nomor": "PP 14 Tahun 2005",
      "judul": "Tata Cara Penghapusan Piutang Negara/Daerah",
      "topik": "Piutang dan TGR",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh PP 35 Tahun 2017",
        "diubah oleh PP 33 Tahun 2006"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "12 Mar 2005",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-14-tahun-2005",
      "prioritas": null
    },
    {
      "id": "pp-33-tahun-2006",
      "nomor": "PP 33 Tahun 2006",
      "judul": "Perubahan atas Peraturan Pemerintah Nomor 14 Tahun 2005 tentang Tata Cara Penghapusan Piutang Negara/Daerah. Jakarta. 2006",
      "topik": "Piutang dan TGR",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh PP 35 Tahun 2017",
        "mengubah PP 14 Tahun 2005"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "06 Okt 2006",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-33-tahun-2006",
      "prioritas": null
    },
    {
      "id": "pp-35-tahun-2017",
      "nomor": "PP 35 Tahun 2017",
      "judul": "Perubahan Kedua atas Peraturan Pemerintah Nomor 14 Tahun 2005 tentang Tata Cara Penghapusan Piutang Negara/Daerah",
      "topik": "Piutang dan TGR",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah PP 33 Tahun 2006",
        "mengubah PP 14 Tahun 2005"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "06 Sep 2017",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-35-tahun-2017",
      "prioritas": null
    },
    {
      "id": "pp-38-tahun-2016",
      "nomor": "PP 38 Tahun 2016",
      "judul": "Tata Cara Tuntutan Ganti Kerugian Negara/Daerah Terhadap Pegawai Negeri Bukan Bendahara atau Pejabat Lain",
      "topik": "Piutang dan TGR",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "TGR",
        "kerugian negara",
        "nonbendahara"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "12 Okt 2016",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-38-tahun-2016",
      "prioritas": null
    },
    {
      "id": "pmk-218-pmk-01-2017",
      "nomor": "PMK 218/PMK.01/2017",
      "judul": "Tata Cara Tuntutan Ganti Kerugian Negara Terhadap Pegawai Negeri Bukan Bendahara di Lingkungan Kementerian Keuangan",
      "topik": "Piutang dan TGR",
      "kelompok": "Rujukan",
      "catatan": "Khusus pegawai negeri bukan bendahara di Kemenkeu. Untuk kerugian oleh bendahara lihat Peraturan BPK 3 Tahun 2007.",
      "kata_kunci": [
        "TGR",
        "kerugian negara",
        "nonbendahara",
        "settlement"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "29 Des 2017",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/218-pmk-01-2017",
      "prioritas": null
    },
    {
      "id": "pmk-124-tahun-2024",
      "nomor": "PMK 124 Tahun 2024",
      "judul": "Organisasi dan Tata Kerja Kementerian Keuangan",
      "topik": "SAKTI dan anggaran",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "OTK",
        "struktur organisasi",
        "tusi",
        "Kemenkeu"
      ],
      "relasi": [
        "diubah oleh PMK 117 Tahun 2025"
      ],
      "lk_djp_2025_A1": 65,
      "mulai_menurut_jdih": "31 Des 2024",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-124-tahun-2024",
      "prioritas": null
    },
    {
      "id": "pmk-158-tahun-2023",
      "nomor": "PMK 158 Tahun 2023",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 171/PMK.05/2021 tentang Pelaksanaan Sistem SAKTI",
      "topik": "SAKTI dan anggaran",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "SAKTI",
        "GLP",
        "modul"
      ],
      "relasi": [
        "mengubah PMK 171/PMK.05/2021"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "28 Des 2023",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-158-tahun-2023",
      "prioritas": null
    },
    {
      "id": "pmk-107-tahun-2024",
      "nomor": "PMK 107 Tahun 2024",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 62 Tahun 2023 tentang Perencanaan Anggaran, Pelaksanaan Anggaran, serta Akuntansi dan Pelaporan Keuangan",
      "topik": "SAKTI dan anggaran",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh PMK 41 Tahun 2026",
        "mengubah PMK 62 Tahun 2023"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "31 Des 2024",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-107-tahun-2024",
      "prioritas": null
    },
    {
      "id": "pmk-117-tahun-2025",
      "nomor": "PMK 117 Tahun 2025",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 124 Tahun 2024 tentang Organisasi dan Tata Kerja Kementerian Keuangan",
      "topik": "SAKTI dan anggaran",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [
        "mengubah PMK 124 Tahun 2024"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "31 Des 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-117-tahun-2025",
      "prioritas": null
    },
    {
      "id": "pmk-223-pmk-05-2016",
      "nomor": "PMK 223/PMK.05/2016",
      "judul": "Pernyataan Standar Akuntansi Pemerintahan Berbasis Akrual Nomor 06 tentang Akuntansi Investasi (Revisi 2016)",
      "topik": "Standar akuntansi",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "PSAP 06"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "30 Des 2016",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/223-pmk-05-2016",
      "prioritas": null
    },
    {
      "id": "pmk-221-pmk-05-2020",
      "nomor": "PMK 221/PMK.05/2020",
      "judul": "Pernyataan Standar Akuntansi Pemerintahan Berbasis Akrual Nomor 10 Kebijakan Akuntansi, Perubahan Kebijakan Akuntansi, Kesalahan, Perubahan Estimasi Akuntansi, dan Operasi yang Dihentikan (Revisi 2020)",
      "topik": "Standar akuntansi",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "PSAP 10",
        "koreksi kesalahan",
        "saldo awal",
        "perubahan estimasi"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "29 Des 2020",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/221-pmk-05-2020",
      "prioritas": null
    },
    {
      "id": "pmk-217-pmk-05-2015",
      "nomor": "PMK 217/PMK.05/2015",
      "judul": "Pernyataan Standar Akuntansi Pemerintahan Berbasis Akrual Nomor 13 tentang Penyajian Laporan Keuangan Badan Layanan Umum",
      "topik": "Standar akuntansi",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "PSAP 13"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "02 Des 2015",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/217-pmk-05-2015",
      "prioritas": null
    },
    {
      "id": "pmk-90-pmk-05-2019",
      "nomor": "PMK 90/PMK.05/2019",
      "judul": "Pernyataan Standar Akuntansi Pemerintahan Berbasis Akrual Nomor 14 tentang Akuntansi Aset Tak Berwujud",
      "topik": "Standar akuntansi",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "PSAP 14",
        "ATB",
        "lisensi",
        "perangkat lunak",
        "amortisasi"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "18 Jun 2019",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/90-pmk-05-2019",
      "prioritas": null
    },
    {
      "id": "pmk-157-pmk-05-2020",
      "nomor": "PMK 157/PMK.05/2020",
      "judul": "Pernyataan Standar Akuntansi Pemerintahan Berbasis Akrual Nomor 15 tentang Peristiwa Setelah Tanggal Pelaporan",
      "topik": "Standar akuntansi",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "PSAP 15",
        "peristiwa setelah tanggal pelaporan",
        "cut off"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "14 Okt 2020",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/157-pmk-05-2020",
      "prioritas": null
    },
    {
      "id": "pmk-84-pmk-05-2021",
      "nomor": "PMK 84/PMK.05/2021",
      "judul": "Pernyataan Standar Akuntansi Pemerintahan Berbasis Akrual Nomor 16 Perjanjian Konsesi Jasa - Pemberi Konsesi",
      "topik": "Standar akuntansi",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "PSAP 16"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "01 Jul 2021",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/84-pmk-05-2021",
      "prioritas": null
    },
    {
      "id": "pmk-85-pmk-05-2021",
      "nomor": "PMK 85/PMK.05/2021",
      "judul": "Pernyataan Standar Akuntansi Pemerintahan Berbasis Akrual Nomor 17 Properti Investasi",
      "topik": "Standar akuntansi",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [
        "PSAP 17"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "01 Jul 2021",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/85-pmk-05-2021",
      "prioritas": null
    },
    {
      "id": "pmk-122-tahun-2024",
      "nomor": "PMK 122 Tahun 2024",
      "judul": "Pernyataan Standar Akuntansi Pemerintahan Berbasis Akrual Nomor 18 Pendapatan dari Transaksi Nonpertukaran",
      "topik": "Standar akuntansi",
      "kelompok": "Rujukan",
      "catatan": "Mulai diterapkan untuk pelaporan TA 2026. Periksa ketentuan transisi saat membandingkan periode.",
      "kata_kunci": [
        "PSAP 18",
        "pajak",
        "nonpertukaran"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "31 Des 2024",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-122-tahun-2024",
      "prioritas": null
    },
    {
      "id": "pmk-123-tahun-2024",
      "nomor": "PMK 123 Tahun 2024",
      "judul": "Pernyataan Standar Akuntansi Pemerintahan Berbasis Akrual Nomor 19 Pengaturan Bersama",
      "topik": "Standar akuntansi",
      "kelompok": "Rujukan",
      "catatan": "Mulai diterapkan untuk pelaporan TA 2026.",
      "kata_kunci": [
        "PSAP 19",
        "pengaturan bersama"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "31 Des 2024",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-123-tahun-2024",
      "prioritas": null
    },
    {
      "id": "pmk-3-tahun-2026",
      "nomor": "PMK 3 Tahun 2026",
      "judul": "Standar Biaya Keluaran dalam Penganggaran Kementerian Negara/Lembaga",
      "topik": "Tahun anggaran",
      "kelompok": "Rujukan",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "09 Feb 2026",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-3-tahun-2026",
      "prioritas": null
    },
    {
      "id": "se-72-pj-2015",
      "nomor": "SE-72/PJ/2015",
      "judul": "Petunjuk teknis penyusunan LK berbasis akrual DJP",
      "topik": "Akuntansi dan LK",
      "kelompok": "Cek naskah",
      "catatan": "Cek naskah dan format internal terbaru terhadap KMK 393 Tahun 2025 dan surat penyusunan LK periode berjalan.",
      "kata_kunci": [
        "CaLK",
        "akrual",
        "LK DJP",
        "juknis"
      ],
      "relasi": [],
      "lk_djp_2025_A1": 85,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK DJP 2025 · A.1",
      "url": "https://www.pajak.go.id/media/laporan-keuangan-djp-ta-2025-3eb78091",
      "prioritas": null
    },
    {
      "id": "kep-331-pb-2021",
      "nomor": "KEP-331/PB/2021",
      "judul": "Kodefikasi segmen akun pada Bagan Akun Standar",
      "topik": "Akuntansi dan LK",
      "kelompok": "Cek naskah",
      "catatan": "Bandingkan dengan pemutakhiran BAS dan referensi SAKTI sesuai tahun transaksi.",
      "kata_kunci": [
        "COA",
        "BAS",
        "akun",
        "belanja",
        "pendapatan",
        "kode akun"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Publikasi DJPb",
      "url": "https://djpb.kemenkeu.go.id/kppn/metro/id/download/peraturan/3275-keputusan-dirjen-perbendaharaan-no-kep-331-pb-2021-tentang-kodefikasi-segmen-akun-pada-bagan-akun-standar.html",
      "prioritas": null
    },
    {
      "id": "kep-291-pb-2022",
      "nomor": "KEP-291/PB/2022",
      "judul": "Pemutakhiran kodefikasi segmen akun BAS",
      "topik": "Akuntansi dan LK",
      "kelompok": "Cek naskah",
      "catatan": "Bandingkan dengan pemutakhiran BAS dan referensi SAKTI sesuai tahun transaksi.",
      "kata_kunci": [
        "COA",
        "BAS",
        "akun",
        "belanja",
        "pendapatan",
        "kode akun"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Publikasi DJPb",
      "url": "https://djpb.kemenkeu.go.id/kppn/kotabumi/id/download/peraturan-lain/3392-kep-291-pb-2022-tentang-pemutakhiran-kodefikasi-segmen-akun-pada-bagan-akun-standar-bas.html",
      "prioritas": null
    },
    {
      "id": "kmk-128-kmk-06-2015",
      "nomor": "KMK 128/KMK.06/2015",
      "judul": "Modul penyusutan aset tetap pemerintah pusat",
      "topik": "BMN dan persediaan",
      "kelompok": "Cek naskah",
      "catatan": "Tautan menuju dokumen yang merujuk aturan ini. Cocokkan naskah dan perubahannya sebelum digunakan.",
      "kata_kunci": [
        "BMN",
        "penyusutan"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK Kemenkeu 2025 · A.1",
      "url": "https://media.kemenkeu.go.id/getmedia/4742e6ae-21fb-4acc-ac3b-b789ee6d19fb/CALK_BA015_TA_2025_Audited.pdf?ext=.pdf#page=40",
      "prioritas": null
    },
    {
      "id": "kmk-620-km-6-2015",
      "nomor": "KMK 620/KM.6/2015",
      "judul": "Masa manfaat untuk amortisasi aset tak berwujud",
      "topik": "BMN dan persediaan",
      "kelompok": "Cek naskah",
      "catatan": "Tautan menuju dokumen yang merujuk aturan ini. Cocokkan naskah dan perubahannya sebelum digunakan.",
      "kata_kunci": [
        "ATB",
        "BMN",
        "lisensi",
        "amortisasi",
        "414/MK/KN/2025"
      ],
      "relasi": [
        "lihat juga KMK 414/MK/KN/2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK Kemenkeu 2025 · A.1",
      "url": "https://media.kemenkeu.go.id/getmedia/4742e6ae-21fb-4acc-ac3b-b789ee6d19fb/CALK_BA015_TA_2025_Audited.pdf?ext=.pdf#page=40",
      "prioritas": null
    },
    {
      "id": "kmk-467-kmk-01-2022",
      "nomor": "KMK 467/KMK.01/2022",
      "judul": "Pencatatan aset dari barang tidak dikuasai, dikuasai negara dan milik negara",
      "topik": "BMN dan persediaan",
      "kelompok": "Cek naskah",
      "catatan": "Tautan menuju dokumen yang merujuk aturan ini. Cocokkan naskah dan perubahannya sebelum digunakan.",
      "kata_kunci": [
        "BMN",
        "BTD",
        "BDN"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK Kemenkeu 2025 · A.1",
      "url": "https://media.kemenkeu.go.id/getmedia/4742e6ae-21fb-4acc-ac3b-b789ee6d19fb/CALK_BA015_TA_2025_Audited.pdf?ext=.pdf#page=40",
      "prioritas": null
    },
    {
      "id": "kmk-412-mk-kn-2025",
      "nomor": "KMK 412/MK/KN/2025",
      "judul": "Kodefikasi BMN, perubahan ke-15 atas lampiran PMK 29/PMK.06/2010",
      "topik": "BMN dan persediaan",
      "kelompok": "Cek naskah",
      "catatan": "Konfirmasi lampiran tabel terbaru pada pengelola BMN sebelum menghitung atau mengubah data aset.",
      "kata_kunci": [],
      "relasi": [
        "mengubah lampiran PMK 29/PMK.06/2010"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Catatan Laporan BMN Kemenko Infra",
      "url": "https://e-ppid.kemenkoinfra.go.id/uploads/informasi_publik/c4b49a0f94d96ee8eac95c15228fd262.pdf#page=26",
      "prioritas": null
    },
    {
      "id": "kmk-413-mk-kn-2025",
      "nomor": "KMK 413/MK/KN/2025",
      "judul": "Tabel masa manfaat aset tetap, perubahan ketiga atas KMK 295/KM.6/2019",
      "topik": "BMN dan persediaan",
      "kelompok": "Cek naskah",
      "catatan": "Konfirmasi lampiran tabel terbaru pada pengelola BMN sebelum menghitung atau mengubah data aset.",
      "kata_kunci": [],
      "relasi": [
        "mengubah KMK 295/KM.6/2019"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Catatan Laporan BMN Kemenko Infra",
      "url": "https://e-ppid.kemenkoinfra.go.id/uploads/informasi_publik/c4b49a0f94d96ee8eac95c15228fd262.pdf#page=26",
      "prioritas": null
    },
    {
      "id": "kmk-414-mk-kn-2025",
      "nomor": "KMK 414/MK/KN/2025",
      "judul": "Masa manfaat amortisasi ATB, perubahan keempat atas KMK 620/KM.6/2015",
      "topik": "BMN dan persediaan",
      "kelompok": "Cek naskah",
      "catatan": "Konfirmasi lampiran tabel terbaru pada pengelola BMN sebelum menghitung atau mengubah data aset.",
      "kata_kunci": [],
      "relasi": [
        "mengubah KMK 620/KM.6/2015"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Catatan Laporan BMN Kemenko Infra",
      "url": "https://e-ppid.kemenkoinfra.go.id/uploads/informasi_publik/c4b49a0f94d96ee8eac95c15228fd262.pdf#page=26",
      "prioritas": null
    },
    {
      "id": "per-90-pb-2011",
      "nomor": "PER-90/PB/2011",
      "judul": "Rekonsiliasi transaksi penerimaan negara pada MPN",
      "topik": "Kas dan penerimaan",
      "kelompok": "Cek naskah",
      "catatan": "Tercantum di LK 2025. Bandingkan dengan PER-37/PB/2018 dan konfirmasi ketentuan yang berlaku untuk sistem yang digunakan.",
      "kata_kunci": [
        "MPN",
        "rekon"
      ],
      "relasi": [],
      "lk_djp_2025_A1": 79,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK DJP 2025 · A.1",
      "url": "https://www.pajak.go.id/media/laporan-keuangan-djp-ta-2025-3eb78091",
      "prioritas": null
    },
    {
      "id": "kmk-249-kmk-01-2022",
      "nomor": "KMK 249/KMK.01/2022",
      "judul": "Perubahan atas KMK 107/KMK.01/2022 tentang sentralisasi pembayaran gaji di Kemenkeu",
      "topik": "Kas dan penerimaan",
      "kelompok": "Cek naskah",
      "catatan": "Tautan menuju dokumen yang merujuk aturan ini. Cocokkan naskah dan perubahannya sebelum digunakan.",
      "kata_kunci": [
        "gaji",
        "pegawai"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK Kemenkeu 2025 · A.1",
      "url": "https://media.kemenkeu.go.id/getmedia/4742e6ae-21fb-4acc-ac3b-b789ee6d19fb/CALK_BA015_TA_2025_Audited.pdf?ext=.pdf#page=40",
      "prioritas": null
    },
    {
      "id": "s-7-pb-pb-6-2025",
      "nomor": "S-7/PB/PB.6/2025",
      "judul": "Pemutakhiran akun penerimaan pembayaran sewa rumah negara",
      "topik": "Kas dan penerimaan",
      "kelompok": "Cek naskah",
      "catatan": "Cek ruang lingkup perubahan akun pada surat sebelum menerapkannya untuk penerimaan sewa.",
      "kata_kunci": [
        "425131",
        "425151",
        "PNBP",
        "rumah dinas"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Penjelasan DJPb",
      "url": "https://djpb.kemenkeu.go.id/kppn/bandarlampung/id/data-publikasi/pengumuman/3144-penyampaian-pemutakhiran-akun-penerimaan-pembayaran-sewa-rumah-dinas-negara-s-402.html",
      "prioritas": null
    },
    {
      "id": "per-3-pb-2014",
      "nomor": "PER-3/PB/2014",
      "judul": "Penatausahaan, pembukuan dan pertanggungjawaban bendahara K/L",
      "topik": "Kas dan penerimaan",
      "kelompok": "Cek naskah",
      "catatan": "Baca bersama PER-27/PB/2019.",
      "kata_kunci": [
        "LPJ",
        "bendahara"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Penjelasan DJPb",
      "url": "https://djpb.kemenkeu.go.id/kppn/manokwari/id/data-publikasi/berita-terbaru/2901-seputar-verifikasi-lpj-bendahara.html",
      "prioritas": null
    },
    {
      "id": "per-27-pb-2019",
      "nomor": "PER-27/PB/2019",
      "judul": "Perubahan ketentuan penatausahaan dan LPJ bendahara K/L",
      "topik": "Kas dan penerimaan",
      "kelompok": "Cek naskah",
      "catatan": "Perubahan atas PER-3/PB/2014.",
      "kata_kunci": [
        "LPJ",
        "bendahara"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Penjelasan DJPb",
      "url": "https://djpb.kemenkeu.go.id/kppn/gorontalo/id/data-publikasi/pengumuman/3061-penyampaian-lpj-bendahara-dan-pelaksanaan-rekonsiliasi-eksternal.html",
      "prioritas": null
    },
    {
      "id": "per-16-pb-2014",
      "nomor": "PER-16/PB/2014",
      "judul": "Koreksi data transaksi keuangan pada SPAN",
      "topik": "Kas dan penerimaan",
      "kelompok": "Cek naskah",
      "catatan": "Pastikan jenis koreksi dan dokumen yang diminta KPPN sesuai periode.",
      "kata_kunci": [
        "koreksi SPM",
        "SP2D",
        "setoran",
        "TDK"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Penjelasan DJPb",
      "url": "https://djpb.kemenkeu.go.id/kppn/kotamobagu/id/layanan/pencairan-dana/koreksi-spm.html",
      "prioritas": null
    },
    {
      "id": "kmk-499-kmk-01-2022",
      "nomor": "KMK 499/KMK.01/2022",
      "judul": "Pelaporan pemanfaatan insentif dan fasilitas perpajakan",
      "topik": "Perpajakan DJP",
      "kelompok": "Cek naskah",
      "catatan": "Tautan menuju dokumen yang merujuk aturan ini. Cocokkan naskah dan perubahannya sebelum digunakan.",
      "kata_kunci": [
        "DTP",
        "insentif",
        "fasilitas"
      ],
      "relasi": [],
      "lk_djp_2025_A1": 76,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK DJP 2025 · A.1",
      "url": "https://www.pajak.go.id/media/laporan-keuangan-djp-ta-2025-3eb78091",
      "prioritas": null
    },
    {
      "id": "se-65-pj-2015",
      "nomor": "SE-65/PJ/2015",
      "judul": "Penatausahaan dan pengawasan piutang pajak dalam rangka impor",
      "topik": "Perpajakan DJP",
      "kelompok": "Cek naskah",
      "catatan": "Tautan menuju dokumen yang merujuk aturan ini. Cocokkan naskah dan perubahannya sebelum digunakan.",
      "kata_kunci": [
        "SP3DRI",
        "impor"
      ],
      "relasi": [],
      "lk_djp_2025_A1": 84,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK DJP 2025 · A.1",
      "url": "https://www.pajak.go.id/media/laporan-keuangan-djp-ta-2025-3eb78091",
      "prioritas": null
    },
    {
      "id": "se-38-pj-2020",
      "nomor": "SE-38/PJ/2020",
      "judul": "Implementasi Taxpayer Accounting modul Revenue Accounting System",
      "topik": "Perpajakan DJP",
      "kelompok": "Cek naskah",
      "catatan": "Periksa kesesuaian dengan sistem pada periode transaksi dan PER-25/PJ/2025.",
      "kata_kunci": [
        "RAS",
        "transaksi perpajakan"
      ],
      "relasi": [],
      "lk_djp_2025_A1": 86,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK DJP 2025 · A.1",
      "url": "https://www.pajak.go.id/media/laporan-keuangan-djp-ta-2025-3eb78091",
      "prioritas": null
    },
    {
      "id": "kmk-514-kmk-01-2022",
      "nomor": "KMK 514/KMK.01/2022",
      "judul": "Piutang perpajakan yang daluwarsa setelah tanggal pelaporan di BA 015",
      "topik": "Perpajakan DJP",
      "kelompok": "Cek naskah",
      "catatan": "Tautan menuju dokumen yang merujuk aturan ini. Cocokkan naskah dan perubahannya sebelum digunakan.",
      "kata_kunci": [
        "PSAP 15",
        "piutang pajak",
        "kedaluwarsa"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK Kemenkeu 2025 · A.1",
      "url": "https://media.kemenkeu.go.id/getmedia/4742e6ae-21fb-4acc-ac3b-b789ee6d19fb/CALK_BA015_TA_2025_Audited.pdf?ext=.pdf#page=40",
      "prioritas": null
    },
    {
      "id": "kmk-167-tahun-2025",
      "nomor": "KMK 167 Tahun 2025",
      "judul": "Pelimpahan kewenangan Menteri Keuangan dalam bentuk mandat",
      "topik": "SAKTI dan anggaran",
      "kelompok": "Cek naskah",
      "catatan": "Tautan menuju dokumen yang merujuk aturan ini. Cocokkan naskah dan perubahannya sebelum digunakan.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 77,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK DJP 2025 · A.1",
      "url": "https://www.pajak.go.id/media/laporan-keuangan-djp-ta-2025-3eb78091",
      "prioritas": null
    },
    {
      "id": "kmk-437-tahun-2024",
      "nomor": "KMK 437 Tahun 2024",
      "judul": "Tata kelola tugas unit Kemenkeu selama transisi organisasi",
      "topik": "SAKTI dan anggaran",
      "kelompok": "Cek naskah",
      "catatan": "Tautan menuju dokumen yang merujuk aturan ini. Cocokkan naskah dan perubahannya sebelum digunakan.",
      "kata_kunci": [
        "likuidasi",
        "reorganisasi"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK Kemenkeu 2025 · A.1",
      "url": "https://media.kemenkeu.go.id/getmedia/4742e6ae-21fb-4acc-ac3b-b789ee6d19fb/CALK_BA015_TA_2025_Audited.pdf?ext=.pdf#page=40",
      "prioritas": null
    },
    {
      "id": "se-29-mk-01-2018",
      "nomor": "SE-29/MK.01/2018",
      "judul": "Panduan penggunaan SAKTI",
      "topik": "SAKTI dan anggaran",
      "kelompok": "Cek naskah",
      "catatan": "Tautan menuju dokumen yang merujuk aturan ini. Cocokkan naskah dan perubahannya sebelum digunakan.",
      "kata_kunci": [
        "SAKTI",
        "modul"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK Kemenkeu 2025 · A.1",
      "url": "https://media.kemenkeu.go.id/getmedia/4742e6ae-21fb-4acc-ac3b-b789ee6d19fb/CALK_BA015_TA_2025_Audited.pdf?ext=.pdf#page=40",
      "prioritas": null
    },
    {
      "id": "uu-17-tahun-2025",
      "nomor": "UU 17 Tahun 2025",
      "judul": "Anggaran Pendapatan dan Belanja Negara Tahun Anggaran 2026",
      "topik": "Landasan keuangan negara",
      "kelompok": "Khusus periode",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "22 Okt 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/uu-17-tahun-2025",
      "prioritas": null
    },
    {
      "id": "pmk-90-tahun-2025",
      "nomor": "PMK 90 Tahun 2025",
      "judul": "Pajak Pertambahan Nilai atas Penyerahan Rumah Tapak dan Satuan Rumah Susun yang Ditanggung Pemerintah Tahun Anggaran 2026",
      "topik": "Perpajakan DJP",
      "kelompok": "Khusus periode",
      "catatan": "",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "01 Jan 2026",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-90-tahun-2025",
      "prioritas": null
    },
    {
      "id": "pmk-32-tahun-2025",
      "nomor": "PMK 32 Tahun 2025",
      "judul": "Standar Biaya Masukan Tahun Anggaran 2026",
      "topik": "Tahun anggaran",
      "kelompok": "Khusus periode",
      "catatan": "Khusus standar biaya masukan TA 2026.",
      "kata_kunci": [
        "SBM",
        "TA 2026"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "20 Mei 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-32-tahun-2025",
      "prioritas": null
    },
    {
      "id": "pmk-54-tahun-2026",
      "nomor": "PMK 54 Tahun 2026",
      "judul": "Standar Biaya Masukan",
      "topik": "Tahun anggaran",
      "kelompok": "Khusus periode",
      "catatan": "Periksa tahun penerapan dan keputusan besaran biaya untuk TA yang dituju.",
      "kata_kunci": [
        "SBM"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "31 Jul 2026",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-54-tahun-2026",
      "prioritas": null
    },
    {
      "id": "per-9-pb-2026",
      "nomor": "PER-9/PB/2026",
      "judul": "Langkah-langkah menghadapi akhir TA 2026",
      "topik": "Tahun anggaran",
      "kelompok": "Khusus periode",
      "catatan": "Rujukan dari Itjen PU. Konfirmasi naskah dan seluruh lampiran LLAT pada DJPb atau KPPN sebelum menetapkan tenggat.",
      "kata_kunci": [
        "LLAT",
        "tutup tahun"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Berita Itjen PU",
      "url": "https://itjen.pu.go.id/fresh/detail_berita/465",
      "prioritas": null
    },
    {
      "id": "s-46-pb-2026",
      "nomor": "S-46/PB/2026",
      "judul": "Pelaksanaan rekonsiliasi eksternal pada awal 2026",
      "topik": "Tahun anggaran",
      "kelompok": "Khusus periode",
      "catatan": "Lihat juga S-67/PB/2026.",
      "kata_kunci": [
        "LKKL",
        "rekon",
        "jadwal"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Informasi DJPb",
      "url": "https://djpb.kemenkeu.go.id/kppn/jakarta6/id/data-publikasi/pengumuman/2929-penguatan-rekonsiliasi-laporan-keuangan-2026-upaya-menjaga-akurasi-dan-akuntabilitas-data-keuangan-pemerintah.html",
      "prioritas": null
    },
    {
      "id": "s-67-pb-2026",
      "nomor": "S-67/PB/2026",
      "judul": "Jadwal rekonsiliasi eksternal Februari–November 2026",
      "topik": "Tahun anggaran",
      "kelompok": "Khusus periode",
      "catatan": "Gunakan surat khusus akhir tahun untuk Desember.",
      "kata_kunci": [
        "LKKL",
        "rekon",
        "jadwal"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Informasi DJPb",
      "url": "https://djpb.kemenkeu.go.id/kppn/jakarta6/id/data-publikasi/pengumuman/2929-penguatan-rekonsiliasi-laporan-keuangan-2026-upaya-menjaga-akurasi-dan-akuntabilitas-data-keuangan-pemerintah.html",
      "prioritas": null
    },
    {
      "id": "s-154-pb-2026",
      "nomor": "S-154/PB/2026",
      "judul": "Penyusunan dan penyampaian LK K/L Semester I 2026",
      "topik": "Tahun anggaran",
      "kelompok": "Khusus periode",
      "catatan": "Khusus Semester I 2026.",
      "kata_kunci": [
        "LKKL",
        "rekon",
        "jadwal"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Informasi DJPb",
      "url": "https://djpb.kemenkeu.go.id/kanwil/riau/id/tanya-jawab-akuntansi/3005-penyusunan-laporan-keuangan-semester-i-2026-menjaga-akurasi%2C-keandalan%2C-dan-ketepatan-waktu.html",
      "prioritas": null
    },
    {
      "id": "s-225-pb-2026",
      "nomor": "S-225/PB/2026",
      "judul": "Penyusunan dan penyampaian LK K/L Triwulan III 2026",
      "topik": "Tahun anggaran",
      "kelompok": "Khusus periode",
      "catatan": "Khusus Triwulan III 2026.",
      "kata_kunci": [
        "LKKL",
        "rekon",
        "jadwal"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Informasi DJPb",
      "url": "https://hai.kemenkeu.go.id/news/s-225pb2026",
      "prioritas": null
    },
    {
      "id": "per-17-pb-2025",
      "nomor": "PER-17/PB/2025",
      "judul": "Langkah-langkah menghadapi akhir TA 2025",
      "topik": "Tahun anggaran",
      "kelompok": "Khusus periode",
      "catatan": "Untuk penelusuran TA 2025.",
      "kata_kunci": [
        "LLAT",
        "tutup tahun"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK Kemenkeu 2025 · A.1",
      "url": "https://media.kemenkeu.go.id/getmedia/4742e6ae-21fb-4acc-ac3b-b789ee6d19fb/CALK_BA015_TA_2025_Audited.pdf?ext=.pdf#page=40",
      "prioritas": null
    },
    {
      "id": "s-2-pb-2026",
      "nomor": "S-2/PB/2026",
      "judul": "Penyusunan dan penyampaian LK K/L 2025 unaudited",
      "topik": "Tahun anggaran",
      "kelompok": "Khusus periode",
      "catatan": "Surat terbit 2026 untuk pelaporan TA 2025.",
      "kata_kunci": [
        "LKKL",
        "rekon",
        "jadwal"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK Kemenkeu 2025 · A.1",
      "url": "https://media.kemenkeu.go.id/getmedia/4742e6ae-21fb-4acc-ac3b-b789ee6d19fb/CALK_BA015_TA_2025_Audited.pdf?ext=.pdf#page=40",
      "prioritas": null
    },
    {
      "id": "panduan-teknis-djpb-40-2025",
      "nomor": "Panduan Teknis DJPb 40/2025",
      "judul": "Transaksi resiprokal pemerintah pusat",
      "topik": "Akuntansi dan LK",
      "kelompok": "Panduan",
      "catatan": "Pilih edisi 40 untuk identifikasi, pencatatan, penyajian dan eliminasi transaksi antarpihak.",
      "kata_kunci": [
        "resiprokal",
        "eliminasi",
        "konfirmasi",
        "NTPN",
        "SP2D"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks DJPb",
      "url": "https://djpb.kemenkeu.go.id/direktorat/apk/id/data-publikasi/panduan-teknis-ap-app.html",
      "prioritas": null
    },
    {
      "id": "panduan-vat-refund",
      "nomor": "Panduan VAT Refund",
      "judul": "Pengembalian PPN bagi wisatawan luar negeri",
      "topik": "Perpajakan DJP",
      "kelompok": "Panduan",
      "catatan": "Bahan pengenalan skema untuk satker terkait. Periksa ketentuan perpajakan dan penatausahaan yang sesuai.",
      "kata_kunci": [
        "turis",
        "bandara",
        "VAT refund",
        "PPN"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Materi DJP",
      "url": "https://pajak.go.id/sites/default/files/2026-06/Informasi%20VAT%20Refund%20for%20Tourists%20%2822052026%29.pdf#page=5",
      "prioritas": null
    },
    {
      "id": "buku-sap-2026",
      "nomor": "Buku SAP 2026",
      "judul": "Kompilasi standar akuntansi pemerintahan dari KSAP",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Gunakan daftar isi untuk mencari PSAP dan cek tahun efektif tiap standar.",
      "kata_kunci": [
        "CaLK",
        "KDP",
        "persediaan",
        "konsolidasi",
        "PSAP",
        "neraca",
        "LO",
        "LPE",
        "LRA"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Buku KSAP",
      "url": "https://www.ksap.org/sap/wp-content/uploads/2026/01/2026-0101-Buku-SAP-2026-Besar.pdf",
      "prioritas": null
    },
    {
      "id": "ipsap-01",
      "nomor": "IPSAP 01",
      "judul": "Transaksi dalam mata uang asing",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor interpretasi pada laman KSAP.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/interpretasi-pernyataan-standar-akuntansi-pemerintahan/",
      "prioritas": null
    },
    {
      "id": "ipsap-02",
      "nomor": "IPSAP 02",
      "judul": "Pengakuan pendapatan pada rekening kas umum",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor interpretasi pada laman KSAP.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/interpretasi-pernyataan-standar-akuntansi-pemerintahan/",
      "prioritas": null
    },
    {
      "id": "ipsap-03",
      "nomor": "IPSAP 03",
      "judul": "Penerimaan dan pengeluaran pembiayaan pada rekening kas umum",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor interpretasi pada laman KSAP.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/interpretasi-pernyataan-standar-akuntansi-pemerintahan/",
      "prioritas": null
    },
    {
      "id": "ipsap-04",
      "nomor": "IPSAP 04",
      "judul": "Perubahan kebijakan dan koreksi kesalahan tanpa penyajian kembali LK",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor interpretasi pada laman KSAP.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/interpretasi-pernyataan-standar-akuntansi-pemerintahan/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-01",
      "nomor": "Buletin Teknis 01",
      "judul": "Neraca awal pemerintah pusat",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "SAP"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-04",
      "nomor": "Buletin Teknis 04",
      "judul": "Penyajian dan pengungkapan belanja",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "SAP"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-07",
      "nomor": "Buletin Teknis 07",
      "judul": "Dana bergulir",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "SAP"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-10",
      "nomor": "Buletin Teknis 10",
      "judul": "Belanja bantuan sosial",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "SAP"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-12",
      "nomor": "Buletin Teknis 12",
      "judul": "Transaksi valuta asing",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "SAP"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-13",
      "nomor": "Buletin Teknis 13",
      "judul": "Hibah",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "SAP"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-14",
      "nomor": "Buletin Teknis 14",
      "judul": "Kas",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "SAP"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-15",
      "nomor": "Buletin Teknis 15",
      "judul": "Aset tetap berbasis akrual",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "BMN",
        "kapitalisasi"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-16",
      "nomor": "Buletin Teknis 16",
      "judul": "Piutang berbasis akrual",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "penyisihan"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-17",
      "nomor": "Buletin Teknis 17",
      "judul": "Aset tak berwujud berbasis akrual",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "ATB"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-18",
      "nomor": "Buletin Teknis 18",
      "judul": "Penyusutan berbasis akrual",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "SAP"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-19",
      "nomor": "Buletin Teknis 19",
      "judul": "Bantuan sosial berbasis akrual",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "SAP"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-20",
      "nomor": "Buletin Teknis 20",
      "judul": "Kerugian negara dan daerah",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "TGR"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-21",
      "nomor": "Buletin Teknis 21",
      "judul": "Transfer berbasis akrual",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "SAP"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-22",
      "nomor": "Buletin Teknis 22",
      "judul": "Utang berbasis akrual",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "SAP"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-23",
      "nomor": "Buletin Teknis 23",
      "judul": "Pendapatan nonperpajakan",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "PNBP"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-24",
      "nomor": "Buletin Teknis 24",
      "judul": "Pendapatan perpajakan",
      "topik": "Standar akuntansi",
      "kelompok": "Panduan",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "pajak"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "pmk-85-tahun-2025",
      "nomor": "PMK 85 Tahun 2025",
      "judul": "Pernyataan Standar Akuntansi Pemerintahan Berbasis Akrual Nomor 20 Agrikultur",
      "topik": "Standar akuntansi",
      "kelompok": "Mulai TA 2027",
      "catatan": "Penerapan PSAP 20 mulai TA 2027. Bedakan tahun penerapan standar dengan tanggal berlakunya PMK.",
      "kata_kunci": [
        "PSAP 20",
        "agrikultur",
        "TA 2027"
      ],
      "relasi": [],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "10 Des 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-85-tahun-2025",
      "prioritas": null
    },
    {
      "id": "uu-7-tahun-1983",
      "nomor": "UU 7 Tahun 1983",
      "judul": "Pajak Penghasilan",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh UU 7 Tahun 2021",
        "diubah oleh UU 11 Tahun 2020",
        "diubah oleh UU 36 Tahun 2008",
        "diubah oleh UU 17 Tahun 2000",
        "diubah oleh UU 10 Tahun 1994",
        "diubah oleh UU 7 Tahun 1991"
      ],
      "lk_djp_2025_A1": 2,
      "mulai_menurut_jdih": "31 Des 1983",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/uu-7-tahun-1983",
      "prioritas": null
    },
    {
      "id": "uu-8-tahun-1983",
      "nomor": "UU 8 Tahun 1983",
      "judul": "Pajak Pertambahan Nilai Barang dan Jasa dan Pajak Penjualan atas Barang Mewah",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh UU 7 Tahun 2021",
        "diubah oleh UU 11 Tahun 2020",
        "diubah oleh UU 42 Tahun 2009",
        "diubah oleh UU 18 Tahun 2000",
        "diubah oleh UU 11 Tahun 1994"
      ],
      "lk_djp_2025_A1": 3,
      "mulai_menurut_jdih": "31 Des 1983",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/uu-8-tahun-1983",
      "prioritas": null
    },
    {
      "id": "uu-12-tahun-1985",
      "nomor": "UU 12 Tahun 1985",
      "judul": "Pajak Bumi dan Bangunan",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh UU 12 Tahun 1994"
      ],
      "lk_djp_2025_A1": 4,
      "mulai_menurut_jdih": "27 Nov 1985",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/uu-12-tahun-1985",
      "prioritas": null
    },
    {
      "id": "uu-14-tahun-1985",
      "nomor": "UU 14 Tahun 1985",
      "judul": "Mahkamah Agung",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 5,
      "mulai_menurut_jdih": "30 Des 1985",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/uu-14-tahun-1985",
      "prioritas": null
    },
    {
      "id": "uu-19-tahun-1997",
      "nomor": "UU 19 Tahun 1997",
      "judul": "Penagihan Pajak dengan Surat Paksa",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 6,
      "mulai_menurut_jdih": "23 Mei 1997",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/uu-19-tahun-1997",
      "prioritas": null
    },
    {
      "id": "uu-22-tahun-2001",
      "nomor": "UU 22 Tahun 2001",
      "judul": "Minyak dan Gas Bumi",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh UU 11 Tahun 2020"
      ],
      "lk_djp_2025_A1": 7,
      "mulai_menurut_jdih": "23 Nov 2001",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/uu-22-tahun-2001",
      "prioritas": null
    },
    {
      "id": "uu-14-tahun-2002",
      "nomor": "UU 14 Tahun 2002",
      "judul": "Pengadilan Pajak",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 8,
      "mulai_menurut_jdih": "12 Apr 2002",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/uu-14-tahun-2002",
      "prioritas": null
    },
    {
      "id": "uu-6-tahun-2011",
      "nomor": "UU 6 Tahun 2011",
      "judul": "Keimigrasian",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 11,
      "mulai_menurut_jdih": "05 Mei 2011",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/uu-6-tahun-2011",
      "prioritas": null
    },
    {
      "id": "uu-10-tahun-2020",
      "nomor": "UU 10 Tahun 2020",
      "judul": "Bea Meterai",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 12,
      "mulai_menurut_jdih": "01 Jan 2021",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/uu-10-tahun-2020",
      "prioritas": null
    },
    {
      "id": "pp-137-tahun-2000",
      "nomor": "PP 137 Tahun 2000",
      "judul": "Penyanderaan, rehabilitasi nama baik dan ganti rugi dalam penagihan pajak",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Tautan menuju dokumen yang merujuk aturan ini. Cocokkan naskah dan perubahannya sebelum digunakan.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 13,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK DJP 2025 · A.1",
      "url": "https://www.pajak.go.id/media/laporan-keuangan-djp-ta-2025-3eb78091",
      "prioritas": null
    },
    {
      "id": "pp-79-tahun-2010",
      "nomor": "PP 79 Tahun 2010",
      "judul": "Biaya Operasi yang Dapat Dikembalikan dan Perlakuan Pajak Penghasilan di Bidang Usaha Hulu Minyak dan Gas Bumi",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh PP 27 Tahun 2017"
      ],
      "lk_djp_2025_A1": 16,
      "mulai_menurut_jdih": "20 Des 2010",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-79-tahun-2010",
      "prioritas": null
    },
    {
      "id": "pp-94-tahun-2010",
      "nomor": "PP 94 Tahun 2010",
      "judul": "Penghitungan Penghasilan Kena Pajak dan Pelunasan Pajak Penghasilan dalam Tahun Berjalan",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Sebagian ketentuan dicabut. Periksa pasal yang masih relevan.",
      "kata_kunci": [],
      "relasi": [
        "dicabut sebagian oleh PP 55 Tahun 2022",
        "diubah oleh PP 9 Tahun 2021",
        "diubah oleh PP 45 Tahun 2019"
      ],
      "lk_djp_2025_A1": 17,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-94-tahun-2010",
      "prioritas": null
    },
    {
      "id": "pp-71-tahun-2012",
      "nomor": "PP 71 Tahun 2012",
      "judul": "Perlakuan Pajak Pertambahan Nilai atas Penyerahan Avtur untuk Keperluan Angkutan Udara Luar Negeri",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 18,
      "mulai_menurut_jdih": "13 Agu 2012",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-71-tahun-2012",
      "prioritas": null
    },
    {
      "id": "pp-15-tahun-2015",
      "nomor": "PP 15 Tahun 2015",
      "judul": "Perlakuan Pajak Pertambahan Nilai atas Penyerahan Bahan Bakar Minyak untuk Kapal Angkutan Laut Luar Negeri",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 20,
      "mulai_menurut_jdih": "12 Mar 2015",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-15-tahun-2015",
      "prioritas": null
    },
    {
      "id": "pp-73-tahun-2016",
      "nomor": "PP 73 Tahun 2016",
      "judul": "Pajak Penghasilan atas Program Jaminan Sosial yang Diselenggarakan oleh Badan Penyelenggara Jaminan Sosial",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 21,
      "mulai_menurut_jdih": "30 Des 2016",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-73-tahun-2016",
      "prioritas": null
    },
    {
      "id": "pp-53-tahun-2017",
      "nomor": "PP 53 Tahun 2017",
      "judul": "Perlakuan Perpajakan pada Kegiatan Usaha Hulu Minyak dan Gas Bumi dengan Kontrak Bagi Hasil Gross Split",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 22,
      "mulai_menurut_jdih": "28 Nov 2017",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-53-tahun-2017",
      "prioritas": null
    },
    {
      "id": "pp-73-tahun-2019",
      "nomor": "PP 73 Tahun 2019",
      "judul": "Barang Kena Pajak yang Tergolong Mewah Berupa Kendaraan Bermotor yang Dikenai Pajak Penjualan atas Barang Mewah",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh PP 74 Tahun 2021"
      ],
      "lk_djp_2025_A1": 23,
      "mulai_menurut_jdih": "16 Okt 2019",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-73-tahun-2019",
      "prioritas": null
    },
    {
      "id": "pp-78-tahun-2019",
      "nomor": "PP 78 Tahun 2019",
      "judul": "Fasilitas Pajak Penghasilan untuk Penanaman Modal di Bidang-Bidang Usaha Tertentu dan/atau di Daerah-Daerah Tertentu",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 24,
      "mulai_menurut_jdih": "12 Nov 2019",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-78-tahun-2019",
      "prioritas": null
    },
    {
      "id": "pp-47-tahun-2020",
      "nomor": "PP 47 Tahun 2020",
      "judul": "Pemberian Pembebasan Pajak Pertambahan Nilai atau Pajak Pertambahan Nilai dan Pajak Penjualan atas Barang Mewah kepada Perwakilan Negara Asing dan Badan Internasional serta Pejabatnya",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 25,
      "mulai_menurut_jdih": "17 Okt 2020",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-47-tahun-2020",
      "prioritas": null
    },
    {
      "id": "pp-40-tahun-2021",
      "nomor": "PP 40 Tahun 2021",
      "judul": "Penyelenggaraan Kawasan Ekonomi Khusus",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 26,
      "mulai_menurut_jdih": "02 Feb 2021",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-40-tahun-2021",
      "prioritas": null
    },
    {
      "id": "pp-41-tahun-2021",
      "nomor": "PP 41 Tahun 2021",
      "judul": "Penyelenggaraan Kawasan Perdagangan Bebas dan Pelabuhan Bebas",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 27,
      "mulai_menurut_jdih": "02 Feb 2021",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-41-tahun-2021",
      "prioritas": null
    },
    {
      "id": "pp-3-tahun-2022",
      "nomor": "PP 3 Tahun 2022",
      "judul": "Pemberian Fasilitas Pembebasan dari Pengenaan Bea Meterai",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 28,
      "mulai_menurut_jdih": "01 Des 2022",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-3-tahun-2022",
      "prioritas": null
    },
    {
      "id": "pp-49-tahun-2022",
      "nomor": "PP 49 Tahun 2022",
      "judul": "Pajak Pertambahan Nilai Dibebaskan dan Pajak Pertambahan Nilai atau Pajak Pertambahan Nilai dan Pajak Penjualan atas Barang Mewah Tidak Dipungut atas lmpor dan/atau Penyerahan Barang Kena Pajak Tertentu dan/atau Penyerahan Jasa Kena Pajak Tertentu dan/atau Pemanfaatan Jasa Kena Pajak Tertentu dari luar Daerah Pabean",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 29,
      "mulai_menurut_jdih": "12 Des 2022",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-49-tahun-2022",
      "prioritas": null
    },
    {
      "id": "pp-55-tahun-2022",
      "nomor": "PP 55 Tahun 2022",
      "judul": "Penyesuaian Pengaturan di Bidang Pajak Penghasilan",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh PP 20 Tahun 2026"
      ],
      "lk_djp_2025_A1": 30,
      "mulai_menurut_jdih": "20 Des 2022",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-55-tahun-2022",
      "prioritas": null
    },
    {
      "id": "pp-12-tahun-2023",
      "nomor": "PP 12 Tahun 2023",
      "judul": "Pemberian Perizinan Berusaha, Kemudahan Berusaha, dan Fasilitas Penanaman Modal bagi Pelaku Usaha di lbu Kota Nusantara",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 31,
      "mulai_menurut_jdih": "06 Mar 2023",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-12-tahun-2023",
      "prioritas": null
    },
    {
      "id": "pmk-14-pmk-03-2011",
      "nomor": "PMK 14/PMK.03/2011",
      "judul": "Perlakuan Perpajakan atas Penghasilan Kena Pajak Sesudah Dikurangi Pajak Dari Suatu Bentuk Usaha Tetap",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 32,
      "mulai_menurut_jdih": "24 Jan 2011",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/14-pmk-03-2011",
      "prioritas": null
    },
    {
      "id": "pmk-76-pmk-03-2013",
      "nomor": "PMK 76/PMK.03/2013",
      "judul": "Penatausahaan Pajak Bumi dan Bangunan Sektor Pertambangan untuk Pertambangan Minyak Bumi, Gas Bumi, dan Panas Bumi",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Sebagian ketentuan dicabut. Periksa pasal yang masih relevan.",
      "kata_kunci": [],
      "relasi": [
        "dicabut sebagian oleh PMK 81 Tahun 2024",
        "dicabut sebagian oleh PMK 186/PMK.03/2019",
        "diubah oleh PMK 131/PMK.03/2017",
        "diubah oleh PMK 26/PMK.03/2015",
        "dicabut sebagian oleh PMK 242/PMK.03/2014"
      ],
      "lk_djp_2025_A1": 33,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/76-pmk-03-2013",
      "prioritas": null
    },
    {
      "id": "pmk-267-pmk-011-2014",
      "nomor": "PMK 267/PMK.011/2014",
      "judul": "Pengurangan Pajak Bumi dan Bangunan Sektor Pertambangan untuk Pertambangan Minyak Bumi dan Gas Bumi pada Tahap Eksplorasi",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 36,
      "mulai_menurut_jdih": "31 Des 2014",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/267-pmk-011-2014",
      "prioritas": null
    },
    {
      "id": "pmk-154-pmk-03-2015",
      "nomor": "PMK 154/PMK.03/2015",
      "judul": "Tata Cara Pemungutan, Pembayaran, dan Pelaporan Pajak Pertambahan Nilai atas Penyerahan Bahan Bakar Minyak untuk Kapal Angkutan Laut Luar Negeri",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 37,
      "mulai_menurut_jdih": "07 Agu 2015",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/154-pmk-03-2015",
      "prioritas": null
    },
    {
      "id": "pmk-172-pmk-010-2016",
      "nomor": "PMK 172/PMK.010/2016",
      "judul": "Pengurangan Pajak Bumi dan Bangunan Sektor Pertambangan untuk Kegiatan Usaha Pertambangan/Pengusahaan Panas Bumi pada Tahap Eksplorasi",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 39,
      "mulai_menurut_jdih": "14 Nov 2016",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/172-pmk-010-2016",
      "prioritas": null
    },
    {
      "id": "pmk-140-pmk-03-2017",
      "nomor": "PMK 140/PMK.03/2017",
      "judul": "Tata Cara Pengecualian Pemotongan Pajak Penghasilan atas Hasil Investasi atau Pengembangan Dana Dari Aset Dana Jaminan Sosial",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 41,
      "mulai_menurut_jdih": "23 Okt 2017",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/140-pmk-03-2017",
      "prioritas": null
    },
    {
      "id": "pmk-122-pmk-03-2019",
      "nomor": "PMK 122/PMK.03/2019",
      "judul": "Fasilitas Pajak Pertambahan Nilai atau Pajak Pertambahan Nilai dan Pajak Penjualan atas Barang Mewah, Pajak Bumi dan Bangunan, Serta Perlakuan Perpajakan atas Pembebanan Biaya Operasi Fasilitas Bersama dan Pengeluaran Alokasi Biaya Tidak Langsung Kantor Pusat",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 43,
      "mulai_menurut_jdih": "27 Agu 2019",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/122-pmk-03-2019",
      "prioritas": null
    },
    {
      "id": "pmk-128-pmk-010-2019",
      "nomor": "PMK 128/PMK.010/2019",
      "judul": "Pemberian Pengurangan Penghasilan Bruto atas Penyelenggaraan Kegiatan Praktik Kerja, Pemagangan, Danjatau Pembelajaran dalam Rangka Pembinaan dan Pengembangan Sumber Daya Manusia Berbasis Kompetensi Tertentu",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 44,
      "mulai_menurut_jdih": "06 Sep 2019",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/128-pmk-010-2019",
      "prioritas": null
    },
    {
      "id": "pmk-41-pmk-03-2020",
      "nomor": "PMK 41/PMK.03/2020",
      "judul": "Persyaratan dan Tata Cara Impor dan Penyerahan Alat Angkutan Tertentu Serta Penyerahan dan Pemanfaatan Jasa Kena Pajak Terkait Alat Angkutan Tertentu yang Tidak Dipungut Pajak Pertambahan Nilai",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 45,
      "mulai_menurut_jdih": "23 Apr 2020",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/41-pmk-03-2020",
      "prioritas": null
    },
    {
      "id": "pmk-67-pmk-03-2020",
      "nomor": "PMK 67/PMK.03/2020",
      "judul": "Pemberian Fasilitas Pajak Pertambahan Nilai atau Pajak Pertambahan Nilai dan Pajak Penjualan atas Barang Mewah, Serta Pajak Bumi dan Bangunan pada Kegiatan Usaha Hulu Minyak dan Gas Bumi dengan Kontrak Bagi Hasil Gross Split",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 46,
      "mulai_menurut_jdih": "15 Jun 2020",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/67-pmk-03-2020",
      "prioritas": null
    },
    {
      "id": "pmk-68-pmk-03-2020",
      "nomor": "PMK 68/PMK.03/2020",
      "judul": "Perlakuan Pajak Penghasilan atas Beasiswa yang Memenuhi Persyaratan Tertentu dan Sisa Lebih yang Diterima atau Diperoleh Badan atau Lembaga Nirlaba yang Bergerak dalam Bidang Pendidikan Dan/ atau Bidang Penelitian dan Pengembangan",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 47,
      "mulai_menurut_jdih": "16 Jun 2020",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/68-pmk-03-2020",
      "prioritas": null
    },
    {
      "id": "pmk-130-pmk-010-2020",
      "nomor": "PMK 130/PMK.010/2020",
      "judul": "Pemberian Fasilitas Pengurangan Pajak Penghasilan Badan",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh PMK 69 Tahun 2024"
      ],
      "lk_djp_2025_A1": 48,
      "mulai_menurut_jdih": "09 Okt 2020",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/130-pmk-010-2020",
      "prioritas": null
    },
    {
      "id": "pmk-135-pmk-010-2020",
      "nomor": "PMK 135/PMK.010/2020",
      "judul": "Pajak Penghasilan Ditanggung Pemerintah atas Penghasilan dari Penghapusan secara Mutlak Piutang Negara Nonpokok yang Diterima Perusahaan Daerah Air Minum Tertentu",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 49,
      "mulai_menurut_jdih": "24 Sep 2020",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/135-pmk-010-2020",
      "prioritas": null
    },
    {
      "id": "pmk-237-pmk-010-2020",
      "nomor": "PMK 237/PMK.010/2020",
      "judul": "Perlakuan Perpajakan, Kepabeanan, dan Cukai pada Kawasan Ekonomi Khusus",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh PMK 33/PMK.010/2021"
      ],
      "lk_djp_2025_A1": 51,
      "mulai_menurut_jdih": "29 Jan 2021",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/237-pmk-010-2020",
      "prioritas": null
    },
    {
      "id": "pmk-18-pmk-03-2021",
      "nomor": "PMK 18/PMK.03/2021",
      "judul": "Pelaksanaan Undang-Undang Nomor 11 Tahun 2020 tentang Cipta Kerja di Bidang Pajak Penghasilan, Pajak Pertambahan Nilai dan Pajak Penjualan atas Barang Mewah, serta Ketentuan Umum dan Tata Cara Perpajakan",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Sebagian ketentuan dicabut. Periksa pasal yang masih relevan.",
      "kata_kunci": [],
      "relasi": [
        "dicabut sebagian oleh PMK 17 Tahun 2025",
        "dicabut sebagian oleh PMK 15 Tahun 2025",
        "dicabut sebagian oleh PMK 81 Tahun 2024",
        "dicabut sebagian oleh PMK 177/PMK.03/2022",
        "mengubah PMK 242/PMK.03/2014",
        "mengubah PMK 243/PMK.03/2014",
        "mengubah PMK 9/PMK.03/2018",
        "mengubah PMK 17/PMK.03/2013",
        "mengubah PMK 184/PMK.03/2015",
        "mengubah PMK 145/PMK.03/2012",
        "mengubah PMK 183/PMK.03/2015",
        "mengubah PMK 239/PMK.03/2014",
        "mengubah PMK 55/PMK.03/2016"
      ],
      "lk_djp_2025_A1": 52,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/18-pmk-03-2021",
      "prioritas": null
    },
    {
      "id": "pmk-115-pmk-03-2021",
      "nomor": "PMK 115/PMK.03/2021",
      "judul": "Tata Cara Pemberian Fasilitas Dibebaskan dari Pengenaan Pajak Pertambahan Nilai atas Impor dan/ atau Penyerahan Barang Kena Pajak Tertentu yang Bersifat Strategis, Tata Cara Pembayaran Pajak Pertambahan Nilai Barang Kena Pajak Tertentu yang Bersifat Strategis yang Telah Dibebaskan dari Pengenaan Pajak Pertambahan Nilai yang Digunakan Tidak Sesuai dengan Tujuan Semula atau Dipindahtangankan, dan Pengenaan Sanksi atas Keterlambatan Pembayaran Pajak Pertambahan Nilai",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 53,
      "mulai_menurut_jdih": "01 Sep 2021",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/115-pmk-03-2021",
      "prioritas": null
    },
    {
      "id": "pmk-213-pmk-010-2021",
      "nomor": "PMK 213/PMK.010/2021",
      "judul": "Pajak Penghasilan Ditanggung Pemerintah atas Bunga atau Imbalan Surat Berharga Negara yang Diterbitkan di Pasar Internasional dan Penghasilan Pihak Ketiga atas Jasa yang Diberikan kepada Pemerintah atau Pihak Lain yang Mendapat Penugasan dalam rangka Penerbitan dan/atau Pembelian Kembali Surat Berharga Negara di Pasar Internasional",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 54,
      "mulai_menurut_jdih": "01 Jan 2022",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/213-pmk-010-2021",
      "prioritas": null
    },
    {
      "id": "pmk-177-pmk-03-2022",
      "nomor": "PMK 177/PMK.03/2022",
      "judul": "Tata Cara Pemeriksaan Bukti Permulaan Tindak Pidana di Bidang Perpajakan",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 55,
      "mulai_menurut_jdih": "03 Feb 2023",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/177-pmk-03-2022",
      "prioritas": null
    },
    {
      "id": "pmk-40-tahun-2023",
      "nomor": "PMK 40 Tahun 2023",
      "judul": "Bentuk dan Tata Cara Penyampaian Laporan serta Daftar Wajib Pajak dalam rangka Pemenuhan Persyaratan Penurunan Tarif Pajak Penghasilan bagi Wajib Pajak Badan Dalam Negeri yang Berbentuk Perseroan Terbuka",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 58,
      "mulai_menurut_jdih": "13 Apr 2023",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-40-tahun-2023",
      "prioritas": null
    },
    {
      "id": "pmk-9-tahun-2024",
      "nomor": "PMK 9 Tahun 2024",
      "judul": "Pajak Penjualan atas Barang Mewah atas Impor dan/atau Penyerahan Barang Kena Pajak yang Tergolong Mewah Berupa Kendaraan Bermotor Listrik Berbasis Baterai Tertentu yang Ditanggung Pemerintah Tahun Anggaran 2024",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 61,
      "mulai_menurut_jdih": "15 Feb 2024",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-9-tahun-2024",
      "prioritas": null
    },
    {
      "id": "pmk-28-tahun-2024",
      "nomor": "PMK 28 Tahun 2024",
      "judul": "Fasilitas Perpajakan dan Kepabeanan di Ibu Kota Nusantara",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 62,
      "mulai_menurut_jdih": "16 Mei 2024",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-28-tahun-2024",
      "prioritas": null
    },
    {
      "id": "pmk-59-tahun-2024",
      "nomor": "PMK 59 Tahun 2024",
      "judul": "Tata Cara Pemberian Pembebasan Pajak Pertambahan Nilai atau Pajak Pertambahan Nilai dan Pajak Penjualan atas Barang Mewah Kepada Perwakilan Negara Asing dan Badan Internasional serta Pejabatnya",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 63,
      "mulai_menurut_jdih": "01 Okt 2024",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-59-tahun-2024",
      "prioritas": null
    },
    {
      "id": "pmk-10-tahun-2025",
      "nomor": "PMK 10 Tahun 2025",
      "judul": "Pajak Penghasilan Pasal 21 atas Penghasilan Tertentu yang Ditanggung Pemerintah dalam Rangka Stimulus Ekonomi Tahun Anggaran 2025",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [
        "diubah oleh PMK 72 Tahun 2025"
      ],
      "lk_djp_2025_A1": 66,
      "mulai_menurut_jdih": "04 Feb 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-10-tahun-2025",
      "prioritas": null
    },
    {
      "id": "pmk-12-tahun-2025",
      "nomor": "PMK 12 Tahun 2025",
      "judul": "Pajak Pertambahan Nilai atas Penyerahan Kendaraan Bermotor Listrik Berbasis Baterai Roda Empat Tertentu dan Kendaraan Bermotor Listrik Berbasis Baterai Bus Tertentu serta Pajak Penjualan atas Barang Mewah atas Penyerahan Barang Kena Pajak yang Tergolong Mewah Berupa Kendaraan Bermotor Roda Empat Emisi Karbon Rendah Listrik Tertentu yang Ditanggung Pemerintah Tahun Anggaran 2025",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 67,
      "mulai_menurut_jdih": "04 Feb 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-12-tahun-2025",
      "prioritas": null
    },
    {
      "id": "pmk-13-tahun-2025",
      "nomor": "PMK 13 Tahun 2025",
      "judul": "Pajak Pertambahan Nilai atas Penyerahan Rumah Tapak dan Satuan Rumah Susun yang Ditanggung Pemerintah Tahun Anggaran 2025",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 68,
      "mulai_menurut_jdih": "04 Feb 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-13-tahun-2025",
      "prioritas": null
    },
    {
      "id": "pmk-18-tahun-2025",
      "nomor": "PMK 18 Tahun 2025",
      "judul": "Pajak Pertambahan Nilai atas Penyerahan Jasa Angkutan Udara Niaga Berjadwal dalam Negeri Kelas Ekonomi yang Ditanggung Pemerintah Tahun Anggaran 2025",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 69,
      "mulai_menurut_jdih": "01 Mar 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-18-tahun-2025",
      "prioritas": null
    },
    {
      "id": "pmk-36-tahun-2025",
      "nomor": "PMK 36 Tahun 2025",
      "judul": "Pajak Pertambahan Nilai atas Penyerahan Jasa Angkutan Udara Niaga Berjadwal Dalam Negeri Kelas Ekonomi pada Periode Libur Sekolah yang Ditanggung Pemerintah Tahun Anggaran 2025",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 70,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-36-tahun-2025",
      "prioritas": null
    },
    {
      "id": "pmk-44-tahun-2025",
      "nomor": "PMK 44 Tahun 2025",
      "judul": "Pajak Pertambahan Nilai atas Penyerahan Bekal Khusus Operasi Tertentu yang Ditanggung Pemerintah Tahun Anggaran 2025",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 71,
      "mulai_menurut_jdih": "24 Jul 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-44-tahun-2025",
      "prioritas": null
    },
    {
      "id": "pmk-61-tahun-2025",
      "nomor": "PMK 61 Tahun 2025",
      "judul": "Pajak Pertambahan Nilai atas Penyerahan Hewan Khusus Tertentu Berupa Kuda serta Perlengkapan Pendukungnya yang Ditanggung Pemerintah Tahun Anggaran 2025",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 72,
      "mulai_menurut_jdih": "01 Sep 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-61-tahun-2025",
      "prioritas": null
    },
    {
      "id": "keputusan-bersama-m-02-um-09-01-tahun-2003-dan-294-kmk-03-2003",
      "nomor": "Keputusan Bersama M-02.UM.09.01 Tahun 2003 dan 294/KMK.03/2003",
      "judul": "Penitipan penanggung pajak yang disandera di rumah tahanan negara",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Tautan menuju dokumen yang merujuk aturan ini. Cocokkan naskah dan perubahannya sebelum digunakan.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 74,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK DJP 2025 · A.1",
      "url": "https://www.pajak.go.id/media/laporan-keuangan-djp-ta-2025-3eb78091",
      "prioritas": null
    },
    {
      "id": "kmk-370-kmk-03-2003",
      "nomor": "KMK 370/KMK.03/2003",
      "judul": "Fasilitas pembebasan PPN atas impor atau penyerahan barang dan jasa tertentu",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Tautan menuju dokumen yang merujuk aturan ini. Cocokkan naskah dan perubahannya sebelum digunakan.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 75,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK DJP 2025 · A.1",
      "url": "https://www.pajak.go.id/media/laporan-keuangan-djp-ta-2025-3eb78091",
      "prioritas": null
    },
    {
      "id": "kep-218-pj-2003",
      "nomor": "KEP-218/PJ/2003",
      "judul": "Pelaksanaan penyanderaan dan rehabilitasi nama baik penanggung pajak",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Tautan menuju dokumen yang merujuk aturan ini. Cocokkan naskah dan perubahannya sebelum digunakan.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 82,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK DJP 2025 · A.1",
      "url": "https://www.pajak.go.id/media/laporan-keuangan-djp-ta-2025-3eb78091",
      "prioritas": null
    },
    {
      "id": "kep-28-pj-2021",
      "nomor": "KEP-28/PJ/2021",
      "judul": "Organisasi dan awal operasional instansi vertikal DJP",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Konteks LK 2025",
      "catatan": "Cek KEP-146/PJ/2021 serta transisi organisasi menurut PMK 18 Tahun 2026.",
      "kata_kunci": [],
      "relasi": [],
      "lk_djp_2025_A1": 83,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "LK DJP 2025 · A.1",
      "url": "https://www.pajak.go.id/media/laporan-keuangan-djp-ta-2025-3eb78091",
      "prioritas": null
    },
    {
      "id": "pmk-72-tahun-2025",
      "nomor": "PMK 72 Tahun 2025",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 10 Tahun 2025 tentang Pajak Penghasilan Pasal 21 atas Penghasilan Tertentu yang Ditanggung Pemerintah dalam rangka Stimulus Ekonomi Tahun Anggaran 2025;",
      "topik": "Perpajakan DJP",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [
        "mengubah PMK 10 Tahun 2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "28 Okt 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-72-tahun-2025",
      "prioritas": null
    },
    {
      "id": "pmk-69-tahun-2024",
      "nomor": "PMK 69 Tahun 2024",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 130/PMK.010/2020 tentang Pemberian Fasilitas Pengurangan Pajak Penghasilan Badan",
      "topik": "Perpajakan DJP",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [
        "mengubah PMK 130/PMK.010/2020"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "09 Okt 2024",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-69-tahun-2024",
      "prioritas": null
    },
    {
      "id": "pmk-33-pmk-010-2021",
      "nomor": "PMK 33/PMK.010/2021",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 237 /PMK.010/2020 tentang Perlakuan Perpajakan, Kepabeanan, dan Cukai pada Kawasan Ekonomi Khusus",
      "topik": "Perpajakan DJP",
      "kelompok": "Konteks LK 2025",
      "catatan": "Rujukan untuk membaca LK DJP TA 2025. Cek masa fasilitas, jenis transaksi dan perubahan sebelum digunakan pada TA lain.",
      "kata_kunci": [],
      "relasi": [
        "mengubah PMK 237/PMK.010/2020"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "01 Apr 2021",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/33-pmk-010-2021",
      "prioritas": null
    },
    {
      "id": "pmk-231-pmk-05-2022",
      "nomor": "PMK 231/PMK.05/2022",
      "judul": "Kebijakan Akuntansi Pemerintah Pusat",
      "topik": "Akuntansi dan LK",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 100 Tahun 2025",
        "diubah oleh PMK 57 Tahun 2023"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/231-pmk-05-2022",
      "prioritas": null
    },
    {
      "id": "pmk-57-tahun-2023",
      "nomor": "PMK 57 Tahun 2023",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 231/PMK.05/2022 Tentang Kebijakan Akuntansi Pemerintah Pusat",
      "topik": "Akuntansi dan LK",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 100 Tahun 2025",
        "mengubah PMK 231/PMK.05/2022"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-57-tahun-2023",
      "prioritas": null
    },
    {
      "id": "pmk-22-pmk-05-2022",
      "nomor": "PMK 22/PMK.05/2022",
      "judul": "Kebijakan Akuntansi Pemerintah Pusat",
      "topik": "Akuntansi dan LK",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat. Lanjut ke PMK 100 Tahun 2025.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 231/PMK.05/2022",
        "diubah oleh PMK 85/PMK.05/2022"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/22-pmk-05-2022",
      "prioritas": null
    },
    {
      "id": "pmk-225-pmk-05-2019",
      "nomor": "PMK 225/PMK.05/2019",
      "judul": "Kebijakan Akuntansi Pemerintah Pusat",
      "topik": "Akuntansi dan LK",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat. Lanjut ke PMK 100 Tahun 2025.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 22/PMK.05/2022"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/225-pmk-05-2019",
      "prioritas": null
    },
    {
      "id": "pmk-234-pmk-05-2020",
      "nomor": "PMK 234/PMK.05/2020",
      "judul": "Kebijakan Akuntansi Pemerintah Pusat",
      "topik": "Akuntansi dan LK",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat. Lanjut ke PMK 100 Tahun 2025.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 22/PMK.05/2022"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/234-pmk-05-2020",
      "prioritas": null
    },
    {
      "id": "pmk-219-pmk-05-2013",
      "nomor": "PMK 219/PMK.05/2013",
      "judul": "Kebijakan Akuntansi Pemerintah Pusat",
      "topik": "Akuntansi dan LK",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat. Lanjut ke PMK 100 Tahun 2025.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 225/PMK.05/2019",
        "diubah oleh PMK 224/PMK.05/2016"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "31 Des 2013",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/219-pmk-05-2013",
      "prioritas": null
    },
    {
      "id": "pmk-177-pmk-05-2015",
      "nomor": "PMK 177/PMK.05/2015",
      "judul": "Pedoman Penyusunan dan Penyampaian Laporan Keuangan Kementerian Negara/Lembaga",
      "topik": "Akuntansi dan LK",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 232/PMK.05/2022",
        "diubah oleh PMK 222/PMK.05/2016"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/177-pmk-05-2015",
      "prioritas": null
    },
    {
      "id": "pmk-225-pmk-05-2016",
      "nomor": "PMK 225/PMK.05/2016",
      "judul": "Penerapan Standar Akuntansi Pemerintahan Berbasis Akrual pada Pemerintah Pusat",
      "topik": "Akuntansi dan LK",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 232/PMK.05/2022"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/225-pmk-05-2016",
      "prioritas": null
    },
    {
      "id": "pmk-222-pmk-05-2016",
      "nomor": "PMK 222/PMK.05/2016",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 177/PMK.05/2015 tentang Pedoman Penyusunan dan Penyampaian Laporan Keuangan Kementerian Negara/Lembaga",
      "topik": "Akuntansi dan LK",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 232/PMK.05/2022",
        "mengubah PMK 177/PMK.05/2015"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/222-pmk-05-2016",
      "prioritas": null
    },
    {
      "id": "pmk-104-pmk-05-2017",
      "nomor": "PMK 104/PMK.05/2017",
      "judul": "Pedoman Rekonsiliasi dalam Penyusunan Laporan Keuangan Lingkup Bendahara Umum Negara dan Kementerian Negara/Lembaga",
      "topik": "Akuntansi dan LK",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 217/PMK.05/2022"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/104-pmk-05-2017",
      "prioritas": null
    },
    {
      "id": "pmk-213-pmk-05-2013",
      "nomor": "PMK 213/PMK.05/2013",
      "judul": "Sistem Akuntansi dan Pelaporan Keuangan Pemerintah Pusat",
      "topik": "Akuntansi dan LK",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 217/PMK.05/2022",
        "diubah oleh PMK 215/PMK.05/2016"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/213-pmk-05-2013",
      "prioritas": null
    },
    {
      "id": "pmk-215-pmk-05-2016",
      "nomor": "PMK 215/PMK.05/2016",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 213/PMK.05/2013 tentang Sistem Akuntansi dan Pelaporan Keuangan Pemerintah Pusat",
      "topik": "Akuntansi dan LK",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 217/PMK.05/2022",
        "mengubah PMK 213/PMK.05/2013"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/215-pmk-05-2016",
      "prioritas": null
    },
    {
      "id": "pmk-215-pmk-05-2013",
      "nomor": "PMK 215/PMK.05/2013",
      "judul": "Jurnal Akuntansi Pemerintah pada Pemerintah Pusat",
      "topik": "Akuntansi dan LK",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 212/PMK.05/2019"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "31 Des 2013",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/215-pmk-05-2013",
      "prioritas": null
    },
    {
      "id": "pmk-271-pmk-05-2014",
      "nomor": "PMK 271/PMK.05/2014",
      "judul": "Sistem Akuntansi dan Pelaporan Keuangan Hibah",
      "topik": "Akuntansi dan LK",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 201/PMK.05/2021"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/271-pmk-05-2014",
      "prioritas": null
    },
    {
      "id": "pmk-85-pmk-05-2022",
      "nomor": "PMK 85/PMK.05/2022",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 22/PMK.05/2022 tentang Kebijakan Akuntansi Pemerintah Pusat",
      "topik": "Akuntansi dan LK",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat. Lanjut ke PMK 100 Tahun 2025.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 231/PMK.05/2022",
        "mengubah PMK 22/PMK.05/2022"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/85-pmk-05-2022",
      "prioritas": null
    },
    {
      "id": "pmk-224-pmk-05-2016",
      "nomor": "PMK 224/PMK.05/2016",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 219/PMK.05/2013 tentang Kebijakan Akuntansi Pemerintah Pusat",
      "topik": "Akuntansi dan LK",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat. Lanjut ke PMK 100 Tahun 2025.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 225/PMK.05/2019",
        "mengubah PMK 219/PMK.05/2013"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "30 Des 2016",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/224-pmk-05-2016",
      "prioritas": null
    },
    {
      "id": "pmk-1-pmk-06-2013",
      "nomor": "PMK 1/PMK.06/2013",
      "judul": "Penyusutan Barang Milik Negara Berupa Aset Tetap pada Entitas Pemerintah Pusat",
      "topik": "BMN dan persediaan",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 65/PMK.06/2017",
        "diubah oleh PMK 247/PMK.06/2014",
        "diubah oleh PMK 90/PMK.06/2014"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "02 Jan 2013",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/1-pmk-06-2013",
      "prioritas": null
    },
    {
      "id": "pmk-90-pmk-06-2014",
      "nomor": "PMK 90/PMK.06/2014",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 1/PMK.06/2013 tentang Penyusutan Barang Milik Negara Berupa Aset Tetap pada Entitas Pemerintah Pusat",
      "topik": "BMN dan persediaan",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 65/PMK.06/2017",
        "diubah oleh PMK 247/PMK.06/2014",
        "mengubah PMK 1/PMK.06/2013"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "16 Mei 2014",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/90-pmk-06-2014",
      "prioritas": null
    },
    {
      "id": "pmk-247-pmk-06-2014",
      "nomor": "PMK 247/PMK.06/2014",
      "judul": "Perubahan Kedua atas Peraturan Menteri Keuangan Nomor 1/PMK.06/2013 tentang Penyusutan Barang Milik Negara Berupa Aset Tetap pada Entitas Pemerintah Pusat",
      "topik": "BMN dan persediaan",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 65/PMK.06/2017",
        "mengubah PMK 90/PMK.06/2014",
        "mengubah PMK 1/PMK.06/2013"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "24 Des 2014",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/247-pmk-06-2014",
      "prioritas": null
    },
    {
      "id": "pmk-97-pmk-06-2019",
      "nomor": "PMK 97/PMK.06/2019",
      "judul": "Pengasuransian Barang Milik Negara",
      "topik": "BMN dan persediaan",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 43 Tahun 2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/97-pmk-06-2019",
      "prioritas": null
    },
    {
      "id": "pmk-173-pmk-06-2020",
      "nomor": "PMK 173/PMK.06/2020",
      "judul": "Penilaian oleh Penilai Pemerintah di Lingkungan Direktorat Jenderal Kekayaan Negara",
      "topik": "BMN dan persediaan",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 99 Tahun 2024"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/173-pmk-06-2020",
      "prioritas": null
    },
    {
      "id": "pp-58-tahun-2020",
      "nomor": "PP 58 Tahun 2020",
      "judul": "Pengelolaan Penerimaan Negara Bukan Pajak",
      "topik": "Kas dan penerimaan",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PP 44 Tahun 2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-58-tahun-2020",
      "prioritas": null
    },
    {
      "id": "pp-59-tahun-2020",
      "nomor": "PP 59 Tahun 2020",
      "judul": "Tata Cara Pengajuan dan Penyelesaian Keberatan, Keringanan dan Pengembalian Penerimaan Negara Bukan Pajak",
      "topik": "Kas dan penerimaan",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PP 44 Tahun 2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-59-tahun-2020",
      "prioritas": null
    },
    {
      "id": "pp-69-tahun-2020",
      "nomor": "PP 69 Tahun 2020",
      "judul": "Tata Cara Penetapan Tarif atas Jenis Penerimaan Negara Bukan Pajak",
      "topik": "Kas dan penerimaan",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PP 44 Tahun 2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pp-69-tahun-2020",
      "prioritas": null
    },
    {
      "id": "pmk-32-pmk-05-2014",
      "nomor": "PMK 32/PMK.05/2014",
      "judul": "Sistem Penerimaan Negara Secara Elektronik",
      "topik": "Kas dan penerimaan",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 225/PMK.05/2020",
        "diubah oleh PMK 202/PMK.05/2018",
        "diubah oleh PMK 115/PMK.05/2017"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/32-pmk-05-2014",
      "prioritas": null
    },
    {
      "id": "pmk-252-pmk-05-2014",
      "nomor": "PMK 252/PMK.05/2014",
      "judul": "Rekening Milik Kementerian Negara/Lembaga/Satuan Kerja",
      "topik": "Kas dan penerimaan",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat. Periksa juga PMK 183/PMK.05/2019.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 182/PMK.05/2017"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "30 Des 2014",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/252-pmk-05-2014",
      "prioritas": null
    },
    {
      "id": "pmk-202-pmk-05-2018",
      "nomor": "PMK 202/PMK.05/2018",
      "judul": "Perubahan Kedua atas Peraturan Menteri Keuangan Nomor 32/PMK.05/2014 tentang Sistem Penerimaan Negara Secara Elektronik",
      "topik": "Kas dan penerimaan",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 225/PMK.05/2020",
        "mengubah PMK 115/PMK.05/2017",
        "mengubah PMK 32/PMK.05/2014"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/202-pmk-05-2018",
      "prioritas": null
    },
    {
      "id": "pmk-115-pmk-05-2017",
      "nomor": "PMK 115/PMK.05/2017",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 32/PMK.05/2014 tentang Sistem Penerimaan Negara Secara Elektronik",
      "topik": "Kas dan penerimaan",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 225/PMK.05/2020",
        "diubah oleh PMK 202/PMK.05/2018",
        "mengubah PMK 32/PMK.05/2014"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/115-pmk-05-2017",
      "prioritas": null
    },
    {
      "id": "pmk-244-pmk-03-2015",
      "nomor": "PMK 244/PMK.03/2015",
      "judul": "Tata Cara Penghitungan dan Pengembalian Kelebihan Pembayaran Pajak",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 81 Tahun 2024"
      ],
      "lk_djp_2025_A1": 38,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/244-pmk-03-2015",
      "prioritas": null
    },
    {
      "id": "pmk-210-pmk-01-2017",
      "nomor": "PMK 210/PMK.01/2017",
      "judul": "Organisasi dan Tata Kerja Instansi Vertikal Direktorat Jenderal Pajak",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 18 Tahun 2026",
        "diubah oleh PMK 184/PMK.01/2020"
      ],
      "lk_djp_2025_A1": 42,
      "mulai_menurut_jdih": "29 Des 2017",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/210-pmk-01-2017",
      "prioritas": null
    },
    {
      "id": "pmk-153-pmk-010-2020",
      "nomor": "PMK 153/PMK.010/2020",
      "judul": "Pemberian Pengurangan Penghasilan Bruto Atas Kegiatan Penelitian Dan Pengembangan Tertentu Di Indonesia",
      "topik": "Konteks LK DJP 2025",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 81 Tahun 2024"
      ],
      "lk_djp_2025_A1": 50,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/153-pmk-010-2020",
      "prioritas": null
    },
    {
      "id": "pmk-43-pmk-03-2018",
      "nomor": "PMK 43/PMK.03/2018",
      "judul": "Kebijakan Akuntansi Penghapusbukuan Piutang Pajak Yang Telah Daluwarsa",
      "topik": "Perpajakan DJP",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat. Baca pula PER-25/PJ/2025 untuk perlakuan akuntansinya.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 117 Tahun 2024"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/43-pmk-03-2018",
      "prioritas": null
    },
    {
      "id": "pmk-68-pmk-03-2012",
      "nomor": "PMK 68/PMK.03/2012",
      "judul": "Tata Cara Penghapusan Piutang Pajak dan Penetapan Besarnya Penghapusan",
      "topik": "Perpajakan DJP",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat. Baca pula PER-25/PJ/2025 untuk perlakuan akuntansinya.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 117 Tahun 2024"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/68-pmk-03-2012",
      "prioritas": null
    },
    {
      "id": "pmk-184-pmk-01-2020",
      "nomor": "PMK 184/PMK.01/2020",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 210/PMK.01/2017 tentang Organisasi dan Tata Kerja Instansi Vertikal Direktorat Jenderal Pajak",
      "topik": "Perpajakan DJP",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 18 Tahun 2026",
        "mengubah PMK 210/PMK.01/2017"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "23 Nov 2020",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/184-pmk-01-2020",
      "prioritas": null
    },
    {
      "id": "per-21-pj-2017",
      "nomor": "PER-21/PJ/2017",
      "judul": "Akuntansi pendapatan dan beban pajak",
      "topik": "Perpajakan DJP",
      "kelompok": "Arsip",
      "catatan": "Tautan membuka ketentuan pengganti.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PER-25/PJ/2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Aturan pencabut · Pasal 6",
      "url": "https://stats.pajak.go.id/id/peraturan/j2lWVkodam-per-25-pj-2025",
      "prioritas": null
    },
    {
      "id": "per-13-pj-2018",
      "nomor": "PER-13/PJ/2018",
      "judul": "Akuntansi utang kelebihan pembayaran pendapatan pajak (UKPP)",
      "topik": "Perpajakan DJP",
      "kelompok": "Arsip",
      "catatan": "Tautan membuka ketentuan pengganti.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PER-25/PJ/2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Aturan pencabut · Pasal 6",
      "url": "https://stats.pajak.go.id/id/peraturan/j2lWVkodam-per-25-pj-2025",
      "prioritas": null
    },
    {
      "id": "per-01-pj-2020",
      "nomor": "PER-01/PJ/2020",
      "judul": "Penggolongan kualitas dan penyisihan piutang pajak",
      "topik": "Perpajakan DJP",
      "kelompok": "Arsip",
      "catatan": "Tautan membuka ketentuan pengganti.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PER-25/PJ/2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Aturan pencabut · Pasal 6",
      "url": "https://stats.pajak.go.id/id/peraturan/j2lWVkodam-per-25-pj-2025",
      "prioritas": null
    },
    {
      "id": "per-20-pj-2020",
      "nomor": "PER-20/PJ/2020",
      "judul": "Akuntansi piutang pajak",
      "topik": "Perpajakan DJP",
      "kelompok": "Arsip",
      "catatan": "Tautan membuka ketentuan pengganti.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PER-25/PJ/2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Aturan pencabut · Pasal 6",
      "url": "https://stats.pajak.go.id/id/peraturan/j2lWVkodam-per-25-pj-2025",
      "prioritas": null
    },
    {
      "id": "pmk-159-pmk-05-2018",
      "nomor": "PMK 159/PMK.05/2018",
      "judul": "Pelaksanaan Piloting Sistem Aplikasi Keuangan Tingkat Instansi",
      "topik": "SAKTI dan anggaran",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 171/PMK.05/2021",
        "diubah oleh PMK 203/PMK.05/2019"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/159-pmk-05-2018",
      "prioritas": null
    },
    {
      "id": "pmk-203-pmk-05-2019",
      "nomor": "PMK 203/PMK.05/2019",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 159/PMK.05/2018 tentang Pelaksanaan Piloting Sistem Aplikasi Keuangan Tingkat Instansi",
      "topik": "SAKTI dan anggaran",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 171/PMK.05/2021",
        "mengubah PMK 159/PMK.05/2018"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/203-pmk-05-2019",
      "prioritas": null
    },
    {
      "id": "pmk-210-pmk-05-2022",
      "nomor": "PMK 210/PMK.05/2022",
      "judul": "Tata Cara Pembayaran dalam rangka Pelaksanaan Anggaran Pendapatan dan Belanja Negara",
      "topik": "SAKTI dan anggaran",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 62 Tahun 2023"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/210-pmk-05-2022",
      "prioritas": null
    },
    {
      "id": "pmk-190-pmk-05-2012",
      "nomor": "PMK 190/PMK.05/2012",
      "judul": "Tata Cara Pembayaran dalam Rangka Pelaksanaan Anggaran Pendapatan dan Belanja Negara",
      "topik": "SAKTI dan anggaran",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat. Lanjut ke PMK 62 Tahun 2023 beserta perubahannya.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 210/PMK.05/2022",
        "dicabut sebagian oleh PMK 110/PMK.05/2021",
        "diubah oleh PMK 178/PMK.05/2018",
        "dicabut sebagian oleh PMK 145/PMK.05/2017"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/190-pmk-05-2012",
      "prioritas": null
    },
    {
      "id": "pmk-178-pmk-05-2018",
      "nomor": "PMK 178/PMK.05/2018",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 190/PMK.05/2012 tentang Tata Cara Pembayaran dalam Rangka Pelaksanaan Anggaran Pendapatan dan Belanja Negara",
      "topik": "SAKTI dan anggaran",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat. Lanjut ke PMK 62 Tahun 2023 beserta perubahannya.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 210/PMK.05/2022",
        "dicabut sebagian oleh PMK 110/PMK.05/2021",
        "mengubah PMK 190/PMK.05/2012"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/178-pmk-05-2018",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-05",
      "nomor": "Buletin Teknis 05",
      "judul": "Penyusutan",
      "topik": "Standar akuntansi",
      "kelompok": "Arsip",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "SAP"
      ],
      "relasi": [
        "diganti Buletin Teknis 18"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-06",
      "nomor": "Buletin Teknis 06",
      "judul": "Piutang",
      "topik": "Standar akuntansi",
      "kelompok": "Arsip",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "SAP"
      ],
      "relasi": [
        "diganti Buletin Teknis 16"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-08",
      "nomor": "Buletin Teknis 08",
      "judul": "Utang",
      "topik": "Standar akuntansi",
      "kelompok": "Arsip",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "SAP"
      ],
      "relasi": [
        "diganti Buletin Teknis 22"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-09",
      "nomor": "Buletin Teknis 09",
      "judul": "Aset tetap",
      "topik": "Standar akuntansi",
      "kelompok": "Arsip",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "SAP"
      ],
      "relasi": [
        "diganti Buletin Teknis 15"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "buletin-teknis-11",
      "nomor": "Buletin Teknis 11",
      "judul": "Aset tak berwujud",
      "topik": "Standar akuntansi",
      "kelompok": "Arsip",
      "catatan": "Pilih nomor buletin pada laman KSAP. Periksa kesesuaiannya dengan PSAP periode pelaporan.",
      "kata_kunci": [
        "Bultek",
        "KSAP",
        "SAP"
      ],
      "relasi": [
        "diganti Buletin Teknis 17"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "Indeks KSAP",
      "url": "https://www.ksap.org/sap/buletin-teknis-sap/",
      "prioritas": null
    },
    {
      "id": "pmk-109-tahun-2023",
      "nomor": "PMK 109 Tahun 2023",
      "judul": "Mekanisme Pelaksanaan Anggaran atas Pekerjaan yang Belum Diselesaikan pada Akhir Tahun Anggaran",
      "topik": "Tahun anggaran",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat. Lanjut ke PMK 87 Tahun 2026.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 84 Tahun 2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": null,
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-109-tahun-2023",
      "prioritas": null
    },
    {
      "id": "pmk-84-tahun-2025",
      "nomor": "PMK 84 Tahun 2025",
      "judul": "Mekanisme Pelaksanaan Anggaran atas Pekerjaan yang Belum Diselesaikan pada Akhir Tahun Anggaran melalui Rekening Penampungan",
      "topik": "Tahun anggaran",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 87 Tahun 2026",
        "diubah oleh PMK 116 Tahun 2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "26 Nov 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-84-tahun-2025",
      "prioritas": null
    },
    {
      "id": "pmk-116-tahun-2025",
      "nomor": "PMK 116 Tahun 2025",
      "judul": "Perubahan atas Peraturan Menteri Keuangan Nomor 84 Tahun 2025 tentang Mekanisme Pelaksanaan Anggaran atas Pekerjaan yang Belum Diselesaikan pada Akhir Tahun Anggaran melalui Rekening Penampungan",
      "topik": "Tahun anggaran",
      "kelompok": "Arsip",
      "catatan": "Gunakan hanya untuk penelusuran riwayat.",
      "kata_kunci": [],
      "relasi": [
        "dicabut oleh PMK 87 Tahun 2026",
        "mengubah PMK 84 Tahun 2025"
      ],
      "lk_djp_2025_A1": null,
      "mulai_menurut_jdih": "30 Des 2025",
      "jenis_sumber": "JDIH Kemenkeu",
      "url": "https://jdih.kemenkeu.go.id/dok/pmk-116-tahun-2025",
      "prioritas": null
    }
  ]
};
