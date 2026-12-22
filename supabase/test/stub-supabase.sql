-- Tiruan minimal lingkungan Supabase untuk uji lokal dengan PGlite (bukan untuk produksi).
-- Peran, schema auth (users, sessions, uid(), jwt()), dan schema storage seperti di Supabase.
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create role supabase_auth_admin nologin; create role supabase_storage_admin nologin;
create schema auth; create schema storage; create schema extensions;
grant usage on schema auth to anon, authenticated, supabase_auth_admin;
grant usage on schema public to anon, authenticated, service_role, supabase_auth_admin;
create table auth.users (
  id uuid primary key default gen_random_uuid(), email text unique, encrypted_password text not null default '',
  email_confirmed_at timestamptz, created_at timestamptz default now(), updated_at timestamptz default now(),
  raw_app_meta_data jsonb default '{}', raw_user_meta_data jsonb default '{}'
);
create table auth.sessions (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade, created_at timestamptz default now(), updated_at timestamptz default now(), refreshed_at timestamptz);
grant all on auth.users, auth.sessions to supabase_auth_admin;
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select nullif(auth.jwt() ->> 'sub', '')::uuid $$;
create function auth.role() returns text language sql stable as $$ select auth.jwt() ->> 'role' $$;
grant execute on function auth.jwt(), auth.uid(), auth.role() to anon, authenticated;
create table storage.buckets (id text primary key, name text not null, public boolean default false, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text, owner uuid, created_at timestamptz default now());
alter table storage.objects enable row level security;
grant usage on schema storage to anon, authenticated;
grant select, insert, update, delete on storage.objects to anon, authenticated;
