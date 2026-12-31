/* Beranda (HOME-01; judul dinamis III-88–90, paket 23 Des): dua kartu besar dan lima kartu kecil.
   Kartu Monitor: tiga angka yang masing-masing membuka saringan berbeda, plus Buka Monitor (ringkasan, saringan pintasan dihapus).
   Angka gagal muat atau belum punya sumber tidak pernah ditampilkan sebagai nol. Panel Satker saya dan Kabar terbaru dihapus
   (berita lewat Aklap Update; Ingat Satker Saya tidak dipakai lagi). */
(()=>{
 const root=document.getElementById('depan'),{svg,el,teksPosisi}=window.AK;
 const icon=(k)=>svg(k).outerHTML;
 const arrow='<svg class="mi-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
 const tabs=Object.fromEntries(window.AK_MENU.map(m=>[m.id,m.anak[0].hal]));
 const link=k=>'href="#hal='+tabs[k]+'" data-ke="'+tabs[k]+'"';
 const fmt=n=>Number(n).toLocaleString('id-ID');
 const boxes=[
 ['library','Aklap Library','Troubleshooting dan regulasi'],
 ['journal','Aklap Journal','Panduan jurnal per akun'],
 ['care','Aklap Care','Konsultasi dengan LO'],
 ['feedback','Aklap Feedback','Usulkan perbaikan'],
 ['update','Aklap Update','Kabar dan pengumuman']
 ];
 const box=([k,title,body])=>`<a class="z-box z-${k}" ${link(k)}><div><span>${icon(window.AK_MENU.find(m=>m.id===k).ikon)}</span>${icon('keluar')}</div><h3>${title}</h3><p>${body}</p></a>`;
 const ART_M=`<svg viewBox="0 0 310 264" fill="none" aria-hidden="true" class="z-art">
<defs>
<linearGradient id="mface" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="white"/><stop offset="1" stop-color="#d0e0ff"/></linearGradient>
<linearGradient id="mglass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d9fbff"/><stop offset="1" stop-color="#7fc1ff"/></linearGradient>
<linearGradient id="mbar" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#659cff"/><stop offset="1" stop-color="#3750cd"/></linearGradient>
<path id="mspark" d="M0 -10Q1 -1 9 0Q1 1 0 10Q-1 1 -9 0Q-1 -1 0 -10" fill="#ffe16e"/>
</defs>
<g stroke="#c4d7ff" stroke-width="1" opacity=".35"><ellipse cx="156" cy="138" rx="162" ry="65" transform="rotate(-28 156 138)"/><circle cx="160" cy="136" r="116" stroke-dasharray="3 7"/></g>
<circle cx="57" cy="79" r="4" fill="#83daff"/><circle cx="263" cy="56" r="5" fill="#ff9bbf"/><use href="#mspark" x="91" y="36"/><use href="#mspark" x="282" y="120"/><use href="#mspark" x="32" y="185"/>
<ellipse cx="156" cy="221" rx="103" ry="12" fill="#0b1764" opacity=".31"/>
<g transform="rotate(-7 157 130)">
<path d="M127 172h49l6 32h-61z" fill="#91afea"/><rect x="101" y="201" width="100" height="12" rx="6" fill="#5568c8"/><rect x="101" y="198" width="100" height="10" rx="5" fill="#d5e6ff"/>
<rect x="54" y="61" width="207" height="124" rx="14" fill="#102676"/>
<rect x="51" y="54" width="206" height="125" rx="13" fill="url(#mface)" stroke="#edf6ff" stroke-width="3"/>
<circle cx="67" cy="68" r="3" fill="#f65c8a"/><circle cx="77" cy="68" r="3" fill="#ffc645"/><circle cx="87" cy="68" r="3" fill="#3cc49c"/><rect x="108" y="65" width="125" height="6" rx="3" fill="#bacdf4"/>
<rect x="62" y="82" width="111" height="84" rx="6" fill="#fff"/>
<path d="M71 101h93m-93 19h93m-93 19h93" stroke="#eef2fc" stroke-width="1.8"/>
<g fill="url(#mbar)"><rect x="73" y="134" width="12" height="22" rx="3"/><rect x="92" y="119" width="12" height="37" rx="3"/><rect x="111" y="126" width="12" height="30" rx="3"/><rect x="130" y="108" width="12" height="48" rx="3"/><rect x="149" y="98" width="12" height="58" rx="3" fill="#ffc239"/></g>
<path d="m75 122 23-16 19 7 34-24" stroke="#f24e84" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="180" y="82" width="65" height="84" rx="6" fill="#fff"/><circle cx="212" cy="112" r="17" stroke="#658aff" stroke-width="11"/><path d="M212 95a17 17 0 0 1 17 17" stroke="#ffbe27" stroke-width="11"/><path d="M191 144h40m-40 10h23" stroke="#9daff0" stroke-linecap="round" stroke-width="5"/>
</g>
<path d="m219 190 37 34" stroke="#0a1a61" stroke-width="20" stroke-linecap="round"/><path d="m219 187 37 34" stroke="#ffb920" stroke-width="18" stroke-linecap="round"/><path d="m225 188 31 28" stroke="#ffe88c" stroke-width="5" stroke-linecap="round"/>
<circle cx="195" cy="166" r="39" fill="#111f74"/><circle cx="193" cy="162" r="38" fill="#fff3ac"/><circle cx="193" cy="163" r="34" fill="url(#mglass)" stroke="#ffc02b" stroke-width="7"/><path d="M173 158q3-14 18-16" stroke="white" stroke-width="5" stroke-linecap="round"/><path d="m181 166 9 9 17-21" stroke="#1941b2" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
 const ART_S=`<svg class="z-art" viewBox="60 -30 320 285" fill="none" aria-hidden="true">
<defs>
<linearGradient id="paper" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#c3d6ff"/></linearGradient>
<linearGradient id="cover" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#879aff"/><stop offset="1" stop-color="#5151c8"/></linearGradient>
<linearGradient id="calc" x1="0" x2=".8" y1="0" y2="1"><stop stop-color="#4059ba"/><stop offset="1" stop-color="#122870"/></linearGradient>
<path id="spark" d="M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9" fill="#ffcf4b"/>
<g id="row"><rect width="11" height="8" rx="2"/><rect x="16" width="11" height="8" rx="2"/><rect x="32" width="11" height="8" rx="2"/></g>
</defs>
<circle cx="247" cy="121" r="143" fill="#8197ff" opacity=".13"/>
<circle cx="247" cy="121" r="101" fill="#98aeff" opacity=".12"/>
<ellipse cx="238" cy="121" rx="194" ry="55" transform="rotate(-19 238 121)" stroke="#c9d4ff" stroke-width="1.15" opacity=".52"/>
<circle cx="354" cy="38" r="5.5" fill="#ffcd4c"/>
<circle cx="89" cy="139" r="3" fill="#ffa4ce"/>
<use href="#spark" x="114" y="70"/><use href="#spark" x="351" y="162"/><use href="#spark" x="320" y="72"/>
<ellipse cx="229" cy="199" rx="125" ry="14" fill="#092077" opacity=".35"/>
<g transform="rotate(9 219 118)"><rect x="158" y="34" width="129" height="160" rx="10" fill="#162a87"/><rect x="158" y="29" width="129" height="160" rx="10" fill="url(#cover)"/></g>
<g transform="rotate(-9 202 109)">
<rect x="144" y="29" width="127" height="165" rx="10" fill="#9cb9ff"/><rect x="144" y="24" width="127" height="166" rx="10" fill="url(#paper)"/>
<rect x="159" y="42" width="54" height="7" rx="3.5" fill="#314fb4"/><rect x="159" y="56" width="81" height="4" rx="2" fill="#a8baed"/>
<rect x="160" y="95" width="13" height="24" rx="3" fill="#5978f4"/><rect x="179" y="85" width="13" height="34" rx="3" fill="#ffbd36"/><rect x="198" y="91" width="13" height="28" rx="3" fill="#f45d91"/><rect x="217" y="74" width="13" height="45" rx="3" fill="#5978f4"/><rect x="236" y="66" width="13" height="53" rx="3" fill="#304fd4"/>
<path d="M160 130h90m-90 11h48m-48 11h80m-80 11h55" stroke="#a1b3ea" stroke-width="4" stroke-linecap="round"/>
</g>
<g transform="translate(257 92) rotate(13)"><rect y="6" width="81" height="103" rx="11" fill="#0c1d62"/><rect width="81" height="103" rx="11" fill="url(#calc)" stroke="#7d8bff" stroke-width="2"/>
<rect x="10" y="11" width="61" height="20" rx="4" fill="#c4efff"/><path d="M45 24h19" stroke="#415696" stroke-width="3" stroke-linecap="round"/>
<g fill="#acc3ff"><use href="#row" x="11" y="40"/><use href="#row" x="11" y="54"/><use href="#row" x="11" y="68"/><use href="#row" x="11" y="82"/></g>
<rect x="59" y="40" width="11" height="8" rx="2" fill="#f688bb"/><rect x="59" y="54" width="11" height="8" rx="2" fill="#92abff"/><rect x="59" y="68" width="11" height="22" rx="3" fill="#ffc141"/></g>
<circle cx="136" cy="163" r="25" fill="#d78018"/><circle cx="134" cy="160" r="25" fill="#ffbf23" stroke="#ffe17a" stroke-width="3"/><path d="m123 160 8 8 14-17" stroke="#203882" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
 root.innerHTML=`
 <header class="z-intro"><div><h1 id="z-judul">Beranda</h1><p id="z-unit"></p></div><p class="z-posisi" id="z-posisi"></p></header>
 <div class="z-pair">
 <section class="z-main z-monitor" aria-labelledby="z-mon-h"><div class="z-main-copy"><h2 id="z-mon-h">Aklap Monitor</h2><b>Monitoring dan Telaah Akun</b>
  <div class="z-stats" role="group" aria-label="Ringkasan tindak lanjut"></div>
  <a class="z-cta" ${link('monitor')} id="z-buka-monitor">Buka Monitor ${arrow}</a></div>${ART_M}</section>
 <section class="z-main z-studio" aria-labelledby="z-std-h"><div class="z-main-copy"><h2 id="z-std-h">Aklap Studio</h2><b>Studio Laporan Keuangan</b>
  <p class="z-draf" id="z-draf"></p>
  <a class="z-cta" ${link('lk')} id="z-studio-aksi">Mulai Penyusunan ${arrow}</a></div>${ART_S}</section>
 </div>
 <div class="z-pair z-groups"><section><h2>Pusat Pengetahuan</h2><div>${boxes.slice(0,2).map(box).join('')}</div></section><section><h2>Informasi &amp; Layanan</h2><div>${boxes.slice(2).map(box).join('')}</div></section></div>`;
 const menu=document.getElementById('ak-nav');
 for(const [k,label] of [['monitor','Menu Utama'],['library','Pusat Pengetahuan'],['care','Informasi & Layanan']]){
 const li=menu.querySelector('[data-modul="'+k+'"]').parentNode;
 li.prepend(el('div','z-nav-head',label));
 }
 const stamp=el('span','z-stamp');stamp.setAttribute('data-modul-saja','home');
 stamp.innerHTML='<svg viewBox="0 0 24 24" class="mi-ic" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4"/></svg>';
 stamp.append(new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'}));stamp.hidden=document.getElementById('hal-home').hidden;
 document.querySelector('.mi-tema-btn').before(stamp);

 /* Buka Monitor: ringkasan, saringan pintasan dihapus, cakupan pengguna tetap (dari RLS). */
 document.getElementById('z-buka-monitor').addEventListener('click',()=>window.dash.setParams({tl:null}));

 /* III-88–90: judul Beranda memakai identitas unit atau cakupan, bukan "Ruang Kerja". */
 const judul=()=>{
  const t=window.AK.satkerTunggal(),a=window.AK_AKSES||{},rk=((window.MI_DATA||{}).rekap||[]);
  if(t)return [t.nama_satker,'Satker '+t.kode_satker+(t.wilayah?' · '+t.wilayah:'')];
  if(a.status==='nasional')return ['Nasional',fmt(rk.length)+' satker'+((a.wilayah||[]).length?' · Wilayah dampingan: '+a.wilayah.map(k=>'Kanwil '+k).join(', '):'')];
  const w=[...new Set(rk.map(r=>r.wilayah))];
  return w.length===1?[w[0],fmt(rk.length)+' satker']:w.length?['Wilayah Saya',fmt(rk.length)+' satker dalam '+w.length+' wilayah']:['Beranda','Belum ada cakupan data'];
 };
 const unit=()=>judul()[1];
 /* Tiga sasaran berbeda. Perlu Tindak Lanjut dan Menunggu Verifikasi menghitung baris rincian dalam cakupan
    (lihat AK.saringTL). Pengungkapan CaLK belum punya sumber data (VER-01/LK-04), jadi tampil nonaktif. */
 const stat=(kode,label,n,ket)=>{
  const b=el('button','z-stat');b.type='button';
  /* IV-001: satu label utuh di kanan angka; nilai gagal muat tampil "Belum tersedia", nol redup tetapi terbaca. */
  const angka=el('span','z-stat-n',n==null?'–':fmt(n)),teks=el('span','z-stat-l',label); /* V-002: angka di atas label (CSS) */
  if(n==null){const k=el('span','z-stat-ket',' · Belum tersedia');k.style.fontWeight='500';teks.append(k)}
  b.append(angka,teks);
  /* V-002: nol tetap dapat dipilih dan tampil lebih tenang; hanya data yang gagal dimuat yang nonaktif. */
  if(n===0){b.dataset.nol='1';b.title=ket}
  if(n==null){b.disabled=true;b.title=ket;b.setAttribute('aria-label',`${label}: ${ket}`)}
  else{b.setAttribute('aria-label',`${label}: ${fmt(n)} baris`);b.onclick=()=>{window.dash.setParams({tl:kode,satker:(window.AK.satkerTunggal()||{}).kode_satker||null,jenis:null,saring:null});window.miKe('hal-satker')}}
  if(n!=null&&!b.disabled)b.dataset.tl=kode;
  return b;
 };
 function draw(){
  const [jd,ju]=judul();document.getElementById('z-judul').textContent=jd;document.getElementById('z-unit').textContent=ju;
  const lamaJ=Object.entries((window.MI_META||{}).posisi_jenis||{}).filter(([,v])=>v&&v<(window.MI_META||{}).posisi).length;
  document.getElementById('z-posisi').textContent=(window.MI_META||{}).posisi?'Data Monitor per '+teksPosisi.panjang+(lamaJ?` · ${lamaJ} jenis belum diperbarui`:''):'Data Monitor belum tersedia';
  const wadah=root.querySelector('.z-stats'),t=window.AK.terkirim||{status:'gagal'},rin=(window.MI_DATA||{}).rincian;
  let perlu=null,tunggu=null,calk=null,ket=t.status==='memuat'?'Memuat…':'Data belum tersedia';
  if(t.status==='ok'&&Array.isArray(rin)){perlu=rin.filter(window.AK.saringTL('perlu')).length;tunggu=rin.filter(window.AK.saringTL('tunggu')).length;if(t.verifikasi)calk=rin.filter(window.AK.saringTL('calk')).length}
  wadah.replaceChildren(
   stat('perlu','Perlu Tindak Lanjut',perlu,perlu===0?'Tidak ada baris yang perlu ditindaklanjuti':ket),
   stat('tunggu','Menunggu Verifikasi',tunggu,tunggu===0?'Belum ada penjelasan yang dikirim':ket),
   stat('calk','Pengungkapan CaLK',calk,calk===0?'Belum ada transaksi yang ditandai penelaah untuk pengungkapan':t.status==='ok'?'Data belum tersedia. Verifikasi penelaah belum aktif di basis data.':ket));
  /* Ukuran angka seragam per kartu, dihitung dari nilai terpanjang dan ruang kartu (lihat .z-stats di CSS). */
  const pj=Math.max(1,...[perlu,tunggu,calk].map(v=>v==null?1:fmt(v).length));
  wadah.style.setProperty('--z-digit',pj);root.querySelector('.z-monitor')?.classList.toggle('z-angka-panjang',pj>5);
  /* IV-002: satu kalimat sesuai peran. Satker: draf ada di perangkat, jadi Beranda tidak mengarang progres.
     Pusat: progres LK Eselon I dihitung dari status bagian berstatus Selesai (bukan Dalam reviu) pada periode terakhir dibuka. */
  const pr=(window.AK_AKSES||{}).peran||[],pusat=pr.includes('super_admin')||pr.includes('admin_aklap');
  const cta=document.getElementById('z-studio-aksi'),draf=document.getElementById('z-draf');
  const tulisCta=(t)=>{if(cta&&cta.firstChild)cta.firstChild.textContent=t+' '};
  if(!pusat){draf.textContent='Susun Laporan Keuangan satuan kerja Anda.';tulisCta('Mulai penyusunan');return}
  draf.textContent='Susun Laporan Keuangan Eselon I bersama tim.';tulisCta('Buka Studio');
  if(cta)cta.setAttribute('href','#hal=hal-lk-e1'),cta.dataset.ke='hal-lk-e1';
  progresE1().then((p)=>{if(!p)return;draf.textContent=`${p.label} · ${p.selesai} dari ${p.total} bagian selesai.`;tulisCta('Lanjutkan penyusunan')}).catch(()=>{});
 }
 /* IV-002: progres E1 dari server (sama dengan Ikhtisar Studio E1). Tanpa penyebut tidak ada angka. */
 let cacheE1=null;
 async function progresE1(){
  const SB=window.akSupabase;if(!SB)return null;let per='';try{per=localStorage.getItem('ak-e1-periode')||''}catch(e){}
  if(!/^\d{4}-(S1|TW3|T|TA)$/.test(per))return null;if(cacheE1&&cacheE1.per===per&&Date.now()-cacheE1.t<60000)return cacheE1.v;
  const {data,error}=await SB.from('lk_e1_isi').select('kunci,nilai').eq('periode',per).like('kunci','s:%');if(error)return null;
  const B=window.AK_BAGIAN_E1||[];const total=B.length;if(!total||!(data||[]).length){cacheE1={per,t:Date.now(),v:null};return null}
  const st=Object.fromEntries((data||[]).map(x=>[x.kunci.slice(2),x.nilai]));const selesai=B.filter(b=>st[b]==='selesai').length;
  const NAMA={S1:'Semester I',TW3:'Triwulan III',T:'Tahunan (Unaudited)',TA:'Tahunan (Audited)'},m=/^(\d{4})-(\w+)$/.exec(per);
  const v={label:`${NAMA[m[2]]} ${m[1]}`,selesai,total};cacheE1={per,t:Date.now(),v};return v}
 let prev=false;window.dash.onData(()=>{let on=!document.getElementById('hal-home').hidden;if(on)draw();prev=on});draw()
})();
