'use strict';
/* Mengubah mi-data.json dan narahubung.json menjadi SQL untuk SQL Editor Supabase.
   Pakai: node supabase/tools/buat-seed.js <folder data> <berkas.sql>
   - data/sintetis  -> supabase/seed/sintetis.sql (boleh di repositori)
   - data asli      -> simpan hasilnya di data/private/ (diabaikan git); JANGAN commit.
   Isi lama diganti seluruhnya dalam satu transaksi. Tindak lanjut tidak dihapus: tiap baris menyimpan salinan rincian dan posisi datanya. */
const fs = require('node:fs');
const path = require('node:path');
const [dir, out] = process.argv.slice(2);
if (!dir || !out) { console.error('Pakai: node supabase/tools/buat-seed.js <folder data> <berkas.sql>'); process.exit(1); }
const d = JSON.parse(fs.readFileSync(path.join(dir, 'mi-data.json'), 'utf8'));
const lo = JSON.parse(fs.readFileSync(path.join(dir, 'narahubung.json'), 'utf8'));
const q = (v) => (v === null || v === undefined || v === '' ? 'null' : typeof v === 'number' ? String(v) : typeof v === 'boolean' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'");
// Teks rincian: string kosong tetap string kosong (bukan null), agar data di portal identik dengan sumber.
const qt = (v) => (v === null || v === undefined ? 'null' : "'" + String(v).replace(/'/g, "''") + "'");
const qs = (v) => (v === null || v === undefined ? "''" : "'" + String(v).replace(/'/g, "''") + "'");
const j = (o) => "'" + JSON.stringify(o).replace(/'/g, "''") + "'::jsonb";
const INTI = ['no', 'kode_kanwil', 'wilayah', 'kode_satker', 'nama_satker', 'status_rekon', 'kelompok_status', 'total'];
const baris = [];
baris.push('-- Dibuat oleh supabase/tools/buat-seed.js. ' + (d.meta.contoh ? 'DATA SINTETIS.' : 'DATA ASLI: jangan di-commit atau dibagikan.'));
baris.push('begin;');
baris.push('delete from public.telaah_rincian; delete from public.telaah_rekap; delete from public.satker; delete from public.care_contacts;');
baris.push(`insert into public.data_posisi (id, posisi, jam, contoh, updated_at) values (1, ${q(d.meta.posisi)}, ${q(d.meta.jam)}, ${d.meta.contoh === true}, now()) on conflict (id) do update set posisi = excluded.posisi, jam = excluded.jam, contoh = excluded.contoh, updated_at = now();`);
const potong = (arr, n) => { const o = []; for (let i = 0; i < arr.length; i += n) o.push(arr.slice(i, i + n)); return o; };
for (const kel of potong(d.data.rekap, 200)) {
  baris.push('insert into public.satker (kode_satker, nama_satker, kode_kanwil, wilayah) values\n' + kel.map((r) => `(${q(r.kode_satker)}, ${qs(r.nama_satker)}, ${qs(r.kode_kanwil)}, ${qs(r.wilayah)})`).join(',\n') + '\non conflict (kode_satker) do update set nama_satker = excluded.nama_satker, kode_kanwil = excluded.kode_kanwil, wilayah = excluded.wilayah;');
  baris.push('insert into public.telaah_rekap (kode_satker, no, status_rekon, kelompok_status, jumlah, total) values\n' + kel.map((r) => {
    const jumlah = {}; for (const [k, v] of Object.entries(r)) if (!INTI.includes(k)) jumlah[k] = v;
    return `(${q(r.kode_satker)}, ${q(r.no)}, ${q(r.status_rekon)}, ${q(r.kelompok_status)}, ${j(jumlah)}, ${Number(r.total) || 0})`;
  }).join(',\n') + ';');
}
d.data.rincian.forEach((r, i) => { r._urut = i + 1; });
for (const kel of potong(d.data.rincian, 300)) {
  baris.push('insert into public.telaah_rincian (id, urut, kode_satker, jenis, dokumen, tanggal, uraian, nilai, tindakan) values\n' + kel.map((r) => `(${q(r.id)}, ${r._urut}, ${q(r.kode_satker)}, ${qt(r.jenis)}, ${qt(r.dokumen == null ? null : String(r.dokumen))}, ${qt(r.tanggal)}, ${qt(r.uraian)}, ${r.nilai === null || r.nilai === '' || r.nilai === undefined ? 'null' : Number(r.nilai)}, ${qt(r.tindakan)})`).join(',\n') + ';');
}
if (lo.daftar.length) baris.push('insert into public.care_contacts (nama, hp, unit, urutan, per) values\n' + lo.daftar.map((o, i) => `(${qs(o.nama)}, ${qs(o.hp || '')}, ${j(o.unit || [])}, ${i + 1}, ${q(lo.per)})`).join(',\n') + ';');
baris.push('commit;');
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out, baris.join('\n\n') + '\n', { mode: d.meta.contoh ? 0o644 : 0o600 });
console.log(`SQL: ${d.data.rekap.length} satker, ${d.data.rincian.length} rincian, ${lo.daftar.length} LO -> ${out}`);
