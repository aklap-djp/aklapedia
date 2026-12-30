/* Penjaga halaman portal dan pemuat data.
   1. Tanpa sesi Supabase yang sah, langsung ke halaman masuk (alamat #hal= ikut dibawa).
   2. Akun yang belum aktif (password belum dibuat) atau dinonaktifkan dikeluarkan.
   3. Data telaah, posisi data, direktori LO, dan pengumuman diambil lewat Supabase API. RLS di basis data
      menentukan baris mana yang boleh dibaca; skrip ini tidak memutuskan hak akses.
   4. Setelah data ada, skrip portal dimuat berurutan (daftar di data-skrip), lalu DOMContentLoaded dan load dipicu ulang. */
(() => {
  const BASE = location.pathname.replace(/[^/]*$/, '');
  const skrip = (document.currentScript && document.currentScript.dataset.skrip || '').split(/\s+/).filter(Boolean);
  const sb = window.akSupabase;
  const galat = (t) => { const g = document.getElementById('ak-galat'); if (g) { g.textContent = t; g.hidden = false; } document.documentElement.classList.remove('ak-memuat'); };
  const keMasuk = (alasan) => {
    const ke = BASE + 'masuk/?' + alasan + '=1' + (alasan === 'habis' ? location.hash : '');
    if (typeof window.akArahkan === 'function') window.akArahkan(ke); else location.replace(ke);
  };
  window.akKeMasuk = keMasuk;
  const JENIS = ['Aset Belum Detil', 'Aset Belum Valprove', 'TKI-TMI Ast', 'Persediaan Belum Detil', 'Persediaan Belum Approve', 'TDK', 'Belum Catat SP2D Koreksi', 'TK-TM Ast',
    'Kode Akun vs BMN', 'Kode Akun vs Persediaan', 'Saldo Tidak Normal', 'Pagu Minus', 'TGR Belum Settlement', 'UYBDT', 'Telaah Akun', 'Jurnal Manual'];

  /* IV-006: daftar jenis dari katalog bila ada (nama saat terbit tetap dipakai riwayat), selain itu 16 jenis bawaan. */
  const jenisAktif = () => { const K = window.AK_KATALOG; if (!K) return JENIS; const pos = (window.MI_META || {}).posisi || new Date().toISOString().slice(0, 10);
    const a = K.filter((x) => x.berlaku_mulai <= pos && (x.status === 'aktif' || (x.berlaku_sampai && x.berlaku_sampai >= pos))).map((x) => x.nama); return [...JENIS.filter((j) => a.includes(j) || !K.some((x) => x.nama === j)), ...a.filter((j) => !JENIS.includes(j))]; };
  window.AK_JENIS_AKTIF = jenisAktif;

  /* Mengambil seluruh baris sebuah tabel per halaman 1.000 baris (batas bawaan Data API). */
  const semua = async (tabel, kolom, urut) => {
    const out = [];
    for (let i = 0; ; i += 1000) {
      const { data, error } = await sb.from(tabel).select(kolom).order(urut, { ascending: true }).range(i, i + 999);
      if (error) throw error;
      out.push(...data);
      if (data.length < 1000) return out;
    }
  };

  const muatData = async () => {
    const [posisi, satker, rekap, rincian, lo, kabar, akses] = await Promise.all([
      // III-477: kolom baru dibaca bila migrasi tahap 3 sudah jalan; jika belum, kembali ke kolom lama.
      sb.from('data_posisi').select('posisi,jam,contoh,posisi_jenis').limit(1).then((r) => (r.error ? sb.from('data_posisi').select('posisi,jam,contoh').limit(1) : r)),
      semua('satker', 'kode_satker,nama_satker,kode_kanwil,wilayah', 'kode_satker'),
      semua('telaah_rekap', 'kode_satker,no,status_rekon,kelompok_status,jumlah,total', 'no'),
      semua('telaah_rincian', 'id,urut,kode_satker,jenis,dokumen,tanggal,uraian,nilai,tindakan,nilai_dijelaskan,tambahan,tinjau,tautan_asal,tautan_status', 'urut').catch(() => semua('telaah_rincian', 'id,urut,kode_satker,jenis,dokumen,tanggal,uraian,nilai,tindakan', 'urut')),
      semua('care_contacts', 'nama,hp,unit,urutan,per', 'urutan'),
      sb.from('announcements').select('id,judul,kategori,deskripsi,terbit,periode,sumber,url,tautan,penting,berakhir,status').eq('status', 'published').order('terbit', { ascending: false }).limit(200),
      sb.rpc('akses_saya')
    ]);
    for (const r of [posisi, kabar, akses]) if (r.error) throw r.error;
    /* IV-006: katalog Jenis Telaah berversi. Tabel belum ada atau gagal dibaca = pakai 16 jenis bawaan (tidak memblokir Monitor). */
    try {
      const k = await sb.from('jenis_telaah').select('kode,nama,frekuensi,status,berlaku_mulai,berlaku_sampai,versi,profil,kolom,instruksi,sumber').order('versi', { ascending: true });
      if (!k.error && k.data && k.data.length) { const t = new Map(); k.data.forEach((x) => t.set(x.kode, x)); window.AK_KATALOG = [...t.values()]; window.AK_KATALOG_RIWAYAT = k.data; }
    } catch (e) { /* katalog opsional */ }
    const p = (posisi.data || [])[0];
    window.MI_META = p ? { posisi: p.posisi, jam: p.jam || '', contoh: p.contoh === true, ...(p.posisi_jenis && Object.keys(p.posisi_jenis).length ? { posisi_jenis: p.posisi_jenis } : {}) } : { posisi: '', jam: '', contoh: false };
    const S = new Map(satker.map((s) => [s.kode_satker, s]));
    window.MI_DATA = {
      rekap: rekap.map((r) => {
        const s = S.get(r.kode_satker) || {};
        const o = { no: r.no, kode_kanwil: s.kode_kanwil, wilayah: s.wilayah, kode_satker: r.kode_satker, nama_satker: s.nama_satker, status_rekon: r.status_rekon, kelompok_status: r.kelompok_status };
        for (const j of jenisAktif()) o[j] = Number((r.jumlah || {})[j]) || 0;
        for (const [k, v] of Object.entries(r.jumlah || {})) if (!(k in o)) o[k] = v;
        o.total = r.total; return o;
      }),
      rincian: rincian.map((r) => ({ id: r.id, kode_satker: r.kode_satker, jenis: r.jenis, dokumen: r.dokumen, tanggal: r.tanggal, uraian: r.uraian, nilai: r.nilai == null ? null : Number(r.nilai), tindakan: r.tindakan == null ? '' : r.tindakan,
        ...(r.tambahan != null ? { tambahan: Number(r.tambahan), nilai_dijelaskan: r.nilai_dijelaskan == null ? null : Number(r.nilai_dijelaskan) } : {}), ...(r.tinjau ? { tinjau: r.tinjau } : {}), ...(r.tautan_status ? { tautan_asal: r.tautan_asal, tautan_status: r.tautan_status } : {}) }))
    };
    window.AK_LO = { per: (lo[0] && lo[0].per) || '', daftar: lo.map((o) => ({ nama: o.nama, hp: o.hp || '', unit: o.unit || [] })) };
    window.AK_KABAR_DB = (kabar.data || []).map((x) => Object.fromEntries(Object.entries(x).filter(([, v]) => v != null)));
    const a = akses.data || [];
    const cakupan = a.filter((x) => x.scope_type);
    const peran = [...new Set(a.map((x) => x.role))];
    /* Batch III (matriks akses): Admin Aklap dan Super Admin membaca Monitor nasional; RLS memastikan hal yang sama di server. */
    const pengelola = peran.some((x) => x === 'super_admin' || x === 'admin_aklap');
    let wilayah = [];
    if (pengelola && window.AK_PENGGUNA) {
      /* III-194: wilayah dampingan dari penugasan, terpisah dari peran. Tabel belum ada = tanpa penugasan. */
      try {
        const w = await sb.from('penugasan_wilayah').select('kode_kanwil').eq('user_id', window.AK_PENGGUNA.id).is('selesai', null);
        wilayah = [...new Set(((w && !w.error && w.data) || []).map((x) => x.kode_kanwil))];
      } catch (e) { wilayah = []; }
    }
    window.AK_AKSES = { status: pengelola || cakupan.some((x) => x.scope_type === 'nasional') ? 'nasional' : !cakupan.length ? 'belum' : 'terbatas', peran, cakupan, wilayah };
  };

  /* IV-039: setiap skrip dimuat dengan versi build supaya sesi lama dan baru memakai kode yang sama. */
  const VERSI = ((window.AKLAP_CONFIG || {}).versi || 'dev').replace(/[^\w.-]/g, '');
  window.AK_VERSI = VERSI;
  const muatSkrip = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src + (VERSI !== 'dev' ? '?v=' + VERSI : ''); s.async = false; s.onload = ok; s.onerror = () => no(new Error('Gagal memuat ' + src)); document.body.append(s); });
  const gabungKabar = () => {
    const K = window.AK_KONTEN && window.AK_KONTEN['hal-update'];
    if (!K || !window.AK_KABAR_DB || !window.AK_KABAR_DB.length) return;
    const ada = new Set((K.item || []).map((x) => x.id));
    K.item = [...(K.item || []), ...window.AK_KABAR_DB.filter((x) => !ada.has(x.id))];
  };

  (async () => {
    if (!sb) { galat('Aklapedia belum terhubung ke Supabase. Isi assets/js/config.js sesuai docs/SUPABASE.md.'); return; }
    const { data: u, error: eu } = await sb.auth.getUser();
    if (eu || !u || !u.user) { keMasuk('habis'); return; }
    const st = await sb.rpc('status_akun');
    if (st.error || st.data !== 'active') { await sb.auth.signOut({ scope: 'local' }); keMasuk(st.data === 'pending' ? 'belumaktif' : 'habis'); return; }
    window.AK_PENGGUNA = { email: u.user.email, id: u.user.id };
    try { await muatData(); } catch (e) { galat('Data telaah gagal dimuat. Muat ulang halaman ini. Jika masih gagal, hubungi admin Aklapedia.'); return; }
    try { for (const s of skrip) { await muatSkrip(s); if (/konten\.js$/.test(s)) gabungKabar(); } } catch (e) { galat('Sebagian tampilan gagal dimuat. Muat ulang halaman ini.'); return; }
    document.documentElement.classList.remove('ak-memuat');
    document.dispatchEvent(new Event('DOMContentLoaded'));
    window.dispatchEvent(new Event('load'));
  })();
})();
