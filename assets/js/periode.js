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
    const rentang = [...out, ...lain].join(', ') || 'Belum tersedia di data';
    return resmi ? { resmi: true, teks: String(resmi), telaah: String(resmi), rentang } : { resmi: false, teks: rentang, telaah: BELUM_PERIODE, rentang };
  };

  /* ---------- Pemetaan ke Kamus Troubleshooting: jenis telaah (dan kode akun untuk Telaah Akun) ke ID entri ---------- */
  const akunDari = (r) => (/\bakun\s+(\d{6})\b/i.exec(`${(r || {}).dokumen || ''} ${(r || {}).uraian || ''}`) || [])[1] || '';
  /* III-444: pemetaan yang diatur Super Admin (peta.js) didahulukan bila entri Troubleshooting-nya ada. */
  const dariPeta = (tujuan, jenis, akun) => (window.AK_PETA || []).filter((x) => x.tujuan === tujuan && (!x.jenis || x.jenis === jenis) && (!x.akun || x.akun === akun) && (x.jenis || x.akun))
    .sort((a, b) => (b.akun ? 2 : 0) + (b.jenis ? 1 : 0) - (a.akun ? 2 : 0) - (a.jenis ? 1 : 0));
  const panduanUntuk = (jenis, r) => {
    const D = window.AK_KAMUS, ids = D.entri.filter((e) => e.jenis.includes(jenis)).map((e) => e.id).sort();
    const pt = dariPeta('ts', jenis, akunDari(r)).map((x) => x.nilai).filter((id) => D.entri.some((e) => e.id === id));
    if (pt.length) return [...new Set(pt)];
    if (jenis === 'Telaah Akun' && r && D.akun_telaah[akunDari(r)]) return [D.akun_telaah[akunDari(r)]];
    if (jenis === 'TDK' && r) {
      const n = (k) => Number((new RegExp(`TDK ${k} (\\d+)`).exec(r.uraian || '') || [])[1] || 0), a = n('rupiah') > 0, b = n('COA/detil') > 0;
      if (a !== b) return [a ? 'ts-007' : 'ts-008'];
    }
    return ids;
  };


  /* ---------- MON-02: periode, asal data, dan status rekonsiliasi dari dua sumber ----------
     Status di sheet Rekap dan frasa status pada uraian rincian TDK bisa berasal dari periode dan waktu tarik yang berbeda.
     Keduanya ditampilkan apa adanya. Status yang konteks waktunya belum jelas atau saling bertentangan ditandai "Perlu konfirmasi"
     dan tidak pernah dinyatakan selesai. Angka di Rekap tidak diubah. */
  const META = () => window.MI_META || {};
  const kodeBulan = (t) => {
    const s = String(t || '').trim(); let m;
    if ((m = /^(\d{4})-(\d{2})/.exec(s))) return m[1] + '-' + m[2];
    if ((m = /^([A-Z][a-z]+) (\d{4})$/.exec(s)) && BULAN.includes(m[1])) return m[2] + '-' + String(BULAN.indexOf(m[1]) + 1).padStart(2, '0');
    return '';
  };
  const teksBulan = (k) => (/^\d{4}-\d{2}$/.test(k) ? `${BULAN[k.slice(5) - 1]} ${k.slice(0, 4)}` : '');
  const periodeResmi = (jenis) => String((META().periode || {})[jenis] || '').trim();
  const sumber = (nama) => (META().sumber || {})[nama] || null;
  const BELUM_PERIODE = 'Periode telaah belum tersedia';
  const arah = (t) => {
    const s = String(t || '');
    return {
      rekon: /\bRekon belum selesai/i.test(s) ? 'belum' : /\bRekon selesai/i.test(s) ? 'selesai' : '',
      todo: /\bTodolist belum selesai/i.test(s) ? 'belum' : /\bTodolist selesai/i.test(s) ? 'selesai' : ''
    };
  };
  const rekon = (kode) => {
    const D = window.MI_DATA || {}, r = (D.rekap || []).find((x) => x.kode_satker === kode);
    if (!r) return null;
    const sr = sumber('Rekap') || {}, pr = periodeResmi('Status rekonsiliasi') || sr.periode || '';
    const rekap = { nama: 'Sheet Rekap', teks: r.status_rekon || '', kelompok: r.kelompok_status || '', ...arah(r.status_rekon), periode: pr ? { kode: kodeBulan(pr), teks: pr } : null, tarik: sr.tarik || '', berkas: sr.berkas || '' };
    const baris = (D.rincian || []).filter((x) => x.kode_satker === kode && x.jenis === 'TDK');
    const frasa = [...new Set(baris.map((x) => String(x.uraian || '').split(' · ')[0].trim()).filter((t) => /\bRekon (belum )?selesai/i.test(t)))];
    const st = sumber('TDK') || {};
    let tdk = null;
    if (frasa.length) {
      const dok = [...new Set(baris.map((x) => (/Rekon (\d{4}-\d{2})/.exec(x.dokumen || '') || [])[1]).filter(Boolean))].sort();
      const pt = periodeResmi('TDK') || (dok.length === 1 ? teksBulan(dok[0]) : '');
      tdk = { nama: 'Rincian TDK', teks: frasa.join('; '), ...(frasa.length === 1 ? arah(frasa[0]) : { rekon: '', todo: '' }), periode: pt ? { kode: kodeBulan(pt), teks: pt, dari: periodeResmi('TDK') ? 'resmi' : 'dokumen' } : null, dokumen: dok.map((k) => 'Rekon ' + k).join(', '), tarik: st.tarik || '', berkas: st.berkas || '' };
    }
    if (!tdk) return { rekap, tdk: null, hasil: 'hanya-rekap', label: '', perlu: false, gabungan: rekap.rekon, todo: rekap.todo, ket: '' };
    const sama = rekap.rekon && rekap.rekon === tdk.rekon, todoBeda = !!(rekap.todo && tdk.todo && rekap.todo !== tdk.todo);
    let hasil, ket;
    if (rekap.periode && tdk.periode && rekap.periode.kode === tdk.periode.kode) {
      hasil = sama ? 'sejalan' : 'bertentangan';
      ket = sama ? 'Status di Rekap dan pada rincian TDK sejalan untuk periode yang sama.' : `Status di Rekap dan pada rincian TDK bertentangan untuk periode ${rekap.periode.teks}.`;
    } else if (rekap.periode && tdk.periode) {
      hasil = 'beda-periode';
      ket = `Status di Rekap untuk periode ${rekap.periode.teks}, sedangkan status pada rincian TDK untuk periode ${tdk.periode.teks}. Keduanya ditampilkan apa adanya. Status satu periode belum tentu berlaku untuk transaksi periode lain.`;
    } else {
      hasil = 'tanpa-periode';
      ket = `${rekap.periode ? '' : 'Periode status di Rekap belum tersedia. '}${tdk.periode ? `Status pada rincian TDK berasal dari ${tdk.periode.dari === 'resmi' ? 'periode' : 'dokumen'} ${tdk.dokumen || tdk.periode.teks}.` : 'Periode status pada rincian TDK belum tersedia.'} ${sama ? 'Arah keduanya sama, tetapi konteks waktunya belum bisa dipastikan.' : 'Arah keduanya berbeda dan penyebabnya belum diketahui.'}`;
    }
    /* Selesai hanya bila kedua sumber sejalan pada periode yang sama. Status belum selesai dari dua sumber tidak perlu konfirmasi. */
    const perlu = !sama || (hasil !== 'sejalan' && (rekap.rekon === 'selesai' || tdk.rekon === 'selesai'));
    const label = { sejalan: 'Sejalan', bertentangan: 'Bertentangan', 'beda-periode': 'Beda periode', 'tanpa-periode': sama ? 'Periode belum jelas' : 'Berbeda, periode belum jelas' }[hasil];
    return { rekap, tdk, hasil, label, perlu, todoBeda, gabungan: perlu ? 'konfirmasi' : rekap.rekon, todo: todoBeda ? 'konfirmasi' : rekap.todo, ket: ket.trim() + (perlu ? ' Perlu konfirmasi ke LO sebelum dianggap selesai.' : '') };
  };
  const teksSumber = (s) => [s.nama, s.dokumen && `dokumen ${s.dokumen}`, s.periode ? `periode ${s.periode.teks}${s.periode.dari === 'dokumen' ? ' (dari dokumen)' : ''}` : BELUM_PERIODE.toLowerCase(), s.tarik ? `ditarik ${s.tarik}` : '', s.berkas].filter(Boolean).join(' · ');
  /* Elemen tampilan status untuk Cek Telaah. */
  const rekonTampil = (k) => {
    const el = window.AK.el, baris = (teks, kelas, ket) => { const d = el('div', 'ak-rekon-baris'), p = el('span', 'mi-pill' + kelas, teks); d.append(p); if (ket) d.append(el('span', 'ak-rekon-sumber', ket)); return d; };
    const bad = (a) => (a === 'belum' ? ' mi-pill-bad' : '');
    const out = [baris(k.rekap.teks || '—', bad(k.rekap.rekon), (k.tdk ? 'Sumber: ' : '') + teksSumber(k.rekap) + (k.rekap.tarik ? '' : `, data per ${window.AK.teksPosisi.panjang}`))];
    if (k.tdk) out.push(baris(k.tdk.teks, bad(k.tdk.rekon), 'Sumber: ' + teksSumber(k.tdk)));
    if (k.tdk) { const c = el('p', 'ak-rekon-ket'); c.append(el('span', 'mi-pill ' + (k.perlu ? 'ak-mutu-sebagian' : 'ak-mutu-lengkap'), k.perlu ? 'Perlu konfirmasi' : k.label), ' ', k.ket); out.push(c); }
    return out;
  };

  /* ---------- MON-02: berapa Outstanding Issue satker yang rinciannya ada di aplikasi ---------- */
  const kelengkapan = (kode) => {
    const D = window.MI_DATA || {}, r = (D.rekap || []).find((x) => x.kode_satker === kode);
    if (!r) return null;
    const n = new Map(); (D.rincian || []).forEach((x) => { if (x.kode_satker === kode) n.set(x.jenis, (n.get(x.jenis) || 0) + 1); });
    const total = Number(r.total) || 0, kurang = [], pengirim = [], ragu = [];
    let tersedia = 0;
    (window.miJenis || []).forEach(([j]) => {
      const a = Number(r[j]) || 0, b = n.get(j) || 0;
      if (!a && !b) return;
      if (!a) { ragu.push({ jenis: j, baris: b }); return; }
      if (j === 'TK-TM Ast' && !b) { pengirim.push({ jenis: j, jumlah: a }); return; }
      if (BEDA[j]) { if (b) tersedia += a; else kurang.push({ jenis: j, jumlah: a, kurang: a }); return; }
      tersedia += Math.min(a, b); if (b < a) kurang.push({ jenis: j, jumlah: a, kurang: a - b });
    });
    const sisa = kurang.reduce((s, x) => s + x.kurang, 0);
    const bagian = [];
    if (total) bagian.push(`${fmt(tersedia)} dari ${fmt(total)} rincian tersedia di Aklapedia.`);
    if (sisa) bagian.push(`${fmt(sisa)} belum tersedia: ${kurang.map((x) => `${x.jenis} ${fmt(x.kurang)}`).join(', ')}.`);
    if (pengirim.length) bagian.push(pengirim.map((x) => `${fmt(x.jumlah)} ${x.jenis} tercatat di satker pengirim.`).join(' '));
    if (ragu.length) bagian.push(`Rekap mencatat nol untuk ${ragu.map((x) => `${x.jenis}, tetapi ada ${fmt(x.baris)} baris rinciannya`).join('; ')}. Satuan hitungnya perlu diverifikasi sebelum dianggap selesai.`);
    return { total, tersedia, sisa, kurang, pengirim, ragu, teks: bagian.join(' ') };
  };
  /* Jenis yang uraian sumbernya diragukan: uraian ditampilkan apa adanya, diberi peringatan, dan tidak disalin otomatis ke Aklap Care. */
  const RAGU_URAIAN = {
    'UYBDT': 'Uraian sumber menyebut "Uang yang belum disetor", sedangkan UYBDT pada Kamus Troubleshooting berarti Utang yang Belum Diterima Tagihannya. Uraian ditampilkan apa adanya sampai kolom sumber, akun, periode dan transformasinya diverifikasi penelaah.'
  };

  Object.assign(window.AK, { mutu: { status, periode, BEDA, RAGU_URAIAN, periodeResmi, BELUM_PERIODE }, panduanUntuk, akunDari, dariPeta, rekon, rekonTampil, kelengkapan });
})();
