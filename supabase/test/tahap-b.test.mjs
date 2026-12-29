// Batch III tahap B: impor sumber Monitor, ID temuan stabil, terbit atomik, pemulihan, master instruksi (PGlite).
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan } from './db.mjs';

const S = await siapkan();
const { db } = S;
const q = (u, sql, p) => S.sebagai(u, (tx) => tx.query(sql, p));
const sup = await S.aktif('b.super@kemenkeu.go.id'); await S.beri(sup.id, 'super_admin', 'nasional');
const adm = await S.aktif('b.admin@kemenkeu.go.id'); await S.beri(adm.id, 'admin_aklap', 'nasional');
const sk = (await db.query("select r.kode_satker from public.telaah_rincian r where r.jenis = 'Telaah Akun' order by urut limit 1")).rows[0].kode_satker;
const sat = await S.aktif('b.satker@kemenkeu.go.id'); await S.beri(sat.id, 'user', 'satker', sk);
const sidik = (n) => n.toString(16).padStart(64, '0');

/* Mengisi paket dari isi yang sedang tayang (opsional diubah). */
const buatPaket = async (n, posisi, ubah = (x) => x) => {
  const id = (await q(sup, "insert into public.impor_paket (nama_berkas, sidik, posisi, versi_pengurai, jumlah_satker, jumlah_rincian) select $1, $2, $3, 'uji', (select count(*) from public.telaah_rekap), (select count(*) from public.telaah_rincian) returning id", ['uji-' + n + '.html', sidik(n), posisi])).rows[0].id;
  await q(sup, 'insert into public.impor_satker (paket_id, no, kode_satker, nama_satker, kode_kanwil, wilayah, status_rekon, kelompok_status, jumlah, total) select $1, r.no, r.kode_satker, s.nama_satker, s.kode_kanwil, s.wilayah, r.status_rekon, r.kelompok_status, r.jumlah, r.total from public.telaah_rekap r join public.satker s using (kode_satker)', [id]);
  const rin = (await db.query('select * from public.telaah_rincian order by urut')).rows.map(ubah);
  for (const r of rin) await q(sup, 'insert into public.impor_rincian (paket_id, urut, kode_satker, jenis, dokumen, tanggal, uraian, nilai, tindakan) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)', [id, r.urut, r.kode_satker, r.jenis, r.dokumen, r.tanggal, r.uraian, r.nilai, r.tindakan]);
  return id;
};

test('B01 hanya Super Admin yang membuat paket dan membaca tabel antara', async () => {
  await assert.rejects(q(adm, "insert into public.impor_paket (sidik, posisi, versi_pengurai) values ($1, '2026-12-08', 'uji')", [sidik(1)]), /row-level security/);
  await assert.rejects(q(sat, "select public.bandingkan_impor(1)"), /Hanya Super Admin/);
  assert.equal((await q(adm, 'select count(*)::int n from public.impor_paket')).rows[0].n, 0);
});

let p1, idStabil;
test('B02 terbit pertama: ID temuan menjadi stabil dan tindak lanjut ikut terpetakan', async () => {
  const posisi = (await db.query('select posisi from public.data_posisi')).rows[0].posisi;
  p1 = await buatPaket(10, posisi);
  const b = (await q(sup, 'select public.bandingkan_impor($1) b', [p1])).rows[0].b;
  assert.equal(b.rincian, Number((await db.query('select count(*) from public.telaah_rincian')).rows[0].count));
  await assert.rejects(q(sup, 'select public.terbitkan_impor($1, 999)', [p1]), /sudah berubah sejak pratinjau/);
  await assert.rejects(q(adm, 'select public.terbitkan_impor($1, null)', [p1]), /Hanya Super Admin/);
  const t = (await q(sup, 'select public.terbitkan_impor($1, null) t', [p1])).rows[0].t;
  assert.equal(t.status, 'terbit');
  const ids = (await db.query('select id from public.telaah_rincian')).rows.map((r) => r.id);
  assert.ok(ids.every((x) => /^t[0-9a-f]{20}(-\d+)?$/.test(x)));
  idStabil = (await db.query("select id from public.telaah_rincian where jenis = 'Telaah Akun' and kode_satker = $1 order by urut limit 1", [sk])).rows[0].id;
  await q(sat, "insert into public.tindak_lanjut (id_baris, status, penjelasan) values ($1, 'Akan diperbaiki', 'Penjelasan uji tahap B.')", [idStabil]);
  assert.equal((await db.query("select event from public.audit_logs where event = 'impor.terbit'")).rows.length, 1);
});

let p2;
test('B03 impor berikutnya dengan isi sama: semua tetap, ID tidak berubah, nominal berubah terdeteksi', async () => {
  p2 = await buatPaket(11, '2026-12-14', (r) => (r.id === idStabil ? r : { ...r }));
  const b = (await q(sup, 'select public.bandingkan_impor($1) b', [p2])).rows[0].b;
  assert.equal(b.baru, 0); assert.equal(b.hilang, 0); assert.equal(b.tetap, b.rincian);
  await q(sup, 'select public.terbitkan_impor($1, $2)', [p2, p1]);
  assert.equal((await db.query('select count(*)::int n from public.telaah_rincian where id = $1', [idStabil])).rows[0].n, 1);
  assert.equal((await db.query('select posisi::text from public.data_posisi')).rows[0].posisi, '2026-12-14');
  assert.deepEqual((await db.query('select id, status from public.impor_paket order by id')).rows.map((r) => r.status), ['arsip', 'aktif']);
  const p3 = await buatPaket(12, '2026-12-21', (r) => (r.id === idStabil ? { ...r, nilai: Number(r.nilai || 0) + 1 } : r));
  const b3 = (await q(sup, 'select public.bandingkan_impor($1) b', [p3])).rows[0].b;
  // III-477 I03/III-467: nominal berubah pada objek yang sama tetap satu ID (dulu dihitung hilang + baru).
  assert.equal(b3.berubah, 1); assert.equal(b3.hilang, 0); assert.equal(b3.baru, 0);
  await q(sup, "update public.impor_paket set status = 'batal' where id = $1", [p3]);
});

test('B04 pemulihan paket arsip yang lebih lama butuh izin eksplisit', async () => {
  await assert.rejects(q(sup, 'select public.terbitkan_impor($1, $2, true)', [p1, p2]), /wajib disertai alasan/);
  await assert.rejects(q(sup, "select public.terbitkan_impor($1, $2, false, 'Uji pemulihan tahap B')", [p1, p2]), /lebih lama/);
  await q(sup, "select public.terbitkan_impor($1, $2, true, 'Uji pemulihan tahap B')", [p1, p2]);
  assert.equal((await db.query("select alasan_pulih from public.impor_paket where id = $1", [p1])).rows[0].alasan_pulih, 'Uji pemulihan tahap B');
  assert.equal((await db.query("select id from public.impor_paket where status = 'aktif'")).rows[0].id, p1);
  assert.equal((await db.query('select count(*)::int n from public.telaah_rincian where id = $1', [idStabil])).rows[0].n, 1);
});

test('B05 master instruksi: Super Admin menulis versi baru, Admin Aklap hanya membaca, satker hanya melihat yang aktif', async () => {
  await assert.rejects(q(adm, "insert into public.master_instruksi (kode_akun, status, alasan) values ('990211', 'ditunda', 'uji admin')"), /row-level security/);
  await assert.rejects(q(sup, "insert into public.master_instruksi (kode_akun, status, alasan) values ('990211', 'aktif', 'aktif tanpa isi')"), /master_aktif_berisi/);
  await q(sup, "insert into public.master_instruksi (kode_akun, status, instruksi, alasan) values ('990211', 'ditunda', 'Periksa kembali dokumen sumber.', 'Usulan awal')");
  await q(sup, "insert into public.master_instruksi (kode_akun, status, instruksi, alasan) values ('990211', 'aktif', 'Periksa kembali dokumen sumber belanja.', 'Disetujui uji')");
  assert.deepEqual((await q(adm, "select versi from public.master_instruksi where kode_akun = '990211' order by versi")).rows.map((r) => r.versi), [1, 2]);
  // III-463: master 53 kode sudah terpasang; satker hanya melihat versi aktif, termasuk versi 2 kode uji ini.
  assert.deepEqual((await q(sat, "select versi from public.master_instruksi where kode_akun = '990211'")).rows.map((r) => r.versi), [2]);
  assert.ok((await q(sat, "select status from public.master_instruksi")).rows.every((r) => r.status === 'aktif'));
});
