'use strict';
/* Administrasi akun dan akses lewat baris perintah di server (bukan lewat portal).
   node server/admin.js daftar
   node server/admin.js akses-beri <email> <admin|nasional|kanwil|satker> [kode] --oleh "<nama penyetuju>"
   node server/admin.js akses-cabut <email> [peran] [kode]
   node server/admin.js nonaktif <email>     (mencabut semua sesi)
   node server/admin.js aktif <email>
   node server/admin.js audit [jumlah]
   Peran tidak pernah bisa dipilih sendiri oleh pengguna; penugasan dicatat beserta penyetujunya. */
const fs = require('node:fs');
const path = require('node:path');
const { ROOT } = require('./lib/config');
if (fs.existsSync(path.join(ROOT, '.env'))) process.loadEnvFile(path.join(ROOT, '.env'));
const cfg = require('./lib/config').muat();
const db = require('./lib/db').buka(cfg.db);
const { emailKanonis } = require('./lib/aman');

const [cmd, ...arg] = process.argv.slice(2);
const opsi = (n) => { const i = arg.indexOf(n); if (i < 0) return ''; const v = arg[i + 1] || ''; arg.splice(i, 2); return v; };
const oleh = opsi('--oleh');
const user = (e) => { const k = emailKanonis(e || '', cfg.domain); const u = k && db.q('SELECT * FROM users WHERE email = ?').get(k); if (!u) { console.error('Akun tidak ditemukan: ' + e); process.exit(1); } return u; };
const t = Date.now();
const audit = (ev, actor, out) => db.q('INSERT INTO audit_events (ts, event, actor, outcome) VALUES (?,?,?,?)').run(t, ev, actor, out);

switch (cmd) {
  case 'daftar': {
    for (const u of db.q('SELECT id, email, status, created_at FROM users ORDER BY email').all()) {
      const a = db.q("SELECT role, scope FROM access_assignments WHERE user_id = ? AND status = 'active'").all(u.id).map((x) => x.role + (x.scope ? ':' + x.scope : '')).join(', ');
      console.log(`${u.email}\t${u.status}\t${a || '(belum ada akses data)'}`);
    }
    break;
  }
  case 'akses-beri': {
    const [email, role, scope = ''] = arg;
    if (!['admin', 'nasional', 'kanwil', 'satker'].includes(role)) { console.error('Peran: admin, nasional, kanwil, atau satker.'); process.exit(1); }
    if ((role === 'kanwil' || role === 'satker') && !scope) { console.error('Peran ' + role + ' wajib dengan kode (kode_kanwil atau kode_satker).'); process.exit(1); }
    if (!oleh) { console.error('Sertakan --oleh "<nama penyetuju>" sebagai catatan persetujuan.'); process.exit(1); }
    const u = user(email);
    db.q('INSERT INTO access_assignments (user_id, role, scope, approved_by, status, created_at) VALUES (?,?,?,?,?,?)').run(u.id, role, scope, oleh, 'active', t);
    audit('akses.beri', u.email, role + (scope ? ':' + scope : '') + ' oleh ' + oleh);
    console.log('Akses diberikan.');
    break;
  }
  case 'akses-cabut': {
    const [email, role, scope] = arg; const u = user(email);
    let sql = "UPDATE access_assignments SET status = 'revoked' WHERE user_id = ? AND status = 'active'"; const p = [u.id];
    if (role) { sql += ' AND role = ?'; p.push(role); } if (scope) { sql += ' AND scope = ?'; p.push(scope); }
    console.log('Dicabut: ' + db.q(sql).run(...p).changes); audit('akses.cabut', u.email, [role, scope].filter(Boolean).join(':') || 'semua');
    break;
  }
  case 'nonaktif': case 'aktif': {
    const u = user(arg[0]);
    db.q('UPDATE users SET status = ?, updated_at = ? WHERE id = ?').run(cmd === 'aktif' ? 'active' : 'disabled', t, u.id);
    if (cmd === 'nonaktif') db.q('UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL').run(t, u.id);
    audit('akun.' + cmd, u.email, 'ok'); console.log('Status akun: ' + (cmd === 'aktif' ? 'aktif' : 'nonaktif'));
    break;
  }
  case 'audit': {
    for (const r of db.q('SELECT * FROM audit_events ORDER BY id DESC LIMIT ?').all(Number(arg[0]) || 50)) console.log(new Date(r.ts).toISOString(), r.event, r.actor || '-', r.outcome);
    break;
  }
  default: console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 9).join('\n').replace(/^\/\* ?| ?\*\/$/gm, ''));
}
