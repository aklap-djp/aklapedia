/* Kerangka portal Aklapedia: sidebar, subnavigasi, topbar, dan halaman modul dari menu.js + konten.js.
   Dimuat sebelum skrip dashboard di index.html, karena skrip itu memakai daftar halaman dari sini. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const MENU = window.AK_MENU || [];
  const KONTEN = window.AK_KONTEN || {};
  const IKON = {
    dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    buku: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
    lk: '<path d="M14 2H5v20h14V7zM14 2v5h5M8 17v-3m4 3v-7m4 7v-5"/>',
    jurnal: '<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M2 6h4M2 10h4M2 14h4M2 18h4"/><path d="M18.4 2.6a2.1 2.1 0 0 1 3 3l-5 5-3.9.9.9-3.9z"/>',
    headset: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    megafon: '<path d="m3 11 18-6v14L3 14z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    rumah: '<path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    kanan: '<path d="m9 18 6-6-6-6"/>',
    bintang: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.100L12 17l-5.4 2.9 1-6.100L3.2 9.500l6.1-.9z"/>',
    keluar: '<path d="M7 17 17 7M8 7h9v9"/>',
    kiri: '<path d="m15 18-6-6 6-6"/>',
    awas: '<path d="M10.3 3.9 2.2 18a2 2 0 0 0 1.7 3h16.200a2 2 0 0 0 1.7-3L13.7 3.900a2 2 0 0 0-3.4 0z"/><path d="M12 9v5M12 17.200h.01"/>',
    kunci: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/>',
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
  const modulDari = (hal) => MENU.find((m) => m.anak.some((a) => a.hal === hal)) || MENU.find((m) => m.id === 'monitor');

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
  const halAman = (u) => typeof u === 'string' && /^#hal=[\w-]+(&[\w-]+=[\w%+.-]+)*$/.test(u);
  const hariIni = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const berakhir = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x.berakhir || '') && x.berakhir < hariIni();
  const terbitan = (k) => [
    ...(k === KONTEN['hal-update'] && t0 && !posisi.contoh ? [{ id: 'posisi-data', judul: `Data telaah per ${posisi.panjang}`, kategori: 'Pemutakhiran Data', terbit: meta.posisi, status: 'published', sumber: 'MyIntress', deskripsi: `Angka di Aklap Monitor memakai data per ${TEKS_POSISI.panjang}.`, tautan: '#hal=beranda' }] : []),
    ...(k.item || [])].filter((x) => x && x.status === 'published' && x.judul).sort((a, b) => String(b.terbit || '').localeCompare(String(a.terbit || '')));

  const tautanKabar = (x, tag = 'span') => {
    const luar = urlAman(x.url), dalam = !luar && halAman(x.tautan), n = el(luar || dalam ? 'a' : tag, '', x.judul);
    if (luar) { n.href = x.url; if (/^https:/i.test(x.url)) { n.target = '_blank'; n.rel = 'noopener noreferrer'; } } else if (dalam) n.href = x.tautan;
    return n;
  };
  const kartu = (x) => {
    const n = el('div', 'ak-materi'), atas = el('div', 'ak-materi-atas'), w = tglPanjang(x.terbit), h = el('h3');
    if (x.penting) atas.append(el('span', 'reg-badge reg-merah', 'Penting'));
    if (x.kategori) atas.append(el('span', 'ak-label', x.kategori));
    if (w) atas.append(el('span', 'ak-materi-tgl', w));
    if (atas.childNodes.length) n.append(atas);
    h.append(tautanKabar(x)); n.append(h);
    if (x.deskripsi) n.append(el('p', '', x.deskripsi));
    const kaki = [x.periode && 'Periode: ' + x.periode, x.berakhir && (berakhir(x) ? 'Berakhir ' : 'Sampai ') + tglPanjang(x.berakhir), x.sumber && 'Sumber: ' + x.sumber].filter(Boolean);
    if (kaki.length) n.append(el('p', 'ak-materi-sumber', kaki.join(' · ')));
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

  const halamanModul = (hal, k, m) => {
    const s = el('section', 'mi-seksi'); s.id = hal; s.setAttribute('data-seksi', ''); s.hidden = true;
    const kepala = el('div', 'mi-head'), teks = el('div', 'mi-head-teks');
    teks.append(el('h1', 'mi-h1', k.judul), el('p', 'mi-lead', k.ket));
    kepala.append(teks); s.append(kepala);
    const semuaItem = terbitan(k), item = semuaItem.filter((x) => !berakhir(x)), arsip = semuaItem.filter(berakhir);
    const panel = el('div', 'mi-card ak-panel');
    const isi = el('div', 'ak-modul-isi'); isi.setAttribute('aria-live', 'polite');
    let kategori = '', q = '';
    const alat = el('div', 'ak-alat-modul');
    const pil = (label, on, klik) => { const b = el('button', 'ak-pil', label); b.type = 'button'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.addEventListener('click', klik); return b; };
    const grup = (label, daftar) => { const g = el('div', 'ak-pils'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label); g.append(...daftar); return g; };
    const pilih = (b) => b.parentNode.querySelectorAll('.ak-pil').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    const gambar = () => {
      const cocok = item.filter((x) => (!kategori || x.kategori === kategori) && (!q || [x.judul, x.deskripsi, x.sumber].some((v) => String(v || '').toLowerCase().includes(q))));
      const out = [];
      if (cocok.length) { const g = el('div', 'ak-grid'); g.append(...cocok.map(kartu)); out.push(g); }
      if (!cocok.length) out.push(kosong(k, m.ikon, item.length > 0));
      isi.replaceChildren(...out);
    };
    if ((k.kategori || []).length) alat.append(grup('Kategori', [['', 'Semua'], ...k.kategori.map((x) => [x, x])].map(([v, label]) =>
      pil(`${label} (${v ? item.filter((x) => x.kategori === v).length : item.length})`, !v, (e) => { kategori = v; pilih(e.currentTarget); gambar(); }))));
    if (item.length) {
      const w = el('div', 'mi-saring-baris'), inp = el('input'); inp.type = 'search'; inp.placeholder = 'Cari di ' + k.judul; inp.setAttribute('aria-label', 'Cari di ' + k.judul);
      inp.addEventListener('input', () => { q = inp.value.trim().toLowerCase(); gambar(); });
      w.append(svg('cari'), inp); alat.append(w);
    }
    if (alat.childNodes.length) panel.append(alat);
    panel.append(isi); s.append(panel);
    gambar();
    if (arsip.length) {
      const d = el('details', 'mi-card aj-lipat ak-arsip'), g = el('div', 'ak-grid'), sm = el('summary', '', `Arsip (${arsip.length})`); sm.append(svg('kanan'));
      g.append(...arsip.map(kartu)); d.append(sm, g); s.append(d);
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
      const tampil = m.anak.filter((a) => !a.sembunyi);
      sub.hidden = tampil.length < 2;
      if (halSub !== m.id) {
        halSub = m.id;
        sub.setAttribute('aria-label', 'Halaman di ' + m.label);
        sub.replaceChildren(...tampil.map((a) => { const t = tautan(a.hal, 'ak-sub'); t.textContent = a.label; return t; }));
      }
      sub.querySelectorAll('.ak-sub').forEach((t) => { if (t.dataset.ke === hal) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
      const on = sub.querySelector('[aria-current]');
      if (on) sub.scrollLeft = on.offsetLeft - sub.offsetLeft - (sub.clientWidth - on.offsetWidth) / 2;
    }
    const judul = document.getElementById('ak-judul');
    if (judul) {
      /* V-003: nama modul singkat di samping hamburger; judul lengkap tetap di konten. */
      const bagian = [m.label];
      const banyak = m.anak.filter((a) => !a.sembunyi).length > 1 || (anak && anak.sembunyi);
      if (hal !== 'beranda' && banyak && anak) bagian.push(anak.label);
      if (rinci) bagian.push(rinci);
      judul.replaceChildren(...bagian.map((b, i) => { const s = el('span', i ? 'ak-remah' : 'ak-top-nama', b); if (i === bagian.length - 1) s.setAttribute('aria-current', 'page'); return s; }));
      document.title = [rinci, banyak && anak ? anak.label : m.label, 'Aklapedia'].filter(Boolean).join(' · ');
    }
    document.querySelectorAll('[data-modul-saja]').forEach((n) => { n.hidden = n.getAttribute('data-modul-saja') !== m.id; });
    document.querySelectorAll('[data-modul-kecuali]').forEach((n) => { n.hidden = n.getAttribute('data-modul-kecuali') === m.id; });
  };

  /* ---------- Satker saya: hanya kode satker, hanya di peramban ini. Ini bukan autentikasi. ---------- */
  const KUNCI_SATKER = 'ak-satker-saya';
  const satkerSaya = {
    baca: () => { try { return localStorage.getItem(KUNCI_SATKER) || ''; } catch (e) { return ''; } },
    simpan: (k) => { try { localStorage.setItem(KUNCI_SATKER, k); return true; } catch (e) { return false; } },
    hapus: () => { try { localStorage.removeItem(KUNCI_SATKER); } catch (e) { /* penyimpanan tidak tersedia */ } }
  };
  const kabarTerbaru = (n) => terbitan(KONTEN['hal-update'] || {}).filter((x) => !berakhir(x)).slice(0, n);

  /* ---------- Saringan tindak lanjut (HOME-01, MON-01). Perlu Tindak Lanjut = baris rincian dalam cakupan yang belum punya
     penjelasan satker pada posisi data ini. Menunggu Verifikasi = penjelasan sudah terkirim; verifikasi penelaah belum ada
     di aplikasi, jadi semua jawaban terkirim dihitung menunggu. Bila status gagal dimuat, saringan tidak diterapkan. ---------- */
  const TL_LABEL = { perlu: 'Perlu Tindak Lanjut', tunggu: 'Menunggu Verifikasi', calk: 'Pengungkapan CaLK', riwayat: 'Riwayat terverifikasi' };
  const statusBaris = (id) => { const t = window.AK.terkirim, b = t && t.baris && t.baris.get(id); return b ? b.status : t && t.ids && t.ids.has(id) ? 'tunggu' : ''; };
  const saringTL = (kode) => {
    const t = window.AK.terkirim;
    if (!TL_LABEL[kode] || !t || t.status !== 'ok') return () => true;
    if ((kode === 'calk' || kode === 'riwayat') && !t.verifikasi) return () => false;
    return { perlu: (x) => ['', 'kembali'].includes(statusBaris(x.id)), tunggu: (x) => statusBaris(x.id) === 'tunggu', riwayat: (x) => statusBaris(x.id) === 'diterima',
      calk: (x) => { const b = t.baris.get(x.id); return !!(b && b.kep && b.kep.perlu_calk) && !(window.AK.calkSelesai && window.AK.calkSelesai(x.id)); } }[kode];
  };
  /* Satker satu cakupan: data yang boleh dibaca (RLS) hanya berisi satu satker. */
  /* M04: identitas satker dari akun (peran dan penugasan satker), bukan dari banyaknya baris rekap. Satker tanpa baris rekap
     tetap melihat identitas unitnya; akun pengelola tidak pernah dianggap satker tunggal walau hanya satu baris terbaca. */
  const satkerTunggal = () => {
    const a = window.AK_AKSES || {}, peran = a.peran || [], ck = (a.cakupan || []).filter((x) => x.scope_type === 'satker' && x.scope_kode);
    const r = (window.MI_DATA || {}).rekap || [];
    if (!a.peran) return r.length === 1 ? r[0] : null; // akses belum dimuat (mode lama/uji tanpa RPC)
    if (peran.includes('super_admin') || peran.includes('admin_aklap') || a.status === 'nasional') return null;
    const kode = [...new Set(ck.map((x) => String(x.scope_kode)))];
    if (kode.length !== 1) return null;
    const baris = r.find((x) => String(x.kode_satker) === kode[0]);
    if (baris) return baris;
    const ref = ((window.MI_DATA || {}).satker || []).find((x) => String(x.kode_satker) === kode[0]) || {};
    return { kode_satker: kode[0], nama_satker: ref.nama_satker || 'Satker ' + kode[0], wilayah: ref.wilayah || '', kode_kanwil: ref.kode_kanwil || '', total: 0, kosong: true };
  };

  /* III-477 A05.3: tujuan video hanya ditampilkan bila tautannya langsung, https, bukan halaman pencarian, dan sudah
     diperiksa pengelola (tanggal). Yang gagal tidak memunculkan tombol; alasannya dicatat untuk pengelola. */
  const videoSah = (x) => {
    const u = String((x && x.nilai) || '').trim();
    if (!u) return { ok: false, alasan: 'Tautan kosong' };
    let url; try { url = new URL(u); } catch (e) { return { ok: false, alasan: 'Tautan rusak' }; }
    if (url.protocol !== 'https:') return { ok: false, alasan: 'Bukan https' };
    const h = url.hostname.replace(/^www\./, ''), p = url.pathname;
    if (/(^|\.)(google|bing)\./.test(h) || /\/(results|search)(\/|$)/.test(p) || url.searchParams.has('search_query') || (url.searchParams.has('q') && !/youtu/.test(h))) return { ok: false, alasan: 'Halaman pencarian, bukan video' };
    if (!x.diperiksa) return { ok: false, alasan: 'Belum diperiksa' };
    return { ok: true, alasan: '' };
  };
  const tautanBermasalah = [];
  const catatTautan = (x, alasan) => { if (!tautanBermasalah.some((t) => t.id === x.id && t.alasan === alasan)) tautanBermasalah.push({ id: x.id, nilai: x.nilai, alasan }); };
  window.AK = { videoSah, tautanBermasalah, catatTautan, satkerSaya, kabarTerbaru, tautanKabar, tglPanjang, semuaHal, modulDari, posisi, teksPosisi: TEKS_POSISI, svg, el, kini, TL_LABEL, saringTL, statusBaris, satkerTunggal };
})();
