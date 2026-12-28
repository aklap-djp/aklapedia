-- =====================================================================================
-- III-477 I04 · Master dari SUM Telaah Akun ke instruksi siap terbit (III-426, III-429–437, III-444).
--   * tinjau_master_sum: membandingkan kolom AKUN (teks) dan KETERANGAN (kolom C) SUM dengan versi master terbaru.
--     Hasil per baris: sama, usulan (teks berbeda), baru (kode belum ada), kosong, kode_tidak_sah, ganda, terlalu_panjang,
--     status_beda (kode khusus/nonaktif). Aturan aktif dengan jendela berlaku tumpang tindih dilaporkan sebagai bentrok.
--   * usulkan_master: menyimpan usulan sebagai versi baru berstatus Ditunda. Tidak ada yang diaktifkan otomatis.
--   * simulasi_master: satker yang akan menerima tugas dari satu kode (data Telaah Akun yang aktif), dengan pengecualian unit.
-- Hanya Super Admin. Jawaban satker dan catatan pemeriksa tidak dipakai sebagai sumber instruksi.
-- =====================================================================================

create or replace function aklap.master_terbaru(p_kode text) returns public.master_instruksi
language sql stable security definer set search_path = '' as $$
  select m.* from public.master_instruksi m where m.kode_akun = p_kode and m.jenis = 'Telaah Akun' order by m.versi desc limit 1;
$$;
revoke all on function aklap.master_terbaru(text) from public, anon, authenticated;

create or replace function public.tinjau_master_sum(p_baris jsonb) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_out jsonb;
begin
  if not aklap.punya_peran('super_admin') then raise exception 'Hanya Super Admin yang dapat meninjau master' using errcode = 'insufficient_privilege'; end if;
  if jsonb_typeof(p_baris) <> 'array' then raise exception 'Data SUM harus berupa daftar baris' using errcode = 'check_violation'; end if;
  with b as (
    select ord, btrim(coalesce(x->>'kode_akun', '')) kode, nullif(btrim(coalesce(x->>'keterangan', '')), '') ket, x->>'uraian' uraian, x->>'baris' baris
    from jsonb_array_elements(p_baris) with ordinality t(x, ord)
  ), h as (
    select b.*, (aklap.master_terbaru(b.kode)).*, g.n_kode, g.n_teks
    from b join (select kode, count(*) n_kode, count(distinct coalesce(ket, '')) n_teks from b group by kode) g using (kode)
  )
  select jsonb_build_object(
    'baris', coalesce(jsonb_agg(jsonb_build_object(
      'kode_akun', h.kode, 'uraian', h.uraian, 'baris', h.baris, 'usulan', h.ket, 'versi', h.versi, 'status_master', h.status, 'instruksi_berlaku', h.instruksi,
      'hasil', case when h.kode !~ '^\d{6}$' then 'kode_tidak_sah'
                    when h.n_kode > 1 and h.n_teks > 1 then 'ganda'
                    when h.ket is null then 'kosong'
                    when char_length(h.ket) > 600 or char_length(h.ket) < 5 then 'terlalu_panjang'
                    when h.versi is null then 'baru'
                    when h.status in ('khusus', 'nonaktif') and h.ket is distinct from h.instruksi then 'status_beda'
                    when h.ket = coalesce(h.instruksi, '') then 'sama'
                    else 'usulan' end,
      'alasan', case when h.kode !~ '^\d{6}$' then 'Kode akun "' || h.kode || '" bukan 6 angka; tidak dipotong otomatis.'
                     when h.n_kode > 1 and h.n_teks > 1 then 'Kode muncul lebih dari sekali dengan keterangan berbeda.'
                     when h.ket is null then 'Keterangan (kolom C) kosong; tidak ada instruksi yang bisa diusulkan.'
                     when char_length(h.ket) > 600 then 'Keterangan lebih dari 600 karakter; ringkas dulu sebelum diusulkan.'
                     when char_length(h.ket) < 5 then 'Keterangan terlalu pendek untuk menjadi instruksi.'
                     when h.versi is null then 'Kode belum ada di master: perlu ditinjau sebelum dipakai.'
                     when h.status in ('khusus', 'nonaktif') and h.ket is distinct from h.instruksi then 'Kode berstatus ' || h.status || ' di master; usulan teks perlu keputusan.'
                     when h.ket = coalesce(h.instruksi, '') then null
                     else 'Teks SUM berbeda dengan versi ' || h.versi || '.' end
    ) order by h.ord), '[]'::jsonb),
    'bentrok', coalesce((
      select jsonb_agg(distinct a.kode_akun) from public.master_instruksi a join public.master_instruksi c
        on c.kode_akun = a.kode_akun and c.jenis = a.jenis and c.id > a.id and a.status = 'aktif' and c.status = 'aktif'
       and a.berlaku_mulai is not null and c.berlaku_mulai is not null
       and daterange(a.berlaku_mulai, a.berlaku_sampai, '[]') && daterange(c.berlaku_mulai, c.berlaku_sampai, '[]')
      where a.jenis = 'Telaah Akun'), '[]'::jsonb)
  ) into v_out from h;
  return v_out;
end;
$$;
revoke all on function public.tinjau_master_sum(jsonb) from public, anon;
grant execute on function public.tinjau_master_sum(jsonb) to authenticated;

create or replace function public.usulkan_master(p_baris jsonb, p_alasan text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r jsonb; v_tinjau jsonb; v_n int := 0; v_lewat int := 0; v_lama public.master_instruksi;
begin
  if not aklap.punya_peran('super_admin') then raise exception 'Hanya Super Admin yang dapat mengusulkan master' using errcode = 'insufficient_privilege'; end if;
  if char_length(btrim(coalesce(p_alasan, ''))) < 5 then raise exception 'Tuliskan alasan usulan' using errcode = 'check_violation'; end if;
  v_tinjau := public.tinjau_master_sum(p_baris);
  for r in select * from jsonb_array_elements(v_tinjau->'baris') loop
    if r->>'hasil' not in ('usulan', 'baru') then v_lewat := v_lewat + 1; continue; end if;
    v_lama := aklap.master_terbaru(r->>'kode_akun');
    insert into public.master_instruksi (kode_akun, jenis, instruksi, kondisi, status, alasan)
    values (r->>'kode_akun', 'Telaah Akun', r->>'usulan',
            coalesce(v_lama.kondisi, '{}'::jsonb) || jsonb_build_object('sumber', 'SUM Telaah Akun', 'baris_sum', r->>'baris') || case when r->>'uraian' is not null and v_lama.id is null then jsonb_build_object('nama_sumber', r->>'uraian') else '{}'::jsonb end,
            'ditunda', left(btrim(p_alasan), 300));
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('ditunda', v_n, 'dilewati', v_lewat);
end;
$$;
revoke all on function public.usulkan_master(jsonb, text) from public, anon;
grant execute on function public.usulkan_master(jsonb, text) to authenticated;

-- Simulasi: satker yang memiliki baris Telaah Akun untuk kode ini pada posisi aktif, dikurangi pengecualian unit.
create or replace function public.simulasi_master(p_kode text, p_kecuali text[] default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_kec text[]; v_out jsonb; v_m public.master_instruksi;
begin
  if not aklap.punya_peran('super_admin') then raise exception 'Hanya Super Admin yang dapat menjalankan simulasi' using errcode = 'insufficient_privilege'; end if;
  if p_kode !~ '^\d{6}$' then raise exception 'Kode akun harus 6 angka' using errcode = 'check_violation'; end if;
  v_m := aklap.master_terbaru(p_kode);
  v_kec := coalesce(p_kecuali, (select coalesce(array_agg(x), '{}') from jsonb_array_elements_text(coalesce(v_m.kondisi->'kecuali_satker', '[]'::jsonb)) x));
  with r as (
    select t.kode_satker, s.nama_satker, count(*) n, sum(t.nilai) jml from public.telaah_rincian t join public.satker s using (kode_satker)
    where t.jenis = 'Telaah Akun' and t.dokumen = 'Akun ' || p_kode group by t.kode_satker, s.nama_satker
  )
  select jsonb_build_object('kode_akun', p_kode, 'status_master', v_m.status, 'versi', v_m.versi, 'instruksi', v_m.instruksi, 'kecuali', to_jsonb(v_kec),
    'berlaku_sekarang', v_m.status = 'aktif',
    'satker', coalesce((select jsonb_agg(jsonb_build_object('kode_satker', kode_satker, 'nama_satker', nama_satker, 'baris', n, 'nilai', jml) order by kode_satker) from r where not kode_satker = any (v_kec)), '[]'::jsonb),
    'dikecualikan', coalesce((select jsonb_agg(jsonb_build_object('kode_satker', kode_satker, 'nama_satker', nama_satker, 'baris', n) order by kode_satker) from r where kode_satker = any (v_kec)), '[]'::jsonb)
  ) into v_out;
  return v_out;
end;
$$;
revoke all on function public.simulasi_master(text, text[]) from public, anon;
grant execute on function public.simulasi_master(text, text[]) to authenticated;
