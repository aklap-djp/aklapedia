/* Satu-satunya sumber menu Aklapedia: homepage, lima modul, dan halaman di dalamnya.
   `hal` adalah id <section data-seksi> sekaligus nilai #hal= di alamat. Id lama (beranda, hal-satker, hal-jenis,
   hal-istilah, hal-buku) jangan diganti supaya tautan yang sudah beredar tetap berfungsi. */
window.AK_MENU = [
  { id: 'home', label: 'Beranda', ikon: 'rumah', ket: 'Halaman depan Aklapedia', anak: [{ hal: 'hal-home', label: 'Beranda' }] },
  { id: 'monitor', label: 'Aklap Monitor', judul: 'Monitoring dan Telaah Akun', ikon: 'dashboard', ket: 'Monitoring dan Telaah Akun', anak: [
    { hal: 'beranda', label: 'Ringkasan' },
    { hal: 'hal-satker', label: 'Cek Telaah' },
    { hal: 'hal-jenis', label: 'Jenis Telaah' },
    { hal: 'hal-lo', label: 'Monitoring LO' }
  ] },
  { id: 'lk', label: 'Aklap Studio', judul: 'Studio Laporan Keuangan', ikon: 'lk', ket: 'Susun dan periksa LK UAKPA', anak: [{ hal: 'hal-lk', label: 'Studio Laporan Keuangan' }] },
  { id: 'library', label: 'Aklap Library', ikon: 'buku', ket: 'Kamus Troubleshooting, istilah, dan regulasi', anak: [
    { hal: 'hal-buku', label: 'Kamus Troubleshooting' },
    { hal: 'hal-istilah', label: 'Panduan Istilah' },
    { hal: 'hal-regulasi', label: 'Regulasi' }
  ] },
  { id: 'journal', label: 'Aklap Journal', ikon: 'jurnal', ket: 'Panduan dan simulasi jurnal', anak: [{ hal: 'hal-journal', label: 'Aklap Journal' }] },
  { id: 'care', label: 'Aklap Care', ikon: 'headset', ket: 'Narahubung satker', anak: [{ hal: 'hal-care', label: 'Aklap Care' }] },
  { id: 'feedback', label: 'Aklap Feedback', ikon: 'chat', ket: 'Usulkan perbaikan', anak: [{ hal: 'hal-feedback', label: 'Aklap Feedback' }] },
  { id: 'update', label: 'Aklap Update', ikon: 'megafon', ket: 'Pengumuman dan informasi terkini', anak: [{ hal: 'hal-update', label: 'Aklap Update' }] }
];
/* Batch III tahap B: Kelola Data hanya tampil bagi Super Admin. Hak sebenarnya ditegakkan RLS dan fungsi basis data. */
if (((window.AK_AKSES || {}).peran || []).includes('super_admin')) window.AK_MENU[1].anak.push({ hal: 'hal-kelola', label: 'Kelola Data' });
