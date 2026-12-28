// III-477 V05 / V03: daftar besar dibaca utuh (lebih dari 1.000 kiriman), gangguan baca ulang mempertahankan data terakhir,
// dan batal cepat hanya dalam jendela singkat. Data sintetis, PGlite + RLS asli, tampilan jsdom.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mulai } from './bantu.mjs';

let T;
test.before(async () => { T = await mulai(); });
test.after(async () => { await T.tutup(); });

test('V05.1 1.205 kiriman dan 1.205 keputusan: hitungan utuh tanpa celah atau ganda', async () => {
  const db = T.S.db;
  const sk = (await db.query('select kode_satker from public.satker order by kode_satker limit 1')).rows[0].kode_satker;
  const sat = await T.akun('v05.satker@kemenkeu.go.id', [['user', 'satker', sk]]);
  const sa = await T.akun('v05.super@kemenkeu.go.id', [['super_admin', 'nasional']]);
  await db.query("set session_replication_role = replica"); // muat massal langsung, tanpa pemicu batas kiriman
  await db.query(`insert into public.telaah_rincian (id, urut, kode_satker, jenis, dokumen, uraian, nilai)
    select 'tv05-' || g, 80000 + g, $1, 'Telaah Akun', 'Akun 970171', 'uji ' || g, g from generate_series(1, 1205) g`, [sk]);
  await db.query(`insert into public.tindak_lanjut (user_id, id_baris, kode_satker, posisi_data, status, penjelasan, jenis, nilai)
    select $2, 'tv05-' || g, $1, (select posisi from public.data_posisi), 'Akan diperbaiki', 'Penjelasan massal uji ' || g, 'Telaah Akun', g from generate_series(1, 1205) g`, [sk, sat.id]);
  await db.query(`insert into public.tindak_lanjut_keputusan (tindak_lanjut_id, id_baris, kode_satker, posisi_data, keputusan, penelaah, peristiwa)
    select t.id, t.id_baris, t.kode_satker, t.posisi_data, 'diterima', $1, 'putus' from public.tindak_lanjut t where t.id_baris like 'tv05-%'`, [sa.id]);
  await db.query("set session_replication_role = origin");
  const { w, galat } = await T.buka('#hal=hal-home', sa.palsu); await T.jeda(600);
  const TL = w.AK.terkirim;
  assert.equal(TL.status, 'ok');
  const ids = [...TL.baris.keys()].filter((x) => x.startsWith('tv05-'));
  assert.equal(ids.length, 1205, 'semua kiriman terbaca');
  for (const n of [1, 1000, 1001, 1205]) assert.equal(TL.baris.get('tv05-' + n).status, 'diterima', 'urutan ' + n);
  assert.equal(new Set(ids).size, 1205, 'tanpa ganda');
  // V05.3: gangguan baca ulang mempertahankan data terakhir dan menandai posisinya.
  const asli = sa.palsu.klien.from.bind(sa.palsu.klien); let gagal = true;
  sa.palsu.klien.from = (t) => (t === 'tindak_lanjut' && gagal ? { select: () => ({ order: () => ({ range: async () => ({ data: null, error: { message: 'gangguan jaringan uji' } }) }) }) } : asli(t));
  await w.AK.muatTL(); await T.jeda(100);
  assert.equal([...TL.baris.keys()].filter((x) => x.startsWith('tv05-')).length, 1205, 'data terakhir dipertahankan');
  assert.match(w.document.getElementById('ak-tl-gangguan').textContent, /gagal dimuat ulang/);
  gagal = false; await w.AK.muatTL(); await T.jeda(100);
  assert.equal(w.document.getElementById('ak-tl-gangguan').hidden, true);
  assert.deepEqual(galat, []);
});

test('V03.2 batal sesudah jendela singkat ditolak; koreksi wajib beralasan dan mencatat keputusan asal', async () => {
  const db = T.S.db;
  const sa = await T.akun('v03.super@kemenkeu.go.id', [['super_admin', 'nasional']]);
  const tl = (await db.query("select id from public.tindak_lanjut where id_baris = 'tv05-7'")).rows[0].id;
  const k = (await db.query('select id from public.tindak_lanjut_keputusan where tindak_lanjut_id = $1', [tl])).rows[0].id;
  await db.query("update public.tindak_lanjut_keputusan set penelaah = $1, created_at = now() - interval '11 seconds' where id = $2", [sa.id, k]);
  const klien = sa.palsu.klien;
  const batal = await klien.from('tindak_lanjut_keputusan').insert({ tindak_lanjut_id: tl, peristiwa: 'batal', keputusan: 'batal', merujuk: k, versi_dasar: k });
  assert.ok(batal.error, 'batal ditolak'); // jendela server 10 detik
  await db.query("update public.tindak_lanjut_keputusan set created_at = now() - interval '20 seconds' where id = $1", [k]);
  assert.match((await klien.from('tindak_lanjut_keputusan').insert({ tindak_lanjut_id: tl, peristiwa: 'batal', keputusan: 'batal', merujuk: k, versi_dasar: k })).error.message, /Waktu pembatalan sudah lewat/);
  assert.ok((await klien.from('tindak_lanjut_keputusan').insert({ tindak_lanjut_id: tl, peristiwa: 'koreksi', keputusan: 'dikembalikan', catatan: '', versi_dasar: k })).error, 'koreksi tanpa alasan ditolak');
  const ok = await klien.from('tindak_lanjut_keputusan').insert({ tindak_lanjut_id: tl, peristiwa: 'koreksi', keputusan: 'dikembalikan', catatan: 'Bukti belum sesuai dengan nominal.', versi_dasar: k });
  assert.equal(ok.error, null);
  const kor = (await db.query("select merujuk, penelaah, catatan from public.tindak_lanjut_keputusan where tindak_lanjut_id = $1 and peristiwa = 'koreksi'", [tl])).rows[0];
  assert.equal(Number(kor.merujuk), Number(k)); assert.equal(kor.penelaah, sa.id);
});
