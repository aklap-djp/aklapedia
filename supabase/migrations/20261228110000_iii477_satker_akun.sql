-- III-477 · A01 · A02 · III-469 (28 Des 2026)
-- 1. Satu akun Satker aktif per kode, ditegakkan di basis data (indeks unik bila tidak ada benturan lama, plus pemicu
--    dengan kunci per kode untuk pendaftaran bersamaan). Benturan akun lama dilaporkan ke Super Admin, tidak dipilih acak.
-- 2. Pendaftaran mandiri kode yang belum ditempati, sesudah verifikasi email dan sandi (akun aktif), tanpa persetujuan rutin.
--    Menggantikan keputusan 26 Des (kode pilihan sendiri menunggu persetujuan) sesuai paket III-477 yang disampaikan Thohir 28 Des.
-- 3. Permohonan cabut, pindah (dengan SK) dan penggantian (dengan SK), diputus Super Admin dalam satu transaksi.
-- 4. III-469: semua Admin Aklap aktif membaca tanggapan, keputusan, percakapan dan bukti nasional; tetap tanpa hak memutus.
--    Akun yang sudah tidak berhak atas unit lama tidak lagi membaca kiriman lamanya untuk unit itu.

-- ---------- 1. Satu Satker aktif per kode ----------
create table if not exists public.benturan_satker (
  kode_satker text primary key,
  user_ids uuid[] not null,
  dicatat timestamptz not null default now(),
  selesai timestamptz
);
comment on table public.benturan_satker is 'III-477: kode satker yang dipegang lebih dari satu akun Satker saat migrasi. Diputus Super Admin; tidak ada pemilihan acak.';
alter table public.benturan_satker enable row level security;
revoke all on public.benturan_satker from anon, authenticated;
grant select on public.benturan_satker to authenticated;
drop policy if exists bs_baca on public.benturan_satker;
create policy bs_baca on public.benturan_satker for select to authenticated using (aklap.punya_peran('super_admin'));

insert into public.benturan_satker (kode_satker, user_ids)
select r.scope_kode, array_agg(r.user_id order by r.created_at)
from public.user_roles r where r.role = 'user' and r.scope_type = 'satker'
group by r.scope_kode having count(distinct r.user_id) > 1
on conflict (kode_satker) do update set user_ids = excluded.user_ids, dicatat = now();

do $$
begin
  if not exists (select 1 from public.benturan_satker where selesai is null) then
    create unique index if not exists user_roles_satu_satker on public.user_roles (scope_kode) where role = 'user' and scope_type = 'satker';
  end if;
end $$;

create or replace function aklap.jaga_satu_satker() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.role = 'user' and new.scope_type = 'satker' then
    perform pg_advisory_xact_lock(hashtext('aklap.satker:' || new.scope_kode));
    if exists (select 1 from public.user_roles r where r.role = 'user' and r.scope_type = 'satker' and r.scope_kode = new.scope_kode and r.user_id <> new.user_id) then
      raise exception 'Kode satker % sudah dipakai akun Satker lain.', new.scope_kode using errcode = 'unique_violation';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function aklap.jaga_satu_satker() from public, anon, authenticated;
drop trigger if exists aklap_jaga_satu_satker on public.user_roles;
create trigger aklap_jaga_satu_satker before insert or update on public.user_roles for each row execute function aklap.jaga_satu_satker();

-- ---------- 2. Cek dan daftar kode satker ----------
-- Tanpa data pribadi pemegang: hanya nama unit, wilayah dan apakah slot sudah terisi.
create or replace function public.cek_kode_satker(kode text) returns table (kode_satker text, nama_satker text, wilayah text, terisi boolean)
language sql stable security definer set search_path = '' as $$
  select s.kode_satker, s.nama_satker, s.wilayah,
         exists (select 1 from public.user_roles r where r.role = 'user' and r.scope_type = 'satker' and r.scope_kode = s.kode_satker)
  from public.satker s
  where kode ~ '^\d{6}$' and s.kode_satker = kode and auth.uid() is not null;
$$;
revoke all on function public.cek_kode_satker(text) from public, anon;
grant execute on function public.cek_kode_satker(text) to authenticated;

create or replace function public.daftar_satker(kode text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  email text;
  s record;
begin
  if uid is null or not aklap.akun_aktif() then raise exception 'Selesaikan verifikasi email dan buat sandi terlebih dahulu.'; end if;
  select lower(u.email) into email from auth.users u where u.id = uid;
  if email is null or not (email like '%@kemenkeu.go.id' or email like '%@pajak.go.id') then raise exception 'Pendaftaran Satker hanya untuk email kedinasan.'; end if;
  if kode is null or kode !~ '^\d{6}$' then raise exception 'Kode satker terdiri dari 6 angka.'; end if;
  select * into s from public.satker where kode_satker = kode;
  if not found then raise exception 'Kode satker % tidak ada di direktori unit aktif.', kode; end if;
  -- Peran dasar 'user' tanpa cakupan (dibuat saat akun lahir) tidak dihitung; peran lain atau cakupan apa pun sudah dihitung.
  if exists (select 1 from public.user_roles r where r.user_id = uid and (r.role <> 'user' or r.scope_type is not null)) then raise exception 'Akun ini sudah memiliki peran. Ajukan pindah atau penggantian melalui Super Admin.'; end if;
  perform pg_advisory_xact_lock(hashtext('aklap.satker:' || kode));
  if exists (select 1 from public.user_roles r where r.role = 'user' and r.scope_type = 'satker' and r.scope_kode = kode) then
    raise exception 'Kode satker % sudah dipakai akun Satker lain. Ajukan penggantian dengan SK kepada Super Admin.', kode;
  end if;
  insert into public.user_roles (user_id, role, scope_type, scope_kode, catatan) values (uid, 'user', 'satker', kode, 'Pendaftaran mandiri III-477');
  insert into public.audit_logs (actor, event, target, detail) values (uid, 'satker.daftar', kode, jsonb_build_object('metode', 'mandiri'));
  return jsonb_build_object('kode_satker', s.kode_satker, 'nama_satker', s.nama_satker, 'wilayah', s.wilayah);
end;
$$;
revoke all on function public.daftar_satker(text) from public, anon;
grant execute on function public.daftar_satker(text) to authenticated;

-- ---------- 3. Permohonan cabut, pindah dan penggantian ----------
create table if not exists public.permohonan_satker (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) default auth.uid(),
  jenis text not null check (jenis in ('cabut', 'pindah', 'ganti')),
  kode_asal text check (kode_asal is null or kode_asal ~ '^\d{6}$'),
  kode_tujuan text check (kode_tujuan is null or kode_tujuan ~ '^\d{6}$'),
  sk_jenis text check (sk_jenis is null or sk_jenis in ('sk_uakpa', 'sk_tim_pengelola')),
  sk_objek text,
  alasan text check (alasan is null or char_length(alasan) <= 500),
  status text not null default 'menunggu' check (status in ('menunggu', 'disetujui', 'ditolak', 'batal')),
  diputus_oleh uuid references public.profiles (id),
  catatan_putus text check (catatan_putus is null or char_length(catatan_putus) <= 500),
  created_at timestamptz not null default now(),
  diputus_at timestamptz,
  constraint permohonan_sk_ok check (jenis = 'cabut' or (sk_jenis is not null and sk_objek is not null and kode_tujuan is not null)),
  constraint permohonan_cabut_tanpa_sk check (jenis <> 'cabut' or (sk_jenis is null and kode_asal is not null))
);
create unique index if not exists permohonan_satu_menunggu on public.permohonan_satker (user_id) where status = 'menunggu';
comment on table public.permohonan_satker is 'III-477: cabut (tanpa lampiran), pindah dan penggantian (SK UAKPA atau SK Tim Pengelola Keuangan). Selama menunggu atau ditolak, akses lama tetap.';
alter table public.permohonan_satker enable row level security;
revoke all on public.permohonan_satker from anon, authenticated;
grant select on public.permohonan_satker to authenticated;
drop policy if exists ps_baca on public.permohonan_satker;
create policy ps_baca on public.permohonan_satker for select to authenticated using (aklap.akun_aktif() and (user_id = auth.uid() or aklap.punya_peran('super_admin')));

create or replace function public.ajukan_permohonan_satker(p_jenis text, p_kode_tujuan text default null, p_sk_jenis text default null, p_sk_objek text default null, p_alasan text default null) returns bigint
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); asal text; id_baru bigint;
begin
  if uid is null or not aklap.akun_aktif() then raise exception 'Masuk terlebih dahulu.'; end if;
  select r.scope_kode into asal from public.user_roles r where r.user_id = uid and r.role = 'user' and r.scope_type = 'satker' limit 1;
  if p_jenis = 'cabut' then
    if asal is null then raise exception 'Akun ini tidak memegang kode satker.'; end if;
    insert into public.permohonan_satker (user_id, jenis, kode_asal, alasan) values (uid, 'cabut', asal, p_alasan) returning id into id_baru;
  elsif p_jenis in ('pindah', 'ganti') then
    if p_sk_jenis is null or p_sk_objek is null then raise exception 'Lampirkan SK UAKPA atau SK Tim Pengelola Keuangan.'; end if;
    if p_sk_jenis not in ('sk_uakpa', 'sk_tim_pengelola') then raise exception 'Jenis SK tidak dikenal.'; end if;
    if split_part(p_sk_objek, '/', 1) <> uid::text then raise exception 'Berkas SK harus diunggah dari akun ini.'; end if;
    if not exists (select 1 from public.satker s where s.kode_satker = p_kode_tujuan) then raise exception 'Kode satker tujuan tidak ada di direktori.'; end if;
    if p_jenis = 'pindah' and asal is null then raise exception 'Pindah hanya untuk akun yang memegang kode satker. Gunakan penggantian.'; end if;
    if p_kode_tujuan = asal then raise exception 'Kode tujuan sama dengan unit saat ini.'; end if;
    insert into public.permohonan_satker (user_id, jenis, kode_asal, kode_tujuan, sk_jenis, sk_objek, alasan) values (uid, p_jenis, asal, p_kode_tujuan, p_sk_jenis, p_sk_objek, p_alasan) returning id into id_baru;
  else raise exception 'Jenis permohonan tidak dikenal.';
  end if;
  insert into public.audit_logs (actor, event, target, detail) values (uid, 'satker.permohonan', coalesce(p_kode_tujuan, asal), jsonb_build_object('id', id_baru, 'jenis', p_jenis));
  return id_baru;
end;
$$;
revoke all on function public.ajukan_permohonan_satker(text, text, text, text, text) from public, anon;
grant execute on function public.ajukan_permohonan_satker(text, text, text, text, text) to authenticated;

-- Eksekusi: periksa ulang asal dan tujuan saat persetujuan, lepas dan alihkan dalam satu transaksi. Bentrok = semua batal.
create or replace function public.putuskan_permohonan_satker(p_id bigint, p_setuju boolean, p_catatan text default null) returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); p record; pemegang uuid;
begin
  if not aklap.punya_peran('super_admin') then raise exception 'Hanya Super Admin yang memutus permohonan satker.'; end if;
  select * into p from public.permohonan_satker where id = p_id for update;
  if not found then raise exception 'Permohonan tidak ditemukan.'; end if;
  if p.status <> 'menunggu' then raise exception 'Permohonan ini sudah diputus.'; end if;
  if not p_setuju then
    update public.permohonan_satker set status = 'ditolak', diputus_oleh = uid, catatan_putus = p_catatan, diputus_at = now() where id = p_id;
    insert into public.audit_logs (actor, event, target, detail) values (uid, 'satker.permohonan_tolak', coalesce(p.kode_tujuan, p.kode_asal), jsonb_build_object('id', p_id));
    return 'ditolak';
  end if;
  perform pg_advisory_xact_lock(hashtext('aklap.satker:' || coalesce(p.kode_asal, '')));
  if p.kode_tujuan is not null then perform pg_advisory_xact_lock(hashtext('aklap.satker:' || p.kode_tujuan)); end if;
  if p.kode_asal is not null and not exists (select 1 from public.user_roles r where r.user_id = p.user_id and r.role = 'user' and r.scope_type = 'satker' and r.scope_kode = p.kode_asal) then
    raise exception 'Kondisi asal sudah berubah. Periksa ulang permohonan.';
  end if;
  select r.user_id into pemegang from public.user_roles r where r.role = 'user' and r.scope_type = 'satker' and r.scope_kode = p.kode_tujuan and r.user_id <> p.user_id;
  if p.jenis = 'pindah' and pemegang is not null then raise exception 'Kode tujuan masih dipegang akun lain. Tunggu pelepasan atau gunakan penggantian resmi.'; end if;
  if p.kode_asal is not null then
    delete from public.user_roles where user_id = p.user_id and role = 'user' and scope_type = 'satker' and scope_kode = p.kode_asal;
  end if;
  if p.jenis = 'ganti' and pemegang is not null then
    -- Pelepasan akses lama dicatat eksplisit sebagai bagian dari persetujuan penggantian.
    delete from public.user_roles where user_id = pemegang and role = 'user' and scope_type = 'satker' and scope_kode = p.kode_tujuan;
    insert into public.audit_logs (actor, event, target, detail) values (uid, 'satker.lepas_pengganti', p.kode_tujuan, jsonb_build_object('id', p_id, 'pemegang_lama', pemegang));
  end if;
  if p.jenis in ('pindah', 'ganti') then
    insert into public.user_roles (user_id, role, scope_type, scope_kode, approved_by, catatan) values (p.user_id, 'user', 'satker', p.kode_tujuan, uid, 'Permohonan ' || p.jenis || ' #' || p_id);
  end if;
  update public.permohonan_satker set status = 'disetujui', diputus_oleh = uid, catatan_putus = p_catatan, diputus_at = now() where id = p_id;
  insert into public.audit_logs (actor, event, target, detail) values (uid, 'satker.permohonan_setuju', coalesce(p.kode_tujuan, p.kode_asal), jsonb_build_object('id', p_id, 'jenis', p.jenis));
  return 'disetujui';
end;
$$;
revoke all on function public.putuskan_permohonan_satker(bigint, boolean, text) from public, anon;
grant execute on function public.putuskan_permohonan_satker(bigint, boolean, text) to authenticated;

-- SK disimpan privat: hanya pemohon (jalur diawali id akunnya) dan Super Admin.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sk-satker', 'sk-satker', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists sk_unggah on storage.objects;
create policy sk_unggah on storage.objects for insert to authenticated
  with check (bucket_id = 'sk-satker' and aklap.akun_aktif() and split_part(name, '/', 1) = auth.uid()::text);
drop policy if exists sk_baca on storage.objects;
create policy sk_baca on storage.objects for select to authenticated
  using (bucket_id = 'sk-satker' and aklap.akun_aktif() and (split_part(name, '/', 1) = auth.uid()::text or aklap.punya_peran('super_admin')));

-- ---------- 4. III-469: baca nasional untuk Admin Aklap, tanpa hak memutus ----------
create or replace function aklap.boleh_baca_satker(kode text) returns boolean
language sql stable security definer set search_path = '' as $$
  select aklap.boleh_satker(kode) or aklap.punya_peran('super_admin', 'admin_aklap');
$$;
revoke all on function aklap.boleh_baca_satker(text) from public, anon;
grant execute on function aklap.boleh_baca_satker(text) to authenticated;

drop policy if exists tl_baca on public.tindak_lanjut;
create policy tl_baca on public.tindak_lanjut for select to authenticated
  using (aklap.akun_aktif() and ((user_id = auth.uid() and aklap.boleh_satker(kode_satker)) or (aklap.punya_peran('super_admin', 'admin_aklap') and aklap.boleh_baca_satker(kode_satker))));
drop policy if exists tlk_baca on public.tindak_lanjut_keputusan;
create policy tlk_baca on public.tindak_lanjut_keputusan for select to authenticated using (aklap.boleh_baca_satker(kode_satker));
drop policy if exists pc_baca on public.percakapan_temuan;
create policy pc_baca on public.percakapan_temuan for select to authenticated using (aklap.akun_aktif() and aklap.boleh_baca_satker(kode_satker));
drop policy if exists bk_baca on public.bukti_temuan;
create policy bk_baca on public.bukti_temuan for select to authenticated using (aklap.akun_aktif() and aklap.boleh_baca_satker(kode_satker));
drop policy if exists bukti_baca on storage.objects;
create policy bukti_baca on storage.objects for select to authenticated
  using (bucket_id = 'bukti-temuan' and aklap.akun_aktif() and aklap.boleh_baca_satker(split_part(name, '/', 1)));
