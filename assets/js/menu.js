/* Satu-satunya sumber menu Aklapedia: lima modul (keputusan pemilik 22 Des 2026: Insight, Calendar, dan Academy tidak dipakai) dan halaman di dalamnya, ditambah Beranda.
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
  { id: 'journal', label: 'Aklap Journal', ikon: 'jurnal', ket: 'Panduan dan simulasi jurnal', anak: [{ hal: 'hal-journal', label: 'Aklap Journal' }] },
  { id: 'care', label: 'Aklap Care', ikon: 'headset', ket: 'Narahubung satker', anak: [{ hal: 'hal-care', label: 'Aklap Care' }] },
  { id: 'update', label: 'Aklap Update', ikon: 'megafon', ket: 'Pengumuman dan informasi terkini', anak: [{ hal: 'hal-update', label: 'Aklap Update' }] },
  { id: 'home', label: 'Beranda', ikon: 'rumah', ket: 'Halaman depan Aklapedia', sidebar: false, anak: [{ hal: 'hal-home', label: 'Beranda' }] }
];
