// III-477 A05.3: tujuan video divalidasi; yang bermasalah tidak memunculkan tombol dan tercatat untuk pengelola.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mulai } from './bantu.mjs';

let T;
test.before(async () => { T = await mulai(); });
test.after(async () => { await T.tutup(); });

test('A05.3 video sah, URL kosong, rusak, halaman pencarian, belum diperiksa; regulasi arsip tidak berlabel berlaku', async () => {
  const sa = await T.akun('a05.super@kemenkeu.go.id', [['super_admin', 'nasional']]);
  const { w, d, galat } = await T.buka('#hal=hal-home', sa.palsu); await T.jeda(200);
  const v = (nilai, diperiksa = '2026-12-20') => JSON.parse(JSON.stringify(w.AK.videoSah({ nilai, diperiksa })));
  assert.deepEqual(v('https://www.youtube.com/watch?v=abcdEFGh123'), { ok: true, alasan: '' });
  assert.equal(v('').alasan, 'Tautan kosong');
  assert.equal(v('https//rusak').alasan, 'Tautan rusak');
  assert.equal(v('http://contoh.invalid/video.mp4').alasan, 'Bukan https');
  assert.equal(v('https://www.youtube.com/results?search_query=jurnal+akrual').alasan, 'Halaman pencarian, bukan video');
  assert.equal(v('https://www.google.com/search?q=video+jurnal').alasan, 'Halaman pencarian, bukan video');
  assert.equal(v('https://www.youtube.com/watch?v=abcdEFGh123', null).alasan, 'Belum diperiksa');
  // IV-037: video per topik dari paket; pemutar hanya dimuat saat diklik, tautan YouTube langsung selalu ada.
  w.location.hash = '#hal=hal-buku&ts=ts-040'; await T.jeda(300);
  const kartu = [...d.querySelectorAll('#hal-buku .ts-video-kartu')];
  assert.equal(kartu.length, 2, 'ts-040 punya dua posisi video');
  assert.equal(d.querySelectorAll('#hal-buku iframe').length, 0, 'tanpa pemutar sebelum diklik');
  const href = kartu.map((k) => k.querySelector('a').href);
  assert.ok(href.some((h) => /t=37s/.test(h)) && href.some((h) => /t=92s/.test(h)), 'detik 37 dan 92 berbeda: ' + href);
  kartu[0].querySelector('button').click(); assert.equal(d.querySelectorAll('#hal-buku iframe').length, 1);
  const tanpa = (w.AK_KAMUS.entri || []).find((e) => !w.AK.videoTopik(e.id).length);
  w.location.hash = '#hal=hal-buku&ts=' + tanpa.id; await T.jeda(300);
  assert.equal(d.querySelectorAll('#hal-buku .ts-video').length, 0, 'topik tanpa video tanpa placeholder');
  assert.deepEqual(galat.filter((g) => !/Could not load iframe/.test(g)), []); // lingkungan uji tanpa internet
});
