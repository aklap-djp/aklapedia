// Uji tampilan portal dengan jsdom: penjaga sesi (boot.js), data dari Supabase di bawah RLS sungguhan,
// lima modul, angka KPI, cakupan akses, isian tindak lanjut, dan Keluar. Bukan peramban penuh: tata letak tidak diuji.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import { mulai, ROOT } from './bantu.mjs';

let T;
const fx = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/sintetis/mi-data.json'), 'utf8'));
const json = (x) => JSON.parse(JSON.stringify(x));
const terlihat = (d) => [...d.querySelectorAll('section[data-seksi]')].filter((s) => !s.hidden).map((s) => s.id);
const ke = async (w, hash) => { w.location.hash = hash; await T.jeda(150); };
test.before(async () => { T = await mulai(); });
test.after(async () => { await T.tutup(); });

test('P01 tanpa sesi: portal tidak memuat data dan mengarah ke halaman masuk (alamat #hal ikut)', async () => {
  const { w, pindah, galat } = await T.buka('#hal=hal-library');
  assert.match(pindah[0] || '', /\/aklapedia\/masuk\/\?habis=1#hal=hal-library$/);
  assert.equal(w.MI_DATA, undefined);
  assert.ok(w.document.documentElement.classList.contains('ak-memuat'), 'isi portal tetap tertutup');
  assert.deepEqual(galat, []);
});

test('P02 akun nasional: Beranda dan enam modul (termasuk Aklap Studio), data sama dengan seed, angka KPI, semua halaman tampil', async () => {
  const { palsu } = await T.akun('nasional.satu@kemenkeu.go.id', [['admin_aklap', 'nasional']]);
  const { w, d, galat, pindah } = await T.buka('', palsu);
  assert.deepEqual(pindah, []);
  const menu = [...d.querySelectorAll('#ak-nav .ak-menu-label')].map((x) => x.textContent);
  assert.deepEqual(menu, ['Beranda', 'Aklap Monitor', 'Aklap Studio', 'Aklap Library', 'Aklap Journal', 'Aklap Care', 'Aklap Feedback', 'Aklap Update']);
  assert.deepEqual(terlihat(d), ['hal-home'], 'halaman awal setelah masuk: Beranda');
  assert.match(d.getElementById('depan').textContent, /Nasional[\s\S]*Aklap Monitor[\s\S]*Aklap Studio/);
  assert.deepEqual(json(w.MI_META), fx.meta);
  assert.equal(w.MI_DATA.rekap.length, fx.data.rekap.length);
  assert.deepEqual(json(w.MI_DATA), fx.data, 'data dari Supabase sama persis dengan data sintetis sumber');
  const angka = (id) => Number(d.querySelector(`[data-draw="${id}"]`).textContent.replace(/\D/g, ''));
  assert.equal(angka('k-total'), fx.data.rekap.reduce((s, r) => s + r.total, 0));
  assert.equal(angka('k-rekon'), fx.data.rekap.filter((r) => r.kelompok_status === 'Rekon belum selesai').length);
  for (const h of w.AK.semuaHal) {
    await ke(w, '#hal=' + h);
    /* III-477 M03.3: alamat lama Monitoring LO dialihkan ke Monitoring (Wilayah & Satker). */
    if (h === 'hal-lo') { assert.deepEqual(terlihat(d), ['beranda'], h); continue; }
    assert.deepEqual(terlihat(d), [h], h);
    if (h === 'hal-lk') assert.equal(d.getElementById('lk-frame').getAttribute('src'), 'assets/studio/lk.html?tertanam=1', 'Aklap Studio dimuat saat dibuka');
    else assert.ok(d.getElementById(h).textContent.trim().length > 40, h + ' kosong');
  }
  for (const h of ['hal-insight', 'hal-calendar', 'hal-academy']) assert.equal(d.getElementById(h), null, h + ' sudah dihapus');
  assert.equal(d.querySelector('.ak-akun-email-menu').textContent, 'nasional.satu@kemenkeu.go.id');
  assert.match(d.getElementById('ak-akun-menu').textContent, /Admin Aklap[\s\S]*Nasional/);
  assert.equal(w.AK_LO.daftar.length, 6);
  assert.deepEqual(galat, []);
});

test('P03 cakupan satker dan kanwil: hanya baris dalam cakupan; tanpa cakupan muncul pemberitahuan', async () => {
  const sk = fx.data.rekap.find((r) => r.kode_kanwil !== '-' && fx.data.rincian.some((x) => x.kode_satker === r.kode_satker && x.jenis === 'Telaah Akun'));
  const a = await T.buka('', (await T.akun('satker.satu@kemenkeu.go.id', [['user', 'satker', sk.kode_satker]])).palsu);
  assert.deepEqual(json(a.w.MI_DATA.rekap.map((r) => r.kode_satker)), [sk.kode_satker]);
  assert.ok(a.w.MI_DATA.rincian.every((r) => r.kode_satker === sk.kode_satker));
  assert.deepEqual(a.galat, []);
  const b = await T.buka('', (await T.akun('kanwil.satu@kemenkeu.go.id', [['user', 'kanwil', sk.kode_kanwil]])).palsu);
  const harap = fx.data.rekap.filter((r) => r.kode_kanwil === sk.kode_kanwil).map((r) => r.kode_satker).sort();
  assert.deepEqual(json(b.w.MI_DATA.rekap.map((r) => r.kode_satker)).sort(), harap);
  const c = await T.buka('', (await T.akun('belum.akses@kemenkeu.go.id')).palsu);
  assert.equal(c.w.MI_DATA.rekap.length, 0); assert.equal(c.w.MI_DATA.rincian.length, 0);
  assert.match(c.d.querySelector('.ak-akses-belum').textContent, /belum ditetapkan/);
  assert.equal(c.w.AK_LO.daftar.length, 6, 'direktori LO tetap terbaca akun aktif');
  assert.deepEqual(c.galat, []);
});

test('P04 isian Telaah Akun: tersimpan lewat RLS, satker dan pengisi diisi server, di luar cakupan ditolak', async () => {
  const sk = fx.data.rekap.find((r) => fx.data.rincian.some((x) => x.kode_satker === r.kode_satker && x.jenis === 'Telaah Akun'));
  const { id, palsu } = await T.akun('isian.satu@kemenkeu.go.id', [['user', 'satker', sk.kode_satker]]);
  const { w, d, galat } = await T.buka('', palsu);
  await ke(w, `#hal=hal-satker&satker=${sk.kode_satker}&jenis=Telaah%20Akun`);
  const tombol = d.querySelector('.mi-isi-btn'); assert.ok(tombol, 'tombol isian');
  tombol.click();
  const f = d.getElementById('mi-form-isi');
  assert.ok(!f.elements.nip && !f.elements.hp && !f.elements.nama, 'NIP/HP/nama tidak diminta');
  assert.equal(d.getElementById('mi-isi-pengisi').textContent, 'isian.satu@kemenkeu.go.id');
  f.elements.status.value = 'Akan diperbaiki'; f.elements.penjelasan.value = 'Akan dikoreksi lewat jurnal penyesuaian bulan ini.';
  f.dispatchEvent(new w.Event('submit', { cancelable: true }));
  await T.jeda(400);
  assert.match(d.getElementById('mi-isi-pesan').textContent, /diterima/);
  const row = (await T.S.db.query('select * from public.tindak_lanjut order by created_at desc limit 1')).rows[0];
  assert.equal(row.user_id, id); assert.equal(row.kode_satker, sk.kode_satker); assert.equal(row.id_baris, tombol.dataset.idBaris);
  assert.equal(new Date(row.posisi_data).toISOString().slice(0, 10), fx.meta.posisi);
  // Baris satker lain tidak bisa diisi walau id-nya diketahui (permintaan langsung ke API, melewati tampilan).
  const lain = fx.data.rincian.find((x) => x.kode_satker !== sk.kode_satker && x.jenis === 'Telaah Akun');
  const r = await palsu.klien.from('tindak_lanjut').insert({ id_baris: lain.id, status: 'Akan diperbaiki', penjelasan: 'Mencoba baris satker lain.' });
  assert.ok(r.error, 'ditolak');
  assert.deepEqual(galat, []);
});

test('P05 Keluar: sesi dicabut, data dibersihkan, diarahkan ke halaman masuk', async () => {
  const { palsu } = await T.akun('keluar.satu@kemenkeu.go.id', [['user', 'nasional']]);
  const { w, d, pindah } = await T.buka('', palsu);
  d.querySelector('.ak-akun-btn').click();
  d.querySelector('.ak-akun-keluar').click();
  await T.jeda(300);
  assert.match(pindah.at(-1) || '', /masuk\/\?(keluar|habis)=1/);
  assert.equal(w.MI_DATA.rekap.length, 0);
  assert.equal((await palsu.klien.auth.getUser()).data.user, null);
});

test('P06 akun pending (password belum dibuat) dikeluarkan oleh penjaga portal', async () => {
  const p = T.buatPalsu();
  await p.klien.auth.signInWithOtp({ email: 'pending.satu@kemenkeu.go.id', options: { shouldCreateUser: true } });
  await p.klien.auth.verifyOtp({ email: 'pending.satu@kemenkeu.go.id', token: p.st.kotak.at(-1).kode, type: 'email' });
  const { w, pindah } = await T.buka('', p);
  assert.match(pindah[0] || '', /masuk\/\?belumaktif=1/);
  assert.equal(w.MI_DATA, undefined);
});

test('P09 sesi lebih dari 12 jam: data kosong di RLS, status expired, portal mengarah ke halaman masuk', async () => {
  const { id, palsu } = await T.akun('lama.satu@kemenkeu.go.id', [['user', 'nasional']]);
  await T.S.db.query("update auth.sessions set created_at = now() - interval '13 hours' where user_id = $1", [id]);
  assert.equal((await palsu.klien.from('telaah_rekap').select('kode_satker')).data.length, 0);
  assert.equal((await palsu.klien.rpc('status_akun')).data, 'expired');
  const { w, pindah } = await T.buka('', palsu);
  assert.match(pindah[0] || '', /masuk\/\?habis=1/);
  assert.equal(w.MI_DATA, undefined);
});

test('P07 repositori publik: tanpa data asli, nomor HP, atau rahasia', () => {
  const files = execFileSync('git', ['-C', ROOT, 'ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  for (const f of files) {
    if (/\.(png|webp|jpe?g|ico|woff2?)$/.test(f) || f.startsWith('node_modules/') || f === 'tests/portal.test.mjs' || !fs.existsSync(path.join(ROOT, f))) continue;
    const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.doesNotMatch(s, /window\.MI_DATA\s*=\s*\{"rekap"/, f);
    assert.doesNotMatch(s, /"kode_satker":\s*"[0-8]\d{5}"|'[0-8]\d{5}', 'Satker|\('[0-8]\d{5}',/, f + ': kode satker asli');
    assert.doesNotMatch(s, /hp:\s*['"]62\d{8,}|"hp":\s*"62\d{8,}"|'62\d{9,}'/, f + ': nomor HP');
    assert.doesNotMatch(s, /sb_secret_[A-Za-z0-9]|re_[A-Za-z0-9]{20,}|SUPABASE_SERVICE_ROLE_KEY=\S+|SMTP_PASS=\S+/, f + ': rahasia');
    assert.doesNotMatch(s, /script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}/, f + ': alamat Apps Script asli');
  }
  assert.ok(!files.some((f) => f.startsWith('data/private/')));
  const cfg = fs.readFileSync(path.join(ROOT, 'assets/js/config.js'), 'utf8');
  assert.match(cfg, /supabaseKey: ''/, 'config.js di repositori tanpa kunci');
});

test('P08 kesetaraan data asli (opsional, lokal): seed dari folder privat, portal identik dengan sumber', { skip: !process.env.AKLAP_UJI_DATA_ASLI }, async () => {
  const dir = process.env.AKLAP_UJI_DATA_ASLI;
  const sql = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'aklap-seed-')), 'asli.sql');
  execFileSync('node', [path.join(ROOT, 'supabase/tools/buat-seed.js'), dir, sql]);
  const T2 = await mulai({ berkasSeed: sql });
  try {
    const src = JSON.parse(fs.readFileSync(path.join(dir, 'mi-data.json'), 'utf8'));
    const { palsu } = await T2.akun('kesetaraan@kemenkeu.go.id', [['admin_aklap', 'nasional']]);
    const { w, d, galat } = await T2.buka('', palsu);
    assert.deepEqual(json(w.MI_DATA), src.data); assert.deepEqual(json(w.MI_META), src.meta);
    const angka = (id) => Number(d.querySelector(`[data-draw="${id}"]`).textContent.replace(/\D/g, ''));
    assert.equal(angka('k-total'), src.data.rekap.reduce((s, r) => s + r.total, 0));
    assert.equal(angka('k-rekon'), src.data.rekap.filter((r) => r.kelompok_status === 'Rekon belum selesai').length);
    for (const h of w.AK.semuaHal) { w.location.hash = '#hal=' + h; await T2.jeda(150); assert.deepEqual(terlihat(d), [h], h); }
    assert.deepEqual(galat, []);
    console.log(`# data asli: ${src.data.rekap.length} satker, ${src.data.rincian.length} rincian, total ${angka('k-total')}, belum rekon ${angka('k-rekon')}`);
  } finally { await T2.tutup(); fs.rmSync(path.dirname(sql), { recursive: true, force: true }); }
});
