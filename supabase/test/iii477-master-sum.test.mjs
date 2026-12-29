// III-477 I04: master dari SUM Telaah Akun, simulasi per satker, antrean tinjau (PGlite, RLS asli, data sintetis 97xxxx).
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan } from './db.mjs';

const S = await siapkan();
const { db } = S;
const q = (u, sql, p) => S.sebagai(u, (tx) => tx.query(sql, p));
const sup = await S.aktif('ms.super@kemenkeu.go.id'); await S.beri(sup.id, 'super_admin', 'nasional');
const adm = await S.aktif('ms.admin@kemenkeu.go.id'); await S.beri(adm.id, 'admin_aklap', 'nasional');
const [s1, s2] = (await db.query('select kode_satker from public.satker order by kode_satker limit 2')).rows.map((r) => r.kode_satker);
const tinjau = async (b) => (await q(sup, 'select public.tinjau_master_sum($1::jsonb) r', [JSON.stringify(b)])).rows[0].r;
const K = '970131', INS = 'Lakukan reklasifikasi Bahan Baku ke Barang Persediaan Konsumsi.';

test('I04.1 kode dengan aturan aktif: satu instruksi; simulasi menunjukkan satker yang akan menerima', async () => {
  await q(sup, "insert into public.master_instruksi (kode_akun, status, instruksi, kondisi, alasan) values ($1, 'aktif', $2, $3, 'Uji I04')", [K, INS, JSON.stringify({ nama_sumber: 'Bahan Baku', kecuali_satker: [s2] })]);
  for (const [k, v] of [[s1, 100], [s1, 50], [s2, 70]]) await db.query("insert into public.telaah_rincian (id, urut, kode_satker, jenis, dokumen, uraian, nilai) values ($1, 90000 + $2, $3, 'Telaah Akun', $4, 'Bahan Baku uji', $5)", ['tms-' + k + v, v, k, 'Akun ' + K, v]);
  const r = await tinjau([{ kode_akun: K, uraian: 'Bahan Baku', keterangan: INS, baris: 5 }]);
  assert.equal(r.baris[0].hasil, 'sama'); assert.equal(r.baris[0].instruksi_berlaku, INS);
  const sim = (await q(sup, 'select public.simulasi_master($1) r', [K])).rows[0].r;
  assert.equal(sim.berlaku_sekarang, true);
  assert.deepEqual(sim.satker.map((x) => x.kode_satker), [s1]); assert.equal(sim.satker[0].baris, 2);
  assert.deepEqual(sim.dikecualikan.map((x) => x.kode_satker), [s2], 'pengecualian unit berlaku');
  await assert.rejects(q(adm, 'select public.simulasi_master($1)', [K]), /Hanya Super Admin/);
});

test('I04.3 instruksi kosong, kode asing, kode ganda dan aturan aktif tumpang tindih masuk tinjauan dengan alasan', async () => {
  await q(sup, "insert into public.master_instruksi (kode_akun, status, instruksi, berlaku_mulai, berlaku_sampai, alasan) values ('970132', 'aktif', 'Jelaskan saldo akun uji pertama.', '2026-12-01', '2027-06-30', 'Uji jendela 1')");
  await q(sup, "insert into public.master_instruksi (kode_akun, status, instruksi, berlaku_mulai, alasan) values ('970132', 'aktif', 'Jelaskan saldo akun uji kedua.', '2027-03-01', 'Uji jendela 2')");
  const r = await tinjau([
    { kode_akun: '970133', keterangan: '' },
    { kode_akun: '97013', keterangan: 'Kode lima digit.' },
    { kode_akun: '970134', keterangan: 'Teks pertama untuk kode ganda.' },
    { kode_akun: '970134', keterangan: 'Teks kedua untuk kode ganda.' },
    { kode_akun: '970135', keterangan: 'Kode baru yang belum ada di master.' },
    { kode_akun: K, keterangan: 'Lakukan reklasifikasi Bahan Baku ke Persediaan Konsumsi sebelum tutup buku.' }
  ]);
  const h = Object.fromEntries(r.baris.map((x) => [x.kode_akun + ':' + x.hasil, x.alasan]));
  assert.match(h['970133:kosong'], /kosong/); assert.match(h['97013:kode_tidak_sah'], /bukan 6 angka/);
  assert.ok(h['970134:ganda']); assert.match(h['970135:baru'], /belum ada/); assert.match(h[K + ':usulan'], /berbeda dengan versi 1/);
  assert.deepEqual(r.bentrok, ['970132']);
});

test('I04.3 usulan disimpan sebagai Ditunda, tidak aktif otomatis; riwayat lama tetap memuat redaksinya', async () => {
  await assert.rejects(q(sup, 'select public.usulkan_master($1::jsonb, $2)', ['[]', '']), /alasan/);
  const u = (await q(sup, 'select public.usulkan_master($1::jsonb, $2) r', [JSON.stringify([
    { kode_akun: K, keterangan: 'Lakukan reklasifikasi Bahan Baku ke Persediaan Konsumsi sebelum tutup buku.', baris: 5 },
    { kode_akun: '970133', keterangan: '' }, { kode_akun: '970135', uraian: 'Akun baru uji', keterangan: 'Kode baru yang belum ada di master.' }]), 'Usulan dari SUM uji'])).rows[0].r;
  assert.deepEqual(u, { ditunda: 2, dilewati: 1 });
  const v = (await db.query('select versi, status, instruksi, kondisi from public.master_instruksi where kode_akun = $1 order by versi', [K])).rows;
  assert.deepEqual(v.map((x) => [x.versi, x.status]), [[1, 'aktif'], [2, 'ditunda']]);
  assert.equal(v[0].instruksi, INS, 'versi lama tidak berubah'); assert.equal(v[1].kondisi.sumber, 'SUM Telaah Akun');
  assert.deepEqual(v[1].kondisi.kecuali_satker, [s2], 'pengecualian dibawa ke versi usulan');
  // Satker hanya melihat versi aktif: usulan ditunda tidak tampil sebagai instruksi.
  const sat = await S.aktif('ms.satker@kemenkeu.go.id'); await S.beri(sat.id, 'user', 'satker', s1);
  assert.deepEqual((await q(sat, 'select versi from public.master_instruksi where kode_akun = $1', [K])).rows.map((x) => x.versi), [1]);
  // Simulasi membaca versi usulan (ditunda): siapa yang akan menerima bila diaktifkan, tanpa memberi tugas sekarang.
  const sim = (await q(sup, 'select public.simulasi_master($1) r', [K])).rows[0].r;
  assert.equal(sim.status_master, 'ditunda'); assert.equal(sim.berlaku_sekarang, false); assert.deepEqual(sim.satker.map((x) => x.kode_satker), [s1]);
});
