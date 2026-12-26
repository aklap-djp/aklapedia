-- =====================================================================================
-- Batch III tahap F (PR 08 LK pusat), 26 Des 2026.
-- III-458–461: paket sumber LK Eselon I per periode. Hanya Super Admin yang mengunggah dan mengaktifkan; satu paket
--   aktif per periode; aktivasi kedaluwarsa ditolak; semua penyusun melihat ID versi, posisi data, waktu unggah dan
--   pengunggah. Setelah pergantian sumber, narasi ditandai perlu ditinjau tanpa dihapus.
-- III-196–210: penyusunan bersama. Admin Aklap dan Super Admin menyunting semua bagian. Isi disimpan per kunci dengan
--   nomor versi, sehingga dua orang di bagian berbeda tidak saling menimpa dan konflik di kunci yang sama terdeteksi.
--   Riwayat perubahan, komentar dan penyunting aktif tersimpan di server.
-- =====================================================================================

create table if not exists public.lk_e1_sumber (
  id bigint generated always as identity primary key,
  periode text not null check (periode ~ '^\d{4}-(S1|TW3|T|TA)$'),
  nama_berkas text check (nama_berkas is null or char_length(nama_berkas) <= 200),
  sidik text not null check (sidik ~ '^[0-9a-f]{64}$'),
  posisi date not null,
  isi jsonb not null check (jsonb_typeof(isi) = 'object' and jsonb_typeof(isi->'n') = 'object'),
  status text not null default 'draf' check (status in ('draf', 'aktif', 'arsip', 'batal')),
  catatan text check (catatan is null or char_length(catatan) <= 500),
  diunggah_oleh uuid references public.profiles (id) default auth.uid(),
  created_at timestamptz not null default now(),
  diaktifkan_oleh uuid references public.profiles (id),
  diaktifkan_at timestamptz
);
create unique index if not exists lk_e1_sumber_satu_aktif on public.lk_e1_sumber (periode) where status = 'aktif';
comment on table public.lk_e1_sumber is 'III-458–461: paket sumber LK Eselon I. Satu aktif per periode. Hanya Super Admin yang mengunggah dan mengaktifkan.';

create or replace function aklap.isi_sumber_e1() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.diunggah_oleh := auth.uid(); new.created_at := now(); new.status := 'draf';
  new.diaktifkan_oleh := null; new.diaktifkan_at := null;
  return new;
end;
$$;
revoke all on function aklap.isi_sumber_e1() from public, anon, authenticated;
drop trigger if exists aklap_isi_sumber_e1 on public.lk_e1_sumber;
create trigger aklap_isi_sumber_e1 before insert on public.lk_e1_sumber for each row execute function aklap.isi_sumber_e1();

alter table public.lk_e1_sumber enable row level security;
revoke all on public.lk_e1_sumber from anon, authenticated;
grant select on public.lk_e1_sumber to authenticated;
grant insert (periode, nama_berkas, sidik, posisi, isi, catatan) on public.lk_e1_sumber to authenticated;
drop policy if exists e1s_baca on public.lk_e1_sumber;
create policy e1s_baca on public.lk_e1_sumber for select to authenticated using (aklap.punya_peran('super_admin', 'admin_aklap'));
drop policy if exists e1s_unggah on public.lk_e1_sumber;
create policy e1s_unggah on public.lk_e1_sumber for insert to authenticated with check (aklap.punya_peran('super_admin'));

-- Isi bersama per kunci (narasi, centang, tabel) dengan versi.
create table if not exists public.lk_e1_isi (
  periode text not null check (periode ~ '^\d{4}-(S1|TW3|T|TA)$'),
  kunci text not null check (char_length(kunci) between 1 and 80),
  nilai jsonb,
  versi integer not null default 1,
  perlu_tinjau boolean not null default false,
  diubah_oleh uuid references public.profiles (id),
  diubah_at timestamptz not null default now(),
  primary key (periode, kunci)
);
create table if not exists public.lk_e1_riwayat (
  id bigint generated always as identity primary key,
  periode text not null,
  kunci text not null,
  nilai_lama jsonb,
  nilai_baru jsonb,
  versi integer not null,
  oleh uuid references public.profiles (id),
  created_at timestamptz not null default now()
);
create index if not exists lk_e1_riwayat_idx on public.lk_e1_riwayat (periode, id desc);
alter table public.lk_e1_isi enable row level security;
alter table public.lk_e1_riwayat enable row level security;
revoke all on public.lk_e1_isi, public.lk_e1_riwayat from anon, authenticated;
grant select on public.lk_e1_isi, public.lk_e1_riwayat to authenticated;
drop policy if exists e1i_baca on public.lk_e1_isi;
create policy e1i_baca on public.lk_e1_isi for select to authenticated using (aklap.punya_peran('super_admin', 'admin_aklap'));
drop policy if exists e1r_baca on public.lk_e1_riwayat;
create policy e1r_baca on public.lk_e1_riwayat for select to authenticated using (aklap.punya_peran('super_admin', 'admin_aklap'));

-- Simpan beberapa kunci sekaligus. Kunci yang versinya sudah berubah tidak ditulis dan dikembalikan sebagai konflik.
create or replace function public.simpan_lk_e1(p_periode text, p_ubah jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare e jsonb; v_kini record; v_ada boolean; v_k text; v_dasar int; v_tulis int := 0; v_konflik jsonb := '[]'::jsonb;
begin
  if not aklap.punya_peran('super_admin', 'admin_aklap') or not aklap.akun_aktif() then
    raise exception 'Hanya Admin Aklap dan Super Admin yang menyusun LK Eselon I' using errcode = 'insufficient_privilege';
  end if;
  if p_periode !~ '^\d{4}-(S1|TW3|T|TA)$' or jsonb_typeof(p_ubah) <> 'array' or jsonb_array_length(p_ubah) > 200 then
    raise exception 'Isian tidak valid' using errcode = 'check_violation';
  end if;
  for e in select * from jsonb_array_elements(p_ubah) loop
    v_k := e->>'kunci'; v_dasar := coalesce((e->>'versi')::int, 0);
    if v_k is null or char_length(v_k) > 80 then continue; end if;
    select * into v_kini from public.lk_e1_isi i where i.periode = p_periode and i.kunci = v_k for update;
    v_ada := found;
    if v_ada and v_kini.versi <> v_dasar then
      v_konflik := v_konflik || jsonb_build_object('kunci', v_k, 'versi', v_kini.versi, 'nilai', v_kini.nilai, 'oleh', v_kini.diubah_oleh, 'at', v_kini.diubah_at);
      continue;
    elsif not v_ada and v_dasar <> 0 then
      v_konflik := v_konflik || jsonb_build_object('kunci', v_k, 'versi', 0, 'nilai', null);
      continue;
    end if;
    insert into public.lk_e1_isi (periode, kunci, nilai, versi, perlu_tinjau, diubah_oleh, diubah_at)
      values (p_periode, v_k, e->'nilai', 1, false, auth.uid(), now())
    on conflict (periode, kunci) do update set nilai = excluded.nilai, versi = public.lk_e1_isi.versi + 1, perlu_tinjau = false, diubah_oleh = auth.uid(), diubah_at = now();
    insert into public.lk_e1_riwayat (periode, kunci, nilai_lama, nilai_baru, versi, oleh)
      values (p_periode, v_k, case when v_ada then v_kini.nilai end, e->'nilai', case when v_ada then v_kini.versi + 1 else 1 end, auth.uid());
    v_tulis := v_tulis + 1;
  end loop;
  return jsonb_build_object('tersimpan', v_tulis, 'konflik', v_konflik);
end;
$$;
revoke all on function public.simpan_lk_e1(text, jsonb) from public, anon;
grant execute on function public.simpan_lk_e1(text, jsonb) to authenticated;

-- Aktivasi sumber (III-459, 460): Super Admin, tolak bila aktif sudah berganti, tandai narasi perlu ditinjau.
create or replace function public.aktifkan_sumber_e1(p_sumber bigint, p_aktif_lama bigint default null, p_izinkan_lebih_lama boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v public.lk_e1_sumber; v_aktif public.lk_e1_sumber; v_tandai int := 0;
begin
  if not aklap.punya_peran('super_admin') then
    raise exception 'Hanya Super Admin yang dapat mengaktifkan sumber LK Eselon I' using errcode = 'insufficient_privilege';
  end if;
  select * into v from public.lk_e1_sumber where id = p_sumber for update;
  if not found then raise exception 'Paket sumber tidak ditemukan' using errcode = 'no_data_found'; end if;
  if v.status = 'aktif' then return jsonb_build_object('status', 'sudah_aktif'); end if;
  if v.status = 'batal' then raise exception 'Paket sudah dibatalkan' using errcode = 'check_violation'; end if;
  perform 1 from public.lk_e1_sumber where periode = v.periode for update;
  select * into v_aktif from public.lk_e1_sumber where periode = v.periode and status = 'aktif';
  if v_aktif.id is distinct from p_aktif_lama then
    raise exception 'Sumber aktif sudah diganti orang lain. Muat ulang halaman.' using errcode = 'serialization_failure';
  end if;
  if v_aktif.id is not null and v.posisi < v_aktif.posisi and not p_izinkan_lebih_lama then
    raise exception 'Posisi data paket lebih lama dari sumber aktif' using errcode = 'check_violation';
  end if;
  update public.lk_e1_sumber set status = 'arsip' where periode = v.periode and status = 'aktif';
  update public.lk_e1_sumber set status = 'aktif', diaktifkan_oleh = auth.uid(), diaktifkan_at = now() where id = p_sumber;
  if v_aktif.id is not null then
    update public.lk_e1_isi set perlu_tinjau = true where periode = v.periode and nilai is not null;
    get diagnostics v_tandai = row_count;
  end if;
  insert into public.audit_logs (actor, event, target, detail)
  values (auth.uid(), 'lk_e1.sumber_aktif', p_sumber::text, jsonb_build_object('periode', v.periode, 'posisi', v.posisi, 'sebelumnya', v_aktif.id, 'narasi_ditandai', v_tandai));
  return jsonb_build_object('status', 'aktif', 'narasi_ditandai', v_tandai);
end;
$$;
revoke all on function public.aktifkan_sumber_e1(bigint, bigint, boolean) from public, anon;
grant execute on function public.aktifkan_sumber_e1(bigint, bigint, boolean) to authenticated;

-- Komentar dan penyunting aktif.
create table if not exists public.lk_e1_komentar (
  id bigint generated always as identity primary key,
  periode text not null check (periode ~ '^\d{4}-(S1|TW3|T|TA)$'),
  bagian text check (bagian is null or char_length(bagian) <= 60),
  isi text not null check (char_length(btrim(isi)) between 2 and 2000),
  oleh uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now()
);
create table if not exists public.lk_e1_hadir (
  periode text not null,
  user_id uuid not null default auth.uid() references public.profiles (id),
  bagian text check (bagian is null or char_length(bagian) <= 60),
  terakhir timestamptz not null default now(),
  primary key (periode, user_id)
);
alter table public.lk_e1_komentar enable row level security;
alter table public.lk_e1_hadir enable row level security;
revoke all on public.lk_e1_komentar, public.lk_e1_hadir from anon, authenticated;
grant select on public.lk_e1_komentar, public.lk_e1_hadir to authenticated;
grant insert (periode, bagian, isi) on public.lk_e1_komentar to authenticated;
grant insert (periode, bagian, terakhir), update (periode, bagian, terakhir) on public.lk_e1_hadir to authenticated;
drop policy if exists e1k_baca on public.lk_e1_komentar;
create policy e1k_baca on public.lk_e1_komentar for select to authenticated using (aklap.punya_peran('super_admin', 'admin_aklap'));
drop policy if exists e1k_tulis on public.lk_e1_komentar;
create policy e1k_tulis on public.lk_e1_komentar for insert to authenticated with check (oleh = auth.uid() and aklap.punya_peran('super_admin', 'admin_aklap'));
drop policy if exists e1h_baca on public.lk_e1_hadir;
create policy e1h_baca on public.lk_e1_hadir for select to authenticated using (aklap.punya_peran('super_admin', 'admin_aklap'));
drop policy if exists e1h_tulis on public.lk_e1_hadir;
create policy e1h_tulis on public.lk_e1_hadir for insert to authenticated with check (user_id = auth.uid() and aklap.punya_peran('super_admin', 'admin_aklap'));
drop policy if exists e1h_ubah on public.lk_e1_hadir;
create policy e1h_ubah on public.lk_e1_hadir for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Nama penyusun untuk tampilan versi dan penyunting aktif (III-461): hanya email pengguna yang terlibat di LK Eselon I.
create or replace function public.penyusun_e1() returns table (id uuid, email text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.email from public.profiles p
  where aklap.punya_peran('super_admin', 'admin_aklap')
    and exists (select 1 from public.user_roles r where r.user_id = p.id and r.role in ('super_admin', 'admin_aklap'));
$$;
revoke all on function public.penyusun_e1() from public, anon;
grant execute on function public.penyusun_e1() to authenticated;

-- ROLLBACK:
--   drop function if exists public.simpan_lk_e1(text, jsonb), public.aktifkan_sumber_e1(bigint, bigint, boolean), public.penyusun_e1();
--   drop table if exists public.lk_e1_hadir, public.lk_e1_komentar, public.lk_e1_riwayat, public.lk_e1_isi, public.lk_e1_sumber;
--   drop function if exists aklap.isi_sumber_e1();
