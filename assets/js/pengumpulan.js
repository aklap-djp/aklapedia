/* Batch III tahap H, PR 09 Pengumpulan (III-290–293).
   - Super Admin (Kelola Data): memasang tautan folder SharePoint nasional untuk LK final per periode.
   - Satker (Aklap Studio): tombol Unggah LK final membuka folder itu di tab baru. Aplikasi tidak menyimpan berkas, dan
     membuka tautan belum membuktikan berkas sudah terunggah. Penilaian tepat waktu memakai berkas yang ada di SharePoint.
   Hak ubah ditegakkan RLS (migration 20261226140000_tahap_h_pengumpulan.sql). */
(() => {
  const SB = window.akSupabase, AK = window.AK;
  if (!SB || !AK) return;
  const { el } = AK;
  const peran = (window.AK_AKSES || {}).peran || [];
  const superAdmin = peran.includes('super_admin'), pusat = superAdmin || peran.includes('admin_aklap');
  const NAMA = { S1: 'Semester I', TW3: 'Triwulan III', T: 'Tahunan (unaudited)', TA: 'Tahunan (audited)' };
  const label = (p) => { const [y, k] = String(p).split('-'); return `${NAMA[k] || k} ${y}`; };
  const tglD = (d) => { try { return d ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : ''; } catch (e) { return d || ''; } };
  const sah = (u) => /^https:\/\/[A-Za-z0-9-]+\.sharepoint\.com\/[^\s<>"]{1,1500}$/.test(u);
  const muat = async () => { const { data, error } = await SB.from('setelan_pengumpulan').select('periode,tautan,batas,catatan,updated_at').order('periode', { ascending: false }); return error ? null : data || []; };

  /* ---------- Satker: bilah di atas Studio ---------- */
  const hal = document.getElementById('hal-lk'), frame = document.getElementById('lk-frame');
  if (hal && frame && !pusat) {
    const bar = el('div', 'mi-card ak-kumpul'); bar.id = 'lk-kumpul'; bar.hidden = true; hal.insertBefore(bar, frame);
    /* A07.1: tujuan mengikuti periode LK yang sedang dibuka di Studio, tidak dialihkan ke periode lain. */
    let semua = null;
    const kunciStudio = () => { try { return frame.contentWindow && frame.contentWindow.akPeriodeLK ? frame.contentWindow.akPeriodeLK() : null; } catch (e) { return null; } };
    const gambar = async () => {
      if (semua === null) semua = (await muat()) || [];
      const k = kunciStudio();
      if (!k) { bar.hidden = !semua.length; if (semua.length) bar.replaceChildren(el('p', 'mi-note', 'Pilih jenis laporan Semester I, Triwulan III atau Tahunan di Identitas untuk melihat folder pengumpulan periodenya.')); return; }
      const x = semua.find((r) => r.periode === k && r.tautan);
      if (!x) { bar.replaceChildren(el('b', '', `Pengumpulan LK final ${label(k)}`), el('p', 'mi-note', 'Tautan periode ini belum tersedia.')); bar.hidden = false; bar.dataset.periode = k; return; }
      const a = el('a', 'mi-btn', 'Unggah LK final'); a.href = x.tautan; a.target = '_blank'; a.rel = 'noopener noreferrer';
      const t = el('div'); t.append(el('b', '', `Pengumpulan LK final ${label(x.periode)}`), el('p', 'mi-note', `Unggah PDF yang sudah ditandatangani ke folder SharePoint nasional${x.batas ? ', paling lambat ' + tglD(x.batas) : ''}. Membuka tautan belum berarti berkas sudah terunggah, jadi pastikan berkas Anda tampil di folder itu.`));
      bar.replaceChildren(t, a); bar.hidden = false; bar.dataset.periode = k;
    };
    const ikat = () => { try { const d = frame.contentDocument; if (d && !d._akKumpul) { d._akKumpul = true; ['change', 'input'].forEach((ev) => d.addEventListener(ev, (e) => { if (e.target && e.target.matches && e.target.matches('[data-i="jenis"],[data-i="ta"],[data-i="per"]')) gambar(); }, true)); } } catch (e) { /* bingkai lain asal */ } };
    frame.addEventListener('load', () => { ikat(); if (!hal.hidden) gambar(); });
    const cek = () => { if (!hal.hidden) { ikat(); gambar(); } };
    new MutationObserver(cek).observe(hal, { attributes: true, attributeFilter: ['hidden'] }); cek();
  }

  /* ---------- Super Admin: Kelola Data ---------- */
  const kd = document.getElementById('kd-khusus');
  if (!kd || !superAdmin) return;
  const w = el('section', 'mi-card'); w.id = 'kd-kumpul';
  const thn = new Date().getFullYear(), sPer = el('select', 'ak-select');
  [thn, thn - 1].forEach((y) => ['T', 'TA', 'TW3', 'S1'].forEach((k) => sPer.append(new Option(label(`${y}-${k}`), `${y}-${k}`))));
  const iT = el('input'); iT.type = 'url'; iT.placeholder = 'https://….sharepoint.com/…'; iT.maxLength = 1600;
  const iB = el('input'); iB.type = 'date';
  const iC = el('input'); iC.type = 'text'; iC.maxLength = 500; iC.placeholder = 'Catatan untuk satker (opsional)';
  const simpan = el('button', 'mi-btn', 'Simpan tautan'); simpan.type = 'button';
  const pesan = el('p', 'mi-msg'); pesan.setAttribute('role', 'status');
  const daftar = el('ul', 'mi-note');
  const f = (l, i) => { const x = el('label', 'kh-field'); x.append(el('span', '', l), i); return x; };
  w.append(el('h2', '', 'Pengumpulan LK final'), el('p', 'mi-note', 'Satker membuka folder ini dari Aklap Studio dan mengunggah PDF bertanda tangan di SharePoint. Aplikasi tidak menyimpan berkas dan tidak membaca isi folder. Integrasi otomatis SharePoint, reviu, persetujuan KPA dan TTE institusi belum tersedia.'),
    f('Periode', sPer), f('Tautan folder SharePoint', iT), f('Batas penyampaian', iB), f('Catatan', iC), simpan, pesan, daftar);
  kd.append(w);
  let ada = [];
  const isi = () => { const x = ada.find((r) => r.periode === sPer.value); iT.value = x ? x.tautan : ''; iB.value = x && x.batas ? x.batas : ''; iC.value = x && x.catatan ? x.catatan : ''; };
  const segar = async () => {
    ada = (await muat()) || [];
    daftar.replaceChildren(...(ada.length ? ada.map((r) => el('li', '', `${label(r.periode)}: terpasang${r.batas ? ', batas ' + tglD(r.batas) : ''}`)) : [el('li', '', 'Belum ada tautan terpasang.')]));
    isi();
  };
  sPer.addEventListener('change', isi);
  simpan.addEventListener('click', async () => {
    const u = iT.value.trim();
    if (!sah(u)) { pesan.textContent = 'Tautan harus berupa alamat https pada domain sharepoint.com.'; return; }
    simpan.disabled = true; pesan.textContent = 'Menyimpan…';
    const baris = { periode: sPer.value, tautan: u, batas: iB.value || null, catatan: iC.value.trim() || null };
    const lama = ada.some((r) => r.periode === sPer.value);
    const { error } = lama ? await SB.from('setelan_pengumpulan').update(baris).eq('periode', sPer.value) : await SB.from('setelan_pengumpulan').insert(baris);
    simpan.disabled = false; pesan.textContent = error ? (error.message || 'Gagal menyimpan.') : `Tautan ${label(sPer.value)} tersimpan.`;
    if (!error) segar();
  });
  segar();
})();
