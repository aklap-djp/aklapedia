/* III-421–428, I01, I02: pembaca cetakan sumber untuk Kelola Data. Membaca XLSX (tanpa pustaka luar), CSV/TSV/TXT, tabel HTML,
   lalu mengenali jenis tiap sheet dari baris judul kolom dan isi, bukan dari nama berkas. Tidak menjalankan kode dari berkas.
   Keluaran: daftar sheet {berkas, sheet, jenis, keyakinan, alasan, rincian[], ditahan[], baris, tersembunyi}.
   Pemetaan kolom mengikuti pengurai lama (rincian_myintress.py) agar ID temuan tetap sama untuk data yang sama. */
(() => {
  const G = typeof window !== 'undefined' ? window : globalThis;

  /* ---------- ZIP + XLSX ---------- */
  const u16 = (b, i) => b[i] | (b[i + 1] << 8), u32 = (b, i) => (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24)) >>> 0;
  const inflate = async (data) => {
    const out = new Response(new Response(data).body.pipeThrough(new DecompressionStream('deflate-raw')));
    return new Uint8Array(await out.arrayBuffer());
  };
  const bukaZip = async (buf) => {
    const b = new Uint8Array(buf); let e = -1;
    for (let i = b.length - 22; i >= Math.max(0, b.length - 66000); i--) if (u32(b, i) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('Bukan berkas ZIP/XLSX yang utuh.');
    const n = u16(b, e + 10); let p = u32(b, e + 16); const isi = new Map();
    for (let k = 0; k < n; k++) {
      if (u32(b, p) !== 0x02014b50) throw new Error('Direktori ZIP rusak.');
      const metode = u16(b, p + 10), ukur = u32(b, p + 20), ln = u16(b, p + 28), lx = u16(b, p + 30), lk = u16(b, p + 32), off = u32(b, p + 42);
      const nama = new TextDecoder().decode(b.subarray(p + 46, p + 46 + ln));
      isi.set(nama, async () => {
        const d = off + 30 + u16(b, off + 26) + u16(b, off + 28), data = b.subarray(d, d + ukur);
        if (metode === 0) return data; if (metode === 8) return inflate(data);
        throw new Error('Metode kompresi ZIP tidak didukung.');
      });
      p += 46 + ln + lx + lk;
    }
    return isi;
  };
  const xmlTeks = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&amp;/g, '&');
  const kolomKe = (ref) => { let n = 0; for (const c of ref.replace(/\d+/g, '')) n = n * 26 + (c.charCodeAt(0) - 64); return n - 1; };
  const bacaXlsx = async (buf) => {
    const z = await bukaZip(buf), dec = new TextDecoder();
    const ambil = async (n) => (z.has(n) ? dec.decode(await z.get(n)()) : '');
    const wb = await ambil('xl/workbook.xml');
    if (!wb) throw new Error('Workbook tidak ditemukan di berkas.');
    const rels = await ambil('xl/_rels/workbook.xml.rels'), relMap = new Map();
    for (const m of rels.matchAll(/<Relationship\b[^>]*>/g)) { const id = /Id="([^"]+)"/.exec(m[0]), t = /Target="([^"]+)"/.exec(m[0]); if (id && t) relMap.set(id[1], t[1].replace(/^\/?xl\//, '').replace(/^\//, '')); }
    const ss = [], sst = await ambil('xl/sharedStrings.xml');
    for (const m of sst.matchAll(/<si>([\s\S]*?)<\/si>/g)) ss.push(xmlTeks([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => x[1]).join('')));
    const hasil = [];
    for (const m of wb.matchAll(/<sheet\b[^>]*>/g)) {
      const nama = xmlTeks((/name="([^"]*)"/.exec(m[0]) || [])[1] || ''), rid = (/r:id="([^"]+)"/.exec(m[0]) || /\bid="([^"]+)"/.exec(m[0]) || [])[1];
      const tersembunyiSheet = /state="(hidden|veryHidden)"/.test(m[0]);
      const xml = await ambil('xl/' + (relMap.get(rid) || ''));
      const rows = []; let tersembunyi = 0;
      for (const r of xml.matchAll(/<row\b([^>]*)>([\s\S]*?)<\/row>|<row\b([^>]*)\/>/g)) {
        const atr = r[1] || r[3] || '', idx = Number((/\br="(\d+)"/.exec(atr) || [])[1] || rows.length + 1) - 1;
        if (/hidden="(1|true)"/.test(atr)) tersembunyi++;
        const baris = [];
        for (const c of (r[2] || '').matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
          const a = c[1], ref = (/\br="([A-Z]+)\d+"/.exec(a) || [])[1], t = (/\bt="([^"]+)"/.exec(a) || [])[1], body = c[2] || '';
          let v = (/<v>([\s\S]*?)<\/v>/.exec(body) || [])[1];
          if (t === 's') v = ss[Number(v)]; else if (t === 'inlineStr') v = [...body.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => x[1]).join(''); 
          if (v != null && t !== 's') v = xmlTeks(v);
          baris[ref ? kolomKe(ref) : baris.length] = v == null ? '' : String(v);
        }
        for (let i = 0; i < baris.length; i++) if (baris[i] == null) baris[i] = '';
        rows[idx] = baris;
      }
      for (let i = 0; i < rows.length; i++) if (!rows[i]) rows[i] = [];
      hasil.push({ sheet: nama, rows, tersembunyi, sheetTersembunyi: tersembunyiSheet });
    }
    return hasil;
  };

  /* ---------- Teks berpemisah dan HTML ---------- */
  const bacaTeks = (teks) => {
    const baris = teks.replace(/^\uFEFF/, '').split(/\r?\n/);
    const contoh = baris.slice(0, 20).join('\n'), hit = (c) => (contoh.match(new RegExp(c === '|' ? '\\|' : c, 'g')) || []).length;
    const pemisah = ['\t', ';', ','].sort((a, b) => hit(b) - hit(a))[0];
    const pecah = (l) => { const o = []; let cur = '', q = false; for (let i = 0; i < l.length; i++) { const ch = l[i]; if (q) { if (ch === '"' && l[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; } else if (ch === '"' && cur === '') q = true; else if (ch === pemisah) { o.push(cur); cur = ''; } else cur += ch; } o.push(cur); return o; };
    // Berkas teks dari ekspor gabungan dapat memuat beberapa sheet bertanda "## Sheet: Nama".
    const sheets = []; let cur = { sheet: 'Sheet1', rows: [], tersembunyi: 0 };
    for (const l of baris) {
      const m = /^## Sheet:\s*(.+)$/.exec(l.trim());
      if (m) { if (cur.rows.some((r) => r.some((x) => x))) sheets.push(cur); cur = { sheet: m[1].trim(), rows: [], tersembunyi: 0 }; continue; }
      cur.rows.push(pecah(l));
    }
    if (cur.rows.some((r) => r.some((x) => x))) sheets.push(cur);
    return sheets;
  };
  const bacaHtml = (teks) => {
    if (typeof DOMParser === 'undefined') return [];
    const doc = new DOMParser().parseFromString(teks, 'text/html'), out = [];
    doc.querySelectorAll('table').forEach((t, i) => {
      const rows = [...t.querySelectorAll('tr')].map((tr) => [...tr.children].flatMap((td) => { const v = td.textContent.replace(/\s+/g, ' ').trim(); return Array(Math.max(1, Number(td.getAttribute('colspan')) || 1)).fill(v).map((x, k) => (k ? '' : x)); }));
      out.push({ sheet: (t.getAttribute('aria-label') || t.querySelector('caption')?.textContent || 'Tabel ' + (i + 1)).trim(), rows, tersembunyi: 0 });
    });
    return out;
  };

  /* ---------- Pengenal jenis ---------- */
  const norm = (s) => String(s == null ? '' : s).replace(/^"+|"+$/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  const c = (r, i) => { const v = i < r.length ? String(r[i] == null ? '' : r[i]).trim() : ''; return v === '-' || v === '#N/A' ? '' : v; };
  const num = (v) => { v = String(v || '').replace(/\s/g, ''); if (!v || v === '-') return null; const n = Number(v); return Number.isFinite(n) ? n : null; };
  const gab = (...x) => x.filter((y) => y).join(' · ');
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const tglIso = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/.exec(v); if (!m) return v; const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4] + 7, +m[5], +m[6])); return `${String(d.getUTCDate()).padStart(2, '0')}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${d.getUTCFullYear()}`; };
  const serial = (v) => { const n = Number(v); if (!/^\d{5}(\.\d+)?$/.test(String(v)) || n < 20000 || n > 80000) return v; const d = new Date(Date.UTC(1899, 11, 30) + Math.round(n * 86400000)); return `${String(d.getUTCDate()).padStart(2, '0')}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${d.getUTCFullYear()}`; };
  // Tanda kolom per jenis (urutan judul), lalu pemetaan baris. Diambil dari struktur cetakan MyIntress.
  const H = (s) => s.split('|');
  const DETIL = H('kode kanwil|kode satker|nama satker|dok. sumber|no dokumen|tanggal dokumen|akun|jumlah|nilai|kode barang|akun barang|unit teknis|operator|nomor spp|status sp2d|keterangan');
  const AKUNBRG = H('kode kanwil|kode satker|nama satker|dok. sumber|no dokumen|tanggal dokumen|akun|uraian akun|keterangan|kode barang|jumlah barang|harga satuan|harga total|no. sp2d|konfirmasi');
  const petaDetil = (r) => ({ kode: c(r, 1), dokumen: c(r, 4), tanggal: serial(c(r, 5)), uraian: gab(c(r, 3), c(r, 10), c(r, 15)), nilai: num(c(r, 8)) });
  const petaAkunBrg = (r) => ({ kode: c(r, 1), dokumen: c(r, 4), tanggal: serial(c(r, 5)), uraian: gab('akun ' + c(r, 6) + ' ' + c(r, 7), c(r, 8), 'kode barang ' + c(r, 9)), nilai: num(c(r, 12)) });
  const JENIS = [
    { jenis: 'Aset Belum Detil', kolom: DETIL, peta: petaDetil, isi: (rs) => skorIsi(rs, (r) => !/persediaan/i.test(c(r, 10)) && !/^1/.test(c(r, 9))) },
    { jenis: 'Persediaan Belum Detil', kolom: ['kd kanwil', 'kd satker', ...DETIL.slice(2)], peta: petaDetil, isi: (rs) => skorIsi(rs, (r) => /persediaan|^1/i.test(c(r, 10) + ' ' + c(r, 9).slice(0, 1)) || /^1/.test(c(r, 9))) },
    { jenis: 'Aset Belum Valprove', kolom: H('kode kanwil|kode uakpb|nama satker|nomor sppa|kode barang|nama barang|jumlah|nup|nomor dokumen|merek/tipe|tanggal perolehan|tanggal pembukuan|nilai satuan|nilai total|kode jenis transasksi|kondisi|status persetujuan'),
      peta: (r) => ({ kode: c(r, 1), dokumen: c(r, 3), tanggal: serial(c(r, 11)), uraian: gab(c(r, 5), 'kode barang ' + c(r, 4), 'NUP ' + c(r, 7), c(r, 16)), nilai: num(c(r, 13)) }) },
    { jenis: 'TKI-TMI Ast', kolom: H('kode_uakpb|kode kanwil|kode satker|nama satker|kode barang|no awal|no akhir|no sppa|jenis transaksi|tanggal buku|status persetujuan|keterangan|satker tujuan|kode kanwil|kode satker|nama satker'),
      peta: (r) => ({ kode: c(r, 2), dokumen: c(r, 7), tanggal: serial(c(r, 9)), uraian: gab('kode barang ' + c(r, 4), 'NUP ' + c(r, 5) + '-' + c(r, 6), c(r, 11), c(r, 15) ? 'ke ' + c(r, 15) : ''), nilai: null }) },
    { jenis: 'Persediaan Belum Approve', kolom: H('kode kanwil|kode satker|satker|no. dokumen|jenis transaksi|total|periode tutup buku'),
      peta: (r) => ({ kode: c(r, 1), dokumen: c(r, 3), tanggal: c(r, 6), uraian: c(r, 4), nilai: num(c(r, 5)) }) },
    { jenis: 'TDK', kolom: H('kode kanwil|kode satker|nama satker|jenis rekon|status rekonsiliasi|tanggal shr|tdk rupiah|tdk coa/detil'),
      peta: (r) => ({ kode: c(r, 1), dokumen: 'Rekon ' + c(r, 3), tanggal: c(r, 5), uraian: gab(c(r, 4), 'TDK rupiah ' + c(r, 6), 'TDK COA/detil ' + c(r, 7)), nilai: null }) },
    { jenis: 'Belum Catat SP2D Koreksi', kolom: H('kode kanwil|kode satker|nama satker|no spp koreksi|tanggal spm koreksi|status'),
      peta: (r) => ({ kode: c(r, 1), dokumen: 'SPP ' + c(r, 3), tanggal: serial(c(r, 4)), uraian: c(r, 5), nilai: null }) },
    { jenis: 'TK-TM Ast', kolom: H('kd uakpb|kd kanwil|kd satker|nama kpp|kode barang|nup|no sppa|kd jenis transaksi|tgl pembukuan|periode|status persetujuan|kd uakpb|kd kanwil|kd satker|nama kpp'),
      peta: (r) => ({ kode: c(r, 2), dokumen: c(r, 6), tanggal: tglIso(serial(c(r, 8))), uraian: gab('kode barang ' + c(r, 4), 'NUP ' + c(r, 5), c(r, 14) ? 'ke ' + c(r, 14) : '', 'status ' + c(r, 10)), nilai: null }) },
    { jenis: 'Kode Akun vs BMN', kolom: AKUNBRG, peta: petaAkunBrg, isi: (rs) => skorIsi(rs, (r) => /^[2-9]/.test(c(r, 9))) },
    { jenis: 'Kode Akun vs Persediaan', kolom: AKUNBRG, peta: petaAkunBrg, isi: (rs) => skorIsi(rs, (r) => /^1/.test(c(r, 9))) },
    { jenis: 'Saldo Tidak Normal', kolom: H('kode kanwil|kode satker|nama satker|periode|akun|uraian|debit|kredit|saldo normal|keterangan|konfirmasi'),
      peta: (r) => ({ kode: c(r, 1), dokumen: 'Akun ' + c(r, 4), tanggal: 'Periode ' + c(r, 3), uraian: gab(c(r, 5), 'saldo normal ' + c(r, 8)), nilai: (num(c(r, 6)) || 0) - (num(c(r, 7)) || 0) }) },
    { jenis: 'Pagu Minus', kolom: H('kode kanwil|kode satker|nama satker|program|kegiatan|output|akun|pagu|revisi pagu|realisasi|sisa pagu'),
      peta: (r) => ({ kode: c(r, 1), dokumen: gab('akun ' + c(r, 6), c(r, 3), c(r, 4), c(r, 5)), tanggal: '', uraian: 'Sisa pagu minus', nilai: num(c(r, 10)) }) },
    { jenis: 'UYBDT', kolom: H('kode kanwil|kode satker|nama satker|januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|keterangan'),
      peta: (r) => { let i = 11; while (i >= 0 && !c(r, 3 + i)) i--; return { kode: c(r, 1), dokumen: '', tanggal: '', uraian: gab('Uang yang belum disetor, saldo ' + (i >= 0 ? BULAN[i] : ''), c(r, 15)), nilai: i >= 0 ? num(c(r, 3 + i)) : null }; } },
    { jenis: 'TGR Belum Settlement', kolom: H('kode kanwil|kode satker|nama satker|kode akun|ntpn|tanggal setor|jumlah setoran|settlement|saldo|sumber setoran'),
      peta: (r) => ({ kode: c(r, 1), dokumen: 'NTPN ' + c(r, 4), tanggal: serial(c(r, 5)), uraian: gab('akun ' + c(r, 3), c(r, 9)), nilai: num(c(r, 8)) }) },
    { jenis: 'Telaah Akun', kolom: H('kd kanwil|kd satker|nm satker|rphreal|akun|uraian akun|keterangan'),
      // Kode satker berakhiran "v" sudah dijelaskan satker dan tidak dihitung di Rekap.
      lewati: (r) => /v$/i.test(c(r, 1)),
      peta: (r) => ({ kode: c(r, 1), dokumen: 'Akun ' + c(r, 4), tanggal: '', uraian: c(r, 5), nilai: num(c(r, 3)), tindakan: c(r, 6), akun: c(r, 4) }) },
    { jenis: 'Jurnal Manual', kolom: H('kd kanwil|kode satker|nama satker|no sp2d|jenis spp|dokumen sebelumnya|akun belanja|uraian|karakter akun|spm awal|spm koreksi|perubahan|bb akun awal|bb akun kor|jurnal manual satker'),
      peta: (r) => ({ kode: c(r, 1), dokumen: 'SP2D ' + c(r, 3), tanggal: '', uraian: gab(c(r, 4), 'akun ' + c(r, 6), c(r, 7)), nilai: num(c(r, 11)) }) }
  ];
  const DIKENAL_LAIN = [
    ['Rekap', H('no.|kode kanwil|kode satker|kode kanwil|nama satker|shr')],
    ['Ringkasan Kanwil', H('no.|kode kanwil|uraian|jumlah permasalahan')],
    ['SUM Telaah Akun', H('akun|uraian akun|keterangan|telaah|neraca|selisih')]
  ];
  const JENIS_16 = JENIS.map((j) => j.jenis);
  /* IV-007: jenis baru dari katalog dengan profil kolom. kolom = { judul: baris judul (0-based), kode, objek, posisi, nilai, uraian } (indeks kolom). */
  const profilKatalog = () => (window.AK_KATALOG || []).filter((x) => x.status === 'aktif' && x.profil && Array.isArray(x.profil.judul) && x.kolom && x.kolom.kode != null);
  const petakanProfil = (sh, jenis, k) => {
    const rows = sh.rows || [], rincian = [], ditahan = [];
    const mulai = (k.judul != null ? +k.judul : (k.judulCari ? cariJudul(rows, k.judulCari).i : 0)) + 1;
    for (let i = mulai; i < rows.length; i++) {
      const r = rows[i] || []; if (!r.some((x) => String(x || '').trim())) continue;
      const raw = String(r[k.kode] == null ? '' : r[k.kode]).trim();
      const kode = /^\d{6}$/.test(raw) ? raw : /^\d{5}$/.test(raw) ? '0' + raw : '';
      if (!kode) { ditahan.push({ baris: i + 1, alasan: `Kode unit "${raw}" bukan 6 angka.` }); continue; }
      const ambil = (x) => (x == null || x === '' ? '' : String(r[+x] == null ? '' : r[+x]).trim());
      rincian.push({ kode_satker: kode, jenis, dokumen: ambil(k.objek) || null, tanggal: ambil(k.posisi) ? serial(ambil(k.posisi)) : null, uraian: ambil(k.uraian) || null, nilai: k.nilai == null || k.nilai === '' ? null : num(ambil(k.nilai)), tindakan: null, akun: null, sumber_baris: i + 1 });
    }
    return { rincian, ditahan };
  };
  function skorIsi(rs, f) { const n = rs.filter((r) => r.some((x) => x)).slice(0, 200); if (!n.length) return 0.5; return n.filter(f).length / n.length; }
  const cocok = (judul, kolom) => { let s = 0; for (let i = 0; i < kolom.length; i++) if (norm(judul[i]) === kolom[i]) s++; return s / kolom.length; };
  const cariJudul = (rows, kolom) => { let best = { i: -1, s: 0 }; for (let i = 0; i < Math.min(rows.length, 12); i++) { const s = cocok(rows[i] || [], kolom); if (s > best.s) best = { i, s }; } return best; };
  const nercobJudul = (rows) => rows.slice(0, 8).map((r) => r.join(' ')).join(' ');

  /* Mengenali satu sheet. nama berkas/sheet hanya petunjuk tambahan. */
  const kenali = (sh) => {
    const rows = sh.rows || [];
    const judulAtas = nercobJudul(rows);
    if (/neraca\s+percobaan/i.test(judulAtas)) {
      const akrual = /akrual/i.test(judulAtas), e1 = /eselon\s*i\b|es\.?\s*1|eselon 1/i.test(judulAtas + ' ' + sh.sheet + ' ' + (sh.berkas || ''));
      return { jenis: akrual ? 'Nercob Akrual' : 'Nercob Kas', keyakinan: 0.95, alasan: `Judul "${judulAtas.slice(0, 60).trim()}"`, tingkat: e1 ? 'e1' : 'satker' };
    }
    const cand = [];
    for (const j of JENIS) {
      const h = cariJudul(rows, j.kolom); if (h.s < 0.8) continue;
      const isi = j.isi ? j.isi(rows.slice(h.i + 1)) : 1;
      const petunjuk = norm(sh.sheet).replace(/\s*-\s*/g, '-') === norm(j.jenis).replace(/\s*-\s*/g, '-') ? 0.05 : 0;
      cand.push({ jenis: j.jenis, judul: h.i, keyakinan: Math.min(1, h.s * 0.7 + isi * 0.25 + petunjuk), alasan: `Judul kolom cocok ${Math.round(h.s * 100)}% di baris ${h.i + 1}` + (j.isi ? `, isi mendukung ${Math.round(isi * 100)}%` : '') });
    }
    /* IV-007: profil jenis tambahan yang disimpan di katalog (judul kolom yang dinormalkan). */
    for (const pr of profilKatalog()) { const h = cariJudul(rows, pr.profil.judul); if (h.s < 0.8) continue; cand.push({ jenis: pr.nama, judul: h.i, keyakinan: Math.min(1, h.s * 0.9 + 0.05), alasan: `Profil tersimpan ${pr.nama} cocok ${Math.round(h.s * 100)}%`, profil: pr }); }
    for (const [jenis, kolom] of DIKENAL_LAIN) { const h = cariJudul(rows, kolom); if (h.s >= 0.8) cand.push({ jenis, judul: h.i, keyakinan: h.s, alasan: `Judul kolom ${jenis}`, pembanding: true }); }
    cand.sort((a, b) => b.keyakinan - a.keyakinan);
    if (!cand.length) return { jenis: null, keyakinan: 0, perluDikenali: rows.filter((r) => r.some((x) => String(x || '').trim())).length > 1, alasan: 'Perlu dikenali: judul kolom belum cocok dengan jenis mana pun.' };
    const top = cand[0], dua = cand[1];
    if (dua && top.keyakinan - dua.keyakinan < 0.08 && !top.pembanding) return { ...top, ambigu: [top.jenis, dua.jenis], alasan: top.alasan + `. Bisa juga ${dua.jenis}: pilih manual.` };
    return top;
  };

  const kodeSatker = (v) => { const raw = String(v || '').trim(); const d = raw.replace(/\D/g, ''); return { raw, kode: /^\d{6}$/.test(d) ? d : '' }; };
  /* Memetakan sheet yang sudah dikenali menjadi baris rincian. Baris bermasalah ditahan dengan nomor barisnya. */
  const petakan = (sh, jenis, judulIdx) => {
    const j = JENIS.find((x) => x.jenis === jenis);
    if (!j) { const pr = sh.profilKolom || (profilKatalog().find((x) => x.nama === jenis) || {}).kolom; return pr ? petakanProfil(sh, jenis, pr) : { rincian: [], ditahan: [] }; }
    const rows = sh.rows || [], mulai = (judulIdx == null ? cariJudul(rows, j.kolom).i : judulIdx) + 1, rincian = [], ditahan = [], rekon = [];
    for (let i = mulai; i < rows.length; i++) {
      const r = rows[i] || []; if (!r.some((x) => String(x || '').trim())) continue;
      if (String(r[0] || '').startsWith('...')) continue;
      if (j.lewati && j.lewati(r)) { const p = j.peta(r), k = kodeSatker(String(p.kode).replace(/v$/i, '')); if (k.kode) rekon.push({ kode_satker: k.kode, jenis, dokumen: p.dokumen || null, tanggal: null, uraian: p.uraian || null, nilai: p.nilai, tindakan: null, akun: p.akun || null, sumber_baris: i + 1 }); continue; }
      const p = j.peta(r), k = kodeSatker(p.kode);
      if (!k.kode) { ditahan.push({ baris: i + 1, alasan: `Kode satker "${k.raw}" bukan 6 angka; tidak dipotong otomatis.` }); continue; }
      rincian.push({ kode_satker: k.kode, jenis, dokumen: p.dokumen || null, tanggal: p.tanggal || null, uraian: p.uraian || null, nilai: p.nilai, tindakan: p.tindakan || null, akun: p.akun || null, sumber_baris: i + 1 });
    }
    return { rincian, ditahan, rekon };
  };

  /* Rekap: identitas satker dan pembanding jumlah, bukan sumber temuan. */
  const bacaRekap = (sh, ringkasan) => {
    const rows = sh.rows || [], h = cariJudul(rows, DIKENAL_LAIN[0][1]).i, jenis = (rows[h + 1] || []).slice(6, 22).map((x) => String(x || '').trim());
    const namaKanwil = new Map(); if (ringkasan) (ringkasan.rows || []).slice(1).forEach((r) => { if (c(r, 1)) namaKanwil.set(c(r, 1), c(r, 2)); });
    const satker = [], ditahan = [];
    for (let i = h + 2; i < rows.length; i++) {
      const r = rows[i] || []; if (!/^\d+$/.test(String(r[0] || '').trim())) continue;
      const k = kodeSatker(r[2]); if (!k.kode) { ditahan.push({ baris: i + 1, alasan: `Kode satker "${k.raw}" bukan 6 angka.` }); continue; }
      const kk = String(r[1] || '').trim(), nama = String(r[4] || '').split(/\s+/).join(' '), st = String(r[5] || '').trim();
      const jumlah = {}; jenis.forEach((jn, x) => { if (jn) jumlah[jn] = Number(r[6 + x]) || 0; });
      satker.push({ no: Number(r[0]), kode_satker: k.kode, nama_satker: nama, kode_kanwil: kk || '-', wilayah: kk && kk !== '-' ? (namaKanwil.get(kk) || kk) : (nama === 'Kantor Pusat DJP' ? 'Kantor Pusat DJP' : 'Unit Pelaksana Teknis'),
        status_rekon: st || null, kelompok_status: st.startsWith('Rekon belum selesai') ? 'Rekon belum selesai' : /Hasil Rekonsiliasi Terbentuk/.test(st) ? 'Hasil rekonsiliasi terbentuk' : 'Rekon selesai, belum tutup periode', jumlah, total: Number(r[22]) || Object.values(jumlah).reduce((a, b) => a + b, 0) });
    }
    return { satker, ditahan, jenis };
  };
  /* Nercob: kode akun 6 digit, debit, kredit. Saldo = debit - kredit. */
  const bacaNercob = (sh) => {
    const rows = sh.rows || [], akun = new Map(), ditahan = []; let unit = null;
    rows.forEach((r, i) => {
      const a = String(r[0] || '').trim();
      if (/satuan kerja|eselon/i.test(a)) { unit = { kode: String(r[1] || '').trim(), nama: String(r[2] || '').trim() }; return; }
      if (!/^\d{6}$/.test(a)) { if (/^\d+$/.test(a)) ditahan.push({ baris: i + 1, alasan: `Kode akun "${a}" bukan 6 angka.` }); return; }
      const d = num(r[2]), k = num(r[3]);
      if (d === null && k === null) { ditahan.push({ baris: i + 1, alasan: `Akun ${a}: debit dan kredit tidak terbaca.` }); return; }
      const lama = akun.get(a) || { kode_akun: a, uraian: String(r[1] || '').trim(), debit: 0, kredit: 0 };
      lama.debit += d || 0; lama.kredit += k || 0; akun.set(a, lama);
    });
    return { unit, akun: [...akun.values()].map((x) => ({ ...x, saldo: x.debit - x.kredit })), ditahan };
  };
  const bacaSum = (sh) => {
    const rows = sh.rows || [], h = cariJudul(rows, DIKENAL_LAIN[2][1]).i, out = [];
    // Kode disimpan sebagai teks apa adanya; yang bukan 6 angka tetap dikirim agar server menandainya untuk ditinjau.
    for (let i = h + 1; i < rows.length; i++) { const r = rows[i] || [], a = String(r[0] == null ? '' : r[0]).trim(); if (!a || /total|jumlah/i.test(a)) continue; out.push({ kode_akun: a, uraian: c(r, 1), keterangan: c(r, 2), telaah: num(c(r, 3)), neraca: num(c(r, 4)), selisih: num(c(r, 5)), baris: i + 1 }); }
    return out;
  };
  const BULAN_RE = 'januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember';
  const posisiDari = (...teks) => {
    for (const t of teks) {
      const s = String(t || ''); let m = new RegExp('(\\d{1,2})[\\s_-]+(' + BULAN_RE + ')[\\s_-]+(\\d{4})', 'i').exec(s);
      if (m) return `${m[3]}-${String(BULAN.findIndex((b) => b.toLowerCase() === m[2].toLowerCase()) + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
      m = /(20\d{2})-(\d{2})-(\d{2})/.exec(s); if (m) return m[0];
    }
    return '';
  };

  /* Membaca satu berkas menjadi daftar sheet yang sudah dikenali. */
  const bacaBerkas = async (nama, buf) => {
    const b = new Uint8Array(buf);
    let sheets;
    if (b[0] === 0x50 && b[1] === 0x4b) sheets = await bacaXlsx(buf);
    else {
      const teks = new TextDecoder('utf-8').decode(buf);
      if (/window\.MI_DATA|"rekap"\s*:/.test(teks.slice(0, 200000))) return { nama, format: 'mi-data', sheets: [] };
      sheets = /<table[\s>]/i.test(teks) ? bacaHtml(teks) : bacaTeks(teks);
    }
    const judulPosisi = (sh) => posisiDari(...(sh.rows || []).slice(0, 6).map((r) => r.join(' ')));
    return { nama, format: b[0] === 0x50 ? 'xlsx' : 'teks', sheets: sheets.map((sh) => ({ berkas: nama, ...sh, ...kenali({ ...sh, berkas: nama }), posisi: judulPosisi(sh) || posisiDari(nama) })) };
  };

  /* Format lama Telaah MyIntress (window.MI_DATA di HTML atau mi-data.json): diubah menjadi sheet siap pakai. */
  const potongObjek = (teks, nama) => {
    const m = new RegExp('window\\.' + nama + '\\s*=\\s*').exec(teks); if (!m) return null;
    let i = m.index + m[0].length, d = 0; const s0 = i; let str = false, q = '';
    for (; i < teks.length; i++) { const ch = teks[i]; if (str) { if (ch === '\\') { i++; continue; } if (ch === q) str = false; continue; } if (ch === '"' || ch === "'") { str = true; q = ch; continue; } if (ch === '{' || ch === '[') d++; else if (ch === '}' || ch === ']') { d--; if (d === 0) { i++; break; } } }
    return teks.slice(s0, i);
  };
  const jsonLonggar = (t) => { try { return JSON.parse(t); } catch (e) { /* lanjut */ } try { return JSON.parse(t.replace(/'((?:[^'\\]|\\.)*)'/g, (_, x) => JSON.stringify(x.replace(/\\'/g, "'"))).replace(/([{,]\s*)([A-Za-z_][\w]*)\s*:/g, '$1"$2":')); } catch (e) { return null; } };
  const INTI = ['no', 'kode_kanwil', 'wilayah', 'kode_satker', 'nama_satker', 'status_rekon', 'kelompok_status', 'total'];
  const bacaMiData = (nama, teks) => {
    let meta = null, data = null;
    if (/^\s*\{/.test(teks)) { const o = jsonLonggar(teks); if (o) { meta = o.meta; data = o.data || o; } }
    else { const mt = potongObjek(teks, 'MI_META'), dt = potongObjek(teks, 'MI_DATA'); meta = mt && jsonLonggar(mt); data = dt && jsonLonggar(dt); }
    if (!data || !Array.isArray(data.rekap) || !Array.isArray(data.rincian)) return [{ berkas: nama, sheet: 'MI_DATA', jenis: null, gagal: true, keyakinan: 0, alasan: 'MI_DATA (rekap dan rincian) tidak ditemukan.', rows: [] }];
    const posisi = meta && /^\d{4}-\d{2}-\d{2}$/.test(String(meta.posisi || '')) ? meta.posisi : posisiDari(nama);
    const satker = [], ditahan = [];
    data.rekap.forEach((r, i) => { const k = kodeSatker(r.kode_satker); if (!k.kode || !r.nama_satker) { ditahan.push({ baris: i + 1, alasan: 'Kode atau nama satker rekap tidak sah.' }); return; } const jumlah = {}; for (const [a, b] of Object.entries(r)) if (!INTI.includes(a)) jumlah[a] = Number(b) || 0;
      satker.push({ no: r.no == null ? null : Number(r.no), kode_satker: k.kode, nama_satker: String(r.nama_satker), kode_kanwil: String(r.kode_kanwil == null ? '-' : r.kode_kanwil), wilayah: String(r.wilayah || '-'), status_rekon: r.status_rekon || null, kelompok_status: r.kelompok_status || null, jumlah, total: Number(r.total) || 0 }); });
    const out = [{ berkas: nama, sheet: 'Rekap', jenis: 'Rekap', keyakinan: 1, alasan: 'MI_DATA.rekap', posisi, rekapSiap: satker, rows: [] }];
    const per = new Map();
    data.rincian.forEach((r, i) => { const k = kodeSatker(r.kode_satker); if (!per.has(r.jenis)) per.set(r.jenis, []); if (!k.kode) return; per.get(r.jenis).push({ kode_satker: k.kode, jenis: String(r.jenis), dokumen: r.dokumen == null ? null : String(r.dokumen), tanggal: r.tanggal == null ? null : String(r.tanggal), uraian: r.uraian == null ? null : String(r.uraian), nilai: r.nilai === null || r.nilai === '' || r.nilai === undefined ? null : Number(r.nilai), tindakan: r.tindakan == null ? null : String(r.tindakan), akun: (/^Akun (\d{6})$/.exec(String(r.dokumen || '')) || [])[1] || null, sumber_baris: i + 1 }); });
    per.forEach((rows, jn) => out.push({ berkas: nama, sheet: jn, jenis: jn, keyakinan: 1, alasan: 'MI_DATA.rincian', posisi, siap: rows, rows: [] }));
    return out;
  };

  G.AK_CETAKAN = { bacaMiData, bacaBerkas, bacaXlsx, bacaTeks, kenali, petakan, bacaRekap, bacaNercob, bacaSum, posisiDari, petakanProfil, normJudul: norm, JENIS_16 };
})();
