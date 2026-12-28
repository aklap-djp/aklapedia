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
  const wilayahSaya = () => { const k = new Set(((window.AK_AKSES || {}).wilayah || []).map(String)); return [...new Set(REKAP.filter((r) => k.has(String(r.kode_kanwil))).map((r) => r.wilayah))].sort((a, b) => a.localeCompare(b, 'id')); };
  const labelCakupan = () => {
    const s = dash.wilSet(); if (!s) return 'Nasional';
    const saya = wilayahSaya();
    if (saya.length && s.size === saya.length && saya.every((w) => s.has(w))) return 'Wilayah Saya (' + saya.join(', ') + ')';
    return s.size === 1 ? [...s][0] : `${s.size} Kanwil: ${[...s].join(', ')}`;
  };

  /* ---------- Kembali ke Monitoring (III-410): cakupan dan saringan ada di alamat; posisi gulir disimpan di sini. ---------- */
  const balik = { hash: '', y: 0, terakhirY: 0, tampil: !sec.hidden };
  window.addEventListener('scroll', () => { if (!sec.hidden) balik.terakhirY = window.scrollY; }, { passive: true });
  const tinggalkan = () => { balik.hash = location.hash || '#hal=beranda'; balik.y = window.scrollY; };
  const satkerSec = document.getElementById('hal-satker');
  const bKembali = tombol('Kembali ke Monitoring', 'mi-btn2 ak-mt-kembali', () => { location.hash = balik.hash || '#hal=beranda'; });
  bKembali.id = 'mt-kembali'; bKembali.hidden = true;
  if (satkerSec && !AK.satkerTunggal()) satkerSec.prepend(bKembali);
  dash.onData(() => {
    const vis = !sec.hidden;
    if (vis && !balik.tampil && balik.hash) { const y = balik.y; balik.hash = ''; requestAnimationFrame(() => window.scrollTo(0, y)); }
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
    const keSatker = (r) => { tinggalkan(); iCari.value = ''; tutupSaran(); dash.setParams({ satker: r.kode_satker, jenis: null, saring: null }); AK.ke('hal-satker'); };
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
    sec.addEventListener('click', (e) => { if (e.target.closest('[data-draw="tabel-satker-5"] tr, [data-draw="rank-jenis"] li, #ak-semua-jenis')) tinggalkan(); }, true);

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
      const rk = REKAP.filter((r) => dash.diWil(r.wilayah)).slice().sort((a, b) => a.wilayah.localeCompare(b.wilayah, 'id') || a.nama_satker.localeCompare(b.nama_satker, 'id'));
      const kode = new Set(rk.map((r) => r.kode_satker)), peta = new Map(rk.map((r) => [r.kode_satker, r]));
      const kepala = [['Aklapedia: Monitoring dan Telaah Akuntansi'], ['Data telaah MyIntress per ' + AK.teksPosisi.panjang], ['Cakupan', labelCakupan()], []];
      const kol = (n) => { let s = ''; n += 1; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
      const sheet = (nama, judul, baris, lebar) => ({ nama, baris: [...kepala, judul, ...baris], lebar, beku: kepala.length + 1, filter: `A${kepala.length + 1}:${kol(judul.length - 1)}${kepala.length + 1 + baris.length}` });
      const sh = [];
      sh.push(sheet('Rekap', ['No', 'Kode satker', 'Nama satker', 'Kanwil atau unit', 'Status rekonsiliasi', 'Total Outstanding Issue', ...JENIS],
        rk.map((r, i) => [i + 1, r.kode_satker, r.nama_satker, r.wilayah, r.status_rekon || '', Number(r.total) || 0, ...JENIS.map((j) => Number(r[j]) || 0)]), [6, 12, 40, 30, 22, 14, ...JENIS.map(() => 12)]));
      const perW = new Map(); rk.forEach((r) => { if (!perW.has(r.wilayah)) perW.set(r.wilayah, []); perW.get(r.wilayah).push(r); });
      const jumlah = (v, f) => v.reduce((s, x) => s + (Number(f(x)) || 0), 0);
      const barisW = [...perW].map(([w, v]) => [w, v.length, v.filter((r) => Number(r.total) > 0).length, jumlah(v, (r) => r.total), ...JENIS.map((j) => jumlah(v, (r) => r[j]))]);
      barisW.push(['Jumlah', rk.length, rk.filter((r) => Number(r.total) > 0).length, jumlah(rk, (r) => r.total), ...JENIS.map((j) => jumlah(rk, (r) => r[j]))]);
      sh.push(sheet('Kanwil', ['Kanwil atau unit', 'Satker', 'Satker dengan Outstanding Issue', 'Total Outstanding Issue', ...JENIS], barisW, [32, 10, 16, 14, ...JENIS.map(() => 12)]));
      const angka = (v) => { if (v == null || v === '') return ''; const n = Number(v); return isFinite(n) && /^-?\d+(\.\d+)?$/.test(String(v).trim()) ? n : String(v); };
      JENIS.forEach((j) => {
        const rows = RINCIAN.filter((x) => x.jenis === j && kode.has(x.kode_satker));
        if (!rows.length) return;
        sh.push(sheet(j.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31), ['Kode satker', 'Nama satker', 'Kanwil atau unit', 'Dokumen', 'Tanggal', 'Uraian', 'Tindakan', 'Nilai'],
          rows.map((x) => { const s = peta.get(x.kode_satker) || {}; return [x.kode_satker, s.nama_satker || '', s.wilayah || '', x.dokumen == null ? '' : String(x.dokumen), x.tanggal || '', x.uraian || '', x.tindakan || '', angka(x.nilai)]; }),
          [12, 34, 28, 28, 12, 60, 50, 18]));
      });
      const s = dash.wilSet(), namaCak = !s ? 'Nasional' : s.size === 1 ? [...s][0] : `${s.size} Kanwil`;
      window.miUnduh(`Outstanding Issue ${namaCak} ${(window.MI_META || {}).posisi || ''}.xlsx`, window.miXlsx(sh), pesanUnduh);
    };
  }

  /* ---------- Verifikasi (III-412): antrean penjelasan satker untuk Super Admin ---------- */
  const vf = document.getElementById('vf');
  if (vf && superAdmin) {
    const kepala = el('header', 'reg-kepala'); kepala.append(el('h1', 'mi-h1', 'Verifikasi'), el('p', '', 'Penjelasan satker yang menunggu keputusan penelaah. Keputusan tercatat permanen dan terlihat oleh satker.'));
    const ring = el('dl', 'kd-dl'); ring.id = 'vf-ringkas';
    const alat = el('div', 'reg-alat'), sStatus = el('select', 'ak-select'); sStatus.id = 'vf-status'; sStatus.setAttribute('aria-label', 'Status');
    [['tunggu', 'Menunggu verifikasi'], ['kembali', 'Dikembalikan'], ['diterima', 'Diterima']].forEach(([v, l]) => sStatus.append(new Option(l, v)));
    alat.append(sStatus);
    const w = el('div', 'mi-tablewrap'), t = el('table', 'mi-table'), th = el('thead'), tr = el('tr'), tb = el('tbody'); tb.id = 'vf-isi';
    ['Satker', 'Jenis', 'Dokumen', 'Nilai', 'Penjelasan satker', 'Dikirim', ''].forEach((k, i) => { const c = el('th', i === 3 ? 'mi-num' : '', k); c.scope = 'col'; tr.append(c); });
    th.append(tr); t.append(th, tb); w.append(t);
    const kartu = el('section', 'mi-card'); kartu.append(alat, w);
    vf.replaceChildren(kepala, ring, kartu);
    const petaRin = new Map(RINCIAN.map((x) => [x.id, x])), petaSat = new Map(REKAP.map((r) => [r.kode_satker, r]));
    const wib = (v) => { try { return new Date(v).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' WIB'; } catch (e) { return ''; } };
    sStatus.addEventListener('change', () => gambar());
    const gambar = () => {
      const T = AK.terkirim || {};
      if (T.status !== 'ok') { ring.replaceChildren(el('dt', '', 'Status'), el('dd', '', T.status === 'memuat' ? 'Memuat…' : 'Data tindak lanjut belum dapat dimuat.')); tb.replaceChildren(); return; }
      const semua = [...T.baris].map(([id, b]) => ({ id, b, r: petaRin.get(id) })).filter((x) => x.r);
      const n = (s) => semua.filter((x) => x.b.status === s).length;
      ring.replaceChildren(...[['Menunggu verifikasi', n('tunggu')], ['Dikembalikan', n('kembali')], ['Diterima', n('diterima')]].flatMap(([a, b]) => [el('dt', '', a), el('dd', '', fmt(b))]));
      if (!T.verifikasi) ring.append(el('dt', '', 'Catatan'), el('dd', '', 'Tabel keputusan belum tersedia di basis data.'));
      const rows = semua.filter((x) => x.b.status === sStatus.value).sort((a, b) => String(a.b.kirim.created_at).localeCompare(String(b.b.kirim.created_at)));
      tb.replaceChildren(...(rows.length ? rows.map(({ r, b }) => {
        const s = petaSat.get(r.kode_satker) || {}, row = el('tr'), sel = (v, k) => { const td = el('td', k || ''); if (v instanceof Node) td.append(v); else td.textContent = v == null ? '' : String(v); row.append(td); };
        sel(`${s.nama_satker || r.kode_satker} (${r.kode_satker})`); sel(r.jenis); sel(r.dokumen || ''); sel(r.nilai == null ? '' : fmt(r.nilai), 'mi-num');
        sel(`${b.kirim.status || ''}: ${b.kirim.penjelasan || ''}`); sel(wib(b.kirim.created_at));
        const a = el('div', 'kd-aksi');
        if (b.status === 'tunggu' && T.verifikasi && AK.penelaah && AK.penelaah()) a.append(tombol('Verifikasi', 'mi-konsul ak-verif-btn', () => AK.bukaVerif(r)));
        a.append(tombol('Riwayat', 'mi-konsul', () => AK.bukaRiwayat(r)), tombol('Buka satker', 'mi-konsul', () => { dash.setParams({ satker: r.kode_satker, jenis: r.jenis, saring: null }); AK.ke('hal-satker'); }));
        sel(a); return row;
      }) : [(() => { const row = el('tr'), td = el('td', '', 'Tidak ada penjelasan dengan status ini.'); td.colSpan = 7; row.append(td); return row; })()]));
    };
    dash.onData(() => { if (!document.getElementById('hal-verifikasi').hidden) gambar(); });
  }
})();
