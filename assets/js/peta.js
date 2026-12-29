/* Batch III tahap J, III-444: pemetaan tautan yang diatur Super Admin tanpa rilis baru.
   Semua akun aktif membaca baris aktif ke window.AK_PETA (dipakai periode.js, kamus.js, care.js). Super Admin menambah,
   menonaktifkan dan mengaktifkan kembali baris di Kelola Data. Hak ubah ditegakkan RLS
   (migration 20261226150000_tahap_j_peta_tautan.sql). Bila tabel belum ada, pemetaan bawaan di kode tetap dipakai. */
(() => {
  const SB = window.akSupabase, AK = window.AK;
  if (!SB || !AK) return;
  const { el } = AK;
  const superAdmin = ((window.AK_AKSES || {}).peran || []).includes('super_admin');
  const TUJUAN = [['ts', 'Kamus Troubleshooting (ID entri, misal ts-017)'], ['jurnal', 'Aklap Journal (kode akun atau kata kunci)'], ['regulasi', 'Aklap Regulasi (ID regulasi)'], ['video', 'Video panduan (tautan https langsung)'], ['care', 'Topik Aklap Care'], ['calk', 'Bagian CaLK (nama bagian)']];
  const muat = async (semua) => {
    try {
      let q = SB.from('peta_tautan').select('id,jenis,akun,tujuan,nilai,label,diperiksa,aktif');
      if (!semua) q = q.eq('aktif', true);
      const { data, error } = await q.order('id', { ascending: true });
      return error ? null : data || [];
    } catch (e) { return null; }
  };
  muat(false).then((r) => { if (r) window.AK_PETA = r.filter((x) => x.aktif !== false); });

  const kd = document.getElementById('kd-khusus');
  if (!kd || !superAdmin) return;
  const w = el('section', 'mi-card'); w.id = 'kd-peta';
  const f = (l, i) => { const x = el('label', 'kh-field'); x.append(el('span', '', l), i); return x; };
  const sJ = el('select', 'ak-select'); sJ.append(new Option('Semua jenis', ''), ...(window.miJenis || []).map(([j]) => new Option(j, j)));
  const iA = el('input'); iA.type = 'text'; iA.inputMode = 'numeric'; iA.maxLength = 6; iA.placeholder = 'Kosongkan bila semua akun';
  const sT = el('select', 'ak-select'); TUJUAN.forEach(([v, l]) => sT.append(new Option(l, v)));
  const iN = el('input'); iN.type = 'text'; iN.maxLength = 500;
  const iL = el('input'); iL.type = 'text'; iL.maxLength = 200; iL.placeholder = 'Opsional';
  const iD = el('input'); iD.type = 'date';
  const simpan = el('button', 'mi-btn', 'Tambah pemetaan'); simpan.type = 'button';
  const pesan = el('p', 'mi-msg'); pesan.setAttribute('role', 'status');
  const wrap = el('div', 'mi-tablewrap'), t = el('table', 'mi-table'), th = el('thead'), tr = el('tr'), tb = el('tbody');
  ['Jenis', 'Akun', 'Tujuan', 'Nilai', 'Status', ''].forEach((k) => { const c = el('th', '', k); c.scope = 'col'; tr.append(c); }); th.append(tr); t.append(th, tb); wrap.append(t);
  w.append(el('h2', '', 'Pemetaan tautan'), el('p', 'mi-note', 'Atur tujuan tombol di Troubleshooting, Journal, Regulasi, video, Care dan CaLK per jenis telaah atau kode akun. Perubahan berlaku tanpa rilis baru. Pemetaan yang lebih spesifik (akun) didahulukan. Video hanya tautan https langsung yang sudah Anda periksa.'),
    f('Jenis telaah', sJ), f('Kode akun', iA), f('Tujuan', sT), f('Nilai', iN), f('Label tombol', iL), f('Tanggal diperiksa', iD), simpan, pesan, wrap);
  kd.append(w);
  const nama = Object.fromEntries(TUJUAN.map(([v, l]) => [v, l.split(' (')[0]]));
  const segar = async () => {
    const r = await muat(true);
    if (!r) { tb.replaceChildren(); pesan.textContent = 'Tabel pemetaan belum tersedia di basis data.'; return; }
    window.AK_PETA = r.filter((x) => x.aktif);
    tb.replaceChildren(...(r.length ? r.map((x) => {
      const row = el('tr'), b = el('button', 'mi-lihat', x.aktif ? 'Nonaktifkan' : 'Aktifkan'); b.type = 'button';
      b.addEventListener('click', async () => { b.disabled = true; const { error } = await SB.from('peta_tautan').update({ aktif: !x.aktif }).eq('id', x.id); pesan.textContent = error ? (error.message || 'Gagal.') : 'Tersimpan.'; segar(); });
      const c = el('td'); c.append(b);
      [x.jenis || 'Semua', x.akun || 'Semua', nama[x.tujuan] || x.tujuan, x.label ? `${x.label}: ${x.nilai}` : x.nilai, !x.aktif ? 'Nonaktif' : x.tujuan === 'video' && AK.videoSah && !AK.videoSah(x).ok ? 'Bermasalah: ' + AK.videoSah(x).alasan + ' (tombol disembunyikan)' : 'Aktif'].forEach((v) => row.append(el('td', '', v)));
      row.append(c); return row;
    }) : [(() => { const row = el('tr'), c = el('td', '', 'Belum ada pemetaan. Tombol memakai pemetaan bawaan.'); c.colSpan = 6; row.append(c); return row; })()]));
  };
  simpan.addEventListener('click', async () => {
    const akun = iA.value.trim(), nilai = iN.value.trim();
    if (!sJ.value && !akun) { pesan.textContent = 'Isi jenis telaah atau kode akun.'; return; }
    if (akun && !/^\d{6}$/.test(akun)) { pesan.textContent = 'Kode akun harus enam angka.'; return; }
    if (!nilai) { pesan.textContent = 'Isi nilai tujuan.'; return; }
    if (sT.value === 'video') { const v = AK.videoSah ? AK.videoSah({ nilai, diperiksa: iD.value }) : { ok: /^https:\/\/\S+$/.test(nilai) }; if (!v.ok) { pesan.textContent = 'Video belum bisa disimpan: ' + v.alasan.toLowerCase() + '. Isi tautan video langsung dan tanggal diperiksa.'; return; } }
    simpan.disabled = true; pesan.textContent = 'Menyimpan…';
    const { error } = await SB.from('peta_tautan').insert({ jenis: sJ.value || null, akun: akun || null, tujuan: sT.value, nilai, label: iL.value.trim() || null, diperiksa: iD.value || null });
    simpan.disabled = false; pesan.textContent = error ? (error.message || 'Gagal menyimpan.') : 'Pemetaan ditambahkan.';
    if (!error) { iN.value = ''; iL.value = ''; segar(); }
  });
  segar();
})();
