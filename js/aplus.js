/* aplus.js (29 Nov 2026): tab A+ Maliq. Surah Hafalan + Ayat Kursi, Raksasa Sifir 1–12 (Blitz), Pop Quiz harian 20 soalan + scoreboard,
 * cabaran tambahan dari Mama / Papa (Hafalan, Kuiz, Kiraan), ulang kaji automatik, lencana, pangkat, sijil, rakaman bacaan.
 * Data (Code.gs: kid boleh baca pts-maliq dan tulis p-maliq-*, upload audio sahaja):
 *   well/pts-maliq.ap   ibu bapa tulis, tablet baca: {ok:{key:{s,t,w,pre}}, no:{key:t}, ch:[cabaran], qz:{mira|syafiq:{tarikh:[markah,saat]}}, cfg:{ql,ops,wcap}}
 *   well/p-maliq-ap     tablet tulis: {req:{key:t}, ay:{key:'0101'}, rv:{key:[tarikh]}, bz:{n:{w:[t],b,bt,ko}}, qz:{tarikh:[markah,saat,t]}, kq:{id:{i:[tarikh]}}, kc:{id:[t]}, rec:{key:{id,t}}, mj:{'surah:ayat':{c,due}}, mjd:{tarikh:['surah:ayat']}}
 * Mata: surah / hafalan cabaran disahkan ibu bapa masuk log Hero Points (k:'ap'). Mata auto (quiz, blitz, ulang kaji, kuiz, kiraan) dikira
 * oleh apEvents() dan dimasukkan ke hpModel dengan had seminggu (cfg.wcap, lalai 40). Siling jalan Hero Points kekal: phone hanya pada tarikh akhir.
 */
const APK='maliq';
const AP_SUR=[['s1','Al-Fatihah',1,7],['s112','Al-Ikhlas',112,4],['s114','An-Nas',114,6],['s113','Al-Falaq',113,5],['s108','Al-Kauthar',108,3],['s103',"Al-'Asr",103,3],
  ['s110','An-Nasr',110,3],['s111','Al-Lahab',111,5],['s106','Quraisy',106,4],['s109','Al-Kafirun',109,6],['s105','Al-Fil',105,5],['s107',"Al-Ma'un",107,7],
  ['s102','At-Takathur',102,8],['s104','Al-Humazah',104,9],['s101',"Al-Qari'ah",101,11],['ak','Ayat Kursi',2,5]].map(x=>({k:x[0],n:x[1],su:x[2],a:x[3]}));
const AP_SIF=[1,2,3,4,5,6,7,8,9,10,11,12];
const AP_PT={s:[0,8,10,15],ko:10,win:2,rv:1,q:s=>s>=20?3:s>=16?2:1,qstk:5,lv:{L:2,M:5,H:10}};
const AP_RVS=[3,7,14,30,60];
const AP_RANK=[[0,'Kadet'],[5,'Hero'],[15,'Super Hero'],[30,'Legenda']];
const AP_QL={1:'Mudah · tambah tolak bawah 20, sifir 2, 5, 10',2:'Sederhana · bawah 100, sifir 1–12',3:'Mencabar · ratusan, darab 2 digit'};
const AP={v:'home',sh:null,sel:null,g:null,q:null,kq:null,f:null,ps:{},rm:null,rec:null,sm:'blitz',hide:{},anim:-1};

/* ---------- data ---------- */
const apD=()=>{const D=hpDoc();return(D&&D.ap)||{}};
function apDW(){const D=hpDoc();if(!D)return null;const a=D.ap=D.ap||{};['ok','no','qz','cfg'].forEach(k=>a[k]=a[k]||{});a.ch=a.ch||[];return a}
const apK=()=>WL()['p-'+APK+'-ap']||{};
function apKW(){const P=wdoc('p-'+APK+'-ap',{});['req','ay','rv','bz','qz','kq','kc','rec','mj','mjd'].forEach(k=>P[k]=P[k]||{});return P}
const apSaveK=()=>wsave('p-'+APK+'-ap');
const apMe=()=>wkid()&&wme()===APK;
const apCfg=()=>Object.assign({ql:2,ops:'+-x/',wcap:40},apD().cfg||{});
const apT=d=>new Date(d+'T12:00').getTime();
const apAddD=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return iso(x)};
function apSt(k){const O=apD().ok||{},N=apD().no||{},R=apK().req||{};if(O[k])return'done';if(R[k]&&!(N[k]&&N[k]>=R[k]))return'wait';return''}
const apStars=k=>((apD().ok||{})[k]||{}).s||0;
const apBits=(k,n)=>{const s=String((apK().ay||{})[k]||'');return Array.from({length:n},(_,i)=>s[i]==='1')};
const apChs=()=>(apD().ch||[]).filter(c=>c.on!==0);
function apItems(c){return String(c.it||'').split('\n').map(s=>s.trim()).filter(Boolean).map(s=>{const m=s.split('=');return m.length>1?{q:m[0].trim(),a:m.slice(1).join('=').trim()}:{q:s,a:s,sp:1}})}
const apMjOk=k=>{const m=typeof k==='string'&&/^([1-9]\d{0,2}):([1-9]\d{0,2})$/.exec(k);return !!m&&+m[1]<=114&&+m[2]<=286};   /* kunci ayat lemah '<surah>:<ayat>'; p-maliq-ap boleh ditulis kod anak, jadi semak sebelum guna / papar */
const apNorm=s=>String(s||'').toLowerCase().replace(/(\d)[, ](?=\d{3}(?!\d))/g,'$1').replace(/(\d)[.,](?=\d)/g,'$1p').normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^\p{L}\p{N}]+/gu,'');

/* surah: dua pertama yang belum lulus terbuka, yang lain berkunci */
function apSurOpen(){let c=0;return AP_SUR.map(s=>{const st=apSt(s.k);if(st)return st;c++;return c<=2?'now':'lock'})}
function apBz(n){return(apK().bz||{})[n]||{}}
const apKO=n=>!!apBz(n).ko;
const apKOs=()=>AP_SIF.filter(apKO);

/* ulang kaji: selepas lulus, ulang 3, 7, 14, 30, 60 hari */
function apDue(){const O=apD().ok||{},RV=apK().rv||{},out=[];
  const add=(k,n,base,kind)=>{const l=RV[k]||[],last=l.length?l[l.length-1]:base,due=apAddD(last,AP_RVS[Math.min(l.length,AP_RVS.length-1)]);if(due<=TODAY)out.push({k,n,due,kind})};
  AP_SUR.forEach(s=>{const o=O[s.k];if(o)add(s.k,s.n,iso(new Date(o.t)),'s')});
  AP_SIF.forEach(n=>{const b=apBz(n);if(b.ko)add('f'+n,'Sifir '+n,iso(new Date(b.ko)),'f')});
  return out.sort((a,b)=>a.due<b.due?-1:1)}

/* ---------- mata auto (dibaca hpModel) ---------- */
function apEvents(){const K=apK(),ev=[],q=K.qz||{};
  const ds=Object.keys(q).sort();let stk=0,prev='';
  ds.forEach(d=>{const r=q[d];ev.push({id:'apq'+d,t:r[2]||apT(d),v:AP_PT.q(+r[0]||0),n:'Pop Quiz '+r[0]+'/20'});
    stk=prev&&apAddD(prev,1)===d?stk+1:1;prev=d;if(stk%7===0)ev.push({id:'apqs'+d,t:(r[2]||apT(d))+1,v:AP_PT.qstk,n:'Streak quiz '+stk+' hari'})});
  Object.keys(K.bz||{}).forEach(n=>{const b=K.bz[n];(b.w||[]).forEach((t,i)=>ev.push({id:'apw'+n+i,t,v:AP_PT.win,n:(n==='mx'?'Raksasa Campur':'Sifir '+n)+' menang sempurna'}));
    if(b.ko)ev.push({id:'apko'+n,t:b.ko+1,v:AP_PT.ko,n:(n==='mx'?'Raksasa Campur':'Raksasa Sifir '+n)+' KALAH'})});
  Object.keys(K.rv||{}).forEach(k=>(K.rv[k]||[]).forEach(d=>ev.push({id:'aprv'+k+d,t:apT(d),v:AP_PT.rv,n:'Ulang kaji '+apName(k)})));
  const JR=(WL()['bk-jr-'+APK]||{}).d||{};Object.keys(JR).forEach(d=>ev.push({id:'apjr'+d,t:apT(d)+2,v:AP_PT.rv,n:'Murajaah Journal Ibadah'}));   /* Mac mini (jambatan_journal.py) tulis; tablet baca sahaja */
  const MD=K.mjd||{};Object.keys(MD).forEach(d=>{if(!/^\d{4}-\d\d-\d\d$/.test(d)||!Array.isArray(MD[d]))return;MD[d].filter(apMjOk).slice(0,2).forEach((k,i)=>ev.push({id:'apmj'+d+i,t:apT(d)+3+i,v:AP_PT.rv,n:'Ayat lemah '+k}))});
  const CH={};(apD().ch||[]).forEach(c=>CH[c.id]=c);
  Object.keys(K.kq||{}).forEach(id=>{const c=CH[id];if(!c)return;const it=apItems(c);Object.keys(K.kq[id]).forEach(i=>{const l=K.kq[id][i]||[];if(l.length>=2&&it[+i])ev.push({id:'apkq'+id+i,t:apT(l[1]),v:AP_PT.lv[c.p]||2,n:c.n+': '+it[+i].q})})});
  Object.keys(K.kc||{}).forEach(id=>{const c=CH[id];if(!c)return;(K.kc[id]||[]).forEach((t,i)=>ev.push({id:'apkc'+id+i,t,v:AP_PT.lv[c.p]||2,n:c.n+' +1'}))});
  if(typeof hbEvents==='function')hbEvents().forEach(e=>ev.push(e));
  if(typeof crEvents==='function')crEvents().forEach(e=>ev.push(e));   /* Storybooks (cerita.js): Aku baca habis +10, kongsi had A+ (Mira 17 Dis 2026) */
  if(typeof bxEvents==='function')bxEvents().forEach(e=>ev.push(e));   /* Misi Buku (buku.js), kongsi had A+ */   /* Hero Baca (hb.js): kongsi had A+ seminggu, keputusan Mira 3 Dis 2026 */
  if(typeof ktEvents==='function')ktEvents().forEach(e=>ev.push(e));   /* extra lepas latihan (kata.js), luar had */
  return ev.sort((a,b)=>a.t-b.t)}
const apWcap=()=>+apCfg().wcap||40;
function apName(k){const s=AP_SUR.find(x=>x.k===k);if(s)return s.n;if(k[0]==='f')return'Sifir '+k.slice(1);if(k.startsWith('c:')){const[,id,i]=k.split(':'),c=(apD().ch||[]).find(x=>x.id===id);return c?c.n+': '+((apItems(c)[+i]||{}).q||''):'Cabaran'}return k}

/* ---------- ringkasan, pangkat, lencana ---------- */
function apSum(){const O=apD().ok||{},sur=AP_SUR.filter(s=>O[s.k]).length,ko=apKOs().length;let cd=0;
  apChs().forEach(c=>{const d=apChDone(c);cd+=c.k==='c'?(d.all?1:0):d.n});
  const n=sur+ko+cd,r=AP_RANK.filter(x=>n>=x[0]).pop(),nx=AP_RANK.find(x=>n<x[0]);return{sur,ko,cd,n,rank:r[1],nx}}
function apChDone(c){const it=apItems(c),K=apK();if(c.k==='c'){const n=((K.kc||{})[c.id]||[]).length,t=+c.tgt||10;return{n:Math.min(n,t),tot:t,all:n>=t}}
  let n=0;it.forEach((x,i)=>{if(c.k==='h'?apSt('c:'+c.id+':'+i)==='done':(((K.kq||{})[c.id]||{})[i]||[]).length>=2)n++});return{n,tot:it.length,all:it.length>0&&n>=it.length}}
function apQStats(){const q=apK().qz||{},ds=Object.keys(q).sort();let best=null,fast=null,stk=0,mx=0,prev='';
  ds.forEach(d=>{const r=q[d];if(!best||r[0]>best[0]||(r[0]===best[0]&&r[1]<best[1]))best=[r[0],r[1],d];if(r[0]>=20&&(!fast||r[1]<fast[0]))fast=[r[1],d];
    stk=prev&&apAddD(prev,1)===d?stk+1:1;prev=d;mx=Math.max(mx,stk)});
  const cur=prev&&(prev===TODAY||apAddD(prev,1)===TODAY)?stk:0,l7=ds.filter(d=>d>apAddD(TODAY,-7)).map(d=>q[d][0]);
  return{ds,q,best,fast,stk:cur,mx,avg:l7.length?Math.round(l7.reduce((a,b)=>a+b,0)/l7.length*10)/10:null}}
function apBadges(){const O=apD().ok||{},has=k=>!!O[k],Q=apQStats(),rvN=Object.values(apK().rv||{}).reduce((a,l)=>a+l.length,0);
  return[['Surah pertama','#FFD23F',AP_SUR.some(s=>has(s.k))],['4 Qul','#FFD23F',['s109','s112','s113','s114'].every(has)],['Ayat Kursi','#FFD23F',has('ak')],['Hafiz Surah','#E8443A',AP_SUR.every(s=>has(s.k))],
    ['Raksasa pertama','#7BC67E',apKOs().length>0],['Sifir 1–6','#7BC67E',[1,2,3,4,5,6].every(apKO)],['Sifir Master','#2F6BD8',AP_SIF.every(apKO)&&!!apBz('mx').ko],
    ['Pop 20/20','#F6A6C1',Q.ds.some(d=>Q.q[d][0]>=20)],['Kilat','#F6A6C1',!!(Q.fast&&Q.fast[0]<=90)],['Streak 7','#E8443A',Q.mx>=7],['Streak 30','#E8443A',Q.mx>=30],
    ['Rajin ulang','#2F6BD8',rvN>=20],['Cabaran Mama','#B78AE0',apChs().some(c=>apChDone(c).all)]]}
function apCerts(){const O=apD().ok||{},out=[];
  if(AP_SUR.every(s=>O[s.k]))out.push(['Surah Hafalan & Ayat Kursi',Math.max(...AP_SUR.map(s=>O[s.k].t))]);
  if(AP_SIF.every(apKO))out.push(['Kalahkan semua Raksasa Sifir 1–12',Math.max(...AP_SIF.map(n=>apBz(n).ko))]);
  apChs().forEach(c=>{if(apChDone(c).all)out.push(['Siap cabaran '+c.n,0])});return out}

/* ---------- gambar ---------- */
function apMon(n,cls){const mx=n==='mx',h=mx?280:(n*47+10)%360,c=`hsl(${h} 70% 55%)`,d=`hsl(${h} 60% 38%)`,eyes=mx?3:n%2?1:2;
  const E=(x,r)=>`<circle cx="${x}" cy="44" r="${r}" fill="#fff" stroke="#1B1B1F" stroke-width="3"/><circle cx="${x+2}" cy="46" r="${r/2.3}" fill="#1B1B1F"/>`;
  const e=eyes===1?E(50,12):eyes===2?E(38,9)+E(62,9)+'<path d="M28 32l16 6M72 32l-16 6" stroke="#1B1B1F" stroke-width="3.5" stroke-linecap="round"/>':E(32,8)+E(50,10)+E(68,8);
  return`<svg class="${cls||''}" viewBox="0 0 100 100" aria-hidden="true"><path d="M26 30L18 8l20 14M74 30l8-22-20 14" fill="${d}" stroke="#1B1B1F" stroke-width="3" stroke-linejoin="round"/>
  <path d="M14 58c0-26 16-40 36-40s36 14 36 40c0 18-6 30-12 34H26c-6-4-12-16-12-34z" fill="${c}" stroke="#1B1B1F" stroke-width="3.5"/>${e}
  <path d="M34 66h32l-4 8-4-6-4 6-4-6-4 6-4-6-4 6z" fill="#fff" stroke="#1B1B1F" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="50" cy="84" r="9" fill="#FFD23F" stroke="#1B1B1F" stroke-width="2.5"/><text x="50" y="88.5" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="${mx||n>9?10:13}" fill="#1B1B1F">${mx?'MIX':n}</text></svg>`}
const AP_MASK=`<svg class="apmask" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4l24 8v18c0 16-11 26-24 30C19 56 8 46 8 30V12z" fill="#E8443A" stroke="#1B1B1F" stroke-width="3.5" stroke-linejoin="round"/><path d="M16 26c6-4 11-4 16 0 5-4 10-4 16 0-1 7-6 10-11 9-2 0-4-2-5-4-1 2-3 4-5 4-5 1-10-2-11-9z" fill="#1B1B1F"/><text x="32" y="52" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="13" fill="#FFD23F">A+</text></svg>`;
const AP_BOOK=`<svg class="apic" viewBox="0 0 48 48" aria-hidden="true"><path d="M6 10c7-3 13-2 18 2 5-4 11-5 18-2v28c-7-3-13-2-18 2-5-4-11-5-18-2z" fill="#fff" stroke="#1B1B1F" stroke-width="3" stroke-linejoin="round"/><path d="M24 12v28" stroke="#1B1B1F" stroke-width="3"/><path d="M11 18h8M11 24h8M29 18h8M29 24h8" stroke="#2F6BD8" stroke-width="2.5" stroke-linecap="round"/></svg>`;
const AP_BOLT=`<svg class="apic" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#FFD23F" stroke="#1B1B1F" stroke-width="3"/><path d="M27 8L14 27h9l-3 13 14-20h-9z" fill="#E8443A" stroke="#1B1B1F" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const AP_LIST=`<svg class="apic" viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="6" width="32" height="38" rx="5" fill="#fff" stroke="#1B1B1F" stroke-width="3"/><path d="M15 17l3 3 6-6M15 29l3 3 6-6M28 18h6M28 30h6" stroke="#1E8A4C" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
const apMedal=(f,on)=>`<svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23" fill="${on?f:'#E9E4D2'}" stroke="#1B1B1F" stroke-width="3"/><path d="M26 11l4.3 9 9.9 1.2-7.3 6.8 1.9 9.8L26 33l-8.8 4.8 1.9-9.8-7.3-6.8 9.9-1.2z" fill="#fff" stroke="#1B1B1F" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
const apStr=n=>`<span class="apstar">${'★'.repeat(n)}</span>${'☆'.repeat(3-n)}`;
const apBar=(p,c)=>`<span class="apbar"><i style="width:${Math.max(0,Math.min(100,p)).toFixed(1)}%${c?';background:'+c:''}"></i></span>`;
const apBack=v=>`<button class="back apback" data-ap="v|${v}">‹ BACK</button>`;

/* ---------- audio bacaan (everyayah.com, Mishary Alafasy) ---------- */
const apAU={el:null,list:[],i:0,key:''};
const apUrl=(su,ay)=>`https://everyayah.com/data/Alafasy_128kbps/${String(su).padStart(3,'0')}${String(ay).padStart(3,'0')}.mp3`;
function apPlay(list,key){apStop();if(!apAU.el){apAU.el=new Audio();apAU.el.onended=()=>{apAU.i++;if(apAU.i<apAU.list.length){apAU.el.src=apAU.list[apAU.i];apAU.el.play().catch(()=>{})}else{apAU.key='';render(true)}};apAU.el.onerror=()=>{apAU.key='';toast('Audio tak dapat dimainkan. Semak internet.');render(true)}}
  apAU.list=list;apAU.i=0;apAU.key=key;apAU.el.src=list[0];apAU.el.play().catch(()=>{apAU.key='';toast('Tekan sekali lagi untuk dengar.')});render(true)}
function apStop(){if(apAU.el){apAU.el.pause()}apAU.key=''}
function apSurUrls(s,a){if(s.k==='ak')return[apUrl(2,255)];return(a?[a]:Array.from({length:s.a},(_,i)=>i+1)).map(i=>apUrl(s.su,i))}

/* ---------- rakaman bacaan (tablet rakam, ibu bapa dengar) ---------- */
async function apRecStart(k){if(!navigator.mediaDevices||!window.MediaRecorder)return toast('Tablet ni tak boleh rakam suara.');
  try{const st=await navigator.mediaDevices.getUserMedia({audio:true}),mt=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
    const r=new MediaRecorder(st,mt?{mimeType:mt}:undefined),ch=[];r.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
    r.onstop=()=>{st.getTracks().forEach(t=>t.stop());if(!AP.rec||AP.rec.r!==r)return;const b=new Blob(ch,{type:(r.mimeType||mt||'audio/mp4').split(';')[0]});AP.rec={k,blob:b,url:URL.createObjectURL(b),secs:Math.round((Date.now()-AP.rec.t0)/1000)};render(true)};
    r.start();AP.rec={k,r,on:1,t0:Date.now()};render(true);setTimeout(()=>{if(r.state==='recording')r.stop()},180000)}
  catch(e){toast('Mikrofon tak dapat dibuka. Benarkan mikrofon untuk Home Syafiq.')}}
async function apRecSend(k){const R=AP.rec;if(!R||!R.blob)return;try{const A=await window.claude.use('assets'),ext=/webm/.test(R.blob.type)?'webm':'m4a';
    toast('Menghantar rakaman…');const up=await A.upload(new File([R.blob],'rakaman-'+k+'-'+Date.now()+'.'+ext,{type:R.blob.type}));
    const P=apKW();P.rec[k]={id:up.id,t:Date.now(),s:R.secs||0};apSaveK();AP.rec=null;toast('Rakaman dihantar. Mama / Papa boleh dengar.');render(true);cjAuto('surah','Rakaman '+apName(k))}
  catch(e){toast(e&&e.code==='preview'?'Preview: tak disimpan':'Rakaman tak dapat dihantar. Cuba lagi.')}}
const apRecU={};   /* Safari: main mesti terus selepas tekan, jadi fail yang dah dimuat disimpan untuk tekan kali kedua */
async function apRecPlay(id){try{let u=apRecU[id];if(!u){toast('Memuatkan rakaman…');const r=await fetch('blob/'+encodeURIComponent(id));if(!r.ok)throw 0;u=apRecU[id]=URL.createObjectURL(await r.blob())}apStop();const a=new Audio(u);a.play().catch(()=>toast('Tekan sekali lagi untuk dengar.'))}
  catch(e){toast('Rakaman tak dapat dibuka.')}}

/* ---------- soalan (diseed ikut tarikh: semua keluarga dapat soalan sama hari tu) ---------- */
function apRng(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}
  return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return(h>>>0)/4294967296}}
function apQGen(seed,lv,ops){const R=apRng(seed),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),O=String(ops||'+-x/').split('').filter(c=>'+-x/'.includes(c));if(!O.length)O.push('+');const out=[];
  for(let i=0;i<20;i++){const op=O[i%O.length];let a,b,c;
    if(op==='+'){if(lv===1){a=ri(1,10);b=ri(1,10)}else if(lv===2){a=ri(10,89);b=ri(2,99-a)}else{a=ri(100,899);b=ri(10,99)}c=a+b}
    else if(op==='-'){if(lv===1){a=ri(5,20);b=ri(1,a)}else if(lv===2){a=ri(20,99);b=ri(2,a)}else{a=ri(100,999);b=ri(10,99)}c=a-b}
    else{let x,y;if(lv===1){x=[2,5,10][ri(0,2)];y=ri(1,10)}else if(lv===2){x=ri(2,12);y=ri(1,12)}else{x=ri(2,12);y=ri(2,12);if(R()<.3){x=ri(13,25);y=ri(2,9)}}
      if(op==='x'){a=x;b=y;c=x*y}else{a=x*y;b=x;c=y}}
    out.push({a,op,b,c})}
  for(let i=out.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
const AP_OPS={'+':'+','-':'−','x':'×','/':'÷'};
function apBlitzQ(n){const t=n==='mx'?(apKOs().length?apKOs():AP_SIF)[Math.floor(Math.random()*Math.max(1,apKOs().length||12))]:n,b=1+Math.floor(Math.random()*12),c=t*b,set=new Set([c]);
  const cand=[c+t,c-t,c+1,c-1,c+2,c+10,c-10].filter(x=>x>0);while(set.size<4)set.add(cand.length?cand.splice(Math.floor(Math.random()*cand.length),1)[0]:c+set.size*3);
  return{a:t,b,c,opts:[...set].sort(()=>Math.random()-.5)}}
function apMyQz(){const w=wme();return wkid()?(apK().qz||{})[TODAY]:((apD().qz||{})[w]||{})[TODAY]}
const apGrade=s=>s>=20?'A+':s>=16?'A':s>=13?'B':s>=10?'C':'D';
const apMsg=s=>s>=20?'SEMPURNA! Hero matematik!':s>=16?'HEBAT! Hampir sempurna!':s>=12?'BAGUS! Sikit lagi!':s>=8?'BOLEH LAGI! Jom latih.':'JANGAN PUTUS ASA, HERO!';
const apFmtS=s=>s>=60?Math.floor(s/60)+'m '+(s%60)+'s':s+'s';

/* ---------- paparan ---------- */
function apView(id){if(id==='musa')return apMusa();if(id!==APK)return'';if(!S.ready)return wait();if(!wkid())hpSync();apSeen();apMqPre();hfSync();
  if(AP.mq)return apMq();
  if(AP.v==='surah')return apSurah();if(AP.v==='muq')return apMuq();if(AP.v==='sifir')return AP.g?apGame():AP.sel?apSifirOne(AP.sel):apSifir();
  if(AP.v==='quiz')return AP.q?apQuizRun():apQuizHome();if(AP.v==='ch'){const c=(apD().ch||[]).find(x=>x.id===AP.sel);if(c)return AP.kq?apKqRun(c):apCh(c);AP.v='home'}
  if(AP.v==='diari'&&typeof drCard==='function')return apBack('home')+drCard();
  if(AP.v==='w')return apWorld(AP.w);
  return apHome()}
function apMusa(){return`<div class="card hpmusa"><h2>A+ Musa</h2><p class="note">Akan datang. Mama sediakan cabaran Musa dulu.</p><div class="hpms">${['Huruf hijaiyah','ABC','Nombor 1–20'].map((t,i)=>`<div><span style="background:${['#FCD9BF','#D3E6FA','#E7DBF8'][i]}">?</span>${t}</div>`).join('')}</div></div>`}
function apSeen(){if(!apMe())return;try{const got=apBadges().filter(b=>b[2]).map(b=>b[0]),sn=JSON.parse(localStorage.getItem('apSeen')||'null');
  if(sn){const nw=got.find(b=>!sn.includes(b));if(nw)setTimeout(()=>hpPop('LENCANA: '+nw.toUpperCase()+'!'),300)}localStorage.setItem('apSeen',JSON.stringify(got))}catch(_){}}

function apToday(){const K=apK(),out=[],qd=apMyQz();
  out.push({ic:AP_BOLT,n:'Pop Quiz hari ini',s:qd?'Markah '+qd[0]+'/20 · '+apFmtS(qd[1]):'20 soalan matematik, satu-satu',done:!!qd,go:'v|quiz',p:qd?AP_PT.q(qd[0]):3});
  apDue().slice(0,3).forEach(d=>out.push({n:'Ulang '+d.n,s:d.kind==='s'?(d.k==='ak'?'Baca sekali tanpa tengok':'Sambung ayat, tanpa tengok'):'Main Blitz sekali, 8/10 ke atas',rv:d.k,kind:d.kind,p:AP_PT.rv,go:d.kind==='s'?'rv|'+d.k:'sel|'+d.k.slice(1)}));
  const mg=(K.mjd||{})[TODAY],mjGot=Array.isArray(mg)?mg.length:0;   /* mata ayat lemah maks 2 sehari: misi selepas had tak tunjuk mata */
  apMjDue().slice(0,2).forEach((k,i)=>{const[s,a]=k.split(':');out.push({n:'Ayat lemah: '+apSuName(+s)+' '+a,s:'Sambung ayat sebelum dia, tanpa tengok',go:'mjw|'+k,p:mjGot+i<2?AP_PT.rv:0})});
  const RVd=Object.keys(K.rv||{}).filter(k=>(K.rv[k]||[]).includes(TODAY));RVd.slice(0,2).forEach(k=>out.push({n:'Ulang '+apName(k),s:'Siap hari ni',done:true,p:AP_PT.rv}));
  const so=apSurOpen(),i=so.indexOf('now');if(i>-1){const s=AP_SUR[i],b=apBits(s.k,s.a).filter(Boolean).length;out.push({n:'Hafal '+s.n,s:b+' / '+s.a+(s.k==='ak'?' bahagian':' ayat')+' · dengar 3 kali dulu',go:'sur|'+i,p:AP_PT.s[3]})}
  const nk=AP_SIF.find(n=>!apKO(n));if(nk)out.push({n:'Lawan Raksasa Sifir '+nk,s:(apBz(nk).w||[]).length+' / 3 menang sempurna',go:'sel|'+nk,p:AP_PT.win});
  return out}

function apHome(){const me=apMe(),Sm=apSum(),pct=Sm.nx?Sm.n/Sm.nx[0]*100:100,Q=apQStats(),D=apD();
  let h=apHQ(me,Sm);
  h+=`<div class="card" data-ck="aptoday"><h2>Misi hari ini</h2>${apToday().map(m=>`<div class="apdm ${m.done?'done':''}">${m.rv&&m.kind==='s'&&me?`<button class="apck" data-ap="rv|${esc(m.rv)}" aria-label="${m.rv==='ak'?'Tanda '+esc(m.n)+' siap':'Mula '+esc(m.n)}"></button>`:`<span class="apck ${m.done?'on':''}" aria-hidden="true">${m.done?'✓':''}</span>`}
     <button class="apdmb" ${m.go&&!m.done?`data-ap="${esc(m.go)}"`:'disabled'}><b>${esc(m.n)}${m.rv?'<span class="aprv">ulang kaji</span>':''}</b><small>${esc(m.s)}</small></button>${m.p?`<span class="appts">+${m.p}</span>`:''}</div>`).join('')}
     ${hpModel()&&!hpModel().started?'<p class="note">Mata A+ mula masuk Hero Points pada 1 Disember.</p>':''}</div>`;
  const CH=apChs();if(CH.length||!me)h+=`<h2 class="apsec">Cabaran Mama &amp; Papa</h2><div class="apworlds" data-ck="apworlds">`+CH.map(apChTile).join('')+(me?'':`<button class="apworld apadd" data-ap="form|1"><b>＋</b><small>Tambah cabaran</small></button>`)+`</div>`;
  if(!wkid())h+=apParent();
  return h}

/* Surah Hafalan (dulu Surah Lazim; 7 Dis 2026, Mira): senarai kad; tekan = pembaca hafalan penuh skrin hfOpen (hafal.js) */
function apSurah(){const so=apSurOpen(),me=apMe(),ni=so.indexOf('now'),n=apSum().sur,
  dots=(s,st)=>`<span class="hfdots" aria-hidden="true">${apBits(s.k,s.a).map(v=>`<i class="${v||st==='done'||st==='wait'?'on':''}"></i>`).join('')}</span>`,
  un=s=>s.k==='ak'?' bahagian':' ayat',cnt=s=>apBits(s.k,s.a).filter(Boolean).length;
  let h=apBack('home')+`<div class="hftop"><div class="hftt"><h2>Surah Hafalan</h2><b>${n} / ${AP_SUR.length} hafal</b></div><span class="hfbar"><i style="width:${(n/AP_SUR.length*100).toFixed(1)}%"></i></span></div>`;
  if(ni>-1){const s=AP_SUR[ni],c=cnt(s);h+=`<button class="hfnow" data-ap="sur|${ni}">${blHero(c?'cheer':'point')}<span class="hfnt"><small>${c?'SAMBUNG HAFAL':'JOM MULA HAFAL'}</small><b>${esc(s.n)}</b>${dots(s,'now')}<em>${c} / ${s.a}${un(s)} dah hafal</em></span><span class="hfgo">${me?(c?'SAMBUNG ›':'MULA ›'):'BUKA ›'}</span></button>`}
  return h+`<div class="hfgrid">${AP_SUR.map((s,i)=>{const st=so[i];return`<button class="hfcard ${st}" data-ap="sur|${i}"><span class="hfno">${st==='done'?'✓':st==='lock'?'🔒':i+1}</span><span class="hfct"><b>${esc(s.n)}</b>${dots(s,st)}<small>${st==='done'?apStr(apStars(s.k)):st==='wait'?'Tunggu Mama / Papa uji':st==='now'?cnt(s)+' / '+s.a+un(s):s.a+un(s)+' · baca dan dengar dulu'}</small></span></button>`}).join('')}</div>`}

/* Sifir */
function apSifir(){const K=apKOs().length,mxo=K>=6;
  return apBack('home')+`<div class="card"><h2 style="margin:0">Raksasa Sifir</h2><small class="apmut">Menang sempurna (10/10 dalam 40 saat) 3 kali = raksasa KALAH. Latih dulu kalau belum hafal.</small></div>
   <div class="apvg">${AP_SIF.map(n=>{const b=apBz(n),w=(b.w||[]).length;return`<button class="apvil ${b.ko?'ko':''}" data-ap="sel|${n}">${apMon(n)}${b.ko?'<span class="apstamp">KALAH</span>':''}<b>Sifir ${n}</b>${apBar(b.ko?0:100-w*33,'#E8443A')}<span class="apns">${b.ko?'✓ ulang kaji':apStr(w)}</span></button>`}).join('')}
   <button class="apvil ${apBz('mx').ko?'ko':''} ${mxo?'':'lk'}" ${mxo?'data-ap="sel|mx"':'disabled'}>${apMon('mx')}${apBz('mx').ko?'<span class="apstamp">KALAH</span>':''}<b>Campur</b><span class="apns">${mxo?'boss akhir':'buka bila 6 kalah'}</span></button></div>`}
function apSifirOne(n){const b=apBz(n),w=(b.w||[]).length,mx=n==='mx',nm=mx?'RAKSASA CAMPUR':'RAKSASA SIFIR '+n;
  let h=`<button class="back apback" data-ap="sel|0">‹ BACK</button><div class="aparena">${apMon(n,'apboss')}<b class="apan">${nm}</b>${apBar(b.ko?0:100-w*33,'#E8443A')}<small>${b.ko?'KALAH · main lagi untuk ulang kaji':w+' / 3 kemenangan sempurna'}${b.b!=null?' · terbaik '+b.b+'/10'+(b.bt?' '+b.bt+'s':''):''}</small></div>`;
  if(!mx)h+=`<div class="ap2"><button class="apbtn ${AP.sm==='latih'?'y':'w'}" data-ap="sm|latih">Latih</button><button class="apbtn ${AP.sm==='blitz'?'y':'w'}" data-ap="sm|blitz">Blitz</button></div>`;
  if(!mx&&AP.sm==='latih')return h+`<div class="card"><div class="head"><h2>Sifir ${n}</h2><button class="sedit" data-ap="hideall|${n}">${AP.hide[n]?'Tunjuk semua':'Sorok jawapan'}</button></div><p class="apmut">${AP.hide[n]?'Sebut jawapan, kemudian tekan untuk semak.':'Baca kuat-kuat 3 kali.'}</p>
   <div class="aptbl">${Array.from({length:12},(_,k)=>{const hid=AP.hide[n]&&!AP.hide[n][k];return`<button data-ap="peek|${n}|${k}">${n} × ${k+1} = <b>${hid?'?':n*(k+1)}</b></button>`}).join('')}</div></div>`;
  return h+`<div class="card"><b>Sifir Blitz</b><p class="apmut">10 soalan · 60 saat · jawab betul berturut-turut = COMBO</p><button class="apbtn" data-ap="start|${n}">LAWAN!</button></div>`}
function apGame(){const g=AP.g;
  if(g.end){const t=Math.round((g.t1-g.t0)/1000),pf=g.ok===10&&t<=40,st=pf?3:g.ok>=8?2:g.ok>=6?1:0;
    return`<div class="aparena">${apMon(g.n,'apboss')}<div class="apq">${g.ok}/10</div><b>${t} saat · combo terbaik ${g.best}</b><div class="apbigstar">${apStr(st)}</div>
     <b>${g.ko?'RAKSASA KALAH!!!':pf?'SEMPURNA! Raksasa makin lemah':st?'Bagus! Cuba sempurna untuk kalahkan dia':'Raksasa menang kali ni. Latih dulu!'}</b>${g.rv?'<small>✓ Ulang kaji siap</small>':''}${!apMe()?'<small>Main dari phone: tak dikira.</small>':''}</div>
     <div class="ap2"><button class="apbtn w" data-ap="quitg|1">Keluar</button><button class="apbtn" data-ap="start|${g.n}">LAWAN LAGI</button></div>`}
  const left=Math.max(0,60-Math.round((Date.now()-g.t0)/1000));
  return`<div class="aparena"><div class="aphud"><span>Soalan ${g.i+1}/10</span>${g.combo>1?`<span class="apcombo">COMBO ×${g.combo}</span>`:'<span></span>'}<span id="apgt">${left}s</span></div>
   <span class="apbar aptm"><i id="apgb" style="width:${left/60*100}%"></i></span>${apMon(g.n,'apboss '+(g.hit?'hit':''))}${apBar(100-g.ok*10,'#E8443A')}
   <div class="apq">${g.q.a} × ${g.q.b} = ?</div><span class="appow ${g.pow?'on':''}">${g.pow||''}</span></div>
   <div class="apans">${g.q.opts.map(o=>`<button data-ap="ans|${o}" class="${g.pick!=null?(o===g.q.c?'good':o===g.pick?'bad':''):''}">${o}</button>`).join('')}</div>`}

/* Pop Quiz + scoreboard */
function apQuizHome(){const me=apMe(),mine=apMyQz(),Q=apQStats(),D=apD(),cf=apCfg(),PQ=D.qz||{};
  let h=apBack('home')+(me&&typeof pzCard==='function'?`<div class="apmws">${pzCard(me)}</div>`:'')+`<div class="aparena apqhero">${AP_BOLT}<b class="apan">POP QUIZ</b><small>20 soalan · ${esc(AP_QL[cf.ql]||'')}</small>`+
   (mine?`<div class="apq">${mine[0]}/20</div><b>Gred ${apGrade(mine[0])} · ${apFmtS(mine[1])}</b><button class="apbtn y" data-ap="qstart|latih">MAIN LATIHAN</button><small>Latihan tak masuk scoreboard. Quiz baru esok!</small>`
   :`<button class="apbtn y" data-ap="qstart|daily">${me||wkid()?'MULA!':'CABAR MALIQ!'}</button><small>${me?'Percubaan pertama sahaja masuk scoreboard.':wkid()?'':'Soalan sama dengan Maliq hari ni.'}</small>`)+`</div>`;
  if(wkid()&&!me)return h;
  const row=(nm,r,me2)=>`<div class="aplb ${me2?'me':''}"><b>${nm}</b><span>${r?r[0]+'/20':'belum'}</span><small>${r?apFmtS(r[1]):''}</small></div>`;
  const today=[['Maliq',(Q.q||{})[TODAY]],['Mama',(PQ.mira||{})[TODAY]],['Papa',(PQ.syafiq||{})[TODAY]]].sort((a,b)=>(b[1]?b[1][0]*1e4-b[1][1]:-1e9)-(a[1]?a[1][0]*1e4-a[1][1]:-1e9));
  h+=`<div class="card" data-ck="apqtoday"><h2>Scoreboard hari ini</h2>${today.map((r,i)=>row((i===0&&r[1]?'👑 ':'')+r[0],r[1],r[0]==='Maliq')).join('')}</div>`;
  const wk=d=>d>=iso(wWeek()[0])&&d<=TODAY,sum=o=>Object.keys(o||{}).filter(wk).reduce((a,d)=>a+(+o[d][0]||0),0),W=[['Maliq',sum(Q.q)],['Mama',sum(PQ.mira)],['Papa',sum(PQ.syafiq)]].sort((a,b)=>b[1]-a[1]);
  h+=`<div class="card" data-ck="apqweek"><h2>Juara minggu ni</h2>${W.map((r,i)=>`<div class="aplb ${r[0]==='Maliq'?'me':''}"><b>${i===0&&r[1]?'👑 ':''}${r[0]}</b><span>${r[1]}</span><small>markah</small></div>`).join('')}<p class="apmut">Jumlah markah percubaan pertama Ahad hingga Sabtu.</p></div>`;
  const d14=Array.from({length:14},(_,i)=>apAddD(TODAY,i-13));
  h+=`<div class="card" data-ck="apqrec"><h2>Rekod Maliq</h2><div class="ap3 apq3"><div><b>${Q.best?Q.best[0]+'/20':'—'}</b>terbaik</div><div><b>${Q.fast?apFmtS(Q.fast[0]):'—'}</b>20/20 terpantas</div><div><b>${Q.stk}${Q.stk?'🔥':''}</b>hari berturut</div></div>
   <p class="apmut">Purata 7 hari: ${Q.avg==null?'—':Q.avg+'/20'} · streak paling panjang ${Q.mx} hari</p>
   <div class="apchart" role="img" aria-label="Markah 14 hari">${d14.map(d=>{const r=(Q.q||{})[d];return`<div><span style="height:${r?Math.max(4,r[0]/20*100):0}%" class="${r&&r[0]>=20?'full':''}"></span><small>${+d.slice(8)}</small></div>`}).join('')}</div>
   <p class="apsub">Top 5</p>${Q.ds.slice().sort((a,b)=>Q.q[b][0]-Q.q[a][0]||Q.q[a][1]-Q.q[b][1]).slice(0,5).map((d,i)=>`<div class="aplb"><b>${i+1}. ${dm(new Date(d+'T12:00'))}</b><span>${Q.q[d][0]}/20</span><small>${apFmtS(Q.q[d][1])}</small></div>`).join('')||'<p class="apmut">Belum ada. Main quiz pertama!</p>'}</div>`;
  return h}
function apQuizRun(){const q=AP.q;
  if(q.end){const sc=q.ans.filter((a,i)=>a===q.qs[i].c).length,secs=Math.round((q.t1-q.t0)/1000),wr=q.qs.map((x,i)=>({x,a:q.ans[i]})).filter(z=>z.a!==z.x.c);
    return`<div class="aparena apres"><span class="apcl">MARKAH</span><div class="apq">${sc}/20</div><div class="apgrade">${apGrade(sc)}</div><b>${apMsg(sc)}</b><small>${apFmtS(secs)}${q.mode==='daily'?(q.pts?' · +'+q.pts+' mata A+':''):' · latihan, tak dikira'}${q.rec?' · REKOD BARU!':''}</small></div>
     ${wr.length?`<div class="card"><h2>Semak semula</h2>${wr.map(z=>`<div class="apwr"><b>${z.x.a} ${AP_OPS[z.x.op]} ${z.x.b} = ${z.x.c}</b><small>jawapan kau: ${z.a==null?'—':z.a}</small></div>`).join('')}</div>`:''}
     <div class="ap2"><button class="apbtn w" data-ap="qquit|1">Scoreboard</button><button class="apbtn" data-ap="qstart|latih">LATIHAN LAGI</button></div>`}
  const x=q.qs[q.i],pop=AP.anim!==q.i;AP.anim=q.i;
  return`<div class="apqrun"><div class="aphud"><button class="apx" data-ap="qquit|1" aria-label="Keluar quiz">✕</button><span>Soalan ${q.i+1} / 20</span><span id="apqt">${apFmtS(Math.round((Date.now()-q.t0)/1000))}</span></div>
   <div class="apdots">${q.qs.map((_,i)=>`<i class="${i<q.i?'d':i===q.i?'c':''}"></i>`).join('')}</div>
   <div class="apqc ${pop?'pop':''}"><span class="apqn">#${q.i+1}</span><div class="apq">${x.a} ${AP_OPS[x.op]} ${x.b} = ?</div><div class="apin">${esc(q.cur)||'<span>?</span>'}</div></div>
   <div class="appad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-ap="k|${n}">${n}</button>`).join('')}<button data-ap="k|del" aria-label="Padam">⌫</button><button data-ap="k|0">0</button><button class="ok" data-ap="k|ok" aria-label="Hantar jawapan">✓</button></div></div>`}

/* Cabaran tambahan */
function apCh(c){const me=apMe(),it=apItems(c),d=apChDone(c),K=apK();
  let h=apBack('home')+`<div class="card"><div class="aprow">${AP_LIST}<div class="apsp"><h2 style="margin:0">${esc(c.n)}</h2><small class="apmut">${{h:'Hafalan · Mama / Papa uji',q:'Kuiz · betul 2 hari berlainan = lulus',c:'Kiraan · sasaran '+(+c.tgt||10)}[c.k]} · +${AP_PT.lv[c.p]||2} mata setiap satu</small></div></div>${apBar(d.n/Math.max(1,d.tot)*100,'#E8443A')}<small class="apmut">${d.n} / ${d.tot}${d.all?' · SIAP! Sijil dalam A+':''}</small></div>`;
  if(c.k==='c'){const l=(K.kc||{})[c.id]||[],td=l.filter(t=>iso(new Date(t))===TODAY).length;
    return h+`<div class="aparena"><div class="apq">${Math.min(l.length,+c.tgt||10)} / ${+c.tgt||10}</div>${me&&!d.all?`<button class="apbtn y" ${td<3?`data-ap="kc|${c.id}"`:'disabled'}>${td<3?'＋1 SIAP':'Cukup untuk hari ni'}</button>`:''}</div>
     <div class="card"><h2>Rekod</h2>${l.slice().reverse().slice(0,10).map((t,i)=>`<div class="apwr"><b>#${l.length-i}</b><small>${dm(new Date(t))}</small></div>`).join('')||'<p class="apmut">Belum ada.</p>'}</div>`}
  if(c.k==='q')return h+(me?`<button class="apbtn" data-ap="kqstart|${c.id}">MULA KUIZ</button>`:'')+`<div class="card">${it.map((x,i)=>{const l=(((K.kq||{})[c.id]||{})[i])||[];return`<div class="apwr"><b>${x.sp?'🔊 '+esc(x.q):esc(x.q)+' = '+esc(x.a)}</b><small>${l.length>=2?'✓ lulus':l.length?'1 / 2 hari':'belum'}</small></div>`}).join('')}</div>`;
  return h+`<div class="card">${it.map((x,i)=>{const k='c:'+c.id+':'+i,st=apSt(k);return`<div class="apwr"><b>${esc(x.q)}</b>${st==='done'?`<small>${apStr(apStars(k))}</small>`:st==='wait'?'<small>tunggu uji</small>':me?`<button class="apmini" data-ap="uji|${k}">Uji saya</button>`:'<small>belum</small>'}</div>`}).join('')}</div>`}
function apKqRun(c){const q=AP.kq,it=apItems(c);
  if(q.end){const ok=q.res.filter(Boolean).length;return`<div class="aparena apres"><span class="apcl">MARKAH</span><div class="apq">${ok}/${q.ord.length}</div><b>${apMsg(Math.round(ok/q.ord.length*20))}</b></div>
    <div class="card">${q.ord.map((i,j)=>`<div class="apwr"><b>${esc(it[i].sp?it[i].a:it[i].q+' = '+it[i].a)}</b><small>${q.res[j]?'✓':'✗ '+esc(q.got[j]||'—')}</small></div>`).join('')}</div><button class="apbtn" data-ap="kqquit|1">Siap</button>`}
  const x=it[q.ord[q.i]];
  return`<div class="apqrun"><div class="aphud"><button class="apx" data-ap="kqquit|1" aria-label="Keluar kuiz">✕</button><span>${q.i+1} / ${q.ord.length}</span><span></span></div>
   <div class="apqc pop">${x.sp?`<button class="apbtn y" data-ap="say|1">🔊 DENGAR</button><small class="apmut">Dengar, kemudian eja</small>`:`<div class="apq apqt">${esc(x.q)}</div>`}
   <input class="txt apkin" id="apkin" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Jawapan" value="${esc(q.cur)}"></div>
   <button class="apbtn" data-ap="kqok|1">HANTAR</button></div>`}
function apSay(t){try{const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.8;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(_){toast('Suara tak tersedia.')}}

/* ---------- Mama / Papa ---------- */
const AP_TPL={'Doa harian':['h',"Doa sebelum makan\nDoa selepas makan\nDoa sebelum tidur\nDoa bangun tidur\nDoa masuk tandas\nDoa keluar tandas\nDoa naik kenderaan\nDoa untuk ibu bapa\nDoa sebelum belajar\nDoa masuk rumah"],
  'Asmaul Husna':['h','Nama 1–10\nNama 11–20\nNama 21–30\nNama 31–40\nNama 41–50\nNama 51–60\nNama 61–70\nNama 71–80\nNama 81–90\nNama 91–99'],
  'Rukun Islam & Iman':['h','Rukun Islam (5)\nRukun Iman (6)'],
  'Spelling English':['q','because\nbeautiful\nfriend\nschool\nWednesday\nFebruary\nlibrary\ndifferent'],
  'Huruf Jawi':['q','ا = alif\nب = ba\nت = ta\nث = sa\nج = jim\nح = ha\nخ = kha\nچ = ca\nد = dal\nذ = zal\nر = ra\nز = zai\nس = sin\nش = syin\nص = sad\nض = dad\nط = to\nظ = zo\nع = ain\nغ = ghain\nڠ = nga\nف = fa\nڤ = pa\nق = qaf\nك = kaf\nݢ = ga\nل = lam\nم = mim\nن = nun\nو = wau\nۏ = va\nه = ha\nء = hamzah\nي = ya\nڽ = nya'],
  'Ibu negeri':['q','Johor = Johor Bahru\nKedah = Alor Setar\nKelantan = Kota Bharu\nMelaka = Melaka\nNegeri Sembilan = Seremban\nPahang = Kuantan\nPerak = Ipoh\nPerlis = Kangar\nPulau Pinang = George Town\nSabah = Kota Kinabalu\nSarawak = Kuching\nSelangor = Shah Alam\nTerengganu = Kuala Terengganu'],
  'Baca 10 buku':['c','','10']};
function apPend(){const R=apK().req||{},out=[];Object.keys(R).forEach(k=>{if(apSt(k)==='wait')out.push({k,t:R[k],n:apName(k)})});return out.sort((a,b)=>a.t-b.t)}
function apParentMini(){if(wkid()||!S.ready)return'';const p=apPend();if(!p.length)return'';
  return`<div class="card" data-ck="apmini"><div class="head"><h2>A+ Maliq</h2><span class="tot">${p.length}</span></div><p class="note">${p.map(x=>esc(x.n)).join(', ')} tunggu diuji.</p><button class="btn" data-ap="open|1">Buka A+ Maliq ›</button></div>`}
function apParent(){const D=hpDoc();if(!D)return`<div class="card"><h2>Mama / Papa</h2><p class="note">Buka tab Kids sekali untuk mulakan Hero Points dulu.</p></div>`;
  const A=apD(),O=A.ok||{},p=apPend(),cf=apCfg(),REC=apK().rec||{};
  let h=`<h2 class="apsec">Mama / Papa</h2><div class="card" data-ck="append"><div class="head"><h2>Tunggu uji</h2><span class="tot">${p.length}</span></div>`+
   (p.length?p.map(x=>{const r=REC[x.k],ps=AP.ps[x.k]||3,sur=AP_SUR.some(s=>s.k===x.k),pt=sur?AP_PT.s[ps]:apChPts(x.k);return`<div class="appd"><b>${esc(x.n)}</b><small>Maliq minta diuji · ${dm(new Date(x.t))}${r?' · ada rakaman':''}</small>
     <div class="apau">${r?`<button class="applay" data-ap="recplay|${esc(r.id)}">▶ Dengar rakaman${r.s?' ('+r.s+'s)':''}</button>`:''}${sur?`<button class="applay" data-ap="play|${AP_SUR.findIndex(s=>s.k===x.k)}">▶ Bacaan asal</button>`:''}</div>
     <div class="apsp3">${[1,2,3].map(n=>`<button data-ap="ps|${x.k}|${n}" aria-pressed="${ps===n}">${'★'.repeat(n)} ${['','banyak tengok','salah sikit','lancar'][n]}</button>`).join('')}</div>
     <div class="ap2"><button class="apbtn w" data-ap="no|${x.k}">Cuba lagi</button><button class="apbtn" data-ap="ok|${x.k}">LULUS +${pt}</button></div></div>`}).join(''):'<p class="note">Tiada. Maliq tekan "Uji saya" di tablet bila dah hafal.</p>')+`</div>`;
  h+=`<div class="card" data-ck="appre"><div class="head"><h2>Tanda dah hafal</h2></div><p class="note">Tekan surah yang Maliq memang dah hafal (tiada mata). Tekan lagi untuk buang tanda.</p><div class="appre">${AP_SUR.map(s=>{const o=O[s.k];return`<button data-ap="pre|${s.k}" aria-pressed="${!!o}" class="${AP.rm===s.k?'rm':''}">${AP.rm===s.k?'Buang?':esc(s.n)}${o&&!o.pre?' ★':''}</button>`}).join('')}</div></div>`;
  h+=`<div class="card" data-ck="apch"><div class="head"><h2>Cabaran tambahan</h2><button class="sedit" data-ap="form|${AP.f?0:1}">${AP.f?'Tutup':'＋ Tambah'}</button></div>`+
   ((A.ch||[]).filter(c=>!c.del).map(c=>{const d=apChDone(c);return`<div class="row"><span class="nm">${esc(c.n)}<small>${{h:'Hafalan',q:'Kuiz',c:'Kiraan'}[c.k]} · ${d.n}/${d.tot} · +${AP_PT.lv[c.p]||2} · oleh ${esc(c.by||'')}</small></span><button class="mini" data-ap="chon|${c.id}" aria-pressed="${c.on!==0}">${c.on!==0?'Aktif':'Tutup'}</button><button class="del" data-ap="chdel|${c.id}" aria-label="Buang ${esc(c.n)}">${AP.rm===c.id?'Buang?':'×'}</button></div>`}).join('')||'<p class="note">Belum ada. Contoh: Doa harian, Spelling, Huruf Jawi.</p>')+(AP.f?apForm():'')+`</div>`;
  h+=`<div class="card" data-ck="apset"><h2>Tetapan A+</h2><p class="apsub">Pop Quiz</p><div class="apseg">${[1,2,3].map(l=>`<button data-ap="ql|${l}" aria-pressed="${+cf.ql===l}">${['','Mudah','Sederhana','Mencabar'][l]}</button>`).join('')}</div><p class="apmut">${esc(AP_QL[cf.ql])}</p>
   <div class="apseg">${['+','-','x','/'].map(o=>`<button data-ap="op|${o}" aria-pressed="${cf.ops.includes(o)}">${AP_OPS[o]} ${{'+':'tambah','-':'tolak',x:'darab','/':'bahagi'}[o]}</button>`).join('')}</div>
   <p class="apsub">Had mata auto seminggu</p><div class="apseg">${[20,30,40,60].map(v=>`<button data-ap="wcap|${v}" aria-pressed="${+cf.wcap===v}">${v}</button>`).join('')}</div>
   <p class="apmut">Mata: surah lulus ★ ${AP_PT.s[1]} · ★★ ${AP_PT.s[2]} · ★★★ ${AP_PT.s[3]} · raksasa kalah ${AP_PT.ko} · menang sempurna ${AP_PT.win} · Pop Quiz 1–3 sehari (20/20 = 3) · streak quiz 7 hari +${AP_PT.qstk} · ulang kaji ${AP_PT.rv}. Mata auto (termasuk Hero Baca) dihadkan ${cf.wcap} seminggu; mata yang Mama / Papa sahkan tiada had. Semua masuk jalan Hero Points, dan phone tetap dikunci sampai tarikh phone (${fmtD((hpPlan()||{}).end||'2027-12-31')}).</p></div>`;
  return h}
function apChPts(k){const id=k.split(':')[1],c=(apD().ch||[]).find(x=>x.id===id);return c?AP_PT.lv[c.p]||2:2}
function apForm(){const f=AP.f;
  return`<div class="apform"><p class="apsub">Templat</p><div class="apseg">${Object.keys(AP_TPL).map(k=>`<button data-ap="tpl|${esc(k)}">${esc(k)}</button>`).join('')}</div>
   <label class="fl">Nama cabaran<input class="txt" id="ap-n" maxlength="40" autocomplete="off" value="${esc(f.n)}" placeholder="contoh: Doa harian"></label>
   <p class="apsub">Jenis</p><div class="apseg">${[['h','Hafalan','Mama / Papa uji'],['q','Kuiz','app uji sendiri'],['c','Kiraan','kira sampai sasaran']].map(k=>`<button data-ap="fk|${k[0]}" aria-pressed="${f.k===k[0]}">${k[1]}<small> · ${k[2]}</small></button>`).join('')}</div>
   ${f.k==='c'?`<label class="fl">Sasaran<input class="txt" id="ap-t" inputmode="numeric" maxlength="3" value="${esc(f.t)}"></label>`:`<label class="fl">${f.k==='q'?'Satu soalan setiap baris: "soalan = jawapan". Satu perkataan sahaja = ejaan (app sebut, Maliq eja).':'Satu item setiap baris'}<textarea class="txt" id="ap-i" rows="6">${esc(f.i)}</textarea></label>`}
   <p class="apsub">Mata setiap item</p><div class="apseg">${[['L','Low +2'],['M','Mid +5'],['H','High +10']].map(k=>`<button data-ap="fp|${k[0]}" aria-pressed="${f.p===k[0]}">${k[1]}</button>`).join('')}</div>
   <button class="btn" data-ap="fsave|1">Simpan cabaran</button><p class="note">Terus keluar di tablet Maliq sebagai kad baru dalam A+.</p></div>`}

/* ---------- klik ---------- */
function apFormRead(){const g=id=>document.getElementById(id);if(!AP.f)return;if(g('ap-n'))AP.f.n=g('ap-n').value;if(g('ap-i'))AP.f.i=g('ap-i').value;if(g('ap-t'))AP.f.t=g('ap-t').value}
function apGameEnd(){const g=AP.g;g.end=1;g.t1=Date.now();if(!apMe())return;if(typeof pzLog==='function')pzLog(g.lg||[]);const secs=(g.t1-g.t0)/1000,P=apKW(),b=P.bz[g.n]=P.bz[g.n]||{};
  if(b.b==null||g.ok>b.b||(g.ok===b.b&&Math.round(secs)<(b.bt||999))){b.b=g.ok;b.bt=Math.round(secs)}
  if(g.ok===10&&secs<=40&&!b.ko){b.w=b.w||[];b.w.push(Date.now());if(b.w.length>=3){b.ko=Date.now();g.ko=1;setTimeout(()=>hpPop('KALAH!!!'),200)}else setTimeout(()=>hpPop('SEMPURNA!'),200)}
  if(b.ko&&!g.ko&&g.ok>=8&&apDue().some(d=>d.k==='f'+g.n)){(P.rv['f'+g.n]=P.rv['f'+g.n]||[]).push(TODAY);g.rv=1}
  apSaveK();if(typeof ktXEnd==='function'&&ktXEnd('sf',g.ok))g.won=1;else cjAutoSf(g.ok)}   /* satu pusingan = satu ganjaran */
function apQuizEnd(){const q=AP.q;q.end=1;q.t1=Date.now();const xw=typeof ktXEnd==='function'&&ktXEnd('pq');if(apMe()&&typeof pzLog==='function')pzLog(q.qs.map((x,i)=>[x.a,x.op,x.b,x.c,q.ans[i]===x.c]));const sc=q.ans.filter((a,i)=>a===q.qs[i].c).length,secs=Math.round((q.t1-q.t0)/1000);if(apMe()&&!xw)setTimeout(()=>cjAuto('sifir','Pop Quiz '+sc+'/'+q.qs.length),900);
  if(q.mode!=='daily'||apMyQz())return;const Qb=apQStats().best;
  if(apMe()){const P=apKW();P.qz[TODAY]=[sc,secs,Date.now()];apSaveK();q.pts=AP_PT.q(sc);q.rec=!Qb||sc>Qb[0]||(sc===Qb[0]&&secs<Qb[1]);hpPop(sc>=20?'20/20!!!':sc+'/20')}
  else if(!wkid()){const A=apDW();if(!A)return;const w=wme();A.qz[w]=A.qz[w]||{};A.qz[w][TODAY]=[sc,secs];hpSaveD()}}
function apKey(k){const q=AP.q;if(!q||q.end)return;if(k==='del')q.cur=q.cur.slice(0,-1);else if(k==='ok'){if(q.cur==='')return;q.ans[q.i]=+q.cur;q.cur='';q.i++;if(q.i>=20)apQuizEnd()}else if(q.cur.length<5)q.cur+=k;render(true)}
function apKqOk(){const q=AP.kq,c=(apD().ch||[]).find(x=>x.id===AP.sel);if(!q||!c)return;const inp=document.getElementById('apkin'),v=inp?inp.value:q.cur,x=apItems(c)[q.ord[q.i]];
  if(!String(v).trim()){toast('Tulis jawapan dulu.');return}const nm=s=>{s=String(s).trim().replace(/^rm\s*/i,'').replace(/(\d),(?=\d{3}(?!\d))/g,'$1');return/^-?\d+(\.\d+)?$/.test(s)?+s:NaN},ok=apNorm(v)===apNorm(x.a)||(!isNaN(nm(v))&&nm(v)===nm(x.a));q.res.push(ok);q.got.push(v);q.cur='';hpPop(ok?'BETUL!':'ALAMAK!',!ok);q.i++;
  if(q.i>=q.ord.length){q.end=1;if(apMe()){const P=apKW(),m=P.kq[c.id]=P.kq[c.id]||{};q.ord.forEach((i,j)=>{if(!q.res[j])return;const l=m[i]=m[i]||[];if(!l.includes(TODAY)&&l.length<2)l.push(TODAY)});apSaveK()}}
  render(true);setTimeout(()=>{const e=document.getElementById('apkin');if(e)e.focus()},60)}
function apClick(b,d){if(!d.ap)return false;const[a,x,y]=d.ap.split('|'),R=()=>(render(true),true),me=apMe();apFormRead();
  if(a==='open'){S.main='home';S.person=APK;S.ptab='aplus';AP.v='home';window.scrollTo(0,0);return R()}
  if(a==='v'){let v=x;const pw=x==='home'&&AP.v==='w'&&AP.pw;if(AP.v==='w'&&x!=='home')AP.bw=AP.w;else if(AP.v==='w')AP.bw=null;if(x==='home'&&AP.bw&&AP.v!=='w'){v='w';AP.w=AP.bw;AP.bw=null}if(pw){v='w';AP.w=pw}AP.pw=null;AP.v=v;AP.sh=null;AP.g=null;AP.q=null;AP.kq=null;AP.sel=null;apStop();window.scrollTo(0,0);return R()}
  if(a==='w'){AP.pw=AP.v==='w'&&AP.w!==x?AP.w:null;AP.v='w';AP.w=x;AP.sh=null;apStop();window.scrollTo(0,0);return R()}
  if(a==='baca'){S.main='kbc';window.scrollTo(0,0);return R()}
  if(a==='sur'){AP.v='surah';AP.sh=null;R();hfOpen(+x);return true}
  if(a==='close'){AP.sh=null;apStop();if(AP.rec&&AP.rec.r&&AP.rec.r.state==='recording')AP.rec.r.stop();AP.rec=null;return R()}
  if(a==='play'){const s=AP_SUR[+x];if(s)apPlay(apSurUrls(s,y?+y:0),s.k);return true}
  if(a==='stop'){apStop();return R()}
  if(a==='recplay'){apRecPlay(x);return true}
  if(a==='sel'){AP.v='sifir';AP.g=null;AP.sel=x==='0'?null:x==='mx'?'mx':+x;AP.sm='blitz';window.scrollTo(0,0);return R()}
  if(a==='sm'){AP.sm=x;return R()}
  if(a==='hideall'){AP.hide[x]=AP.hide[x]?null:{};return R()}
  if(a==='peek'){if(AP.hide[x])AP.hide[x][y]=1;return R()}
  if(a==='start'){const n=x==='mx'?'mx':+x;AP.sel=n;AP.g={n,i:0,ok:0,combo:0,best:0,t0:Date.now(),q:apBlitzQ(n),pick:null};window.scrollTo(0,0);return R()}
  if(a==='quitg'){AP.g=null;return R()}
  if(a==='ans'){const g=AP.g;if(!g||g.pick!=null||g.end)return true;const v=+x;g.pick=v;(g.lg=g.lg||[]).push([g.q.a,'x',g.q.b,g.q.c,v===g.q.c]);
    if(v===g.q.c){g.ok++;g.combo++;g.best=Math.max(g.best,g.combo);g.hit=1;g.pow=g.combo>=3?'COMBO!':['POW!','BAM!','ZAP!'][g.i%3]}else{g.combo=0;g.pow=''}
    render(true);setTimeout(()=>{if(AP.g!==g||g.end)return;g.hit=0;g.pow='';g.pick=null;g.i++;if(g.i>=10)apGameEnd();else g.q=apBlitzQ(g.n);render(true)},600);return true}
  if(a==='qstart'){const cf=apCfg(),daily=x==='daily'&&!apMyQz();AP.q={mode:daily?'daily':'latih',qs:apQGen(daily?TODAY+'|'+cf.ql+'|'+cf.ops:String(Math.random()),+cf.ql||2,cf.ops),i:0,ans:[],cur:'',t0:Date.now()};AP.anim=-1;AP.v='quiz';window.scrollTo(0,0);return R()}
  if(a==='qquit'){AP.q=null;return R()}
  if(a==='k'){apKey(x);return true}
  if(a==='ch'){AP.v='ch';AP.sel=x;AP.kq=null;window.scrollTo(0,0);return R()}
  if(a==='kqstart'){const c=(apD().ch||[]).find(z=>z.id===x);if(!c)return R();const it=apItems(c),m=(apK().kq||{})[c.id]||{};let ord=it.map((_,i)=>i).filter(i=>(m[i]||[]).length<2);if(!ord.length)ord=it.map((_,i)=>i);
    ord=ord.sort(()=>Math.random()-.5).slice(0,10);AP.kq={ord,i:0,res:[],got:[],cur:''};R();const f=it[ord[0]];if(f&&f.sp)apSay(f.a);setTimeout(()=>{const e=document.getElementById('apkin');if(e)e.focus()},60);return true}
  if(a==='kqok'){apKqOk();const q=AP.kq,c=(apD().ch||[]).find(z=>z.id===AP.sel);if(q&&!q.end&&c){const f=apItems(c)[q.ord[q.i]];if(f&&f.sp)apSay(f.a)}return true}
  if(a==='say'){const c=(apD().ch||[]).find(z=>z.id===AP.sel),q=AP.kq;if(c&&q){const f=apItems(c)[q.ord[q.i]];if(f)apSay(f.a)}return true}
  if(a==='kqquit'){AP.kq=null;return R()}
  if(a==='form'){AP.f=+x?{n:'',k:'h',i:'',t:'10',p:'M'}:null;if(+x&&wkid())AP.f=null;return R()}
  /* tablet Maliq */
  if(me){const P=apKW();
    if(a==='ay'){const s=AP_SUR[+x];if(!s)return R();const bits=apBits(s.k,s.a);bits[+y]=!bits[+y];P.ay[s.k]=bits.map(v=>v?'1':'0').join('');apSaveK();if(bits[+y])hpPop('POW!');return R()}
    if(a==='uji'){if(apSt(x))return R();P.req[x]=Date.now();apSaveK();AP.sh=null;hpPop('HANTAR!');toast('Mama / Papa akan uji kau. Baca depan mereka!');return R()}
    if(a==='rv'){const su=AP_SUR.find(z=>z.k===x);if(su&&x!=='ak'&&!y){apMqStart(x,su.su);return true}
      if(y&&AP.mq&&AP.mq.st==='off'&&Date.now()-(AP.mq.t||0)<600)return true;   /* y=1: cara lama (✓ DAH ULANG) bila teks ayat tak dapat dimuat; abaikan tekan dua kali laju */
      const l=P.rv[x]=P.rv[x]||[];if(!l.includes(TODAY)){l.push(TODAY);apSaveK();hpPop('+'+AP_PT.rv)}AP.sh=null;AP.mq=null;setTimeout(()=>cjAuto('surah','Ulang '+apName(x)),900);return R()}
    if(a==='mjw'){if(!apMjOk(x))return R();const[s1,a1]=x.split(':').map(Number);apMqStart('',s1,a1);return true}
    if(a==='mq'){apMqAct(x);return R()}
    if(a==='rec'){apRecStart(x);return true}
    if(a==='recstop'){if(AP.rec&&AP.rec.r&&AP.rec.r.state==='recording')AP.rec.r.stop();return true}
    if(a==='recsend'){apRecSend(x);return true}
    if(a==='recdel'){AP.rec=null;return R()}
    if(a==='kc'){const l=P.kc[x]=P.kc[x]||[];if(l.filter(t=>iso(new Date(t))===TODAY).length<3){l.push(Date.now());apSaveK();hpPop('+1!')}return R()}
    return R()}
  if(wkid())return R();
  /* ibu bapa */
  const A=apDW();if(!A){toast('Buka tab Kids sekali untuk mulakan Hero Points.');return R()}const D=hpDoc();
  if(a==='ps'){AP.ps[x]=+y;return R()}
  if(a==='ok'){const sur=AP_SUR.some(s=>s.k===x),s=AP.ps[x]||3,v=sur?AP_PT.s[s]:apChPts(x);A.ok[x]={s,t:Date.now(),w:hpWho()};
    D.log=D.log||[];D.log.push({id:newId(),t:Date.now(),w:hpWho(),v,n:'A+ · '+apName(x)+' '+'★'.repeat(s),k:'ap',ref:'ap:'+x});hpSaveD();hpPop('+'+v);return R()}
  if(a==='no'){A.no[x]=Date.now();hpSaveD();toast('Maliq boleh cuba lagi.');return R()}
  if(a==='pre'){if(A.ok[x]){if(AP.rm!==x){AP.rm=x;return R()}delete A.ok[x];D.log=(D.log||[]).filter(e=>e.ref!=='ap:'+x);AP.rm=null}else{A.ok[x]={s:3,t:Date.now(),w:hpWho(),pre:1};AP.rm=null}hpSaveD();return R()}
  if(a==='chon'){const c=A.ch.find(z=>z.id===x);if(c&&!c.del){c.on=c.on===0?1:0;hpSaveD()}return R()}
  if(a==='chdel'){if(AP.rm!==x){AP.rm=x;return R()}const c=A.ch.find(z=>z.id===x);if(c){c.del=1;c.on=0}AP.rm=null;hpSaveD();return R()}   /* 3 Dis 2026: diarkib, bukan dibuang, supaya mata yang dah dapat kekal */
  if(a==='tpl'){const t=AP_TPL[x];if(t)AP.f={n:x,k:t[0],i:t[1],t:t[2]||'10',p:AP.f?AP.f.p:'M'};return R()}
  if(a==='fk'){AP.f.k=x;return R()}
  if(a==='fp'){AP.f.p=x;return R()}
  if(a==='fsave'){const f=AP.f,n=(f.n||'').trim();if(!n){toast('Tulis nama cabaran dulu.');return R()}
    if(f.k!=='c'&&!String(f.i||'').trim()){toast('Tulis sekurang-kurangnya satu item.');return R()}
    A.ch.push({id:newId(),n,k:f.k,it:f.k==='c'?'':String(f.i).trim(),tgt:f.k==='c'?Math.max(1,Math.min(500,parseInt(f.t)||10)):0,p:f.p,on:1,by:hpWho()||'Mama',t:Date.now()});AP.f=null;hpSaveD();toast('Cabaran ditambah: '+n);return R()}
  if(a==='ql'){A.cfg.ql=+x;hpSaveD();return R()}
  if(a==='op'){let o=apCfg().ops;o=o.includes(x)?o.replace(x,''):o+x;if(!o){toast('Pilih sekurang-kurangnya satu.');return R()}A.cfg.ops=['+','-','x','/'].filter(c=>o.includes(c)).join('');hpSaveD();return R()}
  if(a==='wcap'){A.cfg.wcap=+x;hpSaveD();return R()}
  return R()}

/* pemasa game + papan kekunci */
setInterval(()=>{const g=AP.g,q=AP.q;
  if(g&&!g.end){const l=Math.max(0,60-Math.round((Date.now()-g.t0)/1000)),t=document.getElementById('apgt'),b=document.getElementById('apgb');if(t)t.textContent=l+'s';if(b)b.style.width=(l/60*100)+'%';if(!l&&g.pick==null){apGameEnd();render(true)}}
  if(q&&!q.end){const t=document.getElementById('apqt');if(t)t.textContent=apFmtS(Math.round((Date.now()-q.t0)/1000))}},250);
/* ---------- Markas Hero: grid 9 ikon subjek (5 Dis 2026, lakaran https://claude.ai/artifact/SLyMsoFYWAi89P4RZbGzK3, gaya C Sticker) ---------- */
/* 10 Dis 2026 (Mira): Misi Buku + Muqaddam = 2 kad besar di atas (apMisi, dipindah dari tab Points); grid dunia 8 ikon. 'misi-buku' kekal sebagai dunia (apWorld) tapi tiada dalam grid. */
/* gambar petak dunia (10 Dis 2026, Mira: Codex lukis, img/hq/t-<k>.webp); tiada gambar = ikon lama */
const apTh=k=>`<span class="apth"><img src="img/hq/t-${k}.webp" alt="" loading="lazy" onerror="this.parentNode.classList.add('no')"></span>`;
const AP_HQ=[['islam','Hero Ilmu Islam'],['sifir','Hero Sifir'],['matematik','Hero Matematik'],['bm','Hero BM'],['english','Hero English'],['sains','Hero Sains'],['jawi','Hero Jawi'],['bilik-trofi','Bilik Trofi']];
function apMisi(me){const T=apHQTasks('misi-buku',me),C=typeof cjD==='function'&&cjD();let mq='';
  if(C&&cjToday()<='2027-01-03'){const d=cjToday(),M=cjQr().m||{},n=cjMqDone(),tot=CJ_MQ.length,kh=cjMqKhatam(),L=kh?[]:cjMqToday(d),rd=L.filter(x=>M[x[0]]===d).length;
    mq=`<button class="apmw mq" data-ap="v|muq">${L.length-rd>0?`<span class="aphqd">${L.length-rd}</span>`:''}<span class="apmwi"><img src="img/hq/t-muqaddam.webp" alt="" onerror="this.onerror=null;this.src='img/cj/mengaji.webp'"></span><span class="apmwt"><small>MISI MUQADDAM</small><b>${kh?'Khatam! 🎉':L.length?rd+' / '+L.length+' surah hari ni':'Hari ni dah siap ✓'}</b><em>${n} / ${tot} surah · ${CJ_MQR.ic} ${esc(CJ_MQR.n)}</em><span class="aphqp"><i style="width:${(n/tot*100).toFixed(1)}%"></i></span></span></button>`}
  const bk=`<button class="apmw bk" data-ap="w|misi-buku">${T[0]-T[1]>0?`<span class="aphqd">${T[0]-T[1]}</span>`:''}<span class="apmwi"><img src="img/hq/t-buku.webp" alt="" onerror="this.onerror=null;this.src='img/hq/ik-misi-buku.webp'"></span><span class="apmwt"><small>MISI BUKU</small><b>${T[0]?T[1]+' / '+T[0]+' muka surat hari ni':'Tiada misi hari ni'}</b><em>${me&&typeof ukDue==='function'&&ukDue().length?'🔁 Ulang kaji '+ukDue().length+' soalan':'Buku latihan sekolah'}</em>${T[0]?`<span class="aphqp"><i style="width:${Math.round(T[1]/T[0]*100)}%"></i></span>`:''}</span></button>`;
  return`<div class="apmws">${bk}${mq}${typeof pzCard==='function'?pzCard(me):''}</div>`}
function apChTile(c){const d=apChDone(c);return`<button class="apworld" data-ap="ch|${c.id}" style="background:#E7DBF8">${AP_LIST}<b>${esc(c.n)}</b><small>${{h:'Hafalan',q:'Kuiz',c:'Kiraan'}[c.k]} · ${d.n}/${d.tot}${c.by?' · dari '+esc(c.by):''}</small>${apBar(d.n/Math.max(1,d.tot)*100,'#E8443A')}</button>`}
/* tugas hari ni setiap ikon: [jumlah, siap] */
function apHQTasks(k,me){const T=[0,0],add=d=>{T[0]++;if(d)T[1]++},t=TODAY;
  try{if(k==='english'||k==='bm'){const lg=k==='english'?'en':'ms';
      if(typeof ejLgOf==='function'&&ejLgOf(t)===lg)add(!!((ejD().d||{})[t]));
      if(typeof drLg==='function'&&drLg(t)===(k==='english'?'en':'bm'))add(!!((drDoc()[t]||{}).rec))}
    else if(k==='matematik')add(!!(apK().qz||{})[t]);
    else if(k==='sifir')apDue().filter(d=>d.kind==='f').forEach(d=>add(false));
    else if(k==='islam')apDue().filter(d=>d.kind==='s').forEach(d=>add(false));
    else if(k==='misi-buku'&&typeof bxPlan==='function'&&me)bxPlan().forEach(p=>add(bxDone(p)))}catch(_){}
  return T}
function apHQ(me,Sm){const hr=(FM('maliq')||{}).hero,img=hr&&hr.id?bUrl(hr):'img/hq/hero-s.webp';
  let nx=null;if(me)try{nx=apToday().find(m=>!m.done&&m.go)}catch(_){}
  return`<div class="aphq" data-ck="aphero"><div class="aphqh"><img class="aphqme" src="${esc(img)}" alt="Maliq Hero"><div class="apsp"><div class="aphqt">Markas Hero</div><small>${me?'Pilih misi kamu, Maliq!':'Dunia belajar Maliq'}</small><span class="aprank">Pangkat: ${esc(Sm.rank)}</span></div></div>
   ${nx?`<button class="aphqnow" data-ap="${esc(nx.go)}">⏰ <span>Sekarang: <b>${esc(nx.n)}</b></span></button>`:''}
   ${apMisi(me)}<div class="aphqg c4">${AP_HQ.map(([k,n])=>{const T=apHQTasks(k,me),left=T[0]-T[1],soon=k==='jawi';
     return`<button class="aphqa" data-ap="w|${k}">${left>0?`<span class="aphqd">${left}</span>`:''}<span class="aphqi"><img src="img/hq/ik-${k}.webp" alt="">${soon?'<span class="aphqs">akan datang</span>':''}</span><b>${esc(n)}</b>${T[0]?`<span class="aphqp"><i style="width:${Math.round(T[1]/T[0]*100)}%"></i></span>`:''}</button>`}).join('')}</div></div>`}
/* Kad Muqaddam dalam Hero Ilmu Islam (7 Dis 2026, Mira): data dan pembaca sama dengan kad Points (cuti.js); tekan = dashboard apMuq */
function apMqTile(){if(typeof cjD!=='function'||!cjD())return'';const d=cjToday(),M=cjQr().m||{},n=cjMqDone(),tot=CJ_MQ.length,kh=cjMqKhatam(),L=kh?[]:cjMqToday(d),nx=L.find(x=>M[x[0]]!==d),
  sub=kh?'Khatam! 🎉':nx?'Seterusnya: '+esc(nx[1]):L.length?'Hari ni dah siap ✓':'Tunggu Mama / Papa sahkan';
  return`<button class="apworld" data-ap="v|muq" style="background:#CDEFE6">${apTh('muqaddam')}${cjStk('mengaji','')}<b>Muqaddam</b><small>${n} / ${tot} surah<br>${sub}</small>${apBar(n/tot*100,'#E8443A')}</button>`}
/* Dashboard Muqaddam (7 Dis 2026, Mira): gaya sama Surah Hafalan. Hanya 3 surah hari ni dibuka dengan butang DAH BACA (rd|m); yang lain baca sahaja (rd|b),
   supaya ulang surah yang dah disahkan tak tukar tarikhnya dan kiraan tak turun */
function apMuq(){if(typeof cjD!=='function'||!cjD())return apBack('home');const d=cjToday(),me=apMe(),M=cjQr().m||{},n=cjMqDone(),tot=CJ_MQ.length,kh=cjMqKhatam(),L=kh?[]:cjMqToday(d),rd=L.filter(x=>M[x[0]]===d).length,nx=L.find(x=>M[x[0]]!==d),
  dl=Math.max(0,Math.round((cjT12(CJ_MQR.by)-cjT12(d))/864e5)),tag=(c,go,h)=>me&&go?`<button class="${c}" data-cj="${go}">${h}</button>`:`<div class="${c}">${h}</div>`;
  let h=apBack('home')+`<div class="hftop"><div class="hftt"><h2>Muqaddam</h2><b>${n} / ${tot} surah</b></div><span class="hfbar"><i style="width:${(n/tot*100).toFixed(1)}%"></i></span><p class="mqdl">${CJ_MQR.ic} ${kh?'Khatam! Hadiah: '+esc(CJ_MQR.n):d>CJ_MQR.by?'Sambung sampai khatam!':'Khatam sebelum 31 Disember = '+esc(CJ_MQR.n)+' · lagi '+dl+' hari'}</p></div>`;
  const dots=`<span class="hfdots" aria-hidden="true">${L.map(x=>`<i class="${M[x[0]]===d?'on':''}"></i>`).join('')}</span>`;
  if(kh){const q=+(cjQr().q||{}).s||2;h+=tag('hfnow','rd|q|'+q,`${blHero('cheer')}<span class="hfnt"><small>KHATAM MUQADDAM!</small><b>Al-Quran</b><em>${esc(cjSn(q)[0])}</em></span>${me?'<span class="hfgo">BUKA ›</span>':''}`)}
  else if(nx)h+=tag('hfnow','rd|m|'+nx[0]+'|'+d,`${blHero(rd?'cheer':'point')}<span class="hfnt"><small>${rd?'SAMBUNG BACA':'JOM BACA HARI NI'}</small><b>${esc(nx[1])}</b>${dots}<em>${rd} / ${L.length} surah hari ni</em></span>${me?`<span class="hfgo">${rd?'SAMBUNG':'MULA'} ›</span>`:''}`);
  else h+=tag('hfnow','',`${blHero('cheer')}<span class="hfnt"><small>HEBAT!</small><b>${L.length?'Hari ni dah siap ✓':'Semua dah dibaca'}</b>${dots}<em>${L.length?'Esok sambung lagi':'Tunggu Mama / Papa sahkan'}</em></span>`);
  return h+`<div class="hfgrid">${CJ_MQ.map((x,i)=>{const z=cjMqSt(x[0]),td=L.includes(x),r0=M[x[0]]===d,c=z==='ok'?'done':z==='wait'?'wait':td?'now':'lock';
    return tag('hfcard '+c,c==='now'?'rd|m|'+x[0]+'|'+d:'rd|b|'+x[0],`<span class="hfno">${z==='ok'||z==='wait'||(td&&r0)?'✓':i+1}</span><span class="hfct"><b>${esc(x[1])}</b><small>${x[2]} ayat · ${z==='ok'?'dah lulus':z==='wait'?'tunggu Mama / Papa sahkan':td?(r0?'dah baca hari ni':'baca hari ni'):'belum'}</small></span>`)}).join('')}</div>`}
function apWorld(k){const me=apMe(),Sm=apSum(),W=AP_HQ.concat([['misi-buku','Misi Buku']]).find(x=>x[0]===k);if(!W){AP.v='home';return apHome()}
  const head=`<button class="back apback" data-ap="v|home">‹ BACK</button><div class="aphqw"><img src="img/hq/ik-${k}.webp" alt=""><h2>${esc(W[1])}</h2></div>`,wrap=x=>head+`<div class="apworlds">${x}</div>`;
  const surah=()=>{const wait=AP_SUR.filter(s=>apSt(s.k)==='wait').length;return`<button class="apworld" data-ap="v|surah" style="background:#FFD23F">${apTh('surah')}${typeof cjStk==='function'?cjStk('surah',''):AP_BOOK}<b>Surah Hafalan</b><small>${Sm.sur} / ${AP_SUR.length} hafal${wait?' · '+wait+' tunggu uji':''}</small>${apBar(Sm.sur/AP_SUR.length*100,'#E8443A')}${wait?`<span class="apbdg">${wait} uji</span>`:''}</button>`};
  const sifir=`<button class="apworld" data-ap="v|sifir" style="background:#DCE8FF">${apTh('sifir')}<span class="apic">${apMon(7)}</span><b>Raksasa Sifir</b><small>${Sm.ko} / 12 kalah</small>${apBar(Sm.ko/12*100,'#E8443A')}</button>`;
  const quiz=`<button class="apworld" data-ap="v|quiz" style="background:#FFE0DA">${apTh('quiz')}${AP_BOLT}<b>Pop Quiz</b><small>${apMyQz()?'Hari ni '+apMyQz()[0]+'/20':'Belum main hari ni'}</small>${apBar(apMyQz()?apMyQz()[0]/20*100:0,'#E8443A')}</button>`;
  const eja=typeof ejTile==='function'?ejTile(me):'',dr=typeof drTiles==='function'?drTiles(me):'';
  const baca=me?`<button class="apworld" data-ap="baca|1" style="background:#FFD9E8">${apTh('baca')}<span class="apic dremo">📖</span><b>Hero Baca</b><small>Baca buku cerita kuat-kuat</small>${apBar(0,'#E8443A')}</button>`:'';
  const soon=t=>`<div class="card aphqsoon"><b>Akan datang</b><p class="note">${t}</p></div>`;
  const lgE=typeof ejLgOf==='function'&&ejLgOf(TODAY)===(k==='english'?'en':'ms'),lgD=typeof drLg==='function'&&drLg(TODAY)===(k==='english'?'en':'bm'),esok=(e,n)=>`<div class="apworld" style="background:#E9E4D2;opacity:.75"><span class="apic dremo">${e}</span><b>${n}</b><small>Esok dalam ${k==='english'?'English':'BM'}</small></div>`;
  if(k==='english'||k==='bm')return wrap((lgE?eja:esok(ktIc('eja'),'Eja Hero'))+(k==='bm'?ktTile(me):'')+baca+(lgD?dr:esok('📔','Diari Hero')+(me?`<button class="apworld drtile" data-dr="otak" style="background:#CFE9FF">${apTh('otak')}<span class="apic dremo">🧠</span><b>Misi Otak</b><small>Semak buku atau latihan</small>${apBar(0,'#E8443A')}</button>`:'')))+soon(k==='english'?'Latihan tatabahasa dan perkataan baru ikut tema.':'Tatabahasa (imbuhan, kata nama) dan bina ayat.');
  if(k==='sifir')return wrap(sifir);
  if(k==='matematik')return wrap(quiz+(me?`<button class="apworld drtile" data-dr="otak" style="background:#CFE9FF">${apTh('otak')}<span class="apic dremo">🧠</span><b>Misi Otak</b><small>Semak buku atau latihan</small>${apBar(0,'#E8443A')}</button>`:''))+soon('Wang, masa dan jam, ukuran, pecahan.');
  if(k==='islam'){const sn=(ic,n,t,k)=>`<div class="apworld apsn">${apTh(k)}${ic}<b>${n}</b><small>${t}</small><span class="apsnt">Akan datang</span></div>`,em=e=>`<span class="cjs" aria-hidden="true"><i>${e}</i></span>`;
    return head+`<div class="apworlds apisl">${surah()}${apMqTile()}${sn(em('🤲'),'Doa Harian','Doa makan, tidur, keluar rumah','doa')}${sn(em('🕌'),'Rukun Islam & Iman','5 Islam, 6 Iman','rukun')}${sn(em('💧'),'Wuduk','Cara ambil wuduk','wuduk')}${sn(cjStk('solat',''),'Solat','Gerakan dan bacaan solat','solat')}</div>`}
  if(k==='sains')return wrap(`<button class="apworld" data-ap="w|misi-buku" style="background:#DDF2D0">${apTh('sains')}<span class="apic dremo">📗</span><b>Buku Sains</b><small>Dibuat dalam Misi Buku</small>${apBar(0,'#E8443A')}</button>`+(me&&pzReady()?`<button class="apworld" data-pzo="1" style="background:#FFE0DA">${apTh('quiz')}${AP_BOLT}<b>Pop Quiz Sains</b><small>💪 Jadi Kuat</small>${apBar(0,'#E8443A')}</button>`:''))+soon('Kuiz gambar Sains. Buku Lembaran PBD Sains dibuat dalam Misi Buku.');
  if(k==='jawi')return head+soon('Kenal huruf Jawi, sambung huruf, eja Jawi.');
  if(k==='misi-buku')return head+(me?(typeof bxKid==='function'&&bxKid())||'<div class="card"><p class="note">Tiada misi buku hari ni.</p></div>':(typeof bxParent==='function'?'<div class="card">'+(bxParent()||'<p class="note">Tiada misi buku hari ni.</p>')+'</div>':''));
  /* bilik-trofi */
  const pct=Sm.nx?Sm.n/Sm.nx[0]*100:100,Q=apQStats(),B=apBadges(),C=apCerts();
  let h=head+`<div class="aphero"><div class="aprow">${AP_MASK}<div class="apsp"><span class="aprank">Pangkat: ${Sm.rank}</span><div class="apbig">A+ ACADEMY</div><small>${Sm.n} lulus${Sm.nx?' · '+(Sm.nx[0]-Sm.n)+' lagi jadi '+Sm.nx[1]:' · pangkat tertinggi!'}</small></div></div>${apBar(pct)}
   <div class="ap3"><div><b>${Sm.sur}/${AP_SUR.length}</b>surah</div><div><b>${Sm.ko}/12</b>raksasa</div><div><b>${Q.stk}${Q.stk?'🔥':''}</b>hari quiz</div></div></div>`;
  h+=`<div class="card"><div class="head"><h2>Lencana</h2><span class="tot">${B.filter(b=>b[2]).length} / ${B.length}</span></div><div class="apshelf">${B.map(b=>`<div class="apmedal ${b[2]?'':'off'}">${apMedal(b[1],b[2])}<span>${esc(b[0])}</span></div>`).join('')}</div></div>`;
  if(C.length)h+=`<div class="card"><h2>Sijil A+</h2>${C.map(c=>`<div class="apcert"><span class="apcl">SIJIL A+</span><p>Dengan ini diakui bahawa</p><b class="apcn">MALIQ</b><p>telah berjaya</p><b class="apct">${esc(c[0])}</b><span class="apcs">${c[1]?fmtD(iso(new Date(c[1]))):''} · Mama &amp; Papa</span></div>`).join('')}</div>`;
  return h}
document.addEventListener('keydown',e=>{if(AP.kq&&!AP.kq.end&&e.key==='Enter'&&e.target&&e.target.id==='apkin'){e.preventDefault();apClick(null,{ap:'kqok|1'});return}
  if(!AP.q||AP.q.end||!document.querySelector('.apqrun'))return;if(/^[0-9]$/.test(e.key))apKey(e.key);else if(e.key==='Backspace')apKey('del');else if(e.key==='Enter')apKey('ok');else return;e.preventDefault()});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='apkin'&&AP.kq)AP.kq.cur=e.target.value});

/* ---------- Ulang kaji sambung ayat (6 Dis 2026) ----------
   Teks dari data mushaf Journal Ibadah (miracikcit.github.io/journal-ibadah/data/mushaf/, KFGQPC, quran-ws/quran-text CC BY 4.0; asal sama, tiada salinan dalam repo).
   3 soalan dari surah yang sampai masa ulang kaji; Ulang = ayat lemah P.mj['s:a'] = {c, due}; Boleh 3 kali pada ayat lemah = buang.
   Siap = rv hari ni (+1, sama macam dulu). Misi Ayat lemah: +1 hanya bila BOLEH, maks 2 sehari (P.mjd).
   Tanpa internet: teks setiap surah disimpan dalam localStorage `homesyafiq:mq:<surah>` (kekal walau versi app naik; cache service worker hs-<V> dibuang
   setiap versi) dan surah dalam senarai dimuat awal bila tablet Maliq ada internet (apMqPre). Teks tetap tak dapat dimuat = cara lama:
   baca tanpa tengok, tekan ✓ DAH ULANG (rv|k|1). */
const AP_MQB='https://miracikcit.github.io/journal-ibadah/data/mushaf/';const apMqC={};
const apMqLS=n=>'homesyafiq:mq:'+n;
const apMqGood=A=>Array.isArray(A)&&A.length>0&&A.every(t=>typeof t==='string'&&t);
const apSuName=n=>{const s=AP_SUR.find(z=>z.su===n&&z.k!=='ak');return s?s.n:'Surah '+n};
function apMjDue(){const M=apK().mj||{};return Object.keys(M).filter(k=>apMjOk(k)&&M[k]&&typeof M[k].due==='string'&&M[k].due<=TODAY).sort((a,b)=>M[a].due<M[b].due?-1:1)}
function apMqLoad(n){n=+n;if(!(Number.isInteger(n)&&n>=1&&n<=114))return Promise.reject(0);if(apMqC[n])return Promise.resolve(apMqC[n]);
  try{const A=JSON.parse(localStorage.getItem(apMqLS(n))||'null');if(apMqGood(A))return Promise.resolve(apMqC[n]=A)}catch(_){}
  const ac=typeof AbortController==='function'?new AbortController():null,tm=setTimeout(()=>{if(ac)ac.abort()},8000);
  return fetch(AP_MQB+n+'.json',ac?{signal:ac.signal}:{}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{const A=j&&Array.isArray(j.a)?j.a.map(x=>x&&x[0]):null;if(!apMqGood(A))throw 0;
    try{localStorage.setItem(apMqLS(n),JSON.stringify(A))}catch(_){}return apMqC[n]=A}).finally(()=>clearTimeout(tm))}
/* muat awal (tablet Maliq sahaja, sekali satu sesi): surah dalam senarai + surah ayat lemah yang belum ada dalam simpanan */
let apMqPreT=0;
function apMqPre(){try{if(apMqPreT||!apMe()||navigator.onLine===false)return;apMqPreT=1;let bad=0;
    const L=[...new Set(AP_SUR.filter(s=>s.k!=='ak').map(s=>s.su).concat(Object.keys(apK().mj||{}).filter(apMjOk).map(k=>+k.split(':')[0])))];
    L.reduce((p,n)=>p.then(()=>apMqLoad(n)).catch(()=>{bad=1}),Promise.resolve()).then(()=>[56].concat(CJ_MQ.map(x=>x[0]),2).reduce((p,n)=>p.then(()=>QKanak.muat(n)).catch(()=>{bad=1}),Promise.resolve())).then(()=>{if(bad)setTimeout(()=>{apMqPreT=0},60000)})}catch(_){}}
window.addEventListener('online',()=>{apMqPreT=0;apMqPre()});
let apMqBusy=0;
function apMqStart(k,su,weak){const q0=AP.mq||null;if(apMqBusy||(q0&&q0.st!=='off'))return;apMqBusy=1;
  apMqLoad(su).then(A=>{if((AP.mq||null)!==q0)return;let qs;   /* weak = ayat jawapan; soalan = ayat sebelum dia */
    if(weak){if(!(weak>=2&&weak<=A.length)){const P=apKW();if(P.mj[su+':'+weak]){delete P.mj[su+':'+weak];apSaveK()}toast('Ayat ni tak dijumpai.');render(true);return}qs=[weak-2]}   /* kunci mustahil (bukan dari kuiz): buang supaya misi tak tersangkut */
    else qs=A.map((_,i)=>i).filter(i=>i<A.length-1).sort(()=>Math.random()-.5).slice(0,3);
    if(!qs.length){if(k)AP.mq={k,su,st:'off',t:Date.now()};render(true);return}
    AP.mq={k,su,A,qs,i:0,st:'q',hint:0,res:[],t:Date.now(),w:weak?su+':'+weak:''};AP.sh=null;window.scrollTo(0,0);render(true)},
  ()=>{if((AP.mq||null)!==q0)return;
    if(q0){toast('Masih tak dapat muat ayat.');return}
    if(!k){toast('Tak dapat muat ayat. Cuba lagi bila ada internet.');return}
    AP.mq={k,su,st:'off',t:Date.now()};AP.sh=null;window.scrollTo(0,0);render(true)}).finally(()=>{apMqBusy=0})}
/* st: 'q' soalan → 'a' jawapan ditunjuk → 'q' soalan seterusnya / 'end'; 'off' = teks tak dapat dimuat. Setiap butang hanya sah dalam keadaannya + jeda 350 ms (tekan dua kali laju). */
function apMqAct(x){const q=AP.mq;if(!q)return;const now=Date.now();
  if(x==='quit'){AP.mq=null;return}
  if(now-(q.t||0)<350)return;
  if(x==='retry'){if(q.st==='off'){q.t=now;apMqStart(q.k,q.su)}return}
  if(x==='hint'){if(q.st==='q'){q.hint=1;q.t=now}return}
  if(x==='ans'){if(q.st==='q'){q.st='a';q.t=now}return}
  if((x==='ok'||x==='ulang')&&q.st==='a'){q.t=now;const P=apKW(),ay=q.qs[q.i]+2,key=q.su+':'+ay,o=P.mj[key];
    if(x==='ulang')P.mj[key]={c:0,due:apAddD(TODAY,1)};else if(o&&typeof o==='object'){o.c=(+o.c||0)+1;if(o.c>=3)delete P.mj[key];else o.due=apAddD(TODAY,[1,3,7][o.c])}
    q.res.push(x);apSaveK();if(x==='ok')hpPop(['POW!','BAM!','ZAP!'][q.i%3]);
    if(q.i+1<q.qs.length){q.i++;q.st='q';q.hint=0}
    else{q.st='end';setTimeout(()=>cjAuto('surah','Ulang '+apSuName(q.su)),1500);
      if(q.w&&x==='ok'){const m=Array.isArray(P.mjd[TODAY])?P.mjd[TODAY]:(P.mjd[TODAY]=[]);if(m.length<2&&!m.includes(q.w)){m.push(q.w);apSaveK();setTimeout(()=>hpPop('+'+AP_PT.rv),700)}}   /* +1 hanya bila BOLEH */
      if(q.k){const l=P.rv[q.k]=P.rv[q.k]||[];if(!l.includes(TODAY)){l.push(TODAY);apSaveK();setTimeout(()=>hpPop('+'+AP_PT.rv),700)}}}}}
function apMq(){const q=AP.mq,n=apSuName(q.su);
  if(q.st==='off')return`<button class="back apback" data-ap="mq|quit">‹ Keluar</button><div class="card apmq"><div class="aprow"><div class="apsp"><h2 style="margin:0">Ulang kaji ${esc(n)}</h2><small class="apmut">Tiada internet</small></div></div>
    <div class="apnote" style="text-align:center">Ayat tak dapat dimuat sekarang. Baca ${esc(n)} sekali tanpa tengok, kemudian tekan ✓.</div>
    <button class="apbtn" data-ap="rv|${esc(q.k)}|1">✓ DAH ULANG</button><button class="apbtn w" data-ap="mq|retry">↻ CUBA LAGI</button></div>`;
  const i=q.qs[q.i];
  const top=`<button class="back apback" data-ap="mq|quit">‹ Keluar</button><div class="card apmq"><div class="aprow"><div class="apsp"><h2 style="margin:0">${q.k?'Ulang kaji '+esc(n):'Ayat lemah'}</h2><small class="apmut">${q.st==='end'?'Siap!':'Soalan '+(q.i+1)+' / '+q.qs.length}</small></div></div>`;
  if(q.st==='end'){const ok=q.res.filter(r=>r==='ok').length;
    return top+`<div class="apmqend"><b>${ok===q.res.length?'HEBAT, HERO!':'BAGUS, TERUS BERLATIH!'}</b><span>${ok} / ${q.res.length} boleh</span>${q.res.length-ok?`<small class="apmut">${q.res.length-ok} ayat masuk misi Ayat lemah esok.</small>`:''}</div><button class="apbtn" data-ap="mq|quit">SIAP</button></div>`}
  const nx=q.A[i+1]||'';
  return top+`<div class="apnote" style="text-align:center">Sambung ayat ni, Hero!</div>
    <div class="apmqa">${esc(q.A[i])} <span class="apmqn">${QKanak.nom(i+1)}</span></div>
    ${q.st==='a'?`<div class="apmqa apmqans">${esc(nx)} <span class="apmqn">${QKanak.nom(i+2)}</span></div><div class="apmqb"><button class="apbtn" style="background:#2E9E5B" data-ap="mq|ok">✓ BOLEH!</button><button class="apbtn w" data-ap="mq|ulang">↻ ULANG</button></div>`
      :`${q.hint?`<div class="apmqh">${esc(nx.split(' ')[0])} …</div>`:`<button class="apbtn w" data-ap="mq|hint">💡 PETUNJUK</button>`}<button class="apbtn" data-ap="mq|ans">TENGOK JAWAPAN</button>`}
    <p class="apmut" style="text-align:center">Teks: Mushaf Madinah KFGQPC</p></div>`}
