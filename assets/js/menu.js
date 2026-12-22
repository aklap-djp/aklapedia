/* Satu-satunya sumber menu Aklapedia: delapan modul dan halaman di dalamnya.
   `hal` adalah id <section data-seksi> sekaligus nilai #hal= di alamat. Id lama (beranda, hal-satker, hal-jenis,
   hal-wilayah, hal-istilah, hal-buku) jangan diganti supaya tautan yang sudah beredar tetap berfungsi. */
window.AK_MENU = [
  { id: 'monitor', label: 'Aklap Monitor', judul: 'Telaah MyIntress', ikon: 'dashboard', ket: 'Dashboard Telaah MyIntress', anak: [
    { hal: 'beranda', label: 'Beranda' },
    { hal: 'hal-satker', label: 'Cek Telaah' },
    { hal: 'hal-jenis', label: 'Jenis Telaah' },
    { hal: 'hal-wilayah', label: 'Wilayah & Satker' }
  ] },
  { id: 'library', label: 'Aklap Library', ikon: 'buku', ket: 'Regulasi, pedoman, dan materi sosialisasi', anak: [
    { hal: 'hal-buku', label: 'Buku Troubleshooting' },
    { hal: 'hal-istilah', label: 'Panduan Istilah' },
    { hal: 'hal-regulasi', label: 'Regulasi' },
    { hal: 'hal-pedoman', label: 'Pedoman' },
    { hal: 'hal-materi', label: 'Materi Sosialisasi' }
  ] },
  { id: 'insight', label: 'Aklap Insight', ikon: 'lampu', ket: 'Artikel dan pembahasan kasus akuntansi', anak: [{ hal: 'hal-insight', label: 'Aklap Insight' }] },
  { id: 'journal', label: 'Aklap Journal', ikon: 'jurnal', ket: 'Panduan dan simulasi jurnal', anak: [{ hal: 'hal-journal', label: 'Aklap Journal' }] },
  { id: 'calendar', label: 'Aklap Calendar', ikon: 'kalender', ket: 'Jadwal dan tenggat pelaporan', anak: [{ hal: 'hal-calendar', label: 'Aklap Calendar' }] },
  { id: 'care', label: 'Aklap Care', ikon: 'headset', ket: 'Konsultasi dan direktori LO', anak: [
    { hal: 'hal-care', label: 'Konsultasi' },
    { hal: 'hal-lo', label: 'Direktori LO' }
  ] },
  { id: 'academy', label: 'Aklap Academy', ikon: 'toga', ket: 'Video tutorial dan pembelajaran', anak: [{ hal: 'hal-academy', label: 'Aklap Academy' }] },
  { id: 'update', label: 'Aklap Update', ikon: 'megafon', ket: 'Pengumuman dan informasi terkini', anak: [{ hal: 'hal-update', label: 'Aklap Update' }] }
];
