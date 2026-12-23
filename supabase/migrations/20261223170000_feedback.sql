-- =====================================================================================
-- FDB-01 (paket konsolidasi 23 Des 2026): Aklap Feedback.
-- BELUM dijalankan di proyek produksi. Jalankan setelah disetujui, sebelum frontend tahap 5 di-deploy.
-- Frontend tetap berjalan tanpa tabel ini (halaman Feedback menampilkan "belum aktif").
--
-- * Pengguna aktif mengirim masukan: menu, kategori, isi. Satker dikaitkan dari sesi (cakupan satker tunggal), bukan dari klien.
-- * kunci (uuid dari klien) mencegah rekaman ganda saat kirim diulang; kirim ulang dengan kunci sama ditolak unik.
-- * Pengirim melihat masukannya sendiri beserta status. Pengelola (Super Admin, Admin Aklap) melihat semua dan
--   mengubah status Diterima -> Ditinjau -> Direncanakan -> Selesai. Setiap perubahan status dicatat di feedback_riwayat.
-- * Tidak ada sinkron ke Sheet di sini; bila disetujui, pakai antrean terpisah dari isian telaah.
-- =====================================================================================
create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  kunci uuid not null unique,
  user_id uuid not null default auth.uid() references public.profiles (id),
  kode_satker text,
  menu text not null check (menu in ('Beranda', 'Aklap Monitor', 'Aklap Studio', 'Aklap Library', 'Aklap Journal', 'Aklap Care', 'Aklap Update', 'Lainnya')),
  kategori text not null check (kategori in ('Usulan Fitur', 'Kendala Teknis', 'Perbaikan Materi', 'Tampilan', 'Lainnya')),
  isi text not null check (char_length(btrim(isi)) between 10 and 3000),
  status text not null default 'Diterima' check (status in ('Diterima', 'Ditinjau', 'Direncanakan', 'Selesai')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists feedback_user_idx on public.feedback (user_id, created_at desc);
create index if not exists feedback_status_idx on public.feedback (status, created_at desc);
comment on table public.feedback is 'FDB-01: masukan pengguna untuk Aklapedia. user_id, kode_satker, status awal dan waktu diisi server.';

create table if not exists public.feedback_riwayat (
  id bigint generated always as identity primary key,
  feedback_id bigint not null references public.feedback (id) on delete cascade,
  status_dari text, status_ke text not null,
  oleh uuid references public.profiles (id),
  waktu timestamptz not null default now()
);
create index if not exists feedback_riwayat_idx on public.feedback_riwayat (feedback_id, waktu);

create or replace function aklap.isi_feedback() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null then new.user_id := auth.uid(); end if;
  new.status := 'Diterima'; new.created_at := now(); new.updated_at := now();
  new.kode_satker := (select case when count(*) = 1 then min(r.scope_kode) end from public.user_roles r where r.user_id = new.user_id and r.scope_type = 'satker');
  if (select count(*) from public.feedback f where f.user_id = new.user_id and f.created_at > now() - interval '1 hour') >= 20 then
    raise exception 'Terlalu banyak masukan. Coba lagi dalam satu jam.' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
drop trigger if exists aklap_isi_feedback on public.feedback;
create trigger aklap_isi_feedback before insert on public.feedback for each row execute function aklap.isi_feedback();

create or replace function aklap.riwayat_feedback() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.id <> old.id or new.kunci <> old.kunci or new.user_id <> old.user_id or new.isi <> old.isi or new.menu <> old.menu or new.kategori <> old.kategori
     or new.kode_satker is distinct from old.kode_satker or new.created_at <> old.created_at then
    raise exception 'Hanya status yang boleh diubah' using errcode = 'check_violation';
  end if;
  if new.status is distinct from old.status then
    new.updated_at := now();
    insert into public.feedback_riwayat (feedback_id, status_dari, status_ke, oleh) values (new.id, old.status, new.status, auth.uid());
  end if;
  return new;
end;
$$;
drop trigger if exists aklap_riwayat_feedback on public.feedback;
create trigger aklap_riwayat_feedback before update on public.feedback for each row execute function aklap.riwayat_feedback();
revoke all on function aklap.isi_feedback(), aklap.riwayat_feedback() from public, anon, authenticated;

alter table public.feedback enable row level security;
alter table public.feedback_riwayat enable row level security;
revoke all on public.feedback, public.feedback_riwayat from anon, authenticated;
grant select on public.feedback, public.feedback_riwayat to authenticated;
grant insert (kunci, menu, kategori, isi) on public.feedback to authenticated;
grant update (status) on public.feedback to authenticated;

drop policy if exists fb_baca on public.feedback;
create policy fb_baca on public.feedback for select to authenticated
  using (aklap.akun_aktif() and (user_id = auth.uid() or aklap.punya_peran('super_admin', 'admin_aklap')));
drop policy if exists fb_kirim on public.feedback;
create policy fb_kirim on public.feedback for insert to authenticated with check (aklap.akun_aktif() and user_id = auth.uid());
drop policy if exists fb_status on public.feedback;
create policy fb_status on public.feedback for update to authenticated
  using (aklap.punya_peran('super_admin', 'admin_aklap')) with check (aklap.punya_peran('super_admin', 'admin_aklap'));
drop policy if exists fbr_baca on public.feedback_riwayat;
create policy fbr_baca on public.feedback_riwayat for select to authenticated
  using (exists (select 1 from public.feedback f where f.id = feedback_id));

-- ROLLBACK (menghapus semua masukan dan riwayatnya):
--   drop table if exists public.feedback_riwayat; drop table if exists public.feedback;
--   drop function if exists aklap.isi_feedback(); drop function if exists aklap.riwayat_feedback();
