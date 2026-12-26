/* Aklap Care: formulir konsultasi ke LO. Data satker dari MI_DATA, LO dan nomor dari narahubung.js.
   Pesan hanya disusun di peramban ini; pengguna memeriksa dan mengirimnya sendiri lewat WhatsApp.
   CARE-01: draf terikat pada satu satker. Berganti satker menyimpan draf lama di memori halaman ini (tidak ke penyimpanan peramban),
   dan tombol WhatsApp hanya aktif bila satker sah sudah dipilih. */
(() => {
  const form = document.getElementById('care-form');
  if (!form) return;
  const { el, posisi } = window.AK, q = (id) => document.getElementById('care-' + id);
  const SATKER = ((window.MI_DATA || {}).rekap || []).map((r) => ({ kode: r.kode_satker, nama: r.nama_satker }));
  const TOPIK = ['To Do List MyIntress', 'Transaksi Dalam Konfirmasi (TDK)', 'Hasil Telaah Manual Aklap', 'Jurnal dan Koreksi Akuntansi', 'Rekonsiliasi', 'Penyusunan Laporan Keuangan', 'Kebijakan Akuntansi', 'Lainnya'];
  /* Satu tabel pemetaan jenis telaah ke topik, dipakai jalur Monitor dan Kamus. Jenis lain memakai To Do List MyIntress.
     Jurnal Manual: menunggu kesepakatan tim Aklap; sementara mengikuti Kamus Troubleshooting (ts-017). */
  const TOPIK_JENIS = { 'TDK': TOPIK[1], 'Telaah Akun': TOPIK[2], 'Jurnal Manual': TOPIK[3] };
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const SESI = 'ak-care-satker';
  q('topik').append(new Option('Pilih topik', ''), ...TOPIK.map((t) => new Option(t, t)));
  q('jenis').append(new Option('Tidak ada', ''), ...(window.miJenis || []).map(([j]) => new Option(j, j)));

  let satker = null;
  const isi = (id) => q(id).value.trim();
  const lo = () => (satker ? window.AK.loDari(satker.kode) : null);
  const label = (s) => `${s.kode} · ${s.nama}`;
  const cariSatker = (teks) => {
    const t = teks.trim().toLowerCase(), kode = (/^\d{6}/.exec(t) || [])[0];
    if (!t) return [];
    if (kode) return SATKER.filter((s) => s.kode === kode);
    const tepat = SATKER.filter((s) => s.nama.toLowerCase() === t);
    return tepat.length ? tepat : SATKER.filter((s) => s.nama.toLowerCase().includes(t) || s.kode.startsWith(t));
  };

  /* ---------- Draf per satker ---------- */
  const DRAF = ['topik', 'jenis', 'periode', 'akun', 'uraian'];
  const draf = new Map(); /* kode satker -> isian */
  let pemilik = null, cadangan = null;
  const ambilDraf = () => Object.fromEntries(DRAF.map((id) => [id, q(id).value]));
  const adaDraf = () => ['jenis', 'periode', 'akun', 'uraian'].some((id) => isi(id));
  const pasangDraf = (d) => { DRAF.forEach((id) => { q(id).value = d ? d[id] || '' : ''; }); };
  const namaDari = (kode) => (SATKER.find((s) => s.kode === kode) || { nama: kode }).nama;
  const kabarDraf = (isiKabar) => { const w = q('draf'); w.replaceChildren(...isiKabar); w.hidden = !isiKabar.length; };
  const tombol = (teks, klik) => { const b = el('button', 'mi-lihat', teks); b.type = 'button'; b.addEventListener('click', klik); return b; };
  const gambarDraf = (dari) => {
    const isiKabar = [];
    if (dari && draf.has(dari)) {
      isiKabar.push(el('span', '', `Draf untuk ${namaDari(dari)} disimpan sementara di halaman ini dan tidak ikut ke pesan ${satker ? satker.nama : 'satker ini'}.`),
        tombol(`Kembali ke ${namaDari(dari)}`, () => { const s = SATKER.find((x) => x.kode === dari); if (s) pakaiSatker(s, true); }),
        tombol(`Hapus draf ${namaDari(dari)}`, () => { draf.delete(dari); kabarDraf([]); q('satker').focus(); }));
    }
    if (cadangan) {
      isiKabar.push(el('span', '', 'Isian sebelumnya diganti dengan isian otomatis.'), tombol('Pulihkan isian sebelumnya', () => { pasangDraf(cadangan); cadangan = null; kabarDraf([]); segarkan(); q('uraian').focus(); }));
    }
    kabarDraf(isiKabar);
  };
  /* Pindah pemilik draf. Draf lama disimpan bila ada isinya; draf satker tujuan dipulihkan bila pernah ada. */
  const gantiPemilik = (kode) => {
    if (!kode || kode === pemilik) return null;
    const dari = pemilik && adaDraf() ? pemilik : null;
    if (dari) draf.set(dari, ambilDraf());
    if (pemilik) { pasangDraf(draf.get(kode)); draf.delete(kode); }
    pemilik = kode; cadangan = null;
    return dari;
  };

  const pesan = () => {
    const o = lo(), baris = (nama, v) => (v ? `\n${nama}: ${v}` : '');
    return `Halo, Bapak/Ibu ${o ? o.nama : '[Nama LO]'}.\n\nSaya ${isi('pic') || '[Nama PIC]'} dari ${satker ? `${satker.nama} (${satker.kode})` : '[Nama Satker]'} ingin berkonsultasi terkait akuntansi dan pelaporan melalui Aklap Care.\n\nTopik konsultasi: ${isi('topik') || '[Topik konsultasi]'}${baris('Outstanding Issue', pakai('jenis') && isi('jenis'))}${baris('Periode', pakai('periode') && isi('periode'))}${baris('Kode Akun', pakai('akun') && isi('akun'))}${baris('Posisi data Aklapedia', pakai('jenis') && isi('jenis') && window.AK.teksPosisi.panjang)}\n\nUraian permasalahan:\n${isi('uraian').replace(/\s*Pertanyaan:$/, '') || '[Uraian permasalahan]'}\n\nMohon arahan dan bantuannya. Terima kasih.\n\n_Pesan ini disiapkan melalui Aklapedia._`;
  };
  /* Isian yang relevan per topik. Topik kosong menampilkan semuanya; isian yang tersembunyi tidak ikut di pesan. */
  const TANPA = { 'Penyusunan Laporan Keuangan': ['jenis'], 'Kebijakan Akuntansi': ['jenis', 'periode'], 'Lainnya': ['jenis', 'periode', 'akun'] };
  const pakai = (id) => !(TANPA[isi('topik')] || []).includes(id);
  const kurang = () => [!satker && 'satuan kerja', !isi('pic') && 'nama PIC', !isi('topik') && 'topik konsultasi', !isi('uraian') && 'uraian permasalahan'].filter(Boolean);
  const segarkan = () => {
    const o = lo();
    ['jenis', 'periode', 'akun'].forEach((id) => { q(id).closest('.care-isian').hidden = !pakai(id); });
    q('lo').replaceChildren(...(o ? [el('b', '', o.nama), el('span', '', o.hp ? window.AK.hpRapi(o.hp) : 'Nomor WhatsApp belum tersedia'), el('span', 'care-unit', 'Mendampingi ' + o.unit.map((u) => u.nama).join(', '))] : [el('span', '', satker ? 'LO belum dipetakan untuk satker ini.' : 'Pilih satuan kerja terlebih dahulu.')]));
    q('pesan').textContent = pesan();
    /* Tujuan tepat di atas tombol: unit dan LO yang akan menerima pesan. */
    const t = q('tujuan');
    if (satker && o) t.replaceChildren(el('span', 'care-tujuan-label', 'Tujuan pesan'), el('b', '', `${o.nama}${o.hp ? ' · ' + window.AK.hpRapi(o.hp) : ''}`), el('span', '', `LO untuk ${satker.nama} (${satker.kode})`));
    else t.replaceChildren(el('span', 'care-tujuan-label', 'Tujuan pesan'), el('span', '', satker ? `LO untuk ${satker.nama} belum dipetakan.` : 'Belum ada. Pilih satuan kerja dari daftar; tombol WhatsApp aktif setelah satker sah dipilih.'));
    q('kirim').disabled = !satker || !o || !o.hp;
    const k = kurang(); q('status').textContent = k.length ? `Lengkapi ${k.join(', ')}.` : o && o.hp ? 'Pesan siap dikirim.' : 'Nomor WhatsApp LO belum tersedia. Salin pesan dan kirim lewat saluran lain.'; q('status').classList.remove('mi-gagal');
  };
  const pakaiSatker = (s, tulis) => {
    /* Rincian dari satker lain tidak boleh terbawa ke satker yang baru dipilih. Memilih ulang satker yang sama tidak mengubah draf. */
    const dari = s ? gantiPemilik(s.kode) : null;
    satker = s;
    if (tulis && s) q('satker').value = label(s);
    if (s) { try { sessionStorage.setItem(SESI, s.kode); } catch (e) { /* penyimpanan tidak tersedia */ } }
    q('hasil').hidden = true; q('hasil').replaceChildren();
    if (s) gambarDraf(dari);
    segarkan();
  };
  const usul = () => {
    const teks = q('satker').value, x = cariSatker(teks), w = q('hasil');
    if (x.length === 1 && (/^\d{6}/.test(teks.trim()) || x[0].nama.toLowerCase() === teks.trim().toLowerCase())) { pakaiSatker(x[0], false); return; }
    /* Selama mencari, satker belum sah: draf tetap milik satker sebelumnya dan tombol WhatsApp nonaktif. */
    satker = null; segarkan();
    w.hidden = !teks.trim();
    const k = el('p', 'mi-note', !x.length ? 'Satker tidak ditemukan. Ketik sebagian nama atau kode.' : x.length > 8 ? `${x.length} satker cocok. Ketik lebih lengkap untuk mempersempit.` : `${x.length} satker cocok. Pilih satu:`);
    w.replaceChildren(k, ...x.slice(0, 8).map((s) => { const b = el('button', 'ak-hasil-item'); b.type = 'button'; b.append(el('b', '', s.nama), el('span', '', s.kode)); b.addEventListener('click', () => { pakaiSatker(s, true); q('pic').focus(); }); return b; }));
  };
  q('satker').addEventListener('input', usul);
  q('satker').addEventListener('keydown', (e) => { if (e.key !== 'Enter') return; e.preventDefault(); const x = cariSatker(q('satker').value); if (x.length === 1) { pakaiSatker(x[0], true); q('pic').focus(); } });
  form.addEventListener('input', (e) => { if (e.target === q('satker')) return; if (!pemilik && satker) pemilik = satker.kode; segarkan(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const o = lo(), k = kurang();
    if (k.length || !o || !o.hp) {
      q('status').textContent = k.length ? `Lengkapi ${k.join(', ')} sebelum menghubungi LO.` : 'Nomor WhatsApp LO belum tersedia.'; q('status').classList.add('mi-gagal');
      const id = !satker ? 'satker' : !isi('pic') ? 'pic' : !isi('topik') ? 'topik' : 'uraian'; q(id).focus(); return;
    }
    window.open(`https://wa.me/${o.hp}?text=${encodeURIComponent(pesan())}`, '_blank', 'noopener,noreferrer');
  });
  q('salin').addEventListener('click', async () => {
    let ok = false; try { await navigator.clipboard.writeText(pesan()); ok = true; } catch (e) { ok = false; }
    q('status').textContent = ok ? 'Pesan berhasil disalin.' : 'Penyalinan otomatis tidak tersedia. Silakan salin teks dari pratinjau.';
  });

  /* ---------- Dari detail Outstanding Issue ---------- */
  /* Periode telaah resmi bila ada; kalau tidak, bulan dari tanggal dokumen. Waktu tarik data tidak diisikan sebagai periode. */
  const periodeDari = (r, jenis) => {
    const resmi = String(((window.MI_META || {}).periode || {})[jenis] || '').trim(); if (resmi) return resmi;
    if (!r) return '';
    const t = `${r.tanggal || ''}`.trim(), a = /^\d{2}-(\d{2})-(\d{4})$/.exec(t), b = /^(\d{4})-(\d{2})$/.exec(t) || /(\d{4})-(\d{2})$/.exec(t ? '' : r.dokumen || '');
    if (a) return `${BULAN[a[1] - 1]} ${a[2]}`;
    if (b && BULAN[b[2] - 1]) return `${BULAN[b[2] - 1]} ${b[1]}`;
    return /^Periode \d+$/.test(t) ? t.slice(8) : '';
  };
  const topikDari = (j) => (!j ? '' : TOPIK_JENIS[j] || TOPIK[0]);
  window.AK.topikUntuk = topikDari;
  const nilai = (v) => (v == null || v === '' || !isFinite(Number(v)) ? '' : `${Number(v) < 0 ? '-' : ''}Rp ${Math.abs(Number(v)).toLocaleString('id-ID')}`);
  window.AK.konsultasi = ({ kode, jenis, baris, topik, panduan, kosong, akun }) => {
    const s = SATKER.find((x) => x.kode === kode); if (kode && !s) return;
    const dari = s ? gantiPemilik(s.kode) : null;
    cadangan = adaDraf() ? ambilDraf() : null;
    pasangDraf(null);
    q('jenis').value = jenis || ''; q('topik').value = jenis ? topikDari(jenis) : topik || '';
    if (s) q('periode').value = periodeDari(baris, jenis);
    /* III-441: akun dari konteks Troubleshooting ikut ke pesan; topik dari pemetaan pengelola bila ada. */
    if (akun && /^\d{6}$/.test(akun)) q('akun').value = akun;
    const tp = window.AK.dariPeta ? window.AK.dariPeta('care', jenis, akun || '')[0] : null; if (tp && TOPIK.includes(tp.nilai)) q('topik').value = tp.nilai;
    const catatan = [];
    if (s && jenis === 'TDK' && window.AK.rekon) { const k = window.AK.rekon(s.kode); if (k && k.perlu) catatan.push(`Catatan Aklapedia: status rekonsiliasi di Rekap (${k.rekap.teks}) dan pada rincian TDK (${k.tdk.teks}) perlu dikonfirmasi. ${k.tdk.periode ? `Status pada rincian TDK berasal dari ${k.tdk.dokumen || k.tdk.periode.teks}.` : ''}`.trim()); }
    if (panduan && !baris && !kosong) q('uraian').value = `Permasalahan: ${panduan} (Kamus Troubleshooting)\n\nPertanyaan: `;
    if (kosong) q('uraian').value = [`Rekap Aklapedia mencatat ${Number(kosong.jumlah).toLocaleString('id-ID')} Outstanding Issue ${jenis} untuk satker ini, tetapi rinciannya belum tersedia di Aklapedia.`, ...catatan].join('\n') + '\n\nMohon informasi rinciannya.\n\nPertanyaan: ';
    if (baris) {
      const ragu = (window.AK.mutu.RAGU_URAIAN || {})[jenis];
      q('akun').value = (/\bakun\s+(\d{6})\b/i.exec(`${baris.dokumen || ''} ${baris.uraian || ''}`) || [])[1] || (/^\d{6}$/.test(akun || '') ? akun : '');
      q('uraian').value = [panduan && `Permasalahan: ${panduan} (Kamus Troubleshooting)`, baris.dokumen && `Dokumen: ${baris.dokumen}${/^\d{2}-/.test(baris.tanggal || '') ? `, ${baris.tanggal}` : ''}`,
        baris.uraian && (ragu ? 'Uraian: tidak disalin karena uraian sumber jenis ini sedang diverifikasi penelaah.' : `Uraian: ${baris.uraian}`), nilai(baris.nilai) && `Nilai: ${nilai(baris.nilai)}`, baris.tindakan && `Catatan penelaah: ${baris.tindakan}`, ...catatan].filter(Boolean).join('\n') + '\n\nPertanyaan: ';
    }
    if (s) { pakaiSatker(s, true); terakhir = window.dash.params().satker || ''; } else segarkan();
    gambarDraf(dari);
    window.dash.setParams({ ts: null });
    window.miKe('hal-care');
    const t = isi('pic') ? q('uraian') : q('pic'); t.focus({ preventScroll: true }); if (t === q('uraian')) t.setSelectionRange(t.value.length, t.value.length);
  };

  /* ---------- Isi otomatis: satker yang sedang dibuka, lalu yang terakhir dipilih di sesi ini ---------- */
  let terakhir = '';
  /* Nama PIC tidak lagi diambil dari penyimpanan peramban (versi lama menyimpan nama, NIP, dan HP di sana). */
  let sesi = ''; try { sesi = sessionStorage.getItem(SESI) || window.AK.satkerSaya.baca(); } catch (e) { /* penyimpanan tidak tersedia */ }
  const s0 = SATKER.find((x) => x.kode === sesi); if (s0) pakaiSatker(s0, true); else segarkan();
  window.dash.onData(() => {
    const p = window.dash.params();
    if (!p.satker || p.satker === terakhir) return;
    terakhir = p.satker;
    const s = SATKER.find((x) => x.kode === p.satker); if (s) pakaiSatker(s, true);
  });
})();
