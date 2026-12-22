'use strict';
/* Uji regresi portal setelah login (L01 sisi klien, L22 sebagian, L23), memakai jsdom yang memuat halaman dari server sungguhan.
   Bukan peramban penuh: tata letak, kontras, dan tangkapan layar tidak diuji di sini. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole, CookieJar } = require('jsdom');
const { mulai } = require('./bantu');

let T; const jendela = [];
test.before(async () => { T = await mulai(); });
test.after(async () => { jendela.forEach((w) => w.close()); await T.tutup(); });

async function buka(j, hash = '') {
  const jar = new CookieJar();
  for (const [k, v] of j.c) jar.setCookieSync(`${k}=${v}; Path=/`, T.B);
  const galat = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => { if (!/navigation|Not implemented: (window\.scrollTo|HTMLDialogElement)/.test(e.message)) galat.push(e.message.slice(0, 300)); });
  vc.on('error', (...a) => galat.push(a.join(' ').slice(0, 300)));
  const pindah = [];
  const dom = await JSDOM.fromURL(T.B + hash, {
    resources: 'usable', runScripts: 'dangerously', pretendToBeVisual: true, cookieJar: jar, virtualConsole: vc,
    beforeParse(w) {
      w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
      w.fetch = async (u, o = {}) => {
        const url = new URL(u, w.location.href);
        const h = { ...(o.headers || {}), Cookie: jar.getCookieStringSync(url.href) };
        if (o.method && o.method !== 'GET') h.Origin = T.cfg.origin;
        const r = await fetch(url, { ...o, headers: h, redirect: 'manual' });
        for (const c of r.headers.getSetCookie()) jar.setCookieSync(c, url.href);
        return r;
      };
      w.akArahkan = (u) => pindah.push(String(u));
    }
  });
  jendela.push(dom.window);
  await new Promise((ok) => { if (dom.window.document.readyState === 'complete') ok(); else dom.window.addEventListener('load', ok); });
  await new Promise((r) => setTimeout(r, 400));
  return { dom, w: dom.window, d: dom.window.document, galat, pindah };
}
const terlihat = (d) => [...d.querySelectorAll('section[data-seksi]')].filter((s) => !s.hidden).map((s) => s.id);
const ke = async (w, hash) => { w.location.hash = hash; await new Promise((r) => setTimeout(r, 120)); };

test('L23 nasional: lima menu, Monitor sebagai halaman awal, angka dari data, semua halaman tampil tanpa galat', async () => {
  const e = 'nasional.satu@pajak.go.id'; await T.daftar(e); T.beri(e, 'nasional');
  const { j } = await T.masuk(e);
  const { w, d, galat } = await buka(j);
  const menu = [...d.querySelectorAll('#ak-nav .ak-menu-label')].map((x) => x.textContent);
  assert.deepEqual(menu, ['Aklap Monitor', 'Aklap Library', 'Aklap Journal', 'Aklap Care', 'Aklap Update']);
  assert.deepEqual(terlihat(d), ['beranda'], 'halaman awal setelah masuk');
  const fx = JSON.parse(fs.readFileSync(path.join(T.cfg.dataDir, 'mi-data.json'), 'utf8'));
  assert.equal(w.MI_DATA.rekap.length, fx.data.rekap.length); assert.equal(w.MI_DATA.rincian.length, fx.data.rincian.length);
  assert.deepEqual(JSON.parse(JSON.stringify(w.MI_DATA)), fx.data, 'data sama persis dengan sumber server');
  const angka = (id) => Number(d.querySelector(`[data-draw="${id}"]`).textContent.replace(/\D/g, ''));
  assert.equal(angka('k-total'), fx.data.rekap.reduce((s, r) => s + r.total, 0));
  assert.equal(angka('k-satker'), fx.data.rekap.filter((r) => r.total > 0).length);
  assert.equal(angka('k-rekon'), fx.data.rekap.filter((r) => r.kelompok_status === 'Rekon belum selesai').length);
  assert.ok(!d.querySelector('[data-contoh]') || !d.querySelector('[data-contoh]').hidden, 'pill Data contoh tampil untuk data sintetis');
  for (const h of w.AK.semuaHal) {
    await ke(w, '#hal=' + h);
    assert.deepEqual(terlihat(d), [h], h);
    assert.ok(d.getElementById(h).textContent.trim().length > 40, h + ' kosong');
  }
  for (const h of ['hal-insight', 'hal-calendar', 'hal-academy']) assert.equal(d.getElementById(h), null, h + ' sudah dihapus');
  await ke(w, '#hal=hal-satker&satker=' + fx.data.rekap[5].kode_satker);
  assert.match(d.getElementById('hal-satker').textContent, new RegExp(fx.data.rekap[5].nama_satker));
  await ke(w, '#bk-a10'); await new Promise((r) => setTimeout(r, 100));
  assert.deepEqual(terlihat(d), ['hal-buku'], 'tautan lama buku dialihkan');
  const akun = d.querySelector('.ak-akun-email'); assert.ok(akun); assert.equal(akun.textContent, e);
  assert.deepEqual(galat, []);
});

test('L18 di tampilan: satker hanya melihat satkernya; tanpa penugasan muncul pemberitahuan', async () => {
  const fx = JSON.parse(fs.readFileSync(path.join(T.cfg.dataDir, 'mi-data.json'), 'utf8'));
  const sk = fx.data.rekap.find((r) => fx.data.rincian.some((x) => x.kode_satker === r.kode_satker && x.jenis === 'Telaah Akun'));
  const e = 'satker.satu@pajak.go.id'; await T.daftar(e); T.beri(e, 'satker', sk.kode_satker);
  const { j } = await T.masuk(e);
  const { w, d, galat } = await buka(j);
  assert.deepEqual(JSON.parse(JSON.stringify(w.MI_DATA.rekap.map((r) => r.kode_satker))), [sk.kode_satker]);
  assert.equal(Number(d.querySelector('[data-draw="k-satker-jml"]').textContent.replace(/\D/g, '')), 1);
  // Isi penjelasan Telaah Akun lewat dialog, terkirim ke API dengan CSRF
  await ke(w, `#hal=hal-satker&satker=${sk.kode_satker}&jenis=Telaah%20Akun`);
  const tombol = d.querySelector('.mi-isi-btn'); assert.ok(tombol, 'tombol isian');
  tombol.click();
  const f = d.getElementById('mi-form-isi');
  assert.ok(!f.elements.nip && !f.elements.hp && !f.elements.nama, 'NIP/HP/nama tidak diminta');
  f.elements.status.value = 'Akan diperbaiki'; f.elements.penjelasan.value = 'Akan dikoreksi lewat jurnal penyesuaian bulan ini.';
  f.dispatchEvent(new w.Event('submit', { cancelable: true }));
  await new Promise((r) => setTimeout(r, 300));
  assert.match(d.getElementById('mi-isi-pesan').textContent, /diterima/);
  const row = T.app.db.q('SELECT * FROM followups ORDER BY id DESC LIMIT 1').get();
  assert.equal(row.kode_satker, sk.kode_satker); assert.equal(row.id_baris, tombol.dataset.idBaris);
  assert.deepEqual(galat, []);
  const e2 = 'belum.akses@pajak.go.id'; await T.daftar(e2);
  const b = await buka((await T.masuk(e2)).j);
  assert.equal(b.w.MI_DATA.rekap.length, 0);
  assert.match(b.d.querySelector('.ak-akses-belum').textContent, /belum ditetapkan/);
  assert.deepEqual(b.galat, []);
});

test('L12 di tampilan: Keluar mencabut sesi di server dan mengarah ke halaman masuk', async () => {
  const e = 'keluar.satu@pajak.go.id'; await T.daftar(e); T.beri(e, 'nasional');
  const { j } = await T.masuk(e);
  const { d, pindah } = await buka(j);
  d.querySelector('.ak-akun-btn').click();
  d.querySelector('.ak-akun-keluar').click();
  await new Promise((r) => setTimeout(r, 300));
  assert.match(pindah.pop() || '', /masuk\/\?keluar=1/);
  assert.equal((await T.req('auth/session', { j })).status, 401);
});

test('L01 halaman masuk: tanpa data portal, tanpa sidebar, kolom sesuai', async () => {
  const r = await T.req('masuk/');
  assert.doesNotMatch(r.teks, /MI_DATA|ak-nav|mi-side/);
  const dom = new JSDOM(r.teks);
  const q = (s) => dom.window.document.querySelector(s);
  assert.equal(q('#masuk-email').getAttribute('autocomplete'), 'username');
  assert.equal(q('#masuk-password').getAttribute('autocomplete'), 'current-password');
  assert.equal(q('#kode-otp').getAttribute('autocomplete'), 'one-time-code');
  assert.equal(q('#kode-otp').getAttribute('inputmode'), 'numeric');
  assert.equal(q('#pw-baru').getAttribute('autocomplete'), 'new-password');
  assert.ok(q('#ms-pesan[aria-live]'));
  assert.match(q('.ms-logo').getAttribute('src'), /logo-aklapedia\.webp$/);
  assert.equal((await T.req('assets/brand/logo-aklapedia.webp')).status, 200);
});

test('L17 artefak publik: berkas di repositori tidak memuat data telaah asli, nomor HP, atau rahasia', async () => {
  const { execFileSync } = require('node:child_process');
  const files = execFileSync('git', ['-C', T.cfg.root, 'ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  for (const f of files) {
    if (/\.(png|webp|jpe?g|ico)$/.test(f) || f.startsWith('node_modules/') || f.startsWith('server/test/')) continue;
    const s = fs.readFileSync(path.join(T.cfg.root, f), 'utf8');
    assert.doesNotMatch(s, /window\.MI_DATA\s*=\s*\{"rekap"/, f);
    assert.doesNotMatch(s, /"kode_satker":\s*"1\d{5}"/, f + ': kode satker asli');
    assert.doesNotMatch(s, /hp:\s*"62\d{8,}"|"hp":\s*"62\d{8,}"/, f + ': nomor HP');
    assert.doesNotMatch(s, /SMTP_PASS=\S+|AKLAP_OTP_SECRET=[0-9a-f]{32,}/, f + ': rahasia');
  }
  assert.ok(files.includes('data/sintetis/mi-data.json'));
  assert.ok(!files.some((f) => f.startsWith('data/private/')));
});

test('Kesetaraan data asli (opsional): server melayani MI_DATA identik dengan sumber', { skip: !process.env.AKLAP_UJI_DATA_ASLI }, async () => {
  const dir = process.env.AKLAP_UJI_DATA_ASLI;
  const T2 = await mulai({ AKLAP_DATA_DIR: dir });
  try {
    const e = 'kesetaraan@pajak.go.id'; await T2.daftar(e); T2.beri(e, 'nasional');
    const { j } = await T2.masuk(e);
    const w = {}; new Function('window', (await T2.req('app/data.js', { j })).teks)(w);
    const src = JSON.parse(fs.readFileSync(path.join(dir, 'mi-data.json'), 'utf8'));
    assert.deepEqual(w.MI_DATA, src.data); assert.deepEqual(w.MI_META, src.meta);
    // Seluruh halaman tetap tampil tanpa galat dengan data asli
    const T0 = T; T = T2;
    try {
      const b = await buka(j);
      for (const h of b.w.AK.semuaHal) { await ke(b.w, '#hal=' + h); assert.deepEqual(terlihat(b.d), [h], h); }
      assert.deepEqual(b.galat, []);
      const angka = (id) => Number(b.d.querySelector(`[data-draw="${id}"]`).textContent.replace(/\D/g, ''));
      await ke(b.w, '#hal=beranda');
      assert.equal(angka('k-total'), src.data.rekap.reduce((s, r) => s + r.total, 0));
      assert.equal(angka('k-rekon'), src.data.rekap.filter((r) => r.kelompok_status === 'Rekon belum selesai').length);
    } finally { T = T0; }
  } finally { await T2.tutup(); }
});

test('L22 halaman masuk di jsdom: daftar, verifikasi, buat password, login gagal dan berhasil', async () => {
  const galat = []; const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => { if (!/navigation/.test(e.message)) galat.push(e.message.slice(0, 200)); });
  const jar = new CookieJar(); const pindah = [];
  const dom = await JSDOM.fromURL(T.B + 'masuk/', { resources: 'usable', runScripts: 'dangerously', pretendToBeVisual: true, cookieJar: jar, virtualConsole: vc,
    beforeParse(w) {
      w.fetch = async (u, o = {}) => { const url = new URL(u, w.location.href); const r = await fetch(url, { ...o, headers: { ...(o.headers || {}), Origin: T.cfg.origin, Cookie: jar.getCookieStringSync(url.href) }, redirect: 'manual' }); for (const c of r.headers.getSetCookie()) jar.setCookieSync(c, url.href); return r; };
    } });
  jendela.push(dom.window);
  const { window: w } = dom, d = w.document, jeda = (ms = 400) => new Promise((r) => setTimeout(r, ms));
  await new Promise((ok) => (d.readyState === 'complete' ? ok() : w.addEventListener('load', ok)));
  const kirim = (id) => d.getElementById(id).dispatchEvent(new w.Event('submit', { cancelable: true }));
  w.location.hash = '#daftar'; await jeda(100);
  assert.equal(d.getElementById('l-email').hidden, false);
  d.getElementById('email-email').value = 'ui.satu@pajak.go.id'; kirim('l-email'); await jeda();
  assert.equal(d.getElementById('l-kode').hidden, false); assert.match(d.getElementById('kode-email').textContent, /^ui\*+@pajak\.go\.id$/);
  d.getElementById('kode-otp').value = await T.kodeTerakhir('ui.satu@pajak.go.id'); kirim('l-kode'); await jeda();
  assert.equal(d.getElementById('l-password').hidden, false);
  d.getElementById('pw-baru').value = d.getElementById('pw-konfirmasi').value = T.PW; kirim('l-password'); await jeda(1500);
  assert.equal(d.getElementById('l-selesai').hidden, false, d.getElementById('ms-pesan').textContent);
  w.location.hash = '#masuk'; await jeda(100);
  d.getElementById('masuk-email').value = 'ui.satu@pajak.go.id'; d.getElementById('masuk-password').value = 'salah salah salah salah'; kirim('l-masuk'); await jeda(1500);
  assert.match(d.getElementById('ms-pesan').textContent, /salah/);
  assert.equal(d.getElementById('masuk-password').value, '', 'password dikosongkan setelah gagal');
  d.getElementById('masuk-password').value = T.PW; kirim('l-masuk'); await jeda(1500);
  assert.match(d.getElementById('ms-pesan').textContent, /Berhasil masuk/);
  assert.ok([...jar.getCookiesSync(T.B)].some((c) => c.key === T.cfg.cookie.session), 'cookie sesi diterima');
  void pindah;
  assert.deepEqual(galat, []);
});
