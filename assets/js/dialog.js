/* III-462: perilaku bersama untuk semua <dialog> portal (Tema, Verifikasi, Riwayat, Penjelasan, UYBDT, Pesan Pengingat).
   - Dialog yang belum berada di dalam .mi-app#mi-akar dipindahkan ke sana saat dibuka, supaya mewarisi token tema dan font.
   - Tombol tutup (×) di pojok kanan atas, memakai tombol Batal/Tutup milik dialog bila ada.
   - Halaman belakang dikunci selama dialog terbuka; fokus kembali ke pemicu setelah ditutup.
   - Esc tidak pernah menyimpan. Bila ada teks yang sudah diketik, Esc pertama hanya mengingatkan; Esc kedua menutup. */
(() => {
  if (window.AK_DIALOG) return;
  const akar = () => document.getElementById('mi-akar');
  const teksIsian = (dlg) => [...dlg.querySelectorAll('textarea, input:not([type=radio],[type=checkbox],[type=color],[type=file],[type=hidden]):not([tabindex="-1"])')].map((x) => x.value).join('\u0001');
  const tombolBatal = (dlg) => dlg.querySelector('[id$="-batal"], [id$="-tutup"], [data-dialog-batal]');

  function siapkan(dlg) {
    if (dlg.dataset.akDialog) return;
    dlg.dataset.akDialog = '1';
    const form = dlg.querySelector('form') || dlg;
    const h = form.querySelector('h2');
    if (h && !dlg.querySelector('.mi-dialog-x')) {
      const x = document.createElement('button');
      x.type = 'button'; x.className = 'mi-dialog-x'; x.setAttribute('aria-label', 'Tutup');
      x.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
      x.addEventListener('click', () => { const b = tombolBatal(dlg); if (b && b !== x) b.click(); else if (dlg.dispatchEvent(new Event('cancel', { cancelable: true }))) tutup(dlg); });
      const kepala = document.createElement('div'); kepala.className = 'mi-dialog-kepala';
      h.before(kepala); kepala.append(h, x);
    }
    dlg.addEventListener('cancel', (ev) => {
      if (ev.defaultPrevented) return;
      const awal = dlg._akIsianAwal, kini = teksIsian(dlg);
      if (awal != null && kini !== awal && !dlg._akSudahDiingatkan) {
        ev.preventDefault(); dlg._akSudahDiingatkan = true;
        const p = dlg.querySelector('.mi-dialog-pesan, [role="status"]');
        if (p) { p.textContent = 'Isian belum disimpan. Tekan Esc sekali lagi untuk menutup tanpa menyimpan.'; p.classList.add('mi-gagal'); }
      }
    });
    dlg.addEventListener('close', () => {
      document.documentElement.classList.toggle('ak-dialog-terbuka', !!document.querySelector('dialog[open]'));
      const p = dlg._akPemicu; dlg._akPemicu = null;
      if (p && p.isConnected && typeof p.focus === 'function') { try { p.focus(); } catch (e) { /* abaikan */ } }
    });
  }

  function saatBuka(dlg) {
    const a = akar();
    /* Dialog di dalam bagian yang tersembunyi (misalnya halaman lain) dipindah ke akar agar tetap tampil. */
    if (a && (!a.contains(dlg) || (dlg.parentElement && dlg.parentElement.closest('[hidden]')))) a.append(dlg);
    siapkan(dlg);
    if (!dlg._akPemicu) dlg._akPemicu = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
    dlg._akSudahDiingatkan = false;
    setTimeout(() => { dlg._akIsianAwal = teksIsian(dlg); }, 0);
    document.documentElement.classList.add('ak-dialog-terbuka');
  }
  function tutup(dlg) { if (dlg.close) dlg.close(); else { dlg.removeAttribute('open'); dlg.dispatchEvent(new Event('close')); } }

  const P = window.HTMLDialogElement && window.HTMLDialogElement.prototype;
  if (P && typeof P.showModal === 'function' && !P._akBungkus) {
    const asli = P.showModal;
    P.showModal = function () { saatBuka(this); return asli.apply(this, arguments); };
    P._akBungkus = true;
  }
  window.AK_DIALOG = { siapkan, saatBuka, tutup };
})();
