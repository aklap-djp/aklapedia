-- =====================================================================================
-- Batch III tahap J (PR 10 Pengetahuan), 26 Des 2026.
-- III-444: Super Admin mengatur relasi jenis telaah atau kode akun dengan Troubleshooting, Journal, regulasi, video,
--   Care dan bagian CaLK tanpa rilis aplikasi baru. Baris aktif dibaca semua akun aktif; hanya Super Admin yang mengubah.
-- III-440: video hanya tautan https langsung yang dicatat pengelola beserta tanggal pemeriksaannya.
-- =====================================================================================

create table if not exists public.peta_tautan (
  id bigint generated always as identity primary key,
  jenis text check (jenis is null or char_length(jenis) between 1 and 80),
  akun text check (akun is null or akun ~ '^\d{6}$'),
  tujuan text not null check (tujuan in ('ts', 'jurnal', 'regulasi', 'video', 'care', 'calk')),
  nilai text not null check (char_length(btrim(nilai)) between 1 and 500),
  label text check (label is null or char_length(label) <= 200),
  diperiksa date,
  aktif boolean not null default true,
  diubah_oleh uuid references public.profiles (id) default auth.uid(),
  updated_at timestamptz not null default now(),
  constraint peta_ada_kunci check (jenis is not null or akun is not null),
  constraint peta_video_https check (tujuan <> 'video' or nilai ~ '^https://[^\s<>"]+$')
);
create index if not exists peta_tautan_cari on public.peta_tautan (tujuan, jenis, akun) where aktif;

create or replace function aklap.isi_peta_tautan() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.diubah_oleh := auth.uid(); new.updated_at := now();
  insert into public.audit_logs (actor, event, target, detail)
  values (auth.uid(), 'peta.' || lower(tg_op), coalesce(new.id::text, ''), jsonb_build_object('tujuan', new.tujuan, 'jenis', new.jenis, 'akun', new.akun, 'aktif', new.aktif));
  return new;
end;
$$;
revoke all on function aklap.isi_peta_tautan() from public, anon, authenticated;
drop trigger if exists aklap_isi_peta_tautan on public.peta_tautan;
create trigger aklap_isi_peta_tautan before insert or update on public.peta_tautan for each row execute function aklap.isi_peta_tautan();

alter table public.peta_tautan enable row level security;
revoke all on public.peta_tautan from anon, authenticated;
grant select on public.peta_tautan to authenticated;
grant insert (jenis, akun, tujuan, nilai, label, diperiksa, aktif), update (jenis, akun, tujuan, nilai, label, diperiksa, aktif) on public.peta_tautan to authenticated;
drop policy if exists pt_baca on public.peta_tautan;
create policy pt_baca on public.peta_tautan for select to authenticated using (aklap.akun_aktif() and (aktif or aklap.punya_peran('super_admin')));
drop policy if exists pt_buat on public.peta_tautan;
create policy pt_buat on public.peta_tautan for insert to authenticated with check (aklap.punya_peran('super_admin'));
drop policy if exists pt_ubah on public.peta_tautan;
create policy pt_ubah on public.peta_tautan for update to authenticated using (aklap.punya_peran('super_admin')) with check (aklap.punya_peran('super_admin'));
