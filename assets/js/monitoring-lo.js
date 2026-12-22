/* Aklap Monitor > Monitoring LO: Outstanding Issue menurut LO, ekspor, dan konsep pesan. Pesan hanya disusun; tidak ada yang dikirim dari sini. */
(() => {
  const akar = document.getElementById('lom'); if (!akar || !window.AK_LO) return;
  const { el, teksPosisi } = window.AK, fmt = (n) => Number(n).toLocaleString('id-ID');
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const LO = window.AK_LO.daftar.map((o) => ({ ...o, id: slug(o.nama) })), R = ((window.MI_DATA || {}).rekap || []).map((r) => ({ ...r, lo: LO.find((o) => o.nama === (window.AK.loDari(r.kode_satker) || {}).nama) || null }));
  const JENIS = window.miJenis || [], st = { wilayah: '', jenis: '' };
  const loKini = () => LO.find((o) => o.id === window.dash.params().lo) || null;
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
  const k3 = kartu('Konsep pesan', 'Disusun dari saringan di atas. Periksa dan sunting sebelum disalin; aplikasi ini tidak mengirim pesan.'), ta = el('textarea', 'lom-pesan'), al3 = el('div', 'mi-alat'), salin = el('button', 'mi-btn-utama', 'Salin pesan'), ulang = el('button', 'mi-btn2', 'Susun ulang'), kabar = el('p', 'mi-note');
  ta.id = 'lom-pesan'; ta.rows = 14; ta.setAttribute('aria-label', 'Konsep pesan'); salin.type = ulang.type = 'button'; salin.id = 'lom-salin'; kabar.setAttribute('role', 'status'); al3.append(salin, ulang); k3.append(ta, al3, kabar);
  akar.replaceChildren(kepala, k1, k2, k3);

  const susun = (x) => {
    const o = loKini(); if (!o && !st.wilayah) return '';
    const w = st.wilayah || o.unit.map((u) => u.nama).join(', ');
    return `Yth. Bapak/Ibu PIC satuan kerja\n${w}\n\nBerdasarkan data telaah MyIntress per ${teksPosisi.panjang}, berikut satuan kerja yang masih memiliki Outstanding Issue${st.jenis ? ` jenis ${st.jenis}` : ''}:\n\n${x.map((r, i) => `${i + 1}. ${r.nama_satker} (${r.kode_satker}): ${fmt(nilai(r))}${(window.AK.rekon(r.kode_satker) || {}).perlu ? ' (status rekonsiliasi perlu konfirmasi)' : ''}`).join('\n')}\n\nMohon ditindaklanjuti sesuai periodisasinya. Rincian per satker dapat dilihat di Aklapedia, menu Aklap Monitor, Cek Telaah.\n\nDemikian kami sampaikan, atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.${o ? `\n\n${o.nama}\nLiaison Officer Aklap` : ''}`;
  };
  /* Konsep yang sudah disunting tidak ditimpa saat saringan diganti; Susun ulang menyusun dari saringan baru. */
  let disunting = false;
  const gambarPesan = (paksa) => { const x = pilih(), t = x.length ? susun(x) : ''; if (disunting && !paksa) { kabar.textContent = 'Saringan berubah. Konsep yang sudah disunting tidak diganti; tekan Susun ulang untuk menyusun dari saringan baru.'; return; } disunting = false; ta.value = t; ta.disabled = salin.disabled = ulang.disabled = !t; ta.placeholder = x.length ? 'Pilih satu LO atau satu Kanwil untuk menyusun pesan.' : 'Tidak ada satker yang cocok dengan saringan.'; kabar.textContent = t ? `${fmt(t.length)} karakter, ${x.length} satker.` : ''; };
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
    gambarPesan();
  };
  ulang.addEventListener('click', () => gambarPesan(true));
  ta.addEventListener('input', () => { disunting = true; kabar.textContent = `${fmt(ta.value.length)} karakter. Sudah disunting.`; });
  salin.addEventListener('click', async () => { let ok = true; try { await navigator.clipboard.writeText(ta.value); } catch (e) { ok = false; ta.focus(); ta.select(); } kabar.textContent = ok ? 'Pesan berhasil disalin.' : 'Penyalinan otomatis tidak tersedia. Teks sudah dipilih, silakan salin manual.'; });
  unduh.addEventListener('click', () => {
    const o = loKini(), x = pilih(), kol = st.jenis ? [st.jenis] : JENIS.map(([j]) => j);
    window.miUnduh(`Monitoring LO${o ? ' ' + o.nama : ''}${st.wilayah ? ' ' + st.wilayah : ''}${st.jenis ? ' ' + st.jenis : ''}.xlsx`, window.miXlsx([{ nama: 'Satker', lebar: [12, 36, 36, 30, 34, 14], baris: [['Aklapedia: Monitoring LO'], ['Data telaah MyIntress per ' + teksPosisi.panjang], ['LO', o ? o.nama : 'Semua LO'], ['Kanwil atau unit', st.wilayah || 'Semua Kanwil'], ['Jenis telaah', st.jenis || 'Semua jenis'], [],
      ['Kode satker', 'Nama satker', 'Kanwil atau unit', 'LO', 'Status rekonsiliasi (Rekap)', 'Pencocokan dengan rincian TDK', 'Outstanding Issue', ...(st.jenis ? [] : kol)], ...x.map((r) => [r.kode_satker, r.nama_satker, r.wilayah, r.lo ? r.lo.nama : '', r.status_rekon, (() => { const k = window.AK.rekon(r.kode_satker); return !k || !k.tdk ? '' : k.perlu ? 'Perlu konfirmasi' : k.label; })(), nilai(r), ...(st.jenis ? [] : kol.map((j) => Number(r[j])))])] }]), pesanUnduh);
  });
  let kunci; window.dash.onData(() => { const k = window.dash.params().lo || ''; if (k !== kunci) { kunci = k; gambar(); } });
})();
