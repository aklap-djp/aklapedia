# Deployment ke GitHub Pages

Belum ada deployment produksi. Situs yang sekarang tayang di `aklap-djp.github.io/telaah-myintress/` masih berasal dari branch `main` versi lama (dengan data asli di dalam HTML). Langkah di bawah dilakukan **hanya setelah pemilik menyetujui** peluncuran.

## Uji lokal

```
npm ci
npm test                      # migration + RLS (PGlite), halaman masuk dan portal (jsdom), Edge Function, Apps Script
cd .. && python3 -m http.server 8080   # dari folder induk repositori; buka http://localhost:8080/telaah-myintress/
```

Untuk mencoba dengan proyek Supabase uji, isi `supabaseUrl` dan `supabaseKey` (publishable) di `assets/js/config.js` **tanpa commit**. Tanpa isian itu halaman masuk menampilkan pemberitahuan dan tombol dinonaktifkan.

## Peluncuran (perlu persetujuan)

1. Proyek Supabase sudah disiapkan ([SUPABASE.md](SUPABASE.md)) dan [CHECKLIST-MANUAL.md](CHECKLIST-MANUAL.md) sudah dijalankan dengan akun uji.
2. Pull request digabung ke `main` setelah ditinjau.
3. Settings > Secrets and variables > Actions > **Variables** (bukan Secrets, karena nilainya publik):
   - `AKLAP_SUPABASE_URL` = `https://<ref>.supabase.co`
   - `AKLAP_SUPABASE_PUBLISHABLE_KEY` = `sb_publishable_...`
4. Settings > Environments > `github-pages` > *Required reviewers*: tambahkan pemilik, agar setiap deploy menunggu persetujuan.
5. Settings > Pages > Build and deployment > Source: **GitHub Actions**. Begitu diubah, situs lama dari branch tidak lagi tayang setelah deploy pertama.
6. Actions > *Deploy Pages* > Run workflow (branch `main`). Workflow menjalankan semua uji, menyusun `_site` hanya dari `index.html`, `masuk/`, `admin/`, dan `assets/`, mengisi `config.js` dari variables, menolak kunci `service_role`/secret, lalu deploy.

Folder `supabase/`, `tests/`, `docs/`, `data/`, dan `apps-script/` tidak ikut ke situs. Data telaah tidak ada di situs; semuanya diambil dari Supabase setelah login.

## Kembali ke versi sebelumnya

Actions > *Deploy Pages* > jalankan ulang dari commit sebelumnya, atau kembalikan Source Pages ke *Deploy from a branch*.
