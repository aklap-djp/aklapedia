// III-463 N463.1–3: master Telaah Akun dipasang oleh public.pasang_master_awal (aman diulang, tidak menimpa suntingan sah).
// Isi 53 kode bersifat internal dan tidak ada di repositori: uji mekanisme memakai master sintetis berbentuk sama;
// uji isi asli berjalan bila berkas internal tersedia (AKLAP_MASTER53=/jalur/master-53-isi.json).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { siapkan } from './db.mjs';

const S = await siapkan();
const { db } = S;
const q = (u, sql, p) => S.sebagai(u, (tx) => tx.query(sql, p));
const sup = await S.aktif('m53.super@kemenkeu.go.id'); await S.beri(sup.id, 'super_admin', 'nasional');
const adm = await S.aktif('m53.admin@kemenkeu.go.id'); await S.beri(adm.id, 'admin_aklap', 'nasional');
const sk = (await db.query('select kode_satker from public.satker order by kode_satker limit 1')).rows[0].kode_satker;
const sat = await S.aktif('m53.satker@kemenkeu.go.id'); await S.beri(sat.id, 'user', 'satker', sk);
const terbaru = async (u = null, awalan = '') => (await (u ? q(u, 'select * from public.master_instruksi') : db.query('select * from public.master_instruksi'))).rows
  .filter((r) => r.kode_akun.startsWith(awalan))
  .reduce((m, r) => { if (!m.has(r.kode_akun) || m.get(r.kode_akun).versi < r.versi) m.set(r.kode_akun, r); return m; }, new Map());

// Master sintetis: 46 aktif, 1 khusus, 6 nonaktif dengan kode 97xxxx (bukan kode asli).
const sintetis = Array.from({ length: 53 }, (_, i) => {
  const kode = String(970000 + i), status = i < 46 ? 'aktif' : i === 46 ? 'khusus' : 'nonaktif';
  return { kode, status, instruksi: status === 'aktif' ? `Jelaskan saldo akun uji ${kode}.` : null, kondisi: { nama_sumber: 'Akun uji ' + i, kecuali_satker: i === 3 ? ['990001'] : [], tindakan: 'Penjelasan', daduk: 'Opsional' } };
});

test('N463.1 pasang master: 53 kode unik, 46/1/6, tanpa tugas; hanya Super Admin (atau migrasi) yang memasang', async () => {
  await assert.rejects(q(adm, 'select public.pasang_master_awal($1::jsonb)', [JSON.stringify(sintetis)]), /Hanya Super Admin/);
  const r = (await q(sup, 'select public.pasang_master_awal($1::jsonb) r', [JSON.stringify(sintetis)])).rows[0].r;
  assert.deepEqual(r, { baru: 53, konflik: 0 });
  const t = await terbaru(null, '97');
  const n = (s) => [...t.values()].filter((x) => x.status === s).length;
  assert.equal(t.size, 53); assert.deepEqual([n('aktif'), n('khusus'), n('nonaktif')], [46, 1, 6]);
  assert.equal((await db.query('select count(*)::int n from public.tindak_lanjut')).rows[0].n, 0);
});

test('N463.1 pasang ulang dua kali: tanpa duplikat; suntingan sah tetap berlaku dan perbedaannya ditandai konflik', async () => {
  await q(sup, 'insert into public.master_instruksi (kode_akun, jenis, instruksi, status, alasan) values ($1, $2, $3, $4, $5)', ['970001', 'Telaah Akun', 'Jelaskan saldo akun uji setelah koreksi Super Admin.', 'aktif', 'Uji suntingan sah']);
  await q(sup, 'select public.pasang_master_awal($1::jsonb)', [JSON.stringify(sintetis)]);
  const r = (await q(sup, 'select public.pasang_master_awal($1::jsonb) r', [JSON.stringify(sintetis)])).rows[0].r;
  assert.equal(r.baru, 0);
  const jumlah = (await db.query("select kode_akun, count(*)::int n from public.master_instruksi where kode_akun like '97%' group by kode_akun")).rows;
  assert.ok(jumlah.every((x) => x.n === (x.kode_akun === '970001' ? 2 : 1)));
  const t = await terbaru(null, '97');
  assert.match(t.get('970001').instruksi, /setelah koreksi/); assert.ok(t.get('970001').konflik); assert.equal(t.get('970002').konflik, null);
});

test('N463.3 satker hanya membaca kebijakan aktif; khusus dan nonaktif tidak tampil, pengecualian unit tersimpan', async () => {
  const t = await terbaru(sat, '97');
  assert.equal(t.size, 46);
  assert.ok([...t.values()].every((x) => x.status === 'aktif' && x.instruksi.length >= 5));
  assert.deepEqual((await terbaru(null, '97')).get('970003').kondisi.kecuali_satker, ['990001']);
});

const berkas = process.env.AKLAP_MASTER53 || '/mnt/project-files/aklapedia-dokumen/batch-III-477/master-53-isi.json';
test('N463.2 isi asli (opsional, berkas internal): 46/1/6, pengecualian hanya dua kode, 425132 ke 425999', { skip: !fs.existsSync(berkas) }, async () => {
  const asli = JSON.parse(fs.readFileSync(berkas, 'utf8'));
  await q(sup, 'select public.pasang_master_awal($1::jsonb)', [JSON.stringify(asli)]);
  const kode = new Set(asli.map((x) => x.kode)), t = new Map([...(await terbaru()).entries()].filter(([k]) => kode.has(k)));
  const n = (s) => [...t.values()].filter((x) => x.status === s).length;
  assert.equal(t.size, 53); assert.deepEqual([n('aktif'), n('khusus'), n('nonaktif')], [46, 1, 6]);
  assert.equal(t.get('218111').status, 'khusus');
  assert.deepEqual([...t.values()].filter((x) => (x.kondisi.kecuali_satker || []).length).map((x) => x.kode_akun).sort(), ['117121', '593121']);
  assert.match(t.get('425132').instruksi || '', /425999/);
  assert.ok((t.get('411617').instruksi || '').length > 5);
});
