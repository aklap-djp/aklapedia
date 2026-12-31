/* Batch IV: Monitoring Khusus dan UYBDT Gantung di Kelola Data (Super Admin).
   IV-013  Daftar permintaan sebagai layar awal (cari, saring status dan asal, progres dijawab dan selesai terpisah).
   IV-014  Pembuatan permintaan empat langkah: Informasi, Aturan jawaban, Sasaran, Pratinjau. Draf tersimpan per langkah.
   IV-015  Editor pilihan jawaban satu baris per opsi dengan ID stabil, urutan lewat tombol naik/turun.
   IV-016  Aturan isian per opsi (wajib/opsional/sembunyi), perlu verifikasi dan masuk Outstanding Issue per opsi.
   IV-017–020  Ruang kerja UYBDT: empat kartu satker unik, impor tiga sumber, matriks deteksi 218111, daftar kerja harian.
   Hak ditegakkan RLS dan fungsi basis data (20261230100000_batch_iv_monitor.sql). */
(() => {
  const SB = window.akSupabase, AK = window.AK, KH = window.AK_KHUSUS;
  const peran = (window.AK_AKSES || {}).peran || [];
  if (!SB || !AK || !KH || !peran.includes('super_admin')) return;
  const { el } = AK;
  const { kelompok, angkaId, deteksiUybdt, uraiCsv, SATKER, NAMA } = KH;
  const fmt = (n) => Number(n || 0).toLocaleString('id-ID');
  const tgl = (v) => { try { return new Date(v).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' WIB'; } catch (e) { return ''; } };
  const tglD = (d) => { try { return d ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '–'; } catch (e) { return d || '–'; } };
  const hariIni = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
  const tombol = (t, k = 'mi-btn2', f) => { const b = el('button', k, t); b.type = 'button'; if (f) b.addEventListener('click', f); return b; };
  const tabel = (kolom) => { const w = el('div', 'mi-tablewrap'), t = el('table', 'mi-table'), th = el('thead'), tr = el('tr'), tb = el('tbody'); kolom.forEach((k) => { const c = el('th', '', k); c.scope = 'col'; tr.append(c); }); th.append(tr); t.append(th, tb); w.append(t); return { w, tb, t }; };
  const isiTabel = (tb, rows, kosong, n) => tb.replaceChildren(...(rows.length ? rows.map((r) => { const tr = el('tr'); r.forEach((v) => { const td = el('td'); if (v instanceof Node) td.append(v); else td.textContent = v == null ? '' : String(v); tr.append(td); }); return tr; }) : [(() => { const tr = el('tr'), td = el('td', '', kosong); td.colSpan = n; tr.append(td); return tr; })()]));
  const medan = (label, node, ket) => { const l = el('label', 'kh-field'); l.append(el('span', '', label), node); if (ket) l.append(el('small', 'kd-ket', ket)); return l; };
  const inp = (type = 'text', extra = {}) => { const i = el(type === 'textarea' ? 'textarea' : 'input'); if (type !== 'textarea') i.type = type; Object.assign(i, extra); return i; };
  const pilih = (opsi, v) => { const s = el('select', 'ak-select'); opsi.forEach(([a, l]) => s.append(new Option(l, a))); if (v != null) s.value = v; return s; };
  const salah = (e) => (e && e.message ? e.message : 'Gagal. Coba lagi.');
  const idBaru = () => (crypto.randomUUID ? crypto.randomUUID() : 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)).slice(0, 36);
  const dialog = (judul) => { const d = el('dialog', 'mi-dialog ak-dlg'); const h = el('h2', '', judul); h.id = 'dlg-' + Math.random().toString(36).slice(2); d.setAttribute('aria-labelledby', h.id); d.append(h); (document.getElementById('mi-akar') || document.body).append(d); d.addEventListener('close', () => d.remove()); return d; };
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  const wadah = document.getElementById('kd-khusus');
  if (!wadah) return;
  const kMk = el('section', 'mi-card kd-kartu'); kMk.id = 'kh-mk'; kMk.dataset.kdPanel = 'khusus';
  const kUy = el('section', 'mi-card kd-kartu'); kUy.id = 'kh-uybdt'; kUy.dataset.kdPanel = 'uybdt';
  const kParam = el('section', 'mi-card kd-kartu'); kParam.id = 'kh-uy-param'; kParam.dataset.kdPanel = 'atur';
  wadah.replaceChildren(kMk, kUy, kParam);

  /* ======================= Monitoring Khusus ======================= */
  const MODE = [['informasi', 'Informasi', 'Satker hanya membaca. Tidak ada kewajiban membalas.'], ['mandiri', 'Mandiri', 'Satker menjawab; selesai mengikuti aturan tiap pilihan.'],
    ['verifikasi', 'Verifikasi', 'Jawaban menunggu pemeriksa sebelum selesai.'], ['internal', 'Internal', 'Hanya tim berwenang. Tidak terlihat satker.']];
  const ISIAN = [['penjelasan', 'Penjelasan'], ['bukti', 'Bukti'], ['nominal', 'Nominal'], ['tanggal', 'Tanggal'], ['eta', 'Estimasi selesai']];
  const opsiAwal = () => [
    { id: idBaru(), label: 'Sudah dikoreksi', aturan: { penjelasan: 'wajib', bukti: 'wajib', nominal: 'opsional', tanggal: 'opsional', eta: 'sembunyi' }, verifikasi: true, outstanding: false },
    { id: idBaru(), label: 'Dalam Proses', aturan: { penjelasan: 'wajib', bukti: 'opsional', nominal: 'sembunyi', tanggal: 'sembunyi', eta: 'wajib' }, verifikasi: false, outstanding: true },
    { id: idBaru(), label: 'Tidak dapat dikoreksi', aturan: { penjelasan: 'wajib', bukti: 'opsional', nominal: 'sembunyi', tanggal: 'sembunyi', eta: 'sembunyi' }, verifikasi: true, outstanding: true },
    { id: idBaru(), label: 'Tidak sesuai', aturan: { penjelasan: 'wajib', bukti: 'opsional', nominal: 'sembunyi', tanggal: 'sembunyi', eta: 'sembunyi' }, verifikasi: true, outstanding: false }
  ];
  /* Permintaan lama (tanpa kolom opsi) dibaca dari kolom lama supaya tetap bisa dibuka dan disalin. */
  const opsiDari = (p) => Array.isArray(p.opsi) && p.opsi.length ? p.opsi : (p.opsi_jawaban || []).map((l, i) => ({ id: 'lama-' + i, label: l, aturan: { penjelasan: 'wajib', bukti: p.perlu_bukti ? 'wajib' : 'opsional', nominal: p.perlu_nominal ? 'wajib' : 'sembunyi', tanggal: p.perlu_tanggal ? 'wajib' : 'sembunyi', eta: 'sembunyi' }, verifikasi: !!p.perlu_verifikasi, outstanding: p.hitung_aktif !== false }));
  const modeDari = (p) => p.mode || (p.jenis === 'informasi' ? 'informasi' : p.jenis === 'internal' ? 'internal' : p.perlu_verifikasi ? 'verifikasi' : 'mandiri');

  const mk = { q: '', status: '', asal: '', daftar: [], objek: new Map(), dijawab: new Map(), selesai: new Map() };
  const muatMk = async () => {
    const [p, o, r, k] = await Promise.all([
      SB.from('mk_permintaan').select('id,judul,asal,nomor,tanggal,referensi,arahan,tenggat,status,opsi_jawaban,perlu_bukti,perlu_nominal,perlu_tanggal,perlu_verifikasi,hitung_aktif,jenis,mode,opsi,draf').order('id', { ascending: false }),
      SB.from('mk_objek').select('id,permintaan_id,kode_satker'),
      SB.from('mk_respons').select('id,objek_id'),
      SB.from('mk_keputusan').select('objek_id,respons_id,keputusan').order('id', { ascending: true })
    ]);
    if (p.error) { kMk.replaceChildren(el('h2', '', 'Monitoring Khusus'), el('p', 'mi-msg mi-gagal', 'Monitoring Khusus gagal dimuat.'), tombol('Coba lagi', 'mi-btn2', muatMk)); return; }
    mk.daftar = p.data || [];
    const objPer = new Map(); (o.data || []).forEach((x) => { if (!objPer.has(x.permintaan_id)) objPer.set(x.permintaan_id, []); objPer.get(x.permintaan_id).push(x); });
    const dij = new Set((r.data || []).map((x) => x.objek_id)), kep = new Map(); (k.data || []).forEach((x) => kep.set(x.objek_id, x));
    mk.objek = objPer; mk.dijawab = new Map(); mk.selesai = new Map();
    objPer.forEach((list, id) => { mk.dijawab.set(id, list.filter((x) => dij.has(x.id)).length); mk.selesai.set(id, list.filter((x) => (kep.get(x.id) || {}).keputusan === 'diterima').length); });
    gambarDaftar();
  };
  const gambarDaftar = () => {
    const bBuat = tombol('+ Buat Permintaan', 'mi-btn-utama', () => bukaWizard(null)); bBuat.id = 'kh-buat';
    const kepala = el('div', 'kd-kepala-baris'); kepala.append(el('h2', '', 'Monitoring Khusus'), bBuat);
    if (!mk.daftar.length) {
      // IV-013.a: satu ajakan, tanpa tabel atau form kosong.
      const kosong = el('div', 'ak-kosong'); kosong.append(el('p', '', 'Belum ada permintaan khusus.'), tombol('Buat permintaan pertama', 'mi-btn-utama', () => bukaWizard(null)));
      kMk.replaceChildren(el('h2', '', 'Monitoring Khusus'), kosong); return;
    }
    const cari = inp('search', { placeholder: 'Cari judul atau nomor', value: mk.q }); cari.setAttribute('aria-label', 'Cari judul atau nomor'); cari.id = 'kh-cari';
    const sSt = pilih([['', 'Semua status'], ['draf', 'Draf'], ['terbit', 'Terbit'], ['tutup', 'Ditutup']], mk.status); sSt.setAttribute('aria-label', 'Status');
    const sAsal = pilih([['', 'Semua asal'], ...['Rocan', 'Itjen', 'BPK', 'Unit lain', 'Internal'].map((x) => [x, x])], mk.asal); sAsal.setAttribute('aria-label', 'Asal');
    const alat = el('div', 'reg-alat'); alat.append(cari, sSt, sAsal);
    const t = tabel(['Permintaan', 'Asal', 'Tenggat', 'Objek', 'Progres', 'Status', 'Aksi']);
    const pesan = el('p', 'mi-msg'); pesan.setAttribute('role', 'status'); pesan.id = 'kh-pesan';
    const gambar = () => {
      const q = mk.q.trim().toLowerCase();
      const rows = mk.daftar.filter((x) => (!q || String(x.judul).toLowerCase().includes(q) || String(x.nomor || '').toLowerCase().includes(q)) && (!mk.status || x.status === mk.status) && (!mk.asal || x.asal === mk.asal));
      isiTabel(t.tb, rows.map((x) => {
        const list = mk.objek.get(x.id) || [], n = list.length, unit = new Set(list.map((o) => o.kode_satker)).size, dj = mk.dijawab.get(x.id) || 0, sl = mk.selesai.get(x.id) || 0, mode = modeDari(x);
        const prog = el('div', 'kh-progres');
        if (mode === 'informasi' || mode === 'internal') prog.append(el('span', 'kd-ket', mode === 'informasi' ? 'Tanpa jawaban' : 'Internal'));
        else {
          const m = el('div', 'kh-meter'); m.setAttribute('role', 'progressbar'); m.setAttribute('aria-valuemin', '0'); m.setAttribute('aria-valuemax', String(n || 0)); m.setAttribute('aria-valuenow', String(sl)); m.setAttribute('aria-label', `${sl} dari ${n} objek selesai`);
          const i1 = el('i', 'kh-meter-dijawab'), i2 = el('i', 'kh-meter-selesai'); i1.style.width = n ? `${(dj / n) * 100}%` : '0'; i2.style.width = n ? `${(sl / n) * 100}%` : '0'; m.append(i1, i2);
          prog.append(m, el('span', 'kd-ket', `${fmt(dj)} dijawab · ${fmt(sl)} selesai`));
        }
        const aksi = el('div', 'kd-aksi');
        aksi.append(tombol('Lihat', 'mi-konsul', () => bukaDetail(x)));
        if (x.status === 'draf') {
          aksi.append(tombol('Edit draf', 'mi-konsul', () => bukaWizard(x)), tombol('Impor', 'mi-konsul', () => bukaWizard(x, 3)));
          aksi.append(tombol('Terbitkan', 'mi-konsul', () => bukaWizard(x, 4)));
        }
        if (x.status === 'terbit') { const b = tombol('Tutup', 'mi-konsul'); let siap = false; b.addEventListener('click', async () => { if (!siap) { siap = true; b.textContent = 'Yakin tutup?'; setTimeout(() => { siap = false; b.textContent = 'Tutup'; }, 6000); return; } const { error } = await SB.from('mk_permintaan').update({ status: 'tutup' }).eq('id', x.id); pesan.textContent = error ? salah(error) : 'Permintaan ditutup.'; muatMk(); }); aksi.append(b); }
        if (x.status !== 'draf') aksi.append(tombol('Salin', 'mi-konsul', async () => { const { error } = await SB.rpc('salin_mk_permintaan', { p_id: x.id, p_judul: null, p_tenggat: null }); pesan.textContent = error ? salah(error) : 'Salinan tersimpan sebagai draf tanpa jawaban atau data unit lama.'; if (!error) muatMk(); }));
        aksi.append(tombol('Unduh', 'mi-konsul', () => unduhHasil(x)));
        const jd = el('span'); jd.append(el('b', '', x.judul), ...(x.nomor ? [el('span', 'kd-ket', ' · ' + x.nomor)] : []), el('span', 'kd-ket', ' · ' + (MODE.find((m) => m[0] === mode) || [, ''])[1]));
        return [jd, x.asal, tglD(x.tenggat), `${fmt(n)} objek · ${fmt(unit)} satker`, prog, { draf: 'Draf', terbit: 'Terbit', tutup: 'Ditutup' }[x.status], aksi];
      }), 'Tidak ada permintaan yang cocok.', 7);
    };
    cari.addEventListener('input', () => { mk.q = cari.value; gambar(); }); sSt.addEventListener('change', () => { mk.status = sSt.value; gambar(); }); sAsal.addEventListener('change', () => { mk.asal = sAsal.value; gambar(); });
    kMk.replaceChildren(kepala, alat, pesan, t.w); gambar();
  };

  /* IV-013: detail per objek dan per satker (satuan objek dipertahankan). */
  const bukaDetail = async (p) => {
    const [o, r, k, c] = await Promise.all([SB.from('mk_objek').select('id,kode_satker,kunci,rincian,arahan_objek').eq('permintaan_id', p.id), SB.from('mk_respons').select('id,objek_id,jawaban,opsi_id,nominal,tanggal,eta,penjelasan,created_at').order('id', { ascending: true }), SB.from('mk_keputusan').select('objek_id,respons_id,keputusan,created_at').order('id', { ascending: true }), SB.from('mk_catatan').select('isi').eq('permintaan_id', p.id)]);
    const ob = o.data || [], resp = new Map(), kep = new Map(); (r.data || []).forEach((x) => resp.set(x.objek_id, x)); (k.data || []).forEach((x) => kep.set(x.objek_id, x));
    const d = dialog(p.judul);
    const unit = new Map(); ob.forEach((x) => unit.set(x.kode_satker, (unit.get(x.kode_satker) || 0) + 1));
    const t = tabel(['Satker', 'Objek', 'Jawaban terakhir', 'ETA', 'Status']);
    isiTabel(t.tb, ob.map((x) => { const a = resp.get(x.id), kp = kep.get(x.id); return [`${x.kode_satker} ${NAMA.get(x.kode_satker) || ''}`, x.kunci.split('|').slice(1).join(' · ') || x.kunci, a ? a.jawaban : 'Belum dijawab', a && a.eta ? tglD(a.eta) + (a.eta < hariIni() ? ' · ETA terlewat' : '') : '–', kp && a && kp.respons_id === a.id ? { diterima: 'Selesai', dikembalikan: 'Dikembalikan', ditunda: 'Ditunda', dilanjutkan: 'Diminta konfirmasi lanjutan' }[kp.keputusan] : a ? 'Terkirim' : 'Aktif']; }), 'Belum ada objek.', 5);
    const catatan = (c.data && c.data[0] && c.data[0].isi) ? [el('h3', '', 'Catatan internal'), el('p', 'kd-ket', c.data[0].isi)] : [];
    const aksi = el('div', 'mi-dialog-aksi'); aksi.append(tombol('Tutup', 'mi-btn2', () => d.close()));
    d.append(el('p', 'kd-ket', `${p.asal}${p.nomor ? ' · ' + p.nomor : ''} · tenggat ${tglD(p.tenggat)} · ${fmt(ob.length)} objek dari ${fmt(unit.size)} satker`), ...catatan, t.w, aksi);
    d.showModal ? d.showModal() : d.setAttribute('open', '');
  };

  const unduhHasil = async (p) => {
    const [o, r, k] = await Promise.all([SB.from('mk_objek').select('id,kode_satker,kunci,rincian,arahan_objek').eq('permintaan_id', p.id), SB.from('mk_respons').select('id,objek_id,jawaban,nominal,tanggal,eta,penjelasan,bukti_ket,created_at'), SB.from('mk_keputusan').select('objek_id,keputusan,catatan,created_at')]);
    const akhir = (arr, id) => (arr || []).filter((x) => x.objek_id === id).sort((a, b) => String(a.created_at).localeCompare(String(b.created_at))).slice(-1)[0];
    const STRUKTUR = ['baris_sumber', 'konflik_arahan', 'total', 'total_berbeda', 'jumlah_baris'];
    const kol = [...new Set((o.data || []).flatMap((x) => Object.keys(x.rincian || {})))].filter((c) => !STRUKTUR.includes(c));
    const baris = [['Aklapedia: Monitoring Khusus'], ['Permintaan', p.judul], ['Asal', p.asal + (p.nomor ? ' · ' + p.nomor : '')], [], ['Kode satker', 'Nama satker', ...kol, 'Total nilai', 'Arahan', 'Jawaban', 'Nominal', 'Tanggal', 'Estimasi selesai', 'Penjelasan', 'Bukti', 'Dijawab', 'Keputusan', 'Catatan penelaah']];
    (o.data || []).forEach((x) => { const a = akhir(r.data, x.id) || {}, d = akhir(k.data, x.id) || {}; baris.push([x.kode_satker, NAMA.get(x.kode_satker) || '', ...kol.map((c) => (x.rincian || {})[c] || ''), (x.rincian || {}).total == null ? '' : Number(x.rincian.total), x.arahan_objek || '', a.jawaban || '', a.nominal == null ? '' : Number(a.nominal), a.tanggal || '', a.eta || '', a.penjelasan || '', a.bukti_ket || '', a.created_at ? tgl(a.created_at) : '', d.keputusan || '', d.catatan || '']); });
    window.miUnduh(`Monitoring Khusus ${p.judul}.xlsx`, window.miXlsx([{ nama: 'Hasil', baris, beku: 5 }]));
  };

  /* IV-014: wizard empat langkah. Draf tersimpan di server setiap pindah langkah, jadi Kembali dan muat ulang tidak membuang isi. */
  const bukaWizard = async (p0, mulai = 1) => {
    let p = p0 ? { ...p0 } : null;
    const st = {
      langkah: mulai,
      info: { judul: p ? p.judul : '', asal: p ? p.asal : 'Rocan', nomor: p ? p.nomor || '' : '', tanggal: p ? p.tanggal || '' : '', referensi: p ? p.referensi || '' : '', tenggat: p ? p.tenggat || '' : '', arahan: p ? p.arahan || '' : '', catatan: '' },
      mode: p ? modeDari(p) : 'verifikasi', opsi: p ? opsiDari(p).map((x) => ({ ...x, aturan: { ...x.aturan } })) : opsiAwal()
    };
    if (p) { const c = await SB.from('mk_catatan').select('isi').eq('permintaan_id', p.id); st.info.catatan = (c.data && c.data[0] && c.data[0].isi) || ''; }
    const panel = el('div', 'kh-wizard'); panel.id = 'kh-wizard';
    const langkahNav = el('ol', 'kh-langkah'); langkahNav.setAttribute('aria-label', 'Langkah pembuatan permintaan');
    const isi = el('div', 'kh-wizard-isi'), pesan = el('p', 'mi-msg'); pesan.setAttribute('role', 'status');
    const bKembali = tombol('Kembali'), bDraf = tombol('Simpan Draf'), bLanjut = tombol('Lanjut', 'mi-btn-utama'), bTutup = tombol('Tutup ke daftar');
    const aksi = el('div', 'kd-aksi kh-wizard-aksi'); aksi.append(bTutup, bKembali, bDraf, bLanjut);
    panel.append(el('h2', '', p ? 'Edit permintaan' : 'Buat permintaan'), langkahNav, isi, pesan, aksi);
    kMk.replaceChildren(panel);
    const NAMA_L = ['Informasi', 'Aturan jawaban', 'Sasaran', 'Pratinjau'];
    const galatDi = (node, t) => { node.setAttribute('aria-invalid', 'true'); const g = el('span', 'ak-galat-medan', t); node.closest('label')?.append(g); node.focus(); };
    const simpanDraf = async () => {
      const i = st.info;
      if (i.judul.trim().length < 3) return 'Isi judul permintaan (minimal 3 karakter).';
      if (['mandiri', 'verifikasi'].includes(st.mode)) {
        if (!st.opsi.length) return 'Isi minimal satu pilihan jawaban.';
        const lbl = st.opsi.map((o) => o.label.trim().replace(/\s+/g, ' ').toLowerCase());
        if (lbl.some((x) => !x)) return 'Ada pilihan jawaban kosong.';
        if (new Set(lbl).size !== lbl.length) return 'Ada pilihan jawaban ganda (setelah dirapikan dan disamakan huruf besar kecilnya).';
      }
      const opsi = ['mandiri', 'verifikasi'].includes(st.mode) ? st.opsi.map((o) => ({ id: o.id, label: o.label.trim().replace(/\s+/g, ' '), aturan: o.aturan, verifikasi: st.mode === 'verifikasi' ? !!o.verifikasi : false, outstanding: !!o.outstanding })) : [{ id: 'info', label: 'Dibaca', aturan: {}, verifikasi: false, outstanding: false }];
      const baris = { judul: i.judul.trim(), asal: i.asal, nomor: i.nomor.trim() || null, tanggal: i.tanggal || null, referensi: i.referensi.trim() || null, tenggat: i.tenggat || null, arahan: i.arahan.trim() || null, mode: st.mode, opsi, draf: { langkah: st.langkah } };
      if (!p) {
        const { data, error } = await SB.from('mk_permintaan').insert(baris).select('id,judul,asal,nomor,tanggal,referensi,arahan,tenggat,status,opsi_jawaban,perlu_bukti,perlu_nominal,perlu_tanggal,perlu_verifikasi,hitung_aktif,jenis,mode,opsi,draf').single();
        if (error || !data) return salah(error); p = data;
      } else {
        const { data, error } = await SB.from('mk_permintaan').update(baris).eq('id', p.id).select('id,judul,asal,nomor,tanggal,referensi,arahan,tenggat,status,opsi_jawaban,perlu_bukti,perlu_nominal,perlu_tanggal,perlu_verifikasi,hitung_aktif,jenis,mode,opsi,draf').single();
        if (error) return salah(error); p = data || p;
      }
      { const isiC = i.catatan.trim() || null; const u = await SB.from('mk_catatan').update({ isi: isiC }).eq('permintaan_id', p.id).select('permintaan_id'); if (!u.error && !(u.data || []).length && isiC) await SB.from('mk_catatan').insert({ permintaan_id: p.id, isi: isiC }); }
      return null;
    };
    const gambarLangkah = async () => {
      langkahNav.replaceChildren(...NAMA_L.map((n, x) => { const li = el('li', x + 1 === st.langkah ? 'aktif' : x + 1 < st.langkah ? 'selesai' : '', `${x + 1}. ${n}`); if (x + 1 === st.langkah) li.setAttribute('aria-current', 'step'); return li; }));
      bKembali.disabled = st.langkah === 1; bLanjut.hidden = st.langkah === 4; pesan.textContent = '';
      if (st.langkah === 1) langkah1(); else if (st.langkah === 2) langkah2(); else if (st.langkah === 3) await langkah3(); else await langkah4();
    };
    const langkah1 = () => {
      const i = st.info, f = (k, label, node, ket) => { node.value = i[k] || ''; node.addEventListener('input', () => { i[k] = node.value; node.removeAttribute('aria-invalid'); }); node.addEventListener('change', () => { i[k] = node.value; }); return medan(label, node, ket); };
      const g = el('div', 'kh-kisi');
      g.append(f('judul', 'Judul permintaan', inp('text', { maxLength: 200, id: 'kh-judul' })), f('asal', 'Asal', pilih(['Rocan', 'Itjen', 'BPK', 'Unit lain', 'Internal'].map((x) => [x, x]))), f('nomor', 'Nomor', inp('text', { maxLength: 120 })), f('tanggal', 'Tanggal', inp('date')),
        f('referensi', 'Referensi', inp('text', { maxLength: 300 })), f('tenggat', 'Tenggat', inp('date')), f('arahan', 'Arahan untuk satker', inp('textarea', { rows: 3, maxLength: 3000 })), f('catatan', 'Catatan internal', inp('textarea', { rows: 3, maxLength: 3000 }), 'Tidak terlihat satker dan tidak ikut unduhan mereka.'));
      isi.replaceChildren(g);
    };
    const langkah2 = () => {
      const fs = el('fieldset', 'kh-mode'); fs.append(el('legend', '', 'Aturan jawaban'));
      MODE.forEach(([v, l, ket]) => { const lb = el('label', 'ak-cek'), r = inp('radio', { name: 'kh-mode', value: v, checked: st.mode === v }); r.addEventListener('change', () => { st.mode = v; langkah2(); }); lb.append(r, el('span', '', l), el('small', 'kd-ket', ' ' + ket)); fs.append(lb); });
      const out = [fs];
      if (['mandiri', 'verifikasi'].includes(st.mode)) {
        // IV-015: satu baris per opsi, ID stabil, urut lewat tombol, hapus berikon.
        const daftar = el('ol', 'kh-opsi'); daftar.id = 'kh-opsi';
        const segar = () => daftar.replaceChildren(...st.opsi.map((o, ix) => {
          const li = el('li', 'kh-opsi-baris');
          const t = inp('text', { value: o.label, maxLength: 120 }); t.setAttribute('aria-label', `Teks pilihan ${ix + 1}`); t.addEventListener('input', () => { o.label = t.value; });
          const naik = AK.tombolIkon('atas', 'Naikkan', () => { if (ix > 0) { [st.opsi[ix - 1], st.opsi[ix]] = [st.opsi[ix], st.opsi[ix - 1]]; segar(); daftar.children[ix - 1]?.querySelector('input')?.focus(); } }, { objek: o.label });
          const turun = AK.tombolIkon('bawah', 'Turunkan', () => { if (ix < st.opsi.length - 1) { [st.opsi[ix + 1], st.opsi[ix]] = [st.opsi[ix], st.opsi[ix + 1]]; segar(); daftar.children[ix + 1]?.querySelector('input')?.focus(); } }, { objek: o.label });
          const hapus = AK.tombolIkon('hapus', 'Hapus pilihan', () => { if (st.opsi.length === 1) return; if (p && p.status !== 'draf' && !confirm('Pilihan ini mungkin sudah punya aturan. Hapus?')) return; st.opsi.splice(ix, 1); segar(); }, { objek: o.label, danger: true });
          naik.disabled = ix === 0; turun.disabled = ix === st.opsi.length - 1;
          // IV-016: aturan isian per opsi dan dua keputusan independen.
          const atur = el('div', 'kh-opsi-atur');
          ISIAN.forEach(([k, l]) => { const s = pilih([['wajib', 'Wajib'], ['opsional', 'Opsional'], ['sembunyi', 'Tersembunyi']], o.aturan[k] || 'opsional'); s.setAttribute('aria-label', `${l} untuk ${o.label}`); s.addEventListener('change', () => { o.aturan[k] = s.value; }); atur.append(medan(l, s)); });
          const cv = inp('checkbox', { checked: !!o.verifikasi, disabled: st.mode !== 'verifikasi' }); cv.addEventListener('change', () => { o.verifikasi = cv.checked; });
          const co = inp('checkbox', { checked: !!o.outstanding }); co.addEventListener('change', () => { o.outstanding = co.checked; });
          const l1 = el('label', 'ak-cek'); l1.append(cv, el('span', '', 'Perlu verifikasi')); const l2 = el('label', 'ak-cek'); l2.append(co, el('span', '', 'Masuk Outstanding Issue'));
          atur.append(l1, l2);
          const atas = el('div', 'kh-opsi-atas'); atas.append(el('span', 'kh-pegangan', '⋮⋮'), t, naik, turun, hapus);
          li.append(atas, atur); return li;
        }));
        segar();
        const bTambah = tombol('+ Tambah pilihan', 'mi-btn2', () => { st.opsi.push({ id: idBaru(), label: '', aturan: { penjelasan: 'wajib', bukti: 'opsional', nominal: 'sembunyi', tanggal: 'sembunyi', eta: 'sembunyi' }, verifikasi: st.mode === 'verifikasi', outstanding: true }); segar(); daftar.lastChild?.querySelector('input')?.focus(); });
        out.push(el('h3', '', 'Pilihan jawaban'), daftar, bTambah, el('p', 'kd-ket', '"Dalam Proses" tidak masuk antrean verifikasi, tetap aktif dan boleh diperbarui. Estimasi selesai (ETA) berbeda dari tenggat resmi.'));
      } else out.push(el('p', 'kd-ket', st.mode === 'informasi' ? 'Informasi tidak menciptakan permintaan jawaban satker.' : 'Internal tidak terlihat satker: tanpa objek, catatan, hitungan atau pesan untuk satker.'));
      isi.replaceChildren(...out);
    };
    const langkah3 = async () => {
      if (!p) { isi.replaceChildren(el('p', 'kd-ket', 'Simpan draf dulu.')); return; }
      const { data: ob } = await SB.from('mk_objek').select('id,kode_satker,kunci,rincian').eq('permintaan_id', p.id);
      const ada = ob || [];
      const ring = el('p', 'kd-ket', `${fmt(ada.length)} objek tersimpan dari ${fmt(new Set(ada.map((x) => x.kode_satker)).size)} satker.`);
      const bTemplat = tombol('Unduh templat Excel', 'mi-btn2', () => window.miUnduh('Templat sasaran Monitoring Khusus.xlsx', window.miXlsx([{ nama: 'Sasaran', baris: [['Kode satker', 'Identitas objek', 'Nilai', 'Arahan per objek', 'Uraian'], ['012345', 'Contoh dokumen 1', 1000000, '', '']], beku: 1 }])));
      const fi = inp('file', { accept: '.xlsx,.csv,.tsv,.txt' }); fi.id = 'kh-sasaran-berkas';
      const hasil = el('div', 'kh-impor-hasil');
      const bacaBaris = async (f) => {
        if (/\.xlsx$/i.test(f.name) && window.AK_CETAKAN) { const b = await window.AK_CETAKAN.bacaBerkas(f.name, await f.arrayBuffer()); return (b.sheets && b.sheets[0] && b.sheets[0].rows) || []; }
        return uraiCsv(await f.text());
      };
      fi.addEventListener('change', async () => {
        const f = fi.files && fi.files[0]; if (!f) return;
        let baris = []; try { baris = await bacaBaris(f); } catch (e) { hasil.replaceChildren(el('p', 'mi-msg mi-gagal', 'Berkas tidak dapat dibaca: ' + salah(e))); return; }
        const hdr = (baris[0] || []).map((x) => String(x || '').toLowerCase());
        const ix = (re, d) => { const i = hdr.findIndex((x) => re.test(x)); return i >= 0 ? i : d; };
        const o = kelompok(baris, { judul: 1, kode: ix(/kode|satker/, 0), kunci: [ix(/identitas|objek|dokumen/, 1)], nilai: ix(/nilai|nominal/, -1), arah: ix(/arahan/, -1), mode: 'baris' });
        const ganda = o.list.filter((x) => ada.some((a) => a.kunci === x.kunci));
        const tD = tabel(['Baris', 'Nilai', 'Alasan ditolak']); isiTabel(tD.tb, o.ditahan.map((x) => [String(x.no), x.nilai || 'kosong', x.alasan]), 'Tidak ada baris ditolak.', 3);
        const bSimpan = tombol(`Simpan ${fmt(o.list.length - ganda.length)} objek`, 'mi-btn-utama');
        bSimpan.disabled = o.list.length - ganda.length <= 0;
        bSimpan.addEventListener('click', async () => {
          bSimpan.disabled = true;
          const baru = o.list.filter((x) => !ada.some((a) => a.kunci === x.kunci));
          for (let i = 0; i < baru.length; i += 300) { const { error } = await SB.from('mk_objek').insert(baru.slice(i, i + 300).map((x) => ({ permintaan_id: p.id, ...x }))); if (error) { pesan.textContent = salah(error); bSimpan.disabled = false; return; } }
          pesan.textContent = `${fmt(baru.length)} objek tersimpan. Belum ada tugas pada satker sampai terbit.`; langkah3();
        });
        hasil.replaceChildren(el('p', 'kd-ket', `${fmt(o.list.length)} objek dari ${fmt(new Set(o.list.map((x) => x.kode_satker)).size)} satker · ${fmt(o.ditahan.length)} baris ditolak · ${fmt(o.salinan)} salinan persis · ${fmt(ganda.length)} sudah ada (duplikat)`), ...(o.ditahan.length ? [el('h4', '', 'Baris ditolak'), tD.w] : []), bSimpan);
      });
      isi.replaceChildren(el('h3', '', 'Sasaran'), ring, bTemplat, medan('Impor banyak objek (XLSX, CSV, TSV)', fi, 'Kode satker 6 digit dibaca sebagai teks. Unit tidak dikenal, duplikat dan nilai tidak terbaca ditolak dengan nomor barisnya.'), hasil);
    };
    const langkah4 = async () => {
      const ob = p ? ((await SB.from('mk_objek').select('kode_satker').eq('permintaan_id', p.id)).data || []) : [];
      const pr = el('div', 'kh-pratinjau mi-card'); pr.append(el('h3', '', 'Pratinjau sebagai satker'), el('b', '', st.info.judul), el('p', 'kd-ket', `${st.info.asal}${st.info.nomor ? ' ' + st.info.nomor : ''}${st.info.tenggat ? ' · tenggat ' + tglD(st.info.tenggat) : ''}`));
      if (st.info.arahan) pr.append(el('p', '', st.info.arahan));
      if (st.mode === 'internal') pr.replaceChildren(el('h3', '', 'Pratinjau'), el('p', 'kd-ket', 'Internal: satker tidak melihat apa pun.'));
      else if (st.mode === 'informasi') pr.append(el('p', 'kd-ket', 'Informasi, tidak perlu dijawab.'));
      else pr.append(formSatker({ opsi: st.opsi, pratinjau: true }));
      const tombolTerbit = tombol('Terbitkan', 'mi-btn-utama'); tombolTerbit.id = 'kh-terbitkan';
      const token = (p && p.id ? 'mk' + p.id + '-' : '') + idBaru();
      tombolTerbit.addEventListener('click', async () => {
        const g = await simpanDraf(); if (g) { pesan.textContent = g; return; }
        if (st.mode !== 'internal' && !ob.length) { pesan.textContent = 'Impor sasaran dulu sebelum terbit.'; return; }
        if (!confirm(`Terbitkan "${st.info.judul}" ke ${new Set(ob.map((x) => x.kode_satker)).size} satker?`)) return;
        tombolTerbit.disabled = true;
        const { error } = await SB.rpc('terbitkan_mk', { p_id: p.id, p_token: token });
        tombolTerbit.disabled = false;
        if (error) { pesan.textContent = salah(error); return; }
        await muatMk(); const pm = document.getElementById('kh-pesan'); if (pm) pm.textContent = 'Permintaan terbit.';
      });
      isi.replaceChildren(pr, el('p', 'kd-ket', `Sasaran: ${fmt(ob.length)} objek dari ${fmt(new Set(ob.map((x) => x.kode_satker)).size)} satker.`), tombolTerbit);
    };
    bTutup.addEventListener('click', () => muatMk());
    bDraf.addEventListener('click', async () => { const g = await simpanDraf(); pesan.textContent = g || 'Draf tersimpan.'; if (g && st.langkah === 1) { const j = document.getElementById('kh-judul'); if (j) galatDi(j, g); } });
    bKembali.addEventListener('click', async () => { if (st.langkah > 1) { st.langkah--; await gambarLangkah(); } });
    bLanjut.addEventListener('click', async () => { const g = await simpanDraf(); if (g) { pesan.textContent = g; if (st.langkah === 1) { const j = document.getElementById('kh-judul'); if (j) galatDi(j, g); } return; } st.langkah = Math.min(4, st.langkah + 1); await gambarLangkah(); });
    await gambarLangkah();
  };

  /* Form jawaban satker yang sama dipakai untuk pratinjau (IV-016: urutan dan aturan sama dengan validasi server). */
  const formSatker = ({ opsi, pratinjau }) => {
    const f = el('div', 'kh-form');
    const sJ = pilih([['', 'Pilih jawaban'], ...opsi.map((o) => [o.id, o.label])]);
    const isian = el('div');
    const bangun = () => {
      const o = opsi.find((x) => x.id === sJ.value); isian.replaceChildren();
      if (!o) return;
      ISIAN.forEach(([k, l]) => { const a = (o.aturan || {})[k] || 'opsional'; if (a === 'sembunyi') return; const n = k === 'penjelasan' ? inp('textarea', { rows: 2 }) : k === 'nominal' ? inp('number', { step: 'any' }) : k === 'bukti' ? inp('text', { placeholder: 'Nomor dan tanggal dokumen bukti' }) : inp('date'); n.disabled = !!pratinjau; isian.append(medan(l + (a === 'wajib' ? ' (wajib)' : ' (opsional)'), n)); });
      if (o.verifikasi) isian.append(el('p', 'kd-ket', 'Jawaban ini diperiksa penelaah sebelum selesai.'));
    };
    sJ.addEventListener('change', bangun);
    f.append(medan('Jawaban', sJ), isian); return f;
  };
  window.AK_KHUSUS.formSatker = formSatker;

  /* ======================= UYBDT Gantung ======================= */
  const uy = { indikasi: [], periksa: [], harian: null, saring: '', ambang: 3, param: [], saldo: [] };
  const STATUS_AKTIF = ['baru', 'diperiksa', 'ditunda'];
  const HASIL = [['saldo_masih_ada', 'Saldo masih ada'], ['ada_lawan', 'Ada transaksi lawan (kandidat)'], ['tidak_terbaca', 'Buku besar tidak terbaca'], ['tanpa_transaksi', 'Bulan tanpa transaksi'], ['ambigu', 'Kasus ambigu'], ['lainnya', 'Lainnya']];
  const STATUS = [['diperiksa', 'Diperiksa'], ['ditunda', 'Ditunda'], ['wajar', 'Wajar'], ['diteruskan', 'Teruskan ke satker'], ['selesai', 'Selesai']];
  const ambangBerlaku = () => { const h = hariIni(), x = uy.param.filter((p) => p.berlaku_mulai <= h).sort((a, b) => b.berlaku_mulai.localeCompare(a.berlaku_mulai) || b.id - a.id)[0]; return x ? x.ambang : 3; };
  const muatUy = async () => {
    const [a, p, h, pr] = await Promise.all([
      SB.from('uybdt_indikasi').select('id,kode_satker,tahun,bulan,nominal,asal,referensi,status,created_at,sumber_berkas,deteksi,halaman').order('kode_satker', { ascending: true }),
      SB.from('uybdt_periksa').select('id,indikasi_id,hasil,status_baru,created_at,bukti,catatan').order('id', { ascending: false }).limit(3000),
      SB.rpc('daftar_harian_uybdt'),
      SB.from('uybdt_parameter').select('id,ambang,berlaku_mulai,alasan,created_at').order('id', { ascending: false })
    ]);
    if (a.error) { kUy.replaceChildren(el('h2', '', 'UYBDT Gantung'), el('p', 'mi-msg mi-gagal', 'UYBDT gagal dimuat.'), tombol('Coba lagi', 'mi-btn2', muatUy)); return; }
    uy.indikasi = a.data || []; uy.periksa = p.data || []; uy.harian = h.error ? null : h.data; uy.param = pr.error ? [] : pr.data || []; uy.ambang = ambangBerlaku();
    gambarUy(); gambarParam();
  };
  const gambarUy = () => {
    const aktif = uy.indikasi.filter((x) => STATUS_AKTIF.includes(x.status));
    const satkerAktif = new Set(aktif.map((x) => x.kode_satker));
    /* V-016: tanpa target harian. Sudah/belum diperiksa dihitung dari pemeriksaan atas indikasi aktif. */
    const kodeInd = new Map(uy.indikasi.map((x) => [x.id, x.kode_satker]));
    const sudah = new Set(uy.periksa.map((x) => kodeInd.get(x.indikasi_id)).filter((k) => k && satkerAktif.has(k)));
    const belum = [...satkerAktif].filter((k) => !sudah.has(k));
    const selesai = new Set(uy.indikasi.filter((x) => x.status === 'selesai' || x.status === 'wajar').map((x) => x.kode_satker)); satkerAktif.forEach((k) => selesai.delete(k));
    // IV-017: empat kartu dengan hitungan satker unik dan periode masing-masing; kartu menyaring daftar.
    const kartu = (id, judul, angka, ket) => { const b = el('button', 'kh-kartu' + (uy.saring === id ? ' aktif' : '')); b.type = 'button'; b.setAttribute('aria-pressed', String(uy.saring === id)); b.append(el('b', '', angka), el('span', '', judul), el('small', 'kd-ket', ket)); b.addEventListener('click', () => { uy.saring = uy.saring === id ? '' : id; gambarUy(); }); return b; };
    const deret = el('div', 'kh-kartu-deret');
    deret.append(kartu('aktif', 'Satker Terindikasi', fmt(satkerAktif.size), 'Indikasi aktif saat ini, semua sumber'),
      kartu('sudah', 'Sudah Diperiksa', fmt(sudah.size), 'Satker terindikasi yang sudah punya catatan pemeriksaan'),
      kartu('belum', 'Belum Diperiksa', fmt(belum.length), 'Satker terindikasi tanpa catatan pemeriksaan'),
      kartu('selesai', 'Selesai', fmt(selesai.size), 'Seluruh indikasi satker sudah ditutup'));
    const alat = el('div', 'kd-aksi'); alat.append(tombol('Impor rincian 218111', 'mi-btn-utama', bukaImporUy), tombol('Deteksi Indikasi', 'mi-btn2', bukaDeteksi), tombol('Riwayat', 'mi-btn2', bukaRiwayatUy));
    const per = new Map(); uy.indikasi.forEach((x) => { if (!per.has(x.kode_satker)) per.set(x.kode_satker, []); per.get(x.kode_satker).push(x); });
    const akhirPer = new Map(); uy.periksa.forEach((x) => { if (!akhirPer.has(x.indikasi_id)) akhirPer.set(x.indikasi_id, x); });
    let kode = [...per.keys()];
    if (uy.saring === 'aktif' || !uy.saring) kode = kode.filter((k) => satkerAktif.has(k));
    if (uy.saring === 'sudah') kode = kode.filter((k) => sudah.has(k));
    if (uy.saring === 'belum') kode = kode.filter((k) => belum.includes(k));
    if (uy.saring === 'selesai') kode = kode.filter((k) => selesai.has(k));
    const t = tabel(['Kode', 'Nama satker', 'Indikasi', 'Bulan dan nominal', 'Pemeriksaan terakhir', 'Status', 'Sumber', 'Aksi']);
    const terakhir = (list) => list.map((i) => akhirPer.get(i.id)).filter(Boolean).sort((x, y) => String(y.created_at).localeCompare(String(x.created_at)))[0];
    kode.sort((x, y) => String((terakhir(per.get(x)) || {}).created_at || '').localeCompare(String((terakhir(per.get(y)) || {}).created_at || '')));
    isiTabel(t.tb, kode.map((k) => {
      const list = per.get(k), ak = list.filter((i) => STATUS_AKTIF.includes(i.status)), tk = terakhir(list);
      const salin = tombol(k, 'mi-konsul', async () => { try { await navigator.clipboard.writeText(k); salin.textContent = 'Tersalin'; setTimeout(() => { salin.textContent = k; }, 1500); } catch (e) { /* papan klip tidak tersedia */ } }); salin.setAttribute('aria-label', `Salin kode ${k}`);
      const tambahan = null;
      const nm = el('span'); nm.append(NAMA.get(k) || ''); if (tambahan) nm.append(' ', tambahan);
      return [salin, nm, fmt((ak.length ? ak : list).length), (ak.length ? ak : list).map((i) => `${BLN[i.bulan - 1]} ${i.tahun}: ${fmt(i.nominal)}`).join('; '), tk ? tgl(tk.created_at) : 'Belum', ak.length ? (ak.some((i) => i.status === 'ditunda') ? 'Ditunda' : ak.some((i) => i.status === 'diperiksa') ? 'Diperiksa' : 'Baru') : (list.some((i) => i.status === 'diteruskan') ? 'Diteruskan' : 'Selesai'),
        [...new Set(list.map((i) => i.asal))].join(', '), tombol('Catat pemeriksaan', 'mi-btn2', () => catat(k, ak.length ? ak : list))];
    }), uy.saring ? 'Tidak ada satker pada kartu ini.' : 'Tidak ada satker yang perlu diperiksa.', 8);
    kUy.replaceChildren(el('h2', '', 'UYBDT Gantung'), el('p', 'kd-ket', 'Kandidat → pemeriksaan internal → teruskan atau selesaikan. Satker tidak melihat kandidat internal dan tidak otomatis mendapat temuan dari saldo.'), deret, alat, el('h3', '', 'Daftar kerja'), t.w);
  };
  const catat = (kode, list) => {
    const d = dialog(`Pemeriksaan UYBDT ${kode}`);
    const sInd = pilih(list.map((i) => [String(i.id), `${BLN[i.bulan - 1]} ${i.tahun} · ${fmt(i.nominal)} · ${i.asal}${i.referensi ? ' · ' + i.referensi : ''}`]));
    const sHasil = pilih(HASIL), sSt = pilih(STATUS), iBukti = inp('text', { maxLength: 500, placeholder: 'BB 218111 Juli, hlm. 3, ref BAST 12/2026' }), iCat = inp('textarea', { maxLength: 2000, rows: 2 });
    const pm = el('p', 'mi-dialog-pesan'), simpan = tombol('Simpan', 'mi-btn-utama'), tutup = tombol('Batal', 'mi-btn2', () => d.close());
    simpan.addEventListener('click', async () => {
      simpan.disabled = true;
      const { error } = await SB.from('uybdt_periksa').insert({ indikasi_id: +sInd.value, hasil: sHasil.value, bukti: iBukti.value.trim() || null, status_baru: sSt.value, catatan: iCat.value.trim() || null });
      simpan.disabled = false; if (error) { pm.textContent = salah(error); return; }
      d.close(); muatUy();
    });
    const aksi = el('div', 'mi-dialog-aksi'); aksi.append(tutup, simpan);
    d.append(medan('Indikasi', sInd), medan('Hasil pemeriksaan', sHasil), medan('Bukti rujukan', iBukti), medan('Status sesudah pemeriksaan', sSt), medan('Catatan', iCat), pm, aksi);
    d.showModal ? d.showModal() : d.setAttribute('open', '');
  };
  const bukaRiwayatUy = () => {
    const d = dialog('Riwayat pemeriksaan UYBDT'), ind = new Map(uy.indikasi.map((x) => [x.id, x]));
    const t = tabel(['Waktu', 'Satker', 'Indikasi', 'Hasil', 'Status', 'Bukti']);
    isiTabel(t.tb, uy.periksa.slice(0, 300).map((p) => { const i = ind.get(p.indikasi_id) || {}; return [tgl(p.created_at), `${i.kode_satker || ''} ${NAMA.get(i.kode_satker) || ''}`, i.bulan ? `${BLN[i.bulan - 1]} ${i.tahun} · ${fmt(i.nominal)}` : '', (HASIL.find((h) => h[0] === p.hasil) || [, p.hasil])[1], (STATUS.find((s) => s[0] === p.status_baru) || [, p.status_baru])[1], p.bukti || '']; }), 'Belum ada pemeriksaan.', 6);
    const aksi = el('div', 'mi-dialog-aksi'); aksi.append(tombol('Tutup', 'mi-btn2', () => d.close())); d.append(t.w, aksi); d.showModal ? d.showModal() : d.setAttribute('open', '');
  };

  /* IV-018: tiga sumber. PDF buku besar: belum ada contoh resmi, jadi berkas diterima sebagai perlu diperiksa tanpa format karangan. */
  const bukaImporUy = () => {
    const d = dialog('Impor rincian 218111');
    /* V-011: sumber tunggal rincian 218111 MyIntress; opsi Rocan dihapus untuk impor baru (arsip lama tetap terbaca). */
    const sSumber = { value: 'saldo', addEventListener() {} };
    const fi = inp('file', { multiple: true, accept: '.xlsx,.csv,.tsv,.txt,.pdf' }); fi.id = 'kh-uy-impor-berkas';
    const zona = el('div', 'ak-zona'); zona.append(el('b', '', 'Seret berkas ke sini atau pilih berkas'), fi);
    ['dragover', 'dragenter'].forEach((e) => zona.addEventListener(e, (ev) => { ev.preventDefault(); zona.classList.add('kd-seret'); }));
    zona.addEventListener('dragleave', () => zona.classList.remove('kd-seret'));
    const hasil = el('div'), pm = el('p', 'mi-dialog-pesan'); let calon = [], hasilSaldo = [];
    const baca = async (files) => {
      calon = []; hasilSaldo = []; const ringkas = [], ditolak = [];
      for (const f of files) {
        if (/\.pdf$/i.test(f.name)) { ditolak.push([f.name, 'PDF buku besar perlu diperiksa manual: format baku belum tersedia, jadi angka tidak dibaca otomatis dan tidak dianggap nihil.']); continue; }
        let rows = [];
        try { rows = /\.xlsx$/i.test(f.name) && window.AK_CETAKAN ? (((await window.AK_CETAKAN.bacaBerkas(f.name, await f.arrayBuffer())).sheets || [])[0] || {}).rows || [] : uraiCsv(await f.text()); } catch (e) { ditolak.push([f.name, 'Tidak dapat dibaca: ' + salah(e)]); continue; }
        const hdr = (rows[0] || []).map((x) => String(x || '').toLowerCase()), ada = hdr.some((x) => /kode|satker/.test(x)), mulai = ada ? 1 : 0;
        const ix = (re, dflt) => { const i = hdr.findIndex((x) => re.test(x)); return i >= 0 ? i : dflt; };
        if (sSumber.value === 'saldo') {
          // Saldo bulanan: kolom kode, tahun, bulan, saldo; atau kolom Januari..Desember.
          const kolBln = BLN.map((b, i) => hdr.findIndex((x) => x.startsWith(['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember'][i]))).filter((x) => x >= 0);
          const iK = ix(/kode|satker/, 0), iT = ix(/tahun/, -1), iB = ix(/^bulan/, -1), iS = ix(/saldo|nilai|nominal/, 3), tahunDef = new Date().getFullYear();
          rows.slice(mulai).forEach((r, n) => {
            const k = String(r[iK] || '').trim(); if (!/^\d{6}$/.test(k)) { ditolak.push([`${f.name} baris ${n + mulai + 1}`, `Kode "${k}" bukan 6 digit`]); return; }
            if (kolBln.length === 12) kolBln.forEach((c, b) => { const v = angkaId(r[c]); if (v != null) hasilSaldo.push({ kode_satker: k, tahun: iT >= 0 ? +r[iT] : tahunDef, bulan: b + 1, saldo: v, sumber: `${f.name} baris ${n + mulai + 1}` }); });
            else hasilSaldo.push({ kode_satker: k, tahun: +r[iT] || tahunDef, bulan: +r[iB], saldo: angkaId(r[iS]), sumber: `${f.name} baris ${n + mulai + 1}` });
          });
        } else {
          const iK = ix(/kode|satker/, 0), iT = ix(/tahun/, 1), iB = ix(/bulan/, 2), iN = ix(/nominal|nilai|saldo/, 3), iR = ix(/ref|bast|keterangan/, 4);
          const lihat = new Set();
          rows.slice(mulai).forEach((r, n) => {
            const x = { kode_satker: String(r[iK] || '').replace(/\D/g, ''), tahun: +r[iT], bulan: +r[iB], nominal: angkaId(r[iN]), referensi: String(r[iR] || '').trim().slice(0, 300) || null, sumber_berkas: f.name.slice(0, 200) };
            const no = `${f.name} baris ${n + mulai + 1}`;
            if (!/^\d{6}$/.test(x.kode_satker) || !SATKER.has(x.kode_satker)) { ditolak.push([no, 'Unit tidak dikenal']); return; }
            if (!(x.bulan >= 1 && x.bulan <= 12) || !(x.tahun >= 2000)) { ditolak.push([no, 'Bulan atau tahun tidak sah']); return; }
            if (x.nominal == null || x.nominal === 0) { ditolak.push([no, 'Nominal nol atau kosong']); return; }
            const key = [x.kode_satker, x.tahun, x.bulan, x.nominal].join('|'); if (lihat.has(key)) { ditolak.push([no, 'Duplikat']); return; } lihat.add(key);
            calon.push(x);
          });
        }
        ringkas.push(f.name);
      }
      if (sSumber.value === 'saldo') { uy.saldo = hasilSaldo; calon = deteksiUybdt(hasilSaldo, uy.ambang).map((x) => ({ kode_satker: x.kode_satker, tahun: x.tahun, bulan: x.bulan_cocok[x.bulan_cocok.length - 1], nominal: x.nominal, referensi: null, sumber_berkas: (ringkas[0] || 'saldo').slice(0, 200), deteksi: { bulan_cocok: x.bulan_cocok, beruntun: x.beruntun, ambang: x.ambang } })); }
      const tP = tabel(['Satker', 'Tahun', 'Bulan', 'Nominal bertanda', 'Referensi']); isiTabel(tP.tb, calon.slice(0, 200).map((x) => [`${x.kode_satker} ${NAMA.get(x.kode_satker) || ''}`, String(x.tahun), x.deteksi ? x.deteksi.bulan_cocok.map((b) => BLN[b - 1]).join(', ') : BLN[x.bulan - 1], fmt(x.nominal), x.referensi || '']), 'Tidak ada calon indikasi.', 5);
      const tT = tabel(['Berkas atau baris', 'Alasan']); isiTabel(tT.tb, ditolak.slice(0, 200).map((x) => x), 'Tidak ada yang ditolak.', 2);
      hasil.replaceChildren(el('p', 'kd-ket', `${fmt(calon.length)} calon indikasi${sSumber.value === 'saldo' ? ` (ambang ${uy.ambang} bulan berbeda, dari ${fmt(hasilSaldo.length)} saldo)` : ''} · ${fmt(ditolak.length)} ditolak atau perlu diperiksa.`), el('h3', '', 'Pratinjau'), tP.w, ...(ditolak.length ? [el('h3', '', 'Ditolak atau perlu diperiksa'), tT.w] : []));
      bSimpan.disabled = !calon.length;
    };
    fi.addEventListener('change', () => baca([...(fi.files || [])]));
    zona.addEventListener('drop', (ev) => { ev.preventDefault(); zona.classList.remove('kd-seret'); baca([...(ev.dataTransfer?.files || [])]); });
    sSumber.addEventListener('change', () => { if (fi.files && fi.files.length) baca([...fi.files]); });
    const bSimpan = tombol('Simpan ke daftar internal', 'mi-btn-utama'); bSimpan.disabled = true;
    /* V-011: buku besar baru ditawarkan setelah deteksi menemukan calon. */
    bSimpan.addEventListener('click', async () => {
      bSimpan.disabled = true; let baru = 0, lama = 0;
      const asal = { rocan: 'Rocan', saldo: 'MyIntress 218111' }[sSumber.value] || 'Internal';
      for (const x of calon) { const { error } = await SB.from('uybdt_indikasi').insert({ ...x, asal }); if (error) { if (/duplicate|unique/i.test(error.message || '')) lama++; else { pm.textContent = salah(error); bSimpan.disabled = false; return; } } else baru++; }
      d.close(); await muatUy();
      const info = el('p', 'mi-msg', `${fmt(baru)} indikasi baru masuk daftar internal; ${fmt(lama)} sudah ada dan tidak diulang. Tidak ada jurnal atau penyelesaian otomatis.`); kUy.insertBefore(info, kUy.children[2] || null);
    });
    const aksi = el('div', 'mi-dialog-aksi'); aksi.append(tombol('Batal', 'mi-btn2', () => d.close()), bSimpan);
    d.append(el('p', 'kd-ket', 'Satu berkas per bulan. Beberapa bulan bisa diunggah sekaligus.'), zona, hasil, pm, aksi); d.showModal ? d.showModal() : d.setAttribute('open', '');
  };

  /* IV-019: matriks deteksi Jan–Des per satker, tahun dan nilai bertanda. */
  const bukaDeteksi = () => {
    const d = dialog('Deteksi Indikasi 218111');
    const saldo = uy.saldo.length ? uy.saldo : [];
    const grup = new Map();
    const perBulan = new Map(); saldo.forEach((x) => { if (x.saldo == null || x.saldo === 0) return; perBulan.set(`${x.kode_satker}|${x.tahun}|${x.bulan}`, x); });
    perBulan.forEach((x) => { const k = `${x.kode_satker}|${x.tahun}|${x.saldo}`; if (!grup.has(k)) grup.set(k, new Map()); grup.get(k).set(x.bulan, x); });
    const t = tabel(['Satker', 'Tahun', 'Nilai', ...BLN, 'Bulan']); t.t.classList.add('kh-matriks');
    const detail = el('p', 'kd-ket'); detail.setAttribute('aria-live', 'polite');
    const rows = [...grup].map(([k, m]) => { const [kode, tahun, nilai] = k.split('|'); return { kode, tahun, nilai: +nilai, m }; }).sort((a, b) => b.m.size - a.m.size).slice(0, 300);
    isiTabel(t.tb, rows.map((r) => [`${r.kode} ${NAMA.get(r.kode) || ''}`, r.tahun, fmt(r.nilai), ...BLN.map((b, i) => { const x = r.m.get(i + 1); if (!x) return ''; const bt = el('button', 'kh-sel' + (r.m.size >= uy.ambang ? ' cocok' : ''), '●'); bt.type = 'button'; bt.setAttribute('aria-label', `${b} ${r.tahun}: ${fmt(x.saldo)}, sumber ${x.sumber || ''}`); bt.addEventListener('click', () => { detail.textContent = `${r.kode} · ${b} ${r.tahun} · ${fmt(x.saldo)} · sumber ${x.sumber || 'tidak tercatat'}`; }); return bt; }), r.m.size >= uy.ambang ? el('b', '', `${r.m.size} (kandidat)`) : String(r.m.size)]),
      'Belum ada rincian 218111 di sesi ini. Gunakan Impor rincian 218111.', 16);
    const rocan = uy.indikasi.filter((x) => x.asal === 'Rocan'), tR = tabel(['Satker', 'Bulan', 'Nominal', 'Referensi', 'Status']);
    isiTabel(tR.tb, rocan.slice(0, 200).map((x) => [`${x.kode_satker} ${NAMA.get(x.kode_satker) || ''}`, `${BLN[x.bulan - 1]} ${x.tahun}`, fmt(x.nominal), x.referensi || '', x.status]), 'Belum ada data Rocan.', 5);
    const aksi = el('div', 'mi-dialog-aksi'); aksi.append(tombol('Tutup', 'mi-btn2', () => d.close()));
    d.classList.add('kh-dlg-lebar');
    d.append(el('p', 'kd-ket', `Ambang berlaku: ${uy.ambang} bulan kalender berbeda (tidak harus berturut-turut). Nol dan kosong diabaikan; impor ulang bulan yang sama tidak menambah bulan. Perubahan tanda, tahun atau unit menjadi kelompok berbeda.`),
      el('p', 'kh-legenda', '● sel berisi saldo · ● tebal = memenuhi ambang'), t.w, detail, el('h3', '', 'Arsip Rocan (hanya baca)'), tR.w, aksi);
    d.showModal ? d.showModal() : d.setAttribute('open', '');
  };

  /* IV-019: ambang di Pengaturan Super Admin, berversi dengan tanggal berlaku dan alasan. */
  const gambarParam = () => {
    /* V-016: ringkasan ambang bulanan + dialog Ubah ambang; tidak ada target harian. */
    const urut = [...uy.param].sort((a, b) => String(a.berlaku_mulai).localeCompare(String(b.berlaku_mulai)) || a.id - b.id);
    const kini = uy.param.filter((p) => p.berlaku_mulai <= hariIni()).sort((a, b) => b.berlaku_mulai.localeCompare(a.berlaku_mulai) || b.id - a.id)[0];
    const t = tabel(['Ambang', 'Berlaku mulai', 'Alasan', 'Dicatat']);
    isiTabel(t.tb, [...urut].reverse().map((p) => [`${p.ambang} bulan`, tglD(p.berlaku_mulai), p === urut[0] && !p.alasan ? 'Nilai awal' : p.alasan || '', tgl(p.created_at)]), 'Belum ada perubahan. Nilai awal 3 bulan.', 4);
    const pm = el('p', 'mi-msg');
    const ubah = () => {
      const d = dialog('Ubah ambang');
      const iA = inp('number', { min: 1, max: 12, step: 1, value: uy.ambang }), iM = inp('date', { value: hariIni() }), iAl = inp('textarea', { maxLength: 300, rows: 2 }), pd = el('p', 'mi-dialog-pesan');
      const b = tombol('Simpan', 'mi-btn-utama', async () => {
        const n = +iA.value; if (!Number.isInteger(n) || n < 1 || n > 12) { pd.textContent = 'Ambang harus bilangan bulat 1–12.'; return; }
        if (iAl.value.trim().length < 5) { pd.textContent = 'Tuliskan alasan perubahan.'; return; }
        b.disabled = true;
        const { error } = await SB.from('uybdt_parameter').insert({ ambang: n, berlaku_mulai: iM.value || hariIni(), alasan: iAl.value.trim() });
        if (error) { pd.textContent = salah(error); b.disabled = false; return; }
        d.close(); pm.textContent = 'Ambang baru tersimpan. Deteksi lama dan arsip tidak ditimpa.'; muatUy();
      });
      const aksi = el('div', 'mi-dialog-aksi'); aksi.append(tombol('Batal', 'mi-btn2', () => d.close()), b);
      d.append(medan('Ambang (bulan kalender berbeda, 1–12)', iA), medan('Berlaku mulai', iM), medan('Alasan', iAl), pd, aksi); d.showModal ? d.showModal() : d.setAttribute('open', '');
    };
    const ring = el('div', 'kh-ambang-ringkas');
    ring.append(el('b', '', `${uy.ambang} bulan`), el('span', 'kd-ket', kini ? `Berlaku sejak ${tglD(kini.berlaku_mulai)}` : 'Nilai awal'));
    const aksi = el('div', 'kd-aksi'); aksi.append(tombol('Ubah ambang', 'mi-btn2', ubah));
    kParam.replaceChildren(el('h2', '', 'Pengaturan UYBDT'), el('p', 'kd-ket', 'Ambang deteksi saldo 218111: jumlah bulan kalender berbeda (tidak harus berturut-turut) sebelum satker ditandai.'), ring, aksi, pm, el('h3', '', 'Riwayat ambang'), t.w);
  };

  let dimuat = false;
  const mulai = () => { if (dimuat || document.getElementById('hal-kelola').hidden) return; dimuat = true; muatMk(); muatUy(); };
  window.dash && window.dash.onData(mulai);
  new MutationObserver(mulai).observe(document.getElementById('hal-kelola'), { attributes: true, attributeFilter: ['hidden'] });
})();
