/* Batch III tahap J, III-444: pemetaan tautan yang diatur Super Admin tanpa rilis baru.
   Semua akun aktif membaca baris aktif ke window.AK_PETA (dipakai periode.js, kamus.js, care.js). Super Admin menambah,
   menonaktifkan dan mengaktifkan kembali baris di Kelola Data. Hak ubah ditegakkan RLS
   (migration 20261226150000_tahap_j_peta_tautan.sql). Bila tabel belum ada, pemetaan bawaan di kode tetap dipakai. */
(() => {
  const SB = window.akSupabase, AK = window.AK;
  if (!SB || !AK) return;
  const { el } = AK;
  const superAdmin = ((window.AK_AKSES || {}).peran || []).includes('super_admin');
  const TUJUAN = [['ts', 'Kamus Troubleshooting (ID entri, misal ts-017)'], ['jurnal', 'Aklap Journal (kode akun atau kata kunci)'], ['regulasi', 'Aklap Regulasi (ID regulasi)'], ['video', 'Video panduan (tautan https langsung)'], ['care', 'Topik Aklap Care'], ['calk', 'Bagian CaLK (nama bagian)']];
  const muat = async (semua) => {
    try {
      let q = SB.from('peta_tautan').select('id,jenis,akun,tujuan,nilai,label,diperiksa,aktif');
      if (!semua) q = q.eq('aktif', true);
      const { data, error } = await q.order('id', { ascending: true });
      return error ? null : data || [];
    } catch (e) { return null; }
  };
  muat(false).then((r) => { if (r) window.AK_PETA = r.filter((x) => x.aktif !== false); });

  /* IV-023: UI pemetaan manual dihapus. Tautan materi kini diselesaikan resolver dari data paket (resolver-materi.js). */
})();
