/* Isi Aklap Update. Tambahkan kabar ke `item`; tampilan, urutan, kategori, pencarian, arsip, dan homepage menyesuaikan sendiri.
   Hanya item berstatus 'published' yang ditampilkan, tetapi SELURUH isi file ini tetap bisa dibaca publik.
   Jangan menaruh draf rahasia, data pribadi, atau materi internal di sini.

   { id, judul, kategori, deskripsi, terbit: 'YYYY-MM-DD', periode, sumber, url, tautan, penting: true, berakhir: 'YYYY-MM-DD', status: 'published' }
   Wajib   : id, judul, kategori, terbit, status. Yang lain boleh dikosongkan.
   url     = alamat https:// di luar. tautan = halaman di dalam Aklapedia, misalnya '#hal=hal-regulasi&reg=pmk-87-tahun-2026'.
   berakhir = setelah tanggal ini, item pindah sendiri ke Arsip. Kabar posisi data dibuat otomatis dari MI_META. */
window.AK_KONTEN = {
  'hal-update': { judul: 'Aklap Update', ket: 'Pengumuman dan informasi terkini.', kategori: ['Pengumuman', 'Deadline', 'Regulasi Terbaru', 'Pemutakhiran Data', 'Materi Baru'], item: [
    { id: 'periodisasi-2026-12-22', judul: 'Periodisasi indikator disesuaikan', kategori: 'Pemutakhiran Data', terbit: '2026-12-22', status: 'published', sumber: 'Daftar To Do List MyIntress, 22 Desember 2026',
      deskripsi: 'Periodisasi jenis telaah mengikuti MyIntress. Belum Catat SP2D Koreksi ditetapkan Bulanan, karena koreksi hanya bisa dicatat pada periode yang bersangkutan.', tautan: '#hal=hal-jenis' },
    { id: 'kamus-troubleshooting', judul: 'Kamus Troubleshooting', kategori: 'Materi Baru', terbit: '2026-12-22', status: 'published', sumber: 'Subbagian Akuntansi dan Pelaporan',
      deskripsi: 'Penyebab, langkah penyelesaian, dan rujukan untuk permasalahan akuntansi satker. Berstatus draf dan masih perlu validasi.', tautan: '#hal=hal-buku' },
    { id: 'pmk-87-2026', judul: 'PMK 87 Tahun 2026 berlaku sejak 11 Desember 2026', kategori: 'Regulasi Terbaru', terbit: '2026-12-11', periode: 'Akhir TA 2026', status: 'published', sumber: 'JDIH Kementerian Keuangan',
      deskripsi: 'Mekanisme pelaksanaan anggaran atas pekerjaan yang belum diselesaikan pada akhir tahun anggaran. Mencabut PMK 84 Tahun 2025 beserta perubahannya.', tautan: '#hal=hal-regulasi&reg=pmk-87-tahun-2026' }
  ] },
  /* Tiga modul di bawah belum memiliki materi resmi. Halamannya utuh dengan keadaan kosong yang jujur; jangan diisi contoh rekaan. */
  'hal-insight': { judul: 'Aklap Insight', ket: 'Artikel dan pembahasan kasus akuntansi.', kategori: [], item: [],
    kosong: 'Artikel dan pembahasan kasus akan ditampilkan setelah materinya disusun dan disetujui Subbagian Akuntansi dan Pelaporan.' },
  'hal-calendar': { judul: 'Aklap Calendar', ket: 'Jadwal dan tenggat pelaporan.', kategori: [], item: [],
    kosong: 'Jadwal dan tenggat hanya ditampilkan dari sumber resmi yang sudah diverifikasi. Untuk sementara, ikuti surat dan pengumuman resmi.' },
  'hal-academy': { judul: 'Aklap Academy', ket: 'Video tutorial dan pembelajaran.', kategori: [], item: [],
    kosong: 'Video tutorial dan materi pembelajaran akan ditampilkan setelah materinya tersedia dan diizinkan untuk dibagikan.' }
};