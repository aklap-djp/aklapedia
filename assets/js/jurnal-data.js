/* Materi Aklap Journal versi 2.1 (Batch IV: merge journal.json per transaksi, IV-040 baris 491429): jurnal manual per akun dan penelusuran. Sumber: Aklap_Journal_Claude_v2.md, tanpa perubahan isi.
   Satu `baris` = satu pasangan buku akrual dengan nilai debit dan kredit yang sama. Nama akun hanya ditulis di `kamus_akun`. */
window.AK_JURNAL = {
 "versi": "2.1",
 "judul": "Aklap Journal",
 "catatan": "Draf untuk reviu Aklap. Verifikasi bukti, periode, akun aktif, jurnal otomatis, menu penyesuaian khusus dan otorisasi sebelum merekam. Gunakan hanya nilai yang belum tercatat.",
 "catatan_manual": "Seluruh pasangan dalam tab ini menggunakan buku akrual. Pilih baris yang sesuai dengan kondisi transaksi. Setiap pasangan memakai nilai debit dan kredit yang sama.",
 "catatan_penelusuran": "Periksa transaksi asal dulu. Bagian ini tidak memuat perintah untuk merekam jurnal.",
 "catatan_rujukan": "Contoh laporan menggambarkan penerapan pada objek dan waktu tertentu. Periksa ketentuan serta kode akun yang sesuai untuk periode satker.",
 "jurnal": [
  {
   "akun": "114112",
   "baris": [
    {
     "transaksi": "Penyesuaian BDDM sewa gedung",
     "jenis": "Penyesuaian",
     "debit": "114112",
     "kredit": "522141",
     "dasar": "Nilai manfaat tersisa menurut kontrak dikurangi BDDM yang sudah dibukukan untuk kontrak itu.",
     "syarat": "Sewa sudah dibayar dan dibebankan penuh ke 522141. Sebagian masa manfaat jatuh setelah tanggal laporan. Gunakan arah ini hanya untuk kekurangan BDDM. Ikuti dasar alokasi kontrak dan cek menu penyesuaian khusus.",
     "bukti": "Kontrak dan adendum, BAST, bukti pembayaran, kertas kerja masa manfaat, jurnal dan buku besar.",
     "rujukan": [
      "KAP",
      "SAI",
      "SEWAL",
      "RES"
     ]
    },
    {
     "transaksi": "Jurnal balik BDDM sewa gedung",
     "jenis": "Pembalikan",
     "debit": "522141",
     "kredit": "114112",
     "dasar": "Nilai penyesuaian yang masih perlu dibalik untuk kontrak yang sama.",
     "syarat": "Penyesuaian normal periode sebelumnya perlu dibalik pada awal periode berikutnya. Periksa pembalikan sistem. Pisahkan koreksi periode lalu dengan lawan ekuitas. Hitung kembali sisa manfaat pada tanggal laporan berikutnya.",
     "bukti": "Kontrak dan adendum, BAST, bukti pembayaran, kertas kerja masa manfaat, jurnal dan buku besar.",
     "rujukan": [
      "KAP",
      "SAI",
      "SEWAL",
      "RES"
     ]
    }
   ]
  },
  {
   "akun": "212112",
   "baris": [
    {
     "transaksi": "Akrual listrik",
     "jenis": "Penyesuaian",
     "debit": "522111",
     "kredit": "212112",
     "dasar": "Nilai pemakaian listrik sampai tanggal laporan yang belum diakui.",
     "syarat": "Jasa sudah diterima sampai tanggal laporan, belum dibayar dan belum diakui. Keluarkan bagian yang sudah tercatat dari BAST, resume tagihan atau jurnal lain. Cek menu penyesuaian khusus.",
     "bukti": "Tagihan per periode, daftar kewajiban, catatan jurnal sumber, memo dan bukti pembayaran berikutnya.",
     "rujukan": [
      "SAI",
      "UTIL",
      "RES"
     ]
    },
    {
     "transaksi": "Jurnal balik listrik",
     "jenis": "Pembalikan",
     "debit": "212112",
     "kredit": "522111",
     "dasar": "Nilai penyesuaian listrik yang masih perlu dibalik untuk tagihan yang sama.",
     "syarat": "Penyesuaian listrik periode sebelumnya perlu dibalik pada awal periode berikutnya. Cek pembalikan sistem lebih dahulu. Pembalikan tidak menunjukkan status pelunasan.",
     "bukti": "Tagihan per periode, daftar kewajiban, catatan jurnal sumber, memo dan bukti pembayaran berikutnya.",
     "rujukan": [
      "SAI",
      "UTIL",
      "RES"
     ]
    },
    {
     "transaksi": "Akrual telepon",
     "jenis": "Penyesuaian",
     "debit": "522112",
     "kredit": "212112",
     "dasar": "Nilai pemakaian telepon sampai tanggal laporan yang belum diakui.",
     "syarat": "Jasa sudah diterima sampai tanggal laporan, belum dibayar dan belum diakui. Keluarkan bagian yang sudah tercatat dari BAST, resume tagihan atau jurnal lain. Cek menu penyesuaian khusus.",
     "bukti": "Tagihan per periode, daftar kewajiban, catatan jurnal sumber, memo dan bukti pembayaran berikutnya.",
     "rujukan": [
      "SAI",
      "UTIL",
      "RES"
     ]
    },
    {
     "transaksi": "Jurnal balik telepon",
     "jenis": "Pembalikan",
     "debit": "212112",
     "kredit": "522112",
     "dasar": "Nilai penyesuaian telepon yang masih perlu dibalik untuk tagihan yang sama.",
     "syarat": "Penyesuaian telepon periode sebelumnya perlu dibalik pada awal periode berikutnya. Cek pembalikan sistem lebih dahulu. Pembalikan tidak menunjukkan status pelunasan.",
     "bukti": "Tagihan per periode, daftar kewajiban, catatan jurnal sumber, memo dan bukti pembayaran berikutnya.",
     "rujukan": [
      "SAI",
      "UTIL",
      "RES"
     ]
    },
    {
     "transaksi": "Akrual air",
     "jenis": "Penyesuaian",
     "debit": "522113",
     "kredit": "212112",
     "dasar": "Nilai pemakaian air sampai tanggal laporan yang belum diakui.",
     "syarat": "Jasa sudah diterima sampai tanggal laporan, belum dibayar dan belum diakui. Keluarkan bagian yang sudah tercatat dari BAST, resume tagihan atau jurnal lain. Cek menu penyesuaian khusus.",
     "bukti": "Tagihan per periode, daftar kewajiban, catatan jurnal sumber, memo dan bukti pembayaran berikutnya.",
     "rujukan": [
      "SAI",
      "UTIL",
      "RES"
     ]
    },
    {
     "transaksi": "Jurnal balik air",
     "jenis": "Pembalikan",
     "debit": "212112",
     "kredit": "522113",
     "dasar": "Nilai penyesuaian air yang masih perlu dibalik untuk tagihan yang sama.",
     "syarat": "Penyesuaian air periode sebelumnya perlu dibalik pada awal periode berikutnya. Cek pembalikan sistem lebih dahulu. Pembalikan tidak menunjukkan status pelunasan.",
     "bukti": "Tagihan per periode, daftar kewajiban, catatan jurnal sumber, memo dan bukti pembayaran berikutnya.",
     "rujukan": [
      "SAI",
      "UTIL",
      "RES"
     ]
    },
    {
     "transaksi": "Koreksi kelebihan jurnal balik air",
     "jenis": "Koreksi bersyarat",
     "debit": "522113",
     "kredit": "212112",
     "dasar": "Kelebihan debit untuk tagihan yang sama dikurangi koreksi yang sudah tercatat.",
     "syarat": "Debit pembalikan tagihan air melebihi nilai yang seharusnya. Kesalahan periode berjalan masih tersisa. Hanya jika jurnal asal belum diperbaiki dan selisih masih positif. Jangan mengompensasi tagihan lain.",
     "bukti": "Saldo awal per tagihan, memo balik, bukti pembetulan terdahulu, jurnal pembentuk dan saldo akhir per objek.",
     "rujukan": [
      "SAI",
      "KAP",
      "UTIL"
     ]
    }
   ]
  },
  {
   "akun": "219211",
   "baris": [
    {
     "transaksi": "Penangguhan pendapatan sewa rumah dinas",
     "jenis": "Penyesuaian",
     "debit": "425151",
     "kredit": "219211",
     "dasar": "Bagian pendapatan yang belum menjadi hak dan belum ditangguhkan pada tanggal laporan.",
     "syarat": "Potongan sewa sudah diakui sebagai pendapatan 425151, tetapi hak atas sewa belum timbul. Pastikan objek dan akun penerimaan sesuai. Cek periode hunian dan penyesuaian sebelumnya.",
     "bukti": "SPM gaji atau bukti penerimaan, perjanjian atau penetapan sewa, masa hunian, rincian buku kas dan akrual.",
     "rujukan": [
      "SEWA",
      "SAI"
     ]
    },
    {
     "transaksi": "Pengakuan pendapatan sewa rumah dinas",
     "jenis": "Pengakuan",
     "debit": "219211",
     "kredit": "425151",
     "dasar": "Bagian saldo 219211 yang sudah menjadi hak dan belum diakui sebagai pendapatan.",
     "syarat": "Hak atas sewa yang sebelumnya ditangguhkan dengan akun 425151 sudah timbul. Cek pelepasan kewajiban dan jurnal balik yang sudah tercatat untuk objek serta periode yang sama.",
     "bukti": "SPM gaji atau bukti penerimaan, perjanjian atau penetapan sewa, masa hunian, rincian buku kas dan akrual.",
     "rujukan": [
      "SEWA",
      "SAI"
     ]
    }
   ]
  },
  {
   "akun": "491429",
   "baris": [
    {
     "transaksi": "Eliminasi Pendapatan dan Beban Semu atas Perolehan Aset dari Belanja Barang",
     "jenis": "Eliminasi bersyarat",
     "debit": "491429",
     "kredit": "52XXXX",
     "dasar": "Sisa pasangan semu terverifikasi per transaksi setelah koreksi dan eliminasi sebelumnya.",
     "syarat": "Telusuri belanja asal dan BMN. Pastikan nilai aset sudah tercatat satu kali. Cocokkan kredit 491429 dan debit beban pada pekerjaan yang sama. Gunakan kode beban sebenarnya. Pisahkan transaksi sah, KDP, pemeliharaan biasa, pasangan 391116 dan perolehan non-DIPA.",
     "bukti": "Dokumen belanja, register aset, buku besar pasangan dan bukti koreksi atau eliminasi.",
     "rujukan": [
      "KAPITAL",
      "BMN"
     ]
    }
   ]
  },
  {
   "akun": "573112",
   "baris": [
    {
     "transaksi": "Reklasifikasi beban bantuan sosial ke beban persediaan konsumsi",
     "jenis": "Reklasifikasi",
     "debit": "593111",
     "kredit": "573112",
     "dasar": "Sisa beban konsumsi yang salah klasifikasi dan belum dikoreksi.",
     "syarat": "Pastikan transaksi terkait pemakaian persediaan konsumsi. Periksa saldo debit dan koreksi terdahulu.",
     "bukti": "Rincian pemakaian, buku besar dan bukti jurnal.",
     "rujukan": [
      "GLP"
     ]
    }
   ]
  },
  {
   "akun": "593114",
   "baris": [
    {
     "transaksi": "Reklasifikasi ke beban persediaan konsumsi",
     "jenis": "Reklasifikasi",
     "debit": "593111",
     "kredit": "593114",
     "dasar": "Sisa debit yang terbukti salah klasifikasi setelah koreksi otomatis dan manual.",
     "syarat": "Barang sudah dipakai dan terbukti termasuk barang konsumsi. Beban masih salah tercatat di 593114. Stok tersisa ditelusuri di Modul Persediaan. Hentikan jika saldo sumber kredit atau klasifikasi semula benar. Pasangan ini merupakan ilustrasi. Konfirmasi objek dan akun sebelum digunakan.",
     "bukti": "Bukti pemakaian, klasifikasi barang dan pemetaan akun, buku besar, memo bila ada.",
     "rujukan": [
      "GLP",
      "BB",
      "TDL"
     ]
    }
   ]
  },
  {
   "akun": "593121",
   "baris": [
    {
     "transaksi": "Reklasifikasi ke beban persediaan konsumsi",
     "jenis": "Reklasifikasi",
     "debit": "593111",
     "kredit": "593121",
     "dasar": "Sisa debit yang terbukti salah klasifikasi setelah koreksi otomatis dan manual.",
     "syarat": "Barang sudah dipakai dan terbukti termasuk barang konsumsi. Beban masih salah tercatat di 593121. Stok tersisa ditelusuri di Modul Persediaan. Hentikan jika saldo sumber kredit atau klasifikasi semula benar. Pasangan ini merupakan ilustrasi. Konfirmasi objek dan akun sebelum digunakan.",
     "bukti": "Bukti pemakaian, klasifikasi barang dan pemetaan akun, buku besar, memo bila ada.",
     "rujukan": [
      "GLP",
      "BB",
      "TDL"
     ]
    }
   ]
  },
  {
   "akun": "593128",
   "baris": [
    {
     "transaksi": "Reklasifikasi ke beban persediaan konsumsi",
     "jenis": "Reklasifikasi",
     "debit": "593111",
     "kredit": "593128",
     "dasar": "Sisa debit yang terbukti salah klasifikasi setelah koreksi otomatis dan manual.",
     "syarat": "Barang sudah dipakai dan terbukti termasuk barang konsumsi. Beban masih salah tercatat di 593128. Stok tersisa ditelusuri di Modul Persediaan. Hentikan jika saldo sumber kredit atau klasifikasi semula benar. Pasangan ini merupakan ilustrasi. Konfirmasi objek dan akun sebelum digunakan.",
     "bukti": "Bukti pemakaian, klasifikasi barang dan pemetaan akun, buku besar, memo bila ada.",
     "rujukan": [
      "GLP",
      "BB",
      "TDL"
     ]
    }
   ]
  },
  {
   "akun": "593131",
   "baris": [
    {
     "transaksi": "Reklasifikasi ke beban persediaan konsumsi",
     "jenis": "Reklasifikasi",
     "debit": "593111",
     "kredit": "593131",
     "dasar": "Sisa debit yang terbukti salah klasifikasi setelah koreksi otomatis dan manual.",
     "syarat": "Barang sudah dipakai dan terbukti termasuk barang konsumsi. Beban masih salah tercatat di 593131. Stok tersisa ditelusuri di Modul Persediaan. Hentikan jika saldo sumber kredit atau klasifikasi semula benar.",
     "bukti": "Kartu pemakaian, rincian barang, jurnal otomatis, memo dan buku besar dua akun.",
     "rujukan": [
      "BB",
      "GLP",
      "TDL"
     ]
    }
   ]
  },
  {
   "akun": "593141",
   "baris": [
    {
     "transaksi": "Reklasifikasi ke beban persediaan konsumsi",
     "jenis": "Reklasifikasi",
     "debit": "593111",
     "kredit": "593141",
     "dasar": "Sisa debit yang terbukti salah klasifikasi setelah koreksi otomatis dan manual.",
     "syarat": "Barang sudah dipakai dan terbukti termasuk barang konsumsi. Beban masih salah tercatat di 593141. Stok tersisa ditelusuri di Modul Persediaan. Hentikan jika saldo sumber kredit atau klasifikasi semula benar. Pasangan ini merupakan ilustrasi. Konfirmasi objek dan akun sebelum digunakan.",
     "bukti": "Bukti pemakaian, klasifikasi barang dan pemetaan akun, buku besar, memo bila ada.",
     "rujukan": [
      "GLP",
      "BB",
      "TDL"
     ]
    }
   ]
  },
  {
   "akun": "593311",
   "baris": [
    {
     "transaksi": "Koreksi ke beban keperluan perkantoran",
     "jenis": "Koreksi bersyarat",
     "debit": "521111",
     "kredit": "593311",
     "dasar": "Bagian debit 593311 yang terbukti merupakan beban 521111 dan belum dikoreksi.",
     "syarat": "Pendetailan persediaan tahun berjalan sudah dibetulkan. Beban 521111 belum terbentuk dan masih ada debit 593311 terkait. Jangan gunakan untuk selisih opname yang sah, koreksi tahun lalu, atau transaksi yang membentuk 391113.",
     "bukti": "BA koreksi, rincian kuantitas dan nilai, transaksi perolehan, buku besar sebelum dan sesudah.",
     "rujukan": [
      "BMN",
      "AKR",
      "GLP"
     ]
    }
   ]
  },
  {
   "akun": "595112",
   "baris": [
    {
     "transaksi": "Reklasifikasi beban peralatan dan mesin ekstrakomptabel",
     "jenis": "Reklasifikasi",
     "debit": "521252",
     "kredit": "595112",
     "dasar": "Sisa debit 595112 terkait yang belum masuk ke 521252.",
     "syarat": "Klasifikasi ekstrakomptabel sudah benar. Sesudah pemeriksaan dokumen dan jurnal BMN, masih ada beban yang perlu dipindah ke 521252. Cek SPM, SP2D, nilai per unit dan pencatatan BMN. Jurnal akrual tidak mengubah akun belanja pada SPM.",
     "bukti": "SPM/SP2D, rincian per unit, register BMN, bukti koreksi, memo dan perbandingan LRA–LO.",
     "rujukan": [
      "AKR",
      "BMN"
     ]
    }
   ]
  }
 ],
 "penelusuran": [
  {
   "akun": [
    "117131",
    "117111"
   ],
   "judul": "Reklasifikasi stok bahan baku",
   "tindakan": "Cek kode dan sisa barang per lapisan di Modul Persediaan. Cocokkan reklasifikasi keluar dan masuk. Pisahkan stok yang masih ada dari beban barang yang sudah dipakai.",
   "bukti": "Kartu barang, rincian per lapisan, dasar reklasifikasi, transaksi keluar dan masuk, Neraca Percobaan Akrual.",
   "rujukan": [
    "TDL",
    "BMN"
   ]
  },
  {
   "akun": [
    "593131",
    "593111"
   ],
   "judul": "Saldo kredit beban bahan baku",
   "tindakan": "Telusuri pemakaian, reklasifikasi dan pembalikan sampai ditemukan pengurang beban yang berlebih. Jangan tambah kredit 593131.",
   "bukti": "Buku besar, referensi pemakaian, dua jurnal yang diduga ganda dan bukti koreksi.",
   "rujukan": [
    "TDL",
    "GLP"
   ]
  },
  {
   "akun": [
    "212112"
   ],
   "judul": "Rekonsiliasi mutasi GLP dan saldo akhir",
   "tindakan": "Padankan saldo awal, mutasi debit dan kredit seluruh sumber serta saldo akhir per tagihan. Neto jurnal manual dan saldo akhir merupakan dua ukuran berbeda.",
   "bukti": "Saldo awal, daftar jurnal GLP, Buku Besar Akrual lengkap, kontrak atau tagihan dan status pembayaran.",
   "rujukan": [
    "SAI",
    "UTIL"
   ]
  },
  {
   "akun": [
    "219211",
    "425131"
   ],
   "judul": "Koreksi salah arah jurnal balik sewa tanah",
   "tindakan": "Cek pembatalan entri salah dan pembalikan yang semestinya secara terpisah. Hitung ulang saldo setelah setiap tindakan. Pastikan objek sewa tanah dan 425131 sesuai. Hindari koreksi ganda jika sistem sudah membatalkan atau membalik jurnal.",
   "bukti": "Memo awal, referensi entri salah, bukti pembatalan, periode sewa dan buku besar sesudah pemrosesan.",
   "rujukan": [
    "SAI",
    "SEWA",
    "GLP"
   ]
  },
  {
   "akun": [
    "219211"
   ],
   "judul": "Saldo tersisa setelah jurnal balik",
   "tindakan": "Pisahkan saldo kontrak lama dan penerimaan baru per objek serta masa hak. Saldo akhir dapat berasal dari kontrak lain.",
   "bukti": "Rincian kontrak, saldo awal, bukti pembalikan dan jadwal pengakuan hak setiap periode.",
   "rujukan": [
    "SAI",
    "SEWA"
   ]
  },
  {
   "akun": [
    "391116"
   ],
   "judul": "Reklasifikasi rumah dinas menjadi mess",
   "tindakan": "Cocokkan perubahan klasifikasi, nilai sebelum dan sesudah serta jurnal per NUP. Konfirmasi mutasi aset sebelum memutuskan koreksi.",
   "bukti": "Persetujuan atau BA, kartu BMN, NUP lama dan baru, daftar penyusutan, jurnal serta buku besar.",
   "rujukan": [
    "BMN",
    "AKR",
    "TDL"
   ]
  },
  {
   "akun": [
    "596111",
    "425129"
   ],
   "judul": "Pelepasan aset dan pendapatan lelang",
   "tindakan": "Periksa nilai buku aset yang dilepas dan objek setoran lelang secara terpisah. Nilai buku dan hasil lelang tidak harus sama.",
   "bukti": "Kartu BMN, persetujuan dan dokumen pelepasan, risalah lelang, BPN dan rincian akun penerimaan.",
   "rujukan": [
    "KAP",
    "BMN",
    "PNBP"
   ]
  },
  {
   "akun": [
    "114211",
    "115212",
    "313121",
    "425991"
   ],
   "judul": "Potongan persekot melalui gaji",
   "tindakan": "Telusuri resume tagihan, SP2D dan sisa uang muka per pegawai. Jurnal otomatis hanya untuk ditelusuri. Pisahkan buku kas dan akrual. Jangan rekam ulang.",
   "bukti": "Register persekot, SPM beserta potongan, SP2D dan buku besar kas serta akrual.",
   "rujukan": [
    "SAI",
    "AKR"
   ],
   "jejak": {
    "label": "Jurnal otomatis · hanya untuk dibaca",
    "baris": [
     {
      "tahap": "Resume tagihan",
      "buku": "Akrual",
      "debit": "115212",
      "kredit": "114211"
     },
     {
      "tahap": "SP2D",
      "buku": "Akrual",
      "debit": "313121",
      "kredit": "115212"
     },
     {
      "tahap": "SP2D",
      "buku": "Kas",
      "debit": "313121",
      "kredit": "425991"
     }
    ]
   }
  },
  {
   "akun": [
    "114211",
    "425991"
   ],
   "judul": "Penyelesaian persekot melalui billing",
   "tindakan": "Cocokkan BPN, NTPN, pemilik saldo dan jurnal akrual dengan register persekot. Jika saldo belum turun, konfirmasi ke KPPN atau Aklap. Jangan ulangi setoran.",
   "bukti": "BPN, bukti setoran yang sudah dibukukan, kartu angsuran, jurnal kas dan akrual serta hasil konfirmasi.",
   "rujukan": [
    "SAI",
    "AKR",
    "PNBP"
   ]
  },
  {
   "akun": [
    "425917",
    "425999"
   ],
   "judul": "Koreksi akun setoran PNBP",
   "tindakan": "Verifikasi objek dan akun tujuan. Ajukan koreksi dokumen penerimaan ke KPPN sesuai prosedur. Kode yang ditampilkan hanya untuk pencarian. Tujuan koreksi mengikuti substansi setoran.",
   "bukti": "BPN/NTPN, dasar klasifikasi, permohonan koreksi, rincian perbaikan, bukti hasil dan laporan sesudahnya.",
   "rujukan": [
    "PNBP",
    "TDL"
   ]
  },
  {
   "akun": [],
   "judul": "Pemeriksaan jurnal ganda",
   "tindakan": "Kelompokkan tiap jurnal menurut identitas dokumen, periode dan pasangan akun. Dua baris bernilai sama dapat merupakan sisi debit dan kredit satu jurnal.",
   "bukti": "Daftar JM, dokumen tiap transaksi, memo dan otorisasi, riwayat koreksi dan buku besar setelah posting.",
   "rujukan": [
    "GLP",
    "SAI"
   ]
  },
  {
   "akun": [],
   "judul": "Rekonsiliasi transaksi resiprokal",
   "tindakan": "Cocokkan pihak, periode, NTPN atau SP2D dan penandaan transaksi. Nilai selisih belum tentu sama dengan nilai jurnal yang diperlukan.",
   "bukti": "Daftar pembanding per dokumen, bukti transaksi dan setoran, hasil konfirmasi mitra, status penandaan terbaru.",
   "rujukan": [
    "RES",
    "SAI"
   ]
  }
 ],
 "kamus_akun": {
  "114112": "Belanja Barang Dibayar di Muka",
  "114211": "Uang Muka Belanja Pegawai",
  "115212": "Piutang Lainnya",
  "212112": "Belanja Barang yang Masih Harus Dibayar",
  "219211": "Pendapatan Sewa Diterima di Muka",
  "313121": "Diterima dari Entitas Lain",
  "425151": "Pendapatan Penggunaan Sarana dan Prasarana Sesuai dengan Tusi",
  "425991": "Penerimaan Kembali Persekot/Uang Muka Gaji",
  "491429": "Pendapatan Perolehan Aset Lainnya",
  "521111": "Beban Keperluan Perkantoran",
  "521252": "Beban Peralatan dan Mesin Ekstrakomptabel",
  "522111": "Beban Langganan Listrik",
  "522112": "Beban Langganan Telepon",
  "522113": "Beban Langganan Air",
  "522141": "Beban Sewa",
  "523111": "Beban Pemeliharaan Gedung dan Bangunan",
  "593111": "Beban Persediaan Konsumsi",
  "593114": "Beban Persediaan Suku Cadang",
  "593121": "Beban Persediaan Pita Cukai, Meterai dan Leges",
  "593128": "Beban Barang Persediaan Lainnya untuk Dijual/Diserahkan kepada Masyarakat",
  "593131": "Beban Persediaan Bahan Baku",
  "593141": "Beban Persediaan untuk Tujuan Strategis/Berjaga-jaga",
  "593311": "Beban Penyesuaian Nilai Persediaan",
  "595112": "Beban Aset Ekstrakomptabel Peralatan dan Mesin",
  "52XXXX": "Beban sesuai kode belanja asal"
 },
 "sumber": {
  "KAP": {
   "judul": "PMK 100 Tahun 2025 • Kebijakan Akuntansi Pemerintah Pusat. Lihat khususnya lampiran hlm. 48 untuk BDDM dan koreksi lintas tahun.",
   "url": "https://jdih.kemenkeu.go.id/dok/pmk-100-tahun-2025"
  },
  "SAI": {
   "judul": "PMK 232/PMK.05/2022 • Sistem Akuntansi dan Pelaporan Keuangan Instansi. Lihat lampiran hlm. 125–133 tentang penyesuaian, pembalikan dan persekot.",
   "url": "https://jdih.kemenkeu.go.id/dok/232-pmk-05-2022"
  },
  "GLP": {
   "judul": "DJPb • Panduan Teknis 28/2020, hlm. 49–51. Contoh alur Jurnal Manual. Nama menu dapat berubah.",
   "url": "https://djpb.kemenkeu.go.id/portal/images/file_artikel/file_pdf/panduan_teknis_pa_app/panduanteknis_paapp28_2020.pdf#page=55"
  },
  "BMN": {
   "judul": "DJPb • Panduan Teknis 35/2023, terutama penentuan kapitalisasi dan koreksi akun belanja serta kode barang.",
   "url": "https://djpb.kemenkeu.go.id/portal/images/panduan_teknis/Pelaksanaan_Anggaran_dan_Akuntansi_Pemerintah_Pusat/Panduan_Teknis_35_Tahun_2023.pdf#page=12"
  },
  "RES": {
   "judul": "DJPb • Panduan Teknis 40/2025, bagian penandaan transaksi resiprokal melalui Jurnal Penyesuaian Khusus.",
   "url": "https://www.djpb.kemenkeu.go.id/portal/images/panduan_teknis/Pelaksanaan_Anggaran_dan_Akuntansi_Pemerintah_Pusat/panduan_teknis_40_2025.pdf#page=22"
  },
  "TDL": {
   "judul": "KPPN Ternate • To Do List. Lihat reklasifikasi keluar tanpa pasangan masuk dan saldo tidak normal.",
   "url": "https://djpb.kemenkeu.go.id/kppn/ternate/id/layanan/pelaporan-keuangan/to-do-list.html"
  },
  "AKR": {
   "judul": "Kanwil DJPb Riau • Memahami Saldo Akun Akrual yang Memerlukan Perhatian Khusus, antara lain bagian 1, 2, 3, 9 dan 14.",
   "url": "https://djpb.kemenkeu.go.id/kanwil/riau/id/tanya-jawab-akuntansi/3007-memahami-saldo-akun-akrual-yang-memerlukan-perhatian-khusus.html"
  },
  "SEWA": {
   "judul": "Kanwil DJPb Sumatera Barat • Pembukuan Akrual Akun 425151 pada SPM Gaji dan kaitannya dengan 219211.",
   "url": "https://djpb.kemenkeu.go.id/kanwil/sumbar/id/berita/artikel/3200-pembukuan-akrual-akun-425151-pada-spm-gaji%2C-mengapa-harus-ada-akun-219211.html"
  },
  "PNBP": {
   "judul": "KPPN Pati • SIPENA, contoh kelengkapan koreksi setoran penerimaan. Kanal layanan mengikuti KPPN mitra.",
   "url": "https://djpb.kemenkeu.go.id/kppn/pati/id/inovasi/sipena.html"
  },
  "UTIL": {
   "judul": "BPPK • Lampiran LK 2023, contoh memo penyesuaian tagihan listrik, telepon dan air, hlm. PDF 227.",
   "url": "https://bppk.kemenkeu.go.id/res/filestream/files/portal-bppk-media/content/page/document/LAPKEU_BPPK_2023_lampiran.pdf#page=227"
  },
  "BB": {
   "judul": "BPMP Sumatera Utara • Lampiran LK 2023, contoh koreksi antar beban 593131 ke 593111, hlm. PDF 278.",
   "url": "https://bpmpprovsumut.kemendikdasmen.go.id/wp-content/uploads/2024/10/LK-BPMP-Prov-Sumut-2TA-2023-lengkap_compressed.pdf#page=278"
  },
  "KAPITAL": {
   "judul": "BPK RI • LK 2024, contoh memo eliminasi beban terkait kapitalisasi, hlm. PDF 867.",
   "url": "https://riau.bpk.go.id/wp-content/uploads/2025/08/Laporan-Keuangan-2024.pdf#page=867"
  },
  "SEWAL": {
   "judul": "KPKNL Samarinda • Lampiran LK 2024, contoh pembalikan sewa 114112 dan 522141, hlm. PDF 55.",
   "url": "https://www.djkn.kemenkeu.go.id/unit_kerja/openpdf/5799/Laporan-Keuangan-KPKNL-Samarinda-Tahun-2024.html#page=55"
  }
 }
};
