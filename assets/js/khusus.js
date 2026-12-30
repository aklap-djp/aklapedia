/* Batch III tahap G: Monitoring Khusus (III-318–345) dan UYBDT Gantung (III-346–393).
   - Super Admin (Kelola Data): membuat permintaan, mengimpor objek per satker dari CSV/TSV, menerbitkan, menutup; mengimpor
     indikasi UYBDT dan mencatat pemeriksaan harian.
   - Super Admin (Verifikasi): kotak masuk jawaban Monitoring Khusus, terima / kembalikan / tunda, lanjut ke item berikutnya.
   - Satker (Monitor): daftar permintaan khusus untuk satkernya dan formulir jawaban.
   Hak akses ditegakkan RLS (migration 20261226130000_tahap_g_khusus.sql); tampilan hanya kemudahan. */
(() => {
  const SB = window.akSupabase, AK = window.AK;
  if (!SB || !AK) return;
  const { el } = AK;
  const peran = (window.AK_AKSES || {}).peran || [];
  const superAdmin = peran.includes('super_admin'), pengelola = superAdmin || peran.includes('admin_aklap');
  const fmt = (n) => Number(n || 0).toLocaleString('id-ID');
  const tgl = (v) => { try { return new Date(v).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' WIB'; } catch (e) { return ''; } };
  const tglD = (d) => { try { return d ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'; } catch (e) { return d || '-'; } };
  const tombol = (t, k = 'mi-btn2', f) => { const b = el('button', k, t); b.type = 'button'; if (f) b.addEventListener('click', f); return b; };
  const tabel = (kolom) => { const w = el('div', 'mi-tablewrap'), t = el('table', 'mi-table'), th = el('thead'), tr = el('tr'), tb = el('tbody'); kolom.forEach((k) => { const c = el('th', '', k); c.scope = 'col'; tr.append(c); }); th.append(tr); t.append(th, tb); w.append(t); return { w, tb }; };
  const isiTabel = (tb, rows, kosong, n) => tb.replaceChildren(...(rows.length ? rows.map((r) => { const tr = el('tr'); r.forEach((v) => { const td = el('td'); if (v instanceof Node) td.append(v); else td.textContent = v == null ? '' : String(v); tr.append(td); }); return tr; }) : [(() => { const tr = el('tr'), td = el('td', '', kosong); td.colSpan = n; tr.append(td); return tr; })()]));
  const field = (label, input) => { const l = el('label', 'kh-field'); l.append(el('span', '', label), input); return l; };
  const inp = (type = 'text', extra = {}) => { const i = el(type === 'textarea' ? 'textarea' : 'input'); if (type !== 'textarea') i.type = type; Object.assign(i, extra); return i; };
  const pilih = (opsi) => { const s = el('select', 'ak-select'); opsi.forEach(([v, l]) => s.append(new Option(l, v))); return s; };
  const yakin = (b, label, jalan) => { let siap = false; b.addEventListener('click', async () => { if (!siap) { siap = true; b.textContent = 'Yakin? Klik sekali lagi'; setTimeout(() => { siap = false; b.textContent = label; }, 6000); return; } siap = false; b.disabled = true; try { await jalan(); } finally { b.disabled = false; b.textContent = label; } }); };
  const salah = (e) => (e && e.message ? e.message : 'Gagal. Coba lagi.');

  /* CSV/TSV sederhana dengan tanda kutip; pemisah dikenali dari baris pertama. */
  const uraiCsv = (teks) => {
    const baris1 = teks.split(/\r?\n/, 1)[0] || '', pisah = ['\t', ';', ','].sort((a, b) => baris1.split(b).length - baris1.split(a).length)[0];
    const out = []; let row = [], cell = '', q = false;
    for (let i = 0; i < teks.length; i++) {
      const c = teks[i];
      if (q) { if (c === '"') { if (teks[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; continue; }
      if (c === '"') q = true; else if (c === pisah) { row.push(cell); cell = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && teks[i + 1] === '\n') i++; row.push(cell); out.push(row); row = []; cell = ''; } else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); out.push(row); }
    return out.filter((r) => r.some((x) => String(x).trim() !== ''));
  };
  const SATKER = new Set(((window.MI_DATA || {}).rekap || []).map((r) => String(r.kode_satker)));
  const NAMA = new Map(((window.MI_DATA || {}).rekap || []).map((r) => [String(r.kode_satker), r.nama_satker]));

  /* K02: pengelompokan objek yang tidak membuang rincian. Kode satker harus enam digit (lima digit = nol depan hilang di
     Excel, dilengkapi dan ditandai). Kode lain (tujuh digit, bersufiks, huruf) dan unit tidak dikenal ditahan dengan nomor
     barisnya, tidak dialihkan diam-diam. Salinan persis dihitung sekali. Arahan berbeda pada kunci yang sama dicatat sebagai
     konflik dan tidak ditimpa. Nilai per baris dijumlahkan; nilai total dokumen yang diulang di tiap baris diambil sekali. */
  const angkaId = (v) => { const t = String(v == null ? '' : v).trim().replace(/\s/g, ''); if (!t) return null; const n = Number(/,\d{1,2}$/.test(t) ? t.replace(/\./g, '').replace(',', '.') : t.replace(/[.,](?=\d{3}(\D|$))/g, '')); return isFinite(n) ? n : null; };
  /* IV-016: antrean verifikasi hanya untuk opsi yang menandai perlu verifikasi. Permintaan lama memakai bendera permintaan. */
  const opsiDari = (pr, x) => (Array.isArray(pr.opsi) ? pr.opsi.find((o) => (x.opsi_id && o.id === x.opsi_id) || (!x.opsi_id && String(o.label).trim() === String(x.jawaban).trim())) : null);
  const perluVerif = (pr, x) => { if (Array.isArray(pr.opsi) && pr.opsi.length) { const o = opsiDari(pr, x); return !!(o && o.verifikasi); } return !!pr.perlu_verifikasi; };
  const kelompok = (baris, o, satker = SATKER) => {
    const j = o.judul || 1, hdr = baris[j - 1] || [], peta = new Map(), lihat = new Set(), ditahan = [], konflik = [];
    let salinan = 0, gabung = 0, nolDepan = 0;
    baris.slice(j).forEach((r, i) => {
      const no = j + i + 1, mentah = String(r[o.kode] == null ? '' : r[o.kode]).trim();
      const sidik = JSON.stringify(r.map((x) => String(x == null ? '' : x).trim()));
      if (lihat.has(sidik)) { salinan++; return; } lihat.add(sidik);
      let kode = null;
      if (/^\d{6}$/.test(mentah)) kode = mentah; else if (/^\d{5}$/.test(mentah)) { kode = '0' + mentah; nolDepan++; }
      if (!kode) { ditahan.push({ no, nilai: mentah, alasan: mentah ? 'Kode satker tidak enam digit' : 'Kode satker kosong' }); return; }
      if (!satker.has(kode)) { ditahan.push({ no, nilai: mentah, alasan: 'Unit tidak dikenal' }); return; }
      const k = [kode, ...(o.kunci || []).map((x) => String(r[x] || '').trim())].join('|').slice(0, 300);
      const data = {}; hdr.forEach((h, x) => { if (r[x] !== undefined && String(r[x]).trim() !== '') data[String(h || `Kolom ${x + 1}`).slice(0, 60)] = String(r[x]).slice(0, 500); });
      const nilai = o.nilai >= 0 ? angkaId(r[o.nilai]) : null, arah = o.arah >= 0 ? String(r[o.arah] || '').trim().slice(0, 1000) || null : null;
      if (!peta.has(k)) { peta.set(k, { kode_satker: kode, kunci: k, rincian: { ...data, baris_sumber: [] }, arahan_objek: arah }); }
      else { gabung++; const ob = peta.get(k); if (arah && ob.arahan_objek && arah !== ob.arahan_objek) { konflik.push({ kunci: k, no, arahan: arah }); (ob.rincian.konflik_arahan ||= []).push({ baris: no, arahan: arah }); } else if (arah && !ob.arahan_objek) ob.arahan_objek = arah; }
      const ob = peta.get(k); if (ob.rincian.baris_sumber.length < 200) ob.rincian.baris_sumber.push({ baris: no, nilai, data });
    });
    const list = [...peta.values()].map((ob) => {
      const v = ob.rincian.baris_sumber.map((x) => x.nilai).filter((x) => x != null);
      if (v.length) ob.rincian.total = o.mode === 'dokumen' ? (new Set(v).size === 1 ? v[0] : Math.max(...v)) : v.reduce((a, b) => a + b, 0);
      if (o.mode === 'dokumen' && new Set(v).size > 1) ob.rincian.total_berbeda = true;
      ob.rincian.jumlah_baris = ob.rincian.baris_sumber.length;
      return ob;
    });
    return { list, ditahan, konflik, salinan, gabung, nolDepan };
  };
  /* K04 / III-471: deteksi mandiri UYBDT dari saldo bulanan 218111. Kelompok per satker, tahun dan nilai bertanda yang sama;
     hitung bulan berbeda (tidak harus berurutan). Nol dan kosong diabaikan untuk frekuensi. Revisi bulan yang sama: baris
     terakhir di berkas dipakai. Hasil hanya kandidat pemeriksaan internal, bukan tugas satker. */
  const deteksiUybdt = (rows, ambang = 3) => {
    const bulan = new Map();
    rows.forEach((x) => { if (!/^\d{6}$/.test(x.kode_satker) || !(x.bulan >= 1 && x.bulan <= 12) || !(x.tahun >= 2000)) return; bulan.set(`${x.kode_satker}|${x.tahun}|${x.bulan}`, x); });
    const grup = new Map();
    bulan.forEach((x) => { if (x.saldo == null || x.saldo === 0) return; const k = `${x.kode_satker}|${x.tahun}|${x.saldo}`; if (!grup.has(k)) grup.set(k, []); grup.get(k).push(x.bulan); });
    const out = [];
    grup.forEach((bl, k) => {
      const [kode, tahun, saldo] = k.split('|'), b = [...new Set(bl)].sort((a, c) => a - c);
      if (b.length < ambang) return;
      let run = [b[0]], terbaik = [b[0]];
      for (let i = 1; i < b.length; i++) { run = b[i] === b[i - 1] + 1 ? [...run, b[i]] : [b[i]]; if (run.length > terbaik.length) terbaik = run; }
      out.push({ kode_satker: kode, tahun: +tahun, nominal: Number(saldo), bulan_cocok: b, beruntun: terbaik.length > 1 ? terbaik : [], ambang });
    });
    return out.sort((a, c) => a.kode_satker.localeCompare(c.kode_satker) || a.tahun - c.tahun);
  };
  window.AK_KHUSUS = { kelompok, angkaId, deteksiUybdt, uraiCsv, SATKER, NAMA };

  /* Batch IV: Monitoring Khusus dan UYBDT di Kelola Data dipindah ke khusus-kelola.js (IV-013–020). */

  /* ================= Verifikasi: kotak masuk Monitoring Khusus (Super Admin) ================= */
  const vf = document.getElementById('vf');
  if (vf && superAdmin) {
    const kotak = el('section', 'mi-card'); kotak.id = 'kh-kotak';
    const sSt = pilih([['tunggu', 'Menunggu keputusan'], ['ditunda', 'Ditunda'], ['semua', 'Semua']]), sUrut = pilih([['masuk', 'Urut waktu masuk'], ['tenggat', 'Urut tenggat']]);
    const t = tabel(['Satker', 'Permintaan', 'Jawaban', 'Penjelasan', 'Masuk', '']), pm = el('p', 'mi-msg');
    const alat = el('div', 'reg-alat'); alat.append(sSt, sUrut);
    kotak.append(el('h2', '', 'Monitoring Khusus'), alat, pm, t.w);
    let ditambah = false;
    const muat = async () => {
      if (!ditambah) { vf.append(kotak); ditambah = true; }
      const [p, o, r, k] = await Promise.all([SB.from('mk_permintaan').select('id,judul,tenggat,perlu_verifikasi,status,opsi,mode').then((r) => (r.error && /opsi|mode/.test(r.error.message || '') ? SB.from('mk_permintaan').select('id,judul,tenggat,perlu_verifikasi,status') : r)), SB.from('mk_objek').select('id,permintaan_id,kode_satker'), SB.from('mk_respons').select('id,objek_id,jawaban,opsi_id,nominal,tanggal,eta,penjelasan,bukti_ket,created_at').order('id', { ascending: true }).then((r) => (r.error && /opsi_id|eta|bukti_ket/.test(r.error.message || '') ? SB.from('mk_respons').select('id,objek_id,jawaban,nominal,tanggal,penjelasan,created_at').order('id', { ascending: true }) : r)), SB.from('mk_keputusan').select('objek_id,respons_id,keputusan,created_at').order('id', { ascending: true })]);
      if (p.error) { kotak.hidden = true; return; }
      const P = new Map((p.data || []).map((x) => [x.id, x])), O = new Map((o.data || []).map((x) => [x.id, x]));
      const resp = new Map(); (r.data || []).forEach((x) => resp.set(x.objek_id, x));
      const kep = new Map(); (k.data || []).forEach((x) => kep.set(x.objek_id, x));
      let rows = [...resp.values()].map((x) => { const ob = O.get(x.objek_id), pr = ob && P.get(ob.permintaan_id), d = kep.get(x.objek_id); const st = !d || d.respons_id !== x.id ? 'tunggu' : d.keputusan === 'ditunda' ? 'ditunda' : 'selesai'; return { x, ob, pr, st }; })
        .filter((y) => y.ob && y.pr && perluVerif(y.pr, y.x) && (sSt.value === 'semua' || y.st === sSt.value));
      rows.sort((a, b) => (sUrut.value === 'tenggat' ? String(a.pr.tenggat || '9999').localeCompare(String(b.pr.tenggat || '9999')) : 0) || String(a.x.created_at).localeCompare(String(b.x.created_at)));
      isiTabel(t.tb, rows.map(({ x, ob, pr, st }) => {
        const a = el('div', 'kd-aksi');
        const putus = (keputusan) => async () => {
          let catatan = null;
          if (keputusan === 'dikembalikan') { catatan = (window.prompt ? window.prompt('Alasan pengembalian (minimal 10 karakter)') : '') || ''; if (catatan.trim().length < 10) { pm.textContent = 'Alasan pengembalian minimal 10 karakter.'; return; } }
          const { error } = await SB.from('mk_keputusan').insert({ objek_id: ob.id, respons_id: x.id, keputusan, catatan });
          pm.textContent = error ? salah(error) : `Keputusan tersimpan untuk ${ob.kode_satker}.`; await muat();
          const next = t.tb.querySelector('button'); if (next) next.focus();
        };
        if (st !== 'selesai') a.append(tombol('Terima', 'mi-konsul', putus('diterima')), tombol('Kembalikan', 'mi-konsul', putus('dikembalikan')), ...(st === 'tunggu' ? [tombol('Tunda', 'mi-konsul', putus('ditunda'))] : [tombol('Lanjutkan', 'mi-konsul', putus('dilanjutkan'))]));
        return [`${NAMA.get(ob.kode_satker) || ''} (${ob.kode_satker})`, `${pr.judul}${pr.tenggat ? ' · tenggat ' + tglD(pr.tenggat) : ''}`, `${x.jawaban}${x.nominal != null ? ' · ' + fmt(x.nominal) : ''}${x.tanggal ? ' · ' + tglD(x.tanggal) : ''}`, [x.penjelasan, x.bukti_ket ? 'Bukti: ' + x.bukti_ket : '', x.eta ? 'ETA ' + tglD(x.eta) : ''].filter(Boolean).join(' · '), tgl(x.created_at), a];
      }), 'Tidak ada jawaban pada saringan ini.', 6);
    };
    [sSt, sUrut].forEach((s) => s.addEventListener('change', muat));
    window.dash && window.dash.onData(() => { if (!document.getElementById('hal-verifikasi').hidden) muat(); });
  }

  /* ================= Satker: permintaan khusus di Monitor ================= */
  // K01: satker satu unit langsung membuka halaman satkernya, jadi kartu dipasang di sana; satker banyak unit di Beranda.
  const sec = (AK.satkerTunggal && AK.satkerTunggal() && document.getElementById('hal-satker')) || document.getElementById('beranda');
  if (sec && !pengelola) {
    const kartu = el('section', 'mi-card ak-khusus'); kartu.id = 'kh-satker'; kartu.hidden = true;
    let dipasang = false;
    const muat = async () => {
      const [p, o, r, k] = await Promise.all([SB.from('mk_permintaan').select('id,judul,asal,nomor,tanggal,arahan,opsi_jawaban,perlu_bukti,perlu_nominal,perlu_tanggal,tenggat,status,jenis,hitung_aktif,opsi,mode').then((r) => (r.error && /jenis|hitung_aktif|opsi|mode/.test(r.error.message || '') ? SB.from('mk_permintaan').select('id,judul,asal,nomor,tanggal,arahan,opsi_jawaban,perlu_bukti,perlu_nominal,perlu_tanggal,tenggat,status') : r)),
        SB.from('mk_objek').select('id,permintaan_id,kode_satker,rincian,arahan_objek'), SB.from('mk_respons').select('id,objek_id,jawaban,opsi_id,nominal,tanggal,eta,penjelasan,bukti_ket,created_at').order('id', { ascending: true }).then((r) => (r.error && /opsi_id|eta|bukti_ket/.test(r.error.message || '') ? SB.from('mk_respons').select('id,objek_id,jawaban,nominal,tanggal,penjelasan,created_at').order('id', { ascending: true }) : r)), SB.from('mk_keputusan').select('objek_id,respons_id,keputusan,catatan,created_at').order('id', { ascending: true })]);
      if (!dipasang) { sec.prepend(kartu); dipasang = true; }
      // K01.3: gangguan layanan dibedakan dari nol permintaan, dengan jalur coba lagi.
      if ([p, o, r, k].some((x) => x.error)) { const ul = tombol('Coba lagi', 'mi-btn2', () => { kartu.replaceChildren(el('p', 'mi-note', 'Memuat permintaan khusus…')); muat(); }); kartu.hidden = false; kartu.replaceChildren(el('h2', '', 'Permintaan khusus'), el('p', 'mi-msg ak-warn', 'Permintaan khusus gagal dimuat. Ini gangguan sementara, bukan berarti tidak ada permintaan.'), ul); return; }
      if (!(p.data || []).length) { kartu.hidden = true; return; }
      const P = new Map((p.data || []).map((x) => [x.id, x])), resp = new Map(), kep = new Map();
      (r.data || []).forEach((x) => resp.set(x.objek_id, x)); (k.data || []).forEach((x) => kep.set(x.objek_id, x));
      const objek = (o.data || []).filter((x) => P.has(x.permintaan_id));
      kartu.hidden = !objek.length;
      const isi = objek.map((ob) => {
        const pr = P.get(ob.permintaan_id), a = resp.get(ob.id), d = kep.get(ob.id), w = el('details', 'ak-khusus-item'), hariIniS = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
        const oA = a ? opsiDari(pr, a) : null, selesaiMandiri = !!(a && Array.isArray(pr.opsi) && pr.opsi.length && oA && !oA.verifikasi && !oA.outstanding);
        const status = (pr.jenis || 'tugas') === 'informasi' ? 'Informasi, tidak perlu dijawab' : selesaiMandiri ? 'Selesai' : a && oA && !oA.verifikasi ? `${oA.label}${a.eta ? ' · ETA ' + tglD(a.eta) + (a.eta < hariIniS ? ' (ETA terlewat)' : '') : ''}` : d && a && d.respons_id === a.id ? { diterima: 'Diterima', dikembalikan: 'Dikembalikan, mohon perbaiki', ditunda: 'Sedang ditelaah', dilanjutkan: 'Sedang ditelaah' }[d.keputusan] : a ? 'Jawaban terkirim' : 'Belum dijawab';
        const sm = el('summary'); const hariIni = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
        // III-472: lewat tenggat tetap aktif dan tetap bisa dijawab; tidak ada penalti otomatis.
        const lewat = (pr.jenis || 'tugas') === 'tugas' && pr.tenggat && pr.tenggat < hariIni && !(d && a && d.respons_id === a.id && d.keputusan === 'diterima') && !a;
        sm.append(el('b', '', pr.judul), el('span', 'mi-note', ` · ${pr.asal}${pr.nomor ? ' ' + pr.nomor : ''}${pr.tenggat ? ' · tenggat ' + tglD(pr.tenggat) : ''} · ${status}`)); if (lewat) { const lb = el('span', 'mi-lencana ak-warn', 'Lewat tenggat'); lb.dataset.lewat = '1'; sm.append(' ', lb); } w.append(sm);
        if (pr.arahan) w.append(el('p', '', pr.arahan));
        if (ob.arahan_objek) w.append(el('p', 'mi-note', 'Arahan: ' + ob.arahan_objek));
        const STRUKTUR = ['baris_sumber', 'konflik_arahan', 'total', 'total_berbeda', 'jumlah_baris'], rc = ob.rincian || {};
        const dl = el('dl', 'kd-dl'); Object.entries(rc).filter(([kk]) => !STRUKTUR.includes(kk)).slice(0, 12).forEach(([kk, v]) => dl.append(el('dt', '', kk), el('dd', '', String(v)))); w.append(dl);
        // K02.1: rincian tiap baris sumber tetap terlihat, dengan total.
        const bs = rc.baris_sumber || [];
        if (bs.length > 1) {
          const t = tabel(['Baris', 'Nilai', 'Rincian']); isiTabel(t.tb, bs.map((b) => [String(b.baris), b.nilai == null ? '-' : fmt(b.nilai), Object.entries(b.data || {}).filter(([kk]) => !(kk in rc) || rc[kk] !== b.data[kk]).map(([kk, v]) => kk + ': ' + v).join(' · ') || 'Sama dengan rincian di atas']), '', 3);
          w.append(el('p', 'mi-note', `${fmt(bs.length)} baris sumber${rc.total != null ? ' · total ' + fmt(rc.total) : ''}`), t.w);
        } else if (rc.total != null) w.append(el('p', 'mi-note', 'Nilai ' + fmt(rc.total)));
        if (d && d.keputusan === 'dikembalikan' && d.catatan) w.append(el('p', 'mi-msg', 'Catatan penelaah: ' + d.catatan));
        if ((pr.jenis || 'tugas') === 'tugas' && pr.status === 'terbit' && !selesaiMandiri && !(d && a && d.respons_id === a.id && d.keputusan === 'diterima')) {
          // IV-016: isian mengikuti aturan opsi yang dipilih; urutan dan aturan sama dengan validasi server.
          const OPSI = Array.isArray(pr.opsi) && pr.opsi.length ? pr.opsi : (pr.opsi_jawaban || []).map((l) => ({ id: null, label: l, aturan: { penjelasan: 'wajib', bukti: pr.perlu_bukti ? 'wajib' : 'sembunyi', nominal: pr.perlu_nominal ? 'wajib' : 'sembunyi', tanggal: pr.perlu_tanggal ? 'wajib' : 'sembunyi', eta: 'sembunyi' } }));
          const sJ = pilih([['', 'Pilih jawaban'], ...OPSI.map((x, i) => [String(i), x.label])]), pm = el('p', 'mi-msg'), kirim = tombol(a && oA && !oA.verifikasi ? 'Perbarui jawaban' : 'Kirim jawaban', 'mi-btn-utama'), isian = el('div');
          const ISI = [['penjelasan', 'Penjelasan', () => inp('textarea', { rows: 2, maxLength: 3000 })], ['bukti', 'Bukti (nomor dan tanggal dokumen)', () => inp('text', { maxLength: 1000 })], ['nominal', 'Nominal', () => inp('number', { step: 'any' })], ['tanggal', 'Tanggal', () => inp('date')], ['eta', 'Estimasi selesai (bukan tenggat resmi)', () => inp('date')]];
          let medan = {};
          const bangun = () => {
            const o = OPSI[+sJ.value]; medan = {}; isian.replaceChildren();
            if (sJ.value === '' || !o) return;
            ISI.forEach(([k, l, f]) => { const atur = (o.aturan || {})[k] || 'opsional'; if (atur === 'sembunyi') return; const n = f(); if (a && k === 'penjelasan' && a.penjelasan) n.value = a.penjelasan; if (a && k === 'eta' && a.eta) n.value = a.eta; medan[k] = { n, wajib: atur === 'wajib' }; isian.append(field(`${l}${atur === 'wajib' ? '' : ' (opsional)'}`, n)); });
            if (o.verifikasi) isian.append(el('p', 'mi-note', 'Jawaban ini diperiksa penelaah sebelum selesai.'));
          };
          if (a) { const ix = OPSI.findIndex((o) => (a.opsi_id && o.id === a.opsi_id) || String(o.label).trim() === String(a.jawaban).trim()); if (ix >= 0) sJ.value = String(ix); } else if (OPSI.length) sJ.value = '0';
          sJ.addEventListener('change', bangun); bangun();
          w.append(field('Jawaban', sJ), isian);
          kirim.addEventListener('click', async () => {
            const o = OPSI[+sJ.value]; if (sJ.value === '' || !o) { pm.textContent = 'Pilih jawaban.'; sJ.focus(); return; }
            for (const [k, m] of Object.entries(medan)) { if (m.wajib && !String(m.n.value || '').trim()) { pm.textContent = 'Lengkapi isian wajib.'; m.n.setAttribute('aria-invalid', 'true'); m.n.focus(); return; } }
            const v = (k) => (medan[k] && String(medan[k].n.value || '').trim()) || null;
            kirim.disabled = true;
            const baris = { objek_id: ob.id, jawaban: o.label, penjelasan: v('penjelasan'), nominal: v('nominal') == null ? null : Number(v('nominal')), tanggal: v('tanggal'), eta: v('eta'), bukti_ket: v('bukti') };
            if (o.id) baris.opsi_id = o.id; else { delete baris.eta; delete baris.bukti_ket; if (!baris.penjelasan) baris.penjelasan = '-'; }
            const { error } = await SB.from('mk_respons').insert(baris);
            kirim.disabled = false; pm.textContent = error ? salah(error) : 'Jawaban terkirim.'; if (!error) muat();
          });
          w.append(kirim, pm);
        }
        return w;
      });
      // K03.2: hanya tugas yang diatur masuk hitungan aktif dan belum diterima yang dihitung; informasi tidak dihitung.
      const aktif = objek.filter((ob) => { const pr = P.get(ob.permintaan_id), a = resp.get(ob.id), d = kep.get(ob.id); const oA = a ? opsiDari(pr, a) : null; if (oA && !oA.verifikasi && !oA.outstanding) return false; return (pr.jenis || 'tugas') === 'tugas' && pr.hitung_aktif !== false && pr.status === 'terbit' && !(d && a && d.respons_id === a.id && d.keputusan === 'diterima'); }).length;
      kartu.replaceChildren(el('h2', '', `Permintaan khusus (${aktif} perlu dijawab)`), ...isi);
      window.AK.khususAktif = aktif;
    };
    let sekali = false;
    window.dash && window.dash.onData(() => { if (!sekali) { sekali = true; muat(); } });
  }
})();
