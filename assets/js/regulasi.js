/* Aklap Library > Regulasi: pencarian, saringan, arsip, favorit, dan rincian. Isinya dari regulasi-data.js. */
(() => {
  const D = window.AK_REGULASI, akar = document.getElementById('reg');
  if (!D || !akar) return;
  const { el, svg } = window.AK;
  const PER_HAL = 12, KUNCI = 'ak-regulasi-favorit';
  const R = D.entri.filter((r) => r && r.id && r.nomor && r.judul).map((r) => ({ catatan: '', kata_kunci: [], relasi: [], ...r }));
  const peta = new Map(R.map((r) => [r.id, r]));
  if (peta.size !== D.entri.length) console.warn('regulasi-data.js: ada entri dengan id kembar atau tanpa id, nomor, atau judul.');
  const arsip = (r) => r.kelompok === 'Arsip';
  const urlAman = (u) => /^https:\/\//i.test(u || '');
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const tglKurasi = (() => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(D.tanggal_kurasi || ''); return m ? `${+m[3]} ${BULAN[m[2] - 1]} ${m[1]}` : ''; })();

  /* ---------- Relasi: "diubah oleh PMK 41 Tahun 2026" → jenis + entri tujuan bila ada di database ---------- */
  const menurutNomor = R.slice().sort((a, b) => b.nomor.length - a.nomor.length);
  const urai = (teks) => { const t = menurutNomor.find((x) => teks.endsWith(' ' + x.nomor)); return { teks, tujuan: t, jenis: t ? teks.slice(0, -t.nomor.length - 1) : (/^[a-z ]+(?= )/.exec(teks) || [''])[0] }; };
  const relasi = new Map(R.map((r) => [r.id, r.relasi.map(urai)]));
  const masuk = new Map(R.map((r) => [r.id, []]));
  relasi.forEach((daftar, id) => daftar.forEach((x) => { if (x.tujuan) masuk.get(x.tujuan.id).push({ dari: peta.get(id), teks: x.teks }); }));

  /* ---------- Badge: hanya dari field yang ada, tidak ada status yang disimpulkan sendiri ---------- */
  const punya = (r, awal) => r.relasi.some((x) => x.startsWith(awal));
  const perluCek = (r) => r.kelompok === 'Cek naskah' || /(cocokkan|konfirmasi) naskah/i.test(r.catatan);
  const badge = (r) => [
    punya(r, 'dicabut oleh') && ['Dicabut', 'reg-merah'],
    punya(r, 'diganti') && ['Diganti', 'reg-merah'],
    punya(r, 'dicabut sebagian') && ['Dicabut sebagian', 'reg-merah'],
    punya(r, 'diubah oleh') && ['Mengalami perubahan', 'reg-biru'],
    r.kelompok === 'Khusus periode' && ['Khusus periode', 'reg-kuning'],
    perluCek(r) && ['Perlu verifikasi', 'reg-kuning'],
    !['Arsip', 'Khusus periode', 'Cek naskah'].includes(r.kelompok) && [r.kelompok, '']
  ].filter(Boolean);
  const badges = (r) => { const w = el('span', 'reg-badges'); w.append(...badge(r).map(([t, k]) => { const b = el('span', 'reg-badge ' + k, t); if (D.kelompok[t]) b.title = D.kelompok[t]; return b; })); return w; };

  /* ---------- Favorit ---------- */
  const muat = () => { try { const x = JSON.parse(localStorage.getItem(KUNCI) || '[]'); return new Set(Array.isArray(x) ? x : []); } catch (e) { return new Set(); } };
  let favorit = muat();
  const nFavorit = () => R.filter((r) => favorit.has(r.id)).length;
  const kabar = el('p', 'ak-sr'); kabar.setAttribute('role', 'status');
  const tombolFavorit = (r) => {
    const b = el('button', 'reg-favorit'); b.type = 'button'; b.setAttribute('data-fav', r.id);
    const rupa = () => { const on = favorit.has(r.id); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', `Favorit: ${r.nomor}`); b.title = on ? 'Hapus dari favorit' : 'Simpan ke favorit'; };
    b.append(svg('bintang')); rupa();
    b.addEventListener('click', () => {
      favorit = muat();
      const on = !favorit.has(r.id);
      if (on) favorit.add(r.id); else favorit.delete(r.id);
      let ok = true; try { localStorage.setItem(KUNCI, JSON.stringify([...favorit])); } catch (e) { ok = false; }
      kabar.textContent = !ok ? 'Favorit tidak bisa disimpan di peramban ini.' : `${r.nomor} ${on ? 'disimpan ke' : 'dihapus dari'} favorit.`;
      rupa(); if (daftar) daftar.segarkan(st.tab === 'favorit' && !kini);
    });
    return b;
  };

  /* ---------- Pencarian ---------- */
  const norm = (s) => String(s).toLowerCase().replace(/\btahun\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\b0+(?=\d)/g, '');
  const indeks = new Map(R.map((r) => { const semua = norm([r.nomor, r.judul, r.topik, r.kelompok, ...r.kata_kunci, r.catatan, ...r.relasi].join(' ')); return [r.id, { no: norm(r.nomor), judul: norm(r.judul), kunci: norm(r.kata_kunci.join(' | ')), semua, kata: semua.split(' ') }]; }));
  const st = { tab: 'regulasi', q: '', topik: '', kelompok: '', a1: false, hal: 1 };
  const cocok = (i, kata) => kata.every((w, n) => (/^\d+$/.test(w) ? i.kata.includes(w) : w.length <= 3 ? (n === kata.length - 1 ? i.kata.some((x) => x.startsWith(w)) : i.kata.includes(w)) : i.semua.includes(w)));
  const diTab = (r, tab) => (tab === 'arsip' ? arsip(r) : tab === 'favorit' ? favorit.has(r.id) : !arsip(r));
  const cari = (tab) => {
    const q = norm(st.q), kata = q.split(' ').filter(Boolean);
    const urut = (r) => { const i = indeks.get(r.id); return i.no === q ? 0 : i.no.includes(q) ? 1 : (' ' + i.kunci + ' ').includes(' ' + q + ' ') ? 2 : i.judul.includes(q) ? 3 : 4; };
    const x = R.filter((r) => diTab(r, tab) && (!st.topik || r.topik === st.topik) && (!st.kelompok || r.kelompok === st.kelompok) && (!st.a1 || r.lk_djp_2025_A1) && cocok(indeks.get(r.id), kata));
    if (st.a1) x.sort((a, b) => a.lk_djp_2025_A1 - b.lk_djp_2025_A1); else if (q) x.sort((a, b) => urut(a) - urut(b));
    return x;
  };

  /* ---------- Bagian bersama ---------- */
  const ke = (r, teks, kelas) => { const a = el('a', kelas || '', teks); a.href = '#hal=hal-regulasi&reg=' + encodeURIComponent(r.id); a.setAttribute('data-reg', r.id); return a; };
  const chipRelasi = (x) => { const c = /^(dicabut|diganti)/.test(x.teks) ? 'reg-relasi reg-relasi-merah' : 'reg-relasi'; if (x.tujuan) return ke(x.tujuan, x.teks, c); const s = el('span', c + ' reg-relasi-mati', x.teks); s.title = 'Belum ada di database ini'; return s; };
  const sumber = (r) => {
    const w = el('div', 'reg-sumber');
    if (urlAman(r.url)) { const a = el('a', 'mi-btn2', 'Buka sumber'); a.href = r.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.setAttribute('aria-label', `Buka sumber ${r.nomor} di ${r.jenis_sumber}, tab baru`); a.append(svg('keluar')); w.append(a); }
    w.append(el('span', 'reg-asal', r.jenis_sumber || 'Sumber belum diisi'));
    return w;
  };

  /* ---------- Daftar ---------- */
  let daftar = null, gulir = 0, terakhir = null, kini;
  const buatDaftar = () => {
    const w = el('div', 'reg-wadah');
    const kepala = el('header', 'reg-kepala'), teks = el('div');
    teks.append(el('h1', 'mi-h1', 'Regulasi'), el('p', '', 'Rujukan akuntansi dan pelaporan keuangan untuk satker DJP.'), el('p', 'reg-kurasi', `${R.length} dokumen${tglKurasi ? ' · Kurasi ' + tglKurasi : ''}`));
    const kotak = el('div', 'mi-saring-baris reg-cari'), inp = el('input'); inp.type = 'search'; inp.id = 'reg-cari'; inp.autocomplete = 'off';
    inp.placeholder = 'Cari nomor, judul, akun, atau masalah satker…'; inp.setAttribute('aria-label', 'Cari regulasi menurut nomor, judul, kata kunci, atau masalah satker');
    kotak.append(svg('cari'), inp);
    const cepat = el('div', 'reg-cepat'); cepat.append(el('span', '', 'Masalah umum:'));
    (D.akses_cepat || []).forEach((q) => { const b = el('button', '', q); b.type = 'button'; b.addEventListener('click', () => { inp.value = st.q = q; ubah(); }); cepat.append(b); });
    kepala.append(teks, kotak, cepat);

    const utama = el('section', 'reg-utama'), ut = R.filter((r) => r.prioritas).sort((a, b) => a.prioritas - b.prioritas);
    const uk = el('div', 'reg-utama-atas'), ug = el('ol'), lebih = el('button', 'mi-lihat'); lebih.type = 'button'; ug.id = 'reg-utama-daftar'; lebih.setAttribute('aria-controls', ug.id);
    uk.append(el('h2', '', 'Regulasi utama'), lebih);
    ug.append(...ut.map((r) => { const li = el('li'), a = ke(r, null); a.append(el('b', '', r.nomor), el('span', '', r.judul)); li.append(a); return li; }));
    const buka = (on) => { ug.classList.toggle('reg-ringkas', !on); lebih.setAttribute('aria-expanded', on ? 'true' : 'false'); lebih.textContent = on ? 'Ringkas' : `Lihat semua (${ut.length})`; };
    lebih.addEventListener('click', () => buka(ug.classList.contains('reg-ringkas'))); buka(false); lebih.hidden = ut.length <= 6;
    utama.append(uk, ug);

    const panel = el('div', 'mi-card ak-panel'), tabs = el('div', 'ak-tabs reg-tabs'); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Kumpulan regulasi');
    const TAB = [['regulasi', 'Regulasi'], ['arsip', 'Arsip Regulasi'], ['favorit', 'Favorit']];
    const tb = TAB.map(([v, l], i) => {
      const b = el('button', 'ak-tab'); b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'reg-tab-' + v; b.setAttribute('aria-controls', 'reg-panel');
      b.append(l + ' ', el('span', 'reg-n'));
      b.addEventListener('click', () => { st.tab = v; ubah(); });
      b.addEventListener('keydown', (e) => { const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TAB.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); const t = tb[(n + TAB.length) % TAB.length]; t.click(); t.focus(); });
      tabs.append(b); return b;
    });
    const alat = el('div', 'reg-alat');
    const pilih = (id, label) => { const s = el('select', 'ak-select'); s.id = id; s.setAttribute('aria-label', label); alat.append(s); return s; };
    const sT = pilih('reg-topik', 'Kategori'), sK = pilih('reg-kelompok', 'Kelompok dokumen');
    sT.addEventListener('change', () => { st.topik = sT.value; ubah(); }); sK.addEventListener('change', () => { st.kelompok = sK.value; ubah(); });
    const a1 = el('button', 'ak-pil', 'Butir A.1 LK DJP 2025'); a1.type = 'button'; a1.title = 'Hanya regulasi yang tercantum di CaLK A.1 LK DJP 2025 audited, urut nomor butir'; a1.addEventListener('click', () => { st.a1 = !st.a1; ubah(); }); alat.append(a1);
    const baris = el('div', 'aj-info'), info = el('p', 'mi-note'); info.setAttribute('role', 'status');
    const hapus = el('button', 'mi-lihat', 'Hapus saringan'); hapus.type = 'button'; hapus.id = 'reg-reset';
    const reset = () => { st.q = st.topik = st.kelompok = ''; st.a1 = false; inp.value = ''; ubah(); };
    hapus.addEventListener('click', () => { reset(); inp.focus(); }); baris.append(info, hapus);
    const isi = el('div'); isi.id = 'reg-panel'; isi.setAttribute('role', 'tabpanel');
    const ul = el('ul', 'reg-daftar'), nihil = el('div', 'ak-kosong'), hal = el('nav', 'reg-hal'); hal.setAttribute('aria-label', 'Halaman daftar regulasi');
    isi.append(alat, baris, ul, nihil, hal); panel.append(tabs, isi);

    const tentang = el('div', 'mi-card aj-lain'), d = el('details', 'aj-lipat'), sm = el('summary', '', 'Tentang database, sumber, dan cara membaca label'), dt = el('div', 'reg-tentang');
    sm.append(svg('kanan')); dt.append(el('p', '', D.cakupan), el('p', '', D.keterangan));
    const dl = el('dl'); Object.entries(D.kelompok).forEach(([k, v]) => { const x = el('div'); x.append(el('dt', '', k), el('dd', '', v)); dl.append(x); });
    const ps = el('p'); ps.append('Sumber pembanding: '); Object.entries(D.sumber_pembanding || {}).forEach(([k, u], i) => { if (i) ps.append(' · '); const a = el('a', '', k); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; ps.append(a); });
    dt.append(dl, el('p', '', 'Badge Mengalami perubahan, Dicabut, dan Diganti dibaca dari relasi antarregulasi. Badge Perlu verifikasi dibaca dari kelompok Cek naskah atau catatan yang meminta naskah dicocokkan. Favorit hanya tersimpan di peramban ini.'), ps);
    d.append(sm, dt); tentang.append(d);

    const butir = (r) => {
      const li = el('li', 'reg-butir'), kiri = el('div', 'reg-isi'), atas = el('div', 'reg-atas');
      atas.append(el('span', 'reg-nomor', r.nomor), badges(r));
      const h = el('h3'); h.append(ke(r, r.judul));
      kiri.append(atas, h);
      if (r.catatan) kiri.append(el('p', 'reg-catatan', r.catatan));
      const rel = relasi.get(r.id);
      if (rel.length) { const x = el('div', 'reg-relasis'); x.append(...rel.slice(0, 3).map(chipRelasi)); if (rel.length > 3) x.append(ke(r, `+${rel.length - 3} relasi`, 'reg-relasi')); kiri.append(x); }
      kiri.append(el('p', 'reg-meta', [r.topik, r.lk_djp_2025_A1 ? `A.1 butir ${r.lk_djp_2025_A1}` : ''].filter(Boolean).join(' · ')));
      const kanan = el('div', 'reg-aksi'); kanan.append(tombolFavorit(r), sumber(r));
      li.append(kiri, kanan); return li;
    };
    const halaman = (n) => {
      hal.hidden = n < 2; if (n < 2) { hal.replaceChildren(); return; }
      const b = (t, p, label) => { const x = el('button', '', t); x.type = 'button'; x.disabled = p < 1 || p > n; if (label) x.setAttribute('aria-label', label); if (p === st.hal && !label) x.setAttribute('aria-current', 'page'); x.addEventListener('click', () => { st.hal = p; gambar(); tabs.scrollIntoView({ block: 'start' }); const k = hal.querySelector('[aria-current]'); if (k) k.focus({ preventScroll: true }); }); return x; };
      const out = [b('‹', st.hal - 1, 'Halaman sebelumnya')]; let lalu = 0;
      for (let i = 1; i <= n; i += 1) if (i === 1 || i === n || Math.abs(i - st.hal) <= 1) { if (lalu && i - lalu > 1) out.push(el('span', '', '…')); out.push(b(String(i), i)); lalu = i; }
      hal.replaceChildren(...out, b('›', st.hal + 1, 'Halaman berikutnya'));
    };
    const opsi = (s, semua, f, nilai) => {
      const n = new Map(); R.filter((r) => diTab(r, st.tab)).forEach((r) => n.set(r[f], (n.get(r[f]) || 0) + 1));
      if (nilai && !n.has(nilai)) n.set(nilai, 0);
      s.replaceChildren(new Option(semua, ''), ...[...n].sort((a, b) => String(a[0]).localeCompare(b[0], 'id')).map(([v, j]) => new Option(`${v} (${j})`, v))); s.value = nilai;
    };
    const hitungTab = () => tb.forEach((b, i) => { const v = TAB[i][0], on = v === st.tab; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; b.querySelector('.reg-n').textContent = v === 'favorit' ? nFavorit() : R.filter((r) => diTab(r, v)).length; });
    const gambar = () => {
      hitungTab(); opsi(sT, 'Semua kategori', 'topik', st.topik); opsi(sK, 'Semua kelompok', 'kelompok', st.kelompok);
      a1.setAttribute('aria-pressed', st.a1 ? 'true' : 'false'); isi.setAttribute('aria-labelledby', 'reg-tab-' + st.tab);
      const x = cari(st.tab), n = Math.ceil(x.length / PER_HAL), aktif = !!(st.q.trim() || st.topik || st.kelompok || st.a1);
      st.hal = Math.min(Math.max(1, st.hal), Math.max(1, n));
      const awal = (st.hal - 1) * PER_HAL;
      utama.hidden = aktif || st.tab !== 'regulasi';
      hapus.hidden = !aktif;
      info.replaceChildren(x.length ? `${awal + 1}–${Math.min(awal + PER_HAL, x.length)} dari ${x.length} dokumen` : '0 dokumen');
      const lain = st.tab === 'regulasi' ? 'arsip' : 'regulasi', nl = aktif ? cari(lain).length : 0;
      if (nl) { const b = el('button', 'mi-lihat', `${nl} hasil di ${lain === 'arsip' ? 'Arsip Regulasi' : 'Regulasi'}`); b.type = 'button'; b.addEventListener('click', () => { st.tab = lain; ubah(); document.getElementById('reg-tab-' + lain).focus(); }); info.append(' · ', b); }
      ul.replaceChildren(...x.slice(awal, awal + PER_HAL).map(butir)); ul.hidden = !x.length;
      nihil.hidden = x.length > 0;
      if (!x.length) nihil.replaceChildren(...(st.tab === 'favorit' && !aktif
        ? [el('h2', '', 'Belum ada favorit'), el('p', '', 'Tekan tanda bintang pada regulasi untuk menyimpannya di sini.')]
        : [el('h2', '', 'Regulasi tidak ditemukan'), el('p', '', 'Coba kata yang lebih pendek, atau hapus saringan.')]));
      halaman(n);
    };
    const ubah = () => { st.hal = 1; gambar(); };
    inp.addEventListener('input', () => { st.q = inp.value; ubah(); });
    w.append(kepala, utama, panel, tentang);
    gambar();
    return { w, segarkan: (penuh) => { if (penuh) { gambar(); tb[2].focus(); } else hitungTab(); }, gambar };
  };

  /* ---------- Rincian: #hal=hal-regulasi&reg=<id> ---------- */
  const buatRinci = (r) => {
    const w = el('article', 'aj-rinci reg-rinci'), nav = el('div', 'aj-nav'), kembali = el('button', 'mi-btn2', 'Semua regulasi'); kembali.type = 'button'; kembali.id = 'reg-kembali'; kembali.prepend(svg('kiri'));
    kembali.addEventListener('click', () => window.dash.setParams({ reg: null }));
    nav.append(kembali, tombolFavorit(r));
    const kepala = el('header', 'reg-kepala'), atas = el('div', 'reg-atas'), h = el('h1', 'mi-h1', r.judul); h.tabIndex = -1;
    atas.append(el('span', 'reg-nomor', r.nomor), badges(r)); kepala.append(atas, h);
    const k = el('div', 'mi-card aj-kartu'), blok = (j, ...x) => { const s = el('section', 'aj-blok'); s.append(el('h2', '', j), ...x); k.append(s); };
    const awas = [];
    if (arsip(r)) awas.push(D.kelompok.Arsip);
    if (perluCek(r) && D.kelompok['Cek naskah'] && r.kelompok === 'Cek naskah') awas.push(D.kelompok['Cek naskah']);
    if (r.kelompok === 'Khusus periode') awas.push(D.kelompok['Khusus periode']);
    if (r.catatan || awas.length) {
      const a = el('div', awas.length || perluCek(r) ? 'aj-perhatian' : 'reg-catat'), t = el('div'); t.append(el('h2', '', 'Catatan'), ...[r.catatan, ...awas].filter(Boolean).map((x) => el('p', '', x)));
      if (awas.length || perluCek(r)) a.append(svg('awas')); a.append(t); k.append(a);
    }
    const rel = relasi.get(r.id), sudah = new Set(rel.map((x) => x.tujuan && x.tujuan.id)), balik = masuk.get(r.id).filter((x) => !sudah.has(x.dari.id));
    const grup = (daftarX) => { const g = new Map(); daftarX.forEach((x) => { if (!g.has(x.jenis)) g.set(x.jenis, []); g.get(x.jenis).push(x); }); const dl = el('dl', 'reg-grup'); g.forEach((v, j) => { const x = el('div'), dd = el('dd', 'reg-relasis'); x.append(el('dt', '', j.charAt(0).toUpperCase() + j.slice(1)), dd); dd.append(...v.map((y) => { const c = chipRelasi(y); if (y.tujuan) { c.textContent = y.tujuan.nomor; c.title = y.tujuan.judul; } else c.textContent = y.teks.slice(j.length + 1); return c; })); dl.append(x); }); return dl; };
    if (rel.length) blok('Relasi antarregulasi', grup(rel));
    if (balik.length) { const x = el('ul', 'reg-balik'); x.append(...balik.map((b) => { const li = el('li'); li.append(ke(b.dari, b.dari.nomor), ' ' + b.teks); return li; })); blok('Disebut oleh dokumen lain', x); }
    const dl = el('dl', 'reg-data'), data = (a, b) => { if (!b) return; const x = el('div'), dd = el('dd'); dd.append(b); x.append(el('dt', '', a), dd); dl.append(x); };
    data('Kategori', r.topik); data('Kelompok dokumen', r.kelompok); data('Mulai menurut JDIH', r.mulai_menurut_jdih); data('CaLK A.1 LK DJP 2025', r.lk_djp_2025_A1 ? `Butir ${r.lk_djp_2025_A1}` : ''); data('Urutan regulasi utama', r.prioritas ? String(r.prioritas) : '');
    data('Dikurasi', tglKurasi); data('Status keberlakuan', arsip(r) ? 'Dicabut atau diganti. Lihat relasi antarregulasi.' : punya(r, 'dicabut') || punya(r, 'diganti') ? 'Ada pencabutan atau penggantian. Lihat relasi antarregulasi.' : 'Belum diverifikasi per dokumen. Periksa naskah di sumber resminya.');
    blok('Data dokumen', dl);
    const terkait = window.AK.kamusUntukRegulasi ? window.AK.kamusUntukRegulasi(r.id) : [];
    if (terkait.length) { const x = el('ul', 'reg-balik'); x.append(...terkait.map((a) => { const li = el('li'); li.append(a); return li; })); blok('Terkait di Kamus Troubleshooting', x); }
    if (r.kata_kunci.length) { const x = el('div', 'reg-relasis'); x.append(...r.kata_kunci.map((t) => el('span', 'reg-kunci', t))); blok('Kata kunci', x); }
    const u = el('p', 'reg-url', r.url || ''); blok('Sumber', sumber(r), u);
    k.append(el('p', 'mi-note', D.keterangan));
    w.append(nav, kepala, k); return w;
  };

  const tampil = () => {
    const p = window.dash.params(), id = peta.has(p.reg) ? p.reg : '';
    if (id === kini) return;
    const dulu = kini; kini = id;
    if (!id) {
      if (!daftar) daftar = buatDaftar(); else daftar.gambar();
      akar.replaceChildren(daftar.w, kabar);
      if (dulu && p.hal === 'hal-regulasi') { window.scrollTo({ top: gulir }); const a = [...daftar.w.querySelectorAll('[data-reg]')].find((x) => x.getAttribute('data-reg') === terakhir); if (a) a.focus({ preventScroll: true }); }
      return;
    }
    const r = buatRinci(peta.get(id)); akar.replaceChildren(r, kabar);
    if (dulu !== undefined) { window.scrollTo({ top: 0 }); r.querySelector('h1').focus({ preventScroll: true }); }
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-reg]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!kini) { gulir = window.scrollY; terakhir = a.getAttribute('data-reg'); }
    window.dash.setParams({ reg: a.getAttribute('data-reg') });
    window.miKe('hal-regulasi', { tetap: true });
  });
  window.dash.onData(tampil);
  tampil();
})();
