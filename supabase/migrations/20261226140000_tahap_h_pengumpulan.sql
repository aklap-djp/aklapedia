-- =====================================================================================
-- Batch III tahap H (PR 09 Pengumpulan), 26 Des 2026.
-- III-291: pengelola memasang tautan folder SharePoint nasional untuk LK final. Satker membuka tautan itu dari Studio
--   dan mengunggah PDF bertanda tangan di SharePoint. Aplikasi tidak menyimpan berkas dan tidak menganggap membuka
--   tautan sebagai bukti unggahan.
-- III-292: integrasi otomatis SharePoint, reviu, persetujuan KPA dan TTE institusi tidak dibangun (di luar Supabase Free).
-- III-293: penilaian tepat waktu dari berkas yang ada di SharePoint, tanpa verifikasi Aklap; belum otomatis.
-- =====================================================================================

create table if not exists public.setelan_pengumpulan (
  periode text primary key check (periode ~ '^\d{4}-(S1|TW3|T|TA)$'),
  tautan text not null check (tautan ~ '^https://[A-Za-z0-9-]+\.sharepoint\.com/[^\s<>"]{1,1500}$'),
  batas date,
  catatan text check (catatan is null or char_length(catatan) <= 500),
  diubah_oleh uuid references public.profiles (id) default auth.uid(),
  updated_at timestamptz not null default now()
);
comment on table public.setelan_pengumpulan is 'III-291: tautan folder SharePoint nasional untuk LK final per periode. Hanya Super Admin yang mengubah.';

create or replace function aklap.isi_setelan_pengumpulan() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.diubah_oleh := auth.uid(); new.updated_at := now();
  return new;
end;
$$;
revoke all on function aklap.isi_setelan_pengumpulan() from public, anon, authenticated;
drop trigger if exists aklap_isi_setelan_pengumpulan on public.setelan_pengumpulan;
create trigger aklap_isi_setelan_pengumpulan before insert or update on public.setelan_pengumpulan for each row execute function aklap.isi_setelan_pengumpulan();

alter table public.setelan_pengumpulan enable row level security;
revoke all on public.setelan_pengumpulan from anon, authenticated;
grant select, insert, update, delete on public.setelan_pengumpulan to authenticated;

drop policy if exists sp_baca on public.setelan_pengumpulan;
create policy sp_baca on public.setelan_pengumpulan for select to authenticated using (aklap.akun_aktif());
drop policy if exists sp_ubah on public.setelan_pengumpulan;
create policy sp_ubah on public.setelan_pengumpulan for all to authenticated
  using (aklap.punya_peran('super_admin')) with check (aklap.punya_peran('super_admin'));
