/* Aklap Care > Narahubung: pencarian dan tampilan LO. Datanya (window.AK_LO) dilayani server setelah login
   lewat app/narahubung-data.js, karena memuat nama dan nomor pegawai. */
(() => {
  const wadah = document.getElementById('lo-isi'), inp = document.getElementById('lo-cari'), info = document.getElementById('lo-info'), pils = document.getElementById('lo-tampilan');
  if (!wadah) return;
  const { el, svg } = window.AK, LO = window.AK_LO.daftar;
  const rapi = (hp) => '0' + hp.slice(2).replace(/^(\d{3})(\d{4})(\d+)$/, '$1-$2-$3');
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const satker = ((window.MI_DATA || {}).rekap || []).map((r) => ({ nama: r.nama_satker, kode: r.kode_satker, wilayah: r.wilayah, cari: norm(r.nama_satker + ' ' + r.kode_satker) }));
  const unit = LO.flatMap((o) => o.unit.map((u) => {
    const w = u.wilayah || u.nama;
    return { ...u, lo: o, cari: norm([u.nama, w, u.kode].join(' ')), cariLo: norm(o.nama + ' ' + o.hp + ' ' + (o.hp ? rapi(o.hp).replace(/-/g, '') : '')), satkerDi: satker.filter((s) => s.wilayah === w || s.nama === u.nama) };
  })).sort((a, b) => !a.kode - !b.kode || a.nama.localeCompare(b.nama, 'id'));
  const loSatker = new Map(unit.flatMap((u) => u.satkerDi.map((s) => [s.kode, u.lo])));
  window.AK.loDari = (kode) => loSatker.get(kode) || null;
  window.AK.hpRapi = rapi;
  let tampilan = 'unit';

  const tombol = (o, asal) => {
    if (!o.hp) return el('span', 'ak-lo-kosong', 'Nomor belum tersedia');
    const a = el('a', 'ak-lo-wa');
    a.href = `https://wa.me/${o.hp}?text=` + encodeURIComponent(`Halo ${o.nama}. Saya dari ${asal || '(nama satker)'}. Pertanyaan: `);
    a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', `WhatsApp ${o.nama}, ${rapi(o.hp)}`);
    a.append(svg('chat'), el('span', '', rapi(o.hp)));
    return a;
  };
  const jumlah = (u) => (u.kode ? `Kode ${u.kode} · ${u.satker} satker` + (u.kp2kp ? ` · ${u.kp2kp} KP2KP` : '') : 'Unit kantor pusat / UPT');

  const gambar = () => {
    const kata = norm(inp.value).split(' ').filter(Boolean);
    const ada = (t) => kata.every((k) => t.includes(k));
    const cocok = unit.map((u) => {
      if (!kata.length || ada(u.cari) || ada(u.cariLo)) return { u, s: [] };
      const s = u.satkerDi.filter((x) => ada(x.cari));
      return s.length ? { u, s } : null;
    }).filter(Boolean);
    const orang = new Set(cocok.map((x) => x.u.lo));
    info.textContent = cocok.length ? `${cocok.length} unit, ${orang.size} narahubung` : 'Tidak ada yang cocok. Coba nama Kanwil, nama atau kode satker, atau nama narahubung.';
    const tanda = (s) => (s.length ? el('span', 'ak-lo-cocok', s.slice(0, 3).map((x) => `${x.nama} (${x.kode})`).join(', ') + (s.length > 3 ? ` dan ${s.length - 3} lainnya` : '')) : null);
    const asal = ({ u, s }) => (s.length === 1 ? s[0].nama : u.nama);
    if (tampilan === 'unit') {
      wadah.className = 'ak-lo-daftar';
      wadah.replaceChildren(...cocok.map((x) => {
        const li = el('li', 'ak-lo-baris'), a = el('div', 'ak-lo-unit'), b = el('div', 'ak-lo-nama');
        a.append(el('b', '', x.u.nama), el('span', '', jumlah(x.u))); const t = tanda(x.s); if (t) a.append(t);
        b.append(el('span', '', x.u.lo.nama));
        li.append(a, b, tombol(x.u.lo, asal(x)));
        return li;
      }));
    } else {
      wadah.className = 'ak-grid';
      wadah.replaceChildren(...LO.filter((o) => orang.has(o)).map((o) => {
        const li = el('li', 'ak-materi ak-lo-kartu'), ul = el('ul'), punya = cocok.filter((x) => x.u.lo === o);
        ul.append(...punya.map((x) => { const i = el('li', '', x.u.nama); const t = tanda(x.s); if (t) i.append(t); return i; }));
        li.append(el('h2', '', o.nama), ul, tombol(o, punya.length === 1 ? asal(punya[0]) : ''));
        return li;
      }));
    }
  };
  inp.addEventListener('input', gambar);
  inp.addEventListener('keydown', (e) => { if (e.key === 'Escape' && inp.value) { inp.value = ''; gambar(); } });
  pils.querySelectorAll('.ak-pil').forEach((b) => b.addEventListener('click', () => {
    tampilan = b.dataset.v;
    pils.querySelectorAll('.ak-pil').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    gambar();
  }));
  gambar();
  /* Datang dari satker yang sedang dibuka: langsung tampilkan narahubungnya. */
  let terisi = '';
  document.addEventListener('DOMContentLoaded', () => window.dash.onData(() => {
    const p = window.dash.params();
    if (p.hal !== 'hal-care' || !p.satker || p.satker === terisi) return;
    terisi = p.satker; inp.value = p.satker; gambar();
  }));
})();
