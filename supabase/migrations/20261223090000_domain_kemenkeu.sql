-- =====================================================================================
-- Domain pendaftaran diganti dari @pajak.go.id ke @kemenkeu.go.id (23 Des 2026, atas keputusan pemilik).
-- Hanya pendaftaran BARU yang dibatasi ke @kemenkeu.go.id. Akun @pajak.go.id yang sudah ada tetap bisa masuk,
-- lupa password, dan memakai peran serta cakupannya, karena hook dan trigger ini hanya berjalan saat akun dibuat.
-- Hook di Authentication > Hooks tetap menunjuk fungsi yang sama, jadi tidak perlu diatur ulang.
-- =====================================================================================

-- Profil boleh beralamat @kemenkeu.go.id (baru) atau @pajak.go.id (akun yang sudah ada).
alter table public.profiles drop constraint if exists profiles_email_check;
alter table public.profiles add constraint profiles_email_check
  check (email = lower(email) and email ~ '^[a-z0-9!#$%&''*+/=?^_`{|}~.-]+@(kemenkeu|pajak)\.go\.id$');

create or replace function public.hook_before_user_created(event jsonb) returns jsonb
language plpgsql stable set search_path = '' as $$
declare
  email text := lower(btrim(coalesce(event -> 'user' ->> 'email', '')));
begin
  if email ~ '^[a-z0-9!#$%&''*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&''*+/=?^_`{|}~-]+)*@kemenkeu\.go\.id$' then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object('error', jsonb_build_object('http_code', 403, 'message', 'Gunakan alamat email kedinasan @kemenkeu.go.id.'));
end;
$$;
grant execute on function public.hook_before_user_created(jsonb) to supabase_auth_admin;
revoke execute on function public.hook_before_user_created(jsonb) from authenticated, anon, public;

-- Lapisan kedua di samping hook: akun baru dengan email di luar @kemenkeu.go.id dibatalkan.
create or replace function aklap.user_baru() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if lower(coalesce(new.email, '')) !~ '@kemenkeu\.go\.id$' then
    raise exception 'Domain email tidak diizinkan' using errcode = 'check_violation';
  end if;
  insert into public.profiles (id, email, status) values (new.id, lower(new.email), 'pending') on conflict (id) do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'user') on conflict do nothing;
  insert into public.audit_logs (actor, event, target) values (new.id, 'akun.dibuat', null);
  return new;
end;
$$;
revoke all on function aklap.user_baru() from public, anon, authenticated;
