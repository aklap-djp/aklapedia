/* Materi Aklap Journal: salinan Aklap_Journal_Data.json versi 1.0, tanpa perubahan isi. `catatan_rujukan` berasal dari berkas .md pasangannya. */
window.AK_JURNAL = {
 "versi": "1.0",
 "judul": "Aklap Journal",
 "subjudul": "Perlu jurnal atau cukup konfirmasi? Cari akun atau ceritakan gejalanya.",
 "status": "Draf edukasi • 22 Desember 2026 • Data simulasi",
 "catatan": "Gunakan contoh untuk memahami alur. Sebelum merekam, periksa bukti, akun aktif, ketentuan periode pelaporan, kewenangan, serta jurnal yang sudah terbentuk. Tinjau bersama Aklap sebelum tayang. Judul menu dapat berubah sesuai versi SAKTI.",
 "alur": [
  {
   "tahap": "Mulai dari temuan",
   "isi": "Buka hasil telaah dan lihat permintaan pada kolom keterangan. Jika diminta konfirmasi, jelaskan objek, penyebab, nilai dan buktinya. Jika diminta tindak lanjut, tentukan apa yang salah. Konfirmasi dapat berlanjut menjadi koreksi setelah buktinya diperiksa."
  },
  {
   "tahap": "Samakan data",
   "isi": "Buka SAKTI sesuai kewenangan. Samakan satker, periode, buku, waktu penarikan dan status posting. Telusuri Neraca Percobaan Akrual ke Buku Besar Akrual, daftar jurnal dan dokumen sumber. Gunakan buku kas saat menelusuri LRA. Bedakan saldo posisi akhir dari mutasi suatu periode."
  },
  {
   "tahap": "Pilih jalur",
   "isi": "Bila rincian barang keliru, telusuri Persediaan atau Aset Tetap. Bila dokumen pembayaran atau setoran salah, selesaikan melalui pengelola dokumen dan KPPN sesuai kasus. Periksa jurnal otomatis setelah perbaikan. Jika yang tersisa hanya kesalahan akrual, tentukan mekanisme GLP yang tepat."
  },
  {
   "tahap": "Periksa menu khusus",
   "isi": "Pada Akuntansi dan Pelaporan (GLP) → Proses, periksa Jurnal Penyesuaian Khusus. Gunakan kategori khusus yang sesuai bila tersedia. Untuk pembalikan, cari transaksi asal dan hasil pembalikan sistem dahulu. Hindari perekaman ganda melalui dua menu."
  },
  {
   "tahap": "Rekam jika memang perlu",
   "isi": "Siapkan memo berikut dasar nominal, tanggal, nomor, rincian akun dan otorisasi. Jika jurnal manual akrual diperlukan, operator GLP membuka Proses → Jurnal Manual → pilih periode → Rekam → Tambah Akun. Isi identitas dokumen, tanggal transaksi, deskripsi, buku Akrual dan segmen akun sesuai bukti. Pilih posisi debit atau kredit, isi nilai, Simpan Akun. Ulangi untuk pasangan, periksa keseimbangan, lalu Simpan."
  },
  {
   "tahap": "Periksa hasil",
   "isi": "Cek status di Proses → Validasi dan Posting Jurnal dan Monitoring Jurnal. Tuntaskan validasi dan posting sesuai kewenangan bila belum diproses sistem. Bandingkan buku besar, laporan terdampak dan rincian modul. Catat status pada tanggal pengujian dan pantau hasil MyIntress setelah pembaruan data."
  },
  {
   "tahap": "Jika belum cocok",
   "isi": "Berhenti bila periode terkunci, dokumen tidak lengkap, objek tidak jelas, atau ada koreksi tahun sebelumnya. Kirim kronologi dan rincian yang relevan melalui jalur internal berwenang. Gunakan Aklap Care untuk menentukan langkah berikut. Jangan mengubah periode sembarangan."
  }
 ],
 "glosarium": {
  "JM": "Jurnal manual",
  "GLP": "General Ledger dan Pelaporan, modul Akuntansi dan Pelaporan di SAKTI",
  "LO": "Laporan Operasional",
  "LRA": "Laporan Realisasi Anggaran",
  "CaLK": "Catatan atas Laporan Keuangan",
  "BDDM": "Belanja dibayar di muka",
  "BYMHD": "Belanja yang masih harus dibayar",
  "PDDM": "Pendapatan diterima di muka",
  "BMN": "Barang Milik Negara",
  "NUP": "Nomor urut pendaftaran",
  "KDP": "Konstruksi dalam pengerjaan",
  "SPM": "Surat Perintah Membayar",
  "SP2D": "Surat Perintah Pencairan Dana",
  "BAST": "Berita Acara Serah Terima",
  "BA": "Berita acara",
  "NTPN": "Nomor Transaksi Penerimaan Negara",
  "BPN": "Bukti Penerimaan Negara",
  "PNBP": "Penerimaan Negara Bukan Pajak",
  "TDK": "Transaksi dalam konfirmasi",
  "KPPN": "Kantor Pelayanan Perbendaharaan Negara"
 },
 "nama_akun": {
  "593111": "Beban Persediaan Konsumsi",
  "593114": "Beban Persediaan Suku Cadang",
  "593121": "Beban Persediaan Pita Cukai, Meterai dan Leges",
  "593128": "Beban Barang Persediaan Lainnya untuk Dijual/Diserahkan kepada Masyarakat",
  "593131": "Beban Persediaan Bahan Baku",
  "593141": "Beban Persediaan untuk Tujuan Strategis/Berjaga-jaga",
  "593311": "Beban Penyesuaian Nilai Persediaan",
  "521111": "Beban Keperluan Perkantoran",
  "522111": "Beban Langganan Listrik",
  "522112": "Beban Langganan Telepon",
  "522113": "Beban Langganan Air",
  "522141": "Beban Sewa",
  "114112": "Belanja Barang Dibayar di Muka",
  "212112": "Belanja Barang yang Masih Harus Dibayar",
  "219211": "Pendapatan Sewa Diterima di Muka",
  "425131": "Pendapatan Sewa Tanah, Gedung, dan Bangunan",
  "425151": "Pendapatan Penggunaan Sarana dan Prasarana Sesuai dengan Tusi",
  "521252": "Beban Peralatan dan Mesin Ekstrakomptabel",
  "595112": "Beban Aset Ekstrakomptabel Peralatan dan Mesin",
  "491429": "Pendapatan Perolehan Aset Lainnya",
  "523111": "Beban Pemeliharaan Gedung dan Bangunan",
  "114211": "Uang Muka Belanja Pegawai",
  "115212": "Piutang Lainnya",
  "313121": "Diterima dari Entitas Lain",
  "425991": "Penerimaan Kembali Persekot/Uang Muka Gaji"
 },
 "kasus": [
  {
   "id": "AJ-01",
   "kategori": "Persediaan",
   "judul": "Bahan baku muncul di Neraca. Barangnya apa saja?",
   "jalur": "Modul Persediaan • Operator dan approver Persediaan, dibantu GLP",
   "kata_kunci": [
    "117131",
    "117111",
    "bahan baku",
    "barang konsumsi",
    "layer",
    "reklas keluar",
    "reklas masuk"
   ],
   "jawaban": "Cocokkan saldo 117131 dengan rincian barang yang tersisa. Bila ternyata barang konsumsi, perbaiki kode barang di Modul Persediaan.",
   "simulasi": "Neraca menunjukkan Rp4.800.000. Kartu persediaan menunjukkan 12 kotak kertas @Rp100.000 dan 18 kotak toner @Rp200.000. Hasil pemeriksaan menyatakan keduanya termasuk barang konsumsi dan masih ada di gudang.",
   "langkah": [
    "Samakan periode, gudang dan tanggal laporan. Tarik rincian persediaan per kode barang dan kartu masing-masing barang. Cocokkan kuantitas × harga tiap lapisan perolehan dengan total 117131.",
    "Periksa fisik, spesifikasi dan dasar reklasifikasi dari pengelola barang. Pisahkan bagian yang sudah dipakai untuk AJ-02.",
    "Di Persediaan → Transaksi Keluar → Reklasifikasi Keluar, pilih kode dan lapisan perolehan yang keliru. Tuntaskan validasi dan persetujuan.",
    "Di bulan yang sama, buka Transaksi Masuk → Reklasifikasi Masuk → Rekam. Pilih transaksi keluar yang disetujui dan kode barang yang benar. Selesaikan persetujuan. Periksa jurnal otomatis."
   ],
   "jurnal": [],
   "hasil": "117131 turun Rp4.800.000 dan 117111 naik Rp4.800.000. Kuantitas per barang dan total nilai persediaan tetap. Kedua sisi reklasifikasi muncul.",
   "perhatian": "Jika jumlah tidak cocok, periksa transaksi yang belum disetujui dan beda tanggal data. Jangan membuat jurnal GLP untuk memaksa kartu barang cocok.",
   "bukti": "Kartu barang, rincian per lapisan, dasar reklasifikasi, transaksi keluar dan masuk, Neraca Percobaan Akrual.",
   "rujukan": [
    "TDL",
    "BMN"
   ]
  },
  {
   "id": "AJ-02",
   "kategori": "Persediaan",
   "judul": "Barang sudah dipakai. Berapa beban bahan baku yang harus dipindah?",
   "jalur": "GLP • Koreksi antar beban setelah cek Persediaan",
   "kata_kunci": [
    "593131",
    "593111",
    "117131",
    "ATK",
    "konsumsi",
    "salah kode",
    "bahan baku"
   ],
   "jawaban": "Pindahkan bagian beban yang sudah terjadi dan masih salah klasifikasi. Sisa barang di gudang diperbaiki lewat AJ-01.",
   "simulasi": "Dari pembelian Rp5.000.000, persediaan senilai Rp3.000.000 masih ada. Pemakaian Rp2.000.000 salah masuk 593131. Koreksi otomatis sudah memindahkan Rp600.000 ke 593111. Sisa salah klasifikasi Rp1.400.000.",
   "langkah": [
    "Telusuri pemakaian dari kartu barang ke Buku Besar Akrual 593131 dan 593111.",
    "Cocokkan identitas barang, jurnal otomatis, jurnal manual terdahulu dan pembaliknya. Pastikan sisa masih berupa beban debit.",
    "Jika objeknya benar barang konsumsi dan masih ada salah saji, buat memo untuk sisa beban lalu ikuti alur GLP."
   ],
   "jurnal": [
    {
     "tahap": "Sisa salah klasifikasi",
     "buku": "Akrual",
     "debit": "593111",
     "kredit": "593131",
     "rupiah": 1400000
    }
   ],
   "hasil": "Beban konsumsi bertambah Rp1.400.000 dan beban bahan baku berkurang sama besar. Total beban LO tetap. Jurnal ini tidak mengubah stok.",
   "perhatian": "Jika saldo 593131 sudah kredit, hentikan simulasi dan buka AJ-04. Jika seluruh beban sudah benar, tambahan jurnal Rp0.",
   "bukti": "Kartu pemakaian, rincian barang, jurnal otomatis, memo dan buku besar dua akun.",
   "rujukan": [
    "BB",
    "GLP",
    "TDL"
   ]
  },
  {
   "id": "AJ-03",
   "kategori": "Persediaan",
   "judul": "Suku cadang, meterai, atau barang strategis muncul sebagai beban. Selalu pindah ke konsumsi?",
   "jalur": "Konfirmasi objek → GLP bila sisa salah klasifikasi terbukti",
   "kata_kunci": [
    "593114",
    "593121",
    "593128",
    "593141",
    "593111",
    "117121",
    "meterai",
    "materai",
    "leges",
    "suku cadang",
    "strategis"
   ],
   "jawaban": "Tentukan barang yang benar-benar dipakai. Pilih satu pasangan sesuai akun asal apabila bukti menunjukkan pemakaian barang konsumsi biasa.",
   "simulasi": "Empat alternatif terpisah di bawah memakai Rp300.000 per contoh. Misalnya, kertas kantor yang telah dipakai salah terpetakan sebagai suku cadang. Hanya alternatif pertama yang relevan.",
   "langkah": [
    "Cari dokumen pengeluaran barang, spesifikasi, pengguna dan tujuan pemakaian.",
    "Periksa kode barang dan bagian yang masih ada di Neraca. Bedakan stok 117121 dengan beban 593121. Jika status persediaan khusus unit belum jelas, minta konfirmasi pengelola.",
    "Telusuri sisa debit pada akun sumber setelah semua koreksi. Gunakan hanya baris yang sesuai jika klasifikasi tujuan benar 593111."
   ],
   "jurnal": [
    {
     "tahap": "Alternatif A • suku cadang",
     "buku": "Akrual",
     "debit": "593111",
     "kredit": "593114",
     "rupiah": 300000
    },
    {
     "tahap": "Alternatif B • pita cukai, meterai dan leges",
     "buku": "Akrual",
     "debit": "593111",
     "kredit": "593121",
     "rupiah": 300000
    },
    {
     "tahap": "Alternatif C • barang untuk diserahkan",
     "buku": "Akrual",
     "debit": "593111",
     "kredit": "593128",
     "rupiah": 300000
    },
    {
     "tahap": "Alternatif D • barang strategis",
     "buku": "Akrual",
     "debit": "593111",
     "kredit": "593141",
     "rupiah": 300000
    }
   ],
   "hasil": "Beban berpindah sebesar bagian yang terbukti salah. Total beban tetap. Untuk contoh kertas, perubahan hanya Rp300.000.",
   "perhatian": "Jangan jumlahkan keempat alternatif. Pemakaian suku cadang yang memang sesuai klasifikasinya cukup dijelaskan. Rujukan BB menggambarkan mekanisme koreksi antar beban, bukan keempat objek ini.",
   "bukti": "Bukti pemakaian, klasifikasi barang dan pemetaan akun, buku besar, memo bila ada.",
   "rujukan": [
    "GLP",
    "BB",
    "TDL"
   ]
  },
  {
   "id": "AJ-04",
   "kategori": "Persediaan",
   "judul": "Mengapa 593131 justru bersaldo kredit?",
   "jalur": "Telusuri dahulu • GLP dan Persediaan",
   "kata_kunci": [
    "593131",
    "593111",
    "bahan baku",
    "saldo tidak normal",
    "minus",
    "kredit",
    "dobel"
   ],
   "jawaban": "Cari transaksi yang mengurangi beban melebihi nilai asal. Mengkredit 593131 sekali lagi justru memperbesar saldo kredit.",
   "simulasi": "Beban awal debit Rp800.000. Satu koreksi otomatis dan satu manual masing-masing mengkredit Rp800.000 untuk pemakaian yang sama. Saldo akhirnya kredit Rp800.000.",
   "langkah": [
    "Baca kolom debit dan kredit pada buku besar, bukan hanya tanda kurung di ekspor.",
    "Cocokkan referensi pemakaian, kode barang, periode, pasangan akun dan nomor jurnal.",
    "Jika bukti memastikan jurnal manual adalah duplikat, tindak lanjuti hanya duplikat melalui mekanisme koreksi yang diizinkan. Jika pembentuknya modul barang, libatkan pengelolanya."
   ],
   "jurnal": [],
   "hasil": "Dalam simulasi, 593131 untuk objek ini menjadi nol dan 593111 memuat satu kali Rp800.000. Total akun satker masih dapat berisi transaksi sah lainnya.",
   "perhatian": "Jangan menghapus satu baris debit atau kredit sendiri. Jaga jejak persetujuan dan periksa status periode sebelum mengoreksi.",
   "bukti": "Buku besar, referensi pemakaian, dua jurnal yang diduga ganda dan bukti koreksi.",
   "rujukan": [
    "TDL",
    "GLP"
   ]
  },
  {
   "id": "AJ-05",
   "kategori": "Persediaan",
   "judul": "Koreksi jumlah memunculkan 593311. Apakah perlu jurnal lanjutan?",
   "jalur": "Persediaan → GLP bersyarat",
   "kata_kunci": [
    "593311",
    "521111",
    "koreksi jumlah",
    "penyesuaian nilai",
    "391113"
   ],
   "jawaban": "Bedakan pengurangan akibat kesalahan pendetailan dari penyesuaian nilai yang benar. Cari beban yang seharusnya muncul.",
   "simulasi": "Transaksi tahun berjalan Rp750.000 terbukti merupakan beban keperluan perkantoran 521111. Barang sempat didetailkan sebagai persediaan. Sesudah koreksi yang sah, tersisa debit 593311 Rp750.000 dan 521111 belum terbentuk.",
   "langkah": [
    "Cocokkan transaksi perolehan, koreksi kuantitas serta nilai dan jurnal otomatisnya.",
    "Pastikan persediaan dan dokumen belanja sudah sesuai. Telusuri apakah beban seharusnya telah dibentuk oleh transaksi lain.",
    "Bila kondisi simulasi terpenuhi dan memo disetujui, pindahkan hanya beban yang masih salah."
   ],
   "jurnal": [
    {
     "tahap": "Koreksi beban setelah pembetulan persediaan",
     "buku": "Akrual",
     "debit": "521111",
     "kredit": "593311",
     "rupiah": 750000
    }
   ],
   "hasil": "521111 memuat Rp750.000 satu kali. Dampak 593311 untuk transaksi ini selesai dan jumlah barang sesuai kondisi sebenarnya.",
   "perhatian": "Jangan menerapkan pasangan ini pada selisih opname yang sah, koreksi tahun lalu, atau transaksi yang membentuk 391113. Tinjau asal koreksi dan periodenya.",
   "bukti": "BA koreksi, rincian kuantitas dan nilai, transaksi perolehan, buku besar sebelum dan sesudah.",
   "rujukan": [
    "BMN",
    "AKR",
    "GLP"
   ]
  },
  {
   "id": "AJ-06",
   "kategori": "Akrual dan jurnal balik",
   "judul": "Tagihan Desember dibayar Januari. Kapan bebannya dicatat?",
   "jalur": "GLP • Cek Jurnal Penyesuaian Khusus dan jurnal dari modul sumber",
   "kata_kunci": [
    "212112",
    "522111",
    "522112",
    "522113",
    "BYMHD",
    "listrik",
    "air",
    "telepon",
    "utang",
    "jurnal balik"
   ],
   "jawaban": "Jika jasa sudah diterima per tanggal pelaporan dan belum dibayar, hitung kewajiban yang belum tercatat. Periksa dulu apakah jurnal dari dokumen lain sudah mengakui beban atau utang.",
   "simulasi": "Tagihan Desember terdiri dari listrik Rp2.400.000, telepon Rp350.000 dan air Rp250.000. Ketiganya belum dibayar dan belum tercatat. Jumlah Rp3.000.000.",
   "langkah": [
    "Pisahkan periode pemakaian dari tanggal tagihan. Rekonsiliasikan dengan tagihan dan bukti layanan.",
    "Periksa jurnal modul sumber, termasuk kewajiban yang telah terbentuk dari BAST atau resume tagihan. Keluarkan komponen yang sudah diakui.",
    "Rekam bagian yang belum diakui. Awal periode berikutnya, telusuri pembalikan atas penyesuaian ini sebelum memproses kembali beban. Cocokkan dengan pembayaran aktual."
   ],
   "jurnal": [
    {
     "tahap": "31 Des • listrik",
     "buku": "Akrual",
     "debit": "522111",
     "kredit": "212112",
     "rupiah": 2400000
    },
    {
     "tahap": "31 Des • telepon",
     "buku": "Akrual",
     "debit": "522112",
     "kredit": "212112",
     "rupiah": 350000
    },
    {
     "tahap": "31 Des • air",
     "buku": "Akrual",
     "debit": "522113",
     "kredit": "212112",
     "rupiah": 250000
    },
    {
     "tahap": "Awal periode berikut • balik listrik",
     "buku": "Akrual",
     "debit": "212112",
     "kredit": "522111",
     "rupiah": 2400000
    },
    {
     "tahap": "Awal periode berikut • balik telepon",
     "buku": "Akrual",
     "debit": "212112",
     "kredit": "522112",
     "rupiah": 350000
    },
    {
     "tahap": "Awal periode berikut • balik air",
     "buku": "Akrual",
     "debit": "212112",
     "kredit": "522113",
     "rupiah": 250000
    }
   ],
   "hasil": "Per 31 Desember, beban dan kewajiban masing-masing bertambah Rp3.000.000. Periksa periode berikutnya secara terpisah agar pembayaran tidak menggandakan beban.",
   "perhatian": "Pembalikan bukan bukti pelunasan. Jangan membalik lagi jika jurnal balik sudah terbentuk. Jika hanya air belum tercatat, pilih hanya air.",
   "bukti": "Tagihan per periode, daftar kewajiban, catatan jurnal sumber, memo dan bukti pembayaran berikutnya.",
   "rujukan": [
    "SAI",
    "UTIL",
    "RES"
   ]
  },
  {
   "id": "AJ-07",
   "kategori": "Akrual dan jurnal balik",
   "judul": "Angka neto GLP 212112 berbeda dari saldo awal. Salah jurnal balik?",
   "jalur": "Telusuri dahulu • GLP dan pengelola tagihan",
   "kata_kunci": [
    "212112",
    "neto GLP",
    "mutasi",
    "provisi meterai",
    "jurnal balik",
    "audited",
    "selisih"
   ],
   "jawaban": "Pisahkan mutasi jurnal manual dari saldo akhir Neraca. Susun perhitungan untuk setiap tagihan dengan satu konvensi tanda.",
   "simulasi": "Awal kredit Rp10 juta. Pembalikan benar sebesar debit Rp10 juta. Ada provisi baru kredit Rp4 juta. Neto jurnal manual = debit Rp6 juta, sedangkan saldo akhir = kredit Rp4 juta jika tidak ada mutasi lain.",
   "langkah": [
    "Ambil saldo awal per dokumen dan cocokkan dengan LK audited. Pisahkan jurnal balik, jurnal baru, koreksi dan mutasi selain GLP manual.",
    "Untuk kertas kerja ini gunakan kredit positif. Neto JM = kredit JM − debit JM. Saldo akhir = awal + neto JM + kredit lainnya − debit lainnya. Jangan hitung jurnal balik dua kali.",
    "Telusuri periode jasa dan status pembayaran provisi atau tagihan baru. Jika kewajiban masih ada dan benar, cukup jelaskan. Jika sudah selesai, periksa jurnal balik dan pembayaran sebelum koreksi."
   ],
   "jurnal": [],
   "hasil": "Kertas kerja menjelaskan selisih antara neto JM minus Rp6 juta dan saldo akhir kredit Rp4 juta. Rincian kewajiban cocok dengan Neraca.",
   "perhatian": "Kolom neto JM pada contoh ini tidak mewakili seluruh buku besar. Jangan menambah jurnal Rp4 juta untuk menyamakan pembalikan lama dengan mutasi neto.",
   "bukti": "Saldo awal, daftar jurnal GLP, Buku Besar Akrual lengkap, kontrak atau tagihan dan status pembayaran.",
   "rujukan": [
    "SAI",
    "UTIL"
   ]
  },
  {
   "id": "AJ-08",
   "kategori": "Akrual dan jurnal balik",
   "judul": "Sewa sudah diterima, tetapi haknya baru timbul bulan depan",
   "jalur": "GLP • Penyesuaian pendapatan diterima di muka",
   "kata_kunci": [
    "219211",
    "425151",
    "425131",
    "PDDM",
    "rumah dinas",
    "rumah negara",
    "sewa",
    "potongan gaji"
   ],
   "jawaban": "Identifikasi objek sewa dan masa hak. Tangguhkan hanya porsi pendapatan yang sudah dibukukan tetapi belum menjadi hak pada tanggal laporan.",
   "simulasi": "Pada 30 Juni, penerimaan untuk penggunaan rumah dinas bulan Juli Rp900.000 sudah tercatat sebagai pendapatan akrual 425151. Seluruh manfaat untuk Juli. Belum ada penyesuaian.",
   "langkah": [
    "Periksa potongan gaji, bukti penerimaan dan periode hunian. Untuk rumah dinas/negara periksa pemutakhiran penggunaan 425151. Telusuri terpisah apabila sumber masih memakai 425131.",
    "Cocokkan pendapatan pada buku kas dan akrual. Pastikan tidak ada penangguhan atas objek dan bulan yang sama.",
    "Akui kewajiban atas porsi Juli. Periksa pelepasan kewajiban saat hak timbul dan jangan ulangi pembalikan yang sudah tercatat."
   ],
   "jurnal": [
    {
     "tahap": "30 Juni • bagian belum menjadi hak",
     "buku": "Akrual",
     "debit": "425151",
     "kredit": "219211",
     "rupiah": 900000
    },
    {
     "tahap": "Juli • seluruhnya sudah menjadi hak",
     "buku": "Akrual",
     "debit": "219211",
     "kredit": "425151",
     "rupiah": 900000
    }
   ],
   "hasil": "Per 30 Juni, 219211 bertambah kredit Rp900.000. Setelah hak Juli timbul, saldo objek ini nol dan pendapatan diakui satu kali.",
   "perhatian": "Penerimaan pada bulan manfaat yang sama tidak otomatis memerlukan 219211. Jangan menggunakan 425151 untuk semua jenis sewa. Koreksi kesalahan dokumen penerimaan melalui jalur sumber.",
   "bukti": "SPM gaji atau bukti penerimaan, perjanjian atau penetapan sewa, masa hunian, rincian buku kas dan akrual.",
   "rujukan": [
    "SEWA",
    "SAI"
   ]
  },
  {
   "id": "AJ-09",
   "kategori": "Akrual dan jurnal balik",
   "judul": "Saldo 219211 malah dua kali lipat setelah jurnal balik",
   "jalur": "GLP • Telusuri salah arah dan hitung koreksi",
   "kata_kunci": [
    "219211",
    "425131",
    "jurnal balik",
    "salah arah",
    "dobel",
    "sewa tanah",
    "saldo akhir"
   ],
   "jawaban": "Bandingkan saldo akhir setelah pembalikan dengan kewajiban yang benar-benar masih ada. Bedakan membatalkan jurnal yang keliru dari mencatat pembalikan yang seharusnya.",
   "simulasi": "Contoh khusus sewa tanah dengan 425131 yang telah diverifikasi. Awal kredit 219211 Rp2 juta. Seluruh hak sudah timbul. Operator mengkredit 219211 lagi Rp2 juta. Akhir kredit Rp4 juta, target nol. Tidak ada transaksi baru.",
   "langkah": [
    "Temukan jurnal penyesuaian dan pembalikan di buku besar. Pastikan objek dan akun lawan sama serta seluruh masa hak telah berjalan.",
    "Periksa apakah sistem telah membatalkan entri salah. Jika belum, selesaikan entri salah sesuai prosedur koreksi dan otorisasi.",
    "Hitung ulang saldo setelah setiap tindakan. Pastikan pembalikan yang benar tercatat satu kali."
   ],
   "jurnal": [
    {
     "tahap": "Dampak pembatalan entri salah jika belum dikoreksi",
     "buku": "Akrual",
     "debit": "219211",
     "kredit": "425131",
     "rupiah": 2000000
    },
    {
     "tahap": "Dampak pembalikan yang seharusnya jika belum ada",
     "buku": "Akrual",
     "debit": "219211",
     "kredit": "425131",
     "rupiah": 2000000
    }
   ],
   "hasil": "Dampak bersih yang dibutuhkan sejak kondisi salah adalah debit 219211 Rp4 juta. Sesudah entri salah dibatalkan, sisa kebutuhan hanya Rp2 juta. Setelah kedua dampak tercatat, sisa nol.",
   "perhatian": "Dua baris menunjukkan dampak akuntansi. Jangan merekam keduanya lagi jika sistem sudah membalik atau membatalkan jurnal. Contoh ini tidak berlaku langsung untuk rumah dinas.",
   "bukti": "Memo awal, referensi entri salah, bukti pembatalan, periode sewa dan buku besar sesudah pemrosesan.",
   "rujukan": [
    "SAI",
    "SEWA",
    "GLP"
   ]
  },
  {
   "id": "AJ-10",
   "kategori": "Akrual dan jurnal balik",
   "judul": "Saldo awal 219211 sudah dibalik, mengapa masih ada saldo?",
   "jalur": "Konfirmasi • GLP dan pengelola penerimaan",
   "kata_kunci": [
    "219211",
    "saldo baru",
    "audited",
    "jurnal Juni",
    "pendapatan diterima di muka",
    "jurnal balik"
   ],
   "jawaban": "Pisahkan kewajiban atas kontrak lama dan pendapatan yang baru diterima di muka. Saldo akhir setelah jurnal balik dapat berasal dari objek lain.",
   "simulasi": "Saldo awal kredit Rp12 juta sudah dibalik penuh. Penerimaan baru ditangguhkan Rp8 juta. Pada tanggal telaah, seluruh Rp8 juta masih menjadi hak periode depan.",
   "langkah": [
    "Cocokkan saldo awal dengan debit pembalik per kontrak.",
    "Lacak kredit baru ke masa manfaat, jurnal berikutnya dan dasar penghitungannya. Pisahkan porsi yang telah menjadi hak.",
    "Bandingkan kewajiban per objek dengan saldo akhir 219211. Jika periode manfaat belum diketahui, minta konfirmasi dan jangan menetapkan nominal koreksi."
   ],
   "jurnal": [],
   "hasil": "Saldo akhir kredit Rp8 juta dapat dijelaskan tanpa jurnal tambahan. Jika hanya Rp3 juta masih belum menjadi hak, cek apakah Rp5 juta telah diakui sebagai pendapatan sebelum menyesuaikan.",
   "perhatian": "Dalam contoh telaah 219211, angka yang dibaca adalah saldo akhir setelah jurnal balik. Definisi ini berbeda dari neto JM pada AJ-07.",
   "bukti": "Rincian kontrak, saldo awal, bukti pembalikan dan jadwal pengakuan hak setiap periode.",
   "rujukan": [
    "SAI",
    "SEWA"
   ]
  },
  {
   "id": "AJ-11",
   "kategori": "Akrual dan jurnal balik",
   "judul": "Sewa gedung lintas tahun. Berapa bagian BDDM?",
   "jalur": "GLP • Cek Jurnal Penyesuaian Khusus dan periode manfaat",
   "kata_kunci": [
    "114112",
    "522141",
    "BDDM",
    "prepaid",
    "sewa gedung",
    "lintas tahun",
    "beban dibayar di muka"
   ],
   "jawaban": "Hitung porsi manfaat setelah tanggal laporan. Jika pembayaran dibukukan seluruhnya sebagai beban, pindahkan porsi yang belum dinikmati ke Neraca.",
   "simulasi": "Sewa Rp120 juta dibayar penuh untuk 1 Oktober sampai 30 September tahun berikutnya. Kontrak menetapkan tarif tetap Rp10 juta per bulan. Pada 31 Desember telah terpakai 3 bulan dan tersisa 9 bulan.",
   "langkah": [
    "Periksa tanggal layanan pada kontrak, adendum, BAST dan pembayaran. Pisahkan jasa lain yang memiliki periode berbeda.",
    "Hitung beban 3 × Rp10 juta = Rp30 juta dan BDDM 9 × Rp10 juta = Rp90 juta. Kurangi BDDM yang telah tercatat untuk kontrak ini.",
    "Rekam selisih yang masih diperlukan dan periksa pembalikan normal awal periode berikutnya. Pada setiap tanggal laporan hitung ulang manfaat yang masih tersisa."
   ],
   "jurnal": [
    {
     "tahap": "31 Des • belum ada penyesuaian sebelumnya",
     "buku": "Akrual",
     "debit": "114112",
     "kredit": "522141",
     "rupiah": 90000000
    },
    {
     "tahap": "Awal periode berikut • balik penyesuaian normal",
     "buku": "Akrual",
     "debit": "522141",
     "kredit": "114112",
     "rupiah": 90000000
    }
   ],
   "hasil": "Per 31 Desember, LO memuat Rp30 juta dan Neraca Rp90 juta. Per 31 Maret berikutnya, sisa manfaat enam bulan setara Rp60 juta bila kontrak tetap.",
   "perhatian": "Kontrak yang dimulai di tengah bulan mengikuti dasar alokasi yang didukung perjanjian. Untuk koreksi periode terdahulu setelah LK diotorisasi terbit dengan lawan koreksi ekuitas, jangan terapkan pembalikan normal ini.",
   "bukti": "Kontrak dan adendum, BAST, bukti pembayaran, kertas kerja masa manfaat, jurnal dan buku besar.",
   "rujukan": [
    "KAP",
    "SAI",
    "SEWAL",
    "RES"
   ]
  },
  {
   "id": "AJ-12",
   "kategori": "Aset dan kapitalisasi",
   "judul": "Masih ada 595112 untuk peralatan dan mesin",
   "jalur": "Pembayaran dan Aset Tetap → GLP bila perlu",
   "kata_kunci": [
    "595112",
    "521252",
    "ekstrakomptabel",
    "ekstrakomtabel",
    "ralat SP2D",
    "koreksi SPM"
   ],
   "jawaban": "Pastikan barang memang peralatan dan mesin ekstrakomptabel. Periksa akun belanja dan hasil pencatatan BMN lebih dahulu, baru hitung koreksi LO.",
   "simulasi": "Setelah pengecekan dan koreksi dokumen, masih ada debit 595112 Rp650.000. Seluruhnya telah dipastikan sebagai beban peralatan dan mesin ekstrakomptabel yang belum tercatat pada 521252.",
   "langkah": [
    "Periksa spesifikasi, nilai per unit, klasifikasi aset dan ketentuan kapitalisasi pada periode transaksi.",
    "Cocokkan SPM, SP2D dan BMN. Jika akun belanja salah, proses koreksi melalui pengelola pembayaran dan KPPN. Periksa hasilnya di SAKTI.",
    "Cek jurnal otomatis. Bila masih tersisa debit 595112 yang perlu dipindahkan, dokumentasikan dan koreksi hanya sisanya."
   ],
   "jurnal": [
    {
     "tahap": "Sisa debit setelah pemeriksaan",
     "buku": "Akrual",
     "debit": "521252",
     "kredit": "595112",
     "rupiah": 650000
    }
   ],
   "hasil": "Untuk contoh ini 595112 menjadi nol dan 521252 memuat beban Rp650.000 satu kali. Cocokkan juga status BMN dan belanja LRA.",
   "perhatian": "Jurnal akrual tidak mengubah SPM. Jika koreksi belanja tidak dapat dilakukan, dokumentasikan alasannya, selesaikan penyesuaian akrual yang diperlukan dan jelaskan perbedaan LRA–LO di CaLK.",
   "bukti": "SPM/SP2D, rincian per unit, register BMN, bukti koreksi, memo dan perbandingan LRA–LO.",
   "rujukan": [
    "AKR",
    "BMN"
   ]
  },
  {
   "id": "AJ-13",
   "kategori": "Aset dan kapitalisasi",
   "judul": "Pekerjaan gedung memakai 523111 tetapi muncul 491429. Perlu eliminasi?",
   "jalur": "Telaah teknis dan BMN → Pembayaran → GLP bersyarat",
   "kata_kunci": [
    "491429",
    "523111",
    "5231",
    "kanopi",
    "gedung",
    "pemeliharaan",
    "kapitalisasi",
    "pendapatan perolehan aset lainnya",
    "eliminasi",
    "52",
    "53"
   ],
   "jawaban": "Periksa apakah pekerjaan hanya memulihkan fungsi atau meningkatkan manfaat aset. Eliminasi harus ditelusuri ke beban dan pendapatan semu dari pekerjaan yang sama.",
   "simulasi": "Peningkatan gedung Rp60 juta telah dinilai memenuhi kriteria kapitalisasi. Nilai aset sudah bertambah sekali. Pada LO tersisa beban 523111 dan kredit 491429 untuk transaksi yang sama, masing-masing Rp60 juta.",
   "langkah": [
    "Cocokkan kontrak, spesifikasi dan BA teknis. Uji peningkatan masa manfaat, kapasitas, kualitas atau volume serta batas kapitalisasi yang berlaku.",
    "Bandingkan nilai BMN sebelum dan sesudah, jurnal perolehan dan SP2D. Tindak lanjuti salah akun belanja melalui jalur dokumen. Cek dampak otomatisnya.",
    "Padankan kredit 491429 dengan debit beban per pekerjaan. Kurangi eliminasi terdahulu. Hanya jika kedua sisi semu tetap ada, proses memo yang telah diverifikasi."
   ],
   "jurnal": [
    {
     "tahap": "Eliminasi pasangan semu yang masih tersisa",
     "buku": "Akrual",
     "debit": "491429",
     "kredit": "523111",
     "rupiah": 60000000
    }
   ],
   "hasil": "Beban dan pendapatan semu dari objek ini hilang. Aset tetap bertambah Rp60 juta satu kali. Periksa pula nilai buku, penyusutan dan hasil koreksi LRA.",
   "perhatian": "Jangan nolkan semua 491429. Perolehan sah tanpa belanja, misalnya bonus yang memenuhi kriteria, perlu dijelaskan. Jika lawannya 391116, jika perolehan terkait KDP, atau jika pekerjaan hanya pemeliharaan, telusuri alur masing-masing.",
   "bukti": "BA teknis, kontrak, BAST, SP2D, identitas BMN, jurnal aset, riwayat pembalik, memo dan hasil LO/LRA.",
   "rujukan": [
    "KAP",
    "BMN",
    "AKR",
    "KAPITAL"
   ]
  },
  {
   "id": "AJ-14",
   "kategori": "Aset dan kapitalisasi",
   "judul": "391116 muncul saat rumah dinas direklasifikasi menjadi mess",
   "jalur": "Konfirmasi • Operator Aset Tetap dan GLP",
   "kata_kunci": [
    "391116",
    "391151",
    "391119",
    "rumah negara",
    "mess",
    "reklasifikasi",
    "NUP",
    "koreksi nilai",
    "genset"
   ],
   "jawaban": "Jelaskan objek, perubahan yang disetujui, jurnal yang terbentuk dan nilai sebelum–sesudah. Cocokkan kedua sisi per nomor urut pendaftaran (NUP).",
   "simulasi": "Rumah dinas direklasifikasi menjadi mess pada harga perolehan Rp600 juta, akumulasi penyusutan Rp180 juta. Anggap hanya klasifikasi yang berubah, tanpa penilaian kembali.",
   "langkah": [
    "Cocokkan dasar perubahan fungsi dan kode BMN lama serta baru. Pastikan periode keluar dan masuk tepat.",
    "Bandingkan harga perolehan, akumulasi penyusutan dan nilai buku per NUP. Pada pemisahan genset dari gedung, jumlahkan gedung setelah pemisahan dan komponen yang dicatat terpisah.",
    "Telusuri 391116 dan, bila muncul, 391151 ke riwayat transaksi. Jelaskan perbedaan atau minta pengelola BMN melengkapi sisi yang belum benar."
   ],
   "jurnal": [],
   "hasil": "Dalam contoh ini nilai buku sebelum dan sesudah Rp420 juta. Bukti keluar dan masuk menunjukkan objek yang sama. Perubahan nilai yang sah harus punya penjelasan tersendiri.",
   "perhatian": "Nilai buku total yang sama belum memastikan setiap NUP benar. Hindari penggunaan 391119 sebagai penampung selisih tanpa dasar.",
   "bukti": "Persetujuan atau BA, kartu BMN, NUP lama dan baru, daftar penyusutan, jurnal serta buku besar.",
   "rujukan": [
    "BMN",
    "AKR",
    "TDL"
   ]
  },
  {
   "id": "AJ-15",
   "kategori": "Aset dan kapitalisasi",
   "judul": "Lelang bongkaran rumah dinas. Apakah 596111 harus sama dengan penerimaan?",
   "jalur": "Konfirmasi • Aset Tetap, pengelola PNBP dan GLP",
   "kata_kunci": [
    "596111",
    "425129",
    "425121",
    "425999",
    "lelang",
    "bongkaran",
    "pelepasan aset",
    "arsip"
   ],
   "jawaban": "Pisahkan transaksi pelepasan aset dari setoran hasil penjualan. Periksa nilai buku dan objek yang dilelang sebelum menyimpulkan ada selisih.",
   "simulasi": "Nilai buku aset yang dilepas Rp18 juta. Hasil penjualan material bongkaran Rp6 juta. Kedua angka berasal dari dasar ukur berbeda.",
   "langkah": [
    "Identifikasi apakah objeknya bangunan untuk dibongkar, material sisa, atau aset lain. Telusuri status penghentian penggunaan sampai dokumen pelepasan.",
    "Cocokkan nilai buku dan jurnal pelepasan dengan keputusan dan kartu aset. Periksa dasar akun penerimaan terhadap objek pada risalah lelang dan bukti setoran.",
    "Jelaskan terpisah nilai yang dilepas dan nilai yang diterima. Jika setoran salah akun, lanjut AJ-18."
   ],
   "jurnal": [],
   "hasil": "Nilai buku, penerimaan dan status BMN dapat ditelusuri secara terpisah. Selisih Rp12 juta tidak otomatis menjadi nilai jurnal manual.",
   "perhatian": "Jangan menyimpulkan semua penjualan material atau arsip masuk satu akun. Usul hapus saja belum membuktikan pelepasan telah terlaksana.",
   "bukti": "Kartu BMN, persetujuan dan dokumen pelepasan, risalah lelang, BPN dan rincian akun penerimaan.",
   "rujukan": [
    "KAP",
    "BMN",
    "PNBP"
   ]
  },
  {
   "id": "AJ-16",
   "kategori": "Persekot dan setoran",
   "judul": "Angsuran persekot dipotong lewat gaji. Jurnal mana yang sudah terbentuk?",
   "jalur": "Telusuri otomatis • Pengelola gaji, Pembayaran dan GLP",
   "kata_kunci": [
    "114211",
    "115212",
    "313121",
    "425991",
    "persekot",
    "uang muka belanja pegawai",
    "SPM gaji"
   ],
   "jawaban": "Periksa dulu apakah uang muka telah diakui. Ikuti jalur potongan SPM dan bedakan pencatatan buku kas dengan buku akrual.",
   "simulasi": "Uang muka yang telah diakui bersaldo debit Rp3 juta. SPM bulan ini memotong cicilan Rp500.000. Satu satker membayar dan memotong, tanpa mutasi pegawai.",
   "langkah": [
    "Cocokkan register persekot dengan saldo awal 114211. Pada pembayaran tahun berjalan yang terlanjur seluruhnya menjadi beban, tinjau kebutuhan debit 114211 dengan kredit akun beban pegawai asal yang terverifikasi.",
    "Telusuri jurnal resume tagihan dan pencatatan SP2D. Baris berikut adalah jejak sistem yang dicari, bukan perintah rekam GLP.",
    "Rekonsiliasikan sisa per pegawai dengan daftar potongan. Jika ada perpindahan satker, cocokkan pelimpahan uang muka pada kedua unit."
   ],
   "jurnal": [
    {
     "tahap": "Otomatis • resume tagihan, bagian potongan",
     "buku": "Akrual",
     "debit": "115212",
     "kredit": "114211",
     "rupiah": 500000
    },
    {
     "tahap": "Otomatis • pencatatan SP2D akrual",
     "buku": "Akrual",
     "debit": "313121",
     "kredit": "115212",
     "rupiah": 500000
    },
    {
     "tahap": "Otomatis • pencatatan SP2D kas",
     "buku": "Kas",
     "debit": "313121",
     "kredit": "425991",
     "rupiah": 500000
    }
   ],
   "hasil": "114211 tersisa debit Rp2,5 juta. Piutang antara 115212 atas cicilan ini selesai. Penerimaan kas tampil sekali.",
   "perhatian": "Ketiga baris tidak dicatat ulang. Jika 114211 kredit, telusuri pengakuan awal, substansi potongan dan satker pembayar. Jangan memakai skema ini untuk billing langsung atau koreksi tahun lalu.",
   "bukti": "Register persekot, SPM beserta potongan, SP2D dan buku besar kas serta akrual.",
   "rujukan": [
    "SAI",
    "AKR"
   ]
  },
  {
   "id": "AJ-17",
   "kategori": "Persekot dan setoran",
   "judul": "Persekot sudah disetor lewat billing, tetapi 114211 masih menggantung",
   "jalur": "Konfirmasi • Bendahara, pengelola gaji, GLP dan KPPN bila belum cocok",
   "kata_kunci": [
    "114211",
    "425991",
    "MPN",
    "NTPN",
    "billing",
    "settlement",
    "persekot",
    "cicilan nyangkut"
   ],
   "jawaban": "Keberhasilan setoran dan berkurangnya uang muka perlu dibuktikan secara terpisah. Telusuri satu setoran sampai jurnal akrualnya.",
   "simulasi": "Sisa uang muka Rp1.000.000. Ada bukti setor langsung Rp400.000. Buku kas sudah menunjukkan satu penerimaan, tetapi 114211 masih Rp1.000.000.",
   "langkah": [
    "Cocokkan dasar tagihan, asal tahun, unit pemilik saldo, akun, nominal, tanggal dan NTPN pada BPN. Bedakan dari potongan gaji AJ-16.",
    "Cari transaksi yang sama pada data setoran, termasuk hasil integrasi. Pastikan status pembukuan dan posting. Jangan merekam ulang setoran yang sudah masuk.",
    "Cocokkan jurnal kas dan akrual dengan register. Jika saldo belum turun, bawa jejak jurnal dan BPN ke KPPN atau Aklap Care untuk memastikan mekanisme penyelesaian yang berlaku."
   ],
   "jurnal": [],
   "hasil": "Jika setoran itu sah mengurangi persekot yang sama, target sisa Rp600.000. Tandai selesai hanya setelah buku besar dan register mendukungnya.",
   "perhatian": "425991 adalah petunjuk penelusuran penerimaan kembali persekot. Skema PMK untuk potongan SPM tidak cukup untuk menentukan jurnal manual atau pilihan billing setoran langsung. Jangan menebak akun lawan.",
   "bukti": "BPN, bukti setoran yang sudah dibukukan, kartu angsuran, jurnal kas dan akrual serta hasil konfirmasi.",
   "rujukan": [
    "SAI",
    "AKR",
    "PNBP"
   ]
  },
  {
   "id": "AJ-18",
   "kategori": "Persekot dan setoran",
   "judul": "Setoran PNBP salah akun. Bisa diselesaikan dengan jurnal manual?",
   "jalur": "Koreksi dokumen sumber • Pengelola penerimaan dan KPPN mitra",
   "kata_kunci": [
    "425917",
    "425999",
    "PNBP",
    "SSBP",
    "BPN",
    "NTPN",
    "salah akun setoran",
    "koreksi penerimaan"
   ],
   "jawaban": "Ajukan koreksi penerimaan melalui layanan KPPN mitra apabila akun sumber terbukti keliru. Periksa hasil koreksi pada data penerimaan dan laporan.",
   "simulasi": "BPN memuat 425917 senilai Rp800.000. Dokumen menunjukkan objek setoran berbeda. Akun tujuan belum dikonfirmasi.",
   "langkah": [
    "Pastikan objek, satker, tanggal, NTPN dan akun yang terekam. Verifikasi akun tujuan sesuai substansi dan referensi periode terkait.",
    "Siapkan permohonan, BPN serta daftar rincian semula–seharusnya sesuai ketentuan KPPN. Simpan bukti pengajuan.",
    "Setelah disetujui, cocokkan hasil koreksi dan pembukuan SAKTI dengan data KPPN. Periksa kembali TDK dan laporan."
   ],
   "jurnal": [],
   "hasil": "Setoran muncul satu kali pada akun yang sesuai dan total penerimaan tetap. Jika proses belum selesai, sampaikan tanggal pengajuan dan tindak lanjut.",
   "perhatian": "Jangan mengandalkan jurnal LO untuk mengubah akun setoran. Pengembalian pajak dan ralat belanja memiliki mekanisme tersendiri.",
   "bukti": "BPN/NTPN, dasar klasifikasi, permohonan koreksi, rincian perbaikan, bukti hasil dan laporan sesudahnya.",
   "rujukan": [
    "PNBP",
    "TDL"
   ]
  },
  {
   "id": "AJ-19",
   "kategori": "Pengendalian jurnal",
   "judul": "Dua memo nilainya sama. Apakah jurnalnya ganda?",
   "jalur": "Uji jurnal • Operator GLP dan penelaah",
   "kata_kunci": [
    "jurnal dobel",
    "ganda",
    "jurnal balik",
    "duplikat",
    "memo penyesuaian",
    "JV",
    "GLP",
    "MyIntress"
   ],
   "jawaban": "Kelompokkan semua baris per identitas jurnal terlebih dahulu. Dua baris yang seimbang bisa merupakan satu jurnal lengkap.",
   "simulasi": "Jurnal A dan B masing-masing mendebit 522113 dan mengkredit 212112 Rp450.000. Jika tagihannya sama, dampaknya Rp900.000 untuk satu tagihan Rp450.000. Jika meter air berbeda, keduanya dapat sah.",
   "langkah": [
    "Kelompokkan baris per satker, periode dan identitas jurnal. Hitung debit dan kredit per kelompok dan per buku.",
    "Bandingkan objek, nomor tagihan, periode layanan, jenis jurnal, nilai, pasangan akun, status posting dan memo beserta otorisasi.",
    "Pisahkan jurnal asli, pembalik, pembatalan dan pengganti. Hitung dampak bersih per objek. Jika ganda terbukti, koreksi entri berlebih sesuai otorisasi dan periksa ulang."
   ],
   "jurnal": [],
   "hasil": "Untuk satu tagihan yang sama hanya tersisa dampak Rp450.000. Dua tagihan sah tetap dipertahankan. Catat alasan keputusan.",
   "perhatian": "Jurnal seimbang belum memastikan substansi benar. Nomor atau nilai yang sama saja tidak cukup untuk menghapus entri. Jika akun lawan tidak masuk akal, minta dasar pemilihannya.",
   "bukti": "Daftar JM, dokumen tiap transaksi, memo dan otorisasi, riwayat koreksi dan buku besar setelah posting.",
   "rujukan": [
    "GLP",
    "SAI"
   ]
  },
  {
   "id": "AJ-20",
   "kategori": "Pengendalian jurnal",
   "judul": "Transaksi resiprokal selisih. Perlu jurnal sebesar selisihnya?",
   "jalur": "Rekonsiliasi • Pengelola transaksi dan operator GLP",
   "kata_kunci": [
    "resiprokal",
    "NTPN",
    "SP2D",
    "tagging",
    "Jurnal Penyesuaian Khusus",
    "lawan transaksi",
    "belum terkonfirmasi"
   ],
   "jawaban": "Cocokkan identitas dokumen dan kedua pihak dahulu. Bedakan kesalahan penandaan dari beban atau kewajiban yang belum diakui.",
   "simulasi": "Sisi belanja menampilkan Rp8 juta dan sisi pendapatan Rp6 juta. Baris pada dua hasil unduh berbeda. Selisih Rp2 juta masih harus ditelusuri.",
   "langkah": [
    "Samakan periode, waktu penarikan, satker mitra dan basis angka. Kelompokkan per transaksi sumber dan cocokkan nominal bruto serta komponennya.",
    "Periksa apakah NTPN masuk kolom SP2D atau apakah satu bukti dipakai berulang. Konfirmasi identitas serta nilai ke pihak lawan.",
    "Jika hanya penandaan yang salah, perbaiki referensinya. Untuk transaksi akrual yang memenuhi syarat, periksa sumber Jurnal Penyesuaian Khusus sebelum melakukan penandaan. Pisahkan kasus beban yang benar-benar belum diakui."
   ],
   "jurnal": [],
   "hasil": "Setiap transaksi memiliki pasangan yang dapat dibuktikan atau catatan alasan selisih dan pihak yang masih perlu menindaklanjuti. Tidak ada jurnal penyeimbang tanpa dasar.",
   "perhatian": "Jangan menjumlahkan baris lintas dua hasil unduh tanpa memeriksa transaksi yang sama. Tidak semua jenis jurnal dapat dipakai sebagai sumber penandaan.",
   "bukti": "Daftar pembanding per dokumen, bukti transaksi dan setoran, hasil konfirmasi mitra, status penandaan terbaru.",
   "rujukan": [
    "RES",
    "SAI"
   ]
  },
  {
   "id": "AJ-21",
   "kategori": "Pengendalian jurnal",
   "judul": "Jurnal balik air melebihi saldo awal. Berapa sisa yang perlu dikoreksi?",
   "jalur": "GLP • Uji saldo per tagihan sebelum penyesuaian",
   "kata_kunci": [
    "212112",
    "522113",
    "air",
    "kelebihan jurnal balik",
    "neto",
    "391119",
    "selisih Rp1"
   ],
   "jawaban": "Hitung pengaruh pembalikan dan koreksi sebelumnya untuk tagihan yang sama. Jangan saling menghapus tagihan berbeda hanya karena kode akunnya sama.",
   "simulasi": "Saldo awal kredit Rp1.000.000 sudah harus dibalik. Operator membalik debit Rp1.300.000. Koreksi terdahulu sudah mengkredit Rp100.000 untuk kesalahan yang sama. Sasaran saldo objek ini nol.",
   "langkah": [
    "Bandingkan dengan memo dan bukti tagihan. Pastikan kelebihan Rp300.000 berasal dari beban air.",
    "Pastikan kredit Rp100.000 benar-benar bagian dari koreksi atas dokumen yang sama. Sisa debit = Rp1.300.000 − Rp1.000.000 − Rp100.000 = Rp200.000.",
    "Jika entri salah tidak dikoreksi langsung dan selisih masih tersisa, dokumentasikan penyesuaian neto setelah persetujuan. Periksa kembali akun beban dan kewajiban."
   ],
   "jurnal": [
    {
     "tahap": "Sisa kelebihan pembalikan yang belum diperbaiki",
     "buku": "Akrual",
     "debit": "522113",
     "kredit": "212112",
     "rupiah": 200000
    }
   ],
   "hasil": "Saldo 212112 objek lama menjadi nol. Jika Rp100.000 adalah tagihan baru yang sah, koreksi objek lama justru Rp300.000 dan kewajiban baru Rp100.000 tetap ada.",
   "perhatian": "Jangan menggunakan 391119 hanya karena ada selisih kecil, termasuk Rp1. Telusuri apakah itu pembulatan, kesalahan tahun berjalan, atau kesalahan periode sebelumnya yang sudah diotorisasi.",
   "bukti": "Saldo awal per tagihan, memo balik, bukti pembetulan terdahulu, jurnal pembentuk dan saldo akhir per objek.",
   "rujukan": [
    "SAI",
    "KAP",
    "UTIL"
   ]
  }
 ],
 "latihan": [
  {
   "id": "AJ-02",
   "judul": "Sisa beban salah klasifikasi",
   "rumus": "Pemakaian yang salah (P) dikurangi koreksi bersih atas pemakaian itu (K). Jika K > P, hentikan dan arahkan ke AJ-04. Jika P = K, tampilkan “Tidak perlu tambahan jurnal”.",
   "uji": "P 2.000.000, K 600.000 → 1.400.000. K 2.000.000 → 0. K 2.100.000 → telusuri."
  },
  {
   "id": "AJ-07",
   "judul": "Rekonsiliasi kewajiban",
   "rumus": "Isi saldo awal kredit (A), kredit JM (B), debit JM (C), kredit lainnya (D) dan debit lainnya (E). Neto JM = B − C. Saldo akhir = A + B − C + D − E. Tampilkan posisi kredit untuk hasil positif, debit untuk negatif dan nihil untuk nol. Hasil bukan nominal koreksi.",
   "uji": "10.000.000, 4.000.000, 10.000.000, 0, 0 → neto JM debit 6.000.000, akhir kredit 4.000.000."
  },
  {
   "id": "AJ-11",
   "judul": "Alokasi sewa bulanan merata",
   "rumus": "Untuk kontrak dibayar penuh dengan bulan utuh dan tarif seragam. Masukkan nilai (N), total bulan (T > 0) dan bulan terpakai (B dari 0 sampai T). BDDM = pembulatan rupiah terdekat atas N × (T − B) / T. Beban = N − BDDM. Tampilkan target saldo, bukan nilai koreksi otomatis.",
   "uji": "120.000.000, 12, 3 → BDDM 90.000.000 dan beban 30.000.000. Bila B = 12, BDDM 0. Tolak T = 0 dan B > T."
  },
  {
   "id": "AJ-21",
   "judul": "Pembalikan berlebih",
   "rumus": "Untuk satu tagihan dengan target akhir nol. Input kredit awal (A), debit pembalik (B), kredit koreksi sebelumnya (C). Sisa = B − A − C. Jika C beda objek, keluarkan dari hitungan. Jika negatif, telusuri kekurangan pembalikan dan jangan sarankan koreksi otomatis.",
   "uji": "1.000.000, 1.300.000, 100.000 → 200.000. Jika C berbeda objek → 300.000."
  }
 ],
 "templat": {
  "Konfirmasi": "Akun [kode] sebesar [nilai] per [tanggal] berasal dari [objek dan kronologi]. Berdasarkan [dokumen], nilai sebelum [nilai] dan sesudah [nilai]. Hasil pencocokan [laporan atau modul] menunjukkan [hasil].",
  "Tindak lanjut": "Atas [objek] sebesar [nilai], satker melakukan [tindakan] melalui [modul] pada [tanggal] sesuai [referensi]. Saldo sebelum [nilai] dan sesudah [nilai]. Hasil pengujian [buku besar/laporan] menunjukkan [hasil].",
  "Masih diproses": "Satker telah [langkah terverifikasi] pada [tanggal]. Penyelesaian masih menunggu [kendala atau konfirmasi] dari [unit]. Target tindak lanjut [tanggal]."
 },
 "sumber": {
  "KAP": {
   "judul": "PMK 100 Tahun 2025 • Kebijakan Akuntansi Pemerintah Pusat. Lihat khususnya lampiran hlm. 48 untuk BDDM dan koreksi lintas tahun.",
   "url": "https://jdih.kemenkeu.go.id/dok/pmk-100-tahun-2025"
  },
  "SAI": {
   "judul": "PMK 232/PMK.05/2022 • Sistem Akuntansi dan Pelaporan Keuangan Instansi. Lihat lampiran hlm. 125–133 tentang penyesuaian, pembalikan dan persekot.",
   "url": "https://jdih.kemenkeu.go.id/dok/232-pmk-05-2022"
  },
  "GLP": {
   "judul": "DJPb • Panduan Teknis 28/2020, hlm. 49–51. Contoh alur Jurnal Manual. Nama menu dapat berubah.",
   "url": "https://djpb.kemenkeu.go.id/portal/images/file_artikel/file_pdf/panduan_teknis_pa_app/panduanteknis_paapp28_2020.pdf#page=55"
  },
  "BMN": {
   "judul": "DJPb • Panduan Teknis 35/2023, terutama penentuan kapitalisasi dan koreksi akun belanja serta kode barang.",
   "url": "https://djpb.kemenkeu.go.id/portal/images/panduan_teknis/Pelaksanaan_Anggaran_dan_Akuntansi_Pemerintah_Pusat/Panduan_Teknis_35_Tahun_2023.pdf#page=12"
  },
  "RES": {
   "judul": "DJPb • Panduan Teknis 40/2025, bagian penandaan transaksi resiprokal melalui Jurnal Penyesuaian Khusus.",
   "url": "https://www.djpb.kemenkeu.go.id/portal/images/panduan_teknis/Pelaksanaan_Anggaran_dan_Akuntansi_Pemerintah_Pusat/panduan_teknis_40_2025.pdf#page=22"
  },
  "TDL": {
   "judul": "KPPN Ternate • To Do List. Lihat reklasifikasi keluar tanpa pasangan masuk dan saldo tidak normal.",
   "url": "https://djpb.kemenkeu.go.id/kppn/ternate/id/layanan/pelaporan-keuangan/to-do-list.html"
  },
  "AKR": {
   "judul": "Kanwil DJPb Riau • Memahami Saldo Akun Akrual yang Memerlukan Perhatian Khusus, antara lain bagian 1, 2, 3, 9 dan 14.",
   "url": "https://djpb.kemenkeu.go.id/kanwil/riau/id/data-publikasi/317-tanjak/3007-memahami-saldo-akun-akrual-yang-memerlukan-perhatian-khusus.html"
  },
  "SEWA": {
   "judul": "Kanwil DJPb Sumatera Barat • Pembukuan Akrual Akun 425151 pada SPM Gaji dan kaitannya dengan 219211.",
   "url": "https://djpb.kemenkeu.go.id/kanwil/sumbar/id/berita/artikel/3200-pembukuan-akrual-akun-425151-pada-spm-gaji%2C-mengapa-harus-ada-akun-219211.html"
  },
  "PNBP": {
   "judul": "KPPN Pati • SIPENA, contoh kelengkapan koreksi setoran penerimaan. Kanal layanan mengikuti KPPN mitra.",
   "url": "https://djpb.kemenkeu.go.id/kppn/pati/id/inovasi/sipena.html"
  },
  "UTIL": {
   "judul": "BPPK • Lampiran LK 2023, contoh memo penyesuaian tagihan listrik, telepon dan air, hlm. PDF 227.",
   "url": "https://bppk.kemenkeu.go.id/res/filestream/files/portal-bppk-media/content/page/document/LAPKEU_BPPK_2023_lampiran.pdf#page=227"
  },
  "BB": {
   "judul": "BPMP Sumatera Utara • Lampiran LK 2023, contoh koreksi antar beban 593131 ke 593111, hlm. PDF 278.",
   "url": "https://bpmpprovsumut.kemendikdasmen.go.id/wp-content/uploads/2024/10/LK-BPMP-Prov-Sumut-2TA-2023-lengkap_compressed.pdf#page=278"
  },
  "KAPITAL": {
   "judul": "BPK RI • LK 2024, contoh memo eliminasi beban terkait kapitalisasi, hlm. PDF 867.",
   "url": "https://riau.bpk.go.id/wp-content/uploads/2025/08/Laporan-Keuangan-2024.pdf#page=867"
  },
  "SEWAL": {
   "judul": "KPKNL Samarinda • Lampiran LK 2024, contoh pembalikan sewa 114112 dan 522141, hlm. PDF 55.",
   "url": "https://www.djkn.kemenkeu.go.id/unit_kerja/openpdf/5799/Laporan-Keuangan-KPKNL-Samarinda-Tahun-2024.html#page=55"
  }
 },
 "catatan_rujukan": "KAP dan SAI menjadi rujukan kebijakan dan sistem. Panduan teknis serta artikel membantu menelusuri kasus. Lampiran LK unit lain hanya menunjukkan contoh penerapan. Nominal latihan dan kombinasi kondisi disusun untuk pembelajaran. Cocokkan kode dengan referensi akun aktif di SAKTI."
};
