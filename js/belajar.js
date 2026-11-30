/* belajar.js (30 Nov 2026): Misi Otak Maliq dalam Jadual Cuti. Keputusan Mira: TIADA scan buku oleh Claude.
 *  - Semak buku (B+C+D): Maliq sebut / taip jawapan dia DULU, baru app tunjuk jawapan betul, Maliq tanda sendiri dalam buku.
 *      Ada kunci jawapan (Mama snap muka surat Jawapan belakang buku sekali) = banding terus, 0 token.
 *      Tiada kunci: Maliq baca soalan + jawapan; Matematik dikira sendiri (0 token), BM / English disemak Cikgu Hero (Claude Haiku di Mac mini).
 *      Lepas tu betulkan yang salah: Maliq baca soalan, Cikgu Hero terangkan kenapa salah (Matematik: templat, 0 token; lain: Haiku).
 *  - Latihan dalam app: 10 soalan (Matematik dijana, BM / English dari sbank.js), penerangan siap ditulis, 0 token.
 *  - Tolong aku: Cikgu Hero cuba bantu dulu (petunjuk, bukan jawapan); kalau masih tak faham / perlukan barang, phone Mama / Papa dapat notifikasi.
 *  - Mod Fokus: kira 10 minit kerja, 2 minit rehat.
 * Data (tablet boleh baca + tulis semua p-maliq-*; Code.gs tak berubah):
 *   well/p-maliq-sb     tablet: {s:[sesi semak buku], lt:[sesi latihan], wr:[id soalan latihan yang salah]}
 *   well/p-maliq-aiq    tablet: {q:[{id,t,k:'semak'|'terang'|'tolong',sub,q,ans,cor,items,blk,msg}]}   permintaan kepada Cikgu Hero
 *   well/p-maliq-aia    Mac mini: {a:{id:{t,txt,res}}}                                                  jawapan Cikgu Hero
 *   well/p-maliq-help   tablet: {h:[{id,t,d,blk,k,msg,ai}]}  minta tolong Mama / Papa; ibu bapa tanda dah tolong dalam pts-maliq.hlp
 *   well/p-maliq-key-<buku>  Mac mini: {n, pg:{muka surat:{soalan:jawapan}}, t}   kunci jawapan
 *   well/sb-keyq        ibu bapa: {q:[{id,t,bk,n,img:[id gambar],w}]}   gambar muka surat Jawapan untuk dibaca Mac mini (OCR percuma + Haiku teks)
 *   well/sb-keyr        Mac mini: {r:{id:{st:'ok'|'x',t,msg,pages}}}
 * Mac mini: cuti_push.py (launchd setiap 60 s, tinjau setiap 15 s, 4 s bila ada permintaan) jalankan `claude -p --model claude-haiku-5-5`.
 */
const BLS={v:null,o:{},sb:null,lt:null,wait:null,help:null,foc:null,tm:null};
const BL_SUBJ=[['mt','Matematik'],['bm','Bahasa Melayu'],['en','English'],['sn','Sains'],['ln','Lain-lain']];
const BL_SN=k=>(BL_SUBJ.find(x=>x[0]===k)||[,k])[1];
/* penunjuk kos token (30 Nov 2026, Mira): Rendah bawah 2,000 · Sederhana 2,000–6,000 · Tinggi lebih 6,000 · Percuma = 0 (dikira dalam app).
   Angka sebenar datang dari Mac mini (usage claude -p, konteks minimum). Anggaran: terangkan / tolong ~1,500, semak 1 muka surat ~2,700, baca 1 muka surat Jawapan ~2,500. */
const BL_TIER=t=>!t?'':t<2000?'lo':t<6000?'mid':'hi';
const BL_TL={lo:'Rendah',mid:'Sederhana',hi:'Tinggi'};
const blTok=(l,extra)=>l?`<span class="bltok ${l}">${wtok(l)}${BL_TL[l]}${extra?' · '+extra:''}</span>`:`<span class="bltok free">Percuma${extra?' · '+extra:''}</span>`;
const blTokN=n=>n?blTok(BL_TIER(n),(+n).toLocaleString('en')+' token'):'';
/* Cikgu Hero (reka semula 30 Nov 2026, Mira minta gaya pakcik cikgu hero kelakar): watak ASAL, bukan salinan watak kartun lain.
   Pakcik boroi bermisai tebal, cermin mata bulat, ikat kepala merah berbintang, sut oren, jubah hijau, tali pinggang emas.
   mood: hero (tangan di pinggang) | wave | talk (jari telunjuk, misai bergoyang) | think | cheer | point */
function blHero(mood,cls){const K='stroke="#1B1B1F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"',sk='#D29A6A',su='#FF8A1F';
  const arm=(pts,c,glove)=>`<g class="${c||''}"><polyline points="${pts}" fill="none" stroke="#1B1B1F" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pts}" fill="none" stroke="${su}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>${glove}</g>`;
  const gl=(x,y)=>`<circle cx="${x}" cy="${y}" r="7" fill="#fff" ${K}/>`;
  const fist=(x,y)=>`<circle cx="${x}" cy="${y}" r="7.5" fill="#fff" ${K}/><path d="M${x-4} ${y-2} h8" ${K} stroke-width="2"/>`;
  const fing=(x,y,dx,dy)=>`<circle cx="${x}" cy="${y}" r="6.5" fill="#fff" ${K}/><line x1="${x}" y1="${y}" x2="${x+dx}" y2="${y+dy}" stroke="#1B1B1F" stroke-width="7" stroke-linecap="round"/><line x1="${x}" y1="${y}" x2="${x+dx}" y2="${y+dy}" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`;
  const L0=arm('46,88 34,108 40,122','',gl(40,122)),R0=arm('94,88 106,108 100,122','',gl(100,122));
  const A={hero:[arm('46,88 30,104 46,112','',gl(46,112)),arm('94,88 110,104 94,112','',gl(94,112))],
    wave:[L0,arm('94,88 112,72 116,50','blh-wave',gl(116,48))],
    talk:[L0,arm('94,88 114,80 118,62','blh-gest',fing(118,60,2,-12))],
    think:[L0,arm('94,90 100,74 86,70','',gl(86,70))],
    cheer:[arm('46,88 28,70 24,46','blh-up',fist(24,44)),arm('94,88 112,70 116,46','blh-up',fist(116,44))],
    point:[L0,arm('94,88 116,82 132,76','blh-gest',fing(130,76,12,-3))]}[mood]||[L0,R0];
  const mouth=mood==='talk'||mood==='cheer'?'<ellipse class="blh-mouth" cx="70" cy="68" rx="6" ry="4.5" fill="#7A2E1F" stroke="#1B1B1F" stroke-width="2.5"/>':mood==='think'?'<path d="M65 69 q5 -2 10 0" fill="none" '+K+'/>':'<path d="M63 66 q7 7 14 0" fill="#fff" '+K+'/>';
  return`<svg class="blhero ${mood} ${cls||''}" viewBox="0 0 140 165" role="img" aria-label="Cikgu Hero"><g class="blh-all">
   <path class="blh-cape" d="M48 82 Q30 120 24 158 L116 158 Q110 120 92 82 Z" fill="#2FA36B" ${K}/>
   <rect x="54" y="132" width="12" height="18" rx="4" fill="${su}" ${K}/><rect x="74" y="132" width="12" height="18" rx="4" fill="${su}" ${K}/>
   <path d="M50 148 h18 v8 h-22 q-2 -8 4 -8z" fill="#1F6B45" ${K}/><path d="M72 148 h18 q6 0 4 8 h-22z" fill="#1F6B45" ${K}/>
   <ellipse cx="70" cy="110" rx="30" ry="28" fill="${su}" ${K}/>
   <path d="M56 98 l14 -8 14 8 -14 22z" fill="#FFC928" stroke="#1B1B1F" stroke-width="2.5" stroke-linejoin="round"/><path d="M70 96 v18" stroke="#1B1B1F" stroke-width="2"/>
   <path d="M41 122 Q70 134 99 122 L98 129 Q70 141 42 129 Z" fill="#FFC928" ${K}/><rect x="63" y="124" width="14" height="10" rx="2" fill="#FFF3B0" ${K} stroke-width="2.2"/>
   ${A[0]}${A[1]}
   <circle cx="43" cy="56" r="6" fill="${sk}" ${K}/><circle cx="97" cy="56" r="6" fill="${sk}" ${K}/>
   <path d="M46 58 q-8 -14 2 -24 M94 58 q8 -14 -2 -24" fill="none" stroke="#9AA0A6" stroke-width="7" stroke-linecap="round"/>
   <circle cx="70" cy="52" r="27" fill="${sk}" ${K}/>
   <path d="M45 36 Q70 24 95 36 L95 44 Q70 33 45 44 Z" fill="#E8443A" ${K}/><path d="M70 30.5 l2 4.2 4.6 .5 -3.4 3.1 1 4.5 -4.2 -2.4 -4.2 2.4 1 -4.5 -3.4 -3.1 4.6 -.5z" fill="#FFD23F" stroke="#1B1B1F" stroke-width="1.4"/>
   <path d="M60 20 q10 -8 20 0" fill="none" stroke="#1B1B1F" stroke-width="4" stroke-linecap="round"/>
   <g class="blh-brow"><path d="M52 44 q6 -4 12 0" fill="none" stroke="#1B1B1F" stroke-width="4.5" stroke-linecap="round"/><path d="M76 44 q6 -4 12 0" fill="none" stroke="#1B1B1F" stroke-width="4.5" stroke-linecap="round"/></g>
   <g class="blh-eyes"><circle cx="59" cy="52" r="2.8" fill="#1B1B1F"/><circle cx="81" cy="52" r="2.8" fill="#1B1B1F"/></g>
   <circle cx="59" cy="52" r="8.5" fill="rgba(255,255,255,.3)" stroke="#1B1B1F" stroke-width="3.5"/><circle cx="81" cy="52" r="8.5" fill="rgba(255,255,255,.3)" stroke="#1B1B1F" stroke-width="3.5"/><line x1="67.5" y1="52" x2="72.5" y2="52" ${K}/>
   <circle cx="50" cy="63" r="4" fill="#F28B82" opacity=".7"/><circle cx="90" cy="63" r="4" fill="#F28B82" opacity=".7"/>
   <path d="M70 55 q-3 5 0 7" fill="none" stroke="#1B1B1F" stroke-width="2.4" stroke-linecap="round"/>
   ${mouth}
   <path class="blh-mous" d="M70 62 Q62 58 54 61 Q46 64 42 58 Q42 68 54 68 Q64 68 70 64 Q76 68 86 68 Q98 68 98 58 Q94 64 86 61 Q78 58 70 62 Z" fill="#3A2A20" ${K} stroke-width="2.5"/>
   ${mood==='think'?'<g class="blh-bub"><circle cx="112" cy="30" r="4.5" fill="#fff" '+K+'/><circle cx="124" cy="16" r="7" fill="#fff" '+K+'/></g>':''}
   ${mood==='cheer'||mood==='hero'?'<g class="blh-spark" fill="#FFD23F" stroke="#1B1B1F" stroke-width="2"><path d="M12 34 l3 6 6 1 -5 4 1 6 -5 -3 -5 3 1 -6 -5 -4 6 -1z"/><path d="M126 30 l2.5 5 5 .7 -3.8 3.4 1 5 -4.7 -2.6 -4.7 2.6 1 -5 -3.8 -3.4 5 -.7z"/></g>':''}
  </g></svg>`}
/* ayat lucu Cikgu Hero (asal) */
const BL_LINES={greet:['Assalamualaikum, anak muridku yang hebat!','Hero sejati sentiasa bersedia! Jom!','Cikgu Hero dah sampai! Misai pun dah sikat!'],
  think:['Hmm… misai Cikgu tengah berfikir…','Sekejap, otak hero sedang panaskan enjin!','Tunggu… Cikgu cari jawapan dalam poket jubah!'],
  win:['Fuhh! Hebat macam hero sejati!','Misai Cikgu pun bergoyang tengok kamu!','Itulah anak murid Cikgu Hero!'],
  wrong:['Tak apa, hero pun pernah tersilap!','Salah sikit je, jom betulkan sama-sama!'],
  nag:['Hoi hoi! Hero tak lengah-lengah!','Jam dah berdetik, hero!'],
  focus:['Fokus macam laser!','Jangan pandang tempat lain, hero!']};
const blLine=k=>{const L=BL_LINES[k]||[''];return L[Math.floor(Math.random()*L.length)]};
const blSays=(mood,html,extra)=>`<div class="blsay">${blHero(mood)}<div class="blbub">${html}${extra||''}</div></div>`;

/* ---------- data ---------- */
const blS=()=>WL()['p-maliq-sb']||{};
function blSW(){const P=wdoc('p-maliq-sb',{});P.s=P.s||[];P.lt=P.lt||[];P.wr=P.wr||[];return P}
const blA=()=>(WL()['p-maliq-aia']||{}).a||{};
function blQW(){const P=wdoc('p-maliq-aiq',{});P.q=P.q||[];return P}
function blHW(){const P=wdoc('p-maliq-help',{});P.h=P.h||[];return P}
const blKeys=()=>Object.keys(WL()).filter(k=>k.startsWith('p-maliq-key-')&&WL()[k]&&WL()[k].pg).map(k=>Object.assign({id:k.slice(12)},WL()[k])).sort((a,b)=>String(a.n).localeCompare(String(b.n)));
const blNat=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true});
function blAiToday(){const d=cjToday();return(((WL()['p-maliq-aiq']||{}).q)||[]).filter(r=>iso(new Date(r.t))===d).length}
const blAiLim=()=>{const C=cjD();return C&&C.ailim!=null?+C.ailim:20};

/* ---------- Matematik: baca soalan, kira, terangkan (0 token) ---------- */
const BL_OP={'+':'+','tambah':'+','campur':'+','-':'-','−':'-','–':'-','tolak':'-','×':'*','x':'*','*':'*','darab':'*','kali':'*','÷':'/','/':'/','bahagi':'/'};
const blNum=s=>parseFloat(String(s).replace(/rm/ig,'').replace(/,/g,'').trim());
function blParse(t){const m=String(t||'').toLowerCase().match(/(\d[\d,]*(?:\.\d+)?)\s*(\+|-|−|–|×|x|\*|÷|\/|tambah|campur|tolak|darab|kali|bahagi)\s*(\d[\d,]*(?:\.\d+)?)/);
  if(!m)return null;const a=blNum(m[1]),b=blNum(m[3]),op=BL_OP[m[2]];if(isNaN(a)||isNaN(b)||!op)return null;
  if(op==='/'&&b===0)return null;let c=op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:a/b;c=Math.round(c*100)/100;return{a,b,op,c,rm:/rm/i.test(t)}}
const blFmt=n=>Number.isInteger(n)?n.toLocaleString('en'):n.toFixed(2);
function blMathEx(p,ans){const{a,b,op,c}=p,x=blNum(ans),A=blFmt(a),B=blFmt(b),Cc=blFmt(c),has=!isNaN(x),X=has?blFmt(x):'';
  if(op==='+')return`${A} + ${B} = ${Cc}. Kira dari sa, kemudian puluh, kemudian ratus. Kalau jumlah satu lajur lebih 9, bawa 1 ke lajur sebelah kiri.${has?` Jawapan kamu ${X}, ${x<c?'kurang':'lebih'} ${blFmt(Math.abs(c-x))}. Mungkin terlupa bawa 1?`:''}`;
  if(op==='-')return`${A} − ${B} = ${Cc}. Cara semak: ${Cc} + ${B} = ${A}. Kalau nombor atas lebih kecil, pinjam 10 dari lajur sebelah kiri.${has?` Jawapan kamu ${X}: ${X} + ${B} = ${blFmt(x+b)}, bukan ${A}.`:''}`;
  if(op==='*')return`${A} × ${B} = ${Cc}. Maksudnya ${B} kumpulan ${A}${b<=5&&Number.isInteger(b)?' ('+Array(b).fill(A).join(' + ')+')':''}. Guna sifir ${Number.isInteger(b)&&b<=12?B:A}.${has&&a&&x%a===0?` Jawapan kamu ${X} ialah ${A} × ${blFmt(x/a)}, bukan ${A} × ${B}.`:has?` Jawapan kamu ${X}, beza ${blFmt(Math.abs(c-x))}.`:''}`;
  const r=Number.isInteger(a)&&Number.isInteger(b)&&a%b?` (${Math.floor(a/b)} baki ${a%b})`:'';
  return`${A} ÷ ${B} = ${Cc}${r}, sebab ${B} × ${blFmt(Math.floor(c*100)/100)} = ${blFmt(b*Math.floor(c*100)/100)}. Bahagi maksudnya kongsi sama banyak kepada ${B} kumpulan.${has?` Jawapan kamu ${X}: ${B} × ${X} = ${blFmt(b*x)}, bukan ${A}.`:''}`}
/* banding jawapan: nombor ikut nilai, pecahan, perkataan tanpa huruf besar / tanda baca */
function blNorm(s){return String(s||'').toLowerCase().replace(/rm/g,'').replace(/[.,!?;:'"()\[\]]+$/g,'').replace(/\s+/g,' ').trim()}
function blSame(a,b){const A=blNorm(a),B=blNorm(b);if(!A||!B)return false;if(A===B)return true;
  const f=s=>{const m=s.match(/^(\d+)\s*\/\s*(\d+)$/);if(m)return+m[1]/+m[2];const n=parseFloat(s.replace(/,/g,''));return/^-?[\d,]*\.?\d+$/.test(s.replace(/\s/g,''))?n:NaN};
  const x=f(A),y=f(B);if(!isNaN(x)&&!isNaN(y))return Math.abs(x-y)<1e-6;return A.replace(/[^a-z0-9]/g,'')===B.replace(/[^a-z0-9]/g,'')}

/* ---------- Matematik dijana untuk Latihan (Tahun 3 ke 4) ---------- */
const blR=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function blGenMath(){const t=blR(0,7);let q,a,p=null,e='';
  if(t===0){const x=blR(120,4999),y=blR(110,4000);p={a:x,b:y,op:'+',c:x+y};q=`${blFmt(x)} + ${blFmt(y)} = ?`}
  else if(t===1){const x=blR(500,5000),y=blR(100,x-1);p={a:x,b:y,op:'-',c:x-y};q=`${blFmt(x)} − ${blFmt(y)} = ?`}
  else if(t===2){const x=blR(11,99),y=blR(2,9);p={a:x,b:y,op:'*',c:x*y};q=`${x} × ${y} = ?`}
  else if(t===3){const x=blR(2,12),y=blR(2,12);p={a:x,b:y,op:'*',c:x*y};q=`${x} × ${y} = ?`}
  else if(t===4){const y=blR(2,9),c=blR(11,99);p={a:c*y,b:y,op:'/',c};q=`${c*y} ÷ ${y} = ?`}
  else if(t===5){const x=blR(1,20)+blR(0,19)*.05,y=blR(1,15)+blR(0,19)*.05,s=Math.round((x+y)*100)/100;a=s.toFixed(2);q=`RM${x.toFixed(2)} + RM${y.toFixed(2)} = RM ?`;e=`RM${x.toFixed(2)} + RM${y.toFixed(2)} = RM${a}. Tambah sen dulu (100 sen = RM1), kemudian ringgit.`}
  else if(t===6){const d=[2,3,4,5][blR(0,3)],n=d*blR(2,12);a=String(n/d);q=`1/${d} daripada ${n} = ?`;e=`1/${d} daripada ${n} bermaksud ${n} dibahagi ${d} kumpulan sama banyak: ${n} ÷ ${d} = ${a}.`}
  else{const h=blR(1,5),m=[0,15,30,45][blR(0,3)];a=String(h*60+m);q=`${h} jam ${m?m+' minit ':''}= ? minit`;e=`1 jam = 60 minit. ${h} × 60 = ${h*60}${m?`, tambah ${m} = ${a}`:''} minit.`}
  if(p){a=String(p.c);e=blMathEx(p,'')}
  return{id:'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),s:'mt',t:'Matematik',q,a,e,o:null}}

/* ---------- Cikgu Hero (Mac mini) ---------- */
function blAsk(k,body){if(blAiToday()>=blAiLim())return null;const id=newId(),P=blQW();P.q.push(Object.assign({id,t:Date.now(),k},body));P.q=P.q.slice(-80);wsave('p-maliq-aiq');
  BLS.wait={id,t0:Date.now()};blPoll();return id}
function blPoll(){clearInterval(BLS.tm);BLS.tm=setInterval(()=>{const w=BLS.wait;if(!w){clearInterval(BLS.tm);return}
  if(blA()[w.id]){BLS.wait=null;clearInterval(BLS.tm);blDraw();return}
  if(Date.now()-w.t0>150000){w.late=1;blDraw()}try{HS.pullNow&&HS.pullNow()}catch(_){}},3000)}
const blWaitBox=()=>`<div class="blthink">${blHero('think','big')}<span class="bldots"><i></i><i></i><i></i></span><b>Cikgu Hero sedang fikir…</b><p class="blline">"${esc(blLine('think'))}"</p>${BLS.wait&&BLS.wait.late?'<p class="note">Lambat sikit. Mac mini mungkin sibuk. <button class="lk" data-bl="helpnow">Minta tolong Mama</button></p>':'<p class="note">Biasanya 10 hingga 40 saat.</p>'}</div>`;

/* ---------- panel penuh skrin ---------- */
function blOpen(v,o){BLS.v=v;BLS.o=o||{};let el=document.getElementById('blv');
  if(!el){el=document.createElement('div');el.id='blv';el.className='blv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.appendChild(el);
    ['click','input','change','keydown'].forEach(t=>el.addEventListener(t,e=>{e.stopPropagation();if(t==='click')blClick(e);if(t==='input')blIn(e);if(t==='keydown'&&e.key==='Enter'){const b=el.querySelector('[data-enter]');if(b){e.preventDefault();b.click()}}}))}
  blDraw()}
function blClose(){const el=document.getElementById('blv');if(el)el.remove();BLS.v=null;BLS.wait=null;clearInterval(BLS.tm);clearInterval(BLS.ft);render(true)}
function blDraw(){const el=document.getElementById('blv');if(!el)return;const f=document.activeElement&&document.activeElement.id,v=BLS.v;
  const body=v==='home'?blHome():v&&v.startsWith('sb')?blSbView():v&&v.startsWith('lt')?blLtView():v==='help'?blHelpView():v==='focus'?blFocusView():'';
  el.innerHTML=`<div class="blin"><div class="blbar"><b>${v==='focus'?'MOD FOKUS':v==='help'?'TOLONG AKU':v&&v.startsWith('lt')?'LATIHAN':v&&v.startsWith('sb')?'SEMAK BUKU':'MISI OTAK'}</b><button class="blx" data-bl="close" aria-label="Tutup">✕</button></div>${body}</div>`;
  if(f){const x=document.getElementById(f);if(x){x.focus();try{const n=x.value.length;x.setSelectionRange(n,n)}catch(_){}}}
  else{const x=el.querySelector('[data-autofocus]');if(x)setTimeout(()=>x.focus(),50)}}
const blSay=t=>{try{const u=new SpeechSynthesisUtterance(t),vs=speechSynthesis.getVoices(),v=vs.find(x=>/^ms/i.test(x.lang))||vs.find(x=>/^id/i.test(x.lang));if(v)u.voice=v;u.lang=v?v.lang:'ms-MY';u.rate=.95;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(_){}};
const blMic='<span class="blmic">🎤 Tekan mic pada papan kekunci untuk cakap</span>';

function blHome(){const lt=(blS().lt||[]).filter(x=>x.d===cjToday()).length,sb=(blS().s||[]).filter(x=>x.d===cjToday()).length;
  return blSays('hero','<b>'+esc(blLine('greet'))+'</b> Nak buat apa untuk Misi Otak?')+`<div class="blbig2"><button class="blcard y" data-bl="sb">📘<b>Semak buku latihan</b><small>Kamu cakap jawapan dulu, lepas tu tengok jawapan betul</small>${blTok(null,'kalau ada kunci')}</button><button class="blcard b" data-bl="lt">📝<b>Latihan dalam app</b><small>10 soalan, markah terus</small>${blTok(null)}</button></div>
   ${lt||sb?`<p class="note">Hari ni: ${sb?sb+' semak buku':''}${sb&&lt?' · ':''}${lt?lt+' latihan':''}</p>`:''}`}

/* ---------- Semak buku ---------- */
function blSbStart(){BLS.sb={step:'pick',bk:'',pg:'',sub:'mt',items:[],i:0,cur:{q:'',ans:''},rv:false,fix:0};BLS.v='sb';blDraw()}
function blSbView(){const s=BLS.sb;if(!s)return'';const ks=blKeys();
  if(s.step==='pick')return`<p class="blq">Buku mana?</p><div class="blopts">${ks.map(k=>`<button class="blopt" data-bl="bk|${esc(k.id)}" aria-pressed="${s.bk===k.id}">📗 ${esc(k.n)}<small>ada kunci jawapan</small></button>`).join('')}<button class="blopt" data-bl="bk|" aria-pressed="${s.bk===''}">📓 Buku lain<small>tiada kunci jawapan</small></button></div>
    <label class="bllab" for="bl-pg">Muka surat</label><input class="txt blin1" id="bl-pg" data-bli="pg" inputmode="numeric" value="${esc(s.pg)}" placeholder="Contoh: 12" autocomplete="off">
    ${s.bk?'':`<p class="bllab">Subjek</p><div class="blopts sm">${BL_SUBJ.map(x=>`<button class="blopt" data-bl="sub|${x[0]}" aria-pressed="${s.sub===x[0]}">${x[1]}</button>`).join('')}</div>`}
    ${s.err?`<p class="blerr">${esc(s.err)}</p>`:''}<button class="blgo" data-bl="sbgo" data-enter>MULA</button>`;
  if(s.step==='q'){const it=s.items[s.i],n=s.items.length;
    let h=`<div class="blprog"><i style="width:${(s.i/n*100).toFixed(0)}%"></i></div><p class="blnum">SOALAN ${esc(it.n)} <small>(${s.i+1} / ${n})</small></p>`;
    if(!s.rv&&s.mode==='nokey')return h+(it.q?`<p class="blqq">${esc(it.q)}</p>`:'')+`<div class="blrv"><span>Jawapan kamu</span><b>${esc(it.ans)}</b></div><button class="blgo" data-bl="reveal" data-enter>TUNJUK JAWAPAN BETUL</button>`;
    if(!s.rv)return h+`<label class="bllab" for="bl-ans">Apa jawapan kamu?</label><input class="txt blin1" id="bl-ans" data-bli="ans" value="${esc(s.cur.ans)}" autocomplete="off" data-autofocus>${blMic}<button class="blgo" data-bl="reveal" data-enter>TUNJUK JAWAPAN BETUL</button>`;
    const ok=blSame(it.ans,it.cor);
    return h+`<div class="blrv ${ok?'ok':'no'}"><span>Jawapan kamu</span><b>${esc(it.ans||'(kosong)')}</b><span>Jawapan betul</span><b class="cor">${esc(it.cor)}</b><p>${ok?'Nampak sama! Tanda ✓ dalam buku.':'Nampak lain. Tanda ✗ dalam buku, nanti kita betulkan.'}</p></div>
      <div class="blrow2"><button class="blmark ok" data-bl="mark|1">✓ Aku tanda BETUL</button><button class="blmark no" data-bl="mark|0">✗ Aku tanda SALAH</button></div>`}
  if(s.step==='nq'){const n=s.items.length;
    return`<p class="blnum">SOALAN ${n+1} <small>· ${esc(BL_SN(s.sub))} · m/s ${esc(s.pg)}</small></p><label class="bllab" for="bl-q">Baca soalan dengan kuat (atau taip)</label><textarea class="txt blin1" id="bl-q" data-bli="q" rows="2" data-autofocus>${esc(s.cur.q)}</textarea>
      <label class="bllab" for="bl-ans">Jawapan kamu</label><input class="txt blin1" id="bl-ans" data-bli="ans" value="${esc(s.cur.ans)}" autocomplete="off">${blMic}
      ${s.err?`<p class="blerr">${esc(s.err)}</p>`:''}<div class="blrow2"><button class="blgo" data-bl="nqadd" data-enter>SETERUSNYA</button>${n?`<button class="blgo2" data-bl="nqdone">HABIS, SEMAK!</button>`:''}</div>${n?`<p class="bltokl">Kos semak: ${s.sub==='mt'?blTok(null,'Matematik dikira dalam app'):blTok('mid','~2,700 token untuk 10 soalan')}</p>`:''}
      ${n?`<p class="note">${n} soalan dah dimasukkan.</p>`:''}`}
  if(s.step==='wait'){const r=blA()[s.aid];if(!r)return blWaitBox();blSbApply(r);return blSbView()}
  if(s.step==='sum'){const ok=s.items.filter(x=>x.ok).length,n=s.items.length,wr=n-ok;
    return blHero(ok===n?'cheer':'wave','big')+(s.tok?`<p class="bltokl" style="text-align:center">Semakan Cikgu Hero: ${blTokN(s.tok)}</p>`:'')+`<div class="blscore"><b>${ok} / ${n}</b><span>${ok===n?'SEMPURNA!':ok>=n*.8?'HEBAT!':ok>=n/2?'BAGUS!':'TERUSKAN USAHA!'}</span></div>${wr?`<p class="blq">${wr} soalan perlu dibetulkan. Jom!</p><button class="blgo" data-bl="fixgo" data-enter>JOM BETULKAN</button>`:`<button class="blgo" data-bl="sbsend" data-enter>HANTAR KEPADA MAMA</button>`}`}
  if(s.step==='fix'){const w=s.items.filter(x=>!x.ok),it=w[s.fix];if(!it){s.step='done';return blSbView()}
    let h=`<div class="blprog"><i style="width:${(s.fix/w.length*100).toFixed(0)}%"></i></div><p class="blnum">BETULKAN SOALAN ${esc(it.n)} <small>(${s.fix+1} / ${w.length})</small></p><div class="blrv no sm"><span>Jawapan kamu</span><b>${esc(it.ans||'(kosong)')}</b><span>Jawapan betul</span><b class="cor">${esc(it.cor)}</b></div>`;
    if(it.ex)return h+blSays('talk',`<b>${esc(blLine('wrong'))}</b> ${esc(it.ex)} <button class="lk" data-bl="say">🔊 Dengar</button>`,`<span class="bltokl">${it.tok?blTokN(it.tok):it.ai?'':blTok(null,'dikira dalam app')}</span>`)+`<p class="note">Betulkan jawapan dalam buku sekarang.</p><button class="blgo" data-bl="fixed" data-enter>✓ AKU DAH BETULKAN</button>`;
    if(it.aid){const r=blA()[it.aid];if(!r)return h+blWaitBox();it.ex=String(r.txt||'').trim()||'Cuba baca soalan sekali lagi perlahan-lahan.';it.tok=r.tok||0;it.ai=1;return blSbView()}
    return h+`<label class="bllab" for="bl-q">Baca soalan ${esc(it.n)} dengan kuat</label><textarea class="txt blin1" id="bl-q" data-bli="fq" rows="2" data-autofocus>${esc(it.q||'')}</textarea>${blMic}
      ${s.err?`<p class="blerr">${esc(s.err)}</p>`:''}<button class="blgo" data-bl="explain" data-enter>KENAPA SALAH?</button><p class="bltokl">Kos: ${blTok('lo','~1,500 token')} · Matematik ${blTok(null)}</p>`}
  if(s.step==='done'){const ok=s.items.filter(x=>x.ok).length;return blHero('cheer','big')+`<div class="blscore"><b>✓</b><span>SEMUA DAH DIBETULKAN!</span></div><p class="blq">Markah asal ${ok} / ${s.items.length}. Hantar kepada Mama untuk sahkan.</p><button class="blgo" data-bl="sbsend" data-enter>HANTAR KEPADA MAMA</button>`}
  return''}
function blSbApply(r){const s=BLS.sb,res=(r&&r.res)||[];s.tok=(r&&r.tok)||0;s.items.forEach(it=>{if(it.local)return;const x=res.find(z=>String(z.n)===String(it.n));if(x){it.cor=String(x.cor??'');it.ex=String(x.ex||'');it.ai=1}else{it.cor=it.cor||'(Cikgu Hero tak pasti, tanya Mama)';it.ex=it.ex||''}});
  s.step='q';s.i=0;s.rv=false;s.items.forEach(it=>{it.revealed=false})}
function blSbClick(a,x){const s=BLS.sb;s.err='';
  if(a==='bk'){s.bk=x;return}
  if(a==='sub'){s.sub=x;return}
  if(a==='sbgo'){const pg=String(s.pg).trim();if(!pg){s.err='Tulis muka surat dulu.';return}
    if(s.bk){const K=WL()['p-maliq-key-'+s.bk],P=K&&K.pg&&K.pg[pg];if(!P){s.err='Muka surat '+pg+' tiada dalam kunci jawapan buku ni. Pilih "Buku lain".';return}
      s.items=Object.keys(P).sort(blNat).map(n=>({n,cor:String(P[n]),ans:'',ok:null,q:''}));s.step='q';s.i=0;s.rv=false;s.mode='key'}
    else{s.items=[];s.step='nq';s.mode='nokey'}s.cur={q:'',ans:''};return}
  if(a==='reveal'){const it=s.items[s.i];if(s.mode==='key'){it.ans=s.cur.ans.trim();if(!it.ans){s.err='';}}s.rv=true;try{cjSound(blSame(it.ans,it.cor)?'sent':'no')}catch(_){}return}
  if(a==='mark'){const it=s.items[s.i];it.ok=x==='1';s.i++;s.rv=false;s.cur={q:'',ans:''};if(s.i>=s.items.length){s.step='sum';blSoundOk()}return}
  if(a==='nqadd'||a==='nqdone'){const q=s.cur.q.trim(),ans=s.cur.ans.trim();
    if(q||ans){if(!ans){s.err='Tulis jawapan kamu dulu.';return}const n=String(s.items.length+1),p=blParse(q);
      s.items.push(p?{n,q,ans,cor:blFmt(p.c),ok:null,local:1,ex:blMathEx(p,ans)}:{n,q,ans,cor:'',ok:null});s.cur={q:'',ans:''}}
    if(a==='nqadd')return;
    if(!s.items.length){s.err='Masukkan sekurang-kurangnya satu soalan.';return}
    const need=s.items.filter(it=>!it.local);
    if(need.length){if(blAiToday()>=blAiLim()){need.forEach(it=>{it.cor='(had Cikgu Hero hari ni dah habis)';});s.step='q';s.i=0;s.rv=false;return}
      s.aid=blAsk('semak',{sub:BL_SN(s.sub),items:need.map(it=>({n:it.n,q:it.q.slice(0,300),ans:it.ans.slice(0,80)}))});s.step='wait';return}
    s.step='q';s.i=0;s.rv=false;return}
  if(a==='fixgo'){s.step='fix';s.fix=0;return}
  if(a==='explain'){const w=s.items.filter(z=>!z.ok),it=w[s.fix];const q=(it.q||'').trim();if(!q){s.err='Baca atau taip soalan dulu.';return}
    const p=blParse(q);if(p){it.ex=blMathEx(p,it.ans);return}
    if(blAiToday()>=blAiLim()){it.ex='Had Cikgu Hero hari ni dah habis. Tanya Mama atau Papa ya.';return}
    it.aid=blAsk('terang',{sub:s.bk?((blKeys().find(k=>k.id===s.bk)||{}).n||''):BL_SN(s.sub),q:q.slice(0,400),ans:it.ans.slice(0,80),cor:String(it.cor).slice(0,80)});return}
  if(a==='say'){const w=s.items.filter(z=>!z.ok),it=w[s.fix];if(it&&it.ex)blSay(it.ex);return}
  if(a==='fixed'){s.fix++;if(s.fix>=s.items.filter(z=>!z.ok).length)s.step='done';return}
  if(a==='sbsend'){const ok=s.items.filter(z=>z.ok).length,n=s.items.length,bkn=s.bk?((blKeys().find(k=>k.id===s.bk)||{}).n||'Buku'):BL_SN(s.sub);
    const P=blSW();P.s.push({id:newId(),d:cjToday(),t:Date.now(),bk:s.bk,bkn,pg:s.pg,sub:s.bk?'':s.sub,mode:s.mode,ok,n,items:s.items.map(z=>({n:z.n,q:(z.q||'').slice(0,200),ans:z.ans,cor:z.cor,ok:!!z.ok,ex:(z.ex||'').slice(0,400)}))});P.s=P.s.slice(-60);wsave('p-maliq-sb');
    blSubmitOtak(`Semak buku ${bkn} m/s ${s.pg}: ${ok}/${n}${n-ok?', '+(n-ok)+' dibetulkan':''}`);return 'close'}}

/* hantar DAH SIAP Misi Otak hari ni (kalau ada dan belum dihantar) */
function blSubmitOtak(note){const d=cjToday(),L=cjDay(d),b=L.find(z=>z.k==='task'&&(z.bl||/otak/i.test(z.n)));
  if(b&&['','no'].includes(cjSt(d,b.id))&&cjMin(b.t)<=cjNowMin()){const P=cjKW();(P.sub[d]=P.sub[d]||{})[b.id]={t:Date.now(),mo:'',nt:note.slice(0,120),n:b.n,p:+b.p||0};cjSaveK();cjPopShow({ty:'sent',b})}
  else toast('Disimpan: '+note)}
function blSoundOk(){try{cjSound('win')}catch(_){}}

/* ---------- Latihan dalam app ---------- */
function blLtStart(sub){const bank=(typeof SB_BANK!=='undefined'?SB_BANK:[]).filter(x=>x.s===sub),P=blS(),wr=(P.wr||[]),qs=[];
  if(sub==='mt')for(let i=0;i<10;i++)qs.push(blGenMath());
  else{const old=bank.filter(x=>wr.includes(x.id)).slice(0,3),rest=bank.filter(x=>!old.includes(x)).sort(()=>Math.random()-.5);qs.push(...old,...rest.slice(0,10-old.length));qs.sort(()=>Math.random()-.5)}
  if(!qs.length){toast('Bank soalan belum ada.');return}
  BLS.lt={sub,qs,i:0,ans:'',res:[],rv:false};BLS.v='lt';blDraw()}
function blLtView(){const L=BLS.lt;
  if(!L)return`<p class="blq">Pilih subjek</p><div class="blbig2 three"><button class="blcard y" data-bl="ltgo|mt">🔢<b>Matematik</b><small>Tambah, tolak, darab, bahagi, wang, masa</small></button><button class="blcard b" data-bl="ltgo|bm">📖<b>Bahasa Melayu</b><small>Imbuhan, penjodoh bilangan, peribahasa</small></button><button class="blcard g" data-bl="ltgo|en">🔤<b>English</b><small>Grammar, vocabulary, spelling</small></button></div>`;
  const q=L.qs[L.i];
  if(!q){const ok=L.res.filter(r=>r.ok).length;return blHero(ok>=8?'cheer':'wave','big')+`<p class="bltokl" style="text-align:center">${blTok(null,'latihan dalam app')}</p><div class="blscore"><b>${ok} / ${L.qs.length}</b><span>${ok===L.qs.length?'SEMPURNA!':ok>=8?'HEBAT!':ok>=5?'BAGUS!':'TERUSKAN USAHA!'}</span></div><p class="note">Soalan yang salah akan keluar semula lain kali.</p><button class="blgo" data-bl="ltsend" data-enter>HANTAR KEPADA MAMA</button>`}
  let h=`<div class="blprog"><i style="width:${(L.i/L.qs.length*100).toFixed(0)}%"></i></div><p class="blnum">SOALAN ${L.i+1} <small>/ ${L.qs.length} · ${esc(q.t)}</small></p><p class="blqq">${esc(q.q)}</p>`;
  if(!L.rv){if(q.o)return h+`<div class="blopts">${q.o.map((o,i)=>`<button class="blopt big" data-bl="ltans|${i}">${esc(o)}</button>`).join('')}</div>`;
    return h+`<input class="txt blin1 bignum" id="bl-lans" data-bli="lans" inputmode="decimal" value="${esc(L.ans)}" autocomplete="off" data-autofocus><button class="blgo" data-bl="ltans|" data-enter>JAWAB</button>`}
  const r=L.res[L.i];
  return h+`<div class="blrv ${r.ok?'ok':'no'}"><span>Jawapan kamu</span><b>${esc(r.ans||'(kosong)')}</b>${r.ok?'':`<span>Jawapan betul</span><b class="cor">${esc(q.a)}</b>`}<p>${r.ok?'BETUL! ⭐':''}</p></div>${r.ok?'':blSays('talk','<b>Cikgu Hero:</b> '+esc(q.e||''))}${r.ok?'':`<button class="lk" data-bl="lsay">🔊 Dengar penerangan</button>`}<button class="blgo" data-bl="ltnext" data-enter>${L.i+1<L.qs.length?'SETERUSNYA':'TENGOK MARKAH'}</button>`}
function blLtClick(a,x){const L=BLS.lt;
  if(a==='ltgo'){blLtStart(x);return 'keep'}
  if(!L)return;const q=L.qs[L.i];
  if(a==='ltans'){if(L.rv)return;const ans=x!==''&&q.o?q.o[+x]:L.ans.trim();if(!ans)return;const ok=blSame(ans,q.a);L.res[L.i]={id:q.id,ans,ok};L.rv=true;try{cjSound(ok?'sent':'no')}catch(_){}return}
  if(a==='lsay'){blSay(q.e||'');return}
  if(a==='ltnext'){L.i++;L.rv=false;L.ans='';if(L.i>=L.qs.length)blSoundOk();return}
  if(a==='ltsend'){const ok=L.res.filter(r=>r.ok).length,P=blSW(),wrong=L.res.filter(r=>!r.ok).map(r=>r.id).filter(id=>!/^m/.test(id)),right=L.res.filter(r=>r.ok).map(r=>r.id);
    P.wr=P.wr.filter(id=>!right.includes(id)).concat(wrong.filter(id=>!P.wr.includes(id))).slice(-60);
    P.lt.push({id:newId(),d:cjToday(),t:Date.now(),sub:L.sub,ok,n:L.qs.length,wq:L.res.filter(r=>!r.ok).map((r,i)=>{const qq=L.qs.find(z=>z.id===r.id)||{};return{q:qq.q,ans:r.ans,a:qq.a}})});P.lt=P.lt.slice(-60);wsave('p-maliq-sb');
    blSubmitOtak(`Latihan ${BL_SN(L.sub)}: ${ok}/${L.qs.length}`);return 'close'}}

/* ---------- Tolong aku ---------- */
const BL_HK=[['q','🤔','Tak faham soalan / kerja'],['w','🧭','Tak tahu nak buat apa'],['b','🧺','Barang / bahan tak ada'],['t','😮‍💨','Penat / bosan']];
function blHelpView(){const H=BLS.help||(BLS.help={k:'',msg:'',aid:'',stage:'pick'}),b=BLS.o.b||{};
  if(H.stage==='pick')return blSays('hero',`<b>Jangan risau! Cikgu Hero datang menyelamat!</b> ${b.n?esc(b.n)+': ':''}apa yang susah?`)+`<div class="blopts">${BL_HK.map(x=>`<button class="blopt big" data-bl="hk|${x[0]}">${x[1]} ${x[2]}</button>`).join('')}</div>`;
  if(H.k==='q'&&H.stage==='ask')return`<label class="bllab" for="bl-hm">Baca atau taip soalan yang kamu tak faham</label><textarea class="txt blin1" id="bl-hm" data-bli="hm" rows="3" data-autofocus>${esc(H.msg)}</textarea>${blMic}${H.err?`<p class="blerr">${esc(H.err)}</p>`:''}<button class="blgo" data-bl="hask" data-enter>TANYA CIKGU HERO</button><p class="bltokl">Kos: ${blTok('lo','~1,500 token')}</p><button class="blno" data-bl="hesc">Terus minta tolong Mama</button>`;
  if(H.k==='q'&&H.stage==='wait'){const r=blA()[H.aid];if(!r)return blWaitBox();H.ai=String(r.txt||'').trim();H.tok=r.tok||0;H.stage='ans';return blHelpView()}
  if(H.stage==='ans')return blSays('talk',`<b>Cikgu Hero:</b> ${esc(H.ai)} <button class="lk" data-bl="hsay">🔊 Dengar</button>`,H.tok?`<span class="bltokl">${blTokN(H.tok)}</span>`:'')+`<div class="blrow2"><button class="blmark ok" data-bl="hok">👍 Dah faham!</button><button class="blmark no" data-bl="hesc">Masih tak faham</button></div>`;
  if(H.k==='w'&&H.stage==='tip'){const st=(b.st&&b.st.length?b.st:CJ_STEPS[b.n])||[];return blHero('point','big')+`<div class="blex"><b>Misi sekarang: ${esc(b.n||'')}</b><br>${esc(b.d||'')}${st.length?`<ol class="blsteps">${st.map(z=>`<li>${esc(z)}</li>`).join('')}</ol>`:''}<p>Mula dengan langkah pertama sahaja. Guna Mod Fokus supaya senang.</p></div><div class="blrow2"><button class="blmark ok" data-bl="focus">🎯 Mod Fokus</button><button class="blmark no" data-bl="hesc">Masih tak tahu</button></div>`}
  if(H.k==='t'&&H.stage==='tip')return blHero('cheer','big')+`<div class="blex"><b>Rehat 2 minit dulu!</b><br>Minum air, regang badan, lompat 10 kali. Lepas tu cuba Mod Fokus: 10 minit kerja, kemudian rehat lagi.</div><div class="blrow2"><button class="blmark ok" data-bl="focus">🎯 Mod Fokus</button><button class="blmark no" data-bl="hesc">Masih penat</button></div>`;
  if(H.k==='b'&&H.stage==='ask')return`<label class="bllab" for="bl-hm">Barang apa yang tak ada?</label><input class="txt blin1" id="bl-hm" data-bli="hm" value="${esc(H.msg)}" autocomplete="off" data-autofocus>${blMic}<button class="blgo" data-bl="hesc" data-enter>BAGITAHU MAMA</button>`;
  if(H.stage==='sent')return`<div class="blscore"><b>🆘</b><span>DAH BAGITAHU MAMA & PAPA</span></div><p class="blq">Mereka dapat notifikasi di phone. Sementara tunggu, cuba bahagian yang kamu boleh buat dulu.</p><button class="blgo" data-bl="close">OKAY</button>`;
  if(H.stage==='okdone')return blHero('cheer','big')+`<div class="blscore"><b>💪</b><span>HEBAT! JOM SAMBUNG</span></div><button class="blgo" data-bl="close">OKAY</button>`;
  return''}
function blHelpClick(a,x){const H=BLS.help,b=BLS.o.b||{};H.err='';
  if(a==='hk'){H.k=x;H.stage=x==='q'||x==='b'?'ask':'tip';return}
  if(a==='hask'){const m=H.msg.trim();if(!m){H.err='Tulis atau baca soalan dulu.';return}
    if(blAiToday()>=blAiLim()){H.ai='Had Cikgu Hero hari ni dah habis.';return blHelpClick('hesc')}
    H.aid=blAsk('tolong',{blk:b.n||'',d:(b.d||'').slice(0,200),msg:m.slice(0,400)});H.stage='wait';return}
  if(a==='hsay'){blSay(H.ai||'');return}
  if(a==='hok'){H.stage='okdone';return}
  if(a==='hesc'||a==='helpnow'){const P=blHW();P.h.push({id:newId(),t:Date.now(),d:cjToday(),blk:b.n||'',k:H.k||'q',msg:(H.msg||'').slice(0,300),ai:(H.ai||'').slice(0,400)});P.h=P.h.slice(-40);wsave('p-maliq-help');H.stage='sent';try{cjSound('nag')}catch(_){}return}}

/* ---------- Mod Fokus ---------- */
function blFocusStart(b){BLS.foc={n:b&&b.n||'Misi',ph:'w',end:Date.now()+10*60e3,round:1};blOpen('focus',{b});clearInterval(BLS.ft);BLS.ft=setInterval(blFocusTick,1000)}
function blFocusTick(){const F=BLS.foc;if(!F||BLS.v!=='focus'){clearInterval(BLS.ft);return}const left=F.end-Date.now();
  if(left<=0){if(F.ph==='w'){F.ph='r';F.end=Date.now()+2*60e3;try{cjSound('win')}catch(_){}}else{F.ph='w';F.round++;F.end=Date.now()+10*60e3;try{cjSound('start')}catch(_){}}blDraw();return}
  const el=document.getElementById('bl-ftime'),ring=document.getElementById('bl-fring');if(el)el.textContent=Math.floor(left/60e3)+':'+pad(Math.floor(left/1e3)%60);
  if(ring){const tot=F.ph==='w'?600e3:120e3;ring.style.strokeDashoffset=String(565.5*(1-left/tot))}}
function blFocusView(){const F=BLS.foc;if(!F)return'';const left=Math.max(0,F.end-Date.now()),tot=F.ph==='w'?600e3:120e3;
  return`<div class="blfoc ${F.ph}"><p class="blnum">${F.ph==='w'?'KERJA':'REHAT'} · PUSINGAN ${F.round}</p><svg viewBox="0 0 200 200" class="blring" aria-hidden="true"><circle cx="100" cy="100" r="90" class="bg"/><circle id="bl-fring" cx="100" cy="100" r="90" class="fg" style="stroke-dasharray:565.5;stroke-dashoffset:${(565.5*(1-left/tot)).toFixed(1)}"/></svg>
   ${blHero(F.ph==='w'?'point':'cheer','foc')}<p class="blline">"${esc(blLine(F.ph==='w'?'focus':'win'))}"</p><b class="bltime" id="bl-ftime">${Math.floor(left/60e3)}:${pad(Math.floor(left/1e3)%60)}</b><p class="blq">${F.ph==='w'?esc(F.n)+'. Buat sampai jam habis, jangan pegang benda lain.':'Rehat! Minum air dan regang badan.'}</p><button class="blgo2" data-bl="close">HABIS MOD FOKUS</button></div>`}

/* ---------- klik / taip dalam panel ---------- */
function blIn(e){const t=e.target,k=t.dataset&&t.dataset.bli;if(!k)return;const v=t.value;
  if(k==='pg'&&BLS.sb)BLS.sb.pg=v;else if((k==='ans'||k==='q')&&BLS.sb)BLS.sb.cur[k]=v;
  else if(k==='fq'&&BLS.sb){const it=BLS.sb.items.filter(z=>!z.ok)[BLS.sb.fix];if(it)it.q=v}
  else if(k==='lans'&&BLS.lt)BLS.lt.ans=v;else if(k==='hm'&&BLS.help)BLS.help.msg=v}
function blClick(e){const b=e.target.closest('button');if(!b||!b.dataset.bl)return;const[a,x]=b.dataset.bl.split('|');let r;
  if(a==='close')return blClose();
  if(a==='sb'){blSbStart();return}
  if(a==='lt'){BLS.lt=null;BLS.v='lt';return blDraw()}
  if(a==='focus'){blFocusStart(BLS.o.b);return}
  if(BLS.v&&BLS.v.startsWith('sb')&&BLS.sb)r=blSbClick(a,x);
  else if(BLS.v&&BLS.v.startsWith('lt'))r=blLtClick(a,x);
  else if(BLS.v==='help'&&BLS.help)r=blHelpClick(a,x);
  if(a==='helpnow'){BLS.v='help';BLS.help=BLS.help||{k:'q',msg:'',stage:'pick'};blHelpClick('hesc')}
  if(r==='close')return blClose();if(r==='keep')return;blDraw()}
function blOpenHelp(b){BLS.help=null;blOpen('help',{b})}

/* ---------- ibu bapa: kunci jawapan, minta tolong, ringkasan belajar ---------- */
const BLP={bk:'',n:'',busy:false,msg:''};
function blKeyCard(){const ks=blKeys(),Q=((WL()['sb-keyq']||{}).q)||[],R=((WL()['sb-keyr']||{}).r)||{},pend=Q.filter(q=>!R[q.id]).length;
  return`<details class="cjdet" data-dk="key" ${CJ.dk.key?'open':''}><summary>📗 Kunci jawapan buku (${ks.length} buku)${pend?' · '+pend+' sedang dibaca':''}</summary>
   <p class="note">Snap muka surat "Jawapan" di belakang buku latihan. Mac mini baca tulisan (OCR percuma) dan susun ikut muka surat. Maliq guna untuk semak sendiri. Kos: ${blTok('mid','~2,500 token setiap muka surat Jawapan, sekali sahaja')}</p>
   ${ks.map(k=>`<div class="row"><span class="nm">${esc(k.n)}<small>${Object.keys(k.pg||{}).length} muka surat · ${Object.keys(k.pg||{}).sort(blNat).slice(0,8).join(', ')}${Object.keys(k.pg||{}).length>8?'…':''}</small></span><button class="sedit" data-blp="kview|${esc(k.id)}">${BLP.view===k.id?'Tutup':'Tengok'}</button></div>${BLP.view===k.id?blKeyView(k):''}`).join('')}
   ${Q.slice(-5).reverse().map(q=>{const r=R[q.id];return`<p class="note">${esc(q.n)} · ${q.img.length} gambar · ${r?r.st==='ok'?'✓ '+esc(r.msg||'siap')+' '+blTokN(r.tok):'✕ '+esc(r.msg||'gagal'):'⏳ Mac mini sedang baca'}</p>`}).join('')}
   <div class="cjrow wrap"><input class="txt" id="blp-n" placeholder="Nama buku, contoh: Matematik Tahun 4 (Sasbadi)" maxlength="60" value="${esc(BLP.n)}" list="blp-books" autocomplete="off"><datalist id="blp-books">${ks.map(k=>`<option value="${esc(k.n)}">`).join('')}</datalist>
   <button class="btn" data-blp="snap" ${BLP.busy?'disabled':''}>${BLP.busy?'Menghantar…':'📷 Snap / pilih gambar'}</button></div>${BLP.msg?`<p class="note">${esc(BLP.msg)}</p>`:''}</details>`}
function blKeyView(k){return`<div class="blkv">${Object.keys(k.pg).sort(blNat).map(p=>`<div><b>m/s ${esc(p)}</b> ${Object.keys(k.pg[p]).sort(blNat).map(q=>`<span>${esc(q)}. <input class="txt blkin" id="blk-${esc(k.id)}-${esc(p)}-${esc(q)}" data-blk="${esc(k.id)}|${esc(p)}|${esc(q)}" value="${esc(k.pg[p][q])}" aria-label="Muka surat ${esc(p)} soalan ${esc(q)}"></span>`).join('')}</div>`).join('')}<p class="note">Betulkan jawapan yang tersalah baca terus dalam kotak (disimpan automatik). <button class="lk" data-blp="kdel|${esc(k.id)}">Buang buku ni</button></p></div>`}
function blHelpCard(){const D=hpDoc()||{},ack=D.hlp||{},H=((WL()['p-maliq-help']||{}).h)||[],open=H.filter(h=>!ack[h.id]&&Date.now()-h.t<3*864e5);if(!open.length)return'';
  return`<div class="card cjh" data-ck="cjhelp"><div class="head"><h2>🆘 Maliq minta tolong</h2></div>${open.map(h=>`<div class="cjp"><div class="cjp-m"><b>${esc(h.blk||'Misi')}</b> · ${esc((BL_HK.find(x=>x[0]===h.k)||[,,''])[2])}<small>${cjWhen(h.t)}</small>${h.msg?`<span class="cjnt">"${esc(h.msg)}"</span>`:''}${h.ai?`<small>Cikgu Hero dah cuba: ${esc(h.ai.slice(0,160))}${h.ai.length>160?'…':''}</small>`:''}</div><div class="cjp-a"><button class="mini hpyes" data-blp="hack|${h.id}">Dah tolong ✓</button></div></div>`).join('')}</div>`}
/* kos Cikgu Hero (token sebenar) untuk satu tarikh atau senarai tarikh */
function blAiUse(days){const Q=((WL()['p-maliq-aiq']||{}).q)||[],A=blA(),R=((WL()['sb-keyr']||{}).r)||{},u={n:0,tok:0,lo:0,mid:0,hi:0};
  Q.filter(r=>days.includes(iso(new Date(r.t)))).forEach(r=>{const a=A[r.id];if(!a)return;u.n++;u.tok+=+a.tok||0;const t=BL_TIER(+a.tok||0);if(t)u[t]++});
  Object.values(R).filter(r=>days.includes(iso(new Date(r.t)))&&r.tok).forEach(r=>{u.n++;u.tok+=+r.tok;u[BL_TIER(+r.tok)]++});return u}
function blAiLine(days,lab){const u=blAiUse(days);return`<p class="bltokl">🤖 Cikgu Hero ${lab}: ${u.n?`${u.n} kali · ${u.tok.toLocaleString('en')} token · ${u.lo?wtok('lo')+u.lo+' ':''}${u.mid?wtok('mid')+u.mid+' ':''}${u.hi?wtok('hi')+u.hi:''}`:'belum guna (0 token)'}</p>`}
const blTokLegend=()=>`<p class="bltokl">${blTok('lo','bawah 2,000')} ${blTok('mid','2,000–6,000')} ${blTok('hi','lebih 6,000')} ${blTok(null,'0 token')}</p>`;
/* ringkasan belajar untuk kad sahkan dan laporan */
function blDayStudy(d){const P=blS();return{sb:(P.s||[]).filter(x=>x.d===d),lt:(P.lt||[]).filter(x=>x.d===d)}}
function blStudyRows(d){const{sb,lt}=blDayStudy(d);if(!sb.length&&!lt.length)return'';const op=BLP.st===d;
  return`<div class="blst"><button class="lk" data-blp="st|${d}">${op?'▾':'▸'} Misi Otak: ${sb.map(x=>`${esc(x.bkn)} m/s ${esc(x.pg)} ${x.ok}/${x.n}`).concat(lt.map(x=>`Latihan ${esc(BL_SN(x.sub))} ${x.ok}/${x.n}`)).join(' · ')}</button>
   ${op?sb.map(x=>x.items.filter(z=>!z.ok).map(z=>`<p class="note">✗ ${esc(x.bkn)} s.${esc(z.n)}: jawab "${esc(z.ans)}", betul "${esc(z.cor)}"${z.ex?' · '+esc(z.ex.slice(0,140)):''}</p>`).join('')).join('')+lt.map(x=>(x.wq||[]).map(z=>`<p class="note">✗ ${esc(z.q)} · jawab "${esc(z.ans)}", betul "${esc(z.a)}"</p>`).join('')).join(''):''}</div>`}
async function blKeyUpload(){const n=BLP.n.trim();if(!n){toast('Tulis nama buku dulu.');return}
  const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.multiple=true;
  inp.onchange=async()=>{const fs=[...(inp.files||[])].slice(0,12);if(!fs.length)return;BLP.busy=true;BLP.msg='';render(true);
    try{const A=await window.claude.use('assets'),ids=[];
      for(const f of fs){const sm=await blShrink(f);const r=await A.upload(sm);ids.push(r.id)}
      const ex=blKeys().find(k=>k.n.toLowerCase()===n.toLowerCase()),bk=ex?ex.id:n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,30)||newId();
      const Q=wdoc('sb-keyq',{q:[]});Q.q=Q.q||[];Q.q.push({id:newId(),t:Date.now(),bk,n,img:ids,w:hpWho()});Q.q=Q.q.slice(-30);wsave('sb-keyq');
      BLP.msg=ids.length+' gambar dihantar. Mac mini baca dalam 1–3 minit.';BLP.n=''}
    catch(e){BLP.msg='Tak berjaya hantar: '+(e&&e.message||e)}
    BLP.busy=false;render(true)};inp.click()}
function blShrink(f){return new Promise(res=>{const img=new Image(),u=URL.createObjectURL(f);img.onload=()=>{const m=2200,s=Math.min(1,m/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  c.toBlob(b=>{URL.revokeObjectURL(u);res(b?new File([b],'jawapan-'+Date.now()+'.jpg',{type:'image/jpeg'}):f)},'image/jpeg',.85)};img.onerror=()=>res(f);img.src=u})}
function blpClick(b,d){if(d.blp==null)return false;const[a,x]=d.blp.split('|'),R=()=>(render(true),true);if(wkid())return R();
  const nEl=document.getElementById('blp-n');if(nEl)BLP.n=nEl.value;
  if(a==='snap'){blKeyUpload();return true}
  if(a==='kview'){BLP.view=BLP.view===x?'':x;return R()}
  if(a==='kdel'){if(BLP.del!==x){BLP.del=x;toast('Tekan "Buang buku ni" sekali lagi untuk buang.');return R()}const D=WL()['p-maliq-key-'+x];if(D){D.pg=null;D.del=1;wsave('p-maliq-key-'+x)}BLP.del='';BLP.view='';return R()}
  if(a==='hack'){const D=hpDoc();if(D){D.hlp=D.hlp||{};D.hlp[x]=Date.now();hpSaveD()}return R()}
  if(a==='st'){BLP.st=BLP.st===x?'':x;return R()}
  return R()}
window.blpClick=blpClick;
document.addEventListener('change',e=>{const t=e.target,k=t.dataset&&t.dataset.blk;if(!k||wkid())return;const[bk,p,q]=k.split('|'),D=WL()['p-maliq-key-'+bk];if(!D||!D.pg||!D.pg[p])return;D.pg[p][q]=t.value.trim();wsave('p-maliq-key-'+bk);toast('Disimpan')});
