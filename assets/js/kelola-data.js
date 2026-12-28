/* Kelola Data (Batch III tahap B, III-296–307, 316–317, 421–435). Hanya untuk Super Admin.
   Alur: pilih berkas sumber Telaah MyIntress (HTML atau JSON mi-data), periksa isinya di peramban, unggah ke tabel antara,
   bandingkan dengan posisi aktif (tetap, baru, berubah nominal, tidak muncul lagi, ambigu), lalu terbitkan dalam satu
   transaksi di server. Paket lama disimpan dan bisa diterbitkan ulang. Isi berkas tidak dijalankan sebagai kode.
   Hak akses ditegakkan RLS dan fungsi basis data (migration 20261226100000_tahap_b_sumber.sql). */
(() => {
  const akar = document.getElementById('kd'), SB = window.akSupabase;
  if (!akar) return;
  const { el } = window.AK;
  const PENGURAI = 'kelola-data-1';
  const superAdmin = () => ((window.AK_AKSES || {}).peran || []).includes('super_admin');
  const fmt = (n) => Number(n || 0).toLocaleString('id-ID');
  const tgl = (v) => { try { return new Date(v).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' WIB'; } catch (e) { return String(v || ''); } };
  const tglPendek = (d) => { try { return new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return d || ''; } };
  const tabel = (kolom) => { const w = el('div', 'mi-tablewrap'), t = el('table', 'mi-table'), th = el('thead'), tr = el('tr'), tb = el('tbody'); kolom.forEach((k) => { const c = el('th', '', k); c.scope = 'col'; tr.append(c); }); th.append(tr); t.append(th, tb); w.append(t); return { w, tb }; };
  const isiBaris = (tb, rows, kosong, kolom) => {
    tb.replaceChildren(...(rows.length ? rows.map((cells) => { const tr = el('tr'); cells.forEach((v) => { const td = el('td'); if (v instanceof Node) td.append(v); else td.textContent = v == null ? '' : String(v); tr.append(td); }); return tr; })
      : [(() => { const tr = el('tr'), td = el('td', '', kosong); td.colSpan = kolom; tr.append(td); return tr; })()]));
  };
  const tombol = (label, kelas = 'mi-btn') => { const b = el('button', kelas, label); b.type = 'button'; return b; };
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

  /* ---------- Pengurai sumber (tidak menjalankan kode dari berkas) ---------- */
  const potongObjek = (teks, nama) => {
    const m = new RegExp('window\\.' + nama + '\\s*=\\s*').exec(teks); if (!m) return null;
    let i = m.index + m[0].length, d = 0, s = i, str = false, q = '';
    for (; i < teks.length; i++) {
      const c = teks[i];
      if (str) { if (c === '\\') { i++; continue; } if (c === q) str = false; continue; }
      if (c === '"' || c === "'") { str = true; q = c; continue; }
      if (c === '{' || c === '[') d++; else if (c === '}' || c === ']') { d--; if (d === 0) { i++; break; } }
    }
    return teks.slice(s, i);
  };
  const jsonLonggar = (t) => { try { return JSON.parse(t); } catch (e) { /* lanjut */ }
    try { return JSON.parse(t.replace(/'((?:[^'\\]|\\.)*)'/g, (_, x) => JSON.stringify(x.replace(/\\'/g, "'"))).replace(/([{,]\s*)([A-Za-z_][\w]*)\s*:/g, '$1"$2":')); } catch (e) { return null; } };
  const INTI = ['no', 'kode_kanwil', 'wilayah', 'kode_satker', 'nama_satker', 'status_rekon', 'kelompok_status', 'total'];
  const urai = (nama, teks) => {
    let meta = null, data = null;
    if (/^\s*\{/.test(teks)) { const o = jsonLonggar(teks); if (o) { meta = o.meta; data = o.data || o; } }
    else { const mt = potongObjek(teks, 'MI_META'), dt = potongObjek(teks, 'MI_DATA'); meta = mt && jsonLonggar(mt); data = dt && jsonLonggar(dt); }
    const galat = [];
    if (!data || !Array.isArray(data.rekap) || !Array.isArray(data.rincian)) return { nama, galat: ['Bukan berkas Telaah MyIntress: MI_DATA (rekap dan rincian) tidak ditemukan.'] };
    const kode = new Set();
    data.rekap.forEach((r, i) => { const k = String(r.kode_satker || '').trim(); if (!/^\d{6}$/.test(k)) galat.push(`Rekap baris ${i + 1}: kode satker "${k}" tidak 6 angka.`); else if (kode.has(k)) galat.push(`Rekap baris ${i + 1}: kode satker ${k} ganda.`); kode.add(k); if (!r.nama_satker) galat.push(`Rekap baris ${i + 1}: nama satker kosong.`); });
    data.rincian.forEach((r, i) => { const k = String(r.kode_satker || '').trim(); if (!kode.has(k)) galat.push(`Rincian baris ${i + 1}: satker ${k || '(kosong)'} tidak ada di rekap.`); if (!r.jenis) galat.push(`Rincian baris ${i + 1}: jenis kosong.`); if (r.nilai != null && r.nilai !== '' && !Number.isFinite(Number(r.nilai))) galat.push(`Rincian baris ${i + 1}: nilai "${r.nilai}" bukan angka.`); });
    const posisi = meta && /^\d{4}-\d{2}-\d{2}$/.test(String(meta.posisi || '')) ? meta.posisi : '';
    const perJenis = {}; data.rincian.forEach((r) => { perJenis[r.jenis] = (perJenis[r.jenis] || 0) + 1; });
    return { nama, galat: galat.slice(0, 20), jumlahGalat: galat.length, posisi, jam: (meta && meta.jam) || '', contoh: !!(meta && meta.contoh === true), data, perJenis };
  };
  const sidik = async (buf) => { const h = await crypto.subtle.digest('SHA-256', buf); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join(''); };

  /* ---------- Tampilan ---------- */
  const kepala = el('header', 'reg-kepala'); kepala.append(el('h1', 'mi-h1', 'Kelola Data'), el('p', '', 'Impor dan terbitkan data monitoring nasional. Hanya Super Admin. Setiap penerbitan tercatat dan versi sebelumnya bisa dipulihkan.'));
  const kAktif = el('section', 'mi-card kd-kartu'); kAktif.id = 'kd-aktif';
  const kImpor = el('section', 'mi-card kd-kartu');
  const masukan = el('input'); masukan.type = 'file'; masukan.accept = '.html,.htm,.json'; masukan.multiple = true; masukan.id = 'kd-berkas';
  const lMasukan = el('label', 'kd-unggah'); lMasukan.append(el('span', '', 'Pilih berkas Telaah MyIntress (HTML atau mi-data.json). Bisa beberapa sekaligus; satu yang diterbitkan.'), masukan);
  const daftarBerkas = el('div', 'kd-daftar'); daftarBerkas.id = 'kd-daftar';
  const lPosisi = el('label', 'kd-posisi'), iPosisi = el('input'); iPosisi.type = 'date'; iPosisi.id = 'kd-posisi'; lPosisi.append(el('span', '', 'Posisi data menurut sumber'), iPosisi); lPosisi.hidden = true;
  const bUnggah = tombol('Unggah dan bandingkan', 'mi-btn-utama'); bUnggah.id = 'kd-unggah'; bUnggah.hidden = true;
  const hasil = el('div', 'kd-hasil'); hasil.id = 'kd-hasil';
  const pesan = el('p', 'mi-msg'); pesan.id = 'kd-pesan'; pesan.setAttribute('role', 'status');
  kImpor.append(el('h2', '', 'Impor sumber Monitor'), lMasukan, daftarBerkas, lPosisi, bUnggah, hasil, pesan);
  const kRiwayat = el('section', 'mi-card kd-kartu'), tRiwayat = tabel(['Posisi', 'Berkas', 'Status', 'Ringkasan', 'Waktu', '']);
  kRiwayat.append(el('h2', '', 'Riwayat impor'), tRiwayat.w);
  const kMaster = el('section', 'mi-card kd-kartu'); kMaster.id = 'kd-master';
  akar.replaceChildren(kepala, kAktif, kImpor, kRiwayat, kMaster);

  let paket = [], aktif = null, terpilih = null, draf = null, profil = new Map();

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
      if (x.status === 'arsip') { const b = tombol('Terbitkan ulang'); b.dataset.paket = x.id; b.addEventListener('click', () => bandingkan(x.id, true)); aksi.append(b); }
      return [tglPendek(x.posisi), x.nama_berkas || '-', { draf: 'Draf', aktif: 'Aktif', arsip: 'Arsip', batal: 'Dibatalkan' }[x.status] || x.status, ring, tgl(x.diterbitkan_at || x.created_at), aksi];
    }), 'Belum ada impor.', 6);
    return true;
  };

  /* Langkah 1: baca berkas di peramban. */
  let hasilBaca = [];
  masukan.addEventListener('change', async () => {
    pesan.textContent = ''; hasil.replaceChildren(); draf = null; terpilih = null;
    hasilBaca = [];
    for (const f of masukan.files) {
      try { const buf = await f.arrayBuffer(); const r = urai(f.name, new TextDecoder('utf-8').decode(buf)); r.sidik = await sidik(buf); r.ukuran = f.size; hasilBaca.push(r); }
      catch (e) { hasilBaca.push({ nama: f.name, galat: ['Berkas tidak bisa dibaca.'] }); }
    }
    gambarBerkas();
  });
  const gambarBerkas = () => {
    daftarBerkas.replaceChildren(...hasilBaca.map((r, i) => {
      const w = el('div', 'kd-berkas' + (r.galat.length ? ' kd-gagal' : ''));
      const radio = el('input'); radio.type = 'radio'; radio.name = 'kd-pilih'; radio.value = String(i); radio.disabled = !!r.galat.length || !r.data; radio.checked = !radio.disabled && !hasilBaca.slice(0, i).some((x) => !x.galat.length);
      radio.addEventListener('change', () => pilih(i));
      const l = el('label'); l.append(radio, el('b', '', r.nama));
      w.append(l);
      if (r.data) w.append(el('p', '', `Posisi ${r.posisi ? tglPendek(r.posisi) : 'tidak terbaca'}${r.jam ? ' · ' + r.jam : ''} · ${fmt(r.data.rekap.length)} satker · ${fmt(r.data.rincian.length)} rincian${r.contoh ? ' · data contoh' : ''}`));
      if (r.galat.length) { const ul = el('ul', 'kd-galat'); r.galat.forEach((g) => ul.append(el('li', '', g))); if (r.jumlahGalat > r.galat.length) ul.append(el('li', '', `dan ${fmt(r.jumlahGalat - r.galat.length)} kesalahan lain.`)); w.append(ul); }
      return w;
    }));
    const pertama = hasilBaca.findIndex((r) => !r.galat.length && r.data);
    if (pertama >= 0) pilih(pertama); else { lPosisi.hidden = true; bUnggah.hidden = true; }
  };
  const pilih = (i) => { terpilih = hasilBaca[i]; iPosisi.value = terpilih.posisi || ''; lPosisi.hidden = false; bUnggah.hidden = false; hasil.replaceChildren(); };

  /* Langkah 2: unggah ke tabel antara, lalu bandingkan. */
  const potong = (arr, n) => { const o = []; for (let i = 0; i < arr.length; i += n) o.push(arr.slice(i, i + n)); return o; };
  bUnggah.addEventListener('click', async () => {
    if (!terpilih) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iPosisi.value)) { pesan.textContent = 'Isi posisi data sesuai sumber. Posisi tidak ditebak dari waktu unggah.'; iPosisi.focus(); return; }
    bUnggah.disabled = true; pesan.textContent = 'Mengunggah ke tabel antara…';
    try {
      const d = terpilih.data;
      const ins = await SB.from('impor_paket').insert({ nama_berkas: terpilih.nama.slice(0, 200), sidik: terpilih.sidik, posisi: iPosisi.value, jam: String(terpilih.jam || '').slice(0, 40) || null, contoh: terpilih.contoh, versi_pengurai: PENGURAI, jumlah_satker: d.rekap.length, jumlah_rincian: d.rincian.length }).select('id').single();
      if (ins.error || !ins.data) throw ins.error || new Error('Paket tidak terbuat');
      const id = ins.data.id;
      for (const kel of potong(d.rekap, 400)) {
        const r = await SB.from('impor_satker').insert(kel.map((x) => { const jumlah = {}; for (const [k, v] of Object.entries(x)) if (!INTI.includes(k)) jumlah[k] = v;
          return { paket_id: id, no: x.no == null ? null : Number(x.no), kode_satker: String(x.kode_satker).trim(), nama_satker: String(x.nama_satker || ''), kode_kanwil: String(x.kode_kanwil == null ? '-' : x.kode_kanwil), wilayah: String(x.wilayah || '-'), status_rekon: x.status_rekon || null, kelompok_status: x.kelompok_status || null, jumlah, total: Number(x.total) || 0 }; }));
        if (r.error) throw r.error;
      }
      let urut = 0;
      for (const kel of potong(d.rincian, 500)) {
        const r = await SB.from('impor_rincian').insert(kel.map((x) => ({ paket_id: id, urut: ++urut, kode_satker: String(x.kode_satker).trim(), jenis: String(x.jenis), dokumen: x.dokumen == null ? null : String(x.dokumen), tanggal: x.tanggal == null ? null : String(x.tanggal), uraian: x.uraian == null ? null : String(x.uraian), nilai: x.nilai === null || x.nilai === '' || x.nilai === undefined ? null : Number(x.nilai), tindakan: x.tindakan == null ? null : String(x.tindakan) })));
        if (r.error) throw r.error;
        pesan.textContent = `Mengunggah rincian ${fmt(Math.min(urut, d.rincian.length))} dari ${fmt(d.rincian.length)}…`;
      }
      draf = id; await muat(); await bandingkan(id, false);
    } catch (e) { pesan.textContent = pesanGalat(e) + ' Posisi aktif tidak berubah.'; }
    finally { bUnggah.disabled = false; }
  });

  const bandingkan = async (id, pulihkan) => {
    pesan.textContent = 'Membandingkan dengan posisi aktif…';
    const { data: r, error } = await SB.rpc('bandingkan_impor', { p_paket: id });
    if (error || !r) { pesan.textContent = pesanGalat(error); return; }
    pesan.textContent = '';
    const tb = tabel(['Ukuran', 'Jumlah']);
    isiBaris(tb.tb, [['Satker', fmt(r.satker)], ['Rincian', fmt(r.rincian)], ['Tetap (sama dengan posisi aktif)', fmt(r.tetap)], ['Baru', fmt(r.baru)], ['Berubah nominal', fmt(r.berubah)], ['Tidak muncul lagi', fmt(r.hilang)], ['Kunci ganda, perlu ditinjau', fmt(r.ambigu)]], '', 2);
    const peringatan = el('ul', 'kd-galat');
    if (r.lebih_lama) peringatan.append(el('li', '', `Posisi paket (${tglPendek(r.posisi)}) lebih lama dari posisi aktif (${tglPendek(r.posisi_aktif)}).`));
    if (r.sidik_sama_aktif) peringatan.append(el('li', '', 'Isi berkas sama persis dengan paket yang sedang aktif. Penerbitan tidak diperlukan.'));
    if (r.satker_tanpa_rekap) peringatan.append(el('li', '', `${fmt(r.satker_tanpa_rekap)} satker di rincian tidak ada di rekap.`));
    const lama = el('label', 'kd-izin'), cLama = el('input'); cLama.type = 'checkbox'; cLama.id = 'kd-izin-lama'; lama.append(cLama, ' Saya memang memulihkan posisi yang lebih lama'); lama.hidden = !r.lebih_lama;
    const bTerbit = tombol(pulihkan ? 'Terbitkan ulang paket ini' : 'Terbitkan', 'mi-btn-utama'); bTerbit.id = 'kd-terbit';
    bTerbit.disabled = !!r.sidik_sama_aktif || !!r.satker_tanpa_rekap;
    yakin(bTerbit, bTerbit.textContent, async () => {
      const { data: t, error: e } = await SB.rpc('terbitkan_impor', { p_paket: id, p_paket_aktif: aktif ? aktif.id : null, p_izinkan_lebih_lama: cLama.checked });
      if (e) { pesan.textContent = pesanGalat(e); return; }
      pesan.textContent = t && t.status === 'sudah_aktif' ? 'Paket ini sudah aktif.' : 'Data monitoring terbit. Halaman dimuat ulang agar semua angka memakai posisi baru.';
      draf = null; setTimeout(() => location.reload(), 1500);
    });
    const aksi = el('div', 'kd-aksi'); aksi.append(bTerbit);
    if (!pulihkan && draf === id) {
      const bBatal = tombol('Batalkan draf'); bBatal.id = 'kd-batal';
      yakin(bBatal, 'Batalkan draf', async () => { const { error: e } = await SB.from('impor_paket').update({ status: 'batal' }).eq('id', id); pesan.textContent = e ? pesanGalat(e) : 'Draf dibatalkan. Posisi aktif tidak berubah.'; hasil.replaceChildren(); draf = null; await muat(); });
      aksi.append(bBatal);
    }
    const judul = el('h3', '', pulihkan ? 'Pratinjau pemulihan' : 'Pratinjau sebelum terbit');
    hasil.replaceChildren(judul, tb.w, ...(peringatan.childElementCount ? [peringatan] : []), lama, aksi);
    hasil.scrollIntoView?.({ block: 'nearest' });
  };

  /* ---------- Master instruksi per kode akun (III-429–435, III-463, UI07) ---------- */
  const LABEL_ST = { aktif: 'Aktif', khusus: 'Khusus', ditunda: 'Ditunda', nonaktif: 'Nonaktif' };
  const mst = { q: '', status: '', periode: '' };
  const gambarMaster = async () => {
    kMaster.replaceChildren(el('h2', '', 'Master instruksi per akun'));
    const muatEl = el('p', 'kd-ket', 'Memuat master instruksi…'); muatEl.setAttribute('role', 'status'); kMaster.append(muatEl);
    let data = null, error = null;
    try { ({ data, error } = await SB.from('master_instruksi').select('id,kode_akun,jenis,instruksi,kondisi,status,berlaku_mulai,berlaku_sampai,versi,alasan,konflik,created_at').order('kode_akun', { ascending: true })); } catch (e) { error = e; }
    muatEl.remove();
    if (error) {
      // Bedakan instalasi yang belum dimigrasi dari gangguan baca sesaat.
      const belum = /does not exist|relation|column .*konflik/i.test(error.message || '');
      const p = el('p', 'mi-msg mi-gagal', belum ? 'Master instruksi belum terpasang di basis data ini. Jalankan migrasi III-477 (20261228100000_iii477_master53.sql).' : 'Master instruksi gagal dimuat. Data tidak berubah.');
      const ulang = el('button', 'mi-btn2', 'Coba lagi'); ulang.type = 'button'; ulang.addEventListener('click', gambarMaster);
      kMaster.append(p, ...(belum ? [] : [ulang])); return;
    }
    const terbaru = new Map(); (data || []).forEach((m) => { const k = m.kode_akun + '|' + m.jenis; if (!terbaru.has(k) || terbaru.get(k).versi < m.versi) terbaru.set(k, m); });
    const versiPer = new Map(); (data || []).forEach((m) => versiPer.set(m.kode_akun, (versiPer.get(m.kode_akun) || 0) + 1));
    const semua = [...terbaru.values()];
    const hitung = (st) => semua.filter((m) => m.status === st).length;
    kMaster.append(el('p', 'kd-ket', `${semua.length} kode · ${hitung('aktif')} aktif · ${hitung('khusus')} khusus · ${hitung('nonaktif')} nonaktif${hitung('ditunda') ? ' · ' + hitung('ditunda') + ' ditunda' : ''}. Kebijakan aktif hanya menimbulkan tugas bila posisi yang diimpor memenuhi pemicunya. Setiap perubahan membuat versi baru; instruksi yang sudah terbit tetap menyimpan versi saat itu.`));
    const konflik = semua.filter((m) => m.konflik);
    if (konflik.length) kMaster.append(el('p', 'mi-msg ak-warn', `Isi ${konflik.length} kode berbeda dari master III-477: ${konflik.map((m) => m.kode_akun).join(', ')}. Versi tersimpan tetap berlaku sampai Anda menyimpan versi baru.`));

    // Saringan: pencarian kode/nama, status, periode berlaku.
    const bar = el('div', 'kd-master-saring');
    const cari = el('input', 'ak-input'); cari.type = 'search'; cari.id = 'kd-master-cari'; cari.placeholder = 'Cari kode atau nama akun'; cari.value = mst.q; cari.setAttribute('aria-label', 'Cari kode atau nama akun');
    const sSt = el('select', 'ak-select'); sSt.id = 'kd-master-status'; sSt.setAttribute('aria-label', 'Saring status'); [['', 'Semua status'], ['aktif', 'Aktif'], ['khusus', 'Khusus'], ['nonaktif', 'Nonaktif'], ['ditunda', 'Ditunda']].forEach(([v, l]) => sSt.append(new Option(l, v))); sSt.value = mst.status;
    const iPer = el('input', 'ak-input'); iPer.type = 'month'; iPer.id = 'kd-master-periode'; iPer.value = mst.periode; iPer.setAttribute('aria-label', 'Berlaku pada bulan');
    const lPer = el('label', 'kd-inline'); lPer.append(el('span', '', 'Berlaku pada'), iPer);
    bar.append(cari, sSt, lPer);
    const info = el('p', 'kd-ket'); info.setAttribute('aria-live', 'polite');
    const t = tabel(['Kode', 'Nama sumber', 'Status', 'Tindakan · daduk', 'Instruksi untuk satker', 'Berlaku', 'Versi']);
    const gambarTabel = () => {
      const qv = mst.q.trim().toLowerCase();
      const hari = mst.periode ? mst.periode + '-01' : null;
      const rows = semua.filter((m) => (!qv || m.kode_akun.includes(qv) || ((m.kondisi || {}).nama_sumber || '').toLowerCase().includes(qv))
        && (!mst.status || m.status === mst.status)
        && (!hari || ((!m.berlaku_mulai || m.berlaku_mulai <= hari) && (!m.berlaku_sampai || m.berlaku_sampai >= hari))));
      info.textContent = rows.length === semua.length ? `Menampilkan semua ${semua.length} kode.` : `Menampilkan ${rows.length} dari ${semua.length} kode.`;
      isiBaris(t.tb, rows.map((m) => { const k = m.kondisi || {}; return [m.kode_akun + (m.konflik ? ' ⚑' : ''), k.nama_sumber || '–', LABEL_ST[m.status] || m.status, [k.tindakan, k.daduk && k.daduk !== '—' ? 'daduk ' + k.daduk.toLowerCase() : ''].filter(Boolean).join(' · ') || '–', m.status === 'aktif' ? (m.instruksi || '–') : m.status === 'khusus' ? 'Pemeriksaan internal, tanpa tugas rutin' : 'Tidak terbit', [m.berlaku_mulai, m.berlaku_sampai].filter(Boolean).join(' s.d. ') || 'tanpa batas', 'v' + m.versi + (versiPer.get(m.kode_akun) > 1 ? ` (${versiPer.get(m.kode_akun)} versi)` : '')]; }),
        semua.length ? 'Tidak ada kode yang cocok dengan saringan. Ubah atau kosongkan pencarian.' : 'Belum ada aturan.', 7);
    };
    cari.addEventListener('input', () => { mst.q = cari.value; gambarTabel(); });
    sSt.addEventListener('change', () => { mst.status = sSt.value; gambarTabel(); });
    iPer.addEventListener('change', () => { mst.periode = iPer.value; gambarTabel(); });
    gambarTabel();

    // Formulir versi baru: label di atas, tinggi kontrol satu baris seragam, galat di dekat isian.
    const f = el('form', 'kd-master-form'); f.noValidate = true;
    const isian = (nama, label, tipe = 'text', extra = {}) => { const l = el('label', 'kd-field'), i = el(tipe === 'textarea' ? 'textarea' : 'input', tipe === 'textarea' ? 'ak-input kd-area' : 'ak-input'); if (tipe !== 'textarea') i.type = tipe; i.name = nama; i.id = 'kd-m-' + nama; Object.assign(i, extra); l.append(el('span', '', label), i); return l; };
    const lStatus = el('label', 'kd-field'), sStatus = el('select', 'ak-select'); sStatus.name = 'status'; sStatus.id = 'kd-m-status'; [['aktif', 'Aktif'], ['khusus', 'Khusus'], ['ditunda', 'Ditunda'], ['nonaktif', 'Nonaktif']].forEach(([v, l]) => sStatus.append(new Option(l, v))); lStatus.append(el('span', '', 'Status'), sStatus);
    const simpan = el('button', 'mi-btn-utama', 'Simpan versi baru'); simpan.type = 'submit';
    const pm = el('p', 'mi-msg'); pm.setAttribute('role', 'status');
    const kisi = el('div', 'kd-master-kisi');
    kisi.append(isian('kode_akun', 'Kode akun (6 angka)', 'text', { inputMode: 'numeric', maxLength: 6, autocomplete: 'off' }), lStatus, isian('berlaku_mulai', 'Berlaku mulai', 'date'), isian('berlaku_sampai', 'Berlaku sampai', 'date'),
      isian('instruksi', 'Instruksi untuk satker (1–2 kalimat, mulai dengan kata kerja)', 'textarea', { maxLength: 600, rows: 2 }), isian('alasan', 'Alasan perubahan', 'text', { maxLength: 300 }));
    const aksi = el('div', 'kd-master-aksi'); aksi.append(simpan, pm);
    f.append(kisi, aksi);
    f.querySelector('#kd-m-kode_akun').addEventListener('change', (e) => { const m = terbaru.get(e.target.value + '|Telaah Akun'); if (m) { f.instruksi.value = m.instruksi || ''; sStatus.value = m.status; } });
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); const v = Object.fromEntries(new FormData(f));
      const galat = (t, nama) => { pm.textContent = t; pm.className = 'mi-msg mi-gagal'; if (nama) f.querySelector('#kd-m-' + nama).focus(); };
      if (!/^\d{6}$/.test(v.kode_akun || '')) return galat('Kode akun terdiri dari 6 angka.', 'kode_akun');
      if (v.status === 'aktif' && (v.instruksi || '').trim().length < 5) return galat('Aturan aktif harus berisi instruksi.', 'instruksi');
      if (v.berlaku_mulai && v.berlaku_sampai && v.berlaku_sampai < v.berlaku_mulai) return galat('Tanggal berlaku sampai tidak boleh sebelum tanggal mulai.', 'berlaku_sampai');
      if ((v.alasan || '').trim().length < 5) return galat('Tuliskan alasan perubahan.', 'alasan');
      simpan.disabled = true;
      const { error: er } = await SB.from('master_instruksi').insert({ kode_akun: v.kode_akun, instruksi: (v.instruksi || '').trim() || null, status: v.status, berlaku_mulai: v.berlaku_mulai || null, berlaku_sampai: v.berlaku_sampai || null, alasan: v.alasan.trim() });
      simpan.disabled = false;
      if (er) return galat(pesanGalat(er));
      pm.textContent = 'Versi baru tersimpan.'; pm.className = 'mi-msg'; f.reset(); gambarMaster();
    });
    kMaster.append(bar, info, t.w, el('h3', '', 'Tambah atau ubah aturan'), f);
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
