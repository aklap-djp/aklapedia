/* Batch IV, IV-027 dan IV-006: navigasi Kelola Data lima submenu berikon dan Master Jenis Telaah.
   Satu panel aktif. Pilihan submenu tersimpan di alamat (param kd), jadi Kembali/Maju bekerja dan tautan bisa dibuka ulang.
   Pindah submenu tidak menghapus isi panel lain (panel hanya disembunyikan), jadi filter dan draf tetap ada dalam sesi.
   Sebelum meninggalkan berkas yang belum disimpan, pengguna diminta konfirmasi. */
(() => {
  const AK = window.AK, SB = window.akSupabase;
  const peran = (window.AK_AKSES || {}).peran || [];
  if (!AK || !peran.includes('super_admin')) return;
  const { el } = AK;
  const hal = document.getElementById('hal-kelola');
  if (!hal) return;
  const MENU = [
    ['impor', 'Impor MyIntress', 'unggah'], ['telaah', 'Telaah Akun', 'berkas'], ['khusus', 'Monitoring Khusus', 'komentar'],
    ['uybdt', 'UYBDT Gantung', 'lihat'], ['atur', 'Pengaturan', 'roda']
  ];
  const nav = el('nav', 'kd-submenu'); nav.setAttribute('aria-label', 'Submenu Kelola Data');
  const daftar = el('div', 'kd-submenu-daftar'); daftar.setAttribute('role', 'tablist');
  const tombol = new Map();
  MENU.forEach(([id, label, ikon]) => {
    const b = el('button', 'kd-submenu-btn'); b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'kd-tab-' + id; b.dataset.kd = id;
    if (AK.ikon) b.append(AK.ikon(ikon, 18)); b.append(el('span', '', label));
    b.addEventListener('click', () => pilih(id, true));
    b.addEventListener('keydown', (e) => {
      const ix = MENU.findIndex((m) => m[0] === id);
      const ke = e.key === 'ArrowRight' ? ix + 1 : e.key === 'ArrowLeft' ? ix - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? MENU.length - 1 : null;
      if (ke == null) return; e.preventDefault(); const m = MENU[(ke + MENU.length) % MENU.length]; tombol.get(m[0]).focus(); pilih(m[0], true);
    });
    tombol.set(id, b); daftar.append(b);
  });
  nav.append(daftar); hal.insertBefore(nav, hal.firstChild);

  /* Pengaturan: Master Jenis Telaah (IV-006). Master Instruksi dan parameter UYBDT sudah ditandai panel 'atur' di berkasnya. */
  const kJenis = el('section', 'mi-card kd-kartu'); kJenis.id = 'kd-jenis'; kJenis.dataset.kdPanel = 'atur';
  const kd = document.getElementById('kd');
  const FREK = [['Bulanan', 'Bulanan'], ['Triwulanan', 'Triwulanan'], ['Tahunan', 'Tahunan'], ['Lainnya', 'Lainnya (termasuk TDL/TDK)']];
  const NAMA_FREK = Object.fromEntries(FREK);
  const norm = (s) => String(s || '').trim().replace(/\s+/g, ' ').toLowerCase();
  const tglD = (d) => { try { return d ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '–'; } catch (e) { return d || '–'; } };
  const hariIni = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
  const gambarJenis = async () => {
    if (!SB) return;
    const { data, error } = await SB.from('jenis_telaah').select('id,kode,nama,frekuensi,sumber,instruksi,status,berlaku_mulai,berlaku_sampai,versi,alasan,created_at,profil,kolom').order('kode', { ascending: true }).order('versi', { ascending: false });
    const kepala = el('div', 'kd-kepala-baris'), bTambah = el('button', 'mi-btn-utama', '+ Tambah jenis'); bTambah.type = 'button';
    kepala.append(el('h2', '', 'Master Jenis Telaah'), bTambah);
    if (error) {
      const ulang = el('button', 'mi-btn2', 'Coba lagi'); ulang.type = 'button'; ulang.addEventListener('click', gambarJenis);
      kJenis.replaceChildren(kepala, el('p', 'mi-msg mi-gagal', 'Master Jenis Telaah belum tersedia. Daftar bawaan 16 jenis tetap dipakai.'), ulang); bTambah.disabled = true; return;
    }
    const akhir = new Map(); (data || []).forEach((x) => { if (!akhir.has(x.kode)) akhir.set(x.kode, x); });
    const rows = [...akhir.values()];
    const w = el('div', 'mi-tablewrap'), t = el('table', 'mi-table'), th = el('thead'), tr0 = el('tr'), tb = el('tbody');
    /* V-014: empat kolom. Slug, tanggal berlaku dan versi pindah ke Riwayat dan dialog Ubah. */
    ['Jenis Telaah', 'Frekuensi', 'Status', 'Aksi'].forEach((k) => { const c = el('th', k === 'Aksi' ? 'ak-kolom-aksi' : '', k); c.scope = 'col'; tr0.append(c); }); th.append(tr0); t.append(th, tb); w.append(t);
    rows.forEach((x) => {
      const tr = el('tr');
      const aksi = AK.deretAksi ? AK.deretAksi([
        AK.tombolIkon('pensil', 'Ubah', () => ubah(x, rows), { objek: x.nama }),
        AK.tombolIkon('riwayat', 'Riwayat', () => riwayat(x.kode, data), { objek: x.nama }),
        AK.tombolIkon('aktif', x.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan', () => ubah({ ...x, status: x.status === 'aktif' ? 'nonaktif' : 'aktif' }, rows, true), { objek: x.nama })
      ]) : el('span');
      const st = el('span', 'ak-status-jenis ' + (x.status === 'aktif' ? 'ak-status-aktif' : 'ak-status-nonaktif'), x.status === 'aktif' ? 'Aktif' : 'Nonaktif');
      const nm = el('b', 'ak-jenis-nama', x.nama); nm.title = `${x.kode} · v${x.versi} · berlaku ${tglD(x.berlaku_mulai)}${x.berlaku_sampai ? ' s.d. ' + tglD(x.berlaku_sampai) : ''}`;
      const fr = el('span', 'ak-frek ak-frek-' + ({ Bulanan: 'bln', Triwulanan: 'tw', Tahunan: 'thn' }[x.frekuensi] || 'lain'), x.frekuensi);
      tr.dataset.id = x.kode;
      [nm, fr, st, aksi]
        .forEach((v) => { const td = el('td'); if (v instanceof Node) td.append(v); else td.textContent = v; tr.append(td); });
      tb.append(tr);
    });
    bTambah.addEventListener('click', () => ubah(null, rows));
    kJenis.replaceChildren(kepala, el('p', 'kd-ket', `${rows.filter((x) => x.status === 'aktif').length} jenis aktif dari ${rows.length}. Jenis baru tidak otomatis mendapat aturan jurnal, hak verifikasi atau status nihil. Riwayat paket lama tetap memakai nama saat terbit.`), w);
  };
  const dialog = (judul) => { const d = el('dialog', 'mi-dialog ak-dlg'); const h = el('h2', '', judul); h.id = 'dj-' + Date.now(); d.setAttribute('aria-labelledby', h.id); d.append(h); (document.getElementById('mi-akar') || document.body).append(d); d.addEventListener('close', () => d.remove()); return d; };
  const medan = (l, n, k) => { const x = el('label', 'kh-field'); x.append(el('span', '', l), n); if (k) x.append(el('small', 'kd-ket', k)); return x; };
  const ubah = (x, rows, langsung) => {
    const d = dialog(x ? (langsung ? (x.status === 'aktif' ? 'Aktifkan jenis' : 'Nonaktifkan jenis') : 'Ubah jenis') : 'Tambah jenis');
    const iNama = el('input'); iNama.maxLength = 80; iNama.value = x ? x.nama : '';
    const sF = el('select', 'ak-select'); FREK.forEach(([v, l]) => sF.append(new Option(l, v))); sF.value = x ? x.frekuensi : 'Bulanan';
    const iSumber = el('input'); iSumber.maxLength = 200; iSumber.value = x && x.sumber ? x.sumber : 'MyIntress';
    const iIns = el('textarea'); iIns.rows = 3; iIns.maxLength = 600; iIns.value = x && x.instruksi ? x.instruksi : '';
    const iMulai = el('input'); iMulai.type = 'date'; iMulai.value = hariIni();
    const iAlasan = el('input'); iAlasan.maxLength = 300; iAlasan.placeholder = 'Alasan perubahan';
    const cF = el('input'); cF.type = 'checkbox'; const lF = el('label', 'ak-cek'); lF.append(cF, el('span', '', 'Saya sudah memastikan frekuensi jenis ini, termasuk bila TDL atau TDK.'));
    const pm = el('p', 'mi-dialog-pesan'); pm.setAttribute('role', 'alert');
    const batal = el('button', 'mi-btn2', 'Batal'); batal.type = 'button'; batal.addEventListener('click', () => d.close());
    const simpan = el('button', 'mi-btn-utama', 'Simpan'); simpan.type = 'button';
    if (langsung) [iNama, sF, iSumber, iIns].forEach((n) => { n.disabled = true; });
    simpan.addEventListener('click', async () => {
      const nama = iNama.value.trim().replace(/\s+/g, ' ');
      if (nama.length < 3) { pm.textContent = 'Isi nama jenis.'; iNama.focus(); return; }
      if (rows.some((r) => r.kode !== (x && x.kode) && norm(r.nama) === norm(nama))) { pm.textContent = 'Nama itu sudah dipakai jenis lain (huruf besar kecil dan spasi tidak dibedakan).'; iNama.focus(); return; }
      if (!langsung && !cF.checked) { pm.textContent = 'Centang konfirmasi frekuensi dulu.'; cF.focus(); return; }
      if (x && iAlasan.value.trim().length < 3) { pm.textContent = 'Tuliskan alasan perubahan.'; iAlasan.focus(); return; }
      simpan.disabled = true;
      const baris = { kode: x ? x.kode : null, nama, frekuensi: sF.value, sumber: iSumber.value.trim() || null, instruksi: iIns.value.trim() || null, status: x ? x.status : 'aktif', berlaku_mulai: iMulai.value || hariIni(), alasan: iAlasan.value.trim() || (x ? null : 'Jenis baru'), profil: (x && x.profil) || {}, kolom: (x && x.kolom) || {} };
      if (!baris.kode) { const dasar = nama.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'jenis'; let k = dasar, n = 2; while (rows.some((r) => r.kode === k)) k = `${dasar}-${n++}`; baris.kode = k; }
      const { error } = await SB.from('jenis_telaah').insert(baris);
      simpan.disabled = false;
      if (error) { pm.textContent = error.message || 'Gagal menyimpan.'; return; }
      d.close(); gambarJenis();
    });
    const a = el('div', 'mi-dialog-aksi'); a.append(batal, simpan);
    d.append(medan('Nama jenis', iNama), medan('Frekuensi', sF), medan('Sumber', iSumber), medan('Instruksi', iIns), medan('Berlaku mulai', iMulai, 'Paket yang sudah terbit tidak berubah.'), ...(x ? [medan('Alasan', iAlasan)] : []), ...(langsung ? [] : [lF]), pm, a);
    d.showModal ? d.showModal() : d.setAttribute('open', '');
  };
  const riwayat = (kode, data) => {
    const d = dialog('Riwayat jenis ' + kode);
    const ul = el('ol', 'mi-note');
    (data || []).filter((x) => x.kode === kode).forEach((x) => ul.append(el('li', '', `v${x.versi} · ${x.nama} · ${NAMA_FREK[x.frekuensi] || x.frekuensi} · ${x.status} · berlaku ${tglD(x.berlaku_mulai)}${x.alasan ? ' · ' + x.alasan : ''}`)));
    const t = el('button', 'mi-btn2', 'Tutup'); t.type = 'button'; t.addEventListener('click', () => d.close());
    const a = el('div', 'mi-dialog-aksi'); a.append(t); d.append(ul, a); d.showModal ? d.showModal() : d.setAttribute('open', '');
  };

  /* Panel di #kd dan #kd-khusus ditandai data-kd-panel oleh berkas masing-masing. Tanpa tanda = ikut Impor. */
  const panel = () => [...hal.querySelectorAll('#kd > *, #kd-khusus > *')].filter((n) => n.nodeType === 1 && n !== nav);
  const belumSimpan = () => { try { return (window.AK_KELOLA && window.AK_KELOLA.belumSimpan && window.AK_KELOLA.belumSimpan()) || false; } catch (e) { return false; } };
  let aktif = null;
  /* V-015: tiga subtab mendatar di dalam Pengaturan. Satu panel aktif; pilihan tersimpan di alamat (param kda)
     sehingga Muat ulang, Kembali dan Maju bekerja. Panel lain hanya disembunyikan, jadi filter dan draf tetap ada. */
  const SUB = [['master', 'Master Instruksi', 'kd-master'], ['jenis', 'Master Jenis Telaah', 'kd-jenis'], ['uybdt', 'Pengaturan UYBDT', 'kh-uy-param']];
  const subBar = el('div', 'kd-subtab'); subBar.setAttribute('role', 'tablist'); subBar.setAttribute('aria-label', 'Pengaturan'); subBar.dataset.kdPanel = 'atur';
  const subBtn = new Map(); let subAktif = 'master';
  SUB.forEach(([id, label]) => {
    const b = el('button', 'kd-subtab-btn', label); b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'kd-sub-' + id; b.dataset.sub = id;
    b.addEventListener('click', () => pilihSub(id, true));
    b.addEventListener('keydown', (e) => {
      const ix = SUB.findIndex((m) => m[0] === id);
      const ke = e.key === 'ArrowRight' ? ix + 1 : e.key === 'ArrowLeft' ? ix - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? SUB.length - 1 : null;
      if (ke == null) return; e.preventDefault(); const m = SUB[(ke + SUB.length) % SUB.length]; subBtn.get(m[0]).focus(); pilihSub(m[0], true);
    });
    subBtn.set(id, b); subBar.append(b);
  });
  const subDari = (n) => { const s = SUB.find((m) => m[2] === n.id); return s ? s[0] : null; };
  const terapSub = () => {
    if (aktif !== 'atur') return;
    panel().forEach((n) => { if ((n.dataset.kdPanel || 'impor') !== 'atur' || n === subBar) return; const s = subDari(n); n.hidden = s ? s !== subAktif : false; });
    subBtn.forEach((b, k) => { b.setAttribute('aria-selected', String(k === subAktif)); b.tabIndex = k === subAktif ? 0 : -1; b.setAttribute('aria-controls', (SUB.find((m) => m[0] === k) || [])[2] || ''); });
  };
  function pilihSub(id, dariKlik) {
    if (!SUB.some((m) => m[0] === id)) id = 'master';
    subAktif = id; terapSub();
    if (dariKlik && window.dash) window.dash.setParams({ kda: id === 'master' ? null : id });
  }
  const pilih = (id, dariKlik) => {
    if (!MENU.some((m) => m[0] === id)) id = 'impor';
    if (dariKlik && aktif && aktif !== id && belumSimpan() && !confirm('Ada berkas yang belum disimpan. Pindah submenu tetap menyimpan pilihan berkas di sesi ini. Lanjutkan?')) return;
    aktif = id;
    if (kd && !kJenis.isConnected) { kd.append(kJenis); gambarJenis(); }
    if (kd && !subBar.isConnected) { const m = document.getElementById('kd-master'); if (m) kd.insertBefore(subBar, m); else kd.append(subBar); }
    panel().forEach((n) => { const p = n.dataset.kdPanel || 'impor'; n.hidden = p !== 'semua' && p !== id; });
    if (id === 'atur') { const pp = window.dash && window.dash.params ? window.dash.params() : {}; subAktif = SUB.some((m) => m[0] === pp.kda) ? pp.kda : 'master'; terapSub(); }
    tombol.forEach((b, k) => { b.setAttribute('aria-selected', String(k === id)); b.tabIndex = k === id ? 0 : -1; b.classList.toggle('aktif', k === id); });
    if (dariKlik && window.dash) window.dash.setParams({ kd: id === 'impor' ? null : id });
  };
  const dariAlamat = () => { if (hal.hidden) return; const p = window.dash && window.dash.params ? window.dash.params() : {}; pilih(p.kd || 'impor', false); };
  window.addEventListener('hashchange', dariAlamat);
  new MutationObserver(dariAlamat).observe(hal, { attributes: true, attributeFilter: ['hidden'] });
  /* Panel baru yang dipasang belakangan (setelah data dimuat) ikut disembunyikan sesuai submenu aktif. */
  ['kd', 'kd-khusus'].forEach((id) => { const n = document.getElementById(id); if (n) new MutationObserver(() => { if (aktif) { panel().forEach((x) => { const p = x.dataset.kdPanel || 'impor'; x.hidden = p !== 'semua' && p !== aktif; }); terapSub(); } }).observe(n, { childList: true }); });
  window.dash && window.dash.onData(dariAlamat);
  dariAlamat();
  window.AK_KELOLA_NAV = { pilih };
})();
