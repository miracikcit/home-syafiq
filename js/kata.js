/* ===== TAK FAHAM + TOPENG KATA (9 Dis 2026, Mira; lakaran https://claude.ai/artifact/4HJqtMV2huLrAndjNABtcz) =====
 * Butang TAK FAHAM dalam Misi Buku (skrin tulis + soalan): pilih soalan → tekan perkataan / tulis → maksud ikut soalan, TANPA jawapan.
 *  1) Kamus Hero (kamus.js): terus keluar, tiada had, 0 token. 2) AI Haiku effort low di Mac mini (cuti_push.py k:'kata', API atau `claude -p` mode cli): KT_Q (3, 11 Dis) kali setiap soalan sehari
 *     (kali ke-2 dan ke-3 notis "Cuba dulu", lepas tu Panggil Mama), KT_LIM sehari, dikira asing dari had Diari / Misi Otak. Jawapan disimpan, dibuka semula percuma.
 *  Jawapan bocor: ayat yang ada kunci soalan dibuang (ktSafe di sini untuk kamus, cuti_push.py untuk AI). Kunci TAK dihantar kepada AI.
 * Topeng Kata v2: pelajaran kata dasar → soalan ayat / kata dasar / ejaan → skrin penuh BETUL / SALAH dengan pecahan perkataan. Dalam soalan sebut "imbuhan", bukan "topeng". Imbuhan dikira ktImb (kod), bukan AI. 0 token.
 * Extra points: selepas setiap latihan (blok lt) tawaran 2 game berpusing (Topeng Kata / Eja Hero / Raksasa Sifir / Pop Quiz, ktPair), +2 setiap satu, terus masuk, luar had A+ (nc).
 * Data well/p-maliq-kata (tablet tulis): log:[{t,w,s:'k' kamus|'a' AI|'c' simpanan|'m' terus panggil Mama,b,ms,no,sj,h}], c:{soalan|perkataan:{m,c,m2,x,d}}, a:{soalan:{d,w:{perkataan:id}}},
 *   g:{perkataan:{ok:[tarikh],no:tarikh}}, r:{'tarikh|blok':{tp:masa,ej:masa}} (JANGAN buang r lama: mata dikira dari sini), p:{tarikh:[betul,jumlah,pusingan]}, l:[tarikh pelajaran kata dasar dah dibaca] */
const KT_LIM=20,KT_Q=3,KT_PT=2,KT_N=5;
const KTX={v:null,k:'',i:-1,only:0,pick:[],tx:'',a:null,w:'',more:0,err:'',id:'',t0:0,tm:0,pt:0,rec:null,mh:'',log:[]},KTG={el:null};
const KT_SJ={sn:'Sains',bm:'Bahasa Melayu',bi:'English',mt:'Matematik',pi:'Pendidikan Islam',jw:'Jawi'};
const ktNorm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9À-ɏ' -]+/g,' ').replace(/\s+/g,' ').trim();
const ktD=()=>WL()['p-maliq-kata']||{};
function ktW(){const P=wdoc('p-maliq-kata',{});P.log=P.log||[];['c','a','g','r','p'].forEach(k=>P[k]=P[k]||{});return P}
const ktSave=()=>wsave('p-maliq-kata');
/* gambar sebenar, bukan emoji (Mira 9 Dis): ktPh = foto perkataan (kamus sahaja), ktIc = foto kecil pada butang */
const ktPh=(g,c)=>g?`<img class="ktph ${c||''}" src="img/kt/${g}.webp" alt="" onerror="this.remove()">`:'',ktIc=k=>`<img class="ktic" src="img/kt/b-${k}.webp" alt="" onerror="this.remove()">`;
/* topeng: huruf pertama k, p, s, t menyorok */
function ktImb(b){const c=b[0];if(/^n[gy]/.test(b)||/[lmnrwy]/.test(c))return['me',b,''];if(/[bfv]/.test(c))return['mem',b,''];if(/[cdjz]/.test(c))return['men',b,''];
  const h={p:'mem',t:'men',s:'meny',k:'meng'}[c];return h?[h,b.slice(1),c]:['meng',b,'']}
const KT_L=[],KT_M={};
[KM_V,KM_W].forEach((T,vb)=>T.trim().split('\n').forEach(l=>{const p=l.split('|'),al=p[0].split(','),o={w:al[0],g:al[0].replace(/[^a-z0-9]+/g,'-'),m:p[1],c:p[2],m2:p[3],vb:!vb,d:p[4]||''};KT_L.push(o);al.forEach(a=>KT_M[a]=o)}));
function ktFind(w){w=ktNorm(w);if(!w)return null;if(KT_M[w])return KT_M[w];const b=w.replace(/(lah|nya|kah)$/,'');return b!==w&&b.length>2&&KT_M[b]||null}

/* ---------- soalan dalam halaman ---------- */
const ktClean=t=>String(t||'').replace(/\((gambar|rajah|picture)[^)]*\)/gi,' ').replace(/\s+/g,' ').trim();
function ktQs(){const{bid,ms,pg}=bxCur(),Q=(pg&&pg.q)||[];
  /* 11 Dis (Mira): soalan padankan / lukis berkongsi ayat arahan sama. Gambar soalan (teks "(Gambar: ...)") + pilihan dalam buku (pg.tx, OCR Apple percuma di Mac mini) jadikan setiap soalan berbeza */
  const base=q=>ktNorm(ktClean(q.q)),same=Q.length>1&&Q.every(x=>base(x)===base(Q[0])),T=Array.isArray(pg&&pg.tx)?pg.tx.map(String):[];
  return Q.map((q,i)=>{const a=ktClean(q.ar),t=ktClean(q.q);let full=!a||ktNorm(t).startsWith(ktNorm(a).slice(0,25))?t:ktNorm(a).includes(ktNorm(t))?a:a+' '+t;
  const key=q.a&&(q.ok||q.fx)?q.a:typeof bxKeyAns==='function'?bxKeyAns(bid,pg,q.no):'';
  const gm=String(q.q||'').match(/\((?:gambar|rajah|picture)\s*:?\s*([^)]*)\)/i),g=gm?gm[1].replace(/[.\s]+$/,'').trim():'';
  const o=Array.isArray(q.o)?q.o.map(String):[],ft=ktNorm(full),bx=!o.length&&(q.k==='buku'||same)?T.filter(l=>{const n=ktNorm(l);return n.length>2&&!ft.includes(n)}).slice(0,8):[];
  return{i,no:q.no||String(i+1),t:full||a||'Soalan '+(q.no||i+1),g,gi:q.gi||'',bx,o,A:String(key||''),k:bxKey(bid,ms)+'|'+i,bid,ms,sj:(pg&&pg.sj)||bxBook(bid).sj||''}})}
const ktCur=()=>ktQs()[KTX.i]||null;
const ktWords=q=>(q.t+(q.g?' ¶ §g '+q.g:'')+(q.o.length?' ¶ '+q.o.map(o=>o.replace(/^[A-D][.)]?\s+/,'')).join(' ¶ '):q.bx.length?' ¶ §p '+q.bx.join(' ¶ '):'')).split(/\s+/);
const KT_LB={'§g':'Gambar soalan ni','§p':'Pilihan dalam buku'};
const ktCtx=q=>(q.t+(q.g?' Gambar: '+q.g+'.':'')+(q.o.length?' Pilihan: '+q.o.join(' | '):q.bx.length?' Pilihan dalam buku: '+q.bx.join(' | '):'')).slice(0,600);
/* kunci soalan dalam ayat penerangan? perkataan yang ditanya sendiri tak dikira */
function ktKeys(A,w){w=' '+ktNorm(w)+' ';return String(A||'').split(/[;,/\n]|\bdan\b|:/).map(x=>ktNorm(x.replace(/^\s*[A-D][.)]?\s+(?=\S)/,''))).filter(x=>(/^\d+$/.test(x)||x.length>2)&&!w.includes(' '+x+' '))}
const ktLeak=(t,K)=>{t=' '+ktNorm(t)+' ';return K.some(k=>t.includes(' '+k+' '))};
function ktSafe(o,q,w){const K=ktKeys(q.A,w),ok=t=>t&&!ktLeak(t,K)?t:'',m=ok(o.m),c=ok(o.c),m2=ok(o.m2);if(!m&&!m2)return null;const im=o.d?ktImb(o.d):null,tp=im&&ktNorm(w).startsWith(im[0]+im[1])?ok(`${im[0]} + ${o.d}`):'';return{w,tp,g:c?o.g||'':'',m:m||m2,c,m2:m?m2:''}}

/* ---------- panel Tak faham ---------- */
const ktBtn=only=>`<button class="bxbtn ktask" data-bx="kt|${only==null?'':only}">${ktIc('tanya')}TAK FAHAM</button>`;
const ktEl=()=>document.getElementById('ktv');
function ktPanel(id,act){let el=document.getElementById(id);if(el)return el;el=document.createElement('div');el.id=id;el.className='blv bxv ktv'+(id==='ktv'?' ktpop':'');el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',id==='ktv'?'Tak faham':'Topeng Kata');document.body.appendChild(el);
  el.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('[data-kt]');if(b&&!b.disabled)act(b.dataset.kt)});return el}
function ktOpen(only){if(!bxMe())return;const L=ktQs();if(!L.length)return;KTX.i=only!=null&&only!==''?+only:L.length===1?0:-1;Object.assign(KTX,{k:BX.k,pick:[],tx:'',err:'',mh:'',log:[],v:KTX.i<0?'no':'ask'});
  const el=ktPanel('ktv',ktAct);if(!el.dataset.on){el.dataset.on=1;el.addEventListener('input',e=>{e.stopPropagation();if(e.target.id==='kt-tx'){KTX.tx=e.target.value.slice(0,150);if(KTX.pick.length){KTX.pick=[];el.querySelectorAll('.ktw[aria-pressed=true]').forEach(b=>b.setAttribute('aria-pressed','false'))}}});
    el.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.target.id==='kt-tx'){e.preventDefault();ktAct('go')}})}ktDraw(1)}
function ktClose(){clearInterval(KTX.tm);clearInterval(KTX.pt);if(KTX.rec){try{KTX.rec.abort()}catch(_){}KTX.rec=null}KTX.log=[];KTX.mh='';try{speechSynthesis.cancel()}catch(_){}const el=ktEl();if(el)el.remove();KTX.v=null}
const ktB=(c,a,t)=>`<button class="ktb ${c}" data-kt="${a}">${t}</button>`,ktSayB=(m,t)=>`<div class="bxhero ktsay">${blHero(m)}<div class="bxbub">${t}</div></div>`;
const ktRe=q=>`<div class="ktre">${esc(q.t)}${q.g?`<br><small>Gambar: ${esc(q.g)}</small>`:''}</div>`;
/* 11 Dis 2026 (Mira, pelan B): pop out sembang. Cikgu Hero di kiri (riak ikut keadaan), sembang di kanan, tekan perkataan ATAU taip / 🎤 CAKAP di bawah.
 * KTX.log = sejarah sembang sesi ni [{me:1,h} | {h}]. Tunggu AI = spinner + bar % (anggaran, berhenti 95% sampai jawapan sampai). */
const KT_MOOD={no:'wave',ask:'talk',wait:'think',note:'point',stop:'wave',lim:'wave',nope:'talk',err:'talk',ans:'talk',ok:'cheer',sent:'wave'};
const ktBub=(me,h)=>`<div class="ktbb ${me?'me':'cg'}">${h}</div>`;
const ktPct=()=>Math.min(95,Math.round(95*(1-Math.exp(-(Date.now()-KTX.t0)/14e3))));
function ktDraw(up){const el=ktEl();if(!el)return;const q=ktCur(),v=KTX.v,A=KTX.a,asked=q?Object.keys(ktAsk(q).w):[];let cur='',comp='';
  if(v==='no')cur=ktBub(0,`<p>Bagus kau tanya! Hero pun bertanya.</p><p class="kth">Soalan nombor berapa?</p><div class="ktno">${ktQs().map(x=>`<button data-kt="n|${x.i}">${esc(x.no)}</button>`).join('')}</div>`);
  else if(v==='ask'){cur=KTX.log.length?ktBub(0,'<p>Perkataan mana lagi yang kau tak faham?</p>'):'';const W=ktWords(q);
    comp=`<div class="ktws">${W.map((w,i)=>w==='¶'?'<i class="ktbr"></i>':Object.hasOwn(KT_LB,w)?`<i class="ktlb">${KT_LB[w]}</i>`:/[a-zÀ-ɏ]{2}/i.test(w)?`<button class="ktw" data-kt="w|${i}" aria-pressed="${KTX.pick.includes(i)}">${esc(w)}</button>`:`<span class="ktx">${esc(w)}</span>`).join('')}</div>
      <div class="ktcmp"><textarea id="kt-tx" rows="1" maxlength="150" autocomplete="off" aria-label="Apa yang kau tak faham" placeholder="Atau taip di sini…">${esc(KTX.tx)}</textarea><button class="ktmic" data-kt="mic" aria-pressed="${!!KTX.rec}" aria-label="Cakap">${KTX.rec?'⏹':'🎤'}</button></div>
      <p class="ktmh" aria-live="polite">${esc(KTX.mh||'')}</p>${KTX.err?`<p class="kterr" role="alert">${esc(KTX.err)}</p>`:''}${ktB('y','go','APA MAKSUDNYA?')}`}
  else if(v==='wait'){const late=Date.now()-KTX.t0>60e3,p=ktPct();cur=ktBub(0,`<div class="ktwt"><span class="ktspin" aria-hidden="true"></span><b>Cikgu Hero sedang fikir…</b></div><div class="ktpct" role="progressbar" aria-label="Menunggu jawapan" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><div class="ktload"><i style="width:${p}%"></i></div><b>${p}%</b></div><p>Sementara tunggu, baca soalan sekali lagi kuat-kuat.</p>${late?`<p>Lambat sikit hari ni.</p>${ktB('o','mama',ktIc('mama')+'PANGGIL MAMA')}`:''}`)}
  else if(v==='note')cur=ktBub(0,`<p class="kth">Kejap, hero! Cuba dulu.</p><p>Kau dah tanya <b>${asked.map(esc).join(', ')}</b>. Baca soalan sekali lagi. Mungkin kau dah boleh!</p>${ktB('g','close',ktIc('faham')+'AKU CUBA DULU')}${ktB('b','yes',`Masih tak faham. Tanya (tinggal ${KT_Q-asked.length})`)}`);
  else if(v==='stop')cur=ktBub(0,`<p class="kth">Kau dah tanya ${KT_Q} kali untuk soalan ni</p><p>Tak apa! Soalan ni memang mencabar. Jom minta Mama tengok sekali.</p>${ktB('o','mama',ktIc('mama')+'PANGGIL MAMA')}${ktB('g','close',ktIc('faham')+'AKU CUBA DULU')}`);
  else if(v==='lim')cur=ktBub(0,`<p class="kth">Cikgu Hero dah penat hari ni</p><p>Kau dah banyak bertanya. Bagus! Perkataan dalam Kamus Hero masih boleh tekan. Yang ni, tanya Mama ya.</p>${ktB('o','mama',ktIc('mama')+'PANGGIL MAMA')}${ktB('b','re','Pilih perkataan lain')}`);
  else if(v==='nope')cur=ktBub(0,`<p class="kth">Jawapan tu kau yang cari, hero!</p><p>Cikgu tolong kau faham soalan. Perkataan mana yang susah?</p>${ktB('y','re','PILIH PERKATAAN')}`);
  else if(v==='err')cur=ktBub(0,`<p class="kth">Cikgu Hero tak dapat jawab sekarang</p><p>Tak kira sebagai tanya. Panggil Mama, atau cuba perkataan lain.</p>${ktB('o','mama',ktIc('mama')+'PANGGIL MAMA')}${ktB('b','re','Pilih perkataan lain')}`);
  else if(v==='ans'){const m=KTX.more;cur=ktBub(0,`<div class="ktmean"><b class="ktword">${esc(A.w)}</b>${A.tp?`<span class="kttp">Kata dasar: ${esc(A.tp.split(' + ')[1])}</span>`:''}${ktPh(A.g,'s')}<p>${esc(m&&A.m2?A.m2:A.m)}</p>${!m&&A.c?`<p class="ktc"><b>Contoh:</b> ${esc(A.c)}</p>`:''}</div>`+
    ktB('b','say',ktIc('dengar')+'DENGAR')+`<div class="kt2">${ktB('g','ok',ktIc('faham')+'DAH FAHAM!')}${m||!A.m2?ktB('o','mama',ktIc('mama')+'PANGGIL MAMA'):ktB('o','more',ktIc('fikir')+'TERANGKAN LAGI')}</div>`+ktB('b','re','Tanya perkataan lain'))}
  else if(v==='ok')cur=ktBub(0,`<p class="kth">Hebat! Sekarang cuba jawab sendiri.</p>${ktB('o','close',ktIc('tulis')+'SAMBUNG BUAT')}${ktB('b','re','Tanya perkataan lain')}`);
  else if(v==='sent')cur=ktBub(0,`<p class="kth">Mama dan Papa dah diberitahu.</p><p>Buat soalan lain dulu!</p>${ktB('o','close',ktIc('tulis')+'SAMBUNG BUAT')}`);
  const qb=q?ktBub(0,`<small class="ktqn">Soalan ${esc(q.no)}</small>${q.gi?`<img class="ktgi" src="blob/${encodeURIComponent(q.gi)}" alt="Gambar soalan" onerror="this.remove()">`:''}${ktRe(q)}`):'';
  el.innerHTML=`<div class="ktpbox"><div class="ktpl">${blHero(KT_MOOD[v]||'talk')}<b>Cikgu Hero</b></div><div class="ktpr"><div class="bxtop kttop"><span class="bxtl">🙋 Tak faham</span><button class="bxx" data-kt="close" aria-label="Tutup">✕</button></div>
    <div class="ktchat">${qb}${KTX.log.map(x=>ktBub(x.me,x.h)).join('')}${cur}</div>${comp?`<div class="ktfoot">${comp}</div>`:''}</div></div>`;
  const ch=el.querySelector('.ktchat');if(ch)ch.scrollTop=up||v!=='ask'?ch.scrollHeight:ch.scrollTop;
  clearInterval(KTX.pt);if(v==='wait')KTX.pt=setInterval(()=>{const b=el.querySelector('.ktpct');if(KTX.v!=='wait'||!b){clearInterval(KTX.pt);return}const p=ktPct();b.setAttribute('aria-valuenow',p);b.querySelector('i').style.width=p+'%';b.querySelector('b').textContent=p+'%'},500)}
/* 🎤 CAKAP: Web Speech Safari; tiada = suruh guna mic papan kekunci */
function ktMic(){const ta=document.getElementById('kt-tx'),stop=()=>{const r=KTX.rec;KTX.rec=null;if(r){r.onresult=r.onerror=r.onend=null;try{r.abort()}catch(_){}}};
  if(KTX.rec){stop();KTX.mh='';return ktDraw()}const SR=window.SpeechRecognition||window.webkitSpeechRecognition,no=()=>{stop();KTX.mh='Tekan kotak, kemudian tekan mic 🎤 pada papan kekunci.';ktDraw();const t=document.getElementById('kt-tx');if(t)t.focus()};
  if(!SR)return no();try{const r=new SR();KTX.rec=r;r.lang='ms-MY';r.interimResults=true;r.continuous=false;
    r.onresult=e=>{let t='';for(let i=0;i<e.results.length;i++)t+=(t?' ':'')+e.results[i][0].transcript.trim();KTX.tx=t.slice(0,150);KTX.pick=[];const x=document.getElementById('kt-tx');if(x)x.value=KTX.tx};
    r.onerror=e=>{if(e.error==='no-speech'){stop();KTX.mh='Tak dengar lagi. Tekan 🎤 dan cuba sekali lagi.';ktDraw()}else no()};
    r.onend=()=>{stop();KTX.mh=KTX.tx?'Dah cakap? Tekan APA MAKSUDNYA.':'';ktDraw()};r.start();KTX.mh='Cakaplah, Cikgu Hero dengar…';ktDraw()}catch(_){no()}}
/* pertanyaan AI untuk satu soalan, kosong semula setiap hari */
function ktAsk(q){const a=(ktD().a||{})[q.k];return a&&a.d===cjToday()?a:{d:cjToday(),w:{}}}
const ktToday=()=>(((WL()['p-maliq-aiq']||{}).q)||[]).filter(r=>r.k==='kata'&&iso(new Date(r.t))===cjToday()).length;
function ktLog(q,w,s){const P=ktW();P.log.push({t:Date.now(),w,s,b:q.bid,ms:q.ms,no:q.no,sj:q.sj});P.log=P.log.slice(-400)}
function ktShow(a,w){KTX.a=a;KTX.w=w;KTX.more=0;KTX.v='ans';ktDraw(1)}
/* frasa dalam kamus yang mengandungi perkataan ditekan, contoh tekan "menaik" dalam "tertib menaik" */
function ktPhrase(q){const W=ktWords(q),p=KTX.pick;if(p.length!==1)return null;for(const n of[4,3,2])for(let s=Math.max(0,p[0]-n+1);s<=p[0];s++){const f=ktNorm(W.slice(s,s+n).join(' '));if(s+n<=W.length&&!W.slice(s,s+n).some(x=>/^[¶§]/.test(x))&&f.split(' ').length===n&&KT_M[f])return KT_M[f]}return null}
function ktGo(q){const raw=KTX.tx.trim(),typed=!KTX.pick.length;let w=ktNorm(raw);
  if(typed&&/jawap|jawab/.test(w)&&!/maksud/.test(w)||typed&&/\banswer\b/.test(w)){KTX.log.push({me:1,h:esc(raw)});KTX.v='nope';return ktDraw(1)}
  if(typed)w=w.replace(/^(apa|ape|what|aku|saya|cikgu)\b/,' ').replace(/\b(apa|maksud|maksudnya|erti|itu|tu|ni|tak|tidak|faham|paham|perkataan|aku|saya|cikgu|means?)\b/g,' ').replace(/\s+/g,' ').trim()||w;
  if(!w||w.length<2){KTX.err='Tekan satu perkataan dulu.';return ktDraw()}w=w.slice(0,60);KTX.log.push({me:1,h:'Apa maksud <b>'+esc(typed?raw.slice(0,60):w)+'</b>?'});KTX.log=KTX.log.slice(-12);KTX.pick=[];KTX.tx='';
  const f=ktPhrase(q),o=f||ktFind(w),s=o&&ktSafe(o,q,f&&f.w.split(' ').length>1?f.w:w);if(s){ktLog(q,o.w,'k');ktSave();return ktShow(s,o.w)}
  const c=(ktD().c||{})[q.k+'|'+w];if(c){ktLog(q,w,'c');ktSave();return ktShow(Object.assign({w},c),w)}
  KTX.w=w;const A=ktAsk(q),id=A.w[w];
  if(id){const r=blA()[id];if(r)return ktGot(q,w,r);const x=(((WL()['p-maliq-aiq']||{}).q)||[]).find(z=>z.id===id);if(x&&Date.now()-x.t<25*6e4){KTX.id=id;KTX.t0=x.t;return ktWait()}return ktSend(q,w)}
  const n=Object.keys(A.w).length;if(n>=KT_Q)KTX.v='stop';else if(ktToday()>=KT_LIM)KTX.v='lim';else if(n)KTX.v='note';else return ktSend(q,w);ktDraw(1)}
function ktSend(q,w){if(KTX.v==='wait')return;const id=newId(),Z=blQW();Z.q.push({id,t:Date.now(),k:'kata',sub:KT_SJ[q.sj]||q.sj,q:ktCtx(q),w,key:q.A.slice(0,200)});Z.q=Z.q.slice(-80);wsave('p-maliq-aiq');
  const P=ktW(),A=ktAsk(q);A.w[w]=id;P.a[q.k]=A;Object.keys(P.a).forEach(k=>{if(P.a[k].d!==cjToday())delete P.a[k]});ktLog(q,w,'a');ktSave();KTX.id=id;KTX.t0=Date.now();ktWait()}
function ktWait(){const q=ktCur(),w=KTX.w,id=KTX.id;KTX.v='wait';KTX.lt=0;ktDraw(1);clearInterval(KTX.tm);
  KTX.tm=setInterval(()=>{if(KTX.v!=='wait'||KTX.id!==id||!ktEl()){clearInterval(KTX.tm);return}const r=blA()[id];if(r){clearInterval(KTX.tm);ktGot(q,w,r);return}
    if(Date.now()-KTX.t0>18e4){clearInterval(KTX.tm);KTX.v='err';ktDraw(1);return}   /* 3 minit: berhenti; tekan perkataan sama = sambung tunggu */
    if(!KTX.lt&&Date.now()-KTX.t0>60e3){KTX.lt=1;ktDraw()}try{HS.pullNow&&HS.pullNow()}catch(_){}},6000)}   /* 6 s: Google sekat IP rumah (429) bila terlalu kerap */
function ktGot(q,w,r){const P=ktW(),A=P.a[q.k];if(r.err||!r.m){if(A)delete A.w[w];ktSave();KTX.v='err';return ktDraw(1)}
  const c={m:r.m,c:r.c||'',m2:r.m2||'',x:(r.x||[]).slice(0,2),d:r.d||''};P.c[q.k+'|'+w]=c;const ks=Object.keys(P.c);ks.slice(0,-150).forEach(k=>delete P.c[k]);ktSave();ktShow(Object.assign({w},c),w)}
function ktAct(s){const[a,x]=s.split('|'),q=ktCur();KTX.err='';if(a!=='say')try{speechSynthesis.cancel()}catch(_){}
  if(a==='close')return ktClose();
  if(a==='n'){KTX.i=+x;KTX.pick=[];KTX.tx='';KTX.v='ask';return ktDraw(1)}
  if(a==='re'){if(KTX.a&&(KTX.v==='ans'||KTX.v==='ok'))KTX.log.push({h:'<b>'+esc(KTX.a.w)+'</b>: '+esc(KTX.more&&KTX.a.m2?KTX.a.m2:KTX.a.m)});KTX.a=null;KTX.pick=[];KTX.tx='';KTX.v='ask';return ktDraw(1)}
  if(a==='mic')return ktMic();
  if(!q)return ktClose();
  if(a==='w'){const i=+x,p=KTX.pick;KTX.pick=p.includes(i)?p.filter(z=>z!==i):p.concat(i).sort((m,n)=>m-n);const W=ktWords(q);KTX.tx=KTX.pick.map(z=>W[z].replace(/[^A-Za-zÀ-ɏ0-9'-]/g,'')).join(' ');return ktDraw()}
  if(a==='go')return ktGo(q);
  if(a==='yes')return ktSend(q,KTX.w);
  if(a==='more'){KTX.more=1;return ktDraw()}
  if(a==='say'){const A=KTX.a;return blSay(A.w+'. '+(KTX.more&&A.m2?A.m2:A.m+(A.c?' Contoh: '+A.c:'')))}
  if(a==='ok'){KTX.v='ok';return ktDraw(1)}
  if(a==='mama'){const P=blHW(),b=bxBook(q.bid),A=KTX.v==='ans'?KTX.a:null,w=KTX.w||KTX.tx;P.h.push({id:newId(),t:Date.now(),d:cjToday(),blk:'Misi Buku',k:'q',msg:((b.n||'Buku')+' m/s '+q.ms+' no. '+q.no+': tak faham "'+w+'"').slice(0,300),ai:A?A.m.slice(0,400):''});P.h=P.h.slice(-40);wsave('p-maliq-help');
    const K=ktW(),l=K.log.filter(z=>z.w===w).pop();if(l&&Date.now()-l.t<36e5)l.h=1;else{ktLog(q,w,'m');K.log[K.log.length-1].h=1}ktSave();clearInterval(KTX.tm);KTX.v='sent';try{cjSound('nag')}catch(_){}return ktDraw(1)}}

/* ---------- Topeng Kata ---------- */
const ktShuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const ktDone=w=>(((ktD().g||{})[w]||{}).ok||[]).length>=3;
/* perkataan yang Maliq pernah tanya: kamus dulu, kalau tiada guna jawapan AI yang disimpan */
function ktAsked(){const D=ktD(),C=D.c||{},n={},o=[];(D.log||[]).forEach(l=>n[l.w]=(n[l.w]||0)+1);
  Object.keys(n).forEach(w=>{if(KT_M[w]){o.push(KT_M[w]);return}const k=Object.keys(C).find(z=>z.split('|').slice(3).join('|')===w);if(k&&w.split(' ').length<4&&C[k].m&&(C[k].x||[]).length===2)o.push({w,m:C[k].m,x:C[k].x,d:C[k].d||'',vb:/^me/.test(w)})});return o}
function ktRound(){const t=cjToday(),G=ktD().g||{},due=x=>!ktDone(x.w)&&!((G[x.w]||{}).ok||[]).includes(t),bad=x=>(G[x.w]||{}).no?1:0,uniq=L=>L.filter((x,i)=>L.findIndex(y=>y.w===x.w)===i);
  const A=ktShuf(ktAsked().filter(due)).sort((a,b)=>bad(b)-bad(a)),B=ktShuf(KT_L.filter(x=>x.vb&&x.d&&bad(x)&&due(x))),V=ktShuf(KT_L.filter(x=>x.vb&&x.d&&due(x))),R=ktShuf(KT_L.filter(x=>x.vb&&x.d));
  return uniq(A.filter(x=>x.vb).slice(0,3).concat(A.filter(x=>!x.vb).slice(0,2)).slice(0,3).concat(B.slice(0,1),V,R)).slice(0,KT_N).map((x,i)=>ktMk(x,i))}
/* pecahan perkataan: {p:imbuhan, d:kata dasar, f:akhiran, h:huruf yang hilang}; null kalau bukan kata me- yang ikut peraturan */
function ktPec(x){if(!x.d||!/^[a-z]{3,}$/.test(x.d))return null;const im=ktImb(x.d);if(!x.w.startsWith(im[0]+im[1]))return null;const f=x.w.slice((im[0]+im[1]).length);return/^(kan|i|)$/.test(f)?{p:im[0],d:x.d,f,h:im[2]}:null}
/* soalan v2 (9 Dis, Mira: ayat betul + dia belajar apa): ayat = isi ayat ikut gambar, dasar = cari kata dasar, eja = ejaan betul, maksud = untuk perkataan lain */
function ktMk(x,i){const c=ktPec(x),ok=c&&x.c&&new RegExp('\\b'+x.w+'\\b','i').test(x.c),ty=ok?['ayat','dasar','eja'][i%3]:'maksud';
  if(ty==='ayat')return{x,c,ty,h:'Tengok gambar. Perkataan manakah yang sesuai untuk melengkapkan ayat ini?',s:x.c.replace(new RegExp('\\b'+x.w+'\\b','i'),'______'),a:x.w,o:ktShuf([x.w].concat(ktShuf(KT_L.filter(z=>z.vb&&z.d&&z.w!==x.w&&z.d!==x.d)).slice(0,2).map(z=>z.w)))};
  if(ty==='dasar'){const D=ktShuf([...new Set(KT_L.filter(z=>z.vb&&z.d&&z.d!==x.d&&z.d.length<9).map(z=>z.d))]),al=c.h?[x.d.slice(1),D[0]]:D.slice(0,2);return{x,c,ty,h:`Apakah kata dasar bagi perkataan “${x.w}”?`,w:x.w,a:x.d,o:ktShuf([x.d].concat(al))}}
  if(ty==='eja'){const A=[c.p+x.d+c.f].concat(ktShuf(['me','mem','men','meng']).map(z=>z+x.d+c.f)).filter(z=>z!==x.w);return{x,c,ty,h:`Kata dasarnya ialah “${x.d}”. Perkataan manakah yang dieja dengan betul?`,w:x.d,a:x.w,o:ktShuf([x.w].concat([...new Set(A)].slice(0,2)))}}
  const al=x.x||ktShuf(KT_L.filter(z=>z.w!==x.w&&z.vb===!!x.vb&&z.m!==x.m)).slice(0,2).map(z=>z.m);
  return{x,c,ty,h:`Apakah maksud perkataan “${x.w}”?`,w:x.w,a:x.m,o:ktShuf([x.m].concat(al))}}
/* blok warna: oren = imbuhan, hijau = kata dasar */
const ktBlk=(c,w)=>`<div class="ktblk"><span class="i"><b>${c.p}</b><small>imbuhan</small></span><em>+</em><span class="d"><b>${c.d}</b><small>kata dasar</small></span>${c.f?`<em>+</em><span class="i"><b>${c.f}</b><small>akhiran</small></span>`:''}<em>=</em><span class="w"><b>${esc(w)}</b><small>perkataan baru</small></span></div>`;
/* skrin penuh BETUL / SALAH (Topeng Kata + Eja Hero) */
const ktVer=(ok,body,btn)=>`<div class="ktver ${ok?'ok':'no'}" role="alert"><div class="ktvh"><i aria-hidden="true">${ok?'✓':'✗'}</i><b>${ok?'BETUL!':'SALAH'}</b></div><div class="ktvb">${body}</div>${btn}</div>`;
const ktVd=ok=>`<div class="ktvd ${ok?'ok':'no'}" role="alert">${ok?'✓ BETUL!':'✗ SALAH'}</div>`;   /* jalur besar dalam Misi Buku */
/* pelajaran pendek sebelum main: 3 hari pertama keluar sendiri, lepas tu butang "Apa itu kata dasar?" */
const KT_LES=[
 ()=>`<p class="ktq">Apa itu kata dasar?</p>${ktPh('membaca','s')}<div class="ktblk"><span class="d"><b>baca</b><small>kata dasar</small></span></div><p class="ktlt"><b>Kata dasar</b> ialah perkataan asal. Belum ditambah apa-apa di depan atau di belakang.</p>`,
 ()=>`<p class="ktq">Apa itu imbuhan?</p>${ktPh('membaca','s')}${ktBlk({p:'mem',d:'baca',f:''},'membaca')}<p class="ktlt"><b>Imbuhan</b> ditambah pada kata dasar. Contohnya me-, mem-, men-, meng- dan meny-.</p><p class="ktlt"><b>Membaca</b> maksudnya seseorang sedang buat kerja <b>baca</b>.</p>`,
 ()=>`<p class="ktq">Kadang-kadang satu huruf hilang</p>${ktPh('menyapu','s')}${ktBlk({p:'meny',d:'sapu',f:''},'menyapu')}<p class="ktlt">Huruf <b>s</b> pada <b>sapu</b> hilang. Kita tulis <b>menyapu</b>, bukan <s>menysapu</s>.</p><p class="ktlt">Huruf yang selalu hilang: <b>k, p, s, t</b>.</p>`,
 ()=>`<p class="ktq">Kenapa kau belajar ni?</p>${ktPh('menolak','s')}${ktBlk({p:'men',d:'tolak',f:''},'menolak')}<p class="ktlt">Bila jumpa perkataan panjang dalam soalan, cari <b>kata dasarnya</b>. Kau kenal <b>tolak</b>, jadi kau faham <b>menolak</b>!</p>`];
function ktPlay(ref){if(!bxMe()){toast('Topeng Kata dimainkan di tablet Maliq.');return}if(!ref)ref=ktOut('tp')[0]||'';const P=ktW(),t=cjToday();P.l=P.l||[];const les=!P.l.includes(t)&&P.l.length<3;Object.assign(KTG,{L:ktRound(),i:0,r:null,sc:0,ok:0,ref,end:0,won:0,ls:les?0:-1});ktPanel('ktg',ktGAct);ktGDraw(1)}
function ktGClose(){try{speechSynthesis.cancel()}catch(_){}const el=document.getElementById('ktg');if(el)el.remove();render(true)}
const ktTag=ref=>ref?`<span class="ktxp">+${KT_PT} POINTS</span>`:'';
function ktGDraw(up){const el=document.getElementById('ktg');if(!el)return;const g=KTG,q=g.L[g.i];let h='';
  const top=`<div class="bxtop kttop"><button class="bxx" data-kt="close" aria-label="Tutup">✕</button><span class="bxtl">Topeng Kata</span>${g.end?'':ktTag(g.ref)}<span class="ktdots" aria-label="${g.ok} daripada ${KT_N}">${Array.from({length:KT_N},(_,i)=>`<i class="${i<g.ok?'k':i===g.ok?'n':''}"></i>`).join('')}</span></div>`;
  if(g.end){const ej=g.ref&&ktOut('ej').includes(g.ref);h=bxConf()+`<div class="ktbig">${blHero('cheer')}<b>Syabas! Kau dah habis satu pusingan.</b>${g.won?`<span class="ktwon">+${KT_PT} HERO POINTS</span>`:''}<span>${g.sc} / ${KT_N} betul kali pertama</span></div>`+(ej?ktB('y','ej',`${ktIc('eja')}EJA HERO <em>+${KT_PT} LAGI</em>`):'')+ktB('b','again','Main lagi (latihan)')+ktB('o','close','SELESAI')}
  else if(g.ls>=0){const z=g.ls===KT_LES.length-1;h=KT_LES[g.ls]()+ktB('b','lsay',ktIc('dengar')+'DENGAR')+ktB(z?'g':'o','lnext',z?'AKU DAH FAHAM. MULA! ▶':'SETERUSNYA ▶')}
  else{h=`<p class="ktq">${esc(q.h)}</p>${ktPh(q.x.g,'s')}${q.s?`<p class="ktsen">${esc(q.s)}</p>`:`<p class="ktsen c">${esc(q.w)}</p>`}${q.ty==='dasar'?'<p class="ktlt"><b>Kata dasar</b> = perkataan asal, sebelum ditambah apa-apa.</p>':''}<div class="kto ${q.ty==='maksud'||q.o.some(o=>o.length>10)?'l':''}">${q.o.map((o,i)=>`<button data-kt="p|${i}">${esc(o)}</button>`).join('')}</div><div class="kt2">${ktB('b','qsay',ktIc('dengar')+'DENGAR')}${q.c?ktB('b','les',ktIc('fikir')+'APA ITU KATA DASAR?'):''}</div>`;
    if(g.r!=null){const ok=g.r===q.a,x=q.x,c=q.c;h+=ktVer(ok,(ok?'':`<p class="ktva">Jawapan yang betul: <b>${esc(q.a)}</b></p>`)+ktPh(x.g,'s')+(c?ktBlk(c,x.w)+(c.h?`<p>Huruf <b>${c.h}</b> pada <b>${esc(c.d)}</b> hilang bila ditambah <b>${c.p}-</b>.</p>`:''):'')+`<p><b>${esc(x.w)}</b> maksudnya: ${esc(x.m)}</p>`+(x.c?`<p>Contoh: ${esc(x.c)}</p>`:''),ktB('b','xsay',ktIc('dengar')+'DENGAR')+ktB('w','next',ok?'SETERUSNYA ▶':'OKAY, NANTI CUBA LAGI ▶'))}}
  el.innerHTML=`<div class="bxwrap">${top}${h}</div>`;if(up)el.scrollTop=0}
function ktGAct(s){const[a,x]=s.split('|'),g=KTG,q=g.L[g.i];
  if(a==='close')return ktGClose();
  if(a==='again'){const r=g.ref;ktPlay();if(KTG.ref===r)KTG.ref='';return ktGDraw(1)}
  if(a==='ej'){const r=g.ref;ktGClose();return ejOpen(r)}
  if(a==='les'){g.ls=0;g.lb=1;return ktGDraw(1)}
  if(a==='lnext'){g.ls++;if(g.ls>=KT_LES.length){g.ls=-1;const P=ktW(),t=cjToday();P.l=P.l||[];if(!P.l.includes(t)){P.l=P.l.concat(t).slice(-5);ktSave()}}try{speechSynthesis.cancel()}catch(_){}return ktGDraw(1)}
  if(a==='lsay'){const d=document.createElement('div');d.innerHTML=KT_LES[g.ls]().replace(/<div class="ktblk">.*?<\/div>/g,'').replace(/<\/p>/g,'. ');return blSay(d.textContent)}
  if(a==='qsay')return blSay(q.h+' '+(q.s?q.s.replace(/_+/,', apa, '):'')+' '+q.o.join(', '));
  if(a==='xsay')return blSay((g.r===q.a?'Betul! ':'Jawapan yang betul ialah '+q.a+'. ')+(q.c?'Kata dasarnya '+q.c.d+'. ':'')+q.x.w+' maksudnya '+q.x.m+' '+(q.x.c?'Contoh: '+q.x.c:''));
  if(a==='p'&&q&&g.r==null){g.r=q.o[+x];const good=g.r===q.a,P=ktW(),G=P.g[q.x.w]=P.g[q.x.w]||{ok:[]},t=cjToday();
    if(good){g.ok++;if(!q.rp){g.sc++;if(!G.ok.includes(t))G.ok=G.ok.concat(t).slice(-3);delete G.no}}
    else{if(!q.rp){G.ok=G.ok.filter(z=>z!==t).slice(0,-1);G.no=t}g.L.push(Object.assign({},q,{rp:1,o:ktShuf(q.o)}))}
    ktSave();try{cjSound(good?'start':'warn')}catch(_){}return ktGDraw()}
  if(a==='next'){try{speechSynthesis.cancel()}catch(_){}g.i++;g.r=null;if(g.i>=g.L.length){const P=ktW(),t=cjToday(),d=P.p[t]||[0,0,0];P.p[t]=[d[0]+g.sc,d[1]+KT_N,d[2]+1];Object.keys(P.p).sort().slice(0,-60).forEach(k=>delete P.p[k]);g.end=1;g.won=ktClaim(g.ref,'tp');ktSave();if(!g.ref&&typeof cjAuto==='function')cjAuto('topeng','Topeng Kata '+g.sc+'/'+KT_N)}return ktGDraw(1)}}

/* ---------- extra points lepas latihan ---------- */
/* 11 Dis 2026 (Mira "asyik sama"): extra berpusing antara game Markas Hero. Setiap latihan (ref) dapat 2 game ikut hash ref, jadi lain-lain setiap kali. */
const KT_XG=[['tp','Topeng Kata','t',()=>ktIc('topeng')],['ej','Eja Hero','e',()=>ktIc('eja')],['sf','Raksasa Sifir','s',()=>'<img class="ktic" src="img/hq/t-sifir.webp" alt="">'],['pq','Pop Quiz','q',()=>'<img class="ktic" src="img/hq/t-quiz.webp" alt="">']];
function ktPair(ref){let h=7;for(const c of String(ref))h=(h*31+c.charCodeAt(0))>>>0;const n=KT_XG.length,a=h%n,b=(a+1+(h>>>4)%(n-1))%n;return[KT_XG[a],KT_XG[b]]}
let ktXr=null;   /* extra Raksasa / Pop Quiz yang sedang dimain: {k,ref}; dituntut di apGameEnd / apQuizEnd */
function ktXEnd(k,n){if(!ktXr||ktXr.k!==k)return 0;if((k==='pq'||n>=8)&&typeof cjAutoB==='function'&&cjAutoB('sifir',0,k==='pq'?'Pop Quiz':'Raksasa'))return 0;   /* blok jadual yang sedang jalan didahulukan; extra masih boleh dituntut pusingan lain */
  const r=ktXr.ref;ktXr=null;return ktClaim(r,k)}
/* latihan hari ni yang dah dihantar dan pusingan k belum dituntut (hanya game dalam pasangan latihan tu) */
function ktOut(k){if(!bxMe()||!S.ready)return[];const d=cjToday(),R=ktD().r||{};let L=[];
  if(cjOn(d))L=cjDay(d).filter(b=>b.k==='task'&&b.lt&&['wait','ok'].includes(cjSt(d,b.id))).map(b=>d+'|'+b.id);
  else{const p=bxPlan();if(p.length&&p.every(bxDone))L=[d+'|buku']}
  return L.filter(r=>!(R[r]||{})[k]&&ktPair(r).some(g=>g[0]===k))}
function ktClaim(ref,k){if(!ref||!/^\d{4}-\d\d-\d\d\|/.test(ref))return 0;const P=ktW(),r=P.r[ref]=P.r[ref]||{};if(r[k])return 0;r[k]=Date.now();ktSave();try{cjBoom();cjSound('win')}catch(_){}return 1}
function ktEvents(){const R=ktD().r||{},ev=[];Object.keys(R).forEach(ref=>{if(!/^\d{4}-\d\d-\d\d\|/.test(ref))return;KT_XG.forEach(([k,n])=>{const t=+R[ref][k];if(t)ev.push({id:'kt'+k+ref,t,v:KT_PT,n:'Extra lepas latihan · '+n,nc:1})})});return ev}
function ktTwo(ref){return ktPair(ref).filter(g=>ktOut(g[0]).includes(ref)).map(([k,n,c,ic])=>`<button class="ktpick ${c}" data-ktq="${k}|${esc(ref)}">${ic()}<b>${n.toUpperCase()}</b><em>+${KT_PT} POINTS</em></button>`).join('')}
function ktStart(s){const i=s.indexOf('|'),k=s.slice(0,i),ref=s.slice(i+1);if(!ktOut(k).includes(ref)){toast('Extra points ni dah diambil.');return render(true)}
  if(k==='pq'&&typeof pzOpen==='function'&&pzList().length>=6)return pzOpen(ref);   /* 12 Dis: extra Pop Quiz = soalan yang dia lemah */
  if(k==='tp')return ktPlay(ref);if(k==='ej')return ejOpen(ref);
  ktXr={k,ref};S.main='kap';S.person=null;AP.sh=null;AP.g=null;AP.kq=null;AP.sel=null;
  if(k==='sf'){AP.v='sifir';toast('Lawan mana-mana raksasa satu pusingan, dapat +'+KT_PT+'!')}
  else{const cf=apCfg();AP.q={mode:'latih',qs:apQGen(String(Math.random()),+cf.ql||2,cf.ops),i:0,ans:[],cur:'',t0:Date.now()};AP.anim=-1;AP.v='quiz'}
  window.scrollTo(0,0);render(true)}
/* pop up selepas "Okay ke, Maliq?" */
function ktOffer(o){const ref=o.d+'|'+o.id,two=ktTwo(ref);if(!two){cjNext();return}const el=document.createElement('div');el.id='cjpop';el.className='cjpop cj-win cjask ktoff';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Nak extra points?');
  el.innerHTML=`<div class="cjrays" aria-hidden="true"></div><div class="cjbox">${blHero('point','pop')}<span class="cjbig">NAK EXTRA POINTS?</span><span class="cjsub">Pop quiz! Habiskan satu pusingan, terus dapat <b>+${KT_PT} Hero Points</b>.</span><div class="ktpicks">${two}</div><button class="cjno2" data-ktq="">Nanti dulu</button></div>`;
  document.body.appendChild(el);try{cjSound('start')}catch(_){}let end=0;el.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('[data-ktq]');if(!b||end)return;end=1;const s=b.dataset.ktq;el.classList.add('out');setTimeout(()=>{el.remove();if(s)ktStart(s);cjNext()},220)})}
/* jalur dalam Jadual: extra yang belum diambil hari ni (kekal nampak kalau dia tekan Nanti dulu) */
function ktBar(){const A=KT_XG.map(g=>ktOut(g[0])),L=[...new Set([].concat(...A))];if(!L.length)return'';const n=A.reduce((t,x)=>t+x.length,0)*KT_PT;return`<div class="ktbar"><span class="ktbh">${ktIc('hadiah')}<span>EXTRA <b>+${n} POINTS</b> menunggu kau!</span></span><div class="ktpicks">${ktTwo(L[0])}</div></div>`}
function ktTile(me){const p=(ktD().p||{})[cjToday()],out=me&&ktOut('tp').length;return`<button class="apworld ejtile" data-ktt="${me?'play':'pv'}" style="background:#FFD9B8">${typeof apTh==='function'?apTh('topeng'):''}<span class="apic">${ktIc('topeng')}</span><b>Topeng Kata</b><small>${out?'+'+KT_PT+' points menunggu':p?'Hari ni '+p[0]+' / '+p[1]+' betul':'men-, meng-, mem-, meny-'}</small>${typeof apBar==='function'?apBar(p?100:0,'#E8443A'):''}</button>`}
function ktClick(b,d){if(d.ktq!=null){if(d.ktq)ktStart(d.ktq);return true}if(d.ktt==='play'){ktPlay();return true}if(d.ktt){toast('Topeng Kata: tengok laporan dalam Kids › Maliq.');return true}return false}

/* ---------- laporan seminggu (Kids › Maliq) ---------- */
function ktWeek(){const D=ktD(),a=cjAddD(cjToday(),-6),t0=new Date(a+'T00:00').getTime(),L=(D.log||[]).filter(l=>l.t>=t0),W={};
  L.forEach(l=>{const x=W[l.w]=W[l.w]||{w:l.w,n:0,h:0};x.n++;x.h+=l.h?1:0;x.l=l});
  const G=D.g||{},rows=Object.values(W).map(x=>Object.assign(x,{st:(((G[x.w]||{}).ok)||[]).length>=3?'a':x.h||x.n>=3||(G[x.w]||{}).no?'c':'b'})).sort((x,y)=>y.n-x.n||x.w.localeCompare(y.w));
  const P=D.p||{},ds=Object.keys(P).filter(d=>d>=a),R=Object.keys(D.r||{}).filter(r=>r.slice(0,10)>=a),ex=R.reduce((s,r)=>s+KT_XG.filter(g=>D.r[r][g[0]]).length,0)*KT_PT;
  return{rows,n:L.length,ai:L.filter(l=>l.s==='a').length,h:L.filter(l=>l.h).length,me:rows.filter(r=>KT_M[r.w]?KT_M[r.w].vb:/^me[mnlrw][a-z]{3}/.test(r.w)).length,g:ds.reduce((s,d)=>[s[0]+P[d][0],s[1]+P[d][1],s[2]+P[d][2]],[0,0,0]),gd:ds.length,ex,wk:typeof bxWeak==='function'?bxWeak(t0):[]}}
function ktCard(){if(wkid())return'';const K=ktWeek(),ST={a:'Dah kuasai',b:'Sedang belajar',c:'Masih keliru'};
  const row=(b,s,n,st)=>`<div class="ktr"><span><b>${b}</b><small>${s}</small></span><span>${n}</span>${st?`<i class="ktst ${st}">${ST[st]}</i>`:''}</div>`;
  return`<div class="hpth"><details class="card hptrk ktrep" data-dk="ktrep" data-ck="ktrep" ${CJ.dk.ktrep?'open':''}><summary><span>Apa Maliq tak faham</span>${K.rows.length?`<i class="ktn">${K.rows.length}</i>`:''}</summary><div class="ktin">
   <p class="note">7 hari lepas: ${K.n?`${K.rows.length} perkataan, ${K.n} kali tanya.${K.me?` <b>${K.me}</b> bermula dengan me-, mem-, men-, meng- atau meny-.`:''} ${K.ai} kali tanya AI, ${K.n-K.ai} tanpa token.`:'Maliq belum tekan Tak faham.'}</p>
   ${K.rows.slice(0,40).map(r=>row(esc(r.w),esc(KT_SJ[r.l.sj]||bxBook(r.l.b).n||'Buku')+' · m/s '+esc(r.l.ms)+' no. '+esc(r.l.no)+(r.h?' · panggil Mama':''),r.n+' kali',r.st)).join('')}
   ${K.wk.length?`<p class="note"><b>Topik lemah</b> (salah 2 kali atau lebih, termasuk ulang kaji)</p>`+K.wk.slice(0,6).map(w=>row(esc(w.tt),esc(KT_SJ[w.sj]||'Buku'),w.c+' salah','')).join(''):''}
   ${K.g[2]?row('Topeng Kata',K.gd+' hari main, '+K.g[2]+' pusingan',K.g[0]+' / '+K.g[1]+' betul'):''}${K.ex?row('Extra lepas latihan','Topeng Kata, Eja Hero, Raksasa Sifir, Pop Quiz','+'+K.ex):''}</div></details></div>`}

/* ---------- Cikgu Hero ingat semalam (11 Dis 2026, Mira pelan F, 0 token) ----------
 * Perkataan yang Maliq tanya Tak faham dalam 3 hari lepas (bukan hari ni) keluar dalam kad Misi Buku: "Semalam kau tanya X. Masih ingat?" + 3 pilihan maksud
 * (maksud sebenar dari jawapan tersimpan / Kamus Hero, maksud salah dari AI x atau kamus). Setiap perkataan sekali, 2 sehari. Rekod p-maliq-kata.ig[perkataan]=tarikh;
 * betul = g[w].ok (sama dengan Topeng Kata: 3 kali = Dah kuasai dalam laporan), salah = g[w].no + tunjuk maksud. */
const KIG={w:'',ok:0,m:''};
function ktIgM(w){const c=ktD().c||{},k=Object.keys(c).filter(k=>k.endsWith('|'+w)).pop(),o=k?c[k]:ktFind(w);return o&&o.m?{m:o.m,x:(o.x||[]).filter(Boolean).slice(0,2)}:null}
function ktIgList(){const D=ktD(),td=cjToday(),t0=new Date(cjAddD(td,-3)+'T00:00').getTime(),t1=new Date(td+'T00:00').getTime(),IG=D.ig||{},seen={},out=[];
  (D.log||[]).slice().reverse().forEach(l=>{if(!l||!l.w||l.t<t0||l.t>=t1||seen[l.w]||IG[l.w])return;seen[l.w]=1;const M=ktIgM(l.w);if(M)out.push(Object.assign({w:l.w,y:iso(new Date(l.t))===cjAddD(td,-1)},M))});
  return out.slice(0,Math.max(0,2-Object.values(IG).filter(d=>d===td).length))}
function ktIgOpts(it){const o=[it.m].concat(it.x);for(let j=0;o.length<3&&j<KT_L.length;j++){const z=KT_L[(it.w.length*7+j*13)%KT_L.length];if(z&&z.m&&!o.includes(z.m))o.push(z.m)}const r=it.w.length%3;return o.slice(r).concat(o.slice(0,r))}
function ktIg(){if(!bxMe())return'';let h='';
  if(KIG.w)h=`<div class="ktig ${KIG.ok?'ok':'no'}">${bxSay(KIG.ok?'cheer':'think',KIG.ok?'Hebat, kau masih ingat <b>'+esc(KIG.w)+'</b>!':'<b>'+esc(KIG.w)+'</b> maksudnya: '+esc(KIG.m))}</div>`;
  const it=ktIgList()[0];if(!it)return h;
  return h+`<div class="ktig">${bxSay('think',`${it.y?'Semalam':'Hari tu'} kau tanya <b>${esc(it.w)}</b>. Masih ingat maksudnya?`)}<div class="ktigo">${ktIgOpts(it).map((o,i)=>`<button type="button" data-bx="ig|${i}">${esc(o)}</button>`).join('')}</div></div>`}
function ktIgPick(i){const it=ktIgList()[0];if(!it)return render(true);const ok=ktIgOpts(it)[i]===it.m,td=cjToday(),P=ktW();P.ig=P.ig||{};P.ig[it.w]=td;
  const ks=Object.keys(P.ig);ks.slice(0,-300).forEach(k=>delete P.ig[k]);const G=P.g[it.w]=P.g[it.w]||{ok:[]};G.ok=G.ok||[];if(ok){if(!G.ok.includes(td))G.ok.push(td)}else G.no=td;
  ktSave();Object.assign(KIG,{w:it.w,ok:ok?1:0,m:it.m});try{cjSound(ok?'win':'no')}catch(_){}if(typeof bxEl==='function'&&bxEl())bxDraw();render(true)}
