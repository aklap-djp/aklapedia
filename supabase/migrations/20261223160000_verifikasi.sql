-- =====================================================================================
-- VER-01 (paket konsolidasi 23 Des 2026): keputusan penelaah atas penjelasan satker.
-- BELUM dijalankan di proyek produksi. Jalankan hanya setelah disetujui, sebelum frontend tahap 3 di-deploy.
-- Frontend tetap berjalan tanpa tabel ini (fitur verifikasi disembunyikan bila tabel belum ada).
--
-- Aturan (03-Aturan-Sistem.md bagian 4):
--   * Kondisi sumber, tindak lanjut, dan pengungkapan disimpan terpisah. Tabel ini merekam keputusan penelaah:
--     diterima atau dikembalikan (alasan wajib), dan apakah perlu diungkapkan di CaLK.
--   * Riwayat hanya bertambah: tidak ada update/delete dari klien. Keputusan baru menggantikan yang lama secara logis.
--   * Penelaah = LO, Admin Aklap, atau Super Admin dalam cakupan satker itu. Penelaah tidak boleh memutus kirimannya sendiri.
--   * Satker, penelaah, waktu, dan salinan identitas baris diisi server, bukan dari klien.
-- =====================================================================================
create table if not exists public.tindak_lanjut_keputusan (
  id bigint generated always as identity primary key,
  tindak_lanjut_id bigint not null references public.tindak_lanjut (id) on delete cascade,
  id_baris text not null,
  kode_satker text not null,
  posisi_data date not null,
  keputusan text not null check (keputusan in ('diterima', 'dikembalikan')),
  catatan text check (catatan is null or char_length(btrim(catatan)) <= 2000),
  perlu_calk boolean not null default false,
  penelaah uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  constraint keputusan_alasan_wajib check (keputusan <> 'dikembalikan' or char_length(btrim(coalesce(catatan, ''))) >= 10)
);
create index if not exists tlk_tl_idx on public.tindak_lanjut_keputusan (tindak_lanjut_id, created_at desc);
create index if not exists tlk_satker_idx on public.tindak_lanjut_keputusan (kode_satker, posisi_data);
comment on table public.tindak_lanjut_keputusan is 'VER-01: keputusan penelaah (diterima/dikembalikan, perlu CaLK) atas satu kiriman tindak_lanjut. Hanya bertambah.';

create or replace function aklap.isi_keputusan() returns trigger
language plpgsql security definer set search_path = '' as $$
declare t record;
begin
  select x.id_baris, x.kode_satker, x.posisi_data, x.user_id into t from public.tindak_lanjut x where x.id = new.tindak_lanjut_id;
  if not found then raise exception 'Kiriman tindak lanjut tidak ditemukan' using errcode = 'check_violation'; end if;
  new.id_baris := t.id_baris; new.kode_satker := t.kode_satker; new.posisi_data := t.posisi_data; new.created_at := now();
  -- Fungsi ini SECURITY DEFINER, jadi current_user selalu pemilik fungsi; identitas pemanggil dibaca dari JWT.
  if auth.uid() is not null then
    new.penelaah := auth.uid();
    if t.user_id = auth.uid() then raise exception 'Penelaah tidak boleh memutus kirimannya sendiri' using errcode = 'check_violation'; end if;
  end if;
  return new;
end;
$$;
drop trigger if exists aklap_isi_keputusan on public.tindak_lanjut_keputusan;
create trigger aklap_isi_keputusan before insert on public.tindak_lanjut_keputusan for each row execute function aklap.isi_keputusan();

create or replace function aklap.audit_keputusan() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_logs (actor, event, target, detail)
  values (new.penelaah, 'tindak_lanjut.keputusan', new.id_baris, jsonb_build_object('tindak_lanjut_id', new.tindak_lanjut_id, 'keputusan', new.keputusan, 'perlu_calk', new.perlu_calk, 'kode_satker', new.kode_satker));
  return new;
end;
$$;
drop trigger if exists aklap_audit_keputusan on public.tindak_lanjut_keputusan;
create trigger aklap_audit_keputusan after insert on public.tindak_lanjut_keputusan for each row execute function aklap.audit_keputusan();
revoke all on function aklap.isi_keputusan(), aklap.audit_keputusan() from public, anon, authenticated;

alter table public.tindak_lanjut_keputusan enable row level security;
revoke all on public.tindak_lanjut_keputusan from anon, authenticated;
grant select on public.tindak_lanjut_keputusan to authenticated;
grant insert (tindak_lanjut_id, keputusan, catatan, perlu_calk) on public.tindak_lanjut_keputusan to authenticated;
grant select on public.tindak_lanjut_keputusan to service_role;

-- Satker melihat keputusan atas satkernya (termasuk alasan pengembalian); penelaah dalam cakupan juga.
drop policy if exists tlk_baca on public.tindak_lanjut_keputusan;
create policy tlk_baca on public.tindak_lanjut_keputusan for select to authenticated using (aklap.boleh_satker(kode_satker));
drop policy if exists tlk_putus on public.tindak_lanjut_keputusan;
create policy tlk_putus on public.tindak_lanjut_keputusan for insert to authenticated
  with check (penelaah = auth.uid() and aklap.punya_peran('super_admin', 'admin_aklap', 'lo') and aklap.boleh_satker(kode_satker));

-- ROLLBACK (bila perlu dibatalkan; menghapus seluruh riwayat keputusan):
--   drop table if exists public.tindak_lanjut_keputusan;
--   drop function if exists aklap.isi_keputusan(); drop function if exists aklap.audit_keputusan();
