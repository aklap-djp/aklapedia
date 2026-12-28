/* Cek Telaah: kartu LO pendamping, checklist kesiapan LK (tidak untuk satker satu cakupan, MON-01), dan saringan
   Perlu Tindak Lanjut / Menunggu Verifikasi dari Beranda. "Ingat Satker Saya" dihapus (paket 23 Des). Semua angka dari MI_DATA. */
(() => {
  const kerja = document.getElementById('sk-kerja'), cek = document.getElementById('sk-cek');
  if (!kerja || !cek) return;
  const { el } = window.AK, fmt = (n) => Number(n).toLocaleString('id-ID');
  const rekap = () => (window.MI_DATA || {}).rekap || [], cari = (k) => rekap().find((r) => r.kode_satker === k);
  const tombol = (teks, klik, kelas = 'mi-btn2') => { const b = el('button', kelas, teks); b.type = 'button'; b.addEventListener('click', klik); return b; };
  const buka = (k) => { window.dash.setParams({ satker: k, jenis: null, saring: null }); window.miKe('hal-satker'); };

  const gambarKerja = (r) => {
    const o = window.AK.loDari(r.kode_satker), a = el('div', 'sk-lo');
    a.append(el('span', 'sk-label', 'Liaison Officer (LO)'));
    if (o) a.append(el('b', '', o.nama), el('span', 'sk-ket', o.hp ? window.AK.hpRapi(o.hp) : 'Nomor WhatsApp belum tersedia'), el('span', 'sk-ket', 'Mendampingi ' + o.unit.map((u) => u.nama).join(', '))); else a.append(el('span', 'sk-ket', 'LO belum dipetakan untuk satker ini.'));
    kerja.replaceChildren(a);
  };

  /* ---------- Checklist ---------- */
  const LINGKUP = { Bulanan: ['Bulanan'], Triwulanan: ['Bulanan', 'Triwulanan'], Tahunan: ['Bulanan', 'Triwulanan', 'Tahunan', 'Lainnya'] };
  let lingkup = 'Bulanan';
  const gambarCek = (r) => {
    const baris = new Map(); ((window.MI_DATA || {}).rincian || []).forEach((x) => { if (x.kode_satker === r.kode_satker) baris.set(x.jenis, (baris.get(x.jenis) || 0) + 1); });
    /* Hanya yang tertulis di status rekonsiliasi. Bagian yang tidak disebut tidak ditampilkan. */
    const st = String(r.status_rekon || ''), dari = (nama, ok, belum, ya, tidak) => (ok.test(st) ? [[nama, true, ya]] : belum.test(st) ? [[nama, false, tidak]] : []);
    /* MON-02: bila status di Rekap dan pada rincian TDK belum bisa dicocokkan, butir ditandai Perlu konfirmasi dan tidak dihitung selesai. */
    const rk = window.AK.rekon(r.kode_satker) || {}, konf = (nama) => [[nama, false, 'Perlu konfirmasi']];
    const butir = [
      ...(rk.perlu ? konf('Rekonsiliasi SAKTI dan SPAN') : dari('Rekonsiliasi SAKTI dan SPAN', /Rekon selesai/i, /Rekon belum selesai/i, 'Selesai', 'Belum selesai')),
      ...(rk.todoBeda ? konf('TDL MyIntress menurut status rekonsiliasi') : dari('TDL MyIntress menurut status rekonsiliasi', /Todolist selesai/i, /Todolist belum selesai/i, 'Selesai', 'Belum selesai')),
      ...dari('Tutup periode', /(?!)/, /Belum Tutup Periode/i, '', 'Belum tutup'),
      ...dari('Hasil rekonsiliasi', /Hasil Rekonsiliasi Terbentuk/i, /(?!)/, /dalam proses penerbitan BAR/i.test(st) ? 'Terbentuk, BAR dalam proses' : 'Terbentuk', '').map((x) => (rk.perlu ? [x[0], false, x[2] + ' menurut Rekap, perlu konfirmasi'] : x)),
      ...(window.miJenis || []).filter(([, f]) => LINGKUP[lingkup].includes(f)).map(([j, f]) => {
        const n = Number(r[j]), b = baris.get(j) || 0, ragu = !n && b > 0;
        return [`${j} (${f})`, !n && !ragu, n ? `${fmt(n)} belum selesai` : ragu ? 'Perlu dicek' : 'Selesai', n || b ? j : ''];
      })
    ];
    const selesai = butir.filter((x) => x[1]).length, kepala = el('div', 'mi-card-head'), t = el('div'), pils = el('div', 'ak-pils');
    t.append(el('h2', '', 'Checklist kesiapan LK'), el('p', 'mi-note', `${selesai} dari ${butir.length} butir selesai menurut data per ${window.AK.teksPosisi.panjang}. Daftar ini membantu pengecekan dan bukan penetapan kesiapan LK.${rk.perlu ? ' Status rekonsiliasi di Rekap dan pada rincian TDK perlu dikonfirmasi; lihat Status rekonsiliasi di atas.' : ''}`));
    pils.setAttribute('role', 'group'); pils.setAttribute('aria-label', 'Periode laporan');
    pils.append(...Object.keys(LINGKUP).map((k) => { const b = tombol(k, () => { lingkup = k; gambarCek(r); cek.querySelector('[aria-pressed=true]').focus(); }, 'ak-pil'); b.setAttribute('aria-pressed', k === lingkup ? 'true' : 'false'); return b; }));
    kepala.append(t, pils);
    const ul = el('ul', 'sk-butir'); ul.append(...butir.map(([nama, ok, teks, jenis]) => {
      const li = el('li'), n = jenis ? tombol(nama, () => { window.dash.setParams({ jenis, saring: null }); document.getElementById('rincian-satker').scrollIntoView({ block: 'start' }); }, 'sk-tautan') : el('span', '', nama);
      li.append(n, el('span', 'mi-pill' + (ok ? '' : ' ak-mutu-sebagian'), teks)); return li;
    }));
    cek.replaceChildren(kepala, ul);
  };
  /* M03/MON-01: checklist kesiapan LK tidak lagi dibuat di Monitor untuk peran apa pun; status rekon tetap di kartu atas. */
  const gambar = () => { const r = cari(window.dash.params().satker); if (r) { gambarKerja(r); cek.hidden = true; cek.replaceChildren(); } };
  void gambarCek;
  window.AK.bukaSatker = buka;

  /* ---------- Saringan tindak lanjut ---------- */
  const TL = () => window.AK.terkirim || { status: 'gagal' }, labelTL = (k) => window.AK.TL_LABEL[k];
  const cocokTL = (k) => { const f = window.AK.saringTL(k); return ((window.MI_DATA || {}).rincian || []).filter(f); };
  window.dash.draw('s-tl', (w) => {
    const k = window.dash.params().tl; w.hidden = !labelTL(k); if (w.hidden) return;
    const ket = TL().status === 'ok' ? `Saringan: ${labelTL(k)}` : TL().status === 'memuat' ? 'Memuat status tindak lanjut…' : `Status tindak lanjut belum tersedia, jadi saringan ${labelTL(k)} tidak diterapkan.`;
    w.replaceChildren(el('span', '', ket), tombol('Hapus saringan', () => window.dash.setParams({ tl: null }), 'mi-lihat'));
  });
  window.dash.draw('tl-satker', (w) => {
    const p = window.dash.params(); w.hidden = !labelTL(p.tl) || !!cari(p.satker); if (w.hidden) return;
    if (TL().status !== 'ok') { w.replaceChildren(el('p', 'mi-note', TL().status === 'memuat' ? 'Memuat status tindak lanjut…' : 'Status tindak lanjut belum tersedia. Pilih satker di atas.')); return; }
    const per = new Map(); cocokTL(p.tl).forEach((x) => per.set(x.kode_satker, (per.get(x.kode_satker) || 0) + 1));
    const ul = el('ul', 'ak-tl-list');
    ul.append(...[...per].map(([k, n]) => [cari(k), n]).filter(([r]) => r).sort((a, b) => b[1] - a[1] || a[0].nama_satker.localeCompare(b[0].nama_satker, 'id')).map(([r, n]) => {
      const li = el('li'); li.append(tombol(`${r.nama_satker} (${r.kode_satker})`, () => buka2(r.kode_satker), 'sk-tautan'), el('span', 'mi-pill', `${fmt(n)} baris`)); return li;
    }));
    w.replaceChildren(el('h3', '', `${labelTL(p.tl)}: ${fmt(per.size)} satker`), per.size ? ul : el('p', 'mi-note', 'Tidak ada baris dengan status ini.'));
  });
  const buka2 = (k) => { window.dash.setParams({ satker: k, jenis: null, saring: null }); window.miKe('hal-satker'); };

  /* Satker satu cakupan (MON-01): tanpa pencarian satker lain dan tanpa Monitoring LO; langsung melihat miliknya sendiri. */
  if (window.AK.satkerTunggal()) document.querySelector('.mi-app')?.classList.add('ak-satu');
  const otomatis = () => { const t = window.AK.satkerTunggal(), p = window.dash.params(); if (t && !p.satker && p.hal === 'hal-satker') window.dash.setParams({ satker: t.kode_satker }); };
  let kunci = null; window.dash.onData(() => { otomatis(); const k = window.dash.params().satker || ''; if (k !== kunci) { kunci = k; gambar(); } });
})();
