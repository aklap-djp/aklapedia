/* Aklap Studio: templat Penyusunan LK UAKPA (assets/studio/lk.html, data contoh). Dimuat ke bingkai hanya saat halaman dibuka. */
(() => {
  const section = document.getElementById('hal-lk'), frame = document.getElementById('lk-frame');
  if (!section || !frame) return;
  /* IV-034: editor UAKPA tidak dimuat untuk peran pusat, termasuk lewat alamat lama. */
  const pr = (window.AK_AKSES || {}).peran || [], pusat = pr.includes('super_admin') || pr.includes('admin_aklap');
  const pasang = () => {
    if (section.hidden) return;
    if (pusat) { if (window.miKe) window.miKe('hal-lk-e1'); return; }
    if (!frame.getAttribute('src')) frame.setAttribute('src', 'assets/studio/lk.html?tertanam=1&v=' + encodeURIComponent(window.AK_VERSI || 'dev'));
  };
  new MutationObserver(pasang).observe(section, { attributes: true, attributeFilter: ['hidden'] });
  pasang();
})();
