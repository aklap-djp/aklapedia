// III-477 L04.2: kekurangan lampiran tambahan terpisah dan bergerak sesuai unggah/hapus. jsdom, data sintetis.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const HTML = fs.readFileSync(new URL('../assets/studio/lk.html', import.meta.url), 'utf8');
test('L04.2 pilih lima tambahan, unggah tiga lalu hapus satu: kurang 2 menjadi 3; simpan dan pratinjau tetap ada', async () => {
  const dom = new JSDOM(HTML, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://uji.invalid/assets/studio/lk.html',
    beforeParse(w) {
      w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
      w.HTMLDialogElement.prototype.close = function () { this.open = false; };
      w.HTMLElement.prototype.scrollIntoView = function () {};
      w.fetch = () => Promise.reject(new Error('tanpa jaringan'));
      w.console.error = () => {};
    }
  });
  const w = dom.window, d = w.document, jeda = (ms = 80) => new Promise((r) => setTimeout(r, ms));
  await jeda(120);
  const PILIH = [3, 5, 6, 7, 8];
  for (const i of PILIH) { const c = d.querySelector(`input[data-c="l.${i}"]`); c.checked = true; c.dispatchEvent(new w.Event('change', { bubbles: true })); }
  await jeda();
  const unggah = async (i) => {
    const inp = d.querySelector(`[data-lamp="${i}"] input[type=file]`);
    Object.defineProperty(inp, 'files', { value: [new w.File(['%PDF-1.4 fiktif ' + i], 'lamp-' + i + '.pdf', { type: 'application/pdf' })], configurable: true });
    inp.dispatchEvent(new w.Event('change')); await jeda();
  };
  for (const i of [3, 5, 6]) await unggah(i);
  const ring = () => d.getElementById('lampTambah').textContent;
  assert.match(ring(), /5 dipilih, 3 diunggah, 2 kurang/);
  assert.deepEqual(JSON.parse(JSON.stringify(w.akLampiran.tambahan())), { dipilih: 5, diunggah: 3, kurang: 2 });
  const lw = d.getElementById('lampWajib'), lt = d.getElementById('lampTambah');
  assert.ok(lw && lt && lw !== lt, 'kekurangan wajib dan tambahan terpisah');
  // Hapus satu berkas.
  const hapus = [...d.querySelectorAll('[data-lamp="5"] button')].find((b) => b.textContent === 'Hapus'); hapus.click(); await jeda();
  assert.match(ring(), /5 dipilih, 2 diunggah, 3 kurang/);
  assert.equal(d.getElementById('bSave').disabled, false, 'simpan draf tetap bisa');
  const pv = d.querySelector('[data-ui="preview"]'); assert.ok(pv && !pv.disabled, 'pratinjau tetap tersedia');
  // Batalkan pilihan opsional yang tidak diperlukan: kewajibannya hilang.
  for (const i of [5, 7]) { const c = d.querySelector(`input[data-c="l.${i}"]`); c.checked = false; c.dispatchEvent(new w.Event('change', { bubbles: true })); }
  await jeda();
  assert.match(ring(), /3 dipilih, 2 diunggah, 1 kurang/);
  const kurang = w.akLampiran.kurang().join(' | ');
  assert.doesNotMatch(kurang, /Persediaan|Bendahara/);
  assert.match(kurang, /Kertas Kerja Akrual/);
});
