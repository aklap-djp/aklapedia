// Batch III tahap C: Monitor terpadu (III-394–412). Data sintetis, basis data PGlite dengan RLS sungguhan.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { mulai, ROOT } from './bantu.mjs';

let T;
const fx = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/sintetis/mi-data.json'), 'utf8'));
test.before(async () => { T = await mulai(); });
test.after(async () => { await T.tutup(); });
const tab = (d) => [...d.querySelectorAll('#ak-subnav .ak-sub')].map((x) => x.textContent);

test('C01 Super Admin: tepat tiga tab Monitoring, Verifikasi, Kelola Data; Cek Telaah tetap terbuka lewat pencarian', async () => {
  const sa = await T.akun('c.super@kemenkeu.go.id', [['super_admin', 'nasional']]);
  const { w, d, galat } = await T.buka('#hal=beranda', sa.palsu); await T.jeda(200);
  assert.deepEqual(tab(d), ['Monitoring', 'Verifikasi', 'Kelola Data']);
  const sk = fx.data.rekap[0], cari = d.getElementById('mt-cari');
  cari.value = sk.nama_satker.slice(0, 6); cari.dispatchEvent(new w.Event('input'));
  const opsi = [...d.querySelectorAll('#mt-saran [role=option]')];
  assert.ok(opsi.some((o) => o.dataset.kode === sk.kode_satker), 'saran memuat satker');
  cari.value = sk.kode_satker; cari.dispatchEvent(new w.Event('input'));
  cari.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter' })); await T.jeda(150);
  assert.equal(d.getElementById('hal-satker').hidden, false);
  assert.equal(w.dash.params().satker, sk.kode_satker);
  assert.equal(d.getElementById('mt-kembali').hidden, false);
  assert.deepEqual(galat, []);
});

test('C02 Admin Aklap: satu halaman tanpa baris tab, cakupan awal wilayah dampingan, beberapa Kanwil sekaligus', async () => {
  const kanwil = [...new Set(fx.data.rekap.filter((r) => r.kode_kanwil !== '-').map((r) => String(r.kode_kanwil)))].slice(0, 2);
  const adm = await T.akun('c.admin@kemenkeu.go.id', [['admin_aklap', 'nasional']]);
  for (const k of kanwil) await T.S.db.query('insert into public.penugasan_wilayah (user_id, kode_kanwil, dibuat_oleh) values ($1, $2, $1)', [adm.id, k]);
  const { w, d, galat } = await T.buka('#hal=beranda', adm.palsu); await T.jeda(250);
  assert.equal(d.getElementById('ak-subnav').hidden, true);
  const nama = [...new Set(fx.data.rekap.filter((r) => kanwil.includes(String(r.kode_kanwil))).map((r) => r.wilayah))];
  assert.deepEqual(w.dash.params().wilayah.split(';').sort(), nama.sort());
  assert.match(d.getElementById('mt-ket').textContent, /Wilayah Saya/);
  const n = fx.data.rekap.filter((r) => nama.includes(r.wilayah)).length;
  assert.match(d.getElementById('mt-ket').textContent, new RegExp(`${n} satker`));
  assert.equal(d.getElementById('mt-pesan').disabled, nama.length !== 1);
  d.getElementById('mt-nasional').click(); await T.jeda(100);
  assert.equal(w.dash.params().wilayah, undefined);
  assert.deepEqual(galat, []);
});

test('C03 Verifikasi: antrean penjelasan satker untuk Super Admin', async () => {
  const sk = fx.data.rekap.find((r) => fx.data.rincian.some((x) => x.kode_satker === r.kode_satker && x.jenis === 'Telaah Akun'));
  const ta = fx.data.rincian.find((x) => x.kode_satker === sk.kode_satker && x.jenis === 'Telaah Akun');
  const satker = await T.akun('c.satker@kemenkeu.go.id', [['user', 'satker', sk.kode_satker]]);
  await satker.palsu.klien.from('tindak_lanjut').insert({ id_baris: ta.id, status: 'Akan diperbaiki', penjelasan: 'Penjelasan uji antrean verifikasi.' });
  const sa = await T.akun('c.super2@kemenkeu.go.id', [['super_admin', 'nasional']]);
  const { d, galat } = await T.buka('#hal=hal-verifikasi', sa.palsu); await T.jeda(250);
  const isi = d.getElementById('vf-isi').textContent;
  assert.match(isi, /Penjelasan uji antrean verifikasi/);
  assert.ok(d.querySelector('#vf-isi .ak-verif-btn'));
  assert.deepEqual(galat, []);
});

test('M03.3 alamat lama Jenis Telaah dan Monitoring LO dialihkan sesuai hak untuk tiga peran', async () => {
  const sk = fx.data.rekap[0];
  const sa = await T.akun('m03.super@kemenkeu.go.id', [['super_admin', 'nasional']]);
  let r = await T.buka('#hal=hal-lo', sa.palsu); await T.jeda(200);
  assert.equal(r.w.dash.params().hal, 'beranda');
  assert.equal(r.d.getElementById('hal-lo').hidden, true, 'Monitoring LO lama tidak tampil');
  assert.deepEqual(tab(r.d), ['Monitoring', 'Verifikasi', 'Kelola Data'], 'navigasi lama tidak bertambah');
  r = await T.buka('#hal=hal-jenis', sa.palsu); await T.jeda(200);
  assert.equal(r.d.getElementById('hal-jenis').hidden, false, 'Jenis Telaah tetap rincian bagi pengelola');
  const adm = await T.akun('m03.admin@kemenkeu.go.id', [['admin_aklap', 'nasional']]);
  r = await T.buka('#hal=hal-lo', adm.palsu); await T.jeda(200);
  assert.equal(r.w.dash.params().hal, 'beranda');
  assert.equal(r.d.getElementById('ak-subnav').hidden, true);
  const st = await T.akun('m03.satker@kemenkeu.go.id', [['user', 'satker', sk.kode_satker]]);
  for (const h of ['#hal=hal-lo', '#hal=hal-jenis']) {
    r = await T.buka(h, st.palsu); await T.jeda(200);
    assert.equal(r.w.dash.params().hal, 'beranda', h + ' ke halaman unit');
    assert.equal(r.d.getElementById('hal-jenis').hidden, true); assert.equal(r.d.getElementById('hal-lo').hidden, true);
    const sub = tab(r.d);
    assert.ok(!sub.includes('Jenis Telaah') && !sub.includes('Monitoring LO'), 'Satker tanpa tab lama: ' + sub);
  }
});

test('M03.1 cari lalu buka satker dan Kembali: kueri, cakupan dan fokus pulih; tidak ada halaman LO', async () => {
  const sa = await T.akun('m031.super@kemenkeu.go.id', [['super_admin', 'nasional']]);
  const { w, d, galat } = await T.buka('#hal=beranda', sa.palsu); await T.jeda(200);
  const sk = fx.data.rekap[0], cari = d.getElementById('mt-cari');
  cari.focus(); cari.value = sk.kode_satker; cari.dispatchEvent(new w.Event('input'));
  cari.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter' })); await T.jeda(150);
  assert.equal(d.getElementById('hal-satker').hidden, false);
  assert.equal(d.getElementById('hal-lo').hidden, true);
  d.getElementById('mt-kembali').click(); await T.jeda(250);
  assert.equal(d.getElementById('beranda').hidden, false);
  assert.equal(d.getElementById('mt-cari').value, sk.kode_satker, 'kueri pulih');
  assert.equal(d.activeElement && d.activeElement.id, 'mt-cari', 'fokus kembali ke pencarian');
  // Dari baris tabel satker: fokus kembali ke baris asal.
  const baris = d.querySelector('[data-draw="tabel-satker-5"] tbody tr');
  if (baris) {
    const kunci = baris.cells[0].textContent.trim();
    const pemicu = baris.querySelector('button,a') || baris; pemicu.click(); await T.jeda(200);
    if (!d.getElementById('hal-satker').hidden) {
      d.getElementById('mt-kembali').click(); await T.jeda(250);
      const f = d.activeElement, tr = f && f.closest('tr');
      assert.ok(tr && tr.cells[0].textContent.trim() === kunci, 'fokus ke baris asal: ' + kunci);
    }
  }
  assert.deepEqual(galat, []);
});
