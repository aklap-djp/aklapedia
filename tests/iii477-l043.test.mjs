// III-477 L04.3: lampiran digabung ke satu PDF; versi lama tidak ikut, PDF rusak ditandai, isi kembar disertakan sekali.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const HTML = fs.readFileSync(new URL('../assets/studio/lk.html', import.meta.url), 'utf8');
const PDFLIB = fs.readFileSync(new URL('../assets/vendor/pdf-lib-1.17.1.min.js', import.meta.url), 'utf8');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

test('L04.3 ganti versi, PDF rusak, salinan bernama lain, berkas non-PDF; lalu perbaiki', async () => {
  const dom = new JSDOM(HTML, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://uji.invalid/assets/studio/lk.html',
    beforeParse(w) {
      w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
      w.HTMLDialogElement.prototype.close = function () { this.open = false; };
      w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = () => {};
      w.fetch = () => Promise.reject(new Error('tanpa jaringan'));
      w.console.error = () => {}; w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; w.setImmediate = setImmediate;
      w.eval(PDFLIB);
    }
  });
  const w = dom.window, d = w.document, jeda = (ms = 120) => new Promise((r) => setTimeout(r, ms));
  await jeda(150);
  const P = w.PDFLib;
  const buatPdf = async (n, teks) => { const doc = await P.PDFDocument.create(); for (let i = 0; i < n; i++) doc.addPage().drawText(teks + ' ' + (i + 1), { x: 20, y: 300, size: 12 }); return Buffer.from(await doc.save()); };
  const unggahWajib = async (j, isi, nama, tipe = 'application/pdf') => {
    const inp = d.querySelector(`input[data-wajib-file="${j}"]`); assert.ok(inp, 'input wajib ' + j);
    Object.defineProperty(inp, 'files', { value: [new w.File([isi], nama, { type: tipe })], configurable: true });
    inp.dispatchEvent(new w.Event('change')); await jeda(200);
  };
  const lraV1 = await buatPdf(2, 'LRA v1'), lraV2 = await buatPdf(3, 'LRA v2');
  await unggahWajib('lra', lraV1, 'lra-v1.pdf');
  await unggahWajib('lra', lraV2, 'lra-v2.pdf');               // ganti versi
  await unggahWajib('nr', Buffer.from('%PDF-1.4 rusak tanpa isi'), 'neraca.pdf'); // PDF rusak (lolos tanda tangan berkas)
  await unggahWajib('lo', lraV2, 'salinan-nama-lain.pdf');      // isi kembar
  await unggahWajib('lpe', PNG, 'lpe.png', 'image/png');
  // Tambahan terpilih berupa Excel: perlu dikonversi.
  const c = d.querySelector('input[data-c="l.3"]'); c.checked = true; c.dispatchEvent(new w.Event('change', { bubbles: true })); await jeda();
  const inp3 = d.querySelector('[data-lamp="3"] input[type=file]');
  Object.defineProperty(inp3, 'files', { value: [new w.File(['PK\x03\x04 xlsx'], 'rekon.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })], configurable: true });
  inp3.dispatchEvent(new w.Event('change')); await jeda();

  let r = await w.akGabungLampiran();
  const ringkas = (x) => JSON.parse(JSON.stringify(x));
  let daf = ringkas(r.daftar), mas = ringkas(r.masalah);
  assert.deepEqual(daf.map((x) => [x.nama, x.dari, x.sampai]), [['lra-v2.pdf', 2, 4], ['lpe.png', 5, 5]]);
  assert.equal(r.halaman, 5, 'daftar 1 + LRA v2 3 + LPE 1');
  assert.deepEqual(mas.map((m) => m.jenis).sort(), ['ganda', 'konversi', 'rusak']);
  assert.ok(mas.find((m) => m.jenis === 'rusak').nama === 'neraca.pdf');
  // Hasil gabungan dibaca ulang: jumlah halaman sama, versi lama (2 halaman) tidak ada.
  let baca = await P.PDFDocument.load(r.bytes); assert.equal(baca.getPageCount(), 5);
  // Perbaiki: Neraca sah satu halaman, LO sah satu halaman berbeda.
  await unggahWajib('nr', await buatPdf(1, 'Neraca'), 'neraca-perbaikan.pdf');
  await unggahWajib('lo', await buatPdf(2, 'LO cetakan'), 'lo.pdf');
  r = await w.akGabungLampiran(); daf = ringkas(r.daftar); mas = ringkas(r.masalah);
  assert.deepEqual(daf.map((x) => [x.nama, x.dari, x.sampai]), [['lra-v2.pdf', 2, 4], ['neraca-perbaikan.pdf', 5, 5], ['lo.pdf', 6, 7], ['lpe.png', 8, 8]]);
  assert.deepEqual(mas.map((m) => m.jenis), ['konversi']);
  baca = await P.PDFDocument.load(r.bytes); assert.equal(baca.getPageCount(), 8, 'lengkap sampai halaman terakhir');
  assert.equal(d.getElementById('bLampGabung').textContent.includes('PDF lampiran gabungan'), true);
  fs.mkdirSync('/tmp/l043', { recursive: true }); fs.writeFileSync('/tmp/l043/lampiran-gabungan.pdf', Buffer.from(r.bytes));
});
