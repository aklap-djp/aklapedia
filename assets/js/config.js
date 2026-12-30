/* Konfigurasi Aklapedia untuk frontend (GitHub Pages). Berkas ini publik.
   Isi hanya dua nilai yang memang boleh publik: Project URL dan Publishable key (atau anon key) Supabase.
   JANGAN pernah menaruh service_role key, secret key, password database, atau kunci SMTP/Resend di sini.
   Letaknya di dashboard Supabase: Project Settings > API Keys (dan Project Settings > Data API untuk URL). */
window.AKLAP_CONFIG = {
  supabaseUrl: '',          // contoh: 'https://abcdefghijklmnop.supabase.co'
  supabaseKey: '',          // Publishable key (sb_publishable_...) atau anon key (eyJ...)
  siteUrl: 'https://aklap-djp.github.io/aklapedia/',
  domain: 'kemenkeu.go.id',     // pendaftaran baru; akun lama @pajak.go.id tetap bisa masuk
  idleMenit: 30,            // keluar otomatis bila tidak ada aktivitas (dijalankan di peramban; lihat docs/SUPABASE.md)
  sesiMaksJam: 12,          // batas absolut juga ditegakkan di basis data (aklap.sesi_sah)
  otpMenit: 10,
  kirimUlangDetik: 60,
  passwordMin: 8,
  versi: 'dev'              // IV-039: diisi SHA build oleh workflow Deploy Pages; dipakai untuk memecah cache aset
};
