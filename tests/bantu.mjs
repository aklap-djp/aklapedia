// Pembantu uji tampilan: server statis lokal yang melayani repositori di jalur /aklapedia/ (sama dengan GitHub Pages),
// basis data uji PGlite (migration + RLS sungguhan), dan klien Supabase tiruan yang disuntikkan ke jsdom.
// Tidak ada permintaan ke internet. config.js dan pustaka supabase-js diganti versi uji.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM, VirtualConsole, ResourceLoader } from 'jsdom';

// Uji tidak memuat sumber dari internet (mis. pemutar YouTube yang skripnya tidak jalan di jsdom); hanya server uji lokal.
class PemuatLokal extends ResourceLoader {
  fetch(url, opsi) { return /^http:\/\/127\.0\.0\.1[:/]/.test(url) ? super.fetch(url, opsi) : null; }
}
const pemuat = new PemuatLokal();
import { siapkan } from '../supabase/test/db.mjs';
import { buatPalsu } from './supabase-palsu.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const BASE = '/aklapedia/';
export const PW = 'kuda lari kencang di sawah hijau';
const TIPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const CONFIG_UJI = `window.AKLAP_CONFIG = { supabaseUrl: 'https://ujiaklapedia.supabase.co', supabaseKey: 'sb_publishable_uji', siteUrl: 'http://127.0.0.1/aklapedia/', domain: 'pajak.go.id', idleMenit: 30, sesiMaksJam: 12, otpMenit: 10, kirimUlangDetik: 60, passwordMin: 8 };`;

export async function mulai(opsi = {}) {
  const S = await siapkan(opsi);
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    if (!u.pathname.startsWith(BASE)) { res.writeHead(404); return res.end(); }
    let rel = decodeURIComponent(u.pathname.slice(BASE.length));
    if (rel === '' || rel.endsWith('/')) rel += 'index.html';
    if (rel === 'assets/js/config.js') { res.writeHead(200, { 'Content-Type': 'text/javascript' }); return res.end(CONFIG_UJI); }
    if (/^assets\/vendor\/supabase-js-[\d.]+\.js$/.test(rel)) { res.writeHead(200, { 'Content-Type': 'text/javascript' }); return res.end('/* diganti klien tiruan */'); }
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TIPE[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const B = `http://127.0.0.1:${server.address().port}${BASE}`;
  const jendela = [];
  const jeda = (ms = 300) => new Promise((r) => setTimeout(r, ms));

  /* Membuka halaman dengan klien tiruan. palsu bisa dipakai ulang antarhalaman (sesi ikut terbawa, seperti sessionStorage satu tab). */
  async function buka(alamat, palsu = buatPalsu(S)) {
    const galat = [], pindah = [];
    const vc = new VirtualConsole();
    vc.on('jsdomError', (e) => { if (!/navigation|Not implemented: (window\.scrollTo|HTMLDialogElement)/.test(e.message)) galat.push(e.message.slice(0, 300)); });
    vc.on('error', (...a) => galat.push(a.join(' ').slice(0, 300)));
    const dom = await JSDOM.fromURL(B + alamat, {
      resources: pemuat, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
      beforeParse(w) {
        w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
        w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
        w.supabase = { createClient: () => palsu.klien };
        w.akArahkan = (u) => pindah.push(String(u));
        w.fetch = async () => { throw new Error('fetch ke luar diblokir dalam uji'); };
      }
    });
    jendela.push(dom.window);
    await new Promise((ok) => { if (dom.window.document.readyState === 'complete') ok(); else dom.window.addEventListener('load', ok); });
    // Tunggu sampai penjaga selesai: isi portal dibuka, galat tampil, atau diarahkan ke halaman masuk.
    const d = dom.window.document;
    for (let i = 0; i < 150; i++) {
      const g = d.getElementById('ak-galat');
      if (pindah.length || !d.documentElement.classList.contains('ak-memuat') || (g && !g.hidden)) break;
      await jeda(100);
    }
    await jeda(300);
    return { dom, w: dom.window, d: dom.window.document, galat, pindah, palsu };
  }

  /* Akun aktif lengkap dengan peran, langsung di basis data (meniru pendaftaran yang sudah selesai). */
  async function akun(email, peran = [], pw = PW) {
    const p = buatPalsu(S);
    await p.klien.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    await p.klien.auth.verifyOtp({ email, token: p.st.kotak.at(-1).kode, type: 'email' });
    await p.klien.auth.updateUser({ password: pw });
    await p.klien.auth.signOut({ scope: 'global' });
    const id = (await S.db.query('select id from auth.users where email = $1', [email])).rows[0].id;
    for (const [role, t, k] of peran) await S.beri(id, role, t || null, k || null);
    await p.klien.auth.signInWithPassword({ email, password: pw });
    return { id, palsu: p };
  }
  const tutup = async () => { jendela.forEach((w) => w.close()); await new Promise((ok) => { server.close(ok); server.closeAllConnections(); }); await S.db.close(); };
  return { S, B, buka, akun, jeda, tutup, buatPalsu: () => buatPalsu(S) };
}
