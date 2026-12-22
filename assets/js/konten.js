/* Isi modul Aklapedia. Tambahkan materi ke `item`; tampilan, pencarian, dan kategori menyesuaikan sendiri.
   Hanya item berstatus 'published' yang ditampilkan, tetapi SELURUH isi file ini tetap bisa dibaca publik.
   Jangan menaruh draf rahasia, data pribadi, atau materi internal di sini.

   Item umum : { id, judul, kategori, deskripsi, url, terbit: 'YYYY-MM-DD', sumber, status: 'published' }
   `url` boleh kosong, alamat https://, atau path relatif di repositori ini.
   `rujukan` menunjuk halaman yang sudah ada; `bk` adalah id bagian di Buku Troubleshooting. */
window.AK_KONTEN = {
  'hal-regulasi': { judul: 'Regulasi', ket: 'Peraturan yang menjadi dasar akuntansi dan pelaporan keuangan.', kategori: [], item: [] },
  'hal-pedoman': { judul: 'Pedoman', ket: 'Pedoman dan petunjuk teknis untuk satker.', kategori: [], item: [],
    rujukan: [{ label: 'Buku Troubleshooting SAKTI', ket: 'Panduan pemecahan masalah SAKTI, pemutakhiran 2026', hal: 'hal-buku' }] },
  'hal-materi': { judul: 'Materi Sosialisasi', ket: 'Bahan paparan dan materi sosialisasi.', kategori: [], item: [] },
  'hal-update': { judul: 'Aklap Update', ket: 'Pengumuman dan informasi terkini.', kategori: ['Pengumuman', 'Informasi'], item: [] }
};
