/* Batch V (31 Des 2026): perilaku portal bersama.
   V-018/V-025  Bingkai Studio (Satker dan Eselon I) setinggi isi: satu gulir halaman, toolbar dan daftar bagian
                di bawah header portal. Pesan hanya diterima dari bingkai Studio dengan asal yang sama.
   V-003        Pencarian satker utuh; pada lebar sempit menjadi tombol yang membuka bidang pencarian. */
(() => {
  if (!window.AK) return;
  const el = window.AK.el;

  /* ---------- V-018/V-025: bingkai Studio setinggi isi ---------- */
  const frames = () => [document.getElementById('lk-frame'), document.getElementById('e1-frame')].filter(Boolean);
  const frameDari = (src) => frames().find((f) => f.contentWindow === src);
  const tinggiHeader = () => {
    const t = document.querySelector('.mi-top');
    if (!t || !t.offsetParent || document.querySelector('.mi-app.ak-mode-fokus')) return 0;
    return Math.max(0, t.getBoundingClientRect().bottom);
  };
  const kirimViewport = (f) => {
    if (!f || !f.contentWindow || f.offsetParent === null) return;
    const h = tinggiHeader(), r = f.getBoundingClientRect();
    f.contentWindow.postMessage({ ak: 'lk-viewport', geser: Math.max(0, h - r.top), vh: Math.max(240, innerHeight - Math.max(h, 0)) }, location.origin);
  };
  let jadwal = 0;
  const segarSemua = () => { if (jadwal) return; jadwal = requestAnimationFrame(() => { jadwal = 0; frames().forEach(kirimViewport); }); };
  addEventListener('scroll', segarSemua, { passive: true });
  addEventListener('resize', segarSemua);
  new MutationObserver(segarSemua).observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['class', 'hidden'] });
  addEventListener('message', (e) => {
    if (e.origin !== location.origin || !e.data) return;
    const f = frameDari(e.source); if (!f) return;
    if (e.data.ak === 'lk-tinggi') {
      const h = Math.max(480, Math.min(200000, Math.round(+e.data.h || 0)));
      f.style.setProperty('height', h + 'px', 'important');
      f.style.setProperty('min-height', '0', 'important');
      f.classList.add('ak-frame-auto');
      kirimViewport(f);
    } else if (e.data.ak === 'lk-siap') {
      kirimViewport(f);
    } else if (e.data.ak === 'lk-ke-atas') {
      /* Pindah bagian: tampilkan awal bagian baru tepat di bawah header bila awal bingkai sudah lewat. */
      const atas = f.getBoundingClientRect().top + scrollY - tinggiHeader() - 8;
      if (scrollY > atas) scrollTo({ top: Math.max(0, atas), behavior: 'auto' });
      kirimViewport(f);
    }
  });

  /* ---------- V-003: pencarian satker utuh, menjadi tombol saat sempit ---------- */
  const cari = document.querySelector('.mi-top-cari');
  if (cari && !cari.querySelector('.ak-cari-pemicu')) {
    const inp = cari.querySelector('.mi-cari-input');
    const btn = el('button', 'mi-top-btn ak-cari-pemicu'); btn.type = 'button';
    btn.setAttribute('aria-label', 'Cari nama atau kode satker'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg class="mi-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
    cari.prepend(btn);
    const buka = (on) => { cari.classList.toggle('ak-cari-terbuka', on); btn.setAttribute('aria-expanded', on ? 'true' : 'false'); if (on && inp) inp.focus(); };
    btn.addEventListener('click', () => buka(!cari.classList.contains('ak-cari-terbuka')));
    if (inp) inp.addEventListener('keydown', (e) => { if (e.key === 'Escape' && cari.classList.contains('ak-cari-terbuka')) { buka(false); btn.focus(); } });
  }
})();

/* V-021: kirim warna tema aktif ke editor Studio. Tema bawaan tidak mengirim apa pun (editor memakai warnanya sendiri). */
(() => {
  const app = document.querySelector('.mi-app'); if (!app) return;
  const tema = () => {
    if (!app.dataset.skema) return null;
    const cs = getComputedStyle(app), v = (k) => cs.getPropertyValue(k).trim();
    return { primer: v('--ak-pil-on') && app.dataset.skema === 'sage-ivory' ? v('--ak-pil-on') : (v('--z-mon') || v('--ak-pil-on')), teks: v('--ak-pil-on-teks') || '#fff', aksen: v('--z-std') || v('--ak-hdr-3') };
  };
  const kirim = () => ['lk-frame', 'e1-frame'].forEach((id) => { const f = document.getElementById(id); if (f && f.contentWindow) f.contentWindow.postMessage({ ak: 'lk-tema', tema: tema() }, location.origin); });
  new MutationObserver(kirim).observe(app, { attributes: true, attributeFilter: ['data-skema', 'style', 'class'] });
  addEventListener('message', (e) => { if (e.origin === location.origin && e.data && e.data.ak === 'lk-siap') setTimeout(kirim, 0); });
})();
