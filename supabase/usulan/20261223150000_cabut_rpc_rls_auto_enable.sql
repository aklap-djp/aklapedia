-- USULAN (SEC-01), belum dijalankan di proyek mana pun. Perlu persetujuan sebelum dipindah ke supabase/migrations.
-- Temuan penasihat keamanan Supabase 23 Des 2026: public.rls_auto_enable() (SECURITY DEFINER, pemicu event
-- yang menyalakan RLS pada tabel baru) bisa dipanggil anon dan authenticated lewat /rest/v1/rpc.
-- Pemicu event tetap berjalan sebagai pemilik fungsi, jadi mencabut EXECUTE dari peran API tidak mengubah fungsinya.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

-- ROLLBACK (kembalikan seperti semula):
-- grant execute on function public.rls_auto_enable() to public, anon, authenticated;
