'use strict';
/* Konfigurasi server dari variabel lingkungan. Contoh lengkap ada di .env.example; rahasia tidak pernah ditulis di repositori. */
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..', '..');
const env = process.env;
const bool = (v, d) => (v == null || v === '' ? d : /^(1|true|ya|yes)$/i.test(v));
const int = (v, d) => (v == null || v === '' ? d : Number.parseInt(v, 10));

function muat(over = {}) {
  const e = { ...env, ...over };
  const mode = e.AKLAP_ENV || 'development';
  const dev = mode !== 'production';
  let base = e.AKLAP_BASE_PATH || '/telaah-myintress/';
  if (!base.startsWith('/')) base = '/' + base;
  if (!base.endsWith('/')) base += '/';
  const port = int(e.AKLAP_PORT, 8080);
  const origin = (e.AKLAP_ORIGIN || `http://localhost:${port}`).replace(/\/+$/, '');
  let otpSecret = e.AKLAP_OTP_SECRET || '';
  let tokenSecret = e.AKLAP_TOKEN_SECRET || '';
  const kurang = [];
  if (otpSecret.length < 32) { if (dev) otpSecret = crypto.randomBytes(32).toString('hex'); else kurang.push('AKLAP_OTP_SECRET (minimal 32 karakter)'); }
  if (tokenSecret.length < 32) { if (dev) tokenSecret = crypto.randomBytes(32).toString('hex'); else kurang.push('AKLAP_TOKEN_SECRET (minimal 32 karakter)'); }
  const transport = e.AKLAP_MAIL_TRANSPORT || (dev ? 'file' : 'smtp');
  if (!dev && transport === 'file') kurang.push('AKLAP_MAIL_TRANSPORT=smtp (transport file hanya untuk pengembangan)');
  if (!dev && !origin.startsWith('https://')) kurang.push('AKLAP_ORIGIN harus https:// di produksi');
  const cookieSecure = bool(e.AKLAP_COOKIE_SECURE, !dev);
  const c = {
    mode, dev, root: ROOT, base, port,
    host: e.AKLAP_HOST || '127.0.0.1',
    origin,
    trustProxy: bool(e.AKLAP_TRUST_PROXY, false),
    domain: (e.AKLAP_ALLOWED_DOMAIN || 'pajak.go.id').toLowerCase(),
    db: path.resolve(ROOT, e.AKLAP_DB || 'server/var/aklapedia.db'),
    dataDir: path.resolve(ROOT, e.AKLAP_DATA_DIR || 'data/sintetis'),
    otpSecret, tokenSecret,
    otp: { ttlMs: int(e.AKLAP_OTP_TTL_MENIT, 10) * 60e3, maxAttempts: int(e.AKLAP_OTP_MAKS_COBA, 5), resendMs: int(e.AKLAP_OTP_JEDA_DETIK, 60) * 1e3, maxSendPerHour: int(e.AKLAP_OTP_MAKS_KIRIM_JAM, 5) },
    grantTtlMs: int(e.AKLAP_GRANT_TTL_MENIT, 10) * 60e3,
    session: { idleMs: int(e.AKLAP_SESI_IDLE_MENIT, 30) * 60e3, absMs: int(e.AKLAP_SESI_MAKS_JAM, 12) * 3600e3 },
    password: { min: int(e.AKLAP_PASSWORD_MIN, 15), max: int(e.AKLAP_PASSWORD_MAKS, 128) },
    limit: {
      ipStartPerHour: int(e.AKLAP_BATAS_IP_JAM, 60),
      globalStartPerHour: int(e.AKLAP_BATAS_GLOBAL_JAM, 2000),
      loginFailPair: int(e.AKLAP_BATAS_GAGAL_LOGIN, 5),
      loginFailEmail: int(e.AKLAP_BATAS_GAGAL_EMAIL, 25),
      loginFailIp: int(e.AKLAP_BATAS_GAGAL_IP, 100),
      loginCooldownMs: int(e.AKLAP_JEDA_LOGIN_MENIT, 15) * 60e3,
      followupPerHour: int(e.AKLAP_BATAS_ISIAN_JAM, 40)
    },
    cookie: {
      secure: cookieSecure,
      session: cookieSecure ? '__Host-aklap_sesi' : 'aklap_sesi',
      grant: cookieSecure ? '__Secure-aklap_izin' : 'aklap_izin'
    },
    mail: {
      transport,
      outbox: path.resolve(ROOT, e.AKLAP_MAIL_OUTBOX || 'server/var/outbox'),
      from: e.MAIL_FROM || (dev ? 'Aklapedia (pengembangan) <no-reply@aklapedia.invalid>' : ''),
      replyTo: e.MAIL_REPLY_TO || '',
      smtp: {
        host: e.SMTP_HOST || '', port: int(e.SMTP_PORT, 587), secure: bool(e.SMTP_SECURE, false),
        user: e.SMTP_USER || '', pass: e.SMTP_PASS || '', requireTLS: bool(e.SMTP_REQUIRE_TLS, true)
      },
      notifyPasswordChange: bool(e.AKLAP_EMAIL_NOTIFIKASI_PASSWORD, true)
    }
  };
  if (transport === 'smtp') {
    if (!c.mail.smtp.host) kurang.push('SMTP_HOST');
    if (!c.mail.from) kurang.push('MAIL_FROM');
  }
  if (kurang.length) {
    const err = new Error('Konfigurasi belum lengkap: ' + kurang.join(', '));
    err.kode = 'KONFIG';
    throw err;
  }
  return c;
}

module.exports = { muat, ROOT };
