/* Batch IV (IV-026, IV-037): matriks relasi materi dari paket Batch IV (peta-topik.json, video.json, journal.json bagian telusur).
   Dibangkitkan dari paket; jangan disunting manual. Data akun internal (peta-53) tidak disimpan di sini, tetapi di tabel rute_materi. */
window.AK_MATERI = {
"versi": "IV-072",
"jenis": {
"Aset Belum Detil": {
"frekuensi_acuan": "Bulanan",
"topik": [
"ts-001"
]
},
"Aset Belum Valprove": {
"frekuensi_acuan": "Bulanan",
"topik": [
"ts-002"
]
},
"TKI-TMI Ast": {
"frekuensi_acuan": "Bulanan",
"topik": [
"ts-005"
]
},
"Persediaan Belum Detil": {
"frekuensi_acuan": "Bulanan",
"topik": [
"ts-003"
]
},
"Persediaan Belum Approve": {
"frekuensi_acuan": "Bulanan",
"topik": [
"ts-004"
]
},
"TDK": {
"frekuensi_acuan": "Bulanan",
"topik": [
"ts-007",
"ts-008"
],
"kondisi": "Rupiah → ts-007. CoA → ts-008. Keduanya bila kedua jenis ada. Detail tanpa klasifikasi → tampilkan pilihan relevan tanpa menebak."
},
"Belum Catat SP2D Koreksi": {
"frekuensi_acuan": "Bulanan",
"topik": [
"ts-009"
]
},
"TK-TM Ast": {
"frekuensi_acuan": "Triwulanan",
"topik": [
"ts-006"
]
},
"Kode Akun vs BMN": {
"frekuensi_acuan": "Lainnya",
"topik": [
"ts-010"
]
},
"Kode Akun vs Persediaan": {
"frekuensi_acuan": "Lainnya",
"topik": [
"ts-011"
]
},
"Saldo Tidak Normal": {
"frekuensi_acuan": "Lainnya",
"topik": [
"ts-012"
]
},
"Pagu Minus": {
"frekuensi_acuan": "Lainnya",
"topik": [
"ts-013"
]
},
"TGR Belum Settlement": {
"frekuensi_acuan": "Lainnya",
"topik": [
"ts-014"
]
},
"UYBDT": {
"frekuensi_acuan": "Tahunan",
"topik": [
"ts-015"
],
"kondisi": "Satker hanya setelah diteruskan. Tanpa saran jurnal otomatis."
},
"Telaah Akun": {
"frekuensi_acuan": "Tahunan",
"topik": [
"ts-016"
]
},
"Jurnal Manual": {
"frekuensi_acuan": "Tahunan",
"topik": [
"ts-017"
],
"kondisi": "ts-017 hanya koreksi SPM. Selain itu gunakan jurnal per akun dan kondisi, atau ts-041 untuk penyesuaian tutup buku."
}
},
"topik": {
"ts-001": {
"judul": "Aset Belum Detil",
"jenis": [
"Aset Belum Detil"
],
"regulasi": [
"pmk-181-pmk-06-2016",
"pmk-100-tahun-2025"
],
"video": [
"62gpAhXEPC0@0"
],
"konteks_journal": null
},
"ts-002": {
"judul": "Aset Belum Valprove",
"jenis": [
"Aset Belum Valprove"
],
"regulasi": [
"pmk-181-pmk-06-2016",
"pmk-171-pmk-05-2021"
],
"video": [
"l4VVkonxZK4@38",
"nme-6uSyk-k@0"
],
"konteks_journal": null
},
"ts-003": {
"judul": "Persediaan Belum Detil",
"jenis": [
"Persediaan Belum Detil"
],
"regulasi": [
"pmk-100-tahun-2025",
"pmk-181-pmk-06-2016"
],
"video": [
"5TN48-WYBXg@55"
],
"konteks_journal": null
},
"ts-004": {
"judul": "Persediaan Belum Approve",
"jenis": [
"Persediaan Belum Approve"
],
"regulasi": [
"pmk-100-tahun-2025",
"pmk-181-pmk-06-2016"
],
"video": [
"hfLLKkQqz2U@0"
],
"konteks_journal": null
},
"ts-005": {
"judul": "TKI–TMI Aset",
"jenis": [
"TKI-TMI Ast"
],
"regulasi": [
"pmk-181-pmk-06-2016",
"per-8-pb-2023"
],
"video": [],
"konteks_journal": null
},
"ts-006": {
"judul": "TK–TM Aset",
"jenis": [
"TK-TM Ast"
],
"regulasi": [
"pmk-181-pmk-06-2016",
"per-8-pb-2023"
],
"video": [
"csThlpCNong@0"
],
"konteks_journal": null
},
"ts-007": {
"judul": "TDK Rupiah",
"jenis": [
"TDK"
],
"regulasi": [
"per-8-pb-2023",
"pmk-232-pmk-05-2022"
],
"video": [],
"konteks_journal": null
},
"ts-008": {
"judul": "TDK CoA",
"jenis": [
"TDK"
],
"regulasi": [
"per-8-pb-2023",
"pmk-232-pmk-05-2022"
],
"video": [],
"konteks_journal": null
},
"ts-009": {
"judul": "Belum Catat SP2D Koreksi",
"jenis": [
"Belum Catat SP2D Koreksi"
],
"regulasi": [
"per-8-pb-2023",
"pmk-62-tahun-2023"
],
"video": [
"nKD3xywPCW8@0"
],
"konteks_journal": null
},
"ts-010": {
"judul": "Kode Akun vs BMN",
"jenis": [
"Kode Akun vs BMN"
],
"regulasi": [
"pmk-214-pmk-05-2013",
"pmk-29-pmk-06-2010"
],
"video": [
"1YED8W5m1kk@0"
],
"konteks_journal": "595112 hanya jika ekstrakomptabel terkonfirmasi"
},
"ts-011": {
"judul": "Kode Akun vs Persediaan",
"jenis": [
"Kode Akun vs Persediaan"
],
"regulasi": [
"pmk-214-pmk-05-2013",
"pmk-100-tahun-2025"
],
"video": [
"3O14lKG0nt4@0"
],
"konteks_journal": "Gunakan akun beban spesifik setelah klasifikasi, stok perlu reklas barang"
},
"ts-012": {
"judul": "Saldo Tidak Normal",
"jenis": [
"Saldo Tidak Normal"
],
"regulasi": [
"per-8-pb-2023",
"pmk-232-pmk-05-2022"
],
"video": [],
"konteks_journal": "Jika kredit 593131 tampilkan telusur-kredit"
},
"ts-013": {
"judul": "Pagu Minus",
"jenis": [
"Pagu Minus"
],
"regulasi": [
"pmk-62-tahun-2023",
"pmk-41-tahun-2026"
],
"video": [],
"konteks_journal": null
},
"ts-014": {
"judul": "TGR Belum Settlement",
"jenis": [
"TGR Belum Settlement"
],
"regulasi": [
"pmk-218-pmk-01-2017",
"peraturan-bpk-3-tahun-2007",
"pmk-158-tahun-2023"
],
"video": [],
"konteks_journal": null
},
"ts-015": {
"judul": "UYBDT",
"jenis": [
"UYBDT"
],
"regulasi": [
"pmk-100-tahun-2025",
"pmk-232-pmk-05-2022"
],
"video": [],
"konteks_journal": null
},
"ts-016": {
"judul": "Telaah Akun",
"jenis": [
"Telaah Akun"
],
"regulasi": [
"pmk-232-pmk-05-2022",
"per-8-pb-2023"
],
"video": [],
"konteks_journal": null
},
"ts-017": {
"judul": "Jurnal Manual Koreksi SPM",
"jenis": [
"Jurnal Manual"
],
"regulasi": [
"pmk-212-pmk-05-2019",
"pmk-232-pmk-05-2022"
],
"video": [],
"konteks_journal": "Cek jurnal ganda pada koreksi SPM"
},
"ts-018": {
"judul": "SHR Belum Terbit",
"jenis": [],
"regulasi": [
"per-8-pb-2023",
"s-67-pb-2026"
],
"video": [],
"konteks_journal": null
},
"ts-019": {
"judul": "RK–RM Persediaan",
"jenis": [],
"regulasi": [
"per-8-pb-2023",
"pmk-100-tahun-2025"
],
"video": [
"3O14lKG0nt4@0"
],
"konteks_journal": "Stok 117131, jangan langsung beri jurnal beban"
},
"ts-020": {
"judul": "RK–RM Aset",
"jenis": [],
"regulasi": [
"per-8-pb-2023",
"pmk-181-pmk-06-2016"
],
"video": [
"Ew18pStuNcc@55"
],
"konteks_journal": "391116 hanya bila konteks rumah dinas menjadi mess"
},
"ts-021": {
"judul": "Belanja Dibayar di Muka",
"jenis": [],
"regulasi": [
"pmk-100-tahun-2025",
"pmk-232-pmk-05-2022"
],
"video": [],
"konteks_journal": "114112 hanya BDDM sewa gedung"
},
"ts-022": {
"judul": "Transaksi Resiprokal",
"jenis": [],
"regulasi": [
"panduan-teknis-djpb-40-2025"
],
"video": [
"ygIWM3WgRF0@0"
],
"konteks_journal": "Telusur resiprokal"
},
"ts-023": {
"judul": "Kapitalisasi Pemeliharaan",
"jenis": [],
"regulasi": [
"pmk-100-tahun-2025",
"pmk-181-pmk-06-2016"
],
"video": [],
"konteks_journal": "491429 hanya untuk pasangan semu terverifikasi sesuai belanja"
},
"ts-024": {
"judul": "KDP dan ATB Dalam Pengerjaan",
"jenis": [],
"regulasi": [
"pmk-181-pmk-06-2016",
"pmk-90-pmk-05-2019"
],
"video": [
"i2PJOtdkPVA@0"
],
"konteks_journal": null
},
"ts-025": {
"judul": "Uang Muka Belanja Pegawai",
"jenis": [],
"regulasi": [
"pmk-100-tahun-2025"
],
"video": [],
"konteks_journal": "Telusur 114211 sesuai cara penyelesaian"
},
"ts-026": {
"judul": "Neraca Tidak Seimbang",
"jenis": [],
"regulasi": [
"pmk-232-pmk-05-2022"
],
"video": [],
"konteks_journal": "Telusur jurnal ganda bila terindikasi"
},
"ts-027": {
"judul": "Rekonsiliasi Internal",
"jenis": [],
"regulasi": [
"pmk-232-pmk-05-2022",
"pmk-118-pmk-06-2018"
],
"video": [
"KdiDRpsobaQ@486"
],
"konteks_journal": "Telusur 212112 bila terkait"
},
"ts-028": {
"judul": "Akun Tidak Sesuai Tusi DJP",
"jenis": [],
"regulasi": [
"pmk-214-pmk-05-2013",
"kep-331-pb-2021"
],
"video": [],
"konteks_journal": "Gunakan akun aktual, tanpa default 593121"
},
"ts-029": {
"judul": "Pengembalian Belanja",
"jenis": [],
"regulasi": [
"pmk-62-tahun-2023",
"per-8-pb-2023"
],
"video": [
"tN_BX6RRgC0@93"
],
"konteks_journal": null
},
"ts-030": {
"judul": "Aset Belum Diregister",
"jenis": [],
"regulasi": [
"pmk-181-pmk-06-2016",
"pmk-100-tahun-2025"
],
"video": [
"62gpAhXEPC0@0",
"l4VVkonxZK4@38",
"nme-6uSyk-k@0"
],
"konteks_journal": null
},
"ts-031": {
"judul": "SP2D Belum Tercatat",
"jenis": [],
"regulasi": [
"pmk-62-tahun-2023",
"pmk-171-pmk-05-2021"
],
"video": [
"q4jx4dGv368@0"
],
"konteks_journal": null
},
"ts-032": {
"judul": "Duplikasi SPP",
"jenis": [],
"regulasi": [
"pmk-62-tahun-2023"
],
"video": [
"x_dQMJoj6Lc@0"
],
"konteks_journal": null
},
"ts-033": {
"judul": "Kontrak Belum Terdaftar",
"jenis": [],
"regulasi": [
"pmk-62-tahun-2023",
"pmk-41-tahun-2026"
],
"video": [
"uQnhqan-Fd0@0"
],
"konteks_journal": null
},
"ts-034": {
"judul": "BAST atau Tagihan Belum Diproses",
"jenis": [],
"regulasi": [
"pmk-62-tahun-2023",
"pmk-41-tahun-2026"
],
"video": [
"YeNNzcfP6mE@202"
],
"konteks_journal": null
},
"ts-035": {
"judul": "Peringatan TKDN",
"jenis": [],
"regulasi": [],
"video": [
"mW0aBMcismM@0"
],
"konteks_journal": null
},
"ts-036": {
"judul": "Kuitansi Belum DRPP",
"jenis": [],
"regulasi": [
"pmk-62-tahun-2023",
"pmk-162-pmk-05-2013"
],
"video": [
"EwW7HyLYpxk@0"
],
"konteks_journal": null
},
"ts-037": {
"judul": "Kas Bendahara Tidak Sesuai",
"jenis": [],
"regulasi": [
"pmk-62-tahun-2023",
"pmk-162-pmk-05-2013"
],
"video": [
"fpV-i8zKOMI@0"
],
"konteks_journal": null
},
"ts-038": {
"judul": "SPMKP Tidak Sesuai",
"jenis": [],
"regulasi": [
"pmk-81-tahun-2024",
"pmk-1-tahun-2026"
],
"video": [],
"konteks_journal": null
},
"ts-039": {
"judul": "PNBP Tidak Dikenali",
"jenis": [],
"regulasi": [
"per-37-pb-2018",
"pmk-155-pmk-02-2021"
],
"video": [],
"konteks_journal": "Telusur SSBP jika salah setor"
},
"ts-040": {
"judul": "RPATA",
"jenis": [],
"regulasi": [
"pmk-87-tahun-2026",
"per-9-pb-2026"
],
"video": [
"DfELG98Pya8@37",
"DfELG98Pya8@92"
],
"konteks_journal": null
},
"ts-041": {
"judul": "Tutup Buku dan Jurnal Penyesuaian",
"jenis": [],
"regulasi": [
"pmk-232-pmk-05-2022",
"per-9-pb-2026"
],
"video": [
"we9B9NN-3hE@0",
"0c-ZhBKP7PE@0"
],
"konteks_journal": "Buka jurnal yang sesuai akun teridentifikasi"
}
},
"regulasi": {
"kep-331-pb-2021": "KEP-331/PB/2021",
"panduan-teknis-djpb-40-2025": "Panduan Teknis DJPb 40/2025",
"per-37-pb-2018": "PER-37/PB/2018",
"per-8-pb-2023": "PER-8/PB/2023",
"per-9-pb-2026": "PER-9/PB/2026",
"peraturan-bpk-3-tahun-2007": "Peraturan BPK 3 Tahun 2007",
"pmk-1-tahun-2026": "PMK 1 Tahun 2026",
"pmk-100-tahun-2025": "PMK 100 Tahun 2025",
"pmk-118-pmk-06-2018": "PMK 118/PMK.06/2018",
"pmk-155-pmk-02-2021": "PMK 155/PMK.02/2021",
"pmk-158-tahun-2023": "PMK 158 Tahun 2023",
"pmk-162-pmk-05-2013": "PMK 162/PMK.05/2013",
"pmk-171-pmk-05-2021": "PMK 171/PMK.05/2021",
"pmk-181-pmk-06-2016": "PMK 181/PMK.06/2016",
"pmk-212-pmk-05-2019": "PMK 212/PMK.05/2019",
"pmk-214-pmk-05-2013": "PMK 214/PMK.05/2013",
"pmk-218-pmk-01-2017": "PMK 218/PMK.01/2017",
"pmk-232-pmk-05-2022": "PMK 232/PMK.05/2022",
"pmk-29-pmk-06-2010": "PMK 29/PMK.06/2010",
"pmk-41-tahun-2026": "PMK 41 Tahun 2026",
"pmk-62-tahun-2023": "PMK 62 Tahun 2023",
"pmk-81-tahun-2024": "PMK 81 Tahun 2024",
"pmk-87-tahun-2026": "PMK 87 Tahun 2026",
"pmk-90-pmk-05-2019": "PMK 90/PMK.05/2019",
"s-67-pb-2026": "S-67/PB/2026"
},
"tambahan": [
{
"id": "iv-reklas",
"judul": "Reklasifikasi barang persediaan",
"langkah": [
"Cocokkan kode, kuantitas dan nilai stok dengan rincian barang.",
"Reklasifikasikan barang yang salah klasifikasi ke Barang Persediaan Konsumsi.",
"Cocokkan kembali nilai dan kuantitas reklas keluar dan masuk. Lampirkan bukti."
],
"lanjutan": "ts-019",
"video_dari": "ts-019"
},
{
"id": "iv-ssbp",
"judul": "Koreksi akun setoran PNBP",
"langkah": [
"Cocokkan transaksi dengan bukti penerimaan dan akun tujuan pada instruksi.",
"Ajukan koreksi SSBP sesuai prosedur yang berlaku.",
"Lampirkan bukti koreksi. Periksa kembali akun asal dan tujuan."
],
"lanjutan": null,
"video_dari": null
},
{
"id": "iv-425913",
"judul": "Pengembalian belanja modal tahun lalu",
"langkah": [
"Telusuri akun 425913 pada Nercob Kas.",
"Periksa koreksi nilai aset pada modul Aset Tetap. Cocokkan jurnal GLP dan Nercob Akrual."
],
"lanjutan": null,
"video_dari": null
}
],
"video": [
{
"topik": "ts-001",
"id": "62gpAhXEPC0",
"judul": "Pendetailan aset tetap",
"kanal": "KPPN Bandung I",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-002",
"id": "l4VVkonxZK4",
"judul": "Validasi aset tetap",
"kanal": "KPPN Bandung I",
"mulai": 38,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-002",
"id": "nme-6uSyk-k",
"judul": "Persetujuan aset tetap",
"kanal": "KPPN Bandung I",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-003",
"id": "5TN48-WYBXg",
"judul": "Pendetailan persediaan",
"kanal": "KPPN Bandung I",
"mulai": 55,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-004",
"id": "hfLLKkQqz2U",
"judul": "Persetujuan transaksi persediaan",
"kanal": "SAKTI",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-006",
"id": "csThlpCNong",
"judul": "Transfer keluar dan transfer masuk",
"kanal": "LC Perjalanan Hidup",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-009",
"id": "nKD3xywPCW8",
"judul": "Pencatatan koreksi SP2D",
"kanal": "Klinik Aklap",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-010",
"id": "1YED8W5m1kk",
"judul": "Jika kode barang salah · Koreksi kodefikasi BMN",
"kanal": "Biro Perlengkapan MA RI",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-011",
"id": "3O14lKG0nt4",
"judul": "Reklasifikasi keluar dan masuk persediaan",
"kanal": "Berbagi itu Indah",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-019",
"id": "3O14lKG0nt4",
"judul": "Reklasifikasi keluar dan masuk persediaan",
"kanal": "Berbagi itu Indah",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-020",
"id": "Ew18pStuNcc",
"judul": "Reklasifikasi masuk aset tetap",
"kanal": "KPPN Bandung I",
"mulai": 55,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-022",
"id": "ygIWM3WgRF0",
"judul": "Transaksi resiprokal",
"kanal": "SAKTI",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-024",
"id": "i2PJOtdkPVA",
"judul": "Penyelesaian KDP menjadi aset tetap",
"kanal": "KPPN Purwodadi",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-027",
"id": "KdiDRpsobaQ",
"judul": "Rekonsiliasi internal",
"kanal": "Berbagi itu Indah",
"mulai": 486,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-029",
"id": "tN_BX6RRgC0",
"judul": "Perekaman SSPB",
"kanal": "KPPN Malang",
"mulai": 93,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-030",
"id": "62gpAhXEPC0",
"judul": "Pendetailan aset tetap",
"kanal": "KPPN Bandung I",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-030",
"id": "l4VVkonxZK4",
"judul": "Validasi aset tetap",
"kanal": "KPPN Bandung I",
"mulai": 38,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-030",
"id": "nme-6uSyk-k",
"judul": "Persetujuan aset tetap",
"kanal": "KPPN Bandung I",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-031",
"id": "q4jx4dGv368",
"judul": "Pencatatan SP2D otomatis",
"kanal": "SAKTI",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-032",
"id": "x_dQMJoj6Lc",
"judul": "Cek status SPP",
"kanal": "SAKTI",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-033",
"id": "uQnhqan-Fd0",
"judul": "Perekaman kontrak",
"kanal": "KPPN Fakfak",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-034",
"id": "YeNNzcfP6mE",
"judul": "BAST kontraktual",
"kanal": "Arifin Indarto",
"mulai": 202,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-035",
"id": "mW0aBMcismM",
"judul": "Perekaman informasi TKDN",
"kanal": "KPPN Makassar I",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-036",
"id": "EwW7HyLYpxk",
"judul": "Pembuatan DRPP",
"kanal": "Pusdiklat Anggaran dan Perbendaharaan",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-037",
"id": "fpV-i8zKOMI",
"judul": "Penelaahan LPJ Bendahara",
"kanal": "Lambang Warna",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-040",
"id": "DfELG98Pya8",
"judul": "RPATA · Perekaman BAST",
"kanal": "KPPN Serang",
"mulai": 37,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-040",
"id": "DfELG98Pya8",
"judul": "RPATA · Perekaman SPP",
"kanal": "KPPN Serang",
"mulai": 92,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-041",
"id": "we9B9NN-3hE",
"judul": "Tutup buku GLP",
"kanal": "Berbagi itu Indah",
"mulai": 0,
"status": "kandidat_pratinjau"
},
{
"topik": "ts-041",
"id": "0c-ZhBKP7PE",
"judul": "Jurnal penyesuaian khusus",
"kanal": "SAKTI",
"mulai": 0,
"status": "kandidat_pratinjau"
}
],
"telusur": [
{
"id": "stok-bahan",
"akun": [
"117131",
"117111"
],
"judul": "Reklasifikasi stok bahan baku",
"tindakan": "Cek kode dan sisa barang per lapisan di Modul Persediaan. Cocokkan reklasifikasi keluar dan masuk. Pisahkan stok yang masih ada dari beban barang yang sudah dipakai.",
"bukti": "Kartu barang, rincian per lapisan, dasar reklasifikasi, transaksi keluar dan masuk, Neraca Percobaan Akrual.",
"rujukan": [
"TDL",
"BMN"
]
},
{
"id": "telusur-kredit",
"akun": [
"593131",
"593111"
],
"judul": "Saldo kredit beban bahan baku",
"tindakan": "Telusuri pemakaian, reklasifikasi dan pembalikan sampai ditemukan pengurang beban yang berlebih. Jangan tambah kredit 593131.",
"bukti": "Buku besar, referensi pemakaian, dua jurnal yang diduga ganda dan bukti koreksi.",
"rujukan": [
"TDL",
"GLP"
]
},
{
"id": "mutasi-glp",
"akun": [
"212112"
],
"judul": "Rekonsiliasi mutasi GLP dan saldo akhir",
"tindakan": "Padankan saldo awal, mutasi debit dan kredit seluruh sumber serta saldo akhir per tagihan. Neto jurnal manual dan saldo akhir merupakan dua ukuran berbeda.",
"bukti": "Saldo awal, daftar jurnal GLP, Buku Besar Akrual lengkap, kontrak atau tagihan dan status pembayaran.",
"rujukan": [
"SAI",
"UTIL"
]
},
{
"id": "sewa-balik",
"akun": [
"219211",
"425131"
],
"judul": "Koreksi salah arah jurnal balik sewa tanah",
"tindakan": "Cek pembatalan entri salah dan pembalikan yang semestinya secara terpisah. Hitung ulang saldo setelah setiap tindakan. Pastikan objek sewa tanah dan 425131 sesuai. Hindari koreksi ganda jika sistem sudah membatalkan atau membalik jurnal.",
"bukti": "Memo awal, referensi entri salah, bukti pembatalan, periode sewa dan buku besar sesudah pemrosesan.",
"rujukan": [
"SAI",
"SEWA",
"GLP"
]
},
{
"id": "sewa-sisa",
"akun": [
"219211"
],
"judul": "Saldo tersisa setelah jurnal balik",
"tindakan": "Pisahkan saldo kontrak lama dan penerimaan baru per objek serta masa hak. Saldo akhir dapat berasal dari kontrak lain.",
"bukti": "Rincian kontrak, saldo awal, bukti pembalikan dan jadwal pengakuan hak setiap periode.",
"rujukan": [
"SAI",
"SEWA"
]
},
{
"id": "telusur-mess",
"akun": [
"391116"
],
"judul": "Reklasifikasi rumah dinas menjadi mess",
"tindakan": "Cocokkan perubahan klasifikasi, nilai sebelum dan sesudah serta jurnal per NUP. Konfirmasi mutasi aset sebelum memutuskan koreksi.",
"bukti": "Persetujuan atau BA, kartu BMN, NUP lama dan baru, daftar penyusutan, jurnal serta buku besar.",
"rujukan": [
"BMN",
"AKR",
"TDL"
]
},
{
"id": "telusur-lelang",
"akun": [
"596111",
"425129"
],
"judul": "Pelepasan aset dan pendapatan lelang",
"tindakan": "Periksa nilai buku aset yang dilepas dan objek setoran lelang secara terpisah. Nilai buku dan hasil lelang tidak harus sama.",
"bukti": "Kartu BMN, persetujuan dan dokumen pelepasan, risalah lelang, BPN dan rincian akun penerimaan.",
"rujukan": [
"KAP",
"BMN",
"PNBP"
]
},
{
"id": "persekot-gaji",
"akun": [
"114211",
"115212",
"313121",
"425991"
],
"judul": "Potongan persekot melalui gaji",
"tindakan": "Telusuri resume tagihan, SP2D dan sisa uang muka per pegawai. Jurnal otomatis hanya untuk ditelusuri. Pisahkan buku kas dan akrual. Jangan rekam ulang.",
"bukti": "Register persekot, SPM beserta potongan, SP2D dan buku besar kas serta akrual.",
"rujukan": [
"SAI",
"AKR"
],
"jejak": {
"label": "Jurnal otomatis · hanya untuk dibaca",
"baris": [
{
"tahap": "Resume tagihan",
"buku": "Akrual",
"debit": "115212",
"kredit": "114211"
},
{
"tahap": "SP2D",
"buku": "Akrual",
"debit": "313121",
"kredit": "115212"
},
{
"tahap": "SP2D",
"buku": "Kas",
"debit": "313121",
"kredit": "425991"
}
]
}
},
{
"id": "persekot-billing",
"akun": [
"114211",
"425991"
],
"judul": "Penyelesaian persekot melalui billing",
"tindakan": "Cocokkan BPN, NTPN, pemilik saldo dan jurnal akrual dengan register persekot. Jika saldo belum turun, konfirmasi ke KPPN atau Aklap. Jangan ulangi setoran.",
"bukti": "BPN, bukti setoran yang sudah dibukukan, kartu angsuran, jurnal kas dan akrual serta hasil konfirmasi.",
"rujukan": [
"SAI",
"AKR",
"PNBP"
]
},
{
"id": "koreksi-ssbp",
"akun": [
"425917",
"425999"
],
"judul": "Koreksi akun setoran PNBP",
"tindakan": "Verifikasi objek dan akun tujuan. Ajukan koreksi dokumen penerimaan ke KPPN sesuai prosedur. Kode yang ditampilkan hanya untuk pencarian. Tujuan koreksi mengikuti substansi setoran.",
"bukti": "BPN/NTPN, dasar klasifikasi, permohonan koreksi, rincian perbaikan, bukti hasil dan laporan sesudahnya.",
"rujukan": [
"PNBP",
"TDL"
]
},
{
"id": "jurnal-ganda",
"akun": [],
"judul": "Pemeriksaan jurnal ganda",
"tindakan": "Kelompokkan tiap jurnal menurut identitas dokumen, periode dan pasangan akun. Dua baris bernilai sama dapat merupakan sisi debit dan kredit satu jurnal.",
"bukti": "Daftar JM, dokumen tiap transaksi, memo dan otorisasi, riwayat koreksi dan buku besar setelah posting.",
"rujukan": [
"GLP",
"SAI"
]
},
{
"id": "resiprokal",
"akun": [],
"judul": "Rekonsiliasi transaksi resiprokal",
"tindakan": "Cocokkan pihak, periode, NTPN atau SP2D dan penandaan transaksi. Nilai selisih belum tentu sama dengan nilai jurnal yang diperlukan.",
"bukti": "Daftar pembanding per dokumen, bukti transaksi dan setoran, hasil konfirmasi mitra, status penandaan terbaru.",
"rujukan": [
"RES",
"SAI"
]
}
]
};
