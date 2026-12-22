'use strict';
/* Pengiriman email OTP. Dua transport:
   - file : pengembangan dan uji. Email ditulis ke folder outbox (mail sandbox lokal), tidak ada yang keluar dari komputer.
   - smtp : relay resmi yang disetujui DJP, lewat nodemailer. Kredensial hanya dari variabel lingkungan server.
   Kode OTP tidak pernah ditulis ke log. */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const KAKI = 'Aklapedia — Akuntansi dan Pelaporan Keuangan DJP';
const TEMPLAT = {
  register: (o) => ({
    subject: 'Kode verifikasi registrasi Aklapedia',
    text: `Yth. Pengguna Aklapedia,\n\nGunakan kode berikut untuk memverifikasi alamat email Anda:\n\n${o.kode}\n\nKode berlaku selama ${o.menit} menit dan hanya dapat digunakan satu kali. Jangan bagikan kode ini kepada siapa pun. Jika Anda tidak meminta registrasi Aklapedia, abaikan email ini.\n\n${KAKI}\n`
  }),
  reset: (o) => ({
    subject: 'Kode pengaturan ulang password Aklapedia',
    text: `Yth. Pengguna Aklapedia,\n\nKami menerima permintaan pengaturan ulang password akun Aklapedia Anda. Gunakan kode berikut:\n\n${o.kode}\n\nKode berlaku selama ${o.menit} menit dan hanya dapat digunakan satu kali. Jangan bagikan kode ini kepada siapa pun. Jika Anda tidak meminta pengaturan ulang password, abaikan email ini. Password Anda tidak berubah sampai proses pengaturan ulang selesai.\n\n${KAKI}\n`
  }),
  'password-berubah': () => ({
    subject: 'Password Aklapedia Anda telah diubah',
    text: `Yth. Pengguna Aklapedia,\n\nPassword akun Aklapedia Anda baru saja diubah dan semua sesi lama telah dikeluarkan. Jika Anda tidak melakukannya, segera hubungi helpdesk Bagian Keuangan melalui kanal resmi.\n\n${KAKI}\n`
  })
};
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const html = (t) => `<!doctype html><html lang="id"><body style="margin:0;background:#f6f5fb;font-family:system-ui,Segoe UI,Arial,sans-serif;color:#1d1b3a">
<div style="max-width:520px;margin:24px auto;background:#fff;border-radius:14px;border-top:4px solid #e4007c;padding:28px">
<h1 style="font-size:18px;color:#1b1f5e;margin:0 0 16px">${esc(t.subject)}</h1>
${t.text.trim().split('\n\n').map((p) => /^\d{6}$/.test(p) ? `<p style="font-size:28px;letter-spacing:6px;font-weight:700;color:#1b1f5e;margin:16px 0">${p}</p>` : `<p style="margin:0 0 12px;line-height:1.5">${esc(p).replace(/\n/g, '<br>')}</p>`).join('\n')}
</div></body></html>`;

function buat(cfg, log) {
  const m = cfg.mail;
  let kirimMentah;
  if (m.transport === 'file') {
    kirimMentah = async (msg) => {
      fs.mkdirSync(m.outbox, { recursive: true });
      const nama = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.json`;
      fs.writeFileSync(path.join(m.outbox, nama), JSON.stringify(msg, null, 2), { mode: 0o600 });
      return { id: nama };
    };
  } else if (m.transport === 'smtp') {
    const nodemailer = require('nodemailer');
    const t = nodemailer.createTransport({
      host: m.smtp.host, port: m.smtp.port, secure: m.smtp.secure, requireTLS: !m.smtp.secure && m.smtp.requireTLS,
      auth: m.smtp.user ? { user: m.smtp.user, pass: m.smtp.pass } : undefined,
      connectionTimeout: 10e3, greetingTimeout: 10e3, socketTimeout: 20e3, disableFileAccess: true, disableUrlAccess: true
    });
    kirimMentah = async (msg) => { const r = await t.sendMail(msg); return { id: r.messageId }; };
  } else if (m.transport === 'gagal') {
    kirimMentah = async () => { throw new Error('transport uji: selalu gagal'); };
  } else throw new Error('AKLAP_MAIL_TRANSPORT tidak dikenal: ' + m.transport);

  return async function kirim(jenis, ke, o = {}) {
    const t = TEMPLAT[jenis](o);
    const msg = { from: m.from, to: ke, subject: t.subject, text: t.text, html: html(t), headers: { 'Auto-Submitted': 'auto-generated' } };
    if (m.replyTo) msg.replyTo = m.replyTo;
    try { await kirimMentah(msg); log('mail', { jenis, hasil: 'diterima-transport' }); return true; } catch (e) { log('mail', { jenis, hasil: 'gagal', galat: String(e.code || e.message).slice(0, 80) }); return false; }
  };
}

module.exports = { buat, TEMPLAT };
