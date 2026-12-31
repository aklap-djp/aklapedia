// Tahap 2 paket konsolidasi 23 Des: HOME-01 (Beranda dua kartu, angka yang bisa ditekan), MON-01 sebagian (satker satu
// cakupan, saringan tindak lanjut, tanpa Ingat Satker Saya), LO-01 (Buat Pesan Pengingat dengan satu Kanwil). Data sintetis.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { mulai, ROOT } from './bantu.mjs';

let T;
const fx = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/sintetis/mi-data.json'), 'utf8'));
test.before(async () => { T = await mulai(); });
test.after(async () => { await T.tutup(); });
const baris = (d) => [...d.querySelectorAll('[data-draw="tabel-rincian"] tr')].filter((tr) => tr.querySelector('td:not([colspan])'));

test('H01 Beranda satker: identitas, tiga angka dengan sasaran berbeda, nol/tanpa sumber tidak tampil sebagai angka', async () => {
  // Penjelasan hanya bisa dikirim untuk baris Telaah Akun; jenis lain diselesaikan di sumbernya dan tetap Perlu Tindak Lanjut.
  const sk = fx.data.rekap.find((r) => { const x = fx.data.rincian.filter((y) => y.kode_satker === r.kode_satker); return x.length >= 3 && x.some((y) => y.jenis === 'Telaah Akun'); });
  const rin = fx.data.rincian.filter((x) => x.kode_satker === sk.kode_satker);
  const { palsu } = await T.akun('beranda.satu@kemenkeu.go.id', [['user', 'satker', sk.kode_satker]]);
  const kirim = await palsu.klien.from('tindak_lanjut').insert({ id_baris: rin.find((x) => x.jenis === 'Telaah Akun').id, status: 'Akan diperbaiki', penjelasan: 'Uji sintetis tindak lanjut beranda.' });
  assert.equal(kirim.error, null);
  const { w, d, galat } = await T.buka('#hal=hal-home', palsu);
  await T.jeda(200);
  // III-88–90: judul memakai nama satker, baris bawah kode dan wilayah.
  assert.equal(d.getElementById('z-judul').textContent, sk.nama_satker);
  assert.equal(d.getElementById('z-unit').textContent, `Satker ${sk.kode_satker} · ${sk.wilayah}`);
  assert.match(d.getElementById('z-posisi').textContent, /^Data Monitor per /);
  const st = [...d.querySelectorAll('.z-stat')];
  assert.deepEqual(st.map((b) => b.querySelector('.z-stat-l').textContent), ['Perlu Tindak Lanjut', 'Menunggu Verifikasi', 'Pengungkapan CaLK']);
  assert.equal(st[0].querySelector('.z-stat-n').textContent, String(rin.length - 1));
  assert.equal(st[1].querySelector('.z-stat-n').textContent, '1');
  // Pengungkapan CaLK: nol tetap terlihat tetapi nonaktif dan dijelaskan (VER-01 aktif di basis data uji).
  // V-002: nol tetap terlihat dan bisa dipilih.
  assert.equal(st[2].disabled, false); assert.equal(st[2].dataset.nol, '1'); assert.equal(st[2].querySelector('.z-stat-n').textContent, '0'); assert.match(st[2].getAttribute('aria-label'), /: 0 baris/);
  assert.equal(d.getElementById('z-sat'), null, 'panel Satker saya dihapus'); assert.equal(d.getElementById('z-news'), null, 'panel kabar dihapus');
  assert.doesNotMatch(d.getElementById('depan').textContent, /\d+%/, 'tanpa persen fiktif');
  assert.match(d.getElementById('z-draf').textContent, /Susun Laporan Keuangan satuan kerja Anda/); // IV-002
  // Perlu Tindak Lanjut: Cek Telaah satker sendiri dengan baris yang belum dijawab.
  st[0].click(); await T.jeda(200);
  let p = w.dash.params(); assert.equal(p.hal, 'hal-satker'); assert.equal(p.tl, 'perlu'); assert.equal(p.satker, sk.kode_satker);
  assert.equal(baris(d).length, rin.length - 1);
  assert.match(d.querySelector('[data-draw="s-tl"]').textContent, /Saringan: Perlu Tindak Lanjut/);
  assert.equal(d.getElementById('sk-cek').hidden, true, 'checklist kesiapan LK tidak untuk satker satu cakupan');
  assert.doesNotMatch(d.body.textContent, /Ingat satker saya/i);
  // Menunggu Verifikasi: hanya baris yang sudah dijawab.
  w.miKe('hal-home'); await T.jeda(150);
  d.querySelectorAll('.z-stat')[1].click(); await T.jeda(200);
  assert.equal(w.dash.params().tl, 'tunggu'); assert.equal(baris(d).length, 1);
  // Hapus saringan, lalu Buka Monitor menghapus saringan pintasan.
  d.querySelector('[data-draw="s-tl"] button').click(); await T.jeda(150);
  assert.equal(w.dash.params().tl, undefined); assert.equal(baris(d).length, rin.length);
  w.dash.setParams({ tl: 'perlu' }); w.miKe('hal-home'); await T.jeda(150);
  d.getElementById('z-buka-monitor').click(); await T.jeda(150);
  assert.equal(w.dash.params().tl, undefined);
  assert.deepEqual(galat, []);
});

test('H02 Cek Telaah satker satu cakupan langsung terbuka; status gagal dimuat tidak menjadi nol', async () => {
  const sk = fx.data.rekap.find((r) => fx.data.rincian.some((x) => x.kode_satker === r.kode_satker));
  const { palsu } = await T.akun('beranda.dua@kemenkeu.go.id', [['user', 'satker', sk.kode_satker]]);
  const { w, d, galat } = await T.buka('#hal=hal-satker', palsu);
  await T.jeda(200);
  assert.equal(w.dash.params().satker, sk.kode_satker);
  w.AK.terkirim.status = 'gagal'; w.miKe('hal-home'); await T.jeda(150);
  const n = d.querySelector('.z-stat');
  assert.equal(n.disabled, true); assert.equal(n.querySelector('.z-stat-n').textContent, '–');
  assert.deepEqual(galat, []);
});

test('L01 Monitoring LO: pesan pengingat mensyaratkan satu Kanwil, nomor urut tanpa celah, draf per Kanwil', async () => {
  const { palsu } = await T.akun('lo.pesan@kemenkeu.go.id', [['admin_aklap', 'nasional']]);
  const { w, d, galat } = await T.buka('#hal=hal-lo', palsu);
  await T.jeda(200);
  const ta = d.getElementById('lom-pesan'), wil = d.getElementById('lom-dlg-wilayah');
  assert.equal(ta.hidden, true, 'tanpa bidang pesan kosong di tampilan awal');
  d.getElementById('lom-buat').click(); await T.jeda(50);
  assert.equal(wil.value, ''); assert.equal(ta.hidden, true); assert.equal(d.getElementById('lom-salin').disabled, true);
  assert.ok(wil.options.length >= 3, 'paling tidak dua Kanwil');
  const pilih = async (v) => { wil.value = v; wil.dispatchEvent(new w.Event('change')); await T.jeda(30); };
  const k1 = wil.options[1].value, k2 = wil.options[2].value;
  await pilih(k1);
  assert.equal(ta.hidden, false);
  // Format grup (03-Aturan-Sistem bagian 5): huruf per jenis tanpa celah, satker urut nama, tanpa nilai.
  assert.match(ta.value, /^Teman2 berdasarkan Telaah MyIntress per .+, berikut tindak lanjut /);
  assert.match(ta.value, /Teman2 yang mengalami kendala dalam penyelesaiannya bisa chat saya ya\. Terima kasih$/);
  const huruf = ta.value.split('\n').filter((l) => /^[A-Z]\. /.test(l)).map((l) => l[0]);
  assert.ok(huruf.length > 0); assert.deepEqual(huruf, huruf.map((_, i) => String.fromCharCode(65 + i)));
  const urut = w.miJenis.map(([j]) => j), jenis = ta.value.split('\n').filter((l) => /^[A-Z]\. /.test(l)).map((l) => l.slice(3));
  assert.deepEqual(jenis, [...jenis].sort((a, b) => urut.indexOf(a) - urut.indexOf(b)), 'urut daftar indikator');
  assert.doesNotMatch(ta.value, /\(\d{6}\)|Rp|: \d/, 'tanpa kode satker, nilai atau jumlah');
  assert.ok(fx.data.rekap.filter((r) => r.wilayah !== k1).every((r) => !ta.value.includes(`• ${r.nama_satker}\n`) || fx.data.rekap.some((q) => q.wilayah === k1 && q.nama_satker === r.nama_satker)), 'satker Kanwil lain tidak masuk');
  assert.match(d.querySelector('.lom-dialog .mi-info').textContent, /satker dalam \d+ jenis\. Sumber: Rekap MyIntress per/);
  // Satu sumber: kalimat pembuka menyebut sumbernya.
  for (const k of ['tdl', 'manual']) { const c = d.getElementById('lom-sumber-' + k); c.checked = false; c.dispatchEvent(new w.Event('change')); }
  await T.jeda(20);
  if (!ta.hidden && ta.value) assert.match(ta.value, /berikut TDK /);
  for (const k of ['tdl', 'manual']) { const c = d.getElementById('lom-sumber-' + k); c.checked = true; c.dispatchEvent(new w.Event('change')); }
  await T.jeda(20);
  ta.value += '\nCatatan uji.'; ta.dispatchEvent(new w.Event('input'));
  await pilih(k2); assert.doesNotMatch(ta.value, /Catatan uji/);
  await pilih(k1); assert.match(ta.value, /Catatan uji/, 'draf Kanwil pertama tetap');
  d.getElementById('lom-ulang').click(); await T.jeda(30); assert.doesNotMatch(ta.value, /Catatan uji/);
  assert.deepEqual(galat, []);
});

test('U01 Tema per pengguna: tujuh tema + Mix & Match, tersimpan per akun, kembali ke tema awal', async () => {
  const sk = fx.data.rekap[0];
  const { palsu } = await T.akun('tema.satu@kemenkeu.go.id', [['user', 'satker', sk.kode_satker]]);
  const { w, d, galat } = await T.buka('#hal=hal-home', palsu);
  const app = d.querySelector('.mi-app');
  d.getElementById('ak-skema-btn').click();
  const opsi = [...d.querySelectorAll('#ak-skema input[name="ak-skema"]')].map((r) => r.value);
  assert.deepEqual(opsi, ['cobalt', 'garnet', 'matcha', 'pine', 'plum', 'graphite', 'espresso', 'sage-ivory', 'mix']); // IV-072 Sage & Ivory
  assert.equal(app.dataset.skema, undefined, 'bawaan Cobalt & Violet');
  const r = d.getElementById('ak-skema-garnet'); r.checked = true; r.dispatchEvent(new w.Event('change'));
  assert.equal(app.dataset.skema, 'garnet'); assert.equal(app.style.getPropertyValue('--z-mon'), '#90151B');
  d.getElementById('ak-skema-terapkan').click(); // III-79: pilihan disimpan setelah Terapkan
  assert.equal(JSON.parse(w.localStorage.getItem('ak-skema:' + w.AK_PENGGUNA.id)).id, 'garnet');
  const m = d.getElementById('ak-skema-mix'); m.checked = true; m.dispatchEvent(new w.Event('change'));
  assert.equal(d.querySelector('.ak-skema-mix').hidden, false);
  const mo = d.getElementById('ak-mix-motif'); mo.value = 'tanpa'; mo.dispatchEvent(new w.Event('change'));
  assert.equal(app.dataset.motif, 'tanpa');
  d.getElementById('ak-skema-reset').click();
  assert.equal(app.dataset.skema, undefined); assert.equal(app.style.getPropertyValue('--z-mon'), '');
  // Angka Beranda tidak berubah karena tema.
  assert.ok(d.querySelectorAll('.z-stat').length === 3);
  assert.deepEqual(galat, []);
});

test('M01 satker satu cakupan: tanpa pencarian satker lain dan tanpa Monitoring LO; Kanwil tetap punya keduanya', async () => {
  const sk = fx.data.rekap.find((r) => r.kode_kanwil !== '-');
  const a = await T.buka('#hal=hal-satker', (await T.akun('satu.cakupan@kemenkeu.go.id', [['user', 'satker', sk.kode_satker]])).palsu);
  assert.equal(a.d.querySelector('.mi-app').classList.contains('ak-satu'), true);
  const b = await T.buka('#hal=hal-satker', (await T.akun('kanwil.cakupan@kemenkeu.go.id', [['user', 'kanwil', sk.kode_kanwil]])).palsu);
  assert.equal(b.d.querySelector('.mi-app').classList.contains('ak-satu'), false);
  assert.deepEqual([...a.galat, ...b.galat], []);
});

test('M02 Ringkasan satker satu cakupan: tiga kartu, tabel per jenis dengan saringan, Kanwil tetap Ringkasan agregat', async () => {
  const sk = fx.data.rekap.find((r) => { const x = fx.data.rincian.filter((y) => y.kode_satker === r.kode_satker); return x.length >= 3 && x.some((y) => y.jenis === 'Telaah Akun'); });
  const rin = fx.data.rincian.filter((x) => x.kode_satker === sk.kode_satker);
  const { palsu } = await T.akun('ringkas.satu@kemenkeu.go.id', [['user', 'satker', sk.kode_satker]]);
  const ta = rin.find((x) => x.jenis === 'Telaah Akun');
  await palsu.klien.from('tindak_lanjut').insert({ id_baris: ta.id, status: 'Sudah diperbaiki', penjelasan: 'Uji sintetis ringkasan satker.' });
  const { w, d, galat } = await T.buka('#hal=beranda', palsu);
  await T.jeda(200);
  const ms = d.getElementById('ak-ms'); assert.ok(ms, 'ringkasan satker');
  assert.equal(ms.querySelector('h1').textContent, sk.nama_satker);
  const kartu = [...ms.querySelectorAll('.ak-ms-kartu')].map((k) => [k.querySelector('.ak-ms-judul').textContent, k.querySelector('.ak-ms-nilai').textContent]);
  assert.deepEqual(kartu.map((k) => k[0]), ['Total Outstanding Issue', 'Perlu Tindak Lanjut', 'Status Rekonsiliasi']);
  assert.equal(kartu[0][1], Number(sk.total).toLocaleString('id-ID'));
  assert.equal(kartu[1][1], String(rin.length - 1));
  assert.ok(['Selesai', 'Belum selesai', 'Perlu konfirmasi', 'Data belum tersedia'].includes(kartu[2][1]));
  const jenis = () => [...ms.querySelectorAll('.ak-ms-tabel tbody tr')].map((r) => r.querySelector('b')?.textContent).filter(Boolean);
  const harap = [...new Set(rin.map((x) => x.jenis).concat(w.miJenis.map(([j]) => j).filter((j) => Number(sk[j]) > 0)))];
  assert.equal(jenis().length, harap.length);
  ms.querySelector('[data-f="tunggu"]').click(); await T.jeda(30);
  assert.deepEqual(jenis(), ['Telaah Akun']);
  assert.equal(d.getElementById('ak-ms').querySelector('[data-f="calk"]').disabled, false, 'aktif karena verifikasi tersedia');
  d.getElementById('ak-ms').querySelector('.ak-ms-tabel tbody button').click(); await T.jeda(150);
  const p = w.dash.params(); assert.equal(p.hal, 'hal-satker'); assert.equal(p.jenis, 'Telaah Akun'); assert.equal(p.tl, 'tunggu');
  const b = await T.buka('#hal=beranda', (await T.akun('ringkas.kanwil@kemenkeu.go.id', [['user', 'kanwil', sk.kode_kanwil === '-' ? fx.data.rekap.find((r) => r.kode_kanwil !== '-').kode_kanwil : sk.kode_kanwil]])).palsu);
  assert.equal(b.d.getElementById('ak-ms'), null, 'Kanwil tetap Ringkasan agregat');
  assert.deepEqual([...galat, ...b.galat], []);
});
