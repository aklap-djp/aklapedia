'use strict';
/* Pembantu uji: server sungguhan di port acak, basis data dan outbox sementara, transport email "file" (mail sandbox). */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { muat } = require('../lib/config');
const { buatServer } = require('../app');

async function mulai(over = {}, opsi = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aklap-uji-'));
  const cfg = muat({ AKLAP_ENV: 'development', AKLAP_DB: path.join(tmp, 'uji.db'), AKLAP_MAIL_OUTBOX: path.join(tmp, 'outbox'), AKLAP_MAIL_TRANSPORT: 'file', ...over });
  cfg.quiet = true;
  const logs = [];
  const app = buatServer(cfg, { log: (j, o) => logs.push(JSON.stringify({ j, ...o })), ...opsi });
  await new Promise((ok) => app.server.listen(0, '127.0.0.1', ok));
  const port = app.server.address().port;
  cfg.origin = `http://127.0.0.1:${port}`;
  const B = cfg.origin + cfg.base;
  const jar = () => {
    const c = new Map();
    const ambil = (res) => { for (const h of res.headers.getSetCookie()) { const [kv] = h.split(';'); const i = kv.indexOf('='); const k = kv.slice(0, i), v = kv.slice(i + 1); if (/Max-Age=0/.test(h) || v === '') c.delete(k); else c.set(k, v); } };
    const header = () => [...c].map(([k, v]) => `${k}=${v}`).join('; ');
    return { c, ambil, header };
  };
  const req = async (p, { method = 'GET', body, j, headers = {}, origin = cfg.origin } = {}) => {
    const h = { ...headers };
    if (body !== undefined) { h['Content-Type'] = 'application/json'; if (origin) h.Origin = origin; }
    if (j && j.c.size) h.Cookie = j.header();
    const res = await fetch(B + p, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body), redirect: 'manual' });
    if (j) j.ambil(res);
    const teks = await res.text();
    let data = null; try { data = JSON.parse(teks); } catch (e) { /* bukan JSON */ }
    return { status: res.status, headers: res.headers, teks, data };
  };
  const outbox = () => { const d = cfg.mail.outbox; if (!fs.existsSync(d)) return []; return fs.readdirSync(d).sort().map((f) => JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'))); };
  const tunggu = (ms = 30) => new Promise((r) => setTimeout(r, ms));
  const kodeTerakhir = async (ke) => { await tunggu(); const m = outbox().filter((x) => x.to === ke).pop(); return m && /\n(\d{6})\n/.exec(m.text)[1]; };
  const PW = 'kuda lari kencang di sawah hijau';
  const daftar = async (email, pw = PW) => {
    const j = jar();
    const s = await req('auth/register/start', { method: 'POST', body: { email }, j });
    const code = await kodeTerakhir(email);
    await req('auth/register/verify', { method: 'POST', body: { challengeId: s.data.challengeId, code }, j });
    const r = await req('auth/register/complete', { method: 'POST', body: { password: pw, konfirmasi: pw }, j });
    if (r.status !== 201) throw new Error('daftar gagal: ' + r.teks);
  };
  const masuk = async (email, pw = PW) => { const j = jar(); const r = await req('auth/login', { method: 'POST', body: { email, password: pw }, j }); return { j, r }; };
  const beri = (email, role, scope = '') => {
    const u = app.db.q('SELECT id FROM users WHERE email = ?').get(email);
    app.db.q('INSERT INTO access_assignments (user_id, role, scope, approved_by, status, created_at) VALUES (?,?,?,?,?,?)').run(u.id, role, scope, 'uji', 'active', Date.now());
  };
  const tutup = () => new Promise((ok) => { app.server.close(ok); app.server.closeAllConnections(); });
  return { cfg, app, B, req, jar, outbox, kodeTerakhir, daftar, masuk, beri, tutup, tunggu, logs, PW, tmp };
}

module.exports = { mulai };
