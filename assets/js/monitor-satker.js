/* MON-01: Ringkasan Aklap Monitor untuk satker satu cakupan (paket 23 Des, 02-Panduan-UI-UX.md).
   Tiga kartu (Total Outstanding Issue, Perlu Tindak Lanjut, Status Rekonsiliasi) dan tabel Rincian Outstanding Issue per jenis
   dengan saringan Semua / Perlu Tindak Lanjut / Menunggu Verifikasi / Pengungkapan CaLK. Peran Kanwil, LO dan Admin tetap
   melihat Ringkasan agregat yang lama. Angka dari MI_DATA (cakupan sudah dibatasi RLS) dan status tindak lanjut (AK.terkirim). */
(() => {
  const sec = document.getElementById('beranda'), S = window.AK.satkerTunggal();
  if (!sec || !S) return;
  const { el } = window.AK, fmt = (n) => Number(n).toLocaleString('id-ID');
  sec.classList.add('ak-ms-aktif');
  const akar = el('div', 'ak-ms'); akar.id = 'ak-ms'; sec.prepend(akar);
  const st = { f: '' };
  const tombol = (teks, klik, kelas) => { const b = el('button', kelas, teks); b.type = 'button'; b.addEventListener('click', klik); return b; };
  const TEKS_REKON = { selesai: 'Selesai', belum: 'Belum selesai', konfirmasi: 'Perlu konfirmasi' };
  /* A04: ikon SVG semantik; status rekon dibedakan teks dan ikon, tidak hanya warna. Data gagal tidak memakai centang. */
  const sv = (d) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IKON = {
    total: sv('<path d="M4 5h16M4 12h16M4 19h10"/>'),
    perlu: sv('<path d="M12 8v5"/><circle cx="12" cy="16.5" r=".6" fill="currentColor"/><path d="M10.3 3.9 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>'),
    'rekon-selesai': sv('<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9"/>'),
    'rekon-belum': sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    'rekon-konfirmasi': sv('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.3 2.4c-.5.2-.8.6-.8 1.1v.5"/><circle cx="12" cy="16.8" r=".6" fill="currentColor"/>'),
    'rekon-gagal': sv('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>')
  };

  const kartu = (ikon, judul, nilai, ket, aksi) => {
    const c = el(aksi ? 'button' : 'div', 'ak-ms-kartu'); if (aksi) { c.type = 'button'; c.addEventListener('click', aksi); }
    const i = el('span', 'ak-ms-ikon ak-ms-' + ikon); i.setAttribute('aria-hidden', 'true'); i.innerHTML = IKON[ikon] || IKON.total;
    const t = el('span', 'ak-ms-teks'); t.append(el('span', 'ak-ms-judul', judul), el('span', 'ak-ms-nilai', nilai), el('span', 'ak-ms-ket', ket));
    c.append(i, t); return c;
  };
  const per = () => {
    const rin = ((window.MI_DATA || {}).rincian || []), t = window.AK.terkirim || { status: 'gagal' }, ok = t.status === 'ok';
    return (window.miJenis || []).map(([j, f]) => {
      const b = rin.filter((x) => x.jenis === j), n = (k) => (ok ? b.filter(window.AK.saringTL(k)).length : null);
      return { j, f, jumlah: Number(S[j]) || 0, baris: b.length, perlu: n('perlu'), tunggu: n('tunggu'), calk: ok && t.verifikasi ? n('calk') : null };
    }).filter((x) => st.nol || x.jumlah > 0 || x.baris > 0);
  };

  const gambar = () => {
    const P = per(), ok = (window.AK.terkirim || {}).status === 'ok', rk = window.AK.rekon ? window.AK.rekon(S.kode_satker) : null;
    const perlu = ok ? P.reduce((a, x) => a + x.perlu, 0) : null;
    const kepala = el('div', 'mi-head'), kt = el('div', 'mi-head-teks');
    kt.append(el('h1', 'mi-h1', S.nama_satker), el('p', 'mi-lead', `${S.kode_satker} · ${S.wilayah || ''} · Data per ${window.AK.teksPosisi.panjang}`));
    kepala.append(kt);
    const lo = window.AK.loDari && window.AK.loDari(S.kode_satker);
    if (lo) kepala.append(el('p', 'ak-ms-lo', `LO pendamping: ${lo.nama}`));

    const status = rk ? (TEKS_REKON[rk.gabungan] || 'Data belum tersedia') : 'Data belum tersedia';
    const dasar = el('details', 'ak-ms-dasar'); dasar.hidden = true;
    const kartuRekon = kartu(rk && TEKS_REKON[rk.gabungan] ? 'rekon-' + rk.gabungan : 'rekon-gagal', 'Status Rekonsiliasi', status, 'Ketuk untuk melihat dasar status', () => { dasar.hidden = !dasar.hidden; dasar.open = !dasar.hidden; });
    dasar.append(el('summary', '', 'Dasar status rekonsiliasi'), el('p', '', rk ? [`Rekap: ${rk.rekap.teks || 'belum ada'}.`, rk.tdk ? `Rincian TDK: ${rk.tdk.teks}.` : '', rk.ket || ''].filter(Boolean).join(' ') : 'Status rekonsiliasi belum ada di data.'));
    const kartuPerlu = kartu('perlu', 'Perlu Tindak Lanjut', perlu == null ? '–' : fmt(perlu), perlu == null ? 'Status tindak lanjut belum tersedia' : 'baris yang perlu respons satker', perlu ? () => { st.f = 'perlu'; gambar(); akar.querySelector('.ak-ms-tabel')?.scrollIntoView({ block: 'start' }); } : null);
    const deret = el('div', 'ak-ms-kartu3');
    deret.append(kartu('total', 'Total Outstanding Issue', fmt(Number(S.total) || 0), `${fmt(P.filter((x) => x.jumlah > 0).length)} jenis aktif menurut Rekap`), kartuPerlu, kartuRekon);

    /* Tabel Rincian Outstanding Issue */
    const sec2 = el('section', 'mi-card ak-ms-tabel'), h = el('div', 'mi-card-head'), ht = el('div');
    const def = el('details', 'ak-ms-def'); def.append(el('summary', '', 'Apa itu Outstanding Issue?'), el('p', '', 'Outstanding Issue mencakup To Do List (TDL) MyIntress, Transaksi Dalam Konfirmasi (TDK) MyIntress, serta hasil telaah manual Subbag Aklap yang masih memerlukan konfirmasi atau tindak lanjut satker.'));
    ht.append(el('h2', '', 'Rincian Outstanding Issue'), def); h.append(ht);
    const pils = el('div', 'ak-pils'); pils.setAttribute('role', 'group'); pils.setAttribute('aria-label', 'Saringan rincian');
    /* III-84: jumlah jenis per saringan, termasuk nol. */
    const cocok = (k) => P.filter((x) => !k || (k === 'perlu' ? x.perlu > 0 : k === 'tunggu' ? x.tunggu > 0 : x.calk > 0)).length;
    [['', 'Semua'], ['perlu', 'Perlu Tindak Lanjut'], ['tunggu', 'Menunggu Verifikasi'], ['calk', 'Pengungkapan CaLK']].forEach(([k, l]) => {
      const bisa = !((k === 'calk' && !(ok && (window.AK.terkirim || {}).verifikasi)) || ((k === 'perlu' || k === 'tunggu') && !ok));
      const b = tombol(bisa ? `${l} (${fmt(cocok(k))})` : l, () => { st.f = k; gambar(); akar.querySelector(`.ak-ms-tabel [data-f="${k}"]`)?.focus(); }, 'ak-pil'); b.dataset.f = k;
      b.setAttribute('aria-pressed', st.f === k ? 'true' : 'false');
      if ((k === 'calk' && !(ok && (window.AK.terkirim || {}).verifikasi)) || ((k === 'perlu' || k === 'tunggu') && !ok)) { b.disabled = true; b.title = k === 'calk' ? 'Data belum tersedia. Penandaan pengungkapan oleh Aklap belum ada di aplikasi.' : 'Status tindak lanjut belum tersedia'; }
      pils.append(b);
    });
    const pilih = P.filter((x) => !st.f || (st.f === 'perlu' ? x.perlu > 0 : st.f === 'tunggu' ? x.tunggu > 0 : x.calk > 0))
      .sort((a, b) => (b.perlu || 0) - (a.perlu || 0) || (window.miJenis.findIndex(([j]) => j === a.j) - window.miJenis.findIndex(([j]) => j === b.j)));
    const w = el('div', 'mi-tablewrap'), t = el('table', 'mi-table'), th = el('thead'), tr = el('tr'), tb = el('tbody');
    ['Jenis', 'Jumlah (Rekap)', 'Status', ''].forEach((k, i) => { const c = el('th', i === 1 ? 'mi-num' : '', k); c.scope = 'col'; tr.append(c); }); th.append(tr); t.append(th, tb); w.append(t);
    tb.append(...(pilih.length ? pilih.map((x) => {
      const r = el('tr'), st2 = !ok ? 'Status tindak lanjut belum tersedia' : [x.perlu ? `${fmt(x.perlu)} perlu tindak lanjut` : '', x.tunggu ? `${fmt(x.tunggu)} menunggu verifikasi` : '', x.calk ? `${fmt(x.calk)} pengungkapan CaLK` : '', !x.baris && x.jumlah ? 'Rincian belum tersedia' : '', !x.baris && !x.jumlah ? 'Tidak ada issue' : ''].filter(Boolean).join(' · ');
      const c1 = el('td'); c1.append(el('b', '', x.j), el('span', 'mi-note', ' ' + x.f));
      const buka = tombol('Buka', () => { window.dash.setParams({ satker: S.kode_satker, jenis: x.j, saring: null, tl: st.f || null }); window.miKe('hal-satker'); }, 'mi-lihat');
      buka.setAttribute('aria-label', `Buka rincian ${x.j}`);
      const c4 = el('td'); c4.append(buka);
      r.append(c1, el('td', 'mi-num', fmt(x.jumlah)), el('td', '', st2), c4); return r;
    }) : [(() => { const r = el('tr'), c = el('td', '', st.f ? 'Tidak ada jenis dengan status ini.' : 'Tidak ada Outstanding Issue untuk satker ini.'); c.colSpan = 4; r.append(c); return r; })()]));
    const alat = el('div', 'mi-alat');
    alat.append(tombol('Unduh Excel', () => window.miUnduh && window.miXlsx && window.miUnduh(`Outstanding Issue ${S.kode_satker}${st.f ? ' ' + st.f : ''}.xlsx`, window.miXlsx([{ nama: 'Rincian', lebar: [30, 14, 14, 18, 18], baris: [['Aklapedia: Rincian Outstanding Issue'], [`${S.kode_satker} ${S.nama_satker}`], ['Data per ' + window.AK.teksPosisi.panjang], ['Saringan', { '': 'Semua', perlu: 'Perlu Tindak Lanjut', tunggu: 'Menunggu Verifikasi' }[st.f]], [], ['Jenis', 'Frekuensi', 'Jumlah (Rekap)', 'Perlu tindak lanjut', 'Menunggu verifikasi'], ...pilih.map((x) => [x.j, x.f, x.jumlah, x.perlu, x.tunggu])] }])), 'mi-btn2'),
      tombol('Cetak', () => { try { window.print(); } catch (e) { /* tidak tersedia */ } }, 'mi-btn2'));
    /* III-101: jenis bernilai nol tetap bisa dibuka. */
    const nol = el('label', 'ak-ms-nol'), cb = el('input'); cb.type = 'checkbox'; cb.id = 'ak-ms-nol'; cb.checked = !!st.nol;
    cb.addEventListener('change', () => { st.nol = cb.checked; gambar(); document.getElementById('ak-ms-nol')?.focus(); });
    nol.append(cb, ' Tampilkan juga jenis tanpa Outstanding Issue');
    sec2.append(h, pils, nol, w, alat);
    akar.replaceChildren(kepala, deret, dasar, sec2);
  };
  let kunci = ''; window.dash.onData(() => { const k = (window.AK.terkirim || {}).status + '|' + ((window.AK.terkirim || {}).ids || new Set()).size; if (k !== kunci) { kunci = k; gambar(); } });
  gambar();
})();
