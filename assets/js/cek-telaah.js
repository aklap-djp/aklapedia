/* Cek Telaah: kartu kerja satker (LO, Ingat Satker Saya) dan checklist kesiapan LK. Semua angka dari MI_DATA. */
(() => {
  const kerja = document.getElementById('sk-kerja'), cek = document.getElementById('sk-cek'), saya = document.getElementById('sk-saya');
  if (!kerja || !cek) return;
  const { el, satkerSaya } = window.AK, fmt = (n) => Number(n).toLocaleString('id-ID');
  const rekap = () => (window.MI_DATA || {}).rekap || [], cari = (k) => rekap().find((r) => r.kode_satker === k);
  const tombol = (teks, klik, kelas = 'mi-btn2') => { const b = el('button', kelas, teks); b.type = 'button'; b.addEventListener('click', klik); return b; };
  const buka = (k) => { window.dash.setParams({ satker: k, jenis: null, saring: null }); window.miKe('hal-satker'); };

  const gambarSaya = () => {
    const s = cari(satkerSaya.baca()); if (!saya) return; saya.hidden = !s; if (!s) return;
    saya.replaceChildren(el('span', '', 'Satker saya:'), tombol(s.nama_satker, () => buka(s.kode_satker)), tombol('Hapus', () => { satkerSaya.hapus(); gambar(); }, 'mi-lihat'));
  };
  const gambarKerja = (r) => {
    const o = window.AK.loDari(r.kode_satker), a = el('div', 'sk-lo'), b = el('div', 'sk-ingat'), ingat = satkerSaya.baca() === r.kode_satker;
    a.append(el('span', 'sk-label', 'Liaison Officer (LO)'));
    if (o) a.append(el('b', '', o.nama), el('span', 'sk-ket', o.hp ? window.AK.hpRapi(o.hp) : 'Nomor WhatsApp belum tersedia'), el('span', 'sk-ket', 'Mendampingi ' + o.unit.map((u) => u.nama).join(', '))); else a.append(el('span', 'sk-ket', 'LO belum dipetakan untuk satker ini.'));
    const kabar = el('span', 'sk-ket', ingat ? 'Satker ini diingat di peramban ini. Hanya kode satkernya yang disimpan.' : 'Buka lebih cepat pada kunjungan berikutnya. Hanya kode satker yang disimpan di peramban ini.');
    b.append(el('span', 'sk-label', 'Satker saya'), tombol(ingat ? 'Berhenti mengingat satker ini' : 'Ingat satker saya', () => { if (ingat) satkerSaya.hapus(); else if (!satkerSaya.simpan(r.kode_satker)) { kabar.textContent = 'Tidak bisa disimpan di peramban ini.'; return; } gambar(); const x = kerja.querySelector('.sk-ingat button'); if (x) x.focus(); }), kabar);
    kerja.replaceChildren(a, b);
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
  const gambar = () => { gambarSaya(); const r = cari(window.dash.params().satker); if (r) { gambarKerja(r); gambarCek(r); } };
  window.AK.bukaSatker = buka;
  let kunci = null; window.dash.onData(() => { const k = window.dash.params().satker || ''; if (k !== kunci) { kunci = k; gambar(); } else gambarSaya(); });
})();
