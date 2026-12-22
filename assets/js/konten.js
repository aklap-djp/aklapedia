/* Isi modul Aklapedia. Tambahkan materi ke `item`; tampilan, pencarian, dan kategori menyesuaikan sendiri.
   Hanya item berstatus 'published' yang ditampilkan, tetapi SELURUH isi file ini tetap bisa dibaca publik.
   Jangan menaruh draf rahasia, data pribadi, atau materi internal di sini.

   Item umum : { id, judul, kategori, deskripsi, url, terbit: 'YYYY-MM-DD', sumber, status: 'published' }
   Kalender  : { id, judul, kategori, mulai: 'YYYY-MM-DD', selesai: 'YYYY-MM-DD', deskripsi, url, sumber, status }
   `url` boleh kosong, alamat https://, atau path relatif di repositori ini.
   `rujukan` menunjuk halaman yang sudah ada; `bk` adalah id bagian di Buku Troubleshooting. */
window.AK_KONTEN = {
  'hal-regulasi': { judul: 'Regulasi', ket: 'Peraturan yang menjadi dasar akuntansi dan pelaporan keuangan.', kategori: [], item: [] },
  'hal-pedoman': { judul: 'Pedoman', ket: 'Pedoman dan petunjuk teknis untuk satker.', kategori: [], item: [],
    rujukan: [{ label: 'Buku Troubleshooting SAKTI', ket: 'Panduan pemecahan masalah SAKTI, pemutakhiran 2026', hal: 'hal-buku' }] },
  'hal-materi': { judul: 'Materi Sosialisasi', ket: 'Bahan paparan dan materi sosialisasi.', kategori: [], item: [] },
  'hal-insight': { judul: 'Aklap Insight', ket: 'Artikel dan pembahasan kasus akuntansi.', kategori: ['Artikel', 'Pembahasan kasus'], item: [],
    rujukan: [
      { label: 'Indeks kasus A1–B17', ket: 'Kasus SAKTI yang sudah dibahas di Buku Troubleshooting', hal: 'hal-buku', bk: 'bk-indeks' },
      { label: 'Bagian C: Telaah akun', ket: 'Telaah akun pada akhir periode', hal: 'hal-buku', bk: 'bk-c' }
    ] },
  'hal-journal': { judul: 'Aklap Journal', ket: 'Panduan dan simulasi jurnal.', kategori: ['Panduan jurnal', 'Simulasi jurnal'], item: [],
    rujukan: [
      { label: 'Contoh jurnal penyesuaian akhir tahun', ket: 'Buku Troubleshooting, Bagian C', hal: 'hal-buku', bk: 'bk-g-contoh-jurnal-penyesuaian-akhir-tahun' },
      { label: 'Pemeriksaan jurnal di SAKTI', ket: 'Buku Troubleshooting, Bagian C', hal: 'hal-buku', bk: 'bk-g-pemeriksaan-jurnal-di-sakti' }
    ] },
  'hal-calendar': { judul: 'Aklap Calendar', ket: 'Jadwal dan tenggat pelaporan.', kategori: ['Jadwal', 'Tenggat'], item: [], kalender: true,
    rujukan: [{ label: 'Jadwal pelaporan', ket: 'Ketentuan jadwal di Buku Troubleshooting, Alur Rekonsiliasi', hal: 'hal-buku', bk: 'bk-alur-jadwal-pelaporan' }] },
  'hal-lo': { judul: 'Direktori LO', ket: 'Daftar liaison officer pendamping satker.', kategori: [], item: [],
    kosong: 'Daftar LO akan ditampilkan setelah data resminya tersedia dan disetujui untuk dipublikasikan.',
    rujukan: [{ label: 'Konsultasi', ket: 'Sementara ini, gunakan kanal WhatsApp di Aklap Care', hal: 'hal-care' }] },
  'hal-academy': { judul: 'Aklap Academy', ket: 'Video tutorial dan pembelajaran.', kategori: ['Video tutorial', 'Modul pembelajaran'], item: [],
    rujukan: [{ label: 'Panduan bergambar', ket: 'Alur kerja bergambar di Buku Troubleshooting', hal: 'hal-buku', bk: 'bk-panduan-bergambar' }] },
  'hal-update': { judul: 'Aklap Update', ket: 'Pengumuman dan informasi terkini.', kategori: ['Pengumuman', 'Informasi'], item: [] }
};
