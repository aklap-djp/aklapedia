// III-477 L01: CaLK satu daftar bertingkat (V.A–V.F) di Aklap Studio. jsdom, Studio apa adanya, data sintetis.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const HTML = fs.readFileSync(new URL('../assets/studio/lk.html', import.meta.url), 'utf8');
async function buka(cari = '', hash = '') {
  const dom = new JSDOM(HTML, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://uji.invalid/assets/studio/lk.html' + cari + hash,
    beforeParse(w) {
      w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
      w.HTMLDialogElement.prototype.close = function () { this.open = false; };
      w.HTMLElement.prototype.scrollIntoView = function () {};
      w.fetch = () => Promise.reject(new Error('tanpa jaringan'));
      w.console.error = () => {};
    }
  });
  await new Promise((r) => setTimeout(r, 120));
  return dom.window;
}
const teks = (d) => [...d.querySelectorAll('#index button')].map((b) => b.querySelector('.lbl')?.textContent || b.textContent);

test('L01.1 Satker dan Admin E1 membuka Ikhtisar; satu daftar tanpa tab A–F', async () => {
  for (const cari of ['', '?tertanam=1&e1=1']) {
    const w = await buka(cari), d = w.document;
    assert.equal(d.getElementById('home').hidden, false, 'Ikhtisar terbuka ' + cari);
    assert.equal(d.querySelectorAll('#calk nav [data-ca], #calk [data-ca]').length, 0, 'tidak ada tab mendatar di halaman CaLK');
    const t = teks(d);
    for (const x of ['I. Laporan Realisasi Anggaran', 'II. Neraca', 'III. Laporan Operasional', 'IV. Laporan Perubahan Ekuitas', 'V. Catatan atas LK',
      'V.A Umum', 'V.B LRA', 'V.C Neraca', 'V.D LO', 'V.E LPE', 'V.F Pengungkapan Lainnya', 'Sampul', 'Sistematika', 'Kata Pengantar', 'Daftar Isi', 'Pernyataan Tanggung Jawab'])
      assert.ok(t.includes(x), x + ' ada di daftar');
    const grup = [...d.querySelectorAll('#index small')].map((s) => s.textContent);
    // V-023: Persiapan dan Laporan Pokok menjadi grup lipat; grup satu butir memakai judul kecil.
    assert.deepEqual(JSON.parse(JSON.stringify(grup)), ['CATATAN ATAS LAPORAN KEUANGAN', 'KK TELAAH', 'LAMPIRAN', 'PEMERIKSAAN']);
    assert.deepEqual([...d.querySelectorAll('#index .grup-h')].map((s) => s.textContent.replace(/[▾▸]/g, '').trim()), ['Persiapan', 'Laporan Pokok']);
    for (const id of ['sampul', 'sistem', 'kp3', 'isi3', 'ptj3']) {
      d.querySelector(`#index [data-to="${id}"]`).click();
      assert.equal(d.querySelector('.sheet:not(.off)').id, id, 'halaman awal ' + id + ' terbuka sendiri');
    }
  }
});

test('L01.2 isi V.B bertahan saat pindah dan melipat V; status per subbagian terpisah; aktif terbaca tanpa warna', async () => {
  const w = await buka(), d = w.document;
  d.querySelector('#index [data-ca="1"]').click();
  const sl = [...d.querySelectorAll('#calk .slice')];
  assert.equal(sl.length, 6);
  assert.equal(sl[1].classList.contains('away'), false);
  const ta = sl[1].querySelector('textarea[data-x]');
  ta.value = 'Narasi uji V.B sintetis.'; ta.dispatchEvent(new w.Event('input', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 250));
  d.querySelector('#index [data-ca="3"]').click();
  const g = d.querySelector('#index [data-grup="calk"]');
  g.click(); assert.equal(g.getAttribute('aria-expanded'), 'false'); assert.equal(d.getElementById('grupV').hidden, true);
  g.click(); assert.equal(g.getAttribute('aria-expanded'), 'true');
  assert.equal(sl[1].querySelector('textarea[data-x]').value, 'Narasi uji V.B sintetis.');
  const vb = d.querySelector('#index [data-ca="1"]'), vd = d.querySelector('#index [data-ca="3"]');
  assert.notEqual(vb.querySelector('.st').textContent, 'Belum diisi');
  assert.equal(vd.getAttribute('aria-current'), 'page', 'V.D aktif ditandai aria-current');
  assert.equal(vb.getAttribute('aria-current'), null);
  assert.ok(/text-decoration:underline/.test(HTML) && /aria-current\] \.lbl:before\{content:"▸ "\}/.test(HTML), 'penanda aktif bukan warna saja');
  // Usulan CaLK tidak diwakili status induk: lencana berada di V.F, bukan di grup.
  assert.equal(d.querySelector('#index [data-grup="calk"] .ungkap-n'), null);
});

test('L01.3 tautan lama ke CaLK dibuka lewat pemilih sempit dan fokus ke judul; kembali tanpa kehilangan draf', async () => {
  const w = await buka('', '#calk-D'), d = w.document;
  assert.equal(d.querySelector('.sheet:not(.off)').id, 'calk');
  const sl = [...d.querySelectorAll('#calk .slice')];
  assert.equal(sl[3].classList.contains('away'), false, 'V.D terbuka');
  assert.equal(d.activeElement, sl[3].querySelector('h3'), 'fokus ke judul V.D');
  const p = d.getElementById('pilihBagian');
  assert.equal(p.getAttribute('aria-label'), 'Bagian laporan');
  assert.equal(p.value, 'calk:3');
  const ta = sl[3].querySelector('textarea[data-x]'); ta.value = 'Draf V.D'; ta.dispatchEvent(new w.Event('input', { bubbles: true }));
  p.value = 'calk:0'; p.dispatchEvent(new w.Event('change'));
  assert.equal(sl[0].classList.contains('away'), false);
  assert.equal(d.activeElement, sl[0].querySelector('h3'));
  d.getElementById('prev').click();
  assert.equal(d.querySelector('.sheet:not(.off)').id, 'lpe', 'Sebelumnya dari V.A menuju IV. Laporan Perubahan Ekuitas');
  w.location.hash = '#calk/3'; w.dispatchEvent(new w.HashChangeEvent('hashchange'));
  assert.equal(sl[3].querySelector('textarea[data-x]').value, 'Draf V.D', 'draf tetap setelah kembali');
  for (const [h, j] of [['#ca=2', 2], ['#catatan-f', 5], ['#calk', 0]]) {
    w.location.hash = h; w.dispatchEvent(new w.HashChangeEvent('hashchange'));
    assert.equal(p.value, 'calk:' + j, h);
  }
});
