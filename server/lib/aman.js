'use strict';
/* Primitif keamanan: token acak, digest, OTP ber-HMAC, hash password scrypt, validasi email dan password. */
const crypto = require('node:crypto');
const { promisify } = require('node:util');
const scrypt = promisify(crypto.scrypt);

const token = (n = 32) => crypto.randomBytes(n).toString('base64url');
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const hmac = (key, s) => crypto.createHmac('sha256', key).update(s).digest('hex');
const samaHex = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
};
const kodeOtp = () => String(crypto.randomInt(0, 1e6)).padStart(6, '0');

/* scrypt (RFC 7914), parameter OWASP: N=2^17, r=8, p=1, 128 MiB per hash. Salt 16 byte acak. */
const SCRYPT = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };
async function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const h = await scrypt(pw.normalize('NFC'), salt, 32, SCRYPT);
  return ['scrypt', SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString('base64url'), h.toString('base64url')].join('$');
}
async function cocokPassword(pw, stored) {
  const p = String(stored || '').split('$');
  if (p.length !== 6 || p[0] !== 'scrypt') return false;
  const [N, r, pp] = p.slice(1, 4).map(Number);
  const h = await scrypt(pw.normalize('NFC'), Buffer.from(p[4], 'base64url'), 32, { N, r, p: pp, maxmem: SCRYPT.maxmem });
  const want = Buffer.from(p[5], 'base64url');
  return want.length === h.length && crypto.timingSafeEqual(h, want);
}
/* Hash tiruan agar waktu respons login sama untuk email terdaftar dan tidak. */
let tiruan = null;
async function hashTiruan() { if (!tiruan) tiruan = await hashPassword(token(24)); return tiruan; }

/* Email: buang spasi di tepi, huruf kecil, sintaks dot-atom, domain harus persis sama (bukan akhiran). */
const LOKAL = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/;
function emailKanonis(v, domain) {
  if (typeof v !== 'string') return null;
  const s = v.trim();
  if (s.length > 254 || /[\s\u0000-\u001f\u007f]/.test(s)) return null;
  const at = s.lastIndexOf('@');
  if (at < 1 || s.indexOf('@') !== at) return null;
  const lokal = s.slice(0, at), dom = s.slice(at + 1).toLowerCase();
  if (lokal.length > 64 || !LOKAL.test(lokal)) return null;
  if (dom !== domain) return null;
  return lokal.toLowerCase() + '@' + dom;
}
const samarkan = (email) => {
  const [l, d] = email.split('@');
  return (l.length <= 2 ? l[0] + '*' : l.slice(0, 2) + '*'.repeat(Math.min(6, l.length - 2))) + '@' + d;
};

/* Password: panjang saja yang diwajibkan (tanpa aturan komposisi), tolak yang umum atau mudah ditebak. */
const UMUM = new Set(require('./password-umum.json'));
function periksaPassword(pw, email, cfg) {
  if (typeof pw !== 'string') return 'Password wajib diisi.';
  const n = [...pw.normalize('NFC')].length;
  if (n < cfg.min) return `Password minimal ${cfg.min} karakter. Frasa beberapa kata mudah diingat dan aman.`;
  if (n > cfg.max) return `Password maksimal ${cfg.max} karakter.`;
  const kecil = pw.normalize('NFC').toLowerCase();
  const lokal = email ? email.split('@')[0] : '';
  if (UMUM.has(kecil) || UMUM.has(kecil.replace(/[^a-z0-9]/g, ''))) return 'Password ini terlalu umum. Pilih yang lain.';
  if (/^(.)\1+$/u.test(kecil) || /^(.{1,3})\1+$/u.test(kecil)) return 'Password ini terlalu mudah ditebak. Pilih yang lain.';
  if (lokal && lokal.length >= 4 && kecil.includes(lokal)) return 'Password tidak boleh memuat alamat email Anda.';
  if (/(aklapedia|pajak|djp|password|kemenkeu)\W*\d*$/.test(kecil) && n < 20) return 'Password ini mudah ditebak. Tambahkan kata lain.';
  if (/^(0123456789|1234567890|qwertyuiop|asdfghjkl)/.test(kecil)) return 'Password ini terlalu mudah ditebak. Pilih yang lain.';
  return '';
}

module.exports = { token, sha256, hmac, samaHex, kodeOtp, hashPassword, cocokPassword, hashTiruan, emailKanonis, samarkan, periksaPassword };
