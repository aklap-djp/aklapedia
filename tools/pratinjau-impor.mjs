// Pratinjau visual III-477 tahap 3 (Kelola Data · impor multi-berkas). Berkas XLSX/CSV sintetis dibuat di sini, dibaca di
// jsdom lewat halaman hasil build dengan klien Supabase tiruan (PGlite + RLS asli), lalu DOM disimpan sebagai halaman statis.
// Tanpa akun, kredensial, atau data produksi. Pakai: node tools/pratinjau-impor.mjs <folder-keluaran> <label> [root-repo]
import fs from 'node:fs';
import path from 'node:path';
import { webcrypto } from 'node:crypto';

const LABEL = process.argv[3] || 'sesudah';
// Tiap versi punya folder sendiri agar CSS versi lain tidak menimpa.
const KELUAR = path.join(path.resolve(process.argv[2] || 'pratinjau'), LABEL);
const AKAR = path.resolve(process.argv[4] || path.join(path.dirname(new URL(import.meta.url).pathname), '..'));
const { mulai } = await import(path.join(AKAR, 'tests/bantu.mjs'));
const { xlsx } = await import(path.join(path.dirname(new URL(import.meta.url).pathname), '../tests/xlsx-uji.mjs'));
fs.mkdirSync(KELUAR, { recursive: true });

const SKRIP = `(() => { const q = new URLSearchParams(location.search); document.querySelectorAll('.mi-app').forEach((a) => a.classList.toggle('mi-gelap', q.get('mode') === 'gelap')); document.documentElement.dataset.siap = '1'; })();`;
function simpan(nama, d) {
  d.querySelectorAll('input').forEach((i) => { if (i.checked) i.setAttribute('checked', ''); else i.removeAttribute('checked'); if (i.type !== 'password' && i.type !== 'file' && i.value) i.setAttribute('value', i.value); });
  d.querySelectorAll('select').forEach((s) => s.querySelectorAll('option').forEach((o) => { if (o.selected) o.setAttribute('selected', ''); else o.removeAttribute('selected'); }));
  const html = d.documentElement.cloneNode(true);
  html.classList.remove('ak-memuat');
  html.querySelectorAll('script').forEach((s) => s.remove());
  const s = d.createElement('script'); s.textContent = SKRIP; html.querySelector('body').append(s);
  fs.writeFileSync(path.join(KELUAR, `${LABEL}-${nama}.html`), '<!DOCTYPE html>\n' + html.outerHTML);
  console.log('tersimpan', LABEL, nama);
}
const pasang = (w) => { for (const [k, v] of Object.entries({ TextDecoder, TextEncoder, DecompressionStream, Response, crypto: webcrypto })) Object.defineProperty(w, k, { value: v, configurable: true, writable: true }); };
const berkas = (nama, buf) => ({ name: nama, size: buf.length, arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) });

const T = await mulai();
try {
  const db = T.S.db;
  const [S1, S2] = (await db.query('select kode_satker, nama_satker, kode_kanwil from public.satker order by kode_satker limit 2')).rows;
  const J16 = ['Aset Belum Detil', 'Aset Belum Valprove', 'TKI-TMI Ast', 'Persediaan Belum Detil', 'Persediaan Belum Approve', 'TDK', 'Belum Catat SP2D Koreksi', 'TK-TM Ast', 'Kode Akun vs BMN', 'Kode Akun vs Persediaan', 'Saldo Tidak Normal', 'Pagu Minus', 'TGR Belum Settlement', 'UYBDT', 'Telaah Akun', 'Jurnal Manual'];
  const POS = ['Posisi 27 Desember 2026'];
  const rekap = { nama: 'Sheet1', rows: [POS, ['No.', 'Kode Kanwil', 'Kode Satker', 'Kode Kanwil', 'Nama Satker', 'SHR', ...Array(16).fill('Tahunan'), 'Total'], ['', '', '', '', '', '', ...J16, ''],
    [1, S1.kode_kanwil, S1.kode_satker, S1.kode_kanwil, S1.nama_satker, 'Rekon selesai, belum tutup periode', ...J16.map((j) => (j === 'Kode Akun vs BMN' ? 2 : 0)), 2],
    [2, S2.kode_kanwil, S2.kode_satker, S2.kode_kanwil, S2.nama_satker, 'Rekon selesai, belum tutup periode', ...J16.map((j) => (j === 'Kode Akun vs BMN' ? 1 : 0)), 1]] };
  const bmn = { nama: 'lembar 2', rows: [POS, ['Kode Kanwil', 'Kode Satker', 'Nama Satker', 'Dok. Sumber', 'No Dokumen', 'Tanggal Dokumen', 'Akun', 'Uraian Akun', 'Keterangan', 'Kode Barang', 'Jumlah Barang', 'Harga Satuan', 'Harga Total', 'No. SP2D', 'Konfirmasi'],
    [S1.kode_kanwil, S1.kode_satker, S1.nama_satker, 'SP2D', 'UJI-01', '02-12-2026', '532111', 'Belanja Modal Peralatan', 'Uji sintetis', '3050104001', 1, 500, 500, 'X1', ''],
    [S1.kode_kanwil, S1.kode_satker, S1.nama_satker, 'SP2D', 'UJI-02', '03-12-2026', '532111', 'Belanja Modal Peralatan', 'Uji sintetis', '3050104002', 1, 700, 700, 'X2', ''],
    [S2.kode_kanwil, S2.kode_satker, S2.nama_satker, 'SP2D', 'UJI-03', '04-12-2026', '532111', 'Belanja Modal Peralatan', 'Uji sintetis', '3100102001', 1, 900, 900, 'X3', ''],
    [S2.kode_kanwil, '12345', 'Kode rusak', 'SP2D', 'UJI-04', '04-12-2026', '532111', 'Belanja Modal Peralatan', 'Uji sintetis', '3100102001', 1, 100, 100, 'X4', '']] };
  const tdk = Buffer.from(['Posisi 27 Desember 2026', 'Kode Kanwil;Kode Satker;Nama Satker;Jenis Rekon;Status Rekonsiliasi;Tanggal SHR;TDK Rupiah;TDK COA/Detil', `${S1.kode_kanwil};${S1.kode_satker};${S1.nama_satker};2026-11;Rekon belum selesai;-;1;1`].join('\n'));
  const sa = await T.akun('pratinjau3.super@kemenkeu.go.id', [['super_admin', 'nasional']]);
  const buka = async () => { const h = await T.buka('#hal=hal-kelola', sa.palsu); pasang(h.w); await T.jeda(600); return h; };
  const pilih = async (h, files) => { const i = h.d.getElementById('kd-berkas'); Object.defineProperty(i, 'files', { value: files, configurable: true }); i.dispatchEvent(new h.w.Event('change')); await T.jeda(600); };
  const cakup = (h) => h.d.querySelectorAll('.kd-cakupan input[type=checkbox]').forEach((c) => { if (!['Kode Akun vs BMN', 'TDK', 'UYBDT'].includes(c.value)) { c.checked = false; c.dispatchEvent(new h.w.Event('change')); } });

  // 1. Daftar berkas: nama acak, rekap, rusak, duplikat.
  let h = await buka(); cakup(h);
  await pilih(h, [berkas('zz91-final(3).xlsx', xlsx([rekap, bmn], false)), berkas('acak.txt', tdk), berkas('rusak.xlsx', Buffer.from('PK\x03\x04bukan zip')), berkas('salinan.txt', tdk)]);
  simpan('daftar', h.d);
  if (LABEL === 'sesudah') {
    // 2. Sesudah unggah: kategori UYBDT belum diputuskan, terbit tertahan.
    h = await buka(); cakup(h);
    await pilih(h, [berkas('zz91-final(3).xlsx', xlsx([rekap, bmn], false)), berkas('acak.txt', tdk)]);
    h.d.getElementById('kd-unggah').click(); await T.jeda(1500);
    simpan('kategori', h.d);
    // 3. Sesudah memilih "Gunakan data sebelumnya": terbit dapat dilanjutkan.
    [...h.d.querySelectorAll('#kd-hasil button')].find((x) => x.textContent === 'Gunakan data sebelumnya').click(); await T.jeda(900);
    simpan('siap-terbit', h.d);
  }
} finally { await T.tutup(); }
for (const dir of ['assets/css', 'assets/brand', 'assets/img']) { const src = path.join(AKAR, dir); if (fs.existsSync(src)) fs.cpSync(src, path.join(KELUAR, dir), { recursive: true }); }
