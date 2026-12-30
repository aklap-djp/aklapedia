-- =====================================================================================
-- Batch IV tahap 2 (30 Des 2026): Monitor dan Kelola Data.
--   IV-006/007  Katalog Jenis Telaah berversi (id stabil, frekuensi, masa berlaku, profil deteksi). Isi awal 16 jenis.
--   IV-008/009  Simpan aturan master per baris lewat fungsi: cek versi dasar (konflik dua admin), pratinjau dampak,
--               cakupan penerapan (berikutnya / belum dijawab / semua aktif), notifikasi satu kali per unit.
--   IV-012      Usulan master dari SUM dinonaktifkan (riwayat tetap). Saldo SUM tetap dipakai sebagai pembanding.
--   IV-014–016  Monitoring Khusus: mode jawaban, opsi berID dengan aturan isian per opsi, ETA, draf wizard.
--   IV-018–020  UYBDT: asal Buku besar, ambang deteksi di Pengaturan (berversi), daftar kerja harian beku per hari WIB.
--   IV-023      Penulisan pemetaan tautan manual dari klien ditutup; data lama tetap ada untuk inventaris.
-- Semua perubahan aditif dan dapat diulang. Pemulihan: lihat catatan di akhir berkas.
-- =====================================================================================

-- ---------- IV-006: katalog Jenis Telaah ----------
create table if not exists public.jenis_telaah (
  id bigint generated always as identity primary key,
  kode text not null check (kode ~ '^[a-z0-9][a-z0-9-]{1,59}$'),
  nama text not null check (char_length(btrim(nama)) between 2 and 80),
  frekuensi text not null check (frekuensi in ('Bulanan', 'Triwulanan', 'Tahunan', 'Lainnya')),
  sumber text check (sumber is null or char_length(sumber) <= 200),
  instruksi text check (instruksi is null or char_length(instruksi) <= 600),
  status text not null default 'aktif' check (status in ('aktif', 'nonaktif')),
  berlaku_mulai date not null default date '2026-12-01',
  berlaku_sampai date,
  profil jsonb not null default '{}'::jsonb check (jsonb_typeof(profil) = 'object'),
  kolom jsonb not null default '{}'::jsonb check (jsonb_typeof(kolom) = 'object'),
  versi integer not null default 1,
  alasan text check (alasan is null or char_length(alasan) <= 300),
  diubah_oleh uuid references public.profiles (id) default auth.uid(),
  created_at timestamptz not null default now(),
  constraint jenis_berlaku_ok check (berlaku_sampai is null or berlaku_sampai >= berlaku_mulai),
  unique (kode, versi)
);
create index if not exists jenis_telaah_kode_idx on public.jenis_telaah (kode, versi desc);
comment on table public.jenis_telaah is 'IV-006: satu baris = satu versi jenis. Riwayat tidak dihapus; jenis pensiun lewat status nonaktif dan berlaku_sampai.';

create or replace function aklap.nama_jenis_norm(t text) returns text language sql immutable as $$ select lower(regexp_replace(btrim(coalesce(t, '')), '\s+', ' ', 'g')) $$;

create or replace function aklap.isi_jenis_telaah() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.diubah_oleh := auth.uid(); new.created_at := now();
  new.nama := regexp_replace(btrim(new.nama), '\s+', ' ', 'g');
  new.versi := coalesce((select max(j.versi) from public.jenis_telaah j where j.kode = new.kode), 0) + 1;
  -- Tidak boleh ada dua kode berbeda dengan nama sama (beda kapital atau spasi dianggap sama).
  if exists (select 1 from public.jenis_telaah j where j.kode <> new.kode and aklap.nama_jenis_norm(j.nama) = aklap.nama_jenis_norm(new.nama)) then
    raise exception 'Nama jenis sudah dipakai jenis lain' using errcode = 'unique_violation';
  end if;
  return new;
end;
$$;
revoke all on function aklap.isi_jenis_telaah() from public, anon, authenticated;
drop trigger if exists aklap_isi_jenis_telaah on public.jenis_telaah;
create trigger aklap_isi_jenis_telaah before insert on public.jenis_telaah for each row execute function aklap.isi_jenis_telaah();

alter table public.jenis_telaah enable row level security;
revoke all on public.jenis_telaah from anon, authenticated;
grant select on public.jenis_telaah to authenticated;
grant insert (kode, nama, frekuensi, sumber, instruksi, status, berlaku_mulai, berlaku_sampai, profil, kolom, alasan) on public.jenis_telaah to authenticated;
drop policy if exists jenis_baca on public.jenis_telaah;
create policy jenis_baca on public.jenis_telaah for select to authenticated using (aklap.akun_aktif());
drop policy if exists jenis_tulis on public.jenis_telaah;
create policy jenis_tulis on public.jenis_telaah for insert to authenticated with check (aklap.punya_peran('super_admin'));

-- Isi awal 16 jenis hanya pada instalasi yang belum punya katalog (konfigurasi sah yang lebih baru tidak ditimpa).
do $$
begin
  if not exists (select 1 from public.jenis_telaah) then
    insert into public.jenis_telaah (kode, nama, frekuensi, alasan, berlaku_mulai) values
      ('aset-belum-detil', 'Aset Belum Detil', 'Bulanan', 'Isi awal Batch IV', date '2026-12-01'),
      ('aset-belum-valprove', 'Aset Belum Valprove', 'Bulanan', 'Isi awal Batch IV', date '2026-12-01'),
      ('tki-tmi-ast', 'TKI-TMI Ast', 'Bulanan', 'Isi awal Batch IV', date '2026-12-01'),
      ('persediaan-belum-detil', 'Persediaan Belum Detil', 'Bulanan', 'Isi awal Batch IV', date '2026-12-01'),
      ('persediaan-belum-approve', 'Persediaan Belum Approve', 'Bulanan', 'Isi awal Batch IV', date '2026-12-01'),
      ('tdk', 'TDK', 'Bulanan', 'Isi awal Batch IV', date '2026-12-01'),
      ('belum-catat-sp2d-koreksi', 'Belum Catat SP2D Koreksi', 'Bulanan', 'Isi awal Batch IV', date '2026-12-01'),
      ('tk-tm-ast', 'TK-TM Ast', 'Triwulanan', 'Isi awal Batch IV', date '2026-12-01'),
      ('kode-akun-vs-bmn', 'Kode Akun vs BMN', 'Lainnya', 'Isi awal Batch IV', date '2026-12-01'),
      ('kode-akun-vs-persediaan', 'Kode Akun vs Persediaan', 'Lainnya', 'Isi awal Batch IV', date '2026-12-01'),
      ('saldo-tidak-normal', 'Saldo Tidak Normal', 'Lainnya', 'Isi awal Batch IV', date '2026-12-01'),
      ('pagu-minus', 'Pagu Minus', 'Lainnya', 'Isi awal Batch IV', date '2026-12-01'),
      ('tgr-belum-settlement', 'TGR Belum Settlement', 'Lainnya', 'Isi awal Batch IV', date '2026-12-01'),
      ('uybdt', 'UYBDT', 'Tahunan', 'Isi awal Batch IV', date '2026-12-01'),
      ('telaah-akun', 'Telaah Akun', 'Tahunan', 'Isi awal Batch IV', date '2026-12-01'),
      ('jurnal-manual', 'Jurnal Manual', 'Tahunan', 'Isi awal Batch IV', date '2026-12-01');
  end if;
end;
$$;

-- ---------- IV-008/009: aturan master per baris ----------
alter table public.master_instruksi add column if not exists cakupan_dampak text;
alter table public.master_instruksi drop constraint if exists master_cakupan_ok;
alter table public.master_instruksi add constraint master_cakupan_ok check (cakupan_dampak is null or cakupan_dampak in ('berikutnya', 'belum_jawab', 'semua_aktif'));
alter table public.master_instruksi add column if not exists versi_asal integer;
alter table public.master_instruksi add column if not exists dampak jsonb;
alter table public.master_instruksi add column if not exists token text;
create unique index if not exists master_token_idx on public.master_instruksi (token) where token is not null;

create table if not exists public.penerapan_aturan (
  id bigint generated always as identity primary key,
  id_baris text not null,
  kode_satker text not null,
  kode_akun text not null,
  versi_asal integer,
  versi_baru integer not null,
  oleh uuid references public.profiles (id) default auth.uid(),
  created_at timestamptz not null default now(),
  unique (id_baris, kode_akun, versi_baru)
);
alter table public.penerapan_aturan enable row level security;
revoke all on public.penerapan_aturan from anon, authenticated;
grant select on public.penerapan_aturan to authenticated;
drop policy if exists penerapan_baca on public.penerapan_aturan;
create policy penerapan_baca on public.penerapan_aturan for select to authenticated using (aklap.punya_peran('super_admin', 'admin_aklap') or (aklap.akun_aktif() and aklap.boleh_satker(kode_satker)));

create table if not exists public.notifikasi (
  id bigint generated always as identity primary key,
  kode_satker text not null check (kode_satker ~ '^\d{6}$'),
  kunci text not null check (char_length(kunci) <= 200),
  judul text not null check (char_length(judul) <= 200),
  isi text check (isi is null or char_length(isi) <= 1000),
  created_at timestamptz not null default now(),
  dibaca_at timestamptz,
  unique (kode_satker, kunci)
);
alter table public.notifikasi enable row level security;
revoke all on public.notifikasi from anon, authenticated;
grant select on public.notifikasi to authenticated;
grant update (dibaca_at) on public.notifikasi to authenticated;
drop policy if exists notif_baca on public.notifikasi;
create policy notif_baca on public.notifikasi for select to authenticated using (aklap.akun_aktif() and aklap.boleh_satker(kode_satker));
drop policy if exists notif_tandai on public.notifikasi;
create policy notif_tandai on public.notifikasi for update to authenticated using (aklap.akun_aktif() and aklap.boleh_satker(kode_satker)) with check (aklap.akun_aktif() and aklap.boleh_satker(kode_satker));

-- Status temuan Telaah Akun per kode: belum dijawab, menunggu verifikasi, selesai.
create or replace function aklap.status_temuan_akun(p_kode text)
returns table (id_baris text, kode_satker text, status text)
language sql stable security definer set search_path = '' as $$
  with r as (select t.id::text id_baris, t.kode_satker from public.telaah_rincian t where t.jenis = 'Telaah Akun' and t.dokumen = 'Akun ' || p_kode),
  tl as (select x.id_baris, max(x.created_at) w from public.tindak_lanjut x join r using (id_baris) group by x.id_baris),
  kp as (select distinct on (k.id_baris) k.id_baris, k.keputusan, k.created_at w from public.tindak_lanjut_keputusan k join r using (id_baris) order by k.id_baris, k.id desc)
  select r.id_baris, r.kode_satker,
    case when kp.keputusan = 'diterima' and (tl.w is null or tl.w <= kp.w) then 'selesai'
         when tl.w is not null and (kp.w is null or tl.w > kp.w) then 'tunggu'
         else 'belum' end
  from r left join tl using (id_baris) left join kp using (id_baris);
$$;
revoke all on function aklap.status_temuan_akun(text) from public, anon, authenticated;

create or replace function public.dampak_aturan(p_kode text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v jsonb;
begin
  if not aklap.punya_peran('super_admin') then raise exception 'Hanya Super Admin' using errcode = 'insufficient_privilege'; end if;
  if p_kode !~ '^\d{6}$' then raise exception 'Kode akun harus 6 angka' using errcode = 'check_violation'; end if;
  select jsonb_build_object(
    'belum', jsonb_build_object('temuan', count(*) filter (where status = 'belum'), 'satker', count(distinct kode_satker) filter (where status = 'belum')),
    'tunggu', jsonb_build_object('temuan', count(*) filter (where status = 'tunggu'), 'satker', count(distinct kode_satker) filter (where status = 'tunggu')),
    'selesai', jsonb_build_object('temuan', count(*) filter (where status = 'selesai'), 'satker', count(distinct kode_satker) filter (where status = 'selesai')),
    'semua_aktif', jsonb_build_object('temuan', count(*) filter (where status <> 'selesai'), 'satker', count(distinct kode_satker) filter (where status <> 'selesai')))
  into v from aklap.status_temuan_akun(p_kode);
  return v;
end;
$$;
revoke all on function public.dampak_aturan(text) from public, anon;
grant execute on function public.dampak_aturan(text) to authenticated;

create or replace function public.simpan_aturan(p_kode text, p_versi_dasar integer, p_status text, p_instruksi text, p_kondisi jsonb,
  p_mulai date, p_sampai date, p_alasan text, p_cakupan text default 'berikutnya', p_token text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_lama public.master_instruksi; v_baru public.master_instruksi; v_n integer := 0; v_s integer := 0; v_ada public.master_instruksi;
begin
  if not aklap.punya_peran('super_admin') then raise exception 'Hanya Super Admin yang dapat mengubah aturan' using errcode = 'insufficient_privilege'; end if;
  if p_kode !~ '^\d{6}$' then raise exception 'Kode akun harus 6 angka' using errcode = 'check_violation'; end if;
  if p_cakupan not in ('berikutnya', 'belum_jawab', 'semua_aktif') then raise exception 'Cakupan penerapan tidak dikenal' using errcode = 'check_violation'; end if;
  if p_kondisi is not null and jsonb_typeof(p_kondisi) <> 'object' then raise exception 'Kondisi harus objek' using errcode = 'check_violation'; end if;
  if p_mulai is not null and p_sampai is not null and p_sampai < p_mulai then raise exception 'Tanggal berlaku sampai sebelum tanggal mulai' using errcode = 'check_violation'; end if;
  if p_instruksi is not null and p_instruksi ~ 'https?://' then raise exception 'Instruksi tidak boleh berisi tautan' using errcode = 'check_violation'; end if;
  perform pg_advisory_xact_lock(hashtext('master:' || p_kode));
  -- Idempotensi: klik ulang atau koneksi mengulang dengan token sama mengembalikan hasil pertama.
  if p_token is not null then
    select * into v_ada from public.master_instruksi where token = p_token;
    if found then return jsonb_build_object('versi', v_ada.versi, 'ulang', true, 'dampak', v_ada.dampak); end if;
  end if;
  v_lama := aklap.master_terbaru(p_kode);
  if coalesce(v_lama.versi, 0) <> coalesce(p_versi_dasar, 0) then
    raise exception 'Aturan % sudah diubah admin lain (versi terbaru v%). Muat ulang dan tinjau perbedaannya.', p_kode, coalesce(v_lama.versi, 0) using errcode = 'serialization_failure';
  end if;
  insert into public.master_instruksi (kode_akun, instruksi, kondisi, status, berlaku_mulai, berlaku_sampai, alasan, cakupan_dampak, versi_asal, token)
  values (p_kode, nullif(btrim(coalesce(p_instruksi, '')), ''), coalesce(v_lama.kondisi, '{}'::jsonb) || coalesce(p_kondisi, '{}'::jsonb), p_status, p_mulai, p_sampai, btrim(p_alasan),
    p_cakupan, v_lama.versi, p_token)
  returning * into v_baru;
  if p_cakupan <> 'berikutnya' then
    insert into public.penerapan_aturan (id_baris, kode_satker, kode_akun, versi_asal, versi_baru)
    select s.id_baris, s.kode_satker, p_kode, v_lama.versi, v_baru.versi from aklap.status_temuan_akun(p_kode) s
    where s.status = 'belum' or (p_cakupan = 'semua_aktif' and s.status = 'tunggu')
    on conflict do nothing;
    get diagnostics v_n = row_count;
    insert into public.notifikasi (kode_satker, kunci, judul, isi)
    select distinct p.kode_satker, 'aturan:' || p_kode || ':v' || v_baru.versi, 'Instruksi akun ' || p_kode || ' diperbarui',
      'Instruksi untuk temuan akun ' || p_kode || ' yang masih aktif sudah diperbarui. Jawaban dan bukti yang sudah dikirim tetap tersimpan.'
    from public.penerapan_aturan p where p.kode_akun = p_kode and p.versi_baru = v_baru.versi
    on conflict do nothing;
    get diagnostics v_s = row_count;
  end if;
  update public.master_instruksi set dampak = jsonb_build_object('temuan', v_n, 'satker', v_s) where id = v_baru.id;
  insert into public.audit_logs (actor, event, target, detail) values (auth.uid(), 'master.simpan', p_kode, jsonb_build_object('versi', v_baru.versi, 'asal', v_lama.versi, 'cakupan', p_cakupan, 'temuan', v_n));
  return jsonb_build_object('versi', v_baru.versi, 'versi_asal', v_lama.versi, 'temuan', v_n, 'satker', v_s);
end;
$$;
revoke all on function public.simpan_aturan(text, integer, text, text, jsonb, date, date, text, text, text) from public, anon;
grant execute on function public.simpan_aturan(text, integer, text, text, jsonb, date, date, text, text, text) to authenticated;
-- Perubahan master hanya lewat simpan_aturan (cek versi dan dampak di server).
revoke insert on public.master_instruksi from authenticated;

-- ---------- IV-012: usulan dari SUM dinonaktifkan ----------
do $$ begin
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'usulkan_master') then
    execute 'revoke execute on function public.usulkan_master(jsonb, text) from authenticated';
  end if;
end $$;

-- ---------- IV-014–016: Monitoring Khusus ----------
alter table public.mk_permintaan add column if not exists mode text;
alter table public.mk_permintaan drop constraint if exists mk_mode_ok;
alter table public.mk_permintaan add constraint mk_mode_ok check (mode is null or mode in ('informasi', 'mandiri', 'verifikasi', 'internal'));
alter table public.mk_permintaan add column if not exists opsi jsonb;
alter table public.mk_permintaan drop constraint if exists mk_opsi_jsonb_ok;
alter table public.mk_permintaan add constraint mk_opsi_jsonb_ok check (opsi is null or (jsonb_typeof(opsi) = 'array' and jsonb_array_length(opsi) between 1 and 12));
alter table public.mk_permintaan add column if not exists draf jsonb;
alter table public.mk_permintaan add column if not exists versi integer not null default 1;
alter table public.mk_permintaan add column if not exists token_terbit text;
alter table public.mk_permintaan drop constraint if exists mk_opsi_ok;
alter table public.mk_permintaan add constraint mk_opsi_ok check (cardinality(opsi_jawaban) between 1 and 12);
grant insert (mode, opsi, draf), update (mode, opsi, draf, token_terbit) on public.mk_permintaan to authenticated;

alter table public.mk_respons add column if not exists opsi_id text;
alter table public.mk_respons add column if not exists eta date;
alter table public.mk_respons add column if not exists bukti_ket text check (bukti_ket is null or char_length(bukti_ket) <= 1000);
alter table public.mk_respons add column if not exists versi_aturan integer;
alter table public.mk_respons alter column penjelasan drop not null;
alter table public.mk_respons drop constraint if exists mk_respons_penjelasan_check;
alter table public.mk_respons drop constraint if exists mk_penjelasan_ok;
alter table public.mk_respons add constraint mk_penjelasan_ok check (penjelasan is null or char_length(btrim(penjelasan)) between 1 and 3000);
grant insert (opsi_id, eta, bukti_ket) on public.mk_respons to authenticated;

-- Mode menurunkan kolom lama supaya pembaca lama tetap benar.
create or replace function aklap.isi_mk_mode() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.mode is not null then
    new.jenis := case new.mode when 'informasi' then 'informasi' when 'internal' then 'internal' else 'tugas' end;
    new.perlu_verifikasi := new.mode = 'verifikasi' or (new.opsi is not null and exists (select 1 from jsonb_array_elements(new.opsi) o where (o->>'verifikasi')::boolean));
    if new.mode in ('informasi', 'internal') then new.hitung_aktif := false; new.perlu_verifikasi := false; end if;
  end if;
  if new.opsi is not null then
    new.opsi_jawaban := array(select btrim(o->>'label') from jsonb_array_elements(new.opsi) o);
    if exists (select 1 from jsonb_array_elements(new.opsi) o where coalesce(btrim(o->>'label'), '') = '' or coalesce(o->>'id', '') = '') then
      raise exception 'Setiap pilihan jawaban perlu teks dan ID' using errcode = 'check_violation';
    end if;
    if (select count(distinct lower(btrim(o->>'label'))) from jsonb_array_elements(new.opsi) o) <> jsonb_array_length(new.opsi) then
      raise exception 'Pilihan jawaban ganda' using errcode = 'check_violation';
    end if;
  end if;
  if tg_op = 'UPDATE' and old.status = 'draf' and new.status = 'terbit' then new.versi := old.versi; end if;
  return new;
end;
$$;
revoke all on function aklap.isi_mk_mode() from public, anon, authenticated;
drop trigger if exists aklap_isi_mk_mode on public.mk_permintaan;
create trigger aklap_isi_mk_mode before insert or update on public.mk_permintaan for each row execute function aklap.isi_mk_mode();

-- Validasi jawaban satker memakai aturan opsi pada versi yang sama dengan pratinjau.
create or replace function aklap.isi_mk_respons() returns trigger
language plpgsql security definer set search_path = '' as $$
declare o record; v_opsi jsonb; v_a jsonb;
begin
  select ob.kode_satker, p.status, p.jenis, p.mode, p.opsi, p.versi, p.opsi_jawaban, p.perlu_nominal, p.perlu_tanggal into o
  from public.mk_objek ob join public.mk_permintaan p on p.id = ob.permintaan_id where ob.id = new.objek_id;
  if not found then raise exception 'Objek tidak ditemukan' using errcode = 'check_violation'; end if;
  if o.jenis <> 'tugas' then raise exception 'Permintaan ini berupa informasi dan tidak memerlukan jawaban' using errcode = 'check_violation'; end if;
  if o.status <> 'terbit' then raise exception 'Permintaan belum terbit atau sudah ditutup' using errcode = 'check_violation'; end if;
  if o.opsi is not null then
    select x into v_opsi from jsonb_array_elements(o.opsi) x where x->>'id' = new.opsi_id or (new.opsi_id is null and btrim(x->>'label') = btrim(new.jawaban)) limit 1;
    if v_opsi is null then raise exception 'Jawaban tidak dikenal' using errcode = 'check_violation'; end if;
    new.opsi_id := v_opsi->>'id'; new.jawaban := btrim(v_opsi->>'label'); v_a := coalesce(v_opsi->'aturan', '{}'::jsonb);
    -- Isian tersembunyi tidak disimpan; isian wajib harus ada.
    if v_a->>'penjelasan' = 'sembunyi' then new.penjelasan := null; elsif v_a->>'penjelasan' = 'wajib' and char_length(btrim(coalesce(new.penjelasan, ''))) < 5 then raise exception 'Penjelasan wajib diisi' using errcode = 'check_violation'; end if;
    if v_a->>'bukti' = 'sembunyi' then new.bukti_ket := null; elsif v_a->>'bukti' = 'wajib' and char_length(btrim(coalesce(new.bukti_ket, ''))) < 3 then raise exception 'Bukti wajib disebutkan' using errcode = 'check_violation'; end if;
    if v_a->>'nominal' = 'sembunyi' then new.nominal := null; elsif v_a->>'nominal' = 'wajib' and new.nominal is null then raise exception 'Nominal wajib diisi' using errcode = 'check_violation'; end if;
    if v_a->>'tanggal' = 'sembunyi' then new.tanggal := null; elsif v_a->>'tanggal' = 'wajib' and new.tanggal is null then raise exception 'Tanggal wajib diisi' using errcode = 'check_violation'; end if;
    if v_a->>'eta' = 'sembunyi' then new.eta := null; elsif v_a->>'eta' = 'wajib' and new.eta is null then raise exception 'Estimasi selesai wajib diisi' using errcode = 'check_violation'; end if;
    new.versi_aturan := o.versi;
  else
    if not (new.jawaban = any (o.opsi_jawaban)) then raise exception 'Jawaban tidak dikenal' using errcode = 'check_violation'; end if;
    if o.perlu_nominal and new.nominal is null then raise exception 'Nominal wajib diisi' using errcode = 'check_violation'; end if;
    if o.perlu_tanggal and new.tanggal is null then raise exception 'Tanggal wajib diisi' using errcode = 'check_violation'; end if;
    if char_length(btrim(coalesce(new.penjelasan, ''))) < 5 then raise exception 'Penjelasan wajib diisi' using errcode = 'check_violation'; end if;
  end if;
  new.kode_satker := o.kode_satker; new.created_at := now(); new.pengirim := coalesce(auth.uid(), new.pengirim);
  return new;
end;
$$;
revoke all on function aklap.isi_mk_respons() from public, anon, authenticated;

-- Terbit satu kali per versi (klik ulang aman).
create or replace function public.terbitkan_mk(p_id bigint, p_token text) returns text
language plpgsql security definer set search_path = '' as $$
declare v public.mk_permintaan;
begin
  if not aklap.punya_peran('super_admin') then raise exception 'Hanya Super Admin' using errcode = '42501'; end if;
  select * into v from public.mk_permintaan where id = p_id for update;
  if not found then raise exception 'Permintaan tidak ditemukan' using errcode = 'check_violation'; end if;
  if v.status = 'terbit' and v.token_terbit = p_token then return 'sudah'; end if;
  if v.status <> 'draf' then raise exception 'Hanya draf yang dapat diterbitkan' using errcode = 'check_violation'; end if;
  if coalesce(v.mode, 'mandiri') <> 'internal' and not exists (select 1 from public.mk_objek o where o.permintaan_id = p_id) then
    raise exception 'Impor sasaran dulu sebelum terbit' using errcode = 'check_violation';
  end if;
  update public.mk_permintaan set status = 'terbit', token_terbit = p_token, draf = null where id = p_id;
  return 'terbit';
end;
$$;
revoke all on function public.terbitkan_mk(bigint, text) from public, anon;
grant execute on function public.terbitkan_mk(bigint, text) to authenticated;

-- ---------- IV-018–020: UYBDT ----------
alter table public.uybdt_indikasi drop constraint if exists uybdt_indikasi_asal_check;
alter table public.uybdt_indikasi add constraint uybdt_indikasi_asal_check check (asal in ('Rocan', 'Internal', 'MyIntress 218111', 'Buku besar'));
alter table public.uybdt_indikasi add column if not exists halaman text check (halaman is null or char_length(halaman) <= 200);

create table if not exists public.uybdt_parameter (
  id bigint generated always as identity primary key,
  ambang integer not null check (ambang between 1 and 12),
  berlaku_mulai date not null,
  alasan text not null check (char_length(btrim(alasan)) between 5 and 300),
  oleh uuid references public.profiles (id) default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.uybdt_parameter enable row level security;
revoke all on public.uybdt_parameter from anon, authenticated;
grant select, insert (ambang, berlaku_mulai, alasan) on public.uybdt_parameter to authenticated;
drop policy if exists uyp_baca on public.uybdt_parameter;
create policy uyp_baca on public.uybdt_parameter for select to authenticated using (aklap.punya_peran('super_admin', 'admin_aklap'));
drop policy if exists uyp_tulis on public.uybdt_parameter;
create policy uyp_tulis on public.uybdt_parameter for insert to authenticated with check (aklap.punya_peran('super_admin'));
do $$ begin
  if not exists (select 1 from public.uybdt_parameter) then
    insert into public.uybdt_parameter (ambang, berlaku_mulai, alasan) values (3, date '2026-01-01', 'Nilai bawaan Batch IV');
  end if;
end $$;

-- Daftar kerja harian: penyebut dibekukan pada pemanggilan pertama hari itu (WIB); kasus baru di tengah hari tampil sebagai tambahan.
create table if not exists public.uybdt_harian (
  tanggal date not null,
  kode_satker text not null check (kode_satker ~ '^\d{6}$'),
  dibuat_at timestamptz not null default now(),
  primary key (tanggal, kode_satker)
);
alter table public.uybdt_harian enable row level security;
revoke all on public.uybdt_harian from anon, authenticated;
grant select on public.uybdt_harian to authenticated;
drop policy if exists uyh_baca on public.uybdt_harian;
create policy uyh_baca on public.uybdt_harian for select to authenticated using (aklap.punya_peran('super_admin', 'admin_aklap'));

create or replace function public.daftar_harian_uybdt() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_hari date := (now() at time zone 'Asia/Jakarta')::date; v jsonb;
begin
  if not aklap.punya_peran('super_admin', 'admin_aklap') then raise exception 'Hanya petugas pusat' using errcode = '42501'; end if;
  if not exists (select 1 from public.uybdt_harian where tanggal = v_hari) then
    insert into public.uybdt_harian (tanggal, kode_satker)
    select distinct v_hari, i.kode_satker from public.uybdt_indikasi i where i.status in ('baru', 'diperiksa', 'ditunda')
    on conflict do nothing;
    -- Penanda hari kosong agar penyebut tetap nol sepanjang hari bila belum ada indikasi aktif.
    if not found then insert into public.uybdt_harian (tanggal, kode_satker) values (v_hari, '000000') on conflict do nothing; end if;
  end if;
  with dasar as (select kode_satker from public.uybdt_harian where tanggal = v_hari and kode_satker <> '000000'),
  periksa as (select distinct i.kode_satker from public.uybdt_periksa p join public.uybdt_indikasi i on i.id = p.indikasi_id
              where (p.created_at at time zone 'Asia/Jakarta')::date = v_hari),
  aktif as (select distinct kode_satker from public.uybdt_indikasi where status in ('baru', 'diperiksa', 'ditunda'))
  select jsonb_build_object('tanggal', v_hari,
    'penyebut', (select count(*) from dasar),
    'pembilang', (select count(*) from dasar where kode_satker in (select kode_satker from periksa)),
    'dasar', coalesce((select jsonb_agg(kode_satker) from dasar), '[]'::jsonb),
    'tambahan', coalesce((select jsonb_agg(kode_satker) from aktif where kode_satker not in (select kode_satker from dasar)), '[]'::jsonb),
    'diperiksa', coalesce((select jsonb_agg(kode_satker) from periksa), '[]'::jsonb)) into v;
  return v;
end;
$$;
revoke all on function public.daftar_harian_uybdt() from public, anon;
grant execute on function public.daftar_harian_uybdt() to authenticated;
grant insert (halaman) on public.uybdt_indikasi to authenticated;

-- ---------- IV-023: pemetaan tautan manual ditutup dari klien ----------
do $$ begin
  if to_regclass('public.peta_tautan') is not null then
    execute 'revoke insert, update, delete on public.peta_tautan from authenticated';
  end if;
end $$;

-- Pemulihan (non-destruktif): fungsi baru dapat di-revoke; kolom baru bernilai null diabaikan pembaca lama.
--   grant insert on public.master_instruksi to authenticated;  -- membuka kembali jalur lama bila diperlukan
--   grant execute on function public.usulkan_master(jsonb, text) to authenticated;

-- ---------- IV-021/022: pengaturan folder pengumpulan LK pindah ke Studio, revisi terlacak ----------
create table if not exists public.setelan_pengumpulan_riwayat (
  id bigint generated always as identity primary key,
  periode text not null,
  tautan text,
  batas date,
  catatan text,
  aksi text not null check (aksi in ('tambah', 'ubah', 'hapus')),
  oleh uuid default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.setelan_pengumpulan_riwayat enable row level security;
revoke all on public.setelan_pengumpulan_riwayat from anon, authenticated;
grant select on public.setelan_pengumpulan_riwayat to authenticated;
drop policy if exists spr_baca on public.setelan_pengumpulan_riwayat;
create policy spr_baca on public.setelan_pengumpulan_riwayat for select to authenticated using (aklap.punya_peran('super_admin'));

create or replace function aklap.catat_setelan_pengumpulan() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    insert into public.setelan_pengumpulan_riwayat (periode, tautan, batas, catatan, aksi) values (old.periode, old.tautan, old.batas, old.catatan, 'hapus');
    return old;
  end if;
  insert into public.setelan_pengumpulan_riwayat (periode, tautan, batas, catatan, aksi)
  values (new.periode, new.tautan, new.batas, new.catatan, case when tg_op = 'INSERT' then 'tambah' else 'ubah' end);
  return new;
end;
$$;
revoke all on function aklap.catat_setelan_pengumpulan() from public, anon, authenticated;
do $$ begin
  if to_regclass('public.setelan_pengumpulan') is not null then
    execute 'drop trigger if exists aklap_catat_setelan_pengumpulan on public.setelan_pengumpulan';
    execute 'create trigger aklap_catat_setelan_pengumpulan after insert or update or delete on public.setelan_pengumpulan for each row execute function aklap.catat_setelan_pengumpulan()';
    -- Riwayat awal dari konfigurasi yang sudah ada, sekali saja.
    insert into public.setelan_pengumpulan_riwayat (periode, tautan, batas, catatan, aksi)
    select s.periode, s.tautan, s.batas, s.catatan, 'tambah' from public.setelan_pengumpulan s
    where not exists (select 1 from public.setelan_pengumpulan_riwayat r where r.periode = s.periode);
  end if;
end $$;
-- Pemulihan: drop trigger aklap_catat_setelan_pengumpulan on public.setelan_pengumpulan; tabel riwayat boleh dibiarkan.
