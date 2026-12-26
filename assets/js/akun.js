/* Akun di portal: menu akun (email, cakupan akses, Keluar), keluar otomatis saat tidak aktif, dan pemantauan sesi.
   Ini bukan pengaman. Data hanya bisa dibaca lewat Supabase dengan sesi sah dan RLS di basis data. */
(() => {
  const sb = window.akSupabase, C = window.AKLAP_CONFIG || {};
  const keMasuk = window.akKeMasuk || ((a) => location.replace('masuk/?' + a + '=1'));
  /* Versi lama menyimpan nama, NIP, dan HP pengisi di peramban. Hapus sisa itu. */
  try { Object.keys(localStorage).filter((k) => /^mi-isi-/.test(k)).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* tidak tersedia */ }

  const bersihkan = () => { try { window.MI_DATA = { rekap: [], rincian: [] }; window.AK_LO = { daftar: [] }; } catch (e) { /* abaikan */ } };
  const keluar = async (alasan = 'keluar') => {
    bersihkan();
    if (sb) await sb.auth.signOut({ scope: 'local' }).catch(() => null);
    keMasuk(alasan);
  };
  window.akKeluar = keluar;

  /* Keluar otomatis bila tidak ada aktivitas selama idleMenit (Supabase Free tidak punya batas idle di server). */
  let terakhir = Date.now();
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((ev) => addEventListener(ev, () => { terakhir = Date.now(); }, { passive: true }));
  const jaga = setInterval(() => {
    if (Date.now() - terakhir > (C.idleMenit || 30) * 60e3) { clearInterval(jaga); keluar('habis'); }
  }, 30e3);
  /* Batas sesi 12 jam ditegakkan basis data (RLS). Status diperiksa berkala agar tampilan ikut keluar. */
  if (sb) setInterval(async () => {
    const st = await sb.rpc('status_akun').catch(() => null);
    if (st && !st.error && st.data !== 'active') keluar('habis');
  }, 5 * 60e3);
  if (sb) sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') { bersihkan(); keMasuk('habis'); } });
  /* Halaman yang dipulihkan dari cache maju/mundur dimuat ulang agar sesi diperiksa lagi. */
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });

  const pasang = () => {
    const top = document.querySelector('.mi-top');
    const u = window.AK_PENGGUNA;
    if (!top || !u) return;
    const w = document.createElement('div'); w.className = 'ak-akun';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mi-top-btn ak-akun-btn'; b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'ak-akun-menu');
    b.title = u.email;
    b.innerHTML = '<svg class="mi-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
    const nama = document.createElement('span'); nama.className = 'ak-akun-email'; nama.textContent = u.email; b.append(nama);
    const m = document.createElement('div'); m.className = 'ak-akun-menu'; m.id = 'ak-akun-menu'; m.hidden = true;
    const info = document.createElement('p'); info.className = 'ak-akun-info';
    const em = document.createElement('b'); em.textContent = u.email; info.append('Masuk sebagai', document.createElement('br'), em);
    /* III-192/397/404: tiga peran kerja; identitas, peran, dan penugasan ditampilkan terpisah. */
    const P = { super_admin: 'Super Admin', admin_aklap: 'Admin Aklap', editor: 'Admin Aklap', lo: 'Admin Aklap', user: 'Satker' };
    const A = window.AK_AKSES || { peran: [], cakupan: [], wilayah: [] };
    const utama = ['super_admin', 'admin_aklap', 'editor', 'lo', 'user'].find((x) => A.peran.includes(x)) || 'user';
    const inisial = (u.email.split('@')[0].split(/[._-]+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('') || '?').toUpperCase();
    const ini = document.createElement('span'); ini.className = 'ak-akun-inisial'; ini.textContent = inisial; ini.setAttribute('aria-hidden', 'true');
    b.prepend(ini); b.querySelector('svg')?.remove();
    const peran = document.createElement('p'); peran.className = 'ak-akun-info'; peran.textContent = 'Peran: ' + P[utama];
    const akses = document.createElement('p'); akses.className = 'ak-akun-info';
    akses.textContent = (utama === 'super_admin' || utama === 'admin_aklap') ? 'Cakupan Monitor: Nasional' : 'Akses data: ' + (A.cakupan.length ? A.cakupan.map((c) => (c.scope_type === 'nasional' ? 'Nasional' : (c.scope_type === 'kanwil' ? 'Kanwil ' : 'Satker ') + c.scope_kode)).join(', ') : 'belum ditetapkan');
    const wil = document.createElement('p'); wil.className = 'ak-akun-info';
    wil.textContent = 'Wilayah dampingan: ' + ((A.wilayah || []).length ? A.wilayah.map((k) => 'Kanwil ' + k).join(', ') : 'belum ada penugasan');
    wil.hidden = !(utama === 'super_admin' || utama === 'admin_aklap');
    const k = document.createElement('button'); k.type = 'button'; k.className = 'ak-akun-keluar'; k.textContent = 'Keluar';
    k.addEventListener('click', () => keluar('keluar'));
    const isi = [info, peran, akses, wil];
    if (A.peran.some((x) => x === 'super_admin' || x === 'admin_aklap')) {
      const ka = document.createElement('a'); ka.className = 'ak-akun-kelola'; ka.href = 'admin/'; ka.textContent = 'Kelola akses';
      isi.push(ka);
    }
    m.append(...isi, k); w.append(b, m);
    const tutup = () => { m.hidden = true; b.setAttribute('aria-expanded', 'false'); };
    b.addEventListener('click', () => { const buka = m.hidden; m.hidden = !buka; b.setAttribute('aria-expanded', buka ? 'true' : 'false'); if (buka) k.focus(); });
    document.addEventListener('click', (e) => { if (!w.contains(e.target)) tutup(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !m.hidden) { tutup(); b.focus(); } });
    const tema = top.querySelector('.mi-tema-btn');
    top.insertBefore(w, tema ? tema.nextSibling : null);
  };

  /* Pengguna tanpa cakupan data: Aklap Monitor menampilkan pemberitahuan, bukan data. */
  const pemberitahuan = () => {
    if ((window.AK_AKSES || {}).status !== 'belum') return;
    const isi = document.getElementById('ak-isi'), sub = document.getElementById('ak-subnav');
    if (!isi) return;
    const p = document.createElement('p'); p.className = 'mi-card ak-akses-belum'; p.setAttribute('role', 'note'); p.setAttribute('data-modul-saja', 'monitor');
    p.textContent = 'Akses data telaah untuk akun Anda belum ditetapkan, jadi Aklap Monitor belum menampilkan data. Modul lain tetap bisa dibuka. Mintalah penetapan akses (satker, Kanwil, atau nasional) kepada admin Aklapedia di Bagian Keuangan.';
    isi.insertBefore(p, sub ? sub.nextSibling : isi.firstChild);
  };

  const mulai = () => { pasang(); pemberitahuan(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();
