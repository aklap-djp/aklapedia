// III-477 K03: jenis permintaan khusus (tugas, informasi, internal), isi terkunci sesudah terbit, salinan periode baru.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan } from './db.mjs';

const S = await siapkan();
const { db } = S;
const q = (u, sql, p) => S.sebagai(u, (tx) => tx.query(sql, p));
const [s1, s2] = (await db.query('select kode_satker from public.satker order by kode_satker limit 2')).rows.map((x) => x.kode_satker);
const sat = await S.aktif('kh.s1@kemenkeu.go.id'); await S.beri(sat.id, 'user', 'satker', s1);
const sup = await S.aktif('kh.super@kemenkeu.go.id'); await S.beri(sup.id, 'super_admin', 'nasional');
const buat = async (judul, jenis, asal = 'Rocan') => {
  const id = (await q(sup, 'insert into public.mk_permintaan (judul, asal, jenis, perlu_bukti) values ($1, $2, $3, true) returning id', [judul, asal, jenis])).rows[0].id;
  await q(sup, "insert into public.mk_objek (permintaan_id, kode_satker, kunci, rincian) values ($1, $2, $3, '{}')", [id, s1, s1 + '|D01']);
  await q(sup, "update public.mk_permintaan set status = 'terbit' where id = $1", [id]);
  return id;
};

test('K03.1 permintaan internal (Itjen) tidak terbaca satker; tugas Rocan terbaca', async () => {
  const rocan = await buat('Bukti KDP TW III', 'tugas');
  const itjen = await buat('Catatan Itjen KDP', 'internal', 'Itjen');
  const lihat = (await q(sat, 'select id from public.mk_permintaan')).rows.map((x) => Number(x.id));
  assert.ok(lihat.includes(Number(rocan))); assert.ok(!lihat.includes(Number(itjen)));
  const obj = (await q(sat, 'select permintaan_id from public.mk_objek')).rows.map((x) => Number(x.permintaan_id));
  assert.ok(!obj.includes(Number(itjen)), 'objek internal tidak terbaca');
  assert.equal((await q(sup, 'select count(*)::int n from public.mk_permintaan where id = $1', [itjen])).rows[0].n, 1);
});

test('K03.2 informasi tanpa formulir: jawaban ditolak dan tidak masuk verifikasi', async () => {
  const id = await buat('Pemberitahuan jadwal rekon', 'informasi');
  const p = (await db.query('select perlu_verifikasi from public.mk_permintaan where id = $1', [id])).rows[0];
  assert.equal(p.perlu_verifikasi, false);
  const ob = (await db.query('select id from public.mk_objek where permintaan_id = $1', [id])).rows[0].id;
  await assert.rejects(q(sat, "insert into public.mk_respons (objek_id, jawaban, penjelasan) values ($1, 'Sudah ditindaklanjuti', 'Sudah dibaca.')", [ob]), /tidak memerlukan jawaban/);
});

test('K03.3 isi terkunci sesudah terbit; salinan periode baru tidak mengubah yang lama', async () => {
  const id = await buat('Konfirmasi koreksi SPM Semester I', 'tugas');
  const ob = (await db.query('select id from public.mk_objek where permintaan_id = $1', [id])).rows[0].id;
  await q(sat, "insert into public.mk_respons (objek_id, jawaban, penjelasan) values ($1, 'Sudah ditindaklanjuti', 'Sudah dikoreksi melalui SPM.')", [ob]);
  await assert.rejects(q(sup, "update public.mk_permintaan set opsi_jawaban = array['Ya','Tidak'] where id = $1", [id]), /tidak dapat diubah/);
  const baru = (await q(sup, 'select public.salin_mk_permintaan($1, $2, null) v', [id, 'Konfirmasi koreksi SPM TW III'])).rows[0].v;
  await q(sup, "update public.mk_permintaan set perlu_nominal = true where id = $1", [baru]);
  const lama = (await db.query('select judul, perlu_nominal, opsi_jawaban, status from public.mk_permintaan where id = $1', [id])).rows[0];
  assert.equal(lama.judul, 'Konfirmasi koreksi SPM Semester I'); assert.equal(lama.perlu_nominal, false); assert.equal(lama.status, 'terbit');
  const b = (await db.query('select status, salinan_dari, perlu_nominal from public.mk_permintaan where id = $1', [baru])).rows[0];
  assert.equal(b.status, 'draf'); assert.equal(Number(b.salinan_dari), Number(id)); assert.equal(b.perlu_nominal, true);
  assert.equal((await db.query('select count(*)::int n from public.mk_respons where objek_id = $1', [ob])).rows[0].n, 1, 'jawaban lama utuh');
  await assert.rejects(q(sat, 'select public.salin_mk_permintaan($1, null, null)', [id]), /Hanya Super Admin/);
  // Penutupan tetap boleh.
  await q(sup, "update public.mk_permintaan set status = 'tutup' where id = $1", [id]);
});

test('K01.3 satker lain tidak membaca permintaan atau jawaban S1', async () => {
  const lain = await S.aktif('kh.s2@kemenkeu.go.id'); await S.beri(lain.id, 'user', 'satker', s2);
  assert.equal((await q(lain, 'select count(*)::int n from public.mk_objek')).rows[0].n, 0);
  assert.equal((await q(lain, 'select count(*)::int n from public.mk_respons')).rows[0].n, 0);
  assert.equal((await q(lain, 'select count(*)::int n from public.mk_permintaan')).rows[0].n, 0);
});
