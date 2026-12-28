/* Halaman Kelola akses untuk Super Admin dan Admin AKLAP.
   Tampilan ini tidak memutuskan hak akses: RLS dan fungsi basis data menolak setiap perubahan yang bukan dari Super Admin
   aktif. Admin AKLAP hanya bisa melihat. Tidak ada data dari halaman lain yang diteruskan ke sini. */
(() => {
  const sb = window.akSupabase;
  const $ = (id) => document.getElementById(id);
  const BASE = location.pathname.replace(/admin\/?(index\.html)?$/, '');
  const arahkan = (u) => { if (typeof window.akArahkan === 'function') window.akArahkan(u); else location.replace(u); };
  const PERAN = { super_admin: 'Super Admin', admin_aklap: 'Admin Aklap', editor: 'Admin Aklap (peran lama Editor)', lo: 'Admin Aklap (peran lama LO)', user: 'Satker' };
  const STATUS = { active: 'Aktif', pending: 'Belum membuat password', disabled: 'Nonaktif' };
  const PERISTIWA = { 'akun.dibuat': 'Akun dibuat', 'password.diset': 'Password dibuat', 'akun.status': 'Status diubah', 'peran.insert': 'Akses diberikan', 'peran.delete': 'Akses dicabut', 'penugasan.insert': 'Penugasan ditambah', 'penugasan.update': 'Penugasan diakhiri', 'migrasi.batch3_peran': 'Migrasi peran Batch III', 'tindak_lanjut.kirim': 'Isian dikirim' };
  const fmtWaktu = (t) => { try { return new Date(t).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' }); } catch (e) { return t; } };
  const el = (tag, teks, kelas) => { const n = document.createElement(tag); if (teks != null) n.textContent = teks; if (kelas) n.className = kelas; return n; };
  const tulis = (t, jenis) => { const p = $('ad-pesan'); p.textContent = t || ''; p.className = 'ad-pesan' + (jenis ? ' ad-' + jenis : ''); };
  const galat = (t) => { $('ad-isi').hidden = true; const g = $('ad-galat'); g.textContent = t; g.hidden = false; };
  const cakupan = (r) => (r.scope_type === 'nasional' ? 'Nasional' : r.scope_type ? (r.scope_type === 'kanwil' ? 'Kanwil ' : 'Satker ') + r.scope_kode : 'tanpa data telaah');
  const terjemah = (e) => {
    const m = String((e && e.message) || '');
    if (/terakhir/.test(m)) return 'Super Admin terakhir tidak dapat dicabut.';
    if (/belum membuat password/.test(m)) return 'Akun ini belum membuat password, jadi belum bisa diaktifkan.';
    if (/sendiri/.test(m)) return 'Status akun sendiri tidak dapat diubah.';
    if (/duplicate|unik|unique/i.test(m)) return 'Akses yang sama sudah ada.';
    if (/cakupan_ok|check/i.test(m)) return 'Cakupan tidak sesuai. Satker dan Kanwil memerlukan kode; Nasional dan tanpa data tidak memakai kode.';
    if (/row-level|permission|Hanya Super Admin|insufficient/i.test(m)) return 'Hanya Super Admin yang dapat mengubah akses.';
    return 'Perubahan gagal disimpan. Muat ulang halaman, lalu coba lagi.';
  };

  let saya = null, superAdmin = false, akun = [], peran = [], tugas = [];

  const muat = async () => {
    const [p, r, a] = await Promise.all([
      sb.from('profiles').select('id,email,nama,status,created_at').order('email', { ascending: true }).range(0, 4999),
      sb.from('user_roles').select('id,user_id,role,scope_type,scope_kode,catatan,created_at').order('created_at', { ascending: true }).range(0, 9999),
      sb.from('audit_logs').select('ts,actor,event,target,detail').order('ts', { ascending: false }).limit(30)
    ]);
    for (const x of [p, r, a]) if (x.error) throw x.error;
    akun = p.data; peran = r.data;
    const t = await sb.from('penugasan_wilayah').select('id,user_id,kode_kanwil,mulai,catatan').is('selesai', null).order('kode_kanwil', { ascending: true });
    tugas = t.error ? [] : t.data;
    gambar(a.data);
    if (superAdmin) await muatPermohonan();
  };

  /* III-477: permohonan Satker diputus Super Admin; eksekusi dan pemeriksaan ulang terjadi di server (putuskan_permohonan_satker). */
  const JENIS_P = { cabut: 'Pencabutan', pindah: 'Pindah satker', ganti: 'Penggantian' }, SK = { sk_uakpa: 'SK UAKPA', sk_tim_pengelola: 'SK Tim Pengelola Keuangan' };
  const muatPermohonan = async () => {
    const [pm, bt] = await Promise.all([
      sb.from('permohonan_satker').select('id,user_id,jenis,kode_asal,kode_tujuan,sk_jenis,sk_objek,alasan,status,created_at').eq('status', 'menunggu').order('created_at', { ascending: true }),
      sb.from('benturan_satker').select('kode_satker,user_ids,dicatat,selesai').is('selesai', null)
    ]);
    if (pm.error) return; // migrasi III-477 belum dijalankan di instalasi ini
    $('ad-permohonan').hidden = false;
    const byId = new Map(akun.map((x) => [x.id, x]));
    const tb = $('ad-perm');
    tb.replaceChildren(...(pm.data.length ? pm.data.map((p) => {
      const tr = document.createElement('tr');
      const sel = (t) => { const td = document.createElement('td'); td.textContent = t; tr.append(td); return td; };
      sel(new Date(p.created_at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })); sel((byId.get(p.user_id) || {}).email || p.user_id); sel(JENIS_P[p.jenis] || p.jenis); sel(p.kode_asal || '–'); sel(p.kode_tujuan || '–');
      const tdSk = sel(p.sk_jenis ? SK[p.sk_jenis] : 'Tanpa lampiran');
      if (p.sk_objek) { const b = document.createElement('button'); b.type = 'button'; b.className = 'ad-tautan'; b.textContent = 'Buka'; b.addEventListener('click', async () => { const { data } = await sb.storage.from('sk-satker').createSignedUrl(p.sk_objek, 120); if (data && data.signedUrl) window.open(data.signedUrl, '_blank', 'noopener'); }); tdSk.append(' ', b); }
      const aksi = sel('');
      const putus = (setuju) => async () => { const { error } = await sb.rpc('putuskan_permohonan_satker', { p_id: p.id, p_setuju: setuju, p_catatan: null }); return error ? String(error.message || 'Permohonan gagal diputus.') : null; };
      aksi.append(tombolYakin('Setujui', `Setujui ${JENIS_P[p.jenis].toLowerCase()} untuk ${(byId.get(p.user_id) || {}).email || ''}`, putus(true), 'Permohonan disetujui.'), ' ', tombolYakin('Tolak', 'Tolak permohonan ini', putus(false), 'Permohonan ditolak. Akses lama tetap.'));
      return tr;
    }) : [Object.assign(document.createElement('tr'), { innerHTML: '<td colspan="7">Tidak ada permohonan yang menunggu.</td>' })]));
    const ul = $('ad-benturan'), b = bt.error ? [] : bt.data;
    ul.replaceChildren(...(b.length ? b.map((x) => Object.assign(document.createElement('li'), { textContent: `Kode ${x.kode_satker}: ${x.user_ids.length} akun Satker (${x.user_ids.map((id) => (byId.get(id) || {}).email || id).join(', ')}). Putuskan satu pemegang lewat Cabut pada daftar akun.` })) : [Object.assign(document.createElement('li'), { textContent: 'Tidak ada benturan.' })]));
  };

  const gambar = (audit) => {
    const byId = new Map(akun.map((x) => [x.id, x]));
    const perUser = new Map(); peran.forEach((r) => { if (!perUser.has(r.user_id)) perUser.set(r.user_id, []); perUser.get(r.user_id).push(r); });
    const n = (f) => akun.filter(f).length;
    $('n-total').textContent = akun.length;
    $('n-aktif').textContent = n((x) => x.status === 'active');
    $('n-pending').textContent = n((x) => x.status === 'pending');
    $('n-nonaktif').textContent = n((x) => x.status === 'disabled');
    $('n-tanpa').textContent = n((x) => x.status === 'active' && !(perUser.get(x.id) || []).some((r) => r.scope_type));
    $('daftar-email').replaceChildren(...akun.filter((x) => x.status !== 'pending').map((x) => { const o = document.createElement('option'); o.value = x.email; return o; }));

    const q = $('ad-cari').value.trim().toLowerCase();
    $('ad-akun').replaceChildren(...akun.filter((x) => !q || x.email.includes(q)).map((x) => {
      const tr = document.createElement('tr'); tr.dataset.email = x.email;
      tr.append(el('td', x.email), el('td', STATUS[x.status] || x.status, 'ad-status-' + x.status));
      const td = el('td');
      const rs = perUser.get(x.id) || [];
      rs.forEach((r) => {
        const chip = el('span', null, 'ad-peran'); chip.title = r.catatan || '';
        chip.append(`${PERAN[r.role] || r.role} · ${cakupan(r)}`);
        if (superAdmin) chip.append(tombolYakin('Cabut', `Cabut ${PERAN[r.role] || r.role} ${cakupan(r)} dari ${x.email}`, async () => {
          const { error } = await sb.from('user_roles').delete().eq('id', r.id);
          return error ? terjemah(error) : null;
        }, 'Akses dicabut dari ' + x.email + '.'));
        td.append(chip);
      });
      if (!rs.length) td.textContent = '-';
      tr.append(td, el('td', fmtWaktu(x.created_at)));
      const aksi = el('td');
      if (superAdmin && saya && x.id !== saya.id && x.status !== 'pending') {
        const ke = x.status === 'active' ? 'disabled' : 'active';
        aksi.append(tombolYakin(ke === 'disabled' ? 'Nonaktifkan' : 'Aktifkan', `${ke === 'disabled' ? 'Nonaktifkan' : 'Aktifkan'} ${x.email}`, async () => {
          const { error } = await sb.rpc('atur_status_akun', { p_user: x.id, p_status: ke });
          return error ? terjemah(error) : null;
        }, (ke === 'disabled' ? 'Akun dinonaktifkan: ' : 'Akun diaktifkan kembali: ') + x.email + '.'));
      }
      tr.append(aksi);
      return tr;
    }));

    const tb = $('ad-tugas');
    if (tb) tb.replaceChildren(...tugas.map((t) => {
      const tr = document.createElement('tr'); const aksi = el('td');
      if (superAdmin) aksi.append(tombolYakin('Akhiri', `Akhiri penugasan Kanwil ${t.kode_kanwil} untuk ${(byId.get(t.user_id) || {}).email || ''}`, async () => {
        const { error } = await sb.from('penugasan_wilayah').update({ selesai: new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' }) }).eq('id', t.id);
        return error ? terjemah(error) : null;
      }, 'Penugasan diakhiri.'));
      tr.append(el('td', (byId.get(t.user_id) || {}).email || '-'), el('td', 'Kanwil ' + t.kode_kanwil), el('td', t.mulai), el('td', t.catatan || '-'), aksi);
      return tr;
    }));
    if (audit) $('ad-audit').replaceChildren(...audit.map((a) => {
      const tr = document.createElement('tr');
      const target = byId.get(a.target);
      const d = a.detail || {};
      const rinci = d.role ? `${PERAN[d.role] || d.role} · ${cakupan(d)}` : d.ke ? `${STATUS[d.dari] || d.dari} ke ${STATUS[d.ke] || d.ke}` : '';
      tr.append(el('td', fmtWaktu(a.ts)), el('td', PERISTIWA[a.event] || a.event), el('td', (byId.get(a.actor) || {}).email || (a.actor ? '-' : 'sistem')), el('td', target ? target.email : '-'), el('td', rinci));
      return tr;
    }));
  };

  /* Tombol dua langkah (tanpa dialog peramban): klik pertama meminta kepastian, klik kedua menjalankan. */
  const tombolYakin = (label, aria, jalan, pesanOk) => {
    const b = el('button', label, 'ad-kecil'); b.type = 'button'; b.setAttribute('aria-label', aria);
    let siap = false, waktu = null;
    b.addEventListener('click', async () => {
      if (!siap) { siap = true; b.textContent = 'Yakin?'; b.classList.add('ad-yakin'); waktu = setTimeout(() => { siap = false; b.textContent = label; b.classList.remove('ad-yakin'); }, 5000); return; }
      clearTimeout(waktu); b.disabled = true;
      const gagal = await jalan();
      if (gagal) { tulis(gagal, 'gagal'); b.disabled = false; siap = false; b.textContent = label; b.classList.remove('ad-yakin'); return; }
      await muat().catch(() => null); tulis(pesanOk, 'ok');
    });
    return b;
  };

  $('f-beri').addEventListener('submit', async (e) => {
    e.preventDefault(); const form = e.currentTarget, f = form.elements;
    const email = f.email.value.trim().toLowerCase();
    const target = akun.find((x) => x.email === email);
    if (!target) return tulis('Email belum terdaftar di Aklapedia. Minta yang bersangkutan mendaftar dan membuat password lebih dulu.', 'gagal');
    if (target.status !== 'active') return tulis('Akun ini belum aktif atau sedang nonaktif.', 'gagal');
    const scope_type = f.scope_type.value || null;
    const scope_kode = scope_type === 'satker' || scope_type === 'kanwil' ? f.scope_kode.value.trim() : null;
    if ((scope_type === 'satker' && !/^\d{6}$/.test(scope_kode || '')) || (scope_type === 'kanwil' && !/^[0-9A-Za-z-]{1,10}$/.test(scope_kode || ''))) return tulis(scope_type === 'satker' ? 'Kode satker terdiri dari 6 angka.' : 'Isi kode Kanwil.', 'gagal');
    const catatan = f.catatan.value.trim();
    if (catatan.length < 5) return tulis('Tuliskan dasar penetapan akses, misalnya nomor nota dinas.', 'gagal');
    const { error } = await sb.from('user_roles').insert({ user_id: target.id, role: f.role.value, scope_type, scope_kode, catatan, approved_by: saya.id });
    if (error) return tulis(terjemah(error), 'gagal');
    const nama = PERAN[f.role.value] || f.role.value;
    form.reset();
    await muat().catch(() => null);
    tulis(`Akses ${nama} disimpan untuk ${email}.`, 'ok');
  });
  $('f-tugas').addEventListener('submit', async (e) => {
    e.preventDefault(); const form = e.currentTarget, f = form.elements;
    const email = f.email.value.trim().toLowerCase();
    const target = akun.find((x) => x.email === email);
    if (!target) return tulis('Email belum terdaftar di Aklapedia.', 'gagal');
    if (!peran.some((r) => r.user_id === target.id && (r.role === 'admin_aklap' || r.role === 'super_admin'))) return tulis('Penugasan wilayah hanya untuk Admin Aklap atau Super Admin. Beri perannya lebih dulu.', 'gagal');
    const kode = f.kode_kanwil.value.trim(), catatan = f.catatan.value.trim();
    if (!/^[0-9A-Za-z-]{1,20}$/.test(kode)) return tulis('Isi kode Kanwil.', 'gagal');
    if (catatan.length < 5) return tulis('Tuliskan dasar penugasan, misalnya nomor nota dinas.', 'gagal');
    const { error } = await sb.from('penugasan_wilayah').insert({ user_id: target.id, kode_kanwil: kode, catatan });
    if (error) return tulis(/penugasan_aktif_unik|duplicate|unique/i.test(error.message || '') ? 'Penugasan Kanwil itu sudah aktif untuk akun ini.' : terjemah(error), 'gagal');
    form.reset(); await muat().catch(() => null); tulis(`Penugasan Kanwil ${kode} disimpan untuk ${email}.`, 'ok');
  });
  $('f-beri').elements.scope_type.addEventListener('change', (e) => { const k = $('f-beri').elements.scope_kode; k.disabled = !['satker', 'kanwil'].includes(e.target.value); if (k.disabled) k.value = ''; });
  $('ad-cari').addEventListener('input', () => gambar());
  try { if (localStorage.getItem('mi-tema') === 'gelap') $('ad-app').classList.add('mi-gelap'); } catch (e) { /* tidak tersedia */ }

  (async () => {
    if (!sb) return galat('Aklapedia belum terhubung ke Supabase.');
    const { data: u, error } = await sb.auth.getUser();
    if (error || !u || !u.user) return arahkan(BASE + 'masuk/?habis=1');
    const st = await sb.rpc('status_akun');
    if (st.error || st.data !== 'active') { await sb.auth.signOut({ scope: 'local' }); return arahkan(BASE + 'masuk/?habis=1'); }
    const ak = await sb.rpc('akses_saya');
    const r = (ak.data || []).map((x) => x.role);
    superAdmin = r.includes('super_admin');
    if (!superAdmin && !r.includes('admin_aklap')) return galat('Halaman ini hanya untuk Super Admin dan Admin Aklap.');
    saya = { id: u.user.id, email: u.user.email };
    $('ad-saya').textContent = u.user.email;
    $('ad-peran-ket').textContent = superAdmin ? 'Anda Super Admin: Anda dapat memberi dan mencabut akses serta menonaktifkan akun. Setiap perubahan tercatat.' : 'Anda Admin Aklap: Anda dapat melihat akun, akses, dan penugasan. Perubahan dilakukan Super Admin.';
    $('f-beri').hidden = !superAdmin; $('f-tugas').hidden = false;
    /* Admin Aklap hanya melihat daftar penugasan; isian tambah hanya untuk Super Admin (RLS juga menolak). */
    $('f-tugas').querySelector('.ad-baris').hidden = !superAdmin; $('f-tugas').querySelector('button[type=submit]').hidden = !superAdmin;
    try { await muat(); } catch (e) { return galat('Data akun gagal dimuat. Muat ulang halaman ini.'); }
    $('ad-isi').hidden = false;
  })();
})();
