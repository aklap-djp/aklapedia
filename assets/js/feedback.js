/* Aklap Feedback (FDB-01, paket 23 Des). Pengguna aktif mengirim masukan; pengirim melihat status masukannya sendiri;
   pengelola (Super Admin, Admin Aklap) melihat semua, menyaring, mengubah status dan mengunduh rekap.
   Hak akses ditegakkan RLS (migration 20261223170000_feedback.sql); tampilan pengelola hanya kemudahan.
   Kunci acak per kiriman mencegah rekaman ganda bila tombol Kirim ditekan ulang setelah gagal. */
(() => {
  const akar = document.getElementById('fb'), SB = window.akSupabase;
  if (!akar) return;
  const { el } = window.AK;
  const MENU = ['Beranda', 'Aklap Monitor', 'Aklap Studio', 'Aklap Library', 'Aklap Journal', 'Aklap Care', 'Aklap Update', 'Lainnya'];
  const KAT = ['Usulan Fitur', 'Kendala Teknis', 'Perbaikan Materi', 'Tampilan', 'Lainnya'];
  const STATUS = ['Diterima', 'Ditinjau', 'Direncanakan', 'Selesai'];
  const pengelola = () => ((window.AK_AKSES || {}).peran || []).some((p) => ['super_admin', 'admin_aklap'].includes(p));
  const uuid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (crypto.getRandomValues(new Uint8Array(1))[0] & 15); return (c === 'x' ? r : (r & 3) | 8).toString(16); }));
  const tgl = (v) => { try { return new Date(v).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' WIB'; } catch (e) { return String(v || ''); } };
  const pilih = (id, label, opsi, awal) => { const l = el('label', 'fb-field'), s = el('select', 'ak-select'); s.id = id; s.required = true; s.append(new Option(awal, ''), ...opsi.map((o) => new Option(o, o))); l.append(el('span', '', label), s); return [l, s]; };
  const tabel = (kolom) => { const w = el('div', 'mi-tablewrap'), t = el('table', 'mi-table'), th = el('thead'), tr = el('tr'), tb = el('tbody'); kolom.forEach((k) => { const c = el('th', '', k); c.scope = 'col'; tr.append(c); }); th.append(tr); t.append(th, tb); w.append(t); return { w, tb }; };

  const kepala = el('header', 'reg-kepala'); kepala.append(el('h1', 'mi-h1', 'Aklap Feedback'), el('p', '', 'Usulkan perbaikan atau laporkan kendala Aklapedia. Masukan Anda masuk ke pengelola dan statusnya bisa Anda pantau di sini.'));
  const form = el('form', 'mi-card fb-form'); form.noValidate = true;
  const [lMenu, sMenu] = pilih('fb-menu', 'Menu', MENU, 'Pilih menu'), [lKat, sKat] = pilih('fb-kategori', 'Kategori', KAT, 'Pilih kategori');
  const lIsi = el('label', 'fb-field fb-penuh'), ta = el('textarea'); ta.id = 'fb-isi'; ta.maxLength = 3000; ta.rows = 5; ta.placeholder = 'Ceritakan apa yang perlu diperbaiki dan di halaman mana. Jangan cantumkan password, NIP, nomor HP atau data transaksi.'; lIsi.append(el('span', '', 'Masukan'), ta);
  const kirim = el('button', 'mi-btn-utama', 'Kirim masukan'); kirim.type = 'submit'; kirim.id = 'fb-kirim';
  const pesan = el('p', 'mi-msg'); pesan.id = 'fb-pesan'; pesan.setAttribute('role', 'status');
  form.append(lMenu, lKat, lIsi, kirim, pesan);
  const saya = el('section', 'mi-card'), tSaya = tabel(['Waktu', 'Menu', 'Kategori', 'Masukan', 'Status']); saya.append(el('h2', '', 'Masukan saya'), tSaya.w);
  const kelola = el('section', 'mi-card fb-kelola'); kelola.hidden = true;
  akar.replaceChildren(kepala, form, saya, kelola);

  let kunci = uuid(), aktif = true, semua = [];
  const nonaktif = (t) => { aktif = false; form.querySelectorAll('select,textarea,button').forEach((x) => { x.disabled = true; }); pesan.textContent = t; };
  const baris = (tb, rows, kosong, sel) => {
    tb.replaceChildren(...(rows.length ? rows.map((r) => { const tr = el('tr'); sel(r).forEach((v) => { const td = el('td'); if (v instanceof Node) td.append(v); else td.textContent = v; tr.append(td); }); return tr; })
      : [(() => { const tr = el('tr'), td = el('td', '', kosong); td.colSpan = 9; tr.append(td); return tr; })()]));
  };
  const pill = (s) => el('span', 'mi-pill fb-st-' + STATUS.indexOf(s), s);

  const muat = async () => {
    if (!SB) return nonaktif('Aklap Feedback belum terhubung.');
    const { data, error } = await SB.from('feedback').select('id,user_id,kode_satker,menu,kategori,isi,status,created_at,updated_at').order('created_at', { ascending: false });
    if (error) return nonaktif('Aklap Feedback belum aktif. Pengelola perlu menyiapkan basis datanya terlebih dahulu.');
    semua = data || [];
    const uid = (window.AK_PENGGUNA || {}).id;
    const milik = semua.filter((r) => !uid || r.user_id === uid || !pengelola());
    baris(tSaya.tb, milik, 'Belum ada masukan yang Anda kirim.', (r) => [tgl(r.created_at), r.menu, r.kategori, r.isi, pill(r.status)]);
    gambarKelola();
  };

  /* Pengelola: saring status dan kategori, ubah status, unduh rekap sesuai saringan. */
  const fSt = el('select', 'ak-select'), fKat = el('select', 'ak-select'), tKel = tabel(['Waktu', 'Satker', 'Menu', 'Kategori', 'Masukan', 'Status']), unduh = el('button', 'mi-btn2', 'Unduh Excel'), info = el('p', 'mi-info');
  fSt.id = 'fb-f-status'; fKat.id = 'fb-f-kategori'; unduh.type = 'button'; unduh.id = 'fb-unduh';
  fSt.append(new Option('Semua status', ''), ...STATUS.map((s) => new Option(s, s))); fKat.append(new Option('Semua kategori', ''), ...KAT.map((s) => new Option(s, s)));
  fSt.setAttribute('aria-label', 'Saring status'); fKat.setAttribute('aria-label', 'Saring kategori');
  const alat = el('div', 'reg-alat'); alat.append(fSt, fKat, unduh);
  kelola.append(el('h2', '', 'Kelola masukan'), alat, info, tKel.w);
  const tersaring = () => semua.filter((r) => (!fSt.value || r.status === fSt.value) && (!fKat.value || r.kategori === fKat.value));
  function gambarKelola() {
    kelola.hidden = !pengelola(); if (kelola.hidden) return;
    const x = tersaring(); info.textContent = `${x.length} masukan.`;
    baris(tKel.tb, x, 'Tidak ada masukan pada saringan ini.', (r) => {
      const s = el('select', 'ak-select'); s.setAttribute('aria-label', 'Status masukan ' + r.id); s.dataset.fb = r.id; s.append(...STATUS.map((v) => new Option(v, v))); s.value = r.status;
      s.addEventListener('change', async () => { s.disabled = true; const { error } = await SB.from('feedback').update({ status: s.value }).eq('id', r.id); s.disabled = false; info.textContent = error ? 'Status gagal diubah. Coba lagi.' : `Status masukan diubah menjadi ${s.value}.`; if (!error) muat(); else s.value = r.status; });
      return [tgl(r.created_at), r.kode_satker || '-', r.menu, r.kategori, r.isi, s];
    });
  }
  fSt.addEventListener('change', gambarKelola); fKat.addEventListener('change', gambarKelola);
  unduh.addEventListener('click', () => window.miUnduh && window.miXlsx && window.miUnduh('Rekap Aklap Feedback.xlsx', window.miXlsx([{ nama: 'Feedback', lebar: [20, 10, 16, 18, 60, 14], baris: [['Aklapedia: rekap Aklap Feedback'], ['Saringan', [fSt.value || 'Semua status', fKat.value || 'Semua kategori'].join(' · ')], [], ['Waktu', 'Satker', 'Menu', 'Kategori', 'Masukan', 'Status'], ...tersaring().map((r) => [tgl(r.created_at), r.kode_satker || '', r.menu, r.kategori, r.isi, r.status])] }])));

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault(); if (!aktif) return;
    const salah = (t) => { pesan.textContent = t; pesan.className = 'mi-msg mi-gagal'; };
    if (!sMenu.value) return salah('Pilih menu.'); if (!sKat.value) return salah('Pilih kategori.');
    if (ta.value.trim().length < 10) return salah('Tuliskan masukan minimal 10 karakter.');
    kirim.disabled = true; pesan.className = 'mi-msg'; pesan.textContent = 'Mengirim…';
    let error = null;
    try { ({ error } = await SB.from('feedback').insert({ kunci, menu: sMenu.value, kategori: sKat.value, isi: ta.value.trim() })); } catch (e) { error = { message: 'jaringan' }; }
    kirim.disabled = false;
    /* Kunci sama sudah tersimpan: kiriman sebelumnya sebenarnya berhasil. */
    if (error && !/duplicate|unique|23505/i.test((error.code || '') + ' ' + (error.message || ''))) return salah(/Terlalu banyak/.test(error.message || '') ? 'Terlalu banyak masukan. Coba lagi dalam satu jam.' : 'Masukan gagal dikirim. Periksa koneksi lalu tekan Kirim lagi; masukan tidak akan tercatat dua kali.');
    kunci = uuid(); form.reset(); pesan.className = 'mi-msg mi-berhasil'; pesan.textContent = 'Terima kasih. Masukan Anda diterima dan statusnya bisa dipantau di bawah.';
    muat();
  });
  window.AK.feedback = { muat, kunci: () => kunci };
  let dimuat = false; window.dash.onData(() => { if (!dimuat && !document.getElementById('hal-feedback').hidden) { dimuat = true; muat(); } });
})();
