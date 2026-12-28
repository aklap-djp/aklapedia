// Basis data uji: PostgreSQL 16 (PGlite, WASM) dengan tiruan schema auth/storage Supabase, lalu migration Aklapedia apa adanya.
import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export async function siapkan({ seed = true, berkasSeed = path.join(ROOT, 'supabase/seed/sintetis.sql') } = {}) {
  const db = new PGlite();
  await db.exec(fs.readFileSync(path.join(ROOT, 'supabase/test/stub-supabase.sql'), 'utf8'));
  for (const f of fs.readdirSync(path.join(ROOT, 'supabase/migrations')).sort()) await db.exec(fs.readFileSync(path.join(ROOT, 'supabase/migrations', f), 'utf8'));
  if (seed) await db.exec(fs.readFileSync(berkasSeed, 'utf8'));

  /* Meniru Supabase Auth: membuat akun (sebagai supabase_auth_admin), mengisi password, membuat sesi. */
  const daftar = async (email) => {
    const r = await db.transaction(async (tx) => { await tx.exec('set local role supabase_auth_admin'); return tx.query('insert into auth.users (email) values ($1) returning id', [email]); });
    return r.rows[0].id;
  };
  const setPassword = (id) => db.transaction(async (tx) => { await tx.exec('set local role supabase_auth_admin'); await tx.query("update auth.users set encrypted_password = '$2a$10$hashtiruan' where id = $1", [id]); });
  const sesi = async (id, umurJam = 0) => (await db.query(`insert into auth.sessions (user_id, created_at) values ($1, now() - ($2 || ' hours')::interval) returning id`, [id, String(umurJam)])).rows[0].id;
  const aktif = async (email) => { const id = await daftar(email); await setPassword(id); return { id, sid: await sesi(id) }; };
  /* III-477: satu akun Satker aktif per kode. Uji yang memberi kode yang sama ke akun baru meniru penggantian resmi:
     pemegang lama dilepas lebih dahulu (lihat putuskan_permohonan_satker untuk jalur sebenarnya). */
  const beri = async (id, role, scope_type = null, scope_kode = null) => {
    if (role === 'user' && scope_type === 'satker') await db.query("delete from public.user_roles where role = 'user' and scope_type = 'satker' and scope_kode = $1 and user_id <> $2", [scope_kode, id]);
    return beriLangsung(id, role, scope_type, scope_kode);
  };
  const beriLangsung = (id, role, scope_type = null, scope_kode = null) => db.query('insert into public.user_roles (user_id, role, scope_type, scope_kode) values ($1, $2, $3, $4)', [id, role, scope_type, scope_kode]);
  /* Menjalankan query sebagai pengguna portal (peran authenticated + klaim JWT), atau anon. */
  const sebagai = (u, fn) => db.transaction(async (tx) => {
    const klaim = u ? { sub: u.id, role: 'authenticated', session_id: u.sid } : { role: 'anon' };
    await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(klaim)]);
    await tx.exec(`set local role ${u ? 'authenticated' : 'anon'}`);
    return fn(tx);
  });
  return { db, daftar, setPassword, sesi, aktif, beri, sebagai };
}
