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
  { id: 'library', label: 'Aklap Library', ikon: 'buku', ket: 'Troubleshooting, istilah, dan regulasi', anak: [
    { hal: 'hal-buku', label: 'Troubleshooting' },
    { hal: 'hal-istilah', label: 'Panduan Istilah' },
    { hal: 'hal-regulasi', label: 'Regulasi' }
  ] },
  { id: 'journal', label: 'Aklap Journal', ikon: 'jurnal', ket: 'Panduan dan simulasi jurnal', anak: [{ hal: 'hal-journal', label: 'Aklap Journal' }] },
  { id: 'care', label: 'Aklap Care', ikon: 'headset', ket: 'Narahubung satker', anak: [{ hal: 'hal-care', label: 'Aklap Care' }] },
  { id: 'feedback', label: 'Aklap Feedback', ikon: 'chat', ket: 'Usulkan perbaikan', anak: [{ hal: 'hal-feedback', label: 'Aklap Feedback' }] },
  { id: 'update', label: 'Aklap Update', ikon: 'megafon', ket: 'Pengumuman dan informasi terkini', anak: [{ hal: 'hal-update', label: 'Aklap Update' }] }
];
/* Batch III tahap C (III-394, 400, 407, 412): Monitor terpadu. Admin Aklap melihat satu halaman Monitoring tanpa baris tab;
   Super Admin tepat tiga tab: Monitoring, Verifikasi, Kelola Data. Cek Telaah, Jenis Telaah dan Monitoring LO tetap ada sebagai
   halaman rincian (dibuka dari pencarian, angka per jenis, atau tombol Susun Pesan), tetapi tidak lagi menjadi tab.
   Hak sebenarnya ditegakkan RLS dan fungsi basis data; menu hanya kemudahan tampilan. */
(() => {
  const peran = (window.AK_AKSES || {}).peran || [], m = window.AK_MENU[1];
  const rinci = [{ hal: 'hal-satker', label: 'Cek Telaah', sembunyi: true }, { hal: 'hal-jenis', label: 'Jenis Telaah', sembunyi: true }, { hal: 'hal-lo', label: 'Monitoring LO', sembunyi: true }];
  if (peran.includes('super_admin')) m.anak = [{ hal: 'beranda', label: 'Monitoring' }, { hal: 'hal-verifikasi', label: 'Verifikasi' }, { hal: 'hal-kelola', label: 'Kelola Data' }, ...rinci];
  else if (peran.includes('admin_aklap')) m.anak = [{ hal: 'beranda', label: 'Monitoring' }, ...rinci];
  /* III-477 M03: Satker satu halaman unitnya, tanpa empat tab lama. Cek Telaah tetap halaman rincian; Jenis Telaah dan
     Monitoring LO lintas unit tidak ditawarkan (alamat lamanya dialihkan di alamat-lama.js). */
  else if (peran.length) m.anak = [{ hal: 'beranda', label: 'Monitoring' }, rinci[0]];
  /* Tahap F (III-196–210): LK Eselon I bersama untuk Admin Aklap dan Super Admin. */
  if (peran.includes('super_admin') || peran.includes('admin_aklap')) {
    const st = window.AK_MENU.find((x) => x.id === 'lk');
    /* IV-034: pusat langsung ke LK Eselon I, tanpa pemilih LK UAKPA. */
    if (st) { st.anak = [{ hal: 'hal-lk-e1', label: 'Studio Laporan Keuangan' }]; st.ket = 'Susun LK Eselon I bersama tim'; }
  }
})();
