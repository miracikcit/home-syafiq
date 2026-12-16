/* hb.js (3 Dis 2026): HERO BACA, Maliq sahaja. Lakaran lulus https://claude.ai/artifact/Bjapdx1YQf3t7cJSRfb2uG; enjin bacaan dari baca-test.html v4 (Ujian 1–3 di iPad Maliq).
 * Keputusan Mira: butang Baca sendiri di menu bawah tablet (bukan dalam A+); buku BM dan English; salah sebut = suara tegur sampai 3 cubaan, lepas tu
 * "latih nanti" dan cerita SAMBUNG; markah (% betul kali pertama), kelancaran (patah seminit), kena baiki, rak buku, Hero Points.
 * Mata (3 Dis, ikut lakaran): habis buku +5, markah 90+ +3, betulkan semua perkataan merah +2, baca 5 hari seminggu +5, latih semula perkataan semalam +2.
 * Buku mesti 8 muka surat ke atas untuk mata; buku sama: kali ke-2 separuh, lepas tu tiada. Mata KONGSI had A+ seminggu (cfg.wcap) melalui apEvents().
 * Teks buku: kamera iPad + Tesseract.js 5.1.1 (msa + eng) dalam browser, 0 token. Mikrofon: Web Speech, hanya dalam SAFARI di iPad.
 * 3 soalan kefahaman: Mac mini cuti_push.py k:'baca' (Haiku, token rendah, dikira dalam had Cikgu Hero cj.ailim).
 * Data (Code.gs tak berubah): well/p-maliq-hb, tablet tulis, ibu bapa baca (dan boleh buang rekod):
 *   bk:{id:{id,n,lg,t,t2,pp,cov,np,nw,ok,un,sec,bad:{w:{r,n,why,st}},tx,done}}  pp = muka surat setiap gambar; cov = gambar kulit kecil (data URL)
 *   s:[{id,b,d,t,np,nw,ok,sec}] sesi · fx:{bukuId:t} semua merah dibetulkan · lt:{w:{w:{r,lg,n,d}},done:{tarikh:t}} latih semula · q:{bukuId:{id,ok,n,t}} soalan
 * Uji tanpa mikrofon / kamera: localhost + ?hbsim=1 (taip apa yang "didengar", teks contoh ganti kamera).
 */
const HBK='maliq',HB_PT={book:5,hi:3,fix:2,days:5,lt:2},HB_MIN=8;
const HB_BDG=[[5,'Pembaca Hero','📗'],[10,'Pembaca Super','📘'],[25,'Legenda Buku','🏆']];
const HB_SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const HB_TXT={ms:{n:'Sang Kancil (contoh)',t:'Sang Kancil berjalan di tepi sungai. Dia ternampak buah rambutan yang ranum di seberang. Tetapi sungai itu penuh dengan buaya yang lapar.'},
  en:{n:'The Little Boat (sample)',t:'The little boat sailed across the quiet lake. A bright yellow bird landed on the mast. Together they watched the sun go down.'}};
const HB_SAY={ms:{miss:'Tertinggal. Baca dari sini. ',rmiss:'Ada perkataan tertinggal',rbad:'Salah sebut',t1:'Cuba lagi. ',t2:'Perlahan sikit. ',t3:'Ikut saya. ',ok:'Betul!',no:'Tak apa. ',later:' Kita latih nanti.',turn:'Bagus! Selak muka surat.',end:'Tahniah! Habis baca.',say:'Sebut: '},
  en:{miss:'You missed a word. Read from here. ',rmiss:'You missed a word',rbad:'Not quite right',t1:'Try again. ',t2:'Slowly. ',t3:'Listen. ',ok:'Correct!',no:"It's okay. ",later:" We'll practise later.",turn:'Well done! Turn the page.',end:'Well done! You finished.',say:'Say: '}};
const HB_BLOCK='Mikrofon disekat. Guna Safari; dalam Settings iPad benarkan Microphone untuk Safari dan hidupkan Dictation (General › Keyboard). Kemudian tekan SAMBUNG.';
const HB={v:null,id:'',sim:/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&/[?&]hbsim=1/.test(location.search),ses:null,camFor:'page',cam:null,at:0,A:null,busy:0,
  worker:null,title:'',lg:'ms',pp:1,cov:'',just:0,drill:null,quiz:null,set:0,del:'',nextAfter:'',tm:0,wl:null};
const HR={E:[],base:0,mode:'idle',rec:null,onRes:null,onEnd:null,lastT:'',seg0:0,active:0,idle:0,fix:null,blocked:false,ac:null,voices:[],lang:'ms'};

/* ---------- data ---------- */
const hbD=()=>WL()['p-'+HBK+'-hb']||{};
function hbW(){const P=wdoc('p-'+HBK+'-hb',{});['bk','fx','q'].forEach(k=>P[k]=P[k]||{});P.s=P.s||[];P.lt=P.lt||{};P.lt.w=P.lt.w||{};P.lt.done=P.lt.done||{};return P}
const hbSave=()=>wsave('p-'+HBK+'-hb');
const hbMe=()=>wkid()&&wme()===HBK;
const hbToday=()=>iso(new Date());
const hbKey=n=>String(n||'').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const hbBooks=()=>Object.values(hbD().bk||{}).filter(b=>b&&b.id);
const hbDone=()=>hbBooks().filter(b=>b.done).sort((a,b)=>b.done-a.done);
const hbOpen=()=>hbBooks().filter(b=>!b.done&&(b.np||b.nw)).sort((a,b)=>(b.t2||b.t)-(a.t2||a.t))[0]||null;
const hbBook=()=>hbW().bk[HB.id]||null;
const hbPages=b=>(+b.np||0)*(+b.pp||1);
const hbMark=b=>b&&b.nw?Math.round((+b.ok||0)/b.nw*100):0;
const hbWpm=b=>b&&b.sec>0?Math.round(b.nw/(b.sec/60)):0;
const hbStars=m=>'⭐'.repeat(m>=90?3:m>=75?2:1);
function hbRep(b){const k=hbKey(b.n);return hbDone().filter(x=>x.id!==b.id&&hbKey(x.n)===k&&x.done<b.done).length}
const hbF=b=>{const r=hbRep(b);return r===0?1:r===1?.5:0};
const hbPt=(v,f)=>f>=1?v:f>0?Math.round(v*f):0;
function hbBookPts(b){if(!b||!b.done||hbPages(b)<HB_MIN)return 0;const f=hbF(b);return hbPt(HB_PT.book,f)+(hbMark(b)>=90?hbPt(HB_PT.hi,f):0)+((hbD().fx||{})[b.id]?hbPt(HB_PT.fix,f):0)}
function hbCfg(){try{return Object.assign({vp:{},spd:.65,cam:'environment'},JSON.parse(localStorage.getItem('hs:hb')||'{}'))}catch(_){return{vp:{},spd:.65,cam:'environment'}}}
function hbCfgSet(k,v){const c=hbCfg();if(k==='vp')c.vp=Object.assign({},c.vp,v);else c[k]=v;try{localStorage.setItem('hs:hb',JSON.stringify(c))}catch(_){}}

/* ---------- mata (dibaca apEvents → hpModel, had A+ seminggu) ---------- */
function hbEvents(){const P=hbD(),ev=[];
  hbDone().forEach(b=>{if(hbPages(b)<HB_MIN)return;const f=hbF(b);if(!f)return;const nm=b.n||'buku';
    ev.push({id:'hbb'+b.id,t:b.done,v:hbPt(HB_PT.book,f),n:'Baca: habis '+nm+(f<1?' (ulang)':'')});
    if(hbMark(b)>=90)ev.push({id:'hbh'+b.id,t:b.done+1,v:hbPt(HB_PT.hi,f),n:'Baca: markah '+hbMark(b)+' · '+nm});
    const x=(P.fx||{})[b.id];if(x)ev.push({id:'hbf'+b.id,t:x,v:hbPt(HB_PT.fix,f),n:'Baca: betulkan semua perkataan · '+nm})});
  const wk={},addD=(d,t)=>{const w=hpWkKey(t),o=wk[w]=wk[w]||{};o[d]=o[d]?Math.min(o[d],t):t};(P.s||[]).forEach(s=>{if(s&&s.np)addD(s.d,s.t)});Object.keys(P.dd||{}).forEach(d=>addD(d,P.dd[d]));
  Object.keys(wk).forEach(w=>{const ts=Object.values(wk[w]).sort((a,b)=>a-b);if(ts.length>=5)ev.push({id:'hbd'+w,t:ts[4],v:HB_PT.days,n:'Baca 5 hari minggu ni'})});
  const L=(P.lt||{}).done||{};Object.keys(L).forEach(d=>ev.push({id:'hbl'+d,t:L[d],v:HB_PT.lt,n:'Baca: latih semula perkataan semalam'}));
  return ev}
function hbWkPts(){const M=typeof hpModel==='function'?hpModel():null;if(!M)return hbEvents().filter(e=>hpWkKey(e.t)===hpWkKey(Date.now())).reduce((s,e)=>s+e.v,0);
  return M.ev.filter(e=>e.k==='ap'&&/^hb/.test(e.id)&&hpWkKey(e.t)===M.cw).reduce((s,e)=>s+e.v,0)}
function hbStreak(){const ds=new Set((hbD().s||[]).filter(s=>s&&s.np).map(s=>s.d).concat(Object.keys(hbD().dd||{}))),d=new Date();if(!ds.has(iso(d)))d.setDate(d.getDate()-1);let n=0;while(ds.has(iso(d))){n++;d.setDate(d.getDate()-1)}return n}
function hbLtList(){const W=(hbD().lt||{}).w||{},t=hbToday();return Object.keys(W).filter(w=>W[w]&&W[w].d<t).sort((a,b)=>(W[b].n||0)-(W[a].n||0)).slice(0,5).map(w=>({w,r:W[w].r||w,lg:W[w].lg||'ms'}))}
const hbLtDone=()=>!!(((hbD().lt||{}).done||{})[hbToday()]);

/* ---------- padanan teks (enjin v4) ---------- */
const hrN=w=>String(w).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const hrWs=t=>String(t||'').split(/\s+/).map(hrN).filter(Boolean);
function hrLev(a,b){const m=a.length,n=b.length;let p=Array.from({length:n+1},(_,i)=>i);
  for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function hrSim(a,b){if(a===b)return true;const L=Math.max(a.length,b.length);if(L<7)return false;return hrLev(a,b)<=(L>=12?2:1)}
function hrNear(a,b){if(hrSim(a,b))return true;if(a[0]!==b[0])return false;return hrLev(a,b)<=(Math.max(a.length,b.length)>=7?2:1)}
function hrPkey(w){w=w.replace(/ph/g,'f').replace(/ck|q|c(?=[aou])/g,'k').replace(/c/g,'s').replace(/z/g,'s').replace(/x/g,'ks').replace(/(.)e?d$/,'$1d').replace(/e$/,'');
  return(w[0]||'')+w.slice(1).replace(/[aeiouyhw]/g,'').replace(/(.)\1+/g,'$1')}
function hrPhon(t,h){if(t.length<4||!h)return false;if(HR.mode==='cr'&&hrLev(t,h)>Math.ceil(t.length/2))return false;   /* buku maya: lebih ketat ("banana" pernah diterima untuk "blew", 16 Dis) */
  const a=hrPkey(t),b=hrPkey(h);return a[0]===b[0]&&hrLev(a,b)<=1}
const hrHit=(T,n)=>T.some(x=>hrSim(x,n))||T.some((x,k)=>T[k+1]&&hrSim(x+T[k+1],n))||(T.length>0&&hrSim(T.join(''),n));
const hrOkWord=(T,A,n)=>hrHit(T,n)||hrHit(A,n)||T.some(x=>hrNear(x,n)||hrPhon(n,x))||A.some(x=>hrPhon(n,x));
const hrBare=raw=>String(raw).replace(/[.,!?;:"“”‘’'()\[\]]/g,'').trim();
function hrSet(t){HR.E=[];String(t||'').trim().split(/\s+/).forEach(raw=>{const n=hrN(raw);if(n)HR.E.push({raw,n,st:'',tries:0,why:''});else if(HR.E.length)HR.E[HR.E.length-1].raw+=' '+raw});
  HR.base=0;HR.active=0;HR.mode='idle';HR.fix=null}
/* apa yang didengar (T) mulai HR.base: {ptr,bad,why,heard,un}. Antara base dan ptr = betul; un = tak pasti (dikira betul). */
function hrAlign(T,fin){const E=HR.E,un=[];let i=HR.base,j=0;const bad=(why,heard)=>({ptr:i,bad:i,why,heard:heard||'',un});
  while(i<E.length&&j<T.length){
    if(hrSim(E[i].n,T[j])){i++;j++;continue}
    if(T[j+1]&&hrSim(E[i].n,T[j]+T[j+1])){i++;j+=2;continue}
    if(E[i+1]&&hrSim(E[i].n+E[i+1].n,T[j])){i+=2;j++;continue}
    if(j===0){if(hrNear(E[i].n,T[0])){un.push(i);i++;j++;continue}
      if(E[i+1]&&hrSim(E[i+1].n,T[0])){un.push(i);i+=2;j++;continue}
      if(E[i+3]&&T[1]&&hrSim(E[i+2].n,T[0])&&hrSim(E[i+3].n,T[1])){un.push(i,i+1);i+=3;j++;continue}}
    if(hrPhon(E[i].n,T[j])){un.push(i);i++;j++;continue}
    if(E[i].n.length<=3&&E[i+1]&&T[j+1]&&hrSim(E[i+1].n,T[j+1])){un.push(i);i++;j++;continue}
    const conf=j<T.length-1||fin;
    if(E[i+1]&&hrSim(E[i+1].n,T[j])){if(E[i].n.length<=2){un.push(i);i+=2;j++;continue}if(conf)return bad('tinggal');break}
    let k=0;for(let d=2;d<=8&&!k;d++)if(E[i+d+1]&&T[j+1]&&hrSim(E[i+d].n,T[j])&&hrSim(E[i+d+1].n,T[j+1]))k=d;
    if(k)return bad('tinggal');
    if(T[j+1]&&hrSim(E[i].n,T[j+1])){j++;continue}
    if(conf)return bad('salah',T[j]);
    break}
  return{ptr:i,bad:-1,why:'',heard:'',un}}
/* suku kata BM (paparan dan sebutan perlahan) */
function hrSyl(w){const u=[];let s=String(w).toLowerCase().replace(/[^a-z]/g,'');
  for(let k=0;k<s.length;){const d=s.substr(k,2);
    if(/^(ng|ny|sy|kh|gh)$/.test(d)){u.push({c:1,s:d});k+=2}
    else if(/^(ai|au|oi)$/.test(d)&&k+2===s.length){u.push({c:0,s:d});k+=2}
    else{u.push({c:!/[aeiou]/.test(s[k])?1:0,s:s[k]});k++}}
  const out=[];let cur='';
  for(let k=0;k<u.length;k++){cur+=u[k].s;if(u[k].c)continue;let r=k+1,cons=0;while(r<u.length&&u[r].c){cons++;r++}
    if(r>=u.length){for(let q=k+1;q<r;q++)cur+=u[q].s;k=r;break}
    if(cons>=2){cur+=u[k+1].s;k++}
    out.push(cur);cur=''}
  if(cur)out.push(cur);return out.length?out:[w]}

/* ---------- suara cikgu (iPad bercakap) ---------- */
const HR_NOV=/^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Fred|Junior|Kathy|Ralph)\b/;
const HR_OKV=['Moira','Tessa','Samantha'];   /* pilihan Mira 3 Dis: suara English hanya tiga ni */
function hrVlist(lang){let all=[];try{all=speechSynthesis.getVoices()||[]}catch(_){}if(all.length)HR.voices=all;else all=HR.voices;
  const L=v=>(v.lang||'').replace('_','-').toLowerCase();
  if(lang==='ms')return all.filter(v=>L(v).startsWith('ms'));
  const en=all.filter(v=>L(v).startsWith('en')&&!HR_NOV.test(v.name)),ok=en.filter(v=>HR_OKV.includes(v.name.split(' ')[0]));
  return ok.sort((a,b)=>HR_OKV.indexOf(a.name.split(' ')[0])-HR_OKV.indexOf(b.name.split(' ')[0]))}   /* tiada tiga ni = suara asal tablet (en-GB) */
function hrVoice(lang){const l=hrVlist(lang),id=(hbCfg().vp||{})[lang];return l.find(v=>v.voiceURI===id)||l[0]||null}
function hrSay(text,cb,rate,lang){let done=false;const spd=+hbCfg().spd||.65,fin=()=>{if(done)return;done=true;clearTimeout(to);cb&&cb()};
  const to=setTimeout(fin,HB.sim?60:2500+String(text).length*170/((rate||.85)*spd));
  if(HB.sim)return;
  try{const lg=lang||HR.lang,u=new SpeechSynthesisUtterance(text),v=hrVoice(lg);if(v){u.voice=v;u.lang=v.lang.replace('_','-')}else u.lang=lg==='ms'?'ms-MY':'en-GB';
    u.rate=Math.max(.3,(rate||.85)*spd);u.onend=fin;u.onerror=fin;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(_){fin()}}
/* senyap + batalkan baris suara yang sedang jalan (supaya Dengar lagi / Langkau tak bertindih dengan baris lama) */
function hrHush(){HR.sq=(HR.sq||0)+1;try{speechSynthesis.cancel()}catch(_){}}
function hrSayQ(list,cb,lang){let k=0;const me=HR.sq=(HR.sq||0)+1;const go=()=>{if(HR.sq!==me)return;if(k>=list.length)return cb&&cb();const[t,r,gap]=list[k++];hrSay(t,()=>setTimeout(go,HB.sim?0:(gap||0)/(+hbCfg().spd||.65)),r,lang)};go()}
function hrBeep(){try{const C=HR.ac||(HR.ac=new(window.AudioContext||window.webkitAudioContext)());if(C.state==='suspended')C.resume();
  const o=C.createOscillator(),g=C.createGain(),t=C.currentTime;o.type='square';o.frequency.setValueAtTime(330,t);o.frequency.setValueAtTime(220,t+.16);
  g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.42);o.connect(g);g.connect(C.destination);o.start(t);o.stop(t+.45)}catch(_){}}
/* dalam tekanan butang: buka kunci suara + bunyi (iPad) */
function hrUnlock(){try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(_){}try{HR.ac=HR.ac||new(window.AudioContext||window.webkitAudioContext)();HR.ac.resume()}catch(_){}}

/* ---------- mikrofon (iPad mendengar) ---------- */
function hrRecStop(){const r=HR.rec;HR.rec=null;HR.onRes=HR.onEnd=null;HR.lid=(HR.lid||0)+1;if(r&&r!==true){r.onresult=r.onend=r.onerror=null;try{r.abort()}catch(_){}}}
function hrRecStart(onRes,onEnd,lang){hrRecStop();HR.onRes=onRes;HR.onEnd=onEnd;if(HB.sim){HR.rec=true;return}
  if(!HB_SR){setTimeout(()=>{if(HR.onEnd===onEnd)onEnd()},300);return}
  const r=new HB_SR();r.lang=(lang||HR.lang)==='en'?'en-GB':'ms-MY';r.continuous=true;r.interimResults=true;r.maxAlternatives=3;
  r.onresult=e=>{let t='',alt='',all=true;for(let i=0;i<e.results.length;i++){const R=e.results[i];t+=' '+R[0].transcript;for(let k=1;k<R.length;k++)alt+=' '+R[k].transcript;if(!R.isFinal)all=false}if(HR.rec===r)onRes(t,all,alt)};
  r.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){HR.blocked=true;if(HR.rec===r&&HR.mode==='read')hrPause(HB_BLOCK)}};
  r.onend=()=>{if(HR.rec===r){HR.rec=null;onEnd()}};
  HR.rec=r;try{r.start()}catch(_){HR.rec=null;setTimeout(()=>{if(HR.onEnd===onEnd)onEnd()},400)}}
const hbEl=id=>document.getElementById(id);
const hbHeard=t=>{const x=String(t||'').trim()?'iPad dengar: '+String(t).trim():'';['hbheard','hbheard2'].forEach(i=>{const e=hbEl(i);if(e)e.textContent=x})};
const hbSt=t=>{const e=hbEl('hbst');if(e)e.textContent=t};
const hbCue=t=>{const e=hbEl('hbcue');if(e){e.hidden=!t;e.textContent=t||''}};
function hrTick(){if(HR.seg0){HR.active+=Date.now()-HR.seg0;HR.seg0=0}}

/* ---------- membaca satu muka surat ---------- */
function hrPaint(ptr){const el=hbEl('hbread');if(!el)return;el.innerHTML=HR.E.map((w,i)=>{let c=w.st;if(!c&&i>=HR.base&&i<ptr)c='ok';if(!c&&i===ptr&&HR.mode==='read')c='now';
  return'<span class="w '+(c||'')+'">'+esc(w.raw)+'</span>'}).join(' ');
  const n=el.querySelector('.now');if(n&&n.scrollIntoView)try{n.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(_){}}
function hrRead(){HR.mode='read';HR.lastT='';HR.seg0=Date.now();hbSt('Sedang dengar… baca kuat-kuat.');hbCue('🎤 BACA SEKARANG!');hrPaint(HR.base);hbFixShow(false);hbCtl();
  hrRecStart((t,fin)=>{HR.idle=0;HR.lastT=t;hbHeard(t);hrStep(hrWs(t),fin,false)},
    ()=>{if(HR.mode!=='read')return;hrTick();hrStep(hrWs(HR.lastT),true,true);if(HR.mode!=='read')return;
      if(HR.blocked)return hrPause(HB_BLOCK);if(++HR.idle>5)return hrPause('Tak dengar apa-apa. Tekan SAMBUNG bila dah sedia.');hrRead()})}
function hrMark(a,to){for(let x=HR.base;x<to;x++){const w=HR.E[x];if(!w.st)w.st=a.un.includes(x)?'unsure':'ok'}}
function hrStep(T,fin,commit){const a=hrAlign(T,fin);
  if(a.bad>=0){hrMark(a,a.bad);HR.base=a.bad;return hrGoFix(a.bad,a.why)}
  if(a.ptr>=HR.E.length){hrMark(a,a.ptr);HR.base=a.ptr;return hbPageDone()}
  if(commit){hrMark(a,a.ptr);HR.base=a.ptr}
  hrPaint(a.ptr)}
function hrPause(msg){hrTick();hrRecStop();if(HR.fix){HR.E[HR.fix.i].st='';HR.fix=null}hbFixShow(false);HR.mode='pause';hbCue('');hrPaint(-1);hbSt(msg);hbCtl()}
function hrStopAll(){hrTick();hrRecStop();hrHush();if(HR.fix){HR.E[HR.fix.i].st='';HR.fix=null}if(HR.mode!=='done')HR.mode='idle'}

/* ---------- betulkan: pop out BERHENTI, suara sebut frasa, anak ulang, sampai 3 cubaan ---------- */
function hrPhrase(i){const E=HR.E,endS=x=>/[.!?]["')\]]*$/.test(E[x].raw);let s=i,e=i;
  while(e-i<2&&e+1<E.length&&!endS(e))e++;while(e-s<2&&s>0&&!endS(s-1))s--;return{s,e}}
const hrPhText=f=>HR.E.slice(f.p.s,f.p.e+1).map(x=>hrBare(x.raw)).join(' ');
function hbFixShow(on){const e=hbEl('hbfix');if(e)e.hidden=!on}
function hbFixState(t,wait){const e=hbEl('hbfixs');if(e){e.textContent=t;e.className='hbovs'+(wait?' wait':'')}}
function hbTries(n,state,pre){[1,2,3].forEach(k=>{const e=hbEl((pre||'hbtr')+k);if(!e)return;e.className='try'+(k<n?' x':k===n?(state==='v'?' v':state==='x'?' x':' on'):'');e.textContent=k<n||(k===n&&state==='x')?'✕':k===n&&state==='v'?'✓':k})}
function hrGoFix(i,why){hrTick();hrRecStop();hbCue('');HR.mode='fix';const w=HR.E[i],L=HB_SAY[HR.lang];w.st='bad';w.why=why;const f=HR.fix={i,n:0,why,p:hrPhrase(i)};hrPaint(-1);hrBeep();
  const set=(id,v,html)=>{const e=hbEl(id);if(e)e[html?'innerHTML':'textContent']=v};
  set('hbfixr',why==='tinggal'?L.rmiss:L.rbad);
  set('hbfixw',HR.E.slice(f.p.s,f.p.e+1).map((x,k)=>f.p.s+k===i?'<mark>'+esc(hrBare(x.raw))+'</mark>':esc(hrBare(x.raw))).join(' '),1);
  const sy=HR.lang==='ms'?hrSyl(w.n):[];set('hbfixy',sy.length>1?sy.join(' · '):'');hbTries(0,'');hbFixState('✋',true);set('hbheard2','');hbFixShow(true);
  setTimeout(()=>{if(HR.fix===f)hrTryFix()},HB.sim?0:500)}
function hrTryFix(){const f=HR.fix;if(HR.mode!=='fix'||!f)return;const L=HB_SAY[HR.lang];f.n++;hbTries(f.n,'');hbFixState('👂 DENGAR DULU…',true);
  const intro=f.n===1?(f.why==='tinggal'?L.miss:L.t1):f.n===2?L.t2:L.t3;
  hrSpeakFix(f,intro,()=>{if(HR.mode==='fix'&&HR.fix===f)hrListenFix()})}
/* frasa disebut berkoma (jeda tapi kekal satu ayat), kemudian perkataan sasaran perlahan, 2 kali mulai cubaan 2 */
function hrSpeakFix(f,intro,cb){const w=HR.E[f.i],ws=hrPhText(f).split(' '),slow=f.n>=2,tgt=hrBare(w.raw),q=[[intro,.85,400]];
  q.push([ws.join(slow?', , ':', ')+'.',slow?.55:.7,700]);
  if(HR.lang==='en'||ws.length===1){q.push([tgt+'.',.5,600]);if(slow)q.push([tgt+'.',.45,300])}else q.push([ws.join(', , ')+'.',.5,300]);
  hrSayQ(q,cb)}
/* id = giliran dengar ni; Dengar lagi / Langkau / tutup panel (hrRecStop) batalkan pemasa giliran lama (3 Dis 2026) */
function hrListenFix(){const f=HR.fix,w=HR.E[f.i];let done=false,last='',id=-1;hbFixState('🎤 SEKARANG SEBUT!');
  const end=ok=>{if(done||HR.lid!==id)return;done=true;clearTimeout(to);hrRecStop();if(HR.mode!=='fix'||HR.fix!==f)return;ok?hrFixOk():hrFixNo(last)};
  const to=setTimeout(()=>end(false),HB.sim?600000:12000);
  hrRecStart((t,fin,alt)=>{last=t;hbHeard(t);const T=hrWs(t),A=hrWs(alt||'');if(hrOkWord(T,A,w.n))end(true);else if(fin&&T.length)end(false)},()=>end(false));id=HR.lid}
function hrFixOk(){const f=HR.fix,w=HR.E[f.i];w.st='fixed';w.tries=f.n;hbTries(f.n,'v');hbFixState('✓ BETUL!');hrSay(HB_SAY[HR.lang].ok,hrResume,.85)}
function hrFixNo(){const f=HR.fix,w=HR.E[f.i];hbTries(f.n,'x');if(f.n<3)return hrTryFix();
  w.st='later';w.tries=3;hbFixState('Kita latih nanti. Sambung cerita.',true);
  hrSayQ([[HB_SAY[HR.lang].no,.85,300],[hrPhText(f).split(' ').join(', ')+'.',.6,300],[HB_SAY[HR.lang].later,.85,0]],hrResume)}
function hrResume(){const f=HR.fix;if(HR.mode!=='fix'||!f)return;HR.base=f.i+1;HR.fix=null;hbFixShow(false);if(HR.base>=HR.E.length)hbPageDone();else hrRead()}

/* ---------- buku: simpan muka surat, sesi, habis ---------- */
function hbLtAdd(P,w,lg){const L=P.lt.w,x=L[w.n]||{n:0};x.n=(x.n||0)+1;x.r=hrBare(w.raw).toLowerCase();x.lg=lg;x.d=hbToday();L[w.n]=x;
  const ks=Object.keys(L);if(ks.length>60)ks.sort((a,b)=>(L[a].d<L[b].d?-1:1)).slice(0,ks.length-60).forEach(k=>delete L[k])}
function hbPageCommit(full){const P=hbW(),b=P.bk[HB.id];if(!b||!HR.E.length)return;const E=HR.E.slice(0,HR.base);hrTick();
  const un=E.filter(w=>w.st==='unsure').length,ok=E.filter(w=>w.st==='ok').length+un,sec=Math.round(HR.active/1000),pg=full||E.length>=HR.E.length*.6?1:0;
  b.nw=(b.nw||0)+E.length;b.ok=(b.ok||0)+ok;b.un=(b.un||0)+un;b.sec=(b.sec||0)+sec;b.np=(b.np||0)+pg;b.t2=Date.now();b.bad=b.bad||{};
  E.filter(w=>w.st==='fixed'||w.st==='later').forEach(w=>{const x=b.bad[w.n]||{n:0};x.n++;x.r=hrBare(w.raw);x.why=w.why;x.st=w.st==='later'||x.st==='later'?'later':'fixed';b.bad[w.n]=x;hbLtAdd(P,w,b.lg)});
  if(!HR.saved){b.tx=((b.tx||'')+' '+HR.E.map(w=>w.raw).join(' ')).trim().slice(-4000);HR.saved=1}
  const s=HB.ses;if(s){s.np+=pg;s.nw+=E.length;s.ok+=ok;s.sec+=sec}
  HR.active=0;HR.E=HR.E.slice(HR.base);HR.base=0;hbSave();if(pg&&s&&Date.now()-s.t>=9e5)cjAuto('surah','Baca kuat: '+b.n)}
function hbSesEnd(){const s=HB.ses;HB.ses=null;if(!s||!(s.np||s.nw))return;const P=hbW();P.s.push(s);P.s=P.s.slice(-300);if(s.np){P.dd=P.dd||{};if(!P.dd[s.d]||P.dd[s.d]>s.t)P.dd[s.d]=s.t}hbSave()}
function hbPageDone(){hrTick();hrRecStop();hbCue('');HR.mode='done';hbFixShow(false);hbPageCommit(true);hrSay(HB_SAY[HR.lang].turn,null,.85);HB.just=1;hbGo('cam','page')}
function hbFinish(){const P=hbW(),b=P.bk[HB.id];if(!b)return;b.done=Date.now();hbSesEnd();hbSave();cjAuto('surah','Habis baca: '+b.n);hrSay(HB_SAY[b.lg].end,null,.85);hbGo('done')}

/* ---------- kamera + baca teks muka surat (Tesseract, 0 token) ---------- */
async function hbCamOn(){hbCamOff();const ct=HB.ct,v=hbEl('hbvid');if(!v)return;HB.A={prev:null,moved:0,still:0,t0:Date.now(),last:HB.A&&HB.A.last};
  if(HB.sim){hbCamSt('Mod simulasi: tekan AMBIL untuk guna teks contoh.');hbShootOn(true);return}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){hbCamSt('Kamera tiada dalam tablet ni.');return}
  let st=null;try{st=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:hbCfg().cam||'environment'},width:{ideal:1920},height:{ideal:1440}},audio:false})}
  catch(e){if(HB.ct===ct)hbCamSt('Kamera tak dapat dibuka ('+((e&&e.name)||'ralat')+'). Minta Mama benarkan kamera untuk Safari.');return}
  if(HB.ct!==ct||HB.v!=='cam'||!hbEl('hbvid')){try{st.getTracks().forEach(t=>t.stop())}catch(_){}return}   /* panel ditutup / kamera ditukar semasa menunggu */
  HB.cam=st;
  const vv=hbEl('hbvid');vv.srcObject=HB.cam;try{await vv.play()}catch(_){}if(HB.ct!==ct)return;hbShootOn(true);
  hbCamSt(HB.camFor==='cover'?'Halakan kamera pada KULIT buku, kemudian tekan AMBIL.':HB.just?'Selak muka surat. Kamera ambil gambar sendiri bila buku tak bergerak.':'Letak muka surat pertama bawah kamera. Tahan kejap…');
  clearInterval(HB.at);if(HB.camFor==='page')HB.at=setInterval(hbAutoTick,350)}
function hbCamOff(){HB.ct=(HB.ct||0)+1;clearInterval(HB.at);HB.at=0;if(HB.cam){try{HB.cam.getTracks().forEach(t=>t.stop())}catch(_){}HB.cam=null}}
const hbCamSt=t=>{const e=hbEl('hbcamst');if(e)e.textContent=t};
const hbShootOn=on=>{const e=hbEl('hbshoot');if(e)e.disabled=!on};
function hbSig(v){const c=document.createElement('canvas');c.width=40;c.height=30;const x=c.getContext('2d');x.drawImage(v,0,0,40,30);const d=x.getImageData(0,0,40,30).data,o=new Uint8Array(1200);
  for(let i=0;i<1200;i++)o[i]=(d[i*4]+d[i*4+1]+d[i*4+2])/3;return o}
const hbDiff=(a,b)=>{if(!a||!b)return 255;let s=0;for(let i=0;i<a.length;i++)s+=Math.abs(a[i]-b[i]);return s/a.length};
/* gambar diambil sendiri: lepas buku bergerak (selak), tunggu 1.3 s tak bergerak; muka surat pertama = 2 s tak bergerak */
function hbAutoTick(){const v=hbEl('hbvid'),A=HB.A;if(!v||!v.videoWidth||HB.busy||!A)return;const cur=hbSig(v),d=hbDiff(cur,A.prev);A.prev=cur;const now=Date.now();
  if(d>14){A.moved=1;A.still=0;hbCamSt('Selak… lepas tu tahan kejap.');return}
  if(!A.still)A.still=now;
  const need=HB.just?(A.moved?1300:Infinity):2000;
  if(now-A.still>=need&&now-A.t0>1500){if(A.last&&hbDiff(cur,A.last)<9){A.moved=0;A.still=0;hbCamSt('Masih muka surat sama. Selak muka surat.');return}hbShoot()}}
async function hbShoot(){if(HB.busy)return;const v=hbEl('hbvid'),id0=HB.id,cf=HB.camFor,ct0=HB.ct,gone=()=>!hbEl('hbv')||HB.v!=='cam'||HB.id!==id0||HB.camFor!==cf||HB.ct!==ct0;HB.busy=1;hbShootOn(false);clearInterval(HB.at);
  try{let c=null;if(!HB.sim){if(!v||!v.videoWidth){HB.busy=0;hbShootOn(true);return}const k=Math.min(1,2200/Math.max(v.videoWidth,v.videoHeight));c=document.createElement('canvas');
      c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k);c.getContext('2d').drawImage(v,0,0,c.width,c.height);if(HB.A)HB.A.last=hbSig(v)}
    if(HB.camFor==='cover'){if(c){const t=document.createElement('canvas'),s=Math.min(96/c.width,128/c.height);t.width=Math.round(c.width*s);t.height=Math.round(c.height*s);t.getContext('2d').drawImage(c,0,0,t.width,t.height);HB.cov=t.toDataURL('image/jpeg',.6)}
      const r=HB.sim?{t:HB_TXT[HB.lg].t,title:HB_TXT[HB.lg].n}:await hbOcr(c,1);if(gone()){HB.busy=0;return}HB.title=HB.title||r.title||'';HB.lg=hbGuessLg(r.t)||HB.lg;HB.busy=0;hbCamOff();return hbGo('meta')}
    const r=HB.sim?{t:HB_TXT[(hbBook()||{}).lg||'ms'].t}:await hbOcr(c);HB.busy=0;if(gone())return;
    if(hrWs(r.t).length<3){hbCamSt('Tak nampak tulisan. Dekatkan buku, pastikan terang dan tak senget.');hbShootOn(true);if(HB.camFor==='page'&&!HB.sim){HB.A.moved=1;HB.A.still=0;HB.at=setInterval(hbAutoTick,350)}return}
    hbCamOff();hrSet(r.t);HR.saved=0;HR.lang=(hbBook()||{}).lg||'ms';hbGo('read')}
  catch(e){HB.busy=0;hbCamSt('Gagal membaca teks: '+((e&&e.message)||'ralat')+'. Cuba AMBIL sekali lagi.');hbShootOn(true)}}
function hbLib(){return window.Tesseract?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.1.1/tesseract.min.js';s.onload=ok;s.onerror=()=>no(new Error('tak dapat muat turun pembaca teks'));document.head.appendChild(s)})}
async function hbOcr(c,cover){hbCamSt('Menyediakan pembaca teks (kali pertama perlu internet, lebih kurang 4 MB)…');await hbLib();
  if(!HB.worker)HB.worker=await Tesseract.createWorker(['msa','eng'],1,{logger:m=>{if(m.status==='recognizing text')hbCamSt('Membaca muka surat… '+Math.round(m.progress*100)+'%')}});
  hbCamSt('Membaca muka surat…');const r=await HB.worker.recognize(c),d=r.data||{},L=(d.lines||[]).filter(l=>{const s=String(l.text||'').trim(),n=(s.match(/\p{L}/gu)||[]).length;return(l.confidence==null||l.confidence>=45)&&n>=2&&n/Math.max(1,s.replace(/\s/g,'').length)>=.6});
  const clean=s=>String(s||'').replace(/-\n/g,'').replace(/[|©®™•_~^*<>{}\[\]\\]/g,' ').replace(/\s+/g,' ').split(' ').filter(w=>/\p{L}/u.test(w)).join(' ').trim();
  const t=clean(L.length?L.map(l=>l.text).join('\n'):d.text);let title='';
  if(cover&&L.length){const h=l=>l.bbox?l.bbox.y1-l.bbox.y0:0,big=L.slice().sort((a,b)=>h(b)-h(a)).slice(0,2).sort((a,b)=>(a.bbox?a.bbox.y0:0)-(b.bbox?b.bbox.y0:0));title=clean(big.map(l=>l.text).join(' ')).slice(0,60)}
  return{t,title}}
function hbGuessLg(t){const w=hrWs(t);if(w.length<3)return'';const bm=w.filter(x=>/^(dan|yang|di|itu|ini|ke|dengan|untuk|tidak|ada|sang|dia|mereka|kami|saya|kita|sangat|pada|akan|lalu|tetapi|telah|sudah)$/.test(x)).length,
  en=w.filter(x=>/^(the|and|a|to|of|is|was|he|she|it|in|on|they|we|you|little|his|her|with|said|went|for|that)$/.test(x)).length;return en>bm?'en':'ms'}

/* ---------- panel penuh skrin (gaya Misi Otak) ---------- */
function hbGo(v,camFor){HB.v=v;if(camFor)HB.camFor=camFor;hbDraw();if(v==='cam')hbCamOn();if(v==='read')hrPaint(-1)}
function hbOpenP(v){if(!hbMe()&&!HB.sim){toast('Hero Baca dibuat di tablet Maliq.');return}
  let el=hbEl('hbv');
  if(!el){el=document.createElement('div');el.id='hbv';el.className='blv hbv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.appendChild(el);
    el.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(b&&b.dataset.hb&&!b.disabled)hbAct(b.dataset.hb)});
    el.addEventListener('input',e=>{e.stopPropagation();if(e.target.id==='hbtitle')HB.title=e.target.value.slice(0,60)});
    el.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.target.id==='hbsim'){const t=e.target.value;e.target.value='';const r=HR.onRes,n=HR.onEnd;if(r)r(t,true,'');if(HR.onEnd===n&&n){HR.rec=null;n()}}})}
  try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>HB.wl=l).catch(()=>{})}catch(_){}
  hbGo(v)}
function hbClose(){hrStopAll();hbCamOff();clearInterval(HB.tm);
  const P=hbD(),b=(P.bk||{})[HB.id];
  if(b&&!b.done&&(HR.base>0||HR.mode==='pause')&&HR.E.length)hbPageCommit(false);
  hbSesEnd();const W=hbW(),bb=W.bk[HB.id];
  if(bb&&!bb.done&&!bb.np&&!bb.nw)delete W.bk[HB.id];
  if(bb&&bb.done&&bb.tx&&(W.q[bb.id]||HB.v==='done'))delete bb.tx;
  hbSave();try{HB.wl&&HB.wl.release()}catch(_){}HB.wl=null;
  const el=hbEl('hbv');if(el)el.remove();HB.v=null;HB.drill=null;HB.quiz=null;HR.E=[];HR.mode='idle';render(true)}
function hbCtl(){const e=hbEl('hbctl');if(!e)return;const m=HR.mode;
  e.innerHTML=m==='ready'?`<button class="hbgo" data-hb="start">🎤 MULA BACA</button>`:m==='pause'?`<button class="hbgo" data-hb="start">▶ SAMBUNG</button><button class="hbgo w" data-hb="stoppage">Simpan muka surat ni</button>`:
    m==='read'?`<button class="hbgo w" data-hb="stoppage">■ BERHENTI</button>`:''}
function hbDraw(){const el=hbEl('hbv');if(!el)return;const v=HB.v,b=hbBook();let t='HERO BACA',h='';
  if(v==='cam'){const cov=HB.camFor==='cover';t=cov?'KULIT BUKU':b&&HB.just?'MUKA SURAT '+(hbPages(b)+1):'MUKA SURAT 1';
    h=(HB.just&&b&&b.np?`<p class="hbok">✓ Muka surat ${hbPages(b)} siap! ${esc(blLine?blLine('win'):'')}</p>`:'')+
      `<div class="hbcam"><video id="hbvid" playsinline muted autoplay></video>${HB.sim?'<div class="hbsimcam">📖 kamera (simulasi)</div>':''}</div><p class="hbst" id="hbcamst">Membuka kamera…</p>
      <button class="hbgo" id="hbshoot" data-hb="shoot" disabled>📸 AMBIL ${cov?'KULIT':'MUKA SURAT'}</button>
      <div class="hbrow2">${cov?'<button class="hbgo w" data-hb="skipcover">Langkau kulit</button>':(b&&(b.np||b.nw)?`<button class="hbgo y" data-hb="finish">🏁 HABIS BUKU</button><button class="hbgo w" data-hb="close">Simpan, sambung nanti</button>`:'')}
      <button class="hbgo w sm" data-hb="flip">🔄 Tukar kamera</button></div>`}
  else if(v==='meta'){t='BUKU BARU';
    h=blSays('talk',`<b>Apa tajuk buku ni?</b> Semak tajuk dan bahasa, lepas tu tekan MULA.`)+
      `<div class="hbmeta">${hbImg(HB.cov)?`<img class="hbcovp" src="${hbImg(HB.cov)}" alt="Kulit buku">`:'<div class="hbcovp none">📘</div>'}<div class="hbmf"><label class="hblab" for="hbtitle">Tajuk buku</label>
       <input id="hbtitle" class="hbin" maxlength="60" autocomplete="off" value="${esc(HB.title)}" placeholder="Taip tajuk buku"></div></div>
      <p class="hblab">Bahasa buku</p><div class="hbseg">${[['ms','Bahasa Melayu'],['en','English']].map(x=>`<button data-hb="lg|${x[0]}" aria-pressed="${HB.lg===x[0]}">${x[1]}</button>`).join('')}</div>
      <p class="hblab">Satu gambar kamera nampak</p><div class="hbseg">${[[1,'1 muka surat'],[2,'2 muka surat (buku terbuka)']].map(x=>`<button data-hb="pp|${x[0]}" aria-pressed="${HB.pp===x[0]}">${x[1]}</button>`).join('')}</div>
      <button class="hbgo" data-hb="metago">MULA ›</button>`}
  else if(v==='read'){t=(b?esc(b.n).toUpperCase().slice(0,26)+' · ':'')+'MS '+(b?hbPages(b)+1:1);if(HR.mode==='idle')HR.mode='ready';
    h=`<div class="hbcue" id="hbcue" hidden></div><div class="hbread" id="hbread" aria-live="off"></div><p class="hbst" id="hbst">${HR.mode==='ready'?'Teks dah sedia. Tekan MULA BACA dan baca kuat-kuat.':''}</p>
      <p class="hbheard" id="hbheard"></p>${HB.sim?'<input id="hbsim" class="hbin" autocomplete="off" placeholder="Simulasi: taip apa yang didengar, Enter">':''}
      <div class="hbrow2" id="hbctl"></div><button class="hblink" data-hb="nextpage">Muka surat seterusnya ›</button>
      <div class="hbov" id="hbfix" hidden role="alertdialog" aria-labelledby="hbfixt"><div class="hbovin"><div class="hbovt" id="hbfixt">✋ BERHENTI!</div><div class="hbovr" id="hbfixr"></div>
       <div class="hbsay" id="hbfixw"></div><div class="hbsyl" id="hbfixy"></div><div class="hbtries"><div class="try" id="hbtr1">1</div><div class="try" id="hbtr2">2</div><div class="try" id="hbtr3">3</div></div>
       <div class="hbovs" id="hbfixs"></div><p class="hbheard" id="hbheard2"></p>
       <div class="hbrow2"><button class="hbgo y sm" data-hb="fixagain">🔁 Dengar lagi</button><button class="hbgo w sm" data-hb="fixskip">Langkau perkataan ni</button></div></div></div>`}
  else if(v==='done')h=hbDoneV(b);
  else if(v==='drill'){t='LATIH PERKATAAN';h=hbDrillV()}
  else if(v==='quiz'){t='SOALAN CERITA';h=hbQuizV()}
  else if(v==='nomic'){h=blSays('think','<b>Mikrofon tak jalan di sini.</b>')+hbNoMic()}
  el.innerHTML=`<div class="blin"><div class="blbar"><b>${t}</b><button class="blx" data-hb="close" aria-label="Tutup">✕</button></div>${h}</div>`;
  if(v==='read'){hrPaint(-1);hbCtl();const s=hbEl('hbsim');if(s)setTimeout(()=>s.focus(),40)}}

/* ---------- lepas habis buku ---------- */
function hbPattern(ws,lg){const P=lg==='en'?[['th','perkataan bermula "th"',1],['ing','perkataan berakhir "-ing"',0],['ed','perkataan berakhir "-ed"',0],['tion','perkataan berakhir "-tion"',0]]:
  [['ter','berimbuhan "ter-"',1],['meny','berimbuhan "meny-"',1],['meng','berimbuhan "meng-"',1],['mem','berimbuhan "mem-"',1],['men','berimbuhan "men-"',1],['ber','berimbuhan "ber-"',1],['kan','berakhir "-kan"',0],['nya','berakhir "-nya"',0]];
  const hit=P.map(p=>[p,ws.filter(w=>p[2]?w.startsWith(p[0])&&w.length>p[0].length+2:w.endsWith(p[0])&&w.length>p[0].length+2).length]).filter(x=>x[1]>=2).sort((a,b)=>b[1]-a[1])[0];
  return hit?'Corak: perkataan '+hit[0][1]+' paling kerap salah.':''}
function hbDoneV(b){if(!b)return'';const mk=hbMark(b),pts=hbBookPts(b),bad=Object.keys(b.bad||{}).sort((x,y)=>b.bad[y].n-b.bad[x].n),fx=(hbD().fx||{})[b.id],q=(hbD().q||{})[b.id],pg=hbPages(b),f=hbF(b);
  const good=[...new Set((b.tx||'').split(/\s+/).map(hrBare).filter(w=>w.length>=6&&!b.bad[hrN(w)]).map(w=>w.toLowerCase()))].sort((x,y)=>y.length-x.length).slice(0,5);
  return`<div class="hbstars">${hbStars(mk)}</div><p class="hbbt">${esc(b.n)}</p>
   <div class="hbstat"><div><b>${mk}</b><small>Markah bacaan</small></div><div><b>${hbWpm(b)}</b><small>Patah seminit</small></div><div><b>+${pts}</b><small>Hero Points</small></div></div>
   ${pg<HB_MIN?`<p class="hbnote">Buku ni ${pg} muka surat. Mata hanya untuk buku ${HB_MIN} muka surat ke atas, tapi buku tetap masuk rak.</p>`:f<1?`<p class="hbnote">Buku ni pernah dibaca, jadi mata ${f?'separuh':'tiada'} kali ni.</p>`:''}
   <div class="hbbox2"><h3>Kena baiki</h3>${bad.length?`<div class="hbchips">${bad.slice(0,10).map(w=>`<span class="hbchip">${esc(b.bad[w].r||w)} · ${b.bad[w].n} kali</span>`).join('')}</div><p class="hbnote">${esc(hbPattern(bad,b.lg))}</p>`:'<p class="hbnote">Tiada! Semua betul kali pertama. 🎉</p>'}
   ${good.length?`<h3>Dah pandai</h3><div class="hbchips">${good.map(w=>`<span class="hbchip g">${esc(w)}</span>`).join('')}</div>`:''}</div>
   ${bad.length&&!fx?`<button class="hbgo y" data-hb="drill|book">LATIH ${Math.min(hbRed(b).length,8)} PERKATAAN NI SEKARANG <small>${hbRed(b).length>8?hbRed(b).length+' lagi · ':''}+${hbPt(HB_PT.fix,f)} bila semua betul</small></button>`:fx?'<p class="hbok">✓ Semua perkataan merah dah dibetulkan.</p>':''}
   ${q&&q.ok!=null?`<p class="hbok">✓ Soalan cerita: ${q.ok} / ${q.n||3} betul</p>`:b.tx&&hrWs(b.tx).length>=40?`<button class="hbgo b" data-hb="quiz">3 SOALAN CERITA ${blTok('lo')}</button>`:''}
   <button class="hbgo w" data-hb="close">SIAP</button>`}

/* ---------- latih perkataan (lepas baca, dan latih semula esok) ---------- */
const hbRed=b=>Object.keys(b.bad||{}).filter(w=>!b.bad[w].dx).sort((x,y)=>b.bad[y].n-b.bad[x].n);   /* perkataan merah yang belum dibetulkan dalam latihan */
function hbDrillStart(src){const b=hbBook();let list=[];
  if(src==='book'&&b)list=hbRed(b).slice(0,8).map(w=>({w,r:b.bad[w].r||w,lg:b.lg}));else list=hbLtList();
  if(!list.length){toast('Tiada perkataan untuk dilatih.');return}
  HB.drill={src,list,i:0,n:0,res:[],end:0};hbGo('drill');setTimeout(hbDrillTry,HB.sim?0:600)}
function hbDrillV(){const D=HB.drill;if(!D)return'';
  if(D.end){const ok=D.res.filter(Boolean).length,all=ok===D.list.length,b=hbBook();
    const left=D.src==='book'&&b?hbRed(b).length:0;
    return blSays(all?'cheer':'point',all&&left?`<b>${esc(blLine('win'))}</b> Semua betul! Ada ${left} perkataan merah lagi dalam buku ni.`:all?`<b>${esc(blLine('win'))}</b> Semua betul! +${D.src==='lt'?HB_PT.lt:hbPt(HB_PT.fix,b?hbF(b):1)} Hero Points.`:`<b>${ok} daripada ${D.list.length} betul.</b> Yang lain kita latih lagi esok.`)+
     `<div class="hbchips">${D.list.map((x,i)=>`<span class="hbchip ${D.res[i]?'g':''}">${D.res[i]?'✓':'✕'} ${esc(x.r)}</span>`).join('')}</div>`+
     (D.src==='lt'&&HB.nextAfter==='new'?`<button class="hbgo" data-hb="ltnext">TERUSKAN: BACA BUKU BARU ›</button>`:'')+(D.src==='book'?`<button class="hbgo w" data-hb="back">‹ Balik ke keputusan</button>`:`<button class="hbgo w" data-hb="close">SIAP</button>`)}
  const x=D.list[D.i],sy=x.lg==='ms'?hrSyl(hrN(x.r)):[];
  return`<p class="hbnote">Perkataan ${D.i+1} daripada ${D.list.length}</p><div class="hbsay big">${esc(x.r)}</div><div class="hbsyl">${sy.length>1?esc(sy.join(' · ')):''}</div>
   <div class="hbtries"><div class="try" id="hbdt1">1</div><div class="try" id="hbdt2">2</div><div class="try" id="hbdt3">3</div></div>
   <div class="hbovs wait" id="hbfixs">👂 DENGAR DULU…</div><p class="hbheard" id="hbheard"></p>${HB.sim?'<input id="hbsim" class="hbin" autocomplete="off" placeholder="Simulasi: taip apa yang didengar, Enter">':''}
   <div class="hbrow2"><button class="hbgo y sm" data-hb="dagain">🔁 Dengar lagi</button><button class="hbgo w sm" data-hb="dskip">Langkau</button></div>`}
function hbDrillTry(){const D=HB.drill;if(!D||D.end||HB.v!=='drill')return;const x=D.list[D.i],L=HB_SAY[x.lg]||HB_SAY.ms,sy=x.lg==='ms'?hrSyl(hrN(x.r)):[];D.n++;const n0=D.n;hbTries(D.n,'','hbdt');hbFixState('👂 DENGAR DULU…',true);
  const q=[[D.n===1?L.say:D.n===2?L.t2:L.t3,.85,300]];if(sy.length>1)q.push([sy.join(', , ')+'.',.5,400]);q.push([x.r+'.',.55,300]);if(D.n>1)q.push([x.r+'.',.45,200]);
  hrSayQ(q,()=>{if(HB.drill!==D||HB.v!=='drill'||D.n!==n0)return;let done=false,id=-1;hbFixState('🎤 SEKARANG SEBUT!');const s=hbEl('hbsim');if(s)s.focus();
    const end=ok=>{if(done||HR.lid!==id)return;done=true;clearTimeout(to);hrRecStop();if(HB.drill!==D)return;hbDrillRes(ok)};const to=setTimeout(()=>end(false),HB.sim?600000:9000);
    hrRecStart((t,fin,alt)=>{hbHeard(t);const T=hrWs(t),A=hrWs(alt||'');if(hrOkWord(T,A,hrN(x.r)))end(true);else if(fin&&T.length)end(false)},()=>end(false),x.lg);id=HR.lid},x.lg)}
function hbDrillRes(ok){const D=HB.drill,x=D.list[D.i],L=HB_SAY[x.lg]||HB_SAY.ms;
  if(ok){hbTries(D.n,'v','hbdt');hbFixState('✓ BETUL!');D.res[D.i]=true;return hrSay(L.ok,hbDrillNext,.85,x.lg)}
  hbTries(D.n,'x','hbdt');if(D.n<3)return hbDrillTry();D.res[D.i]=false;hbFixState('Kita latih lagi esok.',true);hrSay(L.no+x.r+'.',hbDrillNext,.6,x.lg)}
function hbDrillNext(){const D=HB.drill;if(!D||HB.v!=='drill')return;D.i++;D.n=0;if(D.i<D.list.length){hbDraw();return setTimeout(hbDrillTry,HB.sim?0:400)}
  D.end=1;const P=hbW(),all=D.res.length===D.list.length&&D.res.every(Boolean);
  if(D.src==='lt'){D.list.forEach((x,i)=>{if(D.res[i])delete P.lt.w[x.w]});if(all&&!P.lt.done[hbToday()])P.lt.done[hbToday()]=Date.now()}
  else{const b=P.bk[HB.id];if(b){D.list.forEach((x,i)=>{if(D.res[i]&&b.bad[x.w])b.bad[x.w].dx=1});if(!hbRed(b).length&&!P.fx[HB.id])P.fx[HB.id]=Date.now()}}
  hbSave();hbDraw()}

/* ---------- 3 soalan kefahaman (Mac mini, Haiku) ---------- */
function hbQuizAsk(){const b=hbBook();if(!b)return;if(typeof blQW!=='function'||blAiToday()>=blAiLim()){toast('Cikgu Hero dah penat hari ni. Esok ya!');return}
  const tx=b.tx||'',t2=tx.length>1800?tx.slice(0,900)+' … '+tx.slice(-900):tx,id=newId(),Q=blQW();Q.q.push({id,t:Date.now(),k:'baca',lg:b.lg,n:b.n,tx:t2});Q.q=Q.q.slice(-80);wsave('p-maliq-aiq');
  const P=hbW();P.q[b.id]={id,t:Date.now()};hbSave();HB.quiz={id,b:b.id,i:0,ans:[],t0:Date.now(),pick:-1};hbGo('quiz');hbQuizPoll()}
function hbQuizPoll(){clearInterval(HB.tm);HB.tm=setInterval(()=>{const Q=HB.quiz;if(!Q||HB.v!=='quiz'){clearInterval(HB.tm);return}
  if(blA()[Q.id]){clearInterval(HB.tm);hbDraw();hbQuizSpeak();return}if(!Q.late&&Date.now()-Q.t0>120000){Q.late=1;hbDraw()}try{HS.pullNow&&HS.pullNow()}catch(_){}},3000)}
const hbQs=()=>{const a=HB.quiz&&blA()[HB.quiz.id];return a&&Array.isArray(a.qs)?a.qs.filter(q=>q&&q.q&&Array.isArray(q.o)&&q.o.length>=2):null};
function hbQuizSpeak(){const qs=hbQs(),Q=HB.quiz,b=hbBook();if(!qs||!Q||!qs[Q.i])return;const q=qs[Q.i];hrSay(q.q+' '+q.o.map((o,i)=>'ABC'[i]+', '+o).join('. ')+'.',null,.8,b?b.lg:'ms')}
function hbQuizV(){const Q=HB.quiz;if(!Q)return'';const qs=hbQs(),a=blA()[Q.id];
  if(!a)return`<div class="blthink">${blHero('think','big')}<span class="bldots"><i></i><i></i><i></i></span><b>Cikgu Hero sedang baca cerita kau…</b><p class="hbnote">${Q.late?'Lambat sikit. Mac mini mungkin sibuk.':'Biasanya 10 hingga 40 saat.'}</p></div>${Q.late?'<button class="hbgo w" data-hb="back">‹ Balik</button>':''}`;
  if(!qs||!qs.length)return blSays('think','<b>Maaf, Cikgu Hero tak dapat buat soalan untuk buku ni.</b>')+`<button class="hbgo w" data-hb="back">‹ Balik</button>`;
  if(Q.i>=qs.length){const ok=Q.ans.filter((x,i)=>x===+qs[i].a).length;return blSays(ok===qs.length?'cheer':'talk',`<b>${ok} daripada ${qs.length} betul!</b> ${ok===qs.length?'Kau faham cerita ni betul-betul.':'Bagus, cuba ingat cerita tu sekali lagi.'}`)+`<button class="hbgo w" data-hb="back">‹ Balik ke keputusan</button>`}
  const q=qs[Q.i],p=Q.pick;
  return`<p class="hbnote">Soalan ${Q.i+1} daripada ${qs.length}</p><p class="blqq">${esc(q.q)}</p><div class="blopts">${q.o.slice(0,3).map((o,i)=>`<button class="blopt big ${p<0?'':i===+q.a?'hbright':i===p?'hbwrong':''}" data-hb="qa|${i}" ${p>=0?'disabled':''}>${'ABC'[i]}. ${esc(o)}</button>`).join('')}</div>
   <button class="hblink" data-hb="qsay">🔊 Dengar soalan</button>`}
function hbQuizPick(i){const Q=HB.quiz,qs=hbQs();if(!Q||!qs||Q.pick>=0)return;const q=qs[Q.i],ok=i===+q.a,b=hbBook(),L=HB_SAY[b?b.lg:'ms'];Q.pick=i;Q.ans[Q.i]=i;hbDraw();
  hrSay(ok?L.ok:(L.no+'ABC'[+q.a]+'. '+q.o[+q.a]),()=>setTimeout(()=>{if(HB.quiz!==Q)return;Q.i++;Q.pick=-1;
    if(Q.i>=qs.length){const P=hbW(),r=P.q[Q.b]||(P.q[Q.b]={id:Q.id,t:Date.now()});r.ok=Q.ans.filter((x,k)=>x===+qs[k].a).length;r.n=qs.length;hbSave()}
    hbDraw();if(Q.i<qs.length)hbQuizSpeak()},HB.sim?0:500),.85,b?b.lg:'ms')}

/* ---------- tindakan dalam panel ---------- */
function hbAct(k){const[a,x]=String(k).split('|');
  if(a==='close')return hbClose();
  if(a==='shoot')return hbShoot();
  if(a==='flip'){hbCfgSet('cam',hbCfg().cam==='user'?'environment':'user');return hbGo('cam')}
  if(a==='skipcover'){hbCamOff();return hbGo('meta')}
  if(a==='lg'){HB.lg=x;return hbDraw()}
  if(a==='pp'){HB.pp=+x||1;return hbDraw()}
  if(a==='metago'){const n=(HB.title||'').trim();if(!n){toast('Taip tajuk buku dulu.');const i=hbEl('hbtitle');if(i)i.focus();return}
    const P=hbW(),id=newId();P.bk[id]={id,n,lg:HB.lg,t:Date.now(),pp:HB.pp,cov:HB.cov||'',np:0,nw:0,ok:0,un:0,sec:0,bad:{}};hbSave();HB.id=id;HB.just=0;hbSesNew();return hbGo('cam','page')}
  if(a==='start'){hrUnlock();if(HR.mode==='ready'||HR.mode==='pause'){HR.blocked=false;HR.idle=0;return hrRead()}return}
  if(a==='stoppage'){if(HR.mode==='read')hrStep(hrWs(HR.lastT),true,true);if(HB.v!=='read')return;hrStopAll();HR.mode='done';hbPageCommit(false);HB.just=1;return hbGo('cam','page')}
  if(a==='nextpage'){hrStopAll();HR.E.forEach((w,i)=>{if(i>=HR.base&&!w.st)w.st='skip'});HR.mode='done';hbPageCommit(false);HB.just=1;return hbGo('cam','page')}   /* 3 Dis: dikira muka surat hanya bila 60% dibaca */
  if(a==='fixagain'){const f=HR.fix;if(HR.mode!=='fix'||!f||!f.n)return;hrRecStop();hrHush();hbFixState('👂 DENGAR DULU…',true);
    return hrSpeakFix(Object.assign({},f,{n:2}),'',()=>{if(HR.mode==='fix'&&HR.fix===f)hrListenFix()})}
  if(a==='fixskip'){const f=HR.fix;if(HR.mode!=='fix'||!f)return;hrRecStop();hrHush();const w=HR.E[f.i];w.st='later';w.tries=3;return hrResume()}
  if(a==='finish'){hbCamOff();return hbFinish()}
  if(a==='drill'){hrUnlock();return hbDrillStart(x)}
  if(a==='dagain'){const D=HB.drill;if(!D||D.end)return;hrRecStop();hrHush();D.n=Math.max(0,D.n-1);return hbDrillTry()}
  if(a==='dskip'){const D=HB.drill;if(!D||D.end)return;hrRecStop();hrHush();D.res[D.i]=false;return hbDrillNext()}
  if(a==='ltnext'){HB.nextAfter='';HB.drill=null;return hbNew(true)}
  if(a==='back'){HB.drill=null;HB.quiz=null;clearInterval(HB.tm);return hbGo('done')}
  if(a==='quiz'){hrUnlock();return hbQuizAsk()}
  if(a==='qa')return hbQuizPick(+x);
  if(a==='qsay'){hrUnlock();return hbQuizSpeak()}}
function hbSesNew(){if(!HB.ses||HB.ses.b!==HB.id){hbSesEnd();HB.ses={id:newId(),b:HB.id,d:hbToday(),t:Date.now(),np:0,nw:0,ok:0,sec:0}}}
/* buku baru: latih semula perkataan semalam dulu (boleh langkau), lepas tu kulit buku */
function hbNew(skipLt){if(!HB_SR&&!HB.sim)return hbOpenP('nomic');HB.title='';HB.cov='';HB.lg='ms';HB.pp=1;HB.id='';HB.just=0;HR.E=[];HR.mode='idle';
  if(!skipLt&&hbLtList().length&&!hbLtDone()){HB.nextAfter='new';hbOpenP('drill');hrUnlock();return hbDrillStart('lt')}
  HB.camFor='cover';hbOpenP('cam')}

/* ---------- skrin utama: tablet Maliq (rak buku) dan phone Mama / Papa ---------- */
function hbNoMic(){const ch=/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
  return`<div class="card hbwarn"><p><b>${ch?'Hero Baca tak jalan dalam Chrome.':'Mikrofon pengecam perkataan tiada dalam cara buka ni.'}</b> Di iPad, Hero Baca hanya jalan dalam <b>Safari</b>. Buka Home Syafiq dalam Safari, masuk guna kod anak, dan baca dari situ.</p><button class="btn ghost" data-hb="copylink">Salin link app</button></div>`}
function hbBadges(){const n=hbDone().length;return`<div class="hbbdgs">${HB_BDG.map(b=>`<div class="hbbdg ${n>=b[0]?'on':''}"><span>${n>=b[0]?b[2]:'🔒'}</span><b>${esc(b[1])}</b><small>${n>=b[0]?'Dapat!':n+' / '+b[0]+' buku'}</small></div>`).join('')}</div>`}
function hbSeen(){if(!hbMe())return;try{const got=HB_BDG.filter(b=>hbDone().length>=b[0]).map(b=>b[1]),sn=JSON.parse(localStorage.getItem('hbSeen')||'null');
  if(sn){const nw=got.find(b=>!sn.includes(b));if(nw&&typeof hpPop==='function')setTimeout(()=>hpPop('LENCANA: '+nw.toUpperCase()+'!'),300)}localStorage.setItem('hbSeen',JSON.stringify(got))}catch(_){}}
const HB_CV=['#DCE8FF','#FFE0DA','#FFD23F','#BFEFD0','#E7DBF8'];
const hbImg=s=>/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(String(s||''))?s:'';   /* kulit buku: data URL gambar sahaja masuk innerHTML */
function hbShelf(done){return done.length?`<div class="hbshelf">${done.map((b,i)=>`<div class="hbbk"><div class="hbcv" style="background:${HB_CV[i%HB_CV.length]}">${hbImg(b.cov)?`<img src="${hbImg(b.cov)}" alt="">`:esc(b.n)}</div><b>${esc(b.n)}</b><span>${hbStars(hbMark(b))} · ${hbMark(b)} · +${hbBookPts(b)}</span></div>`).join('')}</div>`:'<p class="hbnote">Belum ada buku. Jom baca buku pertama!</p>'}
function hbKid(){hbSeen();const done=hbDone(),open=hbOpen(),lt=hbLtList(),ltd=hbLtDone(),stk=hbStreak(),c=hbCfg();
  let h=`<div class="hbhero" data-ck="hbhero"><div class="hbhrow"><b class="hbttl">HERO BACA</b><span class="hbpill y">★ ${hbWkPts()} mata minggu ni</span></div>
   <div class="hbbox"><div><small>Buku dah habis</small><span class="hbbig">${done.length}</span></div>${stk?`<span class="hbpill y">🔥 ${stk} hari berturut</span>`:''}</div></div>`;
  if(!HB_SR&&!HB.sim)h+=hbNoMic();
  if(typeof crShelf==='function')h+=crShelf();
  h+=`<div class="hbacts" data-ck="hbacts">${open?`<button class="hbgo" data-hb="resume">▶ SAMBUNG: ${esc(open.n)}<small>Muka surat ${hbPages(open)+1}</small></button>`:''}
   <button class="hbgo ${open?'w':''}" data-hb="new">＋ BACA BUKU BARU</button>
   ${(()=>{const A=typeof blA==='function'?blA():{},q=hbDone().map(b=>[b,(hbD().q||{})[b.id]]).find(([b,q])=>q&&q.id&&q.ok==null&&A[q.id]&&Array.isArray(A[q.id].qs)&&A[q.id].qs.length);return q?`<button class="hbgo b" data-hb="qres|${esc(q[0].id)}">🧠 JAWAB SOALAN CERITA<small>${esc(q[0].n)}</small></button>`:''})()}
   ${lt.length&&!ltd?`<button class="hbgo y" data-hb="lt">LATIH ${lt.length} PERKATAAN SEMALAM <small>+${HB_PT.lt}</small></button>`:ltd?'<p class="hbok">✓ Latih semula hari ni dah siap.</p>':''}</div>`;
  h+=`<h2 class="apsec">Lencana</h2>${hbBadges()}<h2 class="apsec">Buku aku dah baca</h2>${hbShelf(done)}`;
  h+=`<button class="hblink" data-hb="set">⚙ Suara cikgu &amp; kamera</button>`;
  if(HB.set){const vb=lg=>{const l=hrVlist(lg),cur=hrVoice(lg);return l.length?l.map(v=>`<button data-hb="vp|${lg}|${encodeURIComponent(v.voiceURI)}" aria-pressed="${cur&&v.voiceURI===cur.voiceURI}">${esc(v.name.split(' ')[0])}</button>`).join(''):'<span class="hbnote">Tiada suara dalam tablet ni</span>'};
    h+=`<div class="card hbset"><p class="hblab">Suara Bahasa Melayu</p><div class="hbseg">${vb('ms')}</div><p class="hblab">Suara English</p><div class="hbseg">${vb('en')}</div>
     <p class="hblab">Laju cikgu</p><div class="hbseg">${[[1,'Biasa'],[.8,'Perlahan'],[.65,'Sangat perlahan']].map(x=>`<button data-hb="spd|${x[0]}" aria-pressed="${+c.spd===x[0]}">${x[1]}</button>`).join('')}</div>
     <p class="hblab">Kamera</p><div class="hbseg">${[['environment','Belakang'],['user','Depan']].map(x=>`<button data-hb="cam|${x[0]}" aria-pressed="${c.cam===x[0]}">${x[1]}</button>`).join('')}</div>
     <div class="hbrow2"><button class="btn ghost" data-hb="vtest|ms">🔊 Uji BM</button><button class="btn ghost" data-hb="vtest|en">🔊 Uji English</button></div></div>`}
  return h}
function hbMusa(){return`<div class="card hpmusa"><h2>Hero Baca Musa</h2><p class="note">Hero Baca untuk Maliq dulu.</p></div>`}
function hbView(id){if(id==='musa')return hbMusa();if(id!==HBK)return'';if(!S.ready)return wait();return hbMe()||HB.sim&&wkid()?'<div class="hpth hbk">'+hbKid()+'</div>':'<div class="hpth">'+hbCard()+'</div>'}

/* graf kemajuan: dua carta kecil (markah, patah seminit), satu siri setiap satu, 8 minggu terakhir */
function hbWeeks(){const W={};(hbD().s||[]).forEach(s=>{if(!s||!s.nw)return;const k=hpWkKey(s.t),o=W[k]=W[k]||{nw:0,ok:0,sec:0};o.nw+=s.nw;o.ok+=s.ok||0;o.sec+=s.sec||0});
  return Object.keys(W).sort().slice(-8).map(k=>({k,mk:Math.round(W[k].ok/W[k].nw*100),wpm:W[k].sec>0?Math.round(W[k].nw/(W[k].sec/60)):0}))}
function hbChart(rows,key,max,kind,label,unit){const w=300,h=120,l=28,r=12,t=14,bt=20,pw=w-l-r,ph=h-t-bt,n=rows.length,x=i=>l+(n===1?pw/2:pw*i/(n-1)),bw=Math.min(26,pw/n*.6),xb=i=>l+pw*(i+.5)/n,y=v=>t+ph-ph*Math.min(1,v/max);
  const d2=k=>{const z=new Date(k+'T12:00');return z.getDate()+'/'+(z.getMonth()+1)};
  let g=[0,.5,1].map(f=>`<line x1="${l}" x2="${w-r}" y1="${y(max*f)}" y2="${y(max*f)}" class="hbgrid"/><text x="${l-5}" y="${y(max*f)+3.5}" text-anchor="end" class="hbax">${Math.round(max*f)}</text>`).join('');
  if(kind==='line'){g+=`<polyline class="hbln" points="${rows.map((d,i)=>x(i)+','+y(d[key])).join(' ')}"/>`+rows.map((d,i)=>`<circle cx="${x(i)}" cy="${y(d[key])}" r="4.5" class="hbdot"><title>Minggu ${d2(d.k)}: ${label.toLowerCase()} ${d[key]}${unit}</title></circle>`).join('')}
  else g+=rows.map((d,i)=>{const yy=y(d[key]),hh=t+ph-yy,rr=Math.min(4,hh);return`<path class="hbbar" d="M${xb(i)-bw/2},${t+ph}V${yy+rr}Q${xb(i)-bw/2},${yy} ${xb(i)-bw/2+rr},${yy}H${xb(i)+bw/2-rr}Q${xb(i)+bw/2},${yy} ${xb(i)+bw/2},${yy+rr}V${t+ph}Z"><title>Minggu ${d2(d.k)}: ${d[key]}${unit}</title></path>`}).join('');
  const li=n-1,lx=kind==='line'?x(li):xb(li);
  g+=`<text x="${Math.min(lx,w-r-2)}" y="${y(rows[li][key])-8}" text-anchor="${lx>w-40?'end':'middle'}" class="hbval">${rows[li][key]}${unit}</text>`+rows.map((d,i)=>`<text x="${kind==='line'?x(i):xb(i)}" y="${h-5}" text-anchor="middle" class="hbax">${d2(d.k)}</text>`).join('');
  return`<figure class="hbfig"><figcaption>${label}</figcaption><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label} setiap minggu">${g}</svg></figure>`}
function hbCard(){const P=hbD(),done=hbDone(),open=hbOpen(),all=S.open&&S.open.hball,two=Date.now()-14*864e5,wk=hbWeeks(),rec=done.filter(b=>b.done>=two);
  const avg=f=>rec.length?Math.round(rec.reduce((s,b)=>s+f(b),0)/rec.length):0,bad={};
  hbBooks().filter(b=>(b.t2||b.t)>=two).forEach(b=>Object.keys(b.bad||{}).forEach(w=>{const x=bad[w]||(bad[w]={r:b.bad[w].r||w,n:0});x.n+=b.bad[w].n||1}));
  const bw=Object.values(bad).sort((a,b)=>b.n-a.n).slice(0,8);
  const row=b=>{const q=(P.q||{})[b.id],m=Math.max(1,Math.round((b.sec||0)/60));return`<tr><td>${esc(b.n)}<br><span class="hbnote">${esc(dm(new Date(b.done)))} · ${m} minit · ${hbPages(b)} muka${q&&q.ok!=null?' · faham '+q.ok+'/'+(q.n||3):''}${b.lg==='en'?' · English':''}</span></td>
    <td>${hbMark(b)} ${hbStars(hbMark(b))}</td><td class="hbn">+${hbBookPts(b)}</td><td><button class="hbdel" data-hb="del|${b.id}" aria-label="Buang rekod ${esc(b.n)}">${HB.del===b.id?'Pasti?':'✕'}</button></td></tr>`};
  return(typeof crCard==='function'?crCard():'')+`<div class="card hbpar" data-ck="hbpar"><div class="head"><h2>Hero Baca Maliq</h2><span class="tot">${done.length} buku</span></div>
   <div class="hb4"><div><b>${done.length}</b><small>Buku habis</small></div><div><b>${rec.length?avg(hbMark):'–'}</b><small>Markah (2 minggu)</small></div><div><b>${rec.length?avg(hbWpm):'–'}</b><small>Patah seminit</small></div><div><b>${hbWkPts()}</b><small>Mata minggu ni</small></div></div>
   ${open?`<p class="hbnote">Sedang baca: <b>${esc(open.n)}</b> · ${hbPages(open)} muka surat setakat ni</p>`:''}
   ${wk.length>=2?`<div class="hbcharts">${hbChart(wk,'mk',100,'line','Markah bacaan','')}${hbChart(wk,'wpm',Math.max(60,Math.ceil(Math.max(...wk.map(d=>d.wpm))/20)*20),'bar','Patah seminit','')}</div>`:'<p class="hbnote">Graf kemajuan keluar lepas 2 minggu membaca.</p>'}
   ${done.length?`<table class="hbtab"><tr><th>Buku</th><th>Markah</th><th class="hbn">Mata</th><th></th></tr>${done.slice(0,all?100:5).map(row).join('')}</table>${done.length>5?`<button class="lk" data-hb="all">${all?'Tunjuk 5 terkini':'Tunjuk semua ('+done.length+')'}</button>`:''}`:'<p class="hbnote">Belum ada buku habis dibaca. Maliq tekan butang Baca di tablet (buka dalam Safari).</p>'}
   ${bw.length?`<h3 class="hbh3">Perkataan yang selalu salah (2 minggu)</h3><div class="hbchips">${bw.map(x=>`<span class="hbchip">${esc(x.r)} · ${x.n}</span>`).join('')}</div>`:''}
   ${hbBadges()}
   <p class="note">Mata: habis buku +${HB_PT.book}, markah 90+ +${HB_PT.hi}, betulkan semua merah +${HB_PT.fix}, 5 hari seminggu +${HB_PT.days}, latih semula +${HB_PT.lt}. Buku ${HB_MIN} muka surat ke atas; buku ulang separuh sekali. Kongsi had mata A+ seminggu. Soalan cerita: ${blTok('lo')}</p></div>`}

/* ---------- klik di skrin utama (pengendali global app.js) ---------- */
function hbClick(b,d){if(!d.hb)return false;const[a,x,y]=d.hb.split('|');
  if(a==='new'){hrUnlock();hbNew(false);return true}
  if(a==='resume'){const o=hbOpen();if(!o)return true;if(!HB_SR&&!HB.sim){hbOpenP('nomic');return true}hrUnlock();HB.id=o.id;HB.just=1;HR.E=[];HR.mode='idle';hbSesNew();HB.camFor='page';hbOpenP('cam');return true}
  if(a==='lt'){if(!HB_SR&&!HB.sim){hbOpenP('nomic');return true}hrUnlock();HB.nextAfter='';hbOpenP('drill');hbDrillStart('lt');return true}
  if(a==='qres'){const q=(hbD().q||{})[x];if(!q||!q.id||!hbBooks().some(k=>k.id===x))return true;hrUnlock();HB.id=x;HB.quiz={id:q.id,b:x,i:0,ans:[],t0:Date.now(),pick:-1};hbOpenP('quiz');hbQuizSpeak();return true}   /* soalan cerita yang sampai lepas panel ditutup */
  if(a==='set'){HB.set=!HB.set;render(true);return true}
  if(a==='vp'){hbCfgSet('vp',{[x]:decodeURIComponent(y||'')});render(true);return true}
  if(a==='spd'){hbCfgSet('spd',+x);render(true);return true}
  if(a==='cam'){hbCfgSet('cam',x);render(true);return true}
  if(a==='vtest'){hrUnlock();hrSay(x==='ms'?'Sang Kancil berjalan di tepi sungai. Ter, nam, pak.':'The little boat sailed across the quiet lake.',null,.85,x);return true}
  if(a==='copylink'){const u=location.origin+location.pathname;try{navigator.clipboard.writeText(u).then(()=>toast('Link disalin. Tampal dalam Safari.'),()=>toast(u))}catch(_){toast(u)}return true}
  if(a==='all'){S.open=S.open||{};S.open.hball=!S.open.hball;render(true);return true}
  if(a==='del'){if(wkid())return true;if(HB.del!==x){HB.del=x;render(true);setTimeout(()=>{if(HB.del===x){HB.del='';render()}},4000);return true}
    const P=hbW();delete P.bk[x];delete P.fx[x];delete P.q[x];P.s=P.s.filter(s=>s.b!==x);HB.del='';hbSave();toast('Rekod buku dibuang.');render(true);return true}
  return false}
try{speechSynthesis.onvoiceschanged=()=>{if(HB.set&&S.main==='kbc')render()}}catch(_){}
