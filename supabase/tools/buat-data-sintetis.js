'use strict';
/* Membuat data sintetis (rekaan, tidak mewakili satker mana pun) untuk pengembangan dan uji.
   Strukturnya sama dengan MI_DATA asli: rekap per satker dengan 16 kolom jenis, dan rincian per baris.
   Pakai: node supabase/tools/buat-data-sintetis.js [folder-tujuan]  (bawaan: data/sintetis) */
const fs = require('node:fs');
const path = require('node:path');
const tujuan = path.resolve(__dirname, '..', '..', process.argv[2] || 'data/sintetis');

let benih = 20261222;
const acak = () => { benih = (benih * 1103515245 + 12345) % 2147483648; return benih / 2147483648; };
const pilih = (a) => a[Math.floor(acak() * a.length)];
const JENIS = ['Aset Belum Detil', 'Aset Belum Valprove', 'TKI-TMI Ast', 'Persediaan Belum Detil', 'Persediaan Belum Approve', 'TDK', 'Belum Catat SP2D Koreksi', 'TK-TM Ast',
  'Kode Akun vs BMN', 'Kode Akun vs Persediaan', 'Saldo Tidak Normal', 'Pagu Minus', 'TGR Belum Settlement', 'UYBDT', 'Telaah Akun', 'Jurnal Manual'];
const STATUS = [['Rekon selesai, Todolist belum selesai', 'Rekon selesai, belum tutup periode'], ['Hasil rekonsiliasi terbentuk', 'Hasil rekonsiliasi terbentuk'], ['Rekon belum selesai', 'Rekon belum selesai']];
const KANWIL = [['-', 'Kantor Pusat Contoh'], ['901', 'Kanwil Contoh Alfa'], ['902', 'Kanwil Contoh Bravo'], ['903', 'Kanwil Contoh Charlie'], ['904', 'Kanwil Contoh Delta'], ['905', 'Kanwil Contoh Echo']];
const URAIAN = ['BAST KONTRAKTUAL · Peralatan dan Mesin · Belanja contoh pengadaan peralatan', 'Persediaan · Alat tulis kantor contoh', 'Gedung dan Bangunan · Renovasi contoh', 'Pendapatan contoh · akun uji', 'Belanja barang contoh · akun uji'];
const rekap = [], rincian = [];
let no = 0, id = 0;
for (const [kode_kanwil, wilayah] of KANWIL) {
  const n = kode_kanwil === '-' ? 3 : 7;
  for (let i = 1; i <= n; i++) {
    no++;
    const kode_satker = '99' + String(no).padStart(4, '0');
    const [status_rekon, kelompok_status] = acak() < .12 ? STATUS[2] : pilih(STATUS.slice(0, 2));
    const r = { no, kode_kanwil, wilayah, kode_satker, nama_satker: `Satker Contoh ${String(no).padStart(3, '0')}`, status_rekon, kelompok_status };
    let total = 0;
    for (const j of JENIS) {
      const v = acak() < .45 ? 0 : Math.floor(acak() * (j.startsWith('Persediaan') ? 12 : 5));
      r[j] = v; total += v;
      const baris = j === 'Jurnal Manual' ? 0 : v;
      for (let k = 0; k < baris; k++) {
        id++;
        rincian.push({ id: 'r' + id, kode_satker, jenis: j, dokumen: j === 'Telaah Akun' ? '4' + Math.floor(100000 + acak() * 899999) : `DOK-CONTOH-${id}/2026`, tanggal: `${String(1 + Math.floor(acak() * 28)).padStart(2, '0')}-${String(1 + Math.floor(acak() * 11)).padStart(2, '0')}-2026`, uraian: pilih(URAIAN), nilai: Math.round(acak() * 5e7 / 1000) * 1000, tindakan: j === 'Telaah Akun' ? 'Contoh catatan penelaah: jelaskan sumber transaksi.' : '' });
      }
    }
    r.total = total; rekap.push(r);
  }
}
const LO = KANWIL.slice(1).map(([kode, nama], i) => ({ nama: `LO Contoh ${i + 1}`, hp: '', unit: [{ nama, kode, satker: 7, kp2kp: 0 }] }));
LO.push({ nama: 'LO Contoh Pusat', hp: '', unit: [{ nama: 'Kantor Pusat Contoh' }] });
fs.mkdirSync(tujuan, { recursive: true });
fs.writeFileSync(path.join(tujuan, 'mi-data.json'), JSON.stringify({ meta: { posisi: '2026-12-07', jam: '07.30 WIB', contoh: true }, data: { rekap, rincian } }, null, 1) + '\n');
fs.writeFileSync(path.join(tujuan, 'narahubung.json'), JSON.stringify({ per: '2026-10-07', daftar: LO }, null, 1) + '\n');
console.log(`Data sintetis: ${rekap.length} satker, ${rincian.length} baris rincian -> ${path.relative(process.cwd(), tujuan)}`);
