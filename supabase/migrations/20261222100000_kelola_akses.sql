-- Aklapedia: pendukung halaman Kelola akses (admin/).
-- 1. Super Admin dapat menonaktifkan atau mengaktifkan kembali akun lewat fungsi ini; pengguna tetap tidak bisa
--    mengubah status sendiri (trigger aklap.jaga_profil).
-- 2. Super Admin terakhir tidak bisa dicabut, agar portal tidak kehilangan pengelola.

create or replace function public.atur_status_akun(p_user uuid, p_status text) returns text
language plpgsql security definer set search_path = '' as $$
declare v_lama text; v_pw timestamptz;
begin
  if not aklap.punya_peran('super_admin') then
    raise exception 'Hanya Super Admin yang dapat mengubah status akun' using errcode = 'insufficient_privilege';
  end if;
  if p_status not in ('active', 'disabled') then raise exception 'Status tidak dikenal' using errcode = 'check_violation'; end if;
  if p_user = auth.uid() then raise exception 'Status akun sendiri tidak dapat diubah' using errcode = 'insufficient_privilege'; end if;
  select p.status, p.password_set_at into v_lama, v_pw from public.profiles p where p.id = p_user for update;
  if not found then raise exception 'Akun tidak ditemukan' using errcode = 'no_data_found'; end if;
  if p_status = 'active' and v_pw is null then
    raise exception 'Akun belum membuat password, jadi belum bisa diaktifkan' using errcode = 'check_violation';
  end if;
  if v_lama <> p_status then update public.profiles set status = p_status where id = p_user; end if;
  return p_status;
end;
$$;
revoke all on function public.atur_status_akun(uuid, text) from public, anon;
grant execute on function public.atur_status_akun(uuid, text) to authenticated;

create or replace function aklap.jaga_super_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.role = 'super_admin' and not exists (
    select 1 from public.user_roles r join public.profiles p on p.id = r.user_id
    where r.role = 'super_admin' and r.id <> old.id and p.status = 'active'
  ) then
    raise exception 'Super Admin terakhir tidak dapat dicabut' using errcode = 'insufficient_privilege';
  end if;
  return old;
end;
$$;
revoke all on function aklap.jaga_super_admin() from public, anon, authenticated;
drop trigger if exists aklap_jaga_super_admin on public.user_roles;
create trigger aklap_jaga_super_admin before delete on public.user_roles for each row execute function aklap.jaga_super_admin();
