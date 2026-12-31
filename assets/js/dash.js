(() => {
  const D = window.MI_DATA || {};
  const d3 = {
    sum: (a, f) => a.reduce((s, x, i) => { const v = Number(f ? f(x, i) : x); return s + (isFinite(v) ? v : 0); }, 0),
    max: (a, f) => { let m; a.forEach((x, i) => { const v = f ? f(x, i) : x; if (v != null && (m === undefined || v > m)) m = v; }); return m; },
    rollup: (a, red, key) => { const g = new Map(); a.forEach((x) => { const k = key(x); if (!g.has(k)) g.set(k, []); g.get(k).push(x); }); const out = new Map(); g.forEach((v, k) => out.set(k, red(v))); return out; },
    rollups: (a, red, key) => Array.from(d3.rollup(a, red, key))
  };
  window.d3 = d3;
  const calcs = new Map(), draws = [], hooks = [];
  let cache = new Map();
  const baca = () => {
    const p = {};
    new URLSearchParams(location.hash.slice(1)).forEach((v, k) => { if (v !== '') p[k] = v; });
    /* Nilai yang tidak dikenal di tautan diabaikan, supaya halaman tidak menampilkan angka nol yang menyesatkan. */
    /* III-402: beberapa Kanwil sekaligus ditulis dipisah titik koma. */
    if (p.wilayah) { const ok = [...new Set(p.wilayah.split(';').filter((w) => (D.rekap || []).some((r) => r.wilayah === w)))]; if (ok.length) p.wilayah = ok.join(';'); else delete p.wilayah; }
    return p;
  };
  let P = baca();
  const data = (name) => {
    if (cache.has(name)) return cache.get(name);
    let r;
    try {
      if (D[name]) r = { status: 'ok', data: D[name] };
      else if (calcs.has(name)) { const c = calcs.get(name); const masuk = c.inputs.map((i) => data(i)); r = masuk.every((m) => m.status === 'ok') ? { status: 'ok', data: c.fn(...masuk.map((m) => m.data)) } : { status: 'error', data: [] }; }
      else r = { status: 'error', data: [] };
    } catch (e) { console.error(name, e); r = { status: 'error', data: [] }; }
    cache.set(name, r);
    return r;
  };
  const gambar = () => {
    cache = new Map();
    const fokus = document.activeElement && document.activeElement.closest('[data-fokus]');
    const kunciFokus = fokus && fokus.getAttribute('data-fokus');
    draws.forEach(([name, fn]) => document.querySelectorAll(`[data-draw="${name}"]`).forEach((el) => { try { fn(el); } catch (e) { console.error(name, e); } }));
    hooks.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
    /* Isi digambar ulang, jadi kembalikan fokus keyboard ke elemen yang sama. */
    if (kunciFokus && !document.contains(fokus)) {
      const b = Array.from(document.querySelectorAll('[data-fokus]')).find((x) => x.getAttribute('data-fokus') === kunciFokus && x.offsetParent !== null);
      if (b) b.focus({ preventScroll: true });
    }
  };
  let antre = false;
  const jadwal = () => { if (antre) return; antre = true; queueMicrotask(() => { antre = false; gambar(); }); };
  /* Alamat ditulis sekali per perubahan. Pindah halaman, satker, jenis, atau wilayah menambah riwayat (tombol Kembali
     berfungsi); perubahan kecil seperti saringan teks hanya mengganti alamat. */
  const jejak = () => [P.hal, P.satker, P.jenis, P.wilayah, P.reg, P.ts, P.lo, P.kd, P.kda, P.aj].map((v) => v || '').join('|');
  let terakhir = jejak(), menulis = false;
  const tulis = () => {
    if (menulis) return;
    menulis = true;
    queueMicrotask(() => {
      menulis = false;
      const q = new URLSearchParams(P).toString();
      const baru = jejak() !== terakhir;
      terakhir = jejak();
      history[baru ? 'pushState' : 'replaceState'](null, '', q ? '#' + q : location.pathname + location.search);
    });
  };
  const navs = [];
  window.dash = {
    colors: ['#2f6fb5'],
    calc: (name, def) => { calcs.set(name, def); jadwal(); },
    draw: (name, fn) => { if (typeof fn === 'function') draws.push([name, fn]); jadwal(); },
    onData: (fn) => { hooks.push(fn); jadwal(); },
    setLink: (name) => { if (name) P.hal = name; else delete P.hal; tulis(); },
    onNav: (fn) => { navs.push(fn); },
    refresh: () => jadwal(),
    resetParams: () => { P = {}; tulis(); jadwal(); },
    data,
    params: () => ({ ...P }),
    /* Cakupan wilayah aktif (III-401–403): null = nasional. */
    wilSet: () => (P.wilayah ? new Set(P.wilayah.split(';')) : null),
    diWil: (w) => !P.wilayah || P.wilayah.split(';').includes(w),
    setParams: (obj) => {
      Object.entries(obj).forEach(([k, v]) => { if (v == null || v === '') delete P[k]; else P[k] = String(v); });
      tulis();
      jadwal();
    }
  };
  const pindah = () => { P = baca(); terakhir = jejak(); navs.forEach((fn) => fn()); jadwal(); };
  window.addEventListener('popstate', pindah);
  window.addEventListener('hashchange', pindah);
})();
