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
  // Kamus: pemetaan video bermasalah tidak memunculkan tombol dan tercatat; yang sah tampil.
  const E = ((w.AK_KAMUS || {}).entri || []).find((e) => (e.jenis || []).length === 1);
  assert.ok(E, 'ada entri Kamus satu jenis');
  const ts = E.id, jn = E.jenis[0];
  w.AK_PETA = [
    { id: 901, jenis: jn, akun: null, tujuan: 'video', nilai: 'https://www.youtube.com/results?search_query=x', diperiksa: '2026-12-20', aktif: true, label: 'Video cari' },
    { id: 902, jenis: jn, akun: null, tujuan: 'video', nilai: 'https://www.youtube.com/watch?v=abcdEFGh123', diperiksa: '2026-12-20', aktif: true, label: 'Video sah' }
  ];
  w.location.hash = '#hal=hal-buku&ts=' + ts; await T.jeda(300);
  const tombol = [...d.querySelectorAll('#hal-buku a.aj-tombol')].map((a) => a.textContent);
  {
    assert.ok(tombol.includes('Video sah'), 'video sah tampil: ' + tombol);
    assert.ok(!tombol.includes('Video cari'), 'halaman pencarian tidak ditampilkan sebagai video');
    assert.ok(w.AK.tautanBermasalah.some((t) => t.id === 901 && /pencarian/.test(t.alasan)), 'tautan bermasalah tercatat');
  }
  assert.deepEqual(galat, []);
});
