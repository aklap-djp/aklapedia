'use strict';
/* Server Aklapedia: satu origin untuk halaman masuk, portal, data, dan API.
   Semua berkas portal dan data hanya dilayani untuk sesi sah (diperiksa di server pada setiap permintaan).
   Yang publik hanya halaman masuk (masuk/), logo, dan token warna. */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { buka } = require('./lib/db');
const mail = require('./lib/mail');
const dataLib = require('./lib/data');
const authLib = require('./lib/auth');

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2' };
/* Berkas statis yang boleh dilayani. Selain daftar ini (server/, data/, docs/, tests/, apps-script/, dotfile) selalu 404. */
const PUBLIK = [/^masuk\/[\w.-]+$/, /^assets\/brand\/[\w.-]+$/, /^assets\/css\/tokens\.css$/];
const TERLINDUNG = [/^index\.html$/, /^assets\/(css|js)\/[\w.-]+\.(css|js)$/];
const STATUS_ISIAN = ['Sudah diperbaiki', 'Akan diperbaiki', 'Tidak perlu koreksi', 'Lainnya'];

function buatServer(cfg, opsi = {}) {
  const db = opsi.db || buka(cfg.db);
  const log = opsi.log || ((jenis, o) => { if (!cfg.quiet) process.stdout.write(JSON.stringify({ t: new Date().toISOString(), jenis, ...o }) + '\n'); });
  const audit = (event, actor, outcome, correlation) => {
    db.q('INSERT INTO audit_events (ts, event, actor, outcome, correlation_id) VALUES (?,?,?,?,?)').run(Date.now(), event, actor || null, outcome, correlation || null);
  };
  const kirimEmail = opsi.kirimEmail || mail.buat(cfg, log);
  const auth = authLib.buat({ db, cfg, kirimEmail, audit });
  const data = dataLib.buat(cfg);
  const B = cfg.base;
  const jam = setInterval(() => { try { auth.bersihkan(); } catch (e) { log('galat', { di: 'bersihkan', pesan: e.message }); } }, 10 * 60e3);
  jam.unref();

  const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'";
  const kepala = (res, extra = {}) => {
    res.setHeader('Content-Security-Policy', CSP);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    if (cfg.cookie.secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
    for (const [k, v] of Object.entries(extra)) res.setHeader(k, v);
  };
  const kirim = (res, status, body, type = 'application/json; charset=utf-8', extra = {}) => {
    kepala(res, { 'Content-Type': type, 'Cache-Control': 'no-store', ...extra });
    res.statusCode = status;
    res.end(body == null ? undefined : (typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body)));
  };
  const cookies = (req) => Object.fromEntries(String(req.headers.cookie || '').split(/;\s*/).filter(Boolean).map((p) => { const i = p.indexOf('='); return [p.slice(0, i), decodeURIComponent(p.slice(i + 1))]; }));
  const cookie = (nama, nilai, { maxAge, path: p = '/' } = {}) => [`${nama}=${nilai}`, `Path=${p}`, 'HttpOnly', 'SameSite=Strict', cfg.cookie.secure && 'Secure', maxAge != null && `Max-Age=${maxAge}`].filter(Boolean).join('; ');
  const ipDari = (req) => (cfg.trustProxy && String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()) || req.socket.remoteAddress || '?';

  const bacaJson = (req) => new Promise((ok, no) => {
    let n = 0; const parts = [];
    req.on('data', (c) => { n += c.length; if (n > 16 * 1024) { no(Object.assign(new Error('terlalu besar'), { status: 413 })); req.destroy(); } else parts.push(c); });
    req.on('end', () => { try { ok(parts.length ? JSON.parse(Buffer.concat(parts).toString('utf8')) : {}); } catch (e) { no(Object.assign(e, { status: 400 })); } });
    req.on('error', no);
  });

  /* Permintaan yang mengubah keadaan wajib dari origin ini (pemeriksaan Origin) dan berupa JSON. */
  const asalSah = (req) => req.headers.origin === cfg.origin && /^application\/json\b/i.test(String(req.headers['content-type'] || ''));

  const halamanMasuk = (next) => B + 'masuk/' + (next ? '?next=' + encodeURIComponent(next) : '');
  const tujuanAman = (v) => typeof v === 'string' && v.startsWith(B) && !v.startsWith('//') && !/[\\\u0000-\u001f]/.test(v) && !v.startsWith(B + 'masuk') ? v : B;

  const sajikan = (res, rel, terlindung) => {
    const file = path.join(cfg.root, rel);
    if (!file.startsWith(cfg.root + path.sep)) return kirim(res, 404, { pesan: 'Tidak ditemukan.' });
    fs.readFile(file, (err, buf) => {
      if (err) return kirim(res, 404, 'Tidak ditemukan.', 'text/plain; charset=utf-8');
      kirim(res, 200, buf, MIME[path.extname(file)] || 'application/octet-stream', terlindung ? { 'Cache-Control': 'no-store', 'Vary': 'Cookie' } : { 'Cache-Control': 'no-cache' });
    });
  };

  const rute = {
    'POST auth/register/start': (b, c) => auth.registerStart(b, c),
    'POST auth/register/verify': (b, c) => auth.registerVerify(b, c),
    'POST auth/register/complete': (b, c) => auth.registerComplete(b, c),
    'POST auth/reset/start': (b, c) => auth.resetStart(b, c),
    'POST auth/reset/verify': (b, c) => auth.resetVerify(b, c),
    'POST auth/reset/complete': (b, c) => auth.resetComplete(b, c),
    'POST auth/challenge/resend': (b, c) => auth.resend(b, c),
    'POST auth/challenge/cancel': (b, c) => auth.cancel(b, c),
    'POST auth/login': (b, c) => auth.login(b, c)
  };

  async function tangani(req, res) {
    const url = new URL(req.url, 'http://x');
    const p = decodeURIComponent(url.pathname);
    if (p === '/' || p === B.slice(0, -1)) { res.statusCode = 302; res.setHeader('Location', B); kepala(res); return res.end(); }
    if (!p.startsWith(B)) return kirim(res, 404, 'Tidak ditemukan.', 'text/plain; charset=utf-8');
    const rel = p.slice(B.length);
    if (rel.split('/').some((s) => s.startsWith('.') || s === '')) { if (rel !== '' && rel !== 'masuk/') return kirim(res, 404, 'Tidak ditemukan.', 'text/plain; charset=utf-8'); }
    const ck = cookies(req);
    const ctx = { ip: ipDari(req), sesiToken: ck[cfg.cookie.session], grant: ck[cfg.cookie.grant] };
    const m = req.method;

    /* ---------- API autentikasi (publik, tetapi wajib origin sendiri) ---------- */
    const r = rute[m + ' ' + rel];
    if (r) {
      if (!asalSah(req)) return kirim(res, 403, { pesan: 'Permintaan ditolak.' });
      let body; try { body = await bacaJson(req); } catch (e) { return kirim(res, e.status || 400, { pesan: 'Permintaan tidak dapat dibaca.' }); }
      if (!body || typeof body !== 'object' || Array.isArray(body)) return kirim(res, 400, { pesan: 'Permintaan tidak dapat dibaca.' });
      const h = await r(body, ctx);
      const set = [];
      if (h.grant) set.push(cookie(cfg.cookie.grant, h.grant, { maxAge: Math.round(cfg.grantTtlMs / 1e3), path: B + 'auth/' }));
      if (h.hapusGrant) set.push(cookie(cfg.cookie.grant, '', { maxAge: 0, path: B + 'auth/' }));
      if (h.sesi) set.push(cookie(cfg.cookie.session, h.sesi, {}));
      if (h.sesi) h.body.tujuan = tujuanAman(body.next);
      const extra = {}; if (set.length) extra['Set-Cookie'] = set; if (h.retryAfter) extra['Retry-After'] = String(h.retryAfter);
      return kirim(res, h.status, h.body, 'application/json; charset=utf-8', extra);
    }

    /* ---------- Halaman masuk dan aset publik ---------- */
    if (m === 'GET' && (rel === 'masuk' || rel === 'masuk/')) {
      if (rel === 'masuk') { res.statusCode = 301; res.setHeader('Location', B + 'masuk/' + url.search); kepala(res); return res.end(); }
      return sajikan(res, 'masuk/index.html', false);
    }
    if (m === 'GET' && PUBLIK.some((x) => x.test(rel))) return sajikan(res, rel, false);

    /* ---------- Semua yang lain: wajib sesi sah ---------- */
    const s = auth.sesi(ctx.sesiToken, { sentuh: rel !== 'auth/session' });
    if (!s) {
      const hapus = ctx.sesiToken ? { 'Set-Cookie': cookie(cfg.cookie.session, '', { maxAge: 0 }) } : {};
      if (rel.startsWith('api/') || rel.startsWith('auth/') || rel.startsWith('app/') || m !== 'GET') return kirim(res, 401, { pesan: 'Sesi tidak ada atau sudah berakhir. Silakan masuk.' }, 'application/json; charset=utf-8', hapus);
      if (rel === '' || rel === 'index.html') { res.statusCode = 303; res.setHeader('Location', halamanMasuk()); kepala(res, { 'Cache-Control': 'no-store', ...hapus }); return res.end(); }
      return kirim(res, 401, 'Silakan masuk.', 'text/plain; charset=utf-8', hapus);
    }
    const perluCsrf = m !== 'GET' && m !== 'HEAD';
    if (perluCsrf) {
      const t = String(req.headers['x-csrf-token'] || '');
      if (!asalSah(req) || t.length !== s.csrf.length || !crypto.timingSafeEqual(Buffer.from(t), Buffer.from(s.csrf))) return kirim(res, 403, { pesan: 'Permintaan ditolak. Muat ulang halaman, lalu coba lagi.' });
    }

    if (m === 'GET' && rel === 'auth/session') {
      return kirim(res, 200, { email: s.email, peran: [...new Set(s.akses.map((a) => a.role))], cakupan: s.akses.map((a) => ({ peran: a.role, kode: a.scope })), csrf: s.csrf, berakhir: new Date(s.berakhir).toISOString(), idleMenit: Math.round(cfg.session.idleMs / 60e3) });
    }
    if (m === 'POST' && rel === 'auth/logout') {
      auth.logout(s);
      return kirim(res, 204, null, 'text/plain', { 'Set-Cookie': cookie(cfg.cookie.session, '', { maxAge: 0 }), 'Clear-Site-Data': '"cache"' });
    }
    if (m === 'GET' && rel === 'app/data.js') {
      try { return kirim(res, 200, data.dataJs(s.akses), MIME['.js']); } catch (e) { log('galat', { di: 'data', pesan: e.message }); return kirim(res, 500, '/* data gagal dimuat */', MIME['.js']); }
    }
    if (m === 'GET' && rel === 'app/narahubung-data.js') {
      try { return kirim(res, 200, data.narahubungJs(), MIME['.js']); } catch (e) { log('galat', { di: 'narahubung', pesan: e.message }); return kirim(res, 500, '/* data gagal dimuat */', MIME['.js']); }
    }
    if (m === 'GET' && rel === 'api/followups/saya') {
      const posisi = data.posisi();
      const rows = db.q('SELECT DISTINCT id_baris FROM followups WHERE user_id = ? AND posisi_data = ?').all(s.userId, posisi);
      return kirim(res, 200, { posisi, id_baris: rows.map((x) => x.id_baris) });
    }
    if (m === 'POST' && rel === 'api/followups') {
      let b; try { b = await bacaJson(req); } catch (e) { return kirim(res, e.status || 400, { pesan: 'Permintaan tidak dapat dibaca.' }); }
      if (b.situs) return kirim(res, 201, { ok: true });
      const baris = data.barisDalamCakupan(s.akses, String(b.id_baris || ''));
      if (!baris || baris.jenis !== 'Telaah Akun') { audit('followup', s.email, 'ditolak-cakupan'); return kirim(res, 403, { pesan: 'Baris ini tidak ada atau di luar cakupan akses Anda.' }); }
      const status = String(b.status || ''), penjelasan = String(b.penjelasan || '').trim();
      if (!STATUS_ISIAN.includes(status)) return kirim(res, 400, { pesan: 'Pilih status tindak lanjut.' });
      if (penjelasan.length < 10) return kirim(res, 400, { pesan: 'Tuliskan penjelasan minimal 10 karakter.' });
      if (penjelasan.length > 3000) return kirim(res, 400, { pesan: 'Penjelasan maksimal 3.000 karakter.' });
      if (auth._rate.hitung('isian:' + s.userId, 3600e3) >= cfg.limit.followupPerHour) return kirim(res, 429, { pesan: 'Terlalu banyak kiriman. Coba lagi dalam satu jam.' }, undefined, { 'Retry-After': '3600' });
      auth._rate.catat('isian:' + s.userId);
      db.q('INSERT INTO followups (user_id, kode_satker, id_baris, posisi_data, status, penjelasan, created_at) VALUES (?,?,?,?,?,?,?)').run(s.userId, baris.kode_satker, baris.id, data.posisi(), status, penjelasan, Date.now());
      audit('followup', s.email, 'tersimpan');
      return kirim(res, 201, { ok: true, pesan: 'Terima kasih, penjelasan sudah diterima Bagian Keuangan.' });
    }
    if (m === 'GET' && (rel === '' || TERLINDUNG.some((x) => x.test(rel)))) return sajikan(res, rel || 'index.html', true);
    return kirim(res, 404, { pesan: 'Tidak ditemukan.' });
  }

  const server = http.createServer((req, res) => {
    tangani(req, res).catch((e) => { log('galat', { di: 'tangani', pesan: e.message }); if (!res.headersSent) kirim(res, 500, { pesan: 'Terjadi kesalahan pada server.' }); else res.end(); });
  });
  server.headersTimeout = 15e3; server.requestTimeout = 30e3;
  server.on('close', () => clearInterval(jam));
  return { server, db, auth, data };
}

module.exports = { buatServer };
