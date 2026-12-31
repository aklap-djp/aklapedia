/* III-421–428, III-470, I01–I03, I02: impor multi-berkas di Kelola Data (Super Admin).
   Alur: tentukan cakupan → pilih/seret banyak berkas → tiap sheet dikenali dari judul kolom dan isi → perbaiki jenis,
   keluarkan atau ganti yang gagal → unggah satu draf → putuskan kategori yang tidak diunggah → pratinjau gabungan →
   satu kali Terbitkan. Nercob akrual E1 (bila ada) dibandingkan dulu; rincian Telaah Akun hanya untuk akun berselisih.
   Server menegakkan semua syarat lagi (migration 20261228120000_iii477_impor.sql). */
(() => {
  const C = window.AK_CETAKAN;
  window.AK_KELOLA_IMPOR = (ctx) => {
    const { SB, el, tabel, isiBaris, tombol, yakin, pesanGalat, fmt, tglPendek, sidik } = ctx;
    /* IV-006: daftar jenis dari katalog yang sama dengan Monitor. IV-027: mode telaah hanya untuk Telaah Akun dua tahap. */
    const TELAAH = ctx.mode === 'telaah';
    const FREK = new Map((window.miJenis || []).map(([j, f]) => [j, f]));
    const JENIS = TELAAH ? ['Telaah Akun'] : ((window.miJenis || []).map(([j]) => j).filter(Boolean).length ? window.miJenis.map(([j]) => j) : C.JENIS_16), PENGURAI = 'cetakan-1';
    const kartu = el('section', 'mi-card kd-kartu'); kartu.id = TELAAH ? 'kd-telaah' : 'kd-impor';
    const st = { cakupan: new Set(JENIS), sheet: [], posisi: '', draf: null, nercob: null, bandingN: null, galatBaca: [] };
    const px = (id) => (TELAAH ? 'kt-' : 'kd-') + id;

    // 1. Cakupan (IV-004): dropdown multi-pilih tertutup, dikelompokkan per frekuensi.
    const fsC = el('div', 'kd-cakupan ak-ms'); fsC.hidden = TELAAH;
    const bC = el('button', 'ak-ms-btn'); bC.type = 'button'; bC.id = px('cakupan-btn'); bC.setAttribute('aria-haspopup', 'listbox'); bC.setAttribute('aria-expanded', 'false');
    const panel = el('div', 'ak-ms-panel'); panel.hidden = true; panel.id = px('cakupan-panel');
    const segarC = () => { bC.textContent = `Cakupan: ${st.cakupan.size} dari ${JENIS.length} jenis`; panel.querySelectorAll('input[type=checkbox]').forEach((i) => { i.checked = st.cakupan.has(i.value); }); };
    const alatC = el('div', 'ak-ms-alat'), bSemua = tombol('Pilih semua'), bKosong = tombol('Kosongkan');
    bSemua.addEventListener('click', () => { JENIS.forEach((j) => st.cakupan.add(j)); segarC(); gambar(); });
    bKosong.addEventListener('click', () => { st.cakupan.clear(); segarC(); gambar(); });
    alatC.append(bSemua, bKosong); panel.append(alatC);
    ['Bulanan', 'Triwulanan', 'Tahunan', 'Lainnya'].forEach((f) => {
      const js = JENIS.filter((j) => (FREK.get(j) || 'Lainnya') === f); if (!js.length) return;
      const g = el('fieldset', 'ak-ms-grup'); g.append(el('legend', '', f));
      js.forEach((j) => { const l = el('label', 'ak-cek'), i = el('input'); i.type = 'checkbox'; i.checked = true; i.value = j; i.addEventListener('change', () => { i.checked ? st.cakupan.add(j) : st.cakupan.delete(j); segarC(); gambar(); }); l.append(i, el('span', '', j)); g.append(l); });
      panel.append(g);
    });
    bC.addEventListener('click', () => { panel.hidden = !panel.hidden; bC.setAttribute('aria-expanded', String(!panel.hidden)); });
    document.addEventListener('click', (e) => { if (!fsC.contains(e.target)) { panel.hidden = true; bC.setAttribute('aria-expanded', 'false'); } });
    panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { panel.hidden = true; bC.setAttribute('aria-expanded', 'false'); bC.focus(); } });
    fsC.append(el('span', 'kd-langkah', '1. Cakupan'), bC, panel, el('p', 'kd-ket', 'Jenis di luar cakupan tidak diubah. Jenis dalam cakupan tanpa berkas diputuskan sebelum terbit.'));
    segarC();

    // 2. Berkas (IV-004): area seret banyak berkas dengan tombol berlabel.
    const zona = el('div', 'kd-zona ak-zona'), masukan = el('input');
    masukan.type = 'file'; masukan.multiple = true; masukan.id = px('berkas'); masukan.accept = TELAAH ? '.xlsx,.csv,.tsv,.txt' : '.xlsx,.csv,.tsv,.txt,.html,.htm,.json'; masukan.hidden = true;
    const bPilih = tombol('Pilih Berkas', 'mi-btn-utama'); bPilih.addEventListener('click', () => masukan.click());
    const ikZ = window.AK.ikon ? window.AK.ikon('unggah', 32) : el('span');
    zona.append(ikZ, el('b', '', TELAAH ? 'Seret Nercob Akrual E1 dari MyIntress ke sini atau pilih berkas' : 'Seret berkas MyIntress ke sini'), el('span', 'kd-ket', 'Anda dapat mengunggah beberapa berkas sekaligus.'), bPilih, masukan,
      el('small', 'kd-ket', TELAAH ? 'XLSX, CSV, TSV atau TXT.' : 'XLSX, CSV, TSV, TXT, HTML atau mi-data.json. Jenis dikenali dari isi, sheet dan judul kolom, bukan dari nama berkas.'));
    ['dragover', 'dragenter'].forEach((e) => zona.addEventListener(e, (ev) => { ev.preventDefault(); zona.classList.add('kd-seret'); }));
    zona.addEventListener('dragleave', () => zona.classList.remove('kd-seret'));
    zona.addEventListener('drop', (ev) => { ev.preventDefault(); zona.classList.remove('kd-seret'); tambahBerkas([...(ev.dataTransfer?.files || [])]); });
    masukan.addEventListener('change', () => { tambahBerkas([...masukan.files]); masukan.value = ''; });
    const tDaftar = tabel(['Berkas · sheet', 'Jenis terdeteksi', 'Keyakinan', 'Posisi', 'Baris sah', 'Ditahan', 'Status', 'Aksi']); tDaftar.w.id = px('daftar'); tDaftar.w.hidden = true;
    const ulMasalah = el('ul', 'kd-galat'); ulMasalah.id = px('masalah');
    const ulInfo = el('ul', 'kd-ket'); ulInfo.id = px('info'); ulInfo.setAttribute('role', 'status');
    const lPos = el('label', 'kd-posisi'), iPos = el('input'); iPos.type = 'date'; iPos.id = px('posisi'); lPos.append(el('span', '', 'Posisi data paket (menurut sumber, bukan waktu unggah)'), iPos);
    iPos.addEventListener('change', () => { st.posisi = iPos.value; gambar(); });
    const ringkas = el('div', 'kd-ringkas'); ringkas.id = px('ringkas');
    const bUnggah = tombol('Periksa Data', 'mi-btn-utama'); bUnggah.id = px('unggah');
    const bBatalSemua = tombol('Batal'); bBatalSemua.id = px('batal-berkas');
    bBatalSemua.addEventListener('click', () => { if (st.sheet.length && !confirm('Buang semua berkas yang belum diperiksa?')) return; st.sheet = []; st.galatBaca = []; st.posisi = ''; iPos.value = ''; hasil.replaceChildren(); gambar(); });
    const hasil = el('div', 'kd-hasil'); hasil.id = px('hasil');
    const pesan = el('p', 'mi-msg'); pesan.id = px('pesan'); pesan.setAttribute('role', 'status');
    const aksiBawah = el('div', 'kd-aksi ak-aksi-akhir'); aksiBawah.append(bBatalSemua, bUnggah);
    const judulKartu = TELAAH ? 'Telaah Akun' : 'Impor MyIntress';
    const ketKartu = TELAAH ? 'Tahap 1: seret Nercob Akrual E1 terbaru; aplikasi membandingkannya dengan posisi terbit yang sah. Tahap 2: tambahkan rincian satker hanya untuk akun yang saldonya berubah, rekonsiliasi per akun, lalu terbitkan. Excel SUM tidak diperlukan.' : 'Cakupan, unggah, hasil deteksi, posisi data, lalu tindakan.';
    kartu.append(el('h2', '', judulKartu), el('p', 'kd-ket', ketKartu), fsC, el('span', 'kd-langkah', TELAAH ? 'Unggah' : '2. Unggah'), zona, el('span', 'kd-langkah', TELAAH ? 'Hasil deteksi' : '3. Hasil deteksi'), tDaftar.w, ulMasalah, ulInfo,
      el('span', 'kd-langkah', TELAAH ? 'Posisi data' : '4. Posisi data'), lPos, ringkas, el('span', 'kd-langkah', TELAAH ? 'Tindakan' : '5. Tindakan'), aksiBawah, hasil, pesan);
    /* IV-027: konfirmasi sebelum meninggalkan berkas yang belum diperiksa. */
    window.addEventListener('beforeunload', (e) => { if (st.sheet.length && !st.draf) { e.preventDefault(); e.returnValue = ''; } });
    kartu.akBelumSimpan = () => st.sheet.length > 0 && !st.draf;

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
        /* V-009: Excel SUM hanya alat pantau pribadi. Bila ikut terseret, ditandai tidak diperlukan dan tidak dibaca. */
        else if (s.jenis === 'SUM Telaah Akun') { s.ikut = false; s.catatan = 'Berkas SUM tidak diperlukan. Aplikasi membandingkan Nercob dengan posisi terbit yang sah.'; s.hasil = { ditahan: [] }; }
        else if (/^Nercob/.test(s.jenis)) s.hasil = C.bacaNercob(s);
        else s.hasil = null;
      });
    };
    const masalah = () => {
      const m = [];
      st.sheet.forEach((s) => {
        const nm = `${s.berkas} · ${s.sheet}`;
        if (s.gagal) return; // IV-007: sheet rusak tidak menahan sheet lain; kategorinya tetap harus diputuskan sebelum terbit.
        else if (s.ikut && s.ambigu && !s.dipastikan) m.push(`${nm}: jenis ragu (${s.ambigu.join(' atau ')}). Pilih jenis yang benar.`);
        else if (s.ikut && s.jenis && !s.posisi && s.jenis !== 'Ringkasan Kanwil') m.push(`${nm}: posisi data tidak terbaca. Isi posisi sheet ini.`);
        else if (s.ikut && s.posisi && st.posisi && s.posisi !== st.posisi && s.jenis !== 'Ringkasan Kanwil') m.push(`${nm}: posisi ${tglPendek(s.posisi)} berbeda dengan posisi paket ${tglPendek(st.posisi)}.`);
      });
      st.galatBaca.forEach((g) => m.push(g));
      return m;
    };
    const opsiJenis = (s) => {
      const sel = el('select', 'ak-select'); sel.setAttribute('aria-label', `Jenis untuk ${s.berkas} ${s.sheet}`);
      [['', 'Tidak dipakai'], ...JENIS.map((j) => [j, j]), ['Rekap', 'Rekap (pembanding)'], ['Ringkasan Kanwil', 'Ringkasan Kanwil'], ['Nercob Akrual', 'Nercob akrual Eselon I']]
        .forEach(([v, t]) => { const o = el('option', '', t); o.value = v; o.selected = (s.jenis || '') === v; sel.append(o); });
      sel.addEventListener('change', () => {
        s.jenis = sel.value || null; s.dipastikan = true; s.siap = null; s.keyakinan = 1; s.alasan = 'Dipilih manual';
        siapkan();
        /* IV-007: jenis dipilih tetapi judul kolom berbeda dari cetakan yang dikenal → minta pemetaan kolom. */
        if (s.jenis && JENIS.includes(s.jenis) && s.hasil && s.hasil.rincian && !s.hasil.rincian.length && !s.profilKolom) { kenaliKolom(s, s.jenis); return; }
        gambar();
      });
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
        if (!s.gagal && !s.jenis && s.perluDikenali) {
          /* IV-007: Perlu dikenali. Abaikan berkas tidak sama dengan menetapkan nihil. */
          const bT = tombol('Tambah jenis'); bT.addEventListener('click', () => kenaliKolom(s, null));
          const bK = tombol('Cocokkan dengan jenis yang ada'); bK.addEventListener('click', () => { const pilih = prompt('Nama jenis yang ada:\n' + JENIS.join(', ')); const j = JENIS.find((x) => x.toLowerCase() === String(pilih || '').trim().toLowerCase()); if (j) kenaliKolom(s, j); });
          const bA = tombol(s.ikut ? 'Abaikan berkas' : 'Ikutkan'); bA.addEventListener('click', () => { s.ikut = !s.ikut; s.catatan = s.ikut ? '' : 'Diabaikan. Cakupan kategorinya tetap perlu diputuskan.'; gambar(); });
          aksi.append(bT, bK, bA);
        } else if (!s.gagal) { const b = tombol(s.ikut ? 'Keluarkan' : 'Ikutkan'); b.addEventListener('click', () => { s.ikut = !s.ikut; s.catatan = ''; gambar(); }); aksi.append(b); }
        const g = tombol('Ganti berkas'); g.addEventListener('click', () => { const i = el('input'); i.type = 'file'; i.accept = masukan.accept; i.addEventListener('change', () => tambahBerkas([...i.files], s.berkas)); i.click(); }); aksi.append(g);
        const status = s.gagal ? 'Gagal dibaca, tidak ikut' : !s.ikut ? 'Tidak ikut' : !s.jenis ? (s.perluDikenali ? 'Perlu dikenali' : 'Tidak dipakai') : s.ambigu && !s.dipastikan ? 'Ragu' : (s.hasil && (s.hasil.ditahan || []).length) ? 'Siap, sebagian ditahan' : 'Siap';
        return [nama, jenis, yak, s.gagal ? '' : ip, fmt(sah), (h.ditahan || []).length ? `${fmt(h.ditahan.length)} (baris ${h.ditahan.slice(0, 3).map((d) => d.baris).join(', ')}${h.ditahan.length > 3 ? ', …' : ''})` : '0', status, aksi];
      }), 'Belum ada berkas.', 8);
      tDaftar.w.hidden = !st.sheet.length;
      // Label kolom per sel agar tabel dapat ditumpuk menjadi kartu di layar sempit.
      const kepala = [...tDaftar.w.querySelectorAll('thead th')].map((t) => t.textContent);
      tDaftar.tb.querySelectorAll('tr').forEach((tr) => [...tr.children].forEach((td, i) => { if (kepala[i] && td.colSpan === 1) td.dataset.label = kepala[i]; }));
      const ms = masalah();
      ulMasalah.replaceChildren(...ms.map((x) => el('li', '', x)));
      ulInfo.replaceChildren(...st.sheet.filter((s) => s.gagal).map((s) => el('li', '', `${s.berkas} · ${s.sheet}: ${s.alasan} Berkas ini tidak ikut; berkas lain tetap diproses.`)));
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
      aksiBawah.hidden = !st.sheet.length;
    };

    /* IV-007: kenali kolom sheet baru. Pilih baris judul dan kolom kode unit, identitas objek, posisi, nilai, uraian.
       Kode unit dibaca sebagai teks (nol depan dipertahankan). Profil disimpan ke katalog setelah pratinjau disetujui. */
    const kenaliKolom = (s, jenisAda) => {
      const dlg = el('dialog', 'mi-dialog ak-dlg'); dlg.setAttribute('aria-labelledby', 'kd-kk-h');
      const f = el('form'); f.method = 'dialog';
      const h = el('h2', '', jenisAda ? `Cocokkan dengan ${jenisAda}` : 'Tambah jenis baru'); h.id = 'kd-kk-h';
      const rows = s.rows || [];
      const iJudul = el('input'); iJudul.type = 'number'; iJudul.min = 1; iJudul.max = Math.min(rows.length, 20); iJudul.value = 1;
      const pilihK = (lbl, wajib) => { const sel = el('select', 'ak-select'); sel.dataset.wajib = wajib ? '1' : ''; const l = el('label', 'kd-field'); l.append(el('span', '', lbl + (wajib ? ' (wajib)' : '')), sel); return { l, sel }; };
      const kK = pilihK('Kolom kode unit', true), kO = pilihK('Identitas objek'), kP = pilihK('Posisi atau tanggal'), kN = pilihK('Nilai'), kU = pilihK('Uraian');
      const iNama = el('input'); iNama.maxLength = 80; const lNama = el('label', 'kd-field'); lNama.append(el('span', '', 'Nama jenis'), iNama); lNama.hidden = !!jenisAda;
      const sFrek = el('select', 'ak-select'); ['Bulanan', 'Triwulanan', 'Tahunan', 'Lainnya'].forEach((x) => sFrek.append(new Option(x, x))); const lFrek = el('label', 'kd-field'); lFrek.append(el('span', '', 'Frekuensi (konfirmasi, termasuk TDL/TDK)'), sFrek); lFrek.hidden = !!jenisAda;
      const contoh = el('div', 'mi-tablewrap'), ring = el('p', 'kd-ket'), pm = el('p', 'mi-dialog-pesan');
      const isiKolom = () => {
        const j = Math.max(0, (+iJudul.value || 1) - 1), hdr = rows[j] || [];
        [kK, kO, kP, kN, kU].forEach((k, x) => { const lama = k.sel.value; k.sel.replaceChildren(new Option(x ? 'Tidak ada' : 'Pilih kolom', ''), ...hdr.map((t, i) => new Option(String(t || `Kolom ${i + 1}`).slice(0, 60), String(i)))); if ([...k.sel.options].some((o) => o.value === lama)) k.sel.value = lama; });
        const t = el('table', 'mi-table'), tb = el('tbody');
        rows.slice(j, j + 6).forEach((r, i) => { const tr = el('tr'); r.slice(0, 12).forEach((v) => tr.append(el(i ? 'td' : 'th', '', String(v == null ? '' : v).slice(0, 40)))); tb.append(tr); });
        t.append(tb); contoh.replaceChildren(t); cek();
      };
      const cek = () => {
        if (kK.sel.value === '') { ring.textContent = 'Pilih kolom kode unit.'; return null; }
        const k = { judul: Math.max(0, (+iJudul.value || 1) - 1), kode: +kK.sel.value, objek: kO.sel.value, posisi: kP.sel.value, nilai: kN.sel.value, uraian: kU.sel.value };
        const h2 = C.petakanProfil(s, jenisAda || iNama.value || 'Jenis baru', k), kunci = new Set(h2.rincian.map((r) => r.kode_satker + '|' + (r.dokumen || '')));
        const total = h2.rincian.reduce((a, r) => a + (Number(r.nilai) || 0), 0);
        ring.textContent = `${fmt(h2.rincian.length)} baris sah dari ${fmt(new Set(h2.rincian.map((r) => r.kode_satker)).size)} unit, ${fmt(h2.ditahan.length)} ditahan` + (h2.rincian.length - kunci.size ? `, ${fmt(h2.rincian.length - kunci.size)} kunci objek ganda` : '') + (k.nilai !== '' ? `, total nilai ${fmt(total)}` : '') + '.';
        return { k, h2 };
      };
      [iJudul].forEach((x) => x.addEventListener('input', isiKolom)); [kK, kO, kP, kN, kU].forEach((x) => x.sel.addEventListener('change', cek)); iNama.addEventListener('input', cek);
      const bBatal = tombol('Batal'), bOk = tombol('Simpan profil dan pakai', 'mi-btn-utama'); bBatal.addEventListener('click', () => dlg.close());
      bOk.addEventListener('click', async () => {
        const r = cek(); if (!r) { pm.textContent = 'Kolom kode unit wajib dipilih.'; return; }
        if (!r.h2.rincian.length) { pm.textContent = 'Belum ada baris sah. Periksa baris judul dan kolom kode unit. Kolom yang dibutuhkan: kode unit enam digit, identitas objek, posisi, nilai.'; return; }
        let nama = jenisAda;
        const judul = (rows[r.k.judul] || []).map((x) => C.normJudul(x));
        if (!jenisAda) {
          nama = iNama.value.trim().replace(/\s+/g, ' ');
          if (nama.length < 2) { pm.textContent = 'Isi nama jenis.'; return; }
          if (JENIS.some((x) => x.toLowerCase() === nama.toLowerCase())) { pm.textContent = 'Nama jenis sudah ada. Pakai Cocokkan dengan jenis yang ada.'; return; }
          const kode = nama.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'jenis-baru';
          bOk.disabled = true;
          const { error } = await SB.from('jenis_telaah').insert({ kode, nama, frekuensi: sFrek.value, status: 'aktif', berlaku_mulai: st.posisi || new Date().toISOString().slice(0, 10), profil: { judul, sheet: String(s.sheet).slice(0, 80) }, kolom: r.k, alasan: 'Dikenali dari impor ' + String(s.berkas).slice(0, 120) });
          bOk.disabled = false;
          if (error) { pm.textContent = pesanGalat(error); return; }
          (window.AK_KATALOG ||= []).push({ kode, nama, frekuensi: sFrek.value, status: 'aktif', berlaku_mulai: st.posisi || '', profil: { judul }, kolom: r.k });
          if (!JENIS.includes(nama)) { JENIS.push(nama); FREK.set(nama, sFrek.value); st.cakupan.add(nama); }
        }
        s.jenis = nama; s.profilKolom = r.k; s.dipastikan = true; s.keyakinan = 1; s.alasan = jenisAda ? 'Dicocokkan manual' : 'Jenis baru'; s.hasil = r.h2; s.siap = r.h2.rincian; s.ikut = true;
        dlg.close(); gambar();
      });
      const aksi = el('div', 'mi-dialog-aksi'); aksi.append(bBatal, bOk);
      const lJ = el('label', 'kd-field'); lJ.append(el('span', '', 'Baris judul'), iJudul);
      f.append(h, el('p', 'kd-ket', `${s.berkas} · ${s.sheet}`), lNama, lFrek, lJ, kK.l, kO.l, kP.l, kN.l, kU.l, el('h3', '', 'Contoh baris'), contoh, ring, pm, aksi);
      dlg.append(f); (document.getElementById('mi-akar') || document.body).append(dlg);
      dlg.addEventListener('close', () => dlg.remove());
      isiKolom(); dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', '');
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
          if (b.data.basis_awal_diperlukan) { gambarNercob(nercobId); pesan.textContent = 'Belum ada posisi pembanding. Unggah Nercob Akrual E1 untuk memulai, lalu tetapkan sebagai dasar awal.'; return; }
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
        const sSum = null; // V-009: SUM tidak lagi diunggah.
        if (sSum) { const r = await SB.from('sum_telaah_akun').insert(sSum.hasil.sum.filter((x) => /^\d{6}$/.test(x.kode_akun)).map((x) => ({ paket_id: id, kode_akun: x.kode_akun, telaah: x.telaah, neraca: x.neraca, selisih: x.selisih }))); if (r.error) throw r.error; }
        st.draf = id; await ctx.muat(); await pratinjau(id, false);
      } catch (e) { pesan.textContent = pesanGalat(e) + ' Posisi aktif tidak berubah.'; }
      finally { bUnggah.disabled = false; }
    });

    const gambarNercob = (nercobId) => {
      const b = st.bandingN, t = tabel(['Akun', 'Saldo terakhir terbit', 'Saldo baru', 'Selisih', 'Rincian', 'Alasan']);
      /* V-009: yang perlu tindakan didahulukan; akun tanpa perubahan saldo disembunyikan sampai diminta. */
      const urut = [...(b.akun || [])].sort((x, y) => (y.perlu_rincian ? 1 : 0) - (x.perlu_rincian ? 1 : 0) || Math.abs(y.selisih || 0) - Math.abs(x.selisih || 0));
      const cekSemua = el('input'); cekSemua.type = 'checkbox'; cekSemua.id = px('nercob-semua');
      const lSemua = el('label', 'ak-cek'); lSemua.append(cekSemua, el('span', '', 'Tampilkan juga akun tanpa perubahan saldo'));
      const isi = () => isiBaris(t.tb, urut.filter((a) => cekSemua.checked || a.perlu_rincian || Number(a.selisih || 0) !== 0).map((a) => [a.kode_akun + (a.uraian ? ' ' + a.uraian : ''), a.sebelumnya == null ? '-' : fmt(a.sebelumnya), a.sekarang == null ? '-' : fmt(a.sekarang), fmt(a.selisih), a.perlu_rincian ? 'Perlu rincian' : '-', a.alasan || '']), 'Tidak ada akun dengan perubahan saldo.', 6);
      cekSemua.addEventListener('change', isi);
      isi();
      const kotak = el('section', 'kd-nercob'); kotak.id = 'kd-nercob';
      kotak.append(el('h3', '', `Nercob akrual E1 · posisi ${tglPendek(b.posisi)}` + (b.posisi_dasar ? ` dibanding posisi terbit ${tglPendek(b.posisi_dasar)}` : '')), lSemua, t.w);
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
