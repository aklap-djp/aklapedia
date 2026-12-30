/* Batch IV, IV-023–026 dan IV-037: resolver materi kontekstual.
   Urutan: hak dan pengecualian unit, kondisi kasus dan akun spesifik (rute_materi), jenis/subjenis (AK_MATERI.jenis), lalu materi umum.
   Tujuan memakai ID stabil (ts-xxx, iv-xxx, kode akun jurnal, ID regulasi), tidak mencocokkan kata. Tujuan yang tidak ada di
   katalog versi aktif tidak menghasilkan tombol. Kegagalan memuat rute tidak menahan pembacaan temuan.
   API lama window.AK.dariPeta(tujuan, jenis, akun) dipertahankan dengan bentuk {tujuan, nilai, label} supaya pemakai lama tetap jalan. */
(() => {
  const AK = window.AK, M = window.AK_MATERI, K = window.AK_KAMUS;
  if (!AK || !M || !K) return;
  const SB = window.akSupabase;

  /* Tiga panduan ringkas khusus dari paket (iv-reklas, iv-ssbp, iv-425913) menjadi entri Troubleshooting dengan ID stabil. */
  (M.tambahan || []).forEach((t) => {
    if (K.entri.some((e) => e.id === t.id)) return;
    const asal = t.video_dari ? K.entri.find((e) => e.id === t.video_dari) : null;
    K.entri.push({ id: t.id, judul: t.judul, kategori: 'Panduan khusus', deskripsi: t.judul + '.', penyebab: [], langkah: t.langkah.slice(), hasil: 'Saldo akun sesuai bukti dan instruksi terbaru',
      kata_kunci: t.id, status: 'final', jenis: [], dasar: asal ? asal.dasar.slice() : [], jurnal: '', topik: '', asal: '', cocok: [], perlu: '', lanjutan: t.lanjutan || null, video_dari: t.video_dari || null });
  });
  const adaTs = (id) => K.entri.some((e) => e.id === id);

  /* Rute per kode akun: dibaca dari basis data. Tanpa isi, resolver memakai pemetaan jenis bawaan. */
  window.AK_RUTE = window.AK_RUTE || {};
  const muatRute = async () => {
    if (!SB) return;
    try { const { data, error } = await SB.from('rute_materi').select('kode,data,versi'); if (!error && data) data.forEach((r) => { window.AK_RUTE[r.kode] = r.data || {}; }); } catch (e) { /* katalog opsional */ }
  };
  AK.ruteSiap = muatRute();

  const satkerDari = (r) => (r && r.kode_satker) || (AK.satkerTunggal && AK.satkerTunggal()) || '';
  const akunDari = AK.akunDari || ((r) => (/\bakun\s+(\d{6})\b/i.exec(`${(r || {}).dokumen || ''} ${(r || {}).uraian || ''}`) || [])[1] || '');
  /* Rute akun berlaku hanya pada konteks Telaah Akun dan bila unit tidak dikecualikan. */
  const ruteAkun = (jenis, akun, kode) => {
    if (!akun || (jenis && jenis !== 'Telaah Akun')) return null;
    const r = window.AK_RUTE[akun]; if (!r) return null;
    if ((r.kecuali_satker || []).includes(kode)) return { dikecualikan: true };
    if (r.tindakan === 'Tidak terbit' || r.kelompok === 'Khusus') return { tanpaTugas: true, ...r };
    return r;
  };

  const tsUntuk = (jenis, r) => {
    const akun = akunDari(r), kode = satkerDari(r), ra = ruteAkun(jenis, akun, kode);
    if (ra && ra.dikecualikan) return [];
    if (ra && (ra.topik || []).length) return ra.topik.filter(adaTs);
    if (jenis === 'Telaah Akun' && akun && K.akun_telaah && K.akun_telaah[akun] && !ra) return [K.akun_telaah[akun]].filter(adaTs);
    const j = (M.jenis || {})[jenis];
    if (!j) return K.entri.filter((e) => e.jenis.includes(jenis)).map((e) => e.id).sort();
    if (jenis === 'TDK' && r) {
      // TDK Rupiah → ts-007, CoA → ts-008; keduanya bila keduanya ada; tidak jelas → tampilkan keduanya tanpa menebak.
      const n = (k) => Number((new RegExp(`TDK ${k} (\\d+)`).exec(r.uraian || '') || [])[1] || 0), a = n('rupiah') > 0, b = n('COA/detil') > 0;
      if (a !== b) return [a ? 'ts-007' : 'ts-008'];
    }
    return (j.topik || []).filter(adaTs);
  };
  const jurnalUntuk = (jenis, akun, kode) => {
    const ra = ruteAkun(jenis, akun, kode);
    if (ra && ra.dikecualikan) return [];
    if (ra && ra.journal) return [String(ra.journal)];
    return [];
  };
  const regulasiUntuk = (tsId) => ((M.topik || {})[tsId] || {}).regulasi || [];
  /* Video per topik: kunci gabungan topik + ID + detik; topik tambahan meminjam video topik asalnya. */
  const videoTopik = (tsId) => {
    const e = K.entri.find((x) => x.id === tsId), dari = e && e.video_dari ? e.video_dari : tsId, lihat = new Set();
    return (M.video || []).filter((v) => v.topik === dari).filter((v) => { const k = `${v.id}@${v.mulai}`; if (lihat.has(k)) return false; lihat.add(k); return /^[A-Za-z0-9_-]{11}$/.test(v.id); })
      .map((v) => ({ ...v, url: `https://www.youtube.com/watch?v=${v.id}&t=${Number(v.mulai) || 0}s`, embed: `https://www.youtube-nocookie.com/embed/${v.id}?start=${Number(v.mulai) || 0}&rel=0`, gambar: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg` }));
  };
  const telusurUntuk = (jenis, akun, kode) => { const ra = ruteAkun(jenis, akun, kode); if (!ra || ra.dikecualikan || !ra.telusur) return null; return (M.telusur || []).find((t) => t.id === ra.telusur) || null; };

  /* Bentuk lama: { tujuan, nilai, label }. 'care' tidak memetakan topik Care dari paket (petugas mengikuti unit dan Kanwil aktif). */
  const dariPeta = (tujuan, jenis, akun, r) => {
    const kode = satkerDari(r);
    if (tujuan === 'ts') return tsUntuk(jenis, r || (akun ? { dokumen: 'Akun ' + akun, kode_satker: kode } : null)).map((nilai) => ({ tujuan, nilai, jenis, akun }));
    if (tujuan === 'jurnal') return jurnalUntuk(jenis, akun, kode).map((nilai) => ({ tujuan, nilai, jenis, akun }));
    return [];
  };
  const panduanUntuk = (jenis, r) => tsUntuk(jenis, r);

  Object.assign(AK, { dariPeta, panduanUntuk, videoTopik, regulasiUntuk, telusurUntuk, ruteAkun, jurnalUntuk });
})();
