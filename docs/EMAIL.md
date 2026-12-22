# Layanan email OTP

Aklapedia mengirim tiga jenis email: kode registrasi, kode pengaturan ulang password, dan pemberitahuan bahwa password telah diubah. Isinya mengikuti templat di brief v2 (`server/lib/mail.js`), dengan versi teks dan HTML, tanpa piksel pelacak, tanpa tautan.

## Pengembangan dan uji: mail sandbox lokal

`AKLAP_MAIL_TRANSPORT=file` (bawaan di mode pengembangan). Setiap email ditulis sebagai berkas JSON ke `AKLAP_MAIL_OUTBOX` (bawaan `server/var/outbox/`, diabaikan git). Tidak ada koneksi keluar dan tidak ada email ke pegawai sungguhan. Uji otomatis juga memakai transport ini.

Bila ingin melihat email di kotak masuk tiruan, jalankan mail catcher lokal (misalnya Mailpit di `localhost:1025`) lalu:

```
AKLAP_MAIL_TRANSPORT=smtp
SMTP_HOST=127.0.0.1
SMTP_PORT=1025
SMTP_REQUIRE_TLS=false
MAIL_FROM="Aklapedia (uji) <no-reply@aklapedia.invalid>"
```

## Produksi: relay resmi

Belum ada yang disiapkan. Yang dibutuhkan dari unit TI / pengelola email DJP:

| Kebutuhan | Keterangan |
|---|---|
| Relay SMTP yang disetujui | host, port (587 STARTTLS atau 465 TLS), dan akun layanan khusus aplikasi. Bukan akun email pribadi pegawai, bukan Gmail pribadi. |
| Alamat pengirim | misalnya `no-reply-aklapedia@pajak.go.id`, disahkan pengelola domain. Isi `MAIL_FROM`; `MAIL_REPLY_TO` bila ada kotak helpdesk. |
| Deliverability | SPF, DKIM, dan DMARC untuk alamat pengirim, serta pengecualian filter spam/karantina internal untuk pengirim ini. |
| Batas kirim | perkiraan: satu email per registrasi/reset, dengan batas aplikasi 5 per alamat per jam. |
| Kredensial | `SMTP_USER` dan `SMTP_PASS` hanya di secret manager atau variabel lingkungan server. Tidak pernah di repositori, HTML, atau JavaScript. |

Setelah relay tersedia: set `AKLAP_MAIL_TRANSPORT=smtp` dan variabel `SMTP_*`, lalu uji ke satu kotak masuk uji yang diizinkan sebelum dibuka untuk pegawai. Uji dengan transport `file` tidak membuktikan email sampai ke kotak masuk `@pajak.go.id`.

## Perilaku saat email gagal

Bila relay menolak atau tidak menjawab, halaman tetap menampilkan pesan generik ("Jika alamat ini dapat digunakan, kode verifikasi akan dikirim…"), tidak pernah menyatakan email berhasil terkirim, dan kegagalan dicatat di log server sebagai `{"jenis":"mail","hasil":"gagal"}` tanpa isi kode. Pengguna bisa meminta kirim ulang setelah 60 detik. Pantau log ini di produksi.
