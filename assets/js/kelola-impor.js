/* III-421–428, III-470, I01–I03, I02: impor multi-berkas di Kelola Data (Super Admin).
   Alur: tentukan cakupan → pilih/seret banyak berkas → tiap sheet dikenali dari judul kolom dan isi → perbaiki jenis,
   keluarkan atau ganti yang gagal → unggah satu draf → putuskan kategori yang tidak diunggah → pratinjau gabungan →
   satu kali Terbitkan. Nercob akrual E1 (bila ada) dibandingkan dulu; rincian Telaah Akun hanya untuk akun berselisih.
   Server menegakkan semua syarat lagi (migration 20261228120000_iii477_impor.sql). */
(() => {
  const C = window.AK_CETAKAN;
  window.AK_KELOLA_IMPOR = (ctx) => {
    const { SB, el, tabel, isiBaris, tombol, yakin, pesanGalat, fmt, tglPendek, sidik } = ctx;
    const JENIS = C.JENIS_16, PENGURAI = 'cetakan-1';
    const kartu = el('section', 'mi-card kd-kartu'); kartu.id = 'kd-impor';
    const st = { cakupan: new Set(JENIS), sheet: [], posisi: '', draf: null, nercob: null, bandingN: null, galatBaca: [] };

    // 1. Cakupan
    const fsC = el('fieldset', 'kd-cakupan'); fsC.append(el('legend', '', 'Cakupan paket'));
    const ulC = el('div', 'kd-cakupan-isi');
    JENIS.forEach((j) => { const l = el('label', 'kd-cek'), i = el('input'); i.type = 'checkbox'; i.checked = true; i.value = j; i.addEventListener('change', () => { i.checked ? st.cakupan.add(j) : st.cakupan.delete(j); gambar(); }); l.append(i, ' ' + j); ulC.append(l); });
    fsC.append(ulC, el('p', 'kd-ket', 'Jenis di luar cakupan tidak diubah. Jenis dalam cakupan tanpa berkas wajib diputuskan sebelum terbit.'));

    // 2. Berkas
    const zona = el('label', 'kd-unggah kd-zona'), masukan = el('input');
    masukan.type = 'file'; masukan.multiple = true; masukan.id = 'kd-berkas'; masukan.accept = '.xlsx,.csv,.tsv,.txt,.html,.htm,.json';
    zona.append(el('span', '', 'Pilih atau seret semua cetakan sumber (XLSX, CSV, TSV, TXT, HTML, mi-data.json). Nama berkas hanya petunjuk; jenis dikenali dari judul kolom dan isi.'), masukan);
    ['dragover', 'dragenter'].forEach((e) => zona.addEventListener(e, (ev) => { ev.preventDefault(); zona.classList.add('kd-seret'); }));
    zona.addEventListener('dragleave', () => zona.classList.remove('kd-seret'));
    zona.addEventListener('drop', (ev) => { ev.preventDefault(); zona.classList.remove('kd-seret'); tambahBerkas([...(ev.dataTransfer?.files || [])]); });
    masukan.addEventListener('change', () => { tambahBerkas([...masukan.files]); masukan.value = ''; });
    const tDaftar = tabel(['Berkas · sheet', 'Jenis terdeteksi', 'Keyakinan', 'Posisi', 'Baris sah', 'Ditahan', 'Tindakan']); tDaftar.w.id = 'kd-daftar';
    const ulMasalah = el('ul', 'kd-galat'); ulMasalah.id = 'kd-masalah';
    const lPos = el('label', 'kd-posisi'), iPos = el('input'); iPos.type = 'date'; iPos.id = 'kd-posisi'; lPos.append(el('span', '', 'Posisi data paket (menurut sumber, bukan waktu unggah)'), iPos);
    iPos.addEventListener('change', () => { st.posisi = iPos.value; gambar(); });
    const ringkas = el('div', 'kd-ringkas'); ringkas.id = 'kd-ringkas';
    const bUnggah = tombol('Unggah dan bandingkan', 'mi-btn-utama'); bUnggah.id = 'kd-unggah';
    const hasil = el('div', 'kd-hasil'); hasil.id = 'kd-hasil';
    const pesan = el('p', 'mi-msg'); pesan.id = 'kd-pesan'; pesan.setAttribute('role', 'status');
    kartu.append(el('h2', '', 'Impor sumber Monitor'), fsC, zona, tDaftar.w, ulMasalah, lPos, ringkas, bUnggah, hasil, pesan);

    let urutSheet = 0;
    const tambahBerkas = async (files, ganti) => {
      pesan.textContent = 'Membaca berkas di peramban…';
      for (const f of files) {
        try {
          const buf = await f.arrayBuffer(), sd = await sidik(buf);
          if (!ganti && st.sheet.some((s) => s.sidikBerkas === sd)) { st.galatBaca.push(`${f.name}: isi sama dengan berkas lain (duplikat), tidak ditambahkan.`); continue; }
          const r = /\.xls$/i.test(f.name) ? (() => { throw new Error('Format .xls lama belum didukung. Simpan ulang sebagai .xlsx.'); })() : await C.bacaBerkas(f.name, buf);
          const lembar = r.format === 'mi-data' ? C.bacaMiData(f.name, new TextDecoder().decode(buf)) : r.sheets;
          if (ganti) st.sheet = st.sheet.filter((s) => s.berkas !== ganti);
          if (!lembar.length) st.sheet.push({ id: ++urutSheet, berkas: f.name, sheet: '-', jenis: null, keyakinan: 0, alasan: 'Berkas tidak berisi tabel yang terbaca.', gagal: true, sidikBerkas: sd, rows: [] });
          lembar.forEach((s) => st.sheet.push({ ...s, id: ++urutSheet, sidikBerkas: sd, ikut: true }));
        } catch (e) { st.sheet.push({ id: ++urutSheet, berkas: f.name, sheet: '-', jenis: null, keyakinan: 0, alasan: String(e.message || e), gagal: true, rows: [] }); }
      }
      // Jenis ganda: hanya satu sheet per jenis yang ikut, agar tidak dijumlahkan dua kali.
      const dipakai = new Set();
      st.sheet.forEach((s) => { if (!s.jenis || s.gagal || !s.ikut) return; const k = s.jenis; if (JENIS.includes(k) || ['Rekap', 'SUM Telaah Akun', 'Nercob Akrual'].includes(k)) { if (dipakai.has(k)) { s.ikut = false; s.catatan = 'Jenis ganda: sheet lain untuk jenis ini sudah dipakai.'; } else dipakai.add(k); } });
      siapkan(); pesan.textContent = '';
      if (!st.posisi) { const ps = [...new Set(st.sheet.filter((s) => s.ikut && s.posisi).map((s) => s.posisi))]; if (ps.length === 1) { st.posisi = ps[0]; iPos.value = ps[0]; } }
      gambar();
    };
    /* Petakan sheet menjadi baris; dipanggil ulang saat jenis dikoreksi. */
    const siapkan = () => {
      const ring = st.sheet.find((s) => s.jenis === 'Ringkasan Kanwil');
      st.sheet.forEach((s) => {
        if (s.gagal) return;
        if (s.siap) { s.hasil = { rincian: s.siap, ditahan: [] }; return; }
        if (JENIS.includes(s.jenis)) s.hasil = C.petakan(s, s.jenis);
        else if (s.jenis === 'Rekap') s.hasil = s.rekapSiap ? { satker: s.rekapSiap, ditahan: [] } : C.bacaRekap(s, ring);
        else if (s.jenis === 'SUM Telaah Akun') s.hasil = { sum: C.bacaSum(s), ditahan: [] };
        else if (/^Nercob/.test(s.jenis)) s.hasil = C.bacaNercob(s);
        else s.hasil = null;
      });
    };
    const masalah = () => {
      const m = [];
      st.sheet.forEach((s) => {
        const nm = `${s.berkas} · ${s.sheet}`;
        if (s.gagal) m.push(`${nm}: ${s.alasan} Ganti berkas ini.`);
        else if (s.ikut && s.ambigu && !s.dipastikan) m.push(`${nm}: jenis ragu (${s.ambigu.join(' atau ')}). Pilih jenis yang benar.`);
        else if (s.ikut && s.jenis && !s.posisi && s.jenis !== 'Ringkasan Kanwil') m.push(`${nm}: posisi data tidak terbaca. Isi posisi sheet ini.`);
        else if (s.ikut && s.posisi && st.posisi && s.posisi !== st.posisi && s.jenis !== 'Ringkasan Kanwil') m.push(`${nm}: posisi ${tglPendek(s.posisi)} berbeda dengan posisi paket ${tglPendek(st.posisi)}.`);
      });
      st.galatBaca.forEach((g) => m.push(g));
      return m;
    };
    const opsiJenis = (s) => {
      const sel = el('select', 'ak-select'); sel.setAttribute('aria-label', `Jenis untuk ${s.berkas} ${s.sheet}`);
      [['', 'Tidak dipakai'], ...JENIS.map((j) => [j, j]), ['Rekap', 'Rekap (pembanding)'], ['Ringkasan Kanwil', 'Ringkasan Kanwil'], ['SUM Telaah Akun', 'SUM Telaah Akun'], ['Nercob Akrual', 'Nercob akrual Eselon I']]
        .forEach(([v, t]) => { const o = el('option', '', t); o.value = v; o.selected = (s.jenis || '') === v; sel.append(o); });
      sel.addEventListener('change', () => { s.jenis = sel.value || null; s.dipastikan = true; s.siap = null; s.keyakinan = 1; s.alasan = 'Dipilih manual'; siapkan(); gambar(); });
      return sel;
    };
    const gambar = () => {
      isiBaris(tDaftar.tb, st.sheet.map((s) => {
        const nama = el('span'); nama.append(el('b', '', s.berkas), document.createTextNode(' · ' + s.sheet));
        if (s.catatan) nama.append(el('small', 'kd-ket', ' ' + s.catatan));
        const jenis = s.gagal ? el('span', 'kd-galat-teks', 'Gagal dibaca') : opsiJenis(s);
        const yak = s.gagal ? s.alasan : `${Math.round((s.keyakinan || 0) * 100)}% · ${s.alasan || ''}`;
        const ip = el('input'); ip.type = 'date'; ip.value = s.posisi || ''; ip.setAttribute('aria-label', `Posisi ${s.berkas} ${s.sheet}`); ip.addEventListener('change', () => { s.posisi = ip.value; gambar(); });
        const h = s.hasil || {}, sah = h.rincian ? h.rincian.length : h.satker ? h.satker.length : h.akun ? h.akun.length : h.sum ? h.sum.length : 0;
        const aksi = el('span', 'kd-aksi');
        if (!s.gagal) { const b = tombol(s.ikut ? 'Keluarkan' : 'Ikutkan'); b.addEventListener('click', () => { s.ikut = !s.ikut; s.catatan = ''; gambar(); }); aksi.append(b); }
        const g = tombol('Ganti berkas'); g.addEventListener('click', () => { const i = el('input'); i.type = 'file'; i.accept = masukan.accept; i.addEventListener('change', () => tambahBerkas([...i.files], s.berkas)); i.click(); }); aksi.append(g);
        return [nama, jenis, yak, s.gagal ? '' : ip, fmt(sah), (h.ditahan || []).length ? `${fmt(h.ditahan.length)} (baris ${h.ditahan.slice(0, 3).map((d) => d.baris).join(', ')}${h.ditahan.length > 3 ? ', …' : ''})` : '0', aksi];
      }), 'Belum ada berkas.', 7);
      // Label kolom per sel agar tabel dapat ditumpuk menjadi kartu di layar sempit.
      const kepala = [...tDaftar.w.querySelectorAll('thead th')].map((t) => t.textContent);
      tDaftar.tb.querySelectorAll('tr').forEach((tr) => [...tr.children].forEach((td, i) => { if (kepala[i] && td.colSpan === 1) td.dataset.label = kepala[i]; }));
      const ms = masalah();
      ulMasalah.replaceChildren(...ms.map((x) => el('li', '', x)));
      const ikut = st.sheet.filter((s) => s.ikut && !s.gagal && s.hasil);
      const perJenis = {}; ikut.forEach((s) => { if (s.hasil.rincian) perJenis[s.jenis] = (perJenis[s.jenis] || 0) + s.hasil.rincian.length; });
      const rekap = ikut.find((s) => s.jenis === 'Rekap'), tR = tabel(['Jenis', 'Baris rincian', 'Rekap', 'Keterangan']);
      isiBaris(tR.tb, [...st.cakupan].map((j) => {
        const rk = rekap ? rekap.hasil.satker.reduce((a, x) => a + (Number(x.jumlah[j]) || 0), 0) : null;
        return [j, perJenis[j] == null ? '-' : fmt(perJenis[j]), rk == null ? '-' : fmt(rk), perJenis[j] == null ? 'Belum diunggah: putuskan sesudah unggah' : rk != null && rk !== perJenis[j] ? 'Rekap hanya pembanding; selisih dicatat' : ''];
      }), '', 4);
      ringkas.replaceChildren(el('h3', '', 'Ringkasan sebelum unggah'), tR.w);
      ringkas.hidden = !st.sheet.length;
      bUnggah.disabled = !!ms.length || !st.posisi || !ikut.length;
      bUnggah.hidden = !st.sheet.length;
    };

    // 3. Unggah draf (dan Nercob tahap 1)
    const potong = (arr, n) => { const o = []; for (let i = 0; i < arr.length; i += n) o.push(arr.slice(i, i + n)); return o; };
    const sidikPaket = async (ikut) => sidik(new TextEncoder().encode(JSON.stringify([st.posisi, [...st.cakupan].sort(), ikut.map((s) => [s.sidikBerkas, s.sheet, s.jenis]).sort()])));
    bUnggah.addEventListener('click', async () => {
      const ikut = st.sheet.filter((s) => s.ikut && !s.gagal && s.hasil);
      bUnggah.disabled = true; pesan.textContent = 'Menyiapkan paket…';
      try {
        // Nercob akrual E1: tahap 1.
        const sN = ikut.find((s) => s.jenis === 'Nercob Akrual');
        let nercobId = null;
        if (sN) {
          const sd = await sidik(new TextEncoder().encode(JSON.stringify(sN.hasil.akun)));
          const n = await SB.from('nercob_posisi').insert({ tingkat: 'e1', posisi: sN.posisi || st.posisi, sidik: sd, nama_berkas: sN.berkas.slice(0, 200), kode_unit: (sN.hasil.unit && sN.hasil.unit.kode) || null }).select('id').single();
          if (n.error) throw n.error;
          nercobId = n.data.id;
          for (const k of potong(sN.hasil.akun, 500)) { const r = await SB.from('nercob_akun').insert(k.map((a) => ({ nercob_id: nercobId, kode_akun: a.kode_akun, uraian: a.uraian, debit: a.debit, kredit: a.kredit }))); if (r.error) throw r.error; }
          const b = await SB.rpc('bandingkan_nercob', { p_nercob: nercobId });
          if (b.error) throw b.error;
          st.bandingN = b.data;
          if (b.data.basis_awal_diperlukan) { gambarNercob(nercobId); pesan.textContent = 'Belum ada Nercob sah sebelumnya. Tetapkan dasar awal dulu, lalu unggah Nercob hari ini.'; return; }
        }
        const diminta = st.bandingN ? new Set(st.bandingN.akun.filter((a) => a.perlu_rincian).map((a) => a.kode_akun)) : null;
        const rincian = [];
        ikut.filter((s) => s.hasil.rincian && st.cakupan.has(s.jenis)).forEach((s) => s.hasil.rincian.forEach((r) => {
          if (diminta && s.jenis === 'Telaah Akun' && !diminta.has(r.akun)) return; // tidak diminta: dikeluarkan
          rincian.push({ ...r, lokasi: `${s.berkas} · ${s.sheet} · baris ${r.sumber_baris}`.slice(0, 200) });
        }));
        if (diminta) ikut.filter((s) => s.jenis === 'Telaah Akun' && s.hasil.rekon).forEach((s) => s.hasil.rekon.forEach((r) => { if (diminta.has(r.akun)) rincian.push({ ...r, hanya_rekon: true, lokasi: `${s.berkas} · ${s.sheet} · baris ${r.sumber_baris}` }); }));
        const rekap = ikut.find((s) => s.jenis === 'Rekap'), satker = rekap ? rekap.hasil.satker : [];
        const sd = await sidikPaket(ikut);
        // I01.3: unggah ulang isi yang sama memakai draf yang ada.
        const ada = await SB.from('impor_paket').select('id,status,jumlah_rincian,jumlah_satker').eq('sidik', sd).in('status', ['draf', 'aktif']).limit(1);
        if (ada.data && ada.data[0]) {
          if (ada.data[0].status === 'aktif') { pesan.textContent = 'Paket dengan isi ini sudah aktif. Tidak perlu diterbitkan lagi.'; return; }
          const [cr, cs] = await Promise.all([SB.from('impor_rincian').select('urut', { count: 'exact', head: true }).eq('paket_id', ada.data[0].id), SB.from('impor_satker').select('kode_satker', { count: 'exact', head: true }).eq('paket_id', ada.data[0].id)]);
          if (cr.count === ada.data[0].jumlah_rincian && cs.count === ada.data[0].jumlah_satker) { st.draf = ada.data[0].id; await ctx.muat(); await pratinjau(st.draf, false); return; }
          await SB.from('impor_paket').update({ status: 'batal' }).eq('id', ada.data[0].id);
        }
        const berkas = ikut.map((s) => ({ berkas: s.berkas.slice(0, 120), sheet: String(s.sheet).slice(0, 80), jenis: s.jenis, keyakinan: s.keyakinan, posisi: s.posisi || null, baris: (s.hasil.rincian || s.hasil.satker || s.hasil.akun || s.hasil.sum || []).length, ditahan: (s.hasil.ditahan || []).length }));
        const ins = await SB.from('impor_paket').insert({ nama_berkas: (ikut.length > 1 ? `${ikut.length} sheet · ` : '') + ikut[0].berkas.slice(0, 150), sidik: sd, posisi: st.posisi, versi_pengurai: PENGURAI, jumlah_satker: satker.length, jumlah_rincian: rincian.length, cakupan: [...st.cakupan], berkas, nercob_id: nercobId }).select('id').single();
        if (ins.error || !ins.data) throw ins.error || new Error('Paket tidak terbuat');
        const id = ins.data.id;
        for (const k of potong(satker, 400)) { const r = await SB.from('impor_satker').insert(k.map((x) => ({ paket_id: id, ...x }))); if (r.error) throw r.error; }
        let urut = 0;
        for (const k of potong(rincian, 500)) {
          const r = await SB.from('impor_rincian').insert(k.map((x) => ({ paket_id: id, urut: ++urut, kode_satker: x.kode_satker, jenis: x.jenis, dokumen: x.dokumen, tanggal: x.tanggal, uraian: x.uraian, nilai: x.nilai, tindakan: x.tindakan, akun: x.akun || null, hanya_rekon: !!x.hanya_rekon, lokasi: x.lokasi })));
          if (r.error) throw r.error;
          pesan.textContent = `Mengunggah rincian ${fmt(Math.min(urut, rincian.length))} dari ${fmt(rincian.length)}…`;
        }
        const sSum = ikut.find((s) => s.jenis === 'SUM Telaah Akun');
        if (sSum) { const r = await SB.from('sum_telaah_akun').insert(sSum.hasil.sum.filter((x) => /^\d{6}$/.test(x.kode_akun)).map((x) => ({ paket_id: id, kode_akun: x.kode_akun, telaah: x.telaah, neraca: x.neraca, selisih: x.selisih }))); if (r.error) throw r.error; }
        st.draf = id; await ctx.muat(); await pratinjau(id, false);
      } catch (e) { pesan.textContent = pesanGalat(e) + ' Posisi aktif tidak berubah.'; }
      finally { bUnggah.disabled = false; }
    });

    const gambarNercob = (nercobId) => {
      const b = st.bandingN, t = tabel(['Akun', 'Sebelumnya', 'Sekarang', 'Selisih', 'SUM', 'Rincian', 'Alasan']);
      isiBaris(t.tb, (b.akun || []).map((a) => [a.kode_akun + (a.uraian ? ' ' + a.uraian : ''), a.sebelumnya == null ? '-' : fmt(a.sebelumnya), a.sekarang == null ? '-' : fmt(a.sekarang), fmt(a.selisih), a.status_sum === 'beda' ? 'Berbeda' : a.status_sum === 'cocok' ? 'Cocok' : '-', a.perlu_rincian ? 'Unduh rincian' : '-', a.alasan || '']), 'Tidak ada akun pantauan.', 7);
      const kotak = el('section', 'kd-nercob'); kotak.id = 'kd-nercob';
      kotak.append(el('h3', '', `Nercob akrual E1 · posisi ${tglPendek(b.posisi)}` + (b.posisi_dasar ? ` dibanding ${tglPendek(b.posisi_dasar)}` : '')), t.w);
      if (b.bentrok_sum) kotak.append(el('p', 'kd-galat', `${fmt(b.bentrok_sum)} akun: saldo dasar berbeda dengan SUM sebelumnya. Periksa internal; satker tidak diminta menjawab.`));
      if (b.basis_awal_diperlukan) {
        const bD = tombol('Jadikan Nercob ini dasar awal', 'mi-btn-utama'); bD.id = 'kd-nercob-dasar';
        yakin(bD, bD.textContent, async () => { const r = await SB.rpc('jadikan_dasar_nercob', { p_nercob: nercobId }); pesan.textContent = r.error ? pesanGalat(r.error) : 'Dasar awal tersimpan. Unggah Nercob posisi berikutnya untuk mendapat daftar akun yang perlu rincian.'; });
        kotak.append(bD);
      } else kotak.append(el('p', 'kd-ket', `Unduh rincian satker hanya untuk ${fmt(b.akun.filter((a) => a.perlu_rincian).length)} akun bertanda. Akun lain mempertahankan data sahnya.`));
      hasil.replaceChildren(kotak);
    };

    // 4. Pratinjau gabungan, keputusan kategori, terbit
    const pratinjau = async (id, pulihkan) => {
      pesan.textContent = 'Membandingkan dengan posisi aktif…';
      const { data: r, error } = await SB.rpc('bandingkan_impor', { p_paket: id });
      if (error || !r) { pesan.textContent = pesanGalat(error); return; }
      pesan.textContent = '';
      const tb = tabel(['Ukuran', 'Jumlah']);
      isiBaris(tb.tb, [['Rincian dalam paket', fmt(r.rincian)], ['Tetap', fmt(r.tetap)], ['Baru', fmt(r.baru)], ['Berubah nominal', fmt(r.berubah)], ['Muncul lagi (ditinjau)', fmt(r.muncul_kembali || 0)], ['Tidak muncul lagi', fmt(r.hilang)], ['Perlu telaah internal', fmt(r.ambigu)]], '', 2);
      const isi = [el('h3', '', pulihkan ? 'Pratinjau pemulihan' : 'Pratinjau sebelum terbit'), tb.w];
      const kat = r.kategori || {}, belum = kat.belum || [];
      if (r.cakupan && !pulihkan) {
        const tK = tabel(['Jenis', 'Status', 'Pilihan']), kep = r.keputusan_kategori || {}, pj = r.posisi_jenis_aktif || {};
        isiBaris(tK.tb, r.cakupan.map((j) => {
          const ada = (r.per_jenis || {})[j] != null, k = kep[j], wadah = el('span', 'kd-aksi');
          let status = ada ? `${fmt(r.per_jenis[j])} baris` : k ? (k.pilihan === 'nihil' ? 'Ditandai nihil' : `Pakai data sebelumnya (posisi ${tglPendek(k.posisi_lama)}): belum diperbarui`) : 'Belum diunggah';
          if (!ada) {
            const pilih = async (p) => { const x = await SB.rpc('putuskan_kategori', { p_paket: id, p_jenis: j, p_pilihan: p }); if (x.error) { pesan.textContent = pesanGalat(x.error); return; } await pratinjau(id, false); };
            const bU = tombol('Unggah'); bU.addEventListener('click', () => masukan.click());
            const bN = tombol('Tandai nihil'); bN.addEventListener('click', () => pilih('nihil'));
            wadah.append(bU, bN);
            if (pj[j] || (r.posisi_aktif && !k)) { const bS = tombol('Gunakan data sebelumnya'); bS.addEventListener('click', () => pilih('sebelumnya')); wadah.append(bS); }
            if (k) { const bX = tombol('Batalkan pilihan'); bX.addEventListener('click', () => pilih('unggah')); wadah.append(bX); }
          }
          return [j, status, wadah];
        }), '', 3);
        isi.push(el('h4', '', 'Kategori dalam cakupan'), tK.w);
      }
      if (r.rekonsiliasi && r.rekonsiliasi.length) {
        const tN = tabel(['Akun', 'Nercob', 'Total rincian', 'Selisih']);
        isiBaris(tN.tb, r.rekonsiliasi.map((x) => [x.kode_akun, fmt(x.nercob), fmt(x.rincian), Number(x.selisih) ? el('b', 'kd-galat-teks', fmt(x.selisih)) : '0']), '', 4);
        isi.push(el('h4', '', 'Rekonsiliasi rincian Telaah Akun terhadap Nercob'), tN.w);
      }
      const peringatan = el('ul', 'kd-galat');
      if (belum.length) peringatan.append(el('li', '', `Kategori belum diputuskan: ${belum.join(', ')}. Terbit ditahan.`));
      if (r.lebih_lama) peringatan.append(el('li', '', `Posisi paket (${tglPendek(r.posisi)}) lebih lama dari posisi aktif (${tglPendek(r.posisi_aktif)}).`));
      if (r.sidik_sama_aktif) peringatan.append(el('li', '', 'Isi berkas sama persis dengan paket yang sedang aktif. Penerbitan tidak diperlukan.'));
      if (r.satker_tanpa_rekap) peringatan.append(el('li', '', `${fmt(r.satker_tanpa_rekap)} satker di rincian tidak dikenal. Sertakan Rekap atau perbaiki kode.`));
      (r.rekonsiliasi || []).filter((x) => Number(x.selisih)).forEach((x) => peringatan.append(el('li', '', `Akun ${x.kode_akun}: total rincian selisih ${fmt(x.selisih)} dari Nercob. Terbit ditahan.`)));
      if (r.akun_tak_diminta) peringatan.append(el('li', '', `${fmt(r.akun_tak_diminta)} baris Telaah Akun untuk akun yang tidak diminta. Keluarkan dulu.`));
      if (peringatan.childElementCount) isi.push(peringatan);
      const lama = el('label', 'kd-izin'), cLama = el('input'); cLama.type = 'checkbox'; cLama.id = 'kd-izin-lama'; lama.append(cLama, ' Saya memang memulihkan posisi yang lebih lama'); lama.hidden = !r.lebih_lama; isi.push(lama);
      let alasan = null;
      if (pulihkan) { const l = el('label', 'kd-field'); alasan = el('textarea', 'ak-input kd-area'); alasan.id = 'kd-alasan-pulih'; alasan.rows = 2; alasan.maxLength = 300; l.append(el('span', '', 'Alasan pemulihan (wajib, minimal 10 karakter)'), alasan); isi.push(l); }
      const bTerbit = tombol(pulihkan ? 'Terbitkan ulang paket ini' : 'Terbitkan', 'mi-btn-utama'); bTerbit.id = 'kd-terbit';
      const tahan = !!r.sidik_sama_aktif || !!r.satker_tanpa_rekap || belum.length > 0 || (r.rekonsiliasi || []).some((x) => Number(x.selisih)) || r.akun_tak_diminta > 0;
      bTerbit.disabled = tahan;
      yakin(bTerbit, bTerbit.textContent, async () => {
        if (pulihkan && (alasan.value.trim().length < 10)) { pesan.textContent = 'Tulis alasan pemulihan minimal 10 karakter.'; alasan.focus(); return; }
        const aktif = ctx.aktif();
        const { data: t, error: e } = await SB.rpc('terbitkan_impor', { p_paket: id, p_paket_aktif: aktif ? aktif.id : null, p_izinkan_lebih_lama: cLama.checked, p_alasan: pulihkan ? alasan.value.trim() : null });
        if (e) { pesan.textContent = pesanGalat(e); return; }
        const pp = t && t.ringkasan && t.ringkasan.perlu_pasang;
        pesan.textContent = t && t.status === 'sudah_aktif' ? 'Paket ini sudah aktif.' : 'Data monitoring terbit' + (pp ? `. ${fmt(pp)} jawaban perlu dipasangkan ulang.` : '.') + ' Halaman dimuat ulang agar semua angka memakai posisi baru.';
        st.draf = null; setTimeout(() => location.reload(), 1500);
      });
      const aksi = el('div', 'kd-aksi'); aksi.append(bTerbit);
      if (!pulihkan && st.draf === id) {
        const bBatal = tombol('Batalkan draf'); bBatal.id = 'kd-batal';
        yakin(bBatal, 'Batalkan draf', async () => { const { error: e } = await SB.from('impor_paket').update({ status: 'batal' }).eq('id', id); pesan.textContent = e ? pesanGalat(e) : 'Draf dibatalkan. Posisi aktif tidak berubah.'; hasil.replaceChildren(); st.draf = null; await ctx.muat(); });
        aksi.append(bBatal);
      }
      isi.push(aksi);
      const nercob = hasil.querySelector('#kd-nercob');
      hasil.replaceChildren(...(nercob ? [nercob] : []), ...isi);
      hasil.scrollIntoView?.({ block: 'nearest' });
    };

    gambar();
    return { kartu, pratinjau };
  };
})();
