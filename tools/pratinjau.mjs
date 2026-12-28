// Pratinjau visual III-477: merender halaman Aklapedia hasil build dengan data sintetis (PGlite + RLS sungguhan, klien
// Supabase tiruan), lalu menyimpan DOM yang sudah tergambar sebagai halaman statis yang memuat CSS asli dari repo.
// Halaman statis dibuka di browser sungguhan untuk bukti visual: dialog dibuka ulang sebagai modal, mode terang/gelap,
// palet tema dan variasi angka diatur lewat parameter alamat. Tidak ada akun, kredensial atau data produksi.
// Pakai: node --experimental-strip-types tools/pratinjau.mjs <folder-keluaran> <label>
import fs from 'node:fs';
import path from 'node:path';
import { mulai, ROOT } from '../tests/bantu.mjs';

const KELUAR = path.resolve(process.argv[2] || 'pratinjau');
const LABEL = process.argv[3] || 'sesudah';
const fx = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/sintetis/mi-data.json'), 'utf8'));
fs.mkdirSync(KELUAR, { recursive: true });

const PALET = {
  garnet: ['#790F17', '#90151B', '#77121B', '#F3CD80'], matcha: ['#10604C', '#00604B', '#A51E51', '#AFEFCE'],
  pine: ['#163D36', '#166453', '#71314D', '#ACEDD2'], plum: ['#39213F', '#693473', '#833556', '#EAD0FA'],
  graphite: ['#28262D', '#514B58', '#783145', '#FFD5E1'], espresso: ['#422B27', '#80493B', '#84374B', '#FFD5BF']
};
// Skrip yang disisipkan ke setiap halaman statis (berjalan di browser sungguhan, bukan bagian aplikasi).
const SKRIP = `
(() => {
  const q = new URLSearchParams(location.search), app = document.querySelector('.mi-app');
  const PALET = ${JSON.stringify(PALET)};
  if (q.get('mode') === 'gelap') { document.querySelectorAll('.mi-app').forEach((a) => a.classList.add('mi-gelap')); document.documentElement.classList.add('mi-gelap-halaman'); }
  else { document.querySelectorAll('.mi-app').forEach((a) => a.classList.remove('mi-gelap')); document.documentElement.classList.remove('mi-gelap-halaman'); }
  const sk = q.get('skema');
  if (app && sk && PALET[sk]) { const [s, m, t, a] = PALET[sk]; app.style.setProperty('--ak-side-gradient', 'linear-gradient(165deg,' + s + ',color-mix(in srgb,' + s + ' 78%,#000))'); app.style.setProperty('--z-mon', m); app.style.setProperty('--z-std', t); app.style.setProperty('--z-aksen', a); app.dataset.skema = sk; }
  const angka = q.get('angka');
  if (angka) {
    const n = angka.split('|'), w = document.querySelector('.z-stats');
    document.querySelectorAll('.z-stat-n').forEach((e, i) => { if (n[i] != null) e.textContent = n[i]; });
    if (w) w.style.setProperty('--z-digit', Math.max(...n.map((x) => x.length)));
    const mon = document.querySelector('.z-monitor'); if (mon) mon.classList.toggle('z-angka-panjang', Math.max(...n.map((x) => x.length)) > 5);
  }
  if (q.get('jamak') === 'buka') { const d = document.getElementById('mt-jamak'); if (d) d.open = true; }
  if (q.get('jamak') === 'tiga') { const s = document.querySelector('#mt-jamak summary'); if (s) s.textContent = '3 Kanwil dipilih'; }
  const bukaModal = () => document.querySelectorAll('dialog[data-modal]').forEach((d) => { try { d.close(); d.showModal(); } catch (e) { d.setAttribute('open', ''); } });
  // Pengukuran untuk matriks: tumpang tindih kotak teks angka/label (Range), dan gaya terhitung dialog.
  window.ukur = () => {
    const kotak = (el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect(); };
    const hasil = { lebar: innerWidth, catatan: [] };
    const st = [...document.querySelectorAll('.z-stat')];
    if (st.length) {
      const b = st.map((s) => ({ n: kotak(s.querySelector('.z-stat-n')), l: [...s.querySelectorAll('.z-stat-l > span')].map(kotak), s: s.getBoundingClientRect() }));
      hasil.angka = b.map((x) => Math.round(x.n.width) + 'px');
      for (let i = 0; i < b.length; i++) {
        if (b[i].n.right > b[i].s.right + 0.5 || b[i].n.left < b[i].s.left - 0.5) hasil.catatan.push('angka ' + (i + 1) + ' keluar dari kolomnya');
        for (let j = i + 1; j < b.length; j++) {
          const A = b[i].n, B = b[j].n; if (A.right > B.left && B.right > A.left && A.bottom > B.top && B.bottom > A.top) hasil.catatan.push('angka ' + (i + 1) + ' menimpa angka ' + (j + 1));
        }
        b[i].l.forEach((l, k) => { if (l.height > parseFloat(getComputedStyle(st[i].querySelector('.z-stat-l > span')).lineHeight || l.height) * 1.5) hasil.catatan.push('label ' + (i + 1) + ' baris ' + (k + 1) + ' terpenggal'); });
      }
      // Ilustrasi dibandingkan dengan kotak teks angka dan label yang sebenarnya (Range), bukan kotak wadah.
      const art = document.querySelector('.z-monitor .z-art');
      if (art && getComputedStyle(art).opacity > .6) { const a = art.getBoundingClientRect(); if (b.some((x) => [x.n, ...x.l].some((c) => a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top))) hasil.catatan.push('ilustrasi menimpa angka'); }
    }
    const dlg = document.querySelector('dialog[open]');
    if (dlg) {
      const cs = getComputedStyle(dlg);
      hasil.dialog = { latar: cs.backgroundColor, opacity: cs.opacity, huruf: cs.fontFamily.split(',')[0], radius: cs.borderRadius };
      if (/rgba\\(.*, 0\\)|transparent/.test(cs.backgroundColor)) hasil.catatan.push('panel dialog transparan');
      if (/serif/i.test(cs.fontFamily) && !/sans/i.test(cs.fontFamily)) hasil.catatan.push('huruf serif');
      const radio = dlg.querySelector('input[type=radio]:not(.ak-skema-radio)'); if (radio) { const r = radio.getBoundingClientRect(); hasil.dialog.radio = Math.round(r.width) + 'x' + Math.round(r.height); if (r.width > 30) hasil.catatan.push('radio melebar'); }
      const keluar = [...dlg.querySelectorAll('button, input, textarea, select')].filter((e) => { const r = e.getBoundingClientRect(), d = dlg.getBoundingClientRect(); return r.width && (r.right > d.right + 1 || r.left < d.left - 1); });
      if (keluar.length) hasil.catatan.push(keluar.length + ' kontrol terpotong di sisi');
    }
    const nas = document.getElementById('mt-nasional'), sum = document.querySelector('#mt-jamak > summary');
    if (nas && sum) {
      const a = nas.getBoundingClientRect(), s = sum.getBoundingClientRect(), ta = kotak(nas), ts = kotak(sum.firstChild ? sum : sum);
      hasil.kanwil = { tinggi: [Math.round(a.height), Math.round(s.height)], pusatTeks: [Math.round(ta.top + ta.height / 2 - a.top), Math.round(ts.top + ts.height / 2 - s.top)] };
      if (Math.abs(a.height - s.height) > 2) hasil.catatan.push('tinggi Nasional dan Kanwil berbeda ' + Math.round(Math.abs(a.height - s.height)) + ' px');
      if (Math.abs((ta.top + ta.height / 2 - a.top) - (ts.top + ts.height / 2 - s.top)) > 2) hasil.catatan.push('pusat teks Kanwil bergeser');
    }
    return hasil;
  };
  const siap = () => { bukaModal(); document.documentElement.dataset.siap = '1'; };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(siap); else siap();
})();`;

async function simpan(nama, d) {
  // Keadaan properti (centang, nilai isian) disalin ke atribut agar terlihat di halaman statis.
  d.querySelectorAll('input').forEach((i) => { if (i.checked) i.setAttribute('checked', ''); else i.removeAttribute('checked'); if (i.type !== 'password' && i.value) i.setAttribute('value', i.value); });
  // Perilaku bersama dialog (tombol tutup) dipasang seperti di browser saat showModal.
  const w = d.defaultView; d.querySelectorAll('dialog[open]').forEach((g) => { if (w.AK_DIALOG) w.AK_DIALOG.siapkan(g); });
  const html = d.documentElement.cloneNode(true);
  html.classList.remove('ak-memuat');
  html.querySelectorAll('script').forEach((s) => s.remove());
  html.querySelectorAll('dialog[open]').forEach((g) => { g.removeAttribute('open'); g.setAttribute('data-modal', '1'); });
  const s = d.createElement('script'); s.textContent = SKRIP; html.querySelector('body').append(s);
  fs.writeFileSync(path.join(KELUAR, nama + '.html'), '<!DOCTYPE html>\n' + html.outerHTML);
  console.log('tersimpan', LABEL, nama);
}

const T = await mulai();
try {
  const sk = fx.data.rekap.find((r) => r.kode_kanwil !== '-' && fx.data.rincian.some((x) => x.kode_satker === r.kode_satker && x.jenis === 'Telaah Akun'));
  const rin = fx.data.rincian.filter((x) => x.kode_satker === sk.kode_satker), ta = rin.find((x) => x.jenis === 'Telaah Akun');
  const satker = await T.akun('pratinjau.satker@kemenkeu.go.id', [['user', 'satker', sk.kode_satker]]);
  const sa = await T.akun('pratinjau.pemeriksa@kemenkeu.go.id', [['super_admin', 'nasional']]);
  await satker.palsu.klien.from('tindak_lanjut').insert({ id_baris: ta.id, status: 'Lainnya', penjelasan: 'UJI COBA sintetis: transaksi berasal dari renovasi gedung kantor yang akan diserahkan ke pengelola BMN setelah BAST. Penjelasan dibuat panjang untuk menguji pembungkusan teks di dalam panel verifikasi, termasuk kata-kata yang cukup panjang seperti pertanggungjawaban dan reklasifikasi.' });

  // 1. Beranda satker (angka Beranda).
  let h = await T.buka('#hal=hal-home', satker.palsu); await T.jeda(300);
  await simpan('beranda', h.d);
  // 2. Tema terbuka di Beranda.
  h.d.getElementById('ak-skema-btn').click(); await T.jeda(150);
  await simpan('tema', h.d);
  // 3. Verifikasi dari antrean penuh (Super Admin, Cek Telaah satker).
  const l = await T.buka(`#hal=hal-satker&satker=${sk.kode_satker}&jenis=Telaah%20Akun`, sa.palsu); await T.jeda(300);
  const b = l.d.querySelector(`.ak-verif-btn[data-id-baris="${ta.id}"]`);
  if (b) { b.click(); await T.jeda(150); await simpan('verifikasi', l.d); } else console.log('tombol Verifikasi tidak ditemukan');
  // 4. Monitor Nasional dengan pilihan Kanwil.
  const m = await T.buka('#hal=beranda', sa.palsu); await T.jeda(400);
  await simpan('monitor', m.d);
  // 5. Kelola Data: master instruksi (UI07).
  const k = await T.buka('#hal=hal-kelola', sa.palsu); await T.jeda(900);
  await simpan('master', k.d);
} finally { await T.tutup(); }

// Salin aset yang dibutuhkan halaman statis (CSS, gambar merek).
for (const dir of ['assets/css', 'assets/brand', 'assets/img']) {
  const src = path.join(ROOT, dir); if (!fs.existsSync(src)) continue;
  fs.cpSync(src, path.join(KELUAR, dir), { recursive: true });
}
