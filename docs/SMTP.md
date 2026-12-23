# Email OTP: SMTP untuk Supabase Auth

Pengirim email bawaan Supabase hanya untuk uji: **2 email per jam** untuk seluruh proyek, dan hanya ke alamat anggota tim proyek. Untuk pendaftaran dan lupa password sungguhan, Supabase harus memakai SMTP sendiri (fitur ini tersedia di paket Free).

Aklapedia tidak menyimpan atau mengirim email sendiri. Supabase Auth membuat kode, menyimpan hash-nya, dan mengirim email lewat SMTP yang diatur di dashboard. Kunci SMTP hanya diisi di dashboard Supabase, tidak di repositori, tidak di frontend, tidak di GitHub.

## Pilihan

| Pilihan | Biaya | Syarat | Catatan |
|---|---|---|---|
| **SMTP resmi DJP** | Rp0 | akun SMTP layanan dari unit TIK, pengirim misalnya `no-reply.aklapedia@pajak.go.id` | Paling sesuai untuk email kedinasan. Perlu permohonan ke TIK. |
| **Resend Free** | Rp0 | domain pengirim terverifikasi (catatan DNS SPF dan DKIM) | 3.000 email per bulan, 100 per hari. Pengirim `@pajak.go.id` butuh catatan DNS dari pengelola domain DJP. Tanpa itu, perlu domain lain milik unit. |
| SMTP Gmail pribadi | Rp0 | | Tidak disarankan: akun pribadi, batas harian, dan pengirim tidak resmi. |

Dengan Resend atau penyedia lain, alamat email penerima dan isi email (kode OTP) diproses layanan di luar DJP. Keputusan ini perlu persetujuan yang berwenang. Aklapedia belum dihubungkan ke SMTP mana pun; tidak ada kunci atau status koneksi yang dibuat di repositori ini.

## Langkah dengan Resend (setelah disetujui)

1. resend.com > daftar paket Free.
2. Domains > Add domain > masukkan domain pengirim. Tambahkan catatan DNS yang ditampilkan (MX/SPF dan DKIM, disarankan juga DMARC) di pengelola DNS domain itu. Tunggu status *Verified*.
3. API Keys > Create API key, izin *Sending access* saja, batasi ke domain tadi. Simpan langsung di dashboard Supabase (langkah 4); jangan ditulis di tempat lain.
4. Supabase > Authentication > Emails > SMTP Settings > *Enable custom SMTP*:
   - Sender email: `no-reply@<domain terverifikasi>`; Sender name: `Aklapedia`
   - Host `smtp.resend.com`, Port `465`, Username `resend`, Password: API key Resend
   - Minimum interval per user: 60 detik
5. Kirim uji: daftar dengan akun uji `@kemenkeu.go.id`. Catat hasilnya di [CHECKLIST-MANUAL.md](CHECKLIST-MANUAL.md).

## Langkah dengan SMTP resmi DJP

Isi host, port, username, dan password dari TIK di Authentication > Emails > SMTP Settings (langkah 4 di atas). Gunakan port 465 (SSL) atau 587 (STARTTLS) sesuai ketentuan TIK.

## Template email

Authentication > Emails > Templates. Tempel isi berkas berikut ke kolom *Message body*. Semua template hanya memuat kode `{{ .Token }}`, tanpa tautan login, agar pengguna terbiasa tidak mengeklik tautan masuk di email.

| Template Supabase | Berkas | Subjek |
|---|---|---|
| Confirm signup | `supabase/templates/konfirmasi-pendaftaran.html` | Kode pendaftaran Aklapedia |
| Magic link | `supabase/templates/kode-masuk.html` | Kode verifikasi Aklapedia |
| Reset password | `supabase/templates/atur-ulang-password.html` | Kode atur ulang password Aklapedia |

*Confirm signup* dikirim ke pendaftar baru; *Magic link* dikirim bila pendaftaran diulang untuk email yang sudah ada.
