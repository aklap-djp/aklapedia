// III-477 III-468: kewajiban CaLK ditutup sekali per keputusan lewat Studio atau tombol manual satker pemilik.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan } from './db.mjs';

const S = await siapkan();
const { db } = S;
const q = (u, sql, p) => S.sebagai(u, (tx) => tx.query(sql, p));
const [sk, lain] = (await db.query('select kode_satker from public.satker order by kode_satker limit 2')).rows.map((x) => x.kode_satker);
const sat = await S.aktif('c.satker@kemenkeu.go.id'); await S.beri(sat.id, 'user', 'satker', sk);
const s2 = await S.aktif('c.lain@kemenkeu.go.id'); await S.beri(s2.id, 'user', 'satker', lain);
const sup = await S.aktif('c.super@kemenkeu.go.id'); await S.beri(sup.id, 'super_admin', 'nasional');
const id = 'tc-1';
await db.query("insert into public.telaah_rincian (id, urut, kode_satker, jenis, dokumen, uraian, nilai) values ($1, 95001, $2, 'Kode Akun vs BMN', 'SPM-C1', 'uji', 100)", [id, sk]);
await q(sat, "insert into public.tindak_lanjut (id_baris, status, penjelasan, kasus) values ($1, 'Akan diperbaiki', 'Belum dikoreksi sampai tanggal laporan.', 'belum_dikoreksi')", [id]);
const tl = (await db.query('select id from public.tindak_lanjut where id_baris = $1', [id])).rows[0].id;
await q(sup, "insert into public.tindak_lanjut_keputusan (tindak_lanjut_id, keputusan, perlu_calk) values ($1, 'diterima', true)", [tl]);
const k1 = (await db.query('select max(id) v from public.tindak_lanjut_keputusan where tindak_lanjut_id = $1', [tl])).rows[0].v;

test('N468.2 tombol manual dua kali tercatat sekali; satker lain dan Super Admin tidak dapat menutup', async () => {
  await assert.rejects(q(s2, "insert into public.calk_pengungkapan (keputusan_id, metode) values ($1, 'manual')", [k1]), /row-level/);
  await assert.rejects(q(sup, "insert into public.calk_pengungkapan (keputusan_id, metode) values ($1, 'manual')", [k1]), /row-level/);
  await q(sat, "insert into public.calk_pengungkapan (keputusan_id, metode) values ($1, 'manual')", [k1]);
  await assert.rejects(q(sat, "insert into public.calk_pengungkapan (keputusan_id, metode) values ($1, 'manual')", [k1]), /duplicate|unique/);
  const r = (await db.query('select metode, oleh, kode_satker, id_baris from public.calk_pengungkapan')).rows;
  assert.equal(r.length, 1); assert.equal(r[0].metode, 'manual'); assert.equal(r[0].oleh, sat.id); assert.equal(r[0].kode_satker, sk);
});

test('N468.2 koreksi ke pertanyaan lanjutan: penutupan lama tidak berlaku untuk keputusan baru dan tidak dapat dipakai ulang', async () => {
  await q(sup, "insert into public.tindak_lanjut_keputusan (tindak_lanjut_id, peristiwa, keputusan, catatan, perlu_calk, versi_dasar) values ($1, 'koreksi', 'lanjutan', 'Mohon rincian jadwal koreksi.', false, $2)", [tl, k1]);
  await assert.rejects(q(sat, "insert into public.calk_pengungkapan (keputusan_id, metode) values ($1, 'studio')", [k1]), /sudah berubah/);
  const k2 = (await db.query('select max(id) v from public.tindak_lanjut_keputusan where tindak_lanjut_id = $1', [tl])).rows[0].v;
  await assert.rejects(q(sat, "insert into public.calk_pengungkapan (keputusan_id, metode) values ($1, 'studio')", [k2]), /tidak meminta pengungkapan/);
  assert.equal((await db.query('select count(*)::int n from public.calk_pengungkapan')).rows[0].n, 1, 'riwayat lama tetap');
});
