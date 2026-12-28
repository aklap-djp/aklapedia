// III-477 L05.2: grafik dinomori ulang tanpa lubang; daftar tabel/grafik dari isi yang disertakan; Word memakai PAGEREF.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const HTML = fs.readFileSync(new URL('../assets/studio/lk.html', import.meta.url), 'utf8');
test('L05.2 sembunyikan grafik kedua: grafik berikut dan daftar dinomori ulang; Word merujuk halaman lewat penanda', async () => {
  const dom = new JSDOM(HTML, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://uji.invalid/assets/studio/lk.html',
    beforeParse(w) {
      w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
      w.HTMLDialogElement.prototype.close = function () { this.open = false; };
      w.HTMLElement.prototype.scrollIntoView = function () {};
      w.fetch = () => Promise.reject(new Error('tanpa jaringan'));
      w.console.error = () => {}; w.setImmediate = setImmediate; w.TextEncoder = TextEncoder;
    }
  });
  const w = dom.window, d = w.document, jeda = (ms = 120) => new Promise((r) => setTimeout(r, ms));
  await jeda(150);
  const graf = () => [...d.querySelectorAll('#doc [data-graf]')].filter((e) => !e.closest('.noexp')).map((e) => e.textContent);
  const lof = () => [...d.querySelectorAll('[data-oh="lof"] li')].map((e) => e.textContent);
  const awal = graf();
  assert.ok(awal.length >= 3, 'contoh memuat sedikitnya tiga grafik: ' + awal);
  assert.deepEqual(awal.map((t) => t.split(' ')[1]), awal.map((_, i) => String(i + 1)));
  assert.deepEqual(lof(), awal);
  // Sembunyikan grafik kedua (Neraca).
  const cb = d.querySelector('#fignr input[type=checkbox]'); cb.checked = false; cb.dispatchEvent(new w.Event('change', { bubbles: true }));
  await jeda();
  const kini = graf();
  assert.equal(kini.length, awal.length - 1);
  assert.deepEqual(kini.map((t) => t.split(' ')[1]), kini.map((_, i) => String(i + 1)), 'tanpa lubang: ' + kini);
  assert.ok(!kini.some((t) => /Aset tetap terpilih/.test(t)), 'grafik tersembunyi tidak tercantum');
  assert.deepEqual(lof(), kini, 'daftar grafik mengikuti');
  const lot = [...d.querySelectorAll('[data-oh="lot"] li')].map((e) => e.textContent);
  assert.ok(lot.some((x) => x.startsWith('Tabel I.1 Ringkasan Laporan Realisasi Anggaran')), 'daftar tabel dari judul tabel');
  // Word: setiap entri daftar memakai PAGEREF ke penanda pada judul yang sama; settings memperbarui isian.
  const u8 = await w.akDocx('uint8array');
  const z = await w.JSZip.loadAsync(u8), doc = await z.file('word/document.xml').async('string');
  assert.match(await z.file('word/settings.xml').async('string'), /updateFields w:val="true"/);
  const ref = [...doc.matchAll(/PAGEREF (_ak\d+)/g)].map((m) => m[1]);
  const bm = new Set([...doc.matchAll(/bookmarkStart w:id="\d+" w:name="(_ak\d+)"/g)].map((m) => m[1]));
  assert.ok(ref.length >= kini.length + lot.length, 'ada rujukan halaman untuk daftar');
  assert.ok(ref.every((r) => bm.has(r)), 'semua rujukan menunjuk penanda yang ada');
  fs.mkdirSync('/tmp/l05', { recursive: true }); fs.writeFileSync('/tmp/l05/lk-l05.docx', Buffer.from(u8));
});
