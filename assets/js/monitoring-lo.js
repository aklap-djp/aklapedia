/* Aklap Monitor > Monitoring LO: Outstanding Issue menurut LO, ekspor, dan konsep pesan. Pesan hanya disusun; tidak ada yang dikirim dari sini. */
(() => {
  const akar = document.getElementById('lom'); if (!akar || !window.AK_LO) return;
  const { el, teksPosisi } = window.AK, fmt = (n) => Number(n).toLocaleString('id-ID');
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const LO = window.AK_LO.daftar.map((o) => ({ ...o, id: slug(o.nama) })), R = ((window.MI_DATA || {}).rekap || []).map((r) => ({ ...r, lo: LO.find((o) => o.nama === (window.AK.loDari(r.kode_satker) || {}).nama) || null }));
  const JENIS = window.miJenis || [], st = { wilayah: '', jenis: '' };
  const loKini = () => LO.find((o) => o.id === window.dash.params().lo) || null;
  /* III-472: yang ditagih hanya yang masih terutang. Baris yang sudah dijawab dan menunggu verifikasi, atau sudah diterima,
     tidak ditagih seolah belum dijawab. Jenis bulanan dan jenis tanpa rincian memakai angka Rekap. Lewat tenggat tidak
     mengeluarkan kasus dari daftar. */
  const RIN = ((window.MI_DATA || {}).rincian || []);
  const terutang = (r, j) => {
    const n = Number(r[j]) || 0, TLb = ((window.AK.terkirim || {}).baris) || new Map(), rin = RIN.filter((x) => x.kode_satker === r.kode_satker && x.jenis === j);
    if (!n || !rin.length || (window.AK.barisBulanan && rin.every((x) => window.AK.barisBulanan(x)))) return n;
    const selesai = rin.filter((x) => { const b = TLb.get(x.id); return b && (b.status === 'tunggu' || (b.status === 'diterima' && !b.lanjutan)); }).length;
    return Math.max(0, rin.length - selesai);
  };
  window.AK.terutang = terutang;
  const nilai = (r) => Number(st.jenis ? r[st.jenis] : r.total);
  const pilih = () => { const o = loKini(); return R.filter((r) => (!o || r.lo === o) && (!st.wilayah || r.wilayah === st.wilayah) && nilai(r) > 0).sort((a, b) => nilai(b) - nilai(a) || a.nama_satker.localeCompare(b.nama_satker, 'id')); };

  const kepala = el('div', 'mi-head'), kt = el('div', 'mi-head-teks'); kt.append(el('h1', 'mi-h1', 'Monitoring LO'), el('p', 'mi-lead', `Outstanding Issue menurut LO pendamping. Data per ${teksPosisi.panjang}.`)); kepala.append(kt);
  const kartu = (judul, ket) => { const s = el('section', 'mi-card'), h = el('div', 'mi-card-head'), t = el('div'); t.append(el('h2', '', judul), el('p', 'mi-note', ket)); h.append(t); s.append(h); return s; };
  const tabel = (kolom) => { const w = el('div', 'mi-tablewrap mi-tall'), t = el('table', 'mi-table'), th = el('thead'), tr = el('tr'), tb = el('tbody'); tr.append(...kolom.map(([k, n]) => { const c = el('th', n ? 'mi-num' : '', k); c.scope = 'col'; return c; })); th.append(tr); t.append(th, tb); w.append(t); return { w, tb }; };
  const sel = (isi, num) => { const td = el('td', num ? 'mi-num' : ''); td.append(isi); return td; };

  const k1 = kartu('Outstanding Issue per LO', 'Pilih satu LO untuk menyaring daftar satker dan konsep pesan di bawah.'), t1 = tabel([['LO'], ['Kanwil atau unit', 1], ['Satker', 1], ['Dengan Outstanding Issue', 1], ['Rekon belum selesai', 1], ['Total Outstanding Issue', 1]]); k1.append(t1.w);
  const k2 = kartu('Daftar satker', 'Hanya satker yang punya Outstanding Issue pada saringan aktif (LO, Kanwil atau unit, dan jenis). Pilih satu satker untuk melihat rinciannya.'), alat = el('div', 'reg-alat');
  const pil = (id, label, ubah) => { const s = el('select', 'ak-select'); s.id = id; s.setAttribute('aria-label', label); s.addEventListener('change', () => ubah(s.value)); alat.append(s); return s; };
  const sLo = pil('lom-lo', 'LO', (v) => { st.wilayah = ''; window.dash.setParams({ lo: v || null }); gambar(); }), sWil = pil('lom-wilayah', 'Kanwil atau unit', (v) => { st.wilayah = v; gambar(); }), sJen = pil('lom-jenis', 'Jenis telaah', (v) => { st.jenis = v; gambar(); });
  const unduh = el('button', 'mi-btn2', 'Unduh Excel'); unduh.type = 'button'; unduh.id = 'lom-unduh'; alat.append(unduh);
  const info = el('p', 'mi-info'), pesanUnduh = el('p', 'mi-msg mi-pesan-ok'); info.setAttribute('role', 'status'); pesanUnduh.hidden = true;
  const t2 = tabel([['Satker'], ['Kanwil atau unit'], ['LO'], ['Status rekon'], ['Outstanding Issue', 1]]); k2.append(alat, info, pesanUnduh, t2.w);
  /* LO-01: Buat Pesan Pengingat. Pesan hanya disusun setelah memilih tepat satu Kanwil; tidak ada bidang pesan kosong di
     tampilan awal. Satker diurut menurut nama (A-Z) dan dinomori tanpa celah. Draf yang disunting disimpan per Kanwil + jenis. */
  const buat = el('button', 'mi-btn-utama', 'Buat Pesan Pengingat'); buat.type = 'button'; buat.id = 'lom-buat'; alat.insertBefore(buat, unduh);
  const dlg = el('dialog', 'mi-dialog lom-dialog'), form = el('form'), judul = el('h2', '', 'Buat Pesan Pengingat'), dKet = el('p', 'mi-note', 'Pilih satu Kanwil. Pesan hanya disusun di sini dan disalin; aplikasi ini tidak mengirim pesan.');
  dlg.id = 'lom-dlg'; dlg.setAttribute('aria-labelledby', 'lom-dlg-h'); judul.id = 'lom-dlg-h'; form.method = 'dialog';
  const lbl = (teks, isi) => { const l = el('label', 'lom-field'); l.append(el('span', '', teks), isi); return l; };
  const dWil = el('select', 'ak-select'), dJen = el('select', 'ak-select'), dRing = el('p', 'mi-info'), ta = el('textarea', 'lom-pesan'), al3 = el('div', 'mi-alat'), salin = el('button', 'mi-btn-utama', 'Salin Pesan'), ulang = el('button', 'mi-btn2', 'Susun Ulang'), tutup = el('button', 'mi-btn2', 'Tutup'), kabar = el('p', 'mi-note');
  dWil.id = 'lom-dlg-wilayah'; dJen.id = 'lom-dlg-jenis'; dWil.required = true; ta.id = 'lom-pesan'; ta.rows = 12; ta.setAttribute('aria-label', 'Pratinjau pesan'); ta.hidden = true; dRing.setAttribute('role', 'status');
  salin.type = ulang.type = tutup.type = 'button'; salin.id = 'lom-salin'; ulang.id = 'lom-ulang'; tutup.id = 'lom-tutup'; kabar.setAttribute('role', 'status'); al3.append(salin, ulang, tutup);
  /* Sumber pengingat (03-Aturan-Sistem bagian 5). Pembagian jenis ke TDL/TDK/Telaah Manual adalah asumsi awal dan perlu
     dikonfirmasi Subbag Aklap. */
  const SUMBER = [['tdl', 'TDL', (j) => !['TDK', 'Telaah Akun', 'Jurnal Manual'].includes(j)], ['tdk', 'TDK', (j) => j === 'TDK'], ['manual', 'Telaah Manual', (j) => ['Telaah Akun', 'Jurnal Manual'].includes(j)]];
  const dSum = el('fieldset', 'lom-sumber'); dSum.append(el('legend', '', 'Sumber'));
  SUMBER.forEach(([k, l]) => { const lb = el('label'), c = el('input'); c.type = 'checkbox'; c.checked = true; c.value = k; c.id = 'lom-sumber-' + k; c.addEventListener('change', () => gambarPesan()); lb.append(c, document.createTextNode(' ' + l)); dSum.append(lb); });
  form.append(judul, dKet, lbl('Kanwil', dWil), dSum, lbl('Jenis telaah', dJen), dRing, ta, al3, kabar); dlg.append(form);
  akar.replaceChildren(kepala, k1, k2, dlg);

  const susun = (x) => {
    const o = loKini(); if (!o && !st.wilayah) return '';
    const w = st.wilayah || o.unit.map((u) => u.nama).join(', ');
    return `Yth. Bapak/Ibu PIC satuan kerja\n${w}\n\nBerdasarkan data telaah MyIntress per ${teksPosisi.panjang}, berikut satuan kerja yang masih memiliki Outstanding Issue${st.jenis ? ` jenis ${st.jenis}` : ''}:\n\n${x.map((r, i) => `${i + 1}. ${r.nama_satker} (${r.kode_satker}): ${fmt(nilai(r))}${(window.AK.rekon(r.kode_satker) || {}).perlu ? ' (status rekonsiliasi perlu konfirmasi)' : ''}`).join('\n')}\n\nMohon ditindaklanjuti sesuai periodisasinya. Rincian per satker dapat dilihat di Aklapedia, menu Aklap Monitor, Cek Telaah.\n\nDemikian kami sampaikan, atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.${o ? `\n\n${o.nama}\nLiaison Officer Aklap` : ''}`;
  };
  /* Dialog: penerima = satker dalam LO aktif (bila ada) dan Kanwil terpilih yang punya Outstanding Issue pada jenis terpilih. */
  const sumberPilih = () => SUMBER.filter(([k]) => dSum.querySelector('#lom-sumber-' + k).checked);
  const draf = new Map(), kunciDraf = () => `${(loKini() || {}).id || ''}|${dWil.value}|${sumberPilih().map(([k]) => k).join(',')}|${dJen.value}`;
  /* Kelompok per jenis (urut daftar indikator), hanya yang berisi; satker urut nama, sekali per jenis. Tanpa nilai, tanpa
     pengenal pegawai dan tanpa rincian dokumen. */
  const kelompok = () => {
    const o = loKini(), sp = sumberPilih();
    return JENIS.map(([j]) => j).filter((j) => (!dJen.value || j === dJen.value) && sp.some(([, , f]) => f(j)))
      .map((j) => ({ j, s: R.filter((r) => (!o || r.lo === o) && r.wilayah === dWil.value && terutang(r, j) > 0).sort((a, b) => a.nama_satker.localeCompare(b.nama_satker, 'id')) }))
      .filter((g) => g.s.length);
  };
  const susunDlg = () => {
    const g = kelompok(), sp = sumberPilih(), x = [...new Set(g.flatMap((k) => k.s))];
    if (!g.length) return { x, g, t: '' };
    const apa = sp.length === SUMBER.length ? 'tindak lanjut' : sp.length === 2 ? `${sp[0][1]} dan ${sp[1][1]}` : sp[0][1];
    const t = `Teman2 berdasarkan Telaah MyIntress per ${teksPosisi.panjang}, berikut ${apa} ${dWil.value}.\n\n`
      + g.map((k, i) => `${String.fromCharCode(65 + i)}. ${k.j}\n${k.s.map((r) => `• ${r.nama_satker}`).join('\n')}`).join('\n')
      + '\n\nTeman2 yang mengalami kendala dalam penyelesaiannya bisa chat saya ya. Terima kasih';
    return { x, g, t };
  };
  const gambarPesan = (paksa) => {
    const pilihW = !!dWil.value; ta.hidden = !pilihW; salin.disabled = ulang.disabled = !pilihW;
    if (!pilihW) { dRing.textContent = 'Pilih satu Kanwil untuk menyusun pesan.'; kabar.textContent = ''; return; }
    const { x, g, t } = susunDlg();
    dRing.textContent = !sumberPilih().length ? 'Pilih paling tidak satu sumber.' : x.length ? `${fmt(x.length)} satker dalam ${fmt(g.length)} jenis. Sumber: Rekap MyIntress per ${teksPosisi.panjang}.` : 'Tidak ada satker di Kanwil ini yang perlu diingatkan pada sumber dan jenis terpilih.';
    if (paksa) draf.delete(kunciDraf());
    ta.value = draf.has(kunciDraf()) ? draf.get(kunciDraf()) : t; ta.hidden = !x.length && !draf.has(kunciDraf()); salin.disabled = !ta.value;
    kabar.textContent = draf.has(kunciDraf()) ? 'Konsep yang sudah disunting untuk Kanwil, sumber dan jenis ini. Tekan Susun Ulang untuk menyusun dari data.' : ta.value ? `${fmt(ta.value.length)} karakter.` : '';
  };
  const isiDlg = () => {
    const o = loKini(), wil = [...new Set(R.filter((r) => (!o || r.lo === o) && Number(r.total) > 0).map((r) => r.wilayah))].sort((a, b) => a.localeCompare(b, 'id'));
    const awal = st.wilayah && wil.includes(st.wilayah) ? st.wilayah : dWil.value && wil.includes(dWil.value) ? dWil.value : '';
    dWil.replaceChildren(new Option('Pilih satu Kanwil', ''), ...wil.map((w) => new Option(w, w))); dWil.value = awal;
    dJen.replaceChildren(new Option('Semua jenis', ''), ...JENIS.map(([j]) => new Option(j, j))); dJen.value = st.jenis;
    judul.textContent = o ? `Buat Pesan Pengingat · ${o.nama}` : 'Buat Pesan Pengingat';
  };
  buat.addEventListener('click', () => { isiDlg(); gambarPesan(); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); dWil.focus(); });
  dWil.addEventListener('change', () => gambarPesan()); dJen.addEventListener('change', () => gambarPesan());
  /* M03: Susun Pesan dibuka langsung di konteks Monitoring untuk satu Kanwil, tanpa pindah ke halaman Monitoring LO. */
  window.AK.susunPesan = (w) => { isiDlg(); if ([...dWil.options].some((x) => x.value === w)) dWil.value = w; gambarPesan(); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); dWil.focus(); };
  tutup.addEventListener('click', () => { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); buat.focus(); });
  const gambar = () => {
    const o = loKini();
    t1.tb.replaceChildren(...LO.map((p) => { const m = R.filter((r) => r.lo === p); return { p, n: m.length, ada: m.filter((r) => Number(r.total) > 0).length, rk: m.filter((r) => r.kelompok_status === 'Rekon belum selesai').length, tot: m.reduce((a, r) => a + Number(r.total), 0) }; }).sort((a, b) => a.p.nama.localeCompare(b.p.nama, 'id')).map((x) => {
      const tr = el('tr', 'mi-pick' + (x.p === o ? ' mi-on' : '')), b = el('button', 'ak-baris-btn', x.p.nama); b.type = 'button'; b.setAttribute('aria-pressed', x.p === o ? 'true' : 'false'); b.setAttribute('data-lo', x.p.id);
      tr.addEventListener('click', () => { st.wilayah = ''; window.dash.setParams({ lo: x.p === o ? null : x.p.id }); gambar(); const f = t1.tb.querySelector(`[data-lo="${x.p.id}"]`); if (f) f.focus({ preventScroll: true }); });
      tr.append(sel(b), sel(fmt(x.p.unit.length), 1), sel(fmt(x.n), 1), sel(fmt(x.ada), 1), sel(fmt(x.rk), 1), sel(fmt(x.tot), 1)); return tr;
    }));
    const wil = [...new Set(R.filter((r) => !o || r.lo === o).map((r) => r.wilayah))].sort((a, b) => a.localeCompare(b, 'id')); if (st.wilayah && !wil.includes(st.wilayah)) st.wilayah = '';
    sLo.replaceChildren(new Option('Semua LO', ''), ...LO.slice().sort((a, b) => a.nama.localeCompare(b.nama, 'id')).map((p) => new Option(p.nama, p.id))); sLo.value = o ? o.id : '';
    sWil.replaceChildren(new Option('Semua Kanwil', ''), ...wil.map((w) => new Option(w, w))); sWil.value = st.wilayah;
    sJen.replaceChildren(new Option('Semua jenis', ''), ...JENIS.map(([j]) => new Option(j, j))); sJen.value = st.jenis;
    const x = pilih(); info.textContent = `${fmt(x.length)} satker, ${fmt(x.reduce((a, r) => a + nilai(r), 0))} Outstanding Issue.`; unduh.disabled = !x.length; pesanUnduh.hidden = true;
    t2.tb.replaceChildren(...(x.length ? x.map((r) => { const tr = el('tr', 'mi-pick'), b = el('button', 'ak-baris-btn', r.nama_satker); b.type = 'button'; tr.addEventListener('click', () => { window.dash.setParams({ satker: r.kode_satker, jenis: st.jenis || null, saring: null }); window.miKe('hal-satker'); }); tr.append(sel(b), sel(r.wilayah), sel(r.lo ? r.lo.nama : 'Belum dipetakan'), sel((() => { const w = el('span', 'ak-rekon-sel'); w.append(el('span', 'mi-pill' + (r.kelompok_status === 'Rekon belum selesai' ? ' mi-pill-bad' : ''), r.kelompok_status)); if ((window.AK.rekon(r.kode_satker) || {}).perlu) w.append(el('span', 'mi-pill ak-mutu-sebagian', 'Perlu konfirmasi')); return w; })()), sel(fmt(nilai(r)), 1)); return tr; }) : [(() => { const tr = el('tr'), td = el('td', '', 'Tidak ada satker yang cocok dengan saringan.'); td.colSpan = 5; tr.append(td); return tr; })()]));
  };
  ulang.addEventListener('click', () => gambarPesan(true));
  ta.addEventListener('input', () => { draf.set(kunciDraf(), ta.value); salin.disabled = !ta.value; kabar.textContent = `${fmt(ta.value.length)} karakter. Sudah disunting.`; });
  salin.addEventListener('click', async () => { let ok = true; try { await navigator.clipboard.writeText(ta.value); } catch (e) { ok = false; ta.focus(); ta.select(); } kabar.textContent = ok ? 'Pesan berhasil disalin.' : 'Penyalinan otomatis tidak tersedia. Teks sudah dipilih, silakan salin manual.'; });
  unduh.addEventListener('click', () => {
    const o = loKini(), x = pilih(), kol = st.jenis ? [st.jenis] : JENIS.map(([j]) => j);
    window.miUnduh(`Monitoring LO${o ? ' ' + o.nama : ''}${st.wilayah ? ' ' + st.wilayah : ''}${st.jenis ? ' ' + st.jenis : ''}.xlsx`, window.miXlsx([{ nama: 'Satker', lebar: [12, 36, 36, 30, 34, 14], baris: [['Aklapedia: Monitoring LO'], ['Data telaah MyIntress per ' + teksPosisi.panjang], ['LO', o ? o.nama : 'Semua LO'], ['Kanwil atau unit', st.wilayah || 'Semua Kanwil'], ['Jenis telaah', st.jenis || 'Semua jenis'], [],
      ['Kode satker', 'Nama satker', 'Kanwil atau unit', 'LO', 'Status rekonsiliasi (Rekap)', 'Pencocokan dengan rincian TDK', 'Outstanding Issue', ...(st.jenis ? [] : kol)], ...x.map((r) => [r.kode_satker, r.nama_satker, r.wilayah, r.lo ? r.lo.nama : '', r.status_rekon, (() => { const k = window.AK.rekon(r.kode_satker); return !k || !k.tdk ? '' : k.perlu ? 'Perlu konfirmasi' : k.label; })(), nilai(r), ...(st.jenis ? [] : kol.map((j) => Number(r[j])))])] }]), pesanUnduh);
  });
  let kunci; window.dash.onData(() => { const k = window.dash.params().lo || ''; if (k !== kunci) { kunci = k; gambar(); } });
})();
