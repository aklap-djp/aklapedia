# Isian Telaah Akun ke Google Sheet

Isian penjelasan Telaah Akun sekarang disimpan lebih dulu di tabel `public.tindak_lanjut` (Supabase). Baris itu ditulis dengan sesi pengguna dan diperiksa RLS: baris rincian harus ada, jenisnya Telaah Akun, dan berada dalam cakupan pengguna. Satker, posisi data, salinan uraian, dan pengisi diisi oleh trigger basis data, bukan oleh peramban. NIP dan nomor HP tidak diminta lagi.

Penerusan ke Google Sheet berjalan di server:

```
tindak_lanjut (INSERT) -> Database Webhook -> Edge Function sinkron-sheet -> Apps Script (token) -> tab "Isian v2"
```

## Memasang (setelah disetujui)

1. **Apps Script.** Buka Sheet isian > Ekstensi > Apps Script. Ganti Code.gs dengan `apps-script/Code.gs`. Setelan proyek > Properti skrip:
   - `AKLAP_TOKEN` = teks acak minimal 32 karakter (misalnya dari password manager).
   - `TERIMA_LAMA` = `ya` selama situs lama di `main` masih dipakai; ganti `tidak` setelah portal baru berjalan.
   Terapkan > Kelola deployment > Edit > Versi baru (URL `/exec` tetap).
2. **Rahasia Edge Function.** Supabase > Edge Functions > Secrets: `WEBHOOK_SECRET` (acak, minimal 32 karakter), `APPS_SCRIPT_URL` (URL `/exec`), `APPS_SCRIPT_TOKEN` (sama dengan `AKLAP_TOKEN`).
3. **Deploy fungsi.** Dengan Supabase CLI: `supabase functions deploy sinkron-sheet --no-verify-jwt --project-ref <ref>`. Pemeriksaan JWT dimatikan karena pemanggilnya webhook; fungsi menolak semua permintaan tanpa header `x-aklap-webhook` yang cocok dengan `WEBHOOK_SECRET`.
4. **Webhook.** Database > Webhooks > Create: tabel `public.tindak_lanjut`, event *Insert*, jenis *Supabase Edge Functions* (atau HTTP Request ke URL fungsi), method POST, header `x-aklap-webhook: <WEBHOOK_SECRET>`.
5. **Kirim ulang yang tertinggal.** Bila Apps Script sempat gagal, panggil fungsi dengan body `{"type":"ULANG"}` dan header yang sama (maksimal 50 baris per panggilan). Baris yang sudah terkirim punya `sinkron_sheet_at` dan tidak dikirim lagi; Apps Script juga menolak ID isian ganda.

Fungsi membaca ulang baris dari basis data dengan service role (tersedia otomatis di lingkungan Edge Function, tidak pernah di frontend atau repositori). Isi webhook hanya dipakai sebagai ID.

## Status

- Diuji di Node dengan tiruan (`tests/sinkron-sheet.test.mjs`, `tests/apps-script.test.mjs`): penolakan tanpa rahasia, pembacaan ulang dari basis data, token, tanpa NIP/HP, rumus dinetralkan, tidak ganda, jalur lama bisa dimatikan.
- **Belum diuji** terhadap Supabase Edge Runtime, Database Webhook, dan Apps Script sungguhan.

## Peralihan dari situs lama

Situs di `main` masih mengirim isian langsung dari peramban ke Apps Script tanpa login, beserta nama, NIP, dan HP. Jalur itu tetap diterima Code.gs baru agar tidak putus. Setelah portal baru dipakai, set `TERIMA_LAMA = tidak`. Tentukan juga masa simpan kolom NIP dan HP di tab "Isian" lama.
