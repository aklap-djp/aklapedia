/* Aklap Journal: tab Jurnal Manual (per akun) dan Penelusuran. Isinya dari jurnal-data.js; berkas ini hanya mengatur tampilan. */
(() => {
  const D = window.AK_JURNAL, akar = document.getElementById('aj');
  if (!D || !akar) return;
  const { el, svg } = window.AK;
  const nama = (k) => D.kamus_akun[k] || '';
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  /* JRN-01: tanpa akun prioritas. Kode enam digit (teks bernol depan) diurutkan menaik, termasuk akun baru dan hasil pencarian. */
  const urutKode = (a, b) => String(a).padStart(6, '0').localeCompare(String(b).padStart(6, '0'), 'en', { numeric: true });
  const GRUP = D.jurnal.slice().sort((a, b) => urutKode(a.akun, b.akun));
  const TOTAL = GRUP.reduce((n, g) => n + g.baris.length, 0);

  /* ---------- Pencarian. Angka dicocokkan dengan kode debit/kredit saja; kata pendek seperti "air" harus kata utuh. ---------- */
  const st = { q: '', tab: null };
  const uji = (kode, teks, kata) => { const w = ' ' + norm(teks) + ' '; return kata.every((k) => (/^\d+$/.test(k) ? kode.some((c) => c.startsWith(k)) : k.length <= 3 ? w.includes(' ' + k + ' ') : w.includes(k))); };
  const kataKini = () => norm(st.q).split(' ').filter(Boolean);
  const cariManual = () => { const k = kataKini(); return GRUP.map((g) => ({ g, baris: g.baris.filter((b) => uji([b.debit, b.kredit], [b.transaksi, b.jenis, nama(b.debit), nama(b.kredit)].join(' '), k)) })).filter((x) => x.baris.length); };
  const cariTelusur = () => { const k = kataKini(); return D.penelusuran.filter((p) => { const kode = [...p.akun, ...(p.jejak ? p.jejak.baris.flatMap((b) => [b.debit, b.kredit]) : [])]; return uji(kode, [p.judul, p.tindakan, ...kode.map(nama)].join(' '), k); }); };

  /* ---------- Bagian bersama ---------- */
  const kode = (k) => { const w = el('span', 'aj-kode'), b = el('b', '', k); if (kataKini().some((x) => /^\d+$/.test(x) && k.startsWith(x))) b.className = 'aj-sorot'; w.append(b, el('span', '', nama(k))); return w; };
  const lipat = (judul, ...isi) => { const d = el('details', 'aj-lipat'), s = el('summary', '', judul), w = el('div'); s.append(svg('kanan')); w.append(...isi); d.append(s, w); return d; };
  const rujukan = (ids) => { const ul = el('ul', 'aj-rujukan'); ul.append(...ids.map((id) => { const s = D.sumber[id], li = el('li'), a = el('a', '', s.judul); a.href = s.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; li.append(el('span', 'aj-id', id), a); return li; })); return ul; };
  const detail = (x) => { const d = el('details', 'aj-detail'), s = el('summary', '', 'Bukti dan rujukan'), p = el('p'); s.append(svg('kanan')); p.append(el('b', '', 'Bukti: '), x.bukti); d.append(s, p, rujukan(x.rujukan)); return d; };
  const kepalaTabel = (kolom) => { const th = el('thead'), tr = el('tr'); tr.append(...kolom.map((k) => { const c = el('th', '', k); c.scope = 'col'; return c; })); th.append(tr); return th; };
  const sel = (label, isi, kelas) => { const td = el('td', kelas || ''); td.dataset.l = label; td.append(isi); return td; };

  /* ---------- Jurnal Manual ---------- */
  const buka = new Set(); // Saat pertama masuk semua akun tertutup.
  const kelompok = ({ g, baris }) => {
    const d = el('details', 'aj-akun'), s = el('summary'), t = el('table', 'aj-tabel'), tb = el('tbody'), cari = !!st.q.trim();
    d.dataset.akun = g.akun; d.open = cari || buka.has(g.akun);
    const h = el('h2'); h.append(el('b', '', g.akun), ' ', el('span', '', nama(g.akun)));
    s.append(h, el('span', 'reg-n', String(baris.length)), svg('kanan'));
    if (!cari) d.addEventListener('toggle', () => { if (d.open) buka.add(g.akun); else buka.delete(g.akun); });
    t.setAttribute('aria-label', `Jurnal manual ${g.akun} ${nama(g.akun)}`);
    tb.append(...baris.map((b) => {
      const tr = el('tr'), td = el('td', 'aj-transaksi'), atas = el('div', 'aj-transaksi-atas');
      atas.append(el('b', '', b.transaksi), el('span', 'reg-badge ' + (/^Pembalikan/.test(b.jenis) ? 'reg-kuning' : 'reg-biru'), b.jenis));
      td.append(atas, el('p', '', b.syarat), detail(b));
      tr.append(td, sel('Debit', kode(b.debit)), sel('Kredit', kode(b.kredit)), sel('Dasar nominal', b.dasar, 'aj-dasar'));
      return tr;
    }));
    t.append(kepalaTabel(['Transaksi', 'Debit', 'Kredit', 'Dasar nominal']), tb);
    d.append(s, t); return d;
  };

  /* ---------- Penelusuran: tindakan dan batasan, tanpa perintah rekam ---------- */
  const telusur = (p) => {
    const a = el('article', 'aj-telusur'), h = el('h2', '', p.judul);
    if (p.akun.length) { const k = el('div', 'aj-kode-baris'); k.append(...p.akun.map((x) => { const s = el('span', 'aj-id', x); if (nama(x)) s.title = nama(x); return s; })); a.append(k); }
    a.append(h, el('p', '', p.tindakan));
    if (p.jejak) {
      const w = el('div', 'aj-jejak'), l = el('p', 'aj-kunci'), t = el('table', 'aj-tabel'), tb = el('tbody'); l.append(svg('kunci'), el('b', '', p.jejak.label));
      tb.append(...p.jejak.baris.map((b) => { const tr = el('tr'); tr.append(sel('Tahap', b.tahap), sel('Buku', b.buku), sel('Debit', kode(b.debit)), sel('Kredit', kode(b.kredit))); return tr; }));
      t.setAttribute('aria-label', p.jejak.label); t.append(kepalaTabel(['Tahap', 'Buku', 'Debit', 'Kredit']), tb); w.append(l, t); a.append(w);
    }
    a.append(detail(p)); return a;
  };

  /* ---------- Halaman ---------- */
  const w = el('div', 'reg-wadah'), kepala = el('header', 'reg-kepala'), atas = el('div', 'reg-atas');
  atas.append(el('h1', 'mi-h1', D.judul), el('span', 'reg-badge reg-kuning', 'Draf'));
  const kotak = el('div', 'mi-saring-baris reg-cari'), inp = el('input'); inp.type = 'search'; inp.id = 'aj-cari'; inp.autocomplete = 'off';
  inp.placeholder = 'Cari kode akun, nama akun, atau transaksi'; inp.setAttribute('aria-label', inp.placeholder);
  kotak.append(svg('cari'), inp); kepala.append(atas, el('p', '', D.catatan), kotak);
  const panel = el('div', 'mi-card ak-panel'), tabs = el('div', 'ak-tabs reg-tabs'); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Aklap Journal');
  const TAB = [['manual', 'Jurnal Manual'], ['telusur', 'Penelusuran']];
  const tb = TAB.map(([v, l], i) => {
    const b = el('button', 'ak-tab'); b.type = 'button'; b.id = 'aj-tab-' + v; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'aj-panel'); b.append(l + ' ', el('span', 'reg-n'));
    b.addEventListener('click', () => { st.tab = v; gambar(); });
    b.addEventListener('keydown', (e) => { const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: 1 }[e.key]; if (n === undefined) return; e.preventDefault(); const t = tb[(n + 2) % 2]; t.click(); t.focus(); });
    tabs.append(b); return b;
  });
  const baris = el('div', 'aj-info'), info = el('p', 'mi-note'), semua = el('button', 'mi-lihat'); info.setAttribute('role', 'status'); semua.type = 'button'; semua.id = 'aj-semua';
  semua.addEventListener('click', () => { const penuh = GRUP.every((g) => buka.has(g.akun)); buka.clear(); if (!penuh) GRUP.forEach((g) => buka.add(g.akun)); gambar(); });
  baris.append(info, semua);
  const isi = el('div'); isi.id = 'aj-panel'; isi.setAttribute('role', 'tabpanel');
  const daftar = el('div', 'aj-daftar'); isi.append(baris, daftar); panel.append(tabs, isi);
  const gambar = () => {
    const m = cariManual(), t = cariTelusur(), nm = m.reduce((n, x) => n + x.baris.length, 0), cari = !!st.q.trim();
    /* Tanpa pilihan pengguna, pencarian yang hanya ada di Penelusuran langsung membuka Penelusuran. */
    const tab = st.tab || (!nm && t.length ? 'telusur' : 'manual');
    tb.forEach((b, i) => { const on = TAB[i][0] === tab; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; b.querySelector('.reg-n').textContent = i ? t.length : nm; });
    isi.setAttribute('aria-labelledby', 'aj-tab-' + tab);
    const ringkas = tab !== 'manual' ? '' : cari ? `${m.length} akun · ${nm} jurnal cocok. ` : `${GRUP.length} akun · ${TOTAL} jurnal. `;
    info.textContent = ringkas + (tab === 'manual' ? D.catatan_manual : D.catatan_penelusuran) + (cari && tab === 'telusur' && !nm ? ' Tidak ada jurnal manual untuk pencarian ini.' : '');
    semua.hidden = cari || tab !== 'manual'; semua.textContent = GRUP.every((g) => buka.has(g.akun)) ? 'Tutup semua' : 'Buka semua';
    if (tab === 'manual' ? nm : t.length) { daftar.replaceChildren(...(tab === 'manual' ? m.map(kelompok) : t.map(telusur))); return; }
    const k = el('div', 'ak-kosong'), aksi = el('div', 'mi-alat'), n = tab === 'manual' ? t.length : nm;
    k.append(el('h2', '', n ? `Tidak ada di ${tab === 'manual' ? 'Jurnal Manual' : 'Penelusuran'}` : 'Tidak ditemukan'), el('p', '', n ? `Ada ${n} hasil di ${tab === 'manual' ? 'Penelusuran' : 'Jurnal Manual'}.` : 'Coba kode atau nama akun lain, atau tanyakan ke narahubung di Aklap Care.'), aksi);
    if (n) { const b = el('button', 'mi-btn2', `Buka ${tab === 'manual' ? 'Penelusuran' : 'Jurnal Manual'}`); b.type = 'button'; b.addEventListener('click', () => { st.tab = tab === 'manual' ? 'telusur' : 'manual'; gambar(); tb[tab === 'manual' ? 1 : 0].focus(); }); aksi.append(b); } else {
      const b = el('button', 'mi-btn2', 'Hapus pencarian'), a = el('a', 'mi-btn2 aj-tombol', 'Buka Aklap Care'); b.type = 'button'; b.addEventListener('click', () => { inp.value = st.q = ''; st.tab = null; gambar(); inp.focus(); }); a.href = '#hal=hal-care'; a.setAttribute('data-ke', 'hal-care'); aksi.append(b, a);
    }
    daftar.replaceChildren(k);
  };
  inp.addEventListener('input', () => { st.q = inp.value; if (!st.q.trim()) st.tab = null; gambar(); });

  const lain = el('div', 'mi-card aj-lain');
  const kamus = el('dl', 'aj-kamus'); kamus.append(...Object.entries(D.kamus_akun).map(([a, b]) => { const d = el('div'); d.append(el('dt', '', a), el('dd', '', b)); return d; }));
  const buku = el('ul', 'aj-rujukan'); buku.append(...['ts-041', 'ts-017', 'ts-021'].map((id) => { const e = window.AK_KAMUS.entri.find((x) => x.id === id), li = el('li'), a = el('a', '', e.judul); a.href = '#hal=hal-buku&ts=' + id; a.setAttribute('data-ts', id); li.append(a); return li; }));
  lain.append(lipat('Kamus akun jurnal', kamus), lipat('Rujukan', el('p', 'mi-note', D.catatan_rujukan), rujukan(Object.keys(D.sumber))), lipat('Terkait di Kamus Troubleshooting', buku));
  w.append(kepala, panel, lain); akar.replaceChildren(w); gambar();

  /* Dipakai Kamus Troubleshooting: periksa dulu ada hasilnya, baru tombolnya ditampilkan. */
  const dengan = (q, fn) => { const dulu = st.q; st.q = q; const r = fn(); st.q = dulu; return r; };
  window.AK.jurnalAda = (q) => dengan(q, () => cariManual().length + cariTelusur().length > 0);
  window.AK.bukaJurnal = (q) => { inp.value = st.q = q; st.tab = null; gambar(); window.dash.setParams({ ts: null }); window.miKe('hal-journal'); };
})();
