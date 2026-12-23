// JRN-01 (T17): Aklap Journal tertutup saat dibuka dan terurut menaik, juga saat pencarian dan bila ada akun baru.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mulai } from './bantu.mjs';

let T;
test.before(async () => { T = await mulai(); });
test.after(async () => { await T.tutup(); });
const akun = (d) => [...d.querySelectorAll('#aj .aj-akun')];
const cari = async (w, d, q) => { const i = d.getElementById('aj-cari'); i.value = q; i.dispatchEvent(new w.Event('input', { bubbles: true })); await T.jeda(40); };

test('J01 Journal: semua akun tertutup, urut menaik, tanpa prioritas 212112/219211', async () => {
  const { palsu } = await T.akun('jurnal.satu@kemenkeu.go.id', [['user', 'nasional']]);
  const { w, d, galat } = await T.buka('#hal=hal-journal', palsu);
  const a = akun(d), kode = a.map((x) => x.dataset.akun);
  assert.ok(a.length >= 3);
  assert.deepEqual(kode, [...kode].sort(), 'urut menaik');
  assert.equal(kode[0] < '212112', true, 'akun lebih kecil dari 212112 tampil lebih dulu');
  assert.equal(a.filter((x) => x.open).length, 0, 'tidak ada akun yang terbuka saat masuk');
  assert.match(d.querySelector('#aj .aj-info .mi-note').textContent, /^\d+ akun · \d+ jurnal\./);
  // Pencarian hanya membuka hasil relevan dan tetap terurut.
  await cari(w, d, '219211');
  const h = akun(d); assert.ok(h.length >= 1); assert.ok(h.every((x) => x.open));
  assert.deepEqual(h.map((x) => x.dataset.akun), h.map((x) => x.dataset.akun).sort());
  // Menghapus kueri menutup kembali semua kelompok.
  await cari(w, d, '');
  assert.equal(akun(d).filter((x) => x.open).length, 0);
  // Buka semua / Tutup semua tetap tersedia.
  d.getElementById('aj-semua').click(); await T.jeda(40);
  assert.equal(akun(d).filter((x) => !x.open).length, 0);
  d.getElementById('aj-semua').click(); await T.jeda(40);
  assert.equal(akun(d).filter((x) => x.open).length, 0);
  assert.deepEqual(galat, []);
});
