/* Batch IV tahap 1: komponen bersama portal.
   IV-003  Tombol aksi ikon (Verifikasi, Riwayat, Buka Satker) dengan teks bantuan, aria-label bernama satker dan sasaran sentuh 44 px.
   IV-005  Kontrol berkas berlabel Indonesia menggantikan "Choose file" bawaan peramban, tetap bisa dipakai dengan keyboard.
   IV-005  Dialog: kunci gulir halaman, kembalikan fokus ke pemicu saat ditutup (Esc tetap bawaan <dialog>).
   Komponen ini hanya tampilan; hak akses tetap ditegakkan RLS dan fungsi basis data. */
(() => {
  if (!window.AK) return;
  const { el } = window.AK;
  const NS = 'http://www.w3.org/2000/svg';
  const IK = {
    verifikasi: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    riwayat: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    satker: '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4M10 10h4M10 14h4M10 18h4"/>',
    pensil: '<path d="M21.2 6.8a2.8 2.8 0 0 0-4-4L3.8 16.2 2 22l5.8-1.8Z"/><path d="m15 5 4 4"/>',
    hapus: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    lihat: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    unggah: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
    salin: '<rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/>',
    buka: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    atas: '<path d="m18 15-6-6-6 6"/>', bawah: '<path d="m6 9 6 6 6-6"/>',
    aktif: '<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.8 0"/>',
    roda: '<path d="M12.2 2h-.4a2 2 0 0 0-2 2v.2a2 2 0 0 1-1 1.7l-.4.3a2 2 0 0 1-2 0l-.2-.1a2 2 0 0 0-2.7.7l-.2.4a2 2 0 0 0 .7 2.7l.2.1a2 2 0 0 1 1 1.7v.5a2 2 0 0 1-1 1.7l-.2.1a2 2 0 0 0-.7 2.7l.2.4a2 2 0 0 0 2.7.7l.2-.1a2 2 0 0 1 2 0l.4.3a2 2 0 0 1 1 1.7v.2a2 2 0 0 0 2 2h.4a2 2 0 0 0 2-2v-.2a2 2 0 0 1 1-1.7l.4-.3a2 2 0 0 1 2 0l.2.1a2 2 0 0 0 2.7-.7l.2-.4a2 2 0 0 0-.7-2.7l-.2-.1a2 2 0 0 1-1-1.7v-.5a2 2 0 0 1 1-1.7l.2-.1a2 2 0 0 0 .7-2.7l-.2-.4a2 2 0 0 0-2.7-.7l-.2.1a2 2 0 0 1-2 0l-.4-.3a2 2 0 0 1-1-1.7V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    berkas: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    komentar: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    fokus: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>'
  };
  const ikon = (nama, ukuran = 18) => {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', ukuran); s.setAttribute('height', ukuran); s.setAttribute('aria-hidden', 'true');
    s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
    s.innerHTML = IK[nama] || ''; return s;
  };
  /* IV-003: satu tombol ikon. label = teks bantuan; nama = objek (satker, kode) untuk aria-label. */
  const tombolIkon = (nama, label, aksi, { objek = '', utama = false, danger = false } = {}) => {
    const b = el('button', 'ak-ikon-aksi' + (utama ? ' ak-ikon-utama' : '') + (danger ? ' ak-ikon-bahaya' : '')); b.type = 'button';
    b.append(ikon(nama), el('span', 'ak-ikon-tip', label));
    b.setAttribute('aria-label', objek ? `${label} ${objek}` : label);
    b.addEventListener('click', (e) => { e.stopPropagation(); aksi && aksi(e); });
    return b;
  };
  /* V-014: terima tombol satu per satu maupun dalam larik. Dulu larik masuk ke append() sebagai satu nilai dan
     berubah menjadi teks "[object HTMLButtonElement],...". Setiap node kini ditambahkan sendiri-sendiri. */
  const deretAksi = (...tombol) => { const w = el('div', 'ak-aksi-ikon'); w.setAttribute('role', 'group'); w.append(...tombol.flat(Infinity).filter((t) => t instanceof Node)); return w; };

  /* IV-005: kontrol berkas berlabel Indonesia. Input asli tetap ada (tersembunyi secara visual) supaya formulir, validasi
     dan pembaca layar tetap bekerja; tombol meneruskan klik ke input. */
  const rapikanBerkas = (inp) => {
    if (!inp || inp.dataset.akBerkas || inp.hidden || inp.closest('[data-ak-berkas-asli]')) return;
    inp.dataset.akBerkas = '1';
    const w = el('span', 'ak-berkas'), b = el('button', 'mi-btn2 ak-berkas-btn'), nama = el('span', 'ak-berkas-nama', 'Belum ada berkas dipilih');
    b.type = 'button'; b.append(ikon('unggah', 16), el('span', '', inp.multiple ? 'Pilih berkas' : 'Pilih berkas'));
    nama.setAttribute('aria-live', 'polite');
    const lbl = inp.getAttribute('aria-label') || (inp.labels && inp.labels[0] && inp.labels[0].textContent.trim()) || 'berkas';
    b.setAttribute('aria-label', 'Pilih ' + lbl.replace(/^Pilih\s+/i, '').slice(0, 80));
    inp.classList.add('ak-berkas-asli'); inp.tabIndex = -1;
    inp.parentNode.insertBefore(w, inp); w.append(inp, b, nama);
    b.addEventListener('click', () => inp.click());
    const segar = () => { const f = [...(inp.files || [])]; nama.textContent = !f.length ? 'Belum ada berkas dipilih' : f.length === 1 ? f[0].name : `${f.length} berkas dipilih`; };
    inp.addEventListener('change', segar);
    /* Saat skrip lain mengosongkan input (value = ''), tampilkan ulang keadaan kosong. */
    const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    try { Object.defineProperty(inp, 'value', { get() { return desc.get.call(this); }, set(v) { desc.set.call(this, v); segar(); }, configurable: true }); } catch (e) { /* abaikan */ }
  };
  const pindaiBerkas = (akar) => (akar.querySelectorAll ? akar.querySelectorAll('input[type=file]') : []).forEach(rapikanBerkas);

  /* IV-005: dialog modal mengunci gulir halaman dan mengembalikan fokus ke pemicu. */
  let pemicu = null;
  document.addEventListener('focusin', (e) => { if (!e.target.closest('dialog')) pemicu = e.target; }, true);
  const awasiDialog = (d) => {
    if (d.dataset.akDlg) return; d.dataset.akDlg = '1';
    new MutationObserver(() => {
      const ada = !!document.querySelector('dialog[open]');
      document.documentElement.classList.toggle('ak-dialog-terbuka', ada);
      if (!d.open && d._akPemicu && document.contains(d._akPemicu)) { try { d._akPemicu.focus(); } catch (e) { /* abaikan */ } d._akPemicu = null; }
      else if (d.open && !d._akPemicu) d._akPemicu = pemicu;
    }).observe(d, { attributes: true, attributeFilter: ['open'] });
  };
  const pindaiDialog = (akar) => (akar.querySelectorAll ? akar.querySelectorAll('dialog') : []).forEach(awasiDialog);

  new MutationObserver((muts) => muts.forEach((m) => m.addedNodes.forEach((n) => {
    if (n.nodeType !== 1) return;
    if (n.matches('input[type=file]')) rapikanBerkas(n); else pindaiBerkas(n);
    if (n.matches('dialog')) awasiDialog(n); else pindaiDialog(n);
  }))).observe(document.body, { childList: true, subtree: true });
  pindaiBerkas(document); pindaiDialog(document);

  /* IV-043: badge frekuensi terpisah dari nama jenis. */
  const FREK_KELAS = { Bulanan: 'bln', Triwulanan: 'tw', Tahunan: 'thn', Lainnya: 'lain' };
  const selJenis = (nama, frek) => {
    const w = el('span', 'ak-jenis-sel'); w.append(el('b', 'ak-jenis-nama', nama));
    if (frek) { const f = el('span', 'ak-frek ak-frek-' + (FREK_KELAS[frek] || 'lain'), frek); f.setAttribute('aria-label', 'Frekuensi ' + frek); w.append(f); }
    return w;
  };

  /* IV-010: badge tindakan dan daduk. Warna hanya penguat; teks label selalu tampil. */
  const TIND = { penjelasan: 'pink', reklasifikasi: 'ungu', reklas: 'ungu', 'jurnal manual': 'jingga', 'koreksi ssbp': 'kuning', progres: 'sian', 'tidak terbit': 'abu' };
  const badgeTindakan = (t) => { const k = Object.entries(TIND).find(([a]) => String(t || '').toLowerCase().startsWith(a)); const b = el('span', 'ak-badge ak-badge-' + (k ? k[1] : 'netral'), t || '—'); return b; };
  const badgeDaduk = (d, syarat) => {
    const v = String(d || '').trim(), l = v.toLowerCase();
    if (!v || v === '—' || v === '-' || /tidak relevan/.test(l)) { const s = el('span', 'ak-badge-pisah', '—'); s.setAttribute('aria-label', 'Daduk tidak relevan'); return s; }
    const kls = /^wajib/.test(l) ? 'merah' : /^opsional/.test(l) ? 'biru' : /bersyarat|^ya bila|^wajib bila/.test(l) ? 'kuning' : 'netral';
    const b = el('span', 'ak-badge ak-badge-' + kls, v.length > 40 ? v.slice(0, 38) + '…' : v); if (syarat || v.length > 40) b.title = syarat || v; return b;
  };

  Object.assign(window.AK, { ikon, tombolIkon, deretAksi, rapikanBerkas, selJenis, badgeTindakan, badgeDaduk });
})();

/* Batch IV IV-048: Mode Fokus dari Studio (bingkai). Sidebar dan bilah atas portal disembunyikan; ada tombol keluar yang terlihat. */
(() => {
  const app = () => document.querySelector('.mi-app');
  let keluar = null;
  const atur = (on, sumber) => {
    const a = app(); if (!a) return;
    a.classList.toggle('ak-mode-fokus', on);
    if (on && !keluar) {
      keluar = document.createElement('button'); keluar.type = 'button'; keluar.className = 'mi-btn2 ak-fokus-keluar'; keluar.textContent = 'Keluar Mode Fokus';
      keluar.addEventListener('click', () => { atur(false); if (sumber) sumber.postMessage({ ak: 'fokus-keluar' }, location.origin); });
      document.body.append(keluar);
    } else if (!on && keluar) { keluar.remove(); keluar = null; }
  };
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || !e.data || e.data.ak !== 'fokus') return;
    const f = [...document.querySelectorAll('iframe')].find((x) => x.contentWindow === e.source); if (!f) return;
    atur(!!e.data.on, e.source);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !keluar || document.querySelector('dialog[open]')) return;
    const f = [...document.querySelectorAll('iframe')].find((x) => x.closest('section:not([hidden])'));
    atur(false); if (f && f.contentWindow) f.contentWindow.postMessage({ ak: 'fokus-keluar' }, location.origin);
  });
})();
