/* Halaman masuk Aklapedia dengan Supabase Auth.
   - Daftar   : signInWithOtp (kode 6 angka ke email) -> verifyOtp -> updateUser({ password }) -> keluar -> masuk
   - Masuk    : signInWithPassword (tanpa OTP)
   - Lupa     : resetPasswordForEmail (kode di email) -> verifyOtp type recovery -> updateUser({ password }) -> keluar dari semua sesi
   Pendaftaran baru hanya @kemenkeu.go.id, ditegakkan di server oleh hook "Before User Created" dan trigger basis data.
   Akun @pajak.go.id yang terdaftar sebelum 23 Des 2026 tetap bisa masuk dan lupa password. Akun baru berstatus
   pending sampai password dibuat, dan RLS menolak semua data untuk akun pending. Pemeriksaan di sini hanya untuk tampilan. */
(() => {
  const C = window.AKLAP_CONFIG || {}, sb = window.akSupabase;
  const BASE = location.pathname.replace(/masuk\/?(index\.html)?$/, '');
  const $ = (id) => document.getElementById(id);
  const app = $('ms-app'), pesan = $('ms-pesan');
  const langkah = ['l-masuk', 'l-email', 'l-kode', 'l-password', 'l-satker', 'l-selesai'];
  const LOKAL = "[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(\\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*";
  const RE_DAFTAR = new RegExp('^' + LOKAL + '@kemenkeu\\.go\\.id$', 'i');           // pendaftaran baru
  const RE_AKUN = new RegExp('^' + LOKAL + '@(kemenkeu|pajak)\\.go\\.id$', 'i');      // masuk dan lupa password (akun lama @pajak.go.id)
  const PESAN_DAFTAR = 'Gunakan alamat email kedinasan @kemenkeu.go.id yang valid.';
  const PESAN_AKUN = 'Gunakan alamat email akun Aklapedia Anda (@kemenkeu.go.id, atau @pajak.go.id untuk akun lama).';
  const MIN = C.passwordMin || 8;
  let alur = null, email = '', hitung = null;

  const tema = (g) => { app.classList.toggle('mi-gelap', g); $('ms-tema').setAttribute('aria-pressed', g ? 'true' : 'false'); try { localStorage.setItem('mi-tema', g ? 'gelap' : 'terang'); } catch (e) { /* tidak tersedia */ } };
  let awal = false; try { awal = localStorage.getItem('mi-tema') === 'gelap'; } catch (e) { /* tidak tersedia */ }
  tema(awal); $('ms-tema').addEventListener('click', () => tema(!app.classList.contains('mi-gelap')));

  /* Alamat portal yang diminta sebelum masuk (#hal=...). Hanya jalur di dalam portal ini. */
  const LANGKAH_HASH = ['', '#masuk', '#daftar', '#lupa', '#selesai'];
  const next = (!LANGKAH_HASH.includes(location.hash) && /^#[\w=&%.+-]{1,300}$/.test(location.hash)) ? BASE + location.hash : BASE;
  const arahkan = (u) => { if (typeof window.akArahkan === 'function') window.akArahkan(u); else location.replace(u); };

  const tulis = (t, jenis) => { pesan.textContent = t || ''; pesan.className = 'ms-pesan' + (jenis ? ' ms-' + jenis : ''); };
  const tampil = (id, teks = {}) => {
    langkah.forEach((l) => { $(l).hidden = l !== id; });
    const el = $(id);
    el.querySelectorAll('[data-teks]').forEach((n) => { if (teks[n.dataset.teks] != null) n.textContent = teks[n.dataset.teks]; });
    document.title = (teks.judul || el.dataset.judul || 'Masuk') + ' · Aklapedia';
    const f = el.querySelector('input') || el.querySelector('h1');
    if (f) { if (f.tagName === 'H1') f.tabIndex = -1; setTimeout(() => f.focus(), 0); }
  };
  const sibuk = (form, on) => form.querySelectorAll('button:not(#kode-ulang), input').forEach((b) => { b.disabled = on; });
  const samar = (e) => { const [l, d] = e.split('@'); return (l.length <= 2 ? l[0] + '*' : l.slice(0, 2) + '*'.repeat(Math.min(6, l.length - 2))) + '@' + d; };

  /* Pesan galat dari Supabase diterjemahkan ke pesan generik yang tidak mengungkap status akun. */
  const PESAN_KODE = 'Kode tidak valid atau sudah kedaluwarsa. Silakan coba lagi atau minta kode baru.';
  const PESAN_START = 'Jika alamat ini dapat digunakan, kode verifikasi akan dikirim ke email tersebut. Periksa kotak masuk dan folder spam.';
  const terjemah = (e, umum) => {
    const m = String((e && (e.message || e.code)) || '');
    const s = e && e.status;
    if (s === 429 || /rate limit|after \d+ seconds|too many/i.test(m)) { const d = /(\d+) seconds?/.exec(m); return d ? `Tunggu ${d[1]} detik sebelum mencoba lagi.` : 'Terlalu banyak percobaan. Silakan coba lagi nanti.'; }
    if (/kemenkeu\.go\.id|pajak\.go\.id|domain/i.test(m)) return PESAN_DAFTAR;
    if (/fetch|network|Failed to/i.test(m) && !s) return 'Tidak dapat terhubung ke layanan login. Periksa jaringan, lalu coba lagi.';
    return umum;
  };

  if (!sb) { $('ms-konfig').hidden = false; document.querySelectorAll('form button[type=submit]').forEach((b) => { b.disabled = true; }); }

  const TEKS = {
    register: { email: { judul: 'Daftar akun', ket: 'Kami akan mengirim kode verifikasi 6 angka ke email kedinasan Anda.', bantu: 'Pendaftaran baru hanya untuk alamat yang berakhiran tepat @kemenkeu.go.id.' }, password: { judul: 'Buat password', tombol: 'Aktifkan akun' }, selesai: { judul: 'Akun aktif', ket: 'Silakan masuk dengan email dan password Aklapedia Anda. Berikutnya tidak perlu kode lagi.' } },
    reset: { email: { judul: 'Lupa password', ket: 'Masukkan email akun Anda. Kami akan mengirim kode untuk mengatur ulang password.', bantu: 'Akun lama dengan alamat @pajak.go.id tetap bisa dipakai.' }, password: { judul: 'Password baru', tombol: 'Simpan password baru' }, selesai: { judul: 'Password diperbarui', ket: 'Semua sesi lama sudah dikeluarkan. Silakan masuk dengan password baru.' } }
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
    if (h === 'daftar' || h === 'lupa') { alur = h === 'daftar' ? 'register' : 'reset'; tulis(''); tampil('l-email', TEKS[alur].email); return; }
    if (h !== 'masuk' && h !== '') history.replaceState(null, '', '#masuk');
    alur = null; tampil('l-masuk');
  };
  addEventListener('hashchange', () => { tulis(''); rute(); });
  const q = new URLSearchParams(location.search);
  if (q.get('keluar') === '1') tulis('Anda sudah keluar.', 'ok');
  else if (q.get('habis') === '1') tulis('Sesi berakhir. Silakan masuk kembali.');
  else if (q.get('belumaktif') === '1') tulis('Akun belum aktif. Selesaikan pendaftaran dengan membuat password, atau gunakan Lupa password.');
  rute();

  document.querySelectorAll('.ms-lihat').forEach((b) => b.addEventListener('click', () => {
    const i = $(b.getAttribute('aria-controls')); const on = i.type === 'password';
    i.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? 'Sembunyikan' : 'Tampilkan';
  }));

  /* ---------- Masuk ---------- */
  $('l-masuk').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.currentTarget;
    const em = f.elements.email.value.trim().toLowerCase(), pw = f.elements.password.value;
    if (!em || !pw) return tulis('Isi email dan password.', 'gagal');
    if (!RE_AKUN.test(em)) return tulis(PESAN_AKUN, 'gagal');
    sibuk(f, true); tulis('Memeriksa…');
    const { error } = await sb.auth.signInWithPassword({ email: em, password: pw });
    f.elements.password.value = '';
    if (error) { sibuk(f, false); f.elements.password.focus(); return tulis(terjemah(error, 'Email atau password salah, atau akun belum aktif.'), 'gagal'); }
    const st = await sb.rpc('status_akun');
    if (st.data !== 'active') { await sb.auth.signOut({ scope: 'local' }); sibuk(f, false); return tulis('Email atau password salah, atau akun belum aktif.', 'gagal'); }
    tulis('Berhasil masuk. Membuka Aklapedia…', 'ok');
    arahkan(next);
  });

  /* ---------- Kirim kode (daftar / lupa) ---------- */
  const kirimKode = () => (alur === 'register'
    ? sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true } })
    : sb.auth.resetPasswordForEmail(email, { redirectTo: (C.siteUrl || location.origin + BASE) + 'masuk/' }));

  $('l-email').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.currentTarget;
    const em = f.elements.email.value.trim().toLowerCase();
    if (alur === 'register' ? !RE_DAFTAR.test(em) : !RE_AKUN.test(em)) return tulis(alur === 'register' ? PESAN_DAFTAR : PESAN_AKUN, 'gagal');
    email = em; sibuk(f, true); tulis('Mengirim…');
    const { error } = await kirimKode();
    sibuk(f, false);
    // Galat selain batas waktu dan domain disembunyikan agar status akun tidak terbaca.
    if (error && (error.status === 429 || /seconds|rate|domain|pajak|kemenkeu/i.test(error.message || ''))) return tulis(terjemah(error, PESAN_START), 'gagal');
    $('kode-email').textContent = samar(email); $('kode-menit').textContent = C.otpMenit || 10;
    $('kode-otp').value = ''; tulis(PESAN_START);
    tampil('l-kode'); mulaiHitung(C.kirimUlangDetik || 60);
  });

  $('kode-otp').addEventListener('input', (e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 6); if (v !== e.target.value) e.target.value = v; });
  $('l-kode').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.currentTarget;
    const token = f.elements.code.value.replace(/\D/g, '');
    if (token.length !== 6) return tulis('Kode terdiri dari 6 angka.', 'gagal');
    sibuk(f, true);
    const { error } = await sb.auth.verifyOtp({ email, token, type: alur === 'register' ? 'email' : 'recovery' });
    sibuk(f, false);
    if (error) { f.elements.code.value = ''; f.elements.code.focus(); return tulis(terjemah(error, PESAN_KODE), 'gagal'); }
    const st = await sb.rpc('status_akun');
    if (alur === 'register' && st.data === 'active') {
      await sb.auth.signOut({ scope: 'local' });
      tulis('Email ini sudah memiliki akun aktif. Silakan masuk, atau gunakan Lupa password bila lupa.'); tampil('l-masuk'); history.replaceState(null, '', '#masuk'); return;
    }
    if (st.data === 'disabled') { await sb.auth.signOut({ scope: 'local' }); return tulis('Akun ini dinonaktifkan. Hubungi admin Aklapedia.', 'gagal'); }
    clearInterval(hitung); tulis('Email terverifikasi. Silakan buat password.', 'ok');
    $('pw-baru').value = ''; $('pw-konfirmasi').value = '';
    tampil('l-password', TEKS[alur].password);
  });
  $('kode-ulang').addEventListener('click', async () => {
    const { error } = await kirimKode();
    if (error && (error.status === 429 || /seconds|rate/i.test(error.message || ''))) return tulis(terjemah(error, PESAN_START), 'gagal');
    tulis(PESAN_START); mulaiHitung(C.kirimUlangDetik || 60);
  });
  $('kode-ubah').addEventListener('click', () => { clearInterval(hitung); tulis(''); tampil('l-email', TEKS[alur].email); });

  /* ---------- Buat password ---------- */
  $('l-password').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.currentTarget;
    const pw = f.elements.password.value, k = f.elements.konfirmasi.value;
    if ([...pw].length < MIN) return tulis(`Password minimal ${MIN} karakter. Frasa beberapa kata mudah diingat dan aman.`, 'gagal');
    if (pw !== k) return tulis('Konfirmasi password tidak sama.', 'gagal');
    if (pw.toLowerCase().includes(email.split('@')[0]) && email.split('@')[0].length >= 4) return tulis('Password tidak boleh memuat alamat email Anda.', 'gagal');
    sibuk(f, true); tulis('Menyimpan…');
    const { error } = await sb.auth.updateUser({ password: pw });
    if (error) {
      sibuk(f, false);
      const m = String(error.message || '');
      return tulis(/should be at least|characters/i.test(m) ? `Password minimal ${MIN} karakter.` : /different from the old|same/i.test(m) ? 'Gunakan password yang berbeda dari sebelumnya.' : /weak|pwned|leaked/i.test(m) ? 'Password ini terlalu mudah ditebak. Pilih yang lain.' : /session|JWT|expired/i.test(m) ? 'Sesi verifikasi sudah berakhir. Silakan ulangi dari awal.' : 'Password gagal disimpan. Silakan coba lagi.', 'gagal');
    }
    f.elements.password.value = ''; f.elements.konfirmasi.value = '';
    sibuk(f, false); tulis('');
    if (alur === 'register' && sb.rpc) { tampil('l-satker'); $('kode-satker').focus(); return; }
    await selesai();
  });
  // Semua sesi dicabut (termasuk sesi verifikasi ini). Pengguna masuk kembali dengan password.
  const selesai = async () => { await sb.auth.signOut({ scope: 'global' }).catch(() => null); tulis(''); tampil('l-selesai', TEKS[alur].selesai); history.replaceState(null, '', '#selesai'); };

  /* ---------- III-477 A01: pilih kode satker (teks 6 angka), tampilkan nama dan wilayah, lalu konfirmasi ---------- */
  let kodeCocok = null;
  const hasilKode = $('kode-satker-hasil'), bKonf = $('kode-satker-konfirmasi');
  $('kode-satker').addEventListener('input', () => { kodeCocok = null; bKonf.disabled = true; hasilKode.textContent = ''; });
  $('kode-satker-cek').addEventListener('click', async () => {
    const kode = $('kode-satker').value.trim();
    kodeCocok = null; bKonf.disabled = true;
    if (!/^\d{6}$/.test(kode)) { hasilKode.textContent = 'Kode satker terdiri dari 6 angka.'; return; }
    hasilKode.textContent = 'Memeriksa…';
    const { data, error } = await sb.rpc('cek_kode_satker', { kode });
    if (error) { hasilKode.textContent = 'Kode belum bisa diperiksa. Coba lagi.'; return; }
    const r = (data || [])[0];
    if (!r) { hasilKode.textContent = 'Kode ini tidak ada di direktori unit aktif.'; return; }
    if (r.terisi) { hasilKode.textContent = `${r.nama_satker} (${r.wilayah || 'tanpa wilayah'}) sudah dipakai akun Satker lain. Setelah masuk, ajukan penggantian dengan SK kepada Super Admin.`; return; }
    kodeCocok = kode; bKonf.disabled = false;
    hasilKode.textContent = `${r.nama_satker} · ${r.wilayah || 'tanpa wilayah'}. Pastikan ini unit Anda, lalu tekan Konfirmasi.`;
  });
  $('l-satker').addEventListener('submit', async (e) => {
    e.preventDefault(); if (!kodeCocok) return;
    const f = e.currentTarget; sibuk(f, true); tulis('Menyimpan…');
    const { error } = await sb.rpc('daftar_satker', { kode: kodeCocok });
    sibuk(f, false);
    if (error) { bKonf.disabled = true; kodeCocok = null; return tulis(String(error.message || 'Kode belum bisa disimpan.'), 'gagal'); }
    await selesai();
  });
  $('kode-satker-lewati').addEventListener('click', selesai);
})();
