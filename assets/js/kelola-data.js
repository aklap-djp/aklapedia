/* Kelola Data (Batch III tahap B, III-296–307, 316–317, 421–435). Hanya untuk Super Admin.
   Alur: pilih berkas sumber Telaah MyIntress (HTML atau JSON mi-data), periksa isinya di peramban, unggah ke tabel antara,
   bandingkan dengan posisi aktif (tetap, baru, berubah nominal, tidak muncul lagi, ambigu), lalu terbitkan dalam satu
   transaksi di server. Paket lama disimpan dan bisa diterbitkan ulang. Isi berkas tidak dijalankan sebagai kode.
   Hak akses ditegakkan RLS dan fungsi basis data (migration 20261226100000_tahap_b_sumber.sql). */
(() => {
  const akar = document.getElementById('kd'), SB = window.akSupabase;
  if (!akar) return;
  const { el } = window.AK;
    const superAdmin = () => ((window.AK_AKSES || {}).peran || []).includes('super_admin');
  const fmt = (n) => Number(n || 0).toLocaleString('id-ID');
  const tgl = (v) => { try { return new Date(v).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' WIB'; } catch (e) { return String(v || ''); } };
  const tglPendek = (d) => { try { return new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return d || ''; } };
  const tabel = (kolom) => { const w = el('div', 'mi-tablewrap'), t = el('table', 'mi-table'), th = el('thead'), tr = el('tr'), tb = el('tbody'); kolom.forEach((k) => { const c = el('th', '', k); c.scope = 'col'; tr.append(c); }); th.append(tr); t.append(th, tb); w.append(t); return { w, tb }; };
  const isiBaris = (tb, rows, kosong, kolom) => {
    tb.replaceChildren(...(rows.length ? rows.map((cells) => { const tr = el('tr'); cells.forEach((v) => { const td = el('td'); if (v instanceof Node) td.append(v); else td.textContent = v == null ? '' : String(v); tr.append(td); }); return tr; })
      : [(() => { const tr = el('tr'), td = el('td', '', kosong); td.colSpan = kolom; tr.append(td); return tr; })()]));
  };
  const tombol = (label, kelas = 'mi-btn2') => { const b = el('button', kelas, label); b.type = 'button'; return b; };
  /* Tombol dua langkah: klik pertama meminta kepastian. */
  const yakin = (b, label, jalan) => {
    let siap = false, t = null;
    b.addEventListener('click', async () => {
      if (!siap) { siap = true; b.textContent = 'Yakin? Klik sekali lagi'; t = setTimeout(() => { siap = false; b.textContent = label; }, 6000); return; }
      clearTimeout(t); siap = false; b.disabled = true; b.textContent = 'Memproses…';
      try { await jalan(); } finally { b.disabled = false; b.textContent = label; }
    });
  };
  const pesanGalat = (e) => {
    const m = String((e && e.message) || e || '');
    if (/sudah berubah sejak pratinjau/i.test(m)) return 'Data aktif sudah diterbitkan orang lain sejak pratinjau dibuka. Muat ulang halaman, lalu bandingkan lagi.';
    if (/lebih lama/i.test(m)) return 'Posisi data paket lebih lama dari posisi aktif. Centang izin versi lama bila memang ingin memulihkan.';
    if (/belum lengkap|tidak ada di rekap/i.test(m)) return m;
    if (/Hanya Super Admin|row-level|permission|insufficient/i.test(m)) return 'Hanya Super Admin yang dapat melakukan ini.';
    return 'Gagal: ' + (m || 'coba lagi sebentar lagi.');
  };

  const sidik = async (buf) => { const h = await crypto.subtle.digest('SHA-256', buf); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join(''); };

  /* ---------- Tampilan ---------- */
  const kepala = el('header', 'reg-kepala'); kepala.append(el('h1', 'mi-h1', 'Kelola Data'), el('p', '', 'Impor dan terbitkan data monitoring nasional. Hanya Super Admin. Setiap penerbitan tercatat dan versi sebelumnya bisa dipulihkan.'));
  const kAktif = el('section', 'mi-card kd-kartu'); kAktif.id = 'kd-aktif';
  let impor = null;
  const kRiwayat = el('section', 'mi-card kd-kartu'); kRiwayat.id = 'kd-riwayat'; const tRiwayat = tabel(['Posisi', 'Berkas', 'Status', 'Ringkasan', 'Waktu', '']);
  kRiwayat.append(el('h2', '', 'Riwayat impor'), tRiwayat.w);
  const kMaster = el('section', 'mi-card kd-kartu'); kMaster.id = 'kd-master';
  let paket = [], aktif = null, profil = new Map();
  impor = window.AK_KELOLA_IMPOR({ SB, el, tabel, isiBaris, tombol, yakin, pesanGalat, fmt, tglPendek, sidik, muat: () => muat(), aktif: () => aktif });
  const kImpor = impor.kartu;
  /* IV-027: Telaah Akun dua tahap sebagai submenu sendiri, memakai jalur impor dan rekonsiliasi yang sama. */
  const telaah = window.AK_KELOLA_IMPOR({ SB, el, tabel, isiBaris, tombol, yakin, pesanGalat, fmt, tglPendek, sidik, muat: () => muat(), aktif: () => aktif, mode: 'telaah' });
  telaah.kartu.dataset.kdPanel = 'telaah';
  kepala.dataset.kdPanel = 'semua'; [kAktif, kImpor, kRiwayat].forEach((k) => { k.dataset.kdPanel = 'impor'; }); kMaster.dataset.kdPanel = 'atur';
  akar.replaceChildren(kepala, kAktif, kImpor, kRiwayat, telaah.kartu, kMaster);
  window.AK_KELOLA = { impor, telaah, belumSimpan: () => (kImpor.akBelumSimpan && kImpor.akBelumSimpan()) || (telaah.kartu.akBelumSimpan && telaah.kartu.akBelumSimpan()) };

  const muat = async () => {
    const [p, u] = await Promise.all([
      SB.from('impor_paket').select('id,nama_berkas,sidik,posisi,jam,contoh,jumlah_satker,jumlah_rincian,ringkasan,status,diunggah_oleh,created_at,diterbitkan_at').order('created_at', { ascending: false }).limit(30),
      SB.from('profiles').select('id,email').limit(5000)
    ]);
    if (p.error) { kAktif.replaceChildren(el('h2', '', 'Posisi aktif'), el('p', '', 'Kelola Data belum aktif di basis data. Jalankan migration tahap B terlebih dahulu.')); kImpor.hidden = true; kRiwayat.hidden = true; return false; }
    paket = p.data || []; profil = new Map(((u && u.data) || []).map((x) => [x.id, x.email]));
    aktif = paket.find((x) => x.status === 'aktif') || null;
    const m = window.MI_META || {};
    kAktif.replaceChildren(el('h2', '', 'Posisi aktif'));
    const dl = el('dl', 'kd-dl');
    const isi = aktif ? [['Posisi data', tglPendek(aktif.posisi) + (aktif.jam ? ' · ' + aktif.jam : '')], ['Berkas', aktif.nama_berkas || '-'], ['Isi', `${fmt(aktif.jumlah_satker)} satker · ${fmt(aktif.jumlah_rincian)} rincian`], ['Diterbitkan', aktif.diterbitkan_at ? tgl(aktif.diterbitkan_at) : '-'], ['Pengunggah', profil.get(aktif.diunggah_oleh) || 'migrasi awal']]
      : [['Posisi data', m.posisi ? tglPendek(m.posisi) : 'belum ada'], ['Keterangan', 'Belum ada paket terbit lewat Kelola Data.']];
    isi.forEach(([a, b]) => dl.append(el('dt', '', a), el('dd', '', b)));
    kAktif.append(dl);
    isiBaris(tRiwayat.tb, paket.map((x) => {
      const r = x.ringkasan || {};
      const ring = x.ringkasan ? `tetap ${fmt(r.tetap)} · baru ${fmt(r.baru)} · berubah ${fmt(r.berubah)} · tidak muncul ${fmt(r.hilang)}` : `${fmt(x.jumlah_satker)} satker · ${fmt(x.jumlah_rincian)} rincian`;
      const aksi = el('span');
      if (x.status === 'arsip') { const b = tombol('Terbitkan ulang'); b.dataset.paket = x.id; b.addEventListener('click', () => impor.pratinjau(x.id, true)); aksi.append(b); }
      return [tglPendek(x.posisi), x.nama_berkas || '-', { draf: 'Draf', aktif: 'Aktif', arsip: 'Arsip', batal: 'Dibatalkan' }[x.status] || x.status, ring, tgl(x.diterbitkan_at || x.created_at), aksi];
    }), 'Belum ada impor.', 6);
    return true;
  };

  /* ---------- Master instruksi per kode akun (IV-008–012) ----------
     Satu tabel ringkas dengan aksi per baris. Ubah lewat dialog: isi → pratinjau dampak → simpan atomik di server (simpan_aturan),
     yang menolak bila versi dasar sudah diganti admin lain. Riwayat versi dibuka dari ikon riwayat; kolom Versi dihapus.
     Usulan dari SUM dihapus (IV-012); saldo SUM tetap dipakai sebagai pembanding di Telaah Akun. */
  const LABEL_ST = { aktif: 'Aktif', khusus: 'Khusus', ditunda: 'Ditunda', nonaktif: 'Nonaktif' };
  const mst = { q: '', status: '', tindakan: '', daduk: '', periode: '' };
  const tglSingkat = (d) => { try { return d ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; } catch (e) { return d || ''; } };
  const berlakuTeks = (m) => !m.berlaku_mulai && !m.berlaku_sampai ? 'Sejak awal' : `${m.berlaku_mulai ? tglSingkat(m.berlaku_mulai) : 'Awal'} – ${m.berlaku_sampai ? tglSingkat(m.berlaku_sampai) : 'seterusnya'}`;
  let dataMaster = [];
  const terbaruDari = (data) => { const t = new Map(); data.forEach((m) => { const k = m.kode_akun; if (!t.has(k) || t.get(k).versi < m.versi) t.set(k, m); }); return t; };
  const versiPada = (kode, hari) => dataMaster.filter((m) => m.kode_akun === kode && (!m.berlaku_mulai || m.berlaku_mulai <= hari) && (!m.berlaku_sampai || m.berlaku_sampai >= hari)).sort((a, b) => b.versi - a.versi)[0];
  const gambarMaster = async () => {
    const kepalaM = el('div', 'kd-kepala-baris'), bTambah = tombol('+ Tambah aturan', 'mi-btn-utama'); bTambah.id = 'kd-master-tambah';
    kepalaM.append(el('h2', '', 'Master Instruksi'), bTambah);
    kMaster.replaceChildren(kepalaM);
    const muatEl = el('p', 'kd-ket', 'Memuat master instruksi…'); muatEl.setAttribute('role', 'status'); kMaster.append(muatEl);
    let data = null, error = null;
    try { ({ data, error } = await SB.from('master_instruksi').select('id,kode_akun,jenis,instruksi,kondisi,status,berlaku_mulai,berlaku_sampai,versi,alasan,konflik,created_at,diubah_oleh,cakupan_dampak,versi_asal,dampak').eq('jenis', 'Telaah Akun').order('kode_akun', { ascending: true })); } catch (e) { error = e; }
    muatEl.remove();
    if (error) {
      // IV-011: gagal baca bukan "belum ada aturan"; tidak ada seed ulang.
      const belum = /does not exist|relation/i.test(error.message || '');
      const p = el('p', 'mi-msg mi-gagal', belum ? 'Master instruksi belum terpasang di basis data ini.' : 'Master instruksi gagal dimuat. Data tidak berubah.');
      const ulang = tombol('Coba lagi'); ulang.addEventListener('click', gambarMaster);
      kMaster.append(p, ...(belum ? [] : [ulang])); bTambah.disabled = true; return;
    }
    dataMaster = data || [];
    const terbaru = terbaruDari(dataMaster), semua = [...terbaru.values()];
    const kond = (m) => m.kondisi || {};
    const hitung = (st) => semua.filter((m) => m.status === st).length;
    // IV-011: ringkasan yang dapat diklik.
    const ring = el('div', 'ak-pils kd-ringkas-st'); ring.setAttribute('role', 'group'); ring.setAttribute('aria-label', 'Saring status');
    [['', 'Semua', semua.length], ['aktif', 'Aktif', hitung('aktif')], ['khusus', 'Khusus', hitung('khusus')], ['nonaktif', 'Nonaktif', hitung('nonaktif')], ...(hitung('ditunda') ? [['ditunda', 'Ditunda', hitung('ditunda')]] : [])].forEach(([v, l, n]) => {
      const b = tombol(`${l} ${fmt(n)}`, 'ak-pil'); b.setAttribute('aria-pressed', String(mst.status === v)); b.addEventListener('click', () => { mst.status = v; sSt.value = v; gambarTabel(); ring.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }); ring.append(b);
    });
    const konflik = semua.filter((m) => m.konflik);
    // Saringan gabungan.
    const bar = el('div', 'kd-master-saring');
    const cari = el('input', 'ak-input'); cari.type = 'search'; cari.id = 'kd-master-cari'; cari.placeholder = 'Cari kode atau nama akun'; cari.value = mst.q; cari.setAttribute('aria-label', 'Cari kode atau nama akun');
    const opsi = (id, label, list, nilai) => { const sel = el('select', 'ak-select'); sel.id = id; sel.setAttribute('aria-label', label); list.forEach(([v, l]) => sel.append(new Option(l, v))); sel.value = nilai; return sel; };
    const sSt = opsi('kd-master-status', 'Status', [['', 'Semua status'], ['aktif', 'Aktif'], ['khusus', 'Khusus'], ['nonaktif', 'Nonaktif'], ['ditunda', 'Ditunda']], mst.status);
    const tindakanAda = [...new Set(semua.map((m) => kond(m).tindakan).filter(Boolean))].sort();
    const sTi = opsi('kd-master-tindakan', 'Tindakan', [['', 'Semua tindakan'], ...tindakanAda.map((x) => [x, x])], mst.tindakan);
    const sDa = opsi('kd-master-daduk', 'Daduk', [['', 'Semua daduk'], ['Wajib', 'Wajib'], ['Opsional', 'Opsional'], ['Bersyarat', 'Bersyarat'], ['—', 'Tidak relevan']], mst.daduk);
    const iPer = el('input', 'ak-input'); iPer.type = 'month'; iPer.id = 'kd-master-periode'; iPer.value = mst.periode; iPer.setAttribute('aria-label', 'Berlaku pada bulan');
    const lPer = el('label', 'kd-inline'); lPer.append(el('span', '', 'Berlaku pada'), iPer);
    const bReset = tombol('Reset'); bReset.id = 'kd-master-reset';
    bar.append(cari, sSt, sTi, sDa, lPer, bReset);
    const info = el('p', 'kd-ket'); info.setAttribute('aria-live', 'polite');
    /* V-013: lima kolom. Status menjadi penanda di bawah nama akun; masa berlaku ada di Riwayat dan dialog Ubah. */
    const t = tabel(['Akun', 'Tindakan', 'Daduk', 'Instruksi untuk Satker', 'Aksi']);
    t.w.classList.add('kd-master-tabel', 'kd-master-5');
    [...t.w.querySelectorAll('th')].forEach((th, i) => { th.style.width = ['23%', '16%', '11%', '37%', '13%'][i]; if (i === 4) th.classList.add('ak-kolom-aksi'); });
    const gambarTabel = () => {
      const qv = mst.q.trim().toLowerCase(), hari = mst.periode ? mst.periode + '-01' : null;
      const sumber = hari ? [...terbaru.keys()].map((k) => versiPada(k, hari)).filter(Boolean) : semua;
      const daduk = (m) => String(kond(m).daduk || '—');
      const rows = sumber.filter((m) => (!qv || m.kode_akun.includes(qv) || String(kond(m).nama_sumber || '').toLowerCase().includes(qv))
        && (!mst.status || m.status === mst.status) && (!mst.tindakan || kond(m).tindakan === mst.tindakan)
        && (!mst.daduk || (mst.daduk === 'Bersyarat' ? /bersyarat|bila/i.test(daduk(m)) : mst.daduk === '—' ? /^[—-]?$/.test(daduk(m).trim()) : daduk(m).startsWith(mst.daduk))));
      info.textContent = rows.length === sumber.length ? `Menampilkan semua ${fmt(sumber.length)} kode${hari ? ' yang berlaku pada bulan itu' : ''}.` : `Menampilkan ${fmt(rows.length)} dari ${fmt(sumber.length)} kode.`;
      isiBaris(t.tb, rows.map((m) => {
        const k = kond(m), nm = k.nama_sumber || '–';
        const aksi = window.AK.deretAksi(
          window.AK.tombolIkon('pensil', 'Ubah aturan', () => bukaUbah(m.kode_akun), { objek: m.kode_akun }),
          window.AK.tombolIkon('riwayat', 'Riwayat versi', () => bukaRiwayatAturan(m.kode_akun), { objek: m.kode_akun }),
          window.AK.tombolIkon('aktif', m.status === 'nonaktif' ? 'Aktifkan' : 'Nonaktifkan', () => bukaUbah(m.kode_akun, { status: m.status === 'nonaktif' ? 'aktif' : 'nonaktif' }), { objek: m.kode_akun }));
        const akun = el('div', 'kd-akun-sel'); akun.append(el('b', 'kd-akun-kode', m.kode_akun + (m.konflik ? ' ⚑' : '')), el('span', 'kd-akun-nama', nm));
        const st = el('span', 'ak-status-jenis kd-st-' + m.status, LABEL_ST[m.status] || m.status); st.title = berlakuTeks(m); akun.append(st);
        return [akun, window.AK.badgeTindakan(k.tindakan || (m.status === 'nonaktif' ? 'Tidak terbit' : '—')), m.status === 'nonaktif' ? window.AK.badgeDaduk('—') : window.AK.badgeDaduk(k.daduk, k.syarat_daduk),
          m.status === 'aktif' || m.status === 'khusus' ? (m.instruksi || '–') : '–', aksi];
      }), sumber.length ? 'Tidak ada kode yang cocok dengan saringan.' : 'Belum ada aturan.', 5);
    };
    cari.addEventListener('input', () => { mst.q = cari.value; gambarTabel(); });
    sSt.addEventListener('change', () => { mst.status = sSt.value; gambarTabel(); });
    sTi.addEventListener('change', () => { mst.tindakan = sTi.value; gambarTabel(); });
    sDa.addEventListener('change', () => { mst.daduk = sDa.value; gambarTabel(); });
    iPer.addEventListener('change', () => { mst.periode = iPer.value; gambarTabel(); });
    bReset.addEventListener('click', () => { Object.assign(mst, { q: '', status: '', tindakan: '', daduk: '', periode: '' }); cari.value = ''; sSt.value = ''; sTi.value = ''; sDa.value = ''; iPer.value = ''; gambarTabel(); });
    bTambah.addEventListener('click', () => bukaUbah(null));
    kMaster.append(ring, ...(konflik.length ? [el('p', 'mi-msg ak-warn', `${konflik.length} kode berbeda dari master III-477: ${konflik.map((m) => m.kode_akun).join(', ')}.`)] : []), bar, info, t.w);
    gambarTabel();
  };

  /* IV-008: dialog ubah/tambah aturan dengan pratinjau dampak dan tiga cakupan penerapan. */
  const bukaUbah = async (kode, praisi = {}) => {
    const lama = kode ? terbaruDari(dataMaster).get(kode) : null, k0 = (lama && lama.kondisi) || {};
    const dlg = el('dialog', 'mi-dialog ak-dlg kd-aturan-dlg'); dlg.setAttribute('aria-labelledby', 'kd-at-h');
    const f = el('form'); f.method = 'dialog'; f.noValidate = true;
    const judul = el('h2', '', kode ? `Ubah aturan ${kode}` : 'Tambah aturan'); judul.id = 'kd-at-h';
    const medan = (label, node) => { const l = el('label', 'kd-field'); l.append(el('span', '', label), node); return l; };
    const inp = (v, extra = {}) => { const i = el('input', 'ak-input'); Object.assign(i, extra); i.value = v == null ? '' : v; return i; };
    const area = (v, n = 2, max = 600) => { const a = el('textarea', 'ak-input kd-area'); a.rows = n; a.maxLength = max; a.value = v || ''; return a; };
    const iKode = inp(kode || '', { inputMode: 'numeric', maxLength: 6, readOnly: !!kode });
    const iNama = inp(k0.nama_sumber || '', { maxLength: 160 }), iPemicu = inp(k0.pemicu || '', { maxLength: 300 });
    const sStatus = el('select', 'ak-select'); [['aktif', 'Aktif'], ['khusus', 'Khusus'], ['ditunda', 'Ditunda'], ['nonaktif', 'Nonaktif']].forEach(([v, l]) => sStatus.append(new Option(l, v))); sStatus.value = praisi.status || (lama ? lama.status : 'aktif');
    const iTind = inp(k0.tindakan || '', { maxLength: 60 }); iTind.setAttribute('list', 'kd-at-tind');
    const dl = el('datalist'); dl.id = 'kd-at-tind'; ['Penjelasan', 'Reklasifikasi', 'Jurnal manual', 'Koreksi SSBP', 'Progres', 'Tidak terbit'].forEach((x) => dl.append(new Option(x, x)));
    const sDaduk = el('select', 'ak-select'); [['Opsional', 'Opsional'], ['Wajib', 'Wajib'], ['Bersyarat', 'Bersyarat'], ['—', 'Tidak relevan']].forEach(([v, l]) => sDaduk.append(new Option(l, v)));
    sDaduk.value = /^wajib/i.test(k0.daduk || '') ? 'Wajib' : /bersyarat|bila/i.test(k0.daduk || '') ? 'Bersyarat' : /^opsional/i.test(k0.daduk || '') ? 'Opsional' : (k0.daduk ? '—' : 'Opsional');
    const iSyarat = inp(k0.syarat_daduk || (/bersyarat|bila/i.test(k0.daduk || '') ? k0.daduk : ''), { maxLength: 160, placeholder: 'Syarat singkat bila Bersyarat' });
    const iInstr = area(lama ? lama.instruksi : '', 2, 600);
    const iKecuali = inp((k0.kecuali_satker || []).join(', '), { maxLength: 300, placeholder: 'Kode satker dipisah koma, misalnya 119091' });
    const iMulai = inp(lama ? lama.berlaku_mulai || '' : '', { type: 'date' }), iSampai = inp(lama ? lama.berlaku_sampai || '' : '', { type: 'date' });
    const iAlasan = inp('', { maxLength: 300 });
    const galat = el('p', 'mi-dialog-pesan'); galat.setAttribute('role', 'alert');
    const langkah1 = el('div', 'kd-at-isi');
    langkah1.append(medan('Kode akun (6 digit)', iKode), medan('Nama akun', iNama), medan('Kondisi atau pemicu', iPemicu), medan('Status', sStatus), medan('Tindakan', iTind), dl,
      medan('Daduk', sDaduk), medan('Syarat daduk', iSyarat), medan('Instruksi untuk satker (1–2 kalimat, diawali kata kerja)', iInstr), medan('Pengecualian satker', iKecuali),
      medan('Berlaku mulai', iMulai), medan('Berlaku sampai', iSampai), medan('Alasan perubahan (wajib)', iAlasan));
    const langkah2 = el('div', 'kd-at-dampak'); langkah2.hidden = true;
    const bBatal = tombol('Batal'), bKembali = tombol('Kembali'), bLanjut = tombol('Lanjut ke pratinjau dampak', 'mi-btn-utama'), bSimpan = tombol('Simpan aturan', 'mi-btn-utama');
    bKembali.hidden = true; bSimpan.hidden = true;
    const aksi = el('div', 'mi-dialog-aksi'); aksi.append(bBatal, bKembali, bLanjut, bSimpan);
    f.append(judul, langkah1, langkah2, galat, aksi); dlg.append(f); (document.getElementById('mi-akar') || document.body).append(dlg);
    dlg.addEventListener('close', () => dlg.remove()); bBatal.addEventListener('click', () => dlg.close());
    const nilaiBaru = () => ({
      kode: iKode.value.trim(), status: sStatus.value, instruksi: iInstr.value.trim(),
      kondisi: { nama_sumber: iNama.value.trim() || null, pemicu: iPemicu.value.trim() || null, tindakan: iTind.value.trim() || null, daduk: sDaduk.value === 'Bersyarat' ? (iSyarat.value.trim() ? 'Bersyarat: ' + iSyarat.value.trim() : 'Bersyarat') : sDaduk.value, syarat_daduk: sDaduk.value === 'Bersyarat' ? iSyarat.value.trim() || null : null,
        kecuali_satker: iKecuali.value.split(/[,\s]+/).map((x) => x.trim()).filter((x) => /^\d{6}$/.test(x)) },
      mulai: iMulai.value || null, sampai: iSampai.value || null, alasan: iAlasan.value.trim()
    });
    const periksa = (v) => {
      if (!/^\d{6}$/.test(v.kode)) return ['Kode akun terdiri dari 6 angka.', iKode];
      if (!kode && terbaruDari(dataMaster).has(v.kode)) return ['Kode ini sudah ada. Ubah lewat ikon pensil pada barisnya.', iKode];
      if ((v.status === 'aktif' || v.status === 'khusus') && v.instruksi.length < 5) return ['Aturan aktif harus berisi instruksi.', iInstr];
      if (v.instruksi && (v.instruksi.match(/[.!?](\s|$)/g) || []).length > 2) return ['Ringkas instruksi menjadi 1–2 kalimat.', iInstr];
      if (/https?:\/\//i.test(v.instruksi)) return ['Instruksi tidak boleh berisi tautan.', iInstr];
      if (v.mulai && v.sampai && v.sampai < v.mulai) return ['Tanggal berlaku sampai tidak boleh sebelum tanggal mulai.', iSampai];
      if (v.alasan.length < 5) return ['Tuliskan alasan perubahan.', iAlasan];
      return null;
    };
    let dampak = null, token = null;
    bLanjut.addEventListener('click', async () => {
      const v = nilaiBaru(), g = periksa(v); galat.textContent = '';
      if (g) { galat.textContent = g[0]; g[1].setAttribute('aria-invalid', 'true'); g[1].focus(); return; }
      bLanjut.disabled = true; dampak = null;
      try { const r = await SB.rpc('dampak_aturan', { p_kode: v.kode }); if (!r.error) dampak = r.data; } catch (e) { /* tanpa pratinjau angka */ }
      bLanjut.disabled = false;
      const d = dampak || {}, n = (k) => (d[k] || { temuan: 0, satker: 0 });
      const radio = (val, label, ket) => { const l = el('label', 'ak-cek kd-at-radio'), r = el('input'); r.type = 'radio'; r.name = 'kd-at-cakupan'; r.value = val; r.checked = val === 'berikutnya'; l.append(r, el('span', '', label), el('small', 'kd-ket', ' ' + ket)); return l; };
      const banding = tabel(['Bagian', 'Sebelum', 'Sesudah']);
      const lk = lama && lama.kondisi || {};
      isiBaris(banding.tb, [['Status', lama ? LABEL_ST[lama.status] : '–', LABEL_ST[v.status]], ['Tindakan', lk.tindakan || '–', v.kondisi.tindakan || '–'], ['Daduk', lk.daduk || '–', v.kondisi.daduk || '–'], ['Instruksi', lama ? lama.instruksi || '–' : '–', v.instruksi || '–'], ['Berlaku', lama ? berlakuTeks(lama) : '–', berlakuTeks({ berlaku_mulai: v.mulai, berlaku_sampai: v.sampai })]]
        .filter((x) => x[1] !== x[2] || x[0] === 'Instruksi'), '', 3);
      const risiko = lama && ((lk.daduk || '') !== (v.kondisi.daduk || '') || (lama.status !== v.status)) ? el('p', 'mi-msg ak-warn', 'Perubahan ini mengubah syarat (status atau daduk). Jawaban dan bukti yang sudah dikirim tetap tersimpan; temuan yang sudah selesai tidak dibuka ulang.') : null;
      const fs = el('fieldset', 'kd-at-cakupan'); fs.append(el('legend', '', 'Terapkan perubahan ke'),
        radio('berikutnya', 'Hanya penerbitan berikutnya', '(bawaan)'),
        radio('belum_jawab', 'Berikutnya serta temuan aktif yang belum dijawab', `${fmt(n('belum').temuan)} temuan · ${fmt(n('belum').satker)} satker`),
        radio('semua_aktif', 'Berikutnya serta seluruh temuan aktif, termasuk Menunggu Verifikasi', `${fmt(n('semua_aktif').temuan)} temuan · ${fmt(n('semua_aktif').satker)} satker`));
      langkah2.replaceChildren(el('h3', '', 'Pratinjau dampak'), ...(dampak ? [el('p', 'kd-ket', `Temuan selesai (${fmt(n('selesai').temuan)}) tetap selesai pada pilihan apa pun.`)] : [el('p', 'mi-msg ak-warn', 'Jumlah temuan terdampak belum dapat dihitung. Pilihan penerapan tetap divalidasi di server.')]), banding.w, ...(risiko ? [risiko] : []), fs);
      langkah1.hidden = true; langkah2.hidden = false; bLanjut.hidden = true; bKembali.hidden = false; bSimpan.hidden = false;
      token = token || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());
    });
    bKembali.addEventListener('click', () => { langkah1.hidden = false; langkah2.hidden = true; bLanjut.hidden = false; bKembali.hidden = true; bSimpan.hidden = true; });
    bSimpan.addEventListener('click', async () => {
      const v = nilaiBaru(), cak = (f.querySelector('input[name=kd-at-cakupan]:checked') || {}).value || 'berikutnya';
      bSimpan.disabled = true; galat.textContent = '';
      const { data: r, error: er } = await SB.rpc('simpan_aturan', { p_kode: v.kode, p_versi_dasar: lama ? lama.versi : 0, p_status: v.status, p_instruksi: v.instruksi || null, p_kondisi: v.kondisi, p_mulai: v.mulai, p_sampai: v.sampai, p_alasan: v.alasan, p_cakupan: cak, p_token: token });
      bSimpan.disabled = false;
      if (er) {
        if (/sudah diubah admin lain/i.test(er.message || '')) {
          galat.textContent = 'Aturan ini sudah diubah admin lain. Isian Anda tidak disimpan; tinjau versi terbaru di Riwayat lalu ulangi.';
          const bR = tombol('Lihat riwayat'); bR.addEventListener('click', () => { dlg.close(); bukaRiwayatAturan(v.kode); }); galat.append(' ', bR); return;
        }
        galat.textContent = pesanGalat(er); return;
      }
      dlg.close();
      const ket = r && r.temuan ? ` Diterapkan ke ${fmt(r.temuan)} temuan aktif di ${fmt(r.satker)} satker; notifikasi dikirim sekali per satker.` : '';
      await gambarMaster();
      const pm = el('p', 'mi-msg', `Aturan ${v.kode} tersimpan sebagai v${r ? r.versi : ''}.${ket}`); pm.setAttribute('role', 'status'); kMaster.insertBefore(pm, kMaster.children[1] || null);
    });
    dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', '');
    (kode ? iNama : iKode).focus();
  };

  /* IV-009: riwayat versi per kode, hanya baca, dengan pembanding dua versi. */
  const bukaRiwayatAturan = (kode) => {
    const list = dataMaster.filter((m) => m.kode_akun === kode).sort((a, b) => b.versi - a.versi);
    const dlg = el('dialog', 'mi-dialog ak-dlg'); dlg.setAttribute('aria-labelledby', 'kd-rw-h');
    const h = el('h2', '', `Riwayat aturan ${kode}`); h.id = 'kd-rw-h';
    const t = tabel(['Versi', 'Status', 'Berlaku', 'Dicatat', 'Pengubah', 'Alasan', 'Cakupan dampak']);
    const CAK = { berikutnya: 'Penerbitan berikutnya', belum_jawab: 'Juga temuan belum dijawab', semua_aktif: 'Juga seluruh temuan aktif' };
    isiBaris(t.tb, list.map((m) => ['v' + m.versi, LABEL_ST[m.status] || m.status, berlakuTeks(m), tgl(m.created_at), profil.get(m.diubah_oleh) || '–', m.alasan || '', (CAK[m.cakupan_dampak] || '–') + (m.dampak && m.dampak.temuan ? ` (${fmt(m.dampak.temuan)} temuan)` : '')]), 'Belum ada versi.', 7);
    const sA = el('select', 'ak-select'), sB = el('select', 'ak-select');
    list.forEach((m, i) => { sA.append(new Option('v' + m.versi, String(m.versi))); sB.append(new Option('v' + m.versi, String(m.versi))); }); if (list[1]) sA.value = String(list[1].versi);
    const banding = el('div');
    const gambarBanding = () => {
      const a = list.find((m) => String(m.versi) === sA.value), b = list.find((m) => String(m.versi) === sB.value); if (!a || !b) return;
      const ka = a.kondisi || {}, kb = b.kondisi || {}, tb = tabel(['Field', 'v' + a.versi, 'v' + b.versi]);
      const baris = [['Status', LABEL_ST[a.status], LABEL_ST[b.status]], ['Instruksi', a.instruksi || '–', b.instruksi || '–'], ['Berlaku', berlakuTeks(a), berlakuTeks(b)], ...['nama_sumber', 'pemicu', 'tindakan', 'daduk'].map((x) => [x.replace('_', ' '), ka[x] || '–', kb[x] || '–']), ['Pengecualian', (ka.kecuali_satker || []).join(', ') || '–', (kb.kecuali_satker || []).join(', ') || '–']];
      isiBaris(tb.tb, baris.map((r) => r[1] === r[2] ? r : [el('b', '', r[0]), r[1], r[2]]), '', 3); banding.replaceChildren(tb.w);
    };
    sA.addEventListener('change', gambarBanding); sB.addEventListener('change', gambarBanding);
    const alat = el('div', 'reg-alat'); alat.append(el('span', '', 'Bandingkan'), sA, el('span', '', 'dengan'), sB);
    const tutup = tombol('Tutup'); tutup.addEventListener('click', () => dlg.close());
    const aksi = el('div', 'mi-dialog-aksi'); aksi.append(tutup);
    dlg.append(h, el('p', 'kd-ket', 'Riwayat tidak dapat disunting. Waktu pencatatan berbeda dari tanggal berlaku; permintaan lama tetap merujuk redaksi saat itu.'), t.w, ...(list.length > 1 ? [el('h3', '', 'Pembanding dua versi'), alat, banding] : []), aksi);
    (document.getElementById('mi-akar') || document.body).append(dlg); dlg.addEventListener('close', () => dlg.remove());
    dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''); gambarBanding();
  };

  let dimuat = false;
  const mulai = async () => {
    if (dimuat) return; dimuat = true;
    if (!SB || !superAdmin()) { akar.replaceChildren(kepala, el('p', 'mi-card', 'Halaman ini hanya untuk Super Admin yang ditunjuk.')); return; }
    if (await muat()) gambarMaster();
  };
  window.dash.onData(() => { if (!document.getElementById('hal-kelola').hidden) mulai(); });
  if (!document.getElementById('hal-kelola').hidden) mulai();
})();
