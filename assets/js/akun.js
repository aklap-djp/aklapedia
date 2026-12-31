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
    /* V-003/V-004: header hanya avatar inisial dan label peran; email panjang pindah ke menu. Inisial dari nama
       lengkap di profil (huruf pertama kata pertama dan terakhir). Tanpa nama, ikon netral. Nama tidak pernah
       ditebak dari email. */
    const IKON_NETRAL = '<svg class="mi-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
    const inisialDari = (n) => { const k = String(n || '').trim().split(/\s+/).filter(Boolean); if (!k.length) return ''; const a = (k[0].match(/\p{L}/u) || [''])[0]; const z = k.length > 1 ? (k[k.length - 1].match(/\p{L}/u) || [''])[0] : ''; return (a + z).toLocaleUpperCase('id-ID'); };
    const rapiNama = (n) => String(n || '').replace(/\s+/g, ' ').trim();
    const ini = document.createElement('span'); ini.className = 'ak-akun-inisial'; ini.setAttribute('aria-hidden', 'true');
    const P = { super_admin: 'Super Admin', admin_aklap: 'Admin Aklap', editor: 'Admin Aklap', lo: 'Admin Aklap', user: 'Satker' };
    const A = window.AK_AKSES || { peran: [], cakupan: [], wilayah: [] };
    const utama = ['super_admin', 'admin_aklap', 'editor', 'lo', 'user'].find((x) => A.peran.includes(x)) || 'user';
    const lblPeran = document.createElement('span'); lblPeran.className = 'ak-akun-peran';
    b.append(ini, lblPeran);
    const m = document.createElement('div'); m.className = 'ak-akun-menu'; m.id = 'ak-akun-menu'; m.hidden = true;
    const info = document.createElement('p'); info.className = 'ak-akun-info';
    const nmB = document.createElement('b'); nmB.className = 'ak-akun-nama';
    const em = document.createElement('span'); em.className = 'ak-akun-email-menu'; em.textContent = u.email;
    info.append(nmB, document.createElement('br'), em);
    const setNama = (n) => {
      const nn = rapiNama(n); u.nama = nn || null;
      const i = inisialDari(nn);
      if (i) { ini.textContent = i; ini.classList.remove('ak-akun-netral'); } else { ini.innerHTML = IKON_NETRAL; ini.classList.add('ak-akun-netral'); }
      nmB.textContent = nn || 'Nama lengkap belum diisi';
      b.setAttribute('aria-label', 'Akun ' + (nn || u.email));
    };
    setNama(null);
    if (sb) { try { const q = sb.from('profiles').select('nama').eq('id', u.id); Promise.resolve(typeof q.limit === 'function' ? q.limit(1) : q).then((r) => { const d = r && Array.isArray(r.data) ? r.data[0] : r && r.data; if (d && d.nama) setNama(d.nama); else tawarNama(); }).catch(() => {}); } catch (e) { /* profil opsional */ } }
    const peran = document.createElement('p'); peran.className = 'ak-akun-info'; peran.textContent = 'Peran: ' + P[utama];
    lblPeran.textContent = P[utama];
    const akses = document.createElement('p'); akses.className = 'ak-akun-info';
    akses.textContent = (utama === 'super_admin' || utama === 'admin_aklap') ? 'Cakupan Monitor: Nasional' : 'Akses data: ' + (A.cakupan.length ? A.cakupan.map((c) => (c.scope_type === 'nasional' ? 'Nasional' : (c.scope_type === 'kanwil' ? 'Kanwil ' : 'Satker ') + c.scope_kode)).join(', ') : 'belum ditetapkan');
    const wil = document.createElement('p'); wil.className = 'ak-akun-info';
    wil.textContent = 'Wilayah dampingan: ' + ((A.wilayah || []).length ? A.wilayah.map((k) => 'Kanwil ' + k).join(', ') : 'belum ada penugasan');
    wil.hidden = !(utama === 'super_admin' || utama === 'admin_aklap');
    const k = document.createElement('button'); k.type = 'button'; k.className = 'ak-akun-keluar'; k.textContent = 'Keluar';
    k.addEventListener('click', () => keluar('keluar'));
    /* V-004: ubah nama lengkap lewat kolom profil yang sudah ada (profiles.nama). Tidak ada foto. */
    const bNama = document.createElement('button'); bNama.type = 'button'; bNama.className = 'ak-akun-ubahnama'; bNama.textContent = 'Ubah nama lengkap';
    const dlgNama = () => {
      const d = document.createElement('dialog'); d.className = 'mi-dialog ak-dlg ak-dlg-nama'; d.setAttribute('aria-labelledby', 'ak-nama-j');
      const h = document.createElement('h2'); h.id = 'ak-nama-j'; h.textContent = 'Nama lengkap';
      const p0 = document.createElement('p'); p0.className = 'kd-ket'; p0.textContent = 'Tulis nama lengkap tanpa gelar. Nama ini tampil di menu akun dan pada komentar baru. Riwayat lama tetap memakai nama saat kejadian.';
      const lab = document.createElement('label'); lab.className = 'kh-field'; const sp = document.createElement('span'); sp.textContent = 'Nama lengkap';
      const inp = document.createElement('input'); inp.type = 'text'; inp.maxLength = 120; inp.autocomplete = 'name'; inp.value = u.nama || ''; lab.append(sp, inp);
      const pm = document.createElement('p'); pm.className = 'mi-msg'; pm.setAttribute('role', 'status');
      const kaki = document.createElement('div'); kaki.className = 'ak-dlg-kaki';
      const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'mi-btn2'; bt.textContent = 'Batal'; bt.addEventListener('click', () => d.close());
      const bs = document.createElement('button'); bs.type = 'button'; bs.className = 'mi-btn-utama'; bs.textContent = 'Simpan';
      bs.addEventListener('click', async () => {
        const v = rapiNama(inp.value);
        if (!v) { pm.textContent = 'Nama tidak boleh kosong.'; inp.focus(); return; }
        if (!/^[\p{L}][\p{L}\p{M}' .-]*$/u.test(v)) { pm.textContent = 'Gunakan huruf, spasi, apostrof atau tanda hubung.'; inp.focus(); return; }
        bs.disabled = true; pm.textContent = 'Menyimpan…';
        const { error } = await sb.from('profiles').update({ nama: v }).eq('id', u.id);
        bs.disabled = false;
        if (error) { pm.textContent = 'Nama belum tersimpan. Coba simpan lagi.'; return; }
        setNama(v); d.close();
      });
      kaki.append(bt, bs); d.append(h, p0, lab, pm, kaki); document.body.append(d); d.addEventListener('close', () => d.remove()); d.showModal(); inp.focus();
    };
    bNama.addEventListener('click', () => { tutup(); dlgNama(); });
    const tawarNama = () => { if (sessionStorage.getItem('ak-tawar-nama')) return; sessionStorage.setItem('ak-tawar-nama', '1'); bNama.classList.add('ak-akun-sorot'); };
    const isi = [info, peran, akses, wil, bNama];
    if (A.peran.some((x) => x === 'super_admin' || x === 'admin_aklap')) {
      const ka = document.createElement('a'); ka.className = 'ak-akun-kelola'; ka.href = 'admin/'; ka.textContent = 'Kelola akses';
      isi.push(ka);
    }
    function tutup() { m.hidden = true; b.setAttribute('aria-expanded', 'false'); }
    m.append(...isi, k); w.append(b, m);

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
