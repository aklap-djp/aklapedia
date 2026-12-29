-- =====================================================================================
-- III-477 III-468 · Kewajiban CaLK ditutup lewat dua jalur, 28 Des 2026. Aman dijalankan berulang.
--   studio : narasi terkait temuan sudah dimasukkan ke laporan, bagian dan periode yang tepat di Aklap Studio
--            (hanya metadata status yang dikirim; isi draf tetap di perangkat).
--   manual : satker pemilik menekan "Sudah diungkapkan dalam CaLK" di Monitor.
-- Dicatat sekali per keputusan (metode, pelaku, waktu, ID keputusan). Tidak ada persetujuan Aklap kedua. Keputusan baru
-- (koreksi) membuka kewajiban baru bila tetap perlu CaLK; catatan lama tetap di riwayat.
-- =====================================================================================

create table if not exists public.calk_pengungkapan (
  id bigint generated always as identity primary key,
  keputusan_id bigint not null references public.tindak_lanjut_keputusan (id),
  id_baris text not null,
  kode_satker text not null,
  metode text not null check (metode in ('studio', 'manual')),
  laporan text check (laporan is null or char_length(laporan) <= 40),
  bagian text check (bagian is null or char_length(bagian) <= 80),
  oleh uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  unique (keputusan_id)
);
create index if not exists calk_pengungkapan_baris_idx on public.calk_pengungkapan (id_baris);

create or replace function aklap.isi_calk_pengungkapan() returns trigger
language plpgsql security definer set search_path = '' as $$
declare k record;
begin
  select x.id, x.id_baris, x.kode_satker, x.perlu_calk, x.tindak_lanjut_id into k from public.tindak_lanjut_keputusan x where x.id = new.keputusan_id;
  if not found then raise exception 'Keputusan tidak ditemukan' using errcode = 'check_violation'; end if;
  if aklap.keputusan_berlaku(k.tindak_lanjut_id) is distinct from k.id then
    raise exception 'Keputusan sudah berubah. Muat ulang untuk melihat keputusan terbaru.' using errcode = 'check_violation';
  end if;
  if not coalesce(k.perlu_calk, false) then raise exception 'Keputusan ini tidak meminta pengungkapan CaLK' using errcode = 'check_violation'; end if;
  new.id_baris := k.id_baris; new.kode_satker := k.kode_satker; new.created_at := now();
  if auth.uid() is not null then new.oleh := auth.uid(); end if;
  return new;
end;
$$;
revoke all on function aklap.isi_calk_pengungkapan() from public, anon, authenticated;
drop trigger if exists aklap_isi_calk_pengungkapan on public.calk_pengungkapan;
create trigger aklap_isi_calk_pengungkapan before insert on public.calk_pengungkapan for each row execute function aklap.isi_calk_pengungkapan();

alter table public.calk_pengungkapan enable row level security;
grant select on public.calk_pengungkapan to authenticated;
grant insert (keputusan_id, metode, laporan, bagian) on public.calk_pengungkapan to authenticated;
drop policy if exists calk_baca on public.calk_pengungkapan;
create policy calk_baca on public.calk_pengungkapan for select to authenticated using (aklap.akun_aktif() and aklap.boleh_baca_satker(kode_satker));
drop policy if exists calk_tutup on public.calk_pengungkapan;
create policy calk_tutup on public.calk_pengungkapan for insert to authenticated
  with check (oleh = auth.uid() and aklap.akun_aktif() and aklap.boleh_satker(kode_satker) and not aklap.punya_peran('super_admin', 'admin_aklap'));

-- III-475: tujuan pengungkapan dipilih Super Admin saat memutus (periode LK = tanggal akhir periode laporan, bagian CaLK,
-- catatan untuk satker, usulan redaksi). 'peta' = tujuan belum jelas, menunggu pemetaan. Catatan internal tidak di sini.
alter table public.tindak_lanjut_keputusan add column if not exists calk_periode date;
alter table public.tindak_lanjut_keputusan add column if not exists calk_bagian text;
alter table public.tindak_lanjut_keputusan add column if not exists calk_catatan text;
alter table public.tindak_lanjut_keputusan add column if not exists calk_redaksi text;
alter table public.tindak_lanjut_keputusan drop constraint if exists tlk_calk_ok;
alter table public.tindak_lanjut_keputusan add constraint tlk_calk_ok check (
  (calk_bagian is null or calk_bagian ~ '^[a-z][a-z0-9.]{0,30}$')
  and (calk_catatan is null or char_length(calk_catatan) <= 1000)
  and (calk_redaksi is null or char_length(calk_redaksi) <= 4000)
  and (perlu_calk or (calk_periode is null and calk_bagian is null and calk_catatan is null and calk_redaksi is null)));
grant insert (calk_periode, calk_bagian, calk_catatan, calk_redaksi) on public.tindak_lanjut_keputusan to authenticated;
