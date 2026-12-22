/* Aklap Journal: daftar kasus, rincian, dan latihan hitung. Isinya dari jurnal-data.js; berkas ini hanya mengatur tampilan. */
(() => {
  const D = window.AK_JURNAL, akar = document.getElementById('aj');
  if (!D || !akar) return;
  const { el, svg } = window.AK;
  const KASUS = D.kasus, peta = new Map(KASUS.map((k) => [k.id, k]));
  const rp = (n) => 'Rp' + n.toLocaleString('id-ID');
  const STATUS = 'Draf edukasi • data simulasi';
  const awal = (k) => k.jalur.split(' • ')[0];
  const norm = (s) => String(s).toLowerCase();

  /* ---------- Teks: tautan AJ-xx, singkatan pada pemakaian pertama, sorotan pencarian ---------- */
  const SING = Object.keys(D.glosarium).sort((a, b) => b.length - a.length);
  const RE = new RegExp(`(AJ-\\d{2}|Aklap Care)|(?<![\\wÀ-ÿ])(${SING.join('|')})(?![\\wÀ-ÿ])`, 'g');
  const tautKasus = (id, teks) => { const a = el('a', '', teks == null ? id : teks); a.href = `#hal=hal-journal&kasus=${id}`; a.setAttribute('data-kasus', id); return a; };
  const kaya = (n, teks, sudah, diri) => {
    let p = 0;
    for (const m of teks.matchAll(RE)) {
      let x = null;
      if (m[1] === 'Aklap Care') { x = el('a', '', m[1]); x.href = '#hal=hal-care'; x.setAttribute('data-ke', 'hal-care'); }
      else if (m[1] && m[1] !== diri && peta.has(m[1])) x = tautKasus(m[1]);
      else if (m[2] && !sudah.has(m[2])) { sudah.add(m[2]); x = el('abbr', '', m[2]); x.title = D.glosarium[m[2]]; }
      if (!x) continue;
      n.append(teks.slice(p, m.index), x); p = m.index + m[0].length;
    }
    n.append(teks.slice(p));
    return n;
  };
  const singkatanDi = (k) => {
    const t = [k.judul, k.jalur, k.jawaban, k.perhatian, ...k.langkah, k.simulasi, k.bukti, k.hasil].join(' ');
    return [...new Set([...t.matchAll(RE)].map((m) => m[2]).filter(Boolean))];
  };

  /* ---------- Pencarian ---------- */
  const indeks = new Map(KASUS.map((k) => {
    const utama = norm([k.id, k.judul, ...k.kata_kunci].join(' | '));
    const akun = k.jurnal.flatMap((j) => [j.debit, D.nama_akun[j.debit], j.kredit, D.nama_akun[j.kredit]]);
    return [k.id, { utama, semua: norm([utama, k.kategori, k.jalur, k.jawaban, k.simulasi, ...k.langkah, k.hasil, k.perhatian, k.bukti, ...akun, ...singkatanDi(k).map((s) => D.glosarium[s])].join(' | ')) }];
  }));
  const st = { q: '', kategori: '', jalur: '' };
  /* Kata pendek seperti "air" harus berada di awal kata, supaya tidak cocok dengan potongan kata lain. */
  const uji = (t, w) => (w.length > 3 ? t.includes(w) : new RegExp('(^|[^a-z0-9])' + w.replace(/[^a-z0-9]/g, '\\$&')).test(t));
  const saring = () => {
    const q = norm(st.q).trim().replace(/\s+/g, ' '), kata = q.split(' ').filter(Boolean);
    return KASUS.filter((k) => (!st.kategori || k.kategori === st.kategori) && (!st.jalur || awal(k) === st.jalur))
      .map((k) => { const i = indeks.get(k.id); return kata.every((w) => uji(i.semua, w)) ? { k, n: !q ? 0 : i.utama.includes(q) ? 3 : kata.every((w) => uji(i.utama, w)) ? 2 : i.semua.includes(q) ? 1 : 0 } : null; })
      .filter(Boolean).sort((a, b) => b.n - a.n).map((x) => x.k);
  };
  const sorot = (n, teks) => {
    const kata = norm(st.q).split(/\s+/).filter((w) => w.length > 1).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!kata.length) { n.append(teks); return n; }
    teks.split(new RegExp(`(${kata.join('|')})`, 'gi')).forEach((b, i) => n.append(i % 2 ? el('mark', 'aj-sorot', b) : b));
    return n;
  };

  /* ---------- Bagian bersama ---------- */
  const lipat = (judul, isi, kelas) => { const d = el('details', 'aj-lipat' + (kelas ? ' ' + kelas : '')), s = el('summary', '', judul); s.append(svg('kanan')); d.append(s, isi); return d; };
  const salin = async (teks) => {
    try { await navigator.clipboard.writeText(teks); return true; } catch (e) {
      const t = el('textarea'); t.value = teks; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (x) { ok = false; } t.remove(); return ok;
    }
  };
  const templat = () => {
    const w = el('div', 'aj-templat');
    w.append(...Object.entries(D.templat).map(([nama, teks]) => {
      const d = el('div'), h = el('div', 'aj-templat-atas'), b = el('button', 'mi-btn2', 'Salin format jawaban'); b.type = 'button';
      b.setAttribute('aria-label', `Salin format jawaban: ${nama}`);
      const kabar = el('span', 'aj-kabar'); kabar.setAttribute('role', 'status');
      b.addEventListener('click', async () => { kabar.textContent = (await salin(teks)) ? 'Templat disalin' : 'Gagal menyalin. Blok teksnya, lalu salin manual.'; });
      h.append(el('b', '', nama), kabar, b); d.append(h, el('p', '', teks));
      return d;
    }));
    return w;
  };
  const rujukan = (ids) => {
    const ul = el('ul', 'aj-rujukan');
    ul.append(...ids.map((id) => { const s = D.sumber[id], li = el('li'), a = el('a', '', s.judul); a.href = s.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; li.append(el('span', 'aj-id', id), a); return li; }));
    return ul;
  };
  const status = () => { const s = el('span', 'ak-status aj-status', STATUS); return s; };

  /* ---------- Daftar ---------- */
  let daftar = null, gulir = 0, terakhir = null;
  const buatDaftar = () => {
    const w = el('div', 'mi-seksi');
    const kepala = el('div', 'mi-head'), teks = el('div', 'mi-head-teks');
    teks.append(el('h1', 'mi-h1', D.judul), el('p', 'mi-lead', D.subjudul));
    kepala.append(teks, status());
    const panel = el('div', 'mi-card ak-panel'), alat = el('div', 'ak-lo-alat');
    const kotak = el('div', 'mi-saring-baris'), inp = el('input'); inp.type = 'search'; inp.id = 'aj-cari'; inp.autocomplete = 'off';
    inp.placeholder = 'Contoh: 212112, bahan baku, saldo kredit…'; inp.setAttribute('aria-label', 'Cari kasus menurut akun, istilah, atau gejala');
    kotak.append(svg('cari'), inp);
    const sel = el('select', 'ak-select aj-jalur'); sel.id = 'aj-jalur'; sel.setAttribute('aria-label', 'Saring jalur');
    const jalur = new Map(); KASUS.forEach((k) => jalur.set(awal(k), (jalur.get(awal(k)) || 0) + 1));
    sel.append(new Option('Semua jalur', ''), ...[...jalur].map(([j, n]) => new Option(`${j} (${n})`, j)));
    alat.append(kotak, sel);
    const pils = el('div', 'ak-pils aj-kategori'); pils.setAttribute('role', 'group'); pils.setAttribute('aria-label', 'Kategori');
    const kat = ['', ...new Set(KASUS.map((k) => k.kategori))];
    pils.append(...kat.map((c) => { const b = el('button', 'ak-pil', `${c || 'Semua'} (${KASUS.filter((k) => !c || k.kategori === c).length})`); b.type = 'button'; b.dataset.k = c; b.addEventListener('click', () => { st.kategori = c; gambar(); }); return b; }));
    const baris = el('div', 'aj-info'), info = el('p', 'mi-note'); info.setAttribute('role', 'status');
    const hapus = el('button', 'mi-lihat', 'Hapus saringan'); hapus.type = 'button'; hapus.id = 'aj-reset';
    const reset = () => { st.q = st.kategori = st.jalur = ''; inp.value = ''; sel.value = ''; gambar(); inp.focus(); };
    hapus.addEventListener('click', reset); baris.append(info, hapus);
    const ul = el('ul', 'aj-daftar'), nihil = el('div', 'ak-kosong');
    const aksi = el('div', 'mi-alat'), r2 = el('button', 'mi-btn2', 'Tampilkan semua kasus'), care = el('a', 'mi-btn2 aj-tombol', 'Tanya di Aklap Care');
    r2.type = 'button'; r2.addEventListener('click', reset); care.href = '#hal=hal-care'; care.setAttribute('data-ke', 'hal-care'); aksi.append(r2, care);
    nihil.append(el('h2', '', 'Kasus belum ditemukan'), el('p', '', 'Coba kode akun atau gejala lain, atau hapus saringan.'), aksi);
    panel.append(alat, pils, baris, ul, nihil);

    const gambar = () => {
      const hasil = saring();
      pils.querySelectorAll('.ak-pil').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === st.kategori ? 'true' : 'false'));
      info.textContent = `${hasil.length} dari ${KASUS.length} kasus`;
      hapus.hidden = !(st.q || st.kategori || st.jalur) || !hasil.length;
      nihil.hidden = hasil.length > 0;
      ul.replaceChildren(...hasil.map((k) => {
        const li = el('li'), a = tautKasus(k.id, ''); a.className = 'aj-kasus';
        const t = el('span', 'aj-kasus-teks'), kaki = el('span', 'aj-kasus-kaki');
        t.append(sorot(el('b'), k.judul), sorot(el('span', 'aj-kasus-jawab'), k.jawaban));
        kaki.append(el('span', '', k.jalur));
        const tanda = [k.jurnal.length ? 'Contoh jurnal' : 'Penelusuran, tanpa jurnal', D.latihan.some((l) => l.id === k.id) ? 'Latihan hitung' : ''].filter(Boolean);
        kaki.append(...tanda.map((x) => el('span', 'aj-tanda', x)));
        t.append(kaki); a.append(el('span', 'aj-id', k.id), t, svg('kanan')); li.append(a);
        return li;
      }));
    };
    inp.addEventListener('input', () => { st.q = inp.value; gambar(); });
    sel.addEventListener('change', () => { st.jalur = sel.value; gambar(); });

    const lain = el('div', 'mi-card aj-lain');
    const alur = el('ol', 'aj-langkah'); alur.append(...D.alur.map((x) => { const li = el('li'); li.append(el('b', '', x.tahap + '. ')); kaya(li, x.isi, new Set()); return li; }));
    const glos = el('dl', 'aj-glos'); glos.append(...Object.entries(D.glosarium).map(([a, b]) => { const d = el('div'); d.append(el('dt', '', a), el('dd', '', b)); return d; }));
    const ref = el('div'); ref.append(el('p', 'mi-note', D.catatan_rujukan), rujukan(Object.keys(D.sumber)));
    const buku = el('ul', 'aj-rujukan');
    buku.append(...[['Contoh jurnal penyesuaian akhir tahun', 'bk-g-contoh-jurnal-penyesuaian-akhir-tahun'], ['Pemeriksaan jurnal di SAKTI', 'bk-g-pemeriksaan-jurnal-di-sakti']].map(([t, id]) => { const li = el('li'), a = el('a', '', t); a.href = '#' + id; a.setAttribute('data-ke', 'hal-buku'); a.setAttribute('data-bk', id); li.append(a); return li; }));
    lain.append(lipat('Sebelum menjurnal: tujuh langkah', alur), lipat('Format jawaban satker', templat()), lipat('Singkatan', glos), lipat('Daftar rujukan', ref), lipat('Terkait di Buku Troubleshooting', buku));
    const cat = el('p', 'aj-catatan', D.catatan);
    w.append(kepala, cat, panel, lain);
    gambar();
    return w;
  };

  /* ---------- Tabel jurnal ---------- */
  const tabel = (judul, daftarJ) => {
    const t = el('table', 'aj-tabel'); t.append(el('caption', '', judul));
    const th = el('thead'), r = el('tr'); ['Tahap', 'Buku', 'Akun', 'Debit', 'Kredit'].forEach((x, i) => { const c = el('th', i > 2 ? 'mi-num' : '', x); c.scope = 'col'; r.append(c); }); th.append(r); t.append(th);
    daftarJ.forEach((j) => {
      const tb = el('tbody');
      [[j.debit, true], [j.kredit, false]].forEach(([akun, debit]) => {
        const tr = el('tr', debit ? 'aj-debit' : 'aj-kredit');
        if (debit) [j.tahap, j.buku].forEach((x, i) => { const c = el('td', i ? 'aj-buku' : 'aj-tahap', x); c.rowSpan = 2; tr.append(c); });
        const a = el('td', 'aj-akun'); a.append(el('b', '', akun), ' ' + D.nama_akun[akun]);
        const nd = el('td', 'mi-num', debit ? rp(j.rupiah) : '—'), nk = el('td', 'mi-num', debit ? '—' : rp(j.rupiah));
        nd.dataset.l = 'Debit'; nk.dataset.l = 'Kredit'; (debit ? nk : nd).classList.add('aj-nihil');
        tr.append(a, nd, nk); tb.append(tr);
      });
      t.append(tb);
    });
    return t;
  };
  /* Tanggal, pembalikan, dan buku yang berbeda selalu menjadi tabel terpisah tanpa total gabungan. */
  const kelompok = (js) => { const g = new Map(); js.forEach((j) => { const p = j.tahap.includes(' • ') ? j.tahap.split(' • ')[0] : j.tahap, k = `${p} · Buku ${j.buku}`; if (!g.has(k)) g.set(k, []); g.get(k).push(j); }); return [...g].map(([k, v]) => tabel(k, v)); };
  const penanda = (ikon, teks, kelas) => { const p = el('p', 'aj-penanda ' + (kelas || '')); p.append(svg(ikon), el('span', '', teks)); return p; };

  const blokJurnal = (k) => {
    const s = el('section', 'aj-blok'); s.append(el('h2', '', 'Contoh jurnal'));
    const wadah = el('div', 'aj-tabel-wadah'); wadah.setAttribute('aria-live', 'polite');
    if (k.id === 'AJ-03') {
      const g = el('div', 'ak-pils'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Akun asal');
      g.append(...k.jurnal.map((j) => { const b = el('button', 'ak-pil', `${j.kredit} · ${j.tahap.split(' • ')[1]}`); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', () => { g.querySelectorAll('.ak-pil').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); wadah.replaceChildren(tabel(`${j.tahap} · Buku ${j.buku}`, [j])); }); return b; }));
      wadah.append(el('p', 'mi-note', 'Contoh jurnal tampil setelah satu akun asal dipilih.'));
      s.append(el('p', 'aj-tanya', 'Pilih satu akun asal sesuai bukti pemakaian:'), g, wadah);
    } else if (k.id === 'AJ-13') {
      const f = el('fieldset', 'aj-syarat'); f.append(el('legend', '', 'Prasyarat: kedua sisi semu masih ada dan sudah diverifikasi untuk pekerjaan yang sama'));
      const cek = ['Kredit 491429 (pendapatan semu) masih tersisa', 'Debit 523111 (beban semu) masih tersisa'].map((t) => { const l = el('label'), c = el('input'); c.type = 'checkbox'; l.append(c, ' ' + t); f.append(l); return c; });
      const g = () => wadah.replaceChildren(...(cek.every((c) => c.checked) ? kelompok(k.jurnal) : [el('p', 'mi-note', 'Contoh jurnal tampil setelah kedua prasyarat dicentang. Jika salah satunya tidak ada, telusuri alurnya di atas.')]));
      cek.forEach((c) => c.addEventListener('change', g)); g(); s.append(f, wadah);
    } else {
      if (k.id === 'AJ-16') s.append(penanda('kunci', 'Jurnal otomatis, hanya untuk dibaca. Jangan direkam ulang di GLP.', 'aj-awas'));
      if (k.id === 'AJ-09') s.append(penanda('awas', 'Dampak akuntansi, bukan dua entri baru. Periksa dulu apakah sistem sudah membatalkan atau membalik jurnal.', 'aj-awas'));
      wadah.append(...kelompok(k.jurnal)); s.append(wadah);
    }
    return s;
  };

  /* ---------- Latihan hitung. Bilangan bulat rupiah dengan BigInt; tidak ada yang disimpan. ---------- */
  const posisi = (n) => (n > 0n ? `kredit ${rp(n)}` : n < 0n ? `debit ${rp(-n)}` : 'nihil');
  const LATIHAN = {
    'AJ-02': { isian: [['P', 'Pemakaian yang salah (P)', '2000000'], ['K', 'Koreksi bersih atas pemakaian itu (K)', '600000']],
      hitung: ({ P, K }) => (K > P ? { awas: true, hasil: 'Hentikan. Koreksi melebihi pemakaian yang salah.', kasus: 'AJ-04' }
        : { baris: [`P − K = ${rp(P)} − ${rp(K)}`], hasil: P === K ? 'Rp0. Tidak perlu tambahan jurnal' : `Sisa salah klasifikasi ${rp(P - K)}` }) },
    'AJ-07': { isian: [['A', 'Saldo awal kredit (A)', '10000000'], ['B', 'Kredit JM (B)', '4000000'], ['C', 'Debit JM (C)', '10000000'], ['D', 'Kredit lainnya (D)', '0'], ['E', 'Debit lainnya (E)', '0']],
      hitung: ({ A, B, C, D: d, E }) => ({ baris: [`Neto JM = B − C = ${rp(B)} − ${rp(C)} → ${posisi(B - C)}`, `Saldo akhir = A + B − C + D − E = ${rp(A)} + ${rp(B)} − ${rp(C)} + ${rp(d)} − ${rp(E)}`], hasil: `Neto JM ${posisi(B - C)}, saldo akhir ${posisi(A + B - C + d - E)}`, catatan: 'Hasil bukan nominal koreksi.' }) },
    'AJ-11': { isian: [['N', 'Nilai kontrak (N)', '120000000'], ['T', 'Total bulan (T)', '12', 'bulan'], ['B', 'Bulan terpakai (B)', '3', 'bulan']],
      hitung: ({ N, T, B }) => {
        if (T === 0n) return { salah: 'Total bulan harus lebih dari 0.' };
        if (B > T) return { salah: 'Bulan terpakai tidak boleh melebihi total bulan.' };
        const x = (2n * N * (T - B) + T) / (2n * T);
        return { baris: [`BDDM = ${rp(N)} × (${T} − ${B}) / ${T}, dibulatkan ke rupiah terdekat`, `Beban = ${rp(N)} − ${rp(x)}`], hasil: `Target BDDM ${rp(x)} dan beban ${rp(N - x)}`, catatan: 'Ini target saldo, bukan nilai koreksi otomatis.' };
      } },
    'AJ-21': { isian: [['A', 'Kredit awal (A)', '1000000'], ['B', 'Debit pembalik (B)', '1300000'], ['C', 'Kredit koreksi sebelumnya (C)', '100000']], sama: 'C mengoreksi tagihan yang sama',
      hitung: ({ A, B, C, sama }) => {
        const n = B - A - (sama ? C : 0n), baris = [sama ? `B − A − C = ${rp(B)} − ${rp(A)} − ${rp(C)}` : `B − A = ${rp(B)} − ${rp(A)}. C beda objek, dikeluarkan dari hitungan`];
        return n < 0n ? { awas: true, baris, hasil: `Kurang ${rp(-n)}. Telusuri kekurangan pembalikan.` } : { baris, hasil: n === 0n ? 'Rp0. Tidak ada sisa pembalikan berlebih' : `Sisa kelebihan pembalikan ${rp(n)}` };
      } }
  };
  const angka = (s) => { const t = s.trim(); if (!t) return { e: 'wajib diisi' }; if (/^-/.test(t)) return { e: 'tidak boleh negatif' }; if (!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(t)) return { e: 'harus bilangan bulat' }; const d = t.replace(/\./g, ''); return d.length > 15 ? { e: 'terlalu besar' } : { v: BigInt(d) }; };
  const blokLatihan = (k) => {
    const L = LATIHAN[k.id], info = D.latihan.find((x) => x.id === k.id);
    const s = el('section', 'aj-blok aj-latihan'), h = el('div', 'aj-latihan-atas'), ul = el('button', 'mi-btn2', 'Ulangi contoh'); ul.type = 'button';
    h.append(el('h2', '', 'Latihan: ' + info.judul), ul);
    const f = el('div', 'aj-isian'), out = el('div', 'aj-keluaran'); out.setAttribute('role', 'status');
    const inp = L.isian.map(([id, label, , satuan]) => { const l = el('label'), i = el('input'); i.inputMode = 'numeric'; i.autocomplete = 'off'; i.name = id; l.append(el('span', '', label + (satuan ? '' : ', Rp')), i); f.append(l); return i; });
    let cek = null;
    if (L.sama) { const l = el('label', 'aj-centang'); cek = el('input'); cek.type = 'checkbox'; l.append(cek, ' ' + L.sama); f.append(l); }
    const hitung = () => {
      const v = { sama: !cek || cek.checked }, galat = [];
      inp.forEach((i, n) => { const x = angka(i.value); i.toggleAttribute('aria-invalid', !!x.e); if (x.e) { i.setAttribute('aria-invalid', 'true'); galat.push(`${L.isian[n][1]} ${x.e}.`); } else v[i.name] = x.v; });
      const r = galat.length ? { salah: galat.join(' ') } : L.hitung(v);
      if (r.salah) { out.className = 'aj-keluaran aj-salah'; out.replaceChildren(el('p', '', r.salah)); return; }
      out.className = 'aj-keluaran' + (r.awas ? ' aj-telusur' : '');
      out.replaceChildren(...(r.baris || []).map((b) => el('p', 'aj-hitung', b)), el('p', 'aj-hasil', r.hasil));
      if (r.catatan) out.append(el('p', 'mi-note', r.catatan));
      if (r.kasus) { const p = el('p'); p.append('Lanjut ke ', tautKasus(r.kasus, `${r.kasus} · ${peta.get(r.kasus).judul}`)); out.append(p); }
    };
    const ulang = () => { inp.forEach((i, n) => { i.value = BigInt(L.isian[n][2]).toLocaleString('id-ID'); }); if (cek) cek.checked = true; hitung(); };
    inp.forEach((i) => i.addEventListener('input', hitung)); if (cek) cek.addEventListener('change', hitung); ul.addEventListener('click', ulang); ulang();
    s.append(h, el('p', 'mi-note', 'Ubah angkanya untuk berlatih. Nilai latihan terpisah dari contoh di atas dan tidak disimpan.'), f, out, lipat('Aturan hitung', el('p', '', info.rumus)));
    return s;
  };

  /* ---------- Rincian ---------- */
  const SEWA = { 'AJ-08': ['Jenis sewa: rumah dinas/negara (425151)', 'AJ-09', 'Sewa tanah (425131)'], 'AJ-09': ['Jenis sewa: tanah (425131)', 'AJ-08', 'Rumah dinas (425151)'] };
  const buatRinci = (k) => {
    const sudah = new Set(), w = el('article', 'aj-rinci'), i = KASUS.indexOf(k);
    const blok = (judul, isi) => { const s = el('section', 'aj-blok'); s.append(el('h2', '', judul), isi); return s; };
    const teks = (t) => kaya(el('p'), t, sudah, k.id);
    const nav = el('div', 'aj-nav'), kembali = el('button', 'mi-btn2', 'Semua kasus'); kembali.type = 'button'; kembali.id = 'aj-kembali'; kembali.prepend(svg('kiri'));
    kembali.addEventListener('click', () => window.dash.setParams({ kasus: null }));
    nav.append(kembali, status());
    const h1 = el('h1', 'mi-h1', k.judul); h1.tabIndex = -1;
    const kepala = el('header', 'aj-kepala'), m = el('p', 'aj-meta'); m.append(el('span', 'aj-id', k.id), el('span', '', k.kategori)); kepala.append(m, h1);
    const jawab = el('div', 'aj-jawab'); jawab.append(el('h2', '', 'Jawaban cepat'), teks(k.jawaban));
    const jl = el('p', 'aj-jalur-teks'); jl.append(el('b', '', 'Jalur: ')); kaya(jl, k.jalur, sudah, k.id); jawab.append(jl);
    if (SEWA[k.id]) { const p = el('p', 'aj-jalur-teks'), x = SEWA[k.id]; p.append(el('b', '', x[0] + '. '), x[2] + ': ', tautKasus(x[1])); jawab.append(p); }
    const awas = el('div', 'aj-perhatian'), at = el('div'); at.append(el('h2', '', 'Perhatikan'), teks(k.perhatian)); awas.append(svg('awas'), at);
    const ol = el('ol', 'aj-langkah'); ol.append(...k.langkah.map((x) => kaya(el('li'), x, sudah, k.id)));
    const isi = el('div', 'mi-card aj-kartu');
    isi.append(jawab, awas, blok('Alur penanganan', ol), blok('Contoh simulasi', teks(k.simulasi)));
    if (k.jurnal.length) isi.append(blokJurnal(k)); else isi.append(penanda('cari', 'Kasus ini berupa panduan penelusuran, tanpa contoh jurnal.'));
    if (LATIHAN[k.id]) isi.append(blokLatihan(k));
    const dua = el('div', 'aj-dua'); dua.append(blok('Bukti', teks(k.bukti)), blok('Hasil yang diperiksa', teks(k.hasil))); isi.append(dua);
    const sg = singkatanDi(k);
    if (sg.length) { const p = el('p', 'aj-singkatan'); sg.forEach((x, n) => { if (n) p.append(' · '); p.append(el('b', '', x), ' ' + D.glosarium[x]); }); jawab.append(p); }
    isi.append(blok('Rujukan', rujukan(k.rujukan)), lipat('Format jawaban satker', templat()));
    const pindah = el('nav', 'aj-pindah'); pindah.setAttribute('aria-label', 'Kasus lain');
    [[i - 1, 'Sebelumnya'], [i + 1, 'Berikutnya']].forEach(([n, l]) => { const x = KASUS[n]; if (!x) { pindah.append(el('span')); return; } const a = tautKasus(x.id, ''); a.className = 'ak-rujuk'; const t = el('span', 'ak-rujuk-teks'); t.append(el('span', '', `${l} · ${x.id}`), el('b', '', x.judul)); a.append(t); pindah.append(a); });
    w.append(nav, kepala, isi, pindah);
    return w;
  };

  /* ---------- Alamat: #hal=hal-journal&kasus=AJ-06 ---------- */
  let kini;
  const tampil = () => {
    const p = window.dash.params(), id = peta.has(p.kasus) ? p.kasus : '';
    if (id === kini) return;
    const dulu = kini; kini = id;
    if (!id) {
      if (!daftar) daftar = buatDaftar();
      akar.replaceChildren(daftar);
      if (dulu && p.hal === 'hal-journal') { window.scrollTo({ top: gulir }); const a = daftar.querySelector(`[data-kasus="${terakhir}"]`); if (a) a.focus({ preventScroll: true }); }
      return;
    }
    const r = buatRinci(peta.get(id)); akar.replaceChildren(r);
    if (dulu !== undefined) { window.scrollTo({ top: 0 }); r.querySelector('h1').focus({ preventScroll: true }); }
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-kasus]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!kini) { gulir = window.scrollY; terakhir = a.getAttribute('data-kasus'); }
    window.dash.setParams({ kasus: a.getAttribute('data-kasus') });
    window.miKe('hal-journal', { tetap: true });
  });
  window.dash.onData(tampil);
  tampil();
})();
