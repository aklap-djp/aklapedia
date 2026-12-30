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

test('S40 LK-03: lampiran tambahan yang dipilih wajib diunggah; ekspor final terblokir, simpan dan pratinjau tetap bisa', async () => {
  const s = await buka(), { w, d, jeda, tombol } = s;
  const ekspor = async () => { d.querySelector('#bar [data-ui="export"]').click(); await jeda(); };
  const tutup = async () => { d.getElementById('close').click(); await jeda(); };
  const cek = d.querySelector('input[data-c="l.3"]'); cek.checked = true; cek.dispatchEvent(new w.Event('change', { bubbles: true })); await jeda();
  const st = () => d.querySelector('[data-lamp="3"] .lamp-st').textContent;
  assert.equal(st(), 'Dipilih · unggah berkas');
  await ekspor();
  assert.equal(d.getElementById('bDoc').disabled, true); assert.equal(d.getElementById('printBtn').disabled, true);
  assert.match(d.getElementById('lampBlok').textContent, /Lengkapi berkas[\s\S]*Sampul[\s\S]*Hasil Rekonsiliasi SAKTI/);
  assert.equal(d.getElementById('bSave').disabled, false, 'simpan draf tetap bisa');
  await tutup();
  // Unggah berkas fiktif.
  const inp = d.querySelector('[data-lamp="3"] input[type=file]');
  Object.defineProperty(inp, 'files', { value: [new w.File(['%PDF-1.4 fiktif'], 'rekon-fiktif.pdf', { type: 'application/pdf' })], configurable: true });
  inp.dispatchEvent(new w.Event('change')); await jeda();
  assert.match(st(), /^Diunggah · rekon-fiktif\.pdf/);
  await ekspor();
  // Batch III (III-109–114, III-473): yang tersisa sampul dan lampiran wajib, bukan lampiran tambahan ini.
  assert.equal(d.getElementById('bDoc').disabled, true); assert.doesNotMatch(d.getElementById('lampBlok').textContent, /Hasil Rekonsiliasi SAKTI/);
  await tutup();
  // Simpan draf: JSON hanya memuat nama berkas. Buka ulang: perlu ditautkan ulang dan ekspor kembali terblokir.
  let json = '';
  w.URL.createObjectURL = (b) => { const r = new w.FileReader(); r.onload = () => { json = r.result; }; r.readAsText(b); return 'blob:uji'; }; w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  d.getElementById('bSave').click(); await jeda(100);
  const draf = JSON.parse(json);
  assert.deepEqual(draf.lampFile['3'], { nama: 'rekon-fiktif.pdf', ukuran: 15, tipe: 'application/pdf' });
  assert.doesNotMatch(json, /PDF-1\.4/, 'isi berkas tidak masuk draf');
  if (!w.Blob.prototype.text) w.Blob.prototype.text = function () { return new Promise((r) => { const fr = new w.FileReader(); fr.onload = () => r(fr.result); fr.readAsText(this); }); };
  const fo = d.getElementById('fOpen');
  Object.defineProperty(fo, 'files', { value: [new w.File([json], 'draf.json', { type: 'application/json' })], configurable: true });
  fo.dispatchEvent(new w.Event('change'));
  let ya; for (let i = 0; i < 40 && !(ya = tombol(/^\s*Buka draf/)); i++) await jeda(40);
  assert.ok(ya, 'konfirmasi buka draf: ' + d.getElementById('msg').textContent); ya.click(); await jeda(150);
  assert.match(st(), /^Perlu ditautkan ulang · rekon-fiktif\.pdf/);
  await ekspor(); assert.equal(d.getElementById('bHtml').disabled, true); await tutup();
  // Batalkan pilihan: tidak lagi wajib.
  const c2 = d.querySelector('input[data-c="l.3"]'); c2.checked = false; c2.dispatchEvent(new w.Event('change', { bubbles: true })); await jeda();
  assert.equal(st(), 'Tidak disertakan');
  await ekspor(); assert.doesNotMatch(d.getElementById('lampBlok').textContent, /Hasil Rekonsiliasi SAKTI/); assert.match(d.getElementById('lampBlok').textContent, /Sampul/);
});

test('S41 LK-05: di dalam portal (bingkai) menu bagian tidak tampil berdampingan; dibuka lewat tombol Bagian LK', async () => {
  const dom = new JSDOM(HTML, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://uji.invalid/assets/studio/lk.html?tertanam=1',
    beforeParse(w) {
      w.HTMLDialogElement.prototype.showModal = function () { this.open = true; }; w.HTMLDialogElement.prototype.close = function () { this.open = false; };
      w.HTMLElement.prototype.scrollIntoView = function () {}; w.scrollTo = () => {}; w.console.error = () => {};
    }
  });
  const d = dom.window.document; await new Promise((r) => setTimeout(r, 300));
  assert.equal(d.body.classList.contains('embed'), true);
  const t = d.getElementById('toggle'); assert.match(t.textContent, /Bagian LK/); assert.equal(t.getAttribute('aria-label'), 'Bagian LK');
  t.click(); assert.equal(d.body.classList.contains('opened'), true, 'daftar bagian terbuka');
  // Di luar bingkai menu samping tetap seperti semula.
  const s = await buka(); assert.equal(s.d.body.classList.contains('embed'), false);
  dom.window.close();
});

test('L02.1 impor A.tsv lalu B.tsv: nilai berubah dan label asal menyebut Nercob', async () => {
  const s = await buka();
  await s.impor(['A.tsv', A]); await s.terapkan();
  await s.impor(['B.tsv', B]); await s.terapkan();
  assert.equal(s.nilai('nr.kbp.c'), '10.800'); assert.equal(s.nilai('lo.bbj.c'), '2.200');
  const e = s.d.querySelector('input.num[data-k="nr.kbp.c"]');
  assert.match(e.title, /Neraca Percobaan \(Nercob\)/);
});

test('N474.1 / N474.2 / L03 satu rumus perubahan: dari nol, keduanya nol, pembanding kosong dan pos defisit', async () => {
  const { w } = await buka(), R = w.akRumus;
  assert.deepEqual([R.pcN(50, 0), R.pcN(-50, 0), R.pcN(0, 0), R.pcN(50, null), R.pcN(0, 100)], [100, -100, null, null, -100]);
  assert.deepEqual([R.pcN(-60, -100), R.pcN(-140, -100), R.pcN(20, -100)], [40, -40, 120]);
  assert.match(R.nt(50, null), /data pembanding belum tersedia/); assert.match(R.nt(50, 0), /naik sebesar Rp50 atau 100/);
  assert.equal(R.nt(0, 0), 'tidak berubah');
  assert.match(R.nsd(-60, -100), /^defisit menyempit sebesar Rp40 atau 40/);
  assert.match(R.nsd(-140, -100), /^defisit melebar sebesar Rp40 atau 40/);
  assert.match(R.nsd(20, -100), /^berubah dari defisit menjadi surplus \(selisih Rp120 atau 120/);
  for (const v of [R.pcN(50, 0), R.pcN(0, 0), R.pcN(1, 0)]) assert.ok(v === null || Number.isFinite(v), 'tanpa NaN atau Infinity');
});

test('N473.1 / N476.1 delapan lampiran wajib: berkas sumber dipakai ulang, BMN kosong ditolak, pesan TW III; progres ikut syarat wajib', async () => {
  const s = await buka(), { w, d, jeda } = s;
  await s.impor(['A.tsv', A]); await s.terapkan(); await jeda(100);
  const L = w.akLampiran;
  assert.equal(L.wajibStatus('nca').ok, true, 'Neraca Percobaan Akrual dari berkas sumber');
  assert.match(L.wajibStatus('lo').teks, /Cetakan LO belum tersedia/);
  const isi = (j, nama, isiBerkas) => { const inp = d.querySelector(`input[data-wajib-file="${j}"]`); Object.defineProperty(inp, 'files', { value: [new w.File([isiBerkas], nama, { type: 'application/pdf' })], configurable: true }); inp.dispatchEvent(new w.Event('change')); };
  isi('bmn', 'bmn-kosong.pdf', ''); await jeda(120);
  assert.equal(L.wajibStatus('bmn').ok, false, 'berkas kosong tidak lolos');
  // IV-068: delapan sumber (KK dibuat Studio, tidak diunggah); BMN dokumen wajib tambahan dihitung terpisah.
  assert.equal(d.querySelector('input[data-wajib-file="kkt"]'), null, 'KK tidak diminta diunggah');
  for (const j of ['lra', 'nr', 'lo', 'lpe', 'nck', 'ncaw']) { isi(j, j + '.pdf', '%PDF-1.4 fiktif'); await jeda(60); }
  assert.equal(L.wajib(), 7);
  assert.ok(L.kurang().some((x) => /Realisasi Pendapatan dan Belanja per Akun \(wajib\)/.test(x)));
  isi('rak', 'rak.pdf', '%PDF-1.4 fiktif'); await jeda(60);
  assert.equal(L.wajib(), 8);
  isi('bmn', 'bmn-smt1.pdf', '%PDF-1.4 fiktif'); await jeda(120);
  assert.equal(L.wajib(), 8, 'BMN tidak termasuk delapan sumber');
  const id = (k, v) => { const e = d.querySelector(`[data-i="${k}"]`); e.value = v; e.dispatchEvent(new w.Event('input', { bubbles: true })); e.dispatchEvent(new w.Event('change', { bubbles: true })); };
  id('jenis', [...d.querySelectorAll('[data-i="jenis"] option')].find((o) => /Triwulan/.test(o.textContent)).value); await jeda(80);
  assert.match(d.getElementById('lampWajib').textContent, /Laporan BMN Semester I tahun anggaran yang sama/);
  const p0 = w.akProgres(); assert.ok(p0.total > 0 && p0.persen < 100);
  d.querySelector('[data-wajib="bmn"] button:last-of-type').click(); await jeda(80);
  assert.equal(L.wajib(), 8); assert.ok(w.akProgres().terpenuhi < p0.terpenuhi, 'progres turun saat lampiran wajib dihapus');
  assert.ok(L.kurang().some((x) => /Barang Milik Negara \(wajib\)/.test(x)), 'final tertahan');
});

test('L06.1 / L06.2 Word: logo kop memakai berkas logo sendiri, sampul memakai berkas sampul; ganti sampul tidak mengubah logo', async () => {
  const s = await buka(), { w, d, jeda, tombol } = s;
  let json = '';
  w.URL.createObjectURL = (b) => { if (b.type === 'application/json') { const r = new w.FileReader(); r.onload = () => { json = r.result; }; r.readAsText(b); } return 'blob:uji'; }; w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  if (!w.Blob.prototype.text) w.Blob.prototype.text = function () { return new Promise((r) => { const fr = new w.FileReader(); fr.onload = () => r(fr.result); fr.readAsText(this); }); };
  const JPG = '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACP/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==';
  const pakaiSampul = async (b64) => {
    d.getElementById('bSave').click(); await jeda(100);
    const draf = JSON.parse(json); draf.cov = { src: 'data:image/jpeg;base64,' + b64, w: 100, h: 141 };
    const fo = d.getElementById('fOpen');
    Object.defineProperty(fo, 'files', { value: [new w.File([JSON.stringify(draf)], 'draf.json', { type: 'application/json' })], configurable: true });
    fo.dispatchEvent(new w.Event('change'));
    let ya; for (let i = 0; i < 40 && !(ya = tombol(/^\s*Buka draf/)); i++) await jeda(40);
    ya.click(); await jeda(150);
    w.setImmediate = setImmediate; const u8 = await w.akDocx('uint8array');
    const z = await w.JSZip.loadAsync(u8);
    const rels = await z.file('word/_rels/document.xml.rels').async('string');
    const logoT = /Id="img1"[^>]*Target="([^"]+)"/.exec(rels) || /Target="([^"]+)"[^>]*Id="img1"/.exec(rels);
    return { z, rels, logo: logoT && logoT[1] };
  };
  const a = await pakaiSampul(JPG);
  assert.match(a.rels, /Id="cover"[^>]*Target="media\/cover\.jpg"/);
  assert.equal(a.logo, 'media/img1.png', 'logo kop punya relasi sendiri');
  const logoA = await a.z.file('word/' + a.logo).async('base64'), coverA = await a.z.file('word/media/cover.jpg').async('base64');
  assert.notEqual(logoA, coverA, 'kop tidak memakai gambar sampul');
  const kop = d.querySelector('.kop3 img').getAttribute('src').split(',')[1];
  assert.equal(logoA, kop, 'isi logo sama dengan logo kop');
  const b = await pakaiSampul(JPG.replace('VN//2Q==', 'VP//2Q=='));
  assert.equal(await b.z.file('word/' + b.logo).async('base64'), logoA, 'ganti sampul tidak mengubah logo');
  const doc = await b.z.file('word/document.xml').async('string');
  assert.ok(doc.includes('r:embed="img1"') && doc.includes('r:embed="cover"'));
});
