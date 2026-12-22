/* Satu-satunya sumber menu Aklapedia: delapan menu utama (urutan sesuai brief v2) dan halaman di dalamnya, ditambah Beranda.
   Beranda (`sidebar: false`) tidak tampil di sidebar; dibuka lewat logo. Setelah masuk, halaman awal adalah Aklap Monitor.
   `hal` adalah id <section data-seksi> sekaligus nilai #hal= di alamat. Id lama (beranda, hal-satker, hal-jenis,
   hal-istilah, hal-buku) jangan diganti supaya tautan yang sudah beredar tetap berfungsi. */
window.AK_MENU = [
  { id: 'monitor', label: 'Aklap Monitor', judul: 'Monitoring dan Telaah Akuntansi', ikon: 'dashboard', ket: 'Monitoring dan Telaah Akuntansi', anak: [
    { hal: 'beranda', label: 'Ringkasan' },
    { hal: 'hal-satker', label: 'Cek Telaah' },
    { hal: 'hal-jenis', label: 'Jenis Telaah' },
    { hal: 'hal-lo', label: 'Monitoring LO' }
  ] },
  { id: 'library', label: 'Aklap Library', ikon: 'buku', ket: 'Kamus Troubleshooting, istilah, dan regulasi', anak: [
    { hal: 'hal-buku', label: 'Kamus Troubleshooting' },
    { hal: 'hal-istilah', label: 'Panduan Istilah' },
    { hal: 'hal-regulasi', label: 'Regulasi' }
  ] },
  { id: 'insight', label: 'Aklap Insight', ikon: 'lampu', ket: 'Artikel dan pembahasan kasus akuntansi', anak: [{ hal: 'hal-insight', label: 'Aklap Insight' }] },
  { id: 'journal', label: 'Aklap Journal', ikon: 'jurnal', ket: 'Panduan dan simulasi jurnal', anak: [{ hal: 'hal-journal', label: 'Aklap Journal' }] },
  { id: 'calendar', label: 'Aklap Calendar', ikon: 'kalender', ket: 'Jadwal dan tenggat pelaporan', anak: [{ hal: 'hal-calendar', label: 'Aklap Calendar' }] },
  { id: 'care', label: 'Aklap Care', ikon: 'headset', ket: 'Narahubung satker', anak: [{ hal: 'hal-care', label: 'Aklap Care' }] },
  { id: 'academy', label: 'Aklap Academy', ikon: 'toga', ket: 'Video tutorial dan pembelajaran', anak: [{ hal: 'hal-academy', label: 'Aklap Academy' }] },
  { id: 'update', label: 'Aklap Update', ikon: 'megafon', ket: 'Pengumuman dan informasi terkini', anak: [{ hal: 'hal-update', label: 'Aklap Update' }] },
  { id: 'home', label: 'Beranda', ikon: 'rumah', ket: 'Halaman depan Aklapedia', sidebar: false, anak: [{ hal: 'hal-home', label: 'Beranda' }] }
];
