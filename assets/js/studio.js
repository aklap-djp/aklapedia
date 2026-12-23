/* Aklap Studio: templat Penyusunan LK UAKPA (assets/studio/lk.html, data contoh). Dimuat ke bingkai hanya saat halaman dibuka. */
(() => {
  const section = document.getElementById('hal-lk'), frame = document.getElementById('lk-frame');
  if (!section || !frame) return;
  const pasang = () => { if (!section.hidden && !frame.getAttribute('src')) frame.setAttribute('src', 'assets/studio/lk.html?tertanam=1'); };
  new MutationObserver(pasang).observe(section, { attributes: true, attributeFilter: ['hidden'] });
  pasang();
})();
