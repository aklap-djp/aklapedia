-- =====================================================================================
-- III-477 III-465 · Pemicu menurut periode kewajiban (Telaah Akun), 28 Des 2026. Aman dijalankan berulang.
-- Periode kewajiban dihitung dari pemicu master aktif, tanggal posisi data dan jenis LK (posisi_jenis->>'jenis_lk',
-- diisi 'audited' bila impor untuk LK Tahunan Audited). Kunci periode:
--   Tiap LK      : SMT1-yyyy, TW3-yyyy, THN-U-yyyy atau THN-A-yyyy (laporan terakhir yang periodenya sudah lewat).
--                  Saldo yang sama diminta sekali per jenis LK; impor harian tidak menggandakan.
--   Setiap bulan : BLN-yyyy-mm (bulan terakhir yang sudah lewat).
--   Sesudah 31 Des · P12–14 : TUNDA selama P11 dan Desember berjalan; AKHIR-yyyy mulai posisi 31 Des sampai Maret.
--   P11 pengingat · P12–14 wajib nihil : PENGINGAT lalu NIHIL-yyyy; tidak ada formulir jawaban.
-- Kiriman menyimpan kuncinya. Sesudah diterima, periode baru membuka kiriman berikutnya; periode sama tidak.
-- =====================================================================================

alter table public.tindak_lanjut add column if not exists periode_kewajiban text;

create or replace function aklap.periode_kewajiban(p_pemicu text, p_posisi date, p_lk text default null) returns text
language plpgsql immutable set search_path = '' as $$
declare e date; y int; m int; akhir_tahun boolean;
begin
  if p_posisi is null or p_pemicu is null then return null; end if;
  -- Akhir bulan terakhir yang sudah lewat pada tanggal posisi (posisi akhir bulan dihitung bulan itu sendiri).
  e := case when (p_posisi + 1) = date_trunc('month', p_posisi + 1)::date then p_posisi else (date_trunc('month', p_posisi) - interval '1 day')::date end;
  y := extract(year from e)::int; m := extract(month from e)::int;
  akhir_tahun := (extract(month from p_posisi) = 12 and extract(day from p_posisi) = 31) or extract(month from p_posisi) <= 3;
  if p_pemicu ilike 'Tiap LK%' then
    if m = 12 then return case when lower(coalesce(p_lk, '')) = 'audited' then 'THN-A-' else 'THN-U-' end || y;
    elsif m >= 9 then return 'TW3-' || y;
    elsif m >= 6 then return 'SMT1-' || y;
    else return case when lower(coalesce(p_lk, '')) = 'audited' then 'THN-A-' else 'THN-U-' end || (y - 1);
    end if;
  elsif p_pemicu ilike 'Setiap bulan%' then
    return 'BLN-' || to_char(e, 'YYYY-MM');
  elsif p_pemicu ilike 'Sesudah 31 Des%' then
    if not akhir_tahun then return 'TUNDA'; end if;
    return 'AKHIR-' || (extract(year from p_posisi)::int - case when extract(month from p_posisi) <= 3 then 1 else 0 end);
  elsif p_pemicu ilike 'P11 pengingat%' then
    if not akhir_tahun then return 'PENGINGAT'; end if;
    return 'NIHIL-' || (extract(year from p_posisi)::int - case when extract(month from p_posisi) <= 3 then 1 else 0 end);
  end if;
  return null;
end;
$$;
revoke all on function aklap.periode_kewajiban(text, date, text) from public, anon;
grant execute on function aklap.periode_kewajiban(text, date, text) to authenticated;

-- Master aktif satu baris Telaah Akun (pemicu dan tindakan).
create or replace function aklap.master_baris(p_jenis text, p_dokumen text, out pemicu text, out tindakan text)
language sql stable security definer set search_path = '' as $$
  select m.kondisi->>'pemicu', m.kondisi->>'tindakan' from public.master_instruksi m
  where p_jenis = 'Telaah Akun' and m.jenis = 'Telaah Akun' and m.kode_akun = substring(p_dokumen from '(\d{6})') and m.status = 'aktif'
  order by m.versi desc limit 1;
$$;
revoke all on function aklap.master_baris(text, text) from public, anon;
grant execute on function aklap.master_baris(text, text) to authenticated;

-- Kunci periode yang berlaku sekarang untuk satu baris (dipakai tampilan dan pemicu kiriman).
create or replace function public.periode_baris(p_id_baris text) returns text
language sql stable security definer set search_path = '' as $$
  select aklap.periode_kewajiban(mb.pemicu, d.posisi, d.posisi_jenis->>'jenis_lk')
  from public.telaah_rincian t cross join lateral aklap.master_baris(t.jenis, t.dokumen) mb, public.data_posisi d
  where t.id = p_id_baris and d.id = 1 and aklap.boleh_baca_satker(t.kode_satker);
$$;
revoke all on function public.periode_baris(text) from public, anon;
grant execute on function public.periode_baris(text) to authenticated;

drop function if exists aklap.kiriman_akhir(text);
create function aklap.kiriman_akhir(p_id_baris text, out akhir_waktu timestamptz, out akhir_nilai numeric, out keputusan text, out lanjut_penelaah boolean, out akhir_periode text)
language plpgsql stable security definer set search_path = '' as $$
declare v_id bigint; v_waktu timestamptz;
begin
  select tl.id, tl.created_at, tl.nilai, tl.periode_kewajiban into v_id, akhir_waktu, akhir_nilai, akhir_periode from public.tindak_lanjut tl where tl.id_baris = p_id_baris order by tl.created_at desc, tl.id desc limit 1;
  if v_id is null then lanjut_penelaah := false; return; end if;
  select k.keputusan, k.created_at into keputusan, v_waktu from public.tindak_lanjut_keputusan k where k.id = aklap.keputusan_berlaku(v_id);
  lanjut_penelaah := exists (select 1 from public.percakapan_temuan p where p.id_baris = p_id_baris and p.peran = 'penelaah' and p.created_at > coalesce(v_waktu, akhir_waktu));
end;
$$;
revoke all on function aklap.kiriman_akhir(text) from public, anon;
grant execute on function aklap.kiriman_akhir(text) to authenticated;

create or replace function aklap.isi_tindak_lanjut() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare r record; k record; mb record; v_lanjut boolean; v_periode text; v_pos record;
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
  -- III-465: periode kewajiban dari pemicu master.
  select d.posisi, d.posisi_jenis into v_pos from public.data_posisi d where d.id = 1;
  select * into mb from aklap.master_baris(r.jenis, r.dokumen);
  v_periode := aklap.periode_kewajiban(mb.pemicu, v_pos.posisi, v_pos.posisi_jenis->>'jenis_lk');
  if coalesce(mb.tindakan, '') ilike 'Tanpa respons%' or v_periode = 'PENGINGAT' or v_periode like 'NIHIL-%' then
    raise exception 'Akun ini tidak memerlukan jawaban. Selesaikan hingga saldonya nihil; pemantauan berjalan dari data sumber.' using errcode = 'check_violation';
  end if;
  if v_periode = 'TUNDA' then
    raise exception 'Akun akhir tahun ini baru ditanyakan sesudah 31 Desember.' using errcode = 'check_violation';
  end if;
  -- V01.2: sesudah diterima, kirim ulang hanya bila ada permintaan baru yang sah (termasuk periode kewajiban baru).
  select * into k from aklap.kiriman_akhir(new.id_baris);
  if k.keputusan = 'diterima' then
    v_lanjut := (r.tambahan is not null and r.nilai is distinct from k.akhir_nilai) or k.lanjut_penelaah
             or (v_periode is not null and v_periode is distinct from k.akhir_periode);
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
  new.posisi_data := v_pos.posisi; new.periode_kewajiban := v_periode;
  new.created_at := now();
  new.sinkron_sheet_at := null;
  if current_user in ('authenticated', 'anon') then new.user_id := auth.uid(); end if;
  return new;
end;
$$;
revoke all on function aklap.isi_tindak_lanjut() from public, anon;
