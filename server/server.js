'use strict';
/* Menjalankan server Aklapedia. Pakai: npm start (membaca .env bila ada). */
const fs = require('node:fs');
const path = require('node:path');
const { ROOT } = require('./lib/config');
const envFile = path.join(ROOT, '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
const cfg = require('./lib/config').muat();
const { buatServer } = require('./app');
const { server } = buatServer(cfg);
server.listen(cfg.port, cfg.host, () => {
  console.log(`Aklapedia (${cfg.mode}) di ${cfg.origin}${cfg.base}  · data: ${path.relative(ROOT, cfg.dataDir)} · email: ${cfg.mail.transport}${cfg.mail.transport === 'file' ? ' -> ' + path.relative(ROOT, cfg.mail.outbox) : ''}`);
  if (cfg.dev) console.log('Mode pengembangan: rahasia OTP/token dibuat acak setiap start; sesi lama tidak berlaku setelah restart.');
});
