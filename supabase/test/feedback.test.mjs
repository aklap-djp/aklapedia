// FDB-01: Aklap Feedback (migration 20261223170000_feedback.sql), diuji dengan PGlite.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { siapkan } from './db.mjs';

const S = await siapkan();
const { db } = S;
const sk = (await db.query("select kode_satker from public.satker order by kode_satker limit 1")).rows[0].kode_satker;
const q = (u, sql, p) => S.sebagai(u, (tx) => tx.query(sql, p));
const a = await S.aktif('fb.satker@kemenkeu.go.id'); await S.beri(a.id, 'user', 'satker', sk);
const b = await S.aktif('fb.lain@kemenkeu.go.id'); await S.beri(b.id, 'user', 'nasional');
const adm = await S.aktif('fb.admin@kemenkeu.go.id'); await S.beri(adm.id, 'admin_aklap', 'nasional');
const kirim = (u, kunci, isi = 'Tombol unduh Excel di Monitor sebaiknya juga ada di Ringkasan.') => q(u, "insert into public.feedback (kunci, menu, kategori, isi) values ($1, 'Aklap Monitor', 'Usulan Fitur', $2) returning id, user_id, kode_satker, status", [kunci, isi]);

test('F01 kirim: server mengisi pengirim, satker dari cakupan, status Diterima; kirim ulang dengan kunci sama tidak membuat rekaman ganda', async () => {
  const k = randomUUID();
  const r = (await kirim(a, k)).rows[0];
  assert.deepEqual({ ...r, id: undefined }, { id: undefined, user_id: a.id, kode_satker: sk, status: 'Diterima' });
  await assert.rejects(kirim(a, k), /duplicate key|unique/);
  assert.equal((await db.query('select count(*)::int n from public.feedback where kunci = $1', [k])).rows[0].n, 1);
  await assert.rejects(q(a, "insert into public.feedback (kunci, menu, kategori, isi) values ($1, 'Aklap Monitor', 'Usulan Fitur', 'pendek')", [randomUUID()]), /check/);
  await assert.rejects(q(a, "insert into public.feedback (kunci, menu, kategori, isi, status) values ($1, 'Aklap Monitor', 'Usulan Fitur', 'Isian sepuluh karakter lebih', 'Selesai')", [randomUUID()]), /permission denied/);
});

test('F02 pengirim hanya melihat masukannya sendiri; pengelola melihat semua dan mengubah status dengan riwayat', async () => {
  await kirim(b, randomUUID(), 'Masukan dari akun lain untuk uji pemisahan.');
  assert.equal((await q(a, 'select count(*)::int n from public.feedback')).rows[0].n, 1);
  assert.equal((await q(adm, 'select count(*)::int n from public.feedback')).rows[0].n, 2);
  const id = (await q(a, 'select id from public.feedback')).rows[0].id;
  const r = await q(a, "update public.feedback set status = 'Selesai' where id = $1 returning id", [id]);
  assert.equal(r.rows.length, 0, 'pengirim tidak bisa mengubah status');
  await q(adm, "update public.feedback set status = 'Ditinjau' where id = $1", [id]);
  await q(adm, "update public.feedback set status = 'Direncanakan' where id = $1", [id]);
  await assert.rejects(q(adm, "update public.feedback set isi = 'Isi diubah pengelola tidak boleh' where id = $1", [id]), /permission denied/);
  const h = (await q(a, 'select status_dari, status_ke from public.feedback_riwayat where feedback_id = $1 order by id', [id])).rows;
  assert.deepEqual(h, [{ status_dari: 'Diterima', status_ke: 'Ditinjau' }, { status_dari: 'Ditinjau', status_ke: 'Direncanakan' }]);
  assert.equal((await q(a, 'select status from public.feedback where id = $1', [id])).rows[0].status, 'Direncanakan');
});
