/* Akun dan sesi di portal: menu akun (email + Keluar), pemeriksaan sesi berkala, dan pembungkus fetch ber-CSRF.
   Ini bukan pengaman. Pengamanan ada di server: halaman, data, dan API hanya dilayani untuk sesi sah.
   Skrip ini hanya memastikan tampilan ikut keluar ketika sesi berakhir. */
(() => {
  const BASE = location.pathname.replace(/(index\.html)?$/, '');
  const keMasuk = (alasan) => {
    try { window.MI_DATA = { rekap: [], rincian: [] }; window.AK_LO = { daftar: [] }; } catch (e) { /* abaikan */ }
    const ke = BASE + 'masuk/?' + alasan + '=1' + (alasan === 'habis' ? location.hash : '');
    if (typeof window.akArahkan === 'function') window.akArahkan(ke); else location.replace(ke);
  };
  /* Versi lama menyimpan nama, NIP, dan HP pengisi di peramban. Hapus sisa itu. */
  try { localStorage.removeItem('mi-isi-pengisi'); Object.keys(localStorage).filter((k) => /^mi-isi-/.test(k)).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* tidak tersedia */ }
  let sesi = null;
  const siap = (async () => {
    const r = await fetch(BASE + 'auth/session', { credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } }).catch(() => null);
    if (!r || r.status === 401) { if (r) keMasuk('habis'); return null; }
    sesi = await r.json();
    return sesi;
  })();
  /* fetch ke API portal: menambahkan token CSRF dan mengarahkan ke halaman masuk bila sesi berakhir. */
  window.akFetch = async (path, opsi = {}) => {
    const s = await siap;
    const h = { Accept: 'application/json', ...(opsi.headers || {}) };
    if (opsi.method && opsi.method !== 'GET') { h['Content-Type'] = 'application/json'; if (s) h['X-CSRF-Token'] = s.csrf; }
    const r = await fetch(BASE + path, { credentials: 'same-origin', cache: 'no-store', ...opsi, headers: h });
    if (r.status === 401) keMasuk('habis');
    return r;
  };
  window.akSesi = () => siap;

  const keluar = async () => {
    const s = await siap;
    await fetch(BASE + 'auth/logout', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': s ? s.csrf : '' }, body: '{}' }).catch(() => null);
    keMasuk('keluar');
  };

  /* Halaman yang dipulihkan dari cache maju/mundur dimuat ulang, supaya server memeriksa sesinya lagi. */
  window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
  const periksa = async () => {
    const r = await fetch(BASE + 'auth/session', { credentials: 'same-origin', cache: 'no-store' }).catch(() => null);
    if (r && r.status === 401) keMasuk('habis');
  };
  setInterval(periksa, 60e3);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') periksa(); });

  const pasang = (s) => {
    const top = document.querySelector('.mi-top');
    if (!top || !s) return;
    const w = document.createElement('div'); w.className = 'ak-akun';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mi-top-btn ak-akun-btn'; b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'ak-akun-menu');
    b.title = s.email;
    b.innerHTML = '<svg class="mi-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
    const nama = document.createElement('span'); nama.className = 'ak-akun-email'; nama.textContent = s.email; b.append(nama);
    const m = document.createElement('div'); m.className = 'ak-akun-menu'; m.id = 'ak-akun-menu'; m.hidden = true;
    const info = document.createElement('p'); info.className = 'ak-akun-info';
    const em = document.createElement('b'); em.textContent = s.email; info.append('Masuk sebagai', document.createElement('br'), em);
    const akses = document.createElement('p'); akses.className = 'ak-akun-info';
    const P = { admin: 'Admin', nasional: 'Nasional', kanwil: 'Kanwil', satker: 'Satker' };
    akses.textContent = 'Akses data: ' + (s.cakupan.length ? s.cakupan.map((c) => P[c.peran] + (c.kode ? ' ' + c.kode : '')).join(', ') : 'belum ditetapkan');
    const k = document.createElement('button'); k.type = 'button'; k.className = 'ak-akun-keluar'; k.textContent = 'Keluar';
    k.addEventListener('click', keluar);
    m.append(info, akses, k); w.append(b, m);
    const tutup = () => { m.hidden = true; b.setAttribute('aria-expanded', 'false'); };
    b.addEventListener('click', () => { const buka = m.hidden; m.hidden = !buka; b.setAttribute('aria-expanded', buka ? 'true' : 'false'); if (buka) k.focus(); });
    document.addEventListener('click', (e) => { if (!w.contains(e.target)) tutup(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !m.hidden) { tutup(); b.focus(); } });
    const tema = top.querySelector('.mi-tema-btn');
    top.insertBefore(w, tema ? tema.nextSibling : null);
  };

  /* Pengguna tanpa penugasan akses data: Aklap Monitor menampilkan pemberitahuan, bukan data. */
  const pemberitahuan = () => {
    const a = window.AK_AKSES || {};
    if (a.status !== 'belum') return;
    const isi = document.getElementById('ak-isi'), sub = document.getElementById('ak-subnav');
    if (!isi) return;
    const p = document.createElement('p'); p.className = 'mi-card ak-akses-belum'; p.setAttribute('role', 'note'); p.setAttribute('data-modul-saja', 'monitor');
    p.textContent = 'Akses data telaah untuk akun Anda belum ditetapkan, jadi Aklap Monitor belum menampilkan data. Modul lain tetap bisa dibuka. Mintalah penetapan akses (satker, Kanwil, atau nasional) kepada admin Aklapedia di Bagian Keuangan.';
    isi.insertBefore(p, sub ? sub.nextSibling : isi.firstChild);
  };

  const mulai = () => { siap.then(pasang); pemberitahuan(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();
