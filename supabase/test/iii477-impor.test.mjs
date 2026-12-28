// III-477 tahap 3: paket bercakupan (III-470), ID temuan stabil (I03), tambahan nominal (III-467), Nercob dua tahap (I02). PGlite, RLS sungguhan.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan } from './db.mjs';

const S = await siapkan();
const { db } = S;
const q = (u, sql, p) => S.sebagai(u, (tx) => tx.query(sql, p));
const sup = await S.aktif('i.super@kemenkeu.go.id'); await S.beri(sup.id, 'super_admin', 'nasional');
const sup2 = await S.aktif('i.super2@kemenkeu.go.id'); await S.beri(sup2.id, 'super_admin', 'nasional');
const [s1, s2] = (await db.query('select kode_satker from public.satker order by kode_satker limit 2')).rows.map((r) => r.kode_satker);
const sat = await S.aktif('i.satker@kemenkeu.go.id'); await S.beri(sat.id, 'user', 'satker', s1);
let n = 900;
const sidik = () => (n++).toString(16).padStart(64, '0');
const aktifId = async () => ((await db.query("select id from public.impor_paket where status = 'aktif'")).rows[0] || {}).id ?? null;
const posisi = async () => (await db.query('select posisi::text, posisi_jenis from public.data_posisi')).rows[0];

/* Paket bercakupan. rows: [{kode_satker, jenis, dokumen, tanggal, uraian, nilai, akun, hanya_rekon}] */
const paket = async (u, pos, cakupan, rows, extra = {}) => {
  const id = (await q(u, 'insert into public.impor_paket (nama_berkas, sidik, posisi, versi_pengurai, jumlah_satker, jumlah_rincian, cakupan, nercob_id) values ($1,$2,$3,$4,0,$5,$6,$7) returning id',
    ['uji-cakupan.xlsx', extra.sidik || sidik(), pos, 'cetakan-1', rows.length, cakupan, extra.nercob || null])).rows[0].id;
  let u0 = 0;
  for (const r of rows) await q(u, 'insert into public.impor_rincian (paket_id, urut, kode_satker, jenis, dokumen, tanggal, uraian, nilai, akun, hanya_rekon) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',
    [id, ++u0, r.kode_satker, r.jenis, r.dokumen ?? null, r.tanggal ?? null, r.uraian ?? null, r.nilai ?? null, r.akun ?? null, !!r.hanya_rekon]);
  return id;
};
const banding = async (id, u = sup) => (await q(u, 'select public.bandingkan_impor($1) b', [id])).rows[0].b;
const terbit = async (id, u = sup, alasan = null, lama = false) => (await q(u, 'select public.terbitkan_impor($1, $2, $3, $4) t', [id, await aktifId(), lama, alasan])).rows[0].t;
const rinci = async (jenis) => (await db.query('select * from public.telaah_rincian where jenis = $1 order by urut', [jenis])).rows;

const A = 'Kode Akun vs BMN', B = 'TDK', C = 'UYBDT'; // A tahunan: satker boleh menjelaskan.
const barisA = (k, x) => ({ kode_satker: k, jenis: A, dokumen: 'BA-' + x, tanggal: '01-12-2026', uraian: 'BAST uji ' + x, nilai: 1000 * x });

let awal;
test('N470.1 kategori tanpa berkas menahan terbit; nihil hanya pada jenisnya; pakai sebelumnya mempertahankan tanggal asli', async () => {
  awal = await posisi();
  const jumlahC = (await rinci(C)).length;
  assert.ok(jumlahC > 0, 'data sintetis punya UYBDT');
  const p = await paket(sup, '2026-12-27', [A, B, C], [barisA(s1, 1), barisA(s1, 2), barisA(s2, 3)]);
  const b = await banding(p);
  assert.deepEqual(b.kategori.belum.sort(), [B, C].sort());
  await assert.rejects(terbit(p), /Kategori belum diputuskan: .*TDK/);
  assert.equal((await posisi()).posisi, awal.posisi, 'posisi aktif tidak berganti');
  await assert.rejects(q(sat, "select public.putuskan_kategori($1, 'TDK', 'nihil')", [p]), /Hanya Super Admin/);
  await assert.rejects(q(sup, "select public.putuskan_kategori($1, $2, 'nihil')", [p, A]), /sudah punya berkas/);
  await q(sup, "select public.putuskan_kategori($1, 'TDK', 'nihil')", [p]);
  await q(sup, "select public.putuskan_kategori($1, 'UYBDT', 'sebelumnya')", [p]);
  const k = (await db.query('select keputusan_kategori k from public.impor_paket where id = $1', [p])).rows[0].k;
  assert.equal(k.TDK.pilihan, 'nihil'); assert.equal(k.TDK.oleh, sup.id); assert.ok(k.TDK.pada);
  const t = await terbit(p);
  assert.equal(t.status, 'terbit');
  assert.equal((await rinci(A)).length, 3); assert.equal((await rinci(B)).length, 0); assert.equal((await rinci(C)).length, jumlahC);
  const pj = (await posisi()).posisi_jenis;
  assert.equal(pj[A], '2026-12-27'); assert.equal(pj[B], '2026-12-27'); assert.equal(pj[C], awal.posisi, 'UYBDT mempertahankan posisi asli');
  // Jenis di luar cakupan tidak dikosongkan.
  assert.ok((await rinci('Telaah Akun')).length > 0);
  const rek = (await db.query('select jumlah from public.telaah_rekap where kode_satker = $1', [s1])).rows[0].jumlah;
  assert.equal(rek[A], 2); assert.equal(rek[B], 0);
});

test('N470.2 berkas gagal dibaca tidak menjadi nihil; posisi aktif utuh', async () => {
  const sebelum = await rinci(A);
  const p = await paket(sup, '2026-12-28', [A], []);
  await assert.rejects(terbit(p), /Kategori belum diputuskan: Kode Akun vs BMN/);
  assert.deepEqual((await rinci(A)).map((r) => r.id), sebelum.map((r) => r.id));
  await q(sup, "update public.impor_paket set status = 'batal' where id = $1", [p]);
});

let idA1;
test('I03.1 urutan baris diacak dan impor ulang: ID dan keputusan tetap, tanpa tugas baru', async () => {
  idA1 = (await rinci(A)).find((r) => r.dokumen === 'BA-1').id;
  await q(sat, "insert into public.tindak_lanjut (id_baris, status, penjelasan) values ($1, 'Akan diperbaiki', 'Penjelasan uji impor ulang.')", [idA1]);
  const ids = (await rinci(A)).map((r) => r.id).sort();
  const p = await paket(sup, '2026-12-28', [A], [barisA(s2, 3), barisA(s1, 2), barisA(s1, 1)]);
  const b = await banding(p);
  assert.equal(b.tetap, 3); assert.equal(b.baru, 0); assert.equal(b.hilang, 0);
  await terbit(p);
  assert.deepEqual((await rinci(A)).map((r) => r.id).sort(), ids);
  assert.equal((await db.query('select count(*)::int n from public.tindak_lanjut where id_baris = $1', [idA1])).rows[0].n, 1);
});

test('N467.1 sudah dijelaskan 10, naik 15, impor 15 lagi: satu tambahan 5 saja', async () => {
  const x = { ...barisA(s1, 1), nilai: 1500 };
  const p = await paket(sup, '2026-12-29', [A], [x, barisA(s1, 2), barisA(s2, 3)]);
  const b = await banding(p);
  assert.equal(b.berubah, 1); assert.equal(b.baru, 0);
  await terbit(p);
  let r = (await rinci(A)).find((y) => y.id === idA1);
  assert.equal(Number(r.nilai), 1500); assert.equal(Number(r.nilai_dijelaskan), 1000); assert.equal(Number(r.tambahan), 500);
  const p2 = await paket(sup, '2026-12-30', [A], [x, barisA(s1, 2), barisA(s2, 3)]);
  await terbit(p2);
  r = (await rinci(A)).find((y) => y.id === idA1);
  assert.equal(Number(r.tambahan), 500, 'impor ulang tidak menggandakan tambahan');
  assert.equal((await db.query('select count(*)::int n from public.tindak_lanjut where id_baris = $1', [idA1])).rows[0].n, 1);
});

test('N467.2 turun ke 7 tidak ditanya ulang; tanda berubah ditinjau', async () => {
  let p = await paket(sup, '2026-12-31', [A], [{ ...barisA(s1, 1), nilai: 700 }, barisA(s1, 2), barisA(s2, 3)]);
  await terbit(p);
  let r = (await rinci(A)).find((y) => y.id === idA1);
  assert.equal(r.tambahan, null); assert.equal(r.tinjau, null);
  p = await paket(sup, '2027-01-01', [A], [{ ...barisA(s1, 1), nilai: -700 }, barisA(s1, 2), barisA(s2, 3)]);
  await terbit(p);
  r = (await rinci(A)).find((y) => y.id === idA1);
  assert.equal(r.id, idA1); assert.equal(r.tinjau, 'tanda_berubah'); assert.equal(r.tambahan, null);
});

test('I03.2 dokumen dipecah menjadi dua: pasangan ragu masuk tinjauan, bukti tidak terhapus', async () => {
  const p = await paket(sup, '2027-01-02', [A], [{ ...barisA(s1, 2), nilai: 1200 }, { ...barisA(s1, 2), nilai: 800 }, barisA(s2, 3), { ...barisA(s1, 1), nilai: -700 }]);
  const b = await banding(p);
  assert.ok(b.ambigu >= 1); assert.ok(b.tinjau.pasangan_ragu >= 1);
  await terbit(p);
  const dua = (await rinci(A)).filter((r) => r.dokumen === 'BA-2');
  assert.equal(dua.length, 2); assert.ok(dua.some((r) => r.tinjau === 'pasangan_ragu'));
  assert.equal((await db.query('select count(*)::int n from public.tindak_lanjut where id_baris = $1', [idA1])).rows[0].n, 1);
});

test('I03.3 dua pemeriksa dari dasar sama: satu terbit; pemulihan beralasan menjaga jawaban baru', async () => {
  const dasar = await aktifId();
  const pa = await paket(sup, '2027-01-03', [A], [barisA(s1, 2), barisA(s2, 3)]);
  const pb = await paket(sup2, '2027-01-03', [A], [barisA(s2, 3)]);
  await q(sup, 'select public.terbitkan_impor($1, $2, false, null)', [pa, dasar]);
  await assert.rejects(q(sup2, 'select public.terbitkan_impor($1, $2, false, null)', [pb, dasar]), /sudah berubah sejak pratinjau/);
  // Jawaban baru setelah terbit pa, lalu pulihkan versi sebelumnya.
  const id2 = (await rinci(A)).find((r) => r.dokumen === 'BA-2').id;
  await q(sat, "insert into public.tindak_lanjut (id_baris, status, penjelasan) values ($1, 'Akan diperbaiki', 'Jawaban setelah terbit pa.')", [id2]);
  await assert.rejects(q(sup, 'select public.terbitkan_impor($1, $2, true, $3)', [dasar, pa, 'singkat']), /wajib disertai alasan/);
  const t = (await q(sup, 'select public.terbitkan_impor($1, $2, true, $3) t', [dasar, pa, 'Uji pemulihan I03.3 karena paket salah'])).rows[0].t;
  assert.equal(t.ringkasan.pemulihan, true);
  assert.equal((await db.query('select count(*)::int n from public.tindak_lanjut where id_baris = $1', [id2])).rows[0].n, 1, 'jawaban tetap ada');
  const log = (await db.query("select actor, detail from public.audit_logs where event = 'impor.pulihkan' order by id desc limit 1")).rows[0];
  assert.equal(log.actor, sup.id); assert.match(log.detail.alasan, /paket salah/);
});

test('I01.3 unggah ulang isi sama memakai draf yang ada: tidak ada dua draf atau dua terbit', async () => {
  const sd = sidik();
  const p = await paket(sup, '2027-01-04', [A], [barisA(s1, 1)], { sidik: sd });
  await assert.rejects(paket(sup, '2027-01-04', [A], [barisA(s1, 1)], { sidik: sd }), /duplicate key|impor_paket_draf_sidik/);
  await terbit(p);
  const t2 = (await q(sup, 'select public.terbitkan_impor($1, $2, false, null) t', [p, await aktifId()])).rows[0].t;
  assert.equal(t2.status, 'sudah_aktif');
  assert.equal((await db.query("select count(*)::int n from public.audit_logs where event = 'impor.terbit' and target = $1", [String(p)])).rows[0].n, 1);
});

/* ---------- I02 Nercob dua tahap ---------- */
const X = '970101', Y = '970102';
const nercob = async (pos, akun) => {
  const id = (await q(sup, "insert into public.nercob_posisi (tingkat, posisi, sidik, nama_berkas) values ('e1', $1, $2, 'nercob-e1.xlsx') returning id", [pos, sidik()])).rows[0].id;
  for (const [k, d, kr] of akun) await q(sup, 'insert into public.nercob_akun (nercob_id, kode_akun, debit, kredit) values ($1,$2,$3,$4)', [id, k, d, kr]);
  return id;
};
test('I02.3 pertama kali tanpa pembanding: basis awal diminta, tidak ada satker wajib menjawab', async () => {
  for (const k of [X, Y]) await q(sup, "insert into public.master_instruksi (kode_akun, status, instruksi, alasan) values ($1, 'aktif', 'Jelaskan saldo akun uji.', 'Uji Nercob')", [k]);
  const n0 = await nercob('2026-12-27', [[X, 100, 0], [Y, 70, 0]]);
  const b = (await q(sup, 'select public.bandingkan_nercob($1) b', [n0])).rows[0].b;
  assert.equal(b.basis_awal_diperlukan, true);
  assert.ok(b.akun.every((a) => a.perlu_rincian === false));
  await q(sup, 'select public.jadikan_dasar_nercob($1)', [n0]);
});

let n1;
test('I02.1 X 100 → 130, Y tetap: hanya X diminta rinciannya', async () => {
  n1 = await nercob('2026-12-28', [[X, 130, 0], [Y, 70, 0]]);
  const b = (await q(sup, 'select public.bandingkan_nercob($1) b', [n1])).rows[0].b;
  const ax = b.akun.find((a) => a.kode_akun === X), ay = b.akun.find((a) => a.kode_akun === Y);
  assert.equal(Number(ax.selisih), 30); assert.equal(ax.perlu_rincian, true); assert.match(ax.alasan, /berubah/);
  assert.equal(ay.status, 'sama'); assert.equal(ay.perlu_rincian, false);
});

test('I02.2 rincian 60 + 69 menahan terbit; setelah 60 + 70 cocok, terbit; Telaah Akun Y tetap utuh', async () => {
  const ta = 'Telaah Akun';
  const lamaY = await q(sup, 'select 1');
  // Telaah Akun lama untuk akun Y dibawa.
  await db.query("insert into public.telaah_rincian (id, urut, kode_satker, jenis, dokumen, uraian, nilai) values ('tuji-y', 99999, $1, 'Telaah Akun', $2, 'Akun Y uji', 70)", [s2, 'Akun ' + Y]);
  const rows = (v) => [{ kode_satker: s1, jenis: ta, dokumen: 'Akun ' + X, uraian: 'X satu', nilai: 60, akun: X }, { kode_satker: s2, jenis: ta, dokumen: 'Akun ' + X, uraian: 'X dua', nilai: v, akun: X }];
  let p = await paket(sup, '2027-01-05', [ta], rows(69), { nercob: n1 });
  let b = await banding(p);
  assert.equal(Number(b.rekonsiliasi.find((x) => x.kode_akun === X).selisih), 1);
  await assert.rejects(terbit(p), /belum cocok dengan Nercob: 970101 selisih 1/);
  await q(sup, "update public.impor_paket set status = 'batal' where id = $1", [p]);
  p = await paket(sup, '2027-01-05', [ta], rows(70), { nercob: n1 });
  await terbit(p);
  const t = await rinci(ta);
  assert.equal(t.filter((r) => r.dokumen === 'Akun ' + X).length, 2);
  assert.ok(t.some((r) => r.id === 'tuji-y'), 'Telaah Akun akun Y yang tidak diminta tetap');
  assert.equal((await db.query('select status from public.nercob_posisi where id = $1', [n1])).rows[0].status, 'sah');
  void lamaY;
});

test('I02 rincian akun yang tidak diminta harus dikeluarkan dulu', async () => {
  const n2 = await nercob('2026-12-29', [[X, 140, 0], [Y, 70, 0]]);
  const p = await paket(sup, '2027-01-06', ['Telaah Akun'], [{ kode_satker: s1, jenis: 'Telaah Akun', dokumen: 'Akun ' + Y, nilai: 70, akun: Y }], { nercob: n2 });
  await assert.rejects(terbit(p), /akun yang tidak diminta/);
});

/* ---------- III-464 tautan koreksi akun ---------- */
test('N464.1 koreksi 970151 ke 970159 dengan nilai sama pada satker yang sama: penjelasan lama tertaut, tidak diminta ulang', async () => {
  const ta = 'Telaah Akun';
  await q(sup, "insert into public.master_instruksi (kode_akun, status, instruksi, alasan) values ('970151', 'aktif', 'Koreksi SSBP ke akun 970159 dan lampirkan buktinya.', 'Uji III-464'), ('970159', 'aktif', 'Jelaskan transaksi yang mendasari pendapatan tersebut.', 'Uji III-464')");
  let p = await paket(sup, '2027-01-07', [ta], [{ kode_satker: s1, jenis: ta, dokumen: 'Akun 970151', uraian: 'Sewa uji', nilai: 500, akun: '970151' }]);
  await terbit(p);
  const asal = (await rinci(ta)).find((r) => r.dokumen === 'Akun 970151');
  await q(sat, "insert into public.tindak_lanjut (id_baris, status, penjelasan) values ($1, 'Sudah diperbaiki', 'Sudah dikoreksi SSBP ke akun tujuan.')", [asal.id]);
  p = await paket(sup, '2027-01-08', [ta], [{ kode_satker: s1, jenis: ta, dokumen: 'Akun 970159', uraian: 'Pendapatan lain uji', nilai: 500, akun: '970159' }]);
  await terbit(p);
  const tuj = (await rinci(ta)).find((r) => r.dokumen === 'Akun 970159');
  assert.equal(tuj.tautan_asal, asal.id); assert.equal(tuj.tautan_status, 'pasti'); assert.equal(Number(tuj.nilai_dijelaskan), 500); assert.equal(tuj.tambahan, null);
  const t = (await db.query('select status, alasan from public.tautan_temuan where tujuan_id = $1', [tuj.id])).rows[0];
  assert.equal(t.status, 'pasti'); assert.match(t.alasan, /970151.*970159/);
  assert.equal((await q(sat, 'select count(*)::int n from public.tautan_temuan')).rows[0].n, 1, 'satker membaca tautan unitnya');
});

test('N464.2 nilai sama tanpa penjelasan asal tidak ditautkan; dua calon bernilai sama menjadi ragu', async () => {
  const ta = 'Telaah Akun';
  const sat2 = await S.aktif('i.satker2@kemenkeu.go.id'); await S.beri(sat2.id, 'user', 'satker', s2);
  let p = await paket(sup, '2027-01-09', [ta], [
    { kode_satker: s2, jenis: ta, dokumen: 'Akun 970151', uraian: 'Sewa uji dua', nilai: 300, akun: '970151' },
    { kode_satker: s1, jenis: ta, dokumen: 'Akun 970151', uraian: 'Sewa tanpa jawaban', nilai: 200, akun: '970151' }]);
  await terbit(p);
  const a2 = (await rinci(ta)).find((r) => r.kode_satker === s2);
  await q(sat2, "insert into public.tindak_lanjut (id_baris, status, penjelasan) values ($1, 'Sudah diperbaiki', 'Sudah dikoreksi SSBP sebagian.')", [a2.id]);
  p = await paket(sup, '2027-01-10', [ta], [
    { kode_satker: s2, jenis: ta, dokumen: 'Akun 970159', uraian: 'Pendapatan A', nilai: 300, akun: '970159' },
    { kode_satker: s2, jenis: ta, dokumen: 'Akun 970159', uraian: 'Pendapatan B', nilai: 300, akun: '970159' },
    { kode_satker: s1, jenis: ta, dokumen: 'Akun 970159', uraian: 'Pendapatan C', nilai: 200, akun: '970159' }]);
  await terbit(p);
  const r = await rinci(ta);
  const dua = r.filter((x) => x.kode_satker === s2);
  assert.ok(dua.every((x) => x.tautan_status === 'ragu' && x.tinjau === 'tautan_ragu' && x.nilai_dijelaskan == null), 'calon ganda ditahan, tetap diminta');
  const c = r.find((x) => x.kode_satker === s1);
  assert.equal(c.tautan_status, null, 'asal tanpa penjelasan tidak ditautkan hanya dari nominal');
});
