// III-477 III-465: pemicu menurut periode kewajiban. PGlite, RLS asli, data sintetis.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan } from './db.mjs';

const S = await siapkan();
const { db } = S;
const q = (u, sql, p) => S.sebagai(u, (tx) => tx.query(sql, p));
const sk = (await db.query('select kode_satker from public.satker order by kode_satker limit 1')).rows[0].kode_satker;
const sat = await S.aktif('p.satker@kemenkeu.go.id'); await S.beri(sat.id, 'user', 'satker', sk);
const sup = await S.aktif('p.super@kemenkeu.go.id'); await S.beri(sup.id, 'super_admin', 'nasional');
const posisi = (p, lk = null) => db.query("update public.data_posisi set posisi = $1, posisi_jenis = case when $2::text is null then posisi_jenis - 'jenis_lk' else posisi_jenis || jsonb_build_object('jenis_lk', $2::text) end where id = 1", [p, lk]);
const master = (kode, pemicu, tindakan = 'Progres') => q(sup, "insert into public.master_instruksi (kode_akun, status, instruksi, kondisi, alasan) values ($1, 'aktif', 'Jelaskan progres penyelesaian saldo akun ini.', $2, 'Uji III-465')", [kode, JSON.stringify({ pemicu, tindakan, daduk: 'Opsional' })]);
let u0 = 96000;
// Kode akun (bukan kode satker), disimpan sebagai konstanta.
const AKUN = { kdp: '136111', hibah: '218211', kas: '111611', persediaan: '117911' };
const baris = async (kode) => { const id = 'tp-' + (++u0); await db.query("insert into public.telaah_rincian (id, urut, kode_satker, jenis, dokumen, uraian, nilai) values ($1, $2, $3, 'Telaah Akun', $4, 'uji', 100)", [id, u0, sk, 'Akun ' + kode]); return id; };
const kirim = (id) => q(sat, "insert into public.tindak_lanjut (id_baris, status, penjelasan) values ($1, 'Akan diperbaiki', 'Progres penyelesaian saldo periode ini.')", [id]);
const terima = async (id) => {
  const tl = (await db.query('select id from public.tindak_lanjut where id_baris = $1 order by id desc limit 1', [id])).rows[0].id;
  const v = (await db.query('select max(id) v from public.tindak_lanjut_keputusan where tindak_lanjut_id = $1', [tl])).rows[0].v;
  await q(sup, "insert into public.tindak_lanjut_keputusan (tindak_lanjut_id, keputusan, versi_dasar) values ($1, 'diterima', $2)", [tl, v]);
};
const kunci = async (pemicu, p, lk = null) => (await db.query('select aklap.periode_kewajiban($1, $2, $3) k', [pemicu, p, lk])).rows[0].k;

test('periode_kewajiban: kunci per jenis LK, bulan, akhir tahun dan pengingat', async () => {
  assert.equal(await kunci('Tiap LK · III-465', '2026-07-10'), 'SMT1-2026');
  assert.equal(await kunci('Tiap LK · III-465', '2026-10-07'), 'TW3-2026');
  assert.equal(await kunci('Tiap LK · III-465', '2026-12-07'), 'TW3-2026');
  assert.equal(await kunci('Tiap LK · III-465', '2027-01-15'), 'THN-U-2026');
  assert.equal(await kunci('Tiap LK · III-465', '2027-03-02', 'audited'), 'THN-A-2026');
  assert.equal(await kunci('Setiap bulan', '2026-11-05'), 'BLN-2026-10');
  assert.equal(await kunci('Setiap bulan', '2026-11-30'), 'BLN-2026-11');
  assert.equal(await kunci('Sesudah 31 Des · P12–14', '2026-12-07'), 'TUNDA');
  assert.equal(await kunci('Sesudah 31 Des · P12–14', '2026-12-31'), 'AKHIR-2026');
  assert.equal(await kunci('Sesudah 31 Des · P12–14', '2027-01-01'), 'AKHIR-2026');
  assert.equal(await kunci('P11 pengingat · P12–14 wajib nihil', '2026-12-07'), 'PENGINGAT');
  assert.equal(await kunci('P11 pengingat · P12–14 wajib nihil', '2027-02-10'), 'NIHIL-2026');
});

test('N465.1 KDP sekali per jenis LK (Unaudited dan Audited terpisah), hibah sekali per bulan; impor harian tidak menggandakan', async () => {
  await master(AKUN.kdp, 'Tiap LK · III-465'); await master(AKUN.hibah, 'Setiap bulan');
  const kdp = await baris(AKUN.kdp), hib = await baris(AKUN.hibah);
  await posisi('2026-10-07'); await kirim(kdp); await terima(kdp);
  await posisi('2026-10-08'); await assert.rejects(kirim(kdp), /sudah diterima/);
  await posisi('2027-01-15'); await kirim(kdp); await terima(kdp);
  await posisi('2027-01-16'); await assert.rejects(kirim(kdp), /sudah diterima/);
  await posisi('2027-03-02', 'audited'); await kirim(kdp);
  assert.deepEqual((await db.query('select periode_kewajiban p from public.tindak_lanjut where id_baris = $1 order by id', [kdp])).rows.map((x) => x.p), ['TW3-2026', 'THN-U-2026', 'THN-A-2026']);
  await posisi('2026-11-05'); await kirim(hib); await terima(hib);
  await posisi('2026-11-20'); await assert.rejects(kirim(hib), /sudah diterima/);
  await posisi('2026-12-03'); await kirim(hib);
  await posisi('2026-12-07');
});

test('N465.2 akun akhir tahun tidak ditanyakan selama Desember berjalan; P12 lalu P13 dengan saldo sama tidak diulang', async () => {
  await master(AKUN.kas, 'Sesudah 31 Des · P12–14', 'Penjelasan');
  const kas = await baris(AKUN.kas);
  await posisi('2026-12-07'); await assert.rejects(kirim(kas), /sesudah 31 Desember/);
  await posisi('2026-12-31'); await kirim(kas); await terima(kas);
  await posisi('2027-01-20'); await assert.rejects(kirim(kas), /sudah diterima/);
  await posisi('2026-12-07');
});

test('N465.3 117911 dan 139111: pengingat lalu wajib nihil, tanpa formulir jawaban', async () => {
  await master(AKUN.persediaan, 'P11 pengingat · P12–14 wajib nihil', 'Tanpa respons');
  const per = await baris(AKUN.persediaan);
  await assert.rejects(kirim(per), /tidak memerlukan jawaban/);
  await posisi('2027-01-10'); await assert.rejects(kirim(per), /tidak memerlukan jawaban/);
  assert.equal((await q(sat, 'select public.periode_baris($1) k', [per])).rows[0].k, 'NIHIL-2026');
  await posisi('2026-12-07');
});
