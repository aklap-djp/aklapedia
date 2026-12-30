{
  /* Periodisasi mengikuti "Periodisasi" di To_Do_List_2026-12-22.xlsx (MyIntress). Pengecualian: Belum Catat SP2D Koreksi
     ditetapkan Bulanan, karena koreksi hanya bisa dicatat pada periode yang bersangkutan (di MyIntress: Tahunan).
     TDK, Telaah Akun, dan Jurnal Manual tidak ada di daftar itu, jadi tetap. Pemetaan nama: docs/METODE-HITUNG.md. */
  const JENIS = [
    ['Aset Belum Detil', 'Bulanan'], ['Aset Belum Valprove', 'Bulanan'], ['TKI-TMI Ast', 'Bulanan'],
    ['Persediaan Belum Detil', 'Bulanan'], ['Persediaan Belum Approve', 'Bulanan'], ['TDK', 'Bulanan'],
    ['Belum Catat SP2D Koreksi', 'Bulanan'], ['TK-TM Ast', 'Triwulanan'], ['Kode Akun vs BMN', 'Lainnya'],
    ['Kode Akun vs Persediaan', 'Lainnya'], ['Saldo Tidak Normal', 'Lainnya'], ['Pagu Minus', 'Lainnya'],
    ['TGR Belum Settlement', 'Lainnya'], ['UYBDT', 'Tahunan'], ['Telaah Akun', 'Tahunan'], ['Jurnal Manual', 'Tahunan']
  ];
  /* IV-006: katalog dinamis. Urutan 16 jenis bawaan dipertahankan; jenis baru ditambahkan dengan frekuensi dari katalog. */
  if (window.AK_KATALOG && window.AK_JENIS_AKTIF) {
    const aktif = window.AK_JENIS_AKTIF(), frek = new Map(window.AK_KATALOG.map((x) => [x.nama, x.frekuensi]));
    const daftar = aktif.map((n) => [n, frek.get(n) || (JENIS.find(([j]) => j === n) || [, 'Lainnya'])[1]]);
    JENIS.splice(0, JENIS.length, ...daftar);
  }
  window.miJenis = JENIS;
  window.miArti = {
    'Aset Belum Detil': 'Aset Belum Detil: belanja modal sudah dibayar (sudah SP2D), tetapi rincian barangnya belum dicatat di modul aset SAKTI.',
    'Persediaan Belum Detil': 'Persediaan Belum Detil: belanja persediaan sudah dibayar (sudah SP2D), tetapi rincian barangnya belum dicatat di modul persediaan SAKTI.',
    'Persediaan Belum Approve': 'Persediaan Belum Approve: transaksi persediaan, misalnya pembelian, sudah direkam tetapi belum di-approve di SAKTI.',
    'Belum Catat SP2D Koreksi': 'Belum Catat SP2D Koreksi: ada SPM koreksi yang SP2D koreksinya belum dicatat di SAKTI.',
    'Kode Akun vs BMN': 'Kode Akun vs BMN: kode akun belanja tidak cocok dengan kode barang BMN yang dicatat. Konfirmasi atau perbaiki salah satunya.',
    'Kode Akun vs Persediaan': 'Kode Akun vs Persediaan: kode akun belanja tidak cocok dengan kode barang persediaan yang dicatat. Konfirmasi atau perbaiki salah satunya.',
    'Saldo Tidak Normal': 'Saldo Tidak Normal: saldo akun berada di sisi yang berlawanan dengan saldo normalnya, misalnya akun bersaldo normal debit tetapi bersaldo kredit.',
    'Pagu Minus': 'Pagu Minus: realisasi belanja sudah melebihi pagu setelah revisi, sehingga sisa pagunya minus.',
    'Telaah Akun': 'Telaah Akun: akun yang realisasinya perlu dijelaskan oleh satker. Kolom Tindak Lanjut berisi catatan penelaah.',
    'Jurnal Manual': 'Jurnal Manual: SP2D koreksi yang perlu dibuatkan jurnal manual oleh satker supaya buku besar akun awal dan akun koreksi sesuai.',
    'Aset Belum Valprove': 'Aset Belum Valprove (validasi dan approve): transaksi aset sudah direkam, tetapi belum divalidasi dan di-approve di SAKTI.',
    'TDK': 'TDK (Transaksi Dalam Konfirmasi) adalah transaksi yang kebenaran atau kodenya masih perlu dikonfirmasi dalam rekonsiliasi. Perbaiki datanya di SAKTI. Jika tidak bisa diperbaiki, ajukan Permintaan Persetujuan Rekonsiliasi ke KPPN.',
    'TK-TM Ast': 'TK-TM Ast (Transfer Keluar - Transfer Masuk aset): BMN sudah dicatat transfer keluar oleh satker pengirim, tetapi satker penerima belum mencatat transfer masuknya.',
    'TKI-TMI Ast': 'TKI-TMI Ast: sama seperti TK-TM Ast, tetapi transfernya antar UAKPB di dalam satu satker. Transfer keluar sudah dicatat, transfer masuknya belum.',
    'TGR Belum Settlement': 'TGR (Tuntutan Ganti Rugi) Belum Settlement: setoran TGR sudah masuk dan punya NTPN, tetapi belum dipasangkan dengan piutang TGR-nya di SAKTI, jadi saldonya masih sebesar setoran.',
    'UYBDT': 'UYBDT: saldo per bulan yang masih tersisa dan perlu ditelusuri asalnya, misalnya BaST yang tidak jadi dilanjutkan.'
  };
  window.miTingkat = (w) => w === 'Kantor Pusat DJP' ? 'Kantor Pusat' : 'Kanwil';
  const jenisSatker = (n) => /^KPP /.test(n) ? 'KPP' : /^Kanwil /.test(n) ? 'Kanwil' : n === 'Kantor Pusat DJP' ? 'Kantor Pusat' : 'UPT';
  const cocok = (x, nama) => {
    const q = String(dash.params().saring || '').trim().toLowerCase();
    return !q || [x.dokumen, x.uraian, x.jenis, x.tindakan, nama].some((v) => v != null && String(v).toLowerCase().includes(q));
  };

  dash.calc('ringkas', {
    title: 'Ringkasan',
    description: 'Total Outstanding Issue, jumlah satker yang punya Outstanding Issue, dan satker yang rekonnya belum selesai, untuk wilayah yang dipilih.',
    inputs: ['rekap'],
    fn: (rekap) => {
      const w = dash.params().wilayah;
      const rows = w ? rekap.filter((r) => dash.diWil(r.wilayah)) : rekap;
      return [{
        total: d3.sum(rows, (r) => Number(r.total)),
        satker_ada: rows.filter((r) => Number(r.total) > 0).length,
        satker_jml: rows.length,
        belum_rekon: rows.filter((r) => r.kelompok_status === 'Rekon belum selesai').length
      }];
    }
  });

  dash.calc('jenis', {
    title: 'Outstanding Issue per jenis',
    description: 'Jumlah Outstanding Issue tiap jenis telaah untuk wilayah yang dipilih, dari yang terbanyak.',
    inputs: ['rekap'],
    fn: (rekap) => {
      const w = dash.params().wilayah;
      const rows = w ? rekap.filter((r) => dash.diWil(r.wilayah)) : rekap;
      return window.miJenis
        .map(([jenis, frekuensi]) => ({ jenis, frekuensi, jumlah: d3.sum(rows, (r) => Number(r[jenis])) }))
        .sort((a, b) => b.jumlah - a.jumlah);
    }
  });

  dash.calc('wilayah', {
    title: 'Outstanding Issue per wilayah',
    description: 'Jumlah Outstanding Issue dan jumlah satker tiap Kanwil atau unit pusat, dari yang terbanyak.',
    inputs: ['rekap'],
    fn: (rekap) => d3.rollups(rekap, (v) => ({ jumlah: d3.sum(v, (r) => Number(r.total)), satker: v.length }), (r) => r.wilayah)
      .map(([wilayah, x]) => ({ wilayah, tingkat: wilayah === 'Unit Pelaksana Teknis' ? 'UPT' : window.miTingkat(wilayah), jumlah: x.jumlah, satker: x.satker }))
      .sort((a, b) => b.jumlah - a.jumlah)
  });

  dash.calc('satker', {
    title: '15 satker teratas',
    description: 'Tanpa saringan wilayah: lima belas satker dengan Outstanding Issue terbanyak. Jika satu wilayah dipilih: semua satker di wilayah itu yang punya Outstanding Issue, dengan jenis Outstanding Issue terbanyak di tiap satker.',
    inputs: ['rekap'],
    fn: (rekap) => {
      const w = dash.params().wilayah;
      const rows = w ? rekap.filter((r) => dash.diWil(r.wilayah)) : rekap;
      return rows.filter((r) => Number(r.total) > 0)
        .sort((a, b) => Number(b.total) - Number(a.total))
        .slice(0, w ? rows.length : 15)
        .map((r) => {
          const top = window.miJenis.map(([j]) => [j, Number(r[j])]).sort((a, b) => b[1] - a[1])[0];
          return { kode_satker: r.kode_satker, nama_satker: r.nama_satker, wilayah: r.wilayah, kelompok_status: r.kelompok_status, jenis_utama: top[0], total: Number(r.total) };
        });
    }
  });

  dash.calc('satker-pilih', {
    title: 'Satker yang dipilih',
    description: 'Baris Rekap untuk satker yang dicari.',
    inputs: ['rekap'],
    fn: (rekap) => rekap.filter((r) => r.kode_satker === (dash.params().satker || null))
      .map((r) => ({ kode_satker: r.kode_satker, nama_satker: r.nama_satker, wilayah: r.wilayah, status_rekon: r.status_rekon, total: Number(r.total), jenis_satker: jenisSatker(r.nama_satker) }))
  });

  dash.calc('satker-jenis', {
    title: 'Outstanding Issue satker per jenis',
    description: 'Untuk satker yang dicari: jumlah tiap jenis di Rekap dan jumlah baris rinciannya di sheet jenis itu.',
    inputs: ['rekap', 'rincian'],
    fn: (rekap, rincian) => {
      const k = dash.params().satker || null;
      const r = rekap.find((x) => x.kode_satker === k);
      if (!r) return [];
      const baris = d3.rollup(rincian.filter((x) => x.kode_satker === k), (v) => v.length, (x) => x.jenis);
      return window.miJenis
        .map(([jenis, frekuensi]) => ({ jenis, frekuensi, jumlah: Number(r[jenis]), baris: baris.get(jenis) || 0 }))
        .filter((x) => x.jumlah > 0 || x.baris > 0)
        .sort((a, b) => b.jumlah - a.jumlah);
    }
  });

  /* Sama dengan satker-jenis, ditambah periode dan status kelengkapan rincian. */
  dash.calc('satker-mutu', {
    inputs: ['satker-jenis', 'rincian'],
    fn: (sj, rincian) => {
      const k = dash.params().satker, milik = rincian.filter((x) => x.kode_satker === k);
      return sj.map((x) => ({ ...x, ...(() => { const p = window.AK.mutu.periode(x.jenis, milik.filter((r) => r.jenis === x.jenis)); return { periode: p.rentang, periode_telaah: p.telaah }; })(), status_rincian: window.AK.mutu.status(x.jenis, x.jumlah, x.baris) }));
    }
  });

  dash.calc('jenis-mutu', {
    inputs: ['rekap', 'rincian'],
    fn: (rekap, rincian) => {
      const p = dash.params(), j = (window.miJenis.find(([x]) => x === p.jenis) || []);
      if (!j[0]) return [];
      const rk = rekap.filter((r) => dash.diWil(r.wilayah)), kode = new Set(rk.map((r) => r.kode_satker));
      const milik = rincian.filter((x) => x.jenis === j[0] && kode.has(x.kode_satker)), jumlah = d3.sum(rk, (r) => Number(r[j[0]]));
      const per = d3.rollup(milik, (v) => v.length, (x) => x.kode_satker), banding = !window.AK.mutu.BEDA[j[0]];
      const tanpa = banding ? rk.filter((r) => Number(r[j[0]]) > 0 && !per.get(r.kode_satker)).length : 0;
      const sebagian = banding ? rk.filter((r) => { const b = per.get(r.kode_satker) || 0; return b > 0 && b < Number(r[j[0]]); }).length : 0;
      return [{ jenis: j[0], frekuensi: j[1], jumlah, baris: milik.length, tanpa, sebagian, periode: window.AK.mutu.periode(j[0], milik), status: window.AK.mutu.status(j[0], jumlah, milik.length) }];
    }
  });

  dash.calc('satker-rincian', {
    title: 'Rincian satker',
    description: 'Baris rincian dari sheet tiap jenis untuk satker yang dicari, urut per jenis. Jika satu jenis dipilih, hanya jenis itu.',
    inputs: ['rincian'],
    fn: (rincian) => {
      const k = dash.params().satker || null;
      const urut = new Map(window.miJenis.map(([j], i) => [j, i]));
      const j = dash.params().jenis || null, tl = window.AK.saringTL(dash.params().tl);
      return rincian.filter((x) => x.kode_satker === k && (!j || x.jenis === j) && cocok(x) && tl(x))
        .sort((a, b) => (urut.get(a.jenis) - urut.get(b.jenis)) || (Number(a.id.slice(1)) - Number(b.id.slice(1))));
    }
  });

  dash.calc('jenis-satker', {
    title: 'Satker per jenis yang dipilih',
    description: 'Satker yang punya Outstanding Issue pada jenis yang diklik, sesuai wilayah yang dipilih, dari yang terbanyak. Jumlah dari sheet Rekap.',
    inputs: ['rekap'],
    fn: (rekap) => {
      const p = dash.params();
      const j = p.jenis || null;
      if (!j) return [];
      return rekap.filter((r) => dash.diWil(r.wilayah) && Number(r[j]) > 0)
        .map((r) => ({ kode_satker: r.kode_satker, nama_satker: r.nama_satker, wilayah: r.wilayah, jumlah: Number(r[j]) }))
        .sort((a, b) => b.jumlah - a.jumlah);
    }
  });

  dash.calc('jenis-rincian', {
    title: 'Rincian jenis yang dipilih',
    description: 'Baris rincian dari sheet jenis yang diklik, sesuai wilayah yang dipilih, dengan nama satkernya.',
    inputs: ['rekap', 'rincian'],
    fn: (rekap, rincian) => {
      const p = dash.params();
      const j = p.jenis || null;
      if (!j) return [];
      const satker = new Map(rekap.map((r) => [r.kode_satker, r]));
      return rincian.filter((x) => x.jenis === j && satker.has(x.kode_satker) && dash.diWil(satker.get(x.kode_satker).wilayah))
        .map((x) => ({ id: x.id, kode_satker: x.kode_satker, nama_satker: satker.get(x.kode_satker).nama_satker, dokumen: x.dokumen, tanggal: x.tanggal, uraian: x.uraian, nilai: x.nilai, tindakan: x.tindakan }))
        .filter((x) => cocok(x, x.nama_satker));
    }
  });
}
