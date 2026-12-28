-- =====================================================================================
-- III-477 A07 · Perbaikan pemeriksaan tautan pengumpulan LK final, 28 Des 2026. Aman dijalankan berulang.
-- Pola lama memakai pengulangan {1,1500}; PostgreSQL membatasi pengulangan regex sampai 255, sehingga setiap simpan
-- tautan ditolak dengan galat "invalid repetition count". Panjang kini diperiksa terpisah.
-- =====================================================================================
alter table public.setelan_pengumpulan drop constraint if exists setelan_pengumpulan_tautan_check;
alter table public.setelan_pengumpulan drop constraint if exists setelan_tautan_ok;
alter table public.setelan_pengumpulan add constraint setelan_tautan_ok
  check (char_length(tautan) <= 1600 and tautan ~ '^https://[A-Za-z0-9-]+\.sharepoint\.com/[^[:space:]<>"]+$');
