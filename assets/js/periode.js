/* Periode dan kelengkapan rincian tiap jenis telaah. Semua angka dihitung dari MI_DATA; tidak ada jumlah atau tanggal yang ditulis di sini.
   Metode dan hasil auditnya: docs/METODE-HITUNG.md. */
(() => {
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const fmt = (n) => Number(n).toLocaleString('id-ID');
  /* Jenis yang jumlah dan baris rinciannya memakai satuan hitung berbeda, jadi selisihnya bukan berarti rincian kurang. */
  const BEDA = {
    'TK-TM Ast': 'Jumlah dihitung pada satker penerima, sedangkan rinciannya tercatat pada satker pengirim.',
    'Kode Akun vs BMN': 'Jumlah dan baris rincian memakai satuan hitung yang berbeda.',
    'Kode Akun vs Persediaan': 'Jumlah dan baris rincian memakai satuan hitung yang berbeda.',
    'UYBDT': 'Jumlah dan baris rincian memakai satuan hitung yang berbeda. Rinciannya satu baris per satker, dengan saldo pada bulan terakhir yang terisi.'
  };
  /* Status rincian: lengkap, sebagian, belum, beda, nihil. "Gagal dimuat" dan "Data contoh" ditangani di tingkat halaman. */
  const status = (jenis, jumlah, baris) => {
    if (!jumlah && !baris) return { kode: 'nihil', label: 'Tidak ada issue', ket: 'Tidak ada Outstanding Issue untuk jenis ini.' };
    if (jumlah === baris) return { kode: 'lengkap', label: 'Lengkap', ket: '' };
    if (BEDA[jenis]) {
      if (!baris) return jenis === 'TK-TM Ast' ? { kode: 'beda', label: 'Ada di satker pengirim', ket: BEDA[jenis] } : { kode: 'belum', label: 'Rincian belum tersedia', ket: `Rincian ${fmt(jumlah)} Outstanding Issue ini belum ada di data aplikasi.` };
      return { kode: 'beda', label: 'Satuan hitung berbeda', ket: `${BEDA[jenis]} Jumlah ${fmt(jumlah)}, baris rincian ${fmt(baris)}.` };
    }
    if (!baris) return { kode: 'belum', label: 'Rincian belum tersedia', ket: `Rincian ${fmt(jumlah)} Outstanding Issue ini belum ada di data aplikasi.` };
    return baris < jumlah
      ? { kode: 'sebagian', label: 'Tersedia sebagian', ket: `Rincian tersedia untuk ${fmt(baris)} dari ${fmt(jumlah)} Outstanding Issue. Sisanya belum ada di data aplikasi.` }
      : { kode: 'beda', label: 'Perlu dicek', ket: `Baris rincian (${fmt(baris)}) lebih banyak dari jumlah Outstanding Issue (${fmt(jumlah)}).` };
  };
  /* Periode: periode telaah resmi dari MI_META.periode[jenis] bila diisi; kalau tidak, rentang yang terbaca pada baris rincian. */
  const periode = (jenis, baris) => {
    const resmi = ((window.MI_META || {}).periode || {})[jenis];
    if (resmi) return { resmi: true, teks: String(resmi) };
    const hari = [], bulan = new Set(), lain = new Set();
    baris.forEach((r) => {
      const t = String(r.tanggal || '').trim(); let m;
      if ((m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(t))) hari.push(m[3] + m[2] + m[1]);
      else if ((m = /^(\d{4})-(\d{2})$/.exec(t) || (!t && /^Rekon (\d{4})-(\d{2})$/.exec(r.dokumen || '')))) bulan.add(m[1] + m[2]);
      else if (/^Periode \d+$/.test(t)) lain.add(t);
      else if (!t && (m = /saldo ([A-Z][a-z]+)/.exec(r.uraian || '')) && BULAN.includes(m[1])) lain.add('Saldo ' + m[1]);
    });
    const tgl = (k) => `${+k.slice(6)} ${BULAN[k.slice(4, 6) - 1]} ${k.slice(0, 4)}`, bln = (k) => `${BULAN[k.slice(4, 6) - 1]} ${k.slice(0, 4)}`;
    const out = [];
    if (hari.length) { hari.sort(); const a = hari[0], b = hari[hari.length - 1]; out.push(a === b ? tgl(a) : a.slice(0, 6) === b.slice(0, 6) ? `${+a.slice(6)}–${tgl(b)}` : `${tgl(a)} – ${tgl(b)}`); }
    if (bulan.size) { const s = [...bulan].sort(); out.push(s.length > 1 ? `${bln(s[0])} – ${bln(s[s.length - 1])}` : bln(s[0])); }
    return { resmi: false, teks: [...out, ...lain].join(', ') || 'Belum tersedia di data' };
  };

  /* ---------- Pemetaan ke Kamus Troubleshooting: jenis telaah (dan kode akun untuk Telaah Akun) ke ID entri ---------- */
  const akunDari = (r) => (/\bakun\s+(\d{6})\b/i.exec(`${(r || {}).dokumen || ''} ${(r || {}).uraian || ''}`) || [])[1] || '';
  const panduanUntuk = (jenis, r) => {
    const D = window.AK_KAMUS, ids = D.entri.filter((e) => e.jenis.includes(jenis)).map((e) => e.id).sort();
    if (jenis === 'Telaah Akun' && r && D.akun_telaah[akunDari(r)]) return [D.akun_telaah[akunDari(r)]];
    if (jenis === 'TDK' && r) {
      const n = (k) => Number((new RegExp(`TDK ${k} (\\d+)`).exec(r.uraian || '') || [])[1] || 0), a = n('rupiah') > 0, b = n('COA/detil') > 0;
      if (a !== b) return [a ? 'ts-007' : 'ts-008'];
    }
    return ids;
  };

  Object.assign(window.AK, { mutu: { status, periode, BEDA }, panduanUntuk, akunDari });
})();
