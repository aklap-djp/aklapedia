-- =====================================================================================
-- Batch III tahap G (PR 06 Monitoring Khusus dan UYBDT), 26 Des 2026.
-- III-318–345: permintaan Monitoring Khusus. Super Admin membuat permintaan (asal, nomor, tanggal, referensi, arahan,
--   pilihan jawaban, kebutuhan bukti/nominal/tanggal, tenggat, verifikasi, hitung aktif), mengimpor objek per satker,
--   lalu menerbitkan. Catatan internal di tabel terpisah yang tidak terbaca satker. Satker menjawab per objek.
--   Keputusan (terima, kembalikan, tunda) hanya Super Admin; Admin Aklap memantau tanpa memutus.
-- III-346–393: UYBDT Gantung. Indikasi dari Rocan atau deteksi internal per satker, tahun, bulan dan nominal, dengan
--   asal data. Pemeriksaan dicatat (bukti rujukan, hasil), keputusan oleh Super Admin. Saldo UYBDT saja tidak menjadi
--   temuan satker: indikasi tidak terlihat satker sampai diteruskan.
-- =====================================================================================

create table if not exists public.mk_permintaan (
  id bigint generated always as identity primary key,
  judul text not null check (char_length(btrim(judul)) between 3 and 200),
  asal text not null check (asal in ('Rocan', 'Itjen', 'BPK', 'Unit lain', 'Internal')),
  nomor text check (nomor is null or char_length(nomor) <= 120),
  tanggal date,
  referensi text check (referensi is null or char_length(referensi) <= 300),
  arahan text check (arahan is null or char_length(arahan) <= 3000),
  opsi_jawaban text[] not null default array['Sudah ditindaklanjuti', 'Belum ditindaklanjuti', 'Tidak sesuai'],
  perlu_bukti boolean not null default false,
  perlu_nominal boolean not null default false,
  perlu_tanggal boolean not null default false,
  perlu_verifikasi boolean not null default true,
  hitung_aktif boolean not null default true,
  tenggat date,
  status text not null default 'draf' check (status in ('draf', 'terbit', 'tutup')),
  dibuat_oleh uuid references public.profiles (id) default auth.uid(),
  created_at timestamptz not null default now(),
  diterbitkan_at timestamptz,
  constraint mk_opsi_ok check (cardinality(opsi_jawaban) between 1 and 8)
);
create table if not exists public.mk_catatan (
  permintaan_id bigint primary key references public.mk_permintaan (id) on delete cascade,
  isi text check (isi is null or char_length(isi) <= 3000),
  diubah_at timestamptz not null default now()
);
create table if not exists public.mk_objek (
  id bigint generated always as identity primary key,
  permintaan_id bigint not null references public.mk_permintaan (id) on delete cascade,
  kode_satker text not null check (kode_satker ~ '^\d{6}$'),
  kunci text not null check (char_length(kunci) between 1 and 300),
  rincian jsonb not null default '{}'::jsonb check (jsonb_typeof(rincian) = 'object'),
  arahan_objek text check (arahan_objek is null or char_length(arahan_objek) <= 1000),
  created_at timestamptz not null default now(),
  unique (permintaan_id, kunci)
);
create index if not exists mk_objek_satker_idx on public.mk_objek (kode_satker);
create table if not exists public.mk_respons (
  id bigint generated always as identity primary key,
  objek_id bigint not null references public.mk_objek (id) on delete cascade,
  kode_satker text not null,
  pengirim uuid not null default auth.uid() references public.profiles (id),
  jawaban text not null,
  nominal numeric,
  tanggal date,
  penjelasan text not null check (char_length(btrim(penjelasan)) between 5 and 3000),
  created_at timestamptz not null default now()
);
create index if not exists mk_respons_objek_idx on public.mk_respons (objek_id, id);
create table if not exists public.mk_keputusan (
  id bigint generated always as identity primary key,
  objek_id bigint not null references public.mk_objek (id) on delete cascade,
  respons_id bigint references public.mk_respons (id),
  kode_satker text not null,
  keputusan text not null check (keputusan in ('diterima', 'dikembalikan', 'ditunda', 'dilanjutkan')),
  catatan text check (catatan is null or char_length(catatan) <= 2000),
  penelaah uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  constraint mk_alasan check (keputusan not in ('dikembalikan') or char_length(btrim(coalesce(catatan, ''))) >= 10)
);
create index if not exists mk_keputusan_objek_idx on public.mk_keputusan (objek_id, id);

-- Status permintaan dibaca tanpa RLS agar kebijakan mk_objek dan mk_permintaan tidak saling memanggil.
create or replace function aklap.mk_status(p_id bigint) returns text
language sql stable security definer set search_path = '' as $$ select p.status from public.mk_permintaan p where p.id = p_id; $$;
revoke all on function aklap.mk_status(bigint) from public, anon;
grant execute on function aklap.mk_status(bigint) to authenticated;

create or replace function aklap.isi_mk_permintaan() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then new.dibuat_oleh := auth.uid(); new.created_at := now(); new.status := 'draf'; new.diterbitkan_at := null; end if;
  if tg_op = 'UPDATE' then
    if new.status = 'terbit' and old.status = 'draf' then new.diterbitkan_at := now(); end if;
    if old.status = 'tutup' and new.status <> 'tutup' then raise exception 'Permintaan yang ditutup tidak dapat dibuka kembali' using errcode = 'check_violation'; end if;
    new.dibuat_oleh := old.dibuat_oleh; new.created_at := old.created_at;
    insert into public.audit_logs (actor, event, target, detail) values (auth.uid(), 'mk.ubah', new.id::text, jsonb_build_object('status', new.status));
  end if;
  return new;
end;
$$;
drop trigger if exists aklap_isi_mk_permintaan on public.mk_permintaan;
create trigger aklap_isi_mk_permintaan before insert or update on public.mk_permintaan for each row execute function aklap.isi_mk_permintaan();

create or replace function aklap.isi_mk_respons() returns trigger
language plpgsql security definer set search_path = '' as $$
declare o record;
begin
  select ob.kode_satker, p.status, p.opsi_jawaban, p.perlu_nominal, p.perlu_tanggal into o
  from public.mk_objek ob join public.mk_permintaan p on p.id = ob.permintaan_id where ob.id = new.objek_id;
  if not found then raise exception 'Objek tidak ditemukan' using errcode = 'check_violation'; end if;
  if o.status <> 'terbit' then raise exception 'Permintaan belum terbit atau sudah ditutup' using errcode = 'check_violation'; end if;
  if not (new.jawaban = any (o.opsi_jawaban)) then raise exception 'Jawaban tidak dikenal' using errcode = 'check_violation'; end if;
  if o.perlu_nominal and new.nominal is null then raise exception 'Nominal wajib diisi' using errcode = 'check_violation'; end if;
  if o.perlu_tanggal and new.tanggal is null then raise exception 'Tanggal wajib diisi' using errcode = 'check_violation'; end if;
  new.kode_satker := o.kode_satker; new.created_at := now(); new.pengirim := coalesce(auth.uid(), new.pengirim);
  return new;
end;
$$;
drop trigger if exists aklap_isi_mk_respons on public.mk_respons;
create trigger aklap_isi_mk_respons before insert on public.mk_respons for each row execute function aklap.isi_mk_respons();

create or replace function aklap.isi_mk_keputusan() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select ob.kode_satker into new.kode_satker from public.mk_objek ob where ob.id = new.objek_id;
  if new.kode_satker is null then raise exception 'Objek tidak ditemukan' using errcode = 'check_violation'; end if;
  new.penelaah := coalesce(auth.uid(), new.penelaah); new.created_at := now();
  insert into public.audit_logs (actor, event, target, detail) values (auth.uid(), 'mk.keputusan', new.objek_id::text, jsonb_build_object('keputusan', new.keputusan));
  return new;
end;
$$;
drop trigger if exists aklap_isi_mk_keputusan on public.mk_keputusan;
create trigger aklap_isi_mk_keputusan before insert on public.mk_keputusan for each row execute function aklap.isi_mk_keputusan();
revoke all on function aklap.isi_mk_permintaan(), aklap.isi_mk_respons(), aklap.isi_mk_keputusan() from public, anon, authenticated;

alter table public.mk_permintaan enable row level security;
alter table public.mk_catatan enable row level security;
alter table public.mk_objek enable row level security;
alter table public.mk_respons enable row level security;
alter table public.mk_keputusan enable row level security;
revoke all on public.mk_permintaan, public.mk_catatan, public.mk_objek, public.mk_respons, public.mk_keputusan from anon, authenticated;
grant select on public.mk_permintaan, public.mk_catatan, public.mk_objek, public.mk_respons, public.mk_keputusan to authenticated;
grant insert (judul, asal, nomor, tanggal, referensi, arahan, opsi_jawaban, perlu_bukti, perlu_nominal, perlu_tanggal, perlu_verifikasi, hitung_aktif, tenggat),
  update (judul, asal, nomor, tanggal, referensi, arahan, opsi_jawaban, perlu_bukti, perlu_nominal, perlu_tanggal, perlu_verifikasi, hitung_aktif, tenggat, status) on public.mk_permintaan to authenticated;
grant insert (permintaan_id, isi), update (isi, diubah_at) on public.mk_catatan to authenticated;
grant insert (permintaan_id, kode_satker, kunci, rincian, arahan_objek) on public.mk_objek to authenticated;
grant insert (objek_id, jawaban, nominal, tanggal, penjelasan) on public.mk_respons to authenticated;
grant insert (objek_id, respons_id, keputusan, catatan) on public.mk_keputusan to authenticated;

drop policy if exists mkp_baca on public.mk_permintaan;
create policy mkp_baca on public.mk_permintaan for select to authenticated using (
  aklap.punya_peran('super_admin', 'admin_aklap')
  or (aklap.akun_aktif() and status in ('terbit', 'tutup') and exists (select 1 from public.mk_objek o where o.permintaan_id = mk_permintaan.id and aklap.boleh_satker(o.kode_satker))));
drop policy if exists mkp_buat on public.mk_permintaan;
create policy mkp_buat on public.mk_permintaan for insert to authenticated with check (aklap.punya_peran('super_admin'));
drop policy if exists mkp_ubah on public.mk_permintaan;
create policy mkp_ubah on public.mk_permintaan for update to authenticated using (aklap.punya_peran('super_admin')) with check (aklap.punya_peran('super_admin'));
drop policy if exists mkc_baca on public.mk_catatan;
create policy mkc_baca on public.mk_catatan for select to authenticated using (aklap.punya_peran('super_admin', 'admin_aklap'));
drop policy if exists mkc_tulis on public.mk_catatan;
create policy mkc_tulis on public.mk_catatan for insert to authenticated with check (aklap.punya_peran('super_admin'));
drop policy if exists mkc_ubah on public.mk_catatan;
create policy mkc_ubah on public.mk_catatan for update to authenticated using (aklap.punya_peran('super_admin')) with check (aklap.punya_peran('super_admin'));
drop policy if exists mko_baca on public.mk_objek;
create policy mko_baca on public.mk_objek for select to authenticated using (
  aklap.punya_peran('super_admin', 'admin_aklap')
  or (aklap.akun_aktif() and aklap.boleh_satker(kode_satker) and aklap.mk_status(permintaan_id) in ('terbit', 'tutup')));
drop policy if exists mko_buat on public.mk_objek;
create policy mko_buat on public.mk_objek for insert to authenticated
  with check (aklap.punya_peran('super_admin') and aklap.mk_status(permintaan_id) = 'draf');
drop policy if exists mkr_baca on public.mk_respons;
create policy mkr_baca on public.mk_respons for select to authenticated using (aklap.akun_aktif() and aklap.boleh_satker(kode_satker));
drop policy if exists mkr_kirim on public.mk_respons;
create policy mkr_kirim on public.mk_respons for insert to authenticated
  with check (pengirim = auth.uid() and aklap.akun_aktif() and aklap.boleh_satker(kode_satker) and not aklap.punya_peran('super_admin', 'admin_aklap'));
drop policy if exists mkk_baca on public.mk_keputusan;
create policy mkk_baca on public.mk_keputusan for select to authenticated using (aklap.akun_aktif() and aklap.boleh_satker(kode_satker));
drop policy if exists mkk_putus on public.mk_keputusan;
create policy mkk_putus on public.mk_keputusan for insert to authenticated with check (penelaah = auth.uid() and aklap.punya_peran('super_admin'));

-- ---------- UYBDT Gantung (III-346–393) ----------
create table if not exists public.uybdt_indikasi (
  id bigint generated always as identity primary key,
  kode_satker text not null check (kode_satker ~ '^\d{6}$'),
  tahun integer not null check (tahun between 2000 and 2100),
  bulan integer not null check (bulan between 1 and 12),
  nominal numeric not null,
  asal text not null check (asal in ('Rocan', 'Internal')),
  referensi text check (referensi is null or char_length(referensi) <= 300),
  sumber_berkas text check (sumber_berkas is null or char_length(sumber_berkas) <= 200),
  status text not null default 'baru' check (status in ('baru', 'diperiksa', 'ditunda', 'wajar', 'diteruskan', 'selesai')),
  dibuat_oleh uuid references public.profiles (id) default auth.uid(),
  created_at timestamptz not null default now(),
  unique (kode_satker, tahun, bulan, nominal, asal)
);
create table if not exists public.uybdt_periksa (
  id bigint generated always as identity primary key,
  indikasi_id bigint not null references public.uybdt_indikasi (id) on delete cascade,
  hasil text not null check (hasil in ('saldo_masih_ada', 'ada_lawan', 'tidak_terbaca', 'tanpa_transaksi', 'ambigu', 'lainnya')),
  bukti text check (bukti is null or char_length(bukti) <= 500),
  status_baru text not null check (status_baru in ('diperiksa', 'ditunda', 'wajar', 'diteruskan', 'selesai')),
  catatan text check (catatan is null or char_length(catatan) <= 2000),
  oleh uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now()
);
create index if not exists uybdt_periksa_idx on public.uybdt_periksa (indikasi_id, id);

create or replace function aklap.catat_periksa_uybdt() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.oleh := coalesce(auth.uid(), new.oleh); new.created_at := now();
  -- III-357: keputusan wajar, diteruskan atau selesai hanya oleh Super Admin.
  if new.status_baru in ('wajar', 'diteruskan', 'selesai') and not aklap.punya_peran('super_admin') then
    raise exception 'Keputusan UYBDT hanya untuk Super Admin' using errcode = 'insufficient_privilege';
  end if;
  update public.uybdt_indikasi set status = new.status_baru where id = new.indikasi_id;
  return new;
end;
$$;
revoke all on function aklap.catat_periksa_uybdt() from public, anon, authenticated;
drop trigger if exists aklap_catat_periksa_uybdt on public.uybdt_periksa;
create trigger aklap_catat_periksa_uybdt before insert on public.uybdt_periksa for each row execute function aklap.catat_periksa_uybdt();

alter table public.uybdt_indikasi enable row level security;
alter table public.uybdt_periksa enable row level security;
revoke all on public.uybdt_indikasi, public.uybdt_periksa from anon, authenticated;
grant select on public.uybdt_indikasi, public.uybdt_periksa to authenticated;
grant insert (kode_satker, tahun, bulan, nominal, asal, referensi, sumber_berkas) on public.uybdt_indikasi to authenticated;
grant insert (indikasi_id, hasil, bukti, status_baru, catatan) on public.uybdt_periksa to authenticated;
drop policy if exists ui_baca on public.uybdt_indikasi;
-- III-361: satker hanya melihat indikasi yang sudah diteruskan kepadanya.
create policy ui_baca on public.uybdt_indikasi for select to authenticated using (
  aklap.punya_peran('super_admin', 'admin_aklap') or (aklap.akun_aktif() and status = 'diteruskan' and aklap.boleh_satker(kode_satker)));
drop policy if exists ui_impor on public.uybdt_indikasi;
create policy ui_impor on public.uybdt_indikasi for insert to authenticated with check (aklap.punya_peran('super_admin'));
drop policy if exists up_baca on public.uybdt_periksa;
create policy up_baca on public.uybdt_periksa for select to authenticated using (aklap.punya_peran('super_admin', 'admin_aklap'));
drop policy if exists up_catat on public.uybdt_periksa;
create policy up_catat on public.uybdt_periksa for insert to authenticated with check (oleh = auth.uid() and aklap.punya_peran('super_admin', 'admin_aklap'));

-- ROLLBACK:
--   drop table if exists public.uybdt_periksa, public.uybdt_indikasi, public.mk_keputusan, public.mk_respons, public.mk_objek, public.mk_catatan, public.mk_permintaan;
--   drop function if exists aklap.isi_mk_permintaan(), aklap.isi_mk_respons(), aklap.isi_mk_keputusan(), aklap.catat_periksa_uybdt();
