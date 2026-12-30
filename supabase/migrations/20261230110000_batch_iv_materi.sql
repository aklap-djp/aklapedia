-- =====================================================================================
-- Batch IV tahap 3 (Materi), 30 Des 2026.
--   IV-023  Pemetaan tautan manual ditutup (lihat 20261230100000). Rute materi per kode akun kini dari data paket terkurasi.
--   IV-025/026  Tabel rute_materi: satu baris per kode akun Telaah Akun berisi tujuan materi (topik, jurnal, telusur,
--               pengecualian unit, saran bab CaLK). Isi awal dipasang Super Admin lewat pasang_rute_materi() dari berkas
--               internal (tidak disimpan di repositori). Tanpa isi, pintasan memakai pemetaan jenis bawaan; temuan tetap terbaca.
-- =====================================================================================
create table if not exists public.rute_materi (
  kode text primary key check (kode ~ '^\d{6}$'),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  versi text not null,
  diubah_oleh uuid default auth.uid(),
  updated_at timestamptz not null default now()
);
comment on table public.rute_materi is 'IV-026: rute materi per kode akun dari paket Batch IV. Dibaca semua akun aktif; diubah hanya lewat pasang_rute_materi.';
alter table public.rute_materi enable row level security;
revoke all on public.rute_materi from anon, authenticated;
grant select on public.rute_materi to authenticated;
drop policy if exists rute_baca on public.rute_materi;
create policy rute_baca on public.rute_materi for select to authenticated using (aklap.akun_aktif());

create or replace function public.pasang_rute_materi(p_versi text, p_data jsonb) returns integer
language plpgsql security definer set search_path = '' as $$
declare x jsonb; n integer := 0;
begin
  if not aklap.punya_peran('super_admin') then raise exception 'Hanya Super Admin' using errcode = 'insufficient_privilege'; end if;
  if jsonb_typeof(p_data) <> 'array' then raise exception 'Data harus larik' using errcode = 'check_violation'; end if;
  for x in select * from jsonb_array_elements(p_data) loop
    if coalesce(x->>'kode', '') !~ '^\d{6}$' then raise exception 'Kode tidak sah: %', x->>'kode' using errcode = 'check_violation'; end if;
    insert into public.rute_materi (kode, data, versi) values (x->>'kode', x - 'kode', p_versi)
    on conflict (kode) do update set data = excluded.data, versi = excluded.versi, diubah_oleh = auth.uid(), updated_at = now();
    n := n + 1;
  end loop;
  insert into public.audit_logs (actor, event, detail) values (auth.uid(), 'rute_materi.pasang', jsonb_build_object('versi', p_versi, 'jumlah', n));
  return n;
end;
$$;
revoke all on function public.pasang_rute_materi(text, jsonb) from public, anon;
grant execute on function public.pasang_rute_materi(text, jsonb) to authenticated;
-- Pemulihan: drop function public.pasang_rute_materi(text, jsonb); drop table public.rute_materi;
