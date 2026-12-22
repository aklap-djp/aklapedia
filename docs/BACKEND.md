# Backend autentikasi Aklapedia (v2)

Status: berjalan di lingkungan pengembangan dengan data sintetis dan mail sandbox lokal. **Belum siap produksi**: hosting, relay email, penugasan akses, dan penanganan paparan data lama menunggu keputusan pemilik dan persetujuan DJP (lihat [MIGRASI-DATA.md](MIGRASI-DATA.md)).

## Ringkasnya

- Satu server Node.js (`server/`) melayani halaman masuk, portal, data, dan API dari **satu origin**, di jalur `/telaah-myintress/`.
- Tanpa sesi sah, server hanya melayani `masuk/`, logo (`assets/brand/`), dan `assets/css/tokens.css`. Semua berkas lain, termasuk `index.html`, seluruh `assets/js/`, data telaah (`app/data.js`), daftar narahubung (`app/narahubung-data.js`), dan API, ditolak (303 ke halaman masuk, atau 401). Ini diperiksa di server pada **setiap** permintaan; tidak ada overlay login di klien.
- Data telaah tidak lagi ada di `index.html` maupun repositori. Server membacanya dari folder data (`AKLAP_DATA_DIR`) dan menyaringnya menurut peran pengguna sebelum dikirim.
- Dependensi runtime: Node.js ≥ 22.13 (SQLite bawaan `node:sqlite`, `crypto.scrypt`) dan `nodemailer` untuk SMTP. `jsdom` hanya untuk uji.

## Menjalankan di komputer sendiri

```
npm install
npm start                       # http://localhost:8080/telaah-myintress/
```

Tanpa `.env`, server memakai mode pengembangan: data sintetis (`data/sintetis/`), email ditulis ke `server/var/outbox/` (tidak ada email yang keluar), rahasia OTP/token acak setiap start.

1. Buka `http://localhost:8080/telaah-myintress/`, pilih **Daftar**, isi alamat `nama@pajak.go.id` apa saja (tidak ada email sungguhan yang dikirim).
2. Ambil kode 6 angka dari berkas terbaru di `server/var/outbox/`.
3. Buat password, lalu masuk.
4. Akun baru belum punya akses data, jadi Aklap Monitor menampilkan pemberitahuan. Beri akses lewat baris perintah:

```
npm run admin -- akses-beri nama@pajak.go.id nasional --oleh "Kasubbag Aklap"
npm run admin -- daftar
```

Uji otomatis: `npm test` (23 uji; satu uji opsional memakai data asli, lihat di bawah).

## Alur

| Alur | Langkah | Catatan |
|---|---|---|
| Registrasi | email → OTP → buat password + konfirmasi → akun aktif → halaman masuk | Akun baru dibuat hanya setelah kedua tahap berhasil. Email yang sudah terdaftar mendapat respons yang sama persis, tanpa email. |
| Masuk | email + password → sesi | Tanpa OTP. Akun nonaktif ditolak dengan pesan yang sama dengan password salah. |
| Lupa password | email → OTP reset → password baru → semua sesi lama dicabut → halaman masuk | Email tak terdaftar mendapat respons yang sama, tanpa email dan tanpa akun baru. Notifikasi "password telah diubah" dikirim (tanpa kode). |
| Keluar | `POST auth/logout` | Sesi dicabut di server, cookie dihapus, `Clear-Site-Data: "cache"`. |

Tidak ada jalan pintas admin untuk masuk atau mengganti password orang lain. Pegawai yang tidak bisa membuka email kedinasan diarahkan ke helpdesk resmi.

## API

Semua `POST` wajib `Content-Type: application/json` dan header `Origin` sama dengan `AKLAP_ORIGIN`. `POST` yang butuh sesi juga wajib `X-CSRF-Token` (didapat dari `GET auth/session`). Semua respons `Cache-Control: no-store`.

| Method dan jalur (di bawah `/telaah-myintress/`) | Masukan | Keluaran |
|---|---|---|
| `POST auth/register/start` | `email` | 202 generik + `challengeId`, email tersamar. 400 bila bukan `@pajak.go.id`. 429 bila dibatasi. |
| `POST auth/register/verify` | `challengeId`, `code` | 200 + cookie grant HttpOnly (10 menit, sekali pakai, hanya untuk `auth/`). Bukan sesi. |
| `POST auth/register/complete` | `password`, `konfirmasi` (+ cookie grant) | 201, akun aktif |
| `POST auth/login` | `email`, `password`, `next` | 200 + cookie sesi; `tujuan` hanya jalur di dalam portal. 401 generik, 429 bila dibatasi. |
| `GET auth/session` | cookie sesi | 200 `{email, peran, cakupan, csrf, berakhir}`; 401. Tidak memperpanjang masa idle. |
| `POST auth/logout` | sesi + CSRF | 204 |
| `POST auth/reset/start` · `reset/verify` · `reset/complete` | sama dengan registrasi | 202 · 200 · 204 |
| `POST auth/challenge/resend` | `challengeId` | 202 generik; 429 + `Retry-After` selama jeda 60 detik. Kode lama langsung batal. |
| `POST auth/challenge/cancel` | `challengeId` | 204 (dipakai tombol "Ubah email") |
| `GET app/data.js` | sesi | `MI_META`, `MI_DATA` sesuai cakupan, `AK_AKSES` |
| `GET app/narahubung-data.js` | sesi | `AK_LO` |
| `POST api/followups` | sesi + CSRF; `id_baris`, `status`, `penjelasan` | 201. Baris harus ada di data dan dalam cakupan pengguna; satker diambil dari data, pengisi dari sesi. 403 di luar cakupan. |
| `GET api/followups/saya` | sesi | `id_baris` yang sudah dijelaskan pengguna untuk posisi data sekarang |

## Parameter keamanan (usulan brief, bisa diubah lewat `.env`)

| Hal | Nilai |
|---|---|
| Domain | persis `pajak.go.id` (bukan akhiran). Email dirapikan: spasi tepi dibuang, huruf kecil seluruhnya. |
| OTP | 6 angka dari `crypto.randomInt`, berlaku 10 menit, sekali pakai, maks. 5 percobaan, jeda kirim ulang 60 detik, maks. 5 pengiriman per email per jam; juga batas per IP dan global. Disimpan sebagai HMAC-SHA256 dengan rahasia terpisah, dibandingkan waktu-konstan, tidak pernah ditulis ke log. |
| Grant registrasi/reset | token acak 256 bit di cookie HttpOnly, disimpan sebagai HMAC, sekali pakai, 10 menit, terikat email dan tujuan. Dikonsumsi atomik bersama perubahan akun. |
| Password | 15–128 karakter (dihitung per karakter Unicode, NFC), tanpa aturan komposisi, tempel dan password manager boleh, tidak dipotong. Ditolak bila umum (daftar lokal, tanpa layanan luar) atau memuat email. Hash scrypt N=2^17, r=8, p=1, salt 16 byte. |
| Sesi | token acak 256 bit, cookie `HttpOnly; SameSite=Strict` (`__Host-` + `Secure` di produksi). Idle 30 menit, maksimum 12 jam, dicabut di server saat keluar atau reset. Token baru setiap login. |
| Login gagal | per pasangan IP+email 5 kali / 15 menit, per email 25, per IP 100. Berlaku sama untuk email yang tidak terdaftar. |
| Header | CSP `script-src 'self'` (semua skrip sudah dipindah ke berkas, tanpa skrip inline), `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy: same-origin`, HSTS di produksi. |
| Audit | tabel `audit_events`: kejadian, waktu, email pelaku (bila ada), hasil. Tanpa password, OTP, token, atau data transaksi. `npm run admin -- audit`. |

Server berjalan sebagai **satu proses**. Konsumsi OTP dan grant mengandalkan operasi SQLite sinkron di proses itu. Untuk lebih dari satu instans, ganti penyimpanan dengan basis data bersama dan pertahankan update bersyarat (`... WHERE consumed_at IS NULL`).

## Otorisasi

Domain email hanya membuktikan pegawai DJP, bukan hak melihat data. Tanpa penugasan, pengguna bisa membuka Library, Journal, Care, dan Update, tetapi Aklap Monitor kosong dengan pemberitahuan.

| Peran | Data telaah | Ditetapkan oleh |
|---|---|---|
| `admin` | semua | pemilik data, lewat `server/admin.js` |
| `nasional` | semua | idem |
| `kanwil` | satker dengan `kode_kanwil` itu | idem |
| `satker` | satker dengan `kode_satker` itu | idem |

Matriks ini usulan. Pemilik data menetapkan siapa mendapat peran apa; setiap penugasan wajib mencantumkan penyetuju (`--oleh`). Peran tidak pernah diambil dari parameter klien.

## Menyiapkan produksi (setelah disetujui)

1. Hosting resmi (internal DJP/Kemenkeu atau yang disetujui) dengan TLS, di belakang reverse proxy. Set `AKLAP_ENV=production`, `AKLAP_ORIGIN=https://…`, `AKLAP_TRUST_PROXY=true` bila proxy mengisi `X-Forwarded-For`.
2. Rahasia `AKLAP_OTP_SECRET` dan `AKLAP_TOKEN_SECRET` dari secret manager. Server menolak start bila kosong.
3. Relay email resmi: [EMAIL.md](EMAIL.md).
4. Data asli di folder privat server: `node server/tools/impor-data.js <index.html lama> /srv/aklapedia/data` lalu `AKLAP_DATA_DIR=/srv/aklapedia/data`.
5. Cadangkan `AKLAP_DB` (akun, sesi, audit, isian). Tentukan masa simpan audit dan isian.
6. Jalankan sebagai layanan (systemd atau setara) dengan pengguna tanpa hak root.
