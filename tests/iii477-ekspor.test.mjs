// III-477 M02: tiga pintu unduh menghasilkan susunan buku kerja yang sama. Data sintetis, PGlite + RLS asli, jsdom.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { mulai, ROOT } from './bantu.mjs';

let T;
const fx = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/sintetis/mi-data.json'), 'utf8'));
test.before(async () => { T = await mulai(); });
test.after(async () => { await T.tutup(); });
// Buku kerja disimpan tanpa kompresi: nama lembar, isi sel dan tautan dapat dibaca langsung dari bita.
const siap = (w) => { w.TextEncoder = TextEncoder; w.Blob = Blob; }; // jsdom tidak punya TextEncoder
const baca = async (blob) => { const t = Buffer.from(await blob.arrayBuffer()).toString('utf8'); return { nama: [...t.matchAll(/<sheet name="([^"]+)"/g)].map((m) => m[1]), teks: t }; };

test('M02.1 satker: unduhan sebagai satker dan lewat pencarian Admin berisi lembar yang sama, Rekap lebih dulu, tanpa Kanwil', async () => {
  const sk = fx.data.rekap.map((r) => r.kode_satker).find((k) => new Set(fx.data.rincian.filter((x) => x.kode_satker === k).map((x) => x.jenis)).size >= 3);
  const jenis = [...new Set(fx.data.rincian.filter((x) => x.kode_satker === sk).map((x) => x.jenis))];
  const sat = await T.akun('m02.satker@kemenkeu.go.id', [['user', 'satker', sk]]);
  const ad = await T.akun('m02.admin@kemenkeu.go.id', [['admin_aklap', 'nasional']]);
  const a = await T.buka('#hal=hal-home', sat.palsu); await T.jeda(200);
  const b = await T.buka(`#hal=hal-satker&satker=${sk}`, ad.palsu); await T.jeda(200);
  siap(a.w); siap(b.w);
  const x = await baca(a.w.AK.bukuOI({ kode: [sk], label: sk })), y = await baca(b.w.AK.bukuOI({ kode: [sk], label: sk }));
  assert.equal(x.nama[0], 'Rekap'); assert.ok(!x.nama.includes('Kanwil'));
  assert.equal(x.nama.length, 1 + jenis.length, 'Rekap + satu lembar per jenis berincian');
  assert.deepEqual(x.nama, y.nama);
  assert.ok(x.teks.includes(`<t xml:space="preserve">${sk}</t>`), 'kode satker sebagai teks');
  assert.match(x.teks, /<hyperlink ref="[A-Z]+\d+" location="'Rekap'!A1" display="Kembali ke Rekap"\/>/);
  assert.match(x.teks, new RegExp(`<hyperlink ref="[A-Z]+\\d+" location="'${jenis[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}'!A1"`));
  assert.deepEqual(a.galat, []); assert.deepEqual(b.galat, []);
});

test('M02.2 / M02.3 saringan CaLK disebut di kepala dan tanpa jenis kosong; cakupan dua Kanwil memakai lembar Kanwil', async () => {
  const ad = await T.akun('m02.admin2@kemenkeu.go.id', [['admin_aklap', 'nasional']]);
  const { w } = await T.buka('#hal=hal-home', ad.palsu); await T.jeda(200);
  siap(w);
  const semua = fx.data.rekap.map((r) => r.kode_satker);
  const c = await baca(w.AK.bukuOI({ kode: semua, label: 'Nasional', saring: 'calk' }));
  assert.ok(c.teks.includes('Pengungkapan CaLK'));
  assert.deepEqual(c.nama, ['Rekap'], 'tanpa keputusan CaLK tidak ada lembar jenis fiktif');
  const wil = [...new Set(fx.data.rekap.map((r) => r.wilayah))].slice(0, 2);
  const k = await baca(w.AK.bukuOI({ kode: fx.data.rekap.filter((r) => wil.includes(r.wilayah)).map((r) => r.kode_satker), label: wil.join(', '), kanwil: true }));
  assert.deepEqual(k.nama.slice(0, 2), ['Rekap', 'Kanwil']);
});

test('M05.1–M05.3 daftar jenis: lebar relatif terhadap terbesar, jenis ketujuh terjangkau, angka tetap terbaca', async () => {
  const ad = await T.akun('m05.admin@kemenkeu.go.id', [['admin_aklap', 'nasional']]);
  const { w, d, galat } = await T.buka('#hal=beranda', ad.palsu); await T.jeda(300);
  const ul = d.querySelector('.ak-ranks'); assert.ok(ul, 'daftar jenis');
  const isi = () => [...ul.querySelectorAll('.ak-rank')];
  const n = isi().map((b) => Number(b.querySelector('.ak-rank-n').firstChild.textContent.replace(/\./g, '')));
  const lebar = isi().map((b) => parseFloat(b.querySelector('.ak-fill').style.width));
  assert.equal(lebar[0], 100);
  n.forEach((v, i) => assert.ok(Math.abs(lebar[i] - (v / n[0]) * 100) < 0.01, 'lebar sebanding nilai'));
  const tb = ul.querySelector('.ak-rank-semua');
  if (tb) { assert.equal(isi().length, 6); tb.click(); await T.jeda(150); assert.ok(isi().length > 6, 'jenis ketujuh terjangkau'); assert.equal(w.dash.params().rank, 'semua'); }
  assert.deepEqual(galat, []);
});

test('M01.1 status per jenis: kelompok seragam berlabel tanpa angka berulang, kelompok campuran bersubtotal', async () => {
  const sk = fx.data.rekap.find((r) => fx.data.rincian.some((x) => x.kode_satker === r.kode_satker && x.jenis === 'Telaah Akun') && fx.data.rincian.filter((x) => x.kode_satker === r.kode_satker && x.jenis === 'Telaah Akun').length >= 2);
  const rin = fx.data.rincian.filter((x) => x.kode_satker === sk.kode_satker && x.jenis === 'Telaah Akun');
  const sat = await T.akun('m01.satker@kemenkeu.go.id', [['user', 'satker', sk.kode_satker]]);
  const baris = async () => { const { d } = await T.buka('#hal=hal-home', sat.palsu); await T.jeda(300); return [...d.querySelectorAll('.ak-ms-tabel tbody tr')].find((tr) => /Telaah Akun/.test(tr.textContent)); };
  let tr = await baris();
  if (Number(sk['Telaah Akun']) === rin.length) assert.equal(tr.children[2].textContent, 'Perlu tindak lanjut');
  await sat.palsu.klien.from('tindak_lanjut').insert({ id_baris: rin[0].id, status: 'Akan diperbaiki', penjelasan: 'Satu baris sudah dijawab satker.' });
  tr = await baris();
  assert.match(tr.children[2].textContent, /^Perlu tindak lanjut \d+ · Menunggu verifikasi 1$/);
});

test('M04.1 Wilayah Saya: gabungan unik Kanwil yang dibawahi dan unit yang ditugaskan langsung', async () => {
  const ad = await T.akun('m04.admin@kemenkeu.go.id', [['admin_aklap', 'nasional']]);
  const { w, galat } = await T.buka('#hal=hal-home', ad.palsu); await T.jeda(200);
  const rk = w.MI_DATA.rekap, kw = [...new Set(rk.map((r) => r.kode_kanwil).filter((k) => k && k !== '-'))];
  const lain = rk.find((r) => r.kode_kanwil !== kw[0] && r.kode_kanwil !== kw[1]);
  w.AK_AKSES.wilayah = [kw[0], kw[1], kw[0]]; w.AK_AKSES.cakupan = [...(w.AK_AKSES.cakupan || []), { scope_type: 'satker', scope_kode: lain.kode_satker }];
  const hasil = w.AK.wilayahSaya();
  const harap = [...new Set(rk.filter((r) => [kw[0], kw[1]].includes(r.kode_kanwil) || r.kode_satker === lain.kode_satker).map((r) => r.wilayah))].sort((a, b) => a.localeCompare(b, 'id'));
  assert.deepEqual(JSON.parse(JSON.stringify(hasil)), harap); assert.equal(new Set(hasil).size, hasil.length, 'tanpa ganda');
  assert.deepEqual(galat, []);
});
