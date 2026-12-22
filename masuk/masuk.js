/* Halaman masuk Aklapedia. Semua keputusan keamanan ada di server; skrip ini hanya mengatur tampilan langkah.
   Tidak ada password, kode, atau token yang disimpan di peramban (grant verifikasi berupa cookie HttpOnly dari server). */
(() => {
  const BASE = location.pathname.replace(/masuk\/?(index\.html)?$/, '');
  const API = (p) => BASE + 'auth/' + p;
  const $ = (id) => document.getElementById(id);
  const app = $('ms-app'), pesan = $('ms-pesan');
  const langkah = ['l-masuk', 'l-email', 'l-kode', 'l-password', 'l-selesai'];
  let alur = null, challenge = null, hitung = null;

  /* Tema mengikuti pilihan di portal (localStorage mi-tema). */
  const tema = (g) => { app.classList.toggle('mi-gelap', g); $('ms-tema').setAttribute('aria-pressed', g ? 'true' : 'false'); try { localStorage.setItem('mi-tema', g ? 'gelap' : 'terang'); } catch (e) { /* tidak tersedia */ } };
  let awal = false; try { awal = localStorage.getItem('mi-tema') === 'gelap'; } catch (e) { /* tidak tersedia */ }
  tema(awal); $('ms-tema').addEventListener('click', () => tema(!app.classList.contains('mi-gelap')));

  /* Tujuan setelah masuk: hanya jalur di dalam portal ini (diperiksa lagi di server). */
  /* Alamat portal yang diminta sebelum masuk. Server mengalihkan ke sini dengan fragmen (#hal=...) tetap terbawa. */
  const LANGKAH_HASH = ['', '#masuk', '#daftar', '#lupa', '#selesai'];
  const next = (() => {
    if (!LANGKAH_HASH.includes(location.hash) && /^#[\w=&%.+-]{1,300}$/.test(location.hash)) return BASE + location.hash;
    const q = new URLSearchParams(location.search).get('next') || '';
    return q.startsWith(BASE) && !q.startsWith('//') && !q.startsWith(BASE + 'masuk') && !/[\\\s]/.test(q) ? q : BASE;
  })();

  const tulis = (t, jenis) => { pesan.textContent = t || ''; pesan.className = 'ms-pesan' + (jenis ? ' ms-' + jenis : ''); };
  const tampil = (id, teks = {}) => {
    langkah.forEach((l) => { $(l).hidden = l !== id; });
    const el = $(id);
    el.querySelectorAll('[data-teks]').forEach((n) => { if (teks[n.dataset.teks] != null) n.textContent = teks[n.dataset.teks]; });
    document.title = (teks.judul || el.dataset.judul || 'Masuk') + ' · Aklapedia';
    const f = el.querySelector('input:not([type=hidden])') || el.querySelector('h1');
    if (f) { if (f.tagName === 'H1') f.tabIndex = -1; setTimeout(() => f.focus(), 0); }
  };
  const minta = async (p, body) => {
    let r; try { r = await fetch(API(p), { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body || {}) }); }
    catch (e) { return { status: 0, data: { pesan: 'Tidak dapat terhubung ke server. Periksa jaringan, lalu coba lagi.' } }; }
    let data = {}; try { data = r.status === 204 ? {} : await r.json(); } catch (e) { /* tanpa isi */ }
    return { status: r.status, data };
  };
  const sibuk = (form, on) => form.querySelectorAll('button, input').forEach((b) => { b.disabled = on; });

  const TEKS = {
    register: { email: { judul: 'Daftar akun', ket: 'Kami akan mengirim kode verifikasi ke email kedinasan Anda.' }, password: { judul: 'Buat password', tombol: 'Aktifkan akun' }, selesai: { judul: 'Akun aktif', ket: 'Silakan masuk dengan email dan password Aklapedia Anda. Berikutnya tidak perlu kode lagi.' } },
    reset: { email: { judul: 'Lupa password', ket: 'Masukkan email akun Anda. Kami akan mengirim kode untuk mengatur ulang password.' }, password: { judul: 'Password baru', tombol: 'Simpan password baru' }, selesai: { judul: 'Password diperbarui', ket: 'Semua sesi lama sudah dikeluarkan. Silakan masuk dengan password baru.' } }
  };

  const mulaiHitung = (detik) => {
    clearInterval(hitung);
    const b = $('kode-ulang'), s = $('kode-hitung');
    let n = detik; b.disabled = true;
    const jalan = () => { if (n <= 0) { clearInterval(hitung); b.disabled = false; s.textContent = ''; return; } s.textContent = `(${n} detik)`; n -= 1; };
    jalan(); hitung = setInterval(jalan, 1000);
  };

  const rute = () => {
    clearInterval(hitung);
    const h = location.hash.slice(1);
    if (h === 'daftar' || h === 'lupa') { alur = h === 'daftar' ? 'register' : 'reset'; challenge = null; tulis(''); tampil('l-email', TEKS[alur].email); return; }
    if (h !== 'masuk' && h !== '') history.replaceState(null, '', '#masuk');
    alur = null; tampil('l-masuk');
  };
  window.addEventListener('hashchange', () => { tulis(''); rute(); });
  if (new URLSearchParams(location.search).get('keluar') === '1') tulis('Anda sudah keluar.', 'ok');
  else if (new URLSearchParams(location.search).get('habis') === '1') tulis('Sesi berakhir. Silakan masuk kembali.');
  rute();

  /* Tombol tampil/sembunyikan password */
  document.querySelectorAll('.ms-lihat').forEach((b) => b.addEventListener('click', () => {
    const i = $(b.getAttribute('aria-controls')); const on = i.type === 'password';
    i.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? 'Sembunyikan' : 'Tampilkan';
  }));

  $('l-masuk').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.currentTarget;
    const email = f.elements.email.value, password = f.elements.password.value;
    if (!email.trim() || !password) return tulis('Isi email dan password.', 'gagal');
    sibuk(f, true); tulis('Memeriksa…');
    const r = await minta('login', { email, password, next });
    sibuk(f, false);
    if (r.status === 200) { f.elements.password.value = ''; tulis('Berhasil masuk. Membuka Aklapedia…', 'ok'); location.replace(r.data.tujuan || next); return; }
    f.elements.password.value = ''; tulis(r.data.pesan || 'Gagal masuk.', 'gagal'); f.elements.password.focus();
  });

  $('l-email').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.currentTarget;
    const email = f.elements.email.value.trim();
    if (!/^[^@\s]+@pajak\.go\.id$/i.test(email)) return tulis('Gunakan alamat email kedinasan @pajak.go.id yang valid.', 'gagal');
    sibuk(f, true); tulis('Mengirim…');
    const r = await minta(alur === 'register' ? 'register/start' : 'reset/start', { email });
    sibuk(f, false);
    if (r.status !== 202) return tulis(r.data.pesan || 'Permintaan gagal.', 'gagal');
    challenge = r.data.challengeId;
    $('kode-email').textContent = r.data.email; $('kode-menit').textContent = r.data.berlakuMenit;
    $('kode-otp').value = ''; tulis(r.data.pesan);
    tampil('l-kode'); mulaiHitung(r.data.kirimUlangDetik || 60);
  });

  $('kode-otp').addEventListener('input', (e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 6); if (v !== e.target.value) e.target.value = v; });
  $('l-kode').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.currentTarget;
    const code = f.elements.code.value.replace(/\D/g, '');
    if (code.length !== 6) return tulis('Kode terdiri dari 6 angka.', 'gagal');
    sibuk(f, true);
    const r = await minta(alur === 'register' ? 'register/verify' : 'reset/verify', { challengeId: challenge, code });
    sibuk(f, false);
    if (r.status !== 200) { f.elements.code.value = ''; f.elements.code.focus(); return tulis(r.data.pesan, 'gagal'); }
    clearInterval(hitung); tulis(r.data.pesan, 'ok');
    $('pw-baru').value = ''; $('pw-konfirmasi').value = '';
    tampil('l-password', TEKS[alur].password);
  });
  $('kode-ulang').addEventListener('click', async () => {
    const r = await minta('challenge/resend', { challengeId: challenge });
    if (r.status === 202) { tulis(r.data.pesan); mulaiHitung(r.data.kirimUlangDetik || 60); }
    else { tulis(r.data.pesan, 'gagal'); if (r.data.tungguDetik) mulaiHitung(r.data.tungguDetik); }
  });
  $('kode-ubah').addEventListener('click', async () => {
    if (challenge) await minta('challenge/cancel', { challengeId: challenge });
    challenge = null; clearInterval(hitung); tulis(''); tampil('l-email', TEKS[alur].email);
  });

  $('l-password').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.currentTarget;
    const password = f.elements.password.value, konfirmasi = f.elements.konfirmasi.value;
    if ([...password].length < 15) return tulis('Password minimal 15 karakter.', 'gagal');
    if (password !== konfirmasi) return tulis('Konfirmasi password tidak sama.', 'gagal');
    sibuk(f, true); tulis('Menyimpan…');
    const r = await minta(alur === 'register' ? 'register/complete' : 'reset/complete', { password, konfirmasi });
    sibuk(f, false);
    if (r.status === 201 || r.status === 204) {
      f.elements.password.value = ''; f.elements.konfirmasi.value = '';
      tulis(''); tampil('l-selesai', TEKS[alur].selesai); history.replaceState(null, '', '#selesai'); return;
    }
    tulis(r.data.pesan || 'Gagal menyimpan password.', 'gagal');
    if (/berakhir|ulangi/i.test(r.data.pesan || '')) { f.elements.password.value = ''; f.elements.konfirmasi.value = ''; }
  });
})();
