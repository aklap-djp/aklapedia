-- III-463 (28 Des 2026): master Telaah Akun langsung terisi dari lampiran E, 53 kode.
-- 46 kebijakan Rutin aktif, 218111 dijalurkan khusus (pemeriksaan internal III-471), 6 kode nonaktif.
-- Migrasi berulang aman: kode yang sudah punya versi (hasil suntingan sah) tidak ditimpa; isi yang berbeda dari
-- master dicatat sebagai konflik untuk Super Admin, tanpa membuat dua versi berlaku bersamaan.
-- Kebijakan aktif tidak otomatis menimbulkan tugas: tugas hanya muncul dari impor posisi yang memenuhi pemicu.

alter table public.master_instruksi drop constraint if exists master_instruksi_status_check;
alter table public.master_instruksi add constraint master_instruksi_status_check check (status in ('aktif', 'ditunda', 'nonaktif', 'khusus'));
alter table public.master_instruksi add column if not exists konflik jsonb;
comment on column public.master_instruksi.konflik is 'III-463: isi master lampiran E yang berbeda dari versi tersimpan saat migrasi; ditampilkan khusus untuk kode itu ke Super Admin.';

-- Isi master (53 kode) TIDAK disimpan di repositori publik: dokumen acuan bersifat internal. Isinya dipasang dengan
-- menjalankan berkas internal migrasi-master53-isi.sql (memanggil fungsi di bawah) lewat SQL Editor.
create or replace function public.pasang_master_awal(data jsonb, mulai date default date '2026-12-01') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare baru int; konflik int;
begin
  if auth.uid() is not null and not aklap.punya_peran('super_admin') then raise exception 'Hanya Super Admin atau migrasi yang memasang master.'; end if;
  drop table if exists pg_temp.master_awal;
  create temporary table master_awal (kode text primary key, instruksi text, status text, kondisi jsonb);
  insert into master_awal (kode, instruksi, status, kondisi)
  select x.kode, x.instruksi, x.status, x.kondisi from jsonb_to_recordset(data) as x(kode text, instruksi text, status text, kondisi jsonb);
  -- Kode tanpa versi apa pun: pasang versi pertama dari master.
  insert into public.master_instruksi (kode_akun, jenis, instruksi, kondisi, status, berlaku_mulai, alasan)
  select m.kode, 'Telaah Akun', m.instruksi, m.kondisi, m.status, mulai, 'III-477: master operasional 53 kode, lampiran E (monitoring Desember atas P11 2026)'
  from master_awal m where not exists (select 1 from public.master_instruksi x where x.kode_akun = m.kode and x.jenis = 'Telaah Akun');
  get diagnostics baru = row_count;
  -- Kode yang sudah punya versi lain: catat konflik pada versi terbaru bila isi atau status berbeda dari master.
  update public.master_instruksi t set konflik = jsonb_build_object('master', jsonb_build_object('instruksi', m.instruksi, 'status', m.status, 'kondisi', m.kondisi), 'dicatat', now())
  from master_awal m
  where t.kode_akun = m.kode and t.jenis = 'Telaah Akun'
    and t.versi = (select max(y.versi) from public.master_instruksi y where y.kode_akun = m.kode and y.jenis = 'Telaah Akun')
    and t.alasan not like 'III-477: master operasional 53 kode%'
    and (coalesce(t.instruksi, '') <> coalesce(m.instruksi, '') or t.status <> m.status);
  get diagnostics konflik = row_count;
  drop table if exists pg_temp.master_awal;
  return jsonb_build_object('baru', baru, 'konflik', konflik);
end;
$$;
revoke all on function public.pasang_master_awal(jsonb, date) from public, anon;
grant execute on function public.pasang_master_awal(jsonb, date) to authenticated;
