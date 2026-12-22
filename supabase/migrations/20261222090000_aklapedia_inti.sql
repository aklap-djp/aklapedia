-- =====================================================================================
-- Aklapedia: skema inti, otorisasi berbasis peran, dan Row Level Security (RLS).
-- Jalankan di Supabase: SQL Editor > New query > tempel seluruh berkas > Run.
-- Password dan OTP dikelola Supabase Auth (auth.users); tidak ada tabel buatan sendiri yang menyimpannya.
-- Semua tabel di schema public memakai RLS. Tanpa kebijakan yang cocok, akses ditolak (default deny).
-- =====================================================================================

create schema if not exists aklap;
comment on schema aklap is 'Fungsi bantu otorisasi Aklapedia. Tidak diekspos lewat Data API.';
revoke all on schema aklap from public;
grant usage on schema aklap to authenticated;

-- ---------- Tipe ----------
do $$ begin
  create type public.peran_aklap as enum ('super_admin', 'admin_aklap', 'editor', 'lo', 'user');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.cakupan_data as enum ('nasional', 'kanwil', 'satker');
exception when duplicate_object then null; end $$;

-- ---------- Pengguna ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique check (email = lower(email) and email ~ '^[a-z0-9!#$%&''*+/=?^_`{|}~.-]+@pajak\.go\.id$'),
  nama text check (char_length(nama) <= 120),
  status text not null default 'pending' check (status in ('pending', 'active', 'disabled')),
  password_set_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on column public.profiles.status is 'pending = email terverifikasi, password belum dibuat; active = boleh mengakses data; disabled = dinonaktifkan admin.';

create table if not exists public.user_roles (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.peran_aklap not null,
  scope_type public.cakupan_data,
  scope_kode text,
  approved_by uuid references public.profiles (id),
  catatan text check (char_length(catatan) <= 300),
  created_at timestamptz not null default now(),
  constraint user_roles_cakupan_ok check (
    (scope_type is null and scope_kode is null)
    or (scope_type = 'nasional' and scope_kode is null)
    or (scope_type in ('kanwil', 'satker') and scope_kode is not null)
  ),
  constraint user_roles_unik unique nulls not distinct (user_id, role, scope_type, scope_kode)
);
create index if not exists user_roles_user_idx on public.user_roles (user_id);
comment on table public.user_roles is 'Peran dan cakupan data. Hanya super_admin yang dapat mengubah. scope_type NULL = peran tanpa akses data telaah.';

-- ---------- Data telaah MyIntress ----------
create table if not exists public.satker (
  kode_satker text primary key check (kode_satker ~ '^\d{6}$'),
  nama_satker text not null,
  kode_kanwil text not null,
  wilayah text not null
);
create index if not exists satker_kanwil_idx on public.satker (kode_kanwil);

create table if not exists public.data_posisi (
  id smallint primary key default 1 check (id = 1),
  posisi date not null,
  jam text,
  contoh boolean not null default false,
  updated_at timestamptz not null default now()
);
comment on table public.data_posisi is 'Satu baris: posisi data telaah yang sedang dimuat (sama dengan MI_META lama). contoh = true untuk data sintetis.';

create table if not exists public.telaah_rekap (
  kode_satker text primary key references public.satker (kode_satker) on delete cascade,
  no integer,
  status_rekon text,
  kelompok_status text,
  jumlah jsonb not null default '{}'::jsonb check (jsonb_typeof(jumlah) = 'object'),
  total integer not null default 0
);
comment on column public.telaah_rekap.jumlah is 'Jumlah Outstanding Issue per jenis telaah (16 kolom MI_DATA.rekap lama), mis. {"Aset Belum Detil": 3}.';

create table if not exists public.telaah_rincian (
  id text primary key,
  urut integer not null,
  kode_satker text not null references public.satker (kode_satker) on delete cascade,
  jenis text not null,
  dokumen text,
  tanggal text,
  uraian text,
  nilai numeric,
  tindakan text
);
create index if not exists telaah_rincian_satker_idx on public.telaah_rincian (kode_satker);
create index if not exists telaah_rincian_jenis_idx on public.telaah_rincian (jenis);
create index if not exists telaah_rincian_urut_idx on public.telaah_rincian (urut);

create table if not exists public.tindak_lanjut (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id),
  id_baris text not null,
  kode_satker text not null,
  posisi_data date not null,
  dokumen text,
  uraian text,
  nilai numeric,
  catatan_penelaah text,
  status text not null check (status in ('Sudah diperbaiki', 'Akan diperbaiki', 'Tidak perlu koreksi', 'Lainnya')),
  penjelasan text not null check (char_length(btrim(penjelasan)) between 10 and 3000),
  created_at timestamptz not null default now(),
  sinkron_sheet_at timestamptz
);
create index if not exists tindak_lanjut_user_idx on public.tindak_lanjut (user_id, posisi_data);
create index if not exists tindak_lanjut_satker_idx on public.tindak_lanjut (kode_satker);
comment on table public.tindak_lanjut is 'Penjelasan Telaah Akun dari satker. user_id, kode_satker, posisi_data, dan salinan baris diisi server (trigger), bukan dari isian klien. id_baris (r1, r2, ...) hanya berlaku untuk posisi_data-nya karena nomor baris berganti setiap data dimuat ulang.';

-- ---------- Konten modul ----------
create table if not exists public.care_contacts (
  id bigint generated always as identity primary key,
  nama text not null,
  hp text not null default '' check (hp ~ '^(62\d{8,13})?$'),
  unit jsonb not null default '[]'::jsonb check (jsonb_typeof(unit) = 'array'),
  urutan integer not null default 0,
  per date
);
comment on table public.care_contacts is 'Direktori LO (narahubung) Aklap Care. Memuat nama dan nomor pegawai: hanya untuk pengguna aktif.';

create table if not exists public.announcements (
  id text primary key check (id ~ '^[a-z0-9-]{3,80}$'),
  judul text not null,
  kategori text,
  deskripsi text,
  terbit date not null,
  periode text,
  sumber text,
  url text check (url is null or url ~ '^https://'),
  tautan text check (tautan is null or tautan ~ '^#hal=[A-Za-z0-9_-]+(&[A-Za-z0-9_-]+=[A-Za-z0-9_%+.-]+)*$'),
  penting boolean not null default false,
  berakhir date,
  status text not null default 'draft' check (status in ('draft', 'published')),
  updated_at timestamptz not null default now()
);

create table if not exists public.library (
  id text primary key,
  jenis text not null check (jenis in ('regulasi', 'kamus', 'istilah', 'pedoman')),
  data jsonb not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  updated_at timestamptz not null default now()
);
comment on table public.library is 'Disiapkan untuk memindahkan isi Aklap Library dari berkas JS ke basis data secara bertahap.';

create table if not exists public.journal_guides (
  id text primary key,
  data jsonb not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  ts timestamptz not null default now(),
  actor uuid,
  event text not null,
  target text,
  detail jsonb
);
create index if not exists audit_logs_ts_idx on public.audit_logs (ts desc);
comment on table public.audit_logs is 'Riwayat aktivitas penting. Tidak menyimpan password, OTP, token, atau isi data transaksi.';

-- =====================================================================================
-- Fungsi bantu otorisasi (SECURITY DEFINER agar bisa membaca tabel peran tanpa membuka tabel itu).
-- =====================================================================================

-- Sesi berumur paling lama 12 jam sejak login (batas absolut ditegakkan di basis data karena
-- fitur "time-box session" Supabase hanya ada di paket berbayar).
create or replace function aklap.sesi_sah() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select s.created_at > now() - interval '12 hours'
    from auth.sessions s
    where s.id = nullif(auth.jwt() ->> 'session_id', '')::uuid
      and s.user_id = auth.uid()
  ), false);
$$;

create or replace function aklap.akun_aktif() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.status = 'active') and aklap.sesi_sah();
$$;

create or replace function aklap.punya_peran(variadic daftar public.peran_aklap[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select aklap.akun_aktif() and exists (select 1 from public.user_roles r where r.user_id = auth.uid() and r.role = any (daftar));
$$;

-- Akses data satu satker: cakupan nasional, Kanwil satker itu, atau satker itu sendiri.
create or replace function aklap.boleh_satker(kode text) returns boolean
language sql stable security definer set search_path = '' as $$
  select aklap.akun_aktif() and exists (
    select 1 from public.user_roles r
    where r.user_id = auth.uid()
      and (
        r.scope_type = 'nasional'
        or (r.scope_type = 'satker' and r.scope_kode = kode)
        or (r.scope_type = 'kanwil' and exists (select 1 from public.satker s where s.kode_satker = kode and s.kode_kanwil = r.scope_kode))
      )
  );
$$;

revoke all on function aklap.sesi_sah(), aklap.akun_aktif(), aklap.punya_peran(public.peran_aklap[]), aklap.boleh_satker(text) from public, anon;
grant execute on function aklap.sesi_sah(), aklap.akun_aktif(), aklap.punya_peran(public.peran_aklap[]), aklap.boleh_satker(text) to authenticated;

-- Status akun sendiri, untuk tampilan (bukan pengaman): pending, active, disabled, atau expired bila sesi lewat 12 jam.
create or replace function public.status_akun() returns text
language sql stable security definer set search_path = '' as $$
  select case when p.status = 'active' and not aklap.sesi_sah() then 'expired' else p.status end
  from public.profiles p where p.id = auth.uid();
$$;
revoke all on function public.status_akun() from public, anon;
grant execute on function public.status_akun() to authenticated;

-- Peran dan cakupan sendiri, untuk tampilan.
create or replace function public.akses_saya() returns table (role public.peran_aklap, scope_type public.cakupan_data, scope_kode text)
language sql stable security definer set search_path = '' as $$
  select r.role, r.scope_type, r.scope_kode from public.user_roles r where r.user_id = auth.uid() and aklap.akun_aktif();
$$;
revoke all on function public.akses_saya() from public, anon;
grant execute on function public.akses_saya() to authenticated;

-- =====================================================================================
-- Hook "Before User Created": menolak pendaftaran selain domain persis pajak.go.id, di server Auth.
-- Aktifkan di Authentication > Hooks > Before User Created > Postgres > public.hook_before_user_created.
-- =====================================================================================
create or replace function public.hook_before_user_created(event jsonb) returns jsonb
language plpgsql stable set search_path = '' as $$
declare
  email text := lower(btrim(coalesce(event -> 'user' ->> 'email', '')));
begin
  if email ~ '^[a-z0-9!#$%&''*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&''*+/=?^_`{|}~-]+)*@pajak\.go\.id$' then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object('error', jsonb_build_object('http_code', 403, 'message', 'Gunakan alamat email kedinasan @pajak.go.id.'));
end;
$$;
grant execute on function public.hook_before_user_created(jsonb) to supabase_auth_admin;
revoke execute on function public.hook_before_user_created(jsonb) from authenticated, anon, public;

-- =====================================================================================
-- Trigger pada auth.users
-- =====================================================================================

-- Akun baru: profil berstatus pending dan peran "user" tanpa cakupan data.
-- Lapisan kedua di samping hook: email di luar domain membatalkan pembuatan akun.
create or replace function aklap.user_baru() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if lower(coalesce(new.email, '')) !~ '@pajak\.go\.id$' then
    raise exception 'Domain email tidak diizinkan' using errcode = 'check_violation';
  end if;
  insert into public.profiles (id, email, status) values (new.id, lower(new.email), 'pending') on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'user') on conflict do nothing;
  insert into public.audit_logs (actor, event, target) values (new.id, 'akun.dibuat', null);
  return new;
end;
$$;
drop trigger if exists aklap_user_baru on auth.users;
create trigger aklap_user_baru after insert on auth.users for each row execute function aklap.user_baru();

-- Password dibuat atau diganti: akun pending menjadi aktif. Akun nonaktif tetap nonaktif.
create or replace function aklap.password_diset() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(new.encrypted_password, '') <> '' and new.encrypted_password is distinct from old.encrypted_password then
    update public.profiles
       set status = case when status = 'disabled' then 'disabled' else 'active' end,
           password_set_at = now(), updated_at = now()
     where id = new.id;
    insert into public.audit_logs (actor, event) values (new.id, 'password.diset');
  end if;
  return new;
end;
$$;
drop trigger if exists aklap_password_diset on auth.users;
create trigger aklap_password_diset after update of encrypted_password on auth.users for each row execute function aklap.password_diset();

-- =====================================================================================
-- Trigger tabel publik
-- =====================================================================================

-- Pencatat audit untuk trigger yang berjalan dengan hak pemanggil.
create or replace function aklap.audit(p_event text, p_target text, p_detail jsonb) returns void
language sql security definer set search_path = '' as $$
  insert into public.audit_logs (actor, event, target, detail) values (auth.uid(), p_event, p_target, p_detail);
$$;
revoke all on function aklap.audit(text, text, jsonb) from public, anon;
grant execute on function aklap.audit(text, text, jsonb) to authenticated;

-- Pengguna hanya boleh mengubah nama di profilnya; status, email, dan waktu tidak bisa diubah sendiri.
-- SECURITY INVOKER: current_user di sini adalah peran pemanggil (authenticated untuk pengguna portal).
create or replace function aklap.jaga_profil() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if current_user in ('authenticated', 'anon') then
    if new.id <> old.id or new.email <> old.email or new.status <> old.status
       or new.password_set_at is distinct from old.password_set_at or new.created_at <> old.created_at then
      raise exception 'Kolom ini tidak dapat diubah sendiri' using errcode = 'insufficient_privilege';
    end if;
  end if;
  new.updated_at := now();
  if new.status is distinct from old.status then
    perform aklap.audit('akun.status', new.id::text, jsonb_build_object('dari', old.status, 'ke', new.status));
  end if;
  return new;
end;
$$;
drop trigger if exists aklap_jaga_profil on public.profiles;
create trigger aklap_jaga_profil before update on public.profiles for each row execute function aklap.jaga_profil();

-- Tindak lanjut: satker dan posisi data diambil dari data otoritatif; pengisi dari sesi.
-- SECURITY INVOKER: baris rincian dibaca dengan RLS pemanggil, jadi baris di luar cakupan tidak ditemukan.
create or replace function aklap.isi_tindak_lanjut() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare r record;
begin
  select t.kode_satker, t.jenis, t.dokumen, t.uraian, t.nilai, t.tindakan into r from public.telaah_rincian t where t.id = new.id_baris;
  if not found or r.jenis <> 'Telaah Akun' then
    raise exception 'Baris tidak ditemukan atau bukan Telaah Akun' using errcode = 'check_violation';
  end if;
  new.kode_satker := r.kode_satker;
  new.dokumen := r.dokumen; new.uraian := r.uraian; new.nilai := r.nilai; new.catatan_penelaah := r.tindakan;
  new.posisi_data := (select d.posisi from public.data_posisi d where d.id = 1);
  new.created_at := now();
  new.sinkron_sheet_at := null;
  if current_user in ('authenticated', 'anon') then new.user_id := auth.uid(); end if;
  return new;
end;
$$;
drop trigger if exists aklap_isi_tindak_lanjut on public.tindak_lanjut;
create trigger aklap_isi_tindak_lanjut before insert on public.tindak_lanjut for each row execute function aklap.isi_tindak_lanjut();

create or replace function aklap.catat_audit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'user_roles' then
    insert into public.audit_logs (actor, event, target, detail)
    values (auth.uid(), 'peran.' || lower(tg_op), coalesce(new.user_id, old.user_id)::text,
            jsonb_build_object('role', coalesce(new.role, old.role), 'scope_type', coalesce(new.scope_type, old.scope_type), 'scope_kode', coalesce(new.scope_kode, old.scope_kode)));
  elsif tg_table_name = 'tindak_lanjut' then
    insert into public.audit_logs (actor, event, target, detail) values (new.user_id, 'tindak_lanjut.kirim', new.id_baris, jsonb_build_object('kode_satker', new.kode_satker));
  end if;
  return coalesce(new, old);
end;
$$;
drop trigger if exists aklap_audit_peran on public.user_roles;
create trigger aklap_audit_peran after insert or update or delete on public.user_roles for each row execute function aklap.catat_audit();
drop trigger if exists aklap_audit_tindak_lanjut on public.tindak_lanjut;
create trigger aklap_audit_tindak_lanjut after insert on public.tindak_lanjut for each row execute function aklap.catat_audit();

-- Batas kiriman tindak lanjut: 40 per pengguna per jam.
create or replace function aklap.batas_tindak_lanjut() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.tindak_lanjut t where t.user_id = new.user_id and t.created_at > now() - interval '1 hour') >= 40 then
    raise exception 'Terlalu banyak kiriman. Coba lagi dalam satu jam.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
drop trigger if exists aklap_batas_tindak_lanjut on public.tindak_lanjut;
create trigger aklap_batas_tindak_lanjut before insert on public.tindak_lanjut for each row execute function aklap.batas_tindak_lanjut();

revoke all on function aklap.user_baru(), aklap.password_diset(), aklap.jaga_profil(), aklap.isi_tindak_lanjut(), aklap.catat_audit(), aklap.batas_tindak_lanjut() from public, anon, authenticated;

-- =====================================================================================
-- Row Level Security
-- =====================================================================================
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.satker enable row level security;
alter table public.data_posisi enable row level security;
alter table public.telaah_rekap enable row level security;
alter table public.telaah_rincian enable row level security;
alter table public.tindak_lanjut enable row level security;
alter table public.care_contacts enable row level security;
alter table public.announcements enable row level security;
alter table public.library enable row level security;
alter table public.journal_guides enable row level security;
alter table public.audit_logs enable row level security;

-- Hak dasar: anon tidak mendapat apa pun. RLS menyaring baris untuk authenticated.
revoke all on all tables in schema public from anon;
revoke all on all tables in schema public from authenticated;
grant select on public.profiles, public.user_roles, public.satker, public.data_posisi, public.telaah_rekap, public.telaah_rincian,
  public.tindak_lanjut, public.care_contacts, public.announcements, public.library, public.journal_guides, public.audit_logs to authenticated;
grant update (nama) on public.profiles to authenticated;
grant insert, delete on public.user_roles to authenticated;
grant insert (id_baris, status, penjelasan) on public.tindak_lanjut to authenticated;
grant insert, update, delete on public.care_contacts, public.announcements, public.library, public.journal_guides to authenticated;

-- profiles
drop policy if exists profil_baca on public.profiles;
create policy profil_baca on public.profiles for select to authenticated
  using (id = auth.uid() or aklap.punya_peran('super_admin', 'admin_aklap'));
drop policy if exists profil_ubah_nama on public.profiles;
create policy profil_ubah_nama on public.profiles for update to authenticated
  using (id = auth.uid() and aklap.akun_aktif()) with check (id = auth.uid());

-- user_roles: baca milik sendiri; hanya super_admin yang menambah atau mencabut.
drop policy if exists peran_baca on public.user_roles;
create policy peran_baca on public.user_roles for select to authenticated
  using (user_id = auth.uid() or aklap.punya_peran('super_admin', 'admin_aklap'));
drop policy if exists peran_tambah on public.user_roles;
create policy peran_tambah on public.user_roles for insert to authenticated
  with check (aklap.punya_peran('super_admin') and approved_by = auth.uid());
drop policy if exists peran_hapus on public.user_roles;
create policy peran_hapus on public.user_roles for delete to authenticated
  using (aklap.punya_peran('super_admin'));

-- Data telaah: hanya dalam cakupan.
drop policy if exists satker_baca on public.satker;
create policy satker_baca on public.satker for select to authenticated using (aklap.boleh_satker(kode_satker));
drop policy if exists rekap_baca on public.telaah_rekap;
create policy rekap_baca on public.telaah_rekap for select to authenticated using (aklap.boleh_satker(kode_satker));
drop policy if exists rincian_baca on public.telaah_rincian;
create policy rincian_baca on public.telaah_rincian for select to authenticated using (aklap.boleh_satker(kode_satker));
drop policy if exists posisi_baca on public.data_posisi;
create policy posisi_baca on public.data_posisi for select to authenticated using (aklap.akun_aktif());

-- Tindak lanjut
drop policy if exists tl_baca on public.tindak_lanjut;
create policy tl_baca on public.tindak_lanjut for select to authenticated
  using (aklap.akun_aktif() and (user_id = auth.uid() or (aklap.punya_peran('super_admin', 'admin_aklap', 'lo') and aklap.boleh_satker(kode_satker))));
drop policy if exists tl_kirim on public.tindak_lanjut;
create policy tl_kirim on public.tindak_lanjut for insert to authenticated
  with check (user_id = auth.uid() and aklap.boleh_satker(kode_satker));

-- Konten: pengguna aktif membaca yang terbit; editor dan admin mengelola.
drop policy if exists lo_baca on public.care_contacts;
create policy lo_baca on public.care_contacts for select to authenticated using (aklap.akun_aktif());
drop policy if exists lo_kelola on public.care_contacts;
create policy lo_kelola on public.care_contacts for all to authenticated
  using (aklap.punya_peran('super_admin', 'admin_aklap')) with check (aklap.punya_peran('super_admin', 'admin_aklap'));

drop policy if exists kabar_baca on public.announcements;
create policy kabar_baca on public.announcements for select to authenticated
  using (aklap.akun_aktif() and (status = 'published' or aklap.punya_peran('super_admin', 'admin_aklap', 'editor')));
drop policy if exists kabar_kelola on public.announcements;
create policy kabar_kelola on public.announcements for all to authenticated
  using (aklap.punya_peran('super_admin', 'admin_aklap', 'editor')) with check (aklap.punya_peran('super_admin', 'admin_aklap', 'editor'));

drop policy if exists library_baca on public.library;
create policy library_baca on public.library for select to authenticated
  using (aklap.akun_aktif() and (status = 'published' or aklap.punya_peran('super_admin', 'admin_aklap', 'editor')));
drop policy if exists library_kelola on public.library;
create policy library_kelola on public.library for all to authenticated
  using (aklap.punya_peran('super_admin', 'admin_aklap', 'editor')) with check (aklap.punya_peran('super_admin', 'admin_aklap', 'editor'));

drop policy if exists jurnal_baca on public.journal_guides;
create policy jurnal_baca on public.journal_guides for select to authenticated
  using (aklap.akun_aktif() and (status = 'published' or aklap.punya_peran('super_admin', 'admin_aklap', 'editor')));
drop policy if exists jurnal_kelola on public.journal_guides;
create policy jurnal_kelola on public.journal_guides for all to authenticated
  using (aklap.punya_peran('super_admin', 'admin_aklap', 'editor')) with check (aklap.punya_peran('super_admin', 'admin_aklap', 'editor'));

drop policy if exists audit_baca on public.audit_logs;
create policy audit_baca on public.audit_logs for select to authenticated using (aklap.punya_peran('super_admin', 'admin_aklap'));
