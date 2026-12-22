/* Aklap Care: formulir konsultasi ke LO. Data satker dari MI_DATA, LO dan nomor dari narahubung.js.
   Pesan hanya disusun di peramban ini; pengguna memeriksa dan mengirimnya sendiri lewat WhatsApp. */
(() => {
  const form = document.getElementById('care-form');
  if (!form) return;
  const { el, posisi } = window.AK, q = (id) => document.getElementById('care-' + id);
  const SATKER = ((window.MI_DATA || {}).rekap || []).map((r) => ({ kode: r.kode_satker, nama: r.nama_satker }));
  const TOPIK = ['To Do List MyIntress', 'Transaksi Dalam Konfirmasi (TDK)', 'Hasil Telaah Manual Aklap', 'Jurnal dan Koreksi Akuntansi', 'Rekonsiliasi', 'Penyusunan Laporan Keuangan', 'Kebijakan Akuntansi', 'Lainnya'];
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const SESI = 'ak-care-satker';
  q('topik').append(new Option('Pilih topik', ''), ...TOPIK.map((t) => new Option(t, t)));
  q('jenis').append(new Option('Tidak ada', ''), ...(window.miJenis || []).map(([j]) => new Option(j, j)));

  let satker = null, asal = null;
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

  const pesan = () => {
    const o = lo(), baris = (nama, v) => (v ? `\n${nama}: ${v}` : '');
    return `Halo, Bapak/Ibu ${o ? o.nama : '[Nama LO]'}.\n\nSaya ${isi('pic') || '[Nama PIC]'} dari ${satker ? `${satker.nama} (${satker.kode})` : '[Nama Satker]'} ingin berkonsultasi terkait akuntansi dan pelaporan melalui Aklap Care.\n\nTopik konsultasi: ${isi('topik') || '[Topik konsultasi]'}${baris('Outstanding Issue', pakai('jenis') && isi('jenis'))}${baris('Periode', pakai('periode') && isi('periode'))}${baris('Kode Akun', pakai('akun') && isi('akun'))}\n\nUraian permasalahan:\n${isi('uraian').replace(/\s*Pertanyaan:$/, '') || '[Uraian permasalahan]'}\n\nMohon arahan dan bantuannya. Terima kasih.\n\n_Pesan ini disiapkan melalui Aklapedia._`;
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
    q('kirim').disabled = !!satker && !(o && o.hp);
    const k = kurang(); q('status').textContent = k.length ? `Lengkapi ${k.join(', ')}.` : 'Pesan siap dikirim.'; q('status').classList.remove('mi-gagal');
  };
  const kosongkanAsal = () => { ['jenis', 'periode', 'akun', 'uraian', 'topik'].forEach((id) => { q(id).value = ''; }); asal = null; };
  const pakaiSatker = (s, tulis) => {
    /* Rincian dari satker lain tidak boleh terbawa ke satker yang baru dipilih. */
    if (asal && s && s.kode !== asal) kosongkanAsal();
    satker = s;
    if (tulis && s) q('satker').value = label(s);
    if (s) { try { sessionStorage.setItem(SESI, s.kode); } catch (e) { /* penyimpanan tidak tersedia */ } }
    q('hasil').hidden = true; q('hasil').replaceChildren();
    segarkan();
  };
  const usul = () => {
    const teks = q('satker').value, x = cariSatker(teks), w = q('hasil');
    if (x.length === 1 && (/^\d{6}/.test(teks.trim()) || x[0].nama.toLowerCase() === teks.trim().toLowerCase())) { pakaiSatker(x[0], false); return; }
    satker = null; segarkan();
    w.hidden = !teks.trim();
    const k = el('p', 'mi-note', !x.length ? 'Satker tidak ditemukan. Ketik sebagian nama atau kode.' : x.length > 8 ? `${x.length} satker cocok. Ketik lebih lengkap untuk mempersempit.` : `${x.length} satker cocok. Pilih satu:`);
    w.replaceChildren(k, ...x.slice(0, 8).map((s) => { const b = el('button', 'ak-hasil-item'); b.type = 'button'; b.append(el('b', '', s.nama), el('span', '', s.kode)); b.addEventListener('click', () => { pakaiSatker(s, true); q('pic').focus(); }); return b; }));
  };
  q('satker').addEventListener('input', usul);
  q('satker').addEventListener('keydown', (e) => { if (e.key !== 'Enter') return; e.preventDefault(); const x = cariSatker(q('satker').value); if (x.length === 1) { pakaiSatker(x[0], true); q('pic').focus(); } });
  form.addEventListener('input', (e) => { if (e.target !== q('satker')) segarkan(); });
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
  const periodeDari = (r) => {
    const t = `${r.tanggal || ''}`.trim(), a = /^\d{2}-(\d{2})-(\d{4})$/.exec(t), b = /^(\d{4})-(\d{2})$/.exec(t) || /(\d{4})-(\d{2})$/.exec(t ? '' : r.dokumen || '');
    if (a) return `${BULAN[a[1] - 1]} ${a[2]}`;
    if (b && BULAN[b[2] - 1]) return `${BULAN[b[2] - 1]} ${b[1]}`;
    return (/^Periode \d+$/.test(t) ? `${t.slice(8)}, ` : '') + `data per ${posisi.panjang}`;
  };
  const topikDari = (j) => (!j ? '' : j === 'TDK' ? TOPIK[1] : j === 'Telaah Akun' ? TOPIK[2] : TOPIK[0]);
  const nilai = (v) => (v == null || v === '' || !isFinite(Number(v)) ? '' : `${Number(v) < 0 ? '-' : ''}Rp ${Math.abs(Number(v)).toLocaleString('id-ID')}`);
  window.AK.konsultasi = ({ kode, jenis, baris, topik, panduan }) => {
    const s = SATKER.find((x) => x.kode === kode); if (kode && !s) return;
    kosongkanAsal();
    q('jenis').value = jenis || ''; q('topik').value = topik || topikDari(jenis);
    if (s) q('periode').value = baris ? periodeDari(baris) : `data per ${posisi.panjang}`;
    if (panduan && !baris) q('uraian').value = `Permasalahan: ${panduan} (Kamus Troubleshooting)\n\nPertanyaan: `;
    if (baris) {
      q('akun').value = (/\bakun\s+(\d{6})\b/i.exec(`${baris.dokumen || ''} ${baris.uraian || ''}`) || [])[1] || '';
      q('uraian').value = [panduan && `Permasalahan: ${panduan} (Kamus Troubleshooting)`, baris.dokumen && `Dokumen: ${baris.dokumen}${/^\d{2}-/.test(baris.tanggal || '') ? `, ${baris.tanggal}` : ''}`, baris.uraian && `Uraian: ${baris.uraian}`, nilai(baris.nilai) && `Nilai: ${nilai(baris.nilai)}`, baris.tindakan && `Catatan penelaah: ${baris.tindakan}`].filter(Boolean).join('\n') + '\n\nPertanyaan: ';
    }
    if (s) { pakaiSatker(s, true); asal = kode; terakhir = window.dash.params().satker || ''; } else segarkan();
    window.dash.setParams({ ts: null });
    window.miKe('hal-care');
    const t = isi('pic') ? q('uraian') : q('pic'); t.focus({ preventScroll: true }); if (t === q('uraian')) t.setSelectionRange(t.value.length, t.value.length);
  };

  /* ---------- Isi otomatis: satker yang sedang dibuka, lalu yang terakhir dipilih di sesi ini ---------- */
  let terakhir = '';
  try { q('pic').value = (JSON.parse(localStorage.getItem('mi-isi-pengisi') || '{}').nama) || ''; } catch (e) { /* penyimpanan tidak tersedia */ }
  let sesi = ''; try { sesi = sessionStorage.getItem(SESI) || window.AK.satkerSaya.baca(); } catch (e) { /* penyimpanan tidak tersedia */ }
  const s0 = SATKER.find((x) => x.kode === sesi); if (s0) pakaiSatker(s0, true); else segarkan();
  window.dash.onData(() => {
    const p = window.dash.params();
    if (!p.satker || p.satker === terakhir) return;
    terakhir = p.satker;
    const s = SATKER.find((x) => x.kode === p.satker); if (s) pakaiSatker(s, true);
  });
})();
