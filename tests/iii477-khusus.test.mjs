// III-477 K01, K02, K04 di tampilan: kartu permintaan khusus satker satu unit, pengelompokan objek tanpa membuang rincian,
// deteksi mandiri UYBDT. Data sintetis, PGlite + RLS asli, jsdom.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mulai } from './bantu.mjs';

let T, K, sk1, sk2;
const J = (x) => JSON.parse(JSON.stringify(x));
test.before(async () => {
  T = await mulai();
  [sk1, sk2] = (await T.S.db.query('select kode_satker from public.telaah_rekap order by kode_satker limit 2')).rows.map((x) => x.kode_satker);
  const sa = await T.akun('kh.ui.super@kemenkeu.go.id', [['super_admin', 'nasional']]);
  const { w } = await T.buka('#hal=hal-home', sa.palsu); await T.jeda(200);
  K = w.AK_KHUSUS;
});
test.after(async () => { await T.tutup(); });

test('K02.1 tiga baris satu dokumen jadi satu objek dengan tiga rincian dan total 60; satker lain terpisah', () => {
  const b = [['Kode', 'Dokumen', 'Nilai', 'Arahan'], [sk1, 'D01', '10', 'Lengkapi BAST'], [sk1, 'D01', '20', ''], [sk1, 'D01', '30', ''], [sk2, 'D01', '15', '']];
  const o = K.kelompok(b, { judul: 1, kode: 0, kunci: [1], arah: 3, nilai: 2, mode: 'baris' });
  assert.equal(o.list.length, 2);
  const a = o.list.find((x) => x.kode_satker === sk1);
  assert.equal(a.rincian.baris_sumber.length, 3); assert.equal(a.rincian.total, 60); assert.equal(a.arahan_objek, 'Lengkapi BAST');
  assert.equal(o.list.find((x) => x.kode_satker === sk2).rincian.total, 15);
  const d = K.kelompok([['Kode', 'Dokumen', 'Total'], [sk1, 'D01', '60'], [sk1, 'D01', '60'], [sk1, 'D01b', '60']], { judul: 1, kode: 0, kunci: [], arah: -1, nilai: 2, mode: 'dokumen' });
  assert.equal(d.list[0].rincian.total, 60, 'total dokumen yang diulang tetap 60');
});

test('K02.2 nol depan, kode tujuh digit, bersufiks dan unit tidak dikenal ditahan dengan nomor baris', () => {
  const lima = sk1.startsWith('0') ? sk1.slice(1) : null;
  const b = [['Kode', 'Dokumen'], ['9' + sk1, 'A'], [sk1 + '-01', 'B'], ['999998', 'C'], [sk1, 'D'], ...(lima ? [[lima, 'E']] : [])];
  const o = K.kelompok(b, { judul: 1, kode: 0, kunci: [1], arah: -1, nilai: -1 }, new Set([sk1]));
  assert.deepEqual(J(o.ditahan.map((x) => [x.no, x.alasan])), [[2, 'Kode satker tidak enam digit'], [3, 'Kode satker tidak enam digit'], [4, 'Unit tidak dikenal']]);
  assert.ok(o.list.every((x) => x.kode_satker === sk1), 'tidak ada pengalihan diam-diam');
  assert.equal(K.kelompok([['Kode'], ['012345']], { judul: 1, kode: 0, kunci: [], arah: -1, nilai: -1 }, new Set(['012345'])).list[0].kode_satker, '012345');
  assert.equal(K.kelompok([['Kode'], ['12345']], { judul: 1, kode: 0, kunci: [], arah: -1, nilai: -1 }, new Set(['012345'])).nolDepan, 1);
});

test('K02.3 salinan persis dihitung sekali; arahan berbeda pada kunci sama dicatat sebagai konflik', () => {
  const b = [['Kode', 'Dok', 'Arahan'], [sk1, 'X', 'Unggah BAST'], [sk1, 'X', 'Unggah BAST'], [sk1, 'X', 'Koreksi jurnal']];
  const o = K.kelompok(b, { judul: 1, kode: 0, kunci: [1], arah: 2, nilai: -1 });
  assert.equal(o.salinan, 1); assert.equal(o.konflik.length, 1); assert.equal(o.konflik[0].no, 4);
  assert.equal(o.list[0].arahan_objek, 'Unggah BAST', 'arahan pertama tidak ditimpa');
  assert.equal(o.list[0].rincian.baris_sumber.map((x) => x.baris).join(','), '2,4', 'ekspor dapat dilacak ke baris asli');
});

test('K04.1 Jan, Mar, Apr bernilai −330.000, Feb kosong: tiga bulan cocok, hanya Mar–Apr beruntun; ambang 4 tidak memicu', () => {
  const r = [[1, -330000], [2, null], [3, -330000], [4, -330000], [5, 0], [4, -330000]].map(([bulan, saldo]) => ({ kode_satker: sk1, tahun: 2026, bulan, saldo }));
  const k = K.deteksiUybdt(r, 3);
  assert.equal(k.length, 1); assert.deepEqual(J(k[0].bulan_cocok), [1, 3, 4]); assert.deepEqual(J(k[0].beruntun), [3, 4]); assert.equal(k[0].nominal, -330000);
  assert.equal(K.deteksiUybdt(r, 4).length, 0);
  // Nilai sama dengan arah berbeda bukan kelompok yang sama.
  assert.equal(K.deteksiUybdt([[1, 330000], [2, -330000], [3, 330000]].map(([bulan, saldo]) => ({ kode_satker: sk1, tahun: 2026, bulan, saldo })), 3).length, 0);
});

test('K01.1 satker satu unit melihat kartu permintaan khusus di halaman satkernya dan dapat menjawab', async () => {
  const db = T.S.db;
  const sa = await T.akun('kh.ui.super2@kemenkeu.go.id', [['super_admin', 'nasional']]);
  const c = sa.palsu.klien;
  const { data: p, error: e0 } = await c.from('mk_permintaan').insert({ judul: 'Konfirmasi KDP TW III', asal: 'Rocan', opsi_jawaban: ['Sudah ditindaklanjuti', 'Belum'] }).select('id').single();
  assert.equal(e0, null, e0 && e0.message);
  await c.from('mk_objek').insert({ permintaan_id: p.id, kode_satker: sk1, kunci: sk1 + '|KDP', rincian: { Dokumen: 'KDP-1', baris_sumber: [{ baris: 2, nilai: 10, data: {} }, { baris: 3, nilai: 20, data: {} }], total: 30 } });
  await c.from('mk_permintaan').update({ status: 'terbit' }).eq('id', p.id);
  const s1 = await T.akun('kh.ui.s1@kemenkeu.go.id', [['user', 'satker', sk1]]);
  const { d, w, galat } = await T.buka('#hal=hal-satker', s1.palsu); await T.jeda(500);
  const kartu = d.getElementById('kh-satker');
  assert.ok(kartu && !kartu.hidden, 'kartu terlihat'); assert.ok(d.getElementById('hal-satker').contains(kartu), 'di halaman satker');
  assert.match(kartu.querySelector('h2').textContent, /1 perlu dijawab/);
  assert.match(kartu.textContent, /2 baris sumber · total 30/);
  const det = kartu.querySelector('details'); det.open = true;
  det.querySelector('textarea').value = 'KDP sudah direklasifikasi bulan Oktober.';
  [...det.querySelectorAll('button')].find((b) => /Kirim/.test(b.textContent)).click(); await T.jeda(400);
  assert.equal((await db.query('select count(*)::int n from public.mk_respons where kode_satker = $1', [sk1])).rows[0].n, 1, 'satu jawaban, tanpa salinan');
  assert.deepEqual(galat, []); void w;
});

test('N465 tampilan: kunci periode di tampilan sama dengan layanan', async () => {
  const sa = await T.akun('p.ui.super@kemenkeu.go.id', [['super_admin', 'nasional']]);
  const { w } = await T.buka('#hal=hal-home', sa.palsu); await T.jeda(150);
  const db = T.S.db;
  for (const [pm, pos, lk] of [['Tiap LK', '2026-10-07'], ['Tiap LK', '2027-01-15'], ['Tiap LK', '2027-03-02', 'audited'], ['Tiap LK', '2026-04-20'], ['Setiap bulan', '2026-11-30'], ['Setiap bulan', '2026-01-09'], ['Sesudah 31 Des', '2026-12-07'], ['Sesudah 31 Des', '2026-12-31'], ['P11 pengingat', '2027-02-01'], ['P11 pengingat', '2026-11-10']]) {
    const sv = (await db.query('select aklap.periode_kewajiban($1, $2, $3) k', [pm, pos, lk || null])).rows[0].k;
    assert.equal(w.AK.periodeKewajiban(pm, pos, lk), sv, `${pm} ${pos}`);
  }
});

test('N472.1 / N472.2 lewat tenggat tetap aktif dan bisa dijawab; yang menunggu verifikasi tidak ditagih di konsep pesan', async () => {
  const db = T.S.db;
  const sa = await T.akun('t472.super@kemenkeu.go.id', [['super_admin', 'nasional']]), c = sa.palsu.klien;
  const kemarin = new Date(Date.now() - 864e5).toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
  const { data: p } = await c.from('mk_permintaan').insert({ judul: 'Konfirmasi BAST lewat tenggat', asal: 'Rocan', tenggat: kemarin, opsi_jawaban: ['Sudah', 'Belum'] }).select('id').single();
  await c.from('mk_objek').insert({ permintaan_id: p.id, kode_satker: sk2, kunci: sk2 + '|B1', rincian: {} });
  await c.from('mk_permintaan').update({ status: 'terbit' }).eq('id', p.id);
  // Satker dengan beberapa baris Telaah Akun: semua dijawab lalu menunggu verifikasi.
  const rin = (await db.query("select id from public.telaah_rincian where kode_satker = $1 and jenis = 'Telaah Akun'", [sk2])).rows;
  const s2 = await T.akun('t472.s2@kemenkeu.go.id', [['user', 'satker', sk2]]);
  for (const r of rin) await s2.palsu.klien.from('tindak_lanjut').insert({ id_baris: r.id, status: 'Akan diperbaiki', penjelasan: 'Sudah dijawab sebelum tenggat berikutnya.' });
  const { d, galat } = await T.buka('#hal=hal-satker', s2.palsu); await T.jeda(500);
  const kartu = d.getElementById('kh-satker'), det = [...kartu.querySelectorAll('details')].find((x) => /lewat tenggat/i.test(x.textContent) && /Konfirmasi BAST/.test(x.textContent));
  assert.ok(det && det.querySelector('[data-lewat]'), 'berlabel Lewat tenggat');
  det.open = true; det.querySelector('textarea').value = 'BAST sudah dicatat sesudah tenggat.';
  [...det.querySelectorAll('button')].find((b) => /Kirim/.test(b.textContent)).click(); await T.jeda(400);
  assert.equal((await db.query('select count(*)::int n from public.mk_respons r join public.mk_objek o on o.id = r.objek_id where o.permintaan_id = $1', [p.id])).rows[0].n, 1, 'jawaban terlambat diterima');
  assert.deepEqual(galat, []);
  const ad = await T.akun('t472.admin@kemenkeu.go.id', [['admin_aklap', 'nasional']]);
  const lo = await T.buka('#hal=hal-lo', ad.palsu); await T.jeda(500);
  const rek = (lo.w.MI_DATA.rekap || []).find((x) => x.kode_satker === sk2);
  assert.ok(rin.length > 0 && Number(rek['Telaah Akun']) > 0, 'data uji punya Telaah Akun');
  assert.equal(lo.w.AK.terutang(rek, 'Telaah Akun'), 0, 'menunggu verifikasi tidak ditagih');
  assert.deepEqual(lo.galat, []);
});
