// VER-01: keputusan penelaah atas penjelasan satker (migration 20261223160000_verifikasi.sql), diuji dengan PGlite.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan } from './db.mjs';

const S = await siapkan();
const { db } = S;
const sk = (await db.query("select kode_satker, kode_kanwil from public.satker where kode_kanwil <> '-' order by kode_satker limit 1")).rows[0];
const lain = (await db.query("select kode_satker, kode_kanwil from public.satker where kode_kanwil <> $1 and kode_kanwil <> '-' order by kode_satker limit 1", [sk.kode_kanwil])).rows[0];
const ta = (await db.query("select id from public.telaah_rincian where jenis = 'Telaah Akun' and kode_satker = $1 order by urut limit 1", [sk.kode_satker])).rows[0].id;
const ins = (u, sql, p) => S.sebagai(u, (tx) => tx.query(sql, p));

const satker = await S.aktif('ver.satker@kemenkeu.go.id'); await S.beri(satker.id, 'user', 'satker', sk.kode_satker);
const lo = await S.aktif('ver.super@kemenkeu.go.id'); await S.beri(lo.id, 'super_admin', 'nasional');
const loLain = await S.aktif('ver.admin@kemenkeu.go.id'); await S.beri(loLain.id, 'admin_aklap', 'nasional');
const luar = await S.aktif('ver.luar@kemenkeu.go.id'); await S.beri(luar.id, 'user', 'kanwil', lain.kode_kanwil);
// III-195: peran editor dan lo lama ditolak.
await assert.rejects(S.beri(luar.id, 'lo', 'kanwil', lain.kode_kanwil), /dilebur ke Admin Aklap/);
// III-477: satu akun Satker per kode, jadi akun kedua untuk unit yang sama memakai cakupan Kanwil unit itu.
const kwSk = (await db.query('select kode_kanwil from public.satker where kode_satker = $1', [sk.kode_satker])).rows[0].kode_kanwil;
const satkerLain = await S.aktif('ver.satker2@kemenkeu.go.id'); await S.beri(satkerLain.id, 'user', 'kanwil', kwSk);
const tl = (await ins(satker, "insert into public.tindak_lanjut (id_baris, status, penjelasan) values ($1, 'Akan diperbaiki', 'Kiriman pertama uji verifikasi.') returning id", [ta])).rows[0].id;

test('V01 Super Admin mengembalikan dengan alasan wajib; server mengisi satker, baris dan penelaah', async () => {
  await assert.rejects(ins(lo, "insert into public.tindak_lanjut_keputusan (tindak_lanjut_id, keputusan, catatan) values ($1, 'dikembalikan', 'kurang')", [tl]), /keputusan_alasan_wajib/);
  const r = (await ins(lo, "insert into public.tindak_lanjut_keputusan (tindak_lanjut_id, keputusan, catatan) values ($1, 'dikembalikan', 'Lampirkan risalah lelang dan nomor SP2D.') returning id_baris, kode_satker, penelaah", [tl])).rows[0];
  assert.deepEqual(r, { id_baris: ta, kode_satker: sk.kode_satker, penelaah: lo.id });
  const a = (await db.query("select event from public.audit_logs where event = 'tindak_lanjut.keputusan' and target = $1", [ta])).rows;
  assert.equal(a.length, 1);
});

test('V02 satker, Admin Aklap (III-308) dan pengirim sendiri tidak bisa memutus; satker bisa membaca alasan', async () => {
  // Tahap D: kiriman yang sudah diputus juga ditolak trigger sebelum RLS; keduanya menolak.
  await assert.rejects(ins(satkerLain, "insert into public.tindak_lanjut_keputusan (tindak_lanjut_id, keputusan) values ($1, 'diterima')", [tl]), /row-level security|sudah diputus|pemeriksa lain/);
  await assert.rejects(ins(loLain, "insert into public.tindak_lanjut_keputusan (tindak_lanjut_id, keputusan) values ($1, 'diterima')", [tl]), /row-level security|sudah diputus|pemeriksa lain/);
  // Pengirim yang juga Super Admin tetap tidak boleh memutus kirimannya sendiri.
  await S.beri(satker.id, 'super_admin', 'nasional');
  await assert.rejects(ins(satker, "insert into public.tindak_lanjut_keputusan (tindak_lanjut_id, keputusan) values ($1, 'diterima')", [tl]), /kirimannya sendiri/);
  const baca = (await ins(satkerLain, 'select keputusan, catatan from public.tindak_lanjut_keputusan where tindak_lanjut_id = $1', [tl])).rows;
  assert.equal(baca.length, 1); assert.match(baca[0].catatan, /risalah lelang/);
  assert.equal((await ins(luar, 'select count(*)::int n from public.tindak_lanjut_keputusan')).rows[0].n, 0);
  assert.equal((await ins(loLain, 'select count(*)::int n from public.tindak_lanjut_keputusan')).rows[0].n, 1, 'Admin Aklap membaca untuk mendampingi');
});

test('V03 riwayat hanya bertambah: kirim ulang lalu diterima dengan tanda CaLK; tidak bisa diubah atau dihapus', async () => {
  const tl2 = (await ins(satkerLain, "insert into public.tindak_lanjut (id_baris, status, penjelasan) values ($1, 'Sudah diperbaiki', 'Kiriman ulang dengan risalah lelang.') returning id", [ta])).rows[0].id;
  await ins(lo, "insert into public.tindak_lanjut_keputusan (tindak_lanjut_id, keputusan, perlu_calk) values ($1, 'diterima', true)", [tl2]);
  await assert.rejects(ins(lo, "update public.tindak_lanjut_keputusan set keputusan = 'dikembalikan'"), /permission denied/);
  await assert.rejects(ins(lo, 'delete from public.tindak_lanjut_keputusan'), /permission denied/);
  await assert.rejects(ins(lo, "insert into public.tindak_lanjut_keputusan (tindak_lanjut_id, keputusan, kode_satker) values ($1, 'diterima', '000000')", [tl2]), /permission denied/);
  const n = (await db.query('select keputusan, perlu_calk from public.tindak_lanjut_keputusan where id_baris = $1 order by id', [ta])).rows;
  assert.deepEqual(n, [{ keputusan: 'dikembalikan', perlu_calk: false }, { keputusan: 'diterima', perlu_calk: true }]);
});
