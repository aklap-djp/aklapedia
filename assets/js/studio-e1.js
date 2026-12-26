/* Batch III tahap F: LK Eselon I bersama (III-196–210, 458–461). Untuk Admin Aklap dan Super Admin.
   Satu paket sumber aktif per periode (hanya Super Admin yang mengunggah dan mengaktifkan). Studio dibuka dalam mode e1:
   angka dari sumber aktif dan terkunci, narasi disimpan per kunci ke server dengan nomor versi, sehingga dua penyusun
   di bagian berbeda tidak saling menimpa. Hak akses ditegakkan RLS dan fungsi basis data (20261226120000_tahap_f_lk_pusat.sql). */
(() => {
  const akar = document.getElementById('e1'), SB = window.akSupabase;
  if (!akar || !window.AK) return;
  const { el } = window.AK;
  const peran = (window.AK_AKSES || {}).peran || [];
  const superAdmin = peran.includes('super_admin'), boleh = superAdmin || peran.includes('admin_aklap');
  const NAMA = { S1: 'Semester I', TW3: 'Triwulan III', T: 'Tahunan (unaudited)', TA: 'Tahunan (audited)' };
  const labelPeriode = (p) => { const m = /^(\d{4})-(S1|TW3|T|TA)$/.exec(p || ''); return m ? `${NAMA[m[2]]} ${m[1]}` : p; };
  const tgl = (v) => { try { return new Date(v).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' WIB'; } catch (e) { return String(v || ''); } };
  const tglD = (d) => { try { return new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return d || ''; } };
  const tombol = (t, k = 'mi-btn2') => { const b = el('button', k, t); b.type = 'button'; return b; };
  const tabel = (kolom) => { const w = el('div', 'mi-tablewrap'), t = el('table', 'mi-table'), th = el('thead'), tr = el('tr'), tb = el('tbody'); kolom.forEach((k) => { const c = el('th', '', k); c.scope = 'col'; tr.append(c); }); th.append(tr); t.append(th, tb); w.append(t); return { w, tb }; };
  const isiTabel = (tb, rows, kosong, n) => tb.replaceChildren(...(rows.length ? rows.map((r) => { const tr = el('tr'); r.forEach((v) => { const td = el('td'); if (v instanceof Node) td.append(v); else td.textContent = v == null ? '' : String(v); tr.append(td); }); return tr; }) : [(() => { const tr = el('tr'), td = el('td', '', kosong); td.colSpan = n; tr.append(td); return tr; })()]));
  const sidik = async (buf) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map((b) => b.toString(16).padStart(2, '0')).join('');

  const kepala = el('header', 'reg-kepala'); kepala.append(el('h1', 'mi-h1', 'LK Eselon I'), el('p', '', 'Penyusunan bersama LK Direktorat Jenderal Pajak. Semua penyusun memakai satu paket sumber aktif per periode.'));
  if (!boleh || !SB) { akar.replaceChildren(kepala, el('p', 'mi-card', 'Halaman ini untuk Admin Aklap dan Super Admin.')); return; }
  const bar = el('div', 'mi-card ak-e1-bar'), sPer = el('select', 'ak-select'); sPer.id = 'e1-periode'; sPer.setAttribute('aria-label', 'Periode');
  const thn = new Date().getFullYear(); const opsi = [];
  [thn, thn - 1].forEach((y) => ['T', 'TA', 'TW3', 'S1'].forEach((k) => opsi.push(`${y}-${k}`)));
  opsi.forEach((p) => sPer.append(new Option(labelPeriode(p), p)));
  const info = el('dl', 'kd-dl'); info.id = 'e1-versi';
  const hadir = el('p', 'mi-note'); hadir.id = 'e1-hadir';
  const tinjau = el('p', 'mi-msg'); tinjau.id = 'e1-tinjau'; tinjau.hidden = true;
  const pesan = el('p', 'mi-msg'); pesan.id = 'e1-pesan'; pesan.setAttribute('role', 'status');
  bar.append(el('label', '', 'Periode '), sPer, info, hadir, tinjau, pesan);

  /* Unggah sumber: Super Admin saja (III-458). Berkas = draf Studio (JSON) hasil Impor MyIntress/SAKTI tingkat Eselon I. */
  const kSumber = el('section', 'mi-card'); kSumber.hidden = !superAdmin;
  const fi = el('input'); fi.type = 'file'; fi.accept = '.json'; fi.id = 'e1-berkas';
  const iPos = el('input'); iPos.type = 'date'; iPos.id = 'e1-posisi';
  const bUnggah = tombol('Unggah sebagai draf', 'mi-btn-utama'); bUnggah.id = 'e1-unggah';
  const lF = el('label', 'kd-unggah'); lF.append(el('span', '', 'Draf Studio (JSON) yang angkanya diimpor dari cetakan MyIntress atau SAKTI tingkat Eselon I'), fi);
  const lP = el('label', 'kd-posisi'); lP.append(el('span', '', 'Posisi data sumber'), iPos);
  const tRiw = tabel(['Versi', 'Posisi data', 'Diunggah', 'Pengunggah', 'Status', '']);
  kSumber.append(el('h2', '', 'Sumber LK Eselon I'), lF, lP, bUnggah, tRiw.w);
  const kRiwSumber = el('section', 'mi-card'); kRiwSumber.hidden = superAdmin; const tRiw2 = tabel(['Versi', 'Posisi data', 'Diunggah', 'Pengunggah', 'Status']); kRiwSumber.append(el('h2', '', 'Riwayat sumber'), tRiw2.w);

  const frame = el('iframe'); frame.title = 'Penyusunan LK Eselon I'; frame.id = 'e1-frame'; frame.className = 'ak-e1-frame';
  const kosong = el('p', 'mi-card'); kosong.id = 'e1-kosong';
  const kKom = el('section', 'mi-card'), daftarKom = el('ol', 'ak-riwayat'), ta = el('textarea'), bKom = tombol('Kirim komentar');
  ta.maxLength = 2000; ta.rows = 2; ta.placeholder = 'Catatan untuk tim penyusun'; ta.id = 'e1-komentar'; bKom.id = 'e1-kirim-komentar';
  kKom.append(el('h2', '', 'Komentar tim'), daftarKom, ta, bKom);
  const kUbah = el('section', 'mi-card'), tUbah = tabel(['Waktu', 'Isian', 'Penyusun', 'Versi']); kUbah.append(el('h2', '', 'Perubahan terakhir'), tUbah.w);
  akar.replaceChildren(kepala, bar, kSumber, kRiwSumber, kosong, frame, kKom, kUbah);

  let periode = '', sumber = [], aktif = null, versi = new Map(), orang = new Map();
  const nama = (id) => orang.get(id) || 'penyusun';
  try { const s = localStorage.getItem('ak-e1-periode'); if (s && opsi.includes(s)) sPer.value = s; } catch (e) { /* abaikan */ }

  const muatSumber = async () => {
    const { data } = await SB.from('lk_e1_sumber').select('id,periode,nama_berkas,posisi,status,diunggah_oleh,created_at,diaktifkan_at').eq('periode', periode).order('id', { ascending: false });
    sumber = data || []; aktif = sumber.find((x) => x.status === 'aktif') || null;
    info.replaceChildren(...(aktif ? [['ID versi aktif', 'V' + aktif.id], ['Posisi data', tglD(aktif.posisi)], ['Diunggah', tgl(aktif.created_at)], ['Pengunggah', nama(aktif.diunggah_oleh)], ['Diaktifkan', aktif.diaktifkan_at ? tgl(aktif.diaktifkan_at) : '-']]
      : [['Sumber aktif', 'Belum ada untuk periode ini']]).flatMap(([a, b]) => [el('dt', '', a), el('dd', '', b)]));
    const baris = (x, aksi) => ['V' + x.id, tglD(x.posisi), tgl(x.created_at), nama(x.diunggah_oleh), { draf: 'Draf', aktif: 'Aktif', arsip: 'Arsip', batal: 'Dibatalkan' }[x.status], ...(aksi ? [aksi] : [])];
    isiTabel(tRiw.tb, sumber.map((x) => {
      const a = el('span'); if (x.status !== 'aktif' && x.status !== 'batal') { const b = tombol(x.status === 'arsip' ? 'Aktifkan ulang' : 'Aktifkan'); b.dataset.sumber = x.id; b.addEventListener('click', () => aktifkan(x, b)); a.append(b); }
      return baris(x, a);
    }), 'Belum ada sumber untuk periode ini.', 6);
    isiTabel(tRiw2.tb, sumber.map((x) => baris(x)), 'Belum ada sumber untuk periode ini.', 5);
  };
  let tunggu = null;
  const aktifkan = async (x, b) => {
    if (tunggu !== x.id) { tunggu = x.id; b.textContent = 'Yakin? Klik sekali lagi'; setTimeout(() => { if (tunggu === x.id) { tunggu = null; b.textContent = 'Aktifkan'; } }, 6000); return; }
    tunggu = null; b.disabled = true;
    const lama = aktif && x.posisi < aktif.posisi;
    const { data, error } = await SB.rpc('aktifkan_sumber_e1', { p_sumber: x.id, p_aktif_lama: aktif ? aktif.id : null, p_izinkan_lebih_lama: !!lama });
    b.disabled = false;
    if (error) { pesan.textContent = /diganti orang lain/.test(error.message || '') ? 'Sumber aktif sudah diganti Super Admin lain. Halaman dimuat ulang.' : 'Aktivasi gagal: ' + (error.message || ''); await muat(); return; }
    const n = (Array.isArray(data) ? data[0] : data) || {};
    pesan.textContent = `Sumber V${x.id} aktif.` + (n.narasi_ditandai ? ` ${n.narasi_ditandai} isian ditandai perlu ditinjau karena sumber berganti.` : '');
    await muat();
  };
  bUnggah.addEventListener('click', async () => {
    const f = fi.files && fi.files[0];
    if (!f) { pesan.textContent = 'Pilih berkas draf Studio (JSON).'; return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iPos.value)) { pesan.textContent = 'Isi posisi data sesuai sumber.'; return; }
    let isi; const buf = await f.arrayBuffer();
    try { isi = JSON.parse(new TextDecoder().decode(buf)); } catch (e) { pesan.textContent = 'Berkas bukan JSON draf Studio.'; return; }
    if (!isi || typeof isi.n !== 'object' || !Object.keys(isi.n).length) { pesan.textContent = 'Draf belum berisi angka laporan pokok. Impor cetakan MyIntress atau SAKTI di Studio dulu.'; return; }
    const bersih = { n: isi.n, id: isi.id || {} };
    bUnggah.disabled = true;
    const { error } = await SB.from('lk_e1_sumber').insert({ periode, nama_berkas: f.name.slice(0, 200), sidik: await sidik(buf), posisi: iPos.value, isi: bersih });
    bUnggah.disabled = false;
    if (error) { pesan.textContent = 'Unggah gagal: ' + (error.message || ''); return; }
    const beda = aktif ? 'Bandingkan dengan sumber aktif sebelum mengaktifkan.' : 'Aktifkan agar dipakai semua penyusun.';
    pesan.textContent = `Draf sumber tersimpan (${Object.keys(isi.n).length} angka). ${beda}`; fi.value = ''; await muatSumber();
  });

  /* Studio dalam mode e1. */
  let isiServer = {};
  const muatIsi = async () => {
    const { data } = await SB.from('lk_e1_isi').select('kunci,nilai,versi,perlu_tinjau').eq('periode', periode);
    versi = new Map((data || []).map((x) => [x.kunci, x.versi])); isiServer = Object.fromEntries((data || []).map((x) => [x.kunci, x.nilai]));
    const t = (data || []).filter((x) => x.perlu_tinjau).length;
    tinjau.hidden = !t; tinjau.textContent = t ? `${t} isian ditandai perlu ditinjau karena sumber berganti. Isinya tetap, periksa kembali lalu simpan.` : '';
  };
  const kirimKeStudio = async () => {
    if (!aktif) return;
    const { data } = await SB.from('lk_e1_sumber').select('isi').eq('id', aktif.id);
    const s = (data && data[0] && data[0].isi) || { n: {} };
    frame.contentWindow.postMessage({ ak: 'e1', tipe: 'muat', sumber: { n: s.n, id: s.id, versi: aktif.id }, isi: isiServer }, location.origin);
  };
  window.addEventListener('message', async (e) => {
    if (e.source !== frame.contentWindow || !e.data || e.data.ak !== 'e1') return;
    if (e.data.tipe === 'siap') { await muatIsi(); kirimKeStudio(); }
    if (e.data.tipe === 'ubah') {
      const ubah = Object.entries(e.data.ubah || {}).slice(0, 200).map(([kunci, nilai]) => ({ kunci, nilai, versi: versi.get(kunci) || 0 }));
      if (!ubah.length) return;
      const { data, error } = await SB.rpc('simpan_lk_e1', { p_periode: periode, p_ubah: ubah });
      if (error) { pesan.textContent = 'Perubahan belum tersimpan: ' + (error.message || ''); return; }
      const h = (Array.isArray(data) ? data[0] : data) || {}, r = h.simpan_lk_e1 || h, konflik = r.konflik || [];
      await muatIsi();
      pesan.textContent = konflik.length ? `${konflik.length} isian sudah diubah penyusun lain dan tidak ditimpa. Muat ulang Studio untuk melihat versi terbaru.` : `Tersimpan ${tgl(new Date().toISOString())}.`;
      muatRiwayat();
    }
  });
  const pasangStudio = () => {
    kosong.hidden = !!aktif; frame.hidden = !aktif;
    kosong.textContent = superAdmin ? 'Belum ada sumber aktif untuk periode ini. Unggah draf Studio berisi angka Eselon I, lalu aktifkan.' : 'Belum ada sumber aktif untuk periode ini. Super Admin perlu mengunggah dan mengaktifkannya.';
    if (aktif) { const src = 'assets/studio/lk.html?tertanam=1&e1=1&v=' + aktif.id + '&p=' + periode; if (frame.getAttribute('src') !== src) frame.setAttribute('src', src); else kirimKeStudio(); }
  };

  const muatRiwayat = async () => {
    const [r, k] = await Promise.all([
      SB.from('lk_e1_riwayat').select('kunci,versi,oleh,created_at').eq('periode', periode).order('id', { ascending: false }).limit(20),
      SB.from('lk_e1_komentar').select('isi,oleh,created_at').eq('periode', periode).order('id', { ascending: true }).limit(200)
    ]);
    isiTabel(tUbah.tb, (r.data || []).map((x) => [tgl(x.created_at), x.kunci.replace(/^x:/, 'Narasi ').replace(/^c:/, 'Centang ').replace(/^t:/, 'Tabel '), nama(x.oleh), 'v' + x.versi]), 'Belum ada perubahan.', 4);
    daftarKom.replaceChildren(...(k.data || []).map((x) => { const li = el('li'); li.append(el('b', '', nama(x.oleh)), el('span', 'mi-note', ' · ' + tgl(x.created_at)), el('p', '', x.isi)); return li; }));
  };
  bKom.addEventListener('click', async () => {
    if (ta.value.trim().length < 2) return;
    const { error } = await SB.from('lk_e1_komentar').insert({ periode, isi: ta.value.trim() });
    if (!error) { ta.value = ''; muatRiwayat(); } else pesan.textContent = 'Komentar gagal dikirim.';
  });

  /* Penyunting aktif (III-196–210): tanda hadir tiap 30 detik, tampil bila kurang dari 2 menit. */
  const detak = async () => {
    if (!periode || document.getElementById('hal-lk-e1').hidden) return;
    try { await SB.from('lk_e1_hadir').upsert({ periode, terakhir: new Date().toISOString() }, { onConflict: 'periode,user_id' }); } catch (e) { /* abaikan */ }
    const { data } = await SB.from('lk_e1_hadir').select('user_id,terakhir').eq('periode', periode);
    const saya = (window.AK_PENGGUNA || {}).id, lain = (data || []).filter((x) => x.user_id !== saya && Date.now() - new Date(x.terakhir).getTime() < 120000);
    hadir.textContent = lain.length ? 'Sedang membuka: ' + lain.map((x) => nama(x.user_id)).join(', ') : 'Tidak ada penyusun lain yang sedang membuka periode ini.';
  };
  setInterval(detak, 30000);

  const muat = async () => {
    periode = sPer.value; try { localStorage.setItem('ak-e1-periode', periode); } catch (e) { /* abaikan */ }
    await muatSumber(); await muatIsi(); pasangStudio(); muatRiwayat(); detak();
  };
  sPer.addEventListener('change', muat);
  let mulai = false;
  const coba = async () => {
    if (mulai || document.getElementById('hal-lk-e1').hidden) return; mulai = true;
    try { const { data } = await SB.rpc('penyusun_e1'); (data || []).forEach((x) => orang.set(x.id, x.email)); } catch (e) { /* nama tidak tersedia */ }
    muat();
  };
  window.dash && window.dash.onData(coba);
  new MutationObserver(coba).observe(document.getElementById('hal-lk-e1'), { attributes: true, attributeFilter: ['hidden'] });
})();
