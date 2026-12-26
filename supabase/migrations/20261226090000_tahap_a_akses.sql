-- =====================================================================================
-- Batch III tahap A (PR 01 Akun dan akses), 26 Des 2026.
-- III-192/193: tiga peran kerja. Fungsi editor dan LO melebur ke Admin Aklap. Nilai enum lama tetap ada
--   (Postgres tidak bisa menghapus nilai enum dengan aman), tetapi baris lama dipindah dan baris baru ditolak.
-- III-308: hanya Super Admin yang memutus verifikasi Telaah Akun. Admin Aklap mendampingi, tidak memutus.
-- III-194/398/399: penugasan wilayah dampingan dipisah dari peran, bertanggal, satu akun bisa beberapa Kanwil.
-- Matriks akses handover: Admin Aklap membaca Monitor nasional; Wilayah Saya diambil dari penugasan.
-- Super Admin tetap hanya diberikan manual oleh Super Admin lain (kebijakan peran_tambah); email kedinasan
-- tidak memberi hak admin.
-- =====================================================================================

-- 1. Migrasi peran lama (III-195). Jumlah sebelum migrasi dicatat di audit_logs.
insert into public.audit_logs (actor, event, target, detail)
  select null, 'migrasi.batch3_peran', 'user_roles',
         jsonb_build_object('editor', count(*) filter (where role = 'editor'), 'lo', count(*) filter (where role = 'lo'),
                            'admin_aklap', count(*) filter (where role = 'admin_aklap'), 'super_admin', count(*) filter (where role = 'super_admin'))
  from public.user_roles;
insert into public.user_roles (user_id, role, scope_type, scope_kode, approved_by, catatan)
  select distinct on (r.user_id) r.user_id, 'admin_aklap'::public.peran_aklap, null::public.cakupan_data, null::text, r.approved_by, 'Migrasi Batch III dari ' || r.role
  from public.user_roles r where r.role in ('editor', 'lo')
    and not exists (select 1 from public.user_roles x where x.user_id = r.user_id and x.role = 'admin_aklap')
  on conflict do nothing;

-- 2. Tolak peran editor dan lo baru.
create or replace function aklap.tolak_peran_lama() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.role in ('editor', 'lo') then
    raise exception 'Peran % sudah dilebur ke Admin Aklap', new.role using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
revoke all on function aklap.tolak_peran_lama() from public, anon, authenticated;
drop trigger if exists aklap_tolak_peran_lama on public.user_roles;
create trigger aklap_tolak_peran_lama before insert or update on public.user_roles for each row execute function aklap.tolak_peran_lama();

-- 3. Penugasan wilayah dampingan.
create table if not exists public.penugasan_wilayah (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kode_kanwil text not null check (char_length(kode_kanwil) between 1 and 20),
  mulai date not null default current_date,
  selesai date,
  catatan text check (catatan is null or char_length(catatan) <= 300),
  dibuat_oleh uuid references public.profiles (id) default auth.uid(),
  created_at timestamptz not null default now(),
  diakhiri_oleh uuid references public.profiles (id),
  diakhiri_at timestamptz,
  constraint penugasan_tanggal_ok check (selesai is null or selesai >= mulai)
);
create index if not exists penugasan_user_idx on public.penugasan_wilayah (user_id) where selesai is null;
create unique index if not exists penugasan_aktif_unik on public.penugasan_wilayah (user_id, kode_kanwil) where selesai is null;
comment on table public.penugasan_wilayah is 'III-194: wilayah dampingan Admin Aklap, terpisah dari peran. Diakhiri dengan mengisi selesai, tidak dihapus, agar riwayat tetap ada.';

-- Pindahkan cakupan Kanwil milik peran lama ke penugasan, lalu hapus peran lama.
insert into public.penugasan_wilayah (user_id, kode_kanwil, catatan, dibuat_oleh)
  select r.user_id, r.scope_kode, 'Migrasi Batch III dari peran ' || r.role, r.approved_by
  from public.user_roles r where r.role in ('editor', 'lo', 'admin_aklap') and r.scope_type = 'kanwil'
on conflict do nothing;
delete from public.user_roles where role in ('editor', 'lo');

create or replace function aklap.jaga_penugasan() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if new.user_id <> old.user_id or new.kode_kanwil <> old.kode_kanwil or new.mulai <> old.mulai or new.created_at <> old.created_at then
      raise exception 'Penugasan hanya bisa diakhiri. Buat penugasan baru untuk perubahan lain.' using errcode = 'check_violation';
    end if;
    if old.selesai is null and new.selesai is not null then new.diakhiri_oleh := auth.uid(); new.diakhiri_at := now(); end if;
  else
    new.dibuat_oleh := auth.uid(); new.created_at := now(); new.diakhiri_oleh := null; new.diakhiri_at := null;
  end if;
  insert into public.audit_logs (actor, event, target, detail)
  values (auth.uid(), 'penugasan.' || lower(tg_op), new.user_id::text, jsonb_build_object('kode_kanwil', new.kode_kanwil, 'mulai', new.mulai, 'selesai', new.selesai));
  return new;
end;
$$;
revoke all on function aklap.jaga_penugasan() from public, anon, authenticated;
drop trigger if exists aklap_jaga_penugasan on public.penugasan_wilayah;
create trigger aklap_jaga_penugasan before insert or update on public.penugasan_wilayah for each row execute function aklap.jaga_penugasan();

alter table public.penugasan_wilayah enable row level security;
revoke all on public.penugasan_wilayah from anon, authenticated;
grant select, insert on public.penugasan_wilayah to authenticated;
grant update (selesai) on public.penugasan_wilayah to authenticated;
drop policy if exists penugasan_baca on public.penugasan_wilayah;
create policy penugasan_baca on public.penugasan_wilayah for select to authenticated
  using (aklap.akun_aktif() and (user_id = auth.uid() or aklap.punya_peran('super_admin', 'admin_aklap')));
drop policy if exists penugasan_tambah on public.penugasan_wilayah;
create policy penugasan_tambah on public.penugasan_wilayah for insert to authenticated
  with check (aklap.punya_peran('super_admin') and exists (select 1 from public.user_roles r where r.user_id = penugasan_wilayah.user_id and r.role in ('admin_aklap', 'super_admin')));
drop policy if exists penugasan_akhiri on public.penugasan_wilayah;
create policy penugasan_akhiri on public.penugasan_wilayah for update to authenticated
  using (aklap.punya_peran('super_admin')) with check (aklap.punya_peran('super_admin'));

-- 4. Admin Aklap dan Super Admin membaca Monitor nasional (matriks akses handover).
create or replace function aklap.boleh_satker(kode text) returns boolean
language sql stable security definer set search_path = '' as $$
  select aklap.akun_aktif() and exists (
    select 1 from public.user_roles r
    where r.user_id = auth.uid()
      and (
        r.role in ('super_admin', 'admin_aklap')
        or r.scope_type = 'nasional'
        or (r.scope_type = 'satker' and r.scope_kode = kode)
        or (r.scope_type = 'kanwil' and exists (select 1 from public.satker s where s.kode_satker = kode and s.kode_kanwil = r.scope_kode))
      )
  );
$$;

-- 5. III-308: hanya Super Admin yang memutus verifikasi. Admin Aklap tetap bisa membaca kiriman untuk mendampingi.
drop policy if exists tlk_putus on public.tindak_lanjut_keputusan;
create policy tlk_putus on public.tindak_lanjut_keputusan for insert to authenticated
  with check (penelaah = auth.uid() and aklap.punya_peran('super_admin'));
drop policy if exists tl_baca on public.tindak_lanjut;
create policy tl_baca on public.tindak_lanjut for select to authenticated
  using (aklap.akun_aktif() and (user_id = auth.uid() or (aklap.punya_peran('super_admin', 'admin_aklap') and aklap.boleh_satker(kode_satker))));

-- 6. Profil diri untuk tampilan (III-397, III-404). Bukan pengaman.
create or replace function public.profil_saya() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'email', p.email, 'nama', p.nama,
    'peran', coalesce((select jsonb_agg(distinct r.role) from public.user_roles r where r.user_id = p.id), '[]'::jsonb),
    'cakupan', coalesce((select jsonb_agg(jsonb_build_object('scope_type', r.scope_type, 'scope_kode', r.scope_kode)) from public.user_roles r where r.user_id = p.id and r.scope_type is not null), '[]'::jsonb),
    'wilayah', coalesce((select jsonb_agg(w.kode_kanwil order by w.kode_kanwil) from public.penugasan_wilayah w where w.user_id = p.id and w.selesai is null), '[]'::jsonb))
  from public.profiles p where p.id = auth.uid() and aklap.akun_aktif();
$$;
revoke all on function public.profil_saya() from public, anon;
grant execute on function public.profil_saya() to authenticated;

-- ROLLBACK:
--   drop function if exists public.profil_saya();
--   drop table if exists public.penugasan_wilayah; drop function if exists aklap.jaga_penugasan();
--   drop trigger if exists aklap_tolak_peran_lama on public.user_roles; drop function if exists aklap.tolak_peran_lama();
--   jalankan ulang definisi aklap.boleh_satker, tl_baca (20261222090000) dan tlk_putus (20261223160000).
--   Peran editor/lo yang dipindah tercatat di audit_logs (migrasi.batch3_peran) dan catatan user_roles.
