/* UI-01: tema warna per pengguna (paket 23 Des, 02-Panduan-UI-UX.md "Tema per pengguna").
   Tujuh tema jadi + Mix & Match. Hanya mengganti variabel warna (sidebar, kartu Monitor, kartu Studio, aksen) dan motif;
   isi halaman, formulir, angka, cakupan dan Studio tidak disentuh. Pilihan disimpan per akun di peramban ini; bila
   penyimpanan diblokir, tema tetap berlaku selama sesi. Mode terang/gelap tetap tombol tersendiri. */
(() => {
  const app = document.querySelector('.mi-app'), top = document.querySelector('.mi-tema-btn');
  if (!app || !top) return;
  const { el } = window.AK;
  const TEMA = [
    ['cobalt', 'Cobalt & Violet', '#102552', '#2546B3', '#5443B7', '#FFCE48', 'galaksi'],
    ['garnet', 'Garnet & Gold', '#790F17', '#90151B', '#77121B', '#F3CD80', 'geometri'],
    ['matcha', 'Matcha & Raspberry', '#10604C', '#00604B', '#A51E51', '#AFEFCE', 'daun'],
    ['pine', 'Pine & Mint', '#163D36', '#166453', '#71314D', '#ACEDD2', 'pinus'],
    ['plum', 'Plum & Lilac', '#39213F', '#693473', '#833556', '#EAD0FA', 'kelopak'],
    ['graphite', 'Graphite & Blush', '#28262D', '#514B58', '#783145', '#FFD5E1', 'lingkaran'],
    ['espresso', 'Espresso & Peach', '#422B27', '#80493B', '#84374B', '#FFD5BF', 'gelombang'],
    /* IV-072: skema opsional, hanya palet. Latar, kartu dan teks diatur token CSS [data-skema=sage-ivory]; tanpa motif. */
    ['sage-ivory', 'Sage & Ivory', '#465C47', '#748B6F', '#A08064', '#F5E5C5', 'tanpa']
  ];
  const AWAL = { id: 'cobalt' };
  /* A04: Mix & Match dapat memakai motif tema mana pun atau mematikannya. */
  const MOTIF = [['titik', 'Titik halus'], ['galaksi', 'Galaksi'], ['geometri', 'Geometri'], ['daun', 'Daun'], ['pinus', 'Pinus'], ['kelopak', 'Kelopak'], ['lingkaran', 'Lingkaran'], ['gelombang', 'Gelombang'], ['tanpa', 'Tanpa motif']];
  const kunci = () => 'ak-skema:' + ((window.AK_PENGGUNA || {}).id || (window.AK_PENGGUNA || {}).email || 'tamu');
  let kini = AWAL;
  const baca = () => { try { const v = JSON.parse(localStorage.getItem(kunci()) || 'null'); return v && v.id ? v : null; } catch (e) { return null; } };
  const simpan = (v) => { try { localStorage.setItem(kunci(), JSON.stringify(v)); return true; } catch (e) { return false; } };
  const hex = (v, cad) => (/^#[0-9a-f]{6}$/i.test(v || '') ? v : cad);
  const nilai = (v) => {
    if (v.id === 'mix') { const m = TEMA[TEMA.length - 1]; return { side: hex(v.side, '#134052'), mon: hex(v.mon, '#087170'), std: hex(v.std, '#933259'), aksen: hex(v.aksen, '#FFE3AE'), motif: MOTIF.some(([k]) => k === v.motif) ? v.motif : 'titik' }; }
    const t = TEMA.find((x) => x[0] === v.id) || TEMA[0];
    return { side: t[2], mon: t[3], std: t[4], aksen: t[5], motif: t[6] };
  };
  const terapkan = (v) => {
    kini = v;
    const s = app.style;
    if (v.id === 'cobalt') { ['--ak-side-gradient', '--z-mon', '--z-std', '--z-aksen'].forEach((k) => s.removeProperty(k)); delete app.dataset.skema; delete app.dataset.motif; return; }
    const n = nilai(v);
    s.setProperty('--ak-side-gradient', `linear-gradient(165deg, ${n.side}, color-mix(in srgb, ${n.side} 78%, #000))`);
    s.setProperty('--z-mon', n.mon); s.setProperty('--z-std', n.std); s.setProperty('--z-aksen', n.aksen);
    app.dataset.skema = v.id; app.dataset.motif = n.motif;
  };

  /* Tombol Tema di bilah atas dan dialognya. Escape menutup (bawaan <dialog>). */
  const btn = el('button', 'mi-top-btn ak-skema-btn'); btn.type = 'button'; btn.id = 'ak-skema-btn'; btn.setAttribute('aria-haspopup', 'dialog');
  btn.innerHTML = '<svg class="mi-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.7 0 2-1.3 1.3-2.3-.8-1.1-.2-2.7 1.2-2.7H17a4 4 0 0 0 4-4c0-5-4-9-9-9z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10.5" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/></svg><span>Tema</span>';
  top.before(btn);
  const dlg = el('dialog', 'mi-dialog ak-skema'), f = el('form'); dlg.id = 'ak-skema'; dlg.setAttribute('aria-labelledby', 'ak-skema-h'); f.method = 'dialog';
  const h = el('h2', '', 'Tema tampilan'); h.id = 'ak-skema-h';
  const daftar = el('div', 'ak-skema-daftar'); daftar.setAttribute('role', 'radiogroup'); daftar.setAttribute('aria-label', 'Pilihan tema');
  const kabar = el('p', 'mi-note'); kabar.setAttribute('role', 'status');
  const pilihan = (id, nama, warna) => {
    const l = el('label', 'ak-skema-opsi'), r = el('input'); r.type = 'radio'; r.name = 'ak-skema'; r.value = id; r.id = 'ak-skema-' + id;
    r.className = 'ak-skema-radio';
    const c = el('span', 'ak-skema-warna'); c.setAttribute('aria-hidden', 'true'); warna.forEach((w) => { const i = el('i'); i.style.background = w; c.append(i); });
    /* III-462/A04: seluruh kartu dapat dipilih; radio asli tetap untuk keyboard dan pembaca layar, tanpa lingkaran bawaan mengambang. */
    const cek = el('span', 'ak-skema-cek'); cek.setAttribute('aria-hidden', 'true');
    cek.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7"/></svg>';
    l.append(r, c, el('span', 'ak-skema-nama', nama), cek); r.addEventListener('change', () => lihat({ id })); return l;
  };
  daftar.append(...TEMA.map((t) => pilihan(t[0], t[1], t.slice(2, 6))), pilihan('mix', 'Mix & Match', ['#134052', '#087170', '#933259', '#FFE3AE']));
  const mix = el('fieldset', 'ak-skema-mix'), lg = el('legend', '', 'Mix & Match'); mix.append(lg);
  const warna = (k, label) => { const l = el('label'), i = el('input'); i.type = 'color'; i.id = 'ak-mix-' + k; i.addEventListener('input', () => lihat({ ...mixNilai(), id: 'mix' })); l.append(el('span', '', label), i); mix.append(l); return i; };
  const wSide = warna('side', 'Sidebar'), wMon = warna('mon', 'Monitor'), wStd = warna('std', 'Studio'), wAks = warna('aksen', 'Aksen');
  const lm = el('label'), sm = el('select', 'ak-select'); sm.id = 'ak-mix-motif'; sm.append(...MOTIF.map(([v, l]) => new Option(l, v))); sm.addEventListener('change', () => lihat({ ...mixNilai(), id: 'mix' })); lm.append(el('span', '', 'Motif'), sm); mix.append(lm);
  const mixNilai = () => ({ side: wSide.value, mon: wMon.value, std: wStd.value, aksen: wAks.value, motif: sm.value });
  /* III-79: pilihan hanya pratinjau; tema ditetapkan dengan Terapkan, dan Batal mengembalikan tema tersimpan. */
  const aksi = el('div', 'mi-dialog-aksi ak-skema-aksi'), reset = el('button', 'mi-btn2 ak-skema-reset', 'Kembali ke tema awal'), batal = el('button', 'mi-btn2', 'Batal'), tutup = el('button', 'mi-btn-utama', 'Terapkan');
  reset.type = 'button'; batal.type = 'button'; tutup.type = 'button'; reset.id = 'ak-skema-reset'; batal.id = 'ak-skema-batal'; tutup.id = 'ak-skema-terapkan';
  const kanan = el('div', 'ak-skema-aksi-kanan'); kanan.append(batal, tutup); aksi.append(reset, kanan);
  const pratinjau = el('p', 'mi-note ak-skema-pratinjau'); pratinjau.hidden = true; pratinjau.textContent = 'Pratinjau. Tekan Terapkan untuk menyimpan tema ini.';
  f.append(h, daftar, mix, pratinjau, aksi, kabar); dlg.append(f); (document.getElementById('mi-akar') || document.body).append(dlg);

  const segarkan = () => {
    daftar.querySelectorAll('input').forEach((r) => { r.checked = r.value === kini.id; });
    mix.hidden = kini.id !== 'mix';
    const n = nilai(kini.id === 'mix' ? kini : { ...kini }); if (kini.id === 'mix') { wSide.value = n.side; wMon.value = n.mon; wStd.value = n.std; wAks.value = n.aksen; sm.value = n.motif; }
    btn.title = 'Tema: ' + (kini.id === 'mix' ? 'Mix & Match' : (TEMA.find((t) => t[0] === kini.id) || TEMA[0])[1]);
  };
  let tersimpan = AWAL;
  const tetapkan = (v) => { tersimpan = v; pratinjau.hidden = true; kabar.textContent = simpan(v) ? '' : 'Tema berlaku selama sesi ini; peramban tidak mengizinkan penyimpanan.'; };
  const lihat = (v) => {
    if (v.id === 'mix' && !v.side) { const n = nilai({ id: 'mix' }); v = { id: 'mix', ...n }; }
    terapkan(v); segarkan(); pratinjau.hidden = JSON.stringify(v) === JSON.stringify(tersimpan); return v;
  };
  const pilih = (v) => { tetapkan(lihat(v)); };
  const tutupDlg = () => { dlg.close ? dlg.close() : dlg.removeAttribute('open'); btn.focus(); };
  reset.addEventListener('click', () => { lihat(AWAL); daftar.querySelector('input').focus(); });
  tutup.addEventListener('click', () => { tetapkan(kini); tutupDlg(); });
  batal.addEventListener('click', () => { lihat(tersimpan); tutupDlg(); });
  dlg.addEventListener('cancel', () => { lihat(tersimpan); });
  btn.addEventListener('click', () => { segarkan(); dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''); (daftar.querySelector('input:checked') || daftar.querySelector('input')).focus(); });

  tersimpan = baca() || AWAL; terapkan(tersimpan); segarkan();
  window.AK.tema = { daftar: TEMA.map((t) => t[0]).concat('mix'), kini: () => ({ ...kini }), pilih };
})();
