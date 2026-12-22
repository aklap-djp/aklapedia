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
    if (baru) history.replaceState(null, '', baru);
  };
  alih(); window.addEventListener('popstate', alih); window.addEventListener('hashchange', alih);
})();
