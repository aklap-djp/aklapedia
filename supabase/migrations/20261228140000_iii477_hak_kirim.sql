-- =====================================================================================
-- III-477 tahap 4 · Hak kirim per baris (V01), bukti mengikuti tindakan (III-466, V02).
--   * Bulanan ditentukan per baris: enam jenis bulanan selalu, TDK hanya bila periode rekonnya satu bulan (Rekon YYYY-MM);
--     TDK nonbulanan (triwulan, semester, tahunan) dapat dikonfirmasi. Bulanan tidak menerima kiriman maupun bukti baru.
--   * Kirim ulang sesudah diterima ditolak kecuali pemeriksa meminta lagi (lanjutan, pesan penelaah sesudah keputusan)
--     atau ada tambahan nominal (III-467).
--   * Bukti wajib untuk: Kode Akun vs BMN/Persediaan kasus reklasifikasi kode barang atau koreksi SPM, Jurnal Manual, dan
--     Telaah Akun yang aturannya berdaduk Wajib (mis. koreksi SSBP). Bukti harus diunggah untuk versi ini (sesudah kiriman
--     sebelumnya). Penjelasan biasa tetap opsional.
-- =====================================================================================

create or replace function aklap.baris_bulanan(p_jenis text, p_dokumen text) returns boolean
language sql immutable set search_path = '' as $$
  select p_jenis in ('Aset Belum Detil', 'Aset Belum Valprove', 'TKI-TMI Ast', 'Persediaan Belum Detil', 'Persediaan Belum Approve', 'Belum Catat SP2D Koreksi')
      or (p_jenis = 'TDK' and (p_dokumen is null or p_dokumen ~ '^Rekon \d{4}-(0[1-9]|1[0-2])$'));
$$;
revoke all on function aklap.baris_bulanan(text, text) from public, anon;
grant execute on function aklap.baris_bulanan(text, text) to authenticated;

create or replace function aklap.bukti_wajib(p_jenis text, p_dokumen text, p_kasus text) returns boolean
language sql stable security definer set search_path = '' as $$
  select (p_jenis in ('Kode Akun vs BMN', 'Kode Akun vs Persediaan') and p_kasus in ('reklas_barang', 'koreksi_spm'))
      or p_jenis = 'Jurnal Manual'
      or (p_jenis = 'Telaah Akun' and coalesce((
           select m.kondisi->>'daduk' from public.master_instruksi m
           where m.jenis = 'Telaah Akun' and m.kode_akun = substring(p_dokumen from '(\d{6})') and m.status = 'aktif'
           order by m.versi desc limit 1), '') ilike 'wajib%');
$$;
revoke all on function aklap.bukti_wajib(text, text, text) from public, anon;
grant execute on function aklap.bukti_wajib(text, text, text) to authenticated;

-- Status kiriman terakhir satu temuan (dibaca pemicu kiriman; fungsi keputusan_berlaku tidak dibuka untuk klien).
create or replace function aklap.kiriman_akhir(p_id_baris text, out akhir_waktu timestamptz, out akhir_nilai numeric, out keputusan text, out lanjut_penelaah boolean)
language plpgsql stable security definer set search_path = '' as $$
declare v_id bigint; v_waktu timestamptz;
begin
  select tl.id, tl.created_at, tl.nilai into v_id, akhir_waktu, akhir_nilai from public.tindak_lanjut tl where tl.id_baris = p_id_baris order by tl.created_at desc, tl.id desc limit 1;
  if v_id is null then lanjut_penelaah := false; return; end if;
  select k.keputusan, k.created_at into keputusan, v_waktu from public.tindak_lanjut_keputusan k where k.id = aklap.keputusan_berlaku(v_id);
  lanjut_penelaah := exists (select 1 from public.percakapan_temuan p where p.id_baris = p_id_baris and p.peran = 'penelaah' and p.created_at > coalesce(v_waktu, akhir_waktu));
end;
$$;
revoke all on function aklap.kiriman_akhir(text) from public, anon;
grant execute on function aklap.kiriman_akhir(text) to authenticated;

create or replace function aklap.isi_tindak_lanjut() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare r record; k record; v_lanjut boolean;
begin
  select t.kode_satker, t.jenis, t.dokumen, t.uraian, t.nilai, t.tindakan, t.tambahan into r from public.telaah_rincian t where t.id = new.id_baris;
  if not found then
    raise exception 'Baris tidak ditemukan' using errcode = 'check_violation';
  end if;
  if aklap.baris_bulanan(r.jenis, r.dokumen) then
    raise exception 'Jenis bulanan diselesaikan di aplikasi sumber, tidak dikonfirmasi di Aklapedia' using errcode = 'check_violation';
  end if;
  if r.jenis = 'UYBDT' then
    raise exception 'Jenis ini belum dapat dikonfirmasi di Aklapedia' using errcode = 'check_violation';
  end if;
  -- V01.2: sesudah diterima, kirim ulang hanya bila ada permintaan baru yang sah.
  select * into k from aklap.kiriman_akhir(new.id_baris);
  if k.keputusan = 'diterima' then
    v_lanjut := (r.tambahan is not null and r.nilai is distinct from k.akhir_nilai) or k.lanjut_penelaah;
    if not v_lanjut then
      raise exception 'Penjelasan sudah diterima pemeriksa. Kirim ulang hanya bila pemeriksa meminta lagi.' using errcode = 'check_violation';
    end if;
  end if;
  -- III-466: bukti wajib untuk versi ini.
  if aklap.bukti_wajib(r.jenis, r.dokumen, new.kasus) and not exists (
       select 1 from public.bukti_temuan b where b.id_baris = new.id_baris
         and b.created_at > coalesce(k.akhir_waktu, '-infinity'::timestamptz)) then
    raise exception 'Bukti dukung wajib untuk tindakan ini. Unggah bukti sebelum mengirim.' using errcode = 'check_violation';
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
revoke all on function aklap.isi_tindak_lanjut() from public, anon;

-- Bukti tidak diterima untuk baris bulanan (diselesaikan di aplikasi sumber).
create or replace function aklap.isi_bukti() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare v record;
begin
  select t.kode_satker, t.jenis, t.dokumen into v from public.telaah_rincian t where t.id = new.id_baris;
  if v.kode_satker is null then raise exception 'Temuan tidak ditemukan' using errcode = 'check_violation'; end if;
  if aklap.baris_bulanan(v.jenis, v.dokumen) then
    raise exception 'Jenis bulanan diselesaikan di aplikasi sumber; bukti tidak diunggah di Aklapedia' using errcode = 'check_violation';
  end if;
  if split_part(new.objek, '/', 1) <> v.kode_satker or split_part(new.objek, '/', 2) <> new.id_baris then
    raise exception 'Jalur bukti tidak sesuai dengan temuan' using errcode = 'check_violation';
  end if;
  new.kode_satker := v.kode_satker; new.created_at := now();
  if current_user in ('authenticated', 'anon') then new.diunggah_oleh := auth.uid(); end if;
  return new;
end;
$$;
revoke all on function aklap.isi_bukti() from public, anon, authenticated;
