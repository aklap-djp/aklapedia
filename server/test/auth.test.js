'use strict';
/* Uji integrasi autentikasi (QA-AUTENTIKASI L01–L21) terhadap server sungguhan dengan mail sandbox. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { mulai } = require('./bantu');

let T;
test.before(async () => { T = await mulai(); });
test.after(async () => { await T.tutup(); });
const E = (n) => `pegawai.${n}@pajak.go.id`;

test('L01 tanpa sesi: portal, data, dan API ditolak di server', async () => {
  const r = await T.req('');
  assert.equal(r.status, 303); assert.match(r.headers.get('location'), /\/telaah-myintress\/masuk\/$/);
  for (const p of ['index.html', 'app/data.js', 'app/narahubung-data.js', 'assets/js/dashboard.js', 'assets/js/kamus-data.js', 'assets/js/regulasi-data.js', 'assets/js/jurnal-data.js', 'assets/css/portal.css', 'api/followups/saya', 'auth/session']) {
    const x = await T.req(p); assert.ok([401, 303].includes(x.status), p + ' -> ' + x.status); assert.doesNotMatch(x.teks, /MI_DATA|rekap|AK_LO/, p);
  }
  const x = await T.req('api/followups', { method: 'POST', body: { id_baris: 'r1' } }); assert.equal(x.status, 401);
  for (const p of ['server/app.js', 'data/sintetis/mi-data.json', '.env', '.git/config', 'package.json', 'apps-script/Code.gs', 'docs/BACKEND.md', '../etc/passwd', 'assets/../server/app.js']) {
    const y = await T.req(p); assert.ok([401, 404].includes(y.status), p + ' -> ' + y.status); assert.doesNotMatch(y.teks, /require\(|rekap|\[core\]/);
  }
  const m = await T.req('masuk/'); assert.equal(m.status, 200); assert.match(m.teks, /Masuk/);
  assert.match(m.headers.get('content-security-policy'), /script-src 'self'/);
});

test('L02 + L04 registrasi: OTP ke alamat tepat; grant bukan sesi; akun belum aktif sebelum password', async () => {
  const j = T.jar();
  const s = await T.req('auth/register/start', { method: 'POST', body: { email: '  Pegawai.Dua@PAJAK.GO.ID ' }, j });
  assert.equal(s.status, 202); assert.equal(s.data.email, 'pe******@pajak.go.id'); assert.ok(!('code' in s.data));
  const code = await T.kodeTerakhir(E('dua'));
  assert.match(code, /^\d{6}$/);
  assert.equal((await T.masuk(E('dua'))).r.status, 401, 'belum aktif');
  const v = await T.req('auth/register/verify', { method: 'POST', body: { challengeId: s.data.challengeId, code }, j });
  assert.equal(v.status, 200);
  assert.ok([...j.c.keys()].some((k) => k.includes('izin')), 'grant dalam cookie');
  assert.equal((await T.req('auth/session', { j })).status, 401, 'grant tidak membuka sesi');
  assert.equal((await T.req('app/data.js', { j })).status, 401);
  assert.equal(T.app.db.q('SELECT COUNT(*) n FROM users WHERE email = ?').get(E('dua')).n, 0);
});

test('L03 domain tidak sah ditolak backend', async () => {
  for (const e of ['a@gmail.com', 'a@sub.pajak.go.id', 'a@pajak.go.id.evil.example', 'a@evilpajak.go.id', 'a@@pajak.go.id', 'a b@pajak.go.id', '@pajak.go.id', 'a@paj\nak.go.id', 'a\u0000@pajak.go.id', 'a.@pajak.go.id', 'a@pajak.go.id@pajak.go.id', 'x'.repeat(65) + '@pajak.go.id', 12345, null]) {
    const r = await T.req('auth/register/start', { method: 'POST', body: { email: e } });
    assert.equal(r.status, 400, String(e));
    const z = await T.req('auth/reset/start', { method: 'POST', body: { email: e } });
    assert.equal(z.status, 400, String(e));
  }
  assert.equal(T.outbox().filter((m) => !m.to.endsWith('@pajak.go.id')).length, 0);
});

test('L05 OTP salah, kedaluwarsa, replay, dan batas percobaan', async () => {
  const j = T.jar();
  const s = await T.req('auth/register/start', { method: 'POST', body: { email: E('lima') }, j });
  const code = await T.kodeTerakhir(E('lima'));
  const salah = String((Number(code) + 1) % 1e6).padStart(6, '0');
  const r = await T.req('auth/register/verify', { method: 'POST', body: { challengeId: s.data.challengeId, code: salah }, j });
  assert.equal(r.status, 400); assert.equal(r.data.pesan, 'Kode tidak valid atau sudah kedaluwarsa. Silakan coba lagi atau minta kode baru.');
  const ok = await T.req('auth/register/verify', { method: 'POST', body: { challengeId: s.data.challengeId, code }, j });
  assert.equal(ok.status, 200);
  const ulang = await T.req('auth/register/verify', { method: 'POST', body: { challengeId: s.data.challengeId, code } });
  assert.equal(ulang.status, 400, 'replay ditolak');
  // Batas 5 percobaan: kode benar pun ditolak setelahnya.
  const s2 = await T.req('auth/register/start', { method: 'POST', body: { email: E('enam') } });
  const c2 = await T.kodeTerakhir(E('enam'));
  for (let i = 0; i < 5; i++) await T.req('auth/register/verify', { method: 'POST', body: { challengeId: s2.data.challengeId, code: '000000' === c2 ? '111111' : '000000' } });
  assert.equal((await T.req('auth/register/verify', { method: 'POST', body: { challengeId: s2.data.challengeId, code: c2 } })).status, 400);
  // Kedaluwarsa
  const s3 = await T.req('auth/register/start', { method: 'POST', body: { email: E('tujuh') } });
  const c3 = await T.kodeTerakhir(E('tujuh'));
  T.app.db.q('UPDATE auth_challenges SET expires_at = ? WHERE id = ?').run(Date.now() - 1, s3.data.challengeId);
  assert.equal((await T.req('auth/register/verify', { method: 'POST', body: { challengeId: s3.data.challengeId, code: c3 } })).status, 400);
  // OTP tidak disimpan polos
  for (const row of T.app.db.q('SELECT code_digest FROM auth_challenges').all()) assert.ok(!row.code_digest || /^[0-9a-f]{64}$/.test(row.code_digest));
});

test('L06 kirim ulang: jeda, kode lama tidak berlaku, race verifikasi hanya satu yang menang', async () => {
  const s = await T.req('auth/register/start', { method: 'POST', body: { email: E('delapan') } });
  const lama = await T.kodeTerakhir(E('delapan'));
  const cepat = await T.req('auth/challenge/resend', { method: 'POST', body: { challengeId: s.data.challengeId } });
  assert.equal(cepat.status, 429); assert.ok(cepat.headers.get('retry-after'));
  T.app.db.q('UPDATE auth_challenges SET resend_after = 0 WHERE id = ?').run(s.data.challengeId);
  assert.equal((await T.req('auth/challenge/resend', { method: 'POST', body: { challengeId: s.data.challengeId } })).status, 202);
  const baru = await T.kodeTerakhir(E('delapan'));
  if (baru !== lama) assert.equal((await T.req('auth/register/verify', { method: 'POST', body: { challengeId: s.data.challengeId, code: lama } })).status, 400, 'kode lama batal');
  const hasil = await Promise.all([1, 2, 3, 4].map(() => T.req('auth/register/verify', { method: 'POST', body: { challengeId: s.data.challengeId, code: baru } })));
  assert.equal(hasil.filter((h) => h.status === 200).length, 1);
  // Batas kirim per email per jam (5)
  const e = E('sembilan'); let s9;
  for (let i = 0; i < 5; i++) s9 = await T.req('auth/register/start', { method: 'POST', body: { email: e } });
  assert.equal(s9.status, 202);
  assert.equal((await T.req('auth/register/start', { method: 'POST', body: { email: e } })).status, 429);
});

test('L07 buat password: aturan, konfirmasi, akun aktif tepat sekali, hash aman', async () => {
  const j = T.jar(); const e = E('pw');
  const s = await T.req('auth/register/start', { method: 'POST', body: { email: e }, j });
  await T.req('auth/register/verify', { method: 'POST', body: { challengeId: s.data.challengeId, code: await T.kodeTerakhir(e) }, j });
  const c = (password, konfirmasi = password) => T.req('auth/register/complete', { method: 'POST', body: { password, konfirmasi }, j });
  assert.equal((await c('pendek sekali')).status, 400);
  assert.equal((await c('kuda lari kencang di sawah', 'beda')).status, 400);
  assert.equal((await c('passwordpassword')).status, 400);
  assert.equal((await c('aaaaaaaaaaaaaaaaaaaa')).status, 400);
  assert.equal((await c('x'.repeat(129))).status, 400);
  const pw = 'Kopi Tubruk ☕ di Teras Rumah 2026  ';
  const g = j.header();
  const [a, b] = await Promise.all([c(pw), T.req('auth/register/complete', { method: 'POST', body: { password: pw, konfirmasi: pw }, headers: { Cookie: g } })]);
  assert.deepEqual([a.status, b.status].sort(), [201, 400]);
  assert.equal(T.app.db.q('SELECT COUNT(*) n FROM users WHERE email = ?').get(e).n, 1);
  const h = T.app.db.q('SELECT password_hash FROM users WHERE email = ?').get(e).password_hash;
  assert.match(h, /^scrypt\$131072\$8\$1\$/); assert.ok(!h.includes(pw));
  assert.equal((await T.masuk(e, pw)).r.status, 200, 'Unicode dan spasi tidak dipotong');
  assert.equal((await T.masuk(e, pw.trim())).r.status, 401, 'tanpa trim diam-diam');
});

test('L08 registrasi ulang akun aktif: respons sama, tanpa email, akun tidak berubah', async () => {
  const e = E('l08'); await T.daftar(e);
  const sebelum = T.app.db.q('SELECT password_hash FROM users WHERE email = ?').get(e).password_hash;
  const n = T.outbox().length;
  const r = await T.req('auth/register/start', { method: 'POST', body: { email: e } });
  const r2 = await T.req('auth/register/start', { method: 'POST', body: { email: E('l08-baru') } });
  assert.equal(r.status, 202); assert.deepEqual(Object.keys(r.data).sort(), Object.keys(r2.data).sort()); assert.equal(r.data.pesan, r2.data.pesan);
  await T.tunggu();
  assert.equal(T.outbox().filter((m) => m.to === e).length, T.outbox().slice(0, n).filter((m) => m.to === e).length, 'tidak ada email baru ke akun aktif');
  for (const code of ['000000', '123456']) assert.equal((await T.req('auth/register/verify', { method: 'POST', body: { challengeId: r.data.challengeId, code } })).status, 400);
  assert.equal(T.app.db.q('SELECT password_hash FROM users WHERE email = ?').get(e).password_hash, sebelum);
});

test('L09 + L11 login tanpa OTP, sesi bertahan, tujuan hanya internal', async () => {
  const e = E('l09'); await T.daftar(e); T.beri(e, 'nasional');
  const n = T.outbox().length;
  const j = T.jar();
  const r = await T.req('auth/login', { method: 'POST', body: { email: e.toUpperCase(), password: T.PW, next: '/telaah-myintress/#hal=hal-jenis&jenis=TDK' }, j });
  assert.equal(r.status, 200); assert.equal(r.data.tujuan, '/telaah-myintress/#hal=hal-jenis&jenis=TDK');
  await T.tunggu(); assert.equal(T.outbox().length, n, 'login tidak mengirim OTP');
  const ck = r.headers.getSetCookie().join(';'); assert.match(ck, /HttpOnly/); assert.match(ck, /SameSite=Strict/);
  for (let i = 0; i < 3; i++) assert.equal((await T.req('auth/session', { j })).status, 200, 'reload');
  const sesi = await T.req('auth/session', { j }); assert.deepEqual(sesi.data.peran, ['nasional']);
  assert.equal((await T.req('', { j })).status, 200);
  for (const next of ['https://evil.example/', '//evil.example/x', '/lain/', 'javascript:alert(1)', '/telaah-myintress/masuk/?next=x', '/telaah-myintress/\\evil']) {
    const x = await T.req('auth/login', { method: 'POST', body: { email: e, password: T.PW, next } });
    assert.equal(x.data.tujuan, '/telaah-myintress/', next);
  }
});

test('L10 login gagal: pesan generik sama, akun nonaktif ditolak, throttling tanpa bocor', async () => {
  const e = E('l10'); await T.daftar(e);
  const a = await T.masuk(e, 'password salah yang panjang');
  const b = await T.masuk(E('tidak-ada'), 'password salah yang panjang');
  const c = await T.masuk('bukan-email', 'x');
  assert.equal(a.r.status, 401); assert.equal(b.r.status, 401); assert.equal(c.r.status, 401);
  assert.equal(a.r.data.pesan, b.r.data.pesan); assert.equal(a.r.data.pesan, c.r.data.pesan);
  T.app.db.q("UPDATE users SET status = 'disabled' WHERE email = ?").run(e);
  assert.equal((await T.masuk(e)).r.status, 401, 'nonaktif');
  T.app.db.q("UPDATE users SET status = 'active' WHERE email = ?").run(e);
  for (const x of [e, E('hantu')]) {
    for (let i = 0; i < 5; i++) await T.masuk(x, 'tebakan yang salah ke ' + i);
    const t = await T.masuk(x, T.PW);
    assert.equal(t.r.status, 429, 'dibatasi: ' + x);
  }
});

test('L12 logout, idle, batas absolut, dan halaman setelah keluar', async () => {
  const e = E('l12'); await T.daftar(e); T.beri(e, 'nasional');
  const { j } = await T.masuk(e);
  const s = await T.req('auth/session', { j });
  const tanpa = await T.req('auth/logout', { method: 'POST', body: {}, j });
  assert.equal(tanpa.status, 403, 'logout butuh CSRF');
  const out = await T.req('auth/logout', { method: 'POST', body: {}, j, headers: { 'X-CSRF-Token': s.data.csrf } });
  assert.equal(out.status, 204); assert.match(out.headers.get('clear-site-data'), /cache/);
  assert.equal(j.c.size, 0, 'cookie sesi dihapus');
  const lama = s.headers.get('set-cookie');
  for (const p of ['auth/session', 'app/data.js', 'api/followups/saya']) assert.equal((await T.req(p, { j })).status, 401);
  const idx = await T.req('index.html', { j }); assert.equal(idx.status, 303);
  void lama;
  // Idle
  const m2 = await T.masuk(e);
  T.app.db.q('UPDATE sessions SET last_seen = ? WHERE revoked_at IS NULL').run(Date.now() - T.cfg.session.idleMs - 1000);
  assert.equal((await T.req('auth/session', { j: m2.j })).status, 401);
  // Absolut
  const m3 = await T.masuk(e);
  T.app.db.q('UPDATE sessions SET expires_abs = ? WHERE revoked_at IS NULL').run(Date.now() - 1);
  assert.equal((await T.req('app/data.js', { j: m3.j })).status, 401);
  // Halaman portal tidak boleh disimpan cache
  const m4 = await T.masuk(e);
  const h = await T.req('', { j: m4.j }); assert.equal(h.headers.get('cache-control'), 'no-store');
  assert.equal((await T.req('app/data.js', { j: m4.j })).headers.get('cache-control'), 'no-store');
});

test('L13 + L16 lupa password: kode khusus reset, password lama gagal, semua sesi lama dicabut', async () => {
  const e = E('l13'); await T.daftar(e); T.beri(e, 'nasional');
  const lama1 = await T.masuk(e), lama2 = await T.masuk(e);
  const j = T.jar();
  const s = await T.req('auth/reset/start', { method: 'POST', body: { email: e }, j });
  assert.equal(s.status, 202);
  const code = await T.kodeTerakhir(e);
  const pesan = T.outbox().filter((m) => m.to === e).pop(); assert.match(pesan.subject, /pengaturan ulang password/);
  assert.equal((await T.req('auth/reset/verify', { method: 'POST', body: { challengeId: s.data.challengeId, code }, j })).status, 200);
  const baru = 'empat kata acak lain untuk reset';
  assert.equal((await T.req('auth/reset/complete', { method: 'POST', body: { password: baru, konfirmasi: baru }, j })).status, 204);
  for (const x of [lama1, lama2]) assert.equal((await T.req('auth/session', { j: x.j })).status, 401, 'sesi lama dicabut');
  assert.equal((await T.masuk(e)).r.status, 401, 'password lama');
  assert.equal((await T.masuk(e, baru)).r.status, 200, 'password baru tanpa OTP');
  assert.equal((await T.req('auth/reset/complete', { method: 'POST', body: { password: baru + ' lagi', konfirmasi: baru + ' lagi' }, j })).status, 400, 'grant tidak bisa diulang');
  await T.tunggu(); const notif = T.outbox().filter((m) => m.to === e).pop();
  assert.match(notif.subject, /telah diubah/); assert.doesNotMatch(notif.text, /\d{6}|empat kata/);
});

test('L14 reset email tidak terdaftar: respons setara, tanpa email, tanpa akun baru', async () => {
  const n = T.outbox().length;
  const a = await T.req('auth/reset/start', { method: 'POST', body: { email: E('tidak-terdaftar') } });
  assert.equal(a.status, 202); assert.ok(a.data.challengeId);
  await T.tunggu(); assert.equal(T.outbox().length, n);
  for (const code of ['000000', '999999']) assert.equal((await T.req('auth/reset/verify', { method: 'POST', body: { challengeId: a.data.challengeId, code } })).status, 400);
  assert.equal(T.app.db.q('SELECT COUNT(*) n FROM users WHERE email = ?').get(E('tidak-terdaftar')).n, 0);
});

test('L15 OTP dan grant tidak bisa dipakai lintas tujuan atau email', async () => {
  const e = E('l15'); const j = T.jar();
  const s = await T.req('auth/register/start', { method: 'POST', body: { email: e }, j });
  const code = await T.kodeTerakhir(e);
  assert.equal((await T.req('auth/reset/verify', { method: 'POST', body: { challengeId: s.data.challengeId, code } })).status, 400, 'OTP registrasi di jalur reset');
  assert.equal((await T.req('auth/register/verify', { method: 'POST', body: { challengeId: s.data.challengeId, code }, j })).status, 200);
  assert.equal((await T.req('auth/reset/complete', { method: 'POST', body: { password: T.PW, konfirmasi: T.PW }, j })).status, 400, 'grant registrasi di jalur reset');
  // Kode milik challenge lain (email lain) tidak berlaku
  const s2 = await T.req('auth/register/start', { method: 'POST', body: { email: E('l15b') } });
  assert.equal((await T.req('auth/register/verify', { method: 'POST', body: { challengeId: s2.data.challengeId, code } })).status, 400);
});

test('L18 otorisasi: tanpa penugasan = tanpa data; satker dan kanwil hanya cakupannya; isian lintas cakupan 403', async () => {
  const data = JSON.parse(fs.readFileSync(path.join(T.cfg.dataDir, 'mi-data.json'), 'utf8')).data;
  const baca = (teks) => { const w = {}; new Function('window', teks)(w); return w; };
  const e0 = E('l18-kosong'); await T.daftar(e0);
  const m0 = await T.masuk(e0); const d0 = baca((await T.req('app/data.js', { j: m0.j })).teks);
  assert.equal(d0.MI_DATA.rekap.length, 0); assert.equal(d0.AK_AKSES.status, 'belum');
  const sk = data.rekap.find((r) => r.kode_kanwil !== '-').kode_satker;
  const e1 = E('l18-satker'); await T.daftar(e1); T.beri(e1, 'satker', sk);
  const m1 = await T.masuk(e1); const d1 = baca((await T.req('app/data.js', { j: m1.j })).teks);
  assert.deepEqual([...new Set(d1.MI_DATA.rekap.map((r) => r.kode_satker))], [sk]);
  assert.ok(d1.MI_DATA.rincian.every((r) => r.kode_satker === sk));
  const kw = data.rekap.find((r) => r.kode_kanwil !== '-').kode_kanwil;
  const e2 = E('l18-kanwil'); await T.daftar(e2); T.beri(e2, 'kanwil', kw);
  const m2 = await T.masuk(e2); const d2 = baca((await T.req('app/data.js', { j: m2.j })).teks);
  assert.ok(d2.MI_DATA.rekap.length > 0 && d2.MI_DATA.rekap.every((r) => r.kode_kanwil === kw));
  // Isian: hanya baris Telaah Akun dalam cakupan
  const s1 = await T.req('auth/session', { j: m1.j });
  const milik = data.rincian.find((r) => r.kode_satker === sk && r.jenis === 'Telaah Akun');
  const lain = data.rincian.find((r) => r.kode_satker !== sk && r.jenis === 'Telaah Akun');
  const kirim = (id, extra = {}) => T.req('api/followups', { method: 'POST', j: m1.j, headers: { 'X-CSRF-Token': s1.data.csrf }, body: { id_baris: id, status: 'Akan diperbaiki', penjelasan: 'Penjelasan uji yang cukup panjang.', ...extra } });
  assert.equal((await kirim(lain.id)).status, 403, 'IDOR baris satker lain');
  assert.equal((await kirim('r999999')).status, 403);
  if (milik) {
    const ok = await kirim(milik.id, { kode_satker: lain.kode_satker, email: 'palsu@pajak.go.id', role: 'admin' });
    assert.equal(ok.status, 201);
    const row = T.app.db.q('SELECT * FROM followups ORDER BY id DESC LIMIT 1').get();
    assert.equal(row.kode_satker, sk, 'satker dari data, bukan payload');
    const u = T.app.db.q('SELECT id FROM users WHERE email = ?').get(e1); assert.equal(row.user_id, u.id, 'pengisi dari sesi');
    assert.deepEqual((await T.req('api/followups/saya', { j: m1.j })).data.id_baris, [milik.id]);
    assert.equal((await kirim(milik.id, { status: 'Dibuat-buat' })).status, 400);
  }
  assert.deepEqual((await T.req('auth/session', { j: m1.j })).data.peran, ['satker'], 'peran tidak bisa diubah dari klien');
  const fe = fs.readFileSync(path.join(T.cfg.root, 'assets/js/dashboard.js'), 'utf8');
  assert.doesNotMatch(fe, /script\.google\.com|macros\/s\//, 'endpoint Apps Script lama tidak dipakai portal');
});

test('L19 CSRF, origin, fiksasi sesi, dan escape data', async () => {
  const e = E('l19'); await T.daftar(e); T.beri(e, 'nasional');
  const { j } = await T.masuk(e);
  const s = await T.req('auth/session', { j });
  const id = 'r1';
  assert.equal((await T.req('api/followups', { method: 'POST', j, body: { id_baris: id } })).status, 403, 'tanpa token');
  assert.equal((await T.req('api/followups', { method: 'POST', j, body: { id_baris: id }, headers: { 'X-CSRF-Token': 'x'.repeat(32) } })).status, 403, 'token salah');
  assert.equal((await T.req('api/followups', { method: 'POST', j, body: { id_baris: id }, origin: 'https://evil.example', headers: { 'X-CSRF-Token': s.data.csrf } })).status, 403, 'origin lain');
  assert.equal((await T.req('auth/login', { method: 'POST', body: { email: e, password: T.PW }, origin: 'https://evil.example' })).status, 403);
  assert.equal((await T.req('auth/login', { method: 'POST', body: { email: e, password: T.PW }, origin: null })).status, 403, 'tanpa Origin');
  // Fiksasi: cookie sesi buatan penyerang tidak berlaku dan login membuat token baru
  const j2 = T.jar(); j2.c.set(T.cfg.cookie.session, 'tokenbuatanpenyerang');
  assert.equal((await T.req('auth/session', { j: j2 })).status, 401);
  await T.req('auth/login', { method: 'POST', body: { email: e, password: T.PW }, j: j2 });
  assert.notEqual(j2.c.get(T.cfg.cookie.session), 'tokenbuatanpenyerang');
  const sebelum = j.c.get(T.cfg.cookie.session);
  await T.req('auth/login', { method: 'POST', body: { email: e, password: T.PW }, j });
  assert.notEqual(j.c.get(T.cfg.cookie.session), sebelum, 'rotasi');
  // Escape: nama satker berisi </script> tidak bisa menutup tag
  const dir = fs.mkdtempSync(path.join(T.tmp, 'data-'));
  fs.writeFileSync(path.join(dir, 'mi-data.json'), JSON.stringify({ meta: { posisi: '2026-12-07', jam: '', contoh: true }, data: { rekap: [{ kode_satker: '990001', kode_kanwil: '-', nama_satker: '</script><script>alert(1)</script>' }], rincian: [] } }));
  fs.writeFileSync(path.join(dir, 'narahubung.json'), '{"per":"x","daftar":[]}');
  const lama = T.cfg.dataDir; T.cfg.dataDir = dir;
  const T2 = require('../lib/data').buat(T.cfg);
  const js = T2.dataJs([{ role: 'nasional', scope: '' }]); T.cfg.dataDir = lama;
  assert.doesNotMatch(js, /<\/script>/i); assert.match(js, /\\u003c\/script\\u003e/);
});

test('L20 tidak ada OTP, password, atau token di log; skrip klien tidak menyimpan rahasia', async () => {
  const log = T.logs.join('\n');
  const codes = T.outbox().map((m) => /\n(\d{6})\n/.exec(m.text)).filter(Boolean).map((m) => m[1]);
  for (const c of codes) assert.ok(!log.includes(c), 'kode di log');
  assert.ok(!log.includes(T.PW));
  for (const f of ['masuk/masuk.js', 'assets/js/akun.js', 'assets/js/dashboard.js', 'assets/js/care.js']) {
    const s = fs.readFileSync(path.join(T.cfg.root, f), 'utf8');
    for (const m of s.matchAll(/localStorage\.setItem\(([^,]+),/g)) assert.doesNotMatch(m[1], /pass|otp|kode|token|nip|hp|pengisi|csrf/i, f + ': ' + m[1]);
    assert.doesNotMatch(s, /sessionStorage\.setItem\([^)]*(pass|otp|token|csrf)/i);
  }
  const audit = T.app.db.q('SELECT * FROM audit_events').all().map((r) => JSON.stringify(r)).join('\n');
  for (const c of codes) assert.ok(!audit.includes(c));
});

test('L21 email gagal: respons tetap generik, server tidak jatuh, kegagalan tercatat', async () => {
  const T3 = await mulai({ AKLAP_MAIL_TRANSPORT: 'gagal' });
  try {
    const r = await T3.req('auth/register/start', { method: 'POST', body: { email: E('l21') } });
    assert.equal(r.status, 202); assert.doesNotMatch(r.data.pesan, /berhasil dikirim|telah dikirim/i);
    await T3.tunggu(50);
    assert.ok(T3.logs.some((l) => /"hasil":"gagal"/.test(l)));
    assert.equal((await T3.req('masuk/')).status, 200);
  } finally { await T3.tutup(); }
});
