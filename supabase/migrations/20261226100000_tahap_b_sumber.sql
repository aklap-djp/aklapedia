-- =====================================================================================
-- Batch III tahap B (PR 04 Sumber Monitor), 26 Des 2026.
-- III-316: ID temuan stabil. id telaah_rincian = 't' + sha256(kunci) dipotong, bukan nomor baris.
--   Kunci = jenis | kode satker | dokumen | tanggal | uraian | nilai (dinormalkan). Nomor baris, tanggal unduh
--   atau nominal saja tidak dipakai sendirian. Baris dengan kunci sama dalam satu impor diberi akhiran -2, -3
--   dan dihitung "ambigu" agar ditinjau.
-- III-296–307, 317, 421–428: Kelola Data. Super Admin mengunggah sumber ke tabel antara (impor_paket,
--   impor_satker, impor_rincian), membandingkan dengan posisi aktif, lalu menerbitkan dalam satu transaksi.
--   Paket lama disimpan sebagai arsip dan bisa diterbitkan ulang (pemulihan). Penerbitan kedaluwarsa ditolak.
-- III-429–435: master instruksi per kode akun, berversi, status Aktif/Ditunda/Nonaktif. Tidak ada redaksi
--   yang diisi otomatis: redaksi menunggu persetujuan Aklap.
-- =====================================================================================

-- ---------- Kunci dan ID temuan ----------
create or replace function aklap.kunci_temuan(p_jenis text, p_kode text, p_dokumen text, p_tanggal text, p_uraian text, p_nilai numeric)
returns text language sql immutable set search_path = '' as $$
  select lower(btrim(coalesce(p_jenis, ''))) || '|' || btrim(coalesce(p_kode, '')) || '|' || lower(btrim(coalesce(p_dokumen, ''))) || '|'
      || btrim(coalesce(p_tanggal, '')) || '|' || lower(regexp_replace(btrim(coalesce(p_uraian, '')), '\s+', ' ', 'g')) || '|'
      || coalesce(trim_scale(p_nilai)::text, '');
$$;
create or replace function aklap.id_temuan(p_kunci text, p_ke integer) returns text
language sql immutable set search_path = '' as $$
  select 't' || left(encode(sha256(convert_to(p_kunci, 'UTF8')), 'hex'), 20) || case when p_ke > 1 then '-' || p_ke else '' end;
$$;
-- Kunci tanpa nilai, untuk menandai "berubah nominal" saat membandingkan.
create or replace function aklap.kunci_tanpa_nilai(p_kunci text) returns text
language sql immutable set search_path = '' as $$ select regexp_replace(p_kunci, '\|[^|]*$', ''); $$;
revoke all on function aklap.kunci_temuan(text, text, text, text, text, numeric), aklap.id_temuan(text, integer), aklap.kunci_tanpa_nilai(text) from public, anon, authenticated;

-- ---------- Tabel antara impor ----------
create table if not exists public.impor_paket (
  id bigint generated always as identity primary key,
  sumber text not null default 'telaah_myintress' check (sumber in ('telaah_myintress')),
  nama_berkas text check (nama_berkas is null or char_length(nama_berkas) <= 200),
  sidik text not null check (sidik ~ '^[0-9a-f]{64}$'),
  posisi date not null,
  jam text check (jam is null or char_length(jam) <= 40),
  contoh boolean not null default false,
  versi_pengurai text not null check (char_length(versi_pengurai) <= 40),
  jumlah_satker integer not null default 0,
  jumlah_rincian integer not null default 0,
  ringkasan jsonb,
  status text not null default 'draf' check (status in ('draf', 'aktif', 'arsip', 'batal')),
  catatan text check (catatan is null or char_length(catatan) <= 500),
  diunggah_oleh uuid references public.profiles (id) default auth.uid(),
  created_at timestamptz not null default now(),
  diterbitkan_oleh uuid references public.profiles (id),
  diterbitkan_at timestamptz
);
create unique index if not exists impor_paket_satu_aktif on public.impor_paket ((true)) where status = 'aktif';
comment on table public.impor_paket is 'III-296/317/421–428: satu paket sumber Monitor. Hanya satu yang aktif. Paket arsip dapat diterbitkan ulang.';

create table if not exists public.impor_satker (
  paket_id bigint not null references public.impor_paket (id) on delete cascade,
  no integer,
  kode_satker text not null check (kode_satker ~ '^\d{6}$'),
  nama_satker text not null,
  kode_kanwil text not null,
  wilayah text not null,
  status_rekon text,
  kelompok_status text,
  jumlah jsonb not null default '{}'::jsonb check (jsonb_typeof(jumlah) = 'object'),
  total integer not null default 0,
  primary key (paket_id, kode_satker)
);
create table if not exists public.impor_rincian (
  paket_id bigint not null references public.impor_paket (id) on delete cascade,
  urut integer not null,
  kode_satker text not null check (kode_satker ~ '^\d{6}$'),
  jenis text not null,
  dokumen text,
  tanggal text,
  uraian text,
  nilai numeric,
  tindakan text,
  primary key (paket_id, urut)
);

-- Isian server: pengunggah, waktu, status awal.
create or replace function aklap.isi_paket() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.diunggah_oleh := auth.uid(); new.created_at := now(); new.status := 'draf';
    new.diterbitkan_oleh := null; new.diterbitkan_at := null; new.ringkasan := null;
  end if;
  return new;
end;
$$;
revoke all on function aklap.isi_paket() from public, anon, authenticated;
drop trigger if exists aklap_isi_paket on public.impor_paket;
create trigger aklap_isi_paket before insert on public.impor_paket for each row execute function aklap.isi_paket();

alter table public.impor_paket enable row level security;
alter table public.impor_satker enable row level security;
alter table public.impor_rincian enable row level security;
revoke all on public.impor_paket, public.impor_satker, public.impor_rincian from anon, authenticated;
grant select, insert on public.impor_paket, public.impor_satker, public.impor_rincian to authenticated;
grant update (catatan, status) on public.impor_paket to authenticated;

drop policy if exists paket_baca on public.impor_paket;
create policy paket_baca on public.impor_paket for select to authenticated using (aklap.punya_peran('super_admin'));
drop policy if exists paket_buat on public.impor_paket;
create policy paket_buat on public.impor_paket for insert to authenticated with check (aklap.punya_peran('super_admin'));
-- Hanya draf milik sendiri yang boleh dibatalkan lewat update langsung; terbit lewat fungsi.
drop policy if exists paket_batal on public.impor_paket;
create policy paket_batal on public.impor_paket for update to authenticated
  using (aklap.punya_peran('super_admin') and status = 'draf' and diunggah_oleh = auth.uid())
  with check (status in ('draf', 'batal'));
drop policy if exists isat_baca on public.impor_satker;
create policy isat_baca on public.impor_satker for select to authenticated using (aklap.punya_peran('super_admin'));
drop policy if exists isat_isi on public.impor_satker;
create policy isat_isi on public.impor_satker for insert to authenticated
  with check (aklap.punya_peran('super_admin') and exists (select 1 from public.impor_paket p where p.id = paket_id and p.status = 'draf' and p.diunggah_oleh = auth.uid()));
drop policy if exists irin_baca on public.impor_rincian;
create policy irin_baca on public.impor_rincian for select to authenticated using (aklap.punya_peran('super_admin'));
drop policy if exists irin_isi on public.impor_rincian;
create policy irin_isi on public.impor_rincian for insert to authenticated
  with check (aklap.punya_peran('super_admin') and exists (select 1 from public.impor_paket p where p.id = paket_id and p.status = 'draf' and p.diunggah_oleh = auth.uid()));

-- ---------- Banding sebelum terbit (III-425) ----------
create or replace function public.bandingkan_impor(p_paket bigint) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_hasil jsonb; v_paket public.impor_paket; v_aktif date;
begin
  if not aklap.punya_peran('super_admin') then
    raise exception 'Hanya Super Admin yang dapat membandingkan impor' using errcode = 'insufficient_privilege';
  end if;
  select * into v_paket from public.impor_paket where id = p_paket;
  if not found then raise exception 'Paket tidak ditemukan' using errcode = 'no_data_found'; end if;
  select posisi into v_aktif from public.data_posisi where id = 1;
  with baru as (
    select r.*, aklap.kunci_temuan(r.jenis, r.kode_satker, r.dokumen, r.tanggal, r.uraian, r.nilai) as kunci
    from public.impor_rincian r where r.paket_id = p_paket
  ), baru_id as (
    select b.*, row_number() over (partition by b.kunci order by b.urut) as ke from baru b
  ), b2 as (
    select b.*, aklap.id_temuan(b.kunci, b.ke::int) as idt, aklap.kunci_tanpa_nilai(b.kunci) as k0 from baru_id b
  ), lama as (
    select t.id, aklap.kunci_tanpa_nilai(aklap.kunci_temuan(t.jenis, t.kode_satker, t.dokumen, t.tanggal, t.uraian, t.nilai)) as k0, t.jenis from public.telaah_rincian t
  ), kat as (
    select b2.jenis, case when exists (select 1 from lama l where l.id = b2.idt) then 'tetap'
                          when exists (select 1 from lama l where l.k0 = b2.k0 and not exists (select 1 from b2 x where x.idt = l.id)) then 'berubah'
                          else 'baru' end as k, b2.ke from b2
  )
  select jsonb_build_object(
    'paket', p_paket, 'posisi', v_paket.posisi, 'posisi_aktif', v_aktif,
    'lebih_lama', v_aktif is not null and v_paket.posisi < v_aktif,
    'satker', (select count(*) from public.impor_satker s where s.paket_id = p_paket),
    'rincian', (select count(*) from b2),
    'tetap', (select count(*) from kat where k = 'tetap'),
    'baru', (select count(*) from kat where k = 'baru'),
    'berubah', (select count(*) from kat where k = 'berubah'),
    'hilang', (select count(*) from lama l where not exists (select 1 from b2 where b2.idt = l.id)),
    'ambigu', (select count(*) from b2 where b2.ke > 1),
    'satker_tanpa_rekap', (select count(distinct r.kode_satker) from public.impor_rincian r where r.paket_id = p_paket
                            and not exists (select 1 from public.impor_satker s where s.paket_id = p_paket and s.kode_satker = r.kode_satker)),
    'sidik_sama_aktif', exists (select 1 from public.impor_paket a where a.status = 'aktif' and a.sidik = v_paket.sidik and a.id <> p_paket),
    'per_jenis', coalesce((select jsonb_object_agg(jenis, n) from (select jenis, count(*) n from b2 group by jenis) x), '{}'::jsonb)
  ) into v_hasil;
  return v_hasil;
end;
$$;
revoke all on function public.bandingkan_impor(bigint) from public, anon;
grant execute on function public.bandingkan_impor(bigint) to authenticated;

-- ---------- Terbit atomik (III-427, 428, 460) ----------
create or replace function public.terbitkan_impor(p_paket bigint, p_paket_aktif bigint default null, p_izinkan_lebih_lama boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_paket public.impor_paket; v_aktif_id bigint; v_ring jsonb; v_rin int; v_sat int;
begin
  if not aklap.punya_peran('super_admin') then
    raise exception 'Hanya Super Admin yang dapat menerbitkan data monitoring' using errcode = 'insufficient_privilege';
  end if;
  perform 1 from public.data_posisi where id = 1 for update;
  select * into v_paket from public.impor_paket where id = p_paket for update;
  if not found then raise exception 'Paket tidak ditemukan' using errcode = 'no_data_found'; end if;
  if v_paket.status = 'aktif' then return jsonb_build_object('status', 'sudah_aktif', 'paket', p_paket); end if;
  if v_paket.status = 'batal' then raise exception 'Paket sudah dibatalkan' using errcode = 'check_violation'; end if;
  select id into v_aktif_id from public.impor_paket where status = 'aktif';
  if v_aktif_id is distinct from p_paket_aktif then
    raise exception 'Data aktif sudah berubah sejak pratinjau dibuka. Muat ulang Kelola Data.' using errcode = 'serialization_failure';
  end if;
  select count(*) into v_rin from public.impor_rincian where paket_id = p_paket;
  select count(*) into v_sat from public.impor_satker where paket_id = p_paket;
  if v_sat = 0 or v_rin = 0 or v_sat <> v_paket.jumlah_satker or v_rin <> v_paket.jumlah_rincian then
    raise exception 'Isi paket belum lengkap (satker %, rincian %). Unggah ulang berkas.', v_sat, v_rin using errcode = 'check_violation';
  end if;
  if exists (select 1 from public.impor_rincian r where r.paket_id = p_paket and not exists (select 1 from public.impor_satker s where s.paket_id = p_paket and s.kode_satker = r.kode_satker)) then
    raise exception 'Ada rincian untuk satker yang tidak ada di rekap' using errcode = 'check_violation';
  end if;
  v_ring := public.bandingkan_impor(p_paket);
  if (v_ring->>'lebih_lama')::boolean and not p_izinkan_lebih_lama then
    raise exception 'Posisi data paket lebih lama dari posisi aktif' using errcode = 'check_violation';
  end if;

  delete from public.telaah_rincian;
  delete from public.telaah_rekap;
  delete from public.satker s where not exists (select 1 from public.impor_satker i where i.paket_id = p_paket and i.kode_satker = s.kode_satker);
  insert into public.satker (kode_satker, nama_satker, kode_kanwil, wilayah)
    select kode_satker, nama_satker, kode_kanwil, wilayah from public.impor_satker where paket_id = p_paket
  on conflict (kode_satker) do update set nama_satker = excluded.nama_satker, kode_kanwil = excluded.kode_kanwil, wilayah = excluded.wilayah;
  insert into public.telaah_rekap (kode_satker, no, status_rekon, kelompok_status, jumlah, total)
    select kode_satker, no, status_rekon, kelompok_status, jumlah, total from public.impor_satker where paket_id = p_paket;
  insert into public.telaah_rincian (id, urut, kode_satker, jenis, dokumen, tanggal, uraian, nilai, tindakan)
    select aklap.id_temuan(k.kunci, (row_number() over (partition by k.kunci order by k.urut))::int), k.urut, k.kode_satker, k.jenis, k.dokumen, k.tanggal, k.uraian, k.nilai, k.tindakan
    from (select r.*, aklap.kunci_temuan(r.jenis, r.kode_satker, r.dokumen, r.tanggal, r.uraian, r.nilai) as kunci from public.impor_rincian r where r.paket_id = p_paket) k;
  insert into public.data_posisi (id, posisi, jam, contoh, updated_at) values (1, v_paket.posisi, v_paket.jam, v_paket.contoh, now())
    on conflict (id) do update set posisi = excluded.posisi, jam = excluded.jam, contoh = excluded.contoh, updated_at = now();
  update public.impor_paket set status = 'arsip' where status = 'aktif';
  update public.impor_paket set status = 'aktif', ringkasan = v_ring, diterbitkan_oleh = auth.uid(), diterbitkan_at = now() where id = p_paket;
  insert into public.audit_logs (actor, event, target, detail) values (auth.uid(), 'impor.terbit', p_paket::text, v_ring);
  return jsonb_build_object('status', 'terbit', 'paket', p_paket, 'ringkasan', v_ring);
end;
$$;
revoke all on function public.terbitkan_impor(bigint, bigint, boolean) from public, anon;
grant execute on function public.terbitkan_impor(bigint, bigint, boolean) to authenticated;

-- ---------- Master instruksi per kode akun (III-429–435) ----------
create table if not exists public.master_instruksi (
  id bigint generated always as identity primary key,
  kode_akun text not null check (kode_akun ~ '^\d{6}$'),
  jenis text not null default 'Telaah Akun',
  instruksi text check (instruksi is null or char_length(btrim(instruksi)) between 5 and 600),
  kondisi jsonb not null default '{}'::jsonb check (jsonb_typeof(kondisi) = 'object'),
  status text not null default 'ditunda' check (status in ('aktif', 'ditunda', 'nonaktif')),
  berlaku_mulai date,
  berlaku_sampai date,
  versi integer not null default 1,
  alasan text not null check (char_length(btrim(alasan)) >= 5 and char_length(alasan) <= 300),
  diubah_oleh uuid references public.profiles (id) default auth.uid(),
  created_at timestamptz not null default now(),
  constraint master_berlaku_ok check (berlaku_sampai is null or berlaku_mulai is null or berlaku_sampai >= berlaku_mulai),
  constraint master_aktif_berisi check (status <> 'aktif' or instruksi is not null)
);
create index if not exists master_akun_idx on public.master_instruksi (kode_akun, jenis, versi desc);
comment on table public.master_instruksi is 'III-429–435: satu baris = satu versi aturan. Perubahan = baris baru dengan versi naik; riwayat tidak dihapus. Kode akun disimpan sebagai teks.';

create or replace function aklap.isi_master() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.diubah_oleh := auth.uid(); new.created_at := now();
  new.versi := coalesce((select max(m.versi) from public.master_instruksi m where m.kode_akun = new.kode_akun and m.jenis = new.jenis), 0) + 1;
  insert into public.audit_logs (actor, event, target, detail)
  values (auth.uid(), 'master.ubah', new.kode_akun, jsonb_build_object('versi', new.versi, 'status', new.status, 'alasan', new.alasan));
  return new;
end;
$$;
revoke all on function aklap.isi_master() from public, anon, authenticated;
drop trigger if exists aklap_isi_master on public.master_instruksi;
create trigger aklap_isi_master before insert on public.master_instruksi for each row execute function aklap.isi_master();

alter table public.master_instruksi enable row level security;
revoke all on public.master_instruksi from anon, authenticated;
grant select, insert on public.master_instruksi to authenticated;
drop policy if exists master_baca on public.master_instruksi;
-- Pengguna aktif membaca versi terbaru yang aktif (untuk tampilan instruksi); Super Admin membaca semua.
create policy master_baca on public.master_instruksi for select to authenticated
  using (aklap.punya_peran('super_admin', 'admin_aklap') or (aklap.akun_aktif() and status = 'aktif'));
drop policy if exists master_ubah on public.master_instruksi;
create policy master_ubah on public.master_instruksi for insert to authenticated with check (aklap.punya_peran('super_admin'));

-- ---------- Migrasi data yang sudah ada ke ID stabil ----------
drop table if exists pg_temp.peta_id;
create temporary table peta_id as
  select t.id as lama, aklap.id_temuan(k, (row_number() over (partition by k order by t.urut))::int) as baru
  from (select t.*, aklap.kunci_temuan(t.jenis, t.kode_satker, t.dokumen, t.tanggal, t.uraian, t.nilai) as k from public.telaah_rincian t) t;
update public.tindak_lanjut tl set id_baris = p.baru from peta_id p where tl.id_baris = p.lama;
update public.tindak_lanjut_keputusan k set id_baris = p.baru from peta_id p where k.id_baris = p.lama;
update public.telaah_rincian t set id = p.baru from peta_id p where t.id = p.lama;
insert into public.audit_logs (actor, event, target, detail)
  select null, 'migrasi.batch3_id_temuan', 'telaah_rincian', jsonb_build_object('baris', count(*)) from peta_id;
drop table if exists pg_temp.peta_id;

-- Paket awal dari data yang sedang tayang, agar bisa dipulihkan nanti.
do $$
declare v_id bigint; v_pos record;
begin
  select posisi, jam, contoh into v_pos from public.data_posisi where id = 1;
  if v_pos.posisi is null or not exists (select 1 from public.telaah_rekap) or exists (select 1 from public.impor_paket) then return; end if;
  alter table public.impor_paket disable trigger aklap_isi_paket;
  insert into public.impor_paket (sumber, nama_berkas, sidik, posisi, jam, contoh, versi_pengurai, jumlah_satker, jumlah_rincian, status, catatan, diterbitkan_at)
  values ('telaah_myintress', 'Data awal (dimuat lewat SQL sebelum Kelola Data)', encode(sha256(convert_to('data-awal-' || v_pos.posisi, 'UTF8')), 'hex'),
          v_pos.posisi, v_pos.jam, v_pos.contoh, 'migrasi-sql', (select count(*) from public.telaah_rekap), (select count(*) from public.telaah_rincian), 'aktif',
          'Dibuat otomatis oleh migrasi tahap B', now())
  returning id into v_id;
  alter table public.impor_paket enable trigger aklap_isi_paket;
  insert into public.impor_satker (paket_id, no, kode_satker, nama_satker, kode_kanwil, wilayah, status_rekon, kelompok_status, jumlah, total)
    select v_id, r.no, r.kode_satker, s.nama_satker, s.kode_kanwil, s.wilayah, r.status_rekon, r.kelompok_status, r.jumlah, r.total
    from public.telaah_rekap r join public.satker s using (kode_satker);
  insert into public.impor_rincian (paket_id, urut, kode_satker, jenis, dokumen, tanggal, uraian, nilai, tindakan)
    select v_id, t.urut, t.kode_satker, t.jenis, t.dokumen, t.tanggal, t.uraian, t.nilai, t.tindakan from public.telaah_rincian t;
end $$;

-- ROLLBACK:
--   drop function if exists public.terbitkan_impor(bigint, bigint, boolean); drop function if exists public.bandingkan_impor(bigint);
--   drop table if exists public.impor_rincian, public.impor_satker, public.impor_paket, public.master_instruksi;
--   drop function if exists aklap.isi_paket(), aklap.isi_master(), aklap.kunci_temuan(text,text,text,text,text,numeric), aklap.id_temuan(text,integer), aklap.kunci_tanpa_nilai(text);
--   ID temuan lama (r1, r2, ...) tidak dipulihkan; muat ulang data dengan supabase/tools/buat-seed.js bila perlu.
