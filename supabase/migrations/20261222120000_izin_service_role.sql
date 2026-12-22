-- Aklapedia: izin minimum untuk Edge Function sinkron-sheet (berjalan sebagai service_role).
-- Proyek Supabase baru tidak lagi otomatis memberi hak tabel kepada service_role, jadi diberikan di sini.
-- Ditemukan saat pemasangan proyek uji 22 Des 2026 (sudah dijalankan manual di sana; aman dijalankan ulang).
grant usage on schema public to service_role;
grant select on public.tindak_lanjut, public.satker, public.profiles to service_role;
grant update (sinkron_sheet_at) on public.tindak_lanjut to service_role;
