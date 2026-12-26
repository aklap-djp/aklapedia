-- =====================================================================================
-- Batch III tahap D (PR 05 Respons), 26 Des 2026.
-- III-413, 17–27: konfirmasi menurut periode. Tujuh jenis bulanan diselesaikan di aplikasi sumber: server menolak
--   kiriman untuk jenis itu, juga dari rute lama. Jenis nonbulanan boleh dikonfirmasi. UYBDT (Monitoring Khusus)
--   menunggu aturan permintaannya di tahap G. Kasus reklas barang / koreksi SPM / belum dikoreksi disimpan terpisah.
-- III-310–312: percakapan dua arah per temuan, urut waktu, dengan peran pengirim. Penelaah dapat meminta data dukung.
-- III-17–27, keputusan 5: bukti dukung di bucket privat bukti-temuan (PDF, JPG, PNG, XLSX, maks. 5 MB), jalur
--   {kode_satker}/{id_baris}/{nama}. Hanya pengguna dalam cakupan satker itu yang bisa membaca dan mengunggah.
-- III-315, 416–420: keputusan berperistiwa. putus = keputusan pertama, batal = membatalkan keputusan terakhir milik
--   sendiri (jendela 2 menit di server, 10 detik di tampilan), koreksi = mengubah keputusan dari Riwayat dengan alasan.
--   Setiap peristiwa menyebut versi_dasar (id peristiwa terakhir yang dilihat); bila sudah berubah, ditolak.
--   Tidak ada yang dihapus.
-- =====================================================================================

-- ---------- Periode (III-413) ----------
create or replace function aklap.jenis_bulanan(p_jenis text) returns boolean
language sql immutable set search_path = '' as $$
  select p_jenis in ('Aset Belum Detil', 'Aset Belum Valprove', 'TKI-TMI Ast', 'Persediaan Belum Detil', 'Persediaan Belum Approve', 'TDK', 'Belum Catat SP2D Koreksi');
$$;
create or replace function aklap.jenis_boleh_konfirmasi(p_jenis text) returns boolean
language sql immutable set search_path = '' as $$
  select not aklap.jenis_bulanan(p_jenis) and p_jenis <> 'UYBDT';
$$;

alter table public.tindak_lanjut add column if not exists jenis text;
alter table public.tindak_lanjut add column if not exists kasus text;
alter table public.tindak_lanjut drop constraint if exists tindak_lanjut_kasus_ok;
alter table public.tindak_lanjut add constraint tindak_lanjut_kasus_ok check (kasus is null or kasus in ('reklas_barang', 'koreksi_spm', 'belum_dikoreksi'));
update public.tindak_lanjut set jenis = 'Telaah Akun' where jenis is null;
grant insert (kasus) on public.tindak_lanjut to authenticated;

create or replace function aklap.isi_tindak_lanjut() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare r record;
begin
  select t.kode_satker, t.jenis, t.dokumen, t.uraian, t.nilai, t.tindakan into r from public.telaah_rincian t where t.id = new.id_baris;
  if not found then
    raise exception 'Baris tidak ditemukan' using errcode = 'check_violation';
  end if;
  if aklap.jenis_bulanan(r.jenis) then
    raise exception 'Jenis bulanan diselesaikan di aplikasi sumber, tidak dikonfirmasi di Aklapedia' using errcode = 'check_violation';
  end if;
  if not aklap.jenis_boleh_konfirmasi(r.jenis) then
    raise exception 'Jenis ini belum dapat dikonfirmasi di Aklapedia' using errcode = 'check_violation';
  end if;
  new.kode_satker := r.kode_satker; new.jenis := r.jenis;
  new.dokumen := r.dokumen; new.uraian := r.uraian; new.nilai := r.nilai; new.catatan_penelaah := r.tindakan;
  new.posisi_data := (select d.posisi from public.data_posisi d where d.id = 1);
  new.created_at := now();
  new.sinkron_sheet_at := null;
  if current_user in ('authenticated', 'anon') then new.user_id := auth.uid(); end if;
  return new;
end;
$$;
revoke all on function aklap.isi_tindak_lanjut(), aklap.jenis_bulanan(text), aklap.jenis_boleh_konfirmasi(text) from public, anon;
grant execute on function aklap.jenis_bulanan(text), aklap.jenis_boleh_konfirmasi(text) to authenticated;

-- ---------- Keputusan berperistiwa (III-315, 416–420) ----------
alter table public.tindak_lanjut_keputusan add column if not exists peristiwa text not null default 'putus';
alter table public.tindak_lanjut_keputusan add column if not exists merujuk bigint references public.tindak_lanjut_keputusan (id);
alter table public.tindak_lanjut_keputusan add column if not exists versi_dasar bigint;
alter table public.tindak_lanjut_keputusan drop constraint if exists tlk_peristiwa_ok;
alter table public.tindak_lanjut_keputusan add constraint tlk_peristiwa_ok check (peristiwa in ('putus', 'batal', 'koreksi'));
alter table public.tindak_lanjut_keputusan drop constraint if exists tindak_lanjut_keputusan_keputusan_check;
alter table public.tindak_lanjut_keputusan add constraint tindak_lanjut_keputusan_keputusan_check
  check (keputusan in ('diterima', 'dikembalikan', 'lanjutan', 'antre', 'batal'));
alter table public.tindak_lanjut_keputusan drop constraint if exists keputusan_alasan_wajib;
alter table public.tindak_lanjut_keputusan add constraint keputusan_alasan_wajib
  check ((keputusan not in ('dikembalikan', 'lanjutan') and peristiwa <> 'koreksi') or char_length(btrim(coalesce(catatan, ''))) >= 10);
alter table public.tindak_lanjut_keputusan drop constraint if exists tlk_batal_ok;
alter table public.tindak_lanjut_keputusan add constraint tlk_batal_ok check ((peristiwa = 'batal') = (keputusan = 'batal'));
grant insert (peristiwa, merujuk, versi_dasar) on public.tindak_lanjut_keputusan to authenticated;

-- Keputusan yang berlaku: peristiwa urut id; putus dan koreksi ditumpuk, batal mengangkat tumpukan teratas.
create or replace function aklap.keputusan_berlaku(p_tl bigint) returns bigint
language plpgsql stable security definer set search_path = '' as $$
declare e record; tumpuk bigint[] := '{}';
begin
  for e in select k.id, k.peristiwa from public.tindak_lanjut_keputusan k where k.tindak_lanjut_id = p_tl order by k.id loop
    if e.peristiwa = 'batal' then tumpuk := tumpuk[1:greatest(array_length(tumpuk, 1) - 1, 0)];
    else tumpuk := tumpuk || e.id; end if;
  end loop;
  return tumpuk[array_length(tumpuk, 1)];
end;
$$;
revoke all on function aklap.keputusan_berlaku(bigint) from public, anon, authenticated;

create or replace function aklap.isi_keputusan() returns trigger
language plpgsql security definer set search_path = '' as $$
declare t record; v_akhir bigint; v_berlaku bigint; v_kep_putus text; v_kep_oleh uuid; v_kep_waktu timestamptz;
begin
  select x.id_baris, x.kode_satker, x.posisi_data, x.user_id into t from public.tindak_lanjut x where x.id = new.tindak_lanjut_id for update;
  if not found then raise exception 'Kiriman tindak lanjut tidak ditemukan' using errcode = 'check_violation'; end if;
  new.id_baris := t.id_baris; new.kode_satker := t.kode_satker; new.posisi_data := t.posisi_data; new.created_at := now();
  if auth.uid() is not null then
    new.penelaah := auth.uid();
    if t.user_id = auth.uid() then raise exception 'Penelaah tidak boleh memutus kirimannya sendiri' using errcode = 'check_violation'; end if;
  end if;
  -- III-420: tolak bila keputusan sudah diubah sejak dilihat.
  select max(k.id) into v_akhir from public.tindak_lanjut_keputusan k where k.tindak_lanjut_id = new.tindak_lanjut_id;
  if v_akhir is distinct from new.versi_dasar then
    raise exception 'Keputusan sudah diubah pemeriksa lain. Muat ulang untuk melihat keputusan terbaru.' using errcode = 'serialization_failure';
  end if;
  v_berlaku := aklap.keputusan_berlaku(new.tindak_lanjut_id);
  if v_berlaku is not null then select k.keputusan, k.penelaah, k.created_at into v_kep_putus, v_kep_oleh, v_kep_waktu from public.tindak_lanjut_keputusan k where k.id = v_berlaku; end if;
  if new.peristiwa = 'putus' then
    if coalesce(v_kep_putus, 'antre') <> 'antre' then
      raise exception 'Kiriman ini sudah diputus. Ubah lewat Riwayat dengan alasan koreksi.' using errcode = 'check_violation';
    end if;
    if new.keputusan not in ('diterima', 'dikembalikan', 'lanjutan') then raise exception 'Keputusan tidak dikenal' using errcode = 'check_violation'; end if;
    new.merujuk := v_berlaku;
  elsif new.peristiwa = 'koreksi' then
    if v_berlaku is null then raise exception 'Belum ada keputusan untuk dikoreksi' using errcode = 'check_violation'; end if;
    new.merujuk := v_berlaku;
  elsif new.peristiwa = 'batal' then
    if v_berlaku is null or new.merujuk is distinct from v_berlaku or v_akhir is distinct from v_berlaku then
      raise exception 'Hanya keputusan terakhir yang dapat dibatalkan' using errcode = 'check_violation';
    end if;
    if v_kep_oleh is distinct from auth.uid() or v_kep_waktu < now() - interval '2 minutes' then
      raise exception 'Waktu pembatalan sudah lewat. Koreksi lewat Riwayat dengan alasan.' using errcode = 'check_violation';
    end if;
    new.perlu_calk := false;
  end if;
  return new;
end;
$$;
revoke all on function aklap.isi_keputusan() from public, anon, authenticated;

create or replace function aklap.audit_keputusan() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_logs (actor, event, target, detail)
  values (new.penelaah, 'tindak_lanjut.' || case new.peristiwa when 'putus' then 'keputusan' else new.peristiwa end, new.id_baris,
          jsonb_build_object('tindak_lanjut_id', new.tindak_lanjut_id, 'keputusan', new.keputusan, 'perlu_calk', new.perlu_calk, 'kode_satker', new.kode_satker, 'merujuk', new.merujuk));
  return new;
end;
$$;
revoke all on function aklap.audit_keputusan() from public, anon, authenticated;

-- ---------- Percakapan per temuan (III-310–312) ----------
create table if not exists public.percakapan_temuan (
  id bigint generated always as identity primary key,
  id_baris text not null,
  kode_satker text not null,
  pengirim uuid not null default auth.uid() references public.profiles (id),
  peran text not null check (peran in ('satker', 'penelaah')),
  isi text not null check (char_length(btrim(isi)) between 2 and 2000),
  minta_bukti boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists percakapan_baris_idx on public.percakapan_temuan (id_baris, id);
create index if not exists percakapan_satker_idx on public.percakapan_temuan (kode_satker);
comment on table public.percakapan_temuan is 'III-310: pesan dua arah per temuan. Hanya bertambah. Satker, peran dan pengirim diisi server.';

create or replace function aklap.isi_percakapan() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare v_kode text;
begin
  select t.kode_satker into v_kode from public.telaah_rincian t where t.id = new.id_baris;
  if v_kode is null then raise exception 'Temuan tidak ditemukan' using errcode = 'check_violation'; end if;
  new.kode_satker := v_kode; new.created_at := now();
  if current_user in ('authenticated', 'anon') then new.pengirim := auth.uid(); end if;
  new.peran := case when aklap.punya_peran('super_admin', 'admin_aklap') then 'penelaah' else 'satker' end;
  if new.peran = 'satker' then new.minta_bukti := false; end if;
  if (select count(*) from public.percakapan_temuan p where p.pengirim = new.pengirim and p.created_at > now() - interval '1 hour') >= 60 then
    raise exception 'Terlalu banyak pesan. Coba lagi dalam satu jam.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke all on function aklap.isi_percakapan() from public, anon, authenticated;
drop trigger if exists aklap_isi_percakapan on public.percakapan_temuan;
create trigger aklap_isi_percakapan before insert on public.percakapan_temuan for each row execute function aklap.isi_percakapan();

alter table public.percakapan_temuan enable row level security;
revoke all on public.percakapan_temuan from anon, authenticated;
grant select on public.percakapan_temuan to authenticated;
grant insert (id_baris, isi, minta_bukti) on public.percakapan_temuan to authenticated;
drop policy if exists pc_baca on public.percakapan_temuan;
create policy pc_baca on public.percakapan_temuan for select to authenticated using (aklap.akun_aktif() and aklap.boleh_satker(kode_satker));
drop policy if exists pc_kirim on public.percakapan_temuan;
create policy pc_kirim on public.percakapan_temuan for insert to authenticated
  with check (pengirim = auth.uid() and aklap.akun_aktif() and aklap.boleh_satker(kode_satker));

-- ---------- Bukti dukung (III-17–27, keputusan 5) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bukti-temuan', 'bukti-temuan', false, 5242880,
        array['application/pdf', 'image/jpeg', 'image/png', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists bukti_baca on storage.objects;
create policy bukti_baca on storage.objects for select to authenticated
  using (bucket_id = 'bukti-temuan' and aklap.akun_aktif() and aklap.boleh_satker(split_part(name, '/', 1)));
drop policy if exists bukti_unggah on storage.objects;
create policy bukti_unggah on storage.objects for insert to authenticated
  with check (bucket_id = 'bukti-temuan' and aklap.akun_aktif() and aklap.boleh_satker(split_part(name, '/', 1))
              and name ~ '^\d{6}/[A-Za-z0-9-]{1,40}/[A-Za-z0-9._-]{1,120}$' and name !~ '\.\.');

create table if not exists public.bukti_temuan (
  id bigint generated always as identity primary key,
  id_baris text not null,
  kode_satker text not null,
  objek text not null unique,
  nama_berkas text not null check (char_length(nama_berkas) between 1 and 200),
  ukuran integer check (ukuran is null or ukuran between 1 and 5242880),
  mime text check (mime is null or mime in ('application/pdf', 'image/jpeg', 'image/png', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')),
  diunggah_oleh uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now()
);
create index if not exists bukti_baris_idx on public.bukti_temuan (id_baris);
comment on table public.bukti_temuan is 'Daftar bukti dukung per temuan. Berkasnya di storage bukti-temuan. Hanya bertambah.';

create or replace function aklap.isi_bukti() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare v_kode text;
begin
  select t.kode_satker into v_kode from public.telaah_rincian t where t.id = new.id_baris;
  if v_kode is null then raise exception 'Temuan tidak ditemukan' using errcode = 'check_violation'; end if;
  if split_part(new.objek, '/', 1) <> v_kode or split_part(new.objek, '/', 2) <> new.id_baris then
    raise exception 'Jalur bukti tidak sesuai dengan temuan' using errcode = 'check_violation';
  end if;
  new.kode_satker := v_kode; new.created_at := now();
  if current_user in ('authenticated', 'anon') then new.diunggah_oleh := auth.uid(); end if;
  return new;
end;
$$;
revoke all on function aklap.isi_bukti() from public, anon, authenticated;
drop trigger if exists aklap_isi_bukti on public.bukti_temuan;
create trigger aklap_isi_bukti before insert on public.bukti_temuan for each row execute function aklap.isi_bukti();

alter table public.bukti_temuan enable row level security;
revoke all on public.bukti_temuan from anon, authenticated;
grant select on public.bukti_temuan to authenticated;
grant insert (id_baris, objek, nama_berkas, ukuran, mime) on public.bukti_temuan to authenticated;
drop policy if exists bk_baca on public.bukti_temuan;
create policy bk_baca on public.bukti_temuan for select to authenticated using (aklap.akun_aktif() and aklap.boleh_satker(kode_satker));
drop policy if exists bk_catat on public.bukti_temuan;
create policy bk_catat on public.bukti_temuan for insert to authenticated
  with check (diunggah_oleh = auth.uid() and aklap.akun_aktif() and aklap.boleh_satker(kode_satker)
              and exists (select 1 from storage.objects o where o.bucket_id = 'bukti-temuan' and o.name = objek));

-- ROLLBACK:
--   drop table if exists public.bukti_temuan, public.percakapan_temuan;
--   delete from storage.buckets where id = 'bukti-temuan' (setelah berkasnya dihapus lewat dashboard Storage);
--   kembalikan aklap.isi_tindak_lanjut dan aklap.isi_keputusan dari migration 20261222090000 dan 20261223160000.
--   Kolom baru (peristiwa, merujuk, versi_dasar, jenis, kasus) boleh dibiarkan.
