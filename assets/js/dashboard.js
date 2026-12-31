{
  const fmt = (n) => Number(n).toLocaleString('id-ID');
  const semua = (sel) => document.querySelectorAll(sel);
  const simpan = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* penyimpanan tidak tersedia */ } };
  const baca = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };

  /* ---------- Tema ---------- */
  const tema = (gelap) => {
    semua('.mi-app').forEach((el) => el.classList.toggle('mi-gelap', gelap));
    document.documentElement.classList.toggle('mi-gelap-halaman', gelap);
    semua('.mi-tema-btn').forEach((b) => b.setAttribute('aria-pressed', gelap ? 'true' : 'false'));
    simpan('mi-tema', gelap ? 'gelap' : 'terang');
  };
  tema(baca('mi-tema') === 'gelap');
  semua('.mi-tema-btn').forEach((b) => b.addEventListener('click', () => tema(b.getAttribute('aria-pressed') !== 'true')));

  /* ---------- Sidebar: rail di desktop, laci di layar sempit ---------- */
  const app = document.getElementById('mi-akar');
  const sisi = document.getElementById('sidebar-nav');
  const kanan = document.querySelector('.mi-kanan');
  const burger = document.querySelector('.mi-burger');
  const sempit = window.matchMedia('(max-width: 1023px)');
  const halus = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  const lapor = () => burger.setAttribute('aria-expanded', (sempit.matches ? app.classList.contains('mi-buka') : !app.classList.contains('mi-ciut')) ? 'true' : 'false');
  app.classList.toggle('mi-ciut', baca('mi-ciut') === '1');
  const menu = (buka) => {
    const tadi = app.classList.contains('mi-buka');
    if (buka === tadi) return;
    app.classList.toggle('mi-buka', buka);
    document.documentElement.classList.toggle('ak-kunci', buka);
    kanan.inert = buka;
    lapor();
    if (buka) (sisi.querySelector('[aria-current]') || sisi.querySelector('a')).focus();
    else burger.focus({ preventScroll: true });
  };
  burger.addEventListener('click', () => {
    if (sempit.matches) { menu(true); return; }
    const on = app.classList.toggle('mi-ciut');
    simpan('mi-ciut', on ? '1' : '0');
    lapor();
  });
  semua('.mi-overlay').forEach((b) => b.addEventListener('click', () => menu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); });
  sempit.addEventListener('change', () => { menu(false); lapor(); });
  lapor();

  /* ---------- Halaman ---------- */
  const SEKSI = window.AK.semuaHal;
  let hal = 'hal-home', jangkar = null; /* Halaman awal setelah masuk: Beranda. */
  const tentukan = () => {
    const p = dash.params();
    let h = '';
    try { h = decodeURIComponent((location.hash || '').slice(1)); } catch (e) { /* hash rusak: pakai halaman awal */ }
    const t = h && document.getElementById(h);
    const s = t && t.closest('[data-seksi]');
    jangkar = null;
    if (SEKSI.includes(p.hal)) hal = p.hal;
    else if (SEKSI.includes(h)) hal = h;
    else if (s) { hal = s.id; jangkar = t; }
    else if (p.satker) hal = 'hal-satker';
    else if (p.jenis) hal = 'hal-jenis';
    else if (p.wilayah || p.tab || p.frek) hal = 'beranda';
    else hal = 'hal-home';
  };
  tentukan();
  const satkerIni = (p) => (p.satker && window.MI_DATA && window.MI_DATA.rekap || []).find((r) => r.kode_satker === p.satker);
  const adaSatker = (p) => !!satkerIni(p);
  const adaJenis = (p) => window.miJenis.some(([j]) => j === p.jenis);

  const terapkan = () => {
    const p = dash.params();
    semua('[data-seksi]').forEach((el) => { el.hidden = el.id !== hal; });
    const satker = adaSatker(p), jenis = adaJenis(p);
    semua('#satker-detail').forEach((el) => { el.hidden = !satker; });
    semua('#satker-kosong').forEach((el) => { el.hidden = satker; });
    semua('#satker-kepala').forEach((el) => { el.parentElement.hidden = satker; });
    semua('#satker-takada').forEach((el) => { el.hidden = !p.satker || satker; });
    semua('#jenis-pilih').forEach((el) => { el.hidden = jenis; });
    semua('#rincian-jenis').forEach((el) => { el.hidden = !jenis; });
    const rinci = hal === 'hal-jenis' && jenis ? p.jenis : hal === 'hal-satker' && satker ? satkerIni(p).nama_satker : hal === 'hal-regulasi' && window.AK_REGULASI ? (window.AK_REGULASI.entri.find((r) => r.id === p.reg) || {}).nomor || '' : hal === 'hal-buku' && window.AK_KAMUS ? (window.AK_KAMUS.entri.find((r) => r.id === p.ts) || {}).judul || '' : '';
    window.AK.kini(hal, rinci);
    const tab = p.tab === 'wilayah' ? 'wilayah' : 'jenis';
    semua('#ak-analisis .ak-tab').forEach((b) => {
      const on = b.dataset.tab === tab;
      b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
      document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
    });
  };

  const ke = window.AK.ke = (h, opsi = {}) => {
    if (!SEKSI.includes(h)) return;
    hal = h;
    try { dash.setLink(h); } catch (e) { /* tautan tidak tersedia */ }
    terapkan();
    dash.refresh();
    menu(false);
    if (!opsi.tetap) window.scrollTo({ top: 0, behavior: 'auto' });
  };
  window.miKe = ke;
  dash.onNav(() => { tentukan(); terapkan(); menu(false); if (jangkar) jangkar.scrollIntoView({ block: 'start' }); });
  terapkan();
  if (jangkar) { const t = jangkar; const gulir = () => t.scrollIntoView({ block: 'start' }); if (document.readyState === 'complete') gulir(); else window.addEventListener('load', gulir, { once: true }); }
  semua('#ak-galat').forEach((el) => { el.hidden = !!(window.MI_DATA && window.MI_DATA.rekap && window.MI_DATA.rincian); });

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ke]');
    if (!b || (b.tagName === 'A' && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey))) return;
    e.preventDefault();
    const h = b.getAttribute('data-ke');
    /* Menu Cek Telaah / Jenis Telaah yang ditekan lagi kembali ke daftar pilihannya. */
    if (h === 'hal-jenis') dash.setParams({ jenis: null, saring: null });
    if (h === 'hal-satker') dash.setParams({ satker: hal === 'hal-satker' ? null : dash.params().satker, jenis: null, saring: null });
    if (dash.params().reg || dash.params().ts) dash.setParams({ reg: null, ts: null });
    ke(h);
  });
  semua('.ak-lompat').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const m = document.getElementById('ak-isi'); m.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }));
  semua('#ak-semua-jenis').forEach((b) => b.addEventListener('click', () => { dash.setParams({ jenis: null, frek: null, saring: null }); ke('hal-jenis'); }));

  /* Tab analisis di Beranda */
  const tabs = Array.from(semua('#ak-analisis .ak-tab'));
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => dash.setParams({ tab: b.dataset.tab === 'jenis' ? null : b.dataset.tab }));
    b.addEventListener('keydown', (e) => {
      const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      const t = tabs[(n + tabs.length) % tabs.length]; t.click(); t.focus();
    });
  });

  /* Ctrl K / Cmd K ke kotak cari */
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      const atas = document.getElementById('mi-cari-atas');
      if (atas && atas.offsetParent !== null) { atas.focus(); atas.select(); return; }
      menu(false);
      ke('hal-satker', { tetap: true });
      const kotak = document.getElementById(adaSatker(dash.params()) ? 'mi-cari-lain' : 'mi-cari-satker');
      if (kotak) { kotak.focus(); kotak.select(); kotak.scrollIntoView({ block: 'center' }); }
    }
  });

  /* Saring panduan istilah */
  semua('#mi-saring-istilah').forEach((inp) => inp.addEventListener('input', () => {
    const q = inp.value.trim().toLowerCase();
    let ada = 0;
    semua('#daftar-istilah > div').forEach((el) => {
      const cocok = !q || el.textContent.toLowerCase().includes(q);
      el.hidden = !cocok; if (cocok) ada += 1;
    });
    semua('#mi-istilah-kosong').forEach((el) => { el.hidden = ada > 0; });
  }));

  const ready = (el, d) => { if (d.status !== 'loading') el.classList.remove('dash-skeleton'); return d.status === 'ok'; };

  const angka = (name, src, field, isNum = true) => dash.draw(name, (el) => {
    const d = dash.data(src);
    if (!ready(el, d) || !d.data || !d.data[0]) { el.textContent = d.status === 'error' ? 'gagal dimuat' : '—'; return; }
    const v = d.data[0][field];
    el.textContent = isNum ? fmt(v) : v;
  });
  angka('k-total', 'ringkas', 'total');
  angka('k-satker', 'ringkas', 'satker_ada');
  angka('k-satker-jml', 'ringkas', 'satker_jml');
  angka('k-rekon', 'ringkas', 'belum_rekon');

  dash.draw('k-jenis-jml', (el) => { el.textContent = fmt(window.miJenis.length); });

  /* Saringan frekuensi, dipakai bersama di Beranda dan Jenis Telaah */
  const FREK = ['Bulanan', 'Triwulanan', 'Tahunan', 'Lainnya'];
  const frek = () => (FREK.includes(dash.params().frek) ? dash.params().frek : null);
  dash.draw('pil-frek', (el) => {
    el.replaceChildren(...[null, ...FREK].map((f) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ak-pil';
      b.textContent = `${f || 'Semua'} (${window.miJenis.filter(([, x]) => !f || x === f).length})`;
      b.setAttribute('aria-pressed', frek() === f ? 'true' : 'false');
      b.setAttribute('data-fokus', 'frek-' + (f || 'semua'));
      b.onclick = () => dash.setParams({ frek: f });
      return b;
    }));
  });
  dash.draw('rank-jenis', (el) => {
    const d = dash.data('jenis');
    if (d.status !== 'ok') { const li = document.createElement('li'); li.className = 'mi-note'; li.textContent = 'Data per jenis gagal dimuat.'; el.replaceChildren(li); return; }
    const f = frek();
    // M05.2: jenis ketujuh dan seterusnya tetap dapat dijangkau lewat Tampilkan semua (pilihan disimpan di alamat).
    const semua = dash.params().rank === 'semua', semuaRows = f ? d.data.filter((r) => r.frekuensi === f) : d.data;
    const rows = f || semua ? semuaRows : d.data.slice(0, 6);
    const maks = d3.max(rows, (r) => r.jumlah) || 0;
    el.replaceChildren(...rows.map((r) => {
      const li = document.createElement('li');
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ak-rank'; b.title = window.miArti[r.jenis] || '';
      const nm = document.createElement('span'); nm.className = 'ak-rank-nama'; nm.textContent = r.jenis;
      const tr = document.createElement('span'); tr.className = 'ak-track'; tr.setAttribute('aria-hidden', 'true');
      const fl = document.createElement('span'); fl.className = 'ak-fill'; fl.style.width = (maks ? r.jumlah / maks * 100 : 0) + '%'; tr.append(fl);
      const n = document.createElement('span'); n.className = 'ak-rank-n'; n.textContent = fmt(r.jumlah);
      const pr = document.createElement('span'); pr.className = 'ak-sr'; pr.textContent = ' Outstanding Issue'; n.append(pr);
      b.append(nm, tr, n, window.AK.svg('kanan', 'mi-ic ak-rank-panah'));
      b.onclick = () => { dash.setParams({ jenis: r.jenis, saring: null }); ke('hal-jenis'); };
      li.append(b); return li;
    }), ...(!f && d.data.length > 6 ? [(() => { const li = document.createElement('li'), t = document.createElement('button'); t.type = 'button'; t.className = 'mi-konsul ak-rank-semua'; t.textContent = semua ? 'Ringkas ke enam jenis teratas' : `Tampilkan semua ${d.data.length} jenis`; t.setAttribute('aria-expanded', semua ? 'true' : 'false'); t.onclick = () => dash.setParams({ rank: semua ? null : 'semua' }); li.append(t); return li; })()] : []));
  });
  dash.draw('pilih-jenis', (sel) => {
    const d = dash.data('jenis');
    const n = new Map(d.data.map((r) => [r.jenis, r.jumlah]));
    sel.replaceChildren(...FREK.map((f) => {
      const og = document.createElement('optgroup'); og.label = f;
      window.miJenis.filter(([, x]) => x === f).forEach(([j]) => og.append(new Option(`${j} (${n.has(j) ? fmt(n.get(j)) : '—'})`, j)));
      return og;
    }));
    sel.value = dash.params().jenis || '';
    sel.onchange = () => dash.setParams({ jenis: sel.value, saring: null });
  });

  dash.draw('pilih-wilayah', (sel) => {
    const d = dash.data('wilayah');
    const list = d.status === 'ok' ? d.data.slice().sort((a, b) => a.wilayah.localeCompare(b.wilayah, 'id')) : [];
    const grup = [['Kantor Pusat', 'Kantor Pusat'], ['UPT', 'Unit Pelaksana Teknis'], ['Kanwil', 'Kanwil']].map(([t, label]) => {
      const og = document.createElement('optgroup');
      og.label = label;
      list.filter((r) => r.tingkat === t).forEach((r) => og.append(new Option(r.wilayah, r.wilayah)));
      return og;
    }).filter((og) => og.children.length);
    const w = dash.params().wilayah || '', jamak = w.includes(';') ? [new Option(`${w.split(';').length} Kanwil dipilih`, w)] : [];
    sel.replaceChildren(new Option('Nasional', ''), ...jamak, ...grup);
    sel.value = w;
    sel.onchange = () => dash.setParams({ wilayah: sel.value || null });
  });

  dash.onData(() => {
    const p = dash.params();
    const kunci = (p.satker || '') + '|' + (p.jenis || '');
    const ganti = window.miKunci !== undefined && window.miKunci !== kunci;
    window.miKunci = kunci;
    if (ganti && p.saring) dash.setParams({ saring: null });
    semua('.mi-saring').forEach((inp) => { if (document.activeElement !== inp) inp.value = (ganti ? '' : p.saring) || ''; });
    semua('.mi-reset').forEach((b) => { b.hidden = !p.wilayah; });
    const s = p.satker || null;
    const j = p.jenis || null;
    semua('#mi-semua-jenis, #mi-panduan-satker').forEach((el) => { el.hidden = !j || !s; });
    const sj = dash.data('satker-jenis');
    const kurang = !!s && sj.status === 'ok' && sj.data.some((x) => ['sebagian', 'belum'].includes(window.AK.mutu.status(x.jenis, x.jumlah, x.baris).kode));
    semua('#mi-kurang').forEach((el) => { el.hidden = !kurang; });
    semua('#mi-periode-ket').forEach((el) => { el.hidden = Object.values((window.MI_META || {}).periode || {}).some(Boolean); });
    ['satker-rincian', 'jenis-rincian'].forEach((src) => {
      const d = dash.data(src);
      const ada = d.status === 'ok' && d.data.some((x) => x.tindakan);
      semua(`table[data-source="${src}"]`).forEach((t) => t.classList.toggle('mi-tanpa-tindakan', !ada));
    });
    const rk = dash.data('rekap');
    if (s && rk.status === 'ok') {
      const r = rk.data.find((x) => x.kode_satker === s);
      semua('#mi-cari-satker').forEach((inp) => { if (r && document.activeElement !== inp) inp.value = r.kode_satker + ' · ' + r.nama_satker; });
    }
    terapkan();
  });

  /* ---------- Pencarian satker ---------- */
  const pesan = (wadah, jenis) => {
    semua('.mi-pesan-tidak, .mi-pesan-banyak').forEach((el) => {
      const di = wadah && wadah.contains(el);
      el.hidden = !(di && ((jenis === 'tidak' && el.classList.contains('mi-pesan-tidak')) || (jenis === 'banyak' && el.classList.contains('mi-pesan-banyak'))));
    });
  };
  const cari = (teks, wadah) => {
    const rk = dash.data('rekap');
    if (rk.status !== 'ok') return;
    const t = teks.trim().toLowerCase();
    if (!t) return;
    const kode = (t.match(/^\d{5,6}/) || [])[0];
    let hasil = kode ? rk.data.filter((r) => r.kode_satker === kode) : [];
    if (!hasil.length) hasil = rk.data.filter((r) => r.nama_satker.toLowerCase() === t);
    if (!hasil.length) hasil = rk.data.filter((r) => r.nama_satker.toLowerCase().includes(t) || r.kode_satker.includes(t));
    if (hasil.length === 1) {
      pesan(null);
      semua('.mi-cari-input').forEach((inp) => { if (inp.id !== 'mi-cari-satker') { inp.value = ''; inp.blur(); } });
      dash.setParams({ satker: hasil[0].kode_satker, jenis: null, saring: null });
      ke('hal-satker');
    } else {
      const w = wadah.querySelector('.ak-hasil');
      if (w && hasil.length) {
        const k = document.createElement('p'); k.className = 'mi-note'; k.setAttribute('role', 'status');
        k.textContent = `${fmt(hasil.length)} satker cocok.` + (hasil.length > 8 ? ' Delapan pertama ditampilkan; ketik lebih lengkap untuk mempersempit.' : ' Pilih satu:');
        w.replaceChildren(k, ...hasil.slice(0, 8).map((r) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'ak-hasil-item';
          const nm = document.createElement('b'); nm.textContent = r.nama_satker;
          const kd = document.createElement('span'); kd.textContent = r.kode_satker + ' · ' + r.wilayah;
          b.append(nm, kd); b.onclick = () => cari(r.kode_satker, wadah);
          return b;
        }));
      }
      pesan(wadah, hasil.length ? 'banyak' : 'tidak');
    }
  };
  semua('.mi-cari-form').forEach((f) => {
    const wadah = f.parentElement;
    f.addEventListener('submit', (e) => { e.preventDefault(); f.querySelectorAll('.mi-cari-input').forEach((inp) => cari(inp.value, wadah)); });
    f.querySelectorAll('.mi-cari-input').forEach((inp) => {
      inp.addEventListener('change', () => { if (/^\d{5,6} · /.test(inp.value)) cari(inp.value, wadah); });
      inp.addEventListener('input', () => pesan(null));
    });
  });
  semua('#mi-tutup').forEach((b) => b.addEventListener('click', () => {
    pesan(null);
    semua('.mi-cari-input').forEach((inp) => { inp.value = ''; });
    dash.setParams({ satker: null, jenis: null });
    ke('beranda');
  }));
  semua('#mi-semua-jenis').forEach((b) => b.addEventListener('click', () => dash.setParams({ jenis: null })));
  semua('#mi-jenis-tutup').forEach((b) => b.addEventListener('click', () => { dash.setParams({ jenis: null }); window.scrollTo({ top: 0, behavior: halus() }); }));
  let tunda;
  semua('.mi-saring').forEach((inp) => inp.addEventListener('input', () => {
    clearTimeout(tunda);
    tunda = setTimeout(() => dash.setParams({ saring: inp.value.trim() || null }), 250);
  }));

  dash.draw('daftar-satker', (dl) => {
    const d = dash.data('rekap');
    dl.replaceChildren(...(d.status === 'ok' ? d.data : []).map((r) => new Option(r.kode_satker + ' · ' + r.nama_satker)));
  });

  const isi = (name, field, f = (v) => v) => dash.draw(name, (el) => {
    const d = dash.data('satker-pilih');
    el.textContent = d.status === 'ok' && d.data && d.data[0] ? f(d.data[0][field]) : '—';
  });
  isi('s-nama', 'nama_satker');
  isi('s-kode', 'kode_satker');
  isi('s-jenis', 'jenis_satker');
  isi('s-wilayah', 'wilayah');
  isi('s-total', 'total', fmt);
  /* MON-02: status di Rekap dan frasa status pada rincian TDK tampil berdampingan dengan sumbernya. */
  dash.draw('s-status', (el) => {
    const d = dash.data('satker-pilih');
    const r = d.status === 'ok' && d.data && d.data[0] ? d.data[0] : null;
    const k = r && window.AK.rekon(r.kode_satker);
    if (!k) { el.textContent = '—'; return; }
    el.replaceChildren(...window.AK.rekonTampil(k));
  });
  dash.draw('s-lengkap', (el) => {
    const d = dash.data('satker-pilih');
    const r = d.status === 'ok' && d.data && d.data[0] ? d.data[0] : null;
    const k = r && window.AK.kelengkapan(r.kode_satker);
    el.textContent = k ? k.teks : ''; el.hidden = !k || !k.teks;
    el.classList.toggle('ak-peringatan', !!k && (k.sisa > 0 || k.ragu.length > 0));
  });
  const info = (name, src) => dash.draw(name, (el) => {
    const d = dash.data(src);
    if (d.status !== 'ok') { el.textContent = ''; return; }
    const p = dash.params();
    const tot = d3.sum(d.data, (x) => Number(x.nilai) || 0);
    const satuJenis = name === 'j-info' || !!p.jenis;
    el.textContent = `${fmt(d.data.length)} baris` + (satuJenis && tot ? `, total nilai Rp ${fmt(tot)}` : '')
      + (p.saring ? ` yang cocok dengan "${p.saring}"` : '') + '.';
  });
  info('s-info', 'satker-rincian');
  info('j-info', 'jenis-rincian');

  /* Isian penjelasan Telaah Akun: disimpan ke tabel tindak_lanjut di Supabase dengan sesi pengguna.
     RLS dan trigger di basis data memeriksa bahwa baris ada dan dalam cakupan pengguna, lalu mengisi satker,
     posisi data, dan pengisi dari sesi. Nama, NIP, atau HP tidak diminta dan tidak disimpan di peramban.
     Penerusan ke Google Sheet dilakukan Edge Function sinkron-sheet (lihat docs/APPS-SCRIPT.md). */
  const SB = window.akSupabase;
  const MI_FORM_URL = SB ? 'supabase' : '';
  const terkirim = new Set();
  /* III-467: kenaikan nominal atas objek yang sudah dijelaskan membuka permintaan tambahan sampai penjelasan baru dikirim
     (kiriman baru menyalin nilai terkini, jadi nilainya sama dengan nilai baris). */
  const sudahKirim = (r) => {
    // III-464: koreksi yang tertaut pasti ke akun asal memakai penjelasan asal; tidak diminta ulang.
    if (r.tautan_status === 'pasti' && r.tautan_asal && terkirim.has(r.tautan_asal) && !terkirim.has(r.id)) return true;
    if (!terkirim.has(r.id)) return false;
    if (r.tambahan == null) return true;
    const b = TL.baris.get(r.id); return !!(b && b.kirim && b.kirim.nilai != null && Number(b.kirim.nilai) === Number(r.nilai));
  };
  /* Dipakai juga oleh Beranda dan saringan Perlu Tindak Lanjut / Menunggu Verifikasi / Pengungkapan CaLK.
     status: memuat, ok, gagal. VER-01: per baris, kiriman terakhir dan keputusan penelaah sesudahnya menentukan
     tunggu (belum diputus), kembali (dikembalikan, kembali ke Perlu Tindak Lanjut) atau diterima (Riwayat).
     verifikasi = false bila tabel keputusan belum ada di basis data (migration 20261223160000 belum dijalankan). */
  const TL = window.AK.terkirim = { status: SB && window.MI_META && window.MI_META.posisi ? 'memuat' : 'gagal', ids: terkirim, baris: new Map(), riwayat: new Map(), verifikasi: false, versi: new Map(), pesan: new Map(), bukti: new Map(), percakapan: false };
  /* Tahap D (III-413): tujuh jenis bulanan diselesaikan di aplikasi sumber; UYBDT menunggu aturan Monitoring Khusus. */
  const BULANAN = ['Aset Belum Detil', 'Aset Belum Valprove', 'TKI-TMI Ast', 'Persediaan Belum Detil', 'Persediaan Belum Approve', 'TDK', 'Belum Catat SP2D Koreksi'];
  /* III-477 V01: bulanan ditentukan per baris, sama dengan aklap.baris_bulanan di server. TDK bulanan hanya bila periode
     rekonnya satu bulan; TDK triwulan, semester atau tahunan boleh dikonfirmasi. */
  const barisBulanan = window.AK.barisBulanan = (r) => (r.jenis === 'TDK' ? !r.dokumen || /^Rekon \d{4}-(0[1-9]|1[0-2])$/.test(r.dokumen) : BULANAN.includes(r.jenis));
  const bolehKonfirmasi = window.AK.bolehKonfirmasi = (j) => !BULANAN.includes(j) && j !== 'UYBDT';
  const bolehKonfirmasiBaris = window.AK.bolehKonfirmasiBaris = (r) => r.jenis !== 'UYBDT' && !barisBulanan(r);
  /* III-465: kunci periode kewajiban, sama dengan aklap.periode_kewajiban di layanan. */
  const periodeKewajiban = window.AK.periodeKewajiban = (pemicu, pos, lk) => {
    const m0 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(pos || '')); if (!m0 || !pemicu) return null;
    const P = new Date(Date.UTC(+m0[1], +m0[2] - 1, +m0[3])), besok = new Date(P.getTime() + 864e5), E = besok.getUTCDate() === 1 ? P : new Date(Date.UTC(+m0[1], +m0[2] - 1, 0));
    const y = E.getUTCFullYear(), m = E.getUTCMonth() + 1, pm = +m0[2], akhir = (pm === 12 && +m0[3] === 31) || pm <= 3, ty = +m0[1] - (pm <= 3 ? 1 : 0), aud = String(lk || '').toLowerCase() === 'audited' ? 'THN-A-' : 'THN-U-';
    if (/^Tiap LK/i.test(pemicu)) return m === 12 ? aud + y : m >= 9 ? 'TW3-' + y : m >= 6 ? 'SMT1-' + y : aud + (y - 1);
    if (/^Setiap bulan/i.test(pemicu)) return `BLN-${y}-${String(m).padStart(2, '0')}`;
    if (/^Sesudah 31 Des/i.test(pemicu)) return akhir ? 'AKHIR-' + ty : 'TUNDA';
    if (/^P11 pengingat/i.test(pemicu)) return akhir ? 'NIHIL-' + ty : 'PENGINGAT';
    return null;
  };
  const masterBaris = (r) => (r.jenis === 'Telaah Akun' ? (window.AK_MASTER || {})[(String(r.dokumen || '').match(/\d{6}/) || [])[0]] || null : null);
  const periodeBaris = window.AK.periodeBaris = (r) => { const m = masterBaris(r); return m ? periodeKewajiban(m.pemicu, (window.MI_META || {}).posisi, ((window.MI_META || {}).posisi_jenis || {}).jenis_lk) : null; };
  window.AK.jenisBulanan = (j) => BULANAN.includes(j);
  /* III-466: bukti wajib per tindakan (aklap.bukti_wajib). Daduk Telaah Akun dibaca dari master aktif bila tersedia. */
  const buktiWajib = (r, kasus) => (/^Kode Akun vs /.test(r.jenis) && ['reklas_barang', 'koreksi_spm'].includes(kasus)) || r.jenis === 'Jurnal Manual'
    || (r.jenis === 'Telaah Akun' && /^wajib/i.test(((window.AK_MASTER || {})[(String(r.dokumen || '').match(/\d{6}/) || [])[0]] || {}).daduk || ''));
  const susunTL = (kirim, kep, pesan = [], bukti = []) => {
    TL.baris = new Map(); TL.riwayat = new Map(); TL.versi = new Map(); TL.pesan = new Map(); TL.bukti = new Map();
    /* Riwayat per baris: semua kiriman dan keputusan pada posisi data ini, urut waktu. Hanya bertambah di basis data. */
    const catat = (id, x) => { if (!TL.riwayat.has(id)) TL.riwayat.set(id, []); TL.riwayat.get(id).push(x); };
    kirim.forEach((x) => catat(x.id_baris, { jenis: 'kirim', urut: x.id * 2, waktu: x.created_at, status: x.status, penjelasan: x.penjelasan }));
    kep.forEach((k) => catat(k.id_baris, { jenis: 'kep', urut: k.tindak_lanjut_id * 2 + 1, waktu: k.created_at, keputusan: k.keputusan, catatan: k.catatan, perlu_calk: k.perlu_calk, peristiwa: k.peristiwa || 'putus' }));
    pesan.forEach((m) => { catat(m.id_baris, { jenis: 'pesan', urut: 0, waktu: m.created_at, peran: m.peran, isi: m.isi, minta_bukti: m.minta_bukti }); if (!TL.pesan.has(m.id_baris)) TL.pesan.set(m.id_baris, []); TL.pesan.get(m.id_baris).push(m); });
    bukti.forEach((x) => { catat(x.id_baris, { jenis: 'bukti', urut: 0, waktu: x.created_at, nama: x.nama_berkas, objek: x.objek }); if (!TL.bukti.has(x.id_baris)) TL.bukti.set(x.id_baris, []); TL.bukti.get(x.id_baris).push(x); });
    TL.riwayat.forEach((l) => l.sort((a, b) => String(a.waktu).localeCompare(String(b.waktu)) || a.urut - b.urut));
    kirim.slice().sort((a, b) => String(a.created_at).localeCompare(String(b.created_at))).forEach((x) => { terkirim.add(x.id_baris); TL.baris.set(x.id_baris, { kirim: x, kep: null, status: 'tunggu' }); });
    /* III-416–420: peristiwa urut id. putus dan koreksi ditumpuk, batal mengangkat tumpukan teratas. */
    const urutKep = kep.slice().sort((a, b) => (a.id != null && b.id != null ? a.id - b.id : String(a.created_at).localeCompare(String(b.created_at))));
    const tumpuk = new Map();
    urutKep.forEach((k) => {
      if (k.id != null) TL.versi.set(k.tindak_lanjut_id, k.id);
      const t = tumpuk.get(k.tindak_lanjut_id) || []; if ((k.peristiwa || 'putus') === 'batal') t.pop(); else t.push(k); tumpuk.set(k.tindak_lanjut_id, t);
    });
    TL.baris.forEach((b) => {
      const t = tumpuk.get(b.kirim.id) || [], k = t[t.length - 1] || null;
      b.kep = k && k.keputusan !== 'antre' ? k : null; b.berlaku = k; b.lanjutan = !!(k && k.keputusan === 'lanjutan');
      b.status = !b.kep ? 'tunggu' : k.keputusan === 'diterima' ? 'diterima' : 'kembali';
    });
  };
  const tandaGangguan = (ada) => {
    let n = document.getElementById('ak-tl-gangguan');
    if (!ada) { if (n) n.hidden = true; return; }
    if (!n) { n = document.createElement('p'); n.id = 'ak-tl-gangguan'; n.className = 'mi-msg ak-warn'; n.setAttribute('role', 'status'); (document.querySelector('.ak-konten') || document.body).prepend(n); }
    n.hidden = false; n.textContent = `Riwayat tindak lanjut gagal dimuat ulang. Angka memakai data terakhir pukul ${TL.gangguan.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}; muat ulang halaman sebentar lagi.`;
  };
  const muatTL = async () => {
    try {
      /* III-316: ID temuan stabil antar-impor, jadi riwayat tindak lanjut tidak lagi dipotong per posisi data. */
      // V05: baca semua halaman (PostgREST membatasi 1.000 baris per permintaan); satu halaman gagal = seluruh bacaan gagal.
      const semuaHal = async (q0) => { try { const out = []; for (let i = 0; ; i += 1000) { const r = await q0().order('id', { ascending: true }).range(i, i + 999); if (r.error) return r; out.push(...(r.data || [])); if ((r.data || []).length < 1000) return { data: out, error: null }; } } catch (e) { return { data: null, error: e }; } };
      const [a, k, m, bk] = await Promise.all([
        semuaHal(() => SB.from('tindak_lanjut').select('id,id_baris,status,penjelasan,created_at,nilai,periode_kewajiban')).then((r) => (r.error && /periode_kewajiban/.test(r.error.message || '') ? semuaHal(() => SB.from('tindak_lanjut').select('id,id_baris,status,penjelasan,created_at,nilai')) : r)),
        semuaHal(() => SB.from('tindak_lanjut_keputusan').select('id,tindak_lanjut_id,id_baris,keputusan,catatan,perlu_calk,peristiwa,merujuk,created_at,posisi_data,calk_periode,calk_bagian,calk_catatan,calk_redaksi')).then((r) => (r.error && /calk_/.test(r.error.message || '') ? semuaHal(() => SB.from('tindak_lanjut_keputusan').select('id,tindak_lanjut_id,id_baris,keputusan,catatan,perlu_calk,peristiwa,merujuk,created_at,posisi_data')) : r)).then((r) => (r.error ? semuaHal(() => SB.from('tindak_lanjut_keputusan').select('tindak_lanjut_id,id_baris,keputusan,catatan,perlu_calk,created_at')) : r)),
        semuaHal(() => SB.from('percakapan_temuan').select('id,id_baris,peran,isi,minta_bukti,created_at')),
        semuaHal(() => SB.from('bukti_temuan').select('id,id_baris,objek,nama_berkas,ukuran,created_at'))
      ]);
      // III-468: penutupan kewajiban CaLK (opsional; tabel belum ada = tidak ada penutupan).
      const ck = await semuaHal(() => SB.from('calk_pengungkapan').select('id,keputusan_id,id_baris,metode,created_at'));
      TL.calk = new Map((ck.error ? [] : ck.data || []).map((x) => [Number(x.keputusan_id), x]));
      // V05.3: bila bacaan ulang gagal, data terakhir dipertahankan dan gangguan ditandai; hitungan tidak berubah diam-diam.
      if (a.error) { if (TL.status === 'ok') { TL.gangguan = new Date(); tandaGangguan(true); return; } TL.status = 'gagal'; dash.refresh(); return; }
      TL.gangguan = null; tandaGangguan(false);
      TL.verifikasi = !k.error; TL.percakapan = !m.error;
      susunTL(a.data || [], k.error ? [] : (k.data || []), m.error ? [] : (m.data || []), bk.error ? [] : (bk.data || []));
      TL.status = 'ok';
    } catch (e) { TL.status = 'gagal'; }
    dash.refresh();
  };
  window.AK.muatTL = muatTL;
  if (TL.status === 'memuat') muatTL();
  // III-466: daduk per kode Telaah Akun dari master aktif, untuk menampilkan syarat bukti sebelum kirim (server tetap menegakkan).
  if (SB && !window.AK_MASTER) { window.AK_MASTER = {}; SB.from('master_instruksi').select('kode_akun,kondisi,versi,status').eq('status', 'aktif').then((x) => { (x.data || []).forEach((m) => { const p = window.AK_MASTER[m.kode_akun]; if (!p || p.versi < m.versi) window.AK_MASTER[m.kode_akun] = { versi: m.versi, daduk: (m.kondisi || {}).daduk || '', pemicu: (m.kondisi || {}).pemicu || '', tindakan: (m.kondisi || {}).tindakan || '' }; if (window.dash) window.dash.refresh(); }); }, () => {}); }
  /* VER-01: status kiriman di baris, alasan pengembalian untuk satker, dan tombol Verifikasi untuk penelaah dalam cakupan.
     RLS dan trigger di basis data yang menentukan siapa boleh memutus; tombol hanya kemudahan tampilan. */
  const PENELAAH = ['super_admin']; /* III-308: hanya Super Admin yang ditunjuk memutus verifikasi. */
  /* Tahap C (III-412): halaman Verifikasi memakai dialog yang sama. */
  window.AK.bukaVerif = (r, opsi) => { const b = TL.baris.get(r.id); if (b) bukaVerif(r, b, opsi); };
  window.AK.bukaRiwayat = (r) => bukaRiwayat(r);
  window.AK.penelaah = () => penelaah();
  const penelaah = () => ((window.AK_AKSES || {}).peran || []).some((p) => PENELAAH.includes(p));
  /* III-468: kewajiban CaLK ditutup sekali per keputusan, lewat Studio atau tombol manual satker pemilik. */
  const calkSelesai = window.AK.calkSelesai = (id) => { const b = TL.baris.get(id); return !!(b && b.kep && b.kep.perlu_calk && TL.calk && TL.calk.has(Number(b.kep.id))); };
  const tutupCalk = window.AK.tutupCalk = async (id, metode, laporan = null, bagian = null) => {
    const b = TL.baris.get(id); if (!b || !b.kep || !b.kep.perlu_calk || !b.kep.id) return { error: { message: 'Tidak ada kewajiban CaLK' } };
    if (calkSelesai(id)) return { error: null, sudah: true };
    const r = await SB.from('calk_pengungkapan').insert({ keputusan_id: b.kep.id, metode, laporan, bagian });
    if (r.error && /duplicate|unique/i.test(r.error.message || '')) { await muatTL(); return { error: null, sudah: true }; }
    if (!r.error) await muatTL();
    return r;
  };
  const statusVerif = (r) => {
    const b = TL.baris.get(r.id); if (!b) return null;
    const w = document.createElement('div'); w.className = 'ak-verif ak-verif-' + b.status;
    const teks = b.lanjutan ? 'Penelaah meminta konfirmasi lanjutan' : { tunggu: TL.verifikasi ? 'Menunggu verifikasi' : 'Penjelasan terkirim', kembali: 'Dikembalikan penelaah', diterima: 'Diterima penelaah' }[b.status];
    const p = document.createElement('span'); p.className = 'mi-pill'; p.textContent = teks + (b.kep && b.kep.perlu_calk ? (calkSelesai(r.id) ? ' · sudah diungkapkan dalam CaLK' : ' · perlu pengungkapan CaLK') : ''); w.append(p);
    const peranKu = (window.AK_AKSES || {}).peran || [];
    if (b.kep && b.kep.perlu_calk && !calkSelesai(r.id) && !peranKu.includes('super_admin') && !peranKu.includes('admin_aklap')) {
      const t = document.createElement('button'); t.type = 'button'; t.className = 'mi-konsul ak-calk-btn'; t.textContent = 'Sudah diungkapkan dalam CaLK'; t.dataset.idBaris = r.id;
      t.addEventListener('click', async (ev) => { ev.stopPropagation(); if (t.disabled) return; t.disabled = true; const h = await tutupCalk(r.id, 'manual'); if (h.error) { t.disabled = false; t.textContent = 'Gagal dicatat · coba lagi'; } else dash.refresh(); });
      w.append(t);
    }
    if (b.status === 'kembali' && b.kep.catatan) { const c = document.createElement('p'); c.className = 'ak-verif-alasan'; c.textContent = 'Alasan: ' + b.kep.catatan; w.append(c); }
    /* IV-003: komponen aksi ikon yang sama dengan tabel Verifikasi. */
    const jml = (TL.riwayat.get(r.id) || []).length, objek = r.dokumen || r.uraian || r.jenis || '';
    const vb = TL.verifikasi && b.status === 'tunggu' && penelaah() ? window.AK.tombolIkon('verifikasi', 'Verifikasi', () => bukaVerif(r, b), { objek, utama: true }) : null;
    const hb = jml ? window.AK.tombolIkon('riwayat', `Riwayat (${jml})`, () => bukaRiwayat(r), { objek }) : null;
    if (vb) vb.classList.add('ak-verif-btn'), vb.dataset.idBaris = r.id;
    if (hb) hb.classList.add('ak-riwayat-btn'), hb.dataset.idBaris = r.id;
    if (vb || hb) w.append(window.AK.deretAksi(vb, hb));
    return w;
  };
  const wib = (v) => { try { return new Date(v).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' WIB'; } catch (e) { return String(v || ''); } };
  const bukaRiwayat = (r) => {
    let dlg = document.getElementById('ak-riwayat-dlg');
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.id = 'ak-riwayat-dlg'; dlg.className = 'mi-dialog'; dlg.setAttribute('aria-labelledby', 'ak-riwayat-h');
      dlg.innerHTML = '<h2 id="ak-riwayat-h">Riwayat kiriman dan keputusan</h2><p class="mi-dialog-ket" id="ak-riwayat-ket"></p><ol class="ak-riwayat" id="ak-riwayat-daftar"></ol>'
        + '<p class="mi-note">Riwayat hanya bertambah dan tidak bisa diubah. Nama penelaah tidak ditampilkan.</p><div class="mi-dialog-aksi"><button type="button" class="mi-btn2" id="ak-riwayat-tutup">Tutup</button></div>';
      (document.getElementById('mi-akar') || document.body).append(dlg);
      dlg.querySelector('#ak-riwayat-tutup').addEventListener('click', () => { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); });
    }
    document.getElementById('ak-riwayat-ket').textContent = `${r.kode_satker} · ${r.dokumen || ''} · posisi data ${(window.MI_META || {}).posisi || ''}`;
    const ol = document.getElementById('ak-riwayat-daftar'); ol.replaceChildren();
    (TL.riwayat.get(r.id) || []).forEach((x) => {
      const li = document.createElement('li'); li.className = 'ak-riwayat-' + x.jenis;
      const j = document.createElement('b'), t = document.createElement('span'), isi = document.createElement('p');
      t.className = 'mi-note'; t.textContent = ' · ' + wib(x.waktu);
      if (x.jenis === 'kirim') { j.textContent = 'Satker mengirim penjelasan: ' + (x.status || ''); isi.textContent = x.penjelasan || '(tidak terbaca)'; }
      else if (x.jenis === 'pesan') { j.textContent = (x.peran === 'penelaah' ? 'Pesan penelaah' : 'Pesan satker') + (x.minta_bukti ? ', meminta data dukung' : ''); isi.textContent = x.isi; }
      else if (x.jenis === 'bukti') { j.textContent = 'Bukti dukung diunggah: ' + x.nama; if (SB && SB.storage) { const u = document.createElement('button'); u.type = 'button'; u.className = 'mi-konsul'; u.textContent = 'Unduh'; u.addEventListener('click', async () => { const { data } = await SB.storage.from('bukti-temuan').createSignedUrl(x.objek, 300); if (data && data.signedUrl) window.open(data.signedUrl, '_blank', 'noopener'); }); isi.append(u); } }
      else if (x.peristiwa === 'batal') { j.textContent = 'Penelaah membatalkan keputusan sebelumnya'; }
      else { j.textContent = (x.peristiwa === 'koreksi' ? 'Koreksi: ' : '') + ({ diterima: 'Penelaah menerima', dikembalikan: 'Penelaah mengembalikan', lanjutan: 'Penelaah meminta konfirmasi lanjutan', antre: 'Dikembalikan ke antrean verifikasi' }[x.keputusan] || x.keputusan) + (x.perlu_calk ? ', perlu pengungkapan CaLK' : ''); isi.textContent = x.catatan ? (x.peristiwa === 'koreksi' ? 'Alasan: ' : 'Catatan: ') + x.catatan : ''; }
      li.append(j, t); if (isi.textContent || isi.childElementCount) li.append(isi); ol.append(li);
    });
    respons(dlg, r);
    if (!dlg.hasAttribute('open')) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
  };
  /* Tahap D (III-310–312, 17–27, 417–418): balas, unggah bukti dukung, dan koreksi keputusan dari Riwayat. */
  /* Keputusan 5 (26 Des): semua jenis berkas kecuali program dan halaman web, maks. 50 MB (batas Supabase Free). */
  const BUKTI_MAKS = 52428800, BUKTI_TOLAK = /\.(exe|msi|bat|cmd|com|scr|pif|ps1|vbs|vbe|js|jse|wsf|hta|jar|sh|apk|dll|cpl|lnk|html?|xhtml|svg|php)$/i;
  const respons = (dlg, r) => {
    let w = dlg.querySelector('#ak-respons'); if (w) w.remove();
    w = document.createElement('div'); w.id = 'ak-respons'; w.className = 'ak-respons';
    const b = TL.baris.get(r.id), pesanEl = document.createElement('p'); pesanEl.className = 'mi-dialog-pesan'; pesanEl.setAttribute('role', 'status');
    const ulang = async (t) => { pesanEl.textContent = t; await muatTL(); bukaRiwayat(r); const p = document.querySelector('#ak-respons .mi-dialog-pesan'); if (p) p.textContent = t; };
    const tbl = (teks, kelas = 'mi-btn2') => { const x = document.createElement('button'); x.type = 'button'; x.className = kelas; x.textContent = teks; return x; };
    if (TL.percakapan) {
      const ta = document.createElement('textarea'); ta.id = 'ak-pesan-isi'; ta.maxLength = 2000; ta.rows = 2; ta.placeholder = penelaah() ? 'Tulis pertanyaan lanjutan untuk satker' : 'Tulis balasan untuk penelaah';
      const lab = document.createElement('label'); lab.append(document.createTextNode(penelaah() ? 'Pertanyaan lanjutan' : 'Balas'), ta);
      const kirimP = tbl('Kirim pesan', 'mi-btn-utama'); kirimP.id = 'ak-pesan-kirim';
      const mb = document.createElement('label'), cb = document.createElement('input'); cb.type = 'checkbox'; cb.id = 'ak-pesan-bukti'; mb.append(cb, ' Minta data dukung'); mb.hidden = !penelaah();
      kirimP.addEventListener('click', async () => {
        if (ta.value.trim().length < 2) { pesanEl.textContent = 'Tulis pesan terlebih dahulu.'; return; }
        kirimP.disabled = true;
        const { error } = await SB.from('percakapan_temuan').insert({ id_baris: r.id, isi: ta.value.trim(), minta_bukti: cb.checked });
        kirimP.disabled = false;
        if (error) { pesanEl.textContent = /Terlalu banyak/.test(error.message || '') ? 'Terlalu banyak pesan. Coba lagi dalam satu jam.' : 'Pesan gagal dikirim.'; return; }
        ulang('Pesan terkirim.');
      });
      w.append(lab, mb, kirimP);
    }
    if (SB && SB.storage) {
      const fi = document.createElement('input'); fi.type = 'file'; fi.id = 'ak-bukti-berkas';
      const lb = document.createElement('label'); lb.append(document.createTextNode('Bukti dukung (semua jenis kecuali program dan halaman web, maks. 50 MB)'), fi);
      const up = tbl('Unggah bukti'); up.id = 'ak-bukti-unggah';
      up.addEventListener('click', async () => {
        const f = fi.files && fi.files[0]; if (!f) { pesanEl.textContent = 'Pilih berkas terlebih dahulu.'; return; }
        if (f.size > BUKTI_MAKS) { pesanEl.textContent = 'Berkas lebih dari 50 MB.'; return; }
        if (BUKTI_TOLAK.test(f.name)) { pesanEl.textContent = 'Berkas program atau halaman web tidak diterima.'; return; }
        const aman = f.name.replace(/[^A-Za-z0-9._-]+/g, '-').slice(-80) || 'bukti', objek = `${r.kode_satker}/${r.id}/${Date.now()}-${aman}`;
        up.disabled = true; pesanEl.textContent = 'Mengunggah…';
        const u = await SB.storage.from('bukti-temuan').upload(objek, f, { contentType: f.type || 'application/octet-stream', upsert: false });
        const c = u.error ? u : await SB.from('bukti_temuan').insert({ id_baris: r.id, objek, nama_berkas: f.name.slice(0, 200), ukuran: f.size, mime: f.type || null });
        up.disabled = false;
        if (c.error) { pesanEl.textContent = 'Bukti gagal diunggah. Coba lagi.'; return; }
        ulang('Bukti dukung tersimpan.');
      });
      w.append(lb, up);
    }
    if (b && b.berlaku && TL.verifikasi && penelaah()) {
      const fs = document.createElement('fieldset'); fs.className = 'ak-koreksi'; fs.id = 'ak-koreksi';
      const lg = document.createElement('legend'); lg.textContent = 'Koreksi keputusan'; fs.append(lg);
      [['diterima', 'Terima'], ['calk', 'Terima, perlu pengungkapan CaLK'], ['lanjutan', 'Minta konfirmasi lanjutan'], ['antre', 'Kembalikan ke antrean']].forEach(([v, l]) => { const lb2 = document.createElement('label'), i = document.createElement('input'); i.type = 'radio'; i.name = 'koreksi'; i.value = v; lb2.append(i, ' ' + l); fs.append(lb2); });
      const al = document.createElement('textarea'); al.id = 'ak-koreksi-alasan'; al.maxLength = 2000; al.rows = 2; al.placeholder = 'Alasan koreksi (wajib, minimal 10 karakter)';
      const sk = tbl('Simpan koreksi', 'mi-btn-utama'); sk.id = 'ak-koreksi-simpan';
      sk.addEventListener('click', async () => {
        const v = (fs.querySelector('input[name=koreksi]:checked') || {}).value;
        if (!v) { pesanEl.textContent = 'Pilih keputusan koreksi.'; return; }
        if (al.value.trim().length < 10) { pesanEl.textContent = 'Tuliskan alasan koreksi minimal 10 karakter.'; return; }
        sk.disabled = true;
        const { error } = await SB.from('tindak_lanjut_keputusan').insert({ tindak_lanjut_id: b.kirim.id, peristiwa: 'koreksi', keputusan: v === 'calk' ? 'diterima' : v, perlu_calk: v === 'calk', catatan: al.value.trim(), versi_dasar: TL.versi.get(b.kirim.id) ?? null });
        sk.disabled = false;
        if (error) { pesanEl.textContent = /pemeriksa lain/.test(error.message || '') ? 'Keputusan sudah diubah pemeriksa lain. Riwayat dimuat ulang.' : 'Koreksi gagal disimpan.'; await muatTL(); return; }
        ulang('Koreksi tersimpan.');
      });
      fs.append(al, sk); w.append(fs);
    }
    w.append(pesanEl);
    const aksi = dlg.querySelector('.mi-dialog-aksi'); dlg.insertBefore(w, aksi);
  };
  /* III-312: pertanyaan lanjutan untuk satker. Satu temuan dihitung bila peristiwa terakhirnya berasal dari penelaah
     (pesan atau keputusan konfirmasi lanjutan) dan belum dibalas satker. */
  const pertanyaanLanjutan = window.AK.pertanyaanLanjutan = () => {
    if (TL.status !== 'ok') return [];
    const ids = new Set([...TL.baris.keys(), ...TL.pesan.keys()]), hasil = [];
    ids.forEach((id) => {
      const l = TL.riwayat.get(id) || [], akhir = l.filter((x) => x.jenis !== 'bukti').slice(-1)[0];
      if (!akhir) return;
      const dariPenelaah = (akhir.jenis === 'pesan' && akhir.peran === 'penelaah') || (akhir.jenis === 'kep' && akhir.keputusan === 'lanjutan' && (TL.baris.get(id) || {}).lanjutan);
      if (dariPenelaah) hasil.push(id);
    });
    return hasil;
  };
  dash.onData(() => {
    const sec = document.getElementById('beranda'); if (!sec || penelaah() || ((window.AK_AKSES || {}).peran || []).includes('admin_aklap')) return;
    let n = document.getElementById('ak-lanjutan');
    const ids = pertanyaanLanjutan(), rin = new Map(((window.MI_DATA || {}).rincian || []).map((x) => [x.id, x]));
    const ada = ids.map((id) => rin.get(id)).filter(Boolean);
    if (!ada.length) { if (n) n.hidden = true; return; }
    if (!n) { n = document.createElement('div'); n.id = 'ak-lanjutan'; n.className = 'mi-card ak-lanjutan'; n.setAttribute('role', 'status'); sec.prepend(n); }
    n.hidden = false;
    const h = document.createElement('b'); h.textContent = `Ada ${ada.length} pertanyaan lanjutan dari penelaah.`;
    const ul = document.createElement('ul');
    ada.slice(0, 10).forEach((r) => { const li = document.createElement('li'), bt = document.createElement('button'); bt.type = 'button'; bt.className = 'mi-lihat'; bt.textContent = `${r.jenis} · ${r.dokumen || r.uraian || r.id}`; bt.addEventListener('click', () => bukaRiwayat(r)); li.append(bt); ul.append(li); });
    n.replaceChildren(h, ul);
  });
  /* III-416: pesan dengan Batalkan selama 10 detik setelah keputusan. */
  const toastBatal = (tlId) => {
    let t = document.getElementById('ak-toast');
    if (!t) { t = document.createElement('div'); t.id = 'ak-toast'; t.className = 'ak-toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    const teks = document.createElement('span'); teks.textContent = 'Keputusan tersimpan.';
    const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'mi-btn2'; bt.id = 'ak-toast-batal'; bt.textContent = 'Batalkan';
    t.replaceChildren(teks, bt); t.hidden = false;
    const habis = setTimeout(() => { t.hidden = true; }, 10000);
    bt.addEventListener('click', async () => {
      clearTimeout(habis); bt.disabled = true;
      const b = [...TL.baris.values()].find((x) => x.kirim.id === tlId), versi = TL.versi.get(tlId) ?? null;
      const { error } = await SB.from('tindak_lanjut_keputusan').insert({ tindak_lanjut_id: tlId, peristiwa: 'batal', keputusan: 'batal', merujuk: b && b.berlaku ? b.berlaku.id : null, versi_dasar: versi });
      teks.textContent = error ? (/pemeriksa lain/.test(error.message || '') ? 'Keputusan sudah diubah pemeriksa lain.' : 'Pembatalan gagal. Koreksi lewat Riwayat.') : 'Keputusan dibatalkan. Kiriman kembali ke antrean.';
      bt.remove(); await muatTL(); setTimeout(() => { t.hidden = true; }, 4000);
    });
  };
  const bukaVerif = (r, b, opsi) => {
    let dlg = document.getElementById('ak-verif-dlg');
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.id = 'ak-verif-dlg'; dlg.className = 'mi-dialog ak-verif-dlg'; dlg.setAttribute('aria-labelledby', 'ak-verif-h');
      /* III-462 urutan: ringkasan objek, jawaban, bukti dukung, keputusan, catatan, CaLK, tindakan. */
      /* V-007/V-008: kepala tetap (judul, posisi antrean, navigasi, tutup), badan dua kolom, kaki tetap. */
      dlg.innerHTML = '<form method="dialog" novalidate><div class="ak-verif-kepala"><h2 id="ak-verif-h">Verifikasi penjelasan</h2><span class="ak-verif-posisi" id="ak-verif-posisi" aria-live="polite"></span>'
        + '<span class="ak-verif-nav"><button type="button" class="mi-btn2" id="ak-verif-seb">Sebelumnya</button><button type="button" class="mi-btn2" id="ak-verif-ber">Berikutnya</button></span>'
        + '<button type="button" class="ak-verif-x" id="ak-verif-x" aria-label="Tutup">×</button></div>'
        + '<div class="ak-verif-badan"><div class="ak-verif-kiri">'
        + '<dl class="ak-verif-objek" id="ak-verif-ket"></dl>'
        + '<section class="ak-verif-jawab" aria-labelledby="ak-verif-jawab-h"><h3 id="ak-verif-jawab-h">Jawaban satker</h3><p class="ak-verif-status" id="ak-verif-status"></p><p class="ak-verif-teks" id="ak-verif-teks"></p></section>'
        + '<section class="ak-verif-bukti" aria-labelledby="ak-verif-bukti-h"><h3 id="ak-verif-bukti-h">Bukti dukung</h3><ul id="ak-verif-bukti"></ul></section></div><div class="ak-verif-kanan">'
        + '<fieldset class="ak-verif-pilih" aria-describedby="ak-verif-galat-pilih"><legend>Keputusan</legend><label><input type="radio" name="keputusan" value="diterima"> <span>Terima</span></label><label><input type="radio" name="keputusan" value="dikembalikan"> <span>Kembalikan untuk diperbaiki</span></label><label><input type="radio" name="keputusan" value="lanjutan"> <span>Minta konfirmasi lanjutan</span></label><p class="ak-verif-galat" id="ak-verif-galat-pilih" role="alert"></p></fieldset>'
        + '<label class="ak-verif-catatan" for="ak-verif-catatan">Catatan penelaah <span class="mi-note" id="ak-verif-catatan-ket">(wajib bila dikembalikan atau meminta konfirmasi, minimal 10 karakter)</span></label><textarea id="ak-verif-catatan" name="catatan" maxlength="2000" aria-describedby="ak-verif-catatan-ket ak-verif-galat-catatan"></textarea><p class="ak-verif-galat" id="ak-verif-galat-catatan" role="alert"></p>'
        + '<label class="ak-verif-calk"><input type="checkbox" name="perlu_calk"> <span>Perlu diungkapkan di CaLK</span></label>'
        + '<fieldset class="ak-verif-calk-tujuan" id="ak-verif-calk-tujuan" hidden><legend>Tujuan pengungkapan</legend>'
        + '<label>Periode LK <select name="calk_periode" id="ak-verif-calk-periode"></select></label>'
        + '<label>Bagian CaLK <select name="calk_bagian" id="ak-verif-calk-bagian"><option value="f.lain">F.11 Pengungkapan Lain-lain</option><option value="f.out">F.6 Outstanding</option><option value="f.bmn">F.7 Barang Milik Negara</option><option value="f.ll">F.4 Perbedaan LRA dan LO</option><option value="f.ksn">F.10 Kejadian setelah tanggal neraca</option><option value="peta">Belum jelas, perlu pemetaan</option></select></label>'
        + '<label>Catatan untuk satker <textarea name="calk_catatan" maxlength="1000" rows="2"></textarea></label>'
        + '<label>Usulan redaksi <textarea name="calk_redaksi" id="ak-verif-calk-redaksi" maxlength="4000" rows="4"></textarea></label>'
        + '<p class="mi-note">Satker melihat periode, bagian, catatan untuk satker dan usulan redaksi. Catatan penelaah di atas tetap terpisah.</p></fieldset>'
        + '<p class="ak-verif-peringatan">Keputusan dicatat permanen dan dapat dilihat satker. Catatan penelaah terlihat oleh satker bila jawaban dikembalikan atau diminta konfirmasi.</p></div></div>'
        + '<p class="mi-dialog-pesan" id="ak-verif-pesan" role="status"></p><div class="mi-dialog-aksi"><button type="button" class="mi-btn2" id="ak-verif-batal">Batal</button><button type="submit" class="mi-btn2" id="ak-verif-kirim">Simpan Keputusan</button><button type="submit" class="mi-btn-utama" id="ak-verif-lanjut">Simpan &amp; Lanjut</button></div></form>';
      (document.getElementById('mi-akar') || document.body).append(dlg);
      const tutupPaksa = () => { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); if (dlg._opsi && dlg._opsi.saat) dlg._opsi.saat(); };
      /* V-008: isian yang akan hilang meminta konfirmasi; Batal pada konfirmasi menjaga isian. */
      const kotor = () => { const f = dlg.querySelector('form').elements; return !!(f.keputusan.value || f.catatan.value.trim() || f.perlu_calk.checked); };
      const boleh = () => !kotor() || window.confirm('Isian keputusan belum disimpan dan akan hilang. Lanjutkan?');
      const tutup = () => { if (boleh()) tutupPaksa(); };
      dlg._tutupPaksa = tutupPaksa;
      dlg.querySelector('#ak-verif-batal').addEventListener('click', tutup);
      dlg.querySelector('#ak-verif-x').addEventListener('click', tutup);
      dlg.addEventListener('cancel', (ev) => { if (kotor()) { ev.preventDefault(); tutup(); } });
      const geser = (arah) => {
        const o = dlg._opsi; if (!o || !o.antrean) return;
        if (!boleh()) return;
        let i = dlg._indeks + arah, lewat = 0;
        while (i >= 0 && i < o.antrean.length) { const bb = TL.baris.get(o.antrean[i].id); if (bb && bb.status === 'tunggu') break; lewat++; i += arah; }
        if (i < 0 || i >= o.antrean.length) { const p = document.getElementById('ak-verif-pesan'); p.className = 'mi-dialog-pesan'; p.textContent = arah > 0 ? 'Ini entri terakhir yang masih menunggu pada saringan ini.' : 'Ini entri pertama yang masih menunggu pada saringan ini.'; return; }
        bukaVerif(o.antrean[i], TL.baris.get(o.antrean[i].id), o);
        if (lewat) { const p = document.getElementById('ak-verif-pesan'); p.textContent = `${lewat} entri dilewati karena sudah diputus.`; }
      };
      dlg._geser = geser;
      dlg.querySelector('#ak-verif-seb').addEventListener('click', () => geser(-1));
      dlg.querySelector('#ak-verif-ber').addEventListener('click', () => geser(1));
      const galat = (id, t) => { const g = document.getElementById(id); g.textContent = t || ''; };
      dlg.querySelectorAll('input[name=keputusan]').forEach((i) => i.addEventListener('change', () => galat('ak-verif-galat-pilih')));
      dlg.querySelector('textarea').addEventListener('input', () => galat('ak-verif-galat-catatan'));
      dlg.querySelector('input[name=perlu_calk]').addEventListener('change', (e) => { document.getElementById('ak-verif-calk-tujuan').hidden = !e.target.checked; });
      dlg.querySelector('form').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        if (dlg._menyimpan) return; // cegah simpan ganda
        const f = ev.target.elements, pesan = document.getElementById('ak-verif-pesan'), kirim = document.getElementById('ak-verif-kirim'), x = dlg._aktif;
        const lanjut = !!(ev.submitter && ev.submitter.id === 'ak-verif-lanjut'), bLanjut = document.getElementById('ak-verif-lanjut'), idOp = dlg._idOp;
        const salah = (t) => { pesan.textContent = t; pesan.className = 'mi-dialog-pesan mi-gagal'; };
        galat('ak-verif-galat-pilih'); galat('ak-verif-galat-catatan'); pesan.textContent = ''; pesan.className = 'mi-dialog-pesan';
        /* Validasi gagal: isian dipertahankan, pesan di dekat isian, fokus ke masalah. */
        if (!f.keputusan.value) { galat('ak-verif-galat-pilih', 'Pilih keputusan.'); salah('Pilih keputusan.'); dlg.querySelector('input[name=keputusan]').focus(); return; }
        if (['dikembalikan', 'lanjutan'].includes(f.keputusan.value) && f.catatan.value.trim().length < 10) {
          const t = f.keputusan.value === 'lanjutan' ? 'Tuliskan pertanyaan lanjutan minimal 10 karakter.' : 'Tuliskan alasan pengembalian minimal 10 karakter.';
          galat('ak-verif-galat-catatan', t); salah(t); f.catatan.focus(); return;
        }
        dlg._menyimpan = true; kirim.disabled = true; bLanjut.disabled = true; kirim.setAttribute('aria-busy', 'true'); pesan.textContent = 'Menyimpan…'; pesan.className = 'mi-dialog-pesan';
        const isi = { tindak_lanjut_id: x.kirim.id, keputusan: f.keputusan.value, catatan: f.catatan.value.trim() || null, perlu_calk: f.perlu_calk.checked };
        if (f.perlu_calk.checked) Object.assign(isi, { calk_periode: f.calk_periode.value || null, calk_bagian: f.calk_bagian.value || null, calk_catatan: f.calk_catatan.value.trim() || null, calk_redaksi: f.calk_redaksi.value.trim() || null });
        if (TL.versi.size || x.berlaku) isi.versi_dasar = TL.versi.get(x.kirim.id) ?? null;
        let error = null;
        try { ({ error } = await SB.from('tindak_lanjut_keputusan').insert(isi)); } catch (e) { error = e; }
        if (idOp !== dlg._idOp) return; // V-008: respons lambat dari entri lama diabaikan.
        dlg._menyimpan = false; kirim.disabled = false; bLanjut.disabled = false; kirim.removeAttribute('aria-busy');
        if (error) { if (/pemeriksa lain|sudah diputus/.test(error.message || '')) await muatTL(); return salah(/row-level|permission/i.test(error.message || '') ? 'Anda tidak berwenang memverifikasi baris ini.' : /sendiri/.test(error.message || '') ? 'Penelaah tidak boleh memutus kirimannya sendiri.' : /pemeriksa lain|sudah diputus/.test(error.message || '') ? 'Kiriman ini sudah diputus pemeriksa lain. Daftar diperbarui.' : 'Gagal menyimpan keputusan. Coba lagi.'); }
        pesan.textContent = 'Keputusan tersimpan.'; pesan.className = 'mi-dialog-pesan mi-berhasil';
        await muatTL(); toastBatal(x.kirim.id);
        const o = dlg._opsi;
        if (lanjut && o && o.antrean) {
          let i = dlg._indeks + 1; while (i < o.antrean.length) { const bb = TL.baris.get(o.antrean[i].id); if (bb && bb.status === 'tunggu') break; i++; }
          if (i < o.antrean.length) { bukaVerif(o.antrean[i], TL.baris.get(o.antrean[i].id), o); document.getElementById('ak-verif-pesan').textContent = 'Keputusan sebelumnya tersimpan.'; return; }
          dlg._tutupPaksa(); return;
        }
        dlg._tutupPaksa();
      });
    }
    dlg._aktif = b; dlg._menyimpan = false; dlg._idOp = (dlg._idOp || 0) + 1; dlg._opsi = opsi || null;
    { const kir = document.getElementById('ak-verif-kirim'), lj = document.getElementById('ak-verif-lanjut'); kir.disabled = false; lj.disabled = false; kir.removeAttribute('aria-busy'); }
    const antr = opsi && opsi.antrean ? opsi.antrean : null;
    dlg._indeks = antr ? antr.findIndex((x) => x.id === r.id) : -1;
    document.getElementById('ak-verif-posisi').textContent = antr && dlg._indeks >= 0 ? `${dlg._indeks + 1} dari ${antr.length}` : '';
    dlg.querySelector('.ak-verif-nav').hidden = !antr; document.getElementById('ak-verif-lanjut').hidden = !antr;
    if (antr) { document.getElementById('ak-verif-seb').disabled = dlg._indeks <= 0; document.getElementById('ak-verif-ber').disabled = dlg._indeks >= antr.length - 1; }
    const f = dlg.querySelector('form').elements;
    f.catatan.value = ''; f.perlu_calk.checked = false; [...dlg.querySelectorAll('input[name=keputusan]')].forEach((i) => { i.checked = false; });
    /* III-475: usulan tujuan dari konteks temuan; Super Admin dapat menyunting sebelum menyimpan. Periode bawaan = laporan
       yang sedang disusun pada posisi data (aturan V04), pilihan lain: Semester I, Triwulan III, Tahunan, bulan lain. */
    document.getElementById('ak-verif-calk-tujuan').hidden = true;
    const pos = String((window.MI_META || {}).posisi || ''), mp = /^(\d{4})-(\d{2})-(\d{2})$/.exec(pos);
    const akhirBln = (y, m) => new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
    const bawaan = mp ? (akhirBln(+mp[1], +mp[2]) === pos ? pos : akhirBln(+mp[1], +mp[2] - 1)) : '';
    const yy = mp ? +bawaan.slice(0, 4) : new Date().getFullYear(), namaBln = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    const opsiP = [[bawaan, 'Laporan periode ' + (bawaan ? namaBln(bawaan) : '-') + ' (sesuai posisi data)'], [yy + '-06-30', 'Semester I ' + yy], [yy + '-09-30', 'Triwulan III ' + yy], [yy + '-12-31', 'Tahunan ' + yy]].filter(([v], i, a) => v && a.findIndex(([w]) => w === v) === i);
    f.calk_periode.replaceChildren(...opsiP.map(([v, l]) => new Option(l, v)));
    f.calk_bagian.value = /Persediaan|BMN|Aset/i.test(r.jenis || '') ? 'f.bmn' : 'f.lain'; f.calk_catatan.value = '';
    f.calk_redaksi.value = `Terdapat ${r.jenis || 'transaksi'} ${r.dokumen || ''}${r.uraian ? ' (' + r.uraian + ')' : ''}${r.nilai != null && r.nilai !== '' ? ' senilai Rp' + Number(r.nilai).toLocaleString('id-ID') : ''} yang belum diselesaikan sampai tanggal pelaporan. Penjelasan satker: ${b.kirim.penjelasan || '-'}`.replace(/\s+/g, ' ').trim();
    ['ak-verif-pesan', 'ak-verif-galat-pilih', 'ak-verif-galat-catatan'].forEach((id) => { document.getElementById(id).textContent = ''; });
    document.getElementById('ak-verif-pesan').className = 'mi-dialog-pesan';
    const dl = document.getElementById('ak-verif-ket');
    const baris = [['Satker', r.kode_satker + (r.nama_satker ? ' · ' + r.nama_satker : '')], ['Objek', r.dokumen || '–'], ['Jenis', r.jenis || '–']];
    dl.replaceChildren(...baris.flatMap(([k, v]) => { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; return [dt, dd]; }));
    // Teks ringkas lama tetap tersedia untuk pembaca layar dan uji: kode satker, objek, status, penjelasan.
    dl.setAttribute('aria-label', `${r.kode_satker} · ${r.dokumen || ''} · Status satker: ${b.kirim.status}. Penjelasan: ${b.kirim.penjelasan || '(tidak terbaca)'}`);
    document.getElementById('ak-verif-status').textContent = 'Status satker: ' + (b.kirim.status || '–');
    document.getElementById('ak-verif-teks').textContent = b.kirim.penjelasan || '(penjelasan tidak terbaca)';
    const ul = document.getElementById('ak-verif-bukti'), daftar = (TL.bukti && TL.bukti.get(r.id)) || [];
    ul.replaceChildren(...(daftar.length ? daftar.map((x) => {
      const li = document.createElement('li'), u = document.createElement('button'); u.type = 'button'; u.className = 'mi-konsul'; u.textContent = x.nama_berkas || 'Bukti dukung';
      u.addEventListener('click', async () => { if (!SB || !SB.storage) return; const { data } = await SB.storage.from('bukti-temuan').createSignedUrl(x.objek, 300); if (data && data.signedUrl) window.open(data.signedUrl, '_blank', 'noopener'); });
      li.append(u); return li;
    }) : [Object.assign(document.createElement('li'), { className: 'mi-note', textContent: 'Belum ada bukti dukung diunggah.' })]));
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
  };
  let isiAktif = null;
  const isiBtn = (r) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.idBaris = r.id;
    b.className = 'mi-isi-btn' + (sudahKirim(r) ? ' mi-terkirim' : '');
    const st = TL.baris.get(r.id) || {};
    // V01.2: sesudah diterima, kirim ulang hanya bila pemeriksa meminta lagi atau ada tambahan nominal.
    const mb = masterBaris(r), kp = periodeBaris(r);
    if ((mb && /^Tanpa respons/i.test(mb.tindakan)) || kp === 'PENGINGAT' || /^NIHIL-/.test(kp || '')) { b.textContent = kp && kp.startsWith('NIHIL') ? 'Wajib nihil · tanpa jawaban' : 'Pengingat · selesaikan hingga nihil'; b.disabled = true; b.className += ' mi-diterima'; return b; }
    if (kp === 'TUNDA') { b.textContent = 'Ditanyakan sesudah 31 Desember'; b.disabled = true; b.className += ' mi-diterima'; return b; }
    const periodeBaru = !!(kp && st.kirim && st.kirim.periode_kewajiban !== undefined && st.kirim.periode_kewajiban !== kp);
    if (st.status === 'diterima' && !st.lanjutan && !periodeBaru && sudahKirim(r)) { b.textContent = 'Diterima pemeriksa'; b.disabled = true; b.className += ' mi-diterima'; return b; }
    if (st.status === 'diterima' && periodeBaru) { b.textContent = 'Isi progres periode ini'; b.addEventListener('click', (ev) => { ev.stopPropagation(); bukaIsian(r, b); }); return b; }
    b.textContent = st.status === 'kembali' ? 'Perbaiki dan kirim ulang' : sudahKirim(r) ? 'Penjelasan terkirim · kirim ulang' : 'Isi penjelasan';
    b.addEventListener('click', (ev) => { ev.stopPropagation(); bukaIsian(r, b); });
    return b;
  };
  const bukaIsian = (r, tombol) => {
    const dlg = document.getElementById('mi-dialog-isi');
    const form = document.getElementById('mi-form-isi');
    if (!dlg || !form) return;
    const rk = dash.data('rekap');
    const s = rk.status === 'ok' ? rk.data.find((x) => x.kode_satker === r.kode_satker) : null;
    isiAktif = { r, s, tombol };
    const ket = document.getElementById('mi-isi-ket');
    const bagian = [
      ['Satker', `${r.kode_satker} ${s ? s.nama_satker : (r.nama_satker || '')}`],
      ['Akun', `${r.dokumen || ''}${r.uraian ? ' · ' + r.uraian : ''}`],
      r.nilai != null && r.nilai !== '' ? ['Nilai', `Rp ${fmt(r.nilai)}`] : null,
      r.tautan_status === 'pasti' ? ['Tertaut', 'koreksi dari akun asal yang sudah dijelaskan; penjelasan lama tetap berlaku'] : null,
      r.tambahan != null ? ['Perlu dijelaskan', `tambahan Rp ${fmt(r.tambahan)}; Rp ${fmt(r.nilai_dijelaskan)} sudah dijelaskan sebelumnya dan tetap berlaku`] : null,
      r.tindakan ? ['Catatan penelaah', r.tindakan] : null
    ].filter(Boolean);
    ket.replaceChildren(...bagian.flatMap(([k, v], i) => {
      const b = document.createElement('b'); b.textContent = k + ': ';
      return [...(i ? [document.createElement('br')] : []), b, document.createTextNode(v)];
    }));
    form.elements.status.value = '';
    form.elements.penjelasan.value = '';
    const kl = document.getElementById('mi-isi-kasus-l'); if (kl) { kl.hidden = !/^Kode Akun vs /.test(r.jenis || ''); form.elements.kasus.value = ''; }
    // V02: bukti dapat dilampirkan sebelum kirim; syaratnya mengikuti tindakan. Draf disimpan di perangkat ini saja.
    const bl = document.getElementById('mi-isi-bukti-l'); if (bl) bl.hidden = !(SB && SB.storage);
    if (form.elements.bukti) form.elements.bukti.value = '';
    const syarat = () => { const t = document.getElementById('mi-isi-bukti-syarat'); if (t) t.textContent = buktiWajib(r, form.elements.kasus ? form.elements.kasus.value : '') ? '(wajib untuk tindakan ini)' : '(opsional)'; };
    if (form.elements.kasus) form.elements.kasus.onchange = syarat;
    try { const d = JSON.parse(localStorage.getItem('ak-draf:' + r.id) || 'null'); if (d) { form.elements.status.value = d.status || ''; if (form.elements.kasus) form.elements.kasus.value = d.kasus || ''; form.elements.penjelasan.value = d.penjelasan || ''; } } catch (e) { /* draf rusak diabaikan */ }
    syarat();
    const jd = document.getElementById('mi-dialog-judul'); if (jd) jd.textContent = 'Penjelasan ' + (r.jenis || 'Telaah Akun');
    form.elements.situs.value = '';
    const pengisi = document.getElementById('mi-isi-pengisi');
    if (pengisi) pengisi.textContent = (window.AK_PENGGUNA || {}).email || '';
    const pesan = document.getElementById('mi-isi-pesan');
    pesan.textContent = ''; pesan.className = 'mi-dialog-pesan';
    document.getElementById('mi-isi-kirim').disabled = false;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    form.elements.status.focus();
  };
  (() => {
    const dlg = document.getElementById('mi-dialog-isi');
    const form = document.getElementById('mi-form-isi');
    if (!dlg || !form) return;
    const tutup = () => { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); };
    document.getElementById('mi-isi-batal').addEventListener('click', tutup);
    const bDraf = document.getElementById('mi-isi-draf');
    if (bDraf) bDraf.addEventListener('click', () => {
      if (!isiAktif) return; const f = form.elements, pesan = document.getElementById('mi-isi-pesan');
      try { localStorage.setItem('ak-draf:' + isiAktif.r.id, JSON.stringify({ status: f.status.value, kasus: f.kasus ? f.kasus.value : '', penjelasan: f.penjelasan.value, waktu: Date.now() })); pesan.textContent = 'Draf tersimpan di perangkat ini. Belum terkirim.'; pesan.className = 'mi-dialog-pesan'; }
      catch (e) { pesan.textContent = 'Draf tidak dapat disimpan di perangkat ini.'; pesan.className = 'mi-dialog-pesan mi-gagal'; }
    });
    let mengirim = false;
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (!isiAktif || mengirim) return;
      const f = form.elements;
      const pesan = document.getElementById('mi-isi-pesan');
      const kirim = document.getElementById('mi-isi-kirim');
      const salah = (t) => { pesan.textContent = t; pesan.className = 'mi-dialog-pesan mi-gagal'; };
      if (!f.status.value) return salah('Pilih status tindak lanjut.');
      if (f.penjelasan.value.trim().length < 10) return salah('Tuliskan penjelasan minimal 10 karakter.');
      const { r, tombol } = isiAktif;
      if (f.situs.value) return; // jebakan bot
      const isi = { id_baris: r.id, status: f.status.value, penjelasan: f.penjelasan.value.trim() };
      if (f.kasus && f.kasus.value) isi.kasus = f.kasus.value;
      const berkas = f.bukti && f.bukti.files && f.bukti.files[0];
      const wajib = buktiWajib(r, isi.kasus || '');
      const buktiBaru = (TL.bukti && TL.bukti.get(r.id) || []).some((x) => { const k = (TL.baris.get(r.id) || {}).kirim; return !k || String(x.created_at) > String(k.created_at); });
      if (wajib && !berkas && !buktiBaru) { salah('Bukti dukung wajib untuk tindakan ini. Lampirkan bukti, atau simpan draf dulu.'); if (f.bukti) f.bukti.focus(); return; }
      if (berkas && (berkas.size > BUKTI_MAKS || BUKTI_TOLAK.test(berkas.name))) { salah(berkas.size > BUKTI_MAKS ? 'Berkas lebih dari 50 MB.' : 'Berkas program atau halaman web tidak diterima.'); f.bukti.focus(); return; }
      mengirim = true; kirim.disabled = true;
      pesan.textContent = berkas ? 'Mengunggah bukti…' : 'Mengirim…'; pesan.className = 'mi-dialog-pesan';
      if (berkas) {
        const aman = berkas.name.replace(/[^A-Za-z0-9._-]+/g, '-').slice(-80) || 'bukti', objek = `${r.kode_satker}/${r.id}/${Date.now()}-${aman}`;
        let galat = null;
        try {
          const u = await SB.storage.from('bukti-temuan').upload(objek, berkas, { contentType: berkas.type || 'application/octet-stream', upsert: false });
          const c = u.error ? u : await SB.from('bukti_temuan').insert({ id_baris: r.id, objek, nama_berkas: berkas.name.slice(0, 200), ukuran: berkas.size, mime: berkas.type || null });
          galat = c.error;
        } catch (e) { galat = e; }
        if (galat) { mengirim = false; kirim.disabled = false; return salah('Bukti gagal diunggah, penjelasan belum dikirim. Isian tetap ada; coba lagi atau ganti berkas.'); }
      }
      pesan.textContent = 'Mengirim…';
      let hasil = null;
      try {
        const { error } = await SB.from('tindak_lanjut').insert(isi);
        hasil = error ? { ok: false, pesan: /sudah diterima pemeriksa|Bukti dukung wajib|Jenis bulanan|belum dapat dikonfirmasi|tidak memerlukan jawaban|sesudah 31 Desember/i.test(error.message) ? error.message.replace(/^.*?:\s*(?=[A-Z])/, '') : /row-level|permission|tidak ditemukan/i.test(error.message) ? 'Baris ini di luar cakupan akses Anda.' : /Terlalu banyak/.test(error.message) ? 'Terlalu banyak kiriman. Coba lagi dalam satu jam.' : /JWT|session/i.test(error.message) ? 'Sesi berakhir. Silakan masuk kembali.' : 'Kiriman ditolak. Periksa isian Anda.' } : { ok: true };
      } catch (e) {
        hasil = null;
      }
      kirim.disabled = false; mengirim = false;
      if (!hasil) return salah('Gagal mengirim. Periksa koneksi, lalu coba lagi, atau hubungi narahubung di Aklap Care.');
      if (!hasil.ok) return salah(hasil.pesan || 'Kiriman ditolak. Periksa isian Anda.');
      try { localStorage.removeItem('ak-draf:' + r.id); } catch (e) { /* abaikan */ }
      terkirim.add(r.id); muatTL();
      if (tombol) { tombol.classList.add('mi-terkirim'); tombol.textContent = 'Penjelasan terkirim · kirim ulang'; }
      pesan.textContent = hasil.pesan || 'Terima kasih, penjelasan sudah diterima Bagian Keuangan.';
      pesan.className = 'mi-dialog-pesan mi-berhasil';
      setTimeout(tutup, 1800);
    });
  })();

  // Unduh Excel: buku kerja .xlsx sederhana dibuat di browser, tanpa pustaka luar.
  const xlsxBuat = (sheets) => {
    const enc = new TextEncoder();
    const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
    const kol = (i) => { let s = ''; i += 1; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
    /* Tahap C (III-266–275): baris judul dapat dibekukan (beku = jumlah baris) dan tabel diberi saringan (filter = rentang A1). */
    const sheetXml = (rows, lebar, opsi = {}) => {
      const beku = opsi.beku ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${opsi.beku}" topLeftCell="A${opsi.beku + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` : '';
      const saring = opsi.filter && /^[A-Z]+\d+:[A-Z]+\d+$/.test(opsi.filter) ? `<autoFilter ref="${opsi.filter}"/>` : '';
      const cols = lebar && lebar.length ? '<cols>' + lebar.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('') + '</cols>' : '';
      const tautan = [];
      const body = rows.map((r, ri) => `<row r="${ri + 1}">` + r.map((v, ci) => {
        if (v == null || v === '') return '';
        const ref = kol(ci) + (ri + 1);
        // M02: tautan dalam buku kerja, { t: teks, ke: "'Lembar'!A1" }.
        if (typeof v === 'object' && v.t != null) { if (v.ke) tautan.push(`<hyperlink ref="${ref}" location="${esc(v.ke)}" display="${esc(v.t)}"/>`); v = v.t; }
        if (typeof v === 'number' && isFinite(v)) return `<c r="${ref}"><v>${v}</v></c>`;
        return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
      }).join('') + '</row>').join('');
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${beku}${cols}<sheetData>${body}</sheetData>${saring}${tautan.length ? '<hyperlinks>' + tautan.join('') + '</hyperlinks>' : ''}</worksheet>`;
    };
    const files = [
      ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${esc(s.nama.slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
      ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}</Relationships>`],
      ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheetXml(s.baris, s.lebar, s)])
    ].map(([n, t]) => [enc.encode(n), enc.encode(t)]);
    const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
    const crc = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
    const parts = []; const pusat = []; let off = 0;
    files.forEach(([nama, data]) => {
      const c = crc(data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, c, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true);
      h.setUint16(26, nama.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), nama, data);
      const p = new DataView(new ArrayBuffer(46));
      p.setUint32(0, 0x02014b50, true); p.setUint16(4, 20, true); p.setUint16(6, 20, true); p.setUint16(8, 0x0800, true); p.setUint16(10, 0, true);
      p.setUint16(12, 0, true); p.setUint16(14, 0x21, true); p.setUint32(16, c, true); p.setUint32(20, data.length, true); p.setUint32(24, data.length, true);
      p.setUint16(28, nama.length, true); p.setUint32(42, off, true);
      pusat.push(new Uint8Array(p.buffer), nama);
      off += 30 + nama.length + data.length;
    });
    const besarPusat = pusat.reduce((a, b) => a + b.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, besarPusat, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...pusat, new Uint8Array(e.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  };
  window.miXlsx = xlsxBuat;
  /* M02: satu susunan buku kerja Outstanding Issue untuk semua pintu (satker, pencarian Admin, cakupan wilayah):
     lembar Rekap lebih dulu, lembar Kanwil hanya untuk cakupan lebih dari satu Kanwil, lalu satu lembar per jenis yang
     punya rincian sesudah saringan. Kode satker sebagai teks (nol depan utuh), nilai sebagai angka, tautan dua arah
     Rekap ↔ jenis. Saringan status (perlu/tunggu/calk) disebut di kepala dan diterapkan pada rincian. */
  window.AK.bukuOI = ({ kode, label, saring = '', kanwil = false, catatan = [] }) => {
    const K = new Set([...kode].map(String)), JN = (window.miJenis || []).map(([j]) => j);
    const REK = ((window.MI_DATA || {}).rekap || []).filter((r) => K.has(String(r.kode_satker))).slice().sort((a, b) => String(a.wilayah).localeCompare(String(b.wilayah), 'id') || String(a.nama_satker).localeCompare(String(b.nama_satker), 'id'));
    const peta = new Map(REK.map((r) => [String(r.kode_satker), r])), f = saring && window.AK.saringTL ? window.AK.saringTL(saring) : () => true;
    const RIN = ((window.MI_DATA || {}).rincian || []).filter((x) => K.has(String(x.kode_satker)) && f(x));
    const namaL = (j) => j.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31), jenisAda = JN.filter((j) => RIN.some((x) => x.jenis === j));
    const SARING = { '': 'Tanpa saringan status', perlu: 'Perlu Tindak Lanjut', tunggu: 'Menunggu Verifikasi', calk: 'Pengungkapan CaLK', riwayat: 'Riwayat terverifikasi' };
    const kepala = [['Aklapedia: Outstanding Issue'], ['Data telaah MyIntress per ' + window.AK.teksPosisi.panjang], ['Cakupan', label], ['Saringan', SARING[saring] || saring], ...catatan.map((c) => [c]), []];
    const kolHuruf = (n) => { let t = ''; n += 1; while (n > 0) { const m = (n - 1) % 26; t = String.fromCharCode(65 + m) + t; n = Math.floor((n - 1) / 26); } return t; };
    const lembar = (nama, judul, baris, lebar) => ({ nama, baris: [...kepala, judul, ...baris], lebar, beku: kepala.length + 1, filter: `A${kepala.length + 1}:${kolHuruf(judul.length - 1)}${kepala.length + 1 + Math.max(baris.length, 1)}` });
    const hitung = (r, j) => (saring ? RIN.filter((x) => x.jenis === j && String(x.kode_satker) === String(r.kode_satker)).length : Number(r[j]) || 0);
    const sh = [lembar('Rekap', ['No', 'Kode satker', 'Nama satker', 'Kanwil atau unit', 'Status rekonsiliasi', saring ? 'Rincian tersaring' : 'Total Outstanding Issue', ...JN.map((j) => (jenisAda.includes(j) ? { t: j, ke: `'${namaL(j)}'!A1` } : j))],
      REK.map((r, i) => [i + 1, String(r.kode_satker), r.nama_satker, r.wilayah, r.status_rekon || '', saring ? JN.reduce((a, j) => a + hitung(r, j), 0) : Number(r.total) || 0, ...JN.map((j) => hitung(r, j))]), [6, 12, 40, 30, 22, 14, ...JN.map(() => 12)])];
    if (kanwil) {
      const perW = new Map(); REK.forEach((r) => { if (!perW.has(r.wilayah)) perW.set(r.wilayah, []); perW.get(r.wilayah).push(r); });
      const jml = (v, fn) => v.reduce((a, x) => a + (Number(fn(x)) || 0), 0);
      const bw = [...perW].map(([w, v]) => [w, v.length, v.filter((r) => Number(r.total) > 0).length, jml(v, (r) => r.total), ...JN.map((j) => jml(v, (r) => hitung(r, j)))]);
      bw.push(['Jumlah', REK.length, REK.filter((r) => Number(r.total) > 0).length, jml(REK, (r) => r.total), ...JN.map((j) => jml(REK, (r) => hitung(r, j)))]);
      sh.push(lembar('Kanwil', ['Kanwil atau unit', 'Satker', 'Satker dengan Outstanding Issue', 'Total Outstanding Issue', ...JN], bw, [32, 10, 16, 14, ...JN.map(() => 12)]));
    }
    const angka = (v) => { if (v == null || v === '') return ''; const n = Number(v); return isFinite(n) && /^-?\d+(\.\d+)?$/.test(String(v).trim()) ? n : String(v); };
    jenisAda.forEach((j) => {
      const rows = RIN.filter((x) => x.jenis === j);
      const l = lembar(namaL(j), ['Kode satker', 'Nama satker', 'Kanwil atau unit', 'Dokumen', 'Tanggal', 'Uraian', 'Tindakan', 'Nilai', 'Status tindak lanjut'],
        rows.map((x) => { const r = peta.get(String(x.kode_satker)) || {}; const stt = window.AK.statusBaris ? window.AK.statusBaris(x.id) : ''; return [String(x.kode_satker), r.nama_satker || '', r.wilayah || '', x.dokumen == null ? '' : String(x.dokumen), x.tanggal || '', x.uraian || '', x.tindakan || '', angka(x.nilai), { '': 'Perlu tindak lanjut', kembali: 'Dikembalikan', tunggu: 'Menunggu verifikasi', diterima: 'Diterima' }[stt] || stt]; }),
        [12, 34, 28, 28, 12, 60, 50, 18, 20]);
      l.baris[0] = ['Aklapedia: Outstanding Issue · ' + j, { t: 'Kembali ke Rekap', ke: "'Rekap'!A1" }];
      sh.push(l);
    });
    return xlsxBuat(sh);
  };

  const angkaAtauTeks = (v) => { if (v == null || v === '') return ''; const n = Number(v); return typeof v === 'number' || (/^-?\d+(\.\d+)?$/.test(String(v).trim()) && isFinite(n)) ? n : String(v); };
  const namaFile = (s) => String(s).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
  const unduh = async (nama, blob, pesanEl) => {
    const tulis = (t) => { if (pesanEl) { pesanEl.textContent = t; pesanEl.hidden = !t; } };
    tulis('');
    let dl = null;
    try { dl = window.claude && typeof window.claude.use === 'function' ? await window.claude.use('downloads') : null; } catch (e) { dl = null; }
    if (dl) {
      try { await dl.save({ filename: nama, data: blob }); tulis('File Excel sudah diunduh.'); }
      catch (e) { tulis(e && e.code === 'declined' ? '' : 'File Excel belum bisa diunduh dari tampilan ini. Coba lagi sebentar lagi, atau buka file HTML dashboard.'); }
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = nama; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };
  const JUDUL_EKSPOR = 'Aklapedia: Monitoring dan Telaah Akuntansi';
  window.miUnduh = (nama, blob, el) => unduh(namaFile(nama), blob, el);
  const KET_DATA = 'Data telaah MyIntress per ' + window.AK.teksPosisi.panjang;

  document.querySelectorAll('#mi-unduh-satker').forEach((b) => b.addEventListener('click', () => {
    const k = dash.params().satker; if (!k) return;
    const p = dash.params(), rk = dash.data('rekap'), rc = dash.data('satker-rincian'), sj = dash.data('satker-mutu');
    const s = rk.status === 'ok' ? rk.data.find((x) => x.kode_satker === k) : null; if (!s) return;
    const rows = rc.status === 'ok' ? rc.data : []; /* sudah mengikuti jenis dan saringan yang sedang dipakai */
    const kl = window.AK.kelengkapan(k), rkn = window.AK.rekon(k), RAGU = window.AK.mutu.RAGU_URAIAN;
    const ragu = Object.keys(RAGU).filter((j) => (window.MI_DATA.rincian || []).some((x) => x.kode_satker === k && x.jenis === j));
    const awas = [kl && kl.sisa ? `Rincian belum lengkap: ${fmt(kl.sisa)} Outstanding Issue belum punya rincian di file ini; jangan dianggap selesai.` : '',
      kl && kl.ragu.length ? 'Ada baris rincian pada jenis yang jumlahnya nol di Rekap; satuan hitungnya perlu diverifikasi.' : '',
      rkn && rkn.perlu ? 'Status rekonsiliasi perlu konfirmasi; lihat baris Pencocokan status rekonsiliasi.' : '', ...ragu.map((j) => `${j}: ${RAGU[j]}`)].filter(Boolean);
    const ringkas = [
      [JUDUL_EKSPOR], [KET_DATA], ...(awas.length ? [['Peringatan: ' + awas.join(' ')]] : []), [],
      ['Kode satker', s.kode_satker], ['Nama satker', s.nama_satker], ['Wilayah', s.wilayah], ['Status rekonsiliasi (Rekap)', s.status_rekon || ''],
      ...(rkn && rkn.tdk ? [['Status rekonsiliasi pada rincian TDK', rkn.tdk.teks + (rkn.tdk.dokumen ? ` (dokumen ${rkn.tdk.dokumen})` : '')], ['Pencocokan status rekonsiliasi', (rkn.perlu ? 'Perlu konfirmasi. ' : rkn.label + '. ') + rkn.ket]] : []),
      ['Total Outstanding Issue', Number(s.total)], ...(kl && kl.teks ? [['Kelengkapan rincian', kl.teks]] : []),
      ['Jenis pada lembar Rincian', p.jenis || 'Semua jenis'], ['Saringan pada lembar Rincian', p.saring || 'Tanpa saringan'], ['Baris pada lembar Rincian', rows.length], [],
      ['Jenis', 'Periodisasi', 'Jumlah', 'Baris rincian', 'Periode telaah', 'Rentang tanggal dokumen', 'Status rincian', 'Keterangan'],
      ...(sj.status === 'ok' ? sj.data.map((x) => [x.jenis, x.frekuensi, Number(x.jumlah), Number(x.baris), x.periode_telaah, x.periode, x.status_rincian.label, x.status_rincian.ket]) : [])
    ];
    const rincian = [['Jenis', 'Dokumen', 'Tanggal', 'Uraian', 'Tindak Lanjut', 'Nilai (Rp)'],
      ...rows.map((x) => [x.jenis, (x.dokumen == null ? "" : String(x.dokumen)), x.tanggal || '', x.uraian || '', x.tindakan || '', angkaAtauTeks(x.nilai)])];
    void ringkas; void rincian;
    // M02.1: susunan sama dengan pintu lain (Rekap, lalu lembar per jenis); peringatan kelengkapan masuk kepala Rekap.
    const blob = window.AK.bukuOI({ kode: [s.kode_satker], label: `${s.kode_satker} ${s.nama_satker}`, saring: p.tl || '', catatan: awas.map((x) => 'Peringatan: ' + x) });
    unduh(namaFile(`Outstanding Issue ${s.kode_satker} ${s.nama_satker}${p.jenis ? ' ' + p.jenis : ''}.xlsx`), blob, document.getElementById('mi-unduh-pesan-satker'));
  }));

  /* Peringatan untuk halaman dan ekspor per jenis: rincian kurang, uraian diragukan, dan status rekon pada TDK. */
  const peringatanJenis = (j, m) => {
    const out = [];
    if (m && ['sebagian', 'belum'].includes(m.status.kode) && (m.tanpa || m.sebagian)) out.push(`${fmt(m.tanpa)} satker tanpa rincian${m.sebagian ? ` dan ${fmt(m.sebagian)} satker dengan rincian sebagian` : ''}. Aklapedia tidak membuat rincian pengganti.`);
    if (window.AK.mutu.RAGU_URAIAN[j]) out.push(window.AK.mutu.RAGU_URAIAN[j]);
    if (j === 'TDK') {
      const p = dash.params(), kode = new Set((window.MI_DATA.rincian || []).filter((x) => x.jenis === 'TDK').map((x) => x.kode_satker));
      const n = [...kode].filter((k) => { const r = window.MI_DATA.rekap.find((x) => x.kode_satker === k); return r && dash.diWil(r.wilayah) && (window.AK.rekon(k) || {}).perlu; }).length;
      out.push(`Uraian TDK memuat frasa status rekonsiliasi dari dokumen rekonnya sendiri. Frasa ini bisa berbeda dengan status di Rekap${n ? `; ${fmt(n)} satker perlu konfirmasi` : ''}. Lihat Cek Telaah untuk kedua status dan sumbernya.`);
    }
    return out;
  };
  window.AK.peringatanJenis = peringatanJenis;
  document.querySelectorAll('#mi-unduh-jenis').forEach((b) => b.addEventListener('click', () => {
    const p = dash.params(); const j = p.jenis; if (!j) return;
    const d = dash.data('jenis-rincian'); const rk = dash.data('rekap');
    const peta = new Map(rk.status === 'ok' ? rk.data.map((x) => [x.kode_satker, x]) : []);
    const rows = d.status === 'ok' ? d.data : [];
    const m = mutuJenis();
    const isi = [[JUDUL_EKSPOR], [KET_DATA], ['Jenis', j], ['Wilayah', p.wilayah ? p.wilayah.split(';').join(', ') : 'Semua wilayah'], ['Saringan', p.saring || 'Tanpa saringan'], ['Baris', rows.length],
      ...(m ? [['Periodisasi', m.frekuensi], ['Periode telaah', m.periode.telaah], ['Rentang tanggal dokumen', m.periode.rentang], ['Status rincian', m.status.label + (m.status.ket ? '. ' + m.status.ket : '')]] : []),
      ...peringatanJenis(j, m).map((t) => ['Peringatan', t]), [],
      ['Kode satker', 'Nama satker', 'Wilayah', 'Dokumen', 'Tanggal', 'Uraian', 'Tindak Lanjut', 'Nilai (Rp)'],
      ...rows.map((x) => { const s = peta.get(x.kode_satker) || {}; return [x.kode_satker, x.nama_satker || s.nama_satker || '', s.wilayah || '', (x.dokumen == null ? "" : String(x.dokumen)), x.tanggal || '', x.uraian || '', x.tindakan || '', angkaAtauTeks(x.nilai)]; })];
    const blob = xlsxBuat([{ nama: 'Rincian', baris: isi, lebar: [12, 34, 28, 28, 12, 60, 50, 18] }]);
    unduh(namaFile(`Outstanding Issue ${j}${p.wilayah ? ' ' + (p.wilayah.includes(';') ? p.wilayah.split(';').length + ' Kanwil' : p.wilayah) : ''}.xlsx`), blob, document.getElementById('mi-unduh-pesan-jenis'));
  }));

  document.querySelectorAll('#mi-cetak').forEach((b) => b.addEventListener('click', () => { try { window.print(); } catch (e) { /* cetak tidak tersedia */ } }));

  /* Tombol konsultasi: membawa satker, jenis telaah, periode, dan kode akun ke formulir Aklap Care. */
  const panduanBtn = (r) => {
    const jenis = r.jenis || dash.params().jenis || ''; if (!window.AK.panduanUntuk(jenis, r).length) return '';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mi-konsul mi-panduan'; b.textContent = 'Lihat Panduan Penyelesaian';
    b.addEventListener('click', (ev) => { ev.stopPropagation(); window.AK.bukaPanduan({ kode: r.kode_satker, jenis, baris: r }); });
    return b;
  };
  semua('#mi-panduan-satker, #mi-panduan-jenis').forEach((b) => b.addEventListener('click', () => window.AK.bukaPanduan({ kode: b.id === 'mi-panduan-satker' ? dash.params().satker : null, jenis: dash.params().jenis })));
  const konsulBtn = (r) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mi-konsul'; b.textContent = 'Konsultasikan dengan LO';
    b.addEventListener('click', (ev) => { ev.stopPropagation(); window.AK.konsultasi({ kode: r.kode_satker, jenis: r.jenis || dash.params().jenis || '', baris: r }); });
    return b;
  };
  semua('#mi-konsul-satker').forEach((b) => b.addEventListener('click', () => window.AK.konsultasi({ kode: dash.params().satker, jenis: dash.params().jenis || '' })));

  const baris = (tb, d, key, cols, kosong, klik, aktif) => {
    if (d.status !== 'ok' || !d.data.length) {
      const tr = document.createElement('tr'); const td = document.createElement('td'); td.colSpan = cols.length;
      td.textContent = d.status === 'error' ? 'Data gagal dimuat.' : d.status === 'ok' ? kosong : '—';
      tr.append(td); tb.replaceChildren(tr); return;
    }
    tb.replaceChildren(...d.data.map((r) => {
      const tr = document.createElement('tr');
      tr.dataset.key = encodeURIComponent(r[key]);
      if (klik) { tr.className = 'mi-pick' + (aktif && aktif(r) ? ' mi-on' : ''); tr.onclick = () => klik(r); }
      cols.forEach(([field, num, cls]) => {
        const td = document.createElement('td');
        const v = r[field];
        if (field === 'kelompok_status' && v) {
          const sp = document.createElement('span');
          sp.className = 'mi-pill' + (v === 'Rekon belum selesai' ? ' mi-pill-bad' : '');
          sp.textContent = v; td.append(sp);
        } else if (field === 'status_rincian') {
          const sp = document.createElement('span'); sp.className = 'mi-pill ak-mutu-' + v.kode; sp.textContent = v.label; if (v.ket) sp.title = v.ket; td.append(sp);
        } else if (klik && field === cols[0][0]) {
          /* Tombol di kolom pertama supaya baris bisa dipilih dengan keyboard; kliknya diteruskan ke baris. */
          const b = document.createElement('button'); b.type = 'button'; b.className = 'ak-baris-btn'; b.textContent = v;
          b.setAttribute('data-fokus', (tb.dataset.draw || '') + '-' + r[key]);
          if (aktif) b.setAttribute('aria-pressed', aktif(r) ? 'true' : 'false');
          td.append(b);
        } else td.textContent = v == null || v === '' ? '' : num ? fmt(v) : v;
        if (field === 'tindakan' && MI_FORM_URL && bolehKonfirmasiBaris(r)) { td.append(document.createElement('br'), isiBtn(r)); const v2 = statusVerif(r); if (v2) td.append(v2); }
        else if (field === 'tindakan' && MI_FORM_URL && barisBulanan(r)) { const n = document.createElement('span'); n.className = 'mi-note ak-bulanan'; n.textContent = 'Jenis bulanan: selesaikan di aplikasi sumber. Tidak perlu dikonfirmasi di sini.'; td.append(document.createElement('br'), n); }
        if (field === 'uraian') { const w = document.createElement('div'); w.className = 'mi-aksi-baris'; w.append(panduanBtn(r), konsulBtn(r)); td.append(w); }
        const kelas = [num ? 'mi-num' : '', cls || ''].filter(Boolean).join(' ');
        if (kelas) td.className = kelas;
        tr.append(td);
      });
      return tr;
    }));
  };
  const keSatker = (r) => { dash.setParams({ satker: r.kode_satker, jenis: null, saring: null }); ke('hal-satker'); };
  const pilihWilayah = (r) => dash.setParams({ wilayah: r.wilayah === dash.params().wilayah ? null : r.wilayah });
  let semuaWilayah = false;
  semua('#ak-semua-wilayah').forEach((b) => b.addEventListener('click', () => { semuaWilayah = !semuaWilayah; b.setAttribute('aria-expanded', semuaWilayah ? 'true' : 'false'); b.textContent = semuaWilayah ? 'Ringkas' : 'Tampilkan semua'; dash.refresh(); }));
  const lima = (src) => { const d = dash.data(src); if (d.status !== 'ok') return d;
    if (semuaWilayah) return d;
    const atas = d.data.slice(0, 5), w = dash.params().wilayah;
    /* Wilayah yang sedang disaring selalu ikut terlihat walau tidak masuk lima teratas. */
    if (src === 'wilayah' && w) atas.push(...d.data.filter((r) => dash.diWil(r.wilayah) && !atas.includes(r)));
    return { status: 'ok', data: atas };
  };

  dash.draw('tabel-satker-jenis', (tb) => baris(tb, dash.data('satker-mutu'), 'jenis',
    [['jenis'], ['frekuensi'], ['jumlah', true], ['baris', true], ['periode', false, 'mi-mutu'], ['status_rincian', false, 'mi-mutu']], 'Satker ini tidak punya Outstanding Issue.',
    (r) => dash.setParams({ jenis: r.jenis === dash.params().jenis ? null : r.jenis }), (r) => r.jenis === dash.params().jenis));
  dash.draw('tabel-jenis-satker', (tb) => baris(tb, dash.data('jenis-satker'), 'kode_satker',
    [['nama_satker'], ['wilayah'], ['jumlah', true]], 'Tidak ada satker dengan Outstanding Issue jenis ini.', keSatker));
  dash.draw('tabel-jenis-rincian', (tb) => baris(tb, dash.data('jenis-rincian'), 'id',
    [['nama_satker'], ['dokumen'], ['tanggal'], ['uraian'], ['tindakan', false, 'mi-col-tindakan'], ['nilai', true]], dash.params().saring ? 'Tidak ada baris yang cocok dengan saringan.' : (mutuJenis() || { status: {} }).status.ket || 'Tidak ada baris rincian untuk jenis ini.'));
  dash.draw('j-nama', (el) => { el.textContent = dash.params().jenis || '—'; });
  const arti = (name) => dash.draw(name, (el) => {
    const j = dash.params().jenis, t = [window.miArti[j] || '', window.AK.mutu.RAGU_URAIAN[j] ? 'Perhatian: ' + window.AK.mutu.RAGU_URAIAN[j] : ''].filter(Boolean).join(' ');
    el.textContent = t;
    el.hidden = !t;
  });
  arti('j-arti');
  arti('s-arti');
  const mutuJenis = () => { const d = dash.data('jenis-mutu'); return d.status === 'ok' ? d.data[0] : null; };
  const mutuSatker = () => { const d = dash.data('satker-mutu'), j = dash.params().jenis; return d.status === 'ok' && j ? d.data.find((x) => x.jenis === j) : null; };
  dash.draw('j-catatan', (el) => {
    const m = mutuJenis();
    el.textContent = 'Satu baris per dokumen, barang atau akun yang perlu ditindaklanjuti.'
      + (dash.params().jenis === 'Telaah Akun' ? ' Kolom Tindak Lanjut berisi catatan penelaah. Akun yang sudah dijelaskan satker tidak ditampilkan.' : '')
      + (m && m.status.ket && m.status.kode !== 'nihil' ? ' ' + m.status.ket : '')
      + (m ? peringatanJenis(m.jenis, m).filter((x) => !window.AK.mutu.RAGU_URAIAN[m.jenis] || x !== window.AK.mutu.RAGU_URAIAN[m.jenis]).map((x) => ' ' + x).join('') : '');
  });
  dash.draw('j-mutu', (el) => {
    const m = mutuJenis(); el.hidden = !m; if (!m) return;
    // III-470: jenis yang memakai data sebelumnya menampilkan posisinya sendiri dan tanda belum diperbarui.
    const pj = ((window.MI_META || {}).posisi_jenis || {})[m.jenis], lama = pj && pj < (window.MI_META || {}).posisi;
    const tgl = (d) => { try { return new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return d; } };
    el.replaceChildren(...[['Posisi data', lama ? `${tgl(pj)} · belum diperbarui (data lain per ${window.AK.teksPosisi.panjang})` : window.AK.teksPosisi.panjang], ['Periodisasi', m.frekuensi], ['Periode telaah', m.periode.telaah], ['Rentang tanggal dokumen', m.periode.rentang], ['Status rincian', m.status.label],
      ...(m.tanpa || m.sebagian ? [['Satker tanpa rincian', `${fmt(m.tanpa)} satker${m.sebagian ? `, ${fmt(m.sebagian)} lagi sebagian` : ''}`]] : [])].map(([a, b], i) => {
      const w = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = a;
      if (i === 4) { const sp = document.createElement('span'); sp.className = 'mi-pill ak-mutu-' + m.status.kode; sp.textContent = b; dd.append(sp); } else dd.textContent = b;
      w.append(dt, dd); return w;
    }));
  });
  const kosongAksi = (tb, m) => {
    const d = dash.data('satker-rincian');
    if (!m || dash.params().saring || m.status_rincian.kode !== 'belum' || d.status !== 'ok' || d.data.length) return;
    const td = tb.querySelector('td'); if (!td) return;
    const k = dash.params().satker, w = document.createElement('div'), tombol = (teks, klik, kelas) => { const b = document.createElement('button'); b.type = 'button'; b.className = kelas; b.textContent = teks; b.addEventListener('click', klik); return b; };
    td.textContent = `Rekap mencatat ${fmt(m.jumlah)} Outstanding Issue ${m.jenis} untuk satker ini, tetapi rinciannya belum tersedia di data aplikasi. Aklapedia tidak membuat rincian pengganti.`;
    w.className = 'mi-aksi-baris';
    if (window.AK.panduanUntuk(m.jenis).length) w.append(tombol('Lihat Panduan Penyelesaian', () => window.AK.bukaPanduan({ kode: k, jenis: m.jenis }), 'mi-konsul mi-panduan'));
    w.append(tombol('Laporkan ke LO', () => window.AK.konsultasi({ kode: k, jenis: m.jenis, kosong: m }), 'mi-konsul'));
    td.append(w);
  };
  dash.draw('tabel-rincian', (tb) => { baris(tb, dash.data('satker-rincian'), 'id',
    [['jenis'], ['dokumen'], ['tanggal'], ['uraian'], ['tindakan', false, 'mi-col-tindakan'], ['nilai', true]], dash.params().saring ? 'Tidak ada baris yang cocok dengan saringan.'
      : (mutuSatker() || { status_rincian: {} }).status_rincian.ket || (dash.params().jenis ? 'Tidak ada Outstanding Issue jenis ini di satker ini.' : 'Tidak ada baris rincian untuk satker ini.')); kosongAksi(tb, mutuSatker()); });
  semua('.mi-reset').forEach((b) => b.addEventListener('click', () => dash.setParams({ wilayah: null })));

  const IKON_FREK = { Bulanan: 'BLN', Triwulanan: 'TW', Tahunan: 'THN', Lainnya: 'LNY' };
  dash.draw('kartu-jenis', (el) => {
    const d = dash.data('jenis');
    if (!ready(el, d)) { el.textContent = d.status === 'error' ? 'Data per jenis gagal dimuat.' : ''; return; }
    const j = dash.params().jenis;
    el.replaceChildren(...d.data.filter((r) => !frek() || r.frekuensi === frek()).map((r) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mi-tile' + (r.jenis === j ? ' mi-on' : '') + (r.jumlah ? '' : ' mi-nol');
      b.setAttribute('aria-pressed', r.jenis === j ? 'true' : 'false');
      const ik = document.createElement('span'); ik.className = 'mi-tile-ikon'; ik.textContent = IKON_FREK[r.frekuensi] || '·'; ik.setAttribute('aria-hidden', 'true');
      const tx = document.createElement('span'); tx.className = 'mi-tile-teks';
      const nm = document.createElement('span'); nm.className = 'mi-tile-nama'; nm.textContent = r.jenis;
      const fr = document.createElement('span'); fr.className = 'mi-tile-frek'; fr.textContent = r.frekuensi;
      tx.append(nm, fr);
      const n = document.createElement('span'); n.className = 'mi-tile-n'; n.textContent = fmt(r.jumlah);
      b.append(ik, tx, n);
      if (window.miArti[r.jenis]) b.title = window.miArti[r.jenis];
      b.onclick = () => { dash.setParams({ jenis: r.jenis, saring: null }); ke('hal-jenis'); };
      return b;
    }));
  });

  dash.draw('tabel-wilayah-5', (tb) => baris(tb, lima('wilayah'), 'wilayah',
    [['wilayah'], ['satker', true], ['jumlah', true]], 'Tidak ada data wilayah.',
    pilihWilayah, (r) => !!dash.params().wilayah && dash.diWil(r.wilayah)));
  dash.draw('tabel-satker-5', (tb) => baris(tb, lima('satker'), 'kode_satker',
    [['nama_satker'], ['kelompok_status'], ['total', true]], 'Tidak ada satker dengan Outstanding Issue.', keSatker));

}
