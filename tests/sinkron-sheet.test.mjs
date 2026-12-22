// Uji logika Edge Function sinkron-sheet di Node (tipe TypeScript dilepas oleh Node). Deno.env dan fetch ditiru:
// tidak ada panggilan ke Supabase atau Apps Script sungguhan.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENV = { WEBHOOK_SECRET: 'rahasia-webhook-uji', APPS_SCRIPT_URL: 'https://script.example/exec', APPS_SCRIPT_TOKEN: 'token-uji', SUPABASE_URL: 'https://uji.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'kunci-uji' };
let H, panggil = [], baris;
globalThis.Deno = { env: { get: (k) => ENV[k] }, serve: (h) => { H = h; } };
globalThis.fetch = async (u, o = {}) => {
  const url = String(u); panggil.push({ url, o });
  const j = (x, s = 200) => new Response(JSON.stringify(x), { status: s });
  if (url.startsWith('https://script.example')) return j(JSON.parse(o.body).token === 'token-uji' ? { ok: true } : { ok: false, pesan: 'token' });
  if (url.includes('/tindak_lanjut?select=id&')) return j(baris.filter((b) => !b.sinkron_sheet_at).map((b) => ({ id: b.id })));
  if (url.includes('/tindak_lanjut?select=*')) return j(baris.filter((b) => url.endsWith('id=eq.' + b.id)));
  if (url.includes('/tindak_lanjut?id=eq.') && o.method === 'PATCH') { const id = Number(/id=eq\.(\d+)/.exec(url)[1]); baris.find((b) => b.id === id).sinkron_sheet_at = JSON.parse(o.body).sinkron_sheet_at; return new Response(null, { status: 204 }); }
  if (url.includes('/satker?')) return j([{ nama_satker: 'Satker Contoh 001', wilayah: 'Kantor Pusat Contoh' }]);
  if (url.includes('/profiles?')) return j([{ email: 'isian.satu@pajak.go.id' }]);
  return j({}, 404);
};
await import(pathToFileURL(path.join(ROOT, 'supabase/functions/sinkron-sheet/index.ts')).href);
const minta = (isi, rahasia = ENV.WEBHOOK_SECRET) => H(new Request('https://fn/sinkron-sheet', { method: 'POST', headers: { 'x-aklap-webhook': rahasia }, body: JSON.stringify(isi) }));
test.beforeEach(() => { panggil = []; baris = [
  { id: 1, user_id: 'u1', id_baris: 'r12', kode_satker: '990001', posisi_data: '2026-12-07', dokumen: 'D', uraian: 'U', nilai: 5, catatan_penelaah: null, status: 'Akan diperbaiki', penjelasan: 'Penjelasan uji.', created_at: '2026-12-22T01:00:00Z', sinkron_sheet_at: null },
  { id: 2, user_id: 'u1', id_baris: 'r13', kode_satker: '990001', posisi_data: '2026-12-07', dokumen: 'D', uraian: 'U', nilai: 5, catatan_penelaah: null, status: 'Lainnya', penjelasan: 'Penjelasan uji dua.', created_at: '2026-12-22T01:01:00Z', sinkron_sheet_at: null }]; });

test('S01 tanpa rahasia webhook yang benar: ditolak 401, tidak ada panggilan keluar', async () => {
  assert.equal((await minta({ type: 'INSERT', table: 'tindak_lanjut', record: { id: 1 } }, 'salah')).status, 401);
  assert.equal((await minta({ type: 'INSERT', table: 'tindak_lanjut', record: { id: 1 } }, '')).status, 401);
  assert.equal(panggil.length, 0);
});

test('S02 INSERT: baris dibaca ulang dari basis data, dikirim dengan token, lalu ditandai tersinkron', async () => {
  const r = await minta({ type: 'INSERT', table: 'tindak_lanjut', record: { id: 1, penjelasan: 'isi webhook diabaikan', kode_satker: '000000' } });
  assert.equal(r.status, 200);
  const ke = panggil.find((p) => p.url.startsWith('https://script.example'));
  const isi = JSON.parse(ke.o.body);
  assert.equal(isi.token, 'token-uji'); assert.equal(isi.penjelasan, 'Penjelasan uji.'); assert.equal(isi.kode_satker, '990001');
  assert.equal(isi.email, 'isian.satu@pajak.go.id');
  assert.ok(!('nip' in isi) && !('hp' in isi));
  assert.ok(baris[0].sinkron_sheet_at); assert.equal(baris[1].sinkron_sheet_at, null);
  assert.ok(panggil.filter((p) => p.url.includes('supabase.co')).every((p) => p.o.headers.Authorization === 'Bearer kunci-uji'));
  assert.equal((await minta({ type: 'INSERT', table: 'tindak_lanjut', record: { id: 1 } })).status, 200);
  assert.equal(panggil.filter((p) => p.url.startsWith('https://script.example')).length, 1, 'baris yang sudah tersinkron tidak dikirim lagi');
});

test('S03 ULANG mengirim semua yang belum tersinkron; isian lain ditolak 400', async () => {
  baris[0].sinkron_sheet_at = '2026-12-22T02:00:00Z';
  const r = await (await minta({ type: 'ULANG' })).json();
  assert.deepEqual(r, { ok: true, berhasil: 1, gagal: [] });
  assert.equal((await minta({ type: 'DELETE', table: 'tindak_lanjut', record: { id: 1 } })).status, 400);
});

test('S04 Apps Script menolak: baris tidak ditandai, status 502', async () => {
  ENV.APPS_SCRIPT_TOKEN = 'token-salah';
  try {
    const r = await minta({ type: 'INSERT', table: 'tindak_lanjut', record: { id: 1 } });
    assert.equal(r.status, 502); assert.equal(baris[0].sinkron_sheet_at, null);
  } finally { ENV.APPS_SCRIPT_TOKEN = 'token-uji'; }
});
