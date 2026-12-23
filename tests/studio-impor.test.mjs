// Uji impor ulang Aklap Studio (DATA-01, T23–T25) dengan jsdom. Data Neraca Percobaan sintetis, kode fiktif 123456.
// Studio dijalankan apa adanya dari assets/studio/lk.html; berkas TSV dibaca di "browser" uji tanpa jaringan.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const HTML = fs.readFileSync(new URL('../assets/studio/lk.html', import.meta.url), 'utf8');
const tsv = (kas, beban) => [
  'NERACA PERCOBAAN BASIS AKRUAL', 'PER 30 SEPTEMBER 2026', 'SATUAN KERJA\t123456\tKPP TEST',
  `111611\tKas di Bendahara\t${kas}\t0`, '391111\tEkuitas Awal\t0\t8500', `521111\tBeban\t${beban}\t0`, '411111\tPajak\t0\t4500'
].join('\n');
const A = tsv(12000, 1000), B = tsv(10800, 2200);

async function buka() {
  const dom = new JSDOM(HTML, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://uji.invalid/assets/studio/lk.html',
    beforeParse(w) {
      w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
      w.HTMLDialogElement.prototype.close = function () { this.open = false; };
      w.HTMLElement.prototype.scrollIntoView = function () {};
      w.fetch = () => Promise.reject(new Error('jaringan tidak dipakai dalam uji'));
      w.console.error = () => {};
    }
  });
  const w = dom.window, d = w.document;
  const jeda = (ms = 60) => new Promise((r) => setTimeout(r, ms));
  const nilai = (k) => { const e = d.querySelector(`input.num[data-k="${k}"]`); assert.ok(e, 'kolom ' + k); return e.value; };
  const tombol = (re) => [...d.querySelectorAll('#dfoot button')].find((b) => re.test(b.textContent));
  async function impor(...isi) {
    const files = isi.map(([nama, t]) => new w.File([t], nama, { type: 'text/plain' }));
    const inp = d.getElementById('fImp');
    Object.defineProperty(inp, 'files', { value: files, configurable: true });
    inp.dispatchEvent(new w.Event('change'));
    for (let i = 0; i < 50 && !tombol(/Terapkan|Gunakan|Isi/i) && !/bad|ok/.test(d.getElementById('impRes').innerHTML); i++) await jeda(40);
    await jeda(80);
    return d.getElementById('impRes').textContent;
  }
  async function terapkan() { const b = tombol(/Terapkan|Gunakan|Isi/i); assert.ok(b, 'tombol terapkan ada: ' + [...d.querySelectorAll('#dfoot button')].map((x) => x.textContent)); b.click(); await jeda(150); return d.getElementById('impRes').textContent; }
  function ketik(k, v) { const e = d.querySelector(`input.num[data-k="${k}"]`); e.value = v; e.dispatchEvent(new w.Event('input', { bubbles: true })); }
  // Mulai dari laporan kosong, bukan data contoh.
  d.getElementById('bClear').click(); await jeda(); const ya = tombol(/Buat laporan/); if (ya) ya.click(); await jeda();
  return { w, d, nilai, impor, terapkan, ketik, jeda, tombol };
}

test('T23 impor A lalu B: Neraca dan LO turunan ikut berubah, tanpa pesan "file LO"', async () => {
  const s = await buka();
  await s.impor(['A.tsv', A]); const r1 = await s.terapkan();
  assert.equal(s.nilai('nr.kbp.c'), '12.000');
  assert.equal(s.nilai('lo.bbj.c'), '1.000');
  assert.doesNotMatch(r1, /file LO/i);
  await s.impor(['B.tsv', B]); const r2 = await s.terapkan();
  assert.equal(s.nilai('nr.kbp.c'), '10.800');
  assert.equal(s.nilai('lo.bbj.c'), '2.200', 'LO hasil turunan Neraca Percobaan harus dihitung ulang');
  assert.doesNotMatch(r2, /file LO/i);
});

test('T24 edit manual pada pos LO dipertahankan saat impor ulang dan konfliknya dijelaskan', async () => {
  const s = await buka();
  await s.impor(['A.tsv', A]); await s.terapkan();
  s.ketik('lo.bbj.c', '1.500'); await s.jeda();
  await s.impor(['B.tsv', B]); const r = await s.terapkan();
  assert.equal(s.nilai('lo.bbj.c'), '1.500', 'edit manual tidak tertimpa');
  assert.match(r, /Beban Barang dan Jasa/);
  assert.match(r, /1\.500/); assert.match(r, /2\.200/);
  assert.equal(s.nilai('nr.kbp.c'), '10.800', 'pos lain yang tidak diedit tetap diperbarui');
  // Pengguna memilih memakai hasil Neraca Percobaan.
  const pakai = s.tombol(/Pakai hasil Neraca Percobaan/); assert.ok(pakai, 'ada pilihan memakai hasil baru');
  pakai.click(); await s.jeda(150);
  assert.equal(s.nilai('lo.bbj.c'), '2.200');
});

test('T25 A dan B dalam satu batch ditolak dan draf tidak berubah', async () => {
  const s = await buka();
  await s.impor(['A.tsv', A]); await s.terapkan();
  const r = await s.impor(['A.tsv', A], ['B.tsv', B]);
  assert.match(r, /lebih dari satu|duplikat|ganda/i);
  assert.equal(s.tombol(/Terapkan|Gunakan|Isi/i), undefined, 'tidak ada tombol terapkan');
  assert.equal(s.nilai('nr.kbp.c'), '12.000');
  assert.equal(s.nilai('lo.bbj.c'), '1.000');
});
