/* Aklap Library > Kamus Troubleshooting. Isinya dari kamus-data.js; semua entri memakai enam bagian yang sama. */
(() => {
  const D = window.AK_KAMUS, akar = document.getElementById('ts');
  if (!D || !akar) return;
  const { el, svg } = window.AK;
  const E = D.entri.slice().sort((a, b) => a.judul.localeCompare(b.judul, 'id')), peta = new Map(E.map((e) => [e.id, e]));
  const FREK = new Map(window.miJenis || []);
  const REG = new Map(((window.AK_REGULASI || {}).entri || []).map((r) => [r.id, r]));
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  const { panduanUntuk, akunDari } = window.AK;

  /* ---------- Pencarian: nama, kode akun, singkatan, kata kunci. Tiap kata dicocokkan dari awal kata. ---------- */
  const indeks = new Map(E.map((e) => [e.id, norm([e.id, e.judul, e.kategori, e.deskripsi, ...e.penyebab, ...e.langkah, e.hasil, e.kata_kunci, ...e.jenis, ...e.cocok].join(' ')).split(' ')]));
  const st = { q: '', kategori: '' };
  const cocok = (e, kata) => kata.every((k) => indeks.get(e.id).some((w) => w.startsWith(k) || (/^\d{6}$/.test(k) && /^\d{4,5}$/.test(w) && k.startsWith(w))));
  const cari = () => { const kata = norm(st.q).split(' ').filter(Boolean); return E.filter((e) => (!st.kategori || e.kategori === st.kategori) && cocok(e, kata)); };

  /* ---------- Konteks yang dibawa dari Monitor ---------- */
  let konteks = null;
  const berlaku = (e) => (konteks && konteks.ids.includes(e.id) ? konteks : null);

  /* ---------- Kerangka ---------- */
  const w = el('div', 'reg-wadah ts'), kepala = el('header', 'reg-kepala'), atas = el('div', 'reg-atas');
  atas.append(el('h1', 'mi-h1', D.judul), el('span', 'reg-badge reg-kuning', 'Draf'));
  const kotak = el('div', 'mi-saring-baris reg-cari'), inp = el('input'); inp.type = 'search'; inp.id = 'ts-cari'; inp.autocomplete = 'off';
  inp.placeholder = 'Cari masalah, kode akun, atau singkatan'; inp.setAttribute('aria-label', 'Cari masalah, kode akun, singkatan, atau kata kunci');
  kotak.append(svg('cari'), inp); kepala.append(atas, el('p', '', D.keterangan), el('p', 'reg-kurasi', D.catatan), kotak);
  const panel = el('div', 'mi-card ak-panel'), alat = el('div', 'ts-alat'), sel = el('select', 'ak-select'), info = el('p', 'mi-note'); sel.id = 'ts-kategori'; sel.setAttribute('aria-label', 'Kategori'); info.setAttribute('role', 'status');
  alat.append(sel, info);
  const dua = el('div', 'ts-dua'), nav = el('nav', 'ts-daftar'), ul = el('ul'), rinci = el('article', 'ts-rinci'); nav.setAttribute('aria-label', 'Daftar permasalahan'); nav.append(ul);
  dua.append(nav, rinci); panel.append(alat, dua);
  /* III-289: petunjuk cek transaksi asal dari Aklap Journal (dulu tab Penelusuran). Disaring kata yang sama dengan pencarian di atas. */
  const tl = el('details', 'mi-card aj-lipat ts-telusur'), tlS = el('summary', '', 'Cek transaksi asal'), tlIsi = el('div', 'aj-daftar'), tlInfo = el('p', 'mi-note'); tl.id = 'ts-telusur';
  tlS.append(svg('kanan')); tl.append(tlS, tlInfo, tlIsi);
  const gambarTelusur = () => {
    if (!window.AK.telusurCari) { tl.hidden = true; return; }
    const x = window.AK.telusurCari(st.q); tl.hidden = false;
    tlInfo.textContent = `${x.length} petunjuk. ${window.AK.catatanTelusur || ''}`;
    tlIsi.replaceChildren(...x.map(window.AK.kartuTelusur));
  };
  w.append(kepala, panel, tl); akar.replaceChildren(w);

  const tautan = (e) => { const a = el('a', '', ''); a.href = '#hal=hal-buku&ts=' + e.id; a.setAttribute('data-ts', e.id); return a; };
  const daftar = (isi, tag) => { const n = el(tag); n.append(...isi.map((x) => el('li', '', x.charAt(0).toUpperCase() + x.slice(1)))); return n; };
  const tombol = (teks, klik, kelas = 'mi-btn2') => { const b = el('button', kelas, teks); b.type = 'button'; b.addEventListener('click', klik); return b; };

  const gambarRinci = (e) => {
    if (!e) { rinci.replaceChildren(); return; }
    const k = berlaku(e), h = el('h2', '', e.judul); h.tabIndex = -1;
    const jn = k ? k.jenis : e.jenis.length === 1 ? e.jenis[0] : '', ak = k && k.akun;
    const peta = (t) => (window.AK.dariPeta ? window.AK.dariPeta(t, jn, ak) : []);
    const label = el('div', 'reg-badges'); label.append(el('span', 'reg-badge', e.kategori));
    const frek = [...new Set(e.jenis.map((j) => FREK.get(j)).filter(Boolean))]; if (frek.length) label.append(el('span', 'reg-badge reg-biru', frek.join(', ')));
    if (e.status !== 'final') label.append(el('span', 'reg-badge reg-kuning', 'Draf, perlu validasi'));
    const blok = (n, judul, ...isi) => { const s = el('section', 'ts-blok'), t = el('h3'); t.append(el('span', '', n), judul); s.append(t, ...isi); return s; };
    const kembali = tombol('Semua permasalahan', () => window.dash.setParams({ ts: null })); kembali.classList.add('ts-kembali'); kembali.prepend(svg('kiri'));

    /* 05: dasar hukum hanya dari database Aklap Regulasi; tidak ada pasal yang ditulis tanpa verifikasi. */
    const dl = el('dl', 'ts-dasar'), baris = (a, ...b) => { const d = el('div'), dd = el('dd'); dd.append(...b); d.append(el('dt', '', a), dd); dl.append(d); };
    const dasar = [...new Set([...e.dasar, ...peta('regulasi').map((x) => x.nilai)])].map((id) => REG.get(id)).filter(Boolean);
    if (dasar.length) { const u = el('ul'); u.append(...dasar.map((r) => { const li = el('li'), a = el('a', '', r.nomor); a.href = '#hal=hal-regulasi&reg=' + r.id; a.setAttribute('data-reg', r.id); li.append(a, ' ' + r.judul); if (r.kelompok === 'Arsip') li.append(' ', el('span', 'reg-badge reg-merah', 'Arsip, tidak berlaku')); return li; })); baris('Peraturan terkait', u); } else baris('Peraturan terkait', 'Belum tersedia di Aklap Regulasi.');
    baris('Referensi internal', e.asal);
    const sudah = [...frek.map((f) => `Periodisasi ${f}, sesuai Aklap Monitor.`), ...e.cocok];
    if (sudah.length) { const u = el('ul'); u.append(...sudah.map((x) => el('li', '', x))); baris('Sudah dicocokkan', u); } else baris('Sudah dicocokkan', 'Belum ada.');
    baris('Perlu validasi', [e.perlu, D.belum].filter(Boolean).join(' '));

    const aksi = el('div', 'mi-alat'), kabar = el('p', 'mi-note'); kabar.setAttribute('role', 'status');
    /* III-444: pemetaan pengelola didahulukan; tombol hanya tampil bila tujuannya ada (III-443). */
    const qj = [...peta('jurnal').map((x) => x.nilai), k && k.akun, e.jurnal].find((q) => q && window.AK.jurnalAda(q));
    if (qj) aksi.append(tombol(`Aklap Journal: ${qj}`, () => window.AK.bukaJurnal(qj)));
    peta('video').forEach((x) => { const v = window.AK.videoSah ? window.AK.videoSah(x) : { ok: /^https:\/\//.test(x.nilai) }; if (!v.ok) { if (window.AK.catatTautan) window.AK.catatTautan(x, v.alasan); return; } const a = el('a', 'mi-btn2 aj-tombol', x.label || 'Video panduan'); a.href = x.nilai; a.target = '_blank'; a.rel = 'noopener noreferrer'; if (x.diperiksa) a.title = 'Diperiksa ' + x.diperiksa; aksi.append(a); });
    aksi.append(tombol('Konsultasikan dengan LO', () => window.AK.konsultasi({ ...(k || {}), jenis: k ? k.jenis : e.jenis.length === 1 ? e.jenis[0] : '', topik: e.topik, panduan: e.judul })));
    aksi.append(tombol('Salin ringkasan', async () => {
      let ok = true; try { await navigator.clipboard.writeText([e.judul, e.deskripsi, '', 'Langkah penyelesaian:', ...e.langkah.map((x, i) => `${i + 1}. ${x}`), '', `Indikator penyelesaian: ${e.hasil}`, '', 'Status: draf, perlu validasi. Sumber: Kamus Troubleshooting Aklapedia.'].join('\n')); } catch (x) { ok = false; }
      kabar.textContent = ok ? 'Ringkasan disalin.' : 'Penyalinan tidak tersedia di peramban ini.';
    }));
    const isi = [kembali, label, h];
    if (k) {
      const d = el('div', 'ts-konteks'), t = el('p'); t.append(el('b', '', 'Dari Aklap Monitor: '), [k.nama, k.jenis, k.baris && k.baris.dokumen, k.akun && !String(k.baris.dokumen).includes(k.akun) && 'akun ' + k.akun].filter(Boolean).join(' · ')); d.append(t);
      const lain = k.ids.filter((id) => id !== e.id).map((id) => peta.get(id)); if (lain.length) { const p = el('p'); p.append('Lihat juga: ', ...lain.map((x) => { const a = tautan(x); a.textContent = x.judul; return a; })); d.append(p); }
      d.append(tombol('Kembali ke Monitor', () => { const a = k.asal; konteks = null; window.dash.setParams({ ts: null }); window.miKe(a); }, 'mi-lihat')); isi.push(d);
    }
    isi.push(blok('01', 'Deskripsi', el('p', '', e.deskripsi)), blok('02', 'Penyebab yang perlu diuji', daftar(e.penyebab, 'ul')), blok('03', 'Langkah penyelesaian', daftar(e.langkah, 'ol')), blok('04', 'Indikator penyelesaian', el('p', '', e.hasil + '.')), blok('05', 'Dasar hukum dan referensi', dl), blok('06', 'Materi terkait', aksi, kabar));
    if (!qj) kabar.textContent = 'Belum ada jurnal terkait di Aklap Journal untuk permasalahan ini.';
    rinci.replaceChildren(...isi);
  };

  let tampilId = null;
  const gambar = () => {
    const x = cari(), pilih = window.dash.params().ts, e = x.find((y) => y.id === pilih) || x[0] || null;
    const n = new Map(); E.forEach((y) => n.set(y.kategori, (n.get(y.kategori) || 0) + 1));
    sel.replaceChildren(new Option(`Semua kategori (${E.length})`, ''), ...[...n].sort((a, b) => a[0].localeCompare(b[0], 'id')).map(([v, j]) => new Option(`${v} (${j})`, v))); sel.value = st.kategori;
    info.textContent = `${x.length} permasalahan` + (x.length < E.length ? ` dari ${E.length}` : '');
    ul.replaceChildren(...x.map((y) => { const li = el('li'), a = tautan(y); a.append(el('b', '', y.judul), el('span', '', y.kategori)); if (e && y.id === e.id) a.setAttribute('aria-current', 'true'); li.append(a); return li; }));
    dua.classList.toggle('ts-terpilih', !!(e && pilih === e.id)); alat.classList.toggle('ts-terpilih', !!(e && pilih === e.id));
    if (!x.length) {
      const k = el('div', 'ak-kosong'), al = el('div', 'mi-alat'), a = el('a', 'mi-btn2 aj-tombol', 'Buka Aklap Care'); a.href = '#hal=hal-care'; a.setAttribute('data-ke', 'hal-care');
      al.append(tombol('Hapus pencarian', () => { inp.value = st.q = ''; st.kategori = ''; gambar(); inp.focus(); }), a); k.append(el('h2', '', 'Tidak ditemukan'), el('p', '', 'Coba kata yang lebih pendek, kode akun, atau singkatan lain.'), al); rinci.replaceChildren(k);
    } else gambarRinci(e);
    tampilId = pilih || null;
  };
  inp.addEventListener('input', () => { st.q = inp.value; gambar(); gambarTelusur(); dua.classList.remove('ts-terpilih'); alat.classList.remove('ts-terpilih'); });
  sel.addEventListener('change', () => { st.kategori = sel.value; gambar(); });
  ul.addEventListener('keydown', (ev) => { const s = { ArrowDown: 1, ArrowUp: -1 }[ev.key]; if (!s) return; const a = [...ul.querySelectorAll('a')], i = a.indexOf(document.activeElement); if (i < 0) return; ev.preventDefault(); (a[i + s] || a[i]).focus(); });

  const buka = (id, k) => {
    if (!peta.has(id)) return;
    const diSini = window.dash.params().hal === 'hal-buku'; konteks = k || (konteks && konteks.ids.includes(id) ? konteks : null);
    if (!cari().some((e) => e.id === id)) { st.q = inp.value = ''; st.kategori = ''; }
    window.dash.setParams({ ts: id, reg: null }); window.miKe('hal-buku', { tetap: diSini }); gambar();
    const h = rinci.querySelector('h2'); if (h) { if (!diSini || rinci.getBoundingClientRect().top < 0 || getComputedStyle(nav).display === 'none') rinci.scrollIntoView({ block: 'start' }); h.focus({ preventScroll: true }); }
    const on = ul.querySelector('[aria-current]'); if (on && nav.scrollHeight > nav.clientHeight) { const t = on.offsetTop - nav.offsetTop; if (t < nav.scrollTop || t + on.offsetHeight > nav.scrollTop + nav.clientHeight) nav.scrollTop = t - 40; }
  };
  document.addEventListener('click', (ev) => { const a = ev.target.closest('[data-ts]'); if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return; ev.preventDefault(); buka(a.getAttribute('data-ts')); });
  window.dash.onData(() => { const p = window.dash.params(); if (!p.ts) konteks = null; if ((p.ts || null) !== tampilId) gambar(); });

  /* Dipanggil tombol "Lihat Panduan Penyelesaian" di Monitor. */
  window.AK.bukaPanduan = ({ kode, jenis, baris }) => {
    const ids = panduanUntuk(jenis, baris), s = (window.MI_DATA.rekap.find((r) => r.kode_satker === kode) || {}); if (!ids.length) return;
    buka(ids[0], { ids, kode, nama: s.nama_satker, jenis, baris, akun: akunDari(baris), asal: window.dash.params().hal || 'hal-jenis' });
  };
  window.AK.kamusUntukRegulasi = (id) => E.filter((e) => e.dasar.includes(id)).map((e) => { const a = tautan(e); a.textContent = e.judul; return a; });
  /* Dipanggil Aklap Journal: buka Troubleshooting dengan pencarian yang sama dan bagian Cek transaksi asal terbuka. */
  window.AK.bukaTelusur = (q) => {
    st.q = inp.value = q || ''; st.kategori = ''; window.dash.setParams({ ts: null, reg: null }); window.miKe('hal-buku'); gambar(); gambarTelusur();
    tl.open = true; tl.scrollIntoView({ block: 'start' }); tlS.focus({ preventScroll: true });
  };
  gambar(); gambarTelusur();
})();
