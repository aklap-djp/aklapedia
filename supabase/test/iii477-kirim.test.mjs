// III-477 tahap 4: hak kirim per baris (V01), kirim ulang sesudah diterima, bukti mengikuti tindakan (III-466, V02). PGlite, RLS asli.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan } from './db.mjs';

const S = await siapkan();
const { db } = S;
const q = (u, sql, p) => S.sebagai(u, (tx) => tx.query(sql, p));
const sk = (await db.query('select kode_satker from public.satker order by kode_satker limit 1')).rows[0].kode_satker;
const sat = await S.aktif('k.satker@kemenkeu.go.id'); await S.beri(sat.id, 'user', 'satker', sk);
const sup = await S.aktif('k.super@kemenkeu.go.id'); await S.beri(sup.id, 'super_admin', 'nasional');
let u0 = 97000;
const baris = async (jenis, dokumen, nilai = 100) => { const id = 'tk-' + (++u0); await db.query('insert into public.telaah_rincian (id, urut, kode_satker, jenis, dokumen, uraian, nilai) values ($1,$2,$3,$4,$5,$6,$7)', [id, u0, sk, jenis, dokumen, 'uji ' + jenis, nilai]); return id; };
const kirim = (id, extra = {}) => q(sat, 'insert into public.tindak_lanjut (id_baris, status, penjelasan, kasus) values ($1, $2, $3, $4)', [id, extra.status || 'Akan diperbaiki', 'Penjelasan uji tahap empat.', extra.kasus || null]);
const bukti = async (id) => {
  const objek = `${sk}/${id}/${Date.now()}-uji.pdf`;
  await db.query("insert into storage.objects (bucket_id, name, owner) values ('bukti-temuan', $1, $2)", [objek, sat.id]);
  return q(sat, 'insert into public.bukti_temuan (id_baris, objek, nama_berkas, ukuran, mime) values ($1, $2, $3, 10, $4)', [id, objek, 'uji.pdf', 'application/pdf']);
};
const putus = async (id, keputusan) => {
  const tl = (await db.query('select id from public.tindak_lanjut where id_baris = $1 order by id desc limit 1', [id])).rows[0].id;
  const v = (await db.query('select max(id) v from public.tindak_lanjut_keputusan where tindak_lanjut_id = $1', [tl])).rows[0].v;
  await q(sup, 'insert into public.tindak_lanjut_keputusan (tindak_lanjut_id, keputusan, catatan, versi_dasar) values ($1, $2, $3, $4)', [tl, keputusan, keputusan === 'diterima' ? null : 'Mohon lengkapi bukti pendukung.', v]);
};

test('V01.1 tujuh jenis bulanan: kiriman dan bukti ditolak di layanan', async () => {
  for (const [j, d] of [['Aset Belum Detil', 'BA-1'], ['Aset Belum Valprove', 'SPPA-1'], ['TKI-TMI Ast', 'SPPA-2'], ['Persediaan Belum Detil', 'BA-2'], ['Persediaan Belum Approve', 'DOK-1'], ['TDK', 'Rekon 2026-11'], ['Belum Catat SP2D Koreksi', 'SPP 1']]) {
    const id = await baris(j, d);
    await assert.rejects(kirim(id), /bulanan/, j);
    await assert.rejects(bukti(id), /bulanan/, j + ' bukti');
  }
  assert.equal((await db.query("select count(*)::int n from public.tindak_lanjut where id_baris like 'tk-%'")).rows[0].n, 0);
});

test('V01.2 TDK nonbulanan dapat dijawab; sesudah diterima tidak bisa kirim ulang tanpa permintaan baru', async () => {
  const id = await baris('TDK', 'Rekon 2026-TW3');
  await kirim(id);
  await kirim(id); // masih menunggu verifikasi: versi terbaru menggantikan di antrean
  await putus(id, 'diterima');
  await assert.rejects(kirim(id), /sudah diterima pemeriksa/);
  // Pemeriksa bertanya lagi: satker boleh mengirim versi berikutnya.
  await q(sup, 'insert into public.percakapan_temuan (id_baris, isi) values ($1, $2)', [id, 'Mohon jelaskan rincian TW III.']);
  await kirim(id);
  assert.equal((await db.query('select count(*)::int n from public.tindak_lanjut where id_baris = $1', [id])).rows[0].n, 3);
});

test('N466.1 koreksi SPM pada Kode Akun vs BMN: kirim ditolak sampai bukti sah; belum dikoreksi tanpa bukti boleh', async () => {
  const id = await baris('Kode Akun vs BMN', 'SPM-1');
  await assert.rejects(kirim(id, { kasus: 'koreksi_spm' }), /Bukti dukung wajib/);
  await bukti(id);
  await kirim(id, { kasus: 'koreksi_spm' });
  const id2 = await baris('Kode Akun vs BMN', 'SPM-2');
  await kirim(id2, { kasus: 'belum_dikoreksi' });
  // Versi berikutnya butuh bukti baru untuk versi itu (bukti lama milik versi sebelumnya).
  await putus(id, 'dikembalikan');
  await assert.rejects(kirim(id, { kasus: 'koreksi_spm' }), /Bukti dukung wajib/);
  await bukti(id);
  await kirim(id, { kasus: 'koreksi_spm' });
});

test('N466.2 Telaah Akun berdaduk Wajib: tanpa bukti tidak terkirim, dengan bukti masuk verifikasi', async () => {
  await q(sup, "insert into public.master_instruksi (kode_akun, status, instruksi, kondisi, alasan) values ('970161', 'aktif', 'Koreksi SSBP ke akun yang sesuai dan lampirkan buktinya.', $1, 'Uji III-466')", [JSON.stringify({ daduk: 'Wajib', tindakan: 'Koreksi SSBP' })]);
  const id = await baris('Telaah Akun', 'Akun 970161', 500);
  await assert.rejects(kirim(id), /Bukti dukung wajib/);
  await bukti(id);
  await kirim(id);
  assert.equal((await db.query('select count(*)::int n from public.tindak_lanjut where id_baris = $1', [id])).rows[0].n, 1);
  // Akun berdaduk opsional tidak menuntut bukti.
  await q(sup, "insert into public.master_instruksi (kode_akun, status, instruksi, kondisi, alasan) values ('970162', 'aktif', 'Jelaskan transaksi yang mendasari pendapatan tersebut.', $1, 'Uji III-466')", [JSON.stringify({ daduk: 'Opsional' })]);
  await kirim(await baris('Telaah Akun', 'Akun 970162', 50));
});
