// III-477 N477.1–3 dan III-469 N469.1–2: satu akun Satker aktif per kode, permohonan cabut/pindah/ganti, baca nasional Admin.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan } from './db.mjs';

const S = await siapkan();
const { db } = S;
const q = (u, sql, p) => S.sebagai(u, (tx) => tx.query(sql, p));
const satker = (await db.query("select s.kode_satker, s.kode_kanwil from public.satker s where s.kode_kanwil <> '-' order by s.kode_satker")).rows;
const [K1a, K1b] = satker.filter((x) => x.kode_kanwil === satker[0].kode_kanwil);
const K2 = satker.find((x) => x.kode_kanwil !== satker[0].kode_kanwil);
const bebas = satker.filter((x) => ![K1a, K1b, K2].includes(x));
const sup = await S.aktif('n477.pemeriksa.a@kemenkeu.go.id'); await S.beri(sup.id, 'super_admin', 'nasional');
const sup2 = await S.aktif('n477.pemeriksa.b@kemenkeu.go.id'); await S.beri(sup2.id, 'super_admin', 'nasional');
const peranLain = async (u) => (await db.query('select role, scope_type, scope_kode from public.user_roles where user_id = $1 and scope_type is not null', [u.id])).rows;

test('A01.1 cek kode: nama dan wilayah tampil, slot terisi tanpa data pribadi; kode tak dikenal dan lima digit ditolak', async () => {
  const u = await S.aktif('a01.cek@kemenkeu.go.id');
  const r = (await q(u, 'select * from public.cek_kode_satker($1)', [bebas[0].kode_satker])).rows;
  assert.equal(r.length, 1); assert.equal(r[0].terisi, false); assert.ok(r[0].nama_satker);
  assert.deepEqual(Object.keys(r[0]).sort(), ['kode_satker', 'nama_satker', 'terisi', 'wilayah']);
  assert.equal((await q(u, 'select * from public.cek_kode_satker($1)', ['12345'])).rows.length, 0);
  await assert.rejects(q(u, 'select public.daftar_satker($1)', ['12345']), /6 angka/);
  await assert.rejects(q(u, 'select public.daftar_satker($1)', ['999999']), /tidak ada di direktori/);
});

test('N477.1 dua pendaftar kode yang sama: hanya satu aktif; pencabutan tanpa lampiran menunggu, lalu slot terbuka', async () => {
  const kode = bebas[1].kode_satker;
  const a = await S.aktif('n477.a@kemenkeu.go.id'), b = await S.aktif('n477.b@kemenkeu.go.id');
  const hasil = await Promise.allSettled([q(a, 'select public.daftar_satker($1) r', [kode]), q(b, 'select public.daftar_satker($1) r', [kode])]);
  assert.equal(hasil.filter((x) => x.status === 'fulfilled').length, 1, 'hanya satu pendaftaran berhasil');
  const menang = hasil[0].status === 'fulfilled' ? a : b, kalah = menang === a ? b : a;
  assert.match(String(hasil.find((x) => x.status === 'rejected').reason.message), /sudah dipakai/);
  assert.equal((await db.query("select count(*)::int n from public.user_roles where role='user' and scope_type='satker' and scope_kode=$1", [kode])).rows[0].n, 1);
  // Pencabutan tanpa daduk: menunggu, akses tetap sampai disetujui.
  const id = (await q(menang, "select public.ajukan_permohonan_satker('cabut') id")).rows[0].id;
  assert.equal((await peranLain(menang)).length, 1);
  await assert.rejects(q(menang, 'select public.putuskan_permohonan_satker($1, true)', [id]), /Hanya Super Admin/);
  await q(sup, 'select public.putuskan_permohonan_satker($1, true)', [id]);
  assert.equal((await peranLain(menang)).length, 0, 'hak lama berakhir');
  await q(kalah, 'select public.daftar_satker($1)', [kode]);
  assert.equal((await peranLain(kalah))[0].scope_kode, kode, 'slot terbuka untuk pendaftar lain');
});

test('N477.2 pindah: tanpa SK ditolak, satu SK cukup, tujuan terisi ditahan, penolakan tidak mengubah akses, penggantian resmi tanpa dua akun aktif', async () => {
  const asal = bebas[2].kode_satker, tujuan = bebas[3].kode_satker;
  const p = await S.aktif('n477.pindah@kemenkeu.go.id'); await q(p, 'select public.daftar_satker($1)', [asal]);
  const pemegang = await S.aktif('n477.pemegang@kemenkeu.go.id'); await q(pemegang, 'select public.daftar_satker($1)', [tujuan]);
  await assert.rejects(q(p, "select public.ajukan_permohonan_satker('pindah', $1)", [tujuan]), /Lampirkan SK/);
  await assert.rejects(q(p, "select public.ajukan_permohonan_satker('pindah', $1, 'sk_uakpa', 'akun-lain/sk.pdf')", [tujuan]), /diunggah dari akun ini/);
  const id1 = (await q(p, "select public.ajukan_permohonan_satker('pindah', $1, 'sk_uakpa', $2) id", [tujuan, p.id + '/sk.pdf'])).rows[0].id;
  await assert.rejects(q(sup, 'select public.putuskan_permohonan_satker($1, true)', [id1]), /masih dipegang akun lain/);
  assert.equal((await peranLain(p))[0].scope_kode, asal, 'bentrok membatalkan seluruh perubahan');
  await q(sup, "select public.putuskan_permohonan_satker($1, false, 'Tujuan masih terisi')", [id1]);
  assert.equal((await peranLain(p))[0].scope_kode, asal, 'penolakan tidak mengubah akses');
  // Penggantian resmi dengan SK Tim Pengelola Keuangan: pemegang lama dilepas eksplisit dalam satu transaksi.
  const id2 = (await q(p, "select public.ajukan_permohonan_satker('ganti', $1, 'sk_tim_pengelola', $2) id", [tujuan, p.id + '/sk2.pdf'])).rows[0].id;
  await q(sup, 'select public.putuskan_permohonan_satker($1, true)', [id2]);
  assert.deepEqual((await peranLain(p)).map((r) => r.scope_kode), [tujuan]);
  assert.equal((await peranLain(pemegang)).length, 0);
  assert.equal((await db.query("select count(*)::int n from public.user_roles where role='user' and scope_type='satker' and scope_kode=$1", [tujuan])).rows[0].n, 1);
  assert.equal((await db.query("select count(*)::int n from public.audit_logs where event = 'satker.lepas_pengganti' and target = $1", [tujuan])).rows[0].n, 1);
});

test('N477.3 dua pemeriksa menyetujui permohonan bersaing: hanya satu berhasil; sesi lama tidak bertindak di unit terdahulu', async () => {
  const asal = bebas[4].kode_satker, tujuan = bebas[5].kode_satker;
  const p = await S.aktif('n477.saing@kemenkeu.go.id'); await q(p, 'select public.daftar_satker($1)', [asal]);
  const id = (await q(p, "select public.ajukan_permohonan_satker('pindah', $1, 'sk_uakpa', $2) id", [tujuan, p.id + '/sk.pdf'])).rows[0].id;
  const r = await Promise.allSettled([q(sup, 'select public.putuskan_permohonan_satker($1, true)', [id]), q(sup2, 'select public.putuskan_permohonan_satker($1, true)', [id])]);
  assert.equal(r.filter((x) => x.status === 'fulfilled').length, 1);
  assert.deepEqual((await peranLain(p)).map((x) => x.scope_kode), [tujuan]);
  // Sesi yang sama (dibuka sebelum pindah) tidak lagi bisa membaca atau mengirim untuk unit lama.
  const rin = (await db.query("select id from public.telaah_rincian where kode_satker = $1 and jenis = 'Telaah Akun' limit 1", [asal])).rows[0];
  if (rin) await assert.rejects(q(p, "insert into public.tindak_lanjut (id_baris, status, penjelasan) values ($1, 'Akan diperbaiki', 'Uji sesi lama unit asal.')", [rin.id]), /row-level security|cakupan|tidak/);
  assert.equal((await q(p, 'select count(*)::int n from public.telaah_rincian where kode_satker = $1', [asal])).rows[0].n, 0);
  const jejak = (await db.query("select count(*)::int n from public.audit_logs where event in ('satker.daftar','satker.permohonan','satker.permohonan_setuju') and actor in ($1, $2, $3)", [p.id, sup.id, sup2.id])).rows[0].n;
  assert.ok(jejak >= 3, 'jejak historis tercatat');
});

test('N469.1 Admin pendamping membaca jawaban dan bukti unit di luar wilayah, tetapi keputusan ditolak tanpa mengubah data', async () => {
  const adm = await S.aktif('n469.admin@kemenkeu.go.id'); await S.beri(adm.id, 'admin_aklap', 'kanwil', K1a.kode_kanwil);
  const s2 = await S.aktif('n469.s2@kemenkeu.go.id'); await S.beri(s2.id, 'user', 'satker', K2.kode_satker);
  const rin = (await db.query("select id from public.telaah_rincian where kode_satker = $1 and jenis = 'Telaah Akun' limit 1", [K2.kode_satker])).rows[0];
  assert.ok(rin, 'data sintetis K2 punya Telaah Akun');
  const tl = (await q(s2, "insert into public.tindak_lanjut (id_baris, status, penjelasan) values ($1, 'Akan diperbaiki', 'Jawaban unit K2 untuk uji baca nasional.') returning id", [rin.id])).rows[0].id;
  const obj = `${K2.kode_satker}/${rin.id}/1-bukti.pdf`;
  await db.query("insert into storage.objects (bucket_id, name, owner) values ('bukti-temuan', $1, $2)", [obj, s2.id]);
  await q(s2, "insert into public.bukti_temuan (id_baris, objek, nama_berkas, ukuran) values ($1, $2, 'bukti.pdf', 10)", [rin.id, obj]);
  assert.equal((await q(adm, 'select count(*)::int n from public.tindak_lanjut where id = $1', [tl])).rows[0].n, 1, 'baca jawaban di luar wilayah');
  assert.equal((await q(adm, 'select count(*)::int n from public.bukti_temuan where id_baris = $1', [rin.id])).rows[0].n, 1, 'baca daftar bukti');
  const sebelum = (await db.query('select count(*)::int n from public.tindak_lanjut_keputusan')).rows[0].n;
  await assert.rejects(q(adm, "insert into public.tindak_lanjut_keputusan (tindak_lanjut_id, keputusan) values ($1, 'diterima')", [tl]), /row-level security/);
  assert.equal((await db.query('select count(*)::int n from public.tindak_lanjut_keputusan')).rows[0].n, sebelum);
});

test('N469.2 Satker membuka bukti unit lain ditolak; Admin yang kehilangan peran tidak membaca lagi', async () => {
  const s1 = await S.aktif('n469.s1@kemenkeu.go.id'); await S.beri(s1.id, 'user', 'satker', K1b.kode_satker);
  assert.equal((await q(s1, 'select count(*)::int n from public.bukti_temuan where kode_satker = $1', [K2.kode_satker])).rows[0].n, 0);
  assert.equal((await q(s1, 'select count(*)::int n from public.tindak_lanjut where kode_satker = $1', [K2.kode_satker])).rows[0].n, 0);
  const adm = await S.aktif('n469.admin2@kemenkeu.go.id'); await S.beri(adm.id, 'admin_aklap', 'kanwil', K1a.kode_kanwil);
  assert.ok((await q(adm, 'select count(*)::int n from public.tindak_lanjut where kode_satker = $1', [K2.kode_satker])).rows[0].n >= 1);
  await db.query('delete from public.user_roles where user_id = $1', [adm.id]);
  assert.equal((await q(adm, 'select count(*)::int n from public.tindak_lanjut where kode_satker = $1', [K2.kode_satker])).rows[0].n, 0, 'sesi lama setelah peran dicabut');
  assert.equal((await q(adm, 'select count(*)::int n from public.bukti_temuan where kode_satker = $1', [K2.kode_satker])).rows[0].n, 0);
});
