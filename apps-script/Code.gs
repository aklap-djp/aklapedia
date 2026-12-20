/**
 * Penerima isian penjelasan Telaah Akun MyIntress dari situs
 * aklap-djp.github.io/telaah-myintress ke Google Sheet ini (tab "Isian").
 *
 * Cara pasang (sekali saja):
 * 1. Buka Google Sheet "Penjelasan Telaah Akun MyIntress - Isian Satker".
 * 2. Menu Ekstensi > Apps Script. Hapus isi Code.gs, tempel seluruh file ini, simpan.
 * 3. Klik Terapkan (Deploy) > Deployment baru > pilih jenis "Aplikasi web".
 *    - Jalankan sebagai: Saya
 *    - Yang memiliki akses: Siapa saja
 * 4. Klik Terapkan, izinkan akses, lalu salin URL aplikasi web (berakhiran /exec).
 *
 * Kalau kode ini diubah, buat versi baru lewat Terapkan > Kelola deployment > Edit,
 * supaya URL /exec tetap sama.
 */

const NAMA_TAB = 'Isian';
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
