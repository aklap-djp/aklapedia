# Pemeliharaan Aklapedia

## Rutin

- **Proyek Free dijeda setelah 7 hari tanpa aktivitas.** Selama portal dipakai, login harian sudah cukup. Bila dijeda: dashboard Supabase > proyek > *Restore project*. Data tidak hilang, tetapi portal tidak bisa dipakai sampai dipulihkan.
- **Kuota.** Organization > Usage: basis data (500 MB), egress (5 GB/bulan), pengguna aktif (50.000/bulan), Edge Function (500.000 panggilan/bulan). Resend Free: 100 email/hari, 3.000/bulan.
- **Cadangan.** Paket Free tidak punya pencadangan otomatis yang bisa dipulihkan sendiri. Ekspor berkala: Database > Backups (bila tersedia) atau `pg_dump` dengan connection string dari Project Settings > Database, disimpan di tempat yang disetujui, bukan di repositori.

## Memperbarui data telaah

1. Siapkan `mi-data.json` dan `narahubung.json` di folder privat di luar repositori (struktur sama dengan `data/sintetis/`). Dari HTML lama: `node supabase/tools/ambil-data-dari-html.js <index.html> <folder privat>`.
2. Buat SQL: `node supabase/tools/buat-seed.js <folder privat> <folder privat>/seed.sql`.
3. SQL Editor: jalankan `seed.sql`. Skrip ini mengganti satker, rekap, rincian, dan direktori LO, lalu memperbarui posisi data. Isian tindak lanjut lama tidak terhapus; isian menyimpan salinan baris saat dikirim.
4. Hapus berkas SQL lokal setelah dipakai.

Langkah ini memasukkan data kedinasan ke layanan cloud; lakukan hanya setelah disetujui.

## Mengelola akses

Cara biasa: portal > menu akun > **Kelola akses** (hanya Super Admin dapat mengubah; isi kolom Dasar penetapan, misalnya nomor nota dinas). Cara SQL di bawah untuk keadaan darurat, misalnya bila tidak ada Super Admin yang bisa masuk.

```sql
-- beri cakupan satker
insert into public.user_roles (user_id, role, scope_type, scope_kode, approved_by, catatan)
select u.id, 'user', 'satker', '990001', (select id from auth.users where email = 'super.admin@kemenkeu.go.id'), 'permintaan nota dinas ...'
from auth.users u where u.email = 'pengguna@kemenkeu.go.id';

-- cabut
delete from public.user_roles where user_id = (select id from auth.users where email = 'pengguna@kemenkeu.go.id') and scope_kode = '990001';

-- nonaktifkan akun (semua data langsung tertutup)
update public.profiles set status = 'disabled' where email = 'pengguna@kemenkeu.go.id';
```

Setiap perubahan peran tercatat di `public.audit_logs`.

## Membersihkan pendaftaran yang tidak selesai

```sql
-- akun pending lebih dari 7 hari (belum pernah membuat password)
select u.email, u.created_at from auth.users u join public.profiles p on p.id = u.id
where p.status = 'pending' and u.created_at < now() - interval '7 days';
```

Hapus lewat Authentication > Users bila perlu.

## Memperbarui pustaka supabase-js

`assets/vendor/supabase-js-2.119.2.js` disimpan di repositori agar situs tidak bergantung pada CDN. Untuk versi baru: unduh `dist/umd/supabase.js` dari paket npm `@supabase/supabase-js`, ganti berkas dan nama versinya di `index.html` dan `masuk/index.html`, jalankan `npm test`, lalu uji manual.
