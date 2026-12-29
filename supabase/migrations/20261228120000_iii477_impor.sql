-- =====================================================================================
-- III-477 tahap 3 · Impor (I01–I03, III-464, III-467, III-470, I02 Nercob dua tahap).
--   * temuan_identitas: ID temuan stabil lintas posisi. Kunci = jenis, unit, dokumen, tanggal, uraian (tanpa nominal);
--     anggota kelompok yang sama dipasangkan menurut nilai lalu urutan, jadi perubahan nominal atau urutan baris tidak
--     mengganti ID. Pasangan ragu, tanda berubah dan saldo yang muncul lagi ditandai untuk telaah internal.
--   * Paket bercakupan: jenis tanpa berkas wajib diputuskan (nihil atau pakai data sebelumnya) sebelum terbit; jenis
--     lain tidak dikosongkan. Posisi per jenis disimpan agar data lama terlihat sebagai belum diperbarui.
--   * III-467: penjelasan yang sudah ada tetap berlaku; kenaikan pada objek yang sama menjadi permintaan tambahan.
--   * I02: Nercob akrual E1 dibandingkan dengan Nercob sah sebelumnya dan SUM sebelumnya; rincian satker hanya untuk
--     akun berselisih dan totalnya wajib cocok sebelum terbit.
--   * Pemulihan versi lama wajib beralasan dan tidak menyentuh jawaban yang dikirim sesudahnya.
-- =====================================================================================

-- ---------- Kolom baru ----------
alter table public.data_posisi add column if not exists posisi_jenis jsonb not null default '{}'::jsonb;
alter table public.impor_paket add column if not exists cakupan text[];
alter table public.impor_paket add column if not exists keputusan_kategori jsonb not null default '{}'::jsonb;
alter table public.impor_paket add column if not exists berkas jsonb not null default '[]'::jsonb;
alter table public.impor_paket add column if not exists nercob_id bigint;
alter table public.impor_paket add column if not exists alasan_pulih text;
alter table public.impor_rincian add column if not exists akun text check (akun is null or akun ~ '^\d{6}$');
alter table public.impor_rincian add column if not exists hanya_rekon boolean not null default false;
alter table public.impor_rincian add column if not exists lokasi text check (lokasi is null or char_length(lokasi) <= 200);
alter table public.telaah_rincian add column if not exists nilai_sebelumnya numeric;
alter table public.telaah_rincian add column if not exists nilai_dijelaskan numeric;
alter table public.telaah_rincian add column if not exists tambahan numeric;
alter table public.telaah_rincian add column if not exists tinjau text;
comment on column public.telaah_rincian.tambahan is 'III-467: kenaikan nominal yang belum dijelaskan pada objek yang sama. Null = tidak ada permintaan tambahan.';
comment on column public.telaah_rincian.tinjau is 'Alasan telaah internal: pasangan_ragu, tanda_berubah, muncul_kembali.';

-- Isian server pada paket: keputusan kategori hanya lewat fungsi.
create or replace function aklap.isi_paket() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.diunggah_oleh := auth.uid(); new.created_at := now(); new.status := 'draf';
    new.diterbitkan_oleh := null; new.diterbitkan_at := null; new.ringkasan := null;
    new.keputusan_kategori := '{}'::jsonb; new.alasan_pulih := null;
    if new.cakupan is not null and (cardinality(new.cakupan) = 0 or exists (select 1 from unnest(new.cakupan) j where btrim(j) = '')) then
      raise exception 'Cakupan paket tidak boleh kosong' using errcode = 'check_violation';
    end if;
  end if;
  return new;
end;
$$;

-- I01.3: satu draf untuk isi yang sama, agar unggah ulang setelah koneksi putus memakai draf yang ada.
do $$ begin
  if not exists (select sidik from public.impor_paket where status = 'draf' group by sidik having count(*) > 1) then
    create unique index if not exists impor_paket_draf_sidik on public.impor_paket (sidik) where status = 'draf';
  end if;
end $$;

-- ---------- Registri ID temuan ----------
create table if not exists public.temuan_identitas (
  id text primary key,
  kunci0 text not null,
  ke integer not null,
  jenis text not null,
  kode_satker text not null,
  nilai_terakhir numeric,
  posisi_pertama date,
  posisi_terakhir date,
  unique (kunci0, ke)
);
alter table public.temuan_identitas enable row level security;
revoke all on public.temuan_identitas from anon, authenticated;
comment on table public.temuan_identitas is 'I03: peta ID temuan stabil. Hanya diisi fungsi terbit; tidak dibaca klien.';

insert into public.temuan_identitas (id, kunci0, ke, jenis, kode_satker, nilai_terakhir, posisi_pertama, posisi_terakhir)
select t.id, t.k0, (row_number() over (partition by t.k0 order by t.nilai nulls first, t.urut))::int, t.jenis, t.kode_satker, t.nilai, p.posisi, p.posisi
from (select r.*, aklap.kunci_tanpa_nilai(aklap.kunci_temuan(r.jenis, r.kode_satker, r.dokumen, r.tanggal, r.uraian, r.nilai)) as k0 from public.telaah_rincian r) t
left join public.data_posisi p on p.id = 1
on conflict do nothing;

-- ---------- Pemasangan baris paket ke ID ----------
-- Mengisi pg_temp.pasangan(urut, id, kategori, tinjau, nilai_lama) untuk baris paket yang menggantikan data aktif.
create or replace function aklap.pasangkan(p_paket bigint, p_jenis text[], p_akun text[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  drop table if exists pg_temp.pb; drop table if exists pg_temp.rr; drop table if exists pg_temp.pasangan;
  create temporary table pb on commit drop as
    select r.urut, r.jenis, r.kode_satker, r.nilai, aklap.kunci_tanpa_nilai(aklap.kunci_temuan(r.jenis, r.kode_satker, r.dokumen, r.tanggal, r.uraian, r.nilai)) as k0
    from public.impor_rincian r
    where r.paket_id = p_paket and not r.hanya_rekon and r.jenis = any (p_jenis)
      and (r.jenis <> 'Telaah Akun' or p_akun is null or r.akun = any (p_akun));
  create temporary table rr on commit drop as
    select i.id, i.kunci0 as k0, i.ke, i.nilai_terakhir as n, exists (select 1 from public.telaah_rincian t where t.id = i.id) as aktif
    from public.temuan_identitas i where i.kunci0 in (select k0 from pb);
  create temporary table pasangan (urut int primary key, id text not null, kategori text not null, tinjau text, nilai_lama numeric) on commit drop;
  -- 1) nilai sama persis
  insert into pasangan (urut, id, kategori, nilai_lama)
  select p.urut, r.id, case when r.aktif then 'tetap' else 'muncul_kembali' end, r.n
  from (select pb.*, row_number() over (partition by k0, nilai order by urut) rn from pb) p
  join (select rr.*, row_number() over (partition by k0, n order by ke) rn from rr) r on r.k0 = p.k0 and r.n is not distinct from p.nilai and r.rn = p.rn;
  -- 2) objek sama, nominal berubah
  insert into pasangan (urut, id, kategori, tinjau, nilai_lama)
  select p.urut, r.id, case when r.aktif then 'berubah' else 'muncul_kembali' end,
         case when p.cnt > 1 or r.cnt > 1 then 'pasangan_ragu'
              when coalesce(sign(p.nilai), 0) * coalesce(sign(r.n), 0) < 0 then 'tanda_berubah' end, r.n
  from (select pb.*, row_number() over (partition by k0 order by nilai nulls first, urut) rn, count(*) over (partition by k0) cnt from pb where urut not in (select urut from pasangan)) p
  join (select rr.*, row_number() over (partition by k0 order by ke) rn, count(*) over (partition by k0) cnt from rr where id not in (select id from pasangan)) r on r.k0 = p.k0 and r.rn = p.rn;
  update pasangan set tinjau = 'muncul_kembali' where kategori = 'muncul_kembali' and tinjau is null;
  -- 3) baru
  insert into pasangan (urut, id, kategori)
  select p.urut, aklap.id_temuan(p.k0 || '|v2', (coalesce((select max(ke) from rr where rr.k0 = p.k0), 0) + p.rn)::int), 'baru'
  from (select pb.*, row_number() over (partition by k0 order by nilai nulls first, urut) rn from pb where urut not in (select urut from pasangan)) p;
end;
$$;
revoke all on function aklap.pasangkan(bigint, text[], text[]) from public, anon, authenticated;

-- Jenis yang diganti paket, jenis yang dibawa dari data aktif, dan akun Telaah Akun yang diminta (I02).
create or replace function aklap.rencana_paket(p_paket bigint, out ganti text[], out bawa_sebelumnya text[], out nihil text[], out belum text[], out akun text[])
language plpgsql stable security definer set search_path = '' as $$
declare v public.impor_paket; v_ada text[];
begin
  select * into v from public.impor_paket where id = p_paket;
  select coalesce(array_agg(distinct jenis), '{}') into v_ada from public.impor_rincian where paket_id = p_paket and not hanya_rekon;
  if v.cakupan is null then
    ganti := (select coalesce(array_agg(distinct j), '{}') from (select unnest(v_ada) j union select distinct jenis from public.telaah_rincian) x);
    bawa_sebelumnya := '{}'; nihil := '{}'; belum := '{}';
  else
    nihil := (select coalesce(array_agg(j), '{}') from unnest(v.cakupan) j where v.keputusan_kategori->j->>'pilihan' = 'nihil' and not j = any (v_ada));
    bawa_sebelumnya := (select coalesce(array_agg(j), '{}') from unnest(v.cakupan) j where v.keputusan_kategori->j->>'pilihan' = 'sebelumnya' and not j = any (v_ada));
    ganti := (select coalesce(array_agg(j), '{}') from unnest(v.cakupan) j where j = any (v_ada) or j = any (nihil));
    belum := (select coalesce(array_agg(j), '{}') from unnest(v.cakupan) j where not j = any (ganti) and not j = any (bawa_sebelumnya));
  end if;
  akun := null;
  if v.nercob_id is not null then
    select coalesce(array_agg(x->>'kode_akun'), '{}') into akun from jsonb_array_elements(aklap.banding_nercob(v.nercob_id)->'akun') x where (x->>'perlu_rincian')::boolean;
  end if;
end;
$$;

-- ---------- Nercob (I02) ----------
create table if not exists public.nercob_posisi (
  id bigint generated always as identity primary key,
  tingkat text not null default 'e1' check (tingkat in ('e1', 'satker')),
  kode_unit text check (kode_unit is null or char_length(kode_unit) <= 20),
  posisi date not null,
  nama_berkas text check (nama_berkas is null or char_length(nama_berkas) <= 200),
  sidik text not null check (sidik ~ '^[0-9a-f]{64}$'),
  status text not null default 'draf' check (status in ('draf', 'sah', 'batal')),
  dasar boolean not null default false,
  diunggah_oleh uuid references public.profiles (id) default auth.uid(),
  created_at timestamptz not null default now(),
  disahkan_at timestamptz
);
create table if not exists public.nercob_akun (
  nercob_id bigint not null references public.nercob_posisi (id) on delete cascade,
  kode_akun text not null check (kode_akun ~ '^\d{6}$'),
  uraian text,
  debit numeric not null default 0,
  kredit numeric not null default 0,
  primary key (nercob_id, kode_akun)
);
create table if not exists public.sum_telaah_akun (
  paket_id bigint not null references public.impor_paket (id) on delete cascade,
  kode_akun text not null check (kode_akun ~ '^\d{6}$'),
  telaah numeric, neraca numeric, selisih numeric,
  primary key (paket_id, kode_akun)
);
alter table public.impor_paket drop constraint if exists impor_paket_nercob_fk;
alter table public.impor_paket add constraint impor_paket_nercob_fk foreign key (nercob_id) references public.nercob_posisi (id);

create or replace function aklap.isi_nercob() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.diunggah_oleh := auth.uid(); new.created_at := now(); new.status := 'draf'; new.disahkan_at := null; new.dasar := false;
  return new;
end;
$$;
revoke all on function aklap.isi_nercob() from public, anon, authenticated;
drop trigger if exists aklap_isi_nercob on public.nercob_posisi;
create trigger aklap_isi_nercob before insert on public.nercob_posisi for each row execute function aklap.isi_nercob();

alter table public.nercob_posisi enable row level security;
alter table public.nercob_akun enable row level security;
alter table public.sum_telaah_akun enable row level security;
revoke all on public.nercob_posisi, public.nercob_akun, public.sum_telaah_akun from anon, authenticated;
grant select, insert on public.nercob_posisi, public.nercob_akun, public.sum_telaah_akun to authenticated;
drop policy if exists nercob_baca on public.nercob_posisi;
create policy nercob_baca on public.nercob_posisi for select to authenticated using (aklap.punya_peran('super_admin'));
drop policy if exists nercob_buat on public.nercob_posisi;
create policy nercob_buat on public.nercob_posisi for insert to authenticated with check (aklap.punya_peran('super_admin'));
drop policy if exists nercob_akun_baca on public.nercob_akun;
create policy nercob_akun_baca on public.nercob_akun for select to authenticated using (aklap.punya_peran('super_admin'));
drop policy if exists nercob_akun_isi on public.nercob_akun;
create policy nercob_akun_isi on public.nercob_akun for insert to authenticated
  with check (aklap.punya_peran('super_admin') and exists (select 1 from public.nercob_posisi n where n.id = nercob_id and n.status = 'draf' and n.diunggah_oleh = auth.uid()));
drop policy if exists sum_baca on public.sum_telaah_akun;
create policy sum_baca on public.sum_telaah_akun for select to authenticated using (aklap.punya_peran('super_admin'));
drop policy if exists sum_isi on public.sum_telaah_akun;
create policy sum_isi on public.sum_telaah_akun for insert to authenticated
  with check (aklap.punya_peran('super_admin') and exists (select 1 from public.impor_paket p where p.id = paket_id and p.status = 'draf' and p.diunggah_oleh = auth.uid()));

-- Banding Nercob: per akun yang dipantau master (aktif atau khusus) dan akun dengan selisih. Tanpa pembanding: basis awal diperlukan.
create or replace function aklap.banding_nercob(p_nercob bigint) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v public.nercob_posisi; v_dasar bigint; v_sum bigint; v_out jsonb;
begin
  select * into v from public.nercob_posisi where id = p_nercob;
  if not found then raise exception 'Nercob tidak ditemukan' using errcode = 'no_data_found'; end if;
  select id into v_dasar from public.nercob_posisi n where n.status = 'sah' and n.tingkat = v.tingkat and coalesce(n.kode_unit, '') = coalesce(v.kode_unit, '')
    and n.id <> p_nercob and n.posisi <= v.posisi order by n.posisi desc, n.id desc limit 1;
  select p.id into v_sum from public.impor_paket p where p.status in ('aktif', 'arsip') and exists (select 1 from public.sum_telaah_akun s where s.paket_id = p.id)
    order by p.posisi desc, p.id desc limit 1;
  with pantau as (
    select distinct on (m.kode_akun) m.kode_akun, m.status from public.master_instruksi m where m.jenis = 'Telaah Akun' order by m.kode_akun, m.versi desc
  ), baru as (select kode_akun, uraian, debit - kredit saldo from public.nercob_akun where nercob_id = p_nercob),
  lama as (select kode_akun, debit - kredit saldo from public.nercob_akun where nercob_id = v_dasar),
  sm as (select kode_akun, neraca from public.sum_telaah_akun where paket_id = v_sum),
  gab as (
    select coalesce(b.kode_akun, l.kode_akun) kode_akun, b.uraian, l.saldo lama, b.saldo baru, s.neraca sum_neraca,
           (select p.status from pantau p where p.kode_akun = coalesce(b.kode_akun, l.kode_akun)) mst
    from baru b full join lama l on l.kode_akun = b.kode_akun left join sm s on s.kode_akun = coalesce(b.kode_akun, l.kode_akun)
  ), kat as (
    select g.*, case when v_dasar is null then 'basis_awal' when g.lama is null then 'baru' when g.baru is null then 'hilang'
                     when sign(g.lama) * sign(g.baru) < 0 then 'tanda_berubah' when g.lama = g.baru then 'sama' else 'berubah' end status,
           case when g.sum_neraca is null or g.lama is null then null when g.sum_neraca = g.lama then 'cocok' else 'beda' end status_sum
    from gab g
  )
  select jsonb_build_object(
    'nercob', p_nercob, 'posisi', v.posisi, 'dasar', v_dasar, 'posisi_dasar', (select posisi from public.nercob_posisi where id = v_dasar), 'paket_sum', v_sum,
    'basis_awal_diperlukan', v_dasar is null,
    'akun', coalesce((select jsonb_agg(jsonb_build_object('kode_akun', k.kode_akun, 'uraian', k.uraian, 'sebelumnya', k.lama, 'sekarang', k.baru,
        'selisih', coalesce(k.baru, 0) - coalesce(k.lama, 0), 'sum_neraca', k.sum_neraca, 'status', k.status, 'status_sum', k.status_sum, 'master', k.mst,
        'perlu_rincian', v_dasar is not null and k.mst in ('aktif', 'khusus') and k.status in ('baru', 'berubah', 'tanda_berubah') and coalesce(k.status_sum, 'cocok') = 'cocok',
        'alasan', case when v_dasar is null then 'Belum ada Nercob sah sebelumnya: pilih dasar awal.'
                       when k.status_sum = 'beda' then 'Saldo dasar berbeda dengan SUM sebelumnya: periksa internal dulu.'
                       when k.status = 'tanda_berubah' then 'Tanda saldo berubah.'
                       when k.status = 'baru' then 'Akun baru bersaldo.'
                       when k.status = 'berubah' then 'Saldo berubah sejak posisi sah sebelumnya.'
                       when k.status = 'hilang' then 'Akun tidak ada di Nercob baru; tidak dianggap nol.' end) order by k.kode_akun)
      from kat k where k.mst in ('aktif', 'khusus') or (k.status not in ('sama') and k.mst is not null)), '[]'::jsonb),
    'lain_berubah', (select count(*) from kat k where k.mst is null and k.status in ('baru', 'berubah', 'tanda_berubah')),
    'bentrok_sum', (select count(*) from kat k where k.status_sum = 'beda' and k.mst in ('aktif', 'khusus'))
  ) into v_out;
  return v_out;
end;
$$;
revoke all on function aklap.banding_nercob(bigint) from public, anon, authenticated;
create or replace function public.bandingkan_nercob(p_nercob bigint) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not aklap.punya_peran('super_admin') then raise exception 'Hanya Super Admin yang dapat membandingkan Nercob' using errcode = 'insufficient_privilege'; end if;
  return aklap.banding_nercob(p_nercob);
end;
$$;
revoke all on function public.bandingkan_nercob(bigint) from public, anon;
grant execute on function public.bandingkan_nercob(bigint) to authenticated;
-- Basis awal: Super Admin menandai Nercob sebagai dasar sah (pertama kali tanpa pembanding).
create or replace function public.jadikan_dasar_nercob(p_nercob bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not aklap.punya_peran('super_admin') then raise exception 'Hanya Super Admin yang dapat menetapkan dasar Nercob' using errcode = 'insufficient_privilege'; end if;
  update public.nercob_posisi set status = 'sah', dasar = true, disahkan_at = now() where id = p_nercob and status = 'draf';
  if not found then raise exception 'Nercob tidak ditemukan atau sudah sah' using errcode = 'check_violation'; end if;
  insert into public.audit_logs (actor, event, target, detail) values (auth.uid(), 'nercob.dasar', p_nercob::text, '{}'::jsonb);
end;
$$;
revoke all on function public.jadikan_dasar_nercob(bigint) from public, anon;
grant execute on function public.jadikan_dasar_nercob(bigint) to authenticated;

-- ---------- Keputusan kategori yang tidak diunggah (III-470) ----------
create or replace function public.putuskan_kategori(p_paket bigint, p_jenis text, p_pilihan text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.impor_paket; v_lama text;
begin
  if not aklap.punya_peran('super_admin') then raise exception 'Hanya Super Admin yang dapat memutuskan kategori' using errcode = 'insufficient_privilege'; end if;
  select * into v from public.impor_paket where id = p_paket for update;
  if not found or v.status <> 'draf' then raise exception 'Paket tidak ditemukan atau sudah tidak berupa draf' using errcode = 'check_violation'; end if;
  if v.cakupan is null or not p_jenis = any (v.cakupan) then raise exception 'Jenis % di luar cakupan paket', p_jenis using errcode = 'check_violation'; end if;
  if p_pilihan not in ('nihil', 'sebelumnya', 'unggah') then raise exception 'Pilihan tidak dikenal' using errcode = 'check_violation'; end if;
  if p_pilihan <> 'unggah' and exists (select 1 from public.impor_rincian r where r.paket_id = p_paket and r.jenis = p_jenis and not r.hanya_rekon) then
    raise exception 'Jenis % sudah punya berkas di paket ini', p_jenis using errcode = 'check_violation';
  end if;
  select coalesce((select d.posisi_jenis->>p_jenis from public.data_posisi d where d.id = 1),
                  case when exists (select 1 from public.telaah_rincian t where t.jenis = p_jenis) then (select d.posisi::text from public.data_posisi d where d.id = 1) end) into v_lama;
  if p_pilihan = 'sebelumnya' and v_lama is null then
    raise exception 'Belum ada data sah sebelumnya untuk %', p_jenis using errcode = 'check_violation';
  end if;
  update public.impor_paket set keputusan_kategori = case when p_pilihan = 'unggah' then keputusan_kategori - p_jenis
      else keputusan_kategori || jsonb_build_object(p_jenis, jsonb_build_object('pilihan', p_pilihan, 'oleh', auth.uid(), 'pada', now(), 'posisi_lama', v_lama)) end
  where id = p_paket;
  insert into public.audit_logs (actor, event, target, detail) values (auth.uid(), 'impor.kategori', p_paket::text, jsonb_build_object('jenis', p_jenis, 'pilihan', p_pilihan));
  return (select keputusan_kategori from public.impor_paket where id = p_paket);
end;
$$;
revoke all on function public.putuskan_kategori(bigint, text, text) from public, anon;
grant execute on function public.putuskan_kategori(bigint, text, text) to authenticated;

-- ---------- Tautan koreksi akun asal → tujuan (III-464) ----------
alter table public.telaah_rincian add column if not exists tautan_asal text;
alter table public.telaah_rincian add column if not exists tautan_status text check (tautan_status is null or tautan_status in ('pasti', 'ragu'));
comment on column public.telaah_rincian.tautan_asal is 'III-464: ID temuan akun asal yang koreksinya menjadi baris ini; penjelasan asal tetap berlaku bila tautan pasti.';
create table if not exists public.tautan_temuan (
  id bigint generated always as identity primary key,
  asal_id text not null, tujuan_id text not null, kode_satker text not null,
  akun_asal text not null, akun_tujuan text not null, nilai numeric,
  status text not null check (status in ('pasti', 'ragu')),
  alasan text not null,
  posisi date not null,
  created_at timestamptz not null default now()
);
alter table public.tautan_temuan enable row level security;
revoke all on public.tautan_temuan from anon, authenticated;
grant select on public.tautan_temuan to authenticated;
drop policy if exists tautan_baca on public.tautan_temuan;
create policy tautan_baca on public.tautan_temuan for select to authenticated using (aklap.punya_peran('super_admin', 'admin_aklap') or aklap.boleh_satker(kode_satker));
grant select (tautan_asal, tautan_status) on public.telaah_rincian to authenticated;

-- Pasangan akun dari master aktif: instruksi akun asal menyebut akun tujuan (mis. koreksi ke 425999).
-- Tautan pasti hanya bila satu asal yang sudah dijelaskan berkurang tepat sebesar satu baris baru pada akun tujuan,
-- pada satker dan tahun yang sama. Nominal tanpa penjelasan asal tidak pernah cukup; lebih dari satu calon = ragu.
create or replace function aklap.tautkan_koreksi(p_posisi_lama date, p_posisi_baru date) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_posisi_lama is null or extract(year from p_posisi_lama) <> extract(year from p_posisi_baru) then return; end if;
  drop table if exists pg_temp.calon_tautan;
  create temporary table calon_tautan on commit drop as
  with pasangan as (
    select distinct on (m.kode_akun) m.kode_akun asal, substring(m.instruksi from '(\d{6})') tujuan
    from public.master_instruksi m where m.jenis = 'Telaah Akun' order by m.kode_akun, m.versi desc
  ), sah as (select * from pasangan p where p.tujuan is not null and p.tujuan <> p.asal
               and (select x.status from public.master_instruksi x where x.kode_akun = p.asal and x.jenis = 'Telaah Akun' order by x.versi desc limit 1) = 'aktif'),
  asal as (
    select l.id, l.kode_satker, s.asal, s.tujuan, l.nilai - coalesce(n.nilai, 0) berkurang,
           (select count(*) from public.bukti_temuan b where b.id_baris = l.id) bukti
    from pg_temp.rincian_lama l join sah s on l.dokumen = 'Akun ' || s.asal and l.jenis = 'Telaah Akun'
    left join public.telaah_rincian n on n.id = l.id
    where exists (select 1 from public.tindak_lanjut tl where tl.id_baris = l.id
                  and not exists (select 1 from public.tindak_lanjut_keputusan k where k.id = aklap.keputusan_berlaku(tl.id) and k.keputusan = 'dikembalikan'))
      and l.nilai - coalesce(n.nilai, 0) <> 0
  ), tujuan as (
    select t.id, t.kode_satker, t.nilai, substring(t.dokumen from '(\d{6})') akun from public.telaah_rincian t
    where t.jenis = 'Telaah Akun' and not exists (select 1 from pg_temp.rincian_lama l where l.id = t.id)
  )
  select a.id asal_id, t.id tujuan_id, a.kode_satker, a.asal akun_asal, a.tujuan akun_tujuan, t.nilai, a.bukti,
         count(*) over (partition by a.id) n_asal, count(*) over (partition by t.id) n_tujuan
  from asal a join tujuan t on t.kode_satker = a.kode_satker and t.akun = a.tujuan and t.nilai = a.berkurang;
  -- Tujuan baru yang hanya cocok sebagian (koreksi bercabang) ikut ragu: ada asal berpenjelasan untuk akun dan satker yang sama tanpa nilai yang sama.
  insert into public.tautan_temuan (asal_id, tujuan_id, kode_satker, akun_asal, akun_tujuan, nilai, status, alasan, posisi)
  select asal_id, tujuan_id, kode_satker, akun_asal, akun_tujuan, nilai, case when n_asal = 1 and n_tujuan = 1 then 'pasti' else 'ragu' end,
         case when n_asal = 1 and n_tujuan = 1 then 'Saldo ' || akun_asal || ' yang sudah dijelaskan berkurang sebesar nilai baru di ' || akun_tujuan || ' (satker dan tahun sama' || case when bukti > 0 then ', ' || bukti || ' bukti' else '' end || ').'
              else 'Lebih dari satu calon pasangan dengan nilai sama; perlu telaah internal.' end, p_posisi_baru
  from pg_temp.calon_tautan;
  update public.telaah_rincian t set tautan_asal = c.asal_id, tautan_status = 'pasti', nilai_dijelaskan = t.nilai, tambahan = null
    from pg_temp.calon_tautan c where c.tujuan_id = t.id and c.n_asal = 1 and c.n_tujuan = 1;
  update public.telaah_rincian t set tautan_status = 'ragu', tinjau = coalesce(t.tinjau, 'tautan_ragu')
    from pg_temp.calon_tautan c where c.tujuan_id = t.id and not (c.n_asal = 1 and c.n_tujuan = 1);
end;
$$;
revoke all on function aklap.tautkan_koreksi(date, date) from public, anon, authenticated;

-- ---------- Banding sebelum terbit (III-425, I01–I03) ----------
create or replace function public.bandingkan_impor(p_paket bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_paket public.impor_paket; v_pos public.data_posisi; r record; v_hasil jsonb; v_rekon jsonb; v_satker_luar int;
begin
  if not aklap.punya_peran('super_admin') then
    raise exception 'Hanya Super Admin yang dapat membandingkan impor' using errcode = 'insufficient_privilege';
  end if;
  select * into v_paket from public.impor_paket where id = p_paket;
  if not found then raise exception 'Paket tidak ditemukan' using errcode = 'no_data_found'; end if;
  select * into v_pos from public.data_posisi where id = 1;
  select * into r from aklap.rencana_paket(p_paket);
  perform aklap.pasangkan(p_paket, r.ganti, r.akun);
  -- Rekonsiliasi akun Telaah Akun yang diminta terhadap Nercob baru (I02.2).
  if v_paket.nercob_id is not null then
    select coalesce(jsonb_agg(jsonb_build_object('kode_akun', a.kode_akun, 'nercob', a.debit - a.kredit, 'rincian', coalesce(x.jml, 0), 'selisih', (a.debit - a.kredit) - coalesce(x.jml, 0), 'baris', coalesce(x.n, 0)) order by a.kode_akun), '[]'::jsonb)
    into v_rekon
    from public.nercob_akun a
    left join (select akun, sum(nilai) jml, count(*) n from public.impor_rincian where paket_id = p_paket and jenis = 'Telaah Akun' group by akun) x on x.akun = a.kode_akun
    where a.nercob_id = v_paket.nercob_id and a.kode_akun = any (coalesce(r.akun, '{}'));
  end if;
  select count(distinct i.kode_satker) into v_satker_luar from public.impor_rincian i where i.paket_id = p_paket
    and not exists (select 1 from public.impor_satker s where s.paket_id = p_paket and s.kode_satker = i.kode_satker)
    and (v_paket.cakupan is null or not exists (select 1 from public.satker s where s.kode_satker = i.kode_satker));
  select jsonb_build_object(
    'paket', p_paket, 'posisi', v_paket.posisi, 'posisi_aktif', v_pos.posisi,
    'lebih_lama', v_pos.posisi is not null and v_paket.posisi < v_pos.posisi,
    'satker', (select count(*) from public.impor_satker s where s.paket_id = p_paket),
    'rincian', (select count(*) from pg_temp.pb),
    'tetap', (select count(*) from pg_temp.pasangan where kategori = 'tetap'),
    'baru', (select count(*) from pg_temp.pasangan where kategori = 'baru'),
    'berubah', (select count(*) from pg_temp.pasangan where kategori = 'berubah'),
    'muncul_kembali', (select count(*) from pg_temp.pasangan where kategori = 'muncul_kembali'),
    'hilang', (select count(*) from public.telaah_rincian t where t.jenis = any (r.ganti)
                and not (t.jenis = 'Telaah Akun' and r.akun is not null and not t.dokumen = any (select 'Akun ' || a from unnest(r.akun) a))
                and not exists (select 1 from pg_temp.pasangan p where p.id = t.id)),
    'ambigu', (select count(*) from pg_temp.pasangan where tinjau is not null),
    'tinjau', coalesce((select jsonb_object_agg(tinjau, n) from (select tinjau, count(*) n from pg_temp.pasangan where tinjau is not null group by tinjau) x), '{}'::jsonb),
    'satker_tanpa_rekap', v_satker_luar,
    'sidik_sama_aktif', exists (select 1 from public.impor_paket a where a.status = 'aktif' and a.sidik = v_paket.sidik and a.id <> p_paket),
    'per_jenis', coalesce((select jsonb_object_agg(jenis, n) from (select jenis, count(*) n from pg_temp.pb group by jenis) x), '{}'::jsonb),
    'cakupan', to_jsonb(v_paket.cakupan),
    'kategori', jsonb_build_object('ganti', to_jsonb(r.ganti), 'nihil', to_jsonb(r.nihil), 'sebelumnya', to_jsonb(r.bawa_sebelumnya), 'belum', to_jsonb(r.belum)),
    'keputusan_kategori', v_paket.keputusan_kategori,
    'posisi_jenis_aktif', coalesce(v_pos.posisi_jenis, '{}'::jsonb),
    'akun_diminta', to_jsonb(r.akun), 'rekonsiliasi', coalesce(v_rekon, '[]'::jsonb),
    'akun_tak_diminta', (select count(*) from public.impor_rincian i where i.paket_id = p_paket and i.jenis = 'Telaah Akun' and r.akun is not null and not i.akun = any (r.akun))
  ) into v_hasil;
  return v_hasil;
end;
$$;
revoke all on function public.bandingkan_impor(bigint) from public, anon;
grant execute on function public.bandingkan_impor(bigint) to authenticated;

-- ---------- Terbit atomik (III-427, 428, 470; I03) ----------
drop function if exists public.terbitkan_impor(bigint, bigint, boolean);
create or replace function public.terbitkan_impor(p_paket bigint, p_paket_aktif bigint default null, p_izinkan_lebih_lama boolean default false, p_alasan text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_paket public.impor_paket; v_aktif_id bigint; v_ring jsonb; v_rin int; v_sat int; r record; v_pos public.data_posisi; v_pj jsonb; v_pulih boolean; v_perlu int;
begin
  if not aklap.punya_peran('super_admin') then
    raise exception 'Hanya Super Admin yang dapat menerbitkan data monitoring' using errcode = 'insufficient_privilege';
  end if;
  perform 1 from public.data_posisi where id = 1 for update;
  select * into v_paket from public.impor_paket where id = p_paket for update;
  if not found then raise exception 'Paket tidak ditemukan' using errcode = 'no_data_found'; end if;
  if v_paket.status = 'aktif' then return jsonb_build_object('status', 'sudah_aktif', 'paket', p_paket); end if;
  if v_paket.status = 'batal' then raise exception 'Paket sudah dibatalkan' using errcode = 'check_violation'; end if;
  v_pulih := v_paket.status = 'arsip';
  if v_pulih and char_length(btrim(coalesce(p_alasan, ''))) < 10 then
    raise exception 'Pemulihan versi lama wajib disertai alasan (minimal 10 karakter)' using errcode = 'check_violation';
  end if;
  select id into v_aktif_id from public.impor_paket where status = 'aktif';
  if v_aktif_id is distinct from p_paket_aktif then
    raise exception 'Data aktif sudah berubah sejak pratinjau dibuka. Muat ulang Kelola Data.' using errcode = 'serialization_failure';
  end if;
  select count(*) into v_rin from public.impor_rincian where paket_id = p_paket;
  select count(*) into v_sat from public.impor_satker where paket_id = p_paket;
  if v_rin <> v_paket.jumlah_rincian or v_sat <> v_paket.jumlah_satker or (v_paket.cakupan is null and (v_sat = 0 or v_rin = 0)) then
    raise exception 'Isi paket belum lengkap (satker %, rincian %). Unggah ulang berkas.', v_sat, v_rin using errcode = 'check_violation';
  end if;
  select * into r from aklap.rencana_paket(p_paket);
  if cardinality(r.belum) > 0 then
    raise exception 'Kategori belum diputuskan: %. Pilih unggah, nihil, atau pakai data sebelumnya.', array_to_string(r.belum, ', ') using errcode = 'check_violation';
  end if;
  v_ring := public.bandingkan_impor(p_paket);
  if (v_ring->>'satker_tanpa_rekap')::int > 0 then
    raise exception 'Ada rincian untuk satker yang tidak ada di rekap' using errcode = 'check_violation';
  end if;
  if (v_ring->>'lebih_lama')::boolean and not p_izinkan_lebih_lama then
    raise exception 'Posisi data paket lebih lama dari posisi aktif' using errcode = 'check_violation';
  end if;
  if (v_ring->>'akun_tak_diminta')::int > 0 then
    raise exception 'Paket memuat rincian Telaah Akun untuk akun yang tidak diminta. Keluarkan dulu.' using errcode = 'check_violation';
  end if;
  if exists (select 1 from jsonb_array_elements(coalesce(v_ring->'rekonsiliasi', '[]'::jsonb)) x where (x->>'selisih')::numeric <> 0) then
    raise exception 'Total rincian Telaah Akun belum cocok dengan Nercob: %', (select string_agg((x->>'kode_akun') || ' selisih ' || (x->>'selisih'), ', ') from jsonb_array_elements(v_ring->'rekonsiliasi') x where (x->>'selisih')::numeric <> 0) using errcode = 'check_violation';
  end if;
  select * into v_pos from public.data_posisi where id = 1;

  -- Baris yang dibawa dari data aktif: jenis di luar yang diganti, dan akun Telaah Akun yang tidak diminta.
  drop table if exists pg_temp.bawa;
  create temporary table bawa on commit drop as
    select t.* from public.telaah_rincian t
    where not t.jenis = any (r.ganti) or (t.jenis = 'Telaah Akun' and r.akun is not null and not t.dokumen = any (select 'Akun ' || a from unnest(r.akun) a));
  drop table if exists pg_temp.terbit;
  create temporary table terbit on commit drop as
    select p.id, i.urut as urut_paket, i.kode_satker, i.jenis, i.dokumen, i.tanggal, i.uraian, i.nilai, i.tindakan, p.kategori, p.tinjau, p.nilai_lama
    from public.impor_rincian i join pg_temp.pasangan p on p.urut = i.urut where i.paket_id = p_paket;

  -- Satker: paket lengkap lama tetap menyelaraskan daftar; paket bercakupan hanya menambah atau memperbarui identitas.
  if v_paket.cakupan is null then
    delete from public.satker s where not exists (select 1 from public.impor_satker i where i.paket_id = p_paket and i.kode_satker = s.kode_satker);
  end if;
  insert into public.satker (kode_satker, nama_satker, kode_kanwil, wilayah)
    select kode_satker, nama_satker, kode_kanwil, wilayah from public.impor_satker where paket_id = p_paket
  on conflict (kode_satker) do update set nama_satker = excluded.nama_satker, kode_kanwil = excluded.kode_kanwil, wilayah = excluded.wilayah;

  drop table if exists pg_temp.rekap_lama;
  create temporary table rekap_lama on commit drop as select * from public.telaah_rekap;
  drop table if exists pg_temp.rincian_lama;
  create temporary table rincian_lama on commit drop as select * from public.telaah_rincian;
  delete from public.telaah_rincian;
  delete from public.telaah_rekap;
  insert into public.telaah_rincian (id, urut, kode_satker, jenis, dokumen, tanggal, uraian, nilai, tindakan, nilai_sebelumnya, nilai_dijelaskan, tambahan, tinjau)
  select x.id, (row_number() over (order by x.s, x.u))::int, x.kode_satker, x.jenis, x.dokumen, x.tanggal, x.uraian, x.nilai, x.tindakan, x.nilai_lama,
         j.nilai, case when j.nilai is not null and sign(x.nilai) = sign(j.nilai) and abs(x.nilai) > abs(j.nilai) then x.nilai - j.nilai end,
         coalesce(x.tinjau, case when j.nilai is not null and coalesce(sign(x.nilai), 0) * coalesce(sign(j.nilai), 0) < 0 then 'tanda_berubah' end)
  from (
    select id, 0 s, urut_paket u, kode_satker, jenis, dokumen, tanggal, uraian, nilai, tindakan, nilai_lama, tinjau from pg_temp.terbit
    union all
    select id, 1, urut, kode_satker, jenis, dokumen, tanggal, uraian, nilai, tindakan, nilai_sebelumnya, tinjau from pg_temp.bawa
  ) x
  left join lateral (
    -- III-467: penjelasan terakhir yang tidak dikembalikan menjadi nominal yang sudah dijelaskan.
    select tl.nilai from public.tindak_lanjut tl
    where tl.id_baris = x.id and not exists (select 1 from public.tindak_lanjut_keputusan k where k.id = aklap.keputusan_berlaku(tl.id) and k.keputusan = 'dikembalikan')
    order by tl.created_at desc limit 1
  ) j on x.s = 0
  where x.kode_satker in (select kode_satker from public.satker);

  -- Rekap: paket lengkap memakai rekap berkas; paket bercakupan hanya mengganti hitungan jenis yang diganti.
  if v_paket.cakupan is null then
    insert into public.telaah_rekap (kode_satker, no, status_rekon, kelompok_status, jumlah, total)
      select kode_satker, no, status_rekon, kelompok_status, jumlah, total from public.impor_satker where paket_id = p_paket;
  else
    insert into public.telaah_rekap (kode_satker, no, status_rekon, kelompok_status, jumlah, total)
    select s.kode_satker, coalesce(i.no, l.no), coalesce(i.status_rekon, l.status_rekon), coalesce(i.kelompok_status, l.kelompok_status), j.jumlah,
           (select coalesce(sum((e.value)::text::numeric), 0)::int from jsonb_each(j.jumlah) e)
    from (select kode_satker from rekap_lama union select kode_satker from public.impor_satker where paket_id = p_paket) s
    join public.satker sk on sk.kode_satker = s.kode_satker
    left join rekap_lama l on l.kode_satker = s.kode_satker
    left join public.impor_satker i on i.paket_id = p_paket and i.kode_satker = s.kode_satker
    cross join lateral (
      select coalesce(l.jumlah, '{}'::jsonb) || coalesce((select jsonb_object_agg(g, coalesce((i.jumlah->>g)::int,
             (select count(*) from public.telaah_rincian t where t.kode_satker = s.kode_satker and t.jenis = g)::int))
             from unnest(r.ganti) g), '{}'::jsonb) as jumlah
    ) j;
  end if;

  -- III-464: tautkan koreksi akun asal ke akun tujuan yang sudah dijelaskan.
  perform aklap.tautkan_koreksi(v_pos.posisi, v_paket.posisi);

  -- Registri ID: tambah yang baru, perbarui nilai dan posisi terakhir.
  insert into public.temuan_identitas (id, kunci0, ke, jenis, kode_satker, nilai_terakhir, posisi_pertama, posisi_terakhir)
  select t.id, pb.k0, coalesce((select max(i.ke) from public.temuan_identitas i where i.kunci0 = pb.k0), 0) + row_number() over (partition by pb.k0 order by pb.urut),
         t.jenis, t.kode_satker, t.nilai, v_paket.posisi, v_paket.posisi
  from pg_temp.terbit t join pg_temp.pb pb on pb.urut = t.urut_paket where t.kategori = 'baru'
  on conflict (id) do nothing;
  update public.temuan_identitas i set nilai_terakhir = t.nilai, posisi_terakhir = v_paket.posisi from pg_temp.terbit t where t.id = i.id and t.kategori <> 'baru';

  -- Posisi per jenis: yang diganti ikut posisi paket; yang dibawa mempertahankan posisi aslinya.
  select coalesce(v_pos.posisi_jenis, '{}'::jsonb) into v_pj;
  if v_paket.cakupan is null then
    v_pj := coalesce((select jsonb_object_agg(g, v_paket.posisi) from unnest(r.ganti) g), '{}'::jsonb);
  else
    v_pj := (select coalesce(jsonb_object_agg(j, coalesce(v_pj->>j, v_pos.posisi::text)), '{}'::jsonb) from (select distinct jenis j from public.telaah_rincian) x)
            || coalesce((select jsonb_object_agg(g, v_paket.posisi) from unnest(r.ganti) g), '{}'::jsonb);
    v_pj := v_pj || coalesce((select jsonb_object_agg(g, coalesce(v_paket.keputusan_kategori->g->>'posisi_lama', v_pos.posisi::text)) from unnest(r.bawa_sebelumnya) g), '{}'::jsonb);
  end if;

  insert into public.data_posisi (id, posisi, jam, contoh, posisi_jenis, updated_at) values (1, v_paket.posisi, v_paket.jam, v_paket.contoh, v_pj, now())
    on conflict (id) do update set posisi = excluded.posisi, jam = excluded.jam, contoh = excluded.contoh, posisi_jenis = excluded.posisi_jenis, updated_at = now();
  if v_paket.nercob_id is not null then
    update public.nercob_posisi set status = 'sah', disahkan_at = now() where id = v_paket.nercob_id and status = 'draf';
  end if;
  -- Jawaban yang tidak lagi punya baris di posisi baru (perlu dipasangkan ulang saat pemulihan).
  select count(distinct tl.id_baris) into v_perlu from public.tindak_lanjut tl
    where not exists (select 1 from public.telaah_rincian t where t.id = tl.id_baris)
      and tl.created_at > coalesce((select a.diterbitkan_at from public.impor_paket a where a.id = v_aktif_id), '-infinity'::timestamptz);
  v_ring := v_ring || jsonb_build_object('perlu_pasang', v_perlu, 'pemulihan', v_pulih);
  update public.impor_paket set status = 'arsip' where status = 'aktif';
  update public.impor_paket set status = 'aktif', ringkasan = v_ring, diterbitkan_oleh = auth.uid(), diterbitkan_at = now(),
         alasan_pulih = case when v_pulih then btrim(p_alasan) end where id = p_paket;
  insert into public.audit_logs (actor, event, target, detail)
    values (auth.uid(), case when v_pulih then 'impor.pulihkan' else 'impor.terbit' end, p_paket::text, v_ring || case when v_pulih then jsonb_build_object('alasan', btrim(p_alasan)) else '{}'::jsonb end);
  return jsonb_build_object('status', 'terbit', 'paket', p_paket, 'ringkasan', v_ring);
end;
$$;
revoke all on function public.terbitkan_impor(bigint, bigint, boolean, text) from public, anon;
grant execute on function public.terbitkan_impor(bigint, bigint, boolean, text) to authenticated;

grant select (nilai_sebelumnya, nilai_dijelaskan, tambahan, tinjau) on public.telaah_rincian to authenticated;
grant select (posisi_jenis) on public.data_posisi to authenticated;

-- ROLLBACK:
--   drop function if exists public.terbitkan_impor(bigint, bigint, boolean, text), public.putuskan_kategori(bigint, text, text),
--     public.bandingkan_nercob(bigint), public.jadikan_dasar_nercob(bigint), aklap.banding_nercob(bigint), aklap.rencana_paket(bigint),
--     aklap.pasangkan(bigint, text[], text[]);
--   drop table if exists public.sum_telaah_akun, public.nercob_akun; alter table public.impor_paket drop column nercob_id; drop table public.nercob_posisi;
--   drop table if exists public.temuan_identitas; lalu pasang ulang fungsi tahap B dari 20261226100000_tahap_b_sumber.sql.
