// Tahap 3 paket konsolidasi 23 Des: VER-01 di tampilan. Satker mengirim, LO mengembalikan dengan alasan, satker kirim ulang,
// LO menerima dengan tanda CaLK. Angka Beranda mengikuti keputusan. Data sintetis, basis data PGlite dengan RLS sungguhan.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { mulai, ROOT } from './bantu.mjs';

let T;
const fx = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/sintetis/mi-data.json'), 'utf8'));
test.before(async () => { T = await mulai(); });
test.after(async () => { await T.tutup(); });
const angka = (d) => [...d.querySelectorAll('.z-stat .z-stat-n')].map((x) => x.textContent);

test('V10 alur verifikasi: kembalikan dengan alasan, kirim ulang, terima dengan CaLK', async () => {
  const sk = fx.data.rekap.find((r) => r.kode_kanwil !== '-' && fx.data.rincian.some((x) => x.kode_satker === r.kode_satker && x.jenis === 'Telaah Akun'));
  const rin = fx.data.rincian.filter((x) => x.kode_satker === sk.kode_satker), ta = rin.find((x) => x.jenis === 'Telaah Akun');
  const satker = await T.akun('verif.satker@kemenkeu.go.id', [['user', 'satker', sk.kode_satker]]);
  const lo = await T.akun('verif.lo@kemenkeu.go.id', [['super_admin', 'nasional']]);
  await satker.palsu.klien.from('tindak_lanjut').insert({ id_baris: ta.id, status: 'Akan diperbaiki', penjelasan: 'Kiriman pertama untuk diverifikasi.' });

  // Satker: satu baris menunggu verifikasi.
  let s = await T.buka('#hal=hal-home', satker.palsu); await T.jeda(200);
  assert.deepEqual(angka(s.d), [String(rin.length - 1), '1', '0']);

  // LO: tombol Verifikasi di baris, alasan wajib saat dikembalikan.
  const l = await T.buka(`#hal=hal-satker&satker=${sk.kode_satker}&jenis=Telaah%20Akun`, lo.palsu); await T.jeda(250);
  const btn = l.d.querySelector(`.ak-verif-btn[data-id-baris="${ta.id}"]`); assert.ok(btn, 'tombol Verifikasi');
  btn.click();
  const dlg = l.d.getElementById('ak-verif-dlg'), f = dlg.querySelector('form');
  dlg.querySelector('input[value="dikembalikan"]').checked = true; f.elements.catatan.value = 'kurang';
  f.dispatchEvent(new l.w.Event('submit', { cancelable: true })); await T.jeda(100);
  assert.match(l.d.getElementById('ak-verif-pesan').textContent, /minimal 10 karakter/);
  f.elements.catatan.value = 'Lampirkan risalah lelang dan nomor SP2D koreksi.';
  f.dispatchEvent(new l.w.Event('submit', { cancelable: true })); await T.jeda(300);
  assert.match(l.d.getElementById('ak-verif-pesan').textContent, /tersimpan/);

  // Satker: kembali ke Perlu Tindak Lanjut dan melihat alasannya.
  s = await T.buka(`#hal=hal-home`, satker.palsu); await T.jeda(200);
  assert.deepEqual(angka(s.d), [String(rin.length), '0', '0']);
  s.w.location.hash = `#hal=hal-satker&satker=${sk.kode_satker}&jenis=Telaah%20Akun`; await T.jeda(250);
  assert.match(s.d.querySelector('[data-draw="tabel-rincian"]').textContent, /Dikembalikan penelaah[\s\S]*Alasan: Lampirkan risalah lelang/);
  assert.match(s.d.querySelector(`.mi-isi-btn[data-id-baris="${ta.id}"]`).textContent, /Perbaiki dan kirim ulang/);

  // Kirim ulang, lalu LO menerima dengan tanda CaLK.
  await satker.palsu.klien.from('tindak_lanjut').insert({ id_baris: ta.id, status: 'Sudah diperbaiki', penjelasan: 'Kiriman ulang dengan risalah lelang.' });
  const l2 = await T.buka(`#hal=hal-satker&satker=${sk.kode_satker}&jenis=Telaah%20Akun`, lo.palsu); await T.jeda(250);
  l2.d.querySelector(`.ak-verif-btn[data-id-baris="${ta.id}"]`).click();
  const f2 = l2.d.getElementById('ak-verif-dlg').querySelector('form');
  l2.d.querySelector('#ak-verif-dlg input[value="diterima"]').checked = true; f2.elements.perlu_calk.checked = true;
  f2.dispatchEvent(new l2.w.Event('submit', { cancelable: true })); await T.jeda(300);
  s = await T.buka('#hal=hal-home', satker.palsu); await T.jeda(200);
  assert.deepEqual(angka(s.d), [String(rin.length - 1), '0', '1']);
  // Riwayat: dua kiriman dan dua keputusan, urut waktu, dengan alasan pengembalian dan tanda CaLK.
  s.w.location.hash = `#hal=hal-satker&satker=${sk.kode_satker}&jenis=Telaah%20Akun`; await T.jeda(250);
  const rb = s.d.querySelector(`.ak-riwayat-btn[data-id-baris="${ta.id}"]`); assert.ok(rb, 'tombol Riwayat'); assert.match(rb.textContent, /Riwayat \(4\)/);
  rb.click();
  const li = [...s.d.querySelectorAll('#ak-riwayat-daftar li')].map((x) => x.textContent);
  assert.equal(li.length, 4);
  assert.match(li[0], /Satker mengirim penjelasan: Akan diperbaiki[\s\S]*Kiriman pertama/);
  assert.match(li[1], /Penelaah mengembalikan[\s\S]*Catatan: Lampirkan risalah lelang/);
  assert.match(li[2], /Satker mengirim penjelasan: Sudah diperbaiki/);
  assert.match(li[3], /Penelaah menerima, perlu pengungkapan CaLK/);
  s.w.location.hash = '#hal=hal-home'; await T.jeda(150);
  s.d.querySelectorAll('.z-stat')[2].click(); await T.jeda(200);
  assert.equal(s.w.dash.params().tl, 'calk');
  assert.equal([...s.d.querySelectorAll('[data-draw="tabel-rincian"] tr')].filter((tr) => tr.querySelector('td:not([colspan])')).length, 1);
  // Satker tidak mendapat tombol Verifikasi.
  assert.equal(s.d.querySelector('.ak-verif-btn'), null);
  assert.deepEqual([...s.galat, ...l.galat, ...l2.galat], []);
});

test('V11 tabel keputusan belum ada (migration belum dijalankan): angka tetap, CaLK "Data belum tersedia", tanpa tombol Verifikasi', async () => {
  const sk = fx.data.rekap.find((r) => r.kode_kanwil !== '-' && fx.data.rincian.some((x) => x.kode_satker === r.kode_satker && x.jenis === 'Telaah Akun'));
  const lo = await T.akun('verif.lama@kemenkeu.go.id', [['super_admin', 'nasional']]);
  const asli = lo.palsu.klien.from.bind(lo.palsu.klien);
  lo.palsu.klien.from = (t) => (t === 'tindak_lanjut_keputusan'
    ? { select: () => { const r = { data: null, error: { message: 'relation "public.tindak_lanjut_keputusan" does not exist' } }; return { eq: async () => r, then: (ok, no) => Promise.resolve(r).then(ok, no) }; } } : asli(t));
  const { w, d, galat } = await T.buka('#hal=hal-home', lo.palsu); await T.jeda(200);
  assert.equal(w.AK.terkirim.status, 'ok'); assert.equal(w.AK.terkirim.verifikasi, false);
  const st = d.querySelectorAll('.z-stat');
  assert.equal(st[2].disabled, true); assert.match(st[2].getAttribute('aria-label'), /Data belum tersedia/);
  assert.notEqual(st[0].querySelector('.z-stat-n').textContent, '–');
  assert.equal(d.querySelector('.ak-verif-btn'), null);
  assert.deepEqual(galat, []);
});

test('S50 LK-05: keputusan penelaah "perlu CaLK" muncul di Studio satker yang sama, ditambahkan sekali ke bagian F yang dipilih', async () => {
  const sk = fx.data.rekap.find((r) => r.kode_kanwil !== '-' && fx.data.rincian.some((x) => x.kode_satker === r.kode_satker && x.jenis === 'Telaah Akun'));
  // V01.2: baris yang sudah diterima di uji sebelumnya tidak bisa dikirim ulang, jadi pakai baris yang belum dijawab.
  const dijawab = new Set((await T.S.db.query('select id_baris from public.tindak_lanjut')).rows.map((x) => x.id_baris));
  const ta = fx.data.rincian.find((x) => x.kode_satker === sk.kode_satker && x.jenis === 'Telaah Akun' && !dijawab.has(x.id)) || fx.data.rincian.find((x) => x.kode_satker === sk.kode_satker && x.jenis === 'Telaah Akun');
  const satker = await T.akun('studio.satker@kemenkeu.go.id', [['user', 'satker', sk.kode_satker]]);
  const lo = await T.akun('studio.lo@kemenkeu.go.id', [['super_admin', 'nasional']]);
  await satker.palsu.klien.from('tindak_lanjut').insert({ id_baris: ta.id, status: 'Akan diperbaiki', penjelasan: 'Koreksi dijadwalkan tahun depan.' });
  const id = (await T.S.db.query('select id from public.tindak_lanjut where id_baris = $1 order by id desc limit 1', [ta.id])).rows[0].id;
  await lo.palsu.klien.from('tindak_lanjut_keputusan').insert({ tindak_lanjut_id: id, keputusan: 'diterima', perlu_calk: true });
  const s = await T.buka('#hal=hal-lk', satker.palsu);
  const fr = s.d.getElementById('lk-frame');
  for (let i = 0; i < 60 && !(fr.contentWindow && fr.contentWindow.akUngkap); i++) await T.jeda(100);
  const fw = fr.contentWindow, fd = fw.document; assert.ok(fw.akUngkap, 'Studio termuat');
  fw.Element.prototype.scrollIntoView = function () {}; fw.scrollTo = () => {}; // jsdom tidak punya tata letak
  const isi = (k, v) => { const e = fd.querySelector(`[data-i="${k}"]`); e.value = v; e.dispatchEvent(new fw.Event('input', { bubbles: true })); e.dispatchEvent(new fw.Event('change', { bubbles: true })); };
  isi('kode', '123456'); await T.jeda(80);
  assert.equal(fw.akUngkap.belum(), 0, 'satker lain tidak menerima usulan');
  // V04.1: posisi data 7 Des menunjuk laporan periode 30 Nov. Tahunan 2026, Semester I dan tahun lain tidak menerima usulan.
  isi('kode', sk.kode_satker); isi('ta', '2026'); await T.jeda(300);
  assert.equal(fw.akUngkap.belum(), 0, 'Tahunan 2026 bukan periode posisi 7 Des');
  isi('jenis', 'Semester I'); await T.jeda(100); assert.equal(fw.akUngkap.belum(), 0, 'Semester I');
  isi('jenis', fd.querySelector('[data-i="jenis"] option:last-child').value); isi('per', '2025-11-30'); await T.jeda(100); assert.equal(fw.akUngkap.belum(), 0, 'tahun lain');
  isi('per', '2026-11-30'); await T.jeda(900);
  assert.equal(fw.akUngkap.belum(), 1);
  assert.equal(fd.querySelector('#index [data-to="calk"] .ungkap-n').textContent, '1');
  fd.querySelector('#index [data-to="calk"]').click(); await T.jeda(80);
  const box = fd.getElementById('ungkapBox'); assert.match(box.textContent, /1 transaksi perlu ditinjau untuk pengungkapan/);
  box.querySelector('button').click(); await T.jeda(50);
  const item = fd.querySelector('.ungkap-item'); assert.match(item.querySelector('textarea').value, new RegExp(ta.dokumen.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')));
  item.querySelector('select').value = 'f.lain'; const tb = item.querySelector('button.primary'); tb.click(); tb.click(); await T.jeda(80);
  assert.match(fd.querySelector('textarea[data-x="f.lain"]').value, /Koreksi dijadwalkan tahun depan/);
  assert.equal(fd.querySelector('textarea[data-x="f.lain"]').value.split('Koreksi dijadwalkan tahun depan').length - 1, 1, 'V04.2 klik dua kali tetap satu paragraf');
  // N468.1: narasi masuk draf → satu penutupan metode studio, tanpa isi draf.
  await T.jeda(300);
  const cp = (await T.S.db.query('select metode, laporan, bagian from public.calk_pengungkapan where id_baris = $1', [ta.id])).rows;
  assert.equal(cp.length, 1); assert.equal(cp[0].metode, 'studio'); assert.equal(cp[0].laporan, '2026-11-30');
  assert.equal(fw.akUngkap.belum(), 0); assert.equal(fd.getElementById('ungkapBox'), null, 'tanpa pemberitahuan bila kosong');
  assert.equal(fd.querySelector('#index [data-to="calk"] .ungkap-n'), null);
  // V04.2: koreksi keputusan sesudah teks dipakai: tidak ada paragraf kedua, muncul tanda Tinjau kembali, tulisan penyusun tetap.
  const fx2 = fd.querySelector('textarea[data-x="f.lain"]'); fx2.value += ' Tambahan penyusun.'; fx2.dispatchEvent(new fw.Event('input', { bubbles: true }));
  const v0 = (await T.S.db.query('select max(id) v from public.tindak_lanjut_keputusan where tindak_lanjut_id = $1', [id])).rows[0].v;
  assert.equal((await lo.palsu.klien.from('tindak_lanjut_keputusan').insert({ tindak_lanjut_id: id, peristiwa: 'koreksi', keputusan: 'lanjutan', perlu_calk: true, catatan: 'Mohon rincian jadwal koreksi.', versi_dasar: v0 })).error, null);
  await s.w.AK.muatTL(); fw.refresh(); await T.jeda(100);
  assert.equal(fw.akUngkap.belum(), 0, 'tidak ada usulan kedua'); assert.equal(fw.akUngkap.tinjau(), 1);
  assert.match(fd.getElementById('ungkapBox').textContent, /Keputusan berubah · Tinjau kembali/);
  assert.match(fd.querySelector('textarea[data-x="f.lain"]').value, /Tambahan penyusun\./);
  fd.getElementById('ungkapBox').querySelector('button').click(); await T.jeda(50);
  [...fd.querySelectorAll('#ungkapBox button')].find((b) => b.textContent === 'Sudah saya tinjau').click(); await T.jeda(50);
  assert.equal(fw.akUngkap.tinjau(), 0); assert.equal(fd.getElementById('ungkapBox'), null);
  assert.equal(fd.querySelector('textarea[data-x="f.lain"]').value.split('Koreksi dijadwalkan tahun depan').length - 1, 1);
  assert.deepEqual(s.galat, []);
});

test('F10 Aklap Feedback: kirim sekali walau tombol ditekan ulang, status tampil ke pengirim, pengelola mengubah status', async () => {
  const sk = fx.data.rekap[0];
  const u = await T.akun('feedback.satker@kemenkeu.go.id', [['user', 'satker', sk.kode_satker]]);
  const adm = await T.akun('feedback.admin@kemenkeu.go.id', [['admin_aklap', 'nasional']]);
  const a = await T.buka('#hal=hal-feedback', u.palsu); await T.jeda(250);
  const d = a.d, f = d.querySelector('.fb-form');
  d.getElementById('fb-menu').value = 'Aklap Monitor'; d.getElementById('fb-kategori').value = 'Usulan Fitur';
  d.getElementById('fb-isi').value = 'Mohon tambahkan unduh Excel di Ringkasan satker.';
  // Kiriman pertama "gagal" di sisi klien setelah tersimpan, lalu dikirim ulang dengan kunci yang sama.
  const kunci = a.w.AK.feedback.kunci();
  await u.palsu.klien.from('feedback').insert({ kunci, menu: 'Aklap Monitor', kategori: 'Usulan Fitur', isi: 'Mohon tambahkan unduh Excel di Ringkasan satker.' });
  f.dispatchEvent(new a.w.Event('submit', { cancelable: true })); await T.jeda(300);
  assert.match(d.getElementById('fb-pesan').textContent, /Terima kasih/);
  assert.equal((await T.S.db.query('select count(*)::int n from public.feedback where kunci = $1', [kunci])).rows[0].n, 1, 'satu rekaman');
  assert.equal(d.querySelectorAll('.fb-kelola:not([hidden])').length, 0, 'satker tidak melihat Kelola');
  const baris = () => [...d.querySelectorAll('#fb .mi-card:not(.fb-kelola) tbody tr')].map((tr) => tr.textContent);
  assert.equal(baris().length, 1); assert.match(baris()[0], /Diterima$/);
  // Pengelola mengubah status; pengirim melihat status baru.
  const b = await T.buka('#hal=hal-feedback', adm.palsu); await T.jeda(250);
  const sel = b.d.querySelector('.fb-kelola select[data-fb]'); assert.ok(sel, 'kelola tampil untuk admin');
  sel.value = 'Ditinjau'; sel.dispatchEvent(new b.w.Event('change')); await T.jeda(250);
  assert.match(b.d.querySelector('.fb-kelola .mi-info').textContent, /1 masukan|Ditinjau/);
  const c = await T.buka('#hal=hal-feedback', u.palsu); await T.jeda(250);
  assert.match([...c.d.querySelectorAll('#fb .mi-card:not(.fb-kelola) tbody tr')][0].textContent, /Ditinjau$/);
  // Beranda punya kartu Aklap Feedback.
  assert.ok(c.d.querySelector('#depan .z-feedback'));
  assert.deepEqual([...a.galat, ...b.galat, ...c.galat], []);
});
