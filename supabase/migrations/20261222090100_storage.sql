-- Bucket privat untuk dokumen internal (lampiran, panduan internal). Tidak ada URL publik:
-- unduhan memakai signed URL dari supabase-js setelah login, dan kebijakan di bawah diperiksa server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('dokumen-internal', 'dokumen-internal', false, 10485760,
        array['application/pdf', 'image/png', 'image/jpeg', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public = false;

drop policy if exists "dokumen internal: baca pengguna aktif" on storage.objects;
create policy "dokumen internal: baca pengguna aktif" on storage.objects for select to authenticated
  using (bucket_id = 'dokumen-internal' and aklap.akun_aktif());
drop policy if exists "dokumen internal: unggah editor" on storage.objects;
create policy "dokumen internal: unggah editor" on storage.objects for insert to authenticated
  with check (bucket_id = 'dokumen-internal' and aklap.punya_peran('super_admin', 'admin_aklap', 'editor'));
drop policy if exists "dokumen internal: ubah editor" on storage.objects;
create policy "dokumen internal: ubah editor" on storage.objects for update to authenticated
  using (bucket_id = 'dokumen-internal' and aklap.punya_peran('super_admin', 'admin_aklap', 'editor'));
drop policy if exists "dokumen internal: hapus admin" on storage.objects;
create policy "dokumen internal: hapus admin" on storage.objects for delete to authenticated
  using (bucket_id = 'dokumen-internal' and aklap.punya_peran('super_admin', 'admin_aklap'));
