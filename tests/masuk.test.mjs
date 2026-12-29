// Uji halaman masuk dengan jsdom dan klien Supabase tiruan (akun dan trigger di PGlite, kode OTP ke kotak keluar uji).
// Menguji alur di tampilan dan apa yang dikirim ke Supabase. Pengiriman email, CAPTCHA, dan batas laju Supabase Auth yang
// sebenarnya tidak bisa diuji di sini (lihat docs/LAPORAN-QA.md dan docs/CHECKLIST-MANUAL.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { mulai, PW } from './bantu.mjs';

let T;
test.before(async () => { T = await mulai(); });
test.after(async () => { await T.tutup(); });

const alat = (h) => {
  const { w, d } = h;
  const kirim = async (id) => { d.getElementById(id).dispatchEvent(new w.Event('submit', { cancelable: true })); await T.jeda(250); };
  const isi = (id, v) => { d.getElementById(id).value = v; };
  const tampil = () => ['l-masuk', 'l-email', 'l-kode', 'l-password', 'l-satker', 'l-selesai'].find((x) => !d.getElementById(x).hidden);
  const pesan = () => d.getElementById('ms-pesan').textContent;
  return { kirim, isi, tampil, pesan, hash: async (x) => { w.location.hash = x; await T.jeda(80); } };
};
const status = async (email) => (await T.S.db.query('select p.status from public.profiles p join auth.users u on u.id = p.id where u.email = $1', [email])).rows[0]?.status;

test('M01 kolom halaman masuk: atribut autocomplete, tanpa data portal', async () => {
  const { d, w, galat } = await T.buka('masuk/');
  const q = (s) => d.querySelector(s);
  assert.equal(q('#masuk-email').getAttribute('autocomplete'), 'username');
  assert.equal(q('#masuk-password').getAttribute('autocomplete'), 'current-password');
  assert.equal(q('#kode-otp').getAttribute('autocomplete'), 'one-time-code');
  assert.equal(q('#kode-otp').getAttribute('inputmode'), 'numeric');
  assert.equal(q('#pw-baru').getAttribute('autocomplete'), 'new-password');
  assert.ok(q('#ms-pesan[aria-live]'));
  assert.equal(w.MI_DATA, undefined);
  assert.equal(q('#ms-konfig').hidden, true, 'konfigurasi uji terbaca');
  assert.deepEqual(galat, []);
});

test('M02 daftar: domain lain ditolak; OTP, akun pending, buat password, akun aktif, sesi dicabut, lalu masuk', async () => {
  const h = await T.buka('masuk/#daftar'); const a = alat(h);
  assert.equal(a.tampil(), 'l-email');
  a.isi('email-email', 'orang@gmail.com'); await a.kirim('l-email');
  assert.match(a.pesan(), /@kemenkeu\.go\.id/); assert.equal(a.tampil(), 'l-email');
  a.isi('email-email', 'orang@kemenkeu.go.id.evil.com'); await a.kirim('l-email');
  assert.equal(a.tampil(), 'l-email');
  const e = 'daftar.satu@kemenkeu.go.id';
  a.isi('email-email', 'Daftar.Satu@Kemenkeu.go.id'); await a.kirim('l-email');
  assert.equal(a.tampil(), 'l-kode');
  assert.match(h.d.getElementById('kode-email').textContent, /^da\*+@kemenkeu\.go\.id$/);
  assert.equal(h.d.getElementById('kode-ulang').disabled, true, 'kirim ulang menunggu 60 detik');
  assert.equal(await status(e), 'pending');
  const kode = h.palsu.st.kotak.at(-1); assert.equal(kode.ke, e); assert.match(kode.kode, /^\d{6}$/);
  a.isi('kode-otp', kode.kode === '000000' ? '111111' : '000000'); await a.kirim('l-kode');
  assert.match(a.pesan(), /tidak valid/); assert.equal(a.tampil(), 'l-kode');
  a.isi('kode-otp', kode.kode); await a.kirim('l-kode');
  assert.equal(a.tampil(), 'l-password');
  // Sesi OTP sebelum password dibuat: RLS tidak mengembalikan data apa pun.
  assert.equal((await h.palsu.klien.from('telaah_rekap').select('kode_satker')).data.length, 0);
  assert.equal((await h.palsu.klien.from('care_contacts').select('nama')).data.length, 0);
  a.isi('pw-baru', 'pendek'); a.isi('pw-konfirmasi', 'pendek'); await a.kirim('l-password');
  assert.match(a.pesan(), /minimal 8/);
  a.isi('pw-baru', PW); a.isi('pw-konfirmasi', PW + 'x'); await a.kirim('l-password');
  assert.match(a.pesan(), /tidak sama/);
  a.isi('pw-baru', PW); a.isi('pw-konfirmasi', PW); await a.kirim('l-password');
  // III-477 A01.1: kode satker 6 angka diperiksa, nama dan wilayah tampil sebelum konfirmasi, tanpa persetujuan rutin.
  assert.equal(a.tampil(), 'l-satker', a.pesan());
  const cek = async (k) => { a.isi('kode-satker', k); h.d.getElementById('kode-satker').dispatchEvent(new h.w.Event('input')); h.d.getElementById('kode-satker-cek').click(); await T.jeda(200); return h.d.getElementById('kode-satker-hasil').textContent; };
  assert.match(await cek('12345'), /6 angka/); assert.equal(h.d.getElementById('kode-satker-konfirmasi').disabled, true);
  assert.match(await cek('999999'), /tidak ada di direktori/);
  const bebas = (await T.S.db.query("select s.kode_satker, s.nama_satker from public.satker s where not exists (select 1 from public.user_roles r where r.scope_type = 'satker' and r.scope_kode = s.kode_satker) order by s.kode_satker desc limit 1")).rows[0];
  assert.match(await cek(bebas.kode_satker), new RegExp(bebas.nama_satker));
  assert.equal(h.d.getElementById('kode-satker-konfirmasi').disabled, false);
  await a.kirim('l-satker');
  assert.equal(a.tampil(), 'l-selesai', a.pesan());
  assert.equal((await T.S.db.query("select r.scope_kode from public.user_roles r join auth.users u on u.id = r.user_id where u.email = $1 and r.scope_type = 'satker'", [e])).rows[0].scope_kode, bebas.kode_satker);
  assert.equal(await status(e), 'active');
  assert.equal((await T.S.db.query('select count(*)::int n from auth.sessions s join auth.users u on u.id = s.user_id where u.email = $1', [e])).rows[0].n, 0, 'semua sesi dicabut setelah password dibuat');
  assert.equal(h.palsu.st.kotak.filter((x) => x.ke === e).length, 1, 'login tidak memakai OTP');
  await a.hash('#masuk');
  a.isi('masuk-email', e); a.isi('masuk-password', 'salah salah salah salah'); await a.kirim('l-masuk');
  assert.match(a.pesan(), /Email atau password salah/);
  assert.equal(h.d.getElementById('masuk-password').value, '', 'password dikosongkan setelah gagal');
  a.isi('masuk-email', e); a.isi('masuk-password', PW); await a.kirim('l-masuk');
  assert.match(a.pesan(), /Berhasil masuk/);
  assert.equal(h.pindah.at(-1), '/aklapedia/');
  assert.equal(h.palsu.st.kotak.filter((x) => x.ke === e).length, 1, 'masuk dengan password tidak mengirim OTP');
  assert.deepEqual(h.galat, []);
});

test('M03 daftar ulang dengan email yang sudah aktif: tidak membuat akun kedua, diarahkan ke Masuk', async () => {
  const e = 'sudah.aktif@kemenkeu.go.id';
  await T.akun(e);
  const h = await T.buka('masuk/#daftar'); const a = alat(h);
  a.isi('email-email', e); await a.kirim('l-email');
  a.isi('kode-otp', h.palsu.st.kotak.at(-1).kode); await a.kirim('l-kode');
  assert.equal(a.tampil(), 'l-masuk');
  assert.match(a.pesan(), /sudah memiliki akun aktif/);
  assert.equal((await T.S.db.query('select count(*)::int n from auth.users where email = $1', [e])).rows[0].n, 1);
  assert.equal((await h.palsu.klien.auth.getUser()).data.user, null, 'sesi OTP dikeluarkan');
});

test('M04 lupa password: pesan sama untuk email terdaftar dan tidak; kode recovery; password lama tidak berlaku; sesi lama dicabut', async () => {
  const e = 'lupa.satu@kemenkeu.go.id';
  const { palsu: lama } = await T.akun(e);
  const h = await T.buka('masuk/#lupa'); const a = alat(h);
  a.isi('email-email', 'tidak.terdaftar@kemenkeu.go.id'); await a.kirim('l-email');
  const p1 = a.pesan(); assert.equal(a.tampil(), 'l-kode');
  assert.equal(h.palsu.st.kotak.filter((x) => x.ke === 'tidak.terdaftar@kemenkeu.go.id').length, 0);
  assert.equal((await T.S.db.query("select count(*)::int n from auth.users where email = 'tidak.terdaftar@kemenkeu.go.id'")).rows[0].n, 0, 'lupa password tidak membuat akun');
  h.d.getElementById('kode-ubah').click(); await T.jeda(50);
  a.isi('email-email', e); await a.kirim('l-email');
  assert.equal(a.pesan(), p1, 'tanpa enumerasi akun');
  const k = h.palsu.st.kotak.at(-1); assert.equal(k.jenis, 'recovery');
  a.isi('kode-otp', k.kode); await a.kirim('l-kode');
  assert.equal(a.tampil(), 'l-password');
  const baru = 'payung biru di tengah hujan deras';
  a.isi('pw-baru', baru); a.isi('pw-konfirmasi', baru); await a.kirim('l-password');
  assert.equal(a.tampil(), 'l-selesai');
  assert.match(h.d.getElementById('l-selesai').textContent, /sesi lama/);
  assert.equal((await lama.klien.from('care_contacts').select('nama')).data.length, 0, 'sesi di perangkat lain tidak lagi membaca data');
  assert.ok((await T.buatPalsu().klien.auth.signInWithPassword({ email: e, password: PW })).error, 'password lama ditolak');
  assert.equal((await T.buatPalsu().klien.auth.signInWithPassword({ email: e, password: baru })).error, null);
  assert.deepEqual(h.galat, []);
});

test('M05 akun nonaktif tidak bisa masuk walau password benar', async () => {
  const e = 'nonaktif.satu@kemenkeu.go.id';
  const { id } = await T.akun(e);
  await T.S.db.query("update public.profiles set status = 'disabled' where id = $1", [id]);
  const h = await T.buka('masuk/'); const a = alat(h);
  a.isi('masuk-email', e); a.isi('masuk-password', PW); await a.kirim('l-masuk');
  assert.match(a.pesan(), /Email atau password salah, atau akun belum aktif/);
  assert.deepEqual(h.pindah, []);
});

test('M06 alamat tujuan setelah masuk hanya di dalam portal', async () => {
  const e = 'tujuan.satu@kemenkeu.go.id'; await T.akun(e);
  const h = await T.buka('masuk/#hal=hal-library'); const a = alat(h);
  a.isi('masuk-email', e); a.isi('masuk-password', PW); await a.kirim('l-masuk');
  assert.equal(h.pindah.at(-1), '/aklapedia/#hal=hal-library');
  const h2 = await T.buka('masuk/#//evil.example'); const a2 = alat(h2);
  a2.isi('masuk-email', e); a2.isi('masuk-password', PW); await a2.kirim('l-masuk');
  assert.equal(h2.pindah.at(-1), '/aklapedia/');
});

test('M07 akun lama @pajak.go.id tetap bisa masuk dan lupa password; pendaftaran baru @pajak.go.id ditolak', async () => {
  const mig = fs.readFileSync(new URL('../supabase/migrations/20261223090000_domain_kemenkeu.sql', import.meta.url), 'utf8');
  const e = 'akun.lama@pajak.go.id';
  await T.S.db.exec(mig.replaceAll('@kemenkeu\\.go\\.id', '@pajak\\.go\\.id'));   // aturan sebelum 23 Des 2026
  await T.akun(e);
  await T.S.db.exec(mig);                                     // aturan sekarang
  const h = await T.buka('masuk/'); const a = alat(h);
  a.isi('masuk-email', e); a.isi('masuk-password', PW); await a.kirim('l-masuk');
  assert.match(a.pesan(), /Berhasil masuk/);
  const h2 = await T.buka('masuk/#lupa'); const b = alat(h2);
  b.isi('email-email', e); await b.kirim('l-email');
  assert.equal(b.tampil(), 'l-kode');
  assert.equal(h2.palsu.st.kotak.at(-1).ke, e); assert.equal(h2.palsu.st.kotak.at(-1).jenis, 'recovery');
  const h3 = await T.buka('masuk/#daftar'); const c = alat(h3);
  assert.match(h3.d.querySelector('#l-email .ms-bantu').textContent, /@kemenkeu\.go\.id/);
  c.isi('email-email', 'pegawai.baru@pajak.go.id'); await c.kirim('l-email');
  assert.equal(c.tampil(), 'l-email'); assert.match(c.pesan(), /@kemenkeu\.go\.id/);
  assert.equal((await T.S.db.query("select count(*)::int n from auth.users where email = 'pegawai.baru@pajak.go.id'")).rows[0].n, 0);
  assert.deepEqual([...h.galat, ...h2.galat, ...h3.galat], []);
});
