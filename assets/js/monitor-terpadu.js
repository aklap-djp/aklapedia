/* Batch III tahap C: Monitor terpadu (III-394–412, 256–265, 284) untuk Admin Aklap dan Super Admin.
   Satu halaman Monitoring dengan pencarian satker di atas (fungsi Cek Telaah), pilihan cakupan Nasional / Wilayah Saya /
   satu atau beberapa Kanwil, dan tindakan Unduh Excel, Susun Pesan dan Cetak yang mengikuti cakupan yang sama.
   Super Admin juga mendapat halaman Verifikasi (antrean penjelasan satker). Satker satu cakupan tetap memakai Monitor Satker
   (monitor-satker.js). Angka tetap ditampilkan sebagai angka, tanpa diagram batang (keputusan III-395 masih terbuka). */
(() => {
  const sec = document.getElementById('beranda'), AK = window.AK, dash = window.dash;
  if (!sec || !AK || !dash) return;
  const { el } = AK, fmt = (n) => Number(n || 0).toLocaleString('id-ID');
  const D = window.MI_DATA || {}, REKAP = D.rekap || [], RINCIAN = D.rincian || [];
  const peran = (window.AK_AKSES || {}).peran || [];
  const superAdmin = peran.includes('super_admin'), adminAklap = peran.includes('admin_aklap');
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  const JENIS = (window.miJenis || []).map(([j]) => j);
  const tombol = (teks, kelas, klik) => { const b = el('button', kelas, teks); b.type = 'button'; if (klik) b.addEventListener('click', klik); return b; };
  /* M04.1: gabungan unik dari Kanwil yang dibawahi dan wilayah unit yang ditugaskan langsung. */
  const wilayahSaya = () => {
    const a = window.AK_AKSES || {}, k = new Set((a.wilayah || []).map(String)), u = new Set((a.cakupan || []).filter((x) => x.scope_type === 'satker' && x.scope_kode).map((x) => String(x.scope_kode)));
    return [...new Set(REKAP.filter((r) => k.has(String(r.kode_kanwil)) || u.has(String(r.kode_satker))).map((r) => r.wilayah))].sort((a2, b) => a2.localeCompare(b, 'id'));
  };
  AK.wilayahSaya = wilayahSaya;
  const labelCakupan = () => {
    const s = dash.wilSet(); if (!s) return 'Nasional';
    const saya = wilayahSaya();
    if (saya.length && s.size === saya.length && saya.every((w) => s.has(w))) return 'Wilayah Saya (' + saya.join(', ') + ')';
    return s.size === 1 ? [...s][0] : `${s.size} Kanwil: ${[...s].join(', ')}`;
  };

  /* ---------- Kembali ke Monitoring (III-410): cakupan dan saringan ada di alamat; posisi gulir disimpan di sini. ---------- */
  /* M03.1: kueri pencarian dan item asal ikut dicatat supaya Kembali memulihkan fokus ke tempat semula. */
  const balik = { hash: '', y: 0, terakhirY: 0, tampil: !sec.hidden, q: '', asal: null };
  window.addEventListener('scroll', () => { if (!sec.hidden) balik.terakhirY = window.scrollY; }, { passive: true });
  const tinggalkan = (asal) => { balik.hash = location.hash || '#hal=beranda'; balik.y = window.scrollY; const c = document.getElementById('mt-cari'); balik.q = c ? c.value : ''; balik.asal = asal || null; };
  const kunciAsal = (e) => { const tr = e.closest('tr'), li = e.closest('li'), x = tr || li || e; return { draw: (x.closest('[data-draw]') || {}).getAttribute?.('data-draw') || '', teks: (tr ? tr.cells[0] && tr.cells[0].textContent : x.textContent || '').trim().slice(0, 80), id: x.id || '' }; };
  const pulihkanAsal = () => {
    const c = document.getElementById('mt-cari'); if (c && balik.q) c.value = balik.q;
    const a = balik.asal; let t = null;
    if (a && a.cari) t = c;
    else if (a && a.id) t = document.getElementById(a.id);
    else if (a && a.draw) t = [...sec.querySelectorAll(`[data-draw="${a.draw}"] tr, [data-draw="${a.draw}"] li`)].find((x) => ((x.cells ? x.cells[0] && x.cells[0].textContent : x.textContent) || '').trim().slice(0, 80) === a.teks) || null;
    if (t) { const f = t.matches('input,button,a,[tabindex]') ? t : t.querySelector('button,a,[tabindex]') || (t.tabIndex = -1, t); f.focus({ preventScroll: true }); }
    balik.asal = null;
  };
  const satkerSec = document.getElementById('hal-satker');
  const bKembali = tombol('Kembali ke Monitoring', 'mi-btn2 ak-mt-kembali', () => { location.hash = balik.hash || '#hal=beranda'; });
  bKembali.id = 'mt-kembali'; bKembali.hidden = true;
  if (satkerSec && !AK.satkerTunggal()) satkerSec.prepend(bKembali);
  dash.onData(() => {
    const vis = !sec.hidden;
    if (vis && !balik.tampil && balik.hash) { const y = balik.y; balik.hash = ''; pulihkanAsal(); const gulir = () => { try { window.scrollTo(0, y); } catch (e) { /* lingkungan tanpa gulir */ } }; if (window.requestAnimationFrame) requestAnimationFrame(gulir); else setTimeout(gulir, 0); }
    bKembali.hidden = vis || !balik.hash;
    balik.tampil = vis;
  });

  if (!AK.satkerTunggal()) {
    /* ---------- Bilah atas: pencarian, cakupan, tindakan ---------- */
    const bar = el('div', 'mi-card ak-mt'); bar.id = 'ak-mt';
    const lCari = el('div', 'ak-mt-cari'), iCari = el('input', 'ak-input'), saran = el('ul', 'ak-mt-saran');
    iCari.type = 'search'; iCari.id = 'mt-cari'; iCari.placeholder = 'Cari nama atau kode satker'; iCari.autocomplete = 'off';
    iCari.setAttribute('role', 'combobox'); iCari.setAttribute('aria-autocomplete', 'list'); iCari.setAttribute('aria-controls', 'mt-saran'); iCari.setAttribute('aria-expanded', 'false'); iCari.setAttribute('aria-label', 'Cari satker');
    saran.id = 'mt-saran'; saran.setAttribute('role', 'listbox'); saran.hidden = true;
    lCari.append(iCari, saran);
    const grup = el('div', 'ak-mt-cakupan'); grup.setAttribute('role', 'group'); grup.setAttribute('aria-label', 'Cakupan');
    const bNas = tombol('Nasional', 'ak-pil', () => dash.setParams({ wilayah: null })); bNas.id = 'mt-nasional';
    const bSaya = tombol('Wilayah Saya', 'ak-pil', () => { const w = wilayahSaya(); if (w.length) dash.setParams({ wilayah: w.join(';') }); }); bSaya.id = 'mt-saya';
    const det = el('details', 'ak-mt-jamak'), sum = el('summary', 'ak-pil ak-chevron', 'Pilih beberapa Kanwil'), daftar = el('div', 'ak-mt-daftar'), bTerap = tombol('Terapkan', 'mi-btn-utama', () => {
      const pilih = [...daftar.querySelectorAll('input:checked')].map((c) => c.value); dash.setParams({ wilayah: pilih.length ? pilih.join(';') : null }); det.open = false;
    });
    bTerap.id = 'mt-terapkan'; det.append(sum, daftar, bTerap); det.id = 'mt-jamak';
    /* UI03: Esc menutup panel tanpa menghapus pilihan dan mengembalikan fokus ke tombol. Klik di luar juga menutup. */
    det.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && det.open) { ev.preventDefault(); det.open = false; sum.focus(); } });
    document.addEventListener('click', (ev) => { if (det.open && !det.contains(ev.target)) det.open = false; });
    grup.append(bNas, bSaya, det);
    const aksi = el('div', 'ak-mt-aksi');
    const bXls = tombol('Unduh Excel', 'mi-btn2', () => unduhCakupan()); bXls.id = 'mt-unduh';
    const bPesan = tombol('Susun Pesan', 'mi-btn2', () => susunPesan()); bPesan.id = 'mt-pesan';
    const bCetak = tombol('Cetak', 'mi-btn2', () => { try { window.print(); } catch (e) { /* cetak tidak tersedia */ } }); bCetak.id = 'mt-cetak';
    aksi.append(bXls, bPesan, bCetak);
    const ket = el('p', 'mi-note ak-mt-ket'); ket.id = 'mt-ket'; ket.setAttribute('aria-live', 'polite');
    const pesanUnduh = el('p', 'mi-msg mi-pesan-ok'); pesanUnduh.hidden = true;
    bar.append(lCari, grup, aksi, ket, pesanUnduh);
    const kpi = sec.querySelector('.ak-kpis'); if (kpi) sec.insertBefore(bar, kpi); else sec.append(bar);

    /* Pencarian dengan saran (III-408, 409): nama atau kode satker, dalam cakupan aktif lebih dulu. */
    let hasil = [], aktif = -1;
    const keSatker = (r) => { tinggalkan({ cari: true }); iCari.value = ''; tutupSaran(); dash.setParams({ satker: r.kode_satker, jenis: null, saring: null }); AK.ke('hal-satker'); };
    const tutupSaran = () => { saran.hidden = true; iCari.setAttribute('aria-expanded', 'false'); iCari.removeAttribute('aria-activedescendant'); aktif = -1; };
    const gambarSaran = () => {
      const q = norm(iCari.value);
      if (q.length < 2) { hasil = []; tutupSaran(); return; }
      hasil = REKAP.filter((r) => norm(r.nama_satker).includes(q) || String(r.kode_satker).startsWith(q))
        .sort((a, b) => (dash.diWil(b.wilayah) - dash.diWil(a.wilayah)) || a.nama_satker.localeCompare(b.nama_satker, 'id')).slice(0, 8);
      saran.replaceChildren(...(hasil.length ? hasil.map((r, i) => {
        const li = el('li', 'ak-mt-opsi'); li.id = 'mt-opsi-' + i; li.setAttribute('role', 'option'); li.dataset.kode = r.kode_satker;
        li.append(el('b', '', r.nama_satker), el('span', 'mi-note', ` ${r.kode_satker} · ${r.wilayah} · ${fmt(r.total)} Outstanding Issue`));
        li.addEventListener('mousedown', (e) => { e.preventDefault(); keSatker(r); });
        return li;
      }) : [el('li', 'ak-mt-kosong', 'Tidak ada satker yang cocok.')]));
      saran.hidden = false; iCari.setAttribute('aria-expanded', 'true');
    };
    const sorot = (i) => { aktif = i; saran.querySelectorAll('[role=option]').forEach((o, k) => o.setAttribute('aria-selected', k === i ? 'true' : 'false')); if (i >= 0) iCari.setAttribute('aria-activedescendant', 'mt-opsi-' + i); };
    iCari.addEventListener('input', gambarSaran);
    iCari.addEventListener('blur', () => setTimeout(tutupSaran, 150));
    iCari.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' && hasil.length) { e.preventDefault(); sorot(Math.min(aktif + 1, hasil.length - 1)); }
      else if (e.key === 'ArrowUp' && hasil.length) { e.preventDefault(); sorot(Math.max(aktif - 1, 0)); }
      else if (e.key === 'Enter') { const r = hasil[aktif >= 0 ? aktif : 0]; if (r) { e.preventDefault(); keSatker(r); } }
      else if (e.key === 'Escape') tutupSaran();
    });
    /* Klik baris satker di halaman ini juga mencatat posisi gulir. */
    sec.addEventListener('click', (e) => { const x = e.target.closest('[data-draw="tabel-satker-5"] tr, [data-draw="rank-jenis"] li, #ak-semua-jenis'); if (x) tinggalkan(kunciAsal(x)); }, true);

    /* Daftar Kanwil untuk pilihan jamak. */
    const semuaWil = [...new Set(REKAP.map((r) => r.wilayah))].sort((a, b) => a.localeCompare(b, 'id'));
    daftar.replaceChildren(...semuaWil.map((w) => { const l = el('label', 'ak-mt-cek'), c = el('input'); c.type = 'checkbox'; c.value = w; l.append(c, ' ' + w); return l; }));

    /* Cakupan awal (III-405): Admin Aklap membuka wilayah dampingannya; Super Admin nasional. Sekali per sesi. */
    try {
      if (adminAklap && !superAdmin && !dash.params().wilayah && !sessionStorage.getItem('ak-cakupan-awal:' + ((window.AK_PENGGUNA || {}).id || ''))) {
        const w = wilayahSaya(); if (w.length) dash.setParams({ wilayah: w.join(';') });
      }
      sessionStorage.setItem('ak-cakupan-awal:' + ((window.AK_PENGGUNA || {}).id || ''), '1');
    } catch (e) { /* penyimpanan sesi tidak tersedia */ }

    dash.onData(() => {
      const s = dash.wilSet(), saya = wilayahSaya();
      bNas.setAttribute('aria-pressed', s ? 'false' : 'true');
      bSaya.hidden = !saya.length;
      bSaya.setAttribute('aria-pressed', s && saya.length && s.size === saya.length && saya.every((w) => s.has(w)) ? 'true' : 'false');
      daftar.querySelectorAll('input').forEach((c) => { c.checked = !!(s && s.has(c.value)); });
      sum.textContent = s && s.size > 1 ? `${s.size} Kanwil dipilih` : 'Pilih beberapa Kanwil';
      const n = REKAP.filter((r) => dash.diWil(r.wilayah)).length;
      ket.textContent = `Cakupan: ${labelCakupan()} · ${fmt(n)} satker.` + (adminAklap && !superAdmin && !saya.length ? ' Belum ada wilayah dampingan untuk akun ini. Super Admin dapat menugaskannya di halaman Admin.' : '');
      bPesan.disabled = !(s && s.size === 1);
      bPesan.title = bPesan.disabled ? 'Pilih tepat satu Kanwil untuk menyusun pesan pengingat.' : '';
    });

    /* Susun Pesan (III-411): disusun untuk satu Kanwil di Monitoring LO, tidak dikirim otomatis. */
    const susunPesan = () => {
      const s = dash.wilSet(); if (!s || s.size !== 1) return;
      const w = [...s][0];
      if (AK.susunPesan) { AK.susunPesan(w); return; }
      tinggalkan(); AK.ke('hal-lo');
      setTimeout(() => { const b = document.getElementById('lom-buat'); if (b) b.click(); }, 60);
    };

    /* Unduh Excel sesuai cakupan (III-256–265, 284, 403, 411): Rekap di depan, ringkasan per Kanwil, lalu satu sheet per jenis
       yang punya rincian dalam cakupan. Baris judul dibekukan dan kolom tabel diberi saringan. */
    const unduhCakupan = () => {
      const rk = REKAP.filter((r) => dash.diWil(r.wilayah)), s = dash.wilSet(), namaCak = !s ? 'Nasional' : s.size === 1 ? [...s][0] : `${s.size} Kanwil`;
      window.miUnduh(`Outstanding Issue ${namaCak} ${(window.MI_META || {}).posisi || ''}.xlsx`, AK.bukuOI({ kode: rk.map((r) => r.kode_satker), label: labelCakupan(), kanwil: !s || s.size !== 1 }), pesanUnduh);
    };
  }

  /* ---------- Verifikasi (III-412): antrean penjelasan satker untuk Super Admin ---------- */
  const vf = document.getElementById('vf');
  if (vf && superAdmin) {
    const kepala = el('header', 'reg-kepala'); kepala.append(el('h1', 'mi-h1', 'Verifikasi'), el('p', '', 'Penjelasan satker yang menunggu keputusan penelaah. Keputusan tercatat permanen dan terlihat oleh satker.'));
    const ring = el('dl', 'kd-dl'); ring.id = 'vf-ringkas';
    const alat = el('div', 'reg-alat'), sStatus = el('select', 'ak-select'); sStatus.id = 'vf-status'; sStatus.setAttribute('aria-label', 'Status');
    [['semua', 'Semua'], ['tunggu', 'Menunggu verifikasi'], ['kembali', 'Dikembalikan'], ['diterima', 'Diterima']].forEach(([v, l]) => sStatus.append(new Option(l, v)));
    sStatus.value = 'tunggu'; sStatus.hidden = true; alat.append(sStatus);
    /* V-006: empat kartu filter menggantikan dropdown dan rekap bertumpuk; hitungan sebelum saringan status. */
    const IKON_VF = { semua: '<path d="M4 6h16M4 12h16M4 18h16"/>', tunggu: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>', kembali: '<path d="M9 14l-4-4 4-4"/><path d="M5 10h9a5 5 0 010 10h-2"/>', diterima: '<path d="M5 12l4 4 10-10"/>' };
    const deretVf = el('div', 'vf-kartu-deret'); deretVf.setAttribute('role', 'group'); deretVf.setAttribute('aria-label', 'Saring status verifikasi');
    const kartuVf = {};
    [['semua', 'Semua'], ['tunggu', 'Menunggu Verifikasi'], ['kembali', 'Dikembalikan'], ['diterima', 'Diterima']].forEach(([v, l]) => {
      const b = el('button', 'vf-kartu vf-' + v); b.type = 'button'; b.dataset.status = v;
      const ik = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ik.setAttribute('viewBox', '0 0 24 24'); ik.setAttribute('aria-hidden', 'true'); ik.innerHTML = IKON_VF[v];
      const ang = el('b', 'vf-angka', '–'); b.append(ik, el('span', 'vf-teks'), ); b.lastChild.append(ang, el('span', 'vf-label', l));
      b.addEventListener('click', () => { sStatus.value = v; sStatus.dispatchEvent(new Event('change')); });
      kartuVf[v] = { b, ang, l }; deretVf.append(b);
    });
    const w = el('div', 'mi-tablewrap'), t = el('table', 'mi-table'), th = el('thead'), tr = el('tr'), tb = el('tbody'); tb.id = 'vf-isi';
    ['Satker', 'Jenis', 'Dokumen', 'Nilai', 'Penjelasan satker', 'Dikirim', 'Aksi'].forEach((k, i) => { const c = el('th', i === 3 ? 'mi-num' : i === 6 ? 'ak-kolom-aksi' : '', k); c.scope = 'col'; tr.append(c); });
    th.append(tr); t.append(th, tb); w.append(t);
    const kartu = el('section', 'mi-card'); kartu.append(alat, w);
    ring.hidden = true;
    vf.replaceChildren(kepala, deretVf, ring, kartu);
    const petaRin = new Map(RINCIAN.map((x) => [x.id, x])), petaSat = new Map(REKAP.map((r) => [r.kode_satker, r]));
    const wib = (v) => { try { return new Date(v).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' WIB'; } catch (e) { return ''; } };
    /* IV-003: saringan dan posisi gulir dipulihkan setelah kembali dari Buka Satker. */
    try { const v = sessionStorage.getItem('ak-vf-status'); if (v) sStatus.value = v; } catch (e) { /* abaikan */ }
    sStatus.addEventListener('change', () => { try { sessionStorage.setItem('ak-vf-status', sStatus.value); } catch (e) { /* abaikan */ } gambar(); });
    const ingatPosisi = (id) => { try { sessionStorage.setItem('ak-vf-balik', JSON.stringify({ y: window.scrollY, id })); } catch (e) { /* abaikan */ } };
    new MutationObserver(() => {
      if (document.getElementById('hal-verifikasi').hidden) return;
      let b = null; try { b = JSON.parse(sessionStorage.getItem('ak-vf-balik') || 'null'); sessionStorage.removeItem('ak-vf-balik'); } catch (e) { /* abaikan */ }
      if (b) setTimeout(() => { window.scrollTo(0, b.y || 0); tb.querySelector(`[data-id-baris="${b.id}"] .ak-ikon-aksi`)?.focus({ preventScroll: true }); }, 60);
    }).observe(document.getElementById('hal-verifikasi'), { attributes: true, attributeFilter: ['hidden'] });
    const gambar = () => {
      const T = AK.terkirim || {};
      const barisPesan = (teks, ulang) => { const row = el('tr'), td = el('td', 'vf-kondisi', teks); td.colSpan = 7; if (ulang) td.append(' ', tombolUlang()); row.append(td); return row; };
      const tombolUlang = () => { const b = el('button', 'mi-btn2', 'Coba lagi'); b.type = 'button'; b.addEventListener('click', () => { if (AK.muatTL) { T.status = 'memuat'; gambar(); AK.muatTL(); } }); return b; };
      Object.values(kartuVf).forEach((k) => { k.b.setAttribute('aria-pressed', String(k.b.dataset.status === sStatus.value)); k.b.classList.toggle('aktif', k.b.dataset.status === sStatus.value); });
      if (T.status !== 'ok') {
        // V-006: tanpa nol palsu saat memuat atau gagal.
        Object.values(kartuVf).forEach((k) => { k.ang.textContent = '–'; k.b.setAttribute('aria-label', `${k.l}: ${T.status === 'memuat' ? 'memuat' : 'belum dapat dimuat'}`); });
        ring.replaceChildren(el('dt', '', 'Status'), el('dd', '', T.status === 'memuat' ? 'Memuat…' : 'Data tindak lanjut belum dapat dimuat.'));
        tb.replaceChildren(T.status === 'memuat' ? barisPesan('Memuat antrean verifikasi…') : barisPesan('Antrean verifikasi gagal dimuat.', true)); return;
      }
      const semua = [...T.baris].map(([id, b]) => ({ id, b, r: petaRin.get(id) })).filter((x) => x.r);
      const n = (s) => (s === 'semua' ? semua.length : semua.filter((x) => x.b.status === s).length);
      Object.entries(kartuVf).forEach(([v, k]) => { k.ang.textContent = fmt(n(v)); if (!n(v)) k.b.dataset.nol = '1'; else delete k.b.dataset.nol; k.b.setAttribute('aria-label', `${k.l}: ${n(v)} entri`); });
      ring.replaceChildren(...[['Menunggu verifikasi', n('tunggu')], ['Dikembalikan', n('kembali')], ['Diterima', n('diterima')]].flatMap(([a, b]) => [el('dt', '', a), el('dd', '', fmt(b))]));
      if (!T.verifikasi) ring.append(el('dt', '', 'Catatan'), el('dd', '', 'Tabel keputusan belum tersedia di basis data.'));
      const rows = semua.filter((x) => sStatus.value === 'semua' || x.b.status === sStatus.value).sort((a, b) => String(a.b.kirim.created_at).localeCompare(String(b.b.kirim.created_at)));
      /* V-008: urutan antrean (ID) untuk navigasi dalam dialog. */
      const antrean = rows.map((x) => x.r);
      tb.replaceChildren(...(rows.length ? rows.map(({ r, b }) => {
        const s = petaSat.get(r.kode_satker) || {}, row = el('tr'), sel = (v, k) => { const td = el('td', k || ''); if (v instanceof Node) td.append(v); else td.textContent = v == null ? '' : String(v); row.append(td); };
        const nmS = el('div', 'vf-satker'); nmS.append(el('b', '', s.nama_satker || r.kode_satker), el('small', 'mi-note', r.kode_satker)); sel(nmS);
        sel(r.jenis); sel(r.dokumen || ''); sel(r.nilai == null ? '' : fmt(r.nilai), 'mi-num');
        const pj = el('div', 'vf-penjelasan'), pjT = el('p', 'vf-klip', `${b.kirim.status || ''}: ${b.kirim.penjelasan || ''}`); pj.append(pjT);
        if (String(b.kirim.penjelasan || '').length > 180 || /\n/.test(b.kirim.penjelasan || '')) { const sl = el('button', 'mi-konsul', 'Selengkapnya'); sl.type = 'button'; sl.setAttribute('aria-expanded', 'false'); sl.addEventListener('click', () => { const buka = pjT.classList.toggle('vf-buka'); sl.textContent = buka ? 'Ringkas' : 'Selengkapnya'; sl.setAttribute('aria-expanded', String(buka)); }); pj.append(sl); }
        sel(pj);
        const tg = el('div', 'vf-waktu'), wk = wib(b.kirim.created_at); tg.append(el('span', '', wk.replace(/ \d{2}[.:]\d{2} WIB$/, '')), el('small', 'mi-note', (wk.match(/\d{2}[.:]\d{2} WIB$/) || [''])[0])); sel(tg);
        /* IV-003: Verifikasi (utama, hanya membuka formulir), Riwayat, Buka Satker. */
        const nm = s.nama_satker || r.kode_satker; row.dataset.idBaris = r.id;
        const a = AK.deretAksi(
          b.status === 'tunggu' && T.verifikasi && AK.penelaah && AK.penelaah() ? (() => { const v = AK.tombolIkon('verifikasi', 'Verifikasi', () => AK.bukaVerif(r, { antrean, saat: () => gambar() }), { objek: nm, utama: true }); v.classList.add('ak-verif-btn'); return v; })() : null,
          AK.tombolIkon('riwayat', 'Riwayat', () => AK.bukaRiwayat(r), { objek: nm }),
          AK.tombolIkon('satker', 'Buka Satker', () => { ingatPosisi(r.id); dash.setParams({ satker: r.kode_satker, jenis: r.jenis, saring: null }); AK.ke('hal-satker'); }, { objek: nm }));
        sel(a); return row;
      }) : [barisPesan(semua.length ? 'Tidak ada entri pada saringan ini.' : 'Belum ada penjelasan satker yang masuk.')]));
    };
    dash.onData(() => { if (!document.getElementById('hal-verifikasi').hidden) gambar(); });
  }
})();
