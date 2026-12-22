'use strict';
/* Mengambil MI_META, MI_DATA, dan AK_LO dari index.html lama (atau pratinjau satu berkas) ke folder data privat server.
   Hasilnya JANGAN di-commit: data/private/ sudah ada di .gitignore.
   Pakai: node supabase/tools/ambil-data-dari-html.js <index.html lama> [folder-tujuan]   (bawaan: data/private) */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const [src, out = 'data/private'] = process.argv.slice(2);
if (!src) { console.error('Pakai: node supabase/tools/ambil-data-dari-html.js <index.html> [folder]'); process.exit(1); }
const html = fs.readFileSync(src, 'utf8');
const ambil = (re) => { const m = re.exec(html); return m ? m[1] : null; };
const win = {};
const jalankan = (kode) => { if (kode) vm.runInNewContext(kode, { window: win }, { timeout: 5000 }); };
jalankan(ambil(/<script>(window\.MI_META\s*=[\s\S]*?)<\/script>/));
jalankan(ambil(/<script>(window\.MI_DATA\s*=[\s\S]*?)<\/script>/));
const lo = ambil(/(window\.AK_LO\s*=[\s\S]*?\n\] \};)/);
jalankan(lo);
if (!win.MI_DATA || !win.MI_META) { console.error('MI_META/MI_DATA tidak ditemukan.'); process.exit(1); }
const tujuan = path.resolve(__dirname, '..', '..', out);
fs.mkdirSync(tujuan, { recursive: true, mode: 0o700 });
fs.writeFileSync(path.join(tujuan, 'mi-data.json'), JSON.stringify({ meta: win.MI_META, data: win.MI_DATA }), { mode: 0o600 });
if (win.AK_LO) fs.writeFileSync(path.join(tujuan, 'narahubung.json'), JSON.stringify(win.AK_LO), { mode: 0o600 });
console.log(`Diimpor: ${win.MI_DATA.rekap.length} satker, ${win.MI_DATA.rincian.length} baris, narahubung: ${win.AK_LO ? win.AK_LO.daftar.length + ' LO' : 'tidak ada (salin narahubung.json secara manual)'} -> ${path.relative(process.cwd(), tujuan)}`);
