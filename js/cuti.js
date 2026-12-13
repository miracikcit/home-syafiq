/* cuti.js (30 Nov 2026): Jadual Cuti Hero Maliq (cuti akhir tahun 5 Dis 2026 – 3 Jan 2027, Kumpulan B).
 * Keputusan Mira: kerja selang-seli dengan masa main, skrin 1 jam sahaja sehari; Maliq HANYA boleh tekan DAH SIAP,
 * Mama / Papa sahkan semua; pop up di skrin tablet ikut masa; bila disahkan keluar animasi JOB WELL DONE + Hero Points;
 * Mama boleh ubah jadual; hari bebas untuk trip / kenduri.
 * Data:
 *   well/pts-maliq.cj   ibu bapa tulis, tablet baca: {start,end,wd:[blok],we:[blok],th:{tarikh:misi tema},thw:{isnin:nama minggu},free:{tarikh:1},wcap,full,stk,nag}
 *                       blok {id,t:'08:00',m:minit,k:'task'|'play'|'screen'|'rest',n,d,p,tm:1 (guna misi tema hari tu)}
 *   well/pts-maliq.cjd  keputusan ibu bapa: {tarikh:{blok:{s:'ok'|'no',t,w,v,c}}}. Mata masuk log Hero Points (k:'cj', ref 'cj:<tarikh>:<blok>' / ':full' / 'cj:wk:<isnin>')
 *   well/p-maliq-cj     tablet tulis: {sub:{tarikh:{blok:{t,mo,nt,n,p}}}, push:<langganan push tablet>}
 *                       .fb = [{id,t,d,b,n,nt,m}] catatan "Tak okay" Maliq (7 Dis 2026; kekal walau tugasan dihantar semula, m:1 = cakap). Ibu bapa tekan Dah baca: well/pts-maliq.cjfb = t terakhir
 *   well/push-<mira|syafiq>  {subs:[langganan push phone ibu bapa]} (tablet tak boleh baca)
 * Notifikasi push (peringatan ke tablet, "Maliq siap" ke phone ibu bapa, "Job well done" ke tablet) dihantar oleh Mac mini:
 *   ~/Library/Application Support/HomeSyafiq/cuti_push.py (launchd com.miracikcit.homesyafiq-cuti, setiap 60 s). Kunci peribadi VAPID dalam ~/.config/homesyafiq/vapid.json.
 */
const CJK='maliq',CJ_VAPID='BLmDBHVHZjBUCr7-KvCPbfaXfHWCI5TFHdW689MyFyZUmdSE5BZENmz7NGsOWG21roYtoo-Z5qZNSvcUSrpEfp8';
const CJ_TY={task:'Kerja',play:'Main',screen:'Skrin',rest:'Rehat'};
const CJ_MO={a:'😀',b:'🙂',c:'😩'};
const CJ_NO=['Belum siap lagi','Kurang kemas, buat semula','Mama nak tengok dulu'];
const CJ={vo:{},xt:{},xs:{},nt:{},xo:false,rej:null,ed:null,edt:'wd',push:'',dk:{}};
/* <details> buka / tutup kekal bila app render semula (toggle tak bubble, jadi guna capture) */
document.addEventListener('toggle',e=>{const t=e.target,k=t&&t.dataset&&t.dataset.dk;if(!k)return;const was=!!CJ.dk[k];CJ.dk[k]=t.open;if(t.open&&!was&&k==='rep')render(true)},true);
/* langkah kecil lalai ikut nama blok (penambahbaikan 2) */
const CJ_STEPS={'Mandi & Subuh':['Bangun','Mandi','Solat Subuh','Kemas katil'],'Diari Hero: tulis':['Buka Diari Hero','Tulis 3 ayat atau lebih','Cikgu Hero semak'],'Diari Hero: kamera':['Baca diari sekali','Rakam depan kamera','Simpan ke Photos'],'Hero Pagi':['Bangun','Solat Subuh','Kemas katil','Mandi','Sarapan'],'Misi Tolong':['Tanya Bonda nak tolong apa','Buat sampai siap','Simpan balik barang'],'Kemas & mandi':['Simpan mainan','Mandi','Baju kotor dalam bakul'],
  'Maghrib + mengaji':['Ambil wuduk','Solat Maghrib','Mengaji / ulang surah'],'Siap tidur':['Gosok gigi','Solat Isyak','Simpan tablet','Baring'],'Misi Gerak':['Pakai kasut','Bergerak 30 minit','Minum air']};
const CJ_MK=['🧱 Lego','🎨 Lukis','🚲 Basikal','🧩 Puzzle','👦 Main dengan Musa','🍳 Masak-masak'];
const CJ_RW=['Pilih menu makan malam','Cerita tambahan sebelum tidur','Sticker pilihan','Board game dengan Papa','Aiskrim lepas makan','Pilih aktiviti hujung minggu'];
const cjSteps=b=>(b.st&&b.st.length?b.st:CJ_STEPS[b.n])||[];

/* jv 3 (6 Dis 2026, Mira): Mod Cuti Sekolah = jadual SAMA setiap hari + Misi Camp Askar.
 * bo:1 = chore bonus (tak wajib, tak kira Hari Penuh), dw:[hari JS] = hari tertentu sahaja, lt:1 = latihan bertimer (siap dalam masa blok = penuh,
 * lewat = dipotong), nn:1 = tiada ingat semula (nap). */
function cjSchool(){const b=(t,m,k,n,d,p,x)=>Object.assign({id:newId(),t,m,k,n,d,p:p||0},x||{});
  return[b('06:00',15,'task','Solat Subuh','Bangun pukul 6, solat Subuh',1),
    b('06:15',20,'task','Mengaji Al-Waqiah','Tekan BUKA SURAH, baca Surah Al-Waqiah',5,{qr:'w'}),
    b('06:35',55,'rest','Mandi & sarapan','Mandi, gosok gigi dan sarapan',0,{pz:cjPzDef('pagi')}),
    b('07:30',60,'play','Main pagi','Main dalam rumah, tolong Bonda kalau diminta',0,{pz:cjPzDef('main')}),
    b('08:30',30,'task','Latihan 1 · Misi Buku','Buat helai buku hari ni. Siap dalam 30 minit = markah penuh!',5,{lt:1}),
    b('09:00',15,'rest','Rehat','Minum air, regang badan'),
    b('09:15',30,'task','Latihan 2 · Raksasa Sifir / Pop Quiz','Buka A+ › Raksasa Sifir atau Pop Quiz. Siap on time = penuh!',5,{lt:1}),
    b('09:45',30,'play','Main & snek','Main apa-apa (bukan skrin)'),
    b('10:15',30,'task','Latihan 3 · Eja Hero / Misi Otak','Buka A+ › Eja Hero atau Misi Otak',5,{lt:1,bl:1}),
    b('10:45',75,'play','Main bebas','Main dalam rumah, tanpa skrin',0,{pz:cjPzDef('bebas')}),
    b('12:00',120,'task','Nap','Baring dan tidur. Tunggu dalam bilik sampai pukul 2',1,{nn:1}),
    b('14:00',10,'task','Solat Zuhur','Ambil wuduk, solat Zuhur',1),
    b('14:10',50,'screen','Lunch + TV','Makan tengah hari sambil tengok TV sampai pukul 3',0,{pz:cjPzDef('lunch')}),
    b('15:00',30,'task','Latihan 4 · Misi Buku','Helai buku seterusnya. 30 minit, jom!',5,{lt:1}),
    b('15:30',15,'rest','Rehat','Minum air, snek'),
    b('15:45',30,'task','Latihan 5 · Surah / baca kuat','Ulang surah dalam A+ atau baca kuat 15 minit',5,{lt:1}),
    b('16:15',20,'play','Main dalam rumah','Main sendiri atau dengan Musa'),
    b('16:35',10,'task','Solat Asar','Solat Asar dulu, baru main luar',1),
    b('16:45',120,'play','Main di luar','Basikal, bola, main dengan kawan. Balik pukul 6:45',0,{pz:cjPzDef('luar')}),
    b('18:45',15,'task','Balik & mandi','Balik on time pukul 6:45, terus mandi',1),
    b('19:00',15,'rest','Makan malam','Makan dengan keluarga',0,{pz:cjPzDef('malam')}),
    b('19:15',10,'task','Solat Maghrib','Solat Maghrib',1),
    b('19:25',35,'task','Mengaji Muqaddam','3 surah Muqaddam hari ni. Tekan BUKA pada setiap surah',5,{qr:'m'}),
    b('20:00',30,'task','Diari','Tulis Diari Hero sampai Isyak',3,{dr:'w'}),
    b('20:30',15,'task','Solat Isyak','Solat Isyak',1),
    b('20:45',10,'rest','Siap tidur','Gosok gigi, tukar baju tidur',0,{pz:cjPzDef('tidur')}),
    b('20:55',5,'task','Tidur','Baring, tidur pukul 9',1,{nn:1})]}
const CJ_CAMP={s:'2026-12-07',e:'2026-12-26',d:'2026-12-27',tg:550,n:'Kem Askar'};
const CJ_RK=[['Rekrut',0,'🪖'],['Prebet',140,'⭐'],['Koperal',280,'🎖️'],['Sarjan',420,'🏅'],['Kapten',550,'👑']];
/* sticker jadual (Codex, img/cj/<k>.webp; emoji sandaran) */
const CJ_IK={solat:'🕌',mengaji:'📖',gigi:'🪥',mandi:'🚿',sarapan:'🍳',adik:'👕',pinggan:'🍽️',sidai:'👚',behave:'👍',dengar:'👂',buku:'📚',sifir:'👾',quiz:'💡',eja:'🔤',surah:'📿',rehat:'🧃',main:'🧱',nap:'😴',tv:'📺',luar:'🚲',makan:'🍛',diari:'📔',tidur:'🛏️',bintang:'⭐',jam:'⏰'};
const CJ_IKR=[[/subuh|zuhur|asar|maghrib|isyak|solat/i,'solat'],[/mengaji/i,'mengaji'],[/gigi/i,'gigi'],[/sarapan/i,'sarapan'],[/mandi/i,'mandi'],[/misi buku/i,'buku'],[/sifir/i,'sifir'],[/quiz/i,'quiz'],[/eja|otak/i,'eja'],[/surah|baca/i,'surah'],[/nap/i,'nap'],[/tv|skrin/i,'tv'],[/luar/i,'luar'],[/makan/i,'makan'],[/diari/i,'diari'],[/tidur/i,'tidur'],[/rehat|snek/i,'rehat'],[/main/i,'main']];
const cjIk=b=>(b.ra&&b.ra.ik)||b.ik||((CJ_IKR.find(r=>r[0].test(b.n||''))||[])[1])||'jam';
/* ik pilihan Mira (9 Dis 2026): 'e:<emoji>' atau 'g:<id gambar Drive>', selain tu kunci CJ_IK */
const cjStk=(k,c)=>{k=String(k||'');const e=k.startsWith('e:'),g=k.startsWith('g:');return`<span class="cjs ${c||''}" aria-hidden="true"><i>${e?esc(k.slice(2)):CJ_IK[k]||'⭐'}</i>${e?'':`<img src="${g?'blob/'+encodeURIComponent(k.slice(2)):'img/cj/'+esc(k)+'.webp'}" alt="" onerror="this.remove()">`}</span>`};
/* aktiviti bonus = pil kecil (6 Dis 2026, Mira): Maliq tick, Mama / Papa sahkan */
const CJ_BP=[['bp-behave','Behave','behave',1],['bp-dengar','Dengar cakap Bonda','dengar',1]];
const CJ_X=[['xlt','Latihan extra 15 minit','Eja / Sifir / Quiz 15 minit lagi',5],['xbk','Baca kuat 10 minit','Baca buku kuat-kuat depan Mama',5],['xch','Chore pilihan Mama','Tanya Mama nak tolong apa',2]];
function cjDefaults(){const b=(t,m,k,n,d,p,x)=>Object.assign({id:newId(),t,m,k,n,d,p:p||0},x||{});
  return{jv:9,camp:Object.assign({},CJ_CAMP),start:'2026-12-05',end:'2027-01-03',wcap:1000,full:5,stk:10,nag:15,ailim:20,free:{},mk:CJ_MK.slice(),rw:CJ_RW.slice(),
    bh:{'2026-12-08':'Bekas air, kain lap, pembaris','2026-12-10':'Kertas A4, pensel warna','2026-12-11':'Berus kasut, sabun','2026-12-14':'Soda penaik, cuka, pewarna makanan, botol kecil, dulang','2026-12-15':'Kacang hijau, kapas, bekas plastik','2026-12-16':'Kertas, syiling, besen air','2026-12-17':'Magnet','2026-12-18':'Gula, 3 gelas, pewarna makanan, sudu','2026-12-21':'Bahan sarapan esok','2026-12-23':'Duit kecil dan senarai barang pasar','2026-12-24':'Barang mainan / makanan untuk dijual, kertas harga','2026-12-25':'Bahan biskut (tepung, mentega, gula, telur)','2026-12-28':'Buku baru, plastik balut, pita pelekat, label nama','2026-12-29':'Kertas lukisan, pensel warna','2026-12-31':'Baju sekolah, seterika (dengan Bonda)','2027-01-01':'Kertas, sampul surat'},
    wd:cjSchool(),we:cjSchool(),wdOld:[b('06:00',60,'task','Mandi & Subuh','Bangun, mandi, solat Subuh, kemas katil',2),
      b('07:00',30,'rest','Sarapan','Makan sarapan dengan keluarga'),
      b('07:30',30,'play','Main bebas','Lego, puzzle, lukis atau main dengan Musa (bukan skrin)'),
      b('08:00',25,'task','Diari Hero: tulis','Taip apa yang kamu buat semalam dalam A+ › Diari Hero. Cikgu Hero bantu',2,{dr:'w'}),
      b('08:25',20,'play','Main luar','Lompat tali, bola atau basikal depan rumah'),
      b('08:45',15,'task','Diari Hero: kamera','Cerita diari kamu depan kamera, kemudian simpan video',2,{dr:'v'}),
      b('09:00',20,'play','Main bebas','Main apa-apa yang seronok (bukan skrin)'),
      b('09:20',30,'task','Misi Otak','1 muka surat buku latihan, kemudian semak sendiri dalam app. Atau Latihan dalam app',3,{bl:1}),
      b('09:50',20,'play','Main','Main dengan Musa atau main sendiri (bukan skrin)'),
      b('10:10',20,'task','Masa Baca','Baca buku 20 minit. Tulis tajuk buku bila hantar',2),
      b('10:30',60,'screen','Masa Skrin','Tablet / TV 1 jam sahaja. Bila habis, letak tablet'),
      b('11:30',15,'rest','Snek & minum','Rehat sekejap'),
      b('11:45',30,'task','Misi Tolong','Tolong Bonda: sidai baju, sapu lantai atau siapkan meja makan',2),
      b('12:15',135,'rest','Makan, Zuhur & rehat','Makan tengah hari, solat Zuhur, baring atau tidur sekejap'),
      b('14:30',45,'task','Misi Tema','Misi ikut tema minggu ni',2,{tm:1}),
      b('15:15',75,'play','Main kreatif','Lego, lukis, masak-masak atau main dengan Musa'),
      b('16:30',30,'task','Misi Gerak','30 minit basikal, main bola, lompat tali atau berenang',1),
      b('17:00',60,'play','Main bebas','Main luar atau main dalam rumah (bukan skrin)'),
      b('18:00',30,'task','Kemas & mandi','Simpan semua mainan, mandi sebelum Maghrib',1),
      b('18:30',60,'rest','Makan malam','Makan dengan keluarga'),
      b('19:30',30,'task','Maghrib + mengaji','Solat Maghrib, Iqra / Quran atau ulang surah dalam A+',2),
      b('20:00',60,'play','Main dengan keluarga','Board game, cerita atau main dengan Mama dan Papa'),
      b('21:00',30,'task','Siap tidur','Gosok gigi, solat Isyak, tidur pukul 9:30',1)],
    weOld:[b('08:30',30,'task','Hero Pagi','Bangun, kemas katil, mandi, sarapan',2),
      b('09:00',60,'play','Main bebas','Main apa-apa yang seronok (bukan skrin)'),
      b('10:00',30,'task','Misi Tolong','Kemas bilik main atau tolong Papa cuci kereta',3),
      b('10:30',60,'screen','Masa Skrin','Tablet / TV 1 jam sahaja'),
      b('11:30',300,'rest','Hari keluarga','Tiada jadual. Seronok dengan keluarga'),
      b('16:30',30,'task','Misi Gerak','Keluar main, basikal atau berenang',2),
      b('17:00',210,'play','Main & makan malam','Main bebas, mandi, makan malam'),
      b('20:30',30,'task','Masa Baca','Baca buku 20 minit sebelum tidur',2)],
    thw:{'2026-12-07':'Hero Rumah','2026-12-14':'Hero Sains','2026-12-21':'Hero Dapur & Duit','2026-12-28':'Hero Tahun 4'},
    th:{'2026-12-07':'Belajar lipat baju sendiri, simpan dalam almari','2026-12-08':'Jaga pokok: siram, lap daun, ukur tinggi','2026-12-09':'Susun rak buku ikut warna atau saiz','2026-12-10':'Lukis poster "Peraturan Bilik Maliq"','2026-12-11':'Basuh kasut sekolah dan jemur',
      '2026-12-14':'Gunung berapi: soda + cuka + pewarna','2026-12-15':'Tanam kacang hijau atas kapas, snap setiap hari','2026-12-16':'Bot kertas: berapa syiling sebelum tenggelam?','2026-12-17':'Uji magnet: benda apa yang melekat di rumah','2026-12-18':'Pelangi dalam gelas (air gula berlapis)',
      '2026-12-21':'Tolong Bonda siapkan bahan sarapan esok','2026-12-22':'Pilih menu dalam tab Menu, ajak keluarga undi','2026-12-23':'Ikut Bonda ke pasar, kira jumlah dan baki','2026-12-24':'Main kedai olok-olok: letak harga, kira baki','2026-12-25':'Cuti Krismas: bakar biskut dengan Bonda',
      '2026-12-28':'Balut buku baru, tulis nama','2026-12-29':'Lukis cita-cita dan 3 azam 2027','2026-12-30':'Susun beg dan kotak pensel sendiri','2026-12-31':'Pilih baju sekolah, gosok dengan Bonda','2027-01-01':'Tahun baru: tulis surat untuk "Maliq hujung 2027"'}}}

/* ---------- data ---------- */
const cjD=()=>{const D=hpDoc(),C=(D&&D.cj)||null;if(C&&wkid()&&(C.jv>=5&&C.jv<9))cjUp(C);return C};   /* tablet naik taraf sendiri dalam memori, tak tunggu phone ibu bapa */
const cjDec=()=>{const D=hpDoc();return(D&&D.cjd)||{}};
const cjK=()=>WL()['p-'+CJK+'-cj']||{};
function cjKW(){const P=wdoc('p-'+CJK+'-cj',{});P.sub=P.sub||{};return P}
/* 7 Dis 2026: tulis terus (bukan giliran save()) supaya tekanan laju tak ditindih keadaan lama semasa tunggu internet; HS write() sendiri urus tulis bertindih. P selepas ni = salinan lama, ambil cjKW() semula */
const cjSaveK=()=>{const id='p-'+CJK+'-cj';if(!db)return wsave(id);db.collection('well').doc(id).set(cjCopy(WL()[id])).catch(fail)};
const cjMe=()=>wkid()&&wme()===CJK;
const cjToday=()=>iso(new Date());
const cjMin=t=>{const[a,b]=String(t||'0:0').split(':');return(+a||0)*60+(+b||0)};
const cjNowMin=()=>{const n=new Date();return n.getHours()*60+n.getMinutes()+n.getSeconds()/60};
const cjAddD=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return iso(x)};
const cjT12=d=>new Date(d+'T12:00').getTime();
const cjWk=d=>hpWkKey(cjT12(d));
const cjOn=d=>{const C=cjD();return!!C&&d>=C.start&&d<=C.end};
const cjWkCuti=w=>cjOn(w)||cjOn(cjAddD(w,4));   /* minggu (Isnin) dikira minggu cuti untuk target treat Hero Points */
function cjTm(t){const m=cjMin(t),h=Math.floor(m/60),mm=pad(m%60),h12=h%12||12;return h12+':'+mm+' '+(h<12?'pagi':h<14?'tengah hari':h<19?'petang':'malam')}
const cjTs=t=>{const m=cjMin(t),h=Math.floor(m/60);return(h%12||12)+':'+pad(m%60)};
/* Latihan pusingan (10 Dis 2026, Mira): blok latihan umum (Sifir / Quiz / Eja / Otak / Surah / baca) bertukar aktiviti Markas Hero setiap hari supaya Maliq buat SEMUA.
 * Blok ke-j hari ke-i (dari C.start) = CJ_RA[(i*R+j)%7], R = bilangan blok pusingan hari tu. Nama baru dalam b.rn (b.n kekal untuk edit / anjakan).
 * MESTI sama dengan rotate() dalam Mac mini cuti_push.py. au = kunci auto siap (cjAuto). Siap awal = pilih aktiviti lain, +CJ_XA setiap satu (cjExtra). */
const CJ_RA=[{k:'sifir',n:'Raksasa Sifir',d:'Lawan raksasa sifir. Menang 8/10 tiga kali!',au:'sifir',ik:'sifir'},
  {k:'eja',n:'Eja Hero',d:'Eja perkataan bergambar sampai habis satu pusingan',au:'eja',ik:'eja'},
  {k:'surah',n:'Surah Hafalan',d:'Hafal ayat baru atau ulang surah',au:'surah',ik:'surah'},
  {k:'quiz',n:'Pop Quiz',d:'Jawab soalan matematik sampai habis',au:'sifir',ik:'quiz'},
  {k:'topeng',n:'Topeng Kata',d:'Main Topeng Kata sampai habis satu pusingan',au:'topeng',ik:'eja'},
  {k:'baca',n:'Hero Baca',d:'Baca buku cerita kuat-kuat 15 minit',au:'surah',ik:'surah'},
  {k:'otak',n:'Misi Otak',d:'Latihan dalam app atau semak buku',au:'otak',ik:'eja'}],CJ_XA=2;
const cjRaOn=b=>b.k==='task'&&!!b.lt&&!/buku/i.test(b.n||'')&&/sifir|quiz|eja|otak|surah|baca/i.test(b.n||'');
function cjRot(C,d,L){const R=L.filter(cjRaOn);if(!R.length)return L;const i=Math.max(0,Math.round((cjT12(d)-cjT12(C.start))/864e5));
  R.forEach((b,j)=>{const a=CJ_RA[(i*R.length+j)%CJ_RA.length],pre=(b.n||'').split(' · ')[0];b.ra=a;b.rn=(pre&&pre!==b.n?pre:'Latihan')+' · '+a.n;b.d=a.d});return L}
/* blok satu hari (kosong kalau bukan cuti atau hari bebas). Misi Tema ambil teks tarikh tu. */
function cjPlan(d,all){const C=cjD();if(!C||!cjOn(d)||(!all&&(C.free||{})[d]))return[];const w=new Date(d+'T12:00').getDay(),L=(C.od||{})[d]||(w===0||w===6?C.we:C.wd)||[];
  return cjShift(d,cjRot(C,d,L.filter(b=>!b.bo&&(!b.dw||!b.dw.length||b.dw.includes(w))).map(b=>Object.assign({},b,b.tm&&(C.th||{})[d]?{d:C.th[d]}:{})).sort((a,b)=>cjMin(a.t)-cjMin(b.t))))}
const cjDay=(d,all)=>cjLate(d,cjPlan(d,all));   /* jadual sebenar: rancangan + anjakan MULA / timer */
function cjCur(L){const m=cjNowMin();let c=null,nx=null;L.forEach(b=>{const s=cjMin(b.t);if(s<=m&&m<s+(+b.m||0))c=b;if(s>m&&!nx)nx=b});return{c,nx}}
const cjSub=(d,id)=>((cjK().sub||{})[d]||{})[id];
const cjStp=(d,id)=>(((cjK().stp||{})[d]||{})[id])||[];
const cjPl=(d,id)=>((cjK().pl||{})[d]||{})[id];
const cjWh=d=>(cjK().wh||{})[d];
function cjSt(d,id){const s=cjSub(d,id),x=(cjDec()[d]||{})[id];
  if(x&&x.s==='ok')return'ok';if(s&&(!x||s.t>x.t))return'wait';if(x&&(x.s==='no'||x.s==='x'))return x.s;return''}
function cjWeekName(d){const C=cjD();return((C&&C.thw)||{})[cjWk(d)]||''}
function cjDayPts(d){const D=hpDoc();return((D&&D.log)||[]).filter(e=>e.k==='cj'&&String(e.ref||'').startsWith('cj:'+d+':')).reduce((a,e)=>a+(+e.v||0),0)}
function cjMax(d){const C=cjD(),L=cjNeed(d);return L.reduce((a,b)=>a+(+b.p||0),0)+(L.length&&C?+C.full||0:0)}
/* semua yang tunggu disahkan (semua tarikh), paling lama dulu */
function cjPend(){const S2=cjK().sub||{},out=[];Object.keys(S2).sort().forEach(d=>Object.keys(S2[d]).forEach(id=>{if(cjSt(d,id)==='wait')out.push(Object.assign({d,id},S2[d][id]))}));return out.sort((a,b)=>a.t-b.t)}

/* ibu bapa: tulis jadual lalai sekali (Mac mini perlukan jadual dalam data untuk hantar peringatan) */
function cjSync(){if(wkid()||!S.ready)return;const D=hpDoc();if(!D)return;
  /* jv 2 (2 Dis 2026, Mira): jadual Isnin–Jumaat baru mula 6 pagi dengan dua blok Diari Hero; ganti sekali sahaja, lepas tu Mama ubah sendiri */
  if(D.cj){if(D.cj.jv>=5&&D.cj.jv<9){cjUp(D.cj);setTimeout(hpSaveD,0)}else if((D.cj.jv||1)<5){const keep=L=>{const N=cjSchool(),O=(L||[]).slice();N.forEach(b=>{let i=O.findIndex(o=>o.n===b.n&&o.t===b.t);if(i<0)i=O.findIndex(o=>o.n===b.n);if(i<0&&b.qr==='w')i=O.findIndex(o=>o.n==='Mengaji');if(i>=0){b.id=O[i].id;O.splice(i,1)}});return N};D.cj.wd=keep(D.cj.wd);D.cj.we=keep(D.cj.we);D.cj.jv=9;D.cj.wcap=Math.max(+D.cj.wcap||0,1000);D.cj.camp=D.cj.camp||Object.assign({},CJ_CAMP);setTimeout(hpSaveD,0)}return}D.cj=cjDefaults();setTimeout(hpSaveD,0)}

/* ---------- mata ---------- */
function cjUsed(D,wk){return(D.log||[]).filter(e=>e.k==='cj'&&hpWkKey(e.wt||e.t)===wk).reduce((a,e)=>a+(+e.v||0),0)}
function cjAdd(D,ref,v,n,d){if((D.log||[]).some(e=>e.ref===ref))return 0;const room=Math.max(0,(+D.cj.wcap||100)-cjUsed(D,cjWk(d))),x=Math.min(+v||0,room);
  D.log=D.log||[];D.log.push({id:newId(),t:Date.now(),w:hpWho(),v:x,n,k:'cj',ref,wt:cjT12(d)});return x}
function cjFullDay(d){const L=cjNeed(d);return L.length>0&&L.every(b=>cjSt(d,b.id)==='ok')}
function cjBonus(D,d){const C=D.cj;if(cjFullDay(d))cjAdd(D,'cj:'+d+':full',+C.full||0,'Cuti · Hari Hero Penuh',d);
  const wk=cjWk(d);let n=0;for(let i=0;i<7;i++){const x=cjAddD(wk,i);if((D.log||[]).some(e=>e.ref==='cj:'+x+':full'))n++}
  if(n>=5&&+C.stk)cjAdd(D,'cj:wk:'+wk,+C.stk,'Cuti · Streak 5 hari penuh',d);
  const dd=(D.cjd||{})[d]||{};if(cjDay(d,true).filter(b=>b.lt&&(dd[b.id]||{}).ot).length>=3)cjAdd(D,'cj:'+d+':kombo',3,'Cuti · Kombo 3 latihan on time',d)}
/* markah latihan bertimer: siap dalam blok = penuh; lepas rehat sekali (<= 2x masa + 15 min) = 60%; lagi lewat = 20% (min 1) */
/* 13 Dis 2026: markah dikira dan disimpan MASA HANTAR (sub.sg = [markah, on time], sub.p = harga), jadi ubah jadual lepas tu tak ubah markah kerja yang dah dihantar */
const cjB=(d,id)=>{const s=cjSub(d,id),b=cjFind(d,id);return s&&s.sg?Object.assign({n:s.n},b,{id,p:s.p,lt:1}):b||(s?Object.assign({id},s):null)};
function cjSug(d,b){const s=cjSub(d,b.id),p=+b.p||0;if(s&&s.sg)return{v:+s.sg[0]||0,ot:s.sg[1]?1:0};if(!b.lt||!p)return{v:p,ot:0};const st=cjGoT(d,b.id)||new Date(d+'T'+b.t+':00').getTime(),el=((s?s.t:Date.now())-st)/6e4,m=+(b.m0||b.m)||30;
  if(s&&s.bx){const[n,t]=s.bx;if(n>=t&&el<=m)return{v:p,ot:1};return{v:n?Math.max(1,Math.min(p-1,Math.round(p*n/t))):0,ot:0}}   /* Misi Buku: markah ikut muka surat siap */
  if(el<=m)return{v:p,ot:1};if(el<=2*m+15)return{v:Math.max(1,Math.round(p*.6)),ot:0};return{v:Math.max(1,Math.round(p*.2)),ot:0}}
function cjDecide(d,id,ok,c,vo,xt,lie){const D=hpDoc();if(!D||!D.cj)return 0;const b=cjB(d,id)||{n:'Blok',p:0};
  D.cjd=D.cjd||{};const dd=D.cjd[d]=D.cjd[d]||{};let v=0;
  if(ok){const sg=b.lt?cjSug(d,b):{v:+b.p||0,ot:0},pv=vo!=null?+vo:sg.v;dd[id]={s:'ok',t:Date.now(),w:hpWho(),v:0,ot:sg.ot&&pv>=(+b.p||0)?1:0};xt=Math.max(0,Math.min(20,+xt||0));v=cjAdd(D,'cj:'+d+':'+id,pv+xt,'Cuti · '+b.n+(xt?' · ⭐ extra +'+xt:''),d);dd[id].v=v;if(xt&&v>pv)dd[id].x=v-pv;cjBonus(D,d)}
  else{dd[id]={s:'no',t:Date.now(),w:hpWho(),c:c||''};if(lie)dd[id].lie=1}
  return v}
function cjUndo(d,id){const D=hpDoc();if(!D)return;const dd=(D.cjd||{})[d]||{};delete dd[id];
  D.log=(D.log||[]).filter(e=>e.ref!=='cj:'+d+':'+id);
  if(!cjFullDay(d))D.log=D.log.filter(e=>e.ref!=='cj:'+d+':full');
  if(cjDay(d,true).filter(b=>b.lt&&(dd[b.id]||{}).ot).length<3)D.log=D.log.filter(e=>e.ref!=='cj:'+d+':kombo');
  const wk=cjWk(d);let n=0;for(let i=0;i<7;i++)if(D.log.some(e=>e.ref==='cj:'+cjAddD(wk,i)+':full'))n++;
  if(n<5)D.log=D.log.filter(e=>e.ref!=='cj:wk:'+wk)}

/* ---------- Misi Camp Askar (6 Dis 2026, Mira): camp memang dah tetap, meter ni untuk semangat ---------- */
const cjImg=k=>{const id=((FM('maliq')||{}).cjimg||{})[k];return id?bUrl({id}):''};   /* gambar Codex dari gambar Maliq, simpan dalam Drive app (family/maliq .cjimg) */
window.cjImg=cjImg;
const cjCamp=()=>{const C=cjD();return C?(C.camp||CJ_CAMP):null};   /* data lama tanpa camp: guna lalai supaya kad tetap nampak */
function cjCampPts(){const K=cjCamp(),D=hpDoc();if(!K||!D)return 0;const a=cjT12(K.s)-432e5,b=cjT12(K.e)+432e5;
  return(D.log||[]).filter(e=>{const t=e.wt||e.t;return t>=a&&t<b}).reduce((s2,e)=>s2+(+e.v||0),0)}
const cjRk=p=>{let i=0;CJ_RK.forEach((r,j)=>{if(p>=r[1])i=j});return i};
function cjCampCard(kid){const K=cjCamp();if(!K)return'';const d=cjToday();if(d<cjAddD(K.s,-7)||d>K.d)return'';
  const p=Math.max(0,cjCampPts()),tg=+K.tg||550,i=cjRk(p),left=Math.max(0,tg-p),dl=Math.max(0,Math.round((cjT12(K.d)-cjT12(d))/864e5)),dr=Math.max(1,Math.round((cjT12(K.e)-cjT12(d<K.s?K.s:d))/864e5)+1);
  const nx=CJ_RK[i+1],msg=d>K.e?(left?'Camp dah dekat. Kamu tetap pergi, hebat usaha kamu!':'KAPTEN MALIQ! Sedia untuk camp!'):left?`Kapten perlu <b>${Math.ceil(left/dr)} mata sehari</b> lagi. Kau boleh, askar!`:'<b>KAPTEN!</b> Misi berjaya, askar!';
  let h=`<div class="card cjcamp" data-ck="cjcamp"><div class="cjc-h"><span class="cjc-f" aria-hidden="true"><img src="img/hq/kem-askar.webp" alt="" onerror="this.replaceWith('⛺')"></span><div><span class="cjc-t">MISI CAMP ASKAR</span><span class="cjc-s">${esc(CJ_RK[i][0])}${nx?' · lagi '+(nx[1]-p)+' ke '+esc(nx[0]):''}</span></div><span class="cjc-d"><b>${dl}</b>hari lagi</span></div>
   <div class="cjc-rk">${CJ_RK.map((r,j)=>`<span class="${j<=i?'on':''}${j===i?' now':''}${j===4?' cap':''}">${j===4&&cjImg('askar')?`<i class="pic" aria-hidden="true"><img src="${esc(cjImg('askar'))}" alt=""></i>`:`<i aria-hidden="true">${r[2]}</i>`}${j===4?'Kapten Maliq':esc(r[0])}<small>${r[1]}</small></span>`).join('')}</div>
   <div class="cjc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${tg}" aria-valuenow="${p}"><i style="width:${Math.min(100,p/tg*100).toFixed(1)}%"></i></div>
   <p class="cjc-m"><span>⚡ ${p} / ${tg}</span> ${msg}</p>`;
  if(kid&&d>=K.s&&d<=K.e){h+=`<button class="cjc-x" data-cj="xo">⚔️ Misi Tambahan</button>`;
    if(CJ.xo)h+=`<div class="cjc-xl">${CJ_X.map(x=>{const st=cjSt(d,x[0]);return`<div class="cjr cj-task"><span class="cjr-n">${esc(x[1])}<small>+${x[3]} · ${esc(x[2])}</small></span><span class="cjr-s">${st==='ok'?'<i class="ok">✓</i>':st==='wait'?'<i class="wt">⏳</i>':`<button class="cjmini" data-cj="xs|${x[0]}">DAH SIAP</button>`}</span></div>`}).join('')}</div>`}
  return h+`</div>`}
/* bendera Kem Askar atas jalan Hero Points (hero.js panggil) */
function cjCampAt(pos){const K=cjCamp();if(!K||cjToday()>K.d)return null;const p=Math.max(0,cjCampPts());return{at:Math.max(0,pos-Math.min(p,pos))+(+K.tg||550),ok:p>=(+K.tg||550)}}
window.cjCampAt=cjCampAt;
/* ---------- Mengaji: Al-Waqiah pagi + Muqaddam 3 surah sehari (6 Dis 2026, Mira) ----------
   Muqaddam = Al-Fatihah, kemudian An-Nas hingga An-Naba' (38 surah). Surah dikira siap bila blok
   "Mengaji Muqaddam" hari dia dibaca disahkan Mama / Papa. Khatam sebelum malam 31 Dis = tengok fireworks di hotel.
   Lepas khatam, mengaji pagi tukar ke Al-Quran (sambung dari Al-Baqarah). Data kid: p-maliq-cj .qr {m:{surah:tarikh}, q:{s,a}} */
const CJ_MQ=[[1,'Al-Fatihah',7],[114,'An-Nas',6],[113,'Al-Falaq',5],[112,'Al-Ikhlas',4],[111,'Al-Masad',5],[110,'An-Nasr',3],[109,'Al-Kafirun',6],[108,'Al-Kauthar',3],[107,"Al-Ma'un",7],[106,'Quraisy',4],[105,'Al-Fil',5],[104,'Al-Humazah',9],[103,"Al-'Asr",3],[102,'At-Takathur',8],[101,"Al-Qari'ah",11],[100,"Al-'Adiyat",11],[99,'Az-Zalzalah',8],[98,'Al-Bayyinah',8],[97,'Al-Qadr',5],[96,"Al-'Alaq",19],[95,'At-Tin',8],[94,'Asy-Syarh',8],[93,'Ad-Duha',11],[92,'Al-Lail',21],[91,'Asy-Syams',15],[90,'Al-Balad',20],[89,'Al-Fajr',30],[88,'Al-Ghasyiyah',26],[87,"Al-A'la",19],[86,'At-Tariq',17],[85,'Al-Buruj',22],[84,'Al-Insyiqaq',25],[83,'Al-Mutaffifin',36],[82,'Al-Infitar',19],[81,'At-Takwir',29],[80,"'Abasa",42],[79,"An-Nazi'at",46],[78,"An-Naba'",40]];
const CJ_MQR={n:'Tengok fireworks di hotel',ic:'🎆',by:'2026-12-31'};
const CJ_SN={56:["Al-Waqi'ah",96],2:['Al-Baqarah',286],3:['Ali Imran',200],4:["An-Nisa'",176]};
const cjSn=n=>{const m=CJ_MQ.find(x=>x[0]===n);return m?[m[1],m[2]]:CJ_SN[n]||['Surah '+n,0]};
/* 8 Dis 2026 (Mira): surah yang dibaca dalam Journal Ibadah (well/bk-jr-maliq .m, Mac mini tulis, tablet baca sahaja) dikira sekali; bacaan tablet menang. Tetap perlu Mama / Papa sahkan blok hari tu */
const cjQr=()=>{const q=cjK().qr||{};return{...q,m:{...((WL()['bk-jr-'+CJK]||{}).m||{}),...(q.m||{})}}};
function cjMqBid(d){const b=cjDay(d,true).find(z=>z.qr==='m');return b?b.id:''}
/* ok = disahkan · wait = dihantar · rd = dibaca belum hantar / ditolak · '' = belum */
function cjMqSt(n){const d=(cjQr().m||{})[n];if(!d)return'';const id=cjMqBid(d),s=id?cjSt(d,id):'';return s==='ok'?'ok':s==='wait'?'wait':'rd'}
const cjMqDone=()=>CJ_MQ.filter(x=>cjMqSt(x[0])==='ok').length;
const cjMqKhatam=()=>cjMqDone()>=CJ_MQ.length;
function cjMqToday(d){const M=cjQr().m||{},pick=CJ_MQ.filter(x=>M[x[0]]===d);
  for(const x of CJ_MQ){if(pick.length>=3)break;if(pick.includes(x))continue;const st=cjMqSt(x[0]);if(st!=='ok'&&st!=='wait')pick.push(x)}
  return pick.sort((a,b)=>CJ_MQ.indexOf(a)-CJ_MQ.indexOf(b))}
const cjBn=b=>b.qr==='w'&&cjMqKhatam()?'Mengaji Al-Quran':b.rn||b.n;
function cjQrBtns(d,b){const M=cjQr().m||{};
  if(b.qr==='w'){if(cjMqKhatam()){const q=cjQr().q||{},s=+q.s||2;return`<div class="cjqr"><button class="cjqb" data-cj="rd|q|${s}">${cjStk('mengaji','sm')}BUKA AL-QURAN · ${esc(cjSn(s)[0])}</button></div>`}
    return`<div class="cjqr"><button class="cjqb" data-cj="rd|w|56">${cjStk('mengaji','sm')}BUKA SURAH AL-WAQIAH</button></div>`}
  if(cjMqKhatam())return`<div class="cjqr"><p class="cjqk">🎉 Muqaddam dah khatam! Malam ni ulang surah kegemaran kamu.</p></div>`;
  return`<div class="cjqr">${cjMqToday(d).map(x=>{const st=cjMqSt(x[0]),rd=M[x[0]]===d;return`<button class="cjqb ${rd?'rd':''} ${st}" data-cj="rd|m|${x[0]}|${d}"><i>${st==='ok'?'✓':rd?'✓':'📿'}</i><span>${esc(x[1])}<small>${x[2]} ayat${rd?' · dah baca':' · BUKA'}</small></span></button>`}).join('')}</div>`}
function cjMqCard(kid){const C=cjD();if(!C)return'';const d=cjToday();if(d>'2027-01-03'||d<cjAddD(C.start,-7))return'';
  const n=cjMqDone(),tot=CJ_MQ.length,left=tot-n,dl=Math.max(0,Math.round((cjT12(CJ_MQR.by)-cjT12(d))/864e5)),late=d>CJ_MQR.by&&left;
  const pace=left?Math.ceil(left/Math.max(1,dl)):0;
  const dots=CJ_MQ.map((x,i)=>{const st=cjMqSt(x[0]);return`<span class="cjmd ${st}" title="${esc(x[1])}">${st==='ok'?'✓':i+1}</span>`}).join('');
  return`<div class="card cjmq" data-ck="cjmq"><div class="cjmq-h">${cjStk('mengaji','')}<div><span class="cjmq-t">MISI MUQADDAM</span><span class="cjmq-s">${n} / ${tot} surah${left?' · lagi '+left:''}</span></div><span class="cjmq-r"><b>${CJ_MQR.ic}</b>${left?dl+' hari':'DAPAT!'}</span></div>
   <div class="cjc-bar cjmq-bar"><i style="width:${(n/tot*100).toFixed(1)}%"></i></div>
   <div class="cjmq-d">${dots}<span class="cjmd gift">${CJ_MQR.ic}</span></div>
   ${kid&&left&&cjMe()?(()=>{const d0=cjToday(),M=cjQr().m||{};return`<div class="cjqr">${cjMqToday(d0).map(x=>{const rd=M[x[0]]===d0;return`<button class="cjqb ${rd?'rd':''}" data-cj="rd|m|${x[0]}|${d0}"><i>${rd?'✓':'📿'}</i><span>${esc(x[1])}<small>${x[2]} ayat${rd?' · dah baca':' · BUKA'}</small></span></button>`}).join('')}</div>`})():''}<p class="cjmq-m">${!left?`<b>KHATAM MUQADDAM!</b> Hadiah: ${esc(CJ_MQR.n)} ${CJ_MQR.ic}. Esok pagi mula Al-Quran.`:late?'Sambung terus sampai khatam, kamu hampir sampai!':`Habiskan sebelum <b>malam 31 Disember</b> = <b>${esc(CJ_MQR.n)} ${CJ_MQR.ic}</b>. ${pace<=3?'3 surah sehari, kamu on track!':'Perlu '+pace+' surah sehari.'}`}</p></div>`}
window.cjMqCard=cjMqCard;
/* pembaca penuh skrin = quran-kanak.js (sama dengan Journal Ibadah): m 'w' Al-Waqiah · 'm' Muqaddam · 'b' surah Muqaddam baca sahaja (tiada tanda) · 'q' Al-Quran (ingat ayat terakhir dalam data); 'w' / 'm' ingat dalam tablet (ingat) dan tanya Sambung / Mula semula */
function cjRdOpen(m,s,d){s=+s;const dd=/^\d{4}-\d\d-\d\d$/.test(d||'')?d:cjToday(),q=cjQr().q||{};
  const saveQ=(su,a)=>{const P=cjKW();P.qr=P.qr||{};P.qr.q={s:su,a};cjSaveK()};
  const hujung=m==='m'?{t:(cjQr().m||{})[s]===dd?'✓ DAH BACA':'✓ DAH BACA SURAH NI',fn:()=>{const P=cjKW();P.qr=P.qr||{};P.qr.m=P.qr.m||{};P.qr.m[s]=dd;cjSaveK();cjBoom();
      const nx=cjMqToday(dd).find(x=>(cjQr().m||{})[x[0]]!==dd);if(nx)return cjRdOpen('m',nx[0],dd);render();if(dd===cjToday())cjAuto('m')}}
    :m==='w'?{t:'✓ DAH HABIS BACA',fn:()=>{render();cjAuto('w')}}
    :m==='q'&&s<114?{t:'Surah seterusnya ›',fn:()=>{saveQ(s+1,0);cjRdOpen('q',s+1)}}:null;
  QKanak.buka({s,nama:cjSn(s)[0],ingat:m==='q'?'':'h:'+m+':'+s,i:m==='q'&&+q.s===s?+q.a||0:0,hujung,sandaran:apMqLoad,tutup:i=>{if(m==='q'&&i>=0)saveQ(s,i);render()}})}
function cjBoom(){const c=document.createElement('div');c.className='cjboom';c.innerHTML=cjConfetti(40);document.body.appendChild(c);setTimeout(()=>c.remove(),3600)}
/* ---------- tablet Maliq ---------- */
function cjKid(){if(!cjMe()||!S.ready)return'';const C=cjD();if(!C)return'';const d=cjToday();
  const nb=cjPushBtn('kid');
  if(d<C.start){const n=Math.round((cjT12(C.start)-cjT12(d))/864e5);if(n>7)return'';
    return`<div class="card cjk" data-ck="cjk"><div class="cjk-h"><span class="cjk-t">CUTI HERO</span></div><p class="cjsoon">Cuti mula <b>${esc(fmtD(C.start))}</b> · lagi ${n} hari!</p><p class="note">Setiap misi siap = Hero Points. Mama dan Papa sahkan.</p>${nb}</div>`}
  if(d>C.end){const r=cjRun();return r?`<div class="card cjk" data-ck="cjk">${r}</div>`:''}   /* timer yang masih jalan lepas cuti tamat */
  if((C.free||{})[d])return`<div class="card cjk" data-ck="cjk"><div class="cjk-h"><span class="cjk-t">HARI BEBAS!</span></div><p class="cjsoon">Hari ni tiada jadual. Seronok dengan keluarga!</p>${cjRun()}${nb}</div>`;
  const L=cjDay(d),{c,nx}=cjCur(L),m=cjNowMin(),wn=cjWeekName(d),pts=cjDayPts(d),mx=cjMax(d);
  /* 6 Dis 2026 (Mira): garis masa B + misi SEKARANG gergasi (gaya C), semua besar */
  let h=`<div class="card cjk cjk2" data-ck="cjk"><div class="cjk-h"><span class="cjk-t">CUTI HERO${wn?' · '+esc(wn.toUpperCase()):''}</span><span class="cjk-p">⚡ ${pts} / ${mx}</span></div>`+cjRun()+ktBar()+cjMulaCard(d,L);
  if(c){const ov=c.xt?m-cjMin(c.t)-(+c.m0||0):0,end=cjMin(c.t)+(c.lt?Math.max(+c.m0||0,0):+c.m||0),left=Math.max(0,end-m),et=pad(Math.floor(end/60))+':'+pad(end%60);
    h+=`<div class="cjbig2 cj-${c.k}">${cjStk(cjIk(c),'xl')}<div class="cjb2-m"><span class="cjnow-l">SEKARANG · ${cjTs(c.t)} – ${cjTs(et)}</span><b class="cjb2-n">${esc(cjBn(c))}</b>${c.k==='task'?`<span class="cjb2-p">+${c.p} HERO POINTS</span>`:''}<span class="cjnow-d">${esc(c.d||'')}</span>
      ${ov>0?`<span class="cjclock cjov">Lebih ${Math.max(1,Math.floor(ov))} minit</span>`:`<span class="cjclock" id="cj-clock" data-end="${end}">${cjClk(left)}</span>`}<span class="cjnow-left" id="cj-left" hidden></span><div class="cjtbar" aria-hidden="true"><i id="cj-tbar" style="width:${Math.min(100,left/Math.max(1,+c.m||1)*100).toFixed(1)}%"></i></div>
      ${c.lt?`<p class="cjlt">⚡ Siap dalam masa = <b>+${c.p} penuh</b>. Lewat = markah dipotong. 3 latihan on time = Kombo +3!</p>`:''}</div>
      <div class="cjb2-a">${c.k==='task'?cjTaskAct(d,c,true):c.k==='play'?cjPlayBoard(d,c):''}${cjPzRow(d,c)}</div></div>`}
  else h+=`<div class="cjbig2 cj-rest">${cjStk(nx?cjIk(nx):'tidur','xl')}<div class="cjb2-m"><b class="cjb2-n">${nx?'Rehat dulu':'Hari dah habis!'}</b><span class="cjnow-d">${nx?'Misi seterusnya pukul '+cjTm(nx.t)+': '+esc(nx.n):'Tidur awal, esok ada misi baru.'}</span></div></div>`;
  h+=`<div class="cjbp"><span class="cjbp-l">⭐ Bonus hari ni</span>${CJ_BP.map(x=>{const st=cjSt(d,x[0]);return`<button class="cjbpp ${st}" data-cj="bp|${x[0]}" ${st==='ok'||st==='wait'?'disabled':''}>${cjStk(x[2],'sm')}${esc(x[1])} <b>${st==='ok'?'✓':st==='wait'?'⏳':'+'+x[3]}</b></button>`}).join('')}</div>`;
  h+=`<div class="cjtl">`+L.map(b=>{const s0=cjMin(b.t),past=m>=s0+(+b.m||0),now=c&&c.id===b.id,st=b.k==='task'?cjSt(d,b.id):'',nt=b.lt&&!past&&!cjGoT(d,b.id);
    if(b.k!=='task')return`<div class="cjtr ${(b.pz||[]).length?'cjsl':'cjmn'} ${past?'past':''} ${now?'on':''}"><span class="cjtt">${cjTs(b.t)}</span><div class="cjtc">${cjStk(cjIk(b),(b.pz||[]).length?'':'sm')}<span class="cjtn">${esc(b.n)}</span><i class="ty">${CJ_TY[b.k]}</i>${cjPzRow(d,b)}</div></div>`;
    const miss=past&&(st===''||st==='no');
    const act=st==='ok'?`<span class="cjtb ok">✓</span>`:st==='wait'?`<span class="cjtb wt">⏳</span>`:b.wt!=null?`<button class="cjtb go" data-cj="mula|${d}|${b.id}">▶ MULA</button>`:now?`<span class="cjtb nw">SEKARANG</span>`:miss?`<button class="cjtb go" data-cj="fin|${d}|${b.id}">DAH SIAP</button>`:st==='x'?`<span class="cjtb later">✕</span>`:st==='no'?`<span class="cjtb no">↺</span>`:`<span class="cjtb later">Nanti</span>`;
    const qb=b.qr==='m'&&miss&&!now?cjQrBtns(d,b):'';
    return`<div class="cjtr ${st==='ok'?'done':''} ${now?'on':''} ${past?'past':''}"><span class="cjtt">${cjTs(b.t)}</span><div class="cjtc">${cjStk(cjIk(b))}<div class="cjtm"><b class="cjtn">${esc(cjBn(b))}</b><span class="cjtp">${cjGot(d,b)}${b.lt?' ⏱':''}</span>${st==='ok'||st==='wait'||nt?'':cjGoBtn(d,b)}</div>${act}${cjPzRow(d,b)}</div></div>`+qb}).join('')+`</div>`;
  return h+nb+`<p class="note">Tekan pil bila mula buat, tekan DAH SETTLE bila siap. Boleh buat dua sekali. Mama atau Papa akan sahkan, baru Hero Points masuk.</p></div>`}
function cjClk(l){const sec=Math.max(0,Math.ceil(l*60-1e-6));return Math.floor(sec/60)+':'+pad(sec%60)}
setInterval(()=>{const e=document.getElementById('cj-clock');if(!e)return;const l=+e.dataset.end-cjNowMin();e.textContent=cjClk(l);if(l<=0&&!e.dataset.done){e.dataset.done=1;setTimeout(()=>render(),1200)}},1000);
function cjPlayBoard(d,b){const C=cjD(),mk=(C&&C.mk&&C.mk.length?C.mk:CJ_MK),cur=cjPl(d,b.id);
  return`<p class="cjq">${cur?'Kamu pilih: <b>'+esc(cur)+'</b>. Tukar?':'Nak main apa?'}</p><div class="cjmk">${mk.slice(0,8).map((m,i)=>`<button class="cjmkb" data-cj="pl|${d}|${b.id}|${i}" aria-pressed="${cur===m}">${esc(m)}</button>`).join('')}</div>`}
function cjTaskAct(d,b,big){const st=cjSt(d,b.id),x=(cjDec()[d]||{})[b.id];
  const otak=b.qr&&big?cjQrBtns(d,b):big&&b.lt&&(!b.bl||b.ra)&&cjGoBtn(d,b)?`<div class="cjotak">${cjGoBtn(d,b,1)}</div>`:big&&(b.bl||/otak/i.test(b.n))?`<div class="cjotak"><button class="cjob y" data-cj="otak|sb">📘 Semak buku</button><button class="cjob b" data-cj="otak|lt">📝 Latihan app</button></div>`:big&&(b.dr||/diari/i.test(b.n))?`<div class="cjotak"><button class="cjob y" data-dr="open|${b.dr||'w'}">📔 Buka Diari Hero</button></div>`:'';
  if(st==='ok')return`<p class="cjok">✓ JOB WELL DONE! +${x&&x.v!=null?x.v:b.p}${x&&x.x?` ⭐ extra +${x.x}`:''}</p>`+(big?cjMore(d,b):'')+otak;
  if(st==='wait')return`<p class="cjwait">⏳ Dah hantar. Tunggu Mama / Papa sahkan.</p>`+(big?cjMore(d,b):'')+otak;
  if(st==='x')return`<p class="cjno">✕ Tak buat${x&&x.w?' · '+esc(x.w):''}</p>`;
  const no=st==='no'?`<p class="cjno">↺ ${esc((x&&x.c)||'Cuba lagi')}${x&&x.w?' · '+esc(x.w):''}</p>`:'';
  const sp=cjSteps(b),tk=cjStp(d,b.id),M=cjQr().m||{},mq=b.qr==='m'&&!cjMqKhatam()?cjMqToday(d):[],all=sp.every((_,i)=>tk[i])&&mq.every(x=>M[x[0]]===d);
  const bq=typeof bxIsB==='function'&&bxIsB(b)&&d===cjToday()?bxCnt(b.id):null;
  const steps=sp.length&&!(bq&&bq[1])?`<div class="cjsteps">${sp.map((z,i)=>`<button class="cjstep" data-cj="stp|${d}|${b.id}|${i}" aria-pressed="${!!tk[i]}"><i>${tk[i]?'✓':i+1}</i>${esc(z)}</button>`).join('')}</div>`:'';
  const tools=big?`<div class="cjtools"><button class="cjtool" data-cj="focus|${d}|${b.id}">🎯 Mod Fokus</button><button class="cjtool help" data-cj="help|${d}|${b.id}">🆘 Tolong aku</button></div>`:'';
  if(bq&&bq[0]<bq[1])return no+otak+`<p class="cjtg">${bq[0]} / ${bq[1]} muka surat siap. Siap semua, app hantar sendiri.</p>`+tools;
  return no+steps+otak+`<button class="cjdone" data-cj="fin|${d}|${b.id}" ${all||(bq&&bq[1])?'':'disabled'}>${all||(bq&&bq[1])?'DAH SIAP!':mq.length?'Baca 3 surah dulu':'Tick semua langkah dulu'}</button>`+tools}
/* DAH SIAP (7 Dis 2026, Mira): satu tekan = terus dihantar untuk disahkan + confetti, kemudian SATU pop up Cikgu Hero "Okay ke, Maliq?" */
function cjFin(d,id,n,p,nt,q){const st=cjSt(d,id);if(st==='ok'||st==='wait')return false;const P=cjKW();(P.sub[d]=P.sub[d]||{})[id]={t:Date.now(),mo:'',nt:String(nt||'').slice(0,120),n,p:+p||0};const bx=typeof bxSub==='function'?bxSub(d,id):null;if(bx)P.sub[d][id].bx=bx;   /* Misi Buku: [muka surat siap, jumlah] */
  {const B=cjFind(d,id);if(B&&B.lt){const g=cjSug(d,B);P.sub[d][id].sg=[g.v,g.ot]}}
  cjSaveK();if(!q){cjBoom();cjPopShow({ty:'ask',d,id,n});const L=d===cjToday()&&cjDay(d).find(z=>z.id===id);if(L&&L.lt)cjPopShow({ty:'quiz',d,id})}return true}
/* AUTO SIAP (7 Dis 2026, Mira "buat semua"): kerja siap dalam app = blok hari ni dihantar sendiri. DAH SIAP kekal sebagai sandaran.
 * k: 'sifir' (Pop Quiz habis, atau 3 pusingan Raksasa 8/10 ke atas) · 'eja' · 'surah' (ulang surah / hantar rakaman / baca kuat) · 'w' Al-Waqiah · 'm' 3 surah Muqaddam · 'dw' diari ditulis · 'dv' diari dirakam.
 * Blok lt mesti dah MULA; yang lain mesti dah sampai masanya. once = jangan hantar semula blok yang ditolak. */
const CJ_AU={sifir:b=>!!b.lt&&/sifir|quiz/i.test(cjBn(b)),eja:b=>!!b.lt&&/eja/i.test(cjBn(b)),surah:b=>!!b.lt&&/surah|baca/i.test(cjBn(b)),topeng:b=>!!b.lt&&/topeng/i.test(cjBn(b)),otak:b=>!!b.lt&&/otak/i.test(cjBn(b)),w:b=>b.qr==='w',m:b=>b.qr==='m',dw:b=>b.dr==='w'||(!b.dr&&/diari/i.test(b.n)&&!/kamera/i.test(b.n)),dv:b=>b.dr==='v'||(!b.dr&&/diari/i.test(b.n)&&/kamera/i.test(b.n))};
/* aktiviti sebenar dari kunci + catatan (10 Dis 2026): blok pusingan hanya siap dengan aktiviti dia sendiri */
const cjAct=(k,nt)=>{nt=String(nt||'');return k==='sifir'?(/^pop quiz/i.test(nt)?'quiz':'sifir'):k==='surah'?(/^(baca kuat|habis baca)/i.test(nt)?'baca':'surah'):k}
function cjAutoB(k,once,nt){const d=cjToday(),act=cjAct(k,nt);return cjMe()&&cjOn(d)?cjDay(d).find(b=>b.k==='task'&&CJ_AU[k](b)&&(!b.ra||b.ra.k===act)&&(once?['']:['','no']).includes(cjSt(d,b.id))&&(b.lt?!!cjGoT(d,b.id):cjMin(b.t)<=cjNowMin()))||null:null}
function cjAuto(k,nt,once){const b=cjAutoB(k,once,nt);if(!b)return cjExtra(k,nt);const d=cjToday();   /* tunggu simpanan lain siap dulu supaya snapshot tak tindih */
  Promise.race([Promise.all(Object.values(Q)),new Promise(r=>setTimeout(r,4000))]).then(()=>{if(cjAutoB(k,once,nt)&&cjFin(d,b.id,cjBn(b),b.p,nt))render()})}
/* siap awal (10 Dis 2026, Mira): latihan SEKARANG dah dihantar tapi masa belum habis = aktiviti Markas Hero lain dapat +CJ_XA, sekali setiap jenis setiap blok */
function cjXaB(){const d=cjToday();if(!cjMe()||!cjOn(d))return null;const c=cjCur(cjDay(d)).c;return c&&c.lt&&['wait','ok'].includes(cjSt(d,c.id))?c:null}
const cjXaId=(c,k)=>'xa-'+k+'-'+c.id;
function cjExtra(k,nt){const c=cjXaB();if(!c)return;const a=CJ_RA.find(z=>z.k===cjAct(k,nt));if(!a)return;
  const id=cjXaId(c,a.k),d=cjToday();if(cjSt(d,id))return;setTimeout(()=>{if(cjFin(d,id,'Extra · '+a.n,CJ_XA,nt))render()},600)}
function cjMore(d,b){if(d!==cjToday()||!b.lt)return'';const c=cjXaB();if(!c||c.id!==b.id)return'';const left=Math.floor(cjMin(c.t)+(+c.m||0)-cjNowMin());if(left<3)return'';
  const own=b.ra?b.ra.k:'',L=CJ_RA.filter(a=>a.k!==own&&!(a.k==='quiz'&&own==='sifir')),done=a=>!!cjSt(d,cjXaId(c,a.k));
  return`<div class="cjmore"><p class="cjmore-t">⏰ Masa masih ada <b>${left} minit</b>! Pilih misi lain · <b>+${CJ_XA}</b> setiap satu</p><div class="cjmore-g">${L.map(a=>`<button class="cjmore-b ${done(a)?'on':''}" ${done(a)?'disabled':`data-cj="ra|${a.k}"`}>${cjStk(a.ik,'sm')}<span>${esc(a.n)}</span><b>${done(a)?'✓':'+'+CJ_XA}</b></button>`).join('')}</div></div>`}
function cjRaGo(k){if(typeof AP!=='object')return;const go=v=>{S.main='kap';AP.sh=null;Object.assign(AP,v);window.scrollTo(0,0);render(true)};
  if(k==='sifir')return go({v:'sifir',g:null,sel:null,sm:'blitz'});if(k==='quiz')return go({v:'quiz',q:null});if(k==='surah')return go({v:'surah'});
  if(k==='eja'&&typeof ejOpen==='function')return ejOpen();if(k==='topeng'&&typeof ktPlay==='function')return ktPlay('');if(k==='otak'&&window.blOpen)return blOpen('home');
  if(k==='baca'){S.main='kbc';window.scrollTo(0,0);return render(true)}}
function cjAutoSf(ok){if(ok<8)return;if(!cjAutoB('sifir',0,'Raksasa'))return cjExtra('sifir','Raksasa Sifir '+ok+'/10');const d=cjToday(),P=cjKW(),n=(P.az&&P.az.d===d?+P.az.sf||0:0)+1;P.az={d,sf:n>=3?0:n};cjSaveK();if(n>=3)cjAuto('sifir','Raksasa Sifir 3 pusingan');else toast('Raksasa Sifir '+n+' / 3 pusingan. Sambung!')}
function cjFinBlk(d,id){const b=cjDay(d).find(q=>q.id===id);if(!b)return false;const tk=cjStp(d,id);
  const past=d<cjToday()||cjNowMin()>=cjMin(b.t)+(+b.m||0);   /* kad lewat tiada senarai langkah, jadi satu tekan sahaja */
  if(!past&&d===cjToday()&&typeof bxIsB==='function'&&bxIsB(b)){const[n,t]=bxCnt(id);if(n<t){toast('Tinggal '+(t-n)+' muka surat lagi.');return false}return cjFin(d,id,cjBn(b),b.p)}
  if(!past&&!cjSteps(b).every((_,i)=>tk[i])){toast('Tick semua langkah dulu.');return false}
  if(b.qr==='m'&&!cjMqKhatam()&&!cjMqToday(d).every(q=>(cjQr().m||{})[q[0]]===d)){toast('Baca 3 surah Muqaddam dulu.');return false}
  return cjFin(d,id,cjBn(b),b.p)}
/* jawapan pop up: 'b' okay, 'c' tak okay (nt = sebab, boleh kosong) */
function cjFb(o,mo,nt,mic){const P=cjKW(),x=(P.sub[o.d]||{})[o.id];nt=String(nt||'').trim().slice(0,300);if(x){x.mo=mo;if(nt)x.nt=(x.nt?x.nt+' · ':'')+nt}
  if(mo==='c'){P.fb=(P.fb||[]).concat([{id:newId(),t:Date.now(),d:o.d,b:o.id,n:o.n,nt,m:mic?1:0}]).slice(-200)}cjSaveK()}
function cjAsk(o){const el=document.createElement('div');el.id='cjpop';el.className='cjpop cj-sent cjask';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Okay ke, Maliq?');
  const hero=m=>typeof blHero==='function'?blHero(m,'pop'):'';let rec=null,mic=0,bad=0,end=0;
  el.innerHTML=`<div class="cjrays" aria-hidden="true"></div><div class="cjbox"><button class="cjax" data-a="x" aria-label="Tutup">✕</button><div class="cja1">${hero('cheer')}<span class="cjbig">OKAY KE, MALIQ?</span><span class="cjsub">${esc(o.n)} dah dihantar. Mama / Papa akan sahkan.</span><button class="cjgo" data-a="ok">😀 OKAY!</button><button class="cjno2" data-a="no">😩 TAK OKAYLAH</button></div>
   <div class="cja2" hidden>${hero('talk')}<label class="cjbig" for="cj-why">KENAPA?</label><textarea id="cj-why" rows="3" maxlength="300" placeholder="Tulis kat sini, atau tekan CAKAP" autocomplete="off"></textarea><button class="cjmic" data-a="mic" aria-pressed="false">🎤 CAKAP</button><span class="cjmich" aria-live="polite"></span><button class="cjgo" data-a="send">BERITAHU MAMA & PAPA</button></div></div>`;
  document.body.appendChild(el);cjSound('win');const q=z=>el.querySelector(z),ta=q('#cj-why'),mb=q('.cjmic'),mh=q('.cjmich');
  const stop=()=>{const r=rec;rec=null;if(r){r.onresult=r.onerror=r.onend=null;try{r.abort()}catch(_){}}mb.setAttribute('aria-pressed','false');mb.textContent='🎤 CAKAP'};
  const noMic=()=>{stop();mh.textContent='Tekan kotak, kemudian tekan mic 🎤 pada papan kekunci untuk cakap.';ta.focus()};
  const talk=()=>{if(rec){stop();mh.textContent='';return}const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return noMic();
    const base=ta.value.trim();try{rec=new SR();rec.lang='ms-MY';rec.continuous=true;rec.interimResults=true;
      rec.onresult=e=>{let t='';for(let i=0;i<e.results.length;i++)t+=(t?' ':'')+e.results[i][0].transcript.trim();ta.value=((base?base+' ':'')+t).slice(0,300);if(t)mic=1};
      rec.onerror=e=>{if(e.error==='no-speech'){stop();mh.textContent='Tak dengar lagi. Tekan CAKAP dan cuba sekali lagi.'}else noMic()};rec.onend=()=>{stop();mh.textContent=ta.value.trim()?'Dah siap cakap? Tekan butang bawah.':''};
      rec.start();mb.setAttribute('aria-pressed','true');mb.textContent='⏹ BERHENTI';mh.textContent='Cakaplah, Cikgu Hero dengar…'}catch(_){noMic()}};
  if(o.what){q('.cja1').hidden=true;q('.cja2').hidden=false;q('.cja2 label').textContent='TOLONG BONDA BUAT APA?';q('[data-a=send]').textContent='HANTAR';el.setAttribute('aria-label','Tolong Bonda buat apa?')}
  const hid=()=>{if(document.hidden&&rec){stop();mh.textContent=''}};document.addEventListener('visibilitychange',hid);
  const close=()=>{if(end)return;end=1;stop();document.removeEventListener('visibilitychange',hid);el.classList.add('out');setTimeout(()=>{el.remove();render();cjNext()},220)};
  el.addEventListener('click',e=>{e.stopPropagation();const t=e.target.closest('[data-a]');if(!t||end)return;const a=t.dataset.a;
    if(o.what&&a==='send'){const v=ta.value.trim();if(!v){mh.textContent='Tulis atau cakap, atau tekan ✕ untuk keluar.';return}close();o.what(v)}
    else if(o.what&&a==='x'){close();o.what('',1)}
    else if(a==='ok'){cjFb(o,'b','');close()}
    else if(a==='no'){bad=1;q('.cja1').hidden=true;q('.cja2').hidden=false;el.setAttribute('aria-label','Kenapa?')}
    else if(a==='mic')talk();
    else if(a==='send'){cjFb(o,'c',ta.value,mic);close()}
    else if(a==='x'){if(bad)cjFb(o,'c','');close()}})}

/* ---------- ibu bapa ---------- */
const cjWhen=t=>{const x=new Date(t);return pad(x.getHours())+':'+pad(x.getMinutes())};
function cjPendRows(list){return list.map(p=>{const key=p.d+'|'+p.id,b=cjB(p.d,p.id)||p,x=(cjDec()[p.d]||{})[p.id];
  const sg=b.lt?cjSug(p.d,b):null,vo=CJ.vo[key]!=null?CJ.vo[key]:sg?sg.v:null;
  const sel=sg?`<label class="cjvo">⏱ ${p.bx?p.bx[0]+' / '+p.bx[1]+' muka surat · ':''}${sg.ot?'On time ⚡':p.bx&&p.bx[0]<p.bx[1]?'Tak habis':'Lewat'} · markah <select class="txt sel" id="cjvo-${esc(p.d+p.id)}" data-cjvo="${esc(key)}">${(p.bx?Array.from({length:(+b.p||0)+1},(_,i)=>(+b.p||0)-i):[...new Set([+b.p||0,Math.max(1,Math.round((+b.p||0)*.6)),Math.max(1,Math.round((+b.p||0)*.2))])]).map(v=>`<option ${v===vo?'selected':''}>${v}</option>`).join('')}</select></label>`:'';
  return`<div class="cjp"><div class="cjp-m"><b>${esc(b.n)}</b> <span class="cjpts">+${(vo!=null?vo:+b.p||0)+(CJ.xt[key]||0)}</span>${sel}<small>${p.d===cjToday()?'':esc(dm(new Date(p.d+'T12:00')))+' · '}${cjWhen(p.t)}${p.mo?' '+CJ_MO[p.mo]:''}${cjMiTx(p)}${x&&x.s==='no'?' · hantar semula':''}</small>${p.nt?`<span class="cjnt">"${esc(p.nt)}"</span>`:''}</div>
   <div class="cjp-a"><button class="mini cjxsb" data-cj="xst|${p.d}|${p.id}" aria-pressed="${!!(CJ.xs[key]||CJ.xt[key])}" aria-label="Extra untuk ${esc(b.n)}">★${CJ.xt[key]?'+'+CJ.xt[key]:''}</button><button class="mini" data-cj="rej|${p.d}|${p.id}" aria-label="Minta buat lagi">✕</button><button class="mini hpyes" data-cj="ok|${p.d}|${p.id}" aria-label="Sahkan ${esc(b.n)}">✓</button></div>
   ${CJ.xs[key]||CJ.xt[key]?`<div class="cjxt"><span>⭐ Extra</span>${CJ_XT.map(n=>`<button data-cj="xt|${p.d}|${p.id}|${n}" aria-pressed="${CJ.xt[key]===n}">+${n}</button>`).join('')}</div>`:''}
   ${CJ.rej===key?`<div class="cjrej">${CJ_NO.map((r,i)=>`<button class="pill" data-cj="no|${p.d}|${p.id}|${i}">${esc(r)}</button>`).join('')}</div>`:''}</div>`}).join('')}
/* 8 Dis 2026 (Mira): Maliq tekan siap = pop up di phone ibu bapa (app terbuka, atau selepas tekan notifikasi). Terbaru dulu, extra satu tekan. NANTI = tutup sampai app dibuka semula / ada yang baru */
const CJ_XT=[1,2,3,5,10],cjPKey=p=>p.d+'|'+p.id+'|'+p.t;
function cjOkTick(){if(wkid()||!S.ready||document.hidden||!['mira','syafiq'].includes(wme())||(typeof pvOn==='function'&&pvOn()))return;const el=document.getElementById('cjokp');
  if(el){if(cjSt(el.dataset.d,el.dataset.id)!=='wait'){el.remove();cjOkTick()}return}
  if(!hpDoc()||!cjD()||CJ.ed||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||''))return;const L=cjPend().filter(p=>!CJ.nt[cjPKey(p)]);if(L.length)cjOkPop(L[L.length-1],L.length)}
function cjOkPop(p,n){const b=cjB(p.d,p.id)||p,key=p.d+'|'+p.id,max=+b.p||0,sg=b.lt?cjSug(p.d,b):null;let base=CJ.vo[key]!=null?CJ.vo[key]:sg?sg.v:max,xt=CJ.xt[key]||0;
  const el=document.createElement('div');el.id='cjokp';el.className='cjokp';el.dataset.d=p.d;el.dataset.id=p.id;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Sahkan kerja Maliq');
  const draw=()=>{el.innerHTML=`<div class="cjokb"><small>MALIQ DAH SIAP${n>1?' · '+n+' tunggu':''}</small><h2>${esc(b.n)}</h2><p>${p.d===cjToday()?'':esc(fmtD(p.d))+' · '}${cjWhen(p.t)}${cjMiTx(p)}${p.bx?' · '+p.bx[0]+' / '+p.bx[1]+' muka surat':''}${sg?(sg.ot?' · on time ⚡':' · lewat / tak habis'):''}</p>${p.nt?`<p class="cjnt">"${esc(p.nt)}"</p>`:''}
   ${sg?`<b class="cjokl">Markah</b><div class="cjokx">${[...new Set([max,Math.max(1,Math.round(max*.6)),Math.max(1,Math.round(max*.2)),sg.v])].sort((a,c)=>c-a).map(v=>`<button data-o="v|${v}" aria-pressed="${v===base}">${v}</button>`).join('')}</div>`:''}
   <b class="cjokl">⭐ Kerja bagus? Tambah extra</b><div class="cjokx">${CJ_XT.map(v=>`<button data-o="x|${v}" aria-pressed="${v===xt}">+${v}</button>`).join('')}</div>
   <button class="cjoky" data-o="ok">✓ SAHKAN +${base+xt}${xt?`<small>${base} + ${xt} extra</small>`:''}</button><div class="cjokf"><button class="cjokn" data-o="rej">✕ Tak buat</button><button class="cjokn" data-o="later">Nanti</button></div></div>`};
  draw();document.body.appendChild(el);
  el.addEventListener('click',e=>{e.stopPropagation();const t=e.target.closest('[data-o]');if(!t)return;const[a,v]=t.dataset.o.split('|');
    if(a==='x'){xt=xt===+v?0:+v;return draw()}if(a==='v'){base=+v;return draw()}
    if(a==='later')cjPend().forEach(q=>{CJ.nt[cjPKey(q)]=1});
    else if(cjSt(p.d,p.id)==='wait'){if(a==='ok')toast('Disahkan +'+cjDecide(p.d,p.id,true,'',base,xt)+'. Maliq nampak di tablet.');else if(a==='rej'){cjDecide(p.d,p.id,false,'Tak buat',null,null,true);toast('Maliq ditanda tak buat.')}
      delete CJ.vo[key];delete CJ.xt[key];hpSaveD()}
    el.remove();render(true);setTimeout(cjOkTick,350)})}
const cjLieSeen=new Set();
function cjLieTick(){
  if(!cjMe()||!S.ready||document.hidden||document.getElementById('cjlie'))return;
  for(const [d,dd] of Object.entries(cjDec())){
    for(const [id,r] of Object.entries(dd)){
      if(r.s!=='no'||r.lie!==1||cjSt(d,id)!=='no')continue;   /* dah hantar semula = tiada pop up */
      const key='homesyafiq:lie:'+cjPKey({d,id,t:r.t});
      if(cjLieSeen.has(key))continue;
      try{if(localStorage.getItem(key))continue}catch(_){}
      const n=(cjSub(d,id)||{}).n||(cjFind(d,id)||{}).n||'Kerja jadual';
      cjLiePop(key,n);
      return;
    }
  }
}
function cjLiePop(key,n){
  const el=document.createElement('dialog'),img=cjImg('nangis');
  el.id='cjlie';el.className='cjlie';el.setAttribute('aria-labelledby','cjlie-title');
  el.innerHTML=`<div class="cjliebox"><h2 id="cjlie-title">MENIPU BERDOSA MALIQ</h2>
    <p>Buat lagi, kena tolak markah.</p><strong>${esc(n)}</strong>
    <div class="cjliepic" aria-hidden="true">${img?`<img src="${esc(img)}" alt="">`:'😭'}</div>
    <button type="button" autofocus>Okay, saya faham</button></div>`;
  el.addEventListener('cancel',e=>e.preventDefault());
  el.querySelector('button').addEventListener('click',e=>{
    e.stopPropagation();
    cjLieSeen.add(key);
    try{localStorage.setItem(key,'1')}catch(_){}
    el.close();el.remove();
  });
  document.body.appendChild(el);
  el.showModal();
}
setInterval(()=>{cjOkTick();cjLieTick()},3000);
function cjHome(){if(wkid()||!S.ready)return'';cjSync();const p=cjPend();if(!p.length)return'';
  return`<div class="card cjh" data-ck="cjhome"><div class="head"><h2>Maliq tunggu sahkan</h2>${p.length>1?`<button class="sedit" data-cj="okall">✓ Semua (${p.length})</button>`:''}</div>${cjPendRows(p)}</div>`}
/* 9 Dis 2026 (Mira): Senarai kerja & markah = dua tab, MAIN CARDS (blok jadual) dan PILL CARDS. Baris padat: bulat (siap HARI NI, terus disahkan) + ikon + nama + pensel. Draf = CJ.lse.
   Kad utama dikenal dengan 'masa|nama' (Rehat ada dua). Pil satu baris ikut NAMA, pl = [{k kad, o minit selepas kad mula, f kad asal}]; z.o ikut kad bila kad beralih. Simpan ke wd, we dan od hari ni ke depan. */
const cjLsAll=C=>[C.wd,C.we].concat(Object.keys(C.od||{}).filter(d=>d>=cjToday()).map(d=>C.od[d])).filter(Boolean);
const CJ_EM=['🧹','🧺','👕','🧸','🍽️','🗑️','🛏️','🚿','🪥','👶','🍳','📚','🎲','🪴','🐱','🚗'];
const cjKy=b=>b.t+'|'+b.n,cjAtK=(L,k)=>L.find(b=>cjKy(b)===k)||(q=>q.length===1?q[0]:null)(L.filter(b=>b.n===k.slice(k.indexOf('|')+1)));
const cjPzT=(b,z)=>cjHM(cjMin(b.t)+(+z.o||0));
function cjLsModel(){const C=cjD();if(!C)return null;const pil=[],kad=(C.wd||[]).filter(b=>!b.bo).slice().sort((a,b)=>cjMin(a.t)-cjMin(b.t)).map(b=>({k:cjKy(b),n:b.n,t:b.t,m:+b.m||0,p:+b.p||0,task:b.k==='task',ik:/^[eg]:/.test(b.ik||'')?b.ik:'',s:cjIk(b),b}));
  kad.forEach(c=>(c.b.pz||[]).forEach(z=>{let r=pil.find(x=>x.n===z.n);if(!r)pil.push(r={k:z.n,n:z.n,p:+z.p||0,w:!!z.w,ik:z.ik||'',s:cjPzIk(z),pl:[]});r.pl.push({k:c.k,o:+z.o||0,f:c.k,t:cjPzT(c,z)})}));
  return{pil,kad}}
function cjLsIds(t,k){const d=cjToday(),D=cjDay(d);if(t==='b'){const C=cjD(),b=C&&cjAtK(cjBase(C,d),k);return b&&b.k==='task'&&D.some(x=>x.id===b.id)?[b.id]:[]}
  const o=[];D.forEach(b=>(b.pz||[]).forEach(z=>{if(z.n===k&&!o.includes(z.id))o.push(z.id)}));return o}
function cjLsEd(M){const E=CJ.lse,bl=E.t==='b',c=bl&&M.kad.find(x=>x.k===E.o),fix=bl&&(!c||c.task);
  const num=`<button data-cj="lep|-1" aria-label="Kurang mata">−</button><b>${E.p}</b><button data-cj="lep|1" aria-label="Tambah mata">+</button><span>mata</span>`;
  return`<div class="cjle" id="cjle"><div class="cjl1"><button class="cjlik" data-cj="leo" aria-expanded="${!!E.op}" aria-label="Tukar ikon">${cjStk(E.ik||(bl?cjIk({n:E.n}):cjPzIk({n:E.n})),'sm')}</button>${fix?`<b class="cjlen">${esc(E.n)}</b>`:`<input class="txt" id="cjle-n" maxlength="40" placeholder="Nama" aria-label="Nama" value="${esc(E.n)}">`}</div>
   ${E.op?`<div class="cjlem">${CJ_EM.map((e,i)=>`<button data-cj="lei|${i}" aria-pressed="${E.ik==='e:'+e}" aria-label="Ikon ${e}">${e}</button>`).join('')}</div><div class="cjl1"><input class="txt" id="cjle-i" maxlength="12" placeholder="Emoji lain" aria-label="Taip emoji sendiri" value="${esc(E.ik.startsWith('e:')?E.ik.slice(2):'')}"><button class="btn ghost" data-cj="leg">📷 Gambar</button>${E.ik?'<button class="btn ghost" data-cj="lei|x">Asal</button>':''}</div>`:''}
   ${bl?`<div class="cjl1"><input class="txt" type="time" id="cjle-t" aria-label="Masa mula" value="${esc(E.tm)}"><input class="txt cjlm" type="number" inputmode="numeric" min="5" max="600" id="cjle-m" aria-label="Minit" value="${esc(E.m)}"><span>minit</span></div>${c&&c.task?`<div class="cjlep">${num}</div>`:''}`
    :`<div class="cjlep">${num}<button class="pill" data-cj="lew" aria-pressed="${!!E.w}">${E.w?'✓ Wajib':'Bonus'}</button></div>
    ${E.pl.map((q,i)=>{const k=M.kad.find(x=>x.k===q.k);return`<div class="cjl1"><select class="txt sel" id="cjle-k${i}" data-lek="${i}" aria-label="Main card">${M.kad.map(x=>`<option value="${esc(x.k)}" ${x.k===q.k?'selected':''}>${cjTs(x.t)} ${esc(x.n)}</option>`).join('')}</select><input class="txt" type="time" id="cjle-o${i}" data-leo="${i}" aria-label="Masa pil" value="${esc(q.v||(k?cjPzT(k,q):''))}">${E.pl.length>1?`<button class="cjlxx" data-cj="ler|${i}" aria-label="Keluarkan dari kad ni">×</button>`:''}</div>`}).join('')}<button class="cjlmo" data-cj="lek">+ Letak dalam kad lain juga</button>`}
   <div class="cjl1 cjles"><button class="btn" data-cj="les">Simpan</button><button class="btn ghost" data-cj="lec">Batal</button>${E.t==='p'?`<button class="btn ghost del" data-cj="lex">${CJ.lsd?'Betul?':'Buang'}</button>`:''}</div></div>`}
function cjList(){if(wkid()||!S.ready)return'';const M=cjLsModel();if(!M)return'';const E=CJ.lse,d=cjToday(),t=CJ.lst==='p'?'p':'b';
  const row=(r,i)=>{const L=cjLsIds(t,r.k),st=L.map(x=>cjSt(d,x)),ok=st.filter(x=>x==='ok').length,all=L.length>0&&ok===L.length,wt=st.includes('wait'),on=E&&E.t===t&&E.o===r.k;
    return`<div class="cjlr"><div class="cjlp ${all?'ok':''}">${t==='b'&&!r.task?'<span class="cjlo no"></span>':`<button class="cjlo ${all?'ok':wt?'wait':''}" data-cj="lst|${t}|${i}" ${L.length?'':'disabled'} aria-pressed="${all}" aria-label="${esc(r.n)}: ${all?'siap hari ni, tekan untuk batal':'tanda siap hari ni'}">${all?'✓':wt?'⏳':ok?ok+'/'+L.length:''}</button>`}${cjStk(r.s,'sm')}<b>${esc(r.n)}</b><small>${t==='b'?cjTs(r.t):r.pl.map(q=>cjTs(q.t)).join(', ')}</small><em>${t==='p'||r.task?'+'+r.p:''}</em></div><button class="cjlb" data-cj="lse|${t}|${i}" aria-expanded="${!!on}" aria-label="Ubah ${esc(r.n)}">✏️</button></div>${on?cjLsEd(M):''}`};
  return`<details class="card hptrk cjls" data-dk="ls" data-ck="cjls" ${CJ.dk.ls?'open':''}><summary><span>Senarai kerja & markah</span></summary><div class="cjlsin">
   <div class="cjltb" role="tablist">${[['b','Main cards',M.kad],['p','Pill cards',M.pil]].map(x=>`<button role="tab" data-cj="ltab|${x[0]}" aria-selected="${t===x[0]}">${x[1]} <small>${x[2].length}</small></button>`).join('')}</div>
   ${t==='p'?(E&&E.t==='n'?cjLsEd(M):'<button class="cjlmo" data-cj="lsn">+ Tambah pil</button>'):''}${(t==='p'?M.pil:M.kad).map(row).join('')}</div></details>`}
function cjLsSave(D,M){const E=CJ.lse,A=cjLsAll(D.cj),no=x=>(toast(x),false),n=E.n.trim().slice(0,40),ic=o=>{if(E.ik)o.ik=E.ik;else if(E.t!=='b'||/^[eg]:/.test(o.ik||''))delete o.ik};
  if(!n)return no('Taip nama dulu.');
  if(E.t==='b'){const c=M.kad.find(x=>x.k===E.o),m=Math.round(+E.m);if(!c)return no('Kad tu dah berubah. Buka semula.');if(!/^\d\d:\d\d$/.test(E.tm)||!(m>=5&&m<=600))return no('Semak masa dan minit.');
    const s0=cjMin(E.tm),hit=M.kad.find(x=>x!==c&&s0<cjMin(x.t)+x.m&&cjMin(x.t)<s0+m);if(hit&&(E.tm!==c.t||m!==c.m))return no('Bertindih dengan '+hit.n+' ('+cjTs(hit.t)+', '+hit.m+' minit).');
    if(c.b.pz&&c.b.pz.some(z=>(+z.o||0)>=m))return no('Ada pil selepas kad ni habis. Ubah masa pil dulu.');
    A.forEach(L=>{const b=cjAtK(L,E.o);if(!b)return;b.t=E.tm;b.m=m;if(c.task)b.p=E.p;else b.n=n;ic(b);L.sort((x,y)=>cjMin(x.t)-cjMin(y.t))});return true}
  if(M.pil.some(r=>r.n!==E.o&&r.n.toLowerCase()===n.toLowerCase()))return no(n+' dah ada dalam senarai.');
  if(new Set(E.pl.map(q=>q.k)).size<E.pl.length)return no('Kad sama dipilih dua kali.');
  for(const q of E.pl){const c=M.kad.find(x=>x.k===q.k);if(!c)return no('Pilih main card.');if(q.v!=null){if(!/^\d\d:\d\d$/.test(q.v))return no('Semak masa pil.');q.o=cjMin(q.v)-cjMin(c.t)}if(q.o<0||q.o>=c.m)return no(c.n+' hanya '+cjTs(c.t)+' sampai '+cjTs(cjHM(cjMin(c.t)+c.m))+'.')}
  const ids=E.pl.map(()=>'pz-'+newId());
  A.forEach(L=>{const old={};L.forEach(b=>{if(b.pz&&E.o)b.pz.forEach((z,i)=>{if(z.n===E.o)old[b.id]={z,i}})});const src=E.pl.map(q=>{const b=q.f&&cjAtK(L,q.f);return b?Object.assign({b},old[b.id]):null});
    if(E.o)L.forEach(b=>{if(b.pz)b.pz=b.pz.filter(z=>z.n!==E.o)});
    E.pl.forEach((q,i)=>{const b=cjAtK(L,q.k),h=src[i];if(!b)return;const z=h&&h.z?Object.assign({},h.z):cjPzMk(ids[i],n,E.p);z.n=n;z.p=E.p;if(E.w)z.w=1;else delete z.w;if(q.o)z.o=q.o;else delete z.o;ic(z);b.pz=b.pz||[];b.pz.splice(h&&h.z&&h.b===b?h.i:b.pz.length,0,z)})});return true}
function cjLsAct(D,a,x,y){const E=CJ.lse,M=cjLsModel();if(!M)return;if(a!=='lex')CJ.lsd=null;const r=(x==='p'?M.pil:M.kad)[+y];
  if(a==='ltab'){CJ.lst=x;CJ.lse=null;return}
  if(a==='lst'){if(!r)return;const d=cjToday(),L=cjLsIds(x,r.k),id=L.find(i=>cjSt(d,i)==='wait')||L.find(i=>cjSt(d,i)!=='ok');
    if(id){const b=cjFind(d,id),v=cjDecide(d,id,true,'',cjSub(d,id)?null:+(b||{}).p||0);toast(r.n+' siap, +'+v+'.')}else if(L.length){cjUndo(d,L[L.length-1]);toast(r.n+' dibatalkan.')}hpSaveD();return}
  const k0=(M.kad.find(c=>(c.b.pz||[]).length)||M.kad[0]||{}).k;
  if(a==='lsn'){CJ.lse={t:'n',o:'',n:'',p:5,w:0,ik:'',pl:[{k:k0,o:0}]};return}
  if(a==='lse'){CJ.lse=!r||(E&&E.t===x&&E.o===r.k)?null:x==='b'?{t:'b',o:r.k,n:r.n,p:r.p,ik:r.ik,tm:r.t,m:r.m}:{t:'p',o:r.k,n:r.n,p:r.p,w:r.w?1:0,ik:r.ik,pl:r.pl.map(q=>({k:q.k,o:q.o,f:q.f}))};return}
  if(!E)return;
  if(a==='lec')CJ.lse=null;
  else if(a==='leo')E.op=!E.op;
  else if(a==='lep')E.p=Math.max(E.t==='b'?1:0,Math.min(20,E.p+(+x)));
  else if(a==='lew')E.w=E.w?0:1;
  else if(a==='lei')E.ik=x==='x'?'':'e:'+CJ_EM[+x];
  else if(a==='lek'){const c=M.kad.find(z=>!z.task&&!E.pl.some(q=>q.k===z.k))||M.kad.find(z=>!E.pl.some(q=>q.k===z.k));if(c)E.pl.push({k:c.k,o:0})}
  else if(a==='ler'){if(E.pl.length>1)E.pl.splice(+x,1)}
  else if(a==='leg')pickFile('photo-cj|'+(E.id=E.id||newId()));
  else if(a==='lex'){if(E.t!=='p')return;if(!CJ.lsd){CJ.lsd=E.o;return}cjLsAll(D.cj).forEach(L=>L.forEach(b=>{if(b.pz)b.pz=b.pz.filter(z=>z.n!==E.o)}));toast(E.o+' dibuang.');CJ.lsd=CJ.lse=CJ.ed=null;hpSaveD()}
  else if(a==='les'&&cjLsSave(D,M)){toast('Disimpan.');CJ.lse=CJ.ed=null;hpSaveD()}}
/* dipanggil app.js selepas gambar diupload; editor dah ditutup / tukar kerja = abaikan */
function cjLsPhoto(id,r){if(CJ.lse&&CJ.lse.id===id)CJ.lse.ik='g:'+r.id}
document.addEventListener('input',e=>{const E=CJ.lse,q=e.target,i=q.id;if(!E)return;if(i==='cjle-n')E.n=q.value;else if(i==='cjle-i'){const v=q.value.trim();E.ik=v?'e:'+v:''}else if(i==='cjle-t')E.tm=q.value;else if(i==='cjle-m')E.m=q.value;else if(q.dataset.leo!=null&&E.pl&&E.pl[+q.dataset.leo])E.pl[+q.dataset.leo].v=q.value});
document.addEventListener('change',e=>{const E=CJ.lse,i=e.target.dataset.lek;if(!E||i==null||!E.pl||!E.pl[+i])return;const q=E.pl[+i];q.k=e.target.value;q.o=0;delete q.v;render(true)});
function cjParent(){if(wkid()||!S.ready)return'';cjSync();const C=cjD();if(!C)return'';const d=cjToday(),p=cjPend(),D=hpDoc();
  const vd=d<C.start?C.start:d>C.end?C.end:d,L=cjDay(vd),fr=!!(C.free||{})[vd],wk=cjWk(vd),used=cjUsed(D,wk);
  let h=cjCampCard(false)+`<div class="card cjpar" data-ck="cjpar"><div class="head"><h2>Cuti Maliq</h2><span class="tot">${cjDayPts(vd)} / ${cjMax(vd)}</span><button class="sedit" data-cj="ed">${CJ.ed?'Tutup':'✎ Ubah jadual'}</button></div>
   <p class="note">${vd===d?'Hari ni':esc(fmtD(vd))}${cjWeekName(vd)?' · '+esc(cjWeekName(vd)):''} · minggu ni ${used} / ${+C.wcap||100} mata · cuti ${esc(fmtD(C.start))} – ${esc(fmtD(C.end))}</p>`;
  if(p.length)h+=`<p class="hpsub">Tunggu sahkan${p.length>1?` <button class="lk" data-cj="okall">✓ Semua</button>`:''}</p>`+cjPendRows(p);
  h+=cjFbCard()+cjSesCard();
  h+=`<div class="cjlist par">`+(fr?`<p class="note">Hari bebas. Tiada jadual, tiada peringatan.</p>`:L.map(b=>cjParRow(vd,b,L)).join(''))+`</div>`;
  if(window.blStudyRows)h+=blStudyRows(vd)+blAiLine([vd],vd===d?'hari ni':esc(fmtD(vd)));
  const wh=cjWh(vd);if(wh&&!(D.whg||{})[vd])h+=`<div class="cjp"><div class="cjp-m"><b>🎡 Hadiah roda: ${esc(wh.r)}</b><small>Hari Hero Penuh</small></div><div class="cjp-a"><button class="mini hpyes" data-cj="whg|${vd}">Dah tunaikan</button></div></div>`;
  const tm=cjAddD(d<C.start?cjAddD(C.start,-1):d,1),bh=(C.bh||{})[tm];if(bh&&cjOn(tm)&&!(C.free||{})[tm])h+=`<p class="cjbh">🧺 Bahan Misi Tema ${tm===cjAddD(d,1)?'esok':esc(fmtD(tm))}: <b>${esc(bh)}</b></p>`;
  h+=`<div class="cjrow wrap"><button class="btn ghost" data-cj="free|${vd}" aria-pressed="${fr}">${fr?'✓ Hari bebas':'Hari bebas (trip / kenduri)'}</button></div>${cjPushBtn('parent')}`+(window.blKeyCard?blKeyCard():'')+`<details class="cjdet" data-dk="rep" ${CJ.dk.rep?'open':''}><summary>📊 Laporan minggu</summary>${CJ.dk.rep?cjReport(vd):''}</details>`;
  return h+`</div>`+(CJ.ed?cjEditor():'')}
/* Kata Maliq: catatan "Tak okay" (7 Dis 2026) */
const cjFbL=()=>(cjK().fb||[]).filter(z=>z&&z.t).slice().reverse();
const cjFbNew=()=>{const D=hpDoc(),s=+(D&&D.cjfb)||0;return cjFbL().filter(z=>z.t>s)};
window.cjFbNew=cjFbNew;
const cjFbRow=(z,nw)=>`<div class="cjfb ${nw?'nw':''}"><b>😩 ${esc(z.n)}</b><small>${z.d===cjToday()?'Hari ni':esc(dm(new Date(z.d+'T12:00')))} · ${cjWhen(z.t)}${z.m?' · 🎤 cakap':''}</small><span>${z.nt?'"'+esc(z.nt)+'"':'Tak okay, tak beritahu sebab.'}</span></div>`;
function cjFbCard(){const L=cjFbL();if(!L.length)return'';const N=cjFbNew(),O=L.filter(z=>!N.includes(z));
  return`<div class="cjfbs"><p class="hpsub">Kata Maliq${N.length?` · ${N.length} baru <button class="lk" data-cj="fbok|${N[0].t}">✓ Dah baca</button>`:''}</p>${N.map(z=>cjFbRow(z,1)).join('')}${O.length?`<details class="cjdet" data-dk="fb" ${CJ.dk.fb?'open':''}><summary>Catatan lama (${O.length})</summary>${O.slice(0,60).map(z=>cjFbRow(z)).join('')}</details>`:''}</div>`}
/* penambahbaikan 8: laporan 7 hari */
function cjReport(end){const days=[];for(let i=6;i>=0;i--){const x=cjAddD(end,-i);if(cjOn(x))days.push(x)}if(!days.length)return'<p class="note">Belum ada hari cuti.</p>';
  const miss={},mood={a:0,b:0,c:0};let pts=0;
  const rows=days.map(x=>{const L=cjNeed(x),ok=L.filter(b=>cjSt(x,b.id)==='ok').length;pts+=cjDayPts(x);
    if(x<cjToday())L.forEach(b=>{if(cjSt(x,b.id)!=='ok')miss[b.n]=(miss[b.n]||0)+1});Object.values((cjK().sub||{})[x]||{}).forEach(s=>{if(mood[s.mo]!=null)mood[s.mo]++});
    const fr=(cjD().free||{})[x];return{x,ok,n:L.length,fr}});
  const P=typeof blS==='function'?blS():{},sub={};(P.s||[]).concat((P.lt||[]).map(z=>Object.assign({},z,{bkn:'Latihan '+(typeof BL_SN==='function'?BL_SN(z.sub):z.sub)}))).filter(z=>days.includes(z.d)).forEach(z=>{const k=z.bkn||'Lain';sub[k]=sub[k]||[0,0];sub[k][0]+=z.ok;sub[k][1]+=z.n});
  const mm=Object.entries(miss).sort((a,b)=>b[1]-a[1]).slice(0,3);
  return`<div class="cjrep">${rows.map(r=>`<div class="cjrb"><span class="cjrbar"><i style="height:${r.n?(r.ok/r.n*100).toFixed(0):0}%"></i></span><b>${r.fr?'bebas':r.ok+'/'+r.n}</b><small>${esc(DAYS[new Date(r.x+'T12:00').getDay()].slice(0,3))}</small></div>`).join('')}</div>
   <p class="note">${pts} mata · okay ${mood.a+mood.b} · 😩 tak okay ${mood.c}</p>${cjFbL().filter(z=>days.includes(z.d)).map(z=>cjFbRow(z)).join('')}
   ${mm.length?`<p class="note">Paling kerap terlepas: ${mm.map(m=>esc(m[0])+' ('+m[1]+')').join(', ')}</p>`:''}
   ${Object.keys(sub).length?`<p class="note">Misi Otak: ${Object.entries(sub).map(([k,v])=>esc(k)+' '+Math.round(v[0]/Math.max(1,v[1])*100)+'%').join(' · ')}</p>`:''}`+(typeof blAiLine==='function'?blAiLine(days,'minggu ni')+'<p class="note">Penunjuk kos token:</p>'+blTokLegend():'')}

/* ---------- ubah jadual (ibu bapa) ---------- */
function cjDates(C){const out=[];for(let x=C.start;x<=C.end&&out.length<62;x=cjAddD(x,1))out.push(x);return out}
function cjEditor(){const E=CJ.ed,t=CJ.edt,tb=[['wd','Isnin – Jumaat'],['we','Sabtu & Ahad'],['th','Misi Tema'],['free','Hari bebas'],['set','Tetapan']];
  let h=`<div class="card cjed"><div class="head"><h2>Ubah jadual</h2><button class="sedit" data-cj="esave">Simpan</button></div><div class="menu">${tb.map(x=>`<button class="mi" data-cj="etab|${x[0]}" aria-pressed="${t===x[0]}">${x[1]}</button>`).join('')}</div>`;
  if(t==='wd'||t==='we'){const L=E[t];
    h+=`<p class="note">Selang-selikan Kerja dengan Main. Mata hanya untuk Kerja. Skrin cadangan 1 jam sehari.</p>`+L.map((b,i)=>`<div class="cjeb cj-${b.k}">
      <div class="cjeb-r"><input class="txt cjtm" type="time" id="cje-${t}-${i}-t" data-cje="${t}|${i}|t" value="${esc(b.t)}" aria-label="Masa mula"><input class="txt cjnum" type="number" inputmode="numeric" min="5" max="600" id="cje-${t}-${i}-m" data-cje="${t}|${i}|m" value="${+b.m||0}" aria-label="Minit"><span class="cjmn">min</span>
       <select class="txt sel" id="cje-${t}-${i}-k" data-cje="${t}|${i}|k" aria-label="Jenis">${Object.keys(CJ_TY).map(k=>`<option value="${k}" ${b.k===k?'selected':''}>${CJ_TY[k]}</option>`).join('')}</select>
       ${b.k==='task'?`<input class="txt cjnum" type="number" inputmode="numeric" min="0" max="15" id="cje-${t}-${i}-p" data-cje="${t}|${i}|p" value="${+b.p||0}" aria-label="Mata"><span class="cjmn">mata</span>`:''}</div>
      <input class="txt" id="cje-${t}-${i}-n" data-cje="${t}|${i}|n" value="${esc(b.n)}" maxlength="40" aria-label="Nama blok">
      <input class="txt" id="cje-${t}-${i}-d" data-cje="${t}|${i}|d" value="${esc(b.d||'')}" maxlength="120" placeholder="${b.tm?'Ikut Misi Tema hari tu':'Apa nak buat'}" aria-label="Penerangan">
      ${b.k==='task'?`<input class="txt" id="cje-${t}-${i}-st" data-cje="${t}|${i}|st" value="${esc(cjSteps(b).join(', '))}" maxlength="200" placeholder="Langkah kecil, pisah dengan koma (pilihan)" aria-label="Langkah kecil">`:''}
      ${(b.pz||[]).length?`<div class="cjpz">${b.pz.map((p,j)=>`<button class="cjpzb ${p.w?'w':''}" data-cj="epz|${t}|${i}|${j}" aria-label="Buang pil ${esc(p.n)}">${esc(p.n)} ×</button>`).join('')}</div>`:''}
      <div class="cjeb-a">${b.tm?'<span class="note">Guna Misi Tema</span>':''}<button class="mini" data-cj="emv|${t}|${i}|-1" aria-label="Naik">↑</button><button class="mini" data-cj="emv|${t}|${i}|1" aria-label="Turun">↓</button><button class="mini" data-cj="erm|${t}|${i}" aria-label="Buang ${esc(b.n)}">×</button></div></div>`).join('')+
      `<button class="btn ghost" data-cj="eadd|${t}">＋ Tambah blok</button>`;
    const scr=L.filter(b=>b.k==='screen').reduce((a,b)=>a+(+b.m||0),0);if(scr>60)h+=`<p class="cjwarn">Masa skrin ${scr} minit. Mira tetapkan 1 jam sahaja.</p>`}
  else if(t==='th'){h+=`<p class="note">Teks ni ganti penerangan blok Misi Tema pada hari tu.</p>`;let wk='';
    cjDates(E).forEach(x=>{const w=new Date(x+'T12:00').getDay();if(w===0||w===6)return;const k=cjWk(x);
      if(k!==wk){wk=k;h+=`<label class="fl cjwk">Nama minggu ${esc(dm(new Date(k+'T12:00')))}<input class="txt" id="cje-thw-${k}" data-cje="thw|${k}" value="${esc((E.thw||{})[k]||'')}" maxlength="30" placeholder="Contoh: Hero Sains"></label>`}
      h+=`<label class="fl">${esc(DAYS[w].slice(0,3))} ${esc(dm(new Date(x+'T12:00')))}<input class="txt" id="cje-th-${x}" data-cje="th|${x}" value="${esc((E.th||{})[x]||'')}" maxlength="120"><input class="txt" id="cje-bh-${x}" data-cje="bh|${x}" value="${esc((E.bh||{})[x]||'')}" maxlength="120" placeholder="Bahan perlu disediakan (dihantar ke phone 8 malam sebelumnya)"></label>`})}
  else if(t==='free')h+=`<p class="note">Hari bebas: tiada jadual, tiada peringatan, streak tak putus.</p><div class="cjfree">`+cjDates(E).map(x=>`<button class="pill" data-cj="efree|${x}" aria-pressed="${!!(E.free||{})[x]}">${esc(DAYS[new Date(x+'T12:00').getDay()].slice(0,3))} ${esc(dm(new Date(x+'T12:00')))}</button>`).join('')+`</div>`;
  else h+=`<div class="cjset"><label class="fl">Cuti mula<input class="txt" type="date" id="cje-start" data-cje="set|start" value="${esc(E.start)}"></label><label class="fl">Cuti habis<input class="txt" type="date" id="cje-end" data-cje="set|end" value="${esc(E.end)}"></label>
    <label class="fl">Had mata seminggu<input class="txt" type="number" inputmode="numeric" id="cje-wcap" data-cje="set|wcap" value="${+E.wcap||0}"></label><label class="fl">Bonus Hari Hero Penuh<input class="txt" type="number" inputmode="numeric" id="cje-full" data-cje="set|full" value="${+E.full||0}"></label>
    <label class="fl">Bonus streak 5 hari penuh<input class="txt" type="number" inputmode="numeric" id="cje-stk" data-cje="set|stk" value="${+E.stk||0}"></label><label class="fl">Ingatkan semula setiap (minit, 0 = tutup)<input class="txt" type="number" inputmode="numeric" id="cje-nag" data-cje="set|nag" value="${+E.nag||0}"></label>
    <label class="fl">Had Cikgu Hero sehari (soalan AI)<input class="txt" type="number" inputmode="numeric" id="cje-ailim" data-cje="set|ailim" value="${E.ailim!=null?+E.ailim:20}"></label></div>
    <label class="fl">Pilihan masa main (satu baris satu)<textarea class="txt" rows="4" id="cje-mk" data-cje="list|mk">${esc((E.mk||CJ_MK).join('\n'))}</textarea></label>
    <label class="fl">Hadiah roda Hari Hero Penuh (satu baris satu, tanpa skrin)<textarea class="txt" rows="4" id="cje-rw" data-cje="list|rw">${esc((E.rw||CJ_RW).join('\n'))}</textarea></label>
    <button class="btn ghost" data-cj="ereset">Guna jadual asal Claude</button>`;
  return h+`<p class="note">Tekan Simpan bila siap. Tablet Maliq ikut dalam 15 saat.</p></div>`}
function cjEdIn(t){const k=t.dataset&&t.dataset.cje;if(k==null||!CJ.ed)return;const[a,b,c]=k.split('|'),E=CJ.ed,v=t.value;
  if(a==='wd'||a==='we'){const x=E[a][+b];if(!x)return;if(c==='m'||c==='p')x[c]=Math.max(0,Math.round(+v||0));else if(c==='st')x.st=v.split(',').map(z=>z.trim()).filter(Boolean).slice(0,8);else x[c]=v;if(c==='k'){if(v!=='task')x.p=0;render(true)}}
  else if(a==='bh'){E.bh=E.bh||{};if(v.trim())E.bh[b]=v;else delete E.bh[b]}
  else if(a==='list'){E[b]=v.split('\n').map(z=>z.trim()).filter(Boolean).slice(0,10)}
  else if(a==='th'){E.th=E.th||{};if(v.trim())E.th[b]=v;else delete E.th[b]}
  else if(a==='thw'){E.thw=E.thw||{};if(v.trim())E.thw[b]=v;else delete E.thw[b]}
  else if(a==='set'){if(b==='start'||b==='end'){if(/^\d{4}-\d{2}-\d{2}$/.test(v))E[b]=v}else E[b]=Math.max(0,Math.round(+v||0))}}
document.addEventListener('input',e=>cjEdIn(e.target));
document.addEventListener('change',e=>cjEdIn(e.target));
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.cjvo;if(k){CJ.vo[k]=+e.target.value;render(true)}});

/* ---------- klik ---------- */
function cjClick(b,d){if(d.cj==null)return false;const[a,x,y,z]=d.cj.split('|'),R=()=>(render(true),true);
  if(a==='mqck'){S.mqck=!!x;return R()}if(a==='mqgo'){S.mqck=false;S.main='kj';S.person=null;window.scrollTo(0,0);return R()}   // 12 Dis: pop out Wajib hari ni (Home tablet Maliq)
  if(a==='push'){cjPushOn(x);return true}
  if(cjMe()){
    if(a==='fin'){cjFinBlk(x,y);return R()}
    if(a==='stp'){const P=cjKW();P.stp=P.stp||{};const D2=P.stp[x]=P.stp[x]||{},L2=D2[y]=D2[y]||[];L2[+z]=!L2[+z];cjSaveK();try{if(L2[+z])cjSound('sent')}catch(_){}return R()}
    if(a==='pl'){const C=cjD(),mk=(C&&C.mk&&C.mk.length?C.mk:CJ_MK),P=cjKW();P.pl=P.pl||{};(P.pl[x]=P.pl[x]||{})[y]=mk[+z]||'';cjSaveK();return R()}
    if(a==='focus'){const b0=cjDay(x).find(q=>q.id===y);if(window.blFocusStart){BLS.o={b:b0};blFocusStart(b0)}return true}
    if(a==='help'){const b0=cjDay(x).find(q=>q.id===y);if(window.blOpenHelp)blOpenHelp(b0);return true}
    if(a==='go'){cjGo(x,y);return true}
    if(a==='ra'){cjRaGo(x);return true}
    if(a==='rd'){if(typeof apMqLoad!=='function')return true;cjRdOpen(x,+y,z);return true}
    if(a==='otak'){if(!window.blOpen)return true;if(x==='sb'){blOpen('home');blSbStart()}else{BLS.lt=null;blOpen('lt')}return true}
    if(a==='xo'){CJ.xo=!CJ.xo;return R()}
    if(a==='pz'){cjPzKid(x,y,z);return R()}
    if(a==='mula'){cjMula(x,y);return R()}
    if(a==='settle'){cjSettle();return R()}
    if(a==='pzx'){const P=cjKW();P.pk=P.pk||{};(P.pk[x]=P.pk[x]||{})[y]={t:Date.now(),v:0};cjSaveK();toast('Dibatalkan. Jadual balik asal.');return R()}
    if(a==='bp'){const X=CJ_BP.find(q=>q[0]===x);if(X)cjFin(cjToday(),x,'Bonus · '+X[1],X[3]);return R()}
    if(a==='xs'){const X=CJ_X.find(q=>q[0]===x);if(X)cjFin(cjToday(),x,'Misi Tambahan · '+X[1],X[3]);return R()}
    return R()}
  if(wkid())return R();
  const D=hpDoc();if(!D)return R();
  if(/^(ltab|lst|lsn|lse|lec|leo|lep|lew|lei|lek|ler|leg|lex|les)$/.test(a)){cjLsAct(D,a,x,y);return R()}
  if(a==='ok'){const q=x+'|'+y;if(cjSt(x,y)==='ok')return R();const v=cjDecide(x,y,true,'',CJ.vo[q],CJ.xt[q]);delete CJ.vo[q];delete CJ.xt[q];hpSaveD();toast('Disahkan +'+v+'. Maliq nampak animasi di tablet.');CJ.rej=null;return R()}
  if(a==='okall'){const p=cjPend();let t=0;p.forEach(q=>{const k=q.d+'|'+q.id;t+=cjDecide(q.d,q.id,true,'',CJ.vo[k],CJ.xt[k]);delete CJ.vo[k];delete CJ.xt[k]});hpSaveD();toast(p.length+' misi disahkan, +'+t+' mata.');return R()}
  if(a==='fbok'){D.cjfb=Math.max(+D.cjfb||0,+x||0);hpSaveD();return R()}
  if(a==='xt'){const k=x+'|'+y;CJ.xt[k]=CJ.xt[k]===+z?0:+z;return R()}
  if(a==='xst'){const k=x+'|'+y;CJ.xs[k]=!CJ.xs[k];return R()}   /* Kids kemas (11 Dis): Extra +1..+10 di belakang butang ★ */
  if(a==='rej'){CJ.rej=CJ.rej===x+'|'+y?null:x+'|'+y;return R()}
  if(a==='no'){delete CJ.vo[x+'|'+y];delete CJ.xt[x+'|'+y];cjDecide(x,y,false,CJ_NO[+z]||'');hpSaveD();CJ.rej=null;toast('Maliq diminta buat lagi.');return R()}
  if(cjParAct(D,a,x,y))return R();
  if(a==='undo'){cjUndo(x,y);hpSaveD();toast('Pengesahan dibatalkan.');return R()}
  if(a==='whg'){D.whg=D.whg||{};D.whg[x]=Date.now();hpSaveD();return R()}
  if(a==='free'){const C=D.cj;C.free=C.free||{};if(C.free[x])delete C.free[x];else C.free[x]=1;hpSaveD();return R()}
  if(a==='ed'){CJ.ed=CJ.ed?null:JSON.parse(JSON.stringify(D.cj));CJ.edt='wd';return R()}
  if(!CJ.ed)return R();const E=CJ.ed;
  if(a==='etab'){CJ.edt=x;return R()}
  if(a==='emv'){const L=E[x],i=+y,j=i+(+z);if(L[j]){[L[i],L[j]]=[L[j],L[i]]}return R()}
  if(a==='epz'){E[x][+y].pz.splice(+z,1);return R()}
  if(a==='erm'){E[x].splice(+y,1);return R()}
  if(a==='eadd'){const L=E[x],last=L[L.length-1],t=last?cjMin(last.t)+(+last.m||0):480;L.push({id:newId(),t:pad(Math.floor(t/60)%24)+':'+pad(t%60),m:30,k:'task',n:'Misi baru',d:'',p:2});return R()}
  if(a==='efree'){E.free=E.free||{};if(E.free[x])delete E.free[x];else E.free[x]=1;return R()}
  if(a==='ereset'){const keep={free:E.free,th:E.th,thw:E.thw};CJ.ed=Object.assign(cjDefaults(),keep);toast('Jadual asal dimuat. Tekan Simpan untuk guna.');return R()}
  if(a==='esave'){if(E.end<E.start){toast('Tarikh habis mesti selepas tarikh mula.');return R()}['wd','we'].forEach(k=>E[k].sort((p,q)=>cjMin(p.t)-cjMin(q.t)));
    /* 13 Dis 2026: jadual khas (od) kekal. Hanya bila jadual asas hari tu diubah, tanya dulu sebelum diganti */
    const od=cjCopy((D.cj||{}).od||{}),srt=L=>JSON.stringify((L||[]).slice().sort((p,q)=>cjMin(p.t)-cjMin(q.t))),ch={wd:srt(E.wd)!==srt((D.cj||{}).wd),we:srt(E.we)!==srt((D.cj||{}).we)},
      kh=Object.keys(od).filter(k=>k>=cjToday()&&ch[[0,6].includes(new Date(k+'T12:00').getDay())?'we':'wd']).sort();
    if(kh.length&&confirm('Ada jadual khas pada '+kh.map(k=>fmtD(k)).join(', ')+'.\n\nOK = ganti dengan jadual baru. Cancel = kekalkan jadual khas.'))kh.forEach(k=>delete od[k]);E.od=od;D.cj=E;hpSaveD();CJ.ed=null;toast('Jadual disimpan.');return R()}
  return R()}
window.cjClick=cjClick;

/* ---------- notifikasi push ---------- */
const cjPushOk=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
function cjPushBtn(who){if(!cjPushOk())return`<p class="note cjpn">Notifikasi: buka app dari ikon Home Screen (iPadOS / iOS 16.4 ke atas) untuk hidupkan.</p>`;
  const on=Notification.permission==='granted'&&(who==='kid'?!!cjK().push:!!((WL()['push-'+wme()]||{}).subs||[]).length);
  if(on)return`<p class="note cjpn">🔔 Notifikasi hidup di ${who==='kid'?'tablet':'phone'} ni. <button class="lk" data-cj="push|${who}">Daftar semula</button></p>`;
  return`<button class="btn cjpb" data-cj="push|${who}">🔔 Hidupkan notifikasi ${who==='kid'?'tablet ni':'phone ni'}</button>${CJ.push?`<p class="note">${esc(CJ.push)}</p>`:''}`}
function cjB64(s){const p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/')),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
async function cjPushOn(who){try{
    if(!cjPushOk()){toast('Notifikasi perlu app dibuka dari ikon Home Screen.');return}
    const perm=await Notification.requestPermission();
    if(perm!=='granted'){CJ.push='Notifikasi ditolak. Buka Settings › Notifications › Home Syafiq dan benarkan.';render(true);return}
    const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
    if(sub&&who&&cjPushOn.re){try{await sub.unsubscribe()}catch(_){}sub=null}
    if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:cjB64(CJ_VAPID)});
    const j=Object.assign(sub.toJSON(),{t:Date.now(),ua:navigator.userAgent.slice(0,80)});
    if(who==='kid'){const P=cjKW();P.push=j;cjSaveK()}
    else{const id='push-'+wme(),doc=wdoc(id,{subs:[]});doc.subs=(doc.subs||[]).filter(s=>s.endpoint!==j.endpoint).concat([j]).slice(-4);wsave(id)}
    CJ.push='';toast('Notifikasi hidup ✓');render(true)}
  catch(e){CJ.push='Tak berjaya: '+(e&&e.message||e);render(true)}}

/* ---------- pop up + animasi (tablet Maliq) ---------- */
const CJQ=[];let cjShowing=false,cjAC=null;
document.addEventListener('pointerdown',()=>{try{if(!cjAC){const A=window.AudioContext||window.webkitAudioContext;if(A)cjAC=new A()}if(cjAC&&cjAC.state==='suspended')cjAC.resume()}catch(_){}},{passive:true});
function cjSound(ty){if(!cjAC)return;try{const seq={start:[[660,0],[880,.14]],sent:[[523,0],[784,.12]],nag:[[880,0],[880,.18],[880,.36]],warn:[[440,0],[660,.2]],win:[[523,0],[659,.12],[784,.24],[1047,.38],[1319,.55]],full:[[523,0],[659,.1],[784,.2],[1047,.3],[784,.42],[1047,.54],[1319,.7]],no:[[523,0],[440,.18]]}[ty]||[[660,0]];
  const t0=cjAC.currentTime;seq.forEach(([f,t])=>{const o=cjAC.createOscillator(),g=cjAC.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t0+t);g.gain.linearRampToValueAtTime(.25,t0+t+.02);g.gain.exponentialRampToValueAtTime(.001,t0+t+.35);o.connect(g).connect(cjAC.destination);o.start(t0+t);o.stop(t0+t+.4)})}catch(_){}}
function cjPopShow(o){CJQ.push(o);if(!cjShowing)cjNext()}
function cjConfetti(n){const c=['#FFD23F','#E8443A','#2F6BD8','#3FB56B','#F6A6C1','#fff'];let s='';for(let i=0;i<n;i++){const l=Math.random()*100,dl=Math.random()*.8,du=1.8+Math.random()*1.6,r=Math.random()*360,w=6+Math.random()*8;
  s+=`<i style="left:${l.toFixed(1)}%;background:${c[i%c.length]};width:${w.toFixed(0)}px;height:${(w*1.6).toFixed(0)}px;animation-delay:${dl.toFixed(2)}s;animation-duration:${du.toFixed(2)}s;transform:rotate(${r.toFixed(0)}deg)"></i>`}return`<div class="cjconf" aria-hidden="true">${s}</div>`}
function cjWheel(o){const C=cjD()||{},rw=(C.rw&&C.rw.length?C.rw:CJ_RW).slice(0,8),n=rw.length,cols=['#FFD23F','#E8443A','#2F6BD8','#3FB56B','#F6A6C1','#FF9F43','#9B59B6','#1ABC9C'],seg=360/n;
  const el=document.createElement('div');el.id='cjpop';el.className='cjpop cj-win';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Roda bonus');
  el.innerHTML=`<div class="cjrays" aria-hidden="true"></div><div class="cjbox cjwbox"><span class="cjbig">RODA BONUS!</span><span class="cjsub">Hari Hero Penuh. Pusing untuk hadiah!</span>
   <div class="cjwheel"><div class="cjwd" id="cjwd" style="background:conic-gradient(${rw.map((_,i)=>cols[i%cols.length]+' '+(i*seg)+'deg '+((i+1)*seg)+'deg').join(',')})">${rw.map((r,i)=>`<span style="transform:rotate(${i*seg+seg/2}deg)"><em>${esc(r)}</em></span>`).join('')}</div><i class="cjwp" aria-hidden="true"></i></div>
   <span class="cjsub" id="cjwr" aria-live="polite"></span><button class="cjgo" id="cjgo">PUSING!</button></div>`;
  document.body.appendChild(el);cjSound('start');let done=false;
  el.querySelector('#cjgo').addEventListener('click',e=>{e.stopPropagation();const btn=e.currentTarget;
    if(done){el.classList.add('out');setTimeout(()=>{el.remove();cjNext()},220);return}
    if(btn.dataset.spin)return;btn.dataset.spin=1;const k=Math.floor(Math.random()*n),rot=360*6+(360-(k*seg+seg/2));
    const wd=el.querySelector('#cjwd');wd.style.transform='rotate('+rot+'deg)';
    setTimeout(()=>{done=true;el.querySelector('#cjwr').innerHTML='Kamu dapat: <b>'+esc(rw[k])+'</b>';btn.textContent='YEAH!';cjSound('full');
      const P=cjKW();P.wh=P.wh||{};if(!P.wh[o.d]){P.wh[o.d]={r:rw[k],t:Date.now()};cjSaveK()}},matchMedia('(prefers-reduced-motion: reduce)').matches?200:4200)})}
function cjNext(){const o=CJQ.shift();if(!o){cjShowing=false;return}cjShowing=true;if(o.ty==='ask')return cjAsk(o);if(o.ty==='quiz')return ktOffer(o);if(o.ty==='wheel'){if(cjWh(o.d)){cjNext();return}return cjWheel(o)}const b=o.b||{},M=window.hpModel?hpModel():null;
  const ttl={task:'MASA '+String(b.n||'').toUpperCase()+'!',play:'MASA MAIN!',screen:'MASA SKRIN',rest:String(b.n||'REHAT').toUpperCase()}[b.k]||'';
  let cls='',big='',sub='',btn='OKAY!',btn2='',extra='',burst='#FFD23F';
  if(o.ty==='start'){const wj=(b.pz||[]).filter(p=>p.w).map(p=>esc(p.n)).join(', ');cls='cj-'+b.k;big=ttl;sub=(o.pre?o.pre+' ':'')+(wj?'Wajib: <b>'+wj+'</b>. ':'')+(b.k==='task'?esc(b.d||''):esc(b.n)+(b.d?' · '+esc(b.d):''))+(b.k!=='task'?` <b>${+b.m||0} minit</b>`:'');
    if(b.k==='task'){extra=`<span class="cjpp">+${b.p} HERO POINTS bila Mama sahkan</span>`;btn=b.lt?'▶ MULA':'OKAY, AKU MULA!';if(b.lt)btn2='BELUM, TENGAH BUAT KERJA LAIN'}else if(b.k==='play'){btn='YEAH!';burst='#9BE3B0'}else if(b.k==='screen'){btn='OKAY';burst='#A9C8FF'}}
  else if(o.ty==='nag'&&o.bk){cls='cj-nag';big='JOM SAMBUNG BUKU!';sub=o.bk[0]+' / '+o.bk[1]+' muka surat siap.';btn='📗 SAMBUNG';burst='#FFB000'}
  else if(o.ty==='cut'){cls='cj-nag';big='MASA TAMAT!';sub=(o.q[0]?'Kau siap <b>'+o.q[0]+' / '+o.q[1]+'</b> muka surat. ':'Belum ada muka surat siap. ')+'Baki '+(o.q[1]-o.q[0])+' sambung '+esc(o.nx)+'. Markah ikut muka surat yang siap.';btn='OKAY';burst='#FFB000'}
  else if(o.ty==='nag'){cls='cj-nag';big=String(b.n||'').toUpperCase()+' DAH SIAP?';sub='Kalau dah siap, tekan DAH SIAP. Kalau belum, jom buat sekarang!';btn='DAH SIAP!';btn2='BELUM, AKU BUAT SEKARANG';burst='#FFB000'}
  else if(o.ty==='warn'){cls='cj-warn';big='5 MINIT LAGI!';sub='Masa skrin nak habis. Simpan game atau video sekarang.';btn='OKAY';burst='#A9C8FF'}
  else if(o.ty==='over'){cls='cj-nag';big='MASA TAMAT!';sub='Rehat 5 minit, minum air. Lepas tu sambung '+esc(b.n||'')+'. Siap cepat masih dapat <b>'+Math.max(1,Math.round((+b.p||0)*.6))+' mata</b>!';btn='OKAY, REHAT DULU';burst='#FFB000'}
  else if(o.ty==='win'){cls='cj-win';big='JOB WELL DONE, MALIQ!';sub=esc(o.n||'');extra=`<span class="cjwin"><b id="cjcount">+0</b> HERO POINTS</span>${o.x?`<span class="cjxw">⭐ TERMASUK EXTRA +${o.x}<small>${esc(o.w||'Mama')} kata kerja kamu bagus!</small></span>`:''}${M?`<span class="cjtot">Jumlah sekarang <b>${M.earned.toLocaleString('en')}</b></span>`:''}`;btn='YEAH!';burst='#FFD23F'}
  else if(o.ty==='full'){cls='cj-win';big=o.big||'HARI HERO PENUH!';sub=o.sub||'Semua misi hari ni siap!';extra=o.v?`<span class="cjwin"><b id="cjcount">+0</b> BONUS</span>`:'';btn='POWER!'}
  else if(o.ty==='no'){cls='cj-no';big='CUBA LAGI SIKIT!';sub=(o.w?esc(o.w)+' kata: ':'')+esc(o.c||'Buat semula ya');extra=`<span class="cjpp">${esc(o.n||'')}</span>`;btn='OKAY, AKU BUAT';burst='#F6A6C1'}
  const el=document.createElement('div');el.id='cjpop';el.className='cjpop '+cls;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',big);
  el.innerHTML=`<div class="cjrays" aria-hidden="true"></div>${o.ty==='win'||o.ty==='full'?cjConfetti(46):''}<div class="cjbox"><svg class="cjburst" viewBox="0 0 200 200" aria-hidden="true"><polygon points="${hpBurst(100,100,58,96,14)}" fill="${burst}" stroke="#1B1B1F" stroke-width="5" stroke-linejoin="round"/></svg>
    <span class="cjbig">${esc(big)}</span>${typeof blHero==='function'&&o.ty!=='warn'?blHero({nag:'point',win:'cheer',full:'cheer',no:'talk',start:b.k==='task'?'hero':b.k==='play'?'cheer':'point'}[o.ty]||'wave','pop')+(({nag:1,win:1,full:1,no:1})[o.ty]?`<span class="blline">"${esc(blLine({nag:'nag',win:'win',full:'win',no:'wrong'}[o.ty]))}"</span>`:''):''}<span class="cjsub">${sub}</span>${extra}<button class="cjgo" id="cjgo">${esc(btn)}</button>${btn2?`<button class="cjno2" id="cjno2">${esc(btn2)}</button>`:''}</div>`;
  document.body.appendChild(el);cjSound(o.ty==='start'?'start':o.ty);
  const v=o.v||0,ce=el.querySelector('#cjcount');if(ce&&v){const t0=performance.now(),run=t=>{const k=Math.min(1,(t-t0)/900);ce.textContent='+'+Math.round(v*k);if(k<1)requestAnimationFrame(run)};setTimeout(()=>requestAnimationFrame(run),450)}
  let end=0;const close=go=>{if(end)return;end=1;el.classList.add('out');setTimeout(()=>{el.remove();if(go&&o.bk){cjGo(o.d,b.id);cjNext();return}if(go&&o.ty==='nag'&&o.d){S.main='kj';S.person=null;cjFinBlk(o.d,b.id);render(true);window.scrollTo(0,0)}if(go&&o.ty==='start'&&b.lt&&o.d){S.main='kj';S.person=null;cjMula(o.d,b.id);render(true)}cjNext()},220)};
  el.querySelector('#cjgo').addEventListener('click',e=>{e.stopPropagation();close(true)});
  const n2=el.querySelector('#cjno2');if(n2)n2.addEventListener('click',e=>{e.stopPropagation();close(false);if(o.ty==='nag'&&o.d&&b.id&&cjGoBtn(o.d,b))setTimeout(()=>cjGo(o.d,b.id),260)})}

/* penanda pop up yang dah keluar (setiap tablet, localStorage) */
function cjSeen(){try{return JSON.parse(localStorage.getItem('cjSeen')||'{}')}catch(_){return{}}}
function cjSeenSave(s){const lim=cjAddD(cjToday(),-10);Object.keys(s).forEach(k=>{const m=k.match(/\d{4}-\d{2}-\d{2}/);if(m&&m[0]<lim)delete s[k]});try{localStorage.setItem('cjSeen',JSON.stringify(s))}catch(_){}}
function cjTick(){if(!cjMe()||!S.ready)return;const C=cjD();if(!C)return;const d=cjToday(),seen=cjSeen();let ch=false;
  /* keputusan Mama / Papa: animasi JOB WELL DONE (kali pertama tablet ni jalan, keputusan lama tak dipop) */
  const first=!seen.init;seen.init=1;const dec=cjDec();
  const wins=[];
  Object.keys(dec).filter(x=>x>=cjAddD(d,-7)).forEach(x=>Object.keys(dec[x]).forEach(id=>{const r=dec[x][id],k='a'+x+'|'+id+'|'+r.t;if(seen[k])return;seen[k]=1;ch=true;if(first)return;
    const n=(cjSub(x,id)||{}).n||(cjFind(x,id)||{}).n||'';
    if(r.s==='ok')wins.push({v:+r.v||0,n,x:+r.x||0,w:r.w});else if(r.s!=='x'&&!(r.s==='no'&&r.lie===1))cjPopShow({ty:'no',c:r.c,w:r.w,n})}));
  {const rk=cjRk(Math.max(0,cjCampPts()));if(seen.rk==null||first){seen.rk=rk;ch=true}else if(rk>seen.rk){ch=true;seen.rk=rk;setTimeout(()=>cjPopShow({ty:'full',v:0,big:'NAIK PANGKAT: '+CJ_RK[rk][0].toUpperCase()+'!',sub:rk===4?'Kapten Maliq! Misi Camp Askar berjaya!':'Teruskan, askar! Kapten makin dekat.'}),50)}}
  if(wins.length)cjPopShow({ty:'win',x:wins.reduce((a,w)=>a+w.x,0),w:(wins.find(w=>w.x)||{}).w,v:wins.reduce((a,w)=>a+w.v,0),n:wins.map(w=>w.n).join(' · ')});   /* "Sahkan semua" = satu animasi */
  const D=hpDoc();((D&&D.log)||[]).forEach(e=>{if(e.k!=='cj'||!/(:full$|^cj:wk:)/.test(e.ref||''))return;const k='b'+e.ref;if(seen[k])return;seen[k]=1;ch=true;if(first||!e.v)return;
    cjPopShow(/^cj:wk:/.test(e.ref)?{ty:'full',v:e.v,big:'STREAK 5 HARI!',sub:'5 Hari Hero Penuh minggu ni. Hebat!'}:{ty:'full',v:e.v});
    const fd=(e.ref.match(/^cj:(\d{4}-\d{2}-\d{2}):full$/)||[])[1];if(fd&&!cjWh(fd))cjPopShow({ty:'wheel',d:fd})});
  if(cjOn(d)&&!(C.free||{})[d]){if(typeof bxTime==='function')bxTime();const L=cjDay(d),m=cjNowMin();
    L.forEach((b,i)=>{const s=cjMin(b.t),e=s+(+b.m||0),k=d+'|'+b.id;
      if(b.wt!=null&&!cjTmr()){let j=3;while(j>0&&(!(+C.nag>0)||m<b.wt+C.nag*j))j--;if(!seen['g'+j+k]){for(let q=0;q<=j;q++)seen['g'+q+k]=1;ch=true;cjPopShow({ty:'start',b,d})}}
      if(!b.lt&&m>=s&&m<Math.min(e,s+20)&&!seen['s'+k]){seen['s'+k]=1;ch=true;const pv=L[i-1];cjPopShow({ty:'start',b,d,pre:pv&&pv.k==='screen'&&cjMin(pv.t)+(+pv.m||0)===s?'<b>Masa skrin habis, letak tablet.</b>':''})}
      if(b.k==='task'&&+C.nag>0&&!b.nn&&!b.bo){const st=cjSt(d,b.id);if(st===''||st==='no')for(let j=1;j<=3;j++){const t=s+C.nag*j,e1=s+(+b.m0||0);if((!b.lt||cjGoT(d,b.id))&&!(typeof bxBusy==='function'&&bxBusy(b))&&t<e1&&m>=t&&m<Math.min(t+10,e1)&&!seen['n'+j+k]){seen['n'+j+k]=1;ch=true;const bk=typeof bxIsB==='function'&&bxIsB(b)?bxCnt(b.id):null;cjPopShow({ty:'nag',b,d,bk:bk&&bk[0]<bk[1]?bk:null})}}}
      if(b.lt&&cjGoT(d,b.id)&&!(typeof bxIsB==='function'&&bxIsB(b)&&bxCnt(b.id)[1])){const st=cjSt(d,b.id),e1=s+(+b.m0||0);if((st===''||st==='no')&&m>=e1&&m<e1+10&&!seen['o'+k]){seen['o'+k]=1;ch=true;cjPopShow({ty:'over',b,d})}}
      if(b.k==='screen'&&e-s>10&&m>=e-5&&m<e&&!seen['w'+k]){seen['w'+k]=1;ch=true;cjPopShow({ty:'warn',b,d})}});
    const el=document.getElementById('cj-left'),{c}=cjCur(L);if(el&&c){const lf=Math.max(1,Math.ceil(cjMin(c.t)+(+c.m||0)-m));el.textContent=lf+' minit lagi';const tb=document.getElementById('cj-tbar');if(tb)tb.style.width=Math.min(100,lf/Math.max(1,+c.m||1)*100).toFixed(1)+'%'}}
  if(ch)cjSeenSave(seen)}
setInterval(()=>{if(document.visibilityState==='visible')cjTick()},15000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(cjTick,1500)});
setTimeout(cjTick,4000);
/* blok baru bermula: kemas kini kad SEKARANG tanpa tunggu data */
let cjLastBlk='';setInterval(()=>{if(!cjMe()||document.visibilityState!=='visible')return;const L=cjDay(cjToday()),{c}=cjCur(L),k=((c&&c.id)||'')+(L.some(b=>b.wt!=null)||(c&&c.xt)?'|'+Math.floor(cjNowMin()):'');if(k!==cjLastBlk){cjLastBlk=k;if(S.main==='kp'||S.main==='kj')render()}},30000);

/* ---------- Misi minggu ni masa cuti = kiraan dari jadual (6 Dis 2026, Mira: "Ganti dengan jadual", tak dikira dua kali) ---------- */
const CJ_WKG=[['solat','Solat 5 waktu',b=>/solat/i.test(b.n)],['gigi','Gosok gigi',b=>/gigi/i.test(b.n)],['mengaji','Mengaji',b=>!!b.qr||/mengaji/i.test(b.n)],['buku','Latihan',b=>!!b.lt],['diari','Diari',b=>!!b.dr||/diari/i.test(b.n)]];
function cjWkBig(wk){const days=[];for(let i=0;i<7;i++){const x=cjAddD(wk,i);if(cjOn(x))days.push(x)}if(!days.length)return'';
  const rows=CJ_WKG.map(([ik,n,f])=>{let done=0,tot=0,p=0,lo=99,got=0;days.forEach(x=>cjNeed(x).filter(f).forEach(b=>{tot++;p=Math.max(p,+b.p||0);lo=Math.min(lo,+b.p||0);const st=cjSt(x,b.id),dx=(cjDec()[x]||{})[b.id]||{};if(st==='ok'){done++;got+=dx.v!=null?+dx.v:(+b.p||0)}}));return{ik,n,done,tot,got,p:lo<p?lo+'–'+p:p}}).filter(r=>r.tot);
  const nd=days.filter(x=>!(cjD().free||{})[x]).length;CJ_BP.forEach(x=>{const ok=days.filter(d=>cjSt(d,x[0])==='ok'),done=ok.length;if(nd)rows.push({ik:x[2],n:x[1],done,tot:nd,got:ok.reduce((s,d)=>{const v=((cjDec()[d]||{})[x[0]]||{}).v;return s+(v!=null?+v:x[3])},0),p:x[3]})});
  const G={};days.forEach(x=>{const sn={};cjDay(x).forEach(b=>(b.pz||[]).forEach(p=>{if(/gigi/i.test(p.n)||sn[p.id])return;sn[p.id]=1;const g=G[p.n]=G[p.n]||{ik:cjPzIk(p),n:p.n,got:0,p:+p.p||0},dx=(cjDec()[x]||{})[p.id]||{};if(cjSt(x,p.id)==='ok')g.got+=dx.v!=null?+dx.v:(+p.p||0)}))});rows.push(...Object.values(G));
  /* 10 Dis 2026 (Mira: Points serabut): petak kecil, yang dah dapat dulu; +0 dilipat */
  const tile=r=>`<div class="cjwkt ${r.got?'':'z'}">${cjStk(r.ik,'sm')}<b>${esc(r.n)}</b><span>+${r.got}</span></div>`,yes=rows.filter(r=>r.got).sort((x,y)=>y.got-x.got),no=rows.filter(r=>!r.got);
  return`<div class="cjwkg">${yes.map(tile).join('')}</div>${no.length?`<details class="cjwkz" data-dk="wkz"${CJ.dk.wkz?' open':''}><summary>Belum dapat minggu ni (${no.length})</summary><div class="cjwkg">${no.map(tile).join('')}</div></details>`:''}<p class="note">Kiraan dari jadual. Tekan DAH SIAP dalam tab Jadual.</p>`}
window.cjWkBig=cjWkBig;
/* tugasan jadual yang terlepas minggu ni (blok dah tamat, tak dihantar / ditolak), dikumpul ikut nama */
function cjMissed(wk){const out={},t=cjToday(),m=cjNowMin();for(let i=0;i<7;i++){const x=cjAddD(wk,i);if(!cjOn(x)||x>t)continue;
  cjNeed(x).forEach(b=>{if(cjSt(x,b.id)!=='x'&&x===t&&m<cjMin(b.t)+(+b.m||0)+60)return;const st=cjSt(x,b.id);if(st==='ok'||st==='wait')return;const n=cjBn(b),o=out[n]=out[n]||{n,p:0,c:0};o.c++;o.p+=+b.p||0})}
  return Object.values(out).sort((a,b)=>b.p-a.p)}
window.cjMissed=cjMissed;
/* butang BUAT terus dari jadual (6 Dis 2026, Mira) */
function cjGoBtn(d,b,big){if(b.k!=='task')return'';const n=cjBn(b)||'',RL={sifir:'🧮 BUKA SIFIR',quiz:'💡 BUKA POP QUIZ',eja:'🔤 BUKA EJA HERO',topeng:'🎭 BUKA TOPENG KATA',otak:'🧠 BUKA MISI OTAK',baca:'📖 BUKA HERO BACA',surah:'📿 BUKA SURAH'},lab=b.ra?RL[b.ra.k]:b.qr==='w'?(cjMqKhatam()?'📖 BUKA AL-QURAN':'📖 BUKA AL-WAQIAH'):b.qr==='m'?'📿 BUKA SURAH':b.dr?'📔 BUKA DIARI':/buku/i.test(n)?'📗 BUKA MISI BUKU':/sifir/i.test(n)?'🧮 BUKA SIFIR':/eja/i.test(n)?'🔤 BUKA EJA':/surah/i.test(n)?'📖 BUKA SURAH':'';
  if(!lab)return'';return b.dr?`<button class="cjgob ${big?'big':''}" data-dr="open|${b.dr}">${lab}</button>`:`<button class="cjgob ${big?'big':''}" data-cj="go|${d}|${b.id}">${lab}</button>`}
function cjGo(d,id){const b=cjDay(d,true).find(z=>z.id===id);if(!b)return;const n=b.n||'';if(b.ra)return cjRaGo(b.ra.k);
  if(b.qr==='w'){if(cjMqKhatam()){const q=cjQr().q||{};return cjRdOpen('q',+q.s||2)}return cjRdOpen('w',56)}
  if(b.qr==='m'){const M=cjQr().m||{},x=cjMqToday(d).find(z=>M[z[0]]!==d)||cjMqToday(d)[0];if(x)return cjRdOpen('m',x[0],d);return}
  if(/buku/i.test(n)&&typeof bxPlan==='function'){if(d===cjToday()&&bxIsB(b)&&bxCnt(id)[1])return bxStart(id);const P=bxPlan(),p=P.find(q=>!bxDone(q))||P[0];if(p)return bxOpen(p.b,p.ms);toast('Tiada Misi Buku hari ni.');return}
  if(typeof AP==='object'){S.main='kap';AP.sh=null;if(/sifir/i.test(n)){AP.v='sifir';AP.g=null;AP.sel=null;AP.sm='blitz'}else if(/eja/i.test(n)){AP.v='w';AP.w='english'}else{AP.v='w';AP.w='islam'}window.scrollTo(0,0);render(true)}}

/* ---------- Jadual v3 (7 Dis 2026, Mira): pil wajib / bonus dalam slot (b.pz), ✕ ✓, tukar aktiviti, tambah kad ----------
 * pz: [{id,n,p,w:1 wajib,x:minit tambahan}] · cj.od[tarikh] = jadual hari tu sahaja · pilih pil x: kid p-maliq-cj.pk, ibu bapa cjpk ({t,v}, terbaru menang)
 * cjShift MESTI sama dengan day_blocks() dalam Mac mini cuti_push.py. Status 'x' = ibu bapa tanda tak buat (0 mata, tiada tolakan). */
const CJ_PZ0='2026-12-07',CJ_XS=15;   /* sebelum tarikh ni pil wajib tak dikira */
/* id sama dalam dua slot = satu tugasan (tanda di mana-mana, mata sekali) */
const CJ_PZ={pagi:[['pz-gigi1','Gosok gigi',1,1],['bp-pinggan','Basuh pinggan',1,1],['pz-sampah','Buang sampah',1,1],['pz-sarapan','Buat sarapan sendiri',10],['pz-siap1','Pakaikan adik baju',3],['pz-pampers','Pakaikan adik pampers',1],['pz-tolong1','Tolong Bonda',1]],
  main:[['bp-adik','Jaga adik',5],['bp-sidai','Sidai baju',5,0,30],['pz-tolong2','Tolong Bonda',1],['pz-mainadik','Main dengan adik',5],['pz-rumah','Kemas rumah',5],['pz-exercise','Exercise',1]],
  luar:[['pz-mainadik2','Main dengan adik',5],['pz-angkat','Angkat baju',3],['pz-tolong3','Tolong Bonda',1]],
  bebas:[['pz-mainan','Kemas mainan',5],['pz-lipat','Lipat baju',5],['pz-gosok','Gosok baju',5]],
  lunch:[['pz-pinggan2','Basuh pinggan',1,1],['pz-sinki','Basuh sinki',7]],malam:[['pz-pinggan3','Basuh pinggan',1,1]],tidur:[['pz-gigi2','Gosok gigi',1,1]]};
const CJ_PZB={'Mandi & sarapan':'pagi','Main pagi':'main','Main di luar':'luar'};
/* jv 5 / 6 -> 7: buang slot Gosok gigi + lengkapkan pil ikut nama; pil yang Mama tambah kekal */
function cjTo7(L){(L||[]).forEach(b=>{const k=CJ_PZB[b.n];if(!k)return;const O=b.pz||[],N=cjPzDef(k).map(p=>O.find(o=>o.n===p.n)||p);b.pz=N.concat(O.filter(o=>!N.includes(o)))});
  /* id gosok gigi / pinggan lama kekal */return L}
/* jv 7 -> 8 (7 Dis 2026, Mira): pil ikut kad yang relevan sahaja. Yang dibuang masih ada dalam Mandi & sarapan / Lunch / Makan malam; pil lain yang Mama tambah kekal */
const CJ_PZO={'Main pagi':['Siapkan adik','Basuh pinggan','Buat sarapan sendiri'],'Main di luar':['Jaga adik','Siapkan adik','Basuh pinggan','Sidai baju']};
function cjTo8(L){(L||[]).forEach(b=>{const X=CJ_PZO[b.n];if(!X||!b.pz)return;const O=b.pz.filter(p=>!X.includes(p.n));if(b.n!=='Main di luar'){b.pz=O;return}
  const N=cjPzDef('luar').map(p=>O.find(o=>o.n===p.n)||p);b.pz=N.concat(O.filter(o=>!N.includes(o)))});return L}
/* jv 8 -> 9 (8 Dis 2026, Mira): harga baru setiap kerja (ikut NAMA), pil baru dalam kad yang relevan, had minggu 300 -> 1000 supaya mata + extra tak terpotong.
   Target kekal: Kem Askar 550, Fireworks 600, treat 200 (mata wajib sehari hampir sama; chores = laluan laju) */
const CJ_PR={'Jaga adik':5,'Pakaikan adik baju':3,'Pakaikan adik pampers':1,'Buat sarapan sendiri':10,'Basuh pinggan':1,'Basuh sinki':7,'Gosok gigi':1,'Sidai baju':5,'Angkat baju':3,'Lipat baju':5,'Gosok baju':5,'Kemas mainan':5,'Kemas rumah':5,'Main dengan adik':5};
const CJ_PZ9={'Mandi & sarapan':'pagi','Main pagi':'main','Main bebas':'bebas','Lunch + TV':'lunch'},CJ_NEW9=['Pakaikan adik baju','Pakaikan adik pampers','Kemas rumah','Kemas mainan','Lipat baju','Gosok baju','Basuh sinki'];
function cjTo9(L){(L||[]).forEach(b=>{if(b.qr)b.p=5;(b.pz||[]).forEach(p=>{if(p.n==='Siapkan adik')p.n='Pakaikan adik baju';if(CJ_PR[p.n]!=null)p.p=CJ_PR[p.n]});
  const k=CJ_PZ9[b.n];if(k)cjPzDef(k).forEach(p=>{if(CJ_NEW9.includes(p.n)&&!(b.pz||[]).some(o=>o.n===p.n))b.pz=(b.pz||[]).concat([p])})});return L}
function cjUp(C){const v=C.jv,up=L=>{if(v<7)cjTo7(L);if(v<8)cjTo8(L);cjTo9(L)};C.wcap=Math.max(+C.wcap||0,1000);['wd','we'].forEach(k=>{if(v===5)C[k]=cjTo6(C[k]);up(C[k])});Object.values(C.od||{}).forEach(up);C.jv=9}
const cjPzMk=(id,n,p,w,x)=>Object.assign({id,n,p},w?{w:1}:{},x?{x}:{});
function cjPzDef(k){return CJ_PZ[k].map(a=>cjPzMk(...a))}
const cjPzIk=p=>p.ik?p.ik:/gigi/i.test(p.n)?'gigi':/pinggan/i.test(p.n)?'pinggan':/sarapan/i.test(p.n)?'sarapan':/sidai|(angkat|lipat|gosok) baju/i.test(p.n)?'sidai':/sinki/i.test(p.n)?'pinggan':/mainan/i.test(p.n)?'main':/adik/i.test(p.n)?'adik':/exercise/i.test(p.n)?'luar':'bintang';
const cjHM=m=>pad(Math.floor(m/60)%24)+':'+pad(m%60);
/* jadual jv 5 -> 6: slot Gosok gigi jadi pil (id blok lama kekal supaya yang dah disahkan tak hilang); blok yang Mama ubah tak disentuh */
function cjTo6(L){L=(L||[]).slice();const f=(n,t)=>L.find(b=>b.n===n&&(!t||t(cjMin(b.t)))),put=(b,k)=>{if(b&&!b.pz)b.pz=cjPzDef(k)};
  const g1=f('Gosok gigi',t=>t<720),ms=f('Mandi & sarapan'),g2=f('Gosok gigi',t=>t>=720);put(ms,'pagi');
  if(g1&&ms){ms.pz[0].id=g1.id;if(cjMin(g1.t)+(+g1.m||0)===cjMin(ms.t)){ms.t=g1.t;ms.m=(+ms.m||0)+(+g1.m||0)}ms.d='Mandi, gosok gigi dan sarapan';L=L.filter(b=>b!==g1)}
  put(f('Main pagi'),'main');put(f('Lunch + TV'),'lunch');put(f('Makan malam'),'malam');
  if(g2){const p=cjPzDef('tidur');p[0].id=g2.id;Object.assign(g2,{id:g2.id+'-st',k:'rest',n:'Siap tidur',d:'Gosok gigi, tukar baju tidur',p:0,pz:p})}
  return L}
function cjPick(d,id){const a=((cjK().pk||{})[d]||{})[id],b=(((hpDoc()||{}).cjpk||{})[d]||{})[id],z=!a?b:!b?a:a.t>b.t?a:b;return!!(z&&z.v)}
const cjLock=b=>/solat/i.test(b.n||'');
/* slot main / rehat pertama selepas i yang cukup panjang untuk beri x minit, tanpa melepasi waktu solat */
function cjAbs(L,i,x){for(let j=i+1;j<L.length;j++){if(cjLock(L[j]))return-1;if(L[j].k!=='task'&&(+L[j].m||0)>=x+CJ_XS)return j}return-1}
function cjShift(d,L){L.forEach((b,i)=>(b.pz||[]).forEach(p=>{const x=+p.x||0;if(!x||!cjPick(d,p.id))return;const j=cjAbs(L,i,x);if(j<0)return;
  b.m=(+b.m||0)+x;for(let q=i+1;q<=j;q++)L[q].t=cjHM(cjMin(L[q].t)+x);L[j].m-=x}));return L}
/* ---------- Anjakan sebenar (7 Dis 2026, Mira): latihan (lt) tak mula selagi Maliq tak tekan MULA; slot dengan timer jalan memanjang sampai DAH SETTLE; latihan memanjang sampai DAH SIAP.
 * Lewat dimakan slot main / rehat selepasnya (tinggal min 15 minit). Solat kekal ikut jam. MESTI sama dengan late() dalam Mac mini cuti_push.py.
 * p-maliq-cj.go[d][id] = masa MULA (ms) · blok dapat m0 = minit asal, xt = sedang / telah lebih masa, wt = minit sepatutnya mula (tunggu MULA) */
const cjGoT=(d,id)=>((cjK().go||{})[d]||{})[id]||0;
function cjLate(d,L,nw){const t0=cjToday();if(d<CJ_PZ0||d>t0||!L.length)return L;const N=d===t0?Math.floor(nw==null?cjNowMin():nw)+1:0,z0=new Date(d+'T00:00:00').getTime(),mi=t=>(t-z0)/6e4,K=cjK();
  const ses=(K.ses||[]).filter(z=>z.d===d).map(z=>[Math.floor(mi(z.s)),Math.min(Math.ceil(mi(z.e)),Math.floor(mi(z.s))+180)]),T=K.tm;
  if(T&&T.d===d){const a=Math.floor(mi(T.s));ses.push([a,Math.min(T.e?Math.ceil(mi(T.e)):N,a+180)])}ses.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const lk=L.map((_,i)=>{const q=L.slice(i+1).find(cjLock);return q?cjMin(q.t):1439}),act=b=>!!b.lt&&!!(cjGoT(d,b.id)||cjSub(d,b.id));let cur=0,busy=0;
  L.forEach((b,i)=>{const s0=cjMin(b.t),m0=+b.m||0,lock=cjLock(b),g=b.lt?cjGoT(d,b.id):0,sb=cjSub(d,b.id),open=!sb&&!cjSt(d,b.id),later=L.slice(i+1).some(act),live=N>0&&N<=lk[i];
    let s=lock?s0:Math.max(s0,cur),fill=0;b.m0=m0;
    if(g){s=Math.floor(mi(g));fill=1}else if(b.lt&&open&&live&&!later&&!busy&&N>s0&&N>=s){b.wt=s;s=N;fill=1}
    if(!lock)s=Math.min(s,lk[i]);
    const P=L[i-1];if(fill&&P&&!cjLock(P)){const w=Math.max(0,s-cjMin(P.t));if(w>P.m)P.xt=1;P.m=w}
    let e=b.k==='task'?s+m0:Math.max(s0+m0,s+Math.min(m0,CJ_XS));const e0=e;
    if(g&&!later&&open&&live)busy=1;
    if(g&&!later)e=Math.max(e,sb?Math.ceil(mi(sb.t)):open&&live?N:0);
    ses.forEach(z=>{if(b.wt==null&&z[0]<e&&z[1]>e)e=z[1]});
    e=Math.max(s,Math.min(e,lk[i]));if(e>e0)b.xt=1;b.t=cjHM(s);b.m=e-s;cur=e});return L}
/* MULA latihan: hanya bila gilirannya dah sampai dan tiada timer pil jalan */
function cjMula(d,id){const b=cjDay(d).find(z=>z.id===id);if(!b||b.wt==null)return false;if(cjTmr()){toast('Tekan DAH SETTLE dulu.');cjRunTop();return false}
  const P=cjKW();P.go=P.go||{};(P.go[d]=P.go[d]||{})[id]=Date.now();cjSaveK();try{cjSound('start')}catch(_){}toast('Mula! '+(+b.m0||0)+' minit.');return true}
function cjMulaCard(d,L){const b=L.find(z=>z.wt!=null);if(!b)return'';
  return cjTmr()?`<p class="cjtg">${esc(cjBn(b))} tunggu. Tekan DAH SETTLE dulu.</p>`:`<div class="cjrun cjmula"><span class="cjrun-l">SETERUSNYA</span><b class="cjrun-n">${esc(cjBn(b))}</b><button class="cjdone" data-cj="mula|${d}|${b.id}">▶ MULA</button><span class="cjmula-s">Masa ${+b.m0||0} minit dikira lepas kamu tekan MULA.</span></div>`}
/* semua yang wajib hari tu: misi + pil wajib */
function cjNeed(d){const out=[];cjDay(d).forEach(b=>{if(b.k==='task')out.push(b);if(d>=CJ_PZ0)(b.pz||[]).forEach(p=>{if(p.w&&!out.some(o=>o.id===p.id))out.push({id:p.id,n:p.n,p:p.p,t:b.t,m:b.m,k:'task',w:1})})});return out}
function cjFind(d,id){for(const b of cjDay(d,true)){if(b.id===id)return b;const p=(b.pz||[]).find(z=>z.id===id);if(p)return{id,n:(p.w?'':'Bonus · ')+p.n,p:p.p}}return null}
function cjPzAt(d,id,bid){const L=cjDay(d),h=b=>(b.pz||[]).some(p=>p.id===id);let i=L.findIndex(b=>b.id===bid&&h(b));if(i<0)i=L.findIndex(h);return i<0?null:{L,i,b:L[i],p:L[i].pz.find(p=>p.id===id)}}
const cjPzOpen=(d,b)=>d>cjToday()||(d===cjToday()&&cjNowMin()<cjMin(b.t)+(+b.m||0));
const cjPzCan=(d,q)=>!!q.p.x&&!cjPick(d,q.p.id)&&cjPzOpen(d,q.b)&&(L=>cjAbs(L,L.findIndex(b=>b.id===q.b.id),+q.p.x)>=0)(cjPlan(d));
/* mata sebenar + ⭐ extra bila dah disahkan */
const cjGot=(d,b)=>{const x=cjSt(d,b.id)==='ok'?(cjDec()[d]||{})[b.id]:null;return x&&x.v!=null?'+'+x.v+(x.x?' ⭐':''):'+'+b.p};
function cjPzRow(d,b){if(!(b.pz||[]).length)return'';const kid=wkid();
  return`<div class="cjpz ${kid?'cjkd':''}">${b.pz.map(p=>{const st=cjSt(d,p.id),rn=cjRunIn(p.id),pk=!kid&&p.x&&cjPick(d,p.id)&&st!=='ok'&&st!=='wait';
    return`<button class="cjpzb ${p.w?'w':''} ${st} ${pk?'pk':''} ${rn?'run':''}" data-cj="pz|${d}|${p.id}|${b.id}" ${kid&&(st==='ok'||st==='wait')?'disabled':''} aria-label="${esc(p.n)}${p.w?', wajib':', bonus'}${st==='ok'?', disahkan':st==='wait'?', tunggu sahkan':''}">${rn?'⏱ ':st==='ok'?'✓ ':st==='wait'?'⏳ ':st==='no'?'↺ ':''}${p.ik?cjStk(p.ik,'pzi'):''}${p.o?cjTs(cjPzT(b,p))+' ':''}${esc(p.n)} <b>${pk?'dipilih':cjGot(d,p)}</b></button>${pk&&cjPzOpen(d,b)?`<button class="cjpzb off" data-cj="pzx|${d}|${p.id}" aria-label="Batal ${esc(p.n)}">✕</button>`:''}`}).join('')}</div>`}
function cjPzMsg(d,id){const q=cjPzAt(d,id),w=q&&q.L.slice(q.i+1).find(b=>b.k==='task');return q?q.p.n+' dipilih. '+q.b.n+' tambah '+q.p.x+' minit'+(w?', '+w.n+' mula '+cjTs(w.t):'')+'.':''}
/* tablet (7 Dis 2026, Mira): tekan pil = timer besar mula, tekan pil lain = buat sekali (SATU timer), tekan pil sama = keluarkan, DAH SETTLE = hantar semua.
 * p-maliq-cj.tm = timer berjalan {id,d,s,e,z:[{id,n,p}]} · .ses = rekod [{id,d,s,e,m,c,n:[nama]}]: masa dikira SEKALI setiap sesi, mata setiap tugasan. c:1 = lebih 3 jam (lupa tekan) */
const cjTmr=()=>cjK().tm||null;
const cjRunIn=id=>{const T=cjTmr();return!!T&&T.z.some(z=>z.id===id)};
const cjEl=(a,b)=>{const s=Math.max(0,Math.floor((b-a)/1000)),h=Math.floor(s/3600);return(h?h+':'+pad(Math.floor(s/60)%60):Math.floor(s/60))+':'+pad(s%60)};
function cjPzKid(d,id,bid){const q=cjPzAt(d,id,bid),st=cjSt(d,id);if(!q||d!==cjToday()||st==='ok'||st==='wait')return;const P=cjKW(),T=P.tm,pk=v=>{P.pk=P.pk||{};(P.pk[d]=P.pk[d]||{})[id]={t:Date.now(),v}};
  /* slot dah lepas (Mira): tanda sahaja, tiada timer, tiada pop up */
  if(!cjPzOpen(d,q.b)&&!(T&&T.z.some(z=>z.id===id))){(P.sub[d]=P.sub[d]||{})[id]={t:Date.now(),mo:'',nt:'',n:(q.p.w?'':'Bonus · ')+q.p.n,p:+q.p.p||0};cjSaveK();toast(q.p.n+' ditanda. Tunggu Mama / Papa sahkan.');return}
  if(T&&(T.d!==d||T.e)){toast('Settle yang tadi dulu.');return cjRunTop()}
  if(T&&T.z.some(z=>z.id===id)){T.z=T.z.filter(z=>z.id!==id);if(!T.z.length)delete P.tm;if(q.p.x&&cjPick(d,id)&&cjPzOpen(d,q.b))pk(0);cjSaveK();toast(q.p.n+' dikeluarkan.');return}
  const z={id,n:q.p.n,w:q.p.w?1:0,p:+q.p.p||0},can=cjPzCan(d,q);if(can)pk(1);
  if(T)T.z.push(z);else P.tm={id:newId(),d,s:Date.now(),z:[z]};cjSaveK();try{cjSound('start')}catch(_){}
  toast(can?cjPzMsg(d,id):T?q.p.n+' ditambah. Masa dikira sekali.':'Timer mula!');cjRunTop()}
function cjRunTop(){setTimeout(()=>{const e=document.getElementById('cjrun');if(e)e.scrollIntoView({block:'center',behavior:'smooth'})},150)}
function cjRun(){const T=cjTmr();if(!T)return'';
  return`<div class="cjrun" id="cjrun"><span class="cjrun-l">${T.e?'DAH SETTLE':'SEDANG BUAT'}</span><b class="cjrun-n">${T.z.map(z=>esc(z.n)).join(' + ')}</b><span class="cjrun-c" id="cj-run" data-s="${+T.s}" data-e="${+T.e||0}">${cjEl(T.s,T.e||Date.now())}</span><button class="cjdone" data-cj="settle">${T.e?'BERITAHU TOLONG APA':'✓ DAH SETTLE'}</button></div>`}
setInterval(()=>{const e=document.getElementById('cj-run');if(e)e.textContent=cjEl(+e.dataset.s,+e.dataset.e||Date.now())},1000);
function cjSettle(){const P=cjKW(),T=P.tm;if(!T)return;if(!T.e){T.e=Date.now();cjSaveK()}
  if(T.z.some(z=>/tolong bonda/i.test(z.n)))cjPopShow({ty:'ask',n:'',what:(tx,q)=>cjSettleSend(tx,q)});else cjSettleSend('')}
function cjSettleSend(tx,quiet){const P=cjKW(),T=P.tm;if(!T||!T.e)return;const raw=Math.max(1,Math.round((T.e-T.s)/6e4)),m=Math.min(180,raw),c=raw>180?1:0;tx=String(tx||'').trim().slice(0,300);
  const S2=P.sub[T.d]=P.sub[T.d]||{},go=T.z.filter(z=>!['ok','wait'].includes(cjSt(T.d,z.id)));
  go.forEach(z=>{const w=T.z.filter(y=>y!==z).map(y=>y.n);S2[z.id]=Object.assign({t:Date.now(),mo:'',nt:/tolong bonda/i.test(z.n)?tx:'',n:(z.w?'':'Bonus · ')+z.n,p:z.p,mi:m,ss:T.id},w.length?{wi:w}:{},c?{mc:1}:{})});
  P.ses=(P.ses||[]).concat([Object.assign({id:T.id,d:T.d,s:T.s,e:T.e,m,n:T.z.map(z=>z.n)},c?{c:1}:{},tx?{tx}:{})]).slice(-300);delete P.tm;cjSaveK();cjBoom();
  if(go.length&&!quiet)cjPopShow({ty:'ask',d:T.d,id:go[0].id,n:T.z.map(z=>z.n).join(' + ')+' ('+m+' minit)'});render()}
/* ibu bapa: timer yang sedang jalan + rekod masa */
const cjMiTx=p=>p.mi?` · ⏱ ${p.mc?'lebih 3 jam, mungkin lupa tekan':p.mi+' minit'}${p.wi?' (sekali dengan '+esc(p.wi.join(', '))+')':''}`:'';
function cjSesCard(){const T=cjTmr(),L=(cjK().ses||[]).filter(z=>z.d>=cjAddD(cjToday(),-6)),by={};L.forEach(z=>(by[z.d]=by[z.d]||[]).push(z));
  return(T?`<p class="cjnowrun">⏱ Sedang buat: <b>${T.z.map(z=>esc(z.n)).join(' + ')}</b> sejak ${cjWhen(T.s)}</p>`:'')+(L.length?`<details class="cjdet" data-dk="ses" ${CJ.dk.ses?'open':''}><summary>⏱ Rekod masa (hari ni ${(by[cjToday()]||[]).reduce((a,z)=>a+z.m,0)} minit)</summary>${Object.keys(by).sort().reverse().map(d=>`<p class="hpsub">${d===cjToday()?'Hari ni':esc(fmtD(d))} · ${by[d].reduce((a,z)=>a+z.m,0)} minit</p>${by[d].slice().reverse().map(z=>`<div class="cjses"><span><b>${z.n.map(esc).join(' + ')}</b><small>${cjWhen(z.s)} – ${cjWhen(z.e)}${z.tx?' · "'+esc(z.tx)+'"':''}${z.c?' · mungkin lupa tekan':''}</small></span><b>${z.c?'180+':z.m} minit</b></div>`).join('')}`).join('')}</details>`:'')}

/* ibu bapa: satu baris jadual */
const CJ_ADD=[['Wajib (pil)',[['Gosok gigi',1],['Buang sampah',1],['Basuh pinggan',1]]],['Bonus (pil)',[['Buat sarapan sendiri',10],['Basuh sinki',7],['Jaga adik',5],['Main dengan adik',5],['Pakaikan adik baju',3],['Pakaikan adik pampers',1],['Sidai baju',5,30],['Angkat baju',3],['Lipat baju',5],['Gosok baju',5],['Kemas mainan',5],['Kemas rumah',5],['Tolong Bonda',1],['Exercise',1]]],
  ['Latihan (kad sendiri)',[['Misi Buku',5,30,'Helai buku hari ni'],['Raksasa Sifir',5,30,'Buka A+ › Raksasa Sifir'],['Eja Hero',5,30,'Buka A+ › Eja Hero'],['Baca kuat',5,15,'Baca buku kuat-kuat']]]];
function cjParRow(d,b,L){const t0=cjToday(),st=cjSt(d,b.id),s=cjSub(d,b.id),x=(cjDec()[d]||{})[b.id],task=b.k==='task',mv=CJ.mv&&CJ.mv!==b.id,lock=cjLock(b),n=esc(cjBn(b));
  const ic=!task?(cjPzOpen(d,b)?'<i>+ Tambah</i>':''):lock?'':mv?'<i>Tukar</i>':'<i>⇅</i>';
  const sub=`${+b.m||0} minit${task?` <em>+${st==='ok'&&x&&x.v!=null?x.v:b.p}</em>`:''}${st==='wait'?' ⏳':''}${s&&s.nt?' "'+esc(s.nt)+'"':''}${st==='no'&&x&&x.c?' '+esc(x.c):''}`;
  const in2=`<span><b>${n}</b><small>${sub}</small></span>${ic}`;
  const btn=task?(lock?`<div class="cjq-n">${in2}</div>`:`<button class="cjq-n" data-cj="mv|${d}|${b.id}" aria-label="${mv?'Tukar dengan':'Alih'} ${n}">${in2}</button>`):ic?`<button class="cjq-n" data-cj="ad|${d}|${b.id}" aria-label="Tambah dalam ${n}">${in2}</button>`:`<div class="cjq-n">${in2}</div>`;
  const act=task&&d<=t0?`<button class="cjq-b n" data-cj="tb|${d}|${b.id}" aria-pressed="${st==='x'}" aria-label="Tak buat ${n}">✕</button><button class="cjq-b y" data-cj="${st==='ok'?'undo':'ok'}|${d}|${b.id}" aria-pressed="${st==='ok'}" aria-label="Buat ${n}">✓</button>`:'';
  return`<div class="cjq ${task?'':'cjfr'} ${st==='x'?'tak':''} ${CJ.mv===b.id?'sel':mv?(task&&!lock?'tgt':'dim'):''}"><span class="cjq-t">${cjTs(b.t)}</span><div class="cjq-c">${btn}${cjPzRow(d,b)}</div>${act}</div>`
    +(CJ.mv===b.id?`<div class="cjq-m"><p>Tekan kad yang nak ditukar dengan <b>${n}</b>.</p><button class="btn ghost" data-cj="mvc">Batal</button></div>`:'')
    +(CJ.ad&&CJ.ad.id===b.id?cjAddForm(d,b):'')
    +(CJ.ms&&CJ.ms.id===b.id?`<div class="cjq-m" role="status"><p>${esc(CJ.ms.tx)} Hari ni sahaja.</p><div><button class="btn" data-cj="evd|${d}">Setiap hari</button><button class="btn ghost" data-cj="mvu">Undo</button><button class="btn ghost" data-cj="mvc">Okay</button></div></div>`:'')}
/* ruang kosong dalam slot: kalau slot dah mula, kad baru bermula dari sekarang (bulat 5 minit) */
function cjRoom(d,b){b=cjPlan(d).find(z=>z.id===b.id)||b;const off=d===cjToday()?Math.max(0,Math.ceil((cjNowMin()-cjMin(b.t))/5)*5):0;return{off,m:(+b.m||0)-off}}
function cjAddForm(d,b){const A=CJ.ad,rm=cjRoom(d,b).m,[g,i]=A.w.split('-').map(Number),o=CJ_ADD[g][1][i],ln=[10,15,20,30,45,60].filter(m=>m<=rm);
  if(g===2&&!ln.includes(A.m))A.m=ln.filter(m=>m<=o[2]).pop()||0;
  return`<div class="cjq-m"><label class="fl">Tambah dalam ${esc(b.n)}<select class="txt sel" id="cjad-w" data-cjad="w">${CJ_ADD.map((G,x)=>x===2&&!ln.length?'':`<optgroup label="${G[0]}">${G[1].map((z,y)=>`<option value="${x}-${y}" ${A.w===x+'-'+y?'selected':''}>${z[0]} (+${z[1]})</option>`).join('')}</optgroup>`).join('')}</select></label>
   ${g===2?`<label class="fl">Berapa lama<select class="txt sel" id="cjad-m" data-cjad="m">${ln.map(m=>`<option value="${m}" ${A.m===m?'selected':''}>${m} minit</option>`).join('')}</select></label>`:''}
   <div><button class="btn" data-cj="adp|${d}|${b.id}">Masukkan</button><button class="btn ghost" data-cj="mvc">Batal</button></div></div>`}
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.cjad;if(!k||!CJ.ad)return;if(k==='w'){CJ.ad.w=e.target.value;CJ.ad.m=0}else CJ.ad.m=+e.target.value;render(true)});
/* ubah satu senarai jadual; blok dicari ikut masa asal + nama supaya jalan untuk wd, we dan od. Pulangkan true kalau jumpa */
function cjOp(L,o,off){const at=k=>L.findIndex(b=>b.t===k.t&&b.n===k.n),i=at(o.a);if(i<0)return false;const b=L[i];
  if(o.k==='sw'){const j=at(o.b);if(j<0)return false;const c=L[j];L[i]=Object.assign({},c,{t:b.t,m:b.m});L[j]=Object.assign({},b,{t:c.t,m:c.m});return true}
  if(o.k==='pz'){if((b.pz||[]).some(p=>p.n===o.p.n))return false;b.pz=(b.pz||[]).concat([Object.assign({},o.p)]);return true}
  const s=cjMin(b.t),m=+b.m||0,rest=m-off-o.m;if(rest<0)return false;const N=[Object.assign({},o.c,{t:cjHM(s+off),m:o.m})];
  if(off)N.unshift(Object.assign({},b,{m:off}));if(rest){const z=Object.assign({},b,{t:cjHM(s+off+o.m),m:rest});if(off){z.id=newId();delete z.pz}N.push(z)}
  else if(!off&&(b.pz||[]).length)N[0].pz=b.pz;   /* slot habis diambil: pil ikut kad baru */
  L.splice(i,1,...N);return true}
const cjBase=(C,d)=>{const w=new Date(d+'T12:00').getDay();return(C.od||{})[d]||(w===0||w===6?C.we:C.wd)||[]};
const cjCopy=o=>JSON.parse(JSON.stringify(o));
/* pil yang dah dipilih mesti masih ada ruang selepas jadual diubah */
const cjXn=d=>{let n=0;const C=cjD(),w=cjBase(C,d).reduce((a,b)=>a+(+b.m||0),0),L=cjPlan(d);cjBase(C,d).forEach(b=>{const v=L.find(z=>z.id===b.id);if(v&&(+v.m||0)>(+b.m||0))n++});return w?n:0};
function cjToday1(D,d,o,off,id,tx){const C=D.cj,old={od:cjCopy(C.od||{}),wd:cjCopy(C.wd),we:cjCopy(C.we)},n0=cjXn(d),L=cjCopy(cjBase(C,d));
  if(!cjOp(L,o,off||0)){toast(o.k==='pz'?'Pil tu dah ada dalam slot ni.':'Tak cukup masa dalam slot ni.');return}
  C.od=C.od||{};C.od[d]=L.sort((a,b)=>cjMin(a.t)-cjMin(b.t));
  if(cjXn(d)<n0){C.od=old.od;toast('Tak cukup masa sebab Sidai baju dah dipilih. Pilih masa lebih pendek atau slot lain.');return}
  CJ.ms={id,tx,o,old};CJ.ad=null;CJ.mv=null;hpSaveD()}
function cjParAct(D,a,d,id){const C=D.cj;if(!C)return false;const L=d&&/^\d{4}-/.test(d)?cjPlan(d):[],b=L.find(z=>z.id===id),B=d&&b?cjBase(C,d).find(z=>z.id===id):null,key=z=>({t:z.t,n:z.n});
  if(a==='tb'){const on=cjSt(d,id)==='x';cjUndo(d,id);if(!on){D.cjd=D.cjd||{};(D.cjd[d]=D.cjd[d]||{})[id]={s:'x',t:Date.now(),w:hpWho()}}hpSaveD();toast(on?'Tanda dibuang.':'Ditanda tak buat. 0 points.');return true}
  if(a==='pz'){const q=cjPzAt(d,id),st=cjSt(d,id);if(!q||d>cjToday())return true;
    if(st==='ok'){cjUndo(d,id);toast('Pengesahan dibatalkan.')}
    else if(st!=='wait'&&cjPzCan(d,q)){D.cjpk=D.cjpk||{};(D.cjpk[d]=D.cjpk[d]||{})[id]={t:Date.now(),v:1};toast(cjPzMsg(d,id))}
    else toast('Disahkan +'+cjDecide(d,id,true,'')+'.');hpSaveD();return true}
  if(a==='pzx'){D.cjpk=D.cjpk||{};(D.cjpk[d]=D.cjpk[d]||{})[id]={t:Date.now(),v:0};hpSaveD();toast('Dibatalkan. Jadual balik asal.');return true}
  if(a==='mvc'){CJ.mv=CJ.ad=CJ.ms=null;return true}
  if(a==='mv'){CJ.ad=CJ.ms=null;if(!b||!B)return true;if(!CJ.mv){CJ.mv=id;return true}if(CJ.mv===id){CJ.mv=null;return true}
    const p=L.find(z=>z.id===CJ.mv),P=cjBase(C,d).find(z=>z.id===CJ.mv);CJ.mv=null;if(!P||cjLock(P)||cjLock(B))return true;
    cjToday1(D,d,{k:'sw',a:key(P),b:key(B)},0,P.id,p.n+' kini '+cjTs(b.t)+', '+b.n+' kini '+cjTs(p.t)+'.');return true}
  if(a==='ad'){CJ.mv=CJ.ms=null;CJ.ad=CJ.ad&&CJ.ad.id===id?null:{id,w:'0-0',m:0};return true}
  if(a==='adp'){if(!b||!B||!CJ.ad)return true;const[g,i]=CJ.ad.w.split('-').map(Number),o=CJ_ADD[g][1][i];
    if(g<2)cjToday1(D,d,{k:'pz',a:key(B),p:cjPzMk('pz-'+newId(),o[0],o[1],g===0,o[2])},0,id,o[0]+' masuk dalam '+b.n+'.');
    else{const rm=cjRoom(d,b);if(!CJ.ad.m||CJ.ad.m>rm.m){toast('Tak cukup masa dalam slot ni.');return true}const c={id:newId(),k:'task',n:o[0],d:o[3],p:o[1],lt:1};
      cjToday1(D,d,{k:'cd',a:key(B),m:CJ.ad.m,c},rm.off,rm.off||(+B.m||0)>CJ.ad.m?id:c.id,o[0]+' masuk pada '+cjTs(cjHM(cjMin(b.t)+rm.off))+'.')}return true}
  if(a==='evd'){const M=CJ.ms;CJ.ms=null;if(!M)return true;let n=0;['wd','we'].forEach(k=>{const Z=cjCopy(C[k]||[]);if(cjOp(Z,M.o,0)){C[k]=Z.sort((p,q)=>cjMin(p.t)-cjMin(q.t));n++}});
    Object.keys(C.od||{}).forEach(k=>{if(k>d)cjOp(C.od[k],M.o,0)});hpSaveD();toast(n?'Disimpan untuk setiap hari.':'Jadual asal dah lain. Ubah melalui ✎ Ubah jadual.');return true}
  if(a==='mvu'){const M=CJ.ms;CJ.ms=null;if(M){Object.assign(C,M.old);hpSaveD();toast('Jadual balik asal.')}return true}
  return false}

/* 12 Dis 2026 (Mira): Home tablet Maliq. Tarikh penting = khas Maliq (mula sekolah + acara Maliq / sekolah / kem akan datang).
   Checklist = tugas WAJIB hari ni dari jadual (cjNeed: mengaji, buku latihan, pil wajib ...), tekan = tab Jadual. */
const MQ_SEK='2027-01-04',MQ_TH='Tahun 4';   /* poster Cuti sekolah 2027 Kumpulan B: 1-3 Jan cuti akhir 2026 */
function mqDates(){const t=cjToday(),dd=d=>Math.round((new Date(d+'T00:00')-new Date(t+'T00:00'))/864e5),o=[];
  if(t<=MQ_SEK)o.push({ic:'🎒',n:'Mula sekolah '+MQ_TH,d:dd(MQ_SEK)});
  const rx=/\b(maliq|kem|camp|askar|soldier|sekolah)\b/i;
  Object.values(S.events||{}).filter(e=>e&&e.date>=t&&(((e.who||[]).includes('maliq'))||e.type==='sekolah'&&!(e.who||[]).length||rx.test(e.title||''))&&!(((e.who||[]).includes('musa')||/\bmusa\b/i.test(e.title||''))&&!(e.who||[]).includes('maliq')&&!/\bmaliq\b/i.test(e.title||''))).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0)
   .forEach(e=>{const tt=ETM[e.type]||ETM.lain;o.push({ic:tt[2],n:String(e.title||'').replace(/\s*Maliq\b/i,''),d:dd(e.date)})});
  const sk=o[0]&&o[0].ic==='🎒'&&o[0].n.startsWith('Mula sekolah')?o.shift():null;o.sort((a,b)=>a.d-b.d);const L=(sk?[sk]:[]).concat(o.slice(0,sk?2:3));   // mula sekolah sentiasa di atas
  return`<div class="sbox sdates mqd"><span class="lab">Tarikh penting</span>${L.length?L.map(x=>`<span class="dt"><span aria-hidden="true">${x.ic}</span><span>${esc(x.n)} · <b class="mqdd">${x.d===0?'hari ni!':x.d===1?'esok!':x.d+' hari'}</b></span></span>`).join(''):'<small>Tiada acara akan datang</small>'}</div>`}
function mqCk(){const d=cjToday(),N=(typeof cjDay==='function'?cjDay(d):[]).filter(b=>b.k==='task'&&!/^(solat|nap|tidur|makan|rehat|mandi|balik\s*&\s*mandi)\b/i.test(b.n||'')).map(b=>({id:b.id,n:String(b.rn||b.n||'').replace(/^Latihan \d+\s*·\s*/,'')})),   // blok tugas (mengaji, latihan, buku ...), tanpa solat & pil kecil
  st=x=>cjSt(d,x.id),okd=x=>['ok','wait'].includes(st(x)),dn=N.filter(okd).length,left=N.filter(x=>!okd(x));
  const row=x=>`<span class="mqi${okd(x)?' ok':''}">${okd(x)?'✅':'☐'} ${esc(x.n)}</span>`;
  const pop=S.mqck?`<div class="evpov"><button class="evpbg" data-cj="mqck|" aria-label="Tutup"></button><div class="evpbox mqpop" role="dialog" aria-label="Wajib hari ni">
    <div class="head"><h2>Wajib hari ni · ${dn} / ${N.length}</h2><button class="sedit" data-cj="mqck|">Tutup</button></div>
    <div class="mqck-l">${left.map(row).join('')}${N.filter(okd).map(row).join('')}</div>
    <button class="btn mqgo" data-cj="mqgo">Buka Jadual</button></div></div>`:'';
  return`<div class="sbox mqck"><span class="mqck-h"><b class="ckn">Wajib hari ni</b>${N.length?`<span class="mqck-n">${dn} / ${N.length}</span>`:''}</span>`+
   (N.length?(left.length?`<span class="mqck-l">${left.slice(0,2).map(row).join('')}</span>`:'<small>Semua siap! Hebat Maliq 🎉</small>')+`<button class="mqmore" data-cj="mqck|1">TENGOK LAGI${left.length>2?' (+'+(left.length-2)+')':''}</button>`:'<small>Tiada tugas wajib hari ni</small>')+`</div>${pop}`}
