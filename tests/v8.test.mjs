// Uji perbaikan review Aklapedia v6 (P0): CARE-01, MON-02 status rekonsiliasi dua sumber, dan kelengkapan rincian.
// Data sintetis dari seed; kasus status rekon memakai baris uji yang ditambahkan di halaman. Bukan peramban penuh.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mulai } from './bantu.mjs';

let T;
test.before(async () => { T = await mulai(); });
test.after(async () => { await T.tutup(); });
const ketik = async (w, inp, teks) => { inp.value = teks; inp.dispatchEvent(new w.Event('input', { bubbles: true })); await T.jeda(40); };

test('V01 CARE-01: draf satker A tidak terbawa ke satker B; WhatsApp nonaktif selama mencari', async () => {
  const { palsu } = await T.akun('nasional.dua@kemenkeu.go.id', [['admin_aklap', 'nasional']]);
  const { w, d, galat } = await T.buka('#hal=hal-care', palsu);
  const q = (id) => d.getElementById('care-' + id), R = w.MI_DATA.rekap;
  const A = R[3], B = R.find((r) => w.AK.loDari(r.kode_satker) && w.AK.loDari(A.kode_satker) && w.AK.loDari(r.kode_satker).nama !== w.AK.loDari(A.kode_satker).nama);
  assert.ok(A && B);
  await ketik(w, q('satker'), A.kode_satker); await ketik(w, q('pic'), 'PIC Uji'); await ketik(w, q('uraian'), 'Rincian khusus A');
  await ketik(w, q('satker'), 'Satker');
  assert.equal(q('kirim').disabled, true); assert.match(q('tujuan').textContent, /Belum ada/);
  await ketik(w, q('satker'), B.kode_satker);
  assert.equal(q('uraian').value, ''); assert.doesNotMatch(q('pesan').textContent, /Rincian khusus A/);
  assert.match(q('tujuan').textContent, new RegExp(B.kode_satker)); assert.match(q('draf').textContent, /disimpan sementara/);
  await ketik(w, q('satker'), A.kode_satker);
  assert.equal(q('uraian').value, 'Rincian khusus A');
  await ketik(w, q('satker'), A.kode_satker);
  assert.equal(q('uraian').value, 'Rincian khusus A', 'memilih ulang satker yang sama tidak menghapus draf');
  w.AK.konsultasi({ kode: B.kode_satker, jenis: 'Jurnal Manual' }); await T.jeda(40);
  assert.equal(q('topik').value, 'Jurnal dan Koreksi Akuntansi'); assert.doesNotMatch(q('pesan').textContent, /Rincian khusus A/);
  assert.deepEqual(galat, []);
});

test('V02 MON-02: status Rekap dan rincian TDK dicocokkan; kelengkapan rincian', async () => {
  const { palsu } = await T.akun('nasional.tiga@kemenkeu.go.id', [['admin_aklap', 'nasional']]);
  const { w, d, galat } = await T.buka('', palsu);
  const D = w.MI_DATA, r = D.rekap.find((x) => Number(x.TDK) === 0 && x.status_rekon.startsWith('Rekon selesai'));
  assert.equal(w.AK.rekon(r.kode_satker).hasil, 'hanya-rekap');
  D.rincian.push({ id: 'u1', kode_satker: r.kode_satker, jenis: 'TDK', dokumen: 'Rekon 2026-11', tanggal: '', uraian: 'Rekon belum selesai, Todolist belum selesai, Belum Tutup Periode · TDK rupiah 1 · TDK COA/detil 0', nilai: null, tindakan: '' });
  const k = w.AK.rekon(r.kode_satker);
  assert.equal(k.perlu, true); assert.equal(k.gabungan, 'konfirmasi'); assert.equal(k.tdk.periode.teks, 'November 2026');
  w.dash.setParams({ satker: r.kode_satker, jenis: null, saring: null }); w.miKe('hal-satker'); await T.jeda(150);
  assert.match(d.querySelector('[data-draw="s-status"]').textContent, /Perlu konfirmasi/);
  // III-477 M03: checklist kesiapan LK dihapus dari Monitor untuk semua peran.
  assert.equal(d.getElementById('sk-cek').hidden, true); assert.equal(d.querySelectorAll('#sk-cek li').length, 0);
  const jm = D.rekap.find((x) => Number(x['Jurnal Manual']) > 0);
  const kl = w.AK.kelengkapan(jm.kode_satker);
  assert.ok(kl.kurang.some((x) => x.jenis === 'Jurnal Manual')); assert.match(kl.teks, /dari \d+ rincian tersedia/);
  w.dash.setParams({ satker: jm.kode_satker, jenis: 'Jurnal Manual', saring: null }); await T.jeda(150);
  const td = d.querySelector('[data-draw="tabel-rincian"] td');
  assert.match(td.textContent, /rinciannya belum tersedia/); assert.ok([...td.querySelectorAll('button')].some((b) => b.textContent === 'Laporkan ke LO'));
  assert.deepEqual(galat, []);
});
