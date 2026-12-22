"""Uji regresi Aklapedia terhadap versi dasar (sebelum rebranding).

Pakai:  pip install playwright openpyxl && playwright install chromium
        python tests/uji_aklapedia.py [--dasar f597b40] [--foto folder]
Semua permintaan ke luar 127.0.0.1 diblokir. Endpoint isian selalu diganti tiruan, tidak pernah ada kiriman ke Sheet asli.
"""
import argparse, functools, http.server, io, json, os, re, subprocess, tempfile, threading, zipfile
from playwright.sync_api import sync_playwright
from openpyxl import load_workbook

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument('--dasar', default='f597b40'); ap.add_argument('--foto')
A = ap.parse_args()
hasil = []
def cek(id_, nama, ok, bukti=''):
    hasil.append((id_, bool(ok))); print(f"{'PASS' if ok else 'FAIL'}  {id_:4} {nama}" + (f'  [{bukti}]' if bukti != '' else ''), flush=True)

def layani(folder):
    H = functools.partial(type('H', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None}), directory=folder)
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=s.serve_forever, daemon=True).start()
    return f'http://127.0.0.1:{s.server_port}/telaah-myintress/'

tmp = tempfile.mkdtemp(); lama = os.path.join(tmp, 'lama', 'telaah-myintress'); os.makedirs(lama)
zipfile.ZipFile(io.BytesIO(subprocess.check_output(['git', '-C', REPO, 'archive', '--format=zip', A.dasar]))).extractall(lama)
os.makedirs(os.path.join(tmp, 'baru')); os.symlink(REPO, os.path.join(tmp, 'baru', 'telaah-myintress'))
U0, U = layani(os.path.join(tmp, 'lama')), layani(os.path.join(tmp, 'baru'))

SNAP = '''async () => { const tunggu = () => new Promise(r => setTimeout(r, 4)), o = {};
  for (const w of [null, ...new Set(MI_DATA.rekap.map(r => r.wilayah))]) { dash.setParams({wilayah: w}); await tunggu();
    o[w || ''] = ['ringkas', 'jenis', 'satker'].map(n => dash.data(n).data); }
  dash.setParams({wilayah: null}); await tunggu(); o.wilayah = dash.data('wilayah').data;
  for (const r of MI_DATA.rekap) { dash.setParams({satker: r.kode_satker}); await tunggu(); o['s' + r.kode_satker] = [dash.data('satker-jenis').data, dash.data('satker-rincian').data.map(x => x.id)]; }
  dash.setParams({satker: null}); return JSON.stringify(o); }'''
BUKU = '''() => { const b = document.getElementById('buku-isi'); return JSON.stringify([b.innerHTML, [...b.querySelectorAll('[id]')].map(e => e.id)]); }'''
KONTRAS = '''() => { const L = c => { const f = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126*f[0] + .7152*f[1] + .0722*f[2]; };
  const P = s => { const m = s.match(/[\\d.]+/g).map(Number); return m.length < 4 ? [...m, 1] : m; }; const out = {};
  const w = document.createTreeWalker(document.querySelector('.mi-app'), NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const e = w.currentNode.parentElement; if (!w.currentNode.nodeValue.trim() || !e.checkVisibility({visibilityProperty: true}) || e.closest('svg,.ak-sr,option,.bk,noscript,button:disabled,.ak-lompat')) continue;
    let b = e, bg = null; while (b) { const c = P(getComputedStyle(b).backgroundColor); if (getComputedStyle(b).backgroundImage.includes('gradient')) { bg = b.matches('.reg-kepala') ? [163,42,94] : b.matches('.mi-side,.mi-profil-total') ? [53,52,109] : b.matches('.mi-app') ? (b.matches('.mi-gelap') ? [48,32,57] : [223,230,250]) : null; if (bg) break; } if (c[3] === 1) { bg = c; break; } b = b.parentElement; }
    if (!bg) continue; const s = getComputedStyle(e), f = P(s.color), a = L(f.slice(0,3).map((v,i) => v*f[3] + bg[i]*(1-f[3]))), z = L(bg.slice(0,3)), r = (Math.max(a,z)+.05)/(Math.min(a,z)+.05);
    const px = parseFloat(s.fontSize), min = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5;
    if (r < min) out[(e.className || e.tagName) + ''] = r.toFixed(2); } return out; }'''

with sync_playwright() as p:
    br = p.chromium.launch()
    galat, luar = [], []
    def buka(url, w=1440, h=900, isian=None, izin=False, gerak=None, init=None):
        c = br.new_context(viewport={'width': w, 'height': h}, accept_downloads=True, reduced_motion=gerak); g = c.new_page()
        def rute(r):
            q = r.request
            if q.url.startswith('http://127.0.0.1') or q.url.startswith(('data:', 'blob:')): return r.continue_()
            if 'script.google.com' in q.url and isian: return isian(r)
            luar.append(q.url.split('?')[0][:60]); return r.abort()
        c.route('**/*', rute)
        if not izin:
            g.on('console', lambda m: galat.append(m.text) if m.type == 'error' else None); g.on('pageerror', lambda e: galat.append(str(e)))
            g.on('response', lambda r: galat.append(f'{r.status} {r.url}') if r.status >= 400 else None)
        if init: g.add_init_script(init)
        g.goto(url); g.wait_for_timeout(250); return g
    hal = lambda g: g.evaluate("[...document.querySelectorAll('[data-seksi]')].filter(e => !e.hidden).map(e => e.id).join()")
    unduh = lambda g, sel: (lambda d: (d.value.suggested_filename, d.value.path()))(_unduh(g, sel))
    def _unduh(g, sel):
        with g.expect_download() as d: g.click(sel)
        return d
    def buku_kerja(path): return [(s.title, [[(c.value, c.data_type) for c in r] for r in s.iter_rows()]) for s in load_workbook(open(path, 'rb')).worksheets]

    g0 = buka(U0, izin=True); g = buka(U)
    MENU = ['Aklap Monitor', 'Aklap Library', 'Aklap Journal', 'Aklap Care', 'Aklap Update']
    cek('A01', 'lima menu, urutan benar', g.locator('.ak-menu-label').all_inner_texts() == MENU)
    cek('A01', 'halaman awal Monitor', hal(g) == 'beranda' and g.locator('.ak-menu[aria-current]').inner_text().strip() == MENU[0])
    buka_ok = []
    for i in range(5): g.locator('.ak-menu').nth(i).click(); g.wait_for_timeout(40); buka_ok.append(hal(g))
    cek('A01', 'semua menu terbuka', buka_ok == ['beranda', 'hal-buku', 'hal-journal', 'hal-care', 'hal-update'], ','.join(buka_ok))

    g.goto(U); g.wait_for_timeout(200)
    r = g.evaluate("(() => { const i = document.querySelector('.ak-logo-penuh'), b = i.getBoundingClientRect(); return [b.width / b.height, i.naturalWidth / i.naturalHeight]; })()")
    cek('A02', 'logo tidak distorsi', abs(r[0] - r[1]) < .02, r)
    cek('A02', 'strip pink menu aktif', g.evaluate("getComputedStyle(document.querySelector('.ak-menu[aria-current]'), '::before').backgroundColor") == 'rgb(232, 61, 115)')
    g.click('.mi-burger'); g.wait_for_timeout(250)
    w1 = g.locator('.mi-side').bounding_box()['width']; g.reload(); g.wait_for_timeout(200)
    cek('A02', 'ciut ke rail dan tersimpan', w1 == 76 and g.locator('.mi-side').bounding_box()['width'] == 76 and g.get_attribute('.mi-burger', 'aria-expanded') == 'false')
    cek('A02', 'label rail tetap terbaca pembaca layar', g.get_by_role('link', name='Aklap Library').count() == 1)
    g.click('.mi-burger')

    S0, S = json.loads(g0.evaluate(SNAP)), json.loads(g.evaluate(SNAP))
    d0, d = g0.evaluate('JSON.stringify(MI_DATA)'), g.evaluate('JSON.stringify(MI_DATA)')
    cek('A10', 'dataset identik', d0 == d, f'{len(d)} karakter')
    cek('A05', 'KPI, jenis, satker sama untuk semua wilayah + seluruh satker', S0 == S, f'{len(S)} keadaan')
    g.goto(U); g.reload(); g.wait_for_timeout(200)
    kpi = lambda: [int(x.replace('.', '')) for x in g.locator('.ak-kpi-n').all_inner_texts()]
    beda = []
    for w in ['Kantor Pusat DJP', 'Unit Pelaksana Teknis', 'Kanwil DJP Aceh', '']:
        g.select_option('#mi-wilayah', w); g.wait_for_timeout(40); q = S0[w][0][0]
        if kpi() != [q['total'], q['satker_ada'], q['belum_rekon']]: beda.append(w)
    cek('A05', 'angka kartu mengikuti saringan wilayah', not beda, kpi())
    cek('A05', 'pilihan wilayah lengkap', g.locator('#mi-wilayah option').count() == 37)
    src = open(os.path.join(REPO, 'index.html'), encoding='utf-8').read()
    cek('A04', 'pil Data contoh tersembunyi, tanggal dari MI_META', g.locator('.ak-contoh').is_hidden() and '7 Desember 2026' not in re.sub(r'window\.MI_DATA = .*', '', src).split('id="hal-buku"')[0])
    pil = g.locator('#per-jenis .ak-pil').all_inner_texts()
    cek('A06', 'pil frekuensi', pil == ['Semua (16)', 'Bulanan (7)', 'Triwulanan (1)', 'Tahunan (8)'], pil)
    ok = []
    for i, f in enumerate([None, 'Bulanan', 'Triwulanan', 'Tahunan']):
        g.locator('#per-jenis .ak-pil').nth(i).click(); g.wait_for_timeout(40)
        harap = [x['jumlah'] for x in S0[''][1] if not f or x['frekuensi'] == f][:6 if not f else 99]
        ok.append([int(re.sub(r'\D', '', x)) for x in g.locator('.ak-rank-n').all_inner_texts()] == harap)
    cek('A06', 'isi tiap frekuensi', all(ok), ok)
    g.click('#ak-semua-jenis'); g.wait_for_timeout(50)
    cek('A07', 'Lihat semua jenis membuka 16 jenis', hal(g) == 'hal-jenis' and g.locator('#jenis-pilih .mi-tile').count() == 16)
    g.select_option('#mi-wilayah-jenis', 'Kanwil DJP Aceh'); g.wait_for_timeout(50)
    n = [int(x.replace('.', '')) for x in g.locator('#jenis-pilih .mi-tile-n').all_inner_texts()]
    cek('A07', 'jenis bernilai nol tetap tampil', len(n) == 16 and 0 in n and n == sorted(n, reverse=True))
    g.locator('#jenis-pilih .mi-tile').first.click(); g.wait_for_timeout(50)
    cek('A07', 'rincian jenis terbuka', g.locator('#rincian-jenis').is_visible())

    g.goto(U + '#hal=hal-satker'); g.reload(); g.wait_for_timeout(150)
    def cari(x): g.fill('#mi-cari-satker', x); g.press('#mi-cari-satker', 'Enter'); g.wait_for_timeout(80)
    cari('zzzz'); a = g.locator('#satker-kosong .mi-pesan-tidak').is_visible()
    cari('garut'); b = g.locator('#satker-detail h1').inner_text()
    cek('A08', 'tidak cocok ada pesan; nama tunggal langsung terbuka', a and 'Garut' in b, b)
    g.goto(U + '#hal=hal-satker'); g.reload(); g.wait_for_timeout(150); cari('jawa barat')
    n = g.locator('#satker-kosong .ak-hasil-item').count(); g.locator('#satker-kosong .ak-hasil-item').first.click(); g.wait_for_timeout(60)
    cek('A08', 'beberapa hasil bisa dipilih', n > 1 and g.locator('#satker-detail').is_visible(), n)
    k = S0[''][2][0]['kode_satker']
    isi = "[...document.querySelectorAll('#satker-detail dd, #satker-detail .mi-profil-n, #satker-detail tbody td')].map(e => e.textContent)"
    for x, y in ((g0, U0), (g, U)): x.goto(y + f'#hal=hal-satker&satker={k}'); x.reload(); x.wait_for_timeout(250)
    cek('A08', 'profil, status, rincian satker = versi dasar', g0.evaluate(isi) == g.evaluate(isi), f'{len(g.evaluate(isi))} sel')
    (n0, f0), (n1, f1) = unduh(g0, '#mi-unduh-satker'), unduh(g, '#mi-unduh-satker')
    cek('A11', 'Excel satker = versi dasar (isi dan tipe)', n0 == n1 and buku_kerja(f0) == buku_kerja(f1), n1)
    ok = []
    for h in ('#hal=hal-jenis&jenis=Telaah+Akun', '#hal=hal-jenis&jenis=TDK&wilayah=Kanwil+DJP+Aceh', '#hal=hal-jenis&jenis=Aset+Belum+Detil&saring=gedung'):
        for x, y in ((g0, U0), (g, U)): x.goto(y + h); x.reload(); x.wait_for_timeout(200)
        (n0, f0), (n1, f1) = unduh(g0, '#mi-unduh-jenis'), unduh(g, '#mi-unduh-jenis'); ok.append(n0 == n1 and buku_kerja(f0) == buku_kerja(f1))
    cek('A12', 'Excel jenis = versi dasar (tanpa/dengan saringan)', all(ok), ok)

    lama_ = {'': 'beranda', '#beranda': 'beranda', '#hal-satker': 'hal-satker', '#hal=hal-jenis': 'hal-jenis', '#hal-wilayah': 'hal-wilayah', '#hal=hal-istilah': 'hal-istilah', '#hal-buku': 'hal-buku',
             f'#satker={k}': 'hal-satker', '#jenis=TDK': 'hal-jenis', '#bk-a10': 'hal-buku', '#hal=tidak-ada': 'beranda', '#hal=hal-insight': 'beranda', '#hal=hal-academy': 'beranda', '#hal=hal-calendar': 'beranda', '#%E0%A4%A': 'beranda', '#per-wilayah': 'hal-wilayah', '#satker=999999&hal=hal-satker': 'hal-satker', '#wilayah=Ngawur': 'beranda'}
    salah = {}
    for h, x in lama_.items():
        g.goto('about:blank'); g.goto(U + h); g.wait_for_timeout(120)
        if hal(g) != x: salah[h] = hal(g)
    cek('A09', f'{len(lama_)} tautan lama/rusak', not salah, salah)
    cek('A23', 'wilayah tak dikenal diabaikan', kpi()[0] == S0[''][0][0]['total'])
    g.goto('about:blank'); g.goto(U + '#satker=999999&hal=hal-satker'); g.wait_for_timeout(100)
    cek('A23', 'kode satker tak dikenal diberi pesan', g.locator('#satker-takada').is_visible())
    g.goto('about:blank'); g.goto(U + '#bk-a10'); g.wait_for_timeout(500); y = g.locator('#bk-a10').bounding_box()['y']
    cek('A09', 'jangkar buku tergulir', 80 < y < 260, round(y))
    g.goto('about:blank'); g.goto(U); g.wait_for_timeout(120); g.locator('.ak-rank').first.click(); g.wait_for_timeout(80); g.locator('#jenis-daftar-satker .ak-baris-btn').first.click(); g.wait_for_timeout(80)
    j = [hal(g)]
    for _ in 1, 2: g.go_back(); g.wait_for_timeout(120); j.append(hal(g))
    g.go_forward(); g.wait_for_timeout(120); j.append(hal(g)); g.reload(); g.wait_for_timeout(150); j.append(hal(g))
    cek('A09', 'kembali/maju/muat ulang', j == ['hal-satker', 'hal-jenis', 'beranda', 'hal-jenis', 'hal-jenis'], j)
    g.keyboard.press('Control+k'); a = g.evaluate('document.activeElement.id'); g.goto(U + '#hal=hal-journal'); g.wait_for_timeout(100); g.keyboard.press('Control+k'); g.wait_for_timeout(100)
    cek('A08', 'Ctrl+K dari Monitor dan modul lain', a == 'mi-cari-atas' and g.evaluate('document.activeElement.id').startswith('mi-cari-'))

    kirim = []
    def tiru(balas):
        def f(r): kirim.append(json.loads(r.request.post_data)); return r.abort() if balas is None else r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=balas)
        return f
    def isi_form(g, nip='199001012015011001', status='Sudah diperbaiki', teks='Penjelasan uji coba lokal'):
        g.locator('#rincian-jenis .mi-isi-btn, #rincian-satker .mi-isi-btn').first.click()
        if status: g.select_option('#mi-form-isi [name=status]', status)
        for n, v in (('penjelasan', teks), ('nama', 'Penguji Lokal'), ('nip', nip), ('hp', '')): g.fill(f'#mi-form-isi [name={n}]', v)
        g.click('#mi-isi-kirim'); g.wait_for_timeout(200); return g.inner_text('#mi-isi-pesan')
    TA = f"#hal=hal-satker&satker={g.evaluate('MI_DATA.rincian.find(x => x.jenis === `Telaah Akun`).kode_satker')}&jenis=Telaah+Akun"
    muatan = []
    for y, bl in ((U0, True), (U, False)):
        kirim.clear(); x = buka(y + TA, isian=tiru('{"ok":true}'), izin=True); m = isi_form(x); muatan.append(kirim[:])
        kunci = x.evaluate("Object.keys(localStorage).filter(k => k.startsWith('mi-isi')).sort()"); terkirim = x.locator('.mi-isi-btn.mi-terkirim').count(); muatan.append(kunci)
    cek('A13', 'isian valid: muatan sama dengan versi dasar', muatan[0] == muatan[2] and len(muatan[2]) == 1 and 'diterima' in m, sorted(muatan[2][0]))
    cek('A15', 'penyimpanan lokal tidak bertambah, tombol berubah', muatan[1] == muatan[3] and terkirim == 1, len(kunci))
    kirim.clear(); x = buka(U + TA, isian=tiru('{"ok":true}'), izin=True)
    ps = [isi_form(x, nip='123')]; x.click('#mi-isi-batal'); ps.append(isi_form(x, status='')); x.click('#mi-isi-batal'); ps.append(isi_form(x, teks='')); n = len(kirim)
    x = buka(U + TA, isian=tiru(None), izin=True); ps.append(isi_form(x)); a = x.locator('.mi-terkirim').count()
    x = buka(U + TA, isian=tiru('{"ok":false,"pesan":"Ditolak server"}'), izin=True); ps.append(isi_form(x)); a += x.locator('.mi-terkirim').count()
    cek('A14', 'isian salah/galat tidak diklaim terkirim', n == 0 and a == 0 and all(ps) and not any('diterima' in q for q in ps), ps)

    for x, y in ((g0, U0), (g, U)): x.goto('about:blank'); x.goto(y + '#hal=hal-buku'); x.wait_for_timeout(300)
    b0, b1 = g0.evaluate(BUKU), g.evaluate(BUKU); cek('A16', 'isi buku dan semua jangkar identik', b0 == b1, f'{len(json.loads(b1)[1])} id')
    g.fill('#buku-cari', 'TDK'); g.wait_for_timeout(500); a = g.inner_text('#buku-cari-info'); g.click('#buku-cari-next'); b = g.inner_text('#buku-cari-info'); g.click('#buku-cari-prev'); c = g.inner_text('#buku-cari-info'); n = g.locator('mark.bk-cari').count(); g.click('#buku-cari-hapus')
    cek('A16', 'pencarian buku', a.startswith('1 dari') and b.startswith('2 dari') and c == a and n > 1 and g.evaluate(BUKU) == b1, a)
    g.emulate_media(media='print'); v = [g.locator(s).is_visible() for s in ('.mi-side', '.mi-top', '.ak-subnav', '#buku-isi')]; pdf = len(g.pdf())
    cek('A16', 'cetak: kerangka hilang, buku tampil', v == [False, False, False, True] and pdf > 50000, f'{pdf // 1024} KB'); g.emulate_media(media='screen')
    cek('A17', 'tab Library', g.locator('.ak-sub').all_inner_texts() == ['Buku Troubleshooting', 'Panduan Istilah', 'Regulasi', 'Pedoman', 'Materi Sosialisasi'])
    g.click('.ak-sub >> text=Panduan Istilah'); g.fill('#mi-saring-istilah', 'tdk'); cek('A17', 'saring istilah', g.locator('#daftar-istilah > div:visible').count() >= 1 and g.locator('#daftar-istilah > div').count() == 16)
    ok = []
    for h in ('pedoman', 'materi', 'update'):
        g.goto(U + '#hal=hal-' + h); g.wait_for_timeout(60); ok.append(g.locator(f'#hal-{h} .ak-kosong').is_visible() and g.locator(f'#hal-{h} .ak-materi').count() == 0)
    cek('A19', 'tiga halaman kosong yang jujur', all(ok))
    g.goto('about:blank'); g.goto(U + '#hal=hal-care'); g.wait_for_timeout(60); nl = g.locator('.ak-lo-baris').count(); hs = []
    for q in ('garut', '119091', 'thohir', 'papua barat', 'kpddp jambi', 'zzz'): g.fill('#lo-cari', q); hs.append(g.locator('.ak-lo-baris').count())
    semua_ada = g.evaluate("MI_DATA.rekap.filter(r => !AK_LO.daftar.some(o => o.unit.some(u => (u.wilayah || u.nama) === r.wilayah || u.nama === r.nama_satker))).length")
    g.fill('#lo-cari', 'garut'); wa = g.get_attribute('.ak-lo-wa', 'href'); g.fill('#lo-cari', ''); g.click('#lo-tampilan >> text=Per narahubung')
    cek('A18', 'narahubung: 39 unit, 12 orang, cari satker/kode/nama', nl == 39 and hs == [1, 1, 5, 1, 1, 0] and g.locator('.ak-lo-kartu').count() == 12 and 'Garut' in wa, hs)
    cek('A18', 'setiap satker punya narahubung', semua_ada == 0)
    cek('A18', 'semua narahubung punya nomor yang sah dan tidak kembar', g.evaluate("(() => { const n = AK_LO.daftar.map(o => o.hp); return n.every(x => /^628\\d{8,11}$/.test(x)) && new Set(n).size === n.length; })()"))
    rj = g.evaluate("Object.values(AK_KONTEN).flatMap(k => k.rujukan || []).filter(r => !AK.semuaHal.includes(r.hal) || (r.bk && !document.getElementById(r.bk))).length"); cek('A24', 'semua rujukan menuju bagian yang ada', rj == 0)
    g.goto('about:blank'); g.goto(U + '#hal=hal-satker&satker=119091'); g.wait_for_timeout(80); g.click('.mi-fab-wrap .mi-tanya'); g.wait_for_timeout(80)
    cek('A18', 'tombol Hubungi narahubung membawa satker yang dibuka', hal(g) == 'hal-care' and g.locator('.ak-lo-baris').count() == 1 and 'Kantor Pusat DJP' in g.inner_text('#lo-isi') and g.get_attribute('.ak-lo-wa', 'href').startswith('https://wa.me/6285128028706?'))
    skrip = [open(os.path.join(REPO, 'assets/js', f), encoding='utf-8').read() for f in os.listdir(os.path.join(REPO, 'assets/js'))]
    cek('A18', 'nomor WhatsApp Bagian Keuangan tidak tersisa', not any('81779164914' in re.sub(r'[^0-9]', '', re.sub(r'window\.MI_DATA = .*', '', x)) for x in [src, *skrip]))
    x = buka(U + '#hal=hal-update', init="Object.defineProperty(window,'AK_KONTEN',{set(v){v['hal-update'].item=[{judul:'<b>Uji</b>',kategori:'Pengumuman',terbit:'2026-01-02',url:'javascript:alert(1)',status:'published'},{judul:'Draf',status:'draft'}];this._k=v},get(){return this._k}})")
    cek('A19', 'materi tampil bila diisi; draf dan tautan berbahaya tidak', x.locator('.ak-materi').count() == 1 and x.locator('a.ak-materi').count() == 0 and x.locator('.ak-materi b').count() == 0)

    J = lambda k='': (g.goto('about:blank'), g.goto(U + '#hal=hal-journal' + (f'&kasus={k}' if k else '')), g.wait_for_timeout(120))
    J(); ids = lambda: g.locator('.aj-kasus').evaluate_all("e => e.map(x => x.dataset.kasus)")
    n = ids(); h = {}
    for q in ('bahan baku', '212112', 'cicilan nyangkut', 'CICILAN NYANGKUT', 'zzzz'): g.fill('#aj-cari', q); h[q] = sorted(ids())
    kosong = g.locator('#aj .ak-kosong').is_visible() and g.locator('#aj .ak-kosong a[data-ke=hal-care]').is_visible(); g.click('#aj .ak-kosong button')
    cek('J01', '21 kasus unik dan pencarian', len(n) == len(set(n)) == 21 and {'AJ-01', 'AJ-02', 'AJ-04'} <= set(h['bahan baku']) and h['212112'] == ['AJ-06', 'AJ-07', 'AJ-19', 'AJ-21'] and h['cicilan nyangkut'] == h['CICILAN NYANGKUT'] == ['AJ-17'] and kosong and len(ids()) == 21, h)
    g.click('.aj-kategori .ak-pil >> nth=1'); a = len(ids()); g.select_option('#aj-jalur', 'GLP'); b = ids(); g.click('#aj-reset'); cek('J01', 'saring kategori + jalur, lalu hapus', a == 5 and b == ['AJ-02'] and len(ids()) == 21, b)
    JD = g.evaluate('AK_JURNAL'); beda, tak = [], []
    for k in JD['kasus']:
        J(k['id']); t = re.sub(r'\s+', ' ', g.inner_text('.aj-rinci'))
        beda += [(k['id'], x[:30]) for x in [k['judul'], k['jalur'], k['jawaban'], k['simulasi'], k['hasil'], k['perhatian'], k['bukti'], *k['langkah'], *[JD['sumber'][r]['judul'] for r in k['rujukan']]] if re.sub(r'\s+', ' ', x) not in t]
        if g.locator('.aj-rujukan a').evaluate_all('e => e.map(a => a.getAttribute("href"))') != [JD['sumber'][r]['url'] for r in k['rujukan']]: beda.append((k['id'], 'url'))
        if k['id'] == 'AJ-13': 
            if g.locator('.aj-tabel').count(): beda.append('AJ-13 tanpa prasyarat')
            for c in g.locator('.aj-syarat input').all(): c.check()
        if k['id'] == 'AJ-03':
            if g.locator('.aj-tabel').count(): beda.append('AJ-03 sebelum dipilih')
            for i, j in enumerate(k['jurnal']):
                g.click(f'.aj-blok .ak-pil >> nth={i}'); u = g.inner_text('.aj-tabel')
                if g.locator('.aj-tabel').count() != 1 or j['kredit'] not in u: beda.append('AJ-03')
            continue
        baris = g.locator('.aj-tabel tbody').evaluate_all("e => e.map(b => [b.querySelector('.aj-tahap').textContent, b.querySelector('.aj-buku').textContent, ...[...b.querySelectorAll('.aj-akun')].map(x => x.textContent), ...[...b.querySelectorAll('td.mi-num')].map(x => x.textContent)])")
        r = lambda j: 'Rp' + format(j['rupiah'], ',').replace(',', '.')
        if baris != [[j['tahap'], j['buku'], j['debit'] + ' ' + JD['nama_akun'][j['debit']], j['kredit'] + ' ' + JD['nama_akun'][j['kredit']], r(j), '—', '—', r(j)] for j in k['jurnal']]: beda.append((k['id'], 'tabel'))
        tak.append((k['id'], g.locator('.aj-tabel').count()))
    cek('J02', 'seluruh isi, rujukan, dan pasangan jurnal sama dengan JSON', not beda, beda)
    tak = dict(tak); cek('J02', 'tanggal/pembalikan/buku dipisah; kasus tanpa jurnal tanpa tabel', tak['AJ-06'] == 2 and tak['AJ-16'] == 2 and tak['AJ-09'] == 2 and all(tak[k['id']] == 0 for k in JD['kasus'] if not k['jurnal']), tak)
    J('AJ-16'); a = 'hanya untuk dibaca' in g.inner_text('.aj-kartu'); J('AJ-09'); a = a and 'bukan dua entri baru' in g.inner_text('.aj-kartu'); cek('J03', 'AJ-16 hanya dibaca, AJ-09 diberi peringatan, tidak ada tombol posting', a and g.locator('.aj-kartu button').evaluate_all("e => e.some(b => /posting|rekam|buat/i.test(b.textContent))") is False)
    def lat(k, *v, sama=True):
        J(k)
        for i, x in enumerate(v): g.locator('.aj-isian input:not([type=checkbox])').nth(i).fill(x)
        if not sama: g.locator('.aj-centang input').uncheck()
        return g.inner_text('.aj-keluaran')
    M_ = '1000000'; U_ = [
        (lat('AJ-02', '2000000', '600000'), 'Rp1.400.000'), (lat('AJ-02', '2000000', '2000000'), 'Tidak perlu tambahan jurnal'), (lat('AJ-02', '2000000', '2100000'), 'AJ-04'), (lat('AJ-02', '-1', '0'), 'negatif'), (lat('AJ-02', '', '0'), 'wajib'), (lat('AJ-02', '1,5', '0'), 'bulat'),
        (lat('AJ-07', '10000000', '4000000', '10000000', '0', '0'), 'Neto JM debit Rp6.000.000, saldo akhir kredit Rp4.000.000'), (lat('AJ-07', '0', '5', '5', '0', '0'), 'Neto JM nihil, saldo akhir nihil'),
        (lat('AJ-11', '120.000.000', '12', '3'), 'BDDM Rp90.000.000 dan beban Rp30.000.000'), (lat('AJ-11', '120000000', '12', '12'), 'BDDM Rp0'), (lat('AJ-11', '1', '0', '0'), 'lebih dari 0'), (lat('AJ-11', '1', '2', '3'), 'tidak boleh melebihi'), (lat('AJ-11', '100', '3', '1'), 'BDDM Rp67 dan beban Rp33'),
        (lat('AJ-21', M_, '1300000', '100000'), 'Rp200.000'), (lat('AJ-21', M_, '1300000', '100000', sama=False), 'Rp300.000'), (lat('AJ-21', M_, '900000', '0'), 'Telusuri kekurangan')]
    sisa = [x for x in U_ if x[1] not in x[0]]
    a = g.inner_text('.aj-tabel'); g.click('.aj-latihan >> text=Ulangi contoh'); cek('J04', f'{len(U_)} nilai uji latihan, termasuk batas', not sisa and 'Rp200.000' in g.inner_text('.aj-keluaran') and a == g.inner_text('.aj-tabel') and g.evaluate("Object.keys(localStorage).some(k => /aj|jurnal/i.test(k))") is False, sisa)
    J(); g.fill('#aj-cari', 'sewa'); a = ids(); g.click('.aj-kasus >> nth=1'); g.wait_for_timeout(100); b = (g.locator('.aj-rinci').count(), g.url.split('kasus=')[-1]); g.go_back(); g.wait_for_timeout(120); c = ids(); g.go_forward(); g.wait_for_timeout(120); g.click('#aj-kembali'); g.wait_for_timeout(100)
    cek('J05', 'kembali ke daftar: pencarian dan fokus tetap', b == (1, a[1]) and c == a == ids() and g.evaluate('document.activeElement.dataset.kasus') == a[1], b)
    g.click('.ak-menu >> text=Aklap Care'); g.wait_for_timeout(60); J('AJ-99'); cek('J05', 'kasus tak dikenal kembali ke daftar', g.locator('.aj-daftar').is_visible())
    x = buka(U + '#hal=hal-journal&kasus=AJ-11', 360, 780); cek('J05', '360 px: judul, debit, kredit, peringatan terbaca', all(x.locator(s).first.is_visible() for s in ('.aj-rinci h1', '.aj-debit td[data-l=Debit]', '.aj-kredit td[data-l=Kredit]', '.aj-perhatian')) and x.evaluate("[...document.querySelectorAll('.aj-kartu *')].every(e => e.getBoundingClientRect().right <= 361)"))

    # ---------- Regulasi
    G = lambda s='': (g.goto('about:blank'), g.goto(U + '#hal=hal-regulasi' + s), g.wait_for_timeout(150))
    G(); RD = g.evaluate('AK_REGULASI.entri'); jml = lambda: int(re.search(r'(\d+) dokumen', g.inner_text('#reg-panel .aj-info')).group(1))
    nom = lambda: g.locator('.reg-butir .reg-nomor').all_inner_texts()
    q = lambda x: (g.fill('#reg-cari', x), g.wait_for_timeout(30), nom())[2]
    tabn = [int(x) for x in g.locator('.reg-n').all_inner_texts()]; na = sum(r['kelompok'] == 'Arsip' for r in RD)
    cek('R01', '291 entri terbagi ke tab Regulasi dan Arsip', len(RD) == 291 and tabn == [291 - na, na, 0], tabn)
    h = {x: q(x)[:3] for x in ('PMK 62/2023', 'per-08/pb/2023', 'kebijakan akuntansi pemerintah', 'BDDM', 'resiprokal', 'to do list', 'materai zzz')}
    cek('R02', 'cari nomor, judul, kata kunci, masalah', h['PMK 62/2023'][0] == 'PMK 62 Tahun 2023' and h['per-08/pb/2023'][0] == 'PER-8/PB/2023' and 'PMK 100 Tahun 2025' in h['BDDM'] and 'PMK 100 Tahun 2025' in h['kebijakan akuntansi pemerintah'] and 'PER-8/PB/2023' in h['to do list'] and h['resiprokal'] and not h['materai zzz'], h)
    nol = [x for x in g.evaluate('AK_REGULASI.akses_cepat') if not q(x)]; cek('R02', 'semua tombol masalah umum ada hasilnya', not nol, nol)
    q('PMK 231/PMK.05/2022'); g.click('#reg-panel .mi-note .mi-lihat'); g.wait_for_timeout(40); cek('R02', 'hasil di arsip ditunjukkan', nom()[0] == 'PMK 231/PMK.05/2022', nom()[:2]); g.click('#reg-reset'); g.click('#reg-tab-regulasi')
    beda = []
    for f, s in (('topik', '#reg-topik'), ('kelompok', '#reg-kelompok')):
        for v in sorted({r[f] for r in RD if r['kelompok'] != 'Arsip'}): g.select_option(s, v); beda += [v] if jml() != sum(r[f] == v and r['kelompok'] != 'Arsip' for r in RD) else []
        g.select_option(s, '')
    g.select_option('#reg-topik', 'BMN dan persediaan'); g.select_option('#reg-kelompok', 'Cek naskah'); n = jml(); g.click('#reg-reset'); g.click('.reg-alat .ak-pil'); a = jml(); g.click('#reg-reset')
    cek('R03', 'saringan kategori, kelompok, gabungan, A.1', not beda and n == sum(r['topik'] == 'BMN dan persediaan' and r['kelompok'] == 'Cek naskah' for r in RD) and a == sum(bool(r['lk_djp_2025_A1']) and r['kelompok'] != 'Arsip' for r in RD), (n, a))
    ut = [r['nomor'] for r in sorted((r for r in RD if r['prioritas']), key=lambda r: r['prioritas'])]; g.click('.reg-utama .mi-lihat'); cek('R04', 'regulasi utama urut prioritas', g.locator('.reg-utama b').all_inner_texts() == ut and g.locator('.reg-utama li:visible').count() == 15)
    lihat = []
    for t in ('regulasi', 'arsip'):
        g.click('#reg-tab-' + t)
        while True:
            lihat += nom(); b = g.locator('[aria-label="Halaman berikutnya"]')
            if b.is_disabled(): break
            b.click()
    cek('R05', 'halaman menampilkan semua entri tepat sekali', sorted(lihat) == sorted(r['nomor'] for r in RD), len(lihat))
    X = json.loads(g.evaluate("""async () => { const o = {}; for (const r of AK_REGULASI.entri) { dash.setParams({ reg: r.id }); await new Promise(s => setTimeout(s, 3)); const e = document.querySelector('.reg-rinci');
      o[r.id] = [e.textContent, [...e.querySelectorAll('.reg-badge')].map(x => x.textContent), e.querySelector('.reg-sumber a')?.getAttribute('href'), [...e.querySelectorAll('.reg-grup .reg-relasi')].map(x => [x.textContent, x.dataset.reg || null])]; } dash.setParams({ reg: null }); return JSON.stringify(o); }"""))
    ada = {r['nomor']: r['id'] for r in RD}; beda = []; mati = hidup = 0
    for r in RD:
        t, bd, url_, rl = X[r['id']]; hrs = set()
        beda += [(r['nomor'], str(v)[:30]) for v in [r['nomor'], r['judul'], r['topik'], r['kelompok'], r['catatan'], r['mulai_menurut_jdih'], r['jenis_sumber'], r['url'], r['lk_djp_2025_A1'], *r['kata_kunci']] if v and str(v) not in t]
        if url_ != r['url']: beda.append((r['nomor'], 'url'))
        for a, l in (('dicabut oleh', 'Dicabut'), ('diganti', 'Diganti'), ('dicabut sebagian', 'Dicabut sebagian'), ('diubah oleh', 'Mengalami perubahan')):
            if any(x.startswith(a) for x in r['relasi']): hrs.add(l)
        if r['kelompok'] == 'Khusus periode': hrs.add(r['kelompok'])
        if r['kelompok'] == 'Cek naskah' or re.search('(cocokkan|konfirmasi) naskah', r['catatan'], re.I): hrs.add('Perlu verifikasi')
        if r['kelompok'] not in ('Arsip', 'Khusus periode', 'Cek naskah'): hrs.add(r['kelompok'])
        if set(bd) != hrs: beda.append((r['nomor'], bd))
        if len(rl) != len(r['relasi']): beda.append((r['nomor'], 'relasi'))
        for n, i in rl:
            hidup += bool(i); mati += not i
            if i != ada.get(n) or not any(x.endswith(' ' + n) for x in r['relasi']): beda.append((r['nomor'], n))
    cek('R06', 'semua field, badge, sumber, relasi = JSON', not beda, beda[:5] or f'{hidup} relasi bisa diklik, {mati} belum ada di database')
    G('&reg=pmk-62-tahun-2023'); g.click('.reg-grup a >> text=PMK 41 Tahun 2026'); g.wait_for_timeout(80); a = g.inner_text('.reg-rinci .reg-nomor'); g.go_back(); g.wait_for_timeout(120); b = g.inner_text('.reg-rinci .reg-nomor'); cek('R07', 'klik relasi dan tombol Kembali', (a, b) == ('PMK 41 Tahun 2026', 'PMK 62 Tahun 2023'), (a, b))
    G('&reg=pmk-29-pmk-06-2010'); a = g.locator('.reg-balik').count() + g.locator('.reg-grup a').count(); G(); g.click('.reg-favorit >> nth=1'); g.click('.reg-favorit >> nth=0'); g.reload(); g.wait_for_timeout(200); g.click('#reg-tab-favorit'); f = nom(); g.click('.reg-favorit >> nth=0'); f2 = nom()
    cek('R08', 'favorit tersimpan, tampil, dan bisa dihapus', len(f) == 2 and len(f2) == 1 and json.loads(g.evaluate("localStorage.getItem('ak-regulasi-favorit')")).__len__() == 1, f)
    g.evaluate("localStorage.removeItem('ak-regulasi-favorit')")
    x = buka(U + '#hal=hal-regulasi', init="Object.defineProperty(window,'AK_REGULASI',{set(v){v.entri.push({id:'uji-1',nomor:'UJI 1 Tahun 2099',judul:'Entri <b>uji</b>',topik:'Kategori baru',kelompok:'Rujukan',relasi:['mengubah PMK 100 Tahun 2025'],jenis_sumber:'Uji',url:'javascript:alert(1)'});this._r=v},get(){return this._r}})")
    x.fill('#reg-cari', 'uji 1 2099'); a = x.locator('.reg-butir').count() == 1 and x.locator('.reg-butir b').count() == 0 and x.locator('.reg-butir .reg-sumber a').count() == 0 and x.locator('#reg-topik option', has_text='Kategori baru').count() == 1 and x.locator('.reg-butir a.reg-relasi').count() == 1
    cek('R09', 'entri baru cukup dari database; tautan berbahaya ditolak', a)
    G('&reg=ngawur'); cek('R09', 'id tak dikenal kembali ke daftar', g.locator('.reg-daftar').is_visible())

    luber, kontras, sempit = [], {}, []
    HALAMAN = ['', '#tab=wilayah', '#hal=hal-satker', f'#hal=hal-satker&satker={k}', '#hal=hal-jenis', '#hal=hal-jenis&jenis=Telaah+Akun', '#hal=hal-wilayah', '#hal=hal-istilah', '#hal=hal-buku', '#hal=hal-care', '#hal=hal-journal', '#hal=hal-journal&kasus=AJ-06', '#hal=hal-journal&kasus=AJ-07', '#hal=hal-journal&kasus=AJ-16', '#hal=hal-regulasi', '#hal=hal-regulasi&reg=uu-7-tahun-2021', '#hal=hal-regulasi&reg=per-9-pb-2026', '#hal=hal-update']
    for w, t in ((360, 780), (390, 844), (768, 1024), (1024, 768), (1440, 900), (1600, 900)):
        for gelap in (False, True):
            x = buka(U, w, t, init="localStorage.setItem('mi-tema','%s')" % ('gelap' if gelap else 'terang'))
            for h in HALAMAN:
                x.goto(U + h); x.wait_for_timeout(330)
                if x.evaluate('document.documentElement.scrollWidth > innerWidth || document.querySelector(".mi-kanan").scrollWidth > document.querySelector(".mi-kanan").clientWidth'): luber.append((w, h))
                if w in (390, 1440):
                    kk = x.evaluate(KONTRAS)
                    if kk: kontras[(w, gelap, h)] = kk
                if w == 390 and not gelap: sempit += x.evaluate("[...document.querySelectorAll('.mi-app button, .mi-app a, .mi-app select')].filter(e => !e.closest('p,li:not(.aj-daftar li),.reg-grup') && e.checkVisibility({visibilityProperty:true}) && !e.closest('.bk,td,p,.mi-kosong form') && !e.matches('.ak-lompat') && e.getBoundingClientRect().height < 43 && e.getBoundingClientRect().height > 0).map(e => (e.className||e.id)+' '+Math.round(e.getBoundingClientRect().height))")
                if A.foto: x.screenshot(path=os.path.join(A.foto, f"{w}-{'gelap' if gelap else 'terang'}-{HALAMAN.index(h):02}.png"))
            x.context.close()
    cek('A20', 'tidak ada geser mendatar di 6 lebar x 18 halaman x 2 tema', not luber, luber)
    cek('A21', 'kontras teks AA (terang + gelap)', not kontras, kontras)
    cek('A20', 'area sentuh ponsel >= 44 px', not sempit, sorted(set(sempit)))
    x = buka(U); x.click('.mi-tema-btn'); x.reload(); x.wait_for_timeout(150); cek('A21', 'tema tersimpan', 'mi-gelap' in x.get_attribute('#mi-akar', 'class'))

    x = buka(U, 390, 844); tertutup = x.evaluate("getComputedStyle(document.querySelector('.mi-side')).visibility"); x.focus('.mi-burger'); x.keyboard.press('Enter'); x.wait_for_timeout(300)
    a = x.evaluate("[document.activeElement.className, document.querySelector('.mi-kanan').inert, document.querySelector('.mi-burger').getAttribute('aria-expanded')]"); x.keyboard.press('Escape'); x.wait_for_timeout(250)
    cek('A22', 'laci: fokus masuk, latar inert, Escape menutup', tertutup == 'hidden' and a == ['ak-menu', True, 'true'] and x.evaluate("document.activeElement.classList.contains('mi-burger')"), a)
    x = buka(U); x.focus('#tab-jenis'); x.keyboard.press('ArrowRight'); x.wait_for_timeout(60)
    cek('A22', 'tab dengan panah', x.evaluate("document.activeElement.id") == 'tab-wilayah' and x.locator('#per-wil').is_visible() and x.locator('#per-jenis').is_hidden())
    x.focus('#pratinjau-wilayah .ak-baris-btn >> nth=1'); x.keyboard.press('Enter'); x.wait_for_timeout(80)
    cek('A22', 'baris wilayah dengan keyboard, fokus bertahan', x.evaluate("document.activeElement.getAttribute('aria-pressed')") == 'true' and x.locator('#mi-wilayah').input_value() != '')
    x.goto('about:blank'); x.goto(U); x.keyboard.press('Tab'); cek('A22', 'tautan lompat ke isi', x.evaluate("document.activeElement.className") == 'ak-lompat')
    nama = x.evaluate("[...document.querySelectorAll('button,a,select,input')].filter(e => !e.closest('.bk') && !(e.textContent.trim() || e.getAttribute('aria-label') || e.title || e.labels?.length || e.querySelector('img[alt]'))).length")
    dobel = x.evaluate("(() => { const n = {}; document.querySelectorAll('[id]').forEach(e => n[e.id] = (n[e.id] || 0) + 1); return Object.keys(n).filter(k => n[k] > 1); })()")
    cek('A22', 'semua kontrol bernama, id unik', nama == 0 and not dobel, dobel)
    x = buka(U, gerak='reduce'); cek('A22', 'gerak dikurangi', x.evaluate("getComputedStyle(document.querySelector('.ak-fill')).transitionDuration") == '0s')

    x = buka(U, izin=True, init="Object.defineProperty(window,'MI_DATA',{set(){},get(){return undefined}})")
    cek('A23', 'data hilang: ada pesan, angka bukan nol palsu', x.locator('#ak-galat').is_visible() and set(x.locator('.ak-kpi-n').all_inner_texts()) == {'gagal dimuat'}, x.locator('.ak-kpi-n').all_inner_texts())
    cek('A24', 'tidak ada galat konsol / 404', not galat, galat[:5])
    cek('A25', 'tidak ada permintaan ke luar situs', not luar, sorted(set(luar)))
    url = lambda t: set(re.findall(r'https://script\.google\.com/\S+?/exec', t))
    cek('A25', 'endpoint isian dan Apps Script tidak berubah', url(src) == url(open(os.path.join(lama, 'index.html'), encoding='utf-8').read()) and open(os.path.join(REPO, 'apps-script/Code.gs')).read() == open(os.path.join(lama, 'apps-script/Code.gs')).read())
    br.close()
g = [h for h in hasil if not h[1]]
print(f'\n{len(hasil) - len(g)} dari {len(hasil)} pemeriksaan lulus.'); raise SystemExit(1 if g else 0)
