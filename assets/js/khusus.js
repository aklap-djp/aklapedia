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
  window.AK_KHUSUS = { kelompok, angkaId, deteksiUybdt };

  /* ================= Kelola Data: Monitoring Khusus dan UYBDT (Super Admin) ================= */
  const kd = document.getElementById('kd-khusus');
  if (kd && superAdmin) {
    const kMk = el('section', 'mi-card kd-kartu'); kMk.id = 'kh-mk';
    const kUy = el('section', 'mi-card kd-kartu'); kUy.id = 'kh-uybdt';
    kd.replaceChildren(kMk, kUy);
    const pesanMk = el('p', 'mi-msg'); pesanMk.setAttribute('role', 'status');
    const f = { judul: inp('text', { maxLength: 200 }), asal: pilih(['Rocan', 'Itjen', 'BPK', 'Unit lain', 'Internal'].map((x) => [x, x])), nomor: inp('text', { maxLength: 120 }), tanggal: inp('date'), referensi: inp('text', { maxLength: 300 }),
      arahan: inp('textarea', { maxLength: 3000, rows: 2 }), opsi: inp('text', { value: 'Sudah ditindaklanjuti, Belum ditindaklanjuti, Tidak sesuai' }), tenggat: inp('date'), catatan: inp('textarea', { maxLength: 3000, rows: 2 }),
      bukti: inp('checkbox'), nominal: inp('checkbox'), tgl: inp('checkbox'), verif: inp('checkbox', { checked: true }), aktif: inp('checkbox', { checked: true }), jenis: pilih([['tugas', 'Tugas: satker menjawab'], ['informasi', 'Informasi: satker hanya membaca'], ['internal', 'Internal: tidak terlihat satker']]) };
    f.jenis.id = 'kh-jenis';
    const cek = (c, t) => { const l = el('label', 'kd-izin'); l.append(c, ' ' + t); return l; };
    const bBuat = tombol('Simpan permintaan (draf)', 'mi-btn-utama'); bBuat.id = 'kh-buat';
    const form = el('div', 'kd-master-form');
    form.append(field('Judul permintaan', f.judul), field('Jenis', f.jenis), field('Asal permintaan', f.asal), field('Nomor', f.nomor), field('Tanggal permintaan', f.tanggal), field('Referensi', f.referensi), field('Tenggat jawaban', f.tenggat),
      field('Arahan untuk satker', f.arahan), field('Catatan internal (tidak terlihat satker)', f.catatan), field('Pilihan jawaban (pisahkan dengan koma)', f.opsi),
      cek(f.bukti, 'Minta bukti dukung'), cek(f.nominal, 'Nominal wajib'), cek(f.tgl, 'Tanggal wajib'), cek(f.verif, 'Perlu verifikasi Super Admin'), cek(f.aktif, 'Masuk hitungan aktif'), bBuat);
    const tMk = tabel(['Permintaan', 'Asal', 'Tenggat', 'Objek', 'Dijawab', 'Status', '']);
    const impor = el('div', 'kd-kartu'); impor.hidden = true; impor.id = 'kh-impor';
    kMk.append(el('h2', '', 'Monitoring Khusus'), el('p', 'kd-ket', 'Permintaan khusus untuk KDP, koreksi SPM, jurnal manual dan kasus lain. Buat sebagai draf, impor objek per satker, lalu terbitkan.'), form, pesanMk, tMk.w, impor);

    let daftarMk = [];
    const muatMk = async () => {
      const [p, o, r] = await Promise.all([
        SB.from('mk_permintaan').select('id,judul,asal,nomor,tanggal,tenggat,status,created_at,jenis,salinan_dari').order('id', { ascending: false }).then((r) => (r.error ? SB.from('mk_permintaan').select('id,judul,asal,nomor,tanggal,tenggat,status,created_at').order('id', { ascending: false }) : r)),
        SB.from('mk_objek').select('id,permintaan_id'),
        SB.from('mk_respons').select('objek_id')
      ]);
      if (p.error) { kMk.replaceChildren(el('h2', '', 'Monitoring Khusus'), el('p', '', 'Monitoring Khusus belum aktif di basis data. Jalankan migration tahap G.')); return; }
      daftarMk = p.data || [];
      const nObj = new Map(), dijawab = new Set((r.data || []).map((x) => x.objek_id)), nJawab = new Map();
      (o.data || []).forEach((x) => { nObj.set(x.permintaan_id, (nObj.get(x.permintaan_id) || 0) + 1); if (dijawab.has(x.id)) nJawab.set(x.permintaan_id, (nJawab.get(x.permintaan_id) || 0) + 1); });
      isiTabel(tMk.tb, daftarMk.map((x) => {
        const a = el('div', 'kd-aksi');
        if (x.status === 'draf') { a.append(tombol('Impor objek', 'mi-btn2', () => bukaImpor(x))); const b = tombol('Terbitkan', 'mi-btn-utama'); yakin(b, 'Terbitkan', async () => { if (!nObj.get(x.id)) { pesanMk.textContent = 'Impor objek dulu sebelum terbit.'; return; } const { error } = await SB.from('mk_permintaan').update({ status: 'terbit' }).eq('id', x.id); pesanMk.textContent = error ? salah(error) : 'Permintaan terbit dan terlihat oleh satker terkait.'; muatMk(); }); a.append(b); }
        if (x.status === 'terbit') { const b = tombol('Tutup'); yakin(b, 'Tutup', async () => { const { error } = await SB.from('mk_permintaan').update({ status: 'tutup' }).eq('id', x.id); pesanMk.textContent = error ? salah(error) : 'Permintaan ditutup. Jawaban baru tidak diterima.'; muatMk(); }); a.append(b); }
        if (x.status !== 'draf' && 'jenis' in x) a.append(tombol('Salin untuk periode baru', 'mi-btn2', async () => {
          const { data, error } = await SB.rpc('salin_mk_permintaan', { p_id: x.id, p_judul: null, p_tenggat: null });
          pesanMk.textContent = error ? salah(error) : 'Salinan tersimpan sebagai draf. Ubah judul dan tenggat, impor objek periode baru, lalu terbitkan. Permintaan lama tidak berubah.'; if (!error) muatMk(); void data;
        }));
        a.append(tombol('Unduh hasil', 'mi-btn2', () => unduhHasil(x)));
        return [`${x.judul}${x.nomor ? ' · ' + x.nomor : ''}${x.jenis && x.jenis !== 'tugas' ? ' · ' + { informasi: 'Informasi', internal: 'Internal' }[x.jenis] : ''}`, x.asal, tglD(x.tenggat), fmt(nObj.get(x.id)), fmt(nJawab.get(x.id)), { draf: 'Draf', terbit: 'Terbit', tutup: 'Ditutup' }[x.status], a];
      }), 'Belum ada permintaan.', 7);
    };
    bBuat.addEventListener('click', async () => {
      if (f.judul.value.trim().length < 3) { pesanMk.textContent = 'Isi judul permintaan.'; return; }
      const opsi = f.opsi.value.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 8);
      if (!opsi.length) { pesanMk.textContent = 'Isi minimal satu pilihan jawaban.'; return; }
      bBuat.disabled = true;
      const { data, error } = await SB.from('mk_permintaan').insert({ judul: f.judul.value.trim(), asal: f.asal.value, nomor: f.nomor.value.trim() || null, tanggal: f.tanggal.value || null, referensi: f.referensi.value.trim() || null, arahan: f.arahan.value.trim() || null,
        opsi_jawaban: opsi, perlu_bukti: f.bukti.checked, perlu_nominal: f.nominal.checked, perlu_tanggal: f.tgl.checked, perlu_verifikasi: f.verif.checked, hitung_aktif: f.aktif.checked, tenggat: f.tenggat.value || null, jenis: f.jenis.value }).select('id').single();
      bBuat.disabled = false;
      if (error || !data) { pesanMk.textContent = salah(error); return; }
      if (f.catatan.value.trim()) await SB.from('mk_catatan').insert({ permintaan_id: data.id, isi: f.catatan.value.trim() });
      pesanMk.textContent = 'Permintaan tersimpan sebagai draf. Impor objek per satker, lalu terbitkan.';
      Object.values(f).forEach((x) => { if (x.type === 'checkbox') return; if (x.tagName !== 'SELECT' && x !== f.opsi) x.value = ''; });
      muatMk();
    });

    /* Impor objek: pilih baris judul, kolom kode satker, kolom kunci pengelompokan dan kolom arahan per objek. */
    const bukaImpor = (p) => {
      impor.hidden = false;
      const fi = inp('file', { accept: '.csv,.tsv,.txt' }), ta = inp('textarea', { rows: 4, placeholder: 'Atau tempel isi tabel (salin dari Excel)' });
      const sJudul = inp('number', { min: 1, value: 1 }), sKode = pilih([]), sKunci = el('select', 'ak-select'), sArah = pilih([['', 'Tanpa arahan per objek']]), sNilai = pilih([['', 'Tanpa kolom nilai']]), sMode = pilih([['baris', 'Nilai per baris (dijumlahkan)'], ['dokumen', 'Total dokumen diulang tiap baris (diambil sekali)']]);
      sKunci.multiple = true; sKunci.size = 5;
      const ring = el('div', 'mi-note kh-ringkas'), bTerap = tombol('Simpan objek', 'mi-btn-utama'), pm = el('p', 'mi-msg');
      let baris = [];
      const kolom = () => { const h = (baris[(+sJudul.value || 1) - 1] || []).map((x, i) => [String(i), String(x || `Kolom ${i + 1}`).trim()]); [sKode, sKunci].forEach((s) => { const lama = [...s.selectedOptions].map((o) => o.value); s.replaceChildren(...h.map(([v, l]) => new Option(l, v))); [...s.options].forEach((o) => { o.selected = lama.includes(o.value); }); }); const la = sArah.value; sArah.replaceChildren(new Option('Tanpa arahan per objek', ''), ...h.map(([v, l]) => new Option(l, v))); sArah.value = la; const ln = sNilai.value; sNilai.replaceChildren(new Option('Tanpa kolom nilai', ''), ...h.map(([v, l]) => new Option(l, v))); sNilai.value = ln; if (!sKode.value) { const i = h.findIndex(([, l]) => /kode|satker|kdsatker/i.test(l)); if (i >= 0) sKode.value = String(i); } hitung(); };
      const objek = () => kelompok(baris, { judul: +sJudul.value || 1, kode: +sKode.value, kunci: [...sKunci.selectedOptions].map((x) => +x.value), arah: sArah.value === '' ? -1 : +sArah.value, nilai: sNilai.value === '' ? -1 : +sNilai.value, mode: sMode.value });
      const hitung = () => {
        if (!baris.length) { ring.replaceChildren(); return; }
        const o = objek(), ul = el('ul');
        ul.append(el('li', '', `${fmt(o.list.length)} objek dari ${fmt(new Set(o.list.map((x) => x.kode_satker)).size)} satker; ${fmt(o.gabung)} baris digabung ke objek yang kuncinya sama dengan rinciannya tetap disimpan per baris.`));
        if (o.salinan) ul.append(el('li', '', `${fmt(o.salinan)} baris salinan persis dihitung sekali.`));
        if (o.nolDepan) ul.append(el('li', '', `${fmt(o.nolDepan)} kode lima digit dilengkapi nol di depan.`));
        if (o.ditahan.length) ul.append(el('li', '', `${fmt(o.ditahan.length)} baris ditahan, tidak disimpan: ` + o.ditahan.slice(0, 8).map((x) => `baris ${x.no} (${x.nilai || 'kosong'}: ${x.alasan})`).join('; ') + (o.ditahan.length > 8 ? '; …' : '') + '. Perbaiki kodenya di berkas lalu impor ulang.'));
        if (o.konflik.length) ul.append(el('li', '', `${fmt(o.konflik.length)} arahan berbeda pada kunci yang sama tidak ditimpa: ` + o.konflik.slice(0, 5).map((x) => `baris ${x.no}`).join(', ') + '. Arahan pertama dipakai; yang lain tercatat di rincian objek.'));
        if (sNilai.value !== '') ul.append(el('li', '', `Total nilai seluruh objek ${fmt(o.list.reduce((a, x) => a + (x.rincian.total || 0), 0))} (${sMode.value === 'dokumen' ? 'nilai total dokumen diambil sekali per objek' : 'nilai per baris dijumlahkan'}).`));
        ring.replaceChildren(ul);
      };
      const baca = (t) => { baris = uraiCsv(t); kolom(); };
      fi.addEventListener('change', async () => { const x = fi.files && fi.files[0]; if (x) baca(await x.text()); });
      ta.addEventListener('input', () => baca(ta.value));
      [sJudul].forEach((s) => s.addEventListener('input', kolom)); [sKode, sKunci, sArah, sNilai, sMode].forEach((s) => s.addEventListener('change', hitung));
      bTerap.addEventListener('click', async () => {
        const o = objek(); if (!o.list.length) { pm.textContent = 'Belum ada objek yang valid.'; return; }
        bTerap.disabled = true;
        for (let i = 0; i < o.list.length; i += 300) { const { error } = await SB.from('mk_objek').insert(o.list.slice(i, i + 300).map((x) => ({ permintaan_id: p.id, ...x }))); if (error) { pm.textContent = /duplicate|unique/i.test(error.message || '') ? 'Sebagian objek sudah ada di permintaan ini. Impor ulang hanya baris baru.' : salah(error); bTerap.disabled = false; return; } }
        bTerap.disabled = false; pm.textContent = `${fmt(o.list.length)} objek tersimpan.`; muatMk();
      });
      impor.replaceChildren(el('h3', '', 'Impor objek: ' + p.judul), field('Berkas CSV atau TSV', fi), ta, field('Baris judul', sJudul), field('Kolom kode satker', sKode), field('Kolom kunci pengelompokan (boleh lebih dari satu)', sKunci), field('Kolom arahan per objek', sArah), field('Kolom nilai', sNilai), field('Arti kolom nilai', sMode), ring, bTerap, pm);
      impor.scrollIntoView?.({ block: 'nearest' });
    };

    const unduhHasil = async (p) => {
      const [o, r, k] = await Promise.all([SB.from('mk_objek').select('id,kode_satker,kunci,rincian,arahan_objek').eq('permintaan_id', p.id), SB.from('mk_respons').select('id,objek_id,jawaban,nominal,tanggal,penjelasan,created_at'), SB.from('mk_keputusan').select('objek_id,keputusan,catatan,created_at')]);
      const akhir = (arr, id) => (arr || []).filter((x) => x.objek_id === id).sort((a, b) => String(a.created_at).localeCompare(String(b.created_at))).slice(-1)[0];
      const STRUKTUR = ['baris_sumber', 'konflik_arahan', 'total', 'total_berbeda', 'jumlah_baris'];
      const kol = [...new Set((o.data || []).flatMap((x) => Object.keys(x.rincian || {})))].filter((c) => !STRUKTUR.includes(c));
      const baris = [['Aklapedia: Monitoring Khusus'], ['Permintaan', p.judul], ['Asal', p.asal + (p.nomor ? ' · ' + p.nomor : '')], [], ['Kode satker', 'Nama satker', ...kol, 'Jumlah baris sumber', 'Total nilai', 'Arahan', 'Jawaban', 'Nominal', 'Tanggal', 'Penjelasan', 'Dijawab', 'Keputusan', 'Catatan penelaah']];
      (o.data || []).forEach((x) => { const a = akhir(r.data, x.id) || {}, d = akhir(k.data, x.id) || {}; baris.push([x.kode_satker, NAMA.get(x.kode_satker) || '', ...kol.map((c) => (x.rincian || {})[c] || ''), (x.rincian || {}).jumlah_baris || 1, (x.rincian || {}).total == null ? '' : Number(x.rincian.total), x.arahan_objek || '', a.jawaban || '', a.nominal == null ? '' : Number(a.nominal), a.tanggal || '', a.penjelasan || '', a.created_at ? tgl(a.created_at) : '', d.keputusan || '', d.catatan || '']); });
      // K02.3: setiap objek dapat dilacak ke baris aslinya.
      const sumber = [['Kode satker', 'Kunci objek', 'Baris di berkas asal', 'Nilai baris', 'Isi baris']];
      (o.data || []).forEach((x) => ((x.rincian || {}).baris_sumber || []).forEach((b) => sumber.push([x.kode_satker, x.kunci, b.baris, b.nilai == null ? '' : Number(b.nilai), Object.entries(b.data || {}).map(([kk, v]) => kk + ': ' + v).join(' | ')])));
      window.miUnduh(`Monitoring Khusus ${p.judul}.xlsx`, window.miXlsx([{ nama: 'Hasil', baris, beku: 5 }, { nama: 'Baris sumber', baris: sumber, beku: 1 }]));
    };

    /* ---------- UYBDT Gantung (III-346–393) ---------- */
    const pesanUy = el('p', 'mi-msg'); pesanUy.setAttribute('role', 'status');
    const fiU = inp('file', { accept: '.csv,.tsv,.txt' }), taU = inp('textarea', { rows: 3, placeholder: 'Atau tempel daftar indikasi dengan kolom: kode satker, tahun, bulan, nominal, referensi' }), sAsal = pilih([['Rocan', 'Rocan'], ['Internal', 'Deteksi internal']]);
    const ringU = el('p', 'mi-note'), bImporU = tombol('Simpan indikasi', 'mi-btn-utama'); bImporU.id = 'kh-uy-impor';
    const target = inp('number', { min: 1, value: 10 }); target.id = 'kh-uy-target';
    const prog = el('p', 'kd-ket'); prog.id = 'kh-uy-progres';
    const tUy = tabel(['Satker', 'Indikasi aktif', 'Bulan dan nominal', 'Pemeriksaan terakhir', '']);
    kUy.append(el('h2', '', 'UYBDT Gantung'), el('p', 'kd-ket', 'Penelusuran UYBDT terpisah dari jurnal manual dan konfirmasi rutin. Saldo UYBDT saja tidak menjadikan satker punya temuan: indikasi baru terlihat satker setelah diteruskan.'),
      field('Asal indikasi', sAsal), field('Berkas CSV atau TSV', fiU), taU, ringU, bImporU, pesanUy, field('Target pemeriksaan per hari', target), prog, el('h3', '', 'Daftar unduhan buku besar hari ini'), tUy.w);
    // K04: deteksi mandiri dari saldo bulanan 218111 (kolom kode satker, tahun, bulan, saldo).
    const fiD = inp('file', { accept: '.csv,.tsv,.txt' }), taD = inp('textarea', { rows: 3, placeholder: 'Tempel saldo bulanan 218111: kode satker, tahun, bulan, saldo' }), ambang = inp('number', { min: 2, max: 12, value: 3 });
    fiD.id = 'kh-uy-deteksi-berkas'; taD.id = 'kh-uy-deteksi'; ambang.id = 'kh-uy-ambang';
    const tD = tabel(['Satker', 'Tahun', 'Nilai bertanda', 'Bulan cocok', 'Beruntun']), pmD = el('p', 'mi-msg'), bSimpanD = tombol('Simpan kandidat untuk diperiksa', 'mi-btn-utama'); bSimpanD.id = 'kh-uy-simpan-deteksi';
    let barisD = [], kandidat = [];
    const hitungD = () => {
      kandidat = deteksiUybdt(barisD, Math.max(2, +ambang.value || 3));
      isiTabel(tD.tb, kandidat.map((x) => [`${x.kode_satker} ${NAMA.get(x.kode_satker) || ''}`, String(x.tahun), fmt(x.nominal), x.bulan_cocok.map((b) => BLN[b - 1]).join(', ') + ` (${x.bulan_cocok.length} bulan)`, x.beruntun.length ? x.beruntun.map((b) => BLN[b - 1]).join('–') : 'Tidak berurutan']), barisD.length ? 'Tidak ada nilai yang berulang sebanyak ambang.' : 'Belum ada data saldo.', 5);
      pmD.textContent = barisD.length ? `${fmt(kandidat.length)} kandidat dari ${fmt(barisD.length)} baris saldo. Kandidat hanya untuk pemeriksaan internal dan belum menjadi tugas satker.` : '';
    };
    const bacaD = (t) => {
      const b = uraiCsv(t), h = (b[0] || []).map((x) => String(x).toLowerCase()), judul = h.some((x) => /kode|satker|tahun|bulan|saldo/.test(x));
      const ix = (re, d) => { const i = h.findIndex((x) => re.test(x)); return judul && i >= 0 ? i : d; };
      const iK = ix(/kode|satker/, 0), iT = ix(/tahun/, 1), iB = ix(/bulan/, 2), iS = ix(/saldo|nilai|nominal/, 3);
      barisD = b.slice(judul ? 1 : 0).map((r) => ({ kode_satker: String(r[iK] || '').trim(), tahun: +r[iT], bulan: +r[iB], saldo: angkaId(r[iS]) })).filter((x) => SATKER.has(x.kode_satker));
      hitungD();
    };
    fiD.addEventListener('change', async () => { const x = fiD.files && fiD.files[0]; if (x) bacaD(await x.text()); });
    taD.addEventListener('input', () => bacaD(taD.value)); ambang.addEventListener('input', hitungD);
    bSimpanD.addEventListener('click', async () => {
      if (!kandidat.length) { pmD.textContent = 'Belum ada kandidat.'; return; }
      bSimpanD.disabled = true; let baru = 0, lama = 0;
      for (const x of kandidat) {
        const { error } = await SB.from('uybdt_indikasi').insert({ kode_satker: x.kode_satker, tahun: x.tahun, bulan: x.bulan_cocok[x.bulan_cocok.length - 1], nominal: x.nominal, asal: 'Internal', sumber_berkas: (fiD.files && fiD.files[0] ? fiD.files[0].name : 'tempelan').slice(0, 200), deteksi: { bulan_cocok: x.bulan_cocok, beruntun: x.beruntun, ambang: x.ambang } });
        if (error) { if (/duplicate|unique/i.test(error.message || '')) lama++; else { pmD.textContent = salah(error); bSimpanD.disabled = false; return; } } else baru++;
      }
      bSimpanD.disabled = false; pmD.textContent = `${fmt(baru)} kandidat baru masuk pemeriksaan internal. ${fmt(lama)} sudah ada dan tidak diulang; riwayat pemeriksaannya tetap.`; muatUy();
    });
    const kDet = el('div', 'kd-kartu'); kDet.id = 'kh-uy-mandiri';
    kDet.append(el('h3', '', 'Deteksi mandiri dari saldo 218111'), el('p', 'kd-ket', 'Terpisah dari daftar Rocan. Nilai bertanda yang sama pada minimal tiga bulan berbeda dalam satu tahun menjadi kandidat. Nol dan kosong tidak dihitung. Saldo normal menjelang SP2D tidak otomatis bermasalah.'), field('Berkas saldo bulanan', fiD), taD, field('Ambang bulan berbeda', ambang), tD.w, pmD, bSimpanD);
    kUy.insertBefore(kDet, target.closest('label'));
    let calon = [];
    const bacaU = (t) => {
      const b = uraiCsv(t); if (!b.length) { calon = []; ringU.textContent = ''; return; }
      const h = b[0].map((x) => String(x).toLowerCase()), ix = (re, d) => { const i = h.findIndex((x) => re.test(x)); return i >= 0 ? i : d; };
      const ada = h.some((x) => /kode|satker/.test(x)), mulai = ada ? 1 : 0, iK = ix(/kode|satker/, 0), iT = ix(/tahun/, 1), iB = ix(/bulan/, 2), iN = ix(/nominal|nilai|saldo/, 3), iR = ix(/ref|bast|keterangan/, 4);
      const lihat = new Set(); let lewati = 0, ganda = 0;
      calon = b.slice(mulai).map((r) => ({ kode_satker: String(r[iK] || '').replace(/\D/g, '').padStart(6, '0').slice(-6), tahun: +r[iT], bulan: +r[iB], nominal: Number(String(r[iN] || '').replace(/\./g, '').replace(',', '.')), referensi: String(r[iR] || '').trim().slice(0, 300) || null }))
        .filter((x) => { const ok = SATKER.has(x.kode_satker) && x.tahun >= 2000 && x.bulan >= 1 && x.bulan <= 12 && isFinite(x.nominal) && x.nominal !== 0; if (!ok) { lewati++; return false; } const k = [x.kode_satker, x.tahun, x.bulan, x.nominal].join('|'); if (lihat.has(k)) { ganda++; return false; } lihat.add(k); return true; });
      ringU.textContent = `${fmt(calon.length)} indikasi dari ${fmt(new Set(calon.map((x) => x.kode_satker)).size)} satker. ${fmt(lewati)} baris dilewati (kode tidak dikenal, nol atau kosong), ${fmt(ganda)} baris ganda digabung.`;
    };
    fiU.addEventListener('change', async () => { const x = fiU.files && fiU.files[0]; if (x) { bacaU(await x.text()); fiU.dataset.nama = x.name; } });
    taU.addEventListener('input', () => bacaU(taU.value));
    bImporU.addEventListener('click', async () => {
      if (!calon.length) { pesanUy.textContent = 'Belum ada indikasi yang valid.'; return; }
      bImporU.disabled = true; let baru = 0, lama = 0;
      for (const x of calon) { const { error } = await SB.from('uybdt_indikasi').insert({ ...x, asal: sAsal.value, sumber_berkas: (fiU.dataset.nama || 'tempelan').slice(0, 200) }); if (error) { if (/duplicate|unique/i.test(error.message || '')) lama++; else { pesanUy.textContent = salah(error); bImporU.disabled = false; return; } } else baru++; }
      bImporU.disabled = false; pesanUy.textContent = `${fmt(baru)} indikasi baru tersimpan. ${fmt(lama)} sudah ada sebelumnya dan tidak diulang.`; calon = []; ringU.textContent = ''; taU.value = ''; muatUy();
    });
    const HASIL = [['saldo_masih_ada', 'Saldo masih ada'], ['ada_lawan', 'Ada transaksi lawan (kandidat)'], ['tidak_terbaca', 'Buku besar tidak terbaca'], ['tanpa_transaksi', 'Bulan tanpa transaksi'], ['ambigu', 'Kasus ambigu'], ['lainnya', 'Lainnya']];
    const STATUS = [['diperiksa', 'Diperiksa'], ['ditunda', 'Ditunda'], ['wajar', 'Wajar'], ['diteruskan', 'Teruskan ke satker'], ['selesai', 'Selesai']];
    const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const muatUy = async () => {
      const [a, p] = await Promise.all([SB.from('uybdt_indikasi').select('id,kode_satker,tahun,bulan,nominal,asal,referensi,status,created_at').order('kode_satker', { ascending: true }), SB.from('uybdt_periksa').select('indikasi_id,hasil,status_baru,created_at,oleh').order('id', { ascending: false }).limit(2000)]);
      if (a.error) { kUy.replaceChildren(el('h2', '', 'UYBDT Gantung'), el('p', '', 'UYBDT Gantung belum aktif di basis data. Jalankan migration tahap G.')); return; }
      const aktif = (a.data || []).filter((x) => ['baru', 'diperiksa', 'ditunda'].includes(x.status)), per = new Map();
      aktif.forEach((x) => { if (!per.has(x.kode_satker)) per.set(x.kode_satker, []); per.get(x.kode_satker).push(x); });
      const akhirPer = new Map(); (p.data || []).forEach((x) => { if (!akhirPer.has(x.indikasi_id)) akhirPer.set(x.indikasi_id, x); });
      const hariIni = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
      const diperiksaHariIni = new Set((p.data || []).filter((x) => new Date(x.created_at).toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' }) === hariIni).map((x) => (a.data || []).find((i) => i.id === x.indikasi_id)?.kode_satker).filter(Boolean));
      prog.textContent = `Hari ini ${fmt(diperiksaHariIni.size)} dari target ${fmt(target.value)} satker sudah diperiksa. ${fmt(per.size)} satker masih punya indikasi aktif.`;
      const urut = [...per].sort((x, y) => { const lx = Math.max(0, ...x[1].map((i) => new Date((akhirPer.get(i.id) || {}).created_at || 0).getTime())), ly = Math.max(0, ...y[1].map((i) => new Date((akhirPer.get(i.id) || {}).created_at || 0).getTime())); return lx - ly; });
      isiTabel(tUy.tb, urut.map(([kode, list]) => {
        const salin = tombol(kode, 'mi-konsul', async () => { try { await navigator.clipboard.writeText(kode); salin.textContent = 'Tersalin'; setTimeout(() => { salin.textContent = kode; }, 1500); } catch (e) { /* papan klip tidak tersedia */ } });
        const nama = el('span'); nama.append(salin, el('span', 'mi-note', ' ' + (NAMA.get(kode) || '')));
        const akhir = list.map((i) => akhirPer.get(i.id)).filter(Boolean).sort((x, y) => String(y.created_at).localeCompare(String(x.created_at)))[0];
        const aksi = tombol('Catat pemeriksaan', 'mi-btn2', () => catat(kode, list));
        return [nama, fmt(list.length), list.map((i) => `${BLN[i.bulan - 1]} ${i.tahun}: ${fmt(i.nominal)} (${i.asal}${i.status !== 'baru' ? ', ' + i.status : ''})`).join('; '), akhir ? tgl(akhir.created_at) : 'Belum', aksi];
      }), 'Tidak ada satker dengan indikasi aktif.', 5);
    };
    target.addEventListener('change', muatUy);
    const dlg = el('dialog', 'mi-dialog'); dlg.id = 'kh-uy-dlg'; (document.getElementById('mi-akar') || document.body).append(dlg);
    const catat = (kode, list) => {
      const sInd = pilih(list.map((i) => [String(i.id), `${BLN[i.bulan - 1]} ${i.tahun} · ${fmt(i.nominal)}${i.referensi ? ' · ' + i.referensi : ''}`]));
      const sHasil = pilih(HASIL), sSt = pilih(STATUS.filter(([v]) => superAdmin || ['diperiksa', 'ditunda'].includes(v)));
      const iBukti = inp('text', { maxLength: 500, placeholder: 'Contoh: BB 218111 Juli, hlm. 3, ref BAST 12/2026, 12 Jul 2026' }), iCat = inp('textarea', { maxLength: 2000, rows: 2 });
      const pm = el('p', 'mi-dialog-pesan'), simpan = tombol('Simpan', 'mi-btn-utama'), tutup = tombol('Tutup', 'mi-btn2', () => (dlg.close ? dlg.close() : dlg.removeAttribute('open')));
      simpan.addEventListener('click', async () => {
        simpan.disabled = true;
        const { error } = await SB.from('uybdt_periksa').insert({ indikasi_id: +sInd.value, hasil: sHasil.value, bukti: iBukti.value.trim() || null, status_baru: sSt.value, catatan: iCat.value.trim() || null });
        simpan.disabled = false;
        if (error) { pm.textContent = salah(error); return; }
        pm.textContent = 'Pemeriksaan tercatat.'; muatUy(); setTimeout(() => tutup.click(), 700);
      });
      const aksi = el('div', 'mi-dialog-aksi'); aksi.append(tutup, simpan);
      dlg.replaceChildren(el('h2', '', `Pemeriksaan UYBDT ${kode}`), field('Indikasi', sInd), field('Hasil pemeriksaan', sHasil), field('Bukti rujukan (tanggal, nominal, referensi, halaman PDF)', iBukti), field('Status sesudah pemeriksaan', sSt), field('Catatan', iCat), pm, aksi);
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    };
    let dimuat = false;
    const mulai = () => { if (dimuat || document.getElementById('hal-kelola').hidden) return; dimuat = true; muatMk(); muatUy(); };
    window.dash && window.dash.onData(mulai);
    new MutationObserver(mulai).observe(document.getElementById('hal-kelola'), { attributes: true, attributeFilter: ['hidden'] });
  }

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
      const [p, o, r, k] = await Promise.all([SB.from('mk_permintaan').select('id,judul,tenggat,perlu_verifikasi,status'), SB.from('mk_objek').select('id,permintaan_id,kode_satker'), SB.from('mk_respons').select('id,objek_id,jawaban,nominal,tanggal,penjelasan,created_at').order('id', { ascending: true }), SB.from('mk_keputusan').select('objek_id,respons_id,keputusan,created_at').order('id', { ascending: true })]);
      if (p.error) { kotak.hidden = true; return; }
      const P = new Map((p.data || []).map((x) => [x.id, x])), O = new Map((o.data || []).map((x) => [x.id, x]));
      const resp = new Map(); (r.data || []).forEach((x) => resp.set(x.objek_id, x));
      const kep = new Map(); (k.data || []).forEach((x) => kep.set(x.objek_id, x));
      let rows = [...resp.values()].map((x) => { const ob = O.get(x.objek_id), pr = ob && P.get(ob.permintaan_id), d = kep.get(x.objek_id); const st = !d || d.respons_id !== x.id ? 'tunggu' : d.keputusan === 'ditunda' ? 'ditunda' : 'selesai'; return { x, ob, pr, st }; })
        .filter((y) => y.ob && y.pr && y.pr.perlu_verifikasi && (sSt.value === 'semua' || y.st === sSt.value));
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
        return [`${NAMA.get(ob.kode_satker) || ''} (${ob.kode_satker})`, `${pr.judul}${pr.tenggat ? ' · tenggat ' + tglD(pr.tenggat) : ''}`, `${x.jawaban}${x.nominal != null ? ' · ' + fmt(x.nominal) : ''}${x.tanggal ? ' · ' + tglD(x.tanggal) : ''}`, x.penjelasan, tgl(x.created_at), a];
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
      const [p, o, r, k] = await Promise.all([SB.from('mk_permintaan').select('id,judul,asal,nomor,tanggal,arahan,opsi_jawaban,perlu_bukti,perlu_nominal,perlu_tanggal,tenggat,status,jenis,hitung_aktif').then((r) => (r.error && /jenis|hitung_aktif/.test(r.error.message || '') ? SB.from('mk_permintaan').select('id,judul,asal,nomor,tanggal,arahan,opsi_jawaban,perlu_bukti,perlu_nominal,perlu_tanggal,tenggat,status') : r)),
        SB.from('mk_objek').select('id,permintaan_id,kode_satker,rincian,arahan_objek'), SB.from('mk_respons').select('id,objek_id,jawaban,penjelasan,created_at').order('id', { ascending: true }), SB.from('mk_keputusan').select('objek_id,respons_id,keputusan,catatan,created_at').order('id', { ascending: true })]);
      if (!dipasang) { sec.prepend(kartu); dipasang = true; }
      // K01.3: gangguan layanan dibedakan dari nol permintaan, dengan jalur coba lagi.
      if ([p, o, r, k].some((x) => x.error)) { const ul = tombol('Coba lagi', 'mi-btn2', () => { kartu.replaceChildren(el('p', 'mi-note', 'Memuat permintaan khusus…')); muat(); }); kartu.hidden = false; kartu.replaceChildren(el('h2', '', 'Permintaan khusus'), el('p', 'mi-msg ak-warn', 'Permintaan khusus gagal dimuat. Ini gangguan sementara, bukan berarti tidak ada permintaan.'), ul); return; }
      if (!(p.data || []).length) { kartu.hidden = true; return; }
      const P = new Map((p.data || []).map((x) => [x.id, x])), resp = new Map(), kep = new Map();
      (r.data || []).forEach((x) => resp.set(x.objek_id, x)); (k.data || []).forEach((x) => kep.set(x.objek_id, x));
      const objek = (o.data || []).filter((x) => P.has(x.permintaan_id));
      kartu.hidden = !objek.length;
      const isi = objek.map((ob) => {
        const pr = P.get(ob.permintaan_id), a = resp.get(ob.id), d = kep.get(ob.id), w = el('details', 'ak-khusus-item');
        const status = (pr.jenis || 'tugas') === 'informasi' ? 'Informasi, tidak perlu dijawab' : d && a && d.respons_id === a.id ? { diterima: 'Diterima', dikembalikan: 'Dikembalikan, mohon perbaiki', ditunda: 'Sedang ditelaah', dilanjutkan: 'Sedang ditelaah' }[d.keputusan] : a ? 'Jawaban terkirim' : 'Belum dijawab';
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
        if ((pr.jenis || 'tugas') === 'tugas' && pr.status === 'terbit' && !(d && a && d.respons_id === a.id && d.keputusan === 'diterima')) {
          const sJ = pilih(pr.opsi_jawaban.map((x) => [x, x])), iN = inp('number', { step: 'any' }), iT = inp('date'), iP = inp('textarea', { rows: 2, maxLength: 3000 }), pm = el('p', 'mi-msg'), kirim = tombol('Kirim jawaban', 'mi-btn-utama');
          w.append(field('Jawaban', sJ)); if (pr.perlu_nominal) w.append(field('Nominal', iN)); if (pr.perlu_tanggal) w.append(field('Tanggal', iT));
          w.append(field('Penjelasan', iP)); if (pr.perlu_bukti) w.append(el('p', 'mi-note', 'Permintaan ini meminta bukti dukung. Sebutkan nomor dan tanggal dokumen di penjelasan, lalu kirim berkasnya sesuai arahan.'));
          kirim.addEventListener('click', async () => {
            if (iP.value.trim().length < 5) { pm.textContent = 'Tuliskan penjelasan.'; return; }
            kirim.disabled = true;
            const { error } = await SB.from('mk_respons').insert({ objek_id: ob.id, jawaban: sJ.value, nominal: pr.perlu_nominal && iN.value !== '' ? Number(iN.value) : null, tanggal: pr.perlu_tanggal && iT.value ? iT.value : null, penjelasan: iP.value.trim() });
            kirim.disabled = false; pm.textContent = error ? salah(error) : 'Jawaban terkirim.'; if (!error) muat();
          });
          w.append(kirim, pm);
        }
        return w;
      });
      // K03.2: hanya tugas yang diatur masuk hitungan aktif dan belum diterima yang dihitung; informasi tidak dihitung.
      const aktif = objek.filter((ob) => { const pr = P.get(ob.permintaan_id), a = resp.get(ob.id), d = kep.get(ob.id); return (pr.jenis || 'tugas') === 'tugas' && pr.hitung_aktif !== false && pr.status === 'terbit' && !(d && a && d.respons_id === a.id && d.keputusan === 'diterima'); }).length;
      kartu.replaceChildren(el('h2', '', `Permintaan khusus (${aktif} perlu dijawab)`), ...isi);
      window.AK.khususAktif = aktif;
    };
    let sekali = false;
    window.dash && window.dash.onData(() => { if (!sekali) { sekali = true; muat(); } });
  }
})();
