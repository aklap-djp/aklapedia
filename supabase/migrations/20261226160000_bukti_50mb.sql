-- =====================================================================================
-- Keputusan 5 Batch III (26 Des 2026, Thohir): bukti dukung boleh semua jenis berkas kecuali program dan halaman web,
-- maksimal 50 MB per berkas (batas Supabase Free; ruang total 1 GB). Menggantikan aturan PDF/JPG/PNG/XLSX 5 MB dari tahap D.
-- =====================================================================================

update storage.buckets set file_size_limit = 52428800, allowed_mime_types = null where id = 'bukti-temuan';

drop policy if exists bukti_unggah on storage.objects;
create policy bukti_unggah on storage.objects for insert to authenticated
  with check (bucket_id = 'bukti-temuan' and aklap.akun_aktif() and aklap.boleh_satker(split_part(name, '/', 1))
              and name ~ '^\d{6}/[A-Za-z0-9-]{1,40}/[A-Za-z0-9._-]{1,120}$' and name !~ '\.\.'
              and name !~* '\.(exe|msi|bat|cmd|com|scr|pif|ps1|vbs|vbe|js|jse|wsf|hta|jar|sh|apk|dll|cpl|lnk|html?|xhtml|svg|php)$');

alter table public.bukti_temuan drop constraint if exists bukti_temuan_ukuran_check;
alter table public.bukti_temuan drop constraint if exists bukti_temuan_mime_check;
alter table public.bukti_temuan add constraint bukti_temuan_ukuran_check check (ukuran is null or ukuran between 1 and 52428800);
alter table public.bukti_temuan add constraint bukti_temuan_mime_check check (mime is null or (char_length(mime) <= 200
  and mime not in ('text/html', 'application/xhtml+xml', 'image/svg+xml', 'application/x-msdownload', 'application/x-sh', 'text/javascript', 'application/javascript')));
alter table public.bukti_temuan drop constraint if exists bukti_temuan_jenis_aman;
alter table public.bukti_temuan add constraint bukti_temuan_jenis_aman check (
  objek !~* '\.(exe|msi|bat|cmd|com|scr|pif|ps1|vbs|vbe|js|jse|wsf|hta|jar|sh|apk|dll|cpl|lnk|html?|xhtml|svg|php)$') not valid;
