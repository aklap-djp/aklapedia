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

  /* ---------- Super Admin: pengaturan di Studio (IV-021/022). Kelola Data tidak lagi memuat atau meminta data ini. ---------- */
  if (!superAdmin) return;
  const host = () => document.getElementById('hal-lk-e1');
  const BATAS_HOST = /(^|\.)sharepoint\.com$/i;
  const urlSah = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && BATAS_HOST.test(x.hostname) && /^[A-Za-z0-9-]+\.sharepoint\.com$/i.test(x.hostname) && sah(u); } catch (e) { return false; } };
  const hariIni = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
  const bukaPengaturan = async () => {
    const d = el('dialog', 'mi-dialog ak-dlg kh-dlg-lebar'); d.setAttribute('aria-labelledby', 'kumpul-judul');
    const h = el('h2', '', 'Pengaturan Pengumpulan LK'); h.id = 'kumpul-judul';
    const pesan = el('p', 'mi-msg'); pesan.setAttribute('role', 'status');
    const wadahT = el('div', 'mi-tablewrap'), t = el('table', 'mi-table'), tb = el('tbody'), thd = el('thead'), tr0 = el('tr');
    ['Periode', 'Batas penyampaian', 'Status', 'Catatan', 'Tautan', 'Aksi'].forEach((k) => { const c = el('th', '', k); c.scope = 'col'; tr0.append(c); }); thd.append(tr0); t.append(thd, tb); wadahT.append(t);
    const riwayat = el('details', 'kd-riwayat-kumpul'); riwayat.append(el('summary', '', 'Riwayat perubahan'));
    const tutup = el('button', 'mi-btn2', 'Tutup'); tutup.type = 'button'; tutup.addEventListener('click', () => d.close());
    const tambah = el('button', 'mi-btn-utama', '+ Tambah periode'); tambah.type = 'button';
    const aksiD = el('div', 'mi-dialog-aksi'); aksiD.append(tutup);
    d.append(h, el('p', 'mi-note', 'Satker membuka folder SharePoint ini dari Studio. Aplikasi tidak menyimpan berkas, tidak membaca isi folder dan tidak menandai berkas sudah diunggah.'), tambah, pesan, wadahT, riwayat, aksiD);
    (document.getElementById('mi-akar') || document.body).append(d); d.addEventListener('close', () => d.remove());
    const segar = async () => {
      const ada = (await muat()) || [];
      tb.replaceChildren(...(ada.length ? ada.map((r) => {
        const tr = el('tr'), lewat = r.batas && r.batas < hariIni();
        const st = el('span', 'mi-lencana ' + (lewat ? 'ak-frek-lain' : 'ak-frek-bln'), lewat ? 'Lewat tenggat' : 'Aktif');
        const link = el('a', '', r.tautan.replace(/^https:\/\//, '').slice(0, 48) + (r.tautan.length > 56 ? '…' : '')); link.href = r.tautan; link.target = '_blank'; link.rel = 'noopener noreferrer';
        const aksi = AK.deretAksi ? AK.deretAksi([
          AK.tombolIkon('salin', 'Salin tautan', async () => { try { await navigator.clipboard.writeText(r.tautan); pesan.textContent = 'Tautan tersalin.'; } catch (e) { pesan.textContent = 'Salin tidak tersedia di peramban ini.'; } }, { objek: label(r.periode) }),
          AK.tombolIkon('buka', 'Buka folder', () => window.open(r.tautan, '_blank', 'noopener'), { objek: label(r.periode) }),
          AK.tombolIkon('pensil', 'Ubah', () => form(r), { objek: label(r.periode) })
        ]) : el('span');
        [label(r.periode), r.batas ? tglD(r.batas) + ' 23.59 WIB' : '–', st, r.catatan || '', link, aksi].forEach((v) => { const td = el('td'); if (v instanceof Node) td.append(v); else td.textContent = v; tr.append(td); });
        return tr;
      }) : [(() => { const tr = el('tr'), td = el('td', '', 'Belum ada periode terpasang.'); td.colSpan = 6; tr.append(td); return tr; })()]));
      const rw = await SB.from('setelan_pengumpulan_riwayat').select('periode,tautan,batas,aksi,created_at').order('id', { ascending: false }).limit(50);
      const ul = el('ul', 'mi-note');
      (rw.data || []).forEach((x) => ul.append(el('li', '', `${new Date(x.created_at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB · ${label(x.periode)} · ${x.aksi}${x.batas ? ' · batas ' + tglD(x.batas) : ''}`)));
      if (!(rw.data || []).length) ul.append(el('li', '', rw.error ? 'Riwayat belum tersedia.' : 'Belum ada perubahan.'));
      riwayat.replaceChildren(el('summary', '', 'Riwayat perubahan'), ul);
      return ada;
    };
    const form = (r) => {
      const f = el('dialog', 'mi-dialog ak-dlg'); f.setAttribute('aria-labelledby', 'kumpul-form');
      const hf = el('h2', '', r ? `Ubah ${label(r.periode)}` : 'Tambah periode'); hf.id = 'kumpul-form';
      const thn = new Date().getFullYear();
      const sJ = el('select', 'ak-select'); [['S1', 'Semester I'], ['TW3', 'Triwulan III'], ['T', 'Tahunan (unaudited)'], ['TA', 'Tahunan (audited)']].forEach(([v, l]) => sJ.append(new Option(l, v)));
      const sY = el('select', 'ak-select'); [thn + 1, thn, thn - 1, thn - 2].forEach((y) => sY.append(new Option(String(y), String(y))));
      if (r) { const [y, k] = r.periode.split('-'); sY.value = y; sJ.value = k; sJ.disabled = true; sY.disabled = true; } else sY.value = String(thn);
      const iT = el('input'); iT.type = 'url'; iT.placeholder = 'https://….sharepoint.com/…'; iT.maxLength = 1600; iT.value = r ? r.tautan : '';
      const iB = el('input'); iB.type = 'date'; iB.value = r && r.batas ? r.batas : '';
      const iC = el('input'); iC.type = 'text'; iC.maxLength = 500; iC.value = r && r.catatan ? r.catatan : '';
      const pf = el('p', 'mi-dialog-pesan'); pf.setAttribute('role', 'alert');
      const fl = (l, i, k) => { const x = el('label', 'kh-field'); x.append(el('span', '', l), i); if (k) x.append(el('small', 'kd-ket', k)); return x; };
      const batal = el('button', 'mi-btn2', 'Batal'); batal.type = 'button'; batal.addEventListener('click', () => f.close());
      const simpan = el('button', 'mi-btn-utama', 'Simpan'); simpan.type = 'button';
      simpan.addEventListener('click', async () => {
        const u = iT.value.trim(), per = `${sY.value}-${sJ.value}`;
        if (!urlSah(u)) { pf.textContent = 'URL harus https pada host sharepoint.com organisasi.'; iT.setAttribute('aria-invalid', 'true'); iT.focus(); return; }
        simpan.disabled = true;
        const baris = { periode: per, tautan: u, batas: iB.value || null, catatan: iC.value.trim() || null };
        const ada = (await muat()) || [];
        const { error } = ada.some((x) => x.periode === per) ? await SB.from('setelan_pengumpulan').update({ tautan: baris.tautan, batas: baris.batas, catatan: baris.catatan }).eq('periode', per) : await SB.from('setelan_pengumpulan').insert(baris);
        simpan.disabled = false;
        if (error) { pf.textContent = error.message || 'Gagal menyimpan.'; return; }
        f.close(); pesan.textContent = `${label(per)} tersimpan.`; segar();
      });
      const af = el('div', 'mi-dialog-aksi'); af.append(batal, simpan);
      f.append(hf, fl('Jenis periode', sJ, 'Unaudited dan Audited dipisah.'), fl('Tahun', sY), fl('URL folder SharePoint', iT), fl('Tenggat (WIB)', iB, 'Berlaku sampai pukul 23.59 WIB. Folder tetap bisa dibuka setelah tenggat.'), fl('Catatan (opsional)', iC), pf, af);
      (document.getElementById('mi-akar') || document.body).append(f); f.addEventListener('close', () => f.remove());
      f.showModal ? f.showModal() : f.setAttribute('open', ''); iT.focus();
    };
    tambah.addEventListener('click', () => form(null));
    d.showModal ? d.showModal() : d.setAttribute('open', '');
    segar();
  };
  window.AK_PENGUMPULAN = { buka: bukaPengaturan };
  /* Tombol roda gigi di kepala Studio pusat; muncul saat halaman Studio Eselon I dibuka. */
  const pasang = () => {
    const h = host(); if (!h || h.querySelector('#kumpul-atur')) return;
    const b = AK.tombolIkon ? AK.tombolIkon('roda', 'Pengaturan Pengumpulan LK', bukaPengaturan) : el('button', 'mi-btn2', 'Pengaturan Pengumpulan LK');
    b.id = 'kumpul-atur'; if (!AK.tombolIkon) { b.type = 'button'; b.addEventListener('click', bukaPengaturan); }
    const bar = el('div', 'ak-studio-alat'); bar.append(b, el('span', 'kd-ket', 'Pengaturan Pengumpulan LK'));
    h.insertBefore(bar, h.firstChild);
  };
  pasang(); window.dash && window.dash.onData(pasang);
  /* Jalur lama ke pengaturan di Kelola Data dialihkan ke Studio untuk Super Admin saja. */
  const alih = () => { const p = window.dash && window.dash.params ? window.dash.params() : {}; if (p.hal === 'hal-kelola' && p.kd === 'kumpul') { window.dash.setParams({ hal: 'hal-lk-e1', kd: null }); setTimeout(bukaPengaturan, 200); } };
  window.addEventListener('hashchange', alih); alih();
})();
