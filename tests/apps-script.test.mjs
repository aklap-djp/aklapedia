// Uji Code.gs di Node dengan tiruan layanan Google (Sheet, Properties, Lock, Content). Bukan Apps Script sungguhan.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function siapkan(prop) {
  const tab = new Map();
  const sheet = (nama) => { const rows = []; return { rows, appendRow: (r) => rows.push(r), setFrozenRows() {}, getLastRow: () => rows.length,
    getRange: (r0, c, n) => ({ createTextFinder: (t) => ({ matchEntireCell: () => ({ findNext: () => rows.slice(r0 - 1, r0 - 1 + n).some((r) => String(r[c - 1]) === t) }) }) }) }; };
  const ctx = {
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => prop[k] ?? null }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: () => null, put() {} }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: (n) => tab.get(n) || null, insertSheet: (n) => { const s = sheet(n); tab.set(n, s); return s; } }) },
    Utilities: { formatDate: (d, zona, pola) => { const w = new Date(d.getTime() + 7 * 3600e3).toISOString(); return zona === 'Asia/Jakarta' && pola === 'yyyy-MM-dd HH:mm:ss' ? w.slice(0, 10) + ' ' + w.slice(11, 19) : 'pola tidak dikenal'; } },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ setMimeType: () => JSON.parse(t) }) }
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'apps-script/Code.gs'), 'utf8'), ctx);
  return { kirim: (d) => ctx.doPost({ postData: { contents: JSON.stringify(d) } }), tab };
}
const TOKEN = 'x'.repeat(40);
const V2 = { versi: 2, token: TOKEN, id: 7, waktu: '2026-12-22T01:00:00Z', kode_satker: '990001', nama_satker: 'Satker Contoh 001', wilayah: 'Kantor Pusat Contoh', id_baris: 'r12', dokumen: '=HYPERLINK("x")', uraian: 'U', nilai: 5, catatan: '', status: 'Akan diperbaiki', penjelasan: 'Penjelasan uji yang cukup.', email: 'isian.satu@pajak.go.id', posisi_data: '2026-12-07' };

test('A01 versi 2: token wajib, tab Isian v2 tanpa NIP/HP, rumus dinetralkan, tidak ditulis dua kali', () => {
  const g = siapkan({ AKLAP_TOKEN: TOKEN });
  assert.equal(g.kirim({ ...V2, token: 'salah' }).ok, false);
  assert.equal(g.kirim({ ...V2, token: undefined }).ok, false);
  assert.equal(g.kirim(V2).ok, true);
  const s = g.tab.get('Isian v2');
  assert.equal(s.rows.length, 2);
  assert.ok(!s.rows[0].some((k) => /NIP|HP/i.test(k)));
  assert.equal(s.rows[1][6], '\'=HYPERLINK("x")');
  assert.equal(s.rows[1][0], '2026-12-22 08:00:00 WIB', 'waktu isian dalam WIB');
  assert.match(s.rows[1][14], /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} WIB$/);
  assert.equal(g.kirim(V2).pesan, 'Sudah ada.'); assert.equal(s.rows.length, 2);
  assert.equal(g.kirim({ ...V2, id: 8, email: 'orang@gmail.com' }).ok, false);
});

test('A02 token pendek di Script Properties: semua kiriman versi 2 ditolak', () => {
  const g = siapkan({ AKLAP_TOKEN: 'pendek' });
  assert.equal(g.kirim({ ...V2, token: 'pendek' }).ok, false);
});

test('A03 jalur lama: tetap jalan selama peralihan, berhenti bila TERIMA_LAMA = tidak', () => {
  const lama = { kode_satker: '990001', nip: '199001012015011001', nama: 'Uji', status: 'Lainnya', penjelasan: 'Penjelasan lama uji.' };
  assert.equal(siapkan({}).kirim(lama).ok, true);
  const r = siapkan({ TERIMA_LAMA: 'tidak' }).kirim(lama);
  assert.equal(r.ok, false); assert.match(r.pesan, /Aklapedia/);
});

test('A04 domain 23 Des: isian dari akun @kemenkeu.go.id diterima, akun lama @pajak.go.id tetap diterima, domain lain ditolak', () => {
  const g = siapkan({ AKLAP_TOKEN: TOKEN });
  assert.equal(g.kirim({ ...V2, id: 21, email: 'pegawai.baru@kemenkeu.go.id' }).ok, true);
  assert.equal(g.kirim({ ...V2, id: 22, email: 'akun.lama@pajak.go.id' }).ok, true);
  for (const e of ['a@sub.kemenkeu.go.id.evil.example', 'a@evilkemenkeu.go.id', 'a@gmail.com']) assert.equal(g.kirim({ ...V2, id: 23, email: e }).ok, false, e);
});
