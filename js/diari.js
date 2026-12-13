/* diari.js (2 Dis 2026): Diari Hero Maliq. Keputusan Mira: Maliq TAIP apa dia buat semalam (satu perenggan kecil, selang-seli BM / English),
 * Cikgu Hero bantu, kemudian tulisan tu dia CERITA depan kamera. Video dihias dalam iPad (0 token) bentuk Shorts 9:16 720×1280, had 90 saat,
 * disimpan ke Photos; Mama yang upload ke YouTube (public). Nama pertama + nombor episod sahaja dalam video, TIADA tarikh.
 *  - Percuma: soalan pancing, kiraan ayat, huruf besar, noktah, teleprompter, sticker ikut perkataan, bingkai, tajuk episod.
 *  - Token (Rendah, ~1,500): SATU semakan ejaan / ayat setiap diari (+ SATU lagi kalau ada perkataan baru lepas disemak) oleh Cikgu Hero (Mac mini cuti_push.py, k:'diari'); kira dalam had cj.ailim.
 *    Cikgu Hero tunjuk yang salah + petunjuk; Maliq betulkan sendiri. Lepas 2 cubaan baru ejaan betul ditunjuk.
 * Data (Code.gs tak berubah):
 *   well/p-maliq-dr     tablet: {e:{tarikh:{t,lg:'bm'|'en',tx,ck:{id}|{skip:1},fx:[perkataan salah],left:[belum betul],rec,sec,ep,sv}}}
 *   well/p-maliq-aiq/aia  permintaan / jawapan Cikgu Hero (kongsi dengan Misi Otak): q {k:'diari',lg,tx} → a {res:[{w,c,h}]}
 *   well/pts-maliq.dr   ibu bapa: {yt:{tarikh:link YouTube}}
 * Video TIDAK disimpan dalam app (hanya dalam Photos iPad).
 */
const DRK='maliq',DR_MAX=90,DR_W=720,DR_H=1280;
const DR={v:null,d:'',ai:0,tries:0,wait:null,tm:null};
const DC={on:0,st:null,vid:null,cv:null,mr:null,ch:[],ph:'idle',t0:0,blob:null,url:'',type:'',raf:0,ac:null,an:null,hero:null,stk:[],conf:[],err:''};
const DR_T={bm:{q:'Apa Maliq buat semalam?',ph:'Semalam saya…',nm:'Bahasa Melayu',
    asks:['Mula dengan "Semalam saya…". Maliq pergi mana?','Dengan siapa Maliq buat benda tu?','Apa yang paling seronok semalam?','Apa rasa Maliq masa tu? Gembira, penat, teruja?','Maliq makan apa semalam? Sedap tak?','Apa Maliq nak buat lagi lain kali?'],
    bye:['JUMPA ESOK!','SAMPAI JUMPA LAGI!','ITU SAJA HARI NI!','BABAI, HERO!','ESOK ADA CERITA BARU!','TERIMA KASIH TONTON!']},
  en:{q:'What did you do yesterday?',ph:'Yesterday I…',nm:'English',
    asks:['Start with "Yesterday I…". Where did you go?','Who was with you?','What was the most fun part?','How did you feel? Happy, tired, excited?','What did you eat yesterday? Was it yummy?','What do you want to do next time?'],
    bye:['SEE YOU TOMORROW!','BYE BYE, HEROES!','THAT IS ALL FOR TODAY!','SEE YOU NEXT TIME!','MORE STORIES TOMORROW!','THANKS FOR WATCHING!']}};
/* sticker ikut perkataan dalam diari (BM + English) */
const DR_STK={basikal:'🚲',bicycle:'🚲',bike:'🚲',cycling:'🚲',aiskrim:'🍦','ice':'🍦',icecream:'🍦',taman:'🌳',park:'🌳',playground:'🛝',bola:'⚽',football:'⚽',ball:'⚽',badminton:'🏸',
  renang:'🏊',berenang:'🏊',swim:'🏊',swimming:'🏊',kolam:'🏊',pool:'🏊',pantai:'🏖️',beach:'🏖️',hujan:'🌧️',rain:'🌧️',rainy:'🌧️',panas:'☀️',sunny:'☀️',hot:'☀️',
  makan:'🍽️',ate:'🍽️',eat:'🍽️',nasi:'🍚',rice:'🍚',ayam:'🍗',chicken:'🍗',burger:'🍔',pizza:'🍕',mee:'🍜',mi:'🍜',noodles:'🍜',roti:'🍞',bread:'🍞',kek:'🍰',cake:'🍰',
  biskut:'🍪',cookies:'🍪',coklat:'🍫',chocolate:'🍫',air:'🥤',milo:'🥤',susu:'🥛',milk:'🥛',buah:'🍎',fruit:'🍎',durian:'🍈',pisang:'🍌',banana:'🍌',tembikai:'🍉',
  buku:'📚',book:'📚',books:'📚',baca:'📖',read:'📖',membaca:'📖',lukis:'🎨',melukis:'🎨',draw:'🎨',drew:'🎨',painting:'🎨',warna:'🖍️',lego:'🧱',puzzle:'🧩',
  kucing:'🐱',cat:'🐱',ikan:'🐟',fish:'🐟',burung:'🐦',bird:'🐦',kereta:'🚗',car:'🚗',bas:'🚌',bus:'🚌',kapal:'✈️',plane:'✈️',keretapi:'🚆',train:'🚆',
  kedai:'🛒',shop:'🛒',pasar:'🛒',market:'🛒',mall:'🛍️',rumah:'🏠',home:'🏠',house:'🏠',masjid:'🕌',mosque:'🕌',solat:'🕌',mengaji:'📿',quran:'📿',sekolah:'🏫',school:'🏫',
  tidur:'😴',sleep:'😴',slept:'😴',mandi:'🚿',bath:'🚿',masak:'🍳',memasak:'🍳',cook:'🍳',cooked:'🍳',tolong:'💪',helped:'💪',help:'💪',kemas:'🧹',sapu:'🧹',clean:'🧹',cleaned:'🧹',
  main:'🎈',play:'🎈',played:'🎈',game:'🎮',games:'🎮',tablet:'📱',tv:'📺',kartun:'📺',cartoon:'📺',movie:'🎬',wayang:'🎬',lari:'🏃',run:'🏃',ran:'🏃',lompat:'🤸',jump:'🤸',
  gembira:'😄',happy:'😄',seronok:'🤩',fun:'🤩',excited:'🤩',teruja:'🤩',penat:'😮‍💨',tired:'😮‍💨',sedih:'😢',sad:'😢',takut:'😱',scared:'😱',lapar:'😋',hungry:'😋',sedap:'😋',yummy:'😋',
  musa:'👦',adik:'👦',brother:'👦',mama:'💜',bonda:'💜',mom:'💜',mum:'💜',papa:'💙',apak:'💙',dad:'💙',kawan:'🤝',friend:'🤝',friends:'🤝',nenek:'👵',atuk:'👴',grandma:'👵',grandpa:'👴',
  hadiah:'🎁',present:'🎁',birthday:'🎂',harijadi:'🎂',pokok:'🌱',plant:'🌱',bunga:'🌸',flower:'🌸',bintang:'⭐',star:'⭐',bulan:'🌙',moon:'🌙',sains:'🔬',science:'🔬',sifir:'✖️',matematik:'🔢',math:'🔢'};
/* perkataan yang Mama patut semak sebelum video dipost (video public) */
const DR_RISK=/\b(sekolah|sk|sjk|kafa|taman|jalan|jln|lorong|kampung|kg|blok|apartment|kondo|alamat|school|street|address|road)\b\s+[A-Za-z0-9]+|\b\d{7,}\b/gi;

/* ---------- data ---------- */
const drToday=()=>iso(new Date());
const drDoc=()=>(WL()['p-'+DRK+'-dr']||{}).e||{};
function drW(){const P=wdoc('p-'+DRK+'-dr',{});P.e=P.e||{};return P}
const drSave=()=>wsave('p-'+DRK+'-dr');
const drMe=()=>wkid()&&wme()===DRK;
const drLg=d=>Math.floor(new Date(d+'T12:00').getTime()/864e5)%2?'en':'bm';
const drEnt=()=>drW().e[DR.d];
const drSent=t=>(String(t||'').match(/[^.!?\n]+[.!?]*/g)||[]).map(s=>s.trim()).filter(s=>/[\p{L}]/u.test(s));
function drChk(t){const s=drSent(t),tx=String(t||'').trim();return{n:s.length,w:(tx.match(/[\p{L}\p{N}']+/gu)||[]).length,cap:s.length>0&&s.every(x=>{const c=(x.match(/\p{L}/u)||[''])[0];return c&&c===c.toUpperCase()}),dot:/[.!?]$/.test(tx)}}
const drOkC=c=>c.n>=3&&c.cap&&c.dot&&c.w>=12;
const drHas=(tx,w)=>{try{return new RegExp('(^|[^\\p{L}\\p{N}])'+String(w).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^\\p{L}\\p{N}])','iu').test(tx)}catch(_){return false}};
const drRisk=tx=>[...new Set((String(tx||'').match(DR_RISK)||[]).map(s=>s.trim()))];
const drEpNext=()=>Object.values(drDoc()).reduce((m,e)=>Math.max(m,+e.ep||0),0)+1;
const drTitle=e=>{const s=(drSent(e.tx)[0]||'').replace(/[.!?]+$/,'');return'Diari Maliq #'+(e.ep||'?')+': '+(s.length>58?s.slice(0,56).replace(/\s+\S*$/,'')+'…':s)};
function drStkFor(tx){const out=[],seen={},ws=String(tx||'').toLowerCase().match(/[\p{L}]+/gu)||[];ws.forEach((w,i)=>{const e=DR_STK[w];if(e&&!seen[e]&&out.length<7){seen[e]=1;out.push({e,p:i/Math.max(1,ws.length)})}});return out}

/* ---------- panel penuh skrin (gaya sama dengan Misi Otak) ---------- */
function drOpen(v){if(!drMe()){toast('Diari Hero dibuat di tablet Maliq.');return}
  const d=drToday(),P=drW(),E=P.e[d]=P.e[d]||{t:Date.now(),lg:drLg(d),tx:''};DR.d=d;DR.tries=0;DR.wait=null;
  DR.v=(v==='v'||E.rec)&&E.ck&&drOkC(drChk(E.tx))&&!drNeed(E)?'ready':'write';
  let el=document.getElementById('drv');
  if(!el){el=document.createElement('div');el.id='drv';el.className='blv drv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.appendChild(el);
    el.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(b&&b.dataset.dr)drAct(b.dataset.dr)});
    el.addEventListener('input',e=>{e.stopPropagation();if(e.target.id==='drta'){const E2=drEnt();if(E2){E2.tx=e.target.value.slice(0,600);drTicks()}}});
    el.addEventListener('paste',e=>{if(e.target.id==='drta'){e.preventDefault();toast('Taip sendiri ya, hero!')}})}
  drDraw();if(E.ck&&E.ck.id&&!E.fx&&drOkC(drChk(E.tx)))drPoll(E.ck.id)}   /* 3 Dis: semakan ejaan tertunda disambung walaupun dibuka dari blok kamera */
function drClose(){drCamOff();clearInterval(DR.tm);DR.wait=null;const E=DR.d&&drDoc()[DR.d];if(E&&drMe()){if(!E.tx&&!E.rec)delete drW().e[DR.d];drSave()}
  const el=document.getElementById('drv');if(el)el.remove();DR.v=null;render(true)}
const drTickH=c=>`<span class="${c.n>=3?'ok':''}">${Math.min(c.n,9)} / 3 ayat</span><span class="${c.cap?'ok':''}">Huruf besar di mula ayat</span><span class="${c.dot?'ok':''}">Noktah di hujung</span><span class="${c.w>=12?'ok':''}">${c.w} perkataan</span>`;
function drTicks(){const E=drEnt(),c=drChk(E.tx),t=document.getElementById('drticks'),g=document.getElementById('drgo');if(t)t.innerHTML=drTickH(c);if(g){g.disabled=!drOkC(c);const l=drGoL(E);if(g.dataset.l!==l){g.dataset.l=l;g.innerHTML=l}}}
const drPaper=(tx,bad)=>{let h=esc(tx);(bad||[]).forEach(r=>{try{h=h.replace(new RegExp('(^|[^\\p{L}\\p{N}])('+esc(r.w).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?=$|[^\\p{L}\\p{N}])','giu'),'$1<u>$2</u>')}catch(_){}});return`<div class="drpaper">${h.replace(/\n/g,'<br>')}</div>`};
const drTa=E=>`<textarea id="drta" class="drta" rows="6" maxlength="600" autocomplete="off" autocorrect="off" autocapitalize="sentences" spellcheck="false" placeholder="${esc(DR_T[E.lg].ph)}" data-autofocus>${esc(E.tx)}</textarea>`;
function drBad(E){const a=(typeof blA==='function'?blA():{})[(E.ck||{}).id];return a&&a.res?a.res.filter(r=>r&&r.w&&drHas(E.tx,r.w)):[]}
/* 14 Dis 2026 (Mira pilih B): ayat diubah lepas disemak = SATU semakan lagi setiap diari (E.c2). E.cx = tulisan yang dah disemak.
   Perkataan baru sahaja dikira; pembetulan yang Cikgu Hero minta tak dikira, jadi betulkan ejaan tak guna token. */
const drWs=s=>String(s||'').toLowerCase().match(/[\p{L}']+/gu)||[];
function drNeed(E){if(!E||!E.cx||E.c2||!E.ck||!E.ck.id||!E.fx||typeof blAiToday!=='function'||blAiToday()>=blAiLim())return false;
  const a=blA()[E.ck.id],ok=new Set(drWs(E.cx));((a&&a.res)||[]).forEach(x=>drWs(x&&x.c).forEach(w=>ok.add(w)));return drWs(E.tx).some(w=>!ok.has(w))}
const drGoL=E=>E.ck&&!drNeed(E)?'SETERUSNYA ›':E.ck?'SEMAK AYAT BARU ✨ '+blTok('lo'):'CIKGU HERO SEMAK ✨';
function drDraw(){const el=document.getElementById('drv');if(!el)return;const v=DR.v,E=drEnt();if(!E)return;
  if(v==='cam'&&document.getElementById('drcv'))return drCamUI();
  const T=DR_T[E.lg],f=document.activeElement&&document.activeElement.id;let b='';
  if(v==='write'){const c=drChk(E.tx);
    b=blSays('talk',`<b>${esc(T.q)}</b> ${esc(T.asks[DR.ai%T.asks.length])}`)+`<div class="drhead"><span class="drlg">Hari ni: ${T.nm}</span><button class="lk" data-dr="tip">💡 Bagi idea lain</button></div>`+drTa(E)+
     `<div class="drticks" id="drticks">${drTickH(c)}</div><p class="note">Tulis sekurang-kurangnya 3 ayat tentang semalam.</p>
      <button class="drgo" id="drgo" data-dr="check" ${drOkC(c)?'':'disabled'}>${drGoL(E)}</button>${E.ck?'':'<div class="drtokr">'+blTok('lo','sekali setiap diari')+'</div>'}`}
  else if(v==='wait'){b=blWaitBox().replace(/<p class="note">.*?<\/p>/,'')+(DR.wait&&DR.wait.late?`<p class="note">Lambat sikit. Mac mini mungkin sibuk.</p><button class="drgo" data-dr="skip">TERUSKAN TANPA SEMAKAN ›</button>`:'<p class="note">Biasanya 10 hingga 40 saat.</p>')}
  else if(v==='fix'){const bad=drBad(E);
    b=blSays(bad.length?'point':'cheer',bad.length?`<b>${bad.length} tempat nak dibaiki.</b> Betulkan dalam kotak, lepas tu tekan semak lagi.`:`<b>${esc(blLine('win'))}</b> Tiada yang salah!`)+drPaper(E.tx,bad)+
     bad.map(r=>`<div class="drhint"><b>${esc(r.w)}</b><span>${esc(r.h||'Cuba semak ejaan perkataan ni.')}${DR.tries>=2&&r.c?` Ejaan betul: <b>${esc(r.c)}</b>`:''}</span></div>`).join('')+
     (bad.length?drTa(E)+`<button class="drgo" data-dr="recheck">DAH BETULKAN, SEMAK LAGI ${blTok(null)}</button>${DR.tries>=2?'<button class="btn ghost" data-dr="go|1">Teruskan dulu, latih nanti</button>':''}`:`<button class="drgo" data-dr="go">${drGoL(E)}</button>`)}
  else if(v==='ready'){if(DR.d===drToday()&&E.ck&&drOkC(drChk(E.tx)))cjAuto('dw','',1);b=blSays('cheer',`<b>${esc(blLine('win'))}</b> Sekarang cerita apa yang Maliq tulis depan kamera, macam pembaca berita!`)+drPaper(E.tx)+
     (E.rec?`<p class="${E.sv?'cjok':'note'}">${E.sv?`✓ Episod ${E.ep} dah dirakam dan disimpan.`:`Episod ${E.ep} pernah dirakam tapi belum disimpan ke Photos. Rakam semula, lepas tu tekan SIMPAN.`}</p>`:'')+
     `<button class="drgo" data-dr="cam">🎥 ${E.rec?'RAKAM SEMULA':'CERITA DEPAN KAMERA'}</button><button class="btn ghost" data-dr="edit">✎ Ubah tulisan</button><div class="drtokr">${blTok(null,'kamera dan hiasan')}</div>`}
  else if(v==='cam'){b=`<div class="drstage"><canvas id="drcv" width="${DR_W}" height="${DR_H}"></canvas><div class="drtele" id="drtele"><div id="drtin"></div></div><div class="drcount" id="drcnt" hidden></div><span class="drrec" id="drrec" hidden></span><div class="drvu" aria-hidden="true"><i id="drvu"></i></div></div>
     <p class="drst" id="drst">Membuka kamera…</p><button class="drgo" id="drmain" data-dr="rec" disabled>● MULA RAKAM</button>
     <div class="drctl"><button data-dr="spd|-10" aria-label="Teks lebih perlahan">🐢</button><span id="drspd"></span><button data-dr="spd|10" aria-label="Teks lebih laju">🐇</button><button data-dr="lvl" id="drlvl"></button></div>
     <button class="btn ghost" data-dr="camback">‹ Balik</button>`}
  else if(v==='done'){b=blSays('cheer',`<b>Episod ${E.ep} siap!</b> ${DC.raw?'Video dirakam tanpa hiasan (iPad ni tak benarkan hiasan).':'Tengok dulu, kalau puas hati <b>SIMPAN KE PHOTOS</b>. Misi siap lepas video disimpan.'}`)+
     `<video class="drvid" src="${DC.url}" controls playsinline></video><button class="drgo" data-dr="savevid">⬇ SIMPAN KE PHOTOS</button><p class="note">Dalam senarai yang keluar, pilih <b>Save Video</b>. Lepas tu bagitahu Mama untuk post.</p>
      <div class="cjrow"><button class="btn ghost" data-dr="cam">↺ Rakam semula</button><button class="btn" data-dr="close">Siap</button></div>`}
  el.innerHTML=`<div class="blin"><div class="blbar"><b>DIARI HERO</b><button class="blx" data-dr="close" aria-label="Tutup">✕</button></div>${b}</div>`;
  const x=document.getElementById(f==='drta'?'drta':'')||(v==='write'||v==='fix'?el.querySelector('[data-autofocus]'):null);if(x){setTimeout(()=>{x.focus();try{const n=x.value.length;x.setSelectionRange(n,n)}catch(_){}},40)}
  if(v==='cam')drCamUI()}

/* ---------- Cikgu Hero semak (sekali setiap diari) ---------- */
function drAsk(){const E=drEnt();if(typeof blQW!=='function'||blAiToday()>=blAiLim()){E.ck={skip:1};drSave();DR.v='ready';return drDraw()}
  const id=newId(),P=blQW();P.q.push({id,t:Date.now(),k:'diari',lg:E.lg,tx:E.tx});P.q=P.q.slice(-80);wsave('p-maliq-aiq');if(E.ck)E.c2=1;delete E.fx;E.cx=E.tx;E.ck={id};drSave();drPoll(id)}
/* tunggu jawapan semakan; juga disambung bila Diari dibuka semula sebelum jawapan sampai (3 Dis 2026) */
function drPoll(id){DR.wait={id,t0:Date.now()};DR.v='wait';drDraw();clearInterval(DR.tm);
  const got=()=>{const a=blA()[id];if(!a)return false;clearInterval(DR.tm);DR.wait=null;const E2=drEnt();E2.fx=(a.res||[]).map(r=>String(r.w||'')).filter(Boolean).slice(0,8);drSave();DR.tries=0;DR.v='fix';drDraw();return true};
  if(got())return;
  DR.tm=setInterval(()=>{const w=DR.wait;if(!w||w.id!==id||DR.v!=='wait'){clearInterval(DR.tm);return}
    if(got())return;if(!w.late&&Date.now()-w.t0>120000){w.late=1;drDraw()}try{HS.pullNow&&HS.pullNow()}catch(_){}},3000)}
function drAct(k){const[a,x]=k.split('|'),E=drEnt();if(!E)return;
  if(a==='close'){if(DR.v==='done'&&DC.blob&&!E.sv&&!confirm('Video belum disimpan ke Photos. Kalau tutup sekarang, video ni hilang. Tutup juga?'))return;return drClose()}
  if(a==='tip'){DR.ai++;return drDraw()}
  if(a==='check'){if(!drOkC(drChk(E.tx)))return;E.t=E.t||Date.now();drSave();if(!E.ck)return drAsk();if(E.ck.id&&!E.fx)return drPoll(E.ck.id);if(drNeed(E))return drAsk();DR.tries=0;DR.v=drBad(E).length?'fix':'ready';return drDraw()}
  if(a==='skip'){clearInterval(DR.tm);DR.wait=null;DR.v='ready';return drDraw()}
  if(a==='recheck'){DR.tries++;drSave();if(!drOkC(drChk(E.tx)))toast('Semak ayat, huruf besar dan noktah juga.');return drDraw()}
  if(a==='go'){if(!drOkC(drChk(E.tx))){toast('Perlu 3 ayat, huruf besar dan noktah dulu.');DR.v='write';return drDraw()}if(x!=='1'&&drNeed(E))return drAsk();E.left=drBad(E).map(r=>r.w);drSave();DR.v='ready';drDraw();cjAuto('dw');return}
  if(a==='edit'){DR.v='write';return drDraw()}
  if(a==='cam'){drCamOff();DR.v='cam';drDraw();return drCamOn()}
  if(a==='camback'){drCamOff();DR.v='ready';return drDraw()}
  if(a==='rec'){if(DC.ph==='idle')drCount();else if(DC.ph==='rec')drStop();return}
  if(a==='spd'){DC.wpm=Math.max(40,Math.min(160,(DC.wpm||drWpm())+(+x)));try{localStorage.setItem('hs:drwpm',DC.wpm)}catch(_){}return drCamUI()}
  if(a==='lvl'){DC.lvl=DC.lvl===2?1:2;try{localStorage.setItem('hs:drlvl',DC.lvl)}catch(_){}return drCamUI()}
  if(a==='savevid')return drSaveVid()}

/* ---------- kamera + hiasan (canvas 720×1280, dirakam terus) ---------- */
const drWpm=()=>{try{return+localStorage.getItem('hs:drwpm')||80}catch(_){return 80}};
function drTeleText(E){if(DC.lvl!==2)return esc(E.tx);return drSent(E.tx).map(s=>'• '+esc(s.split(/\s+/).slice(0,3).join(' '))+' …').join('<br>')}
function drCamUI(){const E=drEnt(),g=id=>document.getElementById(id);if(!E||!g('drcv'))return;if(DC.wpm==null)DC.wpm=drWpm();if(DC.lvl==null){try{DC.lvl=+localStorage.getItem('hs:drlvl')||1}catch(_){DC.lvl=1}}
  g('drtin').innerHTML=drTeleText(E);g('drspd').textContent='Laju teks '+DC.wpm;g('drlvl').textContent=DC.lvl===2?'Tahap 2: isi penting':'Tahap 1: teks penuh';
  const m=g('drmain');m.disabled=!DC.on||DC.ph==='count'||DC.ph==='outro';m.textContent=DC.ph==='rec'?'■ BERHENTI':DC.ph==='outro'?'Menyimpan…':'● MULA RAKAM';m.classList.toggle('stop',DC.ph==='rec');
  g('drst').textContent=DC.err||(!DC.on?'Membuka kamera…':DC.ph==='rec'?'Pandang lensa, cakap kuat dan jelas!':DC.ph==='count'?'Sedia…':'Berdiri tegak, senyum. Teks ada di atas, dekat lensa.')}
async function drCamOn(){DC.err='';DC.ph='idle';DC.blob=null;if(DC.url){try{URL.revokeObjectURL(DC.url)}catch(_){}DC.url=''}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof MediaRecorder==='undefined'){DC.err='Tablet ni tak boleh rakam dalam app. Bagitahu Mama.';return drCamUI()}
  try{DC.st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}},audio:{echoCancellation:true,noiseSuppression:true}})}
  catch(e){DC.err=e&&e.name==='NotAllowedError'?'Kamera tak dibenarkan. Minta Mama benarkan kamera dan mikrofon untuk app ni.':'Kamera tak dapat dibuka ('+((e&&e.name)||'ralat')+').';return drCamUI()}
  if(DR.v!=='cam'){drCamOff();return}
  DC.vid=document.createElement('video');DC.vid.playsInline=true;DC.vid.muted=true;DC.vid.srcObject=DC.st;try{await DC.vid.play()}catch(_){}
  DC.cv=document.getElementById('drcv');if(!DC.cv)return drCamOff();
  try{document.fonts&&document.fonts.load('60px Bangers')}catch(_){}
  if(!DC.hero&&typeof blHero==='function'){const im=new Image();im.onload=()=>DC.hero=im;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(blHero('wave').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="280" height="330" '))}
  try{const AC=window.AudioContext||window.webkitAudioContext;DC.ac=new AC();DC.an=DC.ac.createAnalyser();DC.an.fftSize=512;DC.ac.createMediaStreamSource(DC.st).connect(DC.an);DC.buf=new Uint8Array(DC.an.fftSize)}catch(_){DC.an=null}
  DC.on=1;drCamUI();cancelAnimationFrame(DC.raf);DC.raf=requestAnimationFrame(drFrame)}
function drCamOff(){cancelAnimationFrame(DC.raf);clearInterval(DC.ct);try{if(DC.mr&&DC.mr.state!=='inactive'){DC.mr.onstop=null;DC.mr.stop()}}catch(_){}
  try{DC.st&&DC.st.getTracks().forEach(t=>t.stop())}catch(_){}try{DC.ac&&DC.ac.close()}catch(_){}
  DC.on=0;DC.st=null;DC.vid=null;DC.cv=null;DC.mr=null;DC.ac=null;DC.an=null;DC.ph='idle'}
function drCount(){let n=3;DC.ph='count';const c=document.getElementById('drcnt');c.hidden=false;c.textContent=n;drCamUI();
  DC.ct=setInterval(()=>{n--;if(n>0){c.textContent=n;return}clearInterval(DC.ct);c.hidden=true;drRecStart()},900)}
function drRecStart(){const E=drEnt();DC.ch=[];DC.raw=0;let vt=null;
  try{const cs=DC.cv.captureStream?DC.cv.captureStream(30):null;vt=cs&&cs.getVideoTracks()[0]}catch(_){}
  if(!vt){vt=DC.st.getVideoTracks()[0];DC.raw=1}
  const ms=new MediaStream([vt].concat(DC.st.getAudioTracks())),mt=['video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(m=>{try{return MediaRecorder.isTypeSupported(m)}catch(_){return false}});
  try{DC.mr=new MediaRecorder(ms,Object.assign({videoBitsPerSecond:3000000},mt?{mimeType:mt}:{}))}catch(_){try{DC.mr=new MediaRecorder(ms)}catch(e){DC.err='Rakaman tak dapat dimulakan. Bagitahu Mama.';DC.ph='idle';return drCamUI()}}
  DC.mr.ondataavailable=e=>{if(e.data&&e.data.size)DC.ch.push(e.data)};DC.mr.onstop=drRecDone;DC.mr.onerror=()=>{DC.err='Rakaman terhenti. Cuba lagi.';DC.ph='idle';drCamUI()};
  DC.ep=E.ep||drEpNext();DC.stk=drStkFor(E.tx);DC.dur=Math.min(DR_MAX-4,Math.max(8,(drChk(E.tx).w/(DC.wpm||80))*60));DC.conf=[];
  DC.t0=performance.now();DC.ph='rec';DC.mr.start(1000);drCamUI()}
function drStop(){if(DC.ph!=='rec')return;DC.ph='outro';DC.t1=performance.now();DC.sec=Math.round((DC.t1-DC.t0)/1000);
  DC.conf=Array.from({length:70},()=>({x:Math.random()*DR_W,y:-Math.random()*400,v:5+Math.random()*9,r:Math.random()*6,s:8+Math.random()*12,c:['#FFD23F','#E8443A','#2F6BD8','#2FA36B','#fff'][Math.floor(Math.random()*5)]}));
  drCamUI();setTimeout(()=>{try{DC.mr&&DC.mr.state!=='inactive'&&DC.mr.stop()}catch(_){drRecDone()}},1800)}
function drRecDone(){const E=drEnt(),type=(DC.mr&&DC.mr.mimeType)||(DC.ch[0]&&DC.ch[0].type)||'video/mp4';if(!DC.ch.length){DC.err='Tiada video dirakam. Cuba lagi.';DC.ph='idle';return drCamUI()}
  DC.blob=new Blob(DC.ch,{type});DC.type=type;DC.url=URL.createObjectURL(DC.blob);const raw=DC.raw,ep=DC.ep,sec=DC.sec;drCamOff();DC.raw=raw;
  if(E){E.ep=ep;E.rec=Date.now();E.sec=sec;E.sv=0;drSave()}DR.v='done';drDraw()}   /* 13 Dis: misi kamera ditanda siap selepas video DISIMPAN (drSaveVid), bukan sebaik habis rakam */
async function drSaveVid(){if(!DC.blob)return;const E=drEnt(),ext=/mp4/.test(DC.type)?'mp4':'webm',f=new File([DC.blob],'diari-maliq-ep'+(E.ep||1)+'.'+ext,{type:DC.type.split(';')[0]}),ok=()=>{const baru=!E.sv;E.sv=1;drSave();toast('Disimpan. Bagitahu Mama, video dah sedia!');drDraw();if(baru)cjAuto('dv')};
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});ok()}catch(e){if(!e||e.name!=='AbortError')toast('Tak dapat simpan. Cuba sekali lagi.')}return}
  const a=document.createElement('a');a.href=DC.url;a.download=f.name;document.body.appendChild(a);a.click();a.remove();ok()}
/* satu frame: video (cermin, potong 9:16) + hiasan */
function drFrame(now){if(!DC.on||!DC.cv)return;DC.raf=requestAnimationFrame(drFrame);const c=DC.cv.getContext('2d'),W=DR_W,H=DR_H,v=DC.vid,E=drEnt();
  if(v&&v.videoWidth){const s=Math.max(W/v.videoWidth,H/v.videoHeight),dw=v.videoWidth*s,dh=v.videoHeight*s;c.save();c.translate(W,0);c.scale(-1,1);c.drawImage(v,(W-dw)/2,(H-dh)/2,dw,dh);c.restore()}else{c.fillStyle='#223';c.fillRect(0,0,W,H)}
  const rec=DC.ph==='rec'||DC.ph==='outro',t=rec?(now-DC.t0)/1000:0,ep=DC.ep||(E&&E.ep)||drEpNext();
  /* tajuk: besar di tengah pada saat pertama, kemudian mengecil jadi jalur nama di bawah */
  const k=rec?Math.min(1,Math.max(0,(t-.9)/.5)):1,ez=k*k*(3-2*k),sc=1.42-.42*ez,cy=H*.42+(H*.74-H*.42)*ez;
  c.save();c.translate(W/2,cy);c.scale(sc,sc);c.rotate(-.035);c.fillStyle='#1B1B1F';drRR(c,-232,-52,472,112,18);c.fill();c.fillStyle='#FFD23F';drRR(c,-240,-60,472,112,18);c.fill();c.lineWidth=5;c.strokeStyle='#1B1B1F';c.stroke();
  c.fillStyle='#E8443A';c.font='62px Bangers, Impact, sans-serif';c.textAlign='left';c.textBaseline='middle';c.lineWidth=7;c.strokeText('DIARI MALIQ',-218,-6);c.fillText('DIARI MALIQ',-218,-6);
  c.fillStyle='#1B1B1F';c.font='34px Bangers, Impact, sans-serif';c.textAlign='right';c.fillText('EP '+ep,214,-2);c.restore();
  if(rec){
    /* sticker ikut perkataan */
    const P=[[130,330],[590,400],[120,640],[600,690],[150,880],[580,250],[110,470]];
    DC.stk.forEach((s,i)=>{const at=1.8+s.p*DC.dur,a=t-at;if(a<0||a>3.2)return;const z=a<.35?1.25*Math.sin(a/.35*Math.PI/2):a>2.8?Math.max(0,(3.2-a)/.4):1+.06*Math.sin(a*6);
      c.save();c.translate(P[i%P.length][0],P[i%P.length][1]);c.rotate(.18*Math.sin(a*3+i));c.scale(z,z);c.font='118px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s.e,0,0);c.restore()});
    /* Cikgu Hero melambai pada 3 saat pertama dan masa penutup */
    const hs=DC.ph==='outro'?Math.min(1,(now-DC.t1)/350):t<3?Math.min(1,t/.35):Math.max(0,1-(t-3)/.35);
    if(DC.hero&&hs>0){c.save();c.translate(96,H*.86+(1-hs)*260);c.rotate(.07*Math.sin(now/170));c.drawImage(DC.hero,-84,-198,168,198);c.restore()}
    if(DC.ph==='outro'){const o=(now-DC.t1)/1000,T=DR_T[(E&&E.lg)||'bm'].bye,txt=T[ep%T.length],z=Math.min(1,o/.3);
      DC.conf.forEach(p=>{p.y+=p.v;p.r+=.2;c.save();c.translate(p.x,p.y);c.rotate(p.r);c.fillStyle=p.c;c.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);c.restore()});
      c.save();c.translate(W/2,H*.3);c.scale(z,z);c.rotate(.03);c.font='78px Bangers, Impact, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=12;c.strokeStyle='#1B1B1F';c.fillStyle='#fff';drWrap(c,txt,W-90,84);c.restore()}
    if(DC.ph==='rec'){const r=document.getElementById('drrec'),left=DR_MAX-Math.floor(t);if(r){r.hidden=false;r.textContent='● '+Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0')+(left<=10?' · '+left+' s lagi':'')}
      const ti=document.getElementById('drtin'),tb=document.getElementById('drtele');if(ti&&tb){const ov=Math.max(0,ti.scrollHeight-tb.clientHeight+12);ti.style.transform='translateY('+(-ov*Math.min(1,Math.max(0,(t-1.5)/DC.dur))).toFixed(1)+'px)'}
      if(t>=DR_MAX-1.8)drStop()}}
  else{const r=document.getElementById('drrec');if(r)r.hidden=true}
  if(DC.an){DC.an.getByteTimeDomainData(DC.buf);let s=0;for(let i=0;i<DC.buf.length;i++){const x=(DC.buf[i]-128)/128;s+=x*x}const lv=Math.min(1,Math.sqrt(s/DC.buf.length)*5),m=document.getElementById('drvu');if(m){m.style.height=(lv*100).toFixed(0)+'%';m.className=lv>.22?'ok':''}}}
function drRR(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function drWrap(c,t,mw,lh){const ws=t.split(' '),L=[];let l='';ws.forEach(w=>{const x=l?l+' '+w:w;if(c.measureText(x).width>mw&&l){L.push(l);l=w}else l=x});if(l)L.push(l);L.forEach((s,i)=>{const y=(i-(L.length-1)/2)*lh;c.strokeText(s,0,y);c.fillText(s,0,y)})}

/* ---------- kad ibu bapa (Kids › Maliq, dan A+ › Diari Hero) ---------- */
function drCard(){const e=drDoc(),ds=Object.keys(e).filter(d=>e[d]&&(e[d].tx||e[d].rec)).sort().reverse(),D=(hpDoc()||{}).dr||{},yt=D.yt||{},all=S.open&&S.open.drall;
  const row=d=>{const x=e[d],rk=drRisk(x.tx),pr=[...new Set((x.left||[]).concat(x.fx||[]))];
    return`<div class="drk"><div class="drkh"><b>${esc(dm(new Date(d+'T12:00')))}</b><span class="drlg">${x.lg==='en'?'English':'BM'}</span>${x.ck?'<span class="drchip ok">Disemak</span>':'<span class="drchip">Draf</span>'}${x.rec?`<span class="drchip ok">Ep ${x.ep} dirakam${x.sec?' · '+x.sec+' s':''}</span>`:''}${yt[d]?'<span class="drchip yt">Dah post</span>':''}</div>
     <p class="drkt">${esc(x.tx||'')}</p>${pr.length?`<p class="note">Ejaan untuk dilatih: ${pr.map(esc).join(', ')}</p>`:''}${rk.length?`<p class="drwarn">⚠ Semak sebelum post (video public): ${rk.map(esc).join(' · ')}</p>`:''}
     ${x.rec?`<div class="drpost"><p class="note">Tajuk: <b>${esc(drTitle(x))}</b></p><div class="acts"><button class="btn ghost sm" data-dr="cp|t|${d}">Salin tajuk</button><button class="btn ghost sm" data-dr="cp|d|${d}">Salin penerangan</button></div>
       ${yt[d]?`<p class="note">Link: ${esc(yt[d])} <button class="lk" data-dr="ytx|${d}">buang</button></p>`:`<div class="drytr"><input class="txt" id="dr-yt-${d}" inputmode="url" autocomplete="off" placeholder="Tampal link YouTube lepas post"><button class="btn sm" data-dr="yt|${d}">Dah post</button></div>`}</div>`:''}</div>`};
  return`<div class="card drpar" data-ck="drk"><div class="head"><h2>Diari Hero Maliq</h2><span class="tot">${ds.filter(d=>e[d].rec).length} episod</span></div>
   ${ds.length?ds.slice(0,all?60:3).map(row).join('')+(ds.length>3?`<button class="lk" data-dr="all">${all?'Tunjuk 3 terkini sahaja':'Tunjuk semua ('+ds.length+')'}</button>`:''):'<p class="note">Belum ada diari. Maliq tulis dalam tab A+ › Diari Hero, kemudian cerita depan kamera. Video disimpan dalam Photos iPad dia; Mama yang upload ke YouTube.</p>'}
   <p class="note">Video hanya ada nama pertama dan nombor episod, tiada tarikh. Semakan ejaan Cikgu Hero: ${blTok('lo','sekali setiap diari')}</p></div>`}
/* jubin dalam A+ (aplus.js apHome) */
function drTiles(me){const e=drDoc(),t=e[drToday()]||{},n=Object.values(e).filter(x=>x.rec).length,lg=DR_T[drLg(drToday())].nm;
  return`<button class="apworld drtile" data-dr="${me?'open':'pv'}" style="background:#BFEFD0">${typeof apTh==='function'?apTh('diari'):''}<span class="apic dremo">📔</span><b>Diari Hero</b><small>${me?(t.rec?'Hari ni dah siap ✓':t.tx?'Sambung tulis':'Hari ni: '+lg):n+' episod · baca diari'}</small>${apBar(t.rec?100:t.ck?66:t.tx?33:0,'#E8443A')}</button>`+
   (me?`<button class="apworld drtile" data-dr="otak" style="background:#CFE9FF">${typeof apTh==='function'?apTh('otak'):''}<span class="apic dremo">🧠</span><b>Misi Otak</b><small>Semak buku atau latihan</small>${apBar(0,'#E8443A')}</button>`:'')}
function drClick(b,d){if(!d.dr)return false;const[a,x,y]=d.dr.split('|');
  if(a==='open'){drOpen(x);return true}
  if(a==='otak'){if(typeof blOpen==='function')blOpen('home');return true}
  if(a==='pv'){AP.v='diari';window.scrollTo(0,0);render(true);return true}
  if(a==='all'){S.open=S.open||{};S.open.drall=!S.open.drall;render(true);return true}
  if(a==='cp'){const e=drDoc()[y];if(!e)return true;const t=x==='t'?drTitle(e):e.tx+'\n\nDiari Maliq, episod '+e.ep+'.';
    try{navigator.clipboard.writeText(t).then(()=>toast('Disalin.'),()=>toast('Tak dapat salin.'))}catch(_){toast('Tak dapat salin.')}return true}
  if(a==='yt'||a==='ytx'){if(wkid())return true;const D=hpDoc();if(!D)return true;const R=D.dr=D.dr||{};R.yt=R.yt||{};
    if(a==='ytx')delete R.yt[x];else{const i=document.getElementById('dr-yt-'+x),v=i?i.value.trim():'';if(!/^https?:\/\/\S+$/.test(v)){toast('Tampal link YouTube dulu.');return true}R.yt[x]=v.slice(0,200)}
    hpSaveD();render(true);return true}
  return false}
