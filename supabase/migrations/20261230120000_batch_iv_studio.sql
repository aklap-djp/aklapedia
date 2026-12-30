-- =====================================================================================
-- Batch IV tahap 4 (Studio), 30 Des 2026.
--   IV-031  Komentar LK Eselon I berutas per bagian: balasan (induk) dan tanda selesai. Komentar tidak ikut cetakan.
--   IV-029  Sumber E1 dari cetakan asli: manifest berkas disimpan bersama versi sumber (tanpa isi berkas).
-- =====================================================================================
alter table public.lk_e1_komentar add column if not exists induk bigint references public.lk_e1_komentar (id) on delete cascade;
alter table public.lk_e1_komentar add column if not exists selesai boolean not null default false;
alter table public.lk_e1_komentar add column if not exists selesai_oleh uuid references public.profiles (id);
alter table public.lk_e1_komentar add column if not exists selesai_at timestamptz;
grant insert (induk) on public.lk_e1_komentar to authenticated;

create or replace function public.selesaikan_komentar_e1(p_id bigint, p_selesai boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not aklap.punya_peran('super_admin', 'admin_aklap') then raise exception 'Tidak berhak' using errcode = 'insufficient_privilege'; end if;
  update public.lk_e1_komentar set selesai = p_selesai, selesai_oleh = case when p_selesai then auth.uid() end, selesai_at = case when p_selesai then now() end
  where id = p_id and induk is null;
  if not found then raise exception 'Utas tidak ditemukan' using errcode = 'no_data_found'; end if;
end;
$$;
revoke all on function public.selesaikan_komentar_e1(bigint, boolean) from public, anon;
grant execute on function public.selesaikan_komentar_e1(bigint, boolean) to authenticated;

alter table public.lk_e1_sumber add column if not exists manifest jsonb;
grant insert (manifest) on public.lk_e1_sumber to authenticated;
-- Pemulihan: drop function public.selesaikan_komentar_e1(bigint, boolean); kolom baru boleh dibiarkan (nullable/default).
