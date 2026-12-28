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
