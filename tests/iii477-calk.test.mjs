// III-477 III-475 / III-468 di tampilan: Super Admin memilih periode, bagian, catatan dan redaksi; Studio memakainya.
// Tombol manual "Sudah diungkapkan dalam CaLK" menutup kewajiban sekali. Data sintetis, PGlite + RLS asli, jsdom.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { mulai, ROOT } from './bantu.mjs';

let T;
const fx = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/sintetis/mi-data.json'), 'utf8'));
test.before(async () => { T = await mulai(); });
test.after(async () => { await T.tutup(); });

test('N475.1 tujuan TW III dipilih pemeriksa: hanya Studio TW III menerima, bagian dan redaksi terpakai, tanpa catatan internal', async () => {
  const sk = fx.data.rekap.find((r) => fx.data.rincian.filter((x) => x.kode_satker === r.kode_satker && x.jenis === 'Telaah Akun').length >= 2);
  const [ta, tb] = fx.data.rincian.filter((x) => x.kode_satker === sk.kode_satker && x.jenis === 'Telaah Akun');
  const satker = await T.akun('n475.satker@kemenkeu.go.id', [['user', 'satker', sk.kode_satker]]);
  const sa = await T.akun('n475.super@kemenkeu.go.id', [['super_admin', 'nasional']]);
  for (const r of [ta, tb]) await satker.palsu.klien.from('tindak_lanjut').insert({ id_baris: r.id, status: 'Akan diperbaiki', penjelasan: 'Koreksi dijadwalkan triwulan berikut.' });
  const tl = async (r) => (await T.S.db.query('select id from public.tindak_lanjut where id_baris = $1 order by id desc limit 1', [r.id])).rows[0].id;
  const e1 = (await sa.palsu.klien.from('tindak_lanjut_keputusan').insert({ tindak_lanjut_id: await tl(ta), keputusan: 'diterima', catatan: 'Catatan internal pemeriksa.', perlu_calk: true, calk_periode: '2026-09-30', calk_bagian: 'f.out', calk_catatan: 'Mohon sebutkan nomor kontrak.', calk_redaksi: 'Redaksi disahkan pemeriksa untuk TW III.' })).error;
  assert.equal(e1, null, e1 && e1.message);
  await sa.palsu.klien.from('tindak_lanjut_keputusan').insert({ tindak_lanjut_id: await tl(tb), keputusan: 'diterima', perlu_calk: true, calk_periode: '2026-09-30', calk_bagian: 'peta' });
  const s = await T.buka('#hal=hal-lk', satker.palsu);
  const fr = s.d.getElementById('lk-frame');
  for (let i = 0; i < 60 && !(fr.contentWindow && fr.contentWindow.akUngkap); i++) await T.jeda(100);
  const fw = fr.contentWindow, fd = fw.document; fw.Element.prototype.scrollIntoView = function () {}; fw.scrollTo = () => {};
  const isi = (k, v) => { const e = fd.querySelector(`[data-i="${k}"]`); e.value = v; e.dispatchEvent(new fw.Event('input', { bubbles: true })); e.dispatchEvent(new fw.Event('change', { bubbles: true })); };
  isi('kode', sk.kode_satker); isi('ta', '2026'); isi('jenis', 'Semester I'); await T.jeda(150);
  assert.equal(fw.akUngkap.belum(), 0, 'Semester I tidak menerima');
  isi('jenis', fd.querySelector('[data-i="jenis"] option:last-child').value); isi('per', '2026-11-30'); await T.jeda(150);
  assert.equal(fw.akUngkap.belum(), 0, 'Bulanan Nov tidak menerima walau posisi data 7 Des');
  isi('jenis', [...fd.querySelectorAll('[data-i="jenis"] option')].find((o) => /Triwulan/.test(o.textContent)).value); await T.jeda(600);
  assert.equal(fw.akUngkap.belum(), 2);
  fd.querySelector('#index [data-to="calk"]').click(); await T.jeda(60);
  fd.getElementById('ungkapBox').querySelector('button').click(); await T.jeda(60);
  const item = [...fd.querySelectorAll('.ungkap-item')].find((x) => x.querySelector('textarea'));
  assert.equal(item.querySelector('textarea').value, 'Redaksi disahkan pemeriksa untuk TW III.');
  assert.equal(item.querySelector('select').value, 'f.out');
  assert.match(item.textContent, /Mohon sebutkan nomor kontrak/); assert.doesNotMatch(fd.getElementById('ungkapBox').textContent, /Catatan internal pemeriksa/);
  const tunggu = [...fd.querySelectorAll('.ungkap-item')].find((x) => !x.querySelector('textarea'));
  assert.match(tunggu.textContent, /belum dipetakan/); assert.equal(tunggu.querySelector('button.primary'), null);
  item.querySelector('button.primary').click(); await T.jeda(400);
  assert.match(fd.querySelector('textarea[data-x="f.out"]').value, /Redaksi disahkan pemeriksa/);
  const cp = (await T.S.db.query('select metode, laporan, bagian from public.calk_pengungkapan where id_baris = $1', [ta.id])).rows;
  assert.deepEqual(cp.map((x) => [x.metode, x.laporan]), [['studio', '2026-09-30']]);
  assert.deepEqual(s.galat, []);
});

test('N468.2 tombol Sudah diungkapkan dalam CaLK di Monitor: dua klik, satu catatan, angka CaLK berkurang', async () => {
  const sk = fx.data.rekap.find((r) => r.kode_kanwil !== '-' && fx.data.rincian.some((x) => x.kode_satker === r.kode_satker && x.jenis === 'Kode Akun vs BMN'));
  const r = fx.data.rincian.find((x) => x.kode_satker === sk.kode_satker && x.jenis === 'Kode Akun vs BMN');
  const satker = await T.akun('n468.satker@kemenkeu.go.id', [['user', 'satker', sk.kode_satker]]);
  const sa = await T.akun('n468.super@kemenkeu.go.id', [['super_admin', 'nasional']]);
  await satker.palsu.klien.from('tindak_lanjut').insert({ id_baris: r.id, status: 'Akan diperbaiki', penjelasan: 'Belum dikoreksi sampai akhir periode.', kasus: 'belum_dikoreksi' });
  const tl = (await T.S.db.query('select id from public.tindak_lanjut where id_baris = $1 order by id desc limit 1', [r.id])).rows[0].id;
  await sa.palsu.klien.from('tindak_lanjut_keputusan').insert({ tindak_lanjut_id: tl, keputusan: 'diterima', perlu_calk: true });
  const { d, w, galat } = await T.buka(`#hal=hal-satker&satker=${sk.kode_satker}&jenis=${encodeURIComponent('Kode Akun vs BMN')}`, satker.palsu); await T.jeda(400);
  assert.equal(w.AK.saringTL('calk')({ id: r.id }), true);
  const b = d.querySelector(`.ak-calk-btn[data-id-baris="${r.id}"]`); assert.ok(b, 'tombol manual');
  b.click(); b.click(); await T.jeda(400);
  assert.equal((await T.S.db.query("select count(*)::int n from public.calk_pengungkapan where id_baris = $1 and metode = 'manual'", [r.id])).rows[0].n, 1);
  assert.equal(w.AK.saringTL('calk')({ id: r.id }), false, 'tidak lagi dihitung');
  assert.deepEqual(galat, []);
});

test('A07.1 tautan pengumpulan mengikuti periode di Studio; tautan kosong tidak dialihkan ke periode lain', async () => {
  const db = T.S.db;
  await db.query("insert into public.setelan_pengumpulan (periode, tautan, batas) values ('2026-S1', 'https://contoh.sharepoint.com/sites/lk/S1', '2026-07-20'), ('2026-TW3', 'https://contoh.sharepoint.com/sites/lk/TW3', '2026-10-20') on conflict (periode) do update set tautan = excluded.tautan");
  const sk = fx.data.rekap[0].kode_satker;
  const sat = await T.akun('a07.satker@kemenkeu.go.id', [['user', 'satker', sk]]);
  const buka = async () => {
    const s = await T.buka('#hal=hal-lk', sat.palsu), fr = s.d.getElementById('lk-frame');
    for (let i = 0; i < 60 && !(fr.contentWindow && fr.contentWindow.akPeriodeLK); i++) await T.jeda(100);
    const fw = fr.contentWindow, fd = fw.document;
    const isi = (k, v) => { const e = fd.querySelector(`[data-i="${k}"]`); e.value = v; e.dispatchEvent(new fw.Event('input', { bubbles: true })); e.dispatchEvent(new fw.Event('change', { bubbles: true })); };
    isi('ta', '2026'); isi('jenis', 'Semester I'); await T.jeda(300);
    return s;
  };
  let s = await buka(), bar = s.d.getElementById('lk-kumpul');
  assert.equal(bar.querySelector('a').getAttribute('href'), 'https://contoh.sharepoint.com/sites/lk/S1');
  await db.query("delete from public.setelan_pengumpulan where periode = '2026-S1'");
  s = await buka(); bar = s.d.getElementById('lk-kumpul');
  assert.match(bar.textContent, /Tautan periode ini belum tersedia/); assert.equal(bar.querySelector('a'), null, 'tidak dialihkan ke TW III');
  assert.deepEqual(s.galat, []);
});
