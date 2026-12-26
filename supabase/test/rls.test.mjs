// Uji RLS dan aturan basis data Aklapedia (Supabase PostgreSQL), memakai PGlite. Supabase Auth sendiri (OTP, email) tidak diuji di sini.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { siapkan } from './db.mjs';

const S = await siapkan();
const { db } = S;
const tolak = async (p, re) => { await assert.rejects(p, re); };
const hitung = (u, tabel) => S.sebagai(u, async (tx) => (await tx.query(`select count(*)::int n from public.${tabel}`)).rows[0].n);
const total = async (tabel) => (await db.query(`select count(*)::int n from public.${tabel}`)).rows[0].n;
const satkerSatu = (await db.query("select kode_satker, kode_kanwil from public.satker where kode_kanwil <> '-' order by kode_satker limit 1")).rows[0];
const barisTA = async (kode, sama = true) => (await db.query(`select id from public.telaah_rincian where jenis = 'Telaah Akun' and kode_satker ${sama ? '=' : '<>'} $1 order by urut limit 1`, [kode])).rows[0].id;

test('hook Before User Created: hanya domain persis kemenkeu.go.id untuk pendaftaran baru', async () => {
  const cek = async (email) => (await db.query('select public.hook_before_user_created($1::jsonb) r', [JSON.stringify({ user: { email } })])).rows[0].r;
  for (const e of ['nama@kemenkeu.go.id', 'Nama.Pegawai@KEMENKEU.GO.ID', ' a.b@kemenkeu.go.id ']) assert.deepEqual(await cek(e), {}, e);
  for (const e of ['a@gmail.com', 'a@sub.kemenkeu.go.id', 'a@kemenkeu.go.id.evil.example', 'a@evilkemenkeu.go.id', 'a@kemenkeu.go.idx', 'a@@kemenkeu.go.id', 'a.@kemenkeu.go.id', '@kemenkeu.go.id', '', 'a b@kemenkeu.go.id']) {
    const r = await cek(e); assert.equal(r.error.http_code, 403, e);
  }
  // Hanya Supabase Auth yang boleh memanggil hook.
  await tolak(S.sebagai(null, (tx) => tx.query("select public.hook_before_user_created('{}'::jsonb)")), /permission denied/);
});

test('trigger akun baru: profil pending, peran user tanpa cakupan; domain lain gagal dibuat', async () => {
  const id = await S.daftar('Baru.Satu@kemenkeu.go.id');
  const p = (await db.query('select email, status from public.profiles where id = $1', [id])).rows[0];
  assert.deepEqual(p, { email: 'baru.satu@kemenkeu.go.id', status: 'pending' });
  const r = (await db.query('select role, scope_type from public.user_roles where user_id = $1', [id])).rows;
  assert.deepEqual(r, [{ role: 'user', scope_type: null }]);
  await tolak(S.daftar('luar@gmail.com'), /Domain email tidak diizinkan/);
  await tolak(S.daftar('a@kemenkeu.go.id.evil.example'), /Domain email tidak diizinkan/);
  await tolak(S.daftar('baru.dua@pajak.go.id'), /Domain email tidak diizinkan/);
});

test('domain @kemenkeu.go.id: pendaftaran baru @pajak.go.id ditolak, akun @pajak.go.id lama tetap utuh', async () => {
  const cek = async (email) => (await db.query('select public.hook_before_user_created($1::jsonb) r', [JSON.stringify({ user: { email } })])).rows[0].r;
  assert.equal((await cek('pegawai@pajak.go.id')).error.http_code, 403);
  assert.match((await cek('pegawai@pajak.go.id')).error.message, /@kemenkeu\.go\.id/);
  // Akun lama dibuat dengan aturan domain sebelum migrasi 20261223090000, lalu migrasi itu dijalankan lagi.
  const baru = fs.readFileSync(new URL('../migrations/20261223090000_domain_kemenkeu.sql', import.meta.url), 'utf8');
  await db.exec(baru.replaceAll('@kemenkeu\\.go\\.id', '@pajak\\.go\\.id'));
  const lama = await S.aktif('lama.satu@pajak.go.id'); await S.beri(lama.id, 'super_admin');
  await db.exec(baru);
  assert.equal((await db.query('select status from public.profiles where id = $1', [lama.id])).rows[0].status, 'active');
  assert.ok(await hitung(lama, 'profiles') > 1, 'Super Admin lama tetap membaca data');
  await tolak(S.daftar('lama.dua@pajak.go.id'), /Domain email tidak diizinkan/);
});

test('anon dan sesi OTP sebelum password tidak bisa membaca data apa pun', async () => {
  for (const t of ['satker', 'telaah_rekap', 'telaah_rincian', 'data_posisi', 'care_contacts', 'announcements', 'tindak_lanjut', 'profiles', 'user_roles', 'audit_logs']) {
    await tolak(S.sebagai(null, (tx) => tx.query(`select * from public.${t} limit 1`)), /permission denied/, t);
  }
  const id = await S.daftar('otp.saja@kemenkeu.go.id');
  await S.beri(id, 'user', 'nasional');
  const u = { id, sid: await S.sesi(id) };
  for (const t of ['satker', 'telaah_rekap', 'telaah_rincian', 'data_posisi', 'care_contacts']) assert.equal(await hitung(u, t), 0, t);
  assert.equal(await S.sebagai(u, async (tx) => (await tx.query('select public.status_akun() s')).rows[0].s), 'pending');
  // Setelah password dibuat (Supabase updateUser), trigger mengaktifkan akun dan data cakupan terbaca.
  await S.setPassword(id);
  assert.equal(await hitung(u, 'telaah_rekap'), await total('telaah_rekap'));
});

test('cakupan: tanpa cakupan = kosong; satker; kanwil; nasional', async () => {
  const kosong = await S.aktif('tanpa.cakupan@kemenkeu.go.id');
  assert.equal(await hitung(kosong, 'telaah_rekap'), 0);
  assert.equal(await hitung(kosong, 'telaah_rincian'), 0);
  assert.equal(await hitung(kosong, 'data_posisi'), 1, 'posisi data tetap terbaca');
  const sk = await S.aktif('satker.satu@kemenkeu.go.id'); await S.beri(sk.id, 'user', 'satker', satkerSatu.kode_satker);
  const kodeSk = await S.sebagai(sk, async (tx) => (await tx.query('select distinct kode_satker from public.telaah_rincian')).rows.map((r) => r.kode_satker));
  assert.deepEqual(kodeSk, [satkerSatu.kode_satker]);
  const kw = await S.aktif('lo.satu@kemenkeu.go.id'); await S.beri(kw.id, 'user', 'kanwil', satkerSatu.kode_kanwil);
  const kws = await S.sebagai(kw, async (tx) => (await tx.query('select distinct kode_kanwil from public.satker')).rows.map((r) => r.kode_kanwil));
  assert.deepEqual(kws, [satkerSatu.kode_kanwil]);
  const nas = await S.aktif('nasional.satu@kemenkeu.go.id'); await S.beri(nas.id, 'admin_aklap', 'nasional');
  assert.equal(await hitung(nas, 'telaah_rincian'), await total('telaah_rincian'));
  // email @kemenkeu.go.id saja tidak memberi peran admin
  assert.equal(await S.sebagai(kosong, async (tx) => (await tx.query("select count(*)::int n from public.akses_saya() where role <> 'user'")).rows[0].n), 0);
});

test('eskalasi peran dan ubah status sendiri ditolak', async () => {
  const u = await S.aktif('nakal@kemenkeu.go.id');
  await tolak(S.sebagai(u, (tx) => tx.query("insert into public.user_roles (user_id, role, scope_type, approved_by) values ($1, 'super_admin', 'nasional', $1)", [u.id])), /row-level security/);
  await tolak(S.sebagai(u, (tx) => tx.query("update public.profiles set status = 'active' where id = $1", [u.id])), /permission denied/);
  await tolak(S.sebagai(u, (tx) => tx.query('update public.user_roles set role = $2 where user_id = $1', [u.id, 'super_admin'])), /permission denied/);
  await tolak(S.sebagai(u, (tx) => tx.query("insert into public.telaah_rekap (kode_satker) values ('999999')")), /permission denied/);
  await tolak(S.sebagai(u, (tx) => tx.query('delete from public.telaah_rincian')), /permission denied/);
  // nama boleh diubah sendiri
  await S.sebagai(u, (tx) => tx.query("update public.profiles set nama = 'Pegawai Uji' where id = $1", [u.id]));
  // Super admin boleh memberi peran, dan tercatat di audit
  const sa = await S.aktif('super@kemenkeu.go.id'); await S.beri(sa.id, 'super_admin');
  await S.sebagai(sa, (tx) => tx.query("insert into public.user_roles (user_id, role, scope_type, approved_by) values ($1, 'admin_aklap', 'nasional', $2)", [u.id, sa.id]));
  const a = (await db.query("select event, actor from public.audit_logs where event = 'peran.insert' and target = $1 order by id desc limit 1", [u.id])).rows[0];
  assert.equal(a.actor, sa.id);
});

test('tindak lanjut: dalam cakupan saja; satker, pengisi, dan salinan baris diisi server', async () => {
  const sk = await S.aktif('satker.dua@kemenkeu.go.id'); await S.beri(sk.id, 'user', 'satker', satkerSatu.kode_satker);
  const lain = await S.aktif('orang.lain@kemenkeu.go.id');
  const milik = await barisTA(satkerSatu.kode_satker), asing = await barisTA(satkerSatu.kode_satker, false);
  const kirim = (u, id, extra = '') => S.sebagai(u, (tx) => tx.query(`insert into public.tindak_lanjut (id_baris, status, penjelasan${extra ? ', ' + extra.split('=')[0] : ''}) values ($1, 'Akan diperbaiki', 'Penjelasan uji yang cukup panjang'${extra ? ', ' + extra.split('=')[1] : ''})`, [id]));
  await tolak(kirim(sk, asing), /Baris tidak ditemukan/);
  await tolak(kirim(sk, 'r999999'), /Baris tidak ditemukan/);
  await tolak(kirim(sk, milik, "kode_satker='999999'"), /permission denied/);
  await tolak(kirim(sk, milik, `user_id='${lain.id}'`), /permission denied/);
  await kirim(sk, milik);
  const r = (await db.query('select * from public.tindak_lanjut order by id desc limit 1')).rows[0];
  assert.equal(r.kode_satker, satkerSatu.kode_satker); assert.equal(r.user_id, sk.id); assert.ok(r.uraian);
  assert.equal(await hitung(lain, 'tindak_lanjut'), 0, 'orang lain tidak melihat isian');
  assert.equal(await hitung(sk, 'tindak_lanjut'), 1);
  await tolak(S.sebagai(sk, (tx) => tx.query("insert into public.tindak_lanjut (id_baris, status, penjelasan) values ($1, 'Asal', 'Penjelasan uji yang cukup panjang')", [milik])), /check constraint/);
  await tolak(S.sebagai(sk, (tx) => tx.query("insert into public.tindak_lanjut (id_baris, status, penjelasan) values ($1, 'Lainnya', 'pendek')", [milik])), /check constraint/);
});

test('batas sesi 12 jam dan akun nonaktif ditegakkan di basis data', async () => {
  const u = await S.aktif('sesi.lama@kemenkeu.go.id'); await S.beri(u.id, 'user', 'nasional');
  assert.ok(await hitung(u, 'telaah_rekap') > 0);
  const tua = { id: u.id, sid: await S.sesi(u.id, 13) };
  assert.equal(await hitung(tua, 'telaah_rekap'), 0, 'sesi lebih dari 12 jam');
  assert.equal(await hitung({ id: u.id, sid: '00000000-0000-0000-0000-000000000000' }, 'telaah_rekap'), 0, 'session_id palsu');
  const lain = await S.aktif('pemilik.sesi@kemenkeu.go.id');
  assert.equal(await hitung({ id: u.id, sid: lain.sid }, 'telaah_rekap'), 0, 'sesi milik orang lain');
  await db.query("update public.profiles set status = 'disabled' where id = $1", [u.id]);
  assert.equal(await hitung(u, 'telaah_rekap'), 0, 'nonaktif');
  await S.setPassword(u.id);
  assert.equal((await db.query('select status from public.profiles where id = $1', [u.id])).rows[0].status, 'disabled', 'reset password tidak mengaktifkan akun nonaktif');
});

test('konten: draf hanya untuk editor; direktori LO hanya untuk pengguna aktif', async () => {
  await db.query("insert into public.announcements (id, judul, terbit, status) values ('draf-uji', 'Draf', '2026-12-22', 'draft'), ('terbit-uji', 'Terbit', '2026-12-22', 'published')");
  const u = await S.aktif('pembaca@kemenkeu.go.id');
  const ed = await S.aktif('editor@kemenkeu.go.id'); await S.beri(ed.id, 'admin_aklap');
  assert.deepEqual(await S.sebagai(u, async (tx) => (await tx.query('select id from public.announcements order by id')).rows.map((r) => r.id)), ['terbit-uji']);
  assert.equal(await hitung(ed, 'announcements'), 2);
  await tolak(S.sebagai(u, (tx) => tx.query("insert into public.announcements (id, judul, terbit) values ('x-uji', 'x', '2026-12-22')")), /row-level security/);
  await S.sebagai(ed, (tx) => tx.query("insert into public.announcements (id, judul, terbit, status) values ('ed-uji', 'Dari editor', '2026-12-22', 'published')"));
  await tolak(S.sebagai(ed, (tx) => tx.query("insert into public.announcements (id, judul, terbit, url) values ('ed-uji2', 'x', '2026-12-22', 'javascript:alert(1)')")), /check constraint/);
  assert.ok(await hitung(u, 'care_contacts') > 0);
  const p = { id: await S.daftar('pending.lo@kemenkeu.go.id') }; p.sid = await S.sesi(p.id);
  assert.equal(await hitung(p, 'care_contacts'), 0);
  assert.equal(await hitung(u, 'audit_logs'), 0, 'audit hanya admin');
});

test('storage: bucket dokumen-internal privat; unduh hanya pengguna aktif, unggah hanya editor', async () => {
  assert.equal((await db.query("select public from storage.buckets where id = 'dokumen-internal'")).rows[0].public, false);
  await db.query("insert into storage.objects (bucket_id, name) values ('dokumen-internal', 'panduan.pdf')");
  const u = await S.aktif('baca.dok@kemenkeu.go.id');
  const ed = await S.aktif('unggah.dok@kemenkeu.go.id'); await S.beri(ed.id, 'admin_aklap');
  const n = (x) => S.sebagai(x, async (tx) => (await tx.query("select count(*)::int n from storage.objects where bucket_id = 'dokumen-internal'")).rows[0].n);
  assert.equal(await n(null), 0, 'anon');
  assert.equal(await n(u), 1);
  await tolak(S.sebagai(u, (tx) => tx.query("insert into storage.objects (bucket_id, name) values ('dokumen-internal', 'x.pdf')")), /row-level security/);
  await S.sebagai(ed, (tx) => tx.query("insert into storage.objects (bucket_id, name) values ('dokumen-internal', 'y.pdf')"));
});
