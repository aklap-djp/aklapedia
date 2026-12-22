/* Homepage Aklapedia: pintu ke delapan modul, satker saya, dan kabar terbaru. Angka dashboard sengaja tidak diulang di sini. */
(() => {
  const akar = document.getElementById('depan'); if (!akar) return;
  const { el, svg, satkerSaya, teksPosisi } = window.AK;
  const KET = { monitor: 'Cek Outstanding Issue dan status rekonsiliasi satker', library: 'Kamus Troubleshooting, istilah, dan regulasi', insight: 'Artikel dan pembahasan kasus (dalam pengembangan)', journal: 'Jurnal manual per akun dan penelusuran', calendar: 'Jadwal dan tenggat pelaporan (dalam pengembangan)', care: 'Konsultasi dengan LO pendamping satker', academy: 'Video tutorial dan pembelajaran (dalam pengembangan)', update: 'Pengumuman dan pemutakhiran terbaru' };
  const hero = el('header', 'reg-kepala depan-hero'), t = el('div'), g = el('img'); g.src = document.querySelector('.ak-logo-ikon').getAttribute('src'); g.alt = ''; g.width = 192; g.height = 192;
  const moto = el('p', 'depan-moto', 'Monitor. Learn. Resolve.'), sub = el('p', 'depan-sub', 'Your Accounting & Reporting Hub'); moto.lang = sub.lang = 'en';
  t.append(el('h1', 'mi-h1', 'Aklapedia'), sub, moto); hero.append(t, g);
  const kartu = el('nav', 'depan-kartu'); kartu.setAttribute('aria-label', 'Modul Aklapedia');
  kartu.append(...window.AK_MENU.filter((m) => KET[m.id]).map((m) => { const a = el('a', 'ak-rujuk'), x = el('span', 'ak-rujuk-teks'); a.href = '#hal=' + m.anak[0].hal; a.setAttribute('data-ke', m.anak[0].hal); x.append(el('b', '', m.label), el('span', '', KET[m.id])); a.append(svg(m.ikon, 'mi-ic depan-ikon'), x, svg('kanan')); return a; }));
  const dua = el('div', 'depan-dua'), sat = el('section', 'mi-card'), kab = el('section', 'mi-card'); dua.append(sat, kab); akar.replaceChildren(hero, kartu, dua);
  const gambar = () => {
    const s = ((window.MI_DATA || {}).rekap || []).find((r) => r.kode_satker === satkerSaya.baca());
    const b = el('button', 'mi-btn-utama', s ? 'Buka satker saya' : 'Cari satker'); b.type = 'button'; b.addEventListener('click', () => { if (s) window.AK.bukaSatker(s.kode_satker); else { window.dash.setParams({ satker: null }); window.miKe('hal-satker'); } });
    const al = el('div', 'mi-alat'); al.append(b); if (s) { const h = el('button', 'mi-btn2', 'Hapus'); h.type = 'button'; h.setAttribute('aria-label', 'Hapus satker saya dari peramban ini'); h.addEventListener('click', () => { satkerSaya.hapus(); gambar(); }); al.append(h); }
    sat.replaceChildren(el('h2', '', s ? s.nama_satker : 'Satker Anda'), el('p', 'mi-note', s ? `Kode ${s.kode_satker} · ${s.wilayah}. Data per ${teksPosisi.panjang}.` : 'Cari satker, lalu pilih Ingat satker saya supaya langsung muncul di sini.'), al);
    const kabar = window.AK.kabarTerbaru(3), ul = el('ul', 'depan-kabar');
    ul.append(...kabar.map((x) => { const li = el('li'), a = window.AK.tautanKabar(x); li.append(el('span', 'mi-note', [x.kategori, window.AK.tglPanjang(x.terbit)].filter(Boolean).join(' · ')), a); return li; }));
    const l = el('button', 'mi-lihat', 'Lihat semua'); l.type = 'button'; l.setAttribute('data-ke', 'hal-update');
    kab.replaceChildren(el('h2', '', 'Kabar terbaru'), kabar.length ? ul : el('p', 'mi-note', 'Belum ada kabar.'), l);
  };
  let tadi = false; window.dash.onData(() => { const on = !document.getElementById('hal-home').hidden; if (on && !tadi) gambar(); tadi = on; }); gambar();
})();
