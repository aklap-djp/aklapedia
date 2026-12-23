# Menyiapkan Supabase untuk Aklapedia (paket Free, Rp0)

Panduan ini membuat **proyek uji** dengan data sintetis. Jangan memasukkan data telaah asli, daftar LO asli, atau akun kedinasan sungguhan sebelum penggunaan layanan cloud pihak ketiga untuk data kedinasan disetujui.

Nama menu mengikuti dashboard Supabase per Desember 2026. Bila letaknya bergeser, gunakan kotak pencarian di dashboard dengan nama setelan yang sama.

## Ringkasan arsitektur

| Bagian | Tempat | Isi |
|---|---|---|
| Frontend statis | GitHub Pages, jalur `/telaah-myintress/` | `index.html`, `masuk/`, `assets/`. Hanya Project URL dan Publishable key. |
| Login | Supabase Auth | Daftar dengan kode OTP email, masuk dengan password, lupa password dengan kode. |
| Data | PostgreSQL Supabase + Row Level Security | Tabel `public.*`; fungsi pembantu di schema `aklap` (tidak dibuka ke Data API). |
| Pembatas domain | Hook *Before User Created* + trigger `aklap.user_baru` | Pendaftaran baru hanya `@kemenkeu.go.id` persis. Akun `@pajak.go.id` yang sudah ada tetap berlaku. |
| Email OTP | SMTP sendiri (lihat [SMTP.md](SMTP.md)) | Pengirim bawaan Supabase hanya 2 email per jam, tidak cukup. |
| Isian ke Google Sheet | Edge Function `sinkron-sheet` + Apps Script bertoken | Lihat [APPS-SCRIPT.md](APPS-SCRIPT.md). |

## Langkah

1. **Buat proyek.** supabase.com > New project. Organisasi paket Free, region *Southeast Asia (Singapore)*. Buat password database yang panjang dan simpan di password manager. Password ini tidak dipakai Aklapedia dan tidak boleh ditulis di repositori.
2. **Jalankan migration.** SQL Editor > New query. Tempel dan jalankan berurutan:
   1. `supabase/migrations/20261222090000_aklapedia_inti.sql`
   2. `supabase/migrations/20261222090100_storage.sql`
   3. `supabase/migrations/20261222100000_kelola_akses.sql`
   4. `supabase/migrations/20261222120000_izin_service_role.sql`
   5. `supabase/migrations/20261223090000_domain_kemenkeu.sql`
   6. `supabase/migrations/20261223160000_verifikasi.sql` (VER-01, tahap 3 konsolidasi 23 Des). Jalankan setelah disetujui dan sebelum frontend tahap 3 di-deploy. Tanpa tabel ini portal tetap jalan; tombol Verifikasi dan angka Pengungkapan CaLK disembunyikan. Rollback ada di akhir berkas.
   7. `supabase/migrations/20261223170000_feedback.sql` (FDB-01 Aklap Feedback, tahap 5). Jalankan setelah disetujui. Tanpa tabel ini halaman Aklap Feedback menampilkan "belum aktif" dan formulir dikunci. Rollback ada di akhir berkas.
   8. `supabase/seed/sintetis.sql` (38 satker rekaan kode 99xxxx, 769 baris, 6 LO tanpa nomor)

   Alternatif dengan Supabase CLI: `supabase link --project-ref <ref>` lalu `supabase db push`, dan seed lewat SQL Editor.
3. **Data API.** Project Settings > Data API. *Exposed schemas* cukup `public` (bawaan). Jangan menambahkan `aklap`.
4. **Provider email.** Authentication > Sign In / Providers > Email:
   - Enable Email provider: aktif. *Confirm email*: aktif. *Secure email change*: aktif.
   - *Minimum password length*: **8** (diubah dari 15 atas keputusan pemilik, 23 Des 2026). *Password requirements*: biarkan tanpa syarat karakter (frasa panjang lebih mudah diingat).
   - *Email OTP Expiration*: **600** detik. *Email OTP Length*: **6**.
   - Provider lain (Google, GitHub, telepon, anonim): nonaktif.
   - *Allow new users to sign up*: aktif (pendaftaran memakai `signInWithOtp`). Pembatasan domain dilakukan hook di langkah 5.
5. **Hook domain.** Authentication > Hooks > Add hook > *Before User Created* > jenis *Postgres*, schema `public`, fungsi `hook_before_user_created`. Simpan dan aktifkan. Uji dengan mendaftar memakai email selain `@kemenkeu.go.id` (termasuk `@pajak.go.id`): harus ditolak dengan pesan "Gunakan alamat email kedinasan @kemenkeu.go.id."
6. **URL.** Authentication > URL Configuration. *Site URL*: `https://aklap-djp.github.io/telaah-myintress/`. *Redirect URLs*: `https://aklap-djp.github.io/telaah-myintress/masuk/` (Site URL sudah diizinkan dengan sendirinya). (Untuk uji lokal tambahkan `http://localhost:8080/telaah-myintress/**`.)
7. **SMTP dan template.** Ikuti [SMTP.md](SMTP.md). Setelah SMTP sendiri aktif, Authentication > Emails > Templates: tempel isi berkas di `supabase/templates/` (subjek ada di SMTP.md).
8. **Batas laju.** Authentication > Rate Limits (sebagian baru bisa diubah setelah SMTP sendiri aktif). Usulan awal:
   - *Emails sent*: 30 per jam (naikkan bila banyak pendaftar bersamaan).
   - *Token verifications*: 15 per 5 menit per IP.
   - *Sign-ups and sign-ins*: 30 per 5 menit per IP.
   - *Token refreshes*: biarkan bawaan.
9. **Sesi.** Authentication > Sessions: *Detect and revoke compromised refresh tokens* aktif, *Refresh token reuse interval* 10 detik. Di halaman yang sama: *Access token expiry time* **900** detik.
   - *Time-box user sessions* dan *Inactivity timeout* hanya ada di paket Pro. Aklapedia menggantinya: batas 12 jam ditegakkan basis data (`aklap.sesi_sah`, data kosong setelah 12 jam dan portal mengarah ke halaman masuk), keluar otomatis 30 menit tanpa aktivitas dijalankan di peramban (`assets/js/akun.js`).
10. **CAPTCHA (opsional).** Authentication > Attack Protection > Enable CAPTCHA protection (hCaptcha atau Cloudflare Turnstile, gratis). **Belum dipasang di halaman masuk.** Bila diaktifkan tanpa perubahan kode, pendaftaran dan login akan gagal. Aktifkan hanya bersama perubahan `masuk/masuk.js` (`options.captchaToken`) yang diuji terlebih dulu.
11. **Kunci untuk frontend.** Project Settings > API Keys > salin *Publishable key* (`sb_publishable_...`) dan Project URL. Isi di `assets/js/config.js` untuk uji lokal, atau sebagai Repository variables untuk deploy ([DEPLOYMENT.md](DEPLOYMENT.md)). Jangan pernah memakai *secret key* (`sb_secret_...`) atau `service_role` di frontend; `supabase-client.js` dan workflow deploy menolaknya.
12. **Super Admin pertama.** Bila SMTP sudah aktif, daftarkan akun Anda lewat halaman masuk sampai password dibuat. Tanpa SMTP sendiri, pengirim bawaan Supabase hanya mengirim ke alamat anggota tim organisasi Supabase, jadi buat akun pertama dari dashboard: Authentication > Users > Add user > Create new user, isi email `@kemenkeu.go.id` Anda, password khusus Aklapedia minimal 8 karakter (jangan password akun kedinasan), centang *Auto Confirm User*. Akun yang dibuat dengan cara ini berstatus `pending`, jadi aktifkan sekaligus beri peran di SQL Editor (berjalan sebagai pemilik basis data, di luar RLS):

    ```sql
    update public.profiles set status = 'active', password_set_at = now() where email = 'nama.anda@pajak.go.id';
    insert into public.user_roles (user_id, role, scope_type, catatan)
    select id, 'super_admin', 'nasional', 'Super Admin pertama, ditetapkan lewat SQL Editor'
    from public.profiles where email = 'nama.anda@pajak.go.id';
    ```

    Setelah itu peran lain diberikan dari portal: menu akun > **Kelola akses** (`admin/`). Super Admin dapat memberi dan mencabut peran beserta cakupannya, serta menonaktifkan atau mengaktifkan kembali akun; Admin AKLAP hanya melihat. Super Admin terakhir tidak bisa dicabut, dan status akun sendiri tidak bisa diubah. Pengguna baru selalu berperan `user` tanpa cakupan data. Domain `@pajak.go.id` tidak pernah memberi hak admin.
13. **Edge Function dan webhook.** Ikuti [APPS-SCRIPT.md](APPS-SCRIPT.md). Bagian ini boleh ditunda; isian tetap tersimpan di tabel `tindak_lanjut`.

## Peran dan cakupan

| Peran | Bisa | Cakupan data telaah |
|---|---|---|
| `super_admin` | semua; satu-satunya yang bisa menambah atau mencabut peran | sesuai baris cakupan |
| `admin_aklap` | membaca profil, peran, audit; mengelola konten dan direktori LO | sesuai baris cakupan |
| `editor` | mengelola pengumuman, library, panduan jurnal (termasuk draf) | sesuai baris cakupan |
| `lo` | membaca isian tindak lanjut di cakupannya | biasanya `kanwil` |
| `user` | membaca data dan mengisi tindak lanjut di cakupannya | `satker`, `kanwil`, atau `nasional`; tanpa cakupan = tidak ada data |

Cakupan disimpan di `user_roles.scope_type` dan `scope_kode`. Pengguna tidak bisa mengubah peran, cakupan, status, atau email-nya sendiri; trigger `aklap.jaga_profil` hanya mengizinkan perubahan `nama`.

## Setelan yang diminta dan ketersediaannya di paket Free

| Target | Free | Cara di Aklapedia |
|---|---|---|
| OTP 6 angka | ada | *Email OTP Length* 6 |
| OTP berlaku 10 menit | ada | *Email OTP Expiration* 600 |
| Kirim ulang setelah 60 detik | ada (tetap, per pengguna) | tombol kirim ulang juga menunggu 60 detik |
| Maksimal 5 percobaan per kode | **tidak ada** | Supabase membatasi verifikasi per IP (*Token verifications*). Diusulkan 15 per 5 menit. |
| OTP sekali pakai | ada (bawaan) | |
| Password minimal 8 | ada | setelan + pemeriksaan di halaman masuk |
| Tolak password bocor (HaveIBeenPwned) | **Pro** | tidak aktif |
| Sesi idle 30 menit | **Pro** | di peramban (`akun.js`); bukan pengaman server |
| Sesi maksimal 12 jam | **Pro** | ditegakkan RLS (`aklap.sesi_sah`) dan halaman keluar otomatis |
| Cabut semua sesi saat ganti password | ada | `signOut({ scope: 'global' })` setelah password baru; RLS memeriksa sesi masih ada |
| Batas laju | ada | Authentication > Rate Limits |
| CAPTCHA | ada | belum dipasang (langkah 10) |
| Hook domain | ada | `public.hook_before_user_created` |
| Custom SMTP | ada | wajib untuk pemakaian nyata |

Batas paket Free yang perlu diingat: 50.000 pengguna aktif per bulan, basis data 500 MB, storage 1 GB, egress 5 GB per bulan, 500.000 panggilan Edge Function per bulan, log audit Auth 24 jam (audit Aklapedia sendiri ada di `public.audit_logs`), dan **proyek dijeda setelah 7 hari tanpa aktivitas** (lihat [PEMELIHARAAN.md](PEMELIHARAAN.md)).

## Pergantian domain ke @kemenkeu.go.id (proyek yang sudah berjalan)

Keputusan pemilik, 23 Des 2026: pendaftaran baru hanya `@kemenkeu.go.id`, akun `@pajak.go.id` yang sudah ada tetap bisa masuk, lupa password, dan memakai peran serta cakupannya.

1. SQL Editor > New query. Tempel isi `supabase/migrations/20261223090000_domain_kemenkeu.sql`, jalankan. Hook di Authentication > Hooks tidak perlu diubah karena nama fungsinya sama.
2. Periksa: `select public.hook_before_user_created('{"user":{"email":"uji@pajak.go.id"}}'::jsonb);` harus berisi `error` 403, dan dengan `uji@kemenkeu.go.id` harus `{}`.
3. Deploy situs (workflow Deploy Pages) agar halaman masuk ikut berubah. Bila situs di-deploy sebelum langkah 1, pendaftaran `@kemenkeu.go.id` ditolak server sampai SQL dijalankan.
4. Super Admin dengan akun `@pajak.go.id` tetap bisa memakai Kelola akses. Bila nanti akun `@pajak.go.id` ingin dihentikan, buat dulu akun Super Admin `@kemenkeu.go.id`.

## Hal yang perlu diketahui

- `signInWithOtp` untuk email yang sudah aktif sama dengan login lewat email. Halaman masuk langsung mengeluarkan sesi itu dan meminta login dengan password, tetapi pemegang kotak surat tetap bisa masuk lewat kode. Ini setara dengan "lupa password" dan dapat diterima karena kotak surat kedinasan adalah faktor kepemilikan.
- Siapa pun bisa memulai pendaftaran untuk alamat `@kemenkeu.go.id` mana pun. Akun berstatus `pending` dan tidak bisa membaca data apa pun sampai pemilik email memasukkan kode dan membuat password. Akun pending lama dapat dibersihkan (PEMELIHARAAN.md).
- Access token yang sudah terbit tetap sah sampai kedaluwarsa (15 menit), tetapi RLS menolak data begitu sesinya dicabut, karena `aklap.sesi_sah` memeriksa tabel `auth.sessions`.
