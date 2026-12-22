'use strict';
/* Alur autentikasi Aklapedia: registrasi (email -> OTP -> password), login email+password, lupa password (email -> OTP -> password baru),
   sesi server-side, logout dan pencabutan. Respons start/resend/login gagal sengaja generik agar keberadaan akun tidak terbaca. */
const A = require('./aman');

const PESAN = {
  start: 'Jika alamat ini dapat digunakan, kode verifikasi akan dikirim ke email tersebut. Periksa kotak masuk dan folder spam.',
  kode: 'Kode tidak valid atau sudah kedaluwarsa. Silakan coba lagi atau minta kode baru.',
  login: 'Email atau password salah, atau akun belum aktif.',
  domain: 'Gunakan alamat email kedinasan @pajak.go.id yang valid.',
  batas: 'Terlalu banyak percobaan. Silakan coba lagi nanti.',
  izin: 'Sesi verifikasi sudah berakhir. Silakan ulangi dari awal.'
};

function buat({ db, cfg, kirimEmail, audit }) {
  const now = () => Date.now();
  const q = db.q;

  /* ---- Pembatas laju persisten (tabel rate_events), jendela geser ---- */
  const hitung = (key, windowMs) => q('SELECT COUNT(*) n FROM rate_events WHERE key = ? AND ts > ?').get(key, now() - windowMs).n;
  const catat = (key) => q('INSERT INTO rate_events (key, ts) VALUES (?, ?)').run(key, now());
  const hapusKunci = (key) => q('DELETE FROM rate_events WHERE key = ?').run(key);
  const bersihkan = () => {
    const t = now();
    q('DELETE FROM rate_events WHERE ts < ?').run(t - 24 * 3600e3);
    q('DELETE FROM auth_challenges WHERE expires_at < ?').run(t - 24 * 3600e3);
    q('DELETE FROM auth_grants WHERE expires_at < ?').run(t - 24 * 3600e3);
    q('DELETE FROM sessions WHERE (revoked_at IS NOT NULL OR expires_abs < ? OR last_seen < ?) AND created_at < ?').run(t, t - cfg.session.idleMs, t - 3600e3);
  };

  const otpDigest = (id, kode) => A.hmac(cfg.otpSecret, `${id}:${kode}`);
  const grantDigest = (tok) => A.hmac(cfg.tokenSecret, 'grant:' + tok);
  const sesiDigest = (tok) => A.hmac(cfg.tokenSecret, 'sesi:' + tok);
  const userAktif = (email) => q("SELECT * FROM users WHERE email = ? AND status = 'active'").get(email);
  const userAda = (email) => q('SELECT id, status FROM users WHERE email = ?').get(email);

  /* Batas pembuatan/pengiriman kode. Berlaku sama untuk email terdaftar dan tidak, agar throttling tidak membocorkan status akun. */
  const bolehKirim = (email, ip) => {
    if (hitung('ip-start:' + ip, 3600e3) >= cfg.limit.ipStartPerHour) return false;
    if (hitung('global-start', 3600e3) >= cfg.limit.globalStartPerHour) return false;
    if (hitung('email-kirim:' + email, 3600e3) >= cfg.otp.maxSendPerHour) return false;
    return true;
  };
  const tandaiKirim = (email, ip) => { catat('ip-start:' + ip); catat('global-start'); catat('email-kirim:' + email); };

  /* Membuat challenge. `nyata` = boleh dikirimi kode; jika tidak, challenge tiruan tanpa digest (verifikasi selalu gagal). */
  const challenge = (email, purpose, nyata) => {
    const id = A.token(18), t = now();
    let kode = null;
    if (nyata) kode = A.kodeOtp();
    q('INSERT INTO auth_challenges (id, email, purpose, code_digest, expires_at, attempts, resend_after, created_at) VALUES (?,?,?,?,?,0,?,?)')
      .run(id, email, purpose, kode ? otpDigest(id, kode) : null, t + cfg.otp.ttlMs, t + cfg.otp.resendMs, t);
    if (kode) setImmediate(() => kirimEmail(purpose, email, { kode, menit: Math.round(cfg.otp.ttlMs / 60e3) }));
    return id;
  };
  const jawabStart = (id, email) => ({
    status: 202, body: { pesan: PESAN.start, challengeId: id, email: A.samarkan(email), berlakuMenit: Math.round(cfg.otp.ttlMs / 60e3), kirimUlangDetik: Math.round(cfg.otp.resendMs / 1e3) }
  });

  const mulai = (purpose) => ({ email }, ctx) => {
    const e = A.emailKanonis(email, cfg.domain);
    if (!e) return { status: 400, body: { pesan: PESAN.domain } };
    if (!bolehKirim(e, ctx.ip)) { audit(purpose + '.start', null, 'dibatasi'); return { status: 429, body: { pesan: PESAN.batas }, retryAfter: 600 }; }
    tandaiKirim(e, ctx.ip);
    const ada = userAda(e);
    // Registrasi: kirim kode hanya bila belum ada akun. Reset: hanya untuk akun aktif. Selain itu challenge tiruan.
    const nyata = purpose === 'register' ? !ada : !!(ada && ada.status === 'active');
    const id = challenge(e, purpose, nyata);
    audit(purpose + '.start', null, nyata ? 'kode-dibuat' : 'tiruan');
    return jawabStart(id, e);
  };

  const verifikasi = (purpose) => ({ challengeId, code }) => {
    const kode = String(code || '').replace(/\s/g, '');
    const c = typeof challengeId === 'string' ? q('SELECT * FROM auth_challenges WHERE id = ?').get(challengeId) : null;
    const t = now();
    const gagal = () => ({ status: 400, body: { pesan: PESAN.kode } });
    if (!c || c.purpose !== purpose || c.consumed_at || c.expires_at < t || c.attempts >= cfg.otp.maxAttempts) return gagal();
    q('UPDATE auth_challenges SET attempts = attempts + 1 WHERE id = ?').run(c.id);
    if (!/^\d{6}$/.test(kode) || !c.code_digest || !A.samaHex(otpDigest(c.id, kode), c.code_digest)) { audit(purpose + '.verify', null, 'gagal'); return gagal(); }
    // Konsumsi atomik: hanya satu permintaan yang bisa mengubah consumed_at dari NULL.
    const r = q('UPDATE auth_challenges SET consumed_at = ? WHERE id = ? AND consumed_at IS NULL').run(t, c.id);
    if (r.changes !== 1) return gagal();
    const tok = A.token(32);
    q('INSERT INTO auth_grants (digest, challenge_id, email, purpose, expires_at) VALUES (?,?,?,?,?)').run(grantDigest(tok), c.id, c.email, purpose, t + cfg.grantTtlMs);
    audit(purpose + '.verify', null, 'berhasil');
    return { status: 200, body: { pesan: 'Email terverifikasi. Silakan buat password.', lanjut: purpose === 'register' ? 'buat-password' : 'password-baru' }, grant: tok };
  };

  const ambilGrant = (tok, purpose) => {
    if (typeof tok !== 'string' || !tok) return null;
    const g = q('SELECT * FROM auth_grants WHERE digest = ?').get(grantDigest(tok));
    if (!g || g.purpose !== purpose || g.consumed_at || g.expires_at < now()) return null;
    return g;
  };

  const selesaiRegistrasi = async ({ password, konfirmasi }, ctx) => {
    const g = ambilGrant(ctx.grant, 'register');
    if (!g) return { status: 400, body: { pesan: PESAN.izin }, hapusGrant: true };
    if (password !== konfirmasi) return { status: 400, body: { pesan: 'Konfirmasi password tidak sama.' } };
    const salah = A.periksaPassword(password, g.email, cfg.password);
    if (salah) return { status: 400, body: { pesan: salah } };
    const hash = await A.hashPassword(password);
    // Periksa ulang setelah hashing (await): grant belum terpakai, belum kedaluwarsa, akun belum ada. Lalu tulis atomik.
    const hasil = db.tx(() => {
      const t = now();
      const r = q('UPDATE auth_grants SET consumed_at = ? WHERE digest = ? AND consumed_at IS NULL AND expires_at >= ?').run(t, grantDigest(ctx.grant), t);
      if (r.changes !== 1) return 'izin';
      if (userAda(g.email)) return 'ada';
      q('INSERT INTO users (email, password_hash, status, verified_at, created_at, updated_at, password_changed_at) VALUES (?,?,?,?,?,?,?)').run(g.email, hash, 'active', t, t, t, t);
      return 'ok';
    });
    if (hasil === 'izin') return { status: 400, body: { pesan: PESAN.izin }, hapusGrant: true };
    if (hasil === 'ada') return { status: 409, body: { pesan: 'Akun tidak dapat dibuat. Jika Anda sudah terdaftar, silakan masuk atau gunakan Lupa password.' }, hapusGrant: true };
    audit('register.complete', g.email, 'akun-aktif');
    return { status: 201, body: { pesan: 'Akun aktif. Silakan masuk dengan email dan password Anda.' }, hapusGrant: true };
  };

  const selesaiReset = async ({ password, konfirmasi }, ctx) => {
    const g = ambilGrant(ctx.grant, 'reset');
    if (!g) return { status: 400, body: { pesan: PESAN.izin }, hapusGrant: true };
    if (password !== konfirmasi) return { status: 400, body: { pesan: 'Konfirmasi password tidak sama.' } };
    const salah = A.periksaPassword(password, g.email, cfg.password);
    if (salah) return { status: 400, body: { pesan: salah } };
    const hash = await A.hashPassword(password);
    const hasil = db.tx(() => {
      const t = now();
      const r = q('UPDATE auth_grants SET consumed_at = ? WHERE digest = ? AND consumed_at IS NULL AND expires_at >= ?').run(t, grantDigest(ctx.grant), t);
      if (r.changes !== 1) return 'izin';
      const u = userAktif(g.email);
      if (!u) return 'izin';
      q('UPDATE users SET password_hash = ?, updated_at = ?, password_changed_at = ? WHERE id = ?').run(hash, t, t, u.id);
      q('UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL').run(t, u.id);
      q('UPDATE auth_grants SET consumed_at = ? WHERE email = ? AND purpose = ? AND consumed_at IS NULL').run(t, g.email, 'reset');
      q("UPDATE auth_challenges SET consumed_at = ? WHERE email = ? AND purpose = 'reset' AND consumed_at IS NULL").run(t, g.email);
      hapusKunci('gagal-email:' + g.email);
      return 'ok';
    });
    if (hasil !== 'ok') return { status: 400, body: { pesan: PESAN.izin }, hapusGrant: true };
    audit('reset.complete', g.email, 'password-diganti, sesi-dicabut');
    if (cfg.mail.notifyPasswordChange) setImmediate(() => kirimEmail('password-berubah', g.email, {}));
    return { status: 204, hapusGrant: true };
  };

  const kirimUlang = ({ challengeId }, ctx) => {
    const c = typeof challengeId === 'string' ? q('SELECT * FROM auth_challenges WHERE id = ?').get(challengeId) : null;
    const t = now();
    if (!c || c.consumed_at) return { status: 202, body: { pesan: PESAN.start, kirimUlangDetik: Math.round(cfg.otp.resendMs / 1e3) } };
    if (c.resend_after > t) { const s = Math.ceil((c.resend_after - t) / 1e3); return { status: 429, body: { pesan: `Tunggu ${s} detik sebelum meminta kode baru.`, tungguDetik: s }, retryAfter: s }; }
    if (!bolehKirim(c.email, ctx.ip)) return { status: 429, body: { pesan: PESAN.batas }, retryAfter: 600 };
    tandaiKirim(c.email, ctx.ip);
    let kode = null;
    if (c.code_digest) kode = A.kodeOtp();
    // Kode lama tidak berlaku lagi: digest diganti, percobaan dan masa berlaku diulang.
    q('UPDATE auth_challenges SET code_digest = ?, attempts = 0, expires_at = ?, resend_after = ? WHERE id = ?').run(kode ? otpDigest(c.id, kode) : null, t + cfg.otp.ttlMs, t + cfg.otp.resendMs, c.id);
    if (kode) setImmediate(() => kirimEmail(c.purpose, c.email, { kode, menit: Math.round(cfg.otp.ttlMs / 60e3) }));
    audit(c.purpose + '.resend', null, kode ? 'kode-baru' : 'tiruan');
    return { status: 202, body: { pesan: PESAN.start, kirimUlangDetik: Math.round(cfg.otp.resendMs / 1e3) } };
  };

  const batalkan = ({ challengeId }) => {
    if (typeof challengeId === 'string') q('UPDATE auth_challenges SET consumed_at = ? WHERE id = ? AND consumed_at IS NULL').run(now(), challengeId);
    return { status: 204 };
  };

  /* ---- Login ---- */
  const login = async ({ email, password }, ctx) => {
    const e = A.emailKanonis(email, cfg.domain);
    const kunci = e || 'tidak-valid';
    const pasangan = 'gagal-pasangan:' + ctx.ip + ':' + kunci, perEmail = 'gagal-email:' + kunci, perIp = 'gagal-ip:' + ctx.ip;
    const w = cfg.limit.loginCooldownMs;
    if (hitung(pasangan, w) >= cfg.limit.loginFailPair || hitung(perEmail, w) >= cfg.limit.loginFailEmail || hitung(perIp, w) >= cfg.limit.loginFailIp) {
      audit('login', null, 'dibatasi');
      return { status: 429, body: { pesan: PESAN.batas }, retryAfter: Math.round(w / 1e3) };
    }
    const u = e ? userAktif(e) : null;
    const pw = typeof password === 'string' ? password : '';
    const ok = u && pw.length <= 1024 ? await A.cocokPassword(pw, u.password_hash) : (await A.cocokPassword(pw.slice(0, 1024), await A.hashTiruan()), false);
    if (!ok) { catat(pasangan); catat(perEmail); catat(perIp); audit('login', null, 'gagal'); return { status: 401, body: { pesan: PESAN.login } }; }
    // Rotasi sesi: sesi lama di peramban ini dicabut, sesi baru dibuat dengan token acak baru.
    if (ctx.sesiToken) q('UPDATE sessions SET revoked_at = ? WHERE digest = ?').run(now(), sesiDigest(ctx.sesiToken));
    hapusKunci(pasangan);
    const tok = A.token(32), t = now();
    q('INSERT INTO sessions (digest, user_id, csrf, created_at, last_seen, expires_abs) VALUES (?,?,?,?,?,?)').run(sesiDigest(tok), u.id, A.token(24), t, t, t + cfg.session.absMs);
    audit('login', u.email, 'berhasil');
    return { status: 200, body: { pesan: 'Berhasil masuk.' }, sesi: tok };
  };

  /* Sesi sah: belum dicabut, belum lewat batas absolut, belum menganggur melewati batas idle, akun masih aktif. */
  const sesi = (tok, { sentuh = true } = {}) => {
    if (typeof tok !== 'string' || !tok) return null;
    const d = sesiDigest(tok);
    const s = q('SELECT s.*, u.email, u.status FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.digest = ?').get(d);
    const t = now();
    if (!s || s.revoked_at || s.expires_abs < t || s.last_seen + cfg.session.idleMs < t || s.status !== 'active') return null;
    if (sentuh && t - s.last_seen > 30e3) q('UPDATE sessions SET last_seen = ? WHERE digest = ?').run(t, d);
    const akses = q("SELECT role, scope FROM access_assignments WHERE user_id = ? AND status = 'active'").all(s.user_id);
    return { digest: d, userId: s.user_id, email: s.email, csrf: s.csrf, akses, berakhir: Math.min(s.expires_abs, (sentuh ? t : s.last_seen) + cfg.session.idleMs) };
  };
  const logout = (s) => { q('UPDATE sessions SET revoked_at = ? WHERE digest = ?').run(now(), s.digest); audit('logout', s.email, 'sesi-dicabut'); return { status: 204 }; };

  return {
    PESAN, bersihkan, sesi, login, logout,
    registerStart: mulai('register'), registerVerify: verifikasi('register'), registerComplete: selesaiRegistrasi,
    resetStart: mulai('reset'), resetVerify: verifikasi('reset'), resetComplete: selesaiReset,
    resend: kirimUlang, cancel: batalkan,
    _rate: { hitung, catat }
  };
}

module.exports = { buat, PESAN };
