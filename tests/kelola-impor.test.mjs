// III-477 tahap 3 tampilan: impor multi-berkas di Kelola Data (I01, III-470). Berkas sintetis dibuat di uji ini
// (XLSX sungguhan tanpa pustaka), dibaca di jsdom, diunggah lewat klien tiruan ke PGlite dengan RLS asli, lalu terbit.
import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { webcrypto } from 'node:crypto';
import { mulai } from './bantu.mjs';

/* ---------- Penulis XLSX kecil (ZIP stored atau deflate) ---------- */
const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(files, deflate) {
  const lokal = [], pusat = []; let off = 0;
  for (const [nama, isi] of Object.entries(files)) {
    const n = Buffer.from(nama), raw = Buffer.from(isi), data = deflate ? zlib.deflateRawSync(raw) : raw, crc = crc32(raw), m = deflate ? 8 : 0;
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(m, 8); h.writeUInt32LE(crc, 14); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(n.length, 26);
    lokal.push(h, n, data);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(m, 10); c.writeUInt32LE(crc, 16); c.writeUInt32LE(data.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(off, 42);
    pusat.push(c, n); off += 30 + n.length + data.length;
  }
  const cd = Buffer.concat(pusat), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(Object.keys(files).length, 8); e.writeUInt16LE(Object.keys(files).length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16);
  return Buffer.concat([...lokal, cd, e]);
}
const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const kol = (i) => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
function xlsx(sheets, deflate = true) {
  const ss = [], idx = new Map(); const si = (v) => { if (!idx.has(v)) { idx.set(v, ss.length); ss.push(v); } return idx.get(v); };
  const files = { '[Content_Types].xml': '<Types/>' };
  const wb = sheets.map((s, i) => `<sheet name="${esc(s.nama)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('');
  files['xl/workbook.xml'] = `<workbook xmlns:r="r"><sheets>${wb}</sheets></workbook>`;
  files['xl/_rels/workbook.xml.rels'] = `<Relationships>${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}</Relationships>`;
  sheets.forEach((s, i) => {
    const rows = s.rows.map((r, ri) => `<row r="${ri + 1}">${r.map((v, ci) => (v === '' || v == null ? '' : typeof v === 'number' ? `<c r="${kol(ci)}${ri + 1}"><v>${v}</v></c>` : `<c r="${kol(ci)}${ri + 1}" t="s"><v>${si(String(v))}</v></c>`)).join('')}</row>`).join('');
    files[`xl/worksheets/sheet${i + 1}.xml`] = `<worksheet><sheetData>${rows}</sheetData></worksheet>`;
  });
  files['xl/sharedStrings.xml'] = `<sst>${ss.map((v) => `<si><t>${esc(v)}</t></si>`).join('')}</sst>`;
  return zip(files, deflate);
}

let T, S1, S2, nama1;
const JUDUL_POS = ['Posisi 27 Desember 2026'];
test.before(async () => {
  T = await mulai();
  [S1, S2] = (await T.S.db.query('select kode_satker, nama_satker, kode_kanwil from public.satker order by kode_satker limit 2')).rows;
  nama1 = S1.nama_satker;
});
test.after(async () => { await T.tutup(); });

const JENIS16 = ['Aset Belum Detil', 'Aset Belum Valprove', 'TKI-TMI Ast', 'Persediaan Belum Detil', 'Persediaan Belum Approve', 'TDK', 'Belum Catat SP2D Koreksi', 'TK-TM Ast', 'Kode Akun vs BMN', 'Kode Akun vs Persediaan', 'Saldo Tidak Normal', 'Pagu Minus', 'TGR Belum Settlement', 'UYBDT', 'Telaah Akun', 'Jurnal Manual'];
const rekapSheet = () => ({ nama: 'Sheet1', rows: [JUDUL_POS,
  ['No.', 'Kode Kanwil', 'Kode Satker', 'Kode Kanwil', 'Nama Satker', 'SHR', ...Array(16).fill('Tahunan'), 'Total'],
  ['', '', '', '', '', '', ...JENIS16, ''],
  [1, S1.kode_kanwil, S1.kode_satker, S1.kode_kanwil, nama1, 'Rekon selesai, belum tutup periode', ...JENIS16.map((j) => (j === 'Kode Akun vs BMN' ? 2 : 0)), 2],
  [2, S2.kode_kanwil, S2.kode_satker, S2.kode_kanwil, S2.nama_satker, 'Rekon selesai, belum tutup periode', ...JENIS16.map((j) => (j === 'Kode Akun vs BMN' ? 1 : 0)), 1]] });
const bmnSheet = () => ({ nama: 'lembar 2', rows: [JUDUL_POS,
  ['Kode Kanwil', 'Kode Satker', 'Nama Satker', 'Dok. Sumber', 'No Dokumen', 'Tanggal Dokumen', 'Akun', 'Uraian Akun', 'Keterangan', 'Kode Barang', 'Jumlah Barang', 'Harga Satuan', 'Harga Total', 'No. SP2D', 'Konfirmasi'],
  [S1.kode_kanwil, S1.kode_satker, nama1, 'SP2D', 'UJI-01', '02-12-2026', '532111', 'Belanja Modal Peralatan', 'Uji', '3050104001', 1, 500, 500, 'X1', ''],
  [S1.kode_kanwil, S1.kode_satker, nama1, 'SP2D', 'UJI-02', '03-12-2026', '532111', 'Belanja Modal Peralatan', 'Uji', '3050104002', 1, 700, 700, 'X2', ''],
  [S2.kode_kanwil, S2.kode_satker, S2.nama_satker, 'SP2D', 'UJI-03', '04-12-2026', '532111', 'Belanja Modal Peralatan', 'Uji', '3100102001', 1, 900, 900, 'X3', ''],
  [S2.kode_kanwil, '12345', 'Kode rusak', 'SP2D', 'UJI-04', '04-12-2026', '532111', 'Belanja Modal Peralatan', 'Uji', '3100102001', 1, 100, 100, 'X4', '']] });
const tdkCsv = () => Buffer.from(['Posisi 27 Desember 2026', 'Kode Kanwil;Kode Satker;Nama Satker;Jenis Rekon;Status Rekonsiliasi;Tanggal SHR;TDK Rupiah;TDK COA/Detil',
  `${S1.kode_kanwil};${S1.kode_satker};${nama1};2026-11;Rekon belum selesai;-;1;1`].join('\n'));

const pasang = (w) => {
  for (const [k, v] of Object.entries({ TextDecoder, TextEncoder, DecompressionStream, Response, crypto: webcrypto })) Object.defineProperty(w, k, { value: v, configurable: true, writable: true });
};
const berkas = (nama, buf) => ({ name: nama, size: buf.length, arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) });
const pilih = async (w, d, files) => {
  const i = d.getElementById('kd-berkas'); Object.defineProperty(i, 'files', { value: files, configurable: true });
  i.dispatchEvent(new w.Event('change')); await T.jeda(400);
};
const baris = (d) => [...d.querySelectorAll('#kd-daftar tbody tr')].map((tr) => [...tr.children].map((td) => td.querySelector('select') ? td.querySelector('select').value : td.textContent.trim()));

test('I01.1 / I01.2 tiga jenis dari berkas bernama acak, rekap sebagai pembanding, berkas rusak dan duplikat terdeteksi; satu kali terbit', async () => {
  const sa = await T.akun('ki.super@kemenkeu.go.id', [['super_admin', 'nasional']]);
  const { w, d, galat } = await T.buka('#hal=hal-kelola', sa.palsu); pasang(w); await T.jeda(400);
  const posAwal = (await T.S.db.query('select posisi::text from public.data_posisi')).rows[0].posisi;
  // Cakupan: tiga jenis.
  d.querySelectorAll('.kd-cakupan input[type=checkbox]').forEach((c) => { if (!['Kode Akun vs BMN', 'TDK', 'UYBDT'].includes(c.value)) { c.checked = false; c.dispatchEvent(new w.Event('change')); } });
  const wb = xlsx([rekapSheet(), bmnSheet()]);
  await pilih(w, d, [berkas('zz91-final(3).xlsx', wb), berkas('acak.txt', tdkCsv()), berkas('rusak.xlsx', Buffer.from('PK\x03\x04bukan zip')), berkas('salinan.txt', tdkCsv())]);
  const b = baris(d);
  assert.ok(b.some((r) => r[1] === 'Rekap'), 'rekap dikenali walau nama sheet Sheet1');
  assert.ok(b.some((r) => r[1] === 'Kode Akun vs BMN' && r[4] === '3' && /^1/.test(r[5])), 'BMN: 3 baris sah, 1 ditahan (kode 5 digit)');
  assert.ok(b.some((r) => r[1] === 'TDK' && r[4] === '1'));
  assert.ok(b.some((r) => /Gagal dibaca/.test(r[1])), 'berkas rusak tampil gagal');
  const masalah = [...d.querySelectorAll('#kd-masalah li')].map((x) => x.textContent).join(' | ');
  assert.match(masalah, /rusak\.xlsx/); assert.match(masalah, /duplikat/);
  assert.equal(d.getElementById('kd-posisi').value, '2026-12-27');
  assert.equal(d.getElementById('kd-unggah').disabled, true, 'berkas gagal menahan unggah');
  assert.ok([...d.querySelectorAll('#kd-daftar tbody tr')].some((tr) => /rusak/.test(tr.textContent)));
  // Muat ulang halaman dan pilih ulang tanpa berkas rusak (berkas sah tidak hilang di server karena belum diunggah).
  const h2 = await T.buka('#hal=hal-kelola', sa.palsu); pasang(h2.w); await T.jeda(400);
  h2.d.querySelectorAll('.kd-cakupan input[type=checkbox]').forEach((c) => { if (!['Kode Akun vs BMN', 'TDK', 'UYBDT'].includes(c.value)) { c.checked = false; c.dispatchEvent(new h2.w.Event('change')); } });
  await pilih(h2.w, h2.d, [berkas('zz91-final(3).xlsx', xlsx([rekapSheet(), bmnSheet()], false)), berkas('acak.txt', tdkCsv())]);
  assert.equal(h2.d.getElementById('kd-unggah').disabled, false);
  h2.d.getElementById('kd-unggah').click(); await T.jeda(1500);
  const teks = h2.d.getElementById('kd-hasil').textContent;
  assert.match(teks, /UYBDT\s*Belum diunggah/);
  assert.equal(h2.d.getElementById('kd-terbit').disabled, true, 'UYBDT belum diputuskan menahan terbit');
  assert.equal((await T.S.db.query('select posisi::text from public.data_posisi')).rows[0].posisi, posAwal, 'posisi aktif belum berganti');
  // Putuskan UYBDT: gunakan data sebelumnya.
  const bS = [...h2.d.querySelectorAll('#kd-hasil button')].find((x) => x.textContent === 'Gunakan data sebelumnya');
  bS.click(); await T.jeda(800);
  assert.match(h2.d.getElementById('kd-hasil').textContent, /Pakai data sebelumnya/);
  const bT = h2.d.getElementById('kd-terbit');
  assert.equal(bT.disabled, false);
  bT.click(); bT.click(); await T.jeda(1500);
  assert.match(h2.d.getElementById('kd-pesan').textContent, /terbit/i);
  const db = T.S.db;
  assert.equal((await db.query('select posisi::text from public.data_posisi')).rows[0].posisi, '2026-12-27');
  assert.equal((await db.query("select count(*)::int n from public.telaah_rincian where jenis = 'Kode Akun vs BMN'")).rows[0].n, 3, 'rekap tidak menggandakan temuan');
  assert.equal((await db.query("select count(*)::int n from public.telaah_rincian where jenis = 'TDK'")).rows[0].n, 1);
  assert.ok((await db.query("select count(*)::int n from public.telaah_rincian where jenis = 'UYBDT'")).rows[0].n > 0, 'UYBDT dipertahankan');
  assert.ok((await db.query("select count(*)::int n from public.telaah_rincian where jenis = 'Telaah Akun'")).rows[0].n > 0, 'jenis di luar cakupan tidak dikosongkan');
  const pk = (await db.query("select berkas, cakupan from public.impor_paket where status = 'aktif'")).rows[0];
  assert.deepEqual(pk.cakupan.sort(), ['Kode Akun vs BMN', 'TDK', 'UYBDT']);
  assert.ok(pk.berkas.some((x) => x.jenis === 'Rekap' && x.berkas.startsWith('zz91')));
  assert.equal((await db.query("select count(*)::int n from public.audit_logs where event = 'impor.terbit'")).rows[0].n, 1);
  assert.deepEqual(galat.filter((g) => !/Could not parse CSS/.test(g)), []);
  assert.deepEqual(h2.galat.filter((g) => !/Could not parse CSS/.test(g)), []);
});
