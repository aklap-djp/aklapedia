'use strict';
/* Data telaah dan narahubung. Dibaca dari folder data server (AKLAP_DATA_DIR), tidak pernah dari repositori publik.
   data/sintetis  : data rekaan untuk pengembangan dan uji (boleh di repositori).
   data/private   : data asli (diabaikan git). Isi dengan server/tools/impor-data.js.
   Otorisasi: setiap pemanggilan menyaring rekap dan rincian menurut peran dan cakupan pengguna. */
const fs = require('node:fs');
const path = require('node:path');

function buat(cfg) {
  let cache = { mtime: 0 };
  const baca = () => {
    const f = path.join(cfg.dataDir, 'mi-data.json'), g = path.join(cfg.dataDir, 'narahubung.json');
    const mt = Math.max(fs.statSync(f).mtimeMs, fs.statSync(g).mtimeMs);
    if (cache.mtime !== mt) {
      const d = JSON.parse(fs.readFileSync(f, 'utf8'));
      const lo = JSON.parse(fs.readFileSync(g, 'utf8'));
      if (!d.meta || !d.data || !Array.isArray(d.data.rekap) || !Array.isArray(d.data.rincian)) throw new Error('mi-data.json tidak sesuai struktur {meta, data:{rekap, rincian}}');
      const baris = new Map(d.data.rincian.map((r) => [r.id, r]));
      const satker = new Map(d.data.rekap.map((r) => [r.kode_satker, r]));
      cache = { mtime: mt, meta: d.meta, data: d.data, lo, baris, satker };
    }
    return cache;
  };

  /* Cakupan: admin/nasional = semua; kanwil = kode_kanwil; satker = kode_satker. Tanpa penugasan = tidak ada data. */
  const saringan = (akses) => {
    if (akses.some((a) => a.role === 'admin' || a.role === 'nasional')) return () => true;
    const kanwil = new Set(akses.filter((a) => a.role === 'kanwil').map((a) => a.scope));
    const satker = new Set(akses.filter((a) => a.role === 'satker').map((a) => a.scope));
    if (!kanwil.size && !satker.size) return null;
    return (r) => kanwil.has(r.kode_kanwil) || satker.has(r.kode_satker);
  };

  const untuk = (akses) => {
    const c = baca();
    const boleh = saringan(akses);
    if (!boleh) return { meta: c.meta, data: { rekap: [], rincian: [] }, status: 'belum' };
    const rekap = c.data.rekap.filter(boleh);
    const kode = new Set(rekap.map((r) => r.kode_satker));
    return { meta: c.meta, data: { ...c.data, rekap, rincian: c.data.rincian.filter((r) => kode.has(r.kode_satker)) }, status: rekap.length === c.data.rekap.length ? 'nasional' : 'terbatas' };
  };

  /* JSON di dalam <script>: < > & dan pemisah baris diubah ke escape agar tidak bisa menutup tag skrip. */
  const js = (v) => JSON.stringify(v).replace(/[<>&\u2028\u2029]/g, (ch) => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0'));

  return {
    baca,
    dataJs(akses) {
      const u = untuk(akses);
      return `window.MI_META = ${js(u.meta)};\nwindow.MI_DATA = ${js(u.data)};\nwindow.AK_AKSES = ${js({ status: u.status, peran: [...new Set(akses.map((a) => a.role))] })};\n`;
    },
    narahubungJs() { return `window.AK_LO = ${js(baca().lo)};\n`; },
    /* Untuk isian: baris harus ada di data otoritatif dan berada dalam cakupan pengguna. */
    barisDalamCakupan(akses, id) {
      const c = baca(); const r = c.baris.get(id);
      if (!r) return null;
      const boleh = saringan(akses); const s = c.satker.get(r.kode_satker);
      if (!boleh || !s || !boleh(s)) return null;
      return r;
    },
    posisi() { return baca().meta.posisi; }
  };
}

module.exports = { buat };
