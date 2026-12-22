/* Kerangka portal Aklapedia: sidebar, subnavigasi, topbar, dan halaman modul dari menu.js + konten.js.
   Dimuat sebelum skrip dashboard di index.html, karena skrip itu memakai daftar halaman dari sini. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const MENU = window.AK_MENU || [];
  const KONTEN = window.AK_KONTEN || {};
  const IKON = {
    dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    buku: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
    lampu: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5A5.6 5.6 0 0 0 18 8 6 6 0 0 0 6 8c0 1.3.5 2.5 1.5 3.5.8.8 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>',
    jurnal: '<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M2 6h4M2 10h4M2 14h4M2 18h4"/><path d="M18.4 2.6a2.1 2.1 0 0 1 3 3l-5 5-3.9.9.9-3.9z"/>',
    kalender: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/>',
    headset: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    toga: '<path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5M22 10v6"/>',
    megafon: '<path d="m3 11 18-6v14L3 14z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    kanan: '<path d="m9 18 6-6-6-6"/>',
    kiri: '<path d="m15 18-6-6 6-6"/>',
    cari: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'
  };
  const svg = (nama, kelas = 'mi-ic') => {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', kelas); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = IKON[nama] || '';
    return s;
  };
  const el = (tag, kelas, teks) => { const n = document.createElement(tag); if (kelas) n.className = kelas; if (teks != null) n.textContent = teks; return n; };
  const semuaHal = MENU.flatMap((m) => m.anak.map((a) => a.hal));
  const modulDari = (hal) => MENU.find((m) => m.anak.some((a) => a.hal === hal)) || MENU[0];

  /* ---------- Posisi data: satu sumber, window.MI_META di index.html ---------- */
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const tgl = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? { y: +m[1], b: +m[2] - 1, h: +m[3] } : null; };
  const tglPanjang = (iso) => { const t = tgl(iso); return t ? `${t.h} ${BULAN[t.b]} ${t.y}` : ''; };
  const meta = window.MI_META || {};
  const t0 = tgl(meta.posisi);
  const posisi = {
    panjang: tglPanjang(meta.posisi),
    pendek: t0 ? `${t0.h} ${BULAN[t0.b].slice(0, 3)} ${t0.y}` : '',
    jam: meta.jam || '',
    contoh: meta.contoh === true
  };
  const TEKS_POSISI = {
    tanggal: posisi.pendek || 'Tanggal data belum diisi',
    jam: posisi.jam,
    panjang: posisi.panjang + (posisi.jam ? ` pukul ${posisi.jam}` : '')
  };
  document.querySelectorAll('[data-posisi]').forEach((n) => { n.textContent = TEKS_POSISI[n.getAttribute('data-posisi')] || ''; });
  document.querySelectorAll('.ak-tgl-jam').forEach((n) => { n.hidden = !posisi.jam; });
  document.querySelectorAll('[data-contoh]').forEach((n) => { n.hidden = !posisi.contoh; });

  /* ---------- Sidebar ---------- */
  const tautan = (hal, kelas) => { const a = el('a', kelas); a.href = '#hal=' + hal; a.setAttribute('data-ke', hal); return a; };
  const nav = document.getElementById('ak-nav');
  if (nav) nav.append(...MENU.map((m) => {
    const li = el('li');
    const a = tautan(m.anak[0].hal, 'ak-menu');
    a.dataset.modul = m.id;
    a.title = `${m.label}: ${m.ket}`;
    a.append(svg(m.ikon, 'mi-ic ak-menu-ikon'), el('span', 'ak-menu-label', m.label));
    li.append(a);
    return li;
  }));

  /* ---------- Halaman modul ---------- */
  const urlAman = (u) => typeof u === 'string' && (/^https:\/\//i.test(u) || (/^[\w./-]+(#[\w-]*)?$/.test(u) && !u.startsWith('//')));
  const terbitan = (k) => (k.item || []).filter((x) => x && x.status === 'published' && x.judul);

  const kartu = (x) => {
    const n = el(urlAman(x.url) ? 'a' : 'div', 'ak-materi');
    if (n.tagName === 'A') { n.href = x.url; if (/^https:/i.test(x.url)) { n.target = '_blank'; n.rel = 'noopener noreferrer'; } }
    const atas = el('div', 'ak-materi-atas');
    if (x.kategori) atas.append(el('span', 'ak-label', x.kategori));
    const w = x.mulai ? tglPanjang(x.mulai) + (x.selesai && x.selesai !== x.mulai ? ' – ' + tglPanjang(x.selesai) : '') : tglPanjang(x.terbit);
    if (w) atas.append(el('span', 'ak-materi-tgl', w));
    if (atas.childNodes.length) n.append(atas);
    n.append(el('h3', '', x.judul));
    if (x.deskripsi) n.append(el('p', '', x.deskripsi));
    if (x.sumber) n.append(el('p', 'ak-materi-sumber', 'Sumber: ' + x.sumber));
    return n;
  };

  const kosong = (k, ikon, adaMateri) => {
    const d = el('div', 'ak-kosong');
    const ik = el('div', 'ak-kosong-ikon'); ik.append(svg(ikon));
    d.append(ik, el('h2', '', adaMateri ? 'Tidak ada materi yang cocok' : 'Materi belum tersedia'),
      el('p', '', adaMateri ? 'Ubah kata pencarian atau pilih kategori lain.' : k.kosong || 'Konten akan ditampilkan setelah materi resmi tersedia dan disetujui.'));
    if (!adaMateri) d.append(el('span', 'ak-status', 'Dalam pengembangan'));
    return d;
  };

  const bulanan = (item) => {
    const kini = new Date();
    let y = kini.getFullYear(), b = kini.getMonth();
    const wadah = el('div', 'ak-kal');
    const kepala = el('div', 'ak-kal-kepala');
    const judul = el('h2', ''); judul.setAttribute('aria-live', 'polite');
    const geser = (ikon, label, n) => {
      const t = el('button', 'mi-btn2 ak-btn-ikon'); t.type = 'button'; t.setAttribute('aria-label', label); t.append(svg(ikon));
      t.addEventListener('click', () => { b += n; if (b < 0) { b = 11; y -= 1; } if (b > 11) { b = 0; y += 1; } gambar(); });
      return t;
    };
    kepala.append(geser('kiri', 'Bulan sebelumnya', -1), judul, geser('kanan', 'Bulan berikutnya', 1));
    const tabel = el('table', 'ak-kal-tabel');
    wadah.append(kepala, tabel);
    const iso = (h) => `${y}-${String(b + 1).padStart(2, '0')}-${String(h).padStart(2, '0')}`;
    const gambar = () => {
      judul.textContent = `${BULAN[b]} ${y}`;
      const th = el('thead'), baris = el('tr');
      [['Sen', 'Senin'], ['Sel', 'Selasa'], ['Rab', 'Rabu'], ['Kam', 'Kamis'], ['Jum', 'Jumat'], ['Sab', 'Sabtu'], ['Min', 'Minggu']].forEach(([s, p]) => {
        const c = el('th', '', s); c.scope = 'col'; c.abbr = p; baris.append(c);
      });
      th.append(baris);
      const tb = el('tbody');
      const awal = (new Date(y, b, 1).getDay() + 6) % 7, jml = new Date(y, b + 1, 0).getDate();
      for (let i = 0; i < awal + jml; i += 7) {
        const tr = el('tr');
        for (let j = 0; j < 7; j += 1) {
          const h = i + j - awal + 1, td = el('td');
          if (h >= 1 && h <= jml) {
            const n = el('span', 'ak-kal-h', h);
            if (y === kini.getFullYear() && b === kini.getMonth() && h === kini.getDate()) { n.classList.add('ak-kal-kini'); n.setAttribute('aria-label', `${h}, hari ini`); }
            td.append(n);
            item.filter((x) => x.mulai && x.mulai <= iso(h) && (x.selesai || x.mulai) >= iso(h)).forEach((x) => td.append(el('span', 'ak-kal-acara', x.judul)));
          }
          tr.append(td);
        }
        tb.append(tr);
      }
      tabel.replaceChildren(th, tb);
    };
    gambar();
    return wadah;
  };

  const halamanModul = (hal, k, m) => {
    const s = el('section', 'mi-seksi'); s.id = hal; s.setAttribute('data-seksi', ''); s.hidden = true;
    const kepala = el('div', 'mi-head'), teks = el('div', 'mi-head-teks');
    teks.append(el('h1', 'mi-h1', k.judul), el('p', 'mi-lead', k.ket));
    kepala.append(teks); s.append(kepala);
    const item = terbitan(k).sort((a, b) => k.kalender ? String(a.mulai).localeCompare(String(b.mulai)) : String(b.terbit || '').localeCompare(String(a.terbit || '')));
    const panel = el('div', 'mi-card ak-panel');
    const isi = el('div', 'ak-modul-isi'); isi.setAttribute('aria-live', 'polite');
    let kategori = '', q = '', tampilan = 'daftar';
    const alat = el('div', 'ak-alat-modul');
    const pil = (label, on, klik) => { const b = el('button', 'ak-pil', label); b.type = 'button'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.addEventListener('click', klik); return b; };
    const grup = (label, daftar) => { const g = el('div', 'ak-pils'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label); g.append(...daftar); return g; };
    const pilih = (b) => b.parentNode.querySelectorAll('.ak-pil').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    const gambar = () => {
      const cocok = item.filter((x) => (!kategori || x.kategori === kategori) && (!q || [x.judul, x.deskripsi, x.sumber].some((v) => String(v || '').toLowerCase().includes(q))));
      const out = [];
      if (tampilan === 'bulan') out.push(bulanan(cocok));
      if (cocok.length && tampilan === 'daftar') { const g = el('div', 'ak-grid'); g.append(...cocok.map(kartu)); out.push(g); }
      if (!cocok.length) out.push(kosong(k, m.ikon, item.length > 0));
      isi.replaceChildren(...out);
    };
    if ((k.kategori || []).length) alat.append(grup('Kategori', [['', 'Semua'], ...k.kategori.map((x) => [x, x])].map(([v, label]) =>
      pil(`${label} (${v ? item.filter((x) => x.kategori === v).length : item.length})`, !v, (e) => { kategori = v; pilih(e.currentTarget); gambar(); }))));
    if (k.kalender) alat.append(grup('Tampilan', [['daftar', 'Daftar'], ['bulan', 'Bulan']].map(([v, label]) => pil(label, v === tampilan, (e) => { tampilan = v; pilih(e.currentTarget); gambar(); }))));
    if (item.length) {
      const w = el('div', 'mi-saring-baris'), inp = el('input'); inp.type = 'search'; inp.placeholder = 'Cari di ' + k.judul; inp.setAttribute('aria-label', 'Cari di ' + k.judul);
      inp.addEventListener('input', () => { q = inp.value.trim().toLowerCase(); gambar(); });
      w.append(svg('cari'), inp); alat.append(w);
    }
    if (alat.childNodes.length) panel.append(alat);
    panel.append(isi); s.append(panel);
    gambar();
    if ((k.rujukan || []).length) {
      const r = el('div', 'ak-rujukan'); r.append(el('h2', '', 'Yang sudah bisa dibuka'));
      const g = el('div', 'ak-grid');
      g.append(...k.rujukan.map((x) => {
        const a = tautan(x.hal, 'ak-rujuk'); if (x.bk) { a.href = '#' + x.bk; a.setAttribute('data-bk', x.bk); }
        const t = el('span', 'ak-rujuk-teks'); t.append(el('b', '', x.label), el('span', '', x.ket || ''));
        a.append(t, svg('kanan'));
        return a;
      }));
      r.append(g); s.append(r);
    }
    return s;
  };
  const tempat = document.getElementById('ak-modul');
  if (tempat) tempat.replaceWith(...semuaHal.filter((h) => KONTEN[h]).map((h) => halamanModul(h, KONTEN[h], modulDari(h))));

  /* ---------- Mengikuti halaman aktif ---------- */
  let halSub = null;
  const kini = (hal, rinci) => {
    const m = modulDari(hal);
    const anak = m.anak.find((a) => a.hal === hal);
    document.querySelectorAll('.ak-menu').forEach((a) => { if (a.dataset.modul === m.id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const sub = document.getElementById('ak-subnav');
    if (sub) {
      sub.hidden = m.anak.length < 2;
      if (halSub !== m.id) {
        halSub = m.id;
        sub.setAttribute('aria-label', 'Halaman di ' + m.label);
        sub.replaceChildren(...m.anak.map((a) => { const t = tautan(a.hal, 'ak-sub'); t.textContent = a.label; return t; }));
      }
      sub.querySelectorAll('.ak-sub').forEach((t) => { if (t.dataset.ke === hal) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
    }
    const judul = document.getElementById('ak-judul');
    if (judul) {
      const bagian = [m.judul || m.label];
      if (hal !== 'beranda' && m.anak.length > 1) bagian.push(anak.label);
      if (rinci) bagian.push(rinci);
      judul.replaceChildren(...bagian.map((b, i) => { const s = el('span', i ? 'ak-remah' : 'ak-top-nama', b); if (i === bagian.length - 1) s.setAttribute('aria-current', 'page'); return s; }));
      document.title = [rinci, m.anak.length > 1 ? anak.label : m.label, 'Aklapedia'].filter(Boolean).join(' · ');
    }
    document.querySelectorAll('[data-modul-saja]').forEach((n) => { n.hidden = n.getAttribute('data-modul-saja') !== m.id; });
    document.querySelectorAll('[data-modul-kecuali]').forEach((n) => { n.hidden = n.getAttribute('data-modul-kecuali') === m.id; });
  };

  window.AK = { semuaHal, modulDari, posisi, teksPosisi: TEKS_POSISI, svg, el, kini };
})();
