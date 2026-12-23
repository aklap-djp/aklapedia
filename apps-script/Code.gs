/**
 * Penerima isian penjelasan Telaah Akun ke Google Sheet ini.
 *
 * Dua jalur:
 * - Versi 2 (Aklapedia + Supabase): kiriman dari Edge Function sinkron-sheet, wajib membawa token yang sama dengan
 *   Script Property AKLAP_TOKEN. Pengisi sudah login dengan akun @kemenkeu.go.id (akun lama @pajak.go.id tetap diterima); satker dan pengisi ditetapkan server.
 *   Ditulis ke tab "Isian v2" tanpa NIP dan nomor HP.
 * - Lama (situs MyIntress di branch main): kiriman langsung dari peramban, tanpa login. Tetap diterima selama masa
 *   peralihan. Matikan dengan Script Property TERIMA_LAMA = tidak setelah portal baru dipakai (docs/APPS-SCRIPT.md).
 *
 * Cara pasang (sekali saja):
 * 1. Buka Google Sheet "Penjelasan Telaah Akun MyIntress - Isian Satker".
 * 2. Menu Ekstensi > Apps Script. Hapus isi Code.gs, tempel seluruh file ini, simpan.
 * 3. Setelan proyek (ikon roda gigi) > Properti skrip > Tambahkan: AKLAP_TOKEN = teks acak minimal 32 karakter.
 *    Token ini juga diisi sebagai rahasia APPS_SCRIPT_TOKEN di Supabase. Jangan menaruhnya di repositori.
 * 4. Terapkan (Deploy) > Kelola deployment > Edit > Versi baru, agar URL /exec tetap sama.
 *    (Deployment baru: jenis Aplikasi web, Jalankan sebagai Saya, akses Siapa saja.)
 */

const NAMA_TAB = 'Isian';
const NAMA_TAB_V2 = 'Isian v2';
const ZONA = 'Asia/Jakarta';
const KOLOM_V2 = ['Waktu isian', 'ID isian', 'Kode satker', 'Nama satker', 'Wilayah', 'ID baris', 'Dokumen', 'Uraian', 'Nilai',
  'Catatan penelaah', 'Status', 'Penjelasan', 'Email pengisi', 'Posisi data', 'Diterima Sheet'];
const STATUS_BOLEH = [
  'Sudah diperbaiki',
  'Akan diperbaiki',
  'Tidak perlu koreksi',
  'Lainnya'
];
const BATAS_PER_SATKER = 40;      // kiriman per satker per jam
const PANJANG_MAKS = { penjelasan: 3000, nama: 100, teks: 300 };

function doGet() {
  return jawab({ ok: true, pesan: 'Penerima isian Telaah Akun aktif.' });
}

function doPost(e) {
  let d;
  try {
    d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return jawab({ ok: false, pesan: 'Format kiriman tidak dikenali.' });
  }

  if (d.versi === 2) return terimaV2(d);
  const prop = PropertiesService.getScriptProperties();
  if (String(prop.getProperty('TERIMA_LAMA') || 'ya').toLowerCase() === 'tidak') {
    return jawab({ ok: false, pesan: 'Isian sekarang lewat portal Aklapedia. Silakan masuk dengan akun @kemenkeu.go.id.' });
  }

  // Jebakan bot: kolom tersembunyi ini harus kosong.
  if (d.situs) return jawab({ ok: true });

  const kode = teks(d.kode_satker, 6);
  const nip = teks(d.nip, 18).replace(/\s/g, '');
  const hp = teks(d.hp, 20).replace(/[^\d+]/g, '');
  const nama = teks(d.nama, PANJANG_MAKS.nama);
  const status = teks(d.status, 40);
  const penjelasan = teks(d.penjelasan, PANJANG_MAKS.penjelasan);

  if (!/^\d{6}$/.test(kode)) return jawab({ ok: false, pesan: 'Kode satker harus 6 angka.' });
  if (!/^\d{18}$/.test(nip)) return jawab({ ok: false, pesan: 'NIP harus 18 angka.' });
  if (nama.length < 3) return jawab({ ok: false, pesan: 'Nama pengisi wajib diisi.' });
  if (STATUS_BOLEH.indexOf(status) < 0) return jawab({ ok: false, pesan: 'Pilih status tindak lanjut.' });
  if (penjelasan.length < 10) return jawab({ ok: false, pesan: 'Penjelasan terlalu singkat.' });

  const cache = CacheService.getScriptCache();
  const kunci = 'n_' + kode;
  const n = Number(cache.get(kunci) || 0);
  if (n >= BATAS_PER_SATKER) return jawab({ ok: false, pesan: 'Terlalu banyak kiriman dari satker ini. Coba lagi dalam satu jam.' });

  const kunciTulis = LockService.getScriptLock();
  try {
    kunciTulis.waitLock(20000);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(NAMA_TAB) || ss.insertSheet(NAMA_TAB);
    const nilai = Number(d.nilai);
    sh.appendRow([
      new Date(),
      "'" + kode,
      aman(teks(d.nama_satker, PANJANG_MAKS.teks)),
      aman(teks(d.wilayah, PANJANG_MAKS.teks)),
      aman(teks(d.id_baris, 20)),
      aman(teks(d.akun, 60)),
      aman(teks(d.uraian, PANJANG_MAKS.teks)),
      isFinite(nilai) && String(d.nilai).trim() !== '' ? nilai : '',
      aman(teks(d.catatan, PANJANG_MAKS.teks)),
      status,
      aman(penjelasan),
      aman(nama),
      "'" + nip,
      hp ? "'" + hp : '',
      aman(teks(d.posisi_data, 60)),
      ''
    ]);
  } catch (err) {
    return jawab({ ok: false, pesan: 'Server sedang sibuk. Coba kirim lagi.' });
  } finally {
    try { kunciTulis.releaseLock(); } catch (err) { /* tidak apa-apa */ }
  }

  cache.put(kunci, String(n + 1), 3600);
  return jawab({ ok: true, pesan: 'Penjelasan tersimpan.' });
}

/* Jalur versi 2: hanya dari Edge Function dengan token. Validasi diulang di sini walau sudah di basis data. */
function terimaV2(d) {
  const token = PropertiesService.getScriptProperties().getProperty('AKLAP_TOKEN') || '';
  if (token.length < 32 || !samaPersis(String(d.token || ''), token)) return jawab({ ok: false, pesan: 'Tidak diizinkan.' });
  const id = Number(d.id);
  const kode = teks(d.kode_satker, 6);
  const status = teks(d.status, 40);
  const penjelasan = teks(d.penjelasan, PANJANG_MAKS.penjelasan);
  const email = teks(d.email, 120).toLowerCase();
  if (!(id > 0) || !/^\d{6}$/.test(kode) || STATUS_BOLEH.indexOf(status) < 0 || penjelasan.length < 10 || !/@(kemenkeu|pajak)\.go\.id$/.test(email)) {
    return jawab({ ok: false, pesan: 'Isian tidak lengkap.' });
  }
  const kunciTulis = LockService.getScriptLock();
  try {
    kunciTulis.waitLock(20000);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(NAMA_TAB_V2);
    if (!sh) { sh = ss.insertSheet(NAMA_TAB_V2); sh.appendRow(KOLOM_V2); sh.setFrozenRows(1); }
    // Kiriman ulang dengan ID isian yang sama tidak ditulis dua kali.
    if (sh.getLastRow() > 1 && sh.getRange(2, 2, sh.getLastRow() - 1, 1).createTextFinder(String(id)).matchEntireCell(true).findNext()) {
      return jawab({ ok: true, pesan: 'Sudah ada.' });
    }
    const nilai = Number(d.nilai);
    sh.appendRow([
      waktuWib(d.waktu), id, "'" + kode,
      aman(teks(d.nama_satker, PANJANG_MAKS.teks)), aman(teks(d.wilayah, PANJANG_MAKS.teks)),
      aman(teks(d.id_baris, 20)), aman(teks(d.dokumen, 120)), aman(teks(d.uraian, PANJANG_MAKS.teks)),
      d.nilai !== null && d.nilai !== '' && isFinite(nilai) ? nilai : '',
      aman(teks(d.catatan, PANJANG_MAKS.teks)), status, aman(penjelasan), aman(email), aman(teks(d.posisi_data, 20)), Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd HH:mm:ss') + ' WIB'
    ]);
  } catch (err) {
    return jawab({ ok: false, pesan: 'Server sedang sibuk. Coba kirim lagi.' });
  } finally {
    try { kunciTulis.releaseLock(); } catch (err) { /* tidak apa-apa */ }
  }
  return jawab({ ok: true, pesan: 'Penjelasan tersimpan.' });
}

/* Waktu isian dari Supabase (UTC, ISO) ditulis dalam WIB. Nilai yang tidak terbaca ditulis apa adanya. */
function waktuWib(v) {
  const t = new Date(String(v || ''));
  if (isNaN(t.getTime())) return aman(teks(v, 40));
  return Utilities.formatDate(t, ZONA, 'yyyy-MM-dd HH:mm:ss') + ' WIB';
}

function samaPersis(a, b) {
  let beda = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) beda |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return beda === 0;
}

function teks(v, maks) {
  return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, maks);
}

// Cegah isian dibaca sebagai rumus oleh Google Sheets.
function aman(s) {
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function jawab(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
