/* Alamat lama yang sudah beredar dialihkan ke halaman penggantinya. Dimuat sebelum mesin alamat di index.html.
   #bk-a10 dan sejenisnya = bagian Buku Troubleshooting lama. hal-wilayah = submenu yang dihapus; isinya ada di tab Beranda Monitor. */
(() => {
  const alih = () => {
    const h = location.hash, bk = /^#bk-(.+)$/.exec(h); let baru = '';
    if (bk) {
      const B = window.AK_KAMUS.buku_lama, k = Object.keys(B).filter((x) => bk[1] === x || bk[1].startsWith(x + '-')).sort((a, b) => b.length - a.length)[0];
      baru = '#hal=hal-buku' + (k ? '&ts=' + B[k] : '');
    } else if (/^#(hal=)?(hal-wilayah|per-wilayah|satker-teratas)(&|$)/.test(h) || /[#&]hal=hal-wilayah(&|$)/.test(h)) {
      const p = new URLSearchParams(h.slice(1)); baru = '#hal=beranda&tab=wilayah' + (p.get('wilayah') ? '&' + new URLSearchParams({ wilayah: p.get('wilayah') }) : '');
    }
    /* III-477 M03.3: halaman Jenis Telaah dan Monitoring LO lama dialihkan sesuai hak. Satker ke halaman unitnya;
       Admin Aklap dan Super Admin membuka Monitoring dengan sudut pandang Wilayah & Satker (konteks Kanwil dipertahankan).
       Jenis Telaah tetap halaman rincian bagi pengelola. Hak sebenarnya tetap ditegakkan RLS. */
    if (!baru) {
      const m = /(?:^#|&)hal=(hal-lo|hal-jenis|monitoring-lo|jenis-telaah)(?:&|$)/.exec(h), a = window.AK_AKSES || {}, peran = a.peran || [];
      if (m && peran.length) {
        const p = new URLSearchParams(h.slice(1)), kelola = peran.includes('super_admin') || peran.includes('admin_aklap'), lo = /lo$/.test(m[1]);
        if (!kelola) baru = '#hal=beranda';
        else if (lo) { const wl = p.get('wilayah') || p.get('kanwil'); baru = '#hal=beranda&tab=wilayah' + (wl ? '&' + new URLSearchParams({ wilayah: wl }) : ''); }
        else if (m[1] === 'jenis-telaah') baru = '#hal=hal-jenis' + (p.get('jenis') ? '&' + new URLSearchParams({ jenis: p.get('jenis') }) : '');
      }
    }
    /* IV-034: pusat yang membuka alamat LK UAKPA diarahkan ke Studio Eselon I; satker yang membuka E1 ke LK unitnya. */
    if (!baru) {
      const a2 = window.AK_AKSES || {}, pr = a2.peran || [], pusat = pr.includes('super_admin') || pr.includes('admin_aklap');
      if (pr.length && pusat && /(?:^#|&)hal=hal-lk(?:&|$)/.test(h)) baru = h.replace(/hal=hal-lk(?=&|$)/, 'hal=hal-lk-e1');
      else if (pr.length && !pusat && /(?:^#|&)hal=hal-lk-e1(?:&|$)/.test(h)) baru = h.replace(/hal=hal-lk-e1/, 'hal=hal-lk');
    }
    if (baru) history.replaceState(null, '', baru);
  };
  alih(); window.addEventListener('popstate', alih); window.addEventListener('hashchange', alih);
})();
