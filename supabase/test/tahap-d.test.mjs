// Batch III tahap D: konfirmasi menurut periode, percakapan, bukti, keputusan berperistiwa (PGlite, RLS sungguhan).
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan } from './db.mjs';

const S = await siapkan();
const { db } = S;
const q = (u, sql, p) => S.sebagai(u, (tx) => tx.query(sql, p));
const baris = async (jenis) => (await db.query('select id, kode_satker from public.telaah_rincian where jenis = $1 order by urut limit 1', [jenis])).rows[0];
const ta = await baris('Telaah Akun');
const sat = await S.aktif('d.satker@kemenkeu.go.id'); await S.beri(sat.id, 'user', 'satker', ta.kode_satker);
const sup = await S.aktif('d.super@kemenkeu.go.id'); await S.beri(sup.id, 'super_admin', 'nasional');
const sup2 = await S.aktif('d.super2@kemenkeu.go.id'); await S.beri(sup2.id, 'super_admin', 'nasional');
const adm = await S.aktif('d.admin@kemenkeu.go.id'); await S.beri(adm.id, 'admin_aklap', 'nasional');
const lain = (await db.query('select kode_satker from public.satker where kode_satker <> $1 order by kode_satker limit 1', [ta.kode_satker])).rows[0].kode_satker;
const luar = await S.aktif('d.luar@kemenkeu.go.id'); await S.beri(luar.id, 'user', 'satker', lain);
const kirim = async (u, id, teks = 'Penjelasan uji tahap D lengkap.') => (await q(u, "insert into public.tindak_lanjut (id_baris, status, penjelasan) values ($1, 'Akan diperbaiki', $2) returning id", [id, teks])).rows[0].id;
const putus = (u, tl, isi) => q(u, 'insert into public.tindak_lanjut_keputusan (tindak_lanjut_id, keputusan, catatan, perlu_calk, peristiwa, merujuk, versi_dasar) values ($1, $2, $3, $4, $5, $6, $7) returning id',
  [tl, isi.keputusan, isi.catatan || null, !!isi.perlu_calk, isi.peristiwa || 'putus', isi.merujuk || null, isi.versi ?? null]).then((r) => r.rows[0].id);

test('D01 jenis bulanan ditolak server; jenis nonbulanan selain Telaah Akun boleh dikonfirmasi', async () => {
  const bul = (await db.query("select r.id, r.kode_satker from public.telaah_rincian r where r.jenis in ('Aset Belum Detil','TDK','Persediaan Belum Detil') and r.kode_satker <> $1 and r.kode_satker <> $2 order by urut limit 1", [ta.kode_satker, lain])).rows[0];
  if (bul) {
    const u = await S.aktif('d.bul@kemenkeu.go.id'); await S.beri(u.id, 'user', 'satker', bul.kode_satker);
    await assert.rejects(kirim(u, bul.id), /bulanan diselesaikan di aplikasi sumber/);
  }
  const non = (await db.query("select r.id, r.kode_satker, r.jenis from public.telaah_rincian r where r.jenis in ('Saldo Tidak Normal','Pagu Minus','Kode Akun vs BMN','Jurnal Manual') and r.kode_satker <> $1 and r.kode_satker <> $2 order by urut limit 1", [ta.kode_satker, lain])).rows[0];
  if (non) {
    const u = await S.aktif('d.non@kemenkeu.go.id'); await S.beri(u.id, 'user', 'satker', non.kode_satker);
    const id = await kirim(u, non.id);
    assert.equal((await db.query('select jenis from public.tindak_lanjut where id = $1', [id])).rows[0].jenis, non.jenis);
  }
});

let tl, k1;
test('D02 putus, batal dalam jendela, putus ulang; versi kedaluwarsa ditolak; koreksi wajib alasan', async () => {
  tl = await kirim(sat, ta.id);
  k1 = await putus(sup, tl, { keputusan: 'diterima', perlu_calk: true });
  await assert.rejects(putus(sup2, tl, { keputusan: 'dikembalikan', catatan: 'Pemeriksa kedua tanpa versi terbaru.' }), /pemeriksa lain/);
  await assert.rejects(putus(sup2, tl, { keputusan: 'dikembalikan', catatan: 'Pemeriksa kedua tidak boleh putus ulang.', versi: k1 }), /sudah diputus/);
  await assert.rejects(putus(sup2, tl, { peristiwa: 'batal', keputusan: 'batal', merujuk: k1, versi: k1 }), /Waktu pembatalan/);
  const b = await putus(sup, tl, { peristiwa: 'batal', keputusan: 'batal', merujuk: k1, versi: k1 });
  assert.equal((await db.query('select aklap.keputusan_berlaku($1) k', [tl])).rows[0].k, null);
  const k2 = await putus(sup2, tl, { keputusan: 'lanjutan', catatan: 'Mohon lampirkan risalah lelang.', versi: b });
  await assert.rejects(putus(sup, tl, { peristiwa: 'koreksi', keputusan: 'diterima', catatan: 'pendek', versi: k2 }), /keputusan_alasan_wajib/);
  const k3 = await putus(sup, tl, { peristiwa: 'koreksi', keputusan: 'antre', catatan: 'Salah klik, kembalikan ke antrean.', versi: k2 });
  const r = (await db.query('select k.peristiwa, k.merujuk from public.tindak_lanjut_keputusan k where k.id = $1', [k3])).rows[0];
  assert.deepEqual(r, { peristiwa: 'koreksi', merujuk: k2 });
  // Antre = kembali ke antrean: boleh diputus lagi sebagai keputusan pertama.
  await putus(sup2, tl, { keputusan: 'diterima', versi: k3 });
  const ev = (await db.query("select event from public.audit_logs where target = $1 and event like 'tindak_lanjut.%' order by id", [ta.id])).rows.map((x) => x.event);
  assert.ok(ev.includes('tindak_lanjut.batal') && ev.includes('tindak_lanjut.koreksi'));
  assert.ok((await db.query('select count(*)::int n from public.tindak_lanjut_keputusan where tindak_lanjut_id = $1', [tl])).rows[0].n >= 5, 'tidak ada yang dihapus');
});

test('D03 percakapan: peran diisi server, satker lain tidak bisa membaca atau menulis', async () => {
  await q(sup, "insert into public.percakapan_temuan (id_baris, isi, minta_bukti) values ($1, 'Mohon kirim bukti SP2D.', true)", [ta.id]);
  await q(sat, "insert into public.percakapan_temuan (id_baris, isi, minta_bukti) values ($1, 'Bukti sudah kami lampirkan.', true)", [ta.id]);
  const m = (await q(sat, 'select peran, minta_bukti from public.percakapan_temuan where id_baris = $1 order by id', [ta.id])).rows;
  assert.deepEqual(m, [{ peran: 'penelaah', minta_bukti: true }, { peran: 'satker', minta_bukti: false }]);
  assert.equal((await q(luar, 'select count(*)::int n from public.percakapan_temuan')).rows[0].n, 0);
  await assert.rejects(q(luar, "insert into public.percakapan_temuan (id_baris, isi) values ($1, 'Coba tulis ke satker lain.')", [ta.id]), /row-level security|tidak ditemukan/);
  assert.equal((await q(adm, 'select count(*)::int n from public.percakapan_temuan where id_baris = $1', [ta.id])).rows[0].n, 2);
});

test('D04 bukti: jalur harus satker/temuan, hanya dalam cakupan', async () => {
  const objek = `${ta.kode_satker}/${ta.id}/1700000000-sp2d.pdf`;
  await q(sat, "insert into storage.objects (bucket_id, name) values ('bukti-temuan', $1)", [objek]);
  await assert.rejects(q(luar, "insert into storage.objects (bucket_id, name) values ('bukti-temuan', $1)", [`${ta.kode_satker}/${ta.id}/x.pdf`]), /row-level security/);
  await assert.rejects(q(sat, "insert into storage.objects (bucket_id, name) values ('bukti-temuan', $1)", [`${ta.kode_satker}/../x.pdf`]), /row-level security/);
  await q(sat, "insert into public.bukti_temuan (id_baris, objek, nama_berkas, ukuran, mime) values ($1, $2, 'SP2D.pdf', 1200, 'application/pdf')", [ta.id, objek]);
  await assert.rejects(q(sat, "insert into public.bukti_temuan (id_baris, objek, nama_berkas) values ($1, 'x/y/z.pdf', 'z.pdf')", [ta.id]), /row-level security|Jalur bukti/);
  assert.equal((await q(luar, "select count(*)::int n from storage.objects where bucket_id = 'bukti-temuan'")).rows[0].n, 0);
  assert.equal((await q(sat, 'select count(*)::int n from public.bukti_temuan')).rows[0].n, 1);
});
