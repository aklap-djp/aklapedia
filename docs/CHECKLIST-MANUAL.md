# Checklist uji manual (proyek Supabase uji, data sintetis)

Uji otomatis memakai tiruan Supabase Auth. Hal di bawah hanya bisa dipastikan pada proyek Supabase sungguhan dengan SMTP aktif. Gunakan akun uji `@kemenkeu.go.id` yang disetujui. Isi kolom Hasil dengan LULUS, GAGAL, atau catatan.

| No | Langkah | Harapan | Hasil |
|---|---|---|---|
| K01 | Daftar dengan `nama@gmail.com`, `nama@pajak.go.id`, dan `nama@kemenkeu.go.id.contoh.com` | Ditolak, tidak ada email terkirim, tidak ada baris di Authentication > Users | |
| K02 | Daftar dengan email uji `@kemenkeu.go.id` | Email kode 6 angka datang, templat Aklapedia, tanpa tautan | |
| K03 | Kode salah, lalu kode benar | Salah ditolak; benar membuka langkah Buat password | |
| K04 | Kode lebih dari 10 menit | Ditolak sebagai kedaluwarsa | |
| K05 | Kirim ulang sebelum 60 detik (lewat konsol peramban) | Ditolak batas waktu | |
| K06 | Setelah kode benar, sebelum password: buka portal di tab lain | Dikeluarkan ("Akun belum aktif"), tidak ada data | |
| K07 | Password 14 karakter, lalu 15+ karakter | 14 ditolak; 15+ diterima, akun aktif, diminta masuk | |
| K08 | Daftar ulang dengan email yang sudah aktif | Tidak ada akun kedua; diarahkan ke Masuk | |
| K09 | Masuk dengan password salah | Pesan generik, tanpa OTP | |
| K10 | Masuk dengan password benar | Portal terbuka tanpa OTP; akun tanpa cakupan melihat pemberitahuan akses | |
| K11 | Super Admin memberi cakupan satker 99xxxx | Hanya satker itu tampil di Aklap Monitor | |
| K11a | Super Admin membuka Kelola akses, memberi lalu mencabut akses satker, menonaktifkan lalu mengaktifkan akun uji | Perubahan tampil dan tercatat di Catatan perubahan; pengguna uji langsung terpengaruh | |
| K12 | Pengguna biasa mencoba `update user_roles` / `insert user_roles` lewat konsol (`akSupabase.from('user_roles')...`) | Ditolak | |
| K13 | Isi penjelasan Telaah Akun | Baris di `tindak_lanjut` dengan email dan satker yang benar; (bila webhook aktif) muncul di tab "Isian v2" | |
| K14 | Lupa password untuk email terdaftar dan tidak terdaftar | Pesan sama; email hanya untuk yang terdaftar | |
| K15 | Lupa password: login di dua peramban, atur ulang di salah satunya | Peramban lain kehilangan akses data; password lama ditolak | |
| K16 | Biarkan portal 30 menit tanpa aktivitas | Keluar otomatis | |
| K17 | Ubah `created_at` sesi (SQL) menjadi 13 jam lalu | Portal mengarah ke halaman masuk dalam 5 menit; data kosong | |
| K18 | Nonaktifkan akun (`profiles.status = 'disabled'`) | Tidak bisa masuk; sesi berjalan kehilangan data | |
| K19 | Keluar | Kembali ke halaman masuk; tombol kembali tidak menampilkan data | |
| K20 | Periksa hasil build workflow Pages (artifact) | Tidak ada `sb_secret_`, `service_role`, kunci SMTP, atau data asli | |
| K21 | Database > Advisors > Security Advisor | Tidak ada peringatan RLS dinonaktifkan atau fungsi tanpa `search_path` | |
| K22 | Tampilan ponsel dan mode gelap di peramban sungguhan | Warna navy-pink-gold terbaca, tidak ada yang terpotong | |
