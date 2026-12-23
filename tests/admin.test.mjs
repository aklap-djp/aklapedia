// Uji halaman Kelola akses (admin/) di jsdom dengan RLS sungguhan: Super Admin memberi dan mencabut akses serta
// menonaktifkan akun; Admin AKLAP hanya melihat; pengguna biasa ditolak; Super Admin terakhir tidak bisa dicabut.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mulai } from './bantu.mjs';

let T;
test.before(async () => { T = await mulai(); });
test.after(async () => { await T.tutup(); });
const klik2 = async (T, b) => { b.click(); await T.jeda(20); b.click(); await T.jeda(400); };
const baris = (d, email) => d.querySelector(`#ad-akun tr[data-email="${email}"]`);

test('K01 Super Admin: beri cakupan satker, pengguna lalu melihat datanya; cabut; nonaktifkan dan aktifkan', async () => {
  const sa = await T.akun('super.satu@kemenkeu.go.id', [['super_admin', 'nasional']]);
  const u = await T.akun('pegawai.satu@kemenkeu.go.id');
  await T.S.db.query("insert into auth.users (email) values ('belum.selesai@kemenkeu.go.id')");
  const { d, w, galat } = await T.buka('admin/', sa.palsu);
  assert.equal(d.getElementById('ad-isi').hidden, false);
  assert.equal(d.getElementById('n-total').textContent, '3');
  assert.equal(d.getElementById('n-pending').textContent, '1');
  assert.equal(d.getElementById('n-tanpa').textContent, '1');
  const f = d.getElementById('f-beri');
  f.elements.email.value = 'pegawai.satu@kemenkeu.go.id'; f.elements.role.value = 'user'; f.elements.scope_type.value = 'satker';
  f.elements.scope_kode.value = '99001'; f.elements.catatan.value = 'ND-1/2026';
  f.dispatchEvent(new w.Event('submit', { cancelable: true })); await T.jeda(200);
  assert.match(d.getElementById('ad-pesan').textContent, /6 angka/);
  f.elements.scope_kode.value = '990001';
  f.dispatchEvent(new w.Event('submit', { cancelable: true })); await T.jeda(400);
  assert.match(d.getElementById('ad-pesan').textContent, /disimpan untuk pegawai\.satu/);
  assert.match(baris(d, 'pegawai.satu@kemenkeu.go.id').textContent, /Pengguna · Satker 990001/);
  const r = (await T.S.db.query("select approved_by, catatan from public.user_roles where user_id = $1 and scope_kode = '990001'", [u.id])).rows[0];
  assert.equal(r.approved_by, sa.id); assert.equal(r.catatan, 'ND-1/2026');
  assert.deepEqual([...new Set((await u.palsu.klien.from('telaah_rekap').select('kode_satker')).data.map((x) => x.kode_satker))], ['990001']);
  assert.match(d.getElementById('ad-audit').textContent, /Akses diberikan/);
  f.elements.email.value = 'belum.selesai@kemenkeu.go.id'; f.elements.scope_type.value = 'nasional';
  f.dispatchEvent(new w.Event('submit', { cancelable: true })); await T.jeda(200);
  assert.match(d.getElementById('ad-pesan').textContent, /belum aktif/);
  // Cabut
  await klik2(T, [...baris(d, 'pegawai.satu@kemenkeu.go.id').querySelectorAll('.ad-peran')].find((c) => /Satker 990001/.test(c.textContent)).querySelector('button'));
  assert.match(d.getElementById('ad-pesan').textContent, /dicabut/);
  assert.equal((await u.palsu.klien.from('telaah_rekap').select('kode_satker')).data.length, 0);
  // Nonaktifkan lalu aktifkan
  await klik2(T, baris(d, 'pegawai.satu@kemenkeu.go.id').querySelector('td:last-child button'));
  assert.match(d.getElementById('ad-pesan').textContent, /dinonaktifkan/);
  assert.equal((await u.palsu.klien.rpc('status_akun')).data, 'disabled');
  assert.equal((await u.palsu.klien.from('care_contacts').select('nama')).data.length, 0);
  await klik2(T, baris(d, 'pegawai.satu@kemenkeu.go.id').querySelector('td:last-child button'));
  assert.equal((await u.palsu.klien.rpc('status_akun')).data, 'active');
  assert.equal(baris(d, 'super.satu@kemenkeu.go.id').querySelector('td:last-child button'), null, 'status sendiri tidak bisa diubah');
  assert.equal(baris(d, 'belum.selesai@kemenkeu.go.id').querySelector('td:last-child button'), null, 'akun pending tidak diaktifkan admin');
  // Super Admin terakhir tidak bisa mencabut perannya sendiri
  await klik2(T, [...baris(d, 'super.satu@kemenkeu.go.id').querySelectorAll('.ad-peran')].find((c) => /Super Admin/.test(c.textContent)).querySelector('button'));
  assert.match(d.getElementById('ad-pesan').textContent, /Super Admin terakhir/);
  assert.equal((await T.S.db.query("select count(*)::int n from public.user_roles where role = 'super_admin'")).rows[0].n, 1);
  assert.deepEqual(galat, []);
});

test('K02 Admin AKLAP hanya melihat; pengguna biasa ditolak; perubahan lewat API tetap ditolak basis data', async () => {
  const ad = await T.akun('admin.satu@kemenkeu.go.id', [['admin_aklap', 'nasional']]);
  const a = await T.buka('admin/', ad.palsu);
  assert.equal(a.d.getElementById('ad-isi').hidden, false);
  assert.equal(a.d.getElementById('f-beri').hidden, true);
  assert.equal(a.d.querySelectorAll('#ad-akun button').length, 0);
  const target = (await T.S.db.query("select id from auth.users where email = 'admin.satu@kemenkeu.go.id'")).rows[0].id;
  assert.ok((await ad.palsu.klien.rpc('atur_status_akun', { p_user: target, p_status: 'disabled' })).error);
  const ins = await ad.palsu.klien.from('user_roles').insert({ user_id: target, role: 'super_admin', scope_type: 'nasional', approved_by: target });
  assert.ok(ins.error, 'Admin AKLAP tidak bisa menaikkan perannya');
  const u = await T.akun('biasa.satu@kemenkeu.go.id', [['user', 'nasional']]);
  const b = await T.buka('admin/', u.palsu);
  assert.equal(b.d.getElementById('ad-isi').hidden, true);
  assert.match(b.d.getElementById('ad-galat').textContent, /hanya untuk Super Admin/);
  assert.equal((await u.palsu.klien.from('profiles').select('email')).data.length, 1, 'pengguna biasa hanya membaca profilnya sendiri');
  const c = await T.buka('admin/');
  assert.match(c.pindah[0] || '', /masuk\/\?habis=1/);
});

test('K03 tautan Kelola akses di menu akun hanya untuk admin', async () => {
  const sa = await T.akun('super.dua@kemenkeu.go.id', [['super_admin', 'nasional']]);
  const a = await T.buka('', sa.palsu);
  assert.equal(a.d.querySelector('.ak-akun-kelola').getAttribute('href'), 'admin/');
  const u = await T.akun('biasa.dua@kemenkeu.go.id', [['user', 'nasional']]);
  const b = await T.buka('', u.palsu);
  assert.equal(b.d.querySelector('.ak-akun-kelola'), null);
});
