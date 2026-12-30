/* LK Eselon I bersama untuk Admin Aklap dan Super Admin (Batch III tahap F; disusun ulang Batch IV IV-028–033).
   IV-028  Pusat masuk langsung ke editor yang sama dengan Studio Satker (lk.html mode e1), tanpa rangkaian kartu yang mengambil layar.
   IV-029  Super Admin mengimpor cetakan asli MyIntress/SAKTI di dalam Studio; hasilnya disimpan sebagai versi draf sumber.
           Draf JSON lama tetap bisa dibaca (kompatibilitas). Admin Aklap melihat asal data dan riwayat tanpa hak impor/aktivasi.
   IV-030  Satu paket aktif per periode; ringkas "Data per … · Diperbarui oleh … · Lihat riwayat". Respons periode lama diabaikan.
   IV-031  Simpan otomatis per kunci dengan status menyimpan/tersimpan/gagal, konflik tidak menimpa, komentar berutas per bagian.
   IV-033  Editor terbuka sebelum ada sumber; nilai sumber kosong tampil "Menunggu impor data MyIntress".
   Hak akses ditegakkan RLS dan fungsi basis data (20261226120000_tahap_f_lk_pusat.sql, 20261230120000_batch_iv_studio.sql). */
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
  const dialog = (judul) => { const d = el('dialog', 'mi-dialog ak-dlg kh-dlg-lebar'); const h = el('h2', '', judul); h.id = 'e1d-' + Date.now(); d.setAttribute('aria-labelledby', h.id); d.append(h); (document.getElementById('mi-akar') || document.body).append(d); d.addEventListener('close', () => d.remove()); return d; };

  if (!boleh || !SB) { akar.replaceChildren(el('p', 'mi-card', 'Halaman ini untuk Admin Aklap dan Super Admin.')); return; }

  /* Bilah ringkas di atas editor. */
  const bar = el('div', 'ak-e1-bar ak-e1-ringkas'), sPer = el('select', 'ak-select'); sPer.id = 'e1-periode'; sPer.setAttribute('aria-label', 'Periode LK Eselon I');
  const thn = new Date().getFullYear(), opsi = [];
  [thn, thn - 1].forEach((y) => ['T', 'TA', 'TW3', 'S1'].forEach((k) => opsi.push(`${y}-${k}`)));
  opsi.forEach((p) => sPer.append(new Option(labelPeriode(p), p)));
  const ringkas = el('span', 'kd-ket'); ringkas.id = 'e1-versi';
  const lihatRiw = el('button', 'mi-konsul', 'Lihat riwayat'); lihatRiw.type = 'button'; lihatRiw.id = 'e1-riwayat-btn';
  const hadir = el('span', 'ak-e1-hadir'); hadir.id = 'e1-hadir';
  const simpanSt = el('span', 'ak-e1-simpan'); simpanSt.id = 'e1-simpan'; simpanSt.setAttribute('role', 'status');
  const bKom = window.AK.tombolIkon ? window.AK.tombolIkon('komentar', 'Komentar', () => panelKom(true)) : tombol('Komentar');
  bKom.id = 'e1-komentar-btn'; const nKom = el('span', 'ak-e1-n', '0'); bKom.append(nKom);
  const tinjau = el('p', 'mi-msg'); tinjau.id = 'e1-tinjau'; tinjau.hidden = true;
  const pesan = el('p', 'mi-msg'); pesan.id = 'e1-pesan'; pesan.setAttribute('role', 'status');
  bar.append(sPer, ringkas, lihatRiw, hadir, simpanSt, bKom);

  const frame = el('iframe'); frame.title = 'Penyusunan LK Eselon I'; frame.id = 'e1-frame'; frame.className = 'ak-e1-frame';
  /* Panel komentar sementara di kanan; tidak mengambil alih layar dan tidak ikut cetakan. */
  const kKom = el('aside', 'mi-card ak-e1-komentar'); kKom.id = 'e1-panel-komentar'; kKom.hidden = true; kKom.setAttribute('aria-label', 'Komentar tim');
  const tutupKom = tombol('Tutup'); tutupKom.addEventListener('click', () => panelKom(false));
  const sBagian = el('select', 'ak-select'); sBagian.setAttribute('aria-label', 'Bagian'); sBagian.append(new Option('Semua bagian', ''));
  const daftarKom = el('ol', 'ak-riwayat'), ta = el('textarea'), bKirim = tombol('Kirim komentar', 'mi-btn-utama');
  ta.maxLength = 2000; ta.rows = 2; ta.placeholder = 'Catatan untuk tim penyusun bagian ini'; ta.id = 'e1-komentar'; bKirim.id = 'e1-kirim-komentar';
  const kepalaKom = el('div', 'kd-kepala-baris'); kepalaKom.append(el('h2', '', 'Komentar tim'), sBagian, tutupKom);
  kKom.append(kepalaKom, daftarKom, ta, bKirim);
  const badan = el('div', 'ak-e1-badan'); badan.append(frame, kKom);
  akar.replaceChildren(bar, tinjau, pesan, badan);

  let periode = '', sumber = [], aktif = null, versi = new Map(), orang = new Map(), bagianKini = '', komentar = [], urutMuat = 0;
  const nama = (id) => orang.get(id) || 'penyusun';
  try { const s = localStorage.getItem('ak-e1-periode'); if (s && opsi.includes(s)) sPer.value = s; } catch (e) { /* abaikan */ }

  const muatSumber = async (no) => {
    const { data } = await SB.from('lk_e1_sumber').select('id,periode,nama_berkas,posisi,status,diunggah_oleh,created_at,diaktifkan_at,manifest').eq('periode', periode).order('id', { ascending: false })
      .then((r) => (r.error && /manifest/.test(r.error.message || '') ? SB.from('lk_e1_sumber').select('id,periode,nama_berkas,posisi,status,diunggah_oleh,created_at,diaktifkan_at').eq('periode', periode).order('id', { ascending: false }) : r));
    if (no !== urutMuat) return false; // IV-030.b: respons periode lama diabaikan
    sumber = data || []; aktif = sumber.find((x) => x.status === 'aktif') || null;
    const draf = sumber.filter((x) => x.status === 'draf').length;
    ringkas.textContent = aktif ? `Data per ${tglD(aktif.posisi)} · Diperbarui oleh ${nama(aktif.diunggah_oleh)} · V${aktif.id}${draf ? ` · ${draf} draf menunggu aktivasi` : ''}` : `Menunggu impor data MyIntress${draf ? ` · ${draf} draf menunggu aktivasi` : ''}`;
    return true;
  };
  let tunggu = null;
  const aktifkan = async (x, b) => {
    if (tunggu !== x.id) { tunggu = x.id; b.textContent = 'Yakin? Klik sekali lagi'; setTimeout(() => { if (tunggu === x.id) { tunggu = null; b.textContent = 'Aktifkan'; } }, 6000); return; }
    tunggu = null; b.disabled = true;
    const lama = aktif && x.posisi < aktif.posisi;
    const { data, error } = await SB.rpc('aktifkan_sumber_e1', { p_sumber: x.id, p_aktif_lama: aktif ? aktif.id : null, p_izinkan_lebih_lama: !!lama });
    b.disabled = false;
    if (error) { pesan.textContent = /diganti orang lain/.test(error.message || '') ? 'Sumber aktif sudah diganti Super Admin lain. Data dimuat ulang.' : 'Aktivasi gagal, versi sah tetap dipakai: ' + (error.message || ''); await muat(); return; }
    const n = (Array.isArray(data) ? data[0] : data) || {};
    pesan.textContent = `Sumber V${x.id} aktif.` + (n.narasi_ditandai ? ` ${n.narasi_ditandai} isian ditandai perlu ditinjau karena sumber berganti.` : '');
    await muat();
  };
  /* Dialog riwayat sumber: versi, posisi, pengunggah, status, berkas; Super Admin mengaktifkan dan masih bisa membaca draf JSON lama. */
  lihatRiw.addEventListener('click', () => {
    const d = dialog('Sumber LK Eselon I · ' + labelPeriode(periode));
    const t = tabel(['Versi', 'Posisi data', 'Diunggah', 'Pengunggah', 'Berkas', 'Status', ...(superAdmin ? ['Aksi'] : [])]);
    isiTabel(t.tb, sumber.map((x) => {
      const berkas = Array.isArray(x.manifest && x.manifest.berkas) ? x.manifest.berkas.join(', ') : x.nama_berkas;
      const baris = ['V' + x.id, tglD(x.posisi), tgl(x.created_at), nama(x.diunggah_oleh), berkas, { draf: 'Draf', aktif: 'Aktif', arsip: 'Arsip', batal: 'Dibatalkan' }[x.status]];
      if (superAdmin) { const a = el('span'); if (x.status !== 'aktif' && x.status !== 'batal') { const b = tombol(x.status === 'arsip' ? 'Aktifkan ulang' : 'Aktifkan'); b.dataset.sumber = x.id; b.addEventListener('click', () => aktifkan(x, b)); a.append(b); } baris.push(a); }
      return baris;
    }), 'Belum ada sumber untuk periode ini.', superAdmin ? 7 : 6);
    const isi = [el('p', 'kd-ket', superAdmin ? 'Impor cetakan asli lewat tombol Impor MyIntress di editor. Hasilnya menjadi versi draf; aktifkan setelah sumber wajib valid.' : 'Asal data dan riwayat versi. Impor dan aktivasi sumber dilakukan Super Admin.'), t.w];
    if (superAdmin) {
      const det = el('details'), fi = el('input'), iPos = el('input'), bU = tombol('Unggah draf lama');
      fi.type = 'file'; fi.accept = '.json'; fi.id = 'e1-berkas'; iPos.type = 'date'; iPos.id = 'e1-posisi';
      bU.addEventListener('click', async () => {
        const f = fi.files && fi.files[0]; if (!f) { pesan.textContent = 'Pilih berkas draf JSON.'; return; }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(iPos.value)) { pesan.textContent = 'Isi posisi data sesuai sumber.'; return; }
        let j; const buf = await f.arrayBuffer(); try { j = JSON.parse(new TextDecoder().decode(buf)); } catch (e) { pesan.textContent = 'Berkas bukan JSON draf Studio.'; return; }
        if (!j || typeof j.n !== 'object' || !Object.keys(j.n).length) { pesan.textContent = 'Draf belum berisi angka laporan pokok.'; return; }
        await simpanSumber({ n: j.n, id: j.id || {} }, iPos.value, [f.name], await sidik(buf)); d.close();
      });
      det.append(el('summary', '', 'Draf JSON lama (kompatibilitas)'), fi, iPos, bU); isi.push(det);
    }
    const a = el('div', 'mi-dialog-aksi'), tt = tombol('Tutup'); tt.addEventListener('click', () => d.close()); a.append(tt);
    d.append(...isi, a); d.showModal ? d.showModal() : d.setAttribute('open', '');
  });

  /* IV-029: simpan hasil impor Studio sebagai versi draf. Cetakan tingkat satker ditolak sebagai sumber E1. */
  const simpanSumber = async (isi, posisi, berkas, hash) => {
    if (!superAdmin) { pesan.textContent = 'Impor sumber LK Eselon I hanya oleh Super Admin. Data aktif tidak berubah.'; return false; }
    const kode = String((isi.id || {}).kode || '').trim();
    if (/^\d{6}$/.test(kode) && ((window.MI_DATA || {}).rekap || []).some((r) => r.kode_satker === kode)) { pesan.textContent = `Berkas berasal dari satker ${kode}, bukan tingkat Eselon I. Sumber aktif tetap.`; return false; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(posisi || '')) { pesan.textContent = 'Posisi data tidak terbaca dari dokumen. Impor dibatalkan, sumber aktif tetap.'; return false; }
    const baris = { periode, nama_berkas: String(berkas[0] || 'impor').slice(0, 200), sidik: hash || await sidik(new TextEncoder().encode(JSON.stringify(isi.n))), posisi, isi: { n: isi.n, id: isi.id || {} }, manifest: { berkas: berkas.slice(0, 40) } };
    let { error } = await SB.from('lk_e1_sumber').insert(baris);
    if (error && /manifest/.test(error.message || '')) { delete baris.manifest; ({ error } = await SB.from('lk_e1_sumber').insert(baris)); }
    if (error) { pesan.textContent = (/duplicate|unique/i.test(error.message || '') ? 'Isi sama dengan versi yang sudah ada; tidak dibuat versi baru.' : 'Unggah gagal: ' + (error.message || '')); return false; }
    pesan.textContent = `Draf sumber tersimpan (${Object.keys(isi.n).length} angka). ${aktif ? 'Bandingkan dengan sumber aktif lalu aktifkan lewat Lihat riwayat.' : 'Aktifkan lewat Lihat riwayat agar dipakai semua penyusun.'}`;
    await muatSumber(urutMuat); return true;
  };

  /* Studio dalam mode e1. */
  let isiServer = {};
  const muatIsi = async (no) => {
    const { data } = await SB.from('lk_e1_isi').select('kunci,nilai,versi,perlu_tinjau').eq('periode', periode);
    if (no !== urutMuat) return;
    versi = new Map((data || []).map((x) => [x.kunci, x.versi])); isiServer = Object.fromEntries((data || []).map((x) => [x.kunci, x.nilai]));
    const t = (data || []).filter((x) => x.perlu_tinjau).length;
    tinjau.hidden = !t; tinjau.textContent = t ? `${t} isian ditandai perlu ditinjau karena sumber berganti. Isinya tetap, periksa kembali lalu simpan.` : '';
  };
  const kirimKeStudio = async () => {
    let s = { n: {}, id: {} };
    if (aktif) { const { data } = await SB.from('lk_e1_sumber').select('isi').eq('id', aktif.id); s = (data && data[0] && data[0].isi) || s; }
    if (!frame.contentWindow) return;
    frame.contentWindow.postMessage({ ak: 'e1', tipe: 'muat', periode, sumber: { n: s.n || {}, id: s.id || {}, versi: aktif ? aktif.id : 0 }, isi: isiServer, bolehImpor: superAdmin, menunggu: !aktif }, location.origin);
  };
  const statusSimpan = (t, gagal) => { simpanSt.textContent = t; simpanSt.classList.toggle('mi-gagal', !!gagal); };
  let antre = null;
  const kirimUbah = async (ubahObj) => {
    const ubah = Object.entries(ubahObj || {}).slice(0, 200).map(([kunci, nilai]) => ({ kunci, nilai, versi: versi.get(kunci) || 0 }));
    if (!ubah.length) return;
    statusSimpan('Menyimpan…');
    const { data, error } = await SB.rpc('simpan_lk_e1', { p_periode: periode, p_ubah: ubah });
    if (error) {
      antre = Object.assign(antre || {}, ubahObj); statusSimpan('Gagal tersimpan', true);
      const b = tombol('Coba lagi'); b.addEventListener('click', () => { const x = antre; antre = null; kirimUbah(x); }); simpanSt.append(' ', b); return;
    }
    const h = (Array.isArray(data) ? data[0] : data) || {}, r = h.simpan_lk_e1 || h, konflik = r.konflik || [];
    await muatIsi(urutMuat);
    statusSimpan(konflik.length ? `${konflik.length} isian diubah penyusun lain, tidak ditimpa` : `Tersimpan ${new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' })}`, !!konflik.length);
    if (konflik.length) pesan.textContent = 'Isian yang sama sudah diubah penyusun lain. Muat ulang bagian itu untuk membandingkan, lalu simpan kembali.';
  };
  window.addEventListener('message', async (e) => {
    if (e.source !== frame.contentWindow || !e.data || e.data.ak !== 'e1') return;
    const d = e.data;
    if (d.tipe === 'siap') { await muatIsi(urutMuat); kirimKeStudio(); }
    if (d.tipe === 'ubah') kirimUbah(d.ubah);
    if (d.tipe === 'bagian') { bagianKini = String(d.bagian || '').slice(0, 60); try { await SB.from('lk_e1_hadir').upsert({ periode, bagian: bagianKini, terakhir: new Date().toISOString() }, { onConflict: 'periode,user_id' }); } catch (x) { /* abaikan */ } gambarKom(); }
    if (d.tipe === 'sumber') { const ok = await simpanSumber({ n: d.n || {}, id: d.id || {} }, d.posisi, d.berkas || [], null); frame.contentWindow.postMessage({ ak: 'e1', tipe: 'sumber-hasil', ok, pesan: pesan.textContent }, location.origin); }
  });
  const pasangStudio = () => {
    const src = 'assets/studio/lk.html?tertanam=1&e1=1&p=' + periode + '&v=' + encodeURIComponent(window.AK_VERSI || 'dev');
    if (frame.getAttribute('src') !== src) frame.setAttribute('src', src); else kirimKeStudio();
  };

  /* Komentar berutas per periode dan bagian; balas dan tandai selesai. */
  const panelKom = (buka) => { kKom.hidden = !buka; if (buka) { if (bagianKini && [...sBagian.options].some((o) => o.value === bagianKini)) sBagian.value = bagianKini; gambarKom(); ta.focus(); } else bKom.focus(); };
  const muatKom = async (no) => {
    const { data } = await SB.from('lk_e1_komentar').select('id,bagian,isi,oleh,created_at,induk,selesai').eq('periode', periode).order('id', { ascending: true }).limit(500)
      .then((r) => (r.error && /induk|selesai/.test(r.error.message || '') ? SB.from('lk_e1_komentar').select('id,bagian,isi,oleh,created_at').eq('periode', periode).order('id', { ascending: true }).limit(500) : r));
    if (no !== urutMuat) return;
    komentar = data || [];
    const bag = [...new Set(komentar.map((x) => x.bagian).filter(Boolean))].sort();
    const v = sBagian.value; sBagian.replaceChildren(new Option('Semua bagian', ''), ...bag.map((b) => new Option(b, b))); if (bag.includes(v)) sBagian.value = v;
    nKom.textContent = String(komentar.filter((x) => !x.induk && !x.selesai).length);
    gambarKom();
  };
  const gambarKom = () => {
    const b = sBagian.value, utas = komentar.filter((x) => !x.induk && (!b || x.bagian === b));
    daftarKom.replaceChildren(...(utas.length ? utas.map((u) => {
      const li = el('li', u.selesai ? 'ak-selesai' : '');
      li.append(el('b', '', nama(u.oleh)), el('span', 'mi-note', ` · ${u.bagian || 'Umum'} · ${tgl(u.created_at)}${u.selesai ? ' · selesai' : ''}`), el('p', '', u.isi));
      komentar.filter((x) => x.induk === u.id).forEach((r) => { const p = el('p', 'ak-balas'); p.append(el('b', '', nama(r.oleh) + ': '), r.isi); li.append(p); });
      const aksi = el('div', 'kd-aksi'), balas = tombol('Balas'), sel = tombol(u.selesai ? 'Buka lagi' : 'Tandai selesai');
      balas.addEventListener('click', async () => { const t = window.prompt ? window.prompt('Balasan') : ''; if (!t || t.trim().length < 2) return; const { error } = await SB.from('lk_e1_komentar').insert({ periode, bagian: u.bagian, isi: t.trim(), induk: u.id }); if (error) pesan.textContent = 'Balasan gagal dikirim.'; muatKom(urutMuat); });
      sel.addEventListener('click', async () => { const { error } = await SB.rpc('selesaikan_komentar_e1', { p_id: u.id, p_selesai: !u.selesai }); if (error) pesan.textContent = 'Status komentar gagal diubah.'; muatKom(urutMuat); });
      aksi.append(balas, sel); li.append(aksi); return li;
    }) : [el('li', 'mi-note', 'Belum ada komentar pada bagian ini.')]));
  };
  sBagian.addEventListener('change', gambarKom);
  bKirim.addEventListener('click', async () => {
    if (ta.value.trim().length < 2) return;
    const { error } = await SB.from('lk_e1_komentar').insert({ periode, bagian: sBagian.value || bagianKini || null, isi: ta.value.trim() });
    if (!error) { ta.value = ''; muatKom(urutMuat); } else pesan.textContent = 'Komentar gagal dikirim.';
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !kKom.hidden && !document.querySelector('dialog[open]')) panelKom(false); });

  /* Penyunting aktif per bagian: tanda hadir tiap 30 detik, tampil bila kurang dari 2 menit. */
  const detak = async () => {
    if (!periode || document.getElementById('hal-lk-e1').hidden) return;
    try { await SB.from('lk_e1_hadir').upsert({ periode, bagian: bagianKini || null, terakhir: new Date().toISOString() }, { onConflict: 'periode,user_id' }); } catch (e) { /* abaikan */ }
    const { data } = await SB.from('lk_e1_hadir').select('user_id,bagian,terakhir').eq('periode', periode);
    const saya = (window.AK_PENGGUNA || {}).id, lain = (data || []).filter((x) => x.user_id !== saya && Date.now() - new Date(x.terakhir).getTime() < 120000);
    hadir.replaceChildren(...lain.slice(0, 5).map((x) => { const s = el('span', 'ak-avatar', (nama(x.user_id)[0] || '?').toUpperCase()); s.title = `${nama(x.user_id)}${x.bagian ? ' · ' + x.bagian : ''}`; s.setAttribute('aria-label', s.title); return s; }));
    if (frame.contentWindow) frame.contentWindow.postMessage({ ak: 'e1', tipe: 'hadir', orang: lain.map((x) => ({ nama: nama(x.user_id), bagian: x.bagian })) }, location.origin);
  };
  setInterval(detak, 30000);
  /* Pergantian sumber oleh Super Admin lain diberitahukan saat pemeriksaan berkala. */
  setInterval(async () => { if (!periode || document.getElementById('hal-lk-e1').hidden) return; const lama = aktif && aktif.id; if (await muatSumber(urutMuat) && aktif && aktif.id !== lama) { pesan.textContent = `Sumber aktif berganti ke V${aktif.id}. Data dimuat ulang; narasi Anda tetap.`; await muatIsi(urutMuat); kirimKeStudio(); } }, 60000);

  const muat = async () => {
    periode = sPer.value; const no = ++urutMuat; try { localStorage.setItem('ak-e1-periode', periode); } catch (e) { /* abaikan */ }
    if (!(await muatSumber(no))) return; await muatIsi(no); if (no !== urutMuat) return; pasangStudio(); muatKom(no); detak();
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
