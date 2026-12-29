-- =====================================================================================
-- III-477 tahap 4, K01–K04 (Monitoring Khusus dan UYBDT), 28 Des 2026. Aman dijalankan berulang.
-- K03: jenis permintaan. tugas = satker menjawab; informasi = satker hanya membaca, tanpa formulir dan tanpa hitungan
--      Menunggu Verifikasi; internal = hanya pengelola (misalnya catatan Itjen), tidak terbaca satker sama sekali.
-- K03.3: sesudah terbit, isi permintaan (pertanyaan, pilihan, syarat bukti) dikunci. Periode baru memakai salinan baru,
--      jadi jawaban dan referensi lama tetap utuh. Hanya status yang boleh berubah.
-- K02: rincian per baris sumber disimpan pada objek (rincian.baris_sumber) agar total dan ekspor dapat dilacak.
-- K04: deteksi mandiri UYBDT dari saldo bulanan 218111 dicatat sebagai asal Internal dengan ringkasan bulan yang cocok.
-- =====================================================================================

alter table public.mk_permintaan add column if not exists jenis text not null default 'tugas';
alter table public.mk_permintaan drop constraint if exists mk_jenis_ok;
alter table public.mk_permintaan add constraint mk_jenis_ok check (jenis in ('tugas', 'informasi', 'internal'));
alter table public.mk_permintaan add column if not exists salinan_dari bigint references public.mk_permintaan (id);

create or replace function aklap.mk_jenis(p_id bigint) returns text
language sql stable security definer set search_path = '' as $$ select p.jenis from public.mk_permintaan p where p.id = p_id; $$;
revoke all on function aklap.mk_jenis(bigint) from public, anon;
grant execute on function aklap.mk_jenis(bigint) to authenticated;

create or replace function aklap.isi_mk_permintaan() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then new.dibuat_oleh := auth.uid(); new.created_at := now(); new.status := 'draf'; new.diterbitkan_at := null; end if;
  if tg_op = 'UPDATE' then
    if new.status = 'terbit' and old.status = 'draf' then new.diterbitkan_at := now(); end if;
    if old.status = 'tutup' and new.status <> 'tutup' then raise exception 'Permintaan yang ditutup tidak dapat dibuka kembali' using errcode = 'check_violation'; end if;
    if old.status <> 'draf' and (new.judul, new.asal, new.nomor, new.tanggal, new.referensi, new.arahan, new.opsi_jawaban, new.perlu_bukti,
        new.perlu_nominal, new.perlu_tanggal, new.perlu_verifikasi, new.hitung_aktif, new.tenggat, new.jenis)
        is distinct from (old.judul, old.asal, old.nomor, old.tanggal, old.referensi, old.arahan, old.opsi_jawaban, old.perlu_bukti,
        old.perlu_nominal, old.perlu_tanggal, old.perlu_verifikasi, old.hitung_aktif, old.tenggat, old.jenis) then
      raise exception 'Permintaan yang sudah terbit tidak dapat diubah. Buat salinan untuk periode baru.' using errcode = 'check_violation';
    end if;
    new.dibuat_oleh := old.dibuat_oleh; new.created_at := old.created_at; new.salinan_dari := old.salinan_dari;
    insert into public.audit_logs (actor, event, target, detail) values (auth.uid(), 'mk.ubah', new.id::text, jsonb_build_object('status', new.status));
  end if;
  if new.jenis = 'informasi' then new.perlu_verifikasi := false; end if;
  if new.jenis = 'internal' then new.hitung_aktif := false; new.perlu_verifikasi := false; end if;
  return new;
end;
$$;
revoke all on function aklap.isi_mk_permintaan() from public, anon, authenticated;

-- Jawaban hanya untuk jenis tugas.
create or replace function aklap.isi_mk_respons() returns trigger
language plpgsql security definer set search_path = '' as $$
declare o record;
begin
  select ob.kode_satker, p.status, p.jenis, p.opsi_jawaban, p.perlu_nominal, p.perlu_tanggal into o
  from public.mk_objek ob join public.mk_permintaan p on p.id = ob.permintaan_id where ob.id = new.objek_id;
  if not found then raise exception 'Objek tidak ditemukan' using errcode = 'check_violation'; end if;
  if o.jenis <> 'tugas' then raise exception 'Permintaan ini berupa informasi dan tidak memerlukan jawaban' using errcode = 'check_violation'; end if;
  if o.status <> 'terbit' then raise exception 'Permintaan belum terbit atau sudah ditutup' using errcode = 'check_violation'; end if;
  if not (new.jawaban = any (o.opsi_jawaban)) then raise exception 'Jawaban tidak dikenal' using errcode = 'check_violation'; end if;
  if o.perlu_nominal and new.nominal is null then raise exception 'Nominal wajib diisi' using errcode = 'check_violation'; end if;
  if o.perlu_tanggal and new.tanggal is null then raise exception 'Tanggal wajib diisi' using errcode = 'check_violation'; end if;
  new.kode_satker := o.kode_satker; new.created_at := now(); new.pengirim := coalesce(auth.uid(), new.pengirim);
  return new;
end;
$$;
revoke all on function aklap.isi_mk_respons() from public, anon, authenticated;

-- Satker tidak membaca permintaan internal, objeknya, jawaban maupun keputusannya.
drop policy if exists mkp_baca on public.mk_permintaan;
create policy mkp_baca on public.mk_permintaan for select to authenticated using (
  aklap.punya_peran('super_admin', 'admin_aklap')
  or (aklap.akun_aktif() and status in ('terbit', 'tutup') and jenis <> 'internal'
      and exists (select 1 from public.mk_objek o where o.permintaan_id = mk_permintaan.id and aklap.boleh_satker(o.kode_satker))));
drop policy if exists mko_baca on public.mk_objek;
create policy mko_baca on public.mk_objek for select to authenticated using (
  aklap.punya_peran('super_admin', 'admin_aklap')
  or (aklap.akun_aktif() and aklap.boleh_satker(kode_satker) and aklap.mk_status(permintaan_id) in ('terbit', 'tutup') and aklap.mk_jenis(permintaan_id) <> 'internal'));

-- K03.3: salin permintaan untuk periode baru (isi dan objek), sebagai draf. Yang lama tidak berubah.
create or replace function public.salin_mk_permintaan(p_id bigint, p_judul text default null, p_tenggat date default null)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_baru bigint;
begin
  if not aklap.punya_peran('super_admin') then raise exception 'Hanya Super Admin' using errcode = '42501'; end if;
  insert into public.mk_permintaan (judul, asal, nomor, tanggal, referensi, arahan, opsi_jawaban, perlu_bukti, perlu_nominal, perlu_tanggal,
    perlu_verifikasi, hitung_aktif, tenggat, jenis, salinan_dari)
  select coalesce(nullif(btrim(p_judul), ''), p.judul), p.asal, p.nomor, p.tanggal, p.referensi, p.arahan, p.opsi_jawaban, p.perlu_bukti,
    p.perlu_nominal, p.perlu_tanggal, p.perlu_verifikasi, p.hitung_aktif, p_tenggat, p.jenis, p.id
  from public.mk_permintaan p where p.id = p_id returning id into v_baru;
  if v_baru is null then raise exception 'Permintaan tidak ditemukan' using errcode = 'check_violation'; end if;
  insert into public.mk_catatan (permintaan_id, isi) select v_baru, c.isi from public.mk_catatan c where c.permintaan_id = p_id;
  return v_baru;
end;
$$;
revoke all on function public.salin_mk_permintaan(bigint, text, date) from public, anon;
grant execute on function public.salin_mk_permintaan(bigint, text, date) to authenticated;

-- K04: ringkasan deteksi mandiri pada indikasi (bulan yang cocok, ambang, bulan beruntun terpanjang).
alter table public.uybdt_indikasi add column if not exists deteksi jsonb;
alter table public.uybdt_indikasi drop constraint if exists uybdt_deteksi_ok;
alter table public.uybdt_indikasi add constraint uybdt_deteksi_ok check (deteksi is null or jsonb_typeof(deteksi) = 'object');

-- Hak kolom baru (hak kolom lama dari tahap G tetap).
grant insert (jenis) on public.mk_permintaan to authenticated;
grant insert (deteksi) on public.uybdt_indikasi to authenticated;
