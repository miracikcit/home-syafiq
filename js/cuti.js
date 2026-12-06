/* cuti.js (30 Nov 2026): Jadual Cuti Hero Maliq (cuti akhir tahun 5 Dis 2026 – 3 Jan 2027, Kumpulan B).
 * Keputusan Mira: kerja selang-seli dengan masa main, skrin 1 jam sahaja sehari; Maliq HANYA boleh tekan DAH SIAP,
 * Mama / Papa sahkan semua; pop up di skrin tablet ikut masa; bila disahkan keluar animasi JOB WELL DONE + Hero Points;
 * Mama boleh ubah jadual; hari bebas untuk trip / kenduri.
 * Data:
 *   well/pts-maliq.cj   ibu bapa tulis, tablet baca: {start,end,wd:[blok],we:[blok],th:{tarikh:misi tema},thw:{isnin:nama minggu},free:{tarikh:1},wcap,full,stk,nag}
 *                       blok {id,t:'08:00',m:minit,k:'task'|'play'|'screen'|'rest',n,d,p,tm:1 (guna misi tema hari tu)}
 *   well/pts-maliq.cjd  keputusan ibu bapa: {tarikh:{blok:{s:'ok'|'no',t,w,v,c}}}. Mata masuk log Hero Points (k:'cj', ref 'cj:<tarikh>:<blok>' / ':full' / 'cj:wk:<isnin>')
 *   well/p-maliq-cj     tablet tulis: {sub:{tarikh:{blok:{t,mo,nt,n,p}}}, push:<langganan push tablet>}
 *   well/push-<mira|syafiq>  {subs:[langganan push phone ibu bapa]} (tablet tak boleh baca)
 * Notifikasi push (peringatan ke tablet, "Maliq siap" ke phone ibu bapa, "Job well done" ke tablet) dihantar oleh Mac mini:
 *   ~/Library/Application Support/HomeSyafiq/cuti_push.py (launchd com.miracikcit.homesyafiq-cuti, setiap 60 s). Kunci peribadi VAPID dalam ~/.config/homesyafiq/vapid.json.
 */
const CJK='maliq',CJ_VAPID='BLmDBHVHZjBUCr7-KvCPbfaXfHWCI5TFHdW689MyFyZUmdSE5BZENmz7NGsOWG21roYtoo-Z5qZNSvcUSrpEfp8';
const CJ_TY={task:'Kerja',play:'Main',screen:'Skrin',rest:'Rehat'};
const CJ_MO={a:'😀',b:'🙂',c:'😩'};
const CJ_NO=['Belum siap lagi','Kurang kemas, buat semula','Mama nak tengok dulu'];
const CJ={vo:{},xo:false,sheet:null,mo:'',nt:'',rej:null,ed:null,edt:'wd',push:'',dk:{}};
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
    b('06:15',20,'task','Mengaji Al-Waqiah','Tekan BUKA SURAH, baca Surah Al-Waqiah',2,{qr:'w'}),
    b('06:35',10,'task','Gosok gigi','Gosok gigi pagi sampai bersih',2),
    b('06:45',45,'rest','Mandi & sarapan','Mandi dan makan sarapan'),
    b('07:30',60,'play','Main pagi','Main dalam rumah, tolong Bonda kalau diminta'),
    b('08:30',30,'task','Latihan 1 · Misi Buku','Buat helai buku hari ni. Siap dalam 30 minit = markah penuh!',5,{lt:1}),
    b('09:00',15,'rest','Rehat','Minum air, regang badan'),
    b('09:15',30,'task','Latihan 2 · Raksasa Sifir / Pop Quiz','Buka A+ › Raksasa Sifir atau Pop Quiz. Siap on time = penuh!',5,{lt:1}),
    b('09:45',30,'play','Main & snek','Main apa-apa (bukan skrin)'),
    b('10:15',30,'task','Latihan 3 · Eja Hero / Misi Otak','Buka A+ › Eja Hero atau Misi Otak',5,{lt:1,bl:1}),
    b('10:45',75,'play','Main bebas','Main dalam rumah, tanpa skrin'),
    b('12:00',120,'task','Nap','Baring dan tidur. Tunggu dalam bilik sampai pukul 2',1,{nn:1}),
    b('14:00',10,'task','Solat Zuhur','Ambil wuduk, solat Zuhur',1),
    b('14:10',50,'screen','Lunch + TV','Makan tengah hari sambil tengok TV sampai pukul 3'),
    b('15:00',30,'task','Latihan 4 · Misi Buku','Helai buku seterusnya. 30 minit, jom!',5,{lt:1}),
    b('15:30',15,'rest','Rehat','Minum air, snek'),
    b('15:45',30,'task','Latihan 5 · Surah / baca kuat','Ulang surah dalam A+ atau baca kuat 15 minit',5,{lt:1}),
    b('16:15',20,'play','Main dalam rumah','Main sendiri atau dengan Musa'),
    b('16:35',10,'task','Solat Asar','Solat Asar dulu, baru main luar',1),
    b('16:45',120,'play','Main di luar','Basikal, bola, main dengan kawan. Balik pukul 6:45'),
    b('18:45',15,'task','Balik & mandi','Balik on time pukul 6:45, terus mandi',1),
    b('19:00',15,'rest','Makan malam','Makan dengan keluarga'),
    b('19:15',10,'task','Solat Maghrib','Solat Maghrib',1),
    b('19:25',35,'task','Mengaji Muqaddam','3 surah Muqaddam hari ni. Tekan BUKA pada setiap surah',3,{qr:'m'}),
    b('20:00',30,'task','Diari','Tulis Diari Hero sampai Isyak',3,{dr:'w'}),
    b('20:30',15,'task','Solat Isyak','Solat Isyak',1),
    b('20:45',10,'task','Gosok gigi','Gosok gigi malam sebelum tidur',2),
    b('20:55',5,'task','Tidur','Baring, tidur pukul 9',1,{nn:1})]}
const CJ_CAMP={s:'2026-12-07',e:'2026-12-26',d:'2026-12-27',tg:550,n:'Kem Askar'};
const CJ_RK=[['Rekrut',0,'🪖'],['Prebet',140,'⭐'],['Koperal',280,'🎖️'],['Sarjan',420,'🏅'],['Kapten',550,'👑']];
/* sticker jadual (Codex, img/cj/<k>.webp; emoji sandaran) */
const CJ_IK={solat:'🕌',mengaji:'📖',gigi:'🪥',mandi:'🚿',sarapan:'🍳',adik:'👕',pinggan:'🍽️',sidai:'👚',behave:'👍',dengar:'👂',buku:'📚',sifir:'👾',quiz:'💡',eja:'🔤',surah:'📿',rehat:'🧃',main:'🧱',nap:'😴',tv:'📺',luar:'🚲',makan:'🍛',diari:'📔',tidur:'🛏️',bintang:'⭐',jam:'⏰'};
const CJ_IKR=[[/subuh|zuhur|asar|maghrib|isyak|solat/i,'solat'],[/mengaji/i,'mengaji'],[/gigi/i,'gigi'],[/sarapan/i,'sarapan'],[/mandi/i,'mandi'],[/misi buku/i,'buku'],[/sifir/i,'sifir'],[/quiz/i,'quiz'],[/eja|otak/i,'eja'],[/surah|baca/i,'surah'],[/nap/i,'nap'],[/tv|skrin/i,'tv'],[/luar/i,'luar'],[/makan/i,'makan'],[/diari/i,'diari'],[/tidur/i,'tidur'],[/rehat|snek/i,'rehat'],[/main/i,'main']];
const cjIk=b=>b.ik||((CJ_IKR.find(r=>r[0].test(b.n||''))||[])[1])||'jam';
const cjStk=(k,c)=>`<span class="cjs ${c||''}" aria-hidden="true"><i>${CJ_IK[k]||'⭐'}</i><img src="img/cj/${k}.webp" alt="" onerror="this.remove()"></span>`;
/* aktiviti bonus = pil kecil (6 Dis 2026, Mira): Maliq tick, Mama / Papa sahkan */
const CJ_BP=[['bp-adik','Uruskan adik','adik',1],['bp-pinggan','Basuh pinggan','pinggan',1],['bp-sidai','Sidai baju','sidai',1],['bp-behave','Behave','behave',1],['bp-dengar','Dengar cakap Bonda','dengar',1]];
const CJ_X=[['xlt','Latihan extra 15 minit','Eja / Sifir / Quiz 15 minit lagi',3],['xbk','Baca kuat 10 minit','Baca buku kuat-kuat depan Mama',2],['xch','Chore pilihan Mama','Tanya Mama nak tolong apa',2]];
function cjDefaults(){const b=(t,m,k,n,d,p,x)=>Object.assign({id:newId(),t,m,k,n,d,p:p||0},x||{});
  return{jv:5,camp:Object.assign({},CJ_CAMP),start:'2026-12-05',end:'2027-01-03',wcap:300,full:5,stk:10,nag:15,ailim:20,free:{},mk:CJ_MK.slice(),rw:CJ_RW.slice(),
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
const cjD=()=>{const D=hpDoc();return(D&&D.cj)||null};
const cjDec=()=>{const D=hpDoc();return(D&&D.cjd)||{}};
const cjK=()=>WL()['p-'+CJK+'-cj']||{};
function cjKW(){const P=wdoc('p-'+CJK+'-cj',{});P.sub=P.sub||{};return P}
const cjSaveK=()=>wsave('p-'+CJK+'-cj');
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
/* blok satu hari (kosong kalau bukan cuti atau hari bebas). Misi Tema ambil teks tarikh tu. */
function cjDay(d,all){const C=cjD();if(!C||!cjOn(d)||(!all&&(C.free||{})[d]))return[];const w=new Date(d+'T12:00').getDay(),L=(w===0||w===6?C.we:C.wd)||[];
  return L.filter(b=>!b.bo&&(!b.dw||!b.dw.length||b.dw.includes(w))).map(b=>Object.assign({},b,b.tm&&(C.th||{})[d]?{d:C.th[d]}:{})).sort((a,b)=>cjMin(a.t)-cjMin(b.t))}
function cjCur(L){const m=cjNowMin();let c=null,nx=null;L.forEach(b=>{const s=cjMin(b.t);if(s<=m&&m<s+(+b.m||0))c=b;if(s>m&&!nx)nx=b});return{c,nx}}
const cjSub=(d,id)=>((cjK().sub||{})[d]||{})[id];
const cjStp=(d,id)=>(((cjK().stp||{})[d]||{})[id])||[];
const cjPl=(d,id)=>((cjK().pl||{})[d]||{})[id];
const cjWh=d=>(cjK().wh||{})[d];
function cjSt(d,id){const s=cjSub(d,id),x=(cjDec()[d]||{})[id];
  if(x&&x.s==='ok')return'ok';if(s&&(!x||s.t>x.t))return'wait';if(x&&x.s==='no')return'no';return''}
function cjWeekName(d){const C=cjD();return((C&&C.thw)||{})[cjWk(d)]||''}
function cjDayPts(d){const D=hpDoc();return((D&&D.log)||[]).filter(e=>e.k==='cj'&&String(e.ref||'').startsWith('cj:'+d+':')).reduce((a,e)=>a+(+e.v||0),0)}
function cjMax(d){const C=cjD(),L=cjDay(d).filter(b=>b.k==='task'&&!b.bo);return L.reduce((a,b)=>a+(+b.p||0),0)+(L.length&&C?+C.full||0:0)}
/* semua yang tunggu disahkan (semua tarikh), paling lama dulu */
function cjPend(){const S2=cjK().sub||{},out=[];Object.keys(S2).sort().forEach(d=>Object.keys(S2[d]).forEach(id=>{if(cjSt(d,id)==='wait')out.push(Object.assign({d,id},S2[d][id]))}));return out.sort((a,b)=>a.t-b.t)}

/* ibu bapa: tulis jadual lalai sekali (Mac mini perlukan jadual dalam data untuk hantar peringatan) */
function cjSync(){if(wkid()||!S.ready)return;const D=hpDoc();if(!D)return;
  /* jv 2 (2 Dis 2026, Mira): jadual Isnin–Jumaat baru mula 6 pagi dengan dua blok Diari Hero; ganti sekali sahaja, lepas tu Mama ubah sendiri */
  if(D.cj){if((D.cj.jv||1)<5){const keep=L=>{const N=cjSchool(),O=(L||[]).slice();N.forEach(b=>{let i=O.findIndex(o=>o.n===b.n&&o.t===b.t);if(i<0)i=O.findIndex(o=>o.n===b.n);if(i<0&&b.qr==='w')i=O.findIndex(o=>o.n==='Mengaji');if(i>=0){b.id=O[i].id;O.splice(i,1)}});return N};D.cj.wd=keep(D.cj.wd);D.cj.we=keep(D.cj.we);D.cj.jv=5;D.cj.wcap=Math.max(+D.cj.wcap||0,300);D.cj.camp=D.cj.camp||Object.assign({},CJ_CAMP);setTimeout(hpSaveD,0)}return}D.cj=cjDefaults();setTimeout(hpSaveD,0)}

/* ---------- mata ---------- */
function cjUsed(D,wk){return(D.log||[]).filter(e=>e.k==='cj'&&hpWkKey(e.wt||e.t)===wk).reduce((a,e)=>a+(+e.v||0),0)}
function cjAdd(D,ref,v,n,d){if((D.log||[]).some(e=>e.ref===ref))return 0;const room=Math.max(0,(+D.cj.wcap||100)-cjUsed(D,cjWk(d))),x=Math.min(+v||0,room);
  D.log=D.log||[];D.log.push({id:newId(),t:Date.now(),w:hpWho(),v:x,n,k:'cj',ref,wt:cjT12(d)});return x}
function cjFullDay(d){const L=cjDay(d).filter(b=>b.k==='task'&&!b.bo);return L.length>0&&L.every(b=>cjSt(d,b.id)==='ok')}
function cjBonus(D,d){const C=D.cj;if(cjFullDay(d))cjAdd(D,'cj:'+d+':full',+C.full||0,'Cuti · Hari Hero Penuh',d);
  const wk=cjWk(d);let n=0;for(let i=0;i<7;i++){const x=cjAddD(wk,i);if((D.log||[]).some(e=>e.ref==='cj:'+x+':full'))n++}
  if(n>=5&&+C.stk)cjAdd(D,'cj:wk:'+wk,+C.stk,'Cuti · Streak 5 hari penuh',d);
  const dd=(D.cjd||{})[d]||{};if(cjDay(d,true).filter(b=>b.lt&&(dd[b.id]||{}).ot).length>=3)cjAdd(D,'cj:'+d+':kombo',3,'Cuti · Kombo 3 latihan on time',d)}
/* markah latihan bertimer: siap dalam blok = penuh; lepas rehat sekali (<= 2x masa + 15 min) = 60%; lagi lewat = 20% (min 1) */
function cjSug(d,b){const s=cjSub(d,b.id),p=+b.p||0;if(!b.lt)return{v:p,ot:0};const st=new Date(d+'T'+b.t+':00').getTime(),el=((s?s.t:Date.now())-st)/6e4,m=+b.m||30;
  if(el<=m)return{v:p,ot:1};if(el<=2*m+15)return{v:Math.max(1,Math.round(p*.6)),ot:0};return{v:Math.max(1,Math.round(p*.2)),ot:0}}
function cjDecide(d,id,ok,c,vo){const D=hpDoc();if(!D||!D.cj)return 0;const b=cjDay(d,true).find(z=>z.id===id)||cjSub(d,id)||{n:'Blok',p:0};
  D.cjd=D.cjd||{};const dd=D.cjd[d]=D.cjd[d]||{};let v=0;
  if(ok){const sg=b.lt?cjSug(d,b):{v:+b.p||0,ot:0},pv=vo!=null?+vo:sg.v;dd[id]={s:'ok',t:Date.now(),w:hpWho(),v:0,ot:sg.ot&&pv>=(+b.p||0)?1:0};v=cjAdd(D,'cj:'+d+':'+id,pv,'Cuti · '+b.n,d);dd[id].v=v;cjBonus(D,d)}
  else dd[id]={s:'no',t:Date.now(),w:hpWho(),c:c||''};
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
const cjQr=()=>cjK().qr||{};
function cjMqBid(d){const b=cjDay(d,true).find(z=>z.qr==='m');return b?b.id:''}
/* ok = disahkan · wait = dihantar · rd = dibaca belum hantar / ditolak · '' = belum */
function cjMqSt(n){const d=(cjQr().m||{})[n];if(!d)return'';const id=cjMqBid(d),s=id?cjSt(d,id):'';return s==='ok'?'ok':s==='wait'?'wait':'rd'}
const cjMqDone=()=>CJ_MQ.filter(x=>cjMqSt(x[0])==='ok').length;
const cjMqKhatam=()=>cjMqDone()>=CJ_MQ.length;
function cjMqToday(d){const M=cjQr().m||{},pick=CJ_MQ.filter(x=>M[x[0]]===d);
  for(const x of CJ_MQ){if(pick.length>=3)break;if(pick.includes(x))continue;const st=cjMqSt(x[0]);if(st!=='ok'&&st!=='wait')pick.push(x)}
  return pick.sort((a,b)=>CJ_MQ.indexOf(a)-CJ_MQ.indexOf(b))}
const cjBn=b=>b.qr==='w'&&cjMqKhatam()?'Mengaji Al-Quran':b.n;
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
/* pembaca penuh skrin: satu ayat satu skrin, tulisan besar (luar render() supaya kedudukan tak hilang) */
const CJR={m:'',s:0,i:0,A:null,d:''};
function cjRdOpen(m,s,d){CJR.m=m;CJR.s=+s;CJR.A=null;CJR.d=/^\d{4}-\d\d-\d\d$/.test(d||'')?d:cjToday();CJR.i=m==='q'&&+((cjQr().q||{}).s)===+s?Math.max(0,+((cjQr().q||{}).a)||0):0;
  let el=document.getElementById('cjrd');if(!el){el=document.createElement('div');el.id='cjrd';el.className='cjrd';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.appendChild(el);
    el.addEventListener('click',e=>{const t=e.target.closest('[data-rd]');if(t)cjRdAct(t.dataset.rd)})}
  cjRdDraw();apMqLoad(CJR.s).then(A=>{if(CJR.s===+s){CJR.A=A;CJR.i=Math.min(CJR.i,A.length-1);cjRdDraw()}}).catch(()=>{if(CJR.s===+s){CJR.A=[];cjRdDraw()}})}
function cjRdDraw(){const el=document.getElementById('cjrd');if(!el)return;const[nm]=cjSn(CJR.s),A=CJR.A,n=A?A.length:0,last=n&&CJR.i>=n-1,d=cjToday();
  const marked=CJR.m==='m'&&(cjQr().m||{})[CJR.s]===CJR.d;
  let body=!A?'<p class="cjrd-w">Sedang buka surah…</p>':!n?'<p class="cjrd-w">Tak dapat buka surah. Sambung internet, kemudian cuba lagi.</p>':`<p class="cjrd-a" lang="ar" dir="rtl">${esc(A[CJR.i])}</p>`;
  el.innerHTML=`<div class="cjrd-in"><div class="cjrd-h"><span>${cjStk('mengaji','sm')}<b>${esc(nm)}</b>${n?`<small>ayat ${CJR.i+1} / ${n}</small>`:''}</span><button class="cjrd-x" data-rd="x" aria-label="Tutup">✕</button></div>
    <div class="cjrd-bar"><i style="width:${n?((CJR.i+1)/n*100).toFixed(1):0}%"></i></div>${body}
    <div class="cjrd-f"><button class="cjrd-b" data-rd="p" ${CJR.i<=0?'disabled':''}>‹ Sebelum</button>${last?(CJR.m==='m'?`<button class="cjrd-b ok" data-rd="ok">${marked?'✓ DAH BACA':'✓ DAH BACA SURAH NI'}</button>`:CJR.m==='q'?(CJR.s<114?`<button class="cjrd-b ok" data-rd="nx">Surah seterusnya ›</button>`:`<button class="cjrd-b ok" data-rd="x">✓ Khatam! Tutup</button>`):`<button class="cjrd-b ok" data-rd="x">✓ HABIS! Tutup</button>`):`<button class="cjrd-b go" data-rd="n" ${n?'':'disabled'}>Seterusnya ›</button>`}</div></div>`}
function cjBoom(){const c=document.createElement('div');c.className='cjboom';c.innerHTML=cjConfetti(40);document.body.appendChild(c);setTimeout(()=>c.remove(),3600)}
function cjRdSaveQ(){if(CJR.m!=='q'||!CJR.A||!CJR.A.length)return;CJR.i=Math.min(CJR.i,CJR.A.length-1);const P=cjKW();P.qr=P.qr||{};P.qr.q={s:CJR.s,a:CJR.i};cjSaveK()}
function cjRdAct(a){const n=CJR.A?CJR.A.length:0;
  if(a==='x'){cjRdSaveQ();const el=document.getElementById('cjrd');if(el)el.remove();return render()}
  if(a==='p'&&CJR.i>0)CJR.i--;else if(a==='n'&&CJR.i<n-1)CJR.i++;
  else if(a==='nx'&&CJR.s<114){const P=cjKW();P.qr=P.qr||{};P.qr.q={s:CJR.s+1,a:0};cjSaveK();return cjRdOpen('q',CJR.s+1)}
  else if(a==='ok'){const P=cjKW();P.qr=P.qr||{};P.qr.m=P.qr.m||{};const dd=CJR.d;P.qr.m[CJR.s]=dd;cjSaveK();cjBoom();
    const nx=cjMqToday(dd).find(x=>P.qr.m[x[0]]!==dd);if(nx)return cjRdOpen('m',nx[0],dd);const el=document.getElementById('cjrd');if(el)el.remove();return render()}
  cjRdDraw()}


/* ---------- tablet Maliq ---------- */
function cjKid(){if(!cjMe()||!S.ready)return'';const C=cjD();if(!C)return'';const d=cjToday();
  const nb=cjPushBtn('kid');
  if(d<C.start){const n=Math.round((cjT12(C.start)-cjT12(d))/864e5);if(n>7)return'';
    return`<div class="card cjk" data-ck="cjk"><div class="cjk-h"><span class="cjk-t">CUTI HERO</span></div><p class="cjsoon">Cuti mula <b>${esc(fmtD(C.start))}</b> · lagi ${n} hari!</p><p class="note">Setiap misi siap = Hero Points. Mama dan Papa sahkan.</p>${nb}</div>`}
  if(d>C.end)return'';
  if((C.free||{})[d])return`<div class="card cjk" data-ck="cjk"><div class="cjk-h"><span class="cjk-t">HARI BEBAS!</span></div><p class="cjsoon">Hari ni tiada jadual. Seronok dengan keluarga!</p>${nb}</div>`;
  const L=cjDay(d),{c,nx}=cjCur(L),m=cjNowMin(),wn=cjWeekName(d),pts=cjDayPts(d),mx=cjMax(d);
  /* 6 Dis 2026 (Mira): garis masa B + misi SEKARANG gergasi (gaya C), semua besar */
  let h=`<div class="card cjk cjk2" data-ck="cjk"><div class="cjk-h"><span class="cjk-t">CUTI HERO${wn?' · '+esc(wn.toUpperCase()):''}</span><span class="cjk-p">⚡ ${pts} / ${mx}</span></div>`;
  if(c){const end=cjMin(c.t)+(+c.m||0),left=Math.max(0,end-m),et=pad(Math.floor(end/60))+':'+pad(end%60);
    h+=`<div class="cjbig2 cj-${c.k}">${cjStk(cjIk(c),'xl')}<div class="cjb2-m"><span class="cjnow-l">SEKARANG · ${cjTs(c.t)} – ${cjTs(et)}</span><b class="cjb2-n">${esc(cjBn(c))}</b>${c.k==='task'?`<span class="cjb2-p">+${c.p} HERO POINTS</span>`:''}<span class="cjnow-d">${esc(c.d||'')}</span>
      <span class="cjclock" id="cj-clock" data-end="${end}">${cjClk(left)}</span><span class="cjnow-left" id="cj-left" hidden></span><div class="cjtbar" aria-hidden="true"><i id="cj-tbar" style="width:${Math.min(100,left/Math.max(1,+c.m||1)*100).toFixed(1)}%"></i></div>
      ${c.lt?`<p class="cjlt">⚡ Siap dalam masa = <b>+${c.p} penuh</b>. Lewat = markah dipotong. 3 latihan on time = Kombo +3!</p>`:''}</div>
      <div class="cjb2-a">${c.k==='task'?cjTaskAct(d,c,true):c.k==='play'?cjPlayBoard(d,c):''}</div></div>`}
  else h+=`<div class="cjbig2 cj-rest">${cjStk(nx?cjIk(nx):'tidur','xl')}<div class="cjb2-m"><b class="cjb2-n">${nx?'Rehat dulu':'Hari dah habis!'}</b><span class="cjnow-d">${nx?'Misi seterusnya pukul '+cjTm(nx.t)+': '+esc(nx.n):'Tidur awal, esok ada misi baru.'}</span></div></div>`;
  h+=`<div class="cjbp"><span class="cjbp-l">⭐ Bonus hari ni</span>${CJ_BP.map(x=>{const st=cjSt(d,x[0]);return`<button class="cjbpp ${st}" data-cj="bp|${x[0]}" ${st==='ok'||st==='wait'?'disabled':''}>${cjStk(x[2],'sm')}${esc(x[1])} <b>${st==='ok'?'✓':st==='wait'?'⏳':'+'+x[3]}</b></button>`}).join('')}</div>`;
  h+=`<div class="cjtl">`+L.map(b=>{const s0=cjMin(b.t),past=m>=s0+(+b.m||0),now=c&&c.id===b.id,st=b.k==='task'?cjSt(d,b.id):'';
    if(b.k!=='task')return`<div class="cjtr cjmn ${past?'past':''} ${now?'on':''}"><span class="cjtt">${cjTs(b.t)}</span><div class="cjtc">${cjStk(cjIk(b),'sm')}<span class="cjtn">${esc(b.n)}</span><i class="ty">${CJ_TY[b.k]}</i></div></div>`;
    const miss=past&&(st===''||st==='no');
    const act=st==='ok'?`<span class="cjtb ok">✓</span>`:st==='wait'?`<span class="cjtb wt">⏳</span>`:now?`<span class="cjtb nw">SEKARANG</span>`:miss?`<button class="cjtb go" data-cj="sheet|${d}|${b.id}">DAH SIAP</button>`:st==='no'?`<span class="cjtb no">↺</span>`:`<span class="cjtb later">Nanti</span>`;
    const qb=b.qr==='m'&&miss&&!now?cjQrBtns(d,b):'';
    return`<div class="cjtr ${st==='ok'?'done':''} ${now?'on':''} ${past?'past':''}"><span class="cjtt">${cjTs(b.t)}</span><div class="cjtc">${cjStk(cjIk(b))}<div class="cjtm"><b class="cjtn">${esc(cjBn(b))}</b><span class="cjtp">+${b.p}${b.lt?' ⏱':''}</span>${st==='ok'||st==='wait'?'':cjGoBtn(d,b)}</div>${act}</div></div>`+qb+(CJ.sheet===d+'|'+b.id&&!now?cjSheet(d,b):'')}).join('')+`</div>`;
  return h+nb+`<p class="note">Tekan DAH SIAP lepas buat. Mama atau Papa akan sahkan, baru Hero Points masuk.</p></div>`}
function cjClk(l){const sec=Math.max(0,Math.ceil(l*60-1e-6));return Math.floor(sec/60)+':'+pad(sec%60)}
setInterval(()=>{const e=document.getElementById('cj-clock');if(!e)return;const l=+e.dataset.end-cjNowMin();e.textContent=cjClk(l);if(l<=0&&!e.dataset.done){e.dataset.done=1;setTimeout(()=>render(),1200)}},1000);
function cjPlayBoard(d,b){const C=cjD(),mk=(C&&C.mk&&C.mk.length?C.mk:CJ_MK),cur=cjPl(d,b.id);
  return`<p class="cjq">${cur?'Kamu pilih: <b>'+esc(cur)+'</b>. Tukar?':'Nak main apa?'}</p><div class="cjmk">${mk.slice(0,8).map((m,i)=>`<button class="cjmkb" data-cj="pl|${d}|${b.id}|${i}" aria-pressed="${cur===m}">${esc(m)}</button>`).join('')}</div>`}
function cjTaskAct(d,b,big){const st=cjSt(d,b.id),x=(cjDec()[d]||{})[b.id];
  const otak=b.qr&&big?cjQrBtns(d,b):big&&b.lt&&!b.bl&&cjGoBtn(d,b)?`<div class="cjotak">${cjGoBtn(d,b,1)}</div>`:big&&(b.bl||/otak/i.test(b.n))?`<div class="cjotak"><button class="cjob y" data-cj="otak|sb">📘 Semak buku</button><button class="cjob b" data-cj="otak|lt">📝 Latihan app</button></div>`:big&&(b.dr||/diari/i.test(b.n))?`<div class="cjotak"><button class="cjob y" data-dr="open|${b.dr||'w'}">📔 Buka Diari Hero</button></div>`:'';
  if(st==='ok')return`<p class="cjok">✓ JOB WELL DONE! +${x&&x.v!=null?x.v:b.p}</p>`+otak;
  if(st==='wait')return`<p class="cjwait">⏳ Dah hantar. Tunggu Mama / Papa sahkan.</p>`+otak;
  const no=st==='no'?`<p class="cjno">↺ ${esc((x&&x.c)||'Cuba lagi')}${x&&x.w?' · '+esc(x.w):''}</p>`:'';
  if(CJ.sheet===d+'|'+b.id)return no+cjSheet(d,b);
  const sp=cjSteps(b),tk=cjStp(d,b.id),M=cjQr().m||{},mq=b.qr==='m'&&!cjMqKhatam()?cjMqToday(d):[],all=sp.every((_,i)=>tk[i])&&mq.every(x=>M[x[0]]===d);
  const steps=sp.length?`<div class="cjsteps">${sp.map((z,i)=>`<button class="cjstep" data-cj="stp|${d}|${b.id}|${i}" aria-pressed="${!!tk[i]}"><i>${tk[i]?'✓':i+1}</i>${esc(z)}</button>`).join('')}</div>`:'';
  const tools=big?`<div class="cjtools"><button class="cjtool" data-cj="focus|${d}|${b.id}">🎯 Mod Fokus</button><button class="cjtool help" data-cj="help|${d}|${b.id}">🆘 Tolong aku</button></div>`:'';
  return no+steps+otak+`<button class="cjdone" data-cj="sheet|${d}|${b.id}" ${all?'':'disabled'}>${all?'DAH SIAP!':mq.length?'Baca 3 surah dulu':'Tick semua langkah dulu'}</button>`+tools}
function cjSheet(d,b){return`<div class="cjsheet"><p class="cjq">Macam mana tadi?</p><div class="cjmood">${Object.keys(CJ_MO).map(k=>`<button data-cj="mo|${k}" aria-pressed="${CJ.mo===k}" aria-label="${k==='a'?'Seronok':k==='b'?'Okay':'Susah'}">${CJ_MO[k]}</button>`).join('')}</div>
  <label class="cjlab" for="cj-nt">Apa aku buat? (boleh tekan mic pada papan kekunci)</label><input class="txt" id="cj-nt" maxlength="120" autocomplete="off" value="${esc(CJ.nt)}" placeholder="${b.n==='Masa Baca'?'Tajuk buku':'Contoh: siap muka surat 12'}">
  <div class="cjrow"><button class="btn ghost" data-cj="cancel">Batal</button><button class="cjsend" data-cj="send|${d}|${b.id}">HANTAR</button></div></div>`}

/* ---------- ibu bapa ---------- */
const cjWhen=t=>{const x=new Date(t);return pad(x.getHours())+':'+pad(x.getMinutes())};
function cjPendRows(list){return list.map(p=>{const key=p.d+'|'+p.id,b=cjDay(p.d,true).find(z=>z.id===p.id)||p,x=(cjDec()[p.d]||{})[p.id];
  const sg=b.lt?cjSug(p.d,b):null,vo=CJ.vo[key]!=null?CJ.vo[key]:sg?sg.v:null;
  const sel=sg?`<label class="cjvo">⏱ ${sg.ot?'On time ⚡':'Lewat'} · markah <select class="txt sel" id="cjvo-${esc(p.d+p.id)}" data-cjvo="${esc(key)}">${[...new Set([+b.p||0,Math.max(1,Math.round((+b.p||0)*.6)),Math.max(1,Math.round((+b.p||0)*.2))])].map(v=>`<option ${v===vo?'selected':''}>${v}</option>`).join('')}</select></label>`:'';
  return`<div class="cjp"><div class="cjp-m"><b>${esc(b.n)}</b> <span class="cjpts">+${vo!=null?vo:+b.p||0}</span>${sel}<small>${p.d===cjToday()?'':esc(dm(new Date(p.d+'T12:00')))+' · '}${cjWhen(p.t)}${p.mo?' '+CJ_MO[p.mo]:''}${x&&x.s==='no'?' · hantar semula':''}</small>${p.nt?`<span class="cjnt">"${esc(p.nt)}"</span>`:''}</div>
   <div class="cjp-a"><button class="mini hpyes" data-cj="ok|${p.d}|${p.id}">✓ Sahkan</button><button class="mini" data-cj="rej|${p.d}|${p.id}" aria-label="Minta buat lagi">✕</button></div>
   ${CJ.rej===key?`<div class="cjrej">${CJ_NO.map((r,i)=>`<button class="pill" data-cj="no|${p.d}|${p.id}|${i}">${esc(r)}</button>`).join('')}</div>`:''}</div>`}).join('')}
function cjHome(){if(wkid()||!S.ready)return'';cjSync();const p=cjPend();if(!p.length)return'';
  return`<div class="card cjh" data-ck="cjhome"><div class="head"><h2>Maliq tunggu sahkan</h2>${p.length>1?`<button class="sedit" data-cj="okall">✓ Semua (${p.length})</button>`:''}</div>${cjPendRows(p)}</div>`}
function cjParent(){if(wkid()||!S.ready)return'';cjSync();const C=cjD();if(!C)return'';const d=cjToday(),p=cjPend(),D=hpDoc();
  const vd=d<C.start?C.start:d>C.end?C.end:d,L=cjDay(vd),fr=!!(C.free||{})[vd],wk=cjWk(vd),used=cjUsed(D,wk);
  let h=cjCampCard(false)+`<div class="card cjpar" data-ck="cjpar"><div class="head"><h2>Cuti Maliq</h2><span class="tot">${cjDayPts(vd)} / ${cjMax(vd)}</span><button class="sedit" data-cj="ed">${CJ.ed?'Tutup':'✎ Ubah jadual'}</button></div>
   <p class="note">${vd===d?'Hari ni':esc(fmtD(vd))}${cjWeekName(vd)?' · '+esc(cjWeekName(vd)):''} · minggu ni ${used} / ${+C.wcap||100} mata · cuti ${esc(fmtD(C.start))} – ${esc(fmtD(C.end))}</p>`;
  if(p.length)h+=`<p class="hpsub">Tunggu sahkan${p.length>1?` <button class="lk" data-cj="okall">✓ Semua</button>`:''}</p>`+cjPendRows(p);
  h+=`<div class="cjlist par">`+(fr?`<p class="note">Hari bebas. Tiada jadual, tiada peringatan.</p>`:L.filter(b=>b.k==='task').map(b=>{const st=cjSt(vd,b.id),s=cjSub(vd,b.id),x=(cjDec()[vd]||{})[b.id];
    return`<div class="cjr cj-task"><span class="cjr-t">${cjTs(b.t)}</span><span class="cjr-n">${esc(b.n)}<small>+${b.p}${s&&s.nt?' · "'+esc(s.nt)+'"':''}${st==='no'&&x&&x.c?' · '+esc(x.c):''}</small></span><span class="cjr-s">${st==='ok'?`<button class="cjmini ok" data-cj="undo|${vd}|${b.id}" aria-label="Batal sahkan ${esc(b.n)}">✓ ${x&&x.v!=null?'+'+x.v:''}</button>`:st==='wait'?'<i class="wt">⏳</i>':vd>d?'':`<button class="cjmini" data-cj="ok|${vd}|${b.id}" aria-label="Sahkan ${esc(b.n)}">Sahkan</button>`}</span></div>`}).join(''))+`</div>`;
  if(window.blStudyRows)h+=blStudyRows(vd)+blAiLine([vd],vd===d?'hari ni':esc(fmtD(vd)));
  const wh=cjWh(vd);if(wh&&!(D.whg||{})[vd])h+=`<div class="cjp"><div class="cjp-m"><b>🎡 Hadiah roda: ${esc(wh.r)}</b><small>Hari Hero Penuh</small></div><div class="cjp-a"><button class="mini hpyes" data-cj="whg|${vd}">Dah tunaikan</button></div></div>`;
  const tm=cjAddD(d<C.start?cjAddD(C.start,-1):d,1),bh=(C.bh||{})[tm];if(bh&&cjOn(tm)&&!(C.free||{})[tm])h+=`<p class="cjbh">🧺 Bahan Misi Tema ${tm===cjAddD(d,1)?'esok':esc(fmtD(tm))}: <b>${esc(bh)}</b></p>`;
  h+=`<div class="cjrow wrap"><button class="btn ghost" data-cj="free|${vd}" aria-pressed="${fr}">${fr?'✓ Hari bebas':'Hari bebas (trip / kenduri)'}</button></div>${cjPushBtn('parent')}`+(window.blKeyCard?blKeyCard():'')+`<details class="cjdet" data-dk="rep" ${CJ.dk.rep?'open':''}><summary>📊 Laporan minggu</summary>${CJ.dk.rep?cjReport(vd):''}</details>`;
  return h+`</div>`+(CJ.ed?cjEditor():'')}
/* penambahbaikan 8: laporan 7 hari */
function cjReport(end){const days=[];for(let i=6;i>=0;i--){const x=cjAddD(end,-i);if(cjOn(x))days.push(x)}if(!days.length)return'<p class="note">Belum ada hari cuti.</p>';
  const miss={},mood={a:0,b:0,c:0};let pts=0;
  const rows=days.map(x=>{const L=cjDay(x).filter(b=>b.k==='task'),ok=L.filter(b=>cjSt(x,b.id)==='ok').length;pts+=cjDayPts(x);
    if(x<cjToday())L.forEach(b=>{if(cjSt(x,b.id)!=='ok')miss[b.n]=(miss[b.n]||0)+1});Object.values((cjK().sub||{})[x]||{}).forEach(s=>{if(mood[s.mo]!=null)mood[s.mo]++});
    const fr=(cjD().free||{})[x];return{x,ok,n:L.length,fr}});
  const P=typeof blS==='function'?blS():{},sub={};(P.s||[]).concat((P.lt||[]).map(z=>Object.assign({},z,{bkn:'Latihan '+(typeof BL_SN==='function'?BL_SN(z.sub):z.sub)}))).filter(z=>days.includes(z.d)).forEach(z=>{const k=z.bkn||'Lain';sub[k]=sub[k]||[0,0];sub[k][0]+=z.ok;sub[k][1]+=z.n});
  const mm=Object.entries(miss).sort((a,b)=>b[1]-a[1]).slice(0,3);
  return`<div class="cjrep">${rows.map(r=>`<div class="cjrb"><span class="cjrbar"><i style="height:${r.n?(r.ok/r.n*100).toFixed(0):0}%"></i></span><b>${r.fr?'bebas':r.ok+'/'+r.n}</b><small>${esc(DAYS[new Date(r.x+'T12:00').getDay()].slice(0,3))}</small></div>`).join('')}</div>
   <p class="note">${pts} mata · mood ${CJ_MO.a} ${mood.a} · ${CJ_MO.b} ${mood.b} · ${CJ_MO.c} ${mood.c}</p>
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
document.addEventListener('input',e=>{if(e.target.id==='cj-nt')CJ.nt=e.target.value});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.cjvo;if(k)CJ.vo[k]=+e.target.value});

/* ---------- klik ---------- */
function cjClick(b,d){if(d.cj==null)return false;const[a,x,y,z]=d.cj.split('|'),R=()=>(render(true),true);
  if(a==='push'){cjPushOn(x);return true}
  if(cjMe()){
    if(a==='sheet'){const b0=cjDay(x).find(q=>q.id===y),sp=b0?cjSteps(b0):[],tk=cjStp(x,y);if(sp.length&&!sp.every((_,i)=>tk[i])&&!b.classList.contains('cjmini')){toast('Tick semua langkah dulu.');return R()}
      if(b0&&b0.qr==='m'&&!cjMqKhatam()&&!cjMqToday(x).every(q=>(cjQr().m||{})[q[0]]===x)){toast('Baca 3 surah Muqaddam dulu.');return R()}CJ.sheet=x+'|'+y;CJ.mo='';CJ.nt='';return R()}
    if(a==='stp'){const P=cjKW();P.stp=P.stp||{};const D2=P.stp[x]=P.stp[x]||{},L2=D2[y]=D2[y]||[];L2[+z]=!L2[+z];cjSaveK();try{if(L2[+z])cjSound('sent')}catch(_){}return R()}
    if(a==='pl'){const C=cjD(),mk=(C&&C.mk&&C.mk.length?C.mk:CJ_MK),P=cjKW();P.pl=P.pl||{};(P.pl[x]=P.pl[x]||{})[y]=mk[+z]||'';cjSaveK();return R()}
    if(a==='focus'){const b0=cjDay(x).find(q=>q.id===y);if(window.blFocusStart){BLS.o={b:b0};blFocusStart(b0)}return true}
    if(a==='help'){const b0=cjDay(x).find(q=>q.id===y);if(window.blOpenHelp)blOpenHelp(b0);return true}
    if(a==='go'){cjGo(x,y);return true}
    if(a==='rd'){if(typeof apMqLoad!=='function')return true;cjRdOpen(x,+y,z);return true}
    if(a==='otak'){if(!window.blOpen)return true;if(x==='sb'){blOpen('home');blSbStart()}else{BLS.lt=null;blOpen('lt')}return true}
    if(a==='cancel'){CJ.sheet=null;return R()}
    if(a==='xo'){CJ.xo=!CJ.xo;return R()}
    if(a==='bp'){const X=CJ_BP.find(q=>q[0]===x),d0=cjToday(),st=cjSt(d0,x);if(!X||st==='ok'||st==='wait')return R();
      const P=cjKW();(P.sub[d0]=P.sub[d0]||{})[x]={t:Date.now(),mo:'',nt:'',n:'Bonus · '+X[1],p:X[3]};cjSaveK();try{cjSound('sent')}catch(_){}toast('Dihantar! Mama / Papa akan sahkan.');return R()}
    if(a==='xs'){const X=CJ_X.find(q=>q[0]===x),d0=cjToday(),st=cjSt(d0,x);if(!X||st==='ok'||st==='wait')return R();
      const P=cjKW();(P.sub[d0]=P.sub[d0]||{})[x]={t:Date.now(),mo:'',nt:'',n:'Misi Tambahan · '+X[1],p:X[3]};cjSaveK();cjPopShow({ty:'sent',b:{n:X[1]}});return R()}
    if(a==='mo'){CJ.mo=x;return R()}
    if(a==='send'){const blk=cjDay(x).find(q=>q.id===y);if(!blk||cjSt(x,y)==='ok'||cjSt(x,y)==='wait'){CJ.sheet=null;return R()}
      const P=cjKW();(P.sub[x]=P.sub[x]||{})[y]={t:Date.now(),mo:CJ.mo,nt:String(CJ.nt||'').trim().slice(0,120),n:blk.n,p:+blk.p||0};cjSaveK();
      CJ.sheet=null;CJ.mo='';CJ.nt='';cjPopShow({ty:'sent',b:blk});return R()}
    return R()}
  if(wkid())return R();
  const D=hpDoc();if(!D)return R();
  if(a==='ok'){const v=cjDecide(x,y,true,'',CJ.vo[x+'|'+y]);delete CJ.vo[x+'|'+y];hpSaveD();toast('Disahkan +'+v+'. Maliq nampak animasi di tablet.');CJ.rej=null;return R()}
  if(a==='okall'){const p=cjPend();let t=0;p.forEach(q=>{const k=q.d+'|'+q.id;t+=cjDecide(q.d,q.id,true,'',CJ.vo[k]);delete CJ.vo[k]});hpSaveD();toast(p.length+' misi disahkan, +'+t+' mata.');return R()}
  if(a==='rej'){CJ.rej=CJ.rej===x+'|'+y?null:x+'|'+y;return R()}
  if(a==='no'){delete CJ.vo[x+'|'+y];cjDecide(x,y,false,CJ_NO[+z]||'');hpSaveD();CJ.rej=null;toast('Maliq diminta buat lagi.');return R()}
  if(a==='undo'){cjUndo(x,y);hpSaveD();toast('Pengesahan dibatalkan.');return R()}
  if(a==='whg'){D.whg=D.whg||{};D.whg[x]=Date.now();hpSaveD();return R()}
  if(a==='free'){const C=D.cj;C.free=C.free||{};if(C.free[x])delete C.free[x];else C.free[x]=1;hpSaveD();return R()}
  if(a==='ed'){CJ.ed=CJ.ed?null:JSON.parse(JSON.stringify(D.cj));CJ.edt='wd';return R()}
  if(!CJ.ed)return R();const E=CJ.ed;
  if(a==='etab'){CJ.edt=x;return R()}
  if(a==='emv'){const L=E[x],i=+y,j=i+(+z);if(L[j]){[L[i],L[j]]=[L[j],L[i]]}return R()}
  if(a==='erm'){E[x].splice(+y,1);return R()}
  if(a==='eadd'){const L=E[x],last=L[L.length-1],t=last?cjMin(last.t)+(+last.m||0):480;L.push({id:newId(),t:pad(Math.floor(t/60)%24)+':'+pad(t%60),m:30,k:'task',n:'Misi baru',d:'',p:2});return R()}
  if(a==='efree'){E.free=E.free||{};if(E.free[x])delete E.free[x];else E.free[x]=1;return R()}
  if(a==='ereset'){const keep={free:E.free,th:E.th,thw:E.thw};CJ.ed=Object.assign(cjDefaults(),keep);toast('Jadual asal dimuat. Tekan Simpan untuk guna.');return R()}
  if(a==='esave'){if(E.end<E.start){toast('Tarikh habis mesti selepas tarikh mula.');return R()}['wd','we'].forEach(k=>E[k].sort((p,q)=>cjMin(p.t)-cjMin(q.t)));
    D.cj=E;hpSaveD();CJ.ed=null;toast('Jadual disimpan.');return R()}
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
function cjNext(){const o=CJQ.shift();if(!o){cjShowing=false;return}cjShowing=true;if(o.ty==='wheel'){if(cjWh(o.d)){cjNext();return}return cjWheel(o)}const b=o.b||{},M=window.hpModel?hpModel():null;
  const ttl={task:'MASA '+String(b.n||'').toUpperCase()+'!',play:'MASA MAIN!',screen:'MASA SKRIN',rest:String(b.n||'REHAT').toUpperCase()}[b.k]||'';
  let cls='',big='',sub='',btn='OKAY!',btn2='',extra='',burst='#FFD23F';
  if(o.ty==='start'){cls='cj-'+b.k;big=ttl;sub=(o.pre?o.pre+' ':'')+(b.k==='task'?esc(b.d||''):esc(b.n)+(b.d?' · '+esc(b.d):''))+(b.k!=='task'?` <b>${+b.m||0} minit</b>`:'');
    if(b.k==='task'){extra=`<span class="cjpp">+${b.p} HERO POINTS bila Mama sahkan</span>`;btn='OKAY, AKU MULA!'}else if(b.k==='play'){btn='YEAH!';burst='#9BE3B0'}else if(b.k==='screen'){btn='OKAY';burst='#A9C8FF'}}
  else if(o.ty==='nag'){cls='cj-nag';big=String(b.n||'').toUpperCase()+' DAH SIAP?';sub='Kalau dah siap, tekan DAH SIAP. Kalau belum, jom buat sekarang!';btn='DAH SIAP!';btn2='BELUM, AKU BUAT SEKARANG';burst='#FFB000'}
  else if(o.ty==='warn'){cls='cj-warn';big='5 MINIT LAGI!';sub='Masa skrin nak habis. Simpan game atau video sekarang.';btn='OKAY';burst='#A9C8FF'}
  else if(o.ty==='over'){cls='cj-nag';big='MASA TAMAT!';sub='Rehat 5 minit, minum air. Lepas tu sambung '+esc(b.n||'')+'. Siap cepat masih dapat <b>'+Math.max(1,Math.round((+b.p||0)*.6))+' mata</b>!';btn='OKAY, REHAT DULU';burst='#FFB000'}
  else if(o.ty==='sent'){cls='cj-sent';big='DIHANTAR!';sub='Mama / Papa akan sahkan '+esc(b.n||'')+'. Hero Points masuk lepas tu.';btn='OKAY!'}
  else if(o.ty==='win'){cls='cj-win';big='JOB WELL DONE, MALIQ!';sub=esc(o.n||'');extra=`<span class="cjwin"><b id="cjcount">+0</b> HERO POINTS</span>${M?`<span class="cjtot">Jumlah sekarang <b>${M.earned.toLocaleString('en')}</b></span>`:''}`;btn='YEAH!';burst='#FFD23F'}
  else if(o.ty==='full'){cls='cj-win';big=o.big||'HARI HERO PENUH!';sub=o.sub||'Semua misi hari ni siap!';extra=o.v?`<span class="cjwin"><b id="cjcount">+0</b> BONUS</span>`:'';btn='POWER!'}
  else if(o.ty==='no'){cls='cj-no';big='CUBA LAGI SIKIT!';sub=(o.w?esc(o.w)+' kata: ':'')+esc(o.c||'Buat semula ya');extra=`<span class="cjpp">${esc(o.n||'')}</span>`;btn='OKAY, AKU BUAT';burst='#F6A6C1'}
  const el=document.createElement('div');el.id='cjpop';el.className='cjpop '+cls;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',big);
  el.innerHTML=`<div class="cjrays" aria-hidden="true"></div>${o.ty==='win'||o.ty==='full'?cjConfetti(46):''}<div class="cjbox"><svg class="cjburst" viewBox="0 0 200 200" aria-hidden="true"><polygon points="${hpBurst(100,100,58,96,14)}" fill="${burst}" stroke="#1B1B1F" stroke-width="5" stroke-linejoin="round"/></svg>
    <span class="cjbig">${esc(big)}</span>${typeof blHero==='function'&&o.ty!=='warn'?blHero({nag:'point',win:'cheer',full:'cheer',no:'talk',sent:'hero',start:b.k==='task'?'hero':b.k==='play'?'cheer':'point'}[o.ty]||'wave','pop')+(({nag:1,win:1,full:1,no:1})[o.ty]?`<span class="blline">"${esc(blLine({nag:'nag',win:'win',full:'win',no:'wrong'}[o.ty]))}"</span>`:''):''}<span class="cjsub">${sub}</span>${extra}<button class="cjgo" id="cjgo">${esc(btn)}</button>${btn2?`<button class="cjno2" id="cjno2">${esc(btn2)}</button>`:''}</div>`;
  document.body.appendChild(el);cjSound(o.ty==='start'?'start':o.ty);
  const v=o.v||0,ce=el.querySelector('#cjcount');if(ce&&v){const t0=performance.now(),run=t=>{const k=Math.min(1,(t-t0)/900);ce.textContent='+'+Math.round(v*k);if(k<1)requestAnimationFrame(run)};setTimeout(()=>requestAnimationFrame(run),450)}
  const close=go=>{el.classList.add('out');setTimeout(()=>{el.remove();if(go&&o.ty==='nag'&&o.d){CJ.sheet=o.d+'|'+b.id;CJ.mo='';CJ.nt='';S.main='kp';S.person=null;render(true);window.scrollTo(0,0)}cjNext()},220)};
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
    const n=(cjSub(x,id)||{}).n||(cjDay(x,true).find(q=>q.id===id)||{}).n||'';
    if(r.s==='ok')wins.push({v:+r.v||0,n});else cjPopShow({ty:'no',c:r.c,w:r.w,n})}));
  {const rk=cjRk(Math.max(0,cjCampPts()));if(seen.rk==null||first){seen.rk=rk;ch=true}else if(rk>seen.rk){ch=true;seen.rk=rk;setTimeout(()=>cjPopShow({ty:'full',v:0,big:'NAIK PANGKAT: '+CJ_RK[rk][0].toUpperCase()+'!',sub:rk===4?'Kapten Maliq! Misi Camp Askar berjaya!':'Teruskan, askar! Kapten makin dekat.'}),50)}}
  if(wins.length)cjPopShow({ty:'win',v:wins.reduce((a,w)=>a+w.v,0),n:wins.map(w=>w.n).join(' · ')});   /* "Sahkan semua" = satu animasi */
  const D=hpDoc();((D&&D.log)||[]).forEach(e=>{if(e.k!=='cj'||!/(:full$|^cj:wk:)/.test(e.ref||''))return;const k='b'+e.ref;if(seen[k])return;seen[k]=1;ch=true;if(first||!e.v)return;
    cjPopShow(/^cj:wk:/.test(e.ref)?{ty:'full',v:e.v,big:'STREAK 5 HARI!',sub:'5 Hari Hero Penuh minggu ni. Hebat!'}:{ty:'full',v:e.v});
    const fd=(e.ref.match(/^cj:(\d{4}-\d{2}-\d{2}):full$/)||[])[1];if(fd&&!cjWh(fd))cjPopShow({ty:'wheel',d:fd})});
  if(cjOn(d)&&!(C.free||{})[d]){const L=cjDay(d),m=cjNowMin();
    L.forEach((b,i)=>{const s=cjMin(b.t),e=s+(+b.m||0),k=d+'|'+b.id;
      if(m>=s&&m<Math.min(e,s+20)&&!seen['s'+k]){seen['s'+k]=1;ch=true;const pv=L[i-1];cjPopShow({ty:'start',b,d,pre:pv&&pv.k==='screen'&&cjMin(pv.t)+(+pv.m||0)===s?'<b>Masa skrin habis, letak tablet.</b>':''})}
      if(b.k==='task'&&+C.nag>0&&!b.nn&&!b.bo){const st=cjSt(d,b.id);if(st===''||st==='no')for(let j=1;j<=3;j++){const t=s+C.nag*j;if(t<e&&m>=t&&m<Math.min(t+10,e)&&!seen['n'+j+k]){seen['n'+j+k]=1;ch=true;cjPopShow({ty:'nag',b,d})}}}
      if(b.lt){const st=cjSt(d,b.id);if((st===''||st==='no')&&m>=e&&m<e+10&&!seen['o'+k]){seen['o'+k]=1;ch=true;cjPopShow({ty:'over',b,d})}}
      if(b.k==='screen'&&e-s>10&&m>=e-5&&m<e&&!seen['w'+k]){seen['w'+k]=1;ch=true;cjPopShow({ty:'warn',b,d})}});
    const el=document.getElementById('cj-left'),{c}=cjCur(L);if(el&&c){const lf=Math.max(1,Math.ceil(cjMin(c.t)+(+c.m||0)-m));el.textContent=lf+' minit lagi';const tb=document.getElementById('cj-tbar');if(tb)tb.style.width=Math.min(100,lf/Math.max(1,+c.m||1)*100).toFixed(1)+'%'}}
  if(ch)cjSeenSave(seen)}
setInterval(()=>{if(document.visibilityState==='visible')cjTick()},15000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(cjTick,1500)});
setTimeout(cjTick,4000);
/* blok baru bermula: kemas kini kad SEKARANG tanpa tunggu data */
let cjLastBlk='';setInterval(()=>{if(!cjMe()||document.visibilityState!=='visible')return;const L=cjDay(cjToday()),{c}=cjCur(L),k=(c&&c.id)||'';if(k!==cjLastBlk){cjLastBlk=k;if(S.main==='kp')render()}},30000);

/* ---------- Misi minggu ni masa cuti = kiraan dari jadual (6 Dis 2026, Mira: "Ganti dengan jadual", tak dikira dua kali) ---------- */
const CJ_WKG=[['solat','Solat 5 waktu',b=>/solat/i.test(b.n)],['gigi','Gosok gigi',b=>/gigi/i.test(b.n)],['mengaji','Mengaji',b=>!!b.qr||/mengaji/i.test(b.n)],['buku','Latihan on time',b=>!!b.lt],['diari','Diari',b=>!!b.dr||/diari/i.test(b.n)]];
function cjWkBig(wk){const days=[];for(let i=0;i<7;i++){const x=cjAddD(wk,i);if(cjOn(x))days.push(x)}if(!days.length)return'';
  const rows=CJ_WKG.map(([ik,n,f])=>{let done=0,tot=0,p=0,lo=99,got=0;days.forEach(x=>cjDay(x).filter(b=>b.k==='task'&&f(b)).forEach(b=>{tot++;p=Math.max(p,+b.p||0);lo=Math.min(lo,+b.p||0);const st=cjSt(x,b.id),dx=(cjDec()[x]||{})[b.id]||{};if(st==='ok'){done++;got+=dx.v!=null?+dx.v:(+b.p||0)}}));return{ik,n,done,tot,got,p:lo<p?lo+'–'+p:p}}).filter(r=>r.tot);
  const nd=days.filter(x=>!(cjD().free||{})[x]).length;CJ_BP.forEach(x=>{const done=days.filter(d=>cjSt(d,x[0])==='ok').length;if(nd)rows.push({ik:x[2],n:x[1],done,tot:nd,got:done*x[3],p:x[3]})});
  return`<div class="cjwk">${rows.map(r=>`<div class="cjwkr">${cjStk(r.ik,'')}<div class="cjwkm"><b>${esc(r.n)}</b><small>+${r.p} setiap kali</small></div><span class="cjwkn"><b>+${r.got}</b></span></div>`).join('')}</div><p class="note">Kiraan datang dari jadual cuti. Tekan DAH SIAP dalam jadual, tak perlu tick dua kali.</p>`}
window.cjWkBig=cjWkBig;
/* tugasan jadual yang terlepas minggu ni (blok dah tamat, tak dihantar / ditolak), dikumpul ikut nama */
function cjMissed(wk){const out={},t=cjToday(),m=cjNowMin();for(let i=0;i<7;i++){const x=cjAddD(wk,i);if(!cjOn(x)||x>t)continue;
  cjDay(x).forEach(b=>{if(b.k!=='task'||b.bo)return;if(x===t&&m<cjMin(b.t)+(+b.m||0)+60)return;const st=cjSt(x,b.id);if(st==='ok'||st==='wait')return;const n=cjBn(b),o=out[n]=out[n]||{n,p:0,c:0};o.c++;o.p+=+b.p||0})}
  return Object.values(out).sort((a,b)=>b.p-a.p)}
window.cjMissed=cjMissed;
/* butang BUAT terus dari jadual (6 Dis 2026, Mira) */
function cjGoBtn(d,b,big){if(b.k!=='task')return'';const n=b.n||'',lab=b.qr==='w'?(cjMqKhatam()?'📖 BUKA AL-QURAN':'📖 BUKA AL-WAQIAH'):b.qr==='m'?'📿 BUKA SURAH':b.dr?'📔 BUKA DIARI':/buku/i.test(n)?'📗 BUKA MISI BUKU':/sifir/i.test(n)?'🧮 BUKA SIFIR':/eja/i.test(n)?'🔤 BUKA EJA':/surah/i.test(n)?'📖 BUKA SURAH':'';
  if(!lab)return'';return b.dr?`<button class="cjgob ${big?'big':''}" data-dr="open|${b.dr}">${lab}</button>`:`<button class="cjgob ${big?'big':''}" data-cj="go|${d}|${b.id}">${lab}</button>`}
function cjGo(d,id){const b=cjDay(d,true).find(z=>z.id===id);if(!b)return;const n=b.n||'';
  if(b.qr==='w'){if(cjMqKhatam()){const q=cjQr().q||{};return cjRdOpen('q',+q.s||2)}return cjRdOpen('w',56)}
  if(b.qr==='m'){const M=cjQr().m||{},x=cjMqToday(d).find(z=>M[z[0]]!==d)||cjMqToday(d)[0];if(x)return cjRdOpen('m',x[0],d);return}
  if(/buku/i.test(n)&&typeof bxPlan==='function'){const p=bxPlan()[0];if(p)return bxOpen(p.b,p.ms);toast('Tiada Misi Buku hari ni.');return}
  if(typeof AP==='object'){S.main='kap';AP.sh=null;if(/sifir/i.test(n)){AP.v='sifir';AP.g=null;AP.sel=null;AP.sm='blitz'}else if(/eja/i.test(n)){AP.v='w';AP.w='english'}else{AP.v='w';AP.w='islam'}window.scrollTo(0,0);render(true)}}
