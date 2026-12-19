/* cerita.js (16 Dis 2026): BUKU MAYA dalam Hero Baca, Maliq. Lakaran lulus https://claude.ai/artifact/VfBTvyYMrvjWeq4FjFxs8X
 * Buku sebenar (gambar) dari Telegram, kulit caption "storybook" -> Mac mini cerita_read.py -> well/bk-cerita (indeks) + well/bk-cerita-<id>.
 * Keputusan Mira: highlight ikut SETIAP perkataan; perkataan TEPAT macam muka surat; ayat lain malap; tekan perkataan = sebut, maksud, cuba 3 kali;
 * Tak faham ayat = ayat senang + BM; pilih ikut kulit; 2 muka surat satu pusingan kemudian soalan / rehat; pembetulan lembut (tiada BERHENTI merah).
 * Mac mini semak dua kali dan terus masuk rak (Mira 16 Dis: jangan tambah kerja dia); Kids > Maliq > Hero Baca untuk betulkan / keluarkan bila perlu. Tiada Hero Points (belum diputuskan).
 * 17 Dis 2026: pembaca ditulis semula (2 mod, lihat bahagian pembaca di bawah); keterangan aliran lama di atas (ayat demi ayat, soalan) dah tak dipakai.
 * Mikrofon guna enjin hb.js (hrRecStart, hrSet, hrAlign). Suara: fail Google (pg.aud + tm) atau suara iPad bila tiada.
 * Data Maliq: well/p-maliq-hb .cr{bid:{p, t, done, n, w:{kata:n}, q:[betul,jumlah]}}. 0 token di sini. Uji: ?hbsim=1.
 * 17 Dis 2026 (Mira lulus lakaran https://claude.ai/artifact/21HJH4qvhVTrpTLJk8Czas): Perpustakaan penuh skrin (crLib, butang MY LIBRARY di Hero Baca,
 * salinan Mama di Kids > Maliq > Belajar, pv) + laporan Susah sebut / Susah faham (crReport, Kids > Maliq > Laporan).
 * Log .crl[] {t,b,p,k,w,x} had 400: k s=mic salah (x=iPad dengar) c=hasil cubaan (x=1/2/3, 0=belum lepas) k=ketuk perkataan (x d|g + m=ada maksud)
 * (x gh = senyap 5 s, iPad sebut) a=Tak faham ayat q=jawapan soalan (x=[pilih,betul,1/0]). .cr[bid].fin[{t,m a|d,ok}] habis buku (Hero Points), .run{a,d} muka dibaca sendiri. .crd{tarikh:{pg,s}} muka siap + saat membaca (had 62 hari). */
const CR={v:'',bid:'',p:0,s:0,k:-1,m:'',on:0,okTo:0,wrong:-1,pop:null,tr:{},mt:0,pv:0,slow:0,au:null,raf:0,run:0,src:{},gp:{},dec:{},ld:0,done:0,skip:new Set(),bad:new Set(),w:null,back:'dengar',n:0,msg:'',q:null,seen:[],tm:0,wl:null,edit:'',sure:'',hint:0,
  tf:null,hear:0,pulse:-1,flip:null,qs:[],qi:0,qp:-1,qr:0};
const CR_FLIP=700;   /* selak muka 0.7 s */
const crCalm=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(_){return false}};
const crIdx=()=>(WL()['bk-cerita']||{}).b||{};
const crDoc=id=>WL()['bk-cerita-'+id];
const crN=w=>String(w||'').toLowerCase().replace(/’/g,"'").replace(/[^a-z0-9]/g,'');
const crB=id=>'blob/'+encodeURIComponent(id||'');
const crPg=()=>((crDoc(CR.bid)||{}).pg||[])[CR.p]||null;
const crImg=p=>p&&p.ly&&p.ly.bg?p.ly.bg:(p||{}).img;                       /* muka lukisan berlapis: latar ganti gambar muka surat */
const crLyIds=p=>p&&p.ly?[p.ly.bg].concat(...(p.ly.L||[]).map(o=>o.fr||[])):[];
const crObs=p=>p&&p.ly?(p.ly.L||[]):((p||{}).ob||[]);
const crS=()=>((crPg()||{}).s||[])[CR.s]||null;
const crT=s=>String((s&&s.t)||'').split(/\s+/).filter(Boolean);
const crLog=()=>(hbD().cr||{});
const crReady=()=>Object.entries(crIdx()).filter(([id,b])=>b&&b.st==='lulus'&&crDoc(id));
const crEl=id=>document.getElementById(id);
function crPut(fn){if(CR.pv||!hbMe())return;const P=hbW();P.cr=P.cr||{};const o=P.cr[CR.bid]=P.cr[CR.bid]||{p:0,w:{}};o.w=o.w||{};o.n=(crIdx()[CR.bid]||{}).n||'';o.t=Date.now();fn(o,P);hbSave()}
function crEv(k,w,x){crPut((o,P)=>{const L=P.crl=P.crl||[];L.push({t:Date.now(),b:CR.bid,p:CR.p,k,w:String(w||'').slice(0,160),x:x==null?'':x});if(L.length>400)L.splice(0,L.length-400)})}
function crDay(fn){crPut((o,P)=>{const D=P.crd=P.crd||{},d=hbToday();D[d]=D[d]||{pg:0,s:0};fn(D[d]);const K=Object.keys(D).sort();K.slice(0,Math.max(0,K.length-62)).forEach(k=>delete D[k])})}
function crTime(){if(!CR.ta||!CR.bid)return;const sec=Math.min(2700,Math.round((Date.now()-CR.ta)/1000));CR.ta=0;if(sec>=5)crDay(x=>x.s+=sec)}

/* ---------- rak: pilih ikut kulit ---------- */
/* tab Buku > Storybooks (17 Dis 2026, Mira): rak dalam panel krim kosong; Mama nampak sama + semak buku di bawah */
function crStoryTab(){return`<div class="crlibin">${crLibV(1)}</div>`+(wkid()?'':crCard())}
function crShelf(){const L=crReady(),R=crLog();if(!L.length)return'';const c=L.filter(([id])=>(R[id]||{}).p).length,n=L.filter(([id])=>!(R[id]||{}).p&&!(R[id]||{}).done).length;
  return`<button class="hbgo crlgo" data-cr="lib" data-ck="crshelf">📚 STORYBOOKS<small>${L.length} book${L.length>1?'s':''}${c?' · '+c+' to continue':n?' · '+n+' new':''}</small></button>`}
/* Perpustakaan penuh skrin (17 Dis 2026): latar krim kosong, 3 rak sahaja, tiada mata / bintang. Mama (pv) nampak sama, tiada simpanan. */
function crBox(){let el=crEl('crv');if(el)return el;el=document.createElement('div');el.id='crv';el.className='blv crv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Buku maya');document.body.appendChild(el);
  el.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('[data-cr]');if(b&&!b.disabled)crAct(b.dataset.cr)});
  el.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.target.id==='crsim'){const t=e.target.value,r=HR.onRes,n=HR.onEnd;e.target.value='';if(r)r(t,true,'');if(HR.onEnd===n&&n){HR.rec=null;n()}}});['gesturestart','gesturechange','dblclick'].forEach(k=>el.addEventListener(k,e=>e.preventDefault(),{passive:false}));crSwipe(el);return el}
function crLib(){crHush();crBox();Object.assign(CR,{lib:1,v:'rak',bid:'',ld:0,pv:hbMe()?0:1});crDraw();crEl('crv').scrollTop=0}
function crLibV(inl){const L=crReady(),R=crLog(),G={c:[],n:[],d:[]},np=id=>((crDoc(id)||{}).pg||[]).length,when=([id,b])=>(R[id]||{}).t||b.t||0;
  L.sort((a,b)=>when(b)-when(a)).forEach(x=>{const r=R[x[0]]||{};G[r.p?'c':r.done?'d':'n'].push(x)});
  const big=([id,b])=>`<button class="crlbig" data-cr="open|${esc(id)}"><img src="${crB(b.cov)}" alt=""><span><b>${esc(b.n)}</b><small>Page ${Math.min((R[id]||{}).p||0,np(id)-1)+1} of ${np(id)}</small><i>▶ READ</i></span></button>`;
  const cv=([id,b],lab,cl)=>`<button class="crbk ${cl||''}" data-cr="open|${esc(id)}"><img src="${crB(b.cov)}" alt="${esc(b.n)}"><span>${lab}</span></button>`;
  const sec=(t,h)=>h?`<h3 class="crlh">${t}</h3>${h}`:'';
  return`<div class="crin">${inl?'':'<div class="crltop"><b>📚 Storybooks</b><button class="crlx" data-cr="close" aria-label="Tutup">✕</button></div>'}${(inl?!hbMe():CR.pv)?'<p class="crlpv">Paparan Mama: sama macam Maliq nampak. Apa yang Mama tekan di sini tak disimpan.</p>':''}`
    +sec('Keep reading',G.c.map(big).join(''))+sec('New books',G.n.length?`<div class="crshelf">${G.n.map(x=>cv(x,'New')).join('')}</div>`:'')
    +sec('Finished',G.d.length?`<div class="crshelf">${G.d.map(x=>cv(x,'✓ Done','crdone')).join('')}</div>`:'')+(L.length?'':'<h3 class="crlh">No books yet.</h3>')+`</div>`}

/* ---------- laporan Mama: Kids > Maliq > Laporan (0 token) ---------- */
function crReport(t0,t1,d0,d1){const P=hbD(),L=(P.crl||[]).filter(e=>e&&e.t>=t0&&e.t<t1),I=crIdx(),D=P.crd||{},CRB=P.cr||{};if(!L.length&&!Object.keys(CRB).length)return'';
  const days=Object.keys(D).filter(d=>d>=d0&&d<=d1),pg=days.reduce((s,d)=>s+(D[d].pg||0),0),mn=Math.round(days.reduce((s,d)=>s+(D[d].s||0),0)/60);
  const bn=e=>esc((I[e.b]||{}).n||'Buku')+' m/s '+((e.p||0)+1),tg=(c,t)=>`<span class="crtg ${c}">${t}</span>`,more=(k,n,lab)=>n>8?`<button class="kmmore" data-kmo="${k}">${kmOp(k)?'Tutup':'Semua '+n+' '+lab} ${kmOp(k)?'⌃':'›'}</button>`:'';
  const S={},U={},A={},Q=[];let qr=0,qn=0;const g=(M,e)=>{const n=crN(e.w);return M[n]=M[n]||{w:e.w,s:0,k:0,c:null,h:'',e}};
  L.forEach(e=>{if(e.k==='s'){const o=g(S,e);o.s++;if(e.x)o.h=e.x;o.e=e}
    else if(e.k==='c'){const o=g(S,e);o.c=+e.x;if(!o.s)o.e=e}
    else if(e.k==='k'){const und=/m/.test(e.x)||/^d/.test(e.x),o=g(und?U:S,e);o.k++;o.e=e;if(und&&/m/.test(e.x))o.m=1;if(/h/.test(e.x))o.hh=1}
    else if(e.k==='a'){const o=A[e.w]=A[e.w]||{n:0,e};o.n++;o.e=e}
    else if(e.k==='q'&&Array.isArray(e.x)){qn++;if(e.x[2])qr++;else Q.push(e)}});
  const say=Object.values(S).filter(o=>o.s||o.k||(o.c!=null&&o.c!==1)).sort((a,b)=>(a.c===0?0:1)-(b.c===0?0:1)||b.s-a.s),so=kmOp('crs');
  const sayR=say.slice(0,so?999:8).map(o=>kmRow({t:esc(o.w),s:(o.h?'iPad dengar "'+esc(o.h)+'" · ':o.hh&&!o.s?'senyap lama, iPad tolong sebut · ':o.k&&!o.s?'tekan minta tolong · ':'')+bn(o.e)+(o.s>1?' · '+o.s+' kali':''),
    end:o.c>0?tg('ok','✓ betul cubaan '+o.c):o.c===0?tg('no','✗ belum lepas 3 kali'):tg('sk','tak cuba')})).join('');
  const und=Object.values(U).sort((a,b)=>b.k-a.k),uo=kmOp('cru'),sent=Object.entries(A);
  const undR=und.slice(0,uo?999:8).map(o=>kmRow({t:esc(o.w),s:'tekan '+o.k+'× · '+(o.m?'maksud dibuka':'sebelum baca')+' · '+bn(o.e),end:`<span class="kmcnt">${o.k}×</span>`})).join('')
    +sent.map(([t,o])=>kmRow({t:'"'+esc(t)+'"',s:'tekan TAK FAHAM AYAT · '+bn(o.e),end:tg('sk',o.n>1?o.n+'× ayat':'ayat')})).join('')
    +Q.map(e=>kmRow({t:'S: '+esc(e.w),s:'Dia pilih: '+esc(e.x[0])+' · betul: '+esc(e.x[1])+' · '+bn(e),end:tg('no','salah')})).join('')
    +(qn?kmRow({t:'Soalan cerita',s:'dalam tempoh ni',end:`<span class="kmcnt">${qr} / ${qn} betul</span>`}):'');
  const all={};Object.values(CRB).forEach(b=>Object.entries(b.w||{}).forEach(([w,n])=>all[w]=(all[w]||0)+n)),top=Object.entries(all).sort((a,b)=>b[1]-a[1]).slice(0,10);
  const nU=und.length+sent.length+Q.length;
  let h=`<div class="kmk4"><div><b>${pg}</b><small>muka dibaca</small></div><div><b>${mn}</b><small>minit baca</small></div><div><b>${say.length}</b><small>susah sebut</small></div><div><b>${nU}</b><small>susah faham</small></div></div>`;
  h+=`<p class="kmsub">🗣️ Susah sebut</p><p class="note kmnote">Perkataan yang iPad dengar salah masa dia baca kuat, dan hasil 3 cubaan dia. iPad kadang-kadang salah dengar suara budak: tengok apa yang iPad dengar.</p>`+(sayR||'<p class="note kmnote">Tiada dalam tempoh ni.</p>')+more('crs',say.length,'perkataan');
  if(top.length)h+=`<p class="note kmnote">Sejak mula (semua buku): ${top.map(([w,n])=>esc(w)+(n>1?' '+n+'×':'')).join(', ')}</p>`;
  h+=`<p class="kmsub">🤔 Susah faham</p><p class="note kmnote">Perkataan dia tekan untuk minta tolong, ayat dia tak faham, dan soalan cerita yang salah.</p>`+(undR||'<p class="note kmnote">Tiada dalam tempoh ni.</p>')+more('cru',und.length,'perkataan');
  return kmCard('crrep','📖 Buku maya',h)}

/* ---------- Mama: semak dan luluskan ---------- */
function crCard(){const B=Object.entries(crIdx()).sort((a,b)=>b[1].t-a[1].t),R=crLog();
  const row=([id,b])=>{const d=crDoc(id),r=R[id]||{},ck=d?(d.pg||[]).reduce((n,p)=>n+p.s.reduce((m,s)=>m+Object.keys(s.ck||{}).length,0)+(p.kb?1:0),0):0,op=CR.edit===id,pc=b.tot?Math.round(100*(b.np||0)/b.tot):0;
    const hard=Object.entries(r.w||{}).sort((a,c)=>c[1]-a[1]).slice(0,6).map(x=>x[0]);
    return`<div class="crrow"><div class="crhd"><img src="${crB(b.cov)}" alt=""><div><b>${esc(b.n)}</b><small>${b.st==='baca'?`Mac mini sedang baca: ${b.np||0} / ${b.tot||'?'} muka (${pc}%)`:b.st==='semak'?`Perlu semak · ${b.np} muka${ck?` · ${ck} perkataan ragu`:''}`:`Dalam rak · ${b.np} muka · suara ${b.au==='siap'?'Google':'iPad'}${r.done?' · dah habis':r.p?' · di muka '+(r.p+1):''}`}</small>
      ${hard.length?`<small>Susah: ${hard.map(esc).join(', ')}</small>`:''}</div></div>
      ${b.st==='baca'?`<div class="crbar"><i style="width:${pc}%"></i></div><p class="hbnote"><span class="crspin"></span> Tunggu sekejap…</p>`:`<div class="hbrow2"><button class="btn ghost" data-cr="edit|${esc(id)}">${op?'Tutup':'Semak'}</button><button class="btn ghost" data-cr="open|${esc(id)}">▶ Cuba baca</button>${b.st==='semak'?`<button class="btn" data-cr="pass|${esc(id)}">${CR.sure===id?(ck?ck+' ragu. Pasti?':'Pasti?'):'✓ Luluskan'}</button>`:`<button class="btn ghost" data-cr="pull|${esc(id)}">Keluarkan dari rak</button>`}</div>`}
      ${op&&d?(d.pg||[]).map((p,i)=>`<div class="crpg"><div class="crpgh"><b>Muka ${i+1}</b><span><button data-cr="mv|${esc(id)}|${i}|-1" ${i?'':'disabled'} aria-label="Naik">↑</button><button data-cr="mv|${esc(id)}|${i}|1" ${i<d.pg.length-1?'':'disabled'} aria-label="Turun">↓</button><button data-cr="rm|${esc(id)}|${i}">${CR.sure===id+i?'Pasti buang?':'Buang'}</button></span></div>
        <img src="${crB(p.img)}" alt="Muka surat ${i+1}" loading="lazy">${p.kb?'<p class="crck">Gambar kabur. Banding setiap perkataan.</p>':''}${(p.xt||[]).length?`<p class="crck">Ada pada gambar tapi tiada dalam teks: ${p.xt.map(esc).join(', ')}</p>`:''}
        ${p.s.map((s,j)=>{const c=Object.entries(s.ck||{}),W=crT(s);return`<label class="crlb">Ayat ${j+1}<textarea rows="2" data-crt="${esc(id)}|${i}|${j}">${esc(s.t)}</textarea></label>${c.length?`<p class="crck">Semak: ${c.map(([k,v])=>`<b>${esc(W[k]||'')}</b>${v?' (atau "'+esc(v)+'")':''}`).join(', ')} <button data-cr="ok|${esc(id)}|${i}|${j}">Dah betul</button></p>`:''}`}).join('')||'<p class="hbnote">Tiada tulisan pada muka ni.</p>'}</div>`).join(''):''}</div>`};
  return`<div class="card crpar" data-ck="crpar"><div class="head"><h2>Buku maya Maliq</h2><span class="tot">${B.length}</span></div>
    <p class="hbnote">Tambah buku: di Telegram hantar gambar kulit dengan caption <b>storybook</b>, kemudian semua muka surat ikut turutan. Buku disemak dan masuk rak sendiri. ${typeof blTok==='function'?blTok('lo'):''}</p>${B.map(row).join('')}</div>`}
/* ayat dibetulkan Mira: kotak perkataan lama dipadan semula, suara ayat tu dibuat semula */
function crFix(id,i,j,v){const d=crDoc(id),p=d&&d.pg[i],s=p&&p.s[j];if(!s)return;v=String(v).replace(/\s+/g,' ').trim();if(v===s.t)return;
  if(!v)p.s.splice(j,1);else{const a=crT(s),b=v.split(' '),w=s.w||[];let k=0;
    s.w=a.length===b.length?w:b.map(x=>{for(let q=k;q<a.length;q++)if(crN(a[q])===crN(x)){k=q+1;return w[q]||0}return 0});s.t=v;delete s.ck}
  delete p.aud;p.s.forEach(x=>{delete x.a;delete x.z;delete x.tm});delete d.wa;delete d.wo;wsave('bk-cerita-'+id);const x=crIdx()[id];if(x.au){delete x.au;wsave('bk-cerita')}toast('Ayat dibetulkan.')}

/* ---------- suara + highlight ---------- */
/* muat sekali (janji dikongsi) + nyahkod gambar dulu supaya selak muka terus keluar tanpa kelip (v2, 17 Dis 2026) */
function crGet(id){if(!id)return Promise.resolve('');if(CR.src[id])return Promise.resolve(CR.src[id]);if(CR.gp[id])return CR.gp[id];
  const P=CR.gp[id]=(async()=>{const r=await fetch(crB(id));if(!r.ok)throw 0;const b=await r.blob(),u=URL.createObjectURL(b);
    if(/^image\//.test(b.type||'')){const im=new Image();im.src=u;try{await im.decode()}catch(_){}CR.dec[id]=im}return CR.src[id]=u})();
  P.then(()=>{delete CR.gp[id]},()=>{delete CR.gp[id]});return P}
/* muat SEMUA gambar + suara buku masa buku dibuka: muka semasa dulu, kemudian ke depan, 3 serentak */
function crPreAll(){const d=crDoc(CR.bid);if(!d)return;const me=CR.bid,L=[],add=x=>{if(x&&!L.includes(x))L.push(x)},pg=d.pg||[];
  [pg[CR.p]].concat(pg.slice(CR.p+1),pg.slice(0,CR.p).reverse()).forEach(p=>{if(p){add(crImg(p));crLyIds(p).forEach(add);add(p.aud)}});add(d.wa);add(d.oa);
  let i=0;const nx=()=>{if(CR.bid!==me||i>=L.length)return;crGet(L[i++]).catch(()=>{}).then(nx)};nx();nx();nx()}
function crUnlock(){hrUnlock();if(!CR.au){CR.au=new Audio();CR.au.preload='auto';CR.au.preservesPitch=true;
  CR.au.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';CR.au.play().catch(()=>{})}}
function crHush(){try{if(CR.sa){CR.sa.onended=CR.sa.onerror=null;CR.sa.pause()}}catch(_){}CR.run++;cancelAnimationFrame(CR.raf);clearTimeout(CR.tm);clearTimeout(CR.hint);try{CR.au&&CR.au.pause()}catch(_){}hrHush();hrRecStop();HR.mode='idle'}
function crClip(id,a,z,tick,end){const me=CR.run,sl=CR.slow;crGet(id).then(u=>{if(CR.run!==me)return;const A=CR.au;
    const go=()=>{if(CR.run!==me)return;try{A.currentTime=a}catch(_){}A.playbackRate=sl?.7:1;
      A.play().then(()=>{const f=()=>{if(CR.run!==me)return;const t=A.currentTime;if(t>=z||A.ended){A.pause();return end&&end()}if(t>=a-.05)tick&&tick(t);CR.raf=requestAnimationFrame(f)};f()}).catch(()=>{if(CR.run===me){CR.msg='Tekan Dengar sekali lagi.';crDraw()}})};
    if(CR.cur!==u){CR.cur=u;A.src=u;A.onloadedmetadata=go;A.load()}else go()}).catch(()=>{if(CR.run===me){CR.msg='Suara tak dapat dimuatkan. Semak internet.';crDraw()}})}
/* suara iPad: ikut sempadan perkataan; kalau iPad tak beri sempadan, anggar ikut panjang huruf */
function crSpeak(text,tick,end){const me=CR.run,T=text.split(/\s+/).filter(Boolean),r=(CR.slow?.55:.8),at=[];let c=0,bd=0,fin=0;T.forEach(w=>{const i=text.indexOf(w,c);at.push(i);c=i+w.length});
  const E=()=>{if(fin||CR.run!==me)return;fin=1;clearTimeout(CR.tm);clearTimeout(to);end&&end()};
  const est=i=>{if(bd||CR.run!==me||i>=T.length)return;tick&&tick(i);CR.tm=setTimeout(()=>est(i+1),(140+T[i].length*62+(/[.,!?]/.test(T[i])?260:0))/r*.8)};
  const to=setTimeout(E,HB.sim?T.length*120:4000+text.length*190/r);
  if(HB.sim){T.forEach((w,i)=>setTimeout(()=>CR.run===me&&!fin&&tick&&tick(i),i*110));return}
  try{const u=new SpeechSynthesisUtterance(text),v=hrVoice('en');if(v){u.voice=v;u.lang=v.lang.replace('_','-')}else u.lang='en-GB';u.rate=r;
    u.onstart=()=>est(0);u.onboundary=e=>{if(CR.run!==me||e.name&&e.name!=='word')return;bd=1;clearTimeout(CR.tm);let i=0;while(i+1<at.length&&at[i+1]<=e.charIndex)i++;tick&&tick(i)};
    u.onend=E;u.onerror=E;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(_){E()}}
function crWord(w,slow,cb){const d=crDoc(CR.bid)||{},o=(d.wo||{})[crN(w)],was=CR.slow;crHush();crUnlock();CR.slow=slow;const end=()=>{cb&&cb()};
  if(d.wa&&o)crClip(d.wa,o[0],o[1]+.08,null,end);else crSpeak(String(w).replace(/[^A-Za-z0-9'’-]/g,''),null,end);CR.slow=was}

/* ---------- pembaca v2 (17 Dis 2026, Mira lulus lakaran https://claude.ai/artifact/XYYpAgnceNsC6Dd8eDowBh papan 5–8, "Bina semua") ----------
 * Buka buku = pilih mod: 'dengar' (suara baca, Maliq dengar + tengok) atau 'aku' (Maliq baca dari buku SEBENAR, iPad terus dengar tanpa tekan
 * mikrofon; salah = oren + sebut + cuba lagi; 3 kali = dilepaskan, latih esok). Gambar muka surat (crstage) + lajur butang di TEPI KANAN (crside):
 * Aku baca (biru) = Dengar dulu (iPad baca ayat ni, crHear) / Tak faham / Selak / play-pause; Dengar (oren) = Perlahan / Tak faham / Selak / play-pause.
 * Tak faham = kad atas gambar (ayat + Senang cerita s.e + Bahasa Melayu s.bm, Dengar maksud, Dah faham sambung; log 'a').
 * Selak muka 3D 0.7 s (crLeaf, ikut prefers-reduced-motion), leret kiri / kanan, semua gambar + suara dimuat masa buka (crPreAll).
 * Ayat semasa berlatar lembut (.crsn.cur). Senyap > 5 s pada satu perkataan (Aku baca) = perkataan berdenyut + iPad sebut perlahan (crHintGo, log k 'gh').
 * Habis buku = soalan cerita pg.q (maks 3, log 'q') kemudian Hero Points (crEvents → apEvents, kongsi had A+). Tekan perkataan = sebut + maksud. */
const crPW=()=>{const L=[];((crPg()||{}).s||[]).forEach((s,si)=>crT(s).forEach((t,wi)=>L.push({t,si,wi})));return L};
const crBare=w=>String(w||'').replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g,'');
function crMsg(t){CR.msg=t;const e=crEl('crmsg');if(!e)return;e.lastChild.textContent=t;e.classList.toggle('bad',CR.wrong>=0);e.firstChild.className='crdot '+(!CR.on?'off':CR.wrong>=0?'bad':'on')}
function crPaintW(){const E=crEl('crcap');if(!E)return;E.querySelectorAll('[data-q]').forEach(e=>{const g=+e.dataset.q;e.classList.toggle('on',g===CR.k);e.classList.toggle('bad',g===CR.wrong);e.classList.toggle('ok',g<CR.okTo&&g!==CR.k);e.classList.toggle('pulse',g===CR.pulse&&g===CR.k)});
  E.querySelectorAll('.crsn').forEach(s=>s.classList.toggle('cur',!!s.querySelector('.crq.on')));crDock()}
/* dock Mac: perkataan semasa x1.75, sebelah x1.32, x1.1; jiran ditolak ke tepi (transform sahaja, baris tak melompat) */
function crDock(){const E=crEl('crcap');if(!E)return;const W=[...E.querySelectorAll('[data-q]')];W.forEach(e=>e.style.transform='');const k=W.findIndex(e=>+e.dataset.q===CR.k);if(k<0)return;
  const top=W[k].offsetTop,L=W.filter(e=>Math.abs(e.offsetTop-top)<4),c=L.indexOf(W[k]),S=[1.75,1.32,1.1];
  const pl=6,pr=E.clientWidth-6,nat=L[L.length-1].offsetLeft+L[L.length-1].offsetWidth-L[0].offsetLeft;
  let sc=L.map((e,i)=>S[Math.abs(i-c)]||1),ex=L.map((e,i)=>(sc[i]-1)*e.offsetWidth);const room=pr-pl-nat,tot=ex.reduce((a,b)=>a+b,0);
  if(tot>room){const f=Math.max(0,room)/tot;sc=sc.map(v=>1+(v-1)*f);ex=ex.map(v=>v*f)}   // baris penuh: besar sikit sahaja, jangan terkeluar
  const dx=L.map(()=>0);
  for(let i=c+1,a=ex[c]/2;i<L.length;i++){dx[i]=a+ex[i]/2;a+=ex[i]}
  for(let i=c-1,a=ex[c]/2;i>=0;i--){dx[i]=-(a+ex[i]/2);a+=ex[i]}
  const lo=Math.min(...L.map((e,i)=>e.offsetLeft+dx[i]-ex[i]/2)),hi=Math.max(...L.map((e,i)=>e.offsetLeft+e.offsetWidth+dx[i]+ex[i]/2));
  const sh=hi>pr?Math.max(pr-hi,pl-lo):lo<pl?pl-lo:0;
  L.forEach((e,i)=>{if(sc[i]>1||dx[i]||sh)e.style.transform=`translateX(${(dx[i]+sh).toFixed(1)}px) scale(${sc[i]})`});
  const w=W[k],t=w.offsetTop;if(t<E.scrollTop+8||t+w.offsetHeight>E.scrollTop+E.clientHeight-8)E.scrollTo({top:Math.max(0,t-E.clientHeight/3),behavior:crCalm()?'auto':'smooth'})}
window.addEventListener('resize',()=>{if(crEl('crcap'))crDock()});
const crStart=()=>CR.m==='aku'?crAGo():crDGo();

/* ---------- mod Dengar: fail suara Google (pg.aud + tm) atau suara iPad; Perlahan = CR.slow ---------- */
function crDGo(){const p=crPg();if(!p)return;crHush();crUnlock();CR.on=1;CR.msg='';crDraw();const me=CR.run,W=crPW(),S=p.s||[];if(!W.length)return crPgDone(me);
  let g=CR.k>=0&&CR.k<W.length?CR.k:0;const set=i=>{if(CR.run!==me||i===CR.k)return;CR.k=i;CR.okTo=i;crPaintW()};
  if(p.aud&&S.every(s=>s.tm&&s.tm.length===crT(s).length&&s.z!=null)){const T=S.flatMap(s=>s.tm);
    crClip(p.aud,Math.max(0,T[g][0]-.05),S[S.length-1].z+.05,t=>{let i=g;for(let x=g;x<T.length;x++)if(t>=T[x][0]-.03)i=x;set(i)},()=>crPgDone(me))}
  else{const go=n=>{if(CR.run!==me)return;const s=S[n];if(!s)return crPgDone(me);const o=W.findIndex(w=>w.si===n);crSpeak(s.t,i=>set(o+i),()=>{CR.tm=setTimeout(()=>go(n+1),HB.sim?20:350)})};go(W[g].si)}}
/* muka habis: terus selak ke muka seterusnya (tiada tunggu 1.4 s lagi; animasi selak ganti rehat). Muka dibaca sendiri dikira untuk Hero Points (o.run). */
function crPgDone(me){if(CR.run!==me)return;CR.k=-1;CR.okTo=1e4;CR.wrong=-1;CR.pulse=-1;crPaintW();crDay(x=>x.pg++);crPut(o=>{const r=o.run=o.run||{a:0,d:0};r[CR.m==='aku'?'a':'d']++});
  if(!crPW().length){CR.tm=setTimeout(()=>{if(CR.run===me&&CR.on)crTurn()},HB.sim?60:3000);return}   // muka gambar sahaja: masa untuk tengok gambar
  if(CR.on)crTurn()}
function crTurn(){const d=crDoc(CR.bid);if(!d)return;if(CR.p>=d.pg.length-1)return crEnd();crFlipSet(1);CR.p++;crPut(o=>{o.p=CR.p});crLoad()}
function crBack(){if(CR.p<=0)return;crHush();crFlipSet(-1);CR.p--;crPut(o=>{o.p=CR.p});crLoad()}
function crSelak(){crHush();CR.pop=null;CR.tf=null;crTurn()}
/* ---------- selak 3D: daun muka lama berpusing di atas muka baru ---------- */
function crFlipSet(dir){if(crCalm()){CR.flip=null;return}const p=crPg();CR.flip={dir,t0:Date.now(),src:dir>0&&p?(CR.src[crImg(p)]||crB(crImg(p))):''}}
function crLeaf(){const F=CR.flip,st=crEl('crstage');if(!F||!st)return;const el=Date.now()-F.t0;if(el>=CR_FLIP){CR.flip=null;return}
  const im=st.querySelector('img'),src=F.dir>0?F.src:im&&im.getAttribute('src');if(!src)return;
  const L=document.createElement('div');L.className='crleaf '+(F.dir>0?'fw':'bk');L.innerHTML=`<img src="${esc(src)}" alt=""><i></i><b></b>`;
  [L,L.querySelector('i')].forEach(x=>x.style.animationDelay=(-el)+'ms');st.appendChild(L);setTimeout(()=>L.remove(),CR_FLIP-el+40)}

/* ---------- mod Aku baca: dengar terus, betulkan bila salah ---------- */
function crAGo(){const W=crPW();crHush();crUnlock();CR.on=1;CR.idle=0;CR.last='';CR.mt=(CR.mt||0)+1;
  hrSet(W.map(w=>w.t).join(' '));HR.lang='en';HR.blocked=false;CR.map=[];W.forEach((w,i)=>{if(hrN(w.t))CR.map.push(i)});
  const b=CR.map.findIndex(g=>g>=CR.okTo);if(!CR.map.length||b<0){crDraw();return crPgDone(CR.run)}
  HR.base=b;if(CR.wrong<0)CR.msg='Aku dengar… baca dari buku kau';crDraw();crAListen()}
function crAPaint(ptr){const g=CR.map[ptr];if(CR.wrong<0){CR.k=g==null?-1:g;CR.okTo=g==null?1e4:g}if(CR.k!==CR.pulse)CR.pulse=-1;crPaintW()}
function crAListen(){const me=CR.run;HR.mode='cr';crAPaint(HR.base);crHintArm();
  hrRecStart((t,fin)=>{if(CR.run!==me)return;CR.last=t;CR.idle=0;if(String(t||'').trim())CR.hs=Date.now();crAStep(hrWs(t),fin,false);if(CR.run===me)crHintArm()},
    ()=>{if(CR.run!==me)return;crAStep(hrWs(CR.last),true,true);if(CR.run!==me||!CR.on)return;CR.last='';
      if(HR.blocked||!HB_SR&&!HB.sim){crHush();CR.on=0;CR.msg='Mikrofon tak jalan. Buka app ni dalam Safari dan benarkan mikrofon.';return crDraw()}
      if(++CR.idle>8){crHush();CR.on=0;CR.msg='Rehat dulu. Tekan play bila nak sambung.';return crDraw()}crAListen()},'en')}
/* senyap > 5 s pada perkataan yang sama: perkataan berdenyut + iPad sebut perlahan, kemudian dengar semula (bukan dikira salah) */
function crHintArm(){clearTimeout(CR.hint);if(CR.m!=='aku'||!CR.on||CR.k<0)return;if(CR.hk!==CR.k){CR.hk=CR.k;CR.hs=Date.now()}
  const me=CR.run,k=CR.k;CR.hint=setTimeout(()=>{if(CR.run===me&&CR.on&&CR.k===k&&CR.wrong<0&&!CR.tf&&!CR.pop&&CR.pulse!==k)crHintGo()},Math.max(300,(CR.hms||5000)-(Date.now()-(CR.hs||Date.now()))))}
function crHintGo(){const g=CR.k,w=crPW()[g];if(!w)return;const r=crBare(w.t)||w.t;crHush();CR.pulse=g;crPaintW();crEv('k',r,'gh');crMsg('Bunyinya "'+r+'". Cuba sebut.');
  const tok=CR.mt=(CR.mt||0)+1;crWord(r,1,()=>{if(CR.mt!==tok||!CR.on)return;CR.hs=Date.now();crAListen()})}
/* perkataan yang dah dicuba 3 kali (CR.skip) dikira lepas supaya dia tak tersangkut */
function crAStep(T,fin,commit){T=T.slice();let a=hrAlign(T,fin),g=0;
  while(a.bad>=0&&CR.skip.has(HR.E[a.bad].n)&&g++<9){const at=Math.min(T.length,a.bad-HR.base),n=HR.E[a.bad].n;
    if(a.why==='salah'){const k=[0,1,-1,2,-2].map(x=>at+x).find(x=>T[x]===a.heard);T[k==null?at:k]=n}else T.splice(at,0,n);a=hrAlign(T,fin)}
  if(a.bad>=0)return crAMiss(a.bad,a);
  if(CR.wrong>=0&&a.ptr>CR.wb){const w=HR.E[CR.wb];crEv('c',crBare(w.raw)||w.n,CR.tr[w.n]||1);CR.wrong=-1;crMsg('Betul! Teruskan.')}
  if(a.ptr>=HR.E.length){crHush();CR.msg='';crAPaint(a.ptr);return crPgDone(CR.run)}   // tiada "Good job!" setiap muka lagi: terus selak
  if(commit)HR.base=a.ptr;crAPaint(a.ptr)}
function crAMiss(e,a){const w=HR.E[e],n=w.n,r=crBare(w.raw)||n;crHush();const t=CR.tr[n]=(CR.tr[n]||0)+1;CR.bad.add(n);
  crPut((o,P)=>{o.w[n]=(o.w[n]||0)+1;if(t===1)hbLtAdd(P,w,'en')});crEv('s',r,a.why==='salah'?a.heard:'');
  HR.base=e;CR.wb=e;CR.wrong=CR.k=CR.okTo=CR.map[e];CR.pulse=-1;
  if(t>=3){CR.skip.add(n);crEv('c',r,0);CR.msg='Tak apa. Kita latih "'+r+'" esok.'}else CR.msg=(a.why==='tinggal'?'Tertinggal "':'Hampir! Bunyinya "')+r+'". Cuba lagi.';
  crDraw();const tok=CR.mt=(CR.mt||0)+1;
  crWord(r,0,()=>{if(CR.mt!==tok||!CR.on)return;if(t>=3){CR.wrong=-1;HR.base=e+1}crAListen()})}
/* Dengar dulu (Aku baca): iPad baca ayat semasa dengan highlight, kemudian dengar Maliq semula dari perkataan yang sama */
function crHear(){if(CR.hear)return crHearStop(1);const p=crPg(),W=crPW(),S=(p&&p.s)||[];if(!W.length)return;const g=Math.max(0,Math.min(CR.k>=0?CR.k:CR.okTo,W.length-1)),si=W[g].si,s=S[si],o=W.findIndex(w=>w.si===si);if(!s)return;
  CR.hkeep={k:CR.k,okTo:CR.okTo,wrong:CR.wrong,was:CR.on};crHush();CR.on=0;CR.hear=1;CR.pulse=-1;CR.wrong=-1;CR.pop=null;CR.msg='Dengar dulu, lepas tu kau baca.';crDraw();
  const me=CR.run,ok0=CR.hkeep.okTo,set=i=>{if(CR.run!==me)return;CR.k=i;CR.okTo=ok0;crPaintW()},end=()=>{if(CR.run===me)crHearStop(1)};
  if(p.aud&&s.tm&&s.tm.length===crT(s).length&&s.z!=null)crClip(p.aud,Math.max(0,s.tm[0][0]-.05),s.z+.05,t=>{let i=0;s.tm.forEach((m,x)=>{if(t>=m[0]-.03)i=x});set(o+i)},end);
  else crSpeak(s.t,i=>set(o+i),end)}
function crHearStop(go){if(!CR.hear)return;const K=CR.hkeep||{};CR.hear=0;crHush();CR.k=K.k;CR.okTo=K.okTo;CR.wrong=K.wrong;CR.msg='';if(go&&K.was){CR.on=1;crAGo()}else crDraw()}

/* ---------- Tak faham: kad atas gambar (ayat semasa + Senang cerita + Bahasa Melayu) ---------- */
function crTF(){if(CR.tf)return crTFx(1);const p=crPg(),S=(p&&p.s)||[],W=crPW();if(!S.length)return;const g=Math.max(0,Math.min(CR.k>=0?CR.k:CR.okTo,W.length-1)),s=S[W[g]?W[g].si:0]||S[0];
  const was=CR.on;crHush();CR.on=0;CR.pop=null;CR.pulse=-1;CR.tf={t:s.t,e:s.e||'',bm:s.bm||'',was};crEv('a',s.t);crDraw()}
function crTFx(go){const was=CR.tf&&CR.tf.was;CR.tf=null;crHush();if(go===2||go&&was){CR.on=1;crStart()}else crDraw()}
function crTFSay(){const T=CR.tf;if(!T)return;crHush();crUnlock();const bm=()=>{if(T.bm&&CR.tf===T)hrSay(T.bm,null,.85,'ms')};if(T.e)crSpeak(T.e,null,bm);else if(T.bm)bm();else crSpeak(T.t,null,null)}

/* ---------- tekan perkataan: sebut + maksud, kemudian sambung ---------- */
function crTap(g){const w=crPW()[g];if(!w||!crN(w.t))return;const r=crBare(w.t),m=((crPg()||{}).kw||{})[crN(w.t)]||{},was=CR.on;
  crEv('k',r,(CR.m==='aku'?'g':'d')+(m.m?'m':''));crHush();CR.on=0;CR.pop={g,r,m:m.m||'',b:m.b||''};crDraw();const tok=CR.mt=(CR.mt||0)+1;
  crWord(r,0,()=>{if(CR.mt!==tok)return;CR.tm=setTimeout(()=>{if(CR.mt!==tok)return;CR.pop=null;if(was)crStart();else crDraw()},m.m||m.b?2800:900)})}

/* ---------- gambar hidup (18 Dis 2026, Mira; ujian buku Pinocchio): mod Dengar SAHAJA. Tekan benda dalam gambar (pg.ob dari Mac mini cerita_hidup.py:
 * {n nama English, b BM, f bunyi, x y w h pecahan gambar}) = bahagian gambar tu membesar + bergoyang, huruf besar keluar satu-satu, suara sebut nama + bunyi
 * (fail d.oa + d.oo, tiada = suara iPad), kemudian cerita sambung sendiri. Tiada token masa main. Log 'o'. ---------- */
/* bunyi sebenar (18 Dis 2026, Mira "tolong download bunyi"): fail domain awam / CC0 dari Wikimedia Commons dalam app/snd/<k>.mp3 (sumber: snd/SUMBER.md), dimainkan selepas suara sebut nama */
/* 19 Dis 2026: hanya bunyi yang DISAHKAN pengelas bunyi macOS; bear / dog / elephant / frog / monkey / water dibuang (salah atau tak dapat disahkan), iPad sebut perkataan bunyi sahaja */
const CR_SND='bell car cat chicken clock cow door duck goat lion rain rooster sheep train whale wolf'.split(' '),CR_SNA={kitten:'cat',puppy:'dog',hen:'chicken',cockerel:'rooster',pony:'horse',lamb:'sheep',piglet:'pig',duckling:'duck',sea:'water',wave:'water',river:'water',pond:'water',bees:'bee',birds:'bird',cub:'lion',fireplace:'fire',storm:'thunder',mice:'mouse'};
const crSnd=n=>{n=crN(n);n=CR_SNA[n]||n;return CR_SND.includes(n)?n:CR_SND.includes(n.replace(/s$/,''))?n.replace(/s$/,''):''};
function crObj(i){const p=crPg(),o=crObs(p)[i];if(!o||CR.m==='aku'||CR.tf||CR.v!=='baca'||CR.ld)return;const d=crDoc(CR.bid)||{},c=(d.oo||{})[crN(o.n)],was=CR.ob?CR.ob.was:CR.on;
  crEv('o',o.n,'');crHush();crUnlock();CR.on=0;CR.pop=null;CR.ob={i,was};crDraw();const tok=CR.mt=(CR.mt||0)+1,sk=crSnd(o.n);
  const end0=()=>{if(CR.mt!==tok)return;CR.tm=setTimeout(()=>{if(CR.mt!==tok)return;CR.ob=null;if(was){CR.on=1;crStart()}else crDraw()},HB.sim?250:1300)};
  const end=()=>{if(CR.mt!==tok)return;if(!sk||HB.sim){CR.sk=sk;return end0()}try{const A=CR.sa=CR.sa||new Audio();A.src='snd/'+sk+'.mp3';A.onended=A.onerror=()=>{A.onended=A.onerror=null;end0()};A.play().catch(end0)}catch(_){end0()}};
  CR.tm=setTimeout(()=>{if(CR.mt!==tok)return;if(d.oa&&c&&!HB.sim)crClip(d.oa,c[0],c[1]+.05,null,end);else crSpeak(o.n+(o.f&&!sk?'. '+o.f:''),null,end)},HB.sim?20:Math.min(1100,350+o.n.length*110))}

/* ---------- habis buku: soalan cerita, kemudian Hero Points ---------- */
/* Hero Points buku cerita (Mira 17 Dis 2026): Aku baca habis = +10, Dengar cerita = 0, buku sama dibaca lagi = penuh setiap kali (had A+ seminggu tetap terpakai).
 * Dikira hanya bila sekurang-kurangnya 70% muka dibaca sendiri (Aku baca), bukan Selak. */
const CR_PT={a:10,d:0,rep:'penuh'};
function crPt(m,k){const v=CR_PT[m==='a'?'a':'d']||0;return CR_PT.rep==='penuh'?v:CR_PT.rep==='separuh'?(k===0?v:k===1?Math.round(v/2):0):(k===0?v:0)}
function crEvents(){const ev=[],I=crIdx();Object.entries(crLog()).forEach(([id,o])=>{if(!o)return;const n=(I[id]||{}).n||o.n||'buku';let k=0;
  (o.fin||[]).forEach(f=>{if(!f||!f.ok)return;const v=crPt(f.m,k++);if(v>0)ev.push({id:'hbcr'+id+f.t,t:f.t,v,n:'Storybook: habis '+n+(k>1?' (ulang)':'')+(f.m==='a'?' · baca sendiri':' · dengar')})})});return ev}
function crFinPts(){const o=crLog()[CR.bid]||{},F=(o.fin||[]),f=F[F.length-1];if(!f)return 0;if(f.m==='d')return -2;if(!f.ok)return -1;return crPt(f.m,F.filter(x=>x&&x.ok).length-1)}
function crEnd(){crHush();CR.on=0;crTime();const d=crDoc(CR.bid)||{pg:[]},N=d.pg.length;CR.tf=null;CR.pop=null;CR.hear=0;
  crPut(o=>{const r=o.run||{a:0,d:0};const m=r.a>=r.d?'a':'d';o.fin=(o.fin||[]).concat([{t:Date.now(),m,ok:(m==='a'?r.a:r.a+r.d)>=Math.ceil(N*.7)?1:0}]);o.run={a:0,d:0};o.p=0;o.done=Date.now()});
  const seen=new Set(),Q=d.pg.map(p=>p&&p.q).filter(q=>q&&q.q&&Array.isArray(q.o)&&q.o.length>1&&!seen.has(q.q)&&seen.add(q.q));
  CR.qs=Q.length>3?[Q[0],Q[Math.floor(Q.length/2)],Q[Q.length-1]]:Q;Object.assign(CR,{qi:0,qp:-1,qr:0,ld:0,v:CR.qs.length?'soalan':'habis'});crDraw();if(CR.v==='soalan')crQSay()}
function crQSay(){const q=CR.qs[CR.qi];if(!q)return;crHush();crUnlock();crSpeak(q.q,null,null)}
function crQAns(i){const q=CR.qs[CR.qi];if(!q||CR.qp>=0)return;const a=+q.a,ok=i===a?1:0;CR.qp=i;CR.qr+=ok;crHush();
  crEv('q',q.q,[q.o[i],q.o[a],ok]);crPut(o=>{const x=o.q=Array.isArray(o.q)?o.q:[0,0];x[0]+=ok;x[1]++});crDraw();hrSay(ok?'Yes! Well done.':'The answer is: '+String(q.o[a]),null,.85,'en')}
function crQNext(){crHush();CR.qi++;CR.qp=-1;if(CR.qi>=CR.qs.length){CR.v='habis';return crDraw()}crDraw();crQSay()}

/* ---------- aliran ---------- */
function crOpen(id){const d=crDoc(id);if(!d||!(d.pg||[]).length){toast('Buku ni belum sampai ke tablet. Cuba sekejap lagi.');return}
  crHush();const r=crLog()[id]||{};crTime();Object.assign(CR,{bid:id,ta:Date.now(),pv:hbMe()?0:1,p:Math.min(r.p||0,d.pg.length-1),k:-1,okTo:0,wrong:-1,on:0,m:'',msg:'',pop:null,ob:null,tr:{},ld:0,v:'pilih',
    slow:0,tf:null,hear:0,pulse:-1,flip:null,qs:[],hk:-1});CR.skip.clear();CR.bad.clear();
  crBox();try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>CR.wl=l).catch(()=>{})}catch(_){}
  crDraw();crEl('crv').scrollTop=0;crPreAll()}
/* muat gambar + suara muka ni (biasanya dah ada dari crPreAll); siap = terus mula (CR.on) atau lukis */
function crLoad(){const p=crPg();Object.assign(CR,{k:-1,okTo:0,wrong:-1,ob:null,pop:null,tf:null,hear:0,pulse:-1,v:'baca'});if(!p)return crEnd();const me=++CR.ldn||(CR.ldn=1),L=[crImg(p),p.aud,(crDoc(CR.bid)||{}).wa].concat(crLyIds(p)).filter(x=>x&&!CR.src[x]);let n=0;
  const go=()=>{CR.ld=0;if(!CR.on)return crDraw();const w=CR.flip&&CR.m!=='aku'?Math.max(0,CR_FLIP-(Date.now()-CR.flip.t0)):0;   // Dengar: suara mula lepas selak siap
    if(!w)return crStart();crDraw();const r=CR.run;CR.tm=setTimeout(()=>{if(CR.run===r&&CR.on&&CR.v==='baca')crStart()},w)};
  if(!L.length)return go();CR.ld=1;CR.pc=8;crDraw();
  Promise.all(L.map(x=>crGet(x).catch(()=>{}).then(()=>{n++;CR.pc=Math.round(100*n/L.length);if(CR.ldn===me){const b=crEl('crpc');if(b){b.style.width=CR.pc+'%';crEl('crpt').textContent=CR.pc+'%'}}}))).then(()=>{if(CR.ldn===me&&crEl('crv'))go()})}
function crClose(){crTime();crHush();CR.on=0;CR.mt=(CR.mt||0)+1;Object.values(CR.src).forEach(u=>{try{URL.revokeObjectURL(u)}catch(_){}});CR.src={};CR.dec={};CR.cur='';CR.ldn=(CR.ldn||0)+1;try{CR.wl&&CR.wl.release()}catch(_){}CR.wl=null;
  CR.tf=null;CR.hear=0;CR.flip=null;
  if(CR.lib&&CR.v!=='rak'&&crEl('crv')){CR.v='rak';CR.bid='';CR.ld=0;crDraw();crEl('crv').scrollTop=0;return render(true)}
  CR.lib=0;const e=crEl('crv');if(e)e.remove();CR.v='';render(true)}
function crAct(x){const[a,y]=x.split('|');
  if(a==='ob')return crObj(+y);
  if(CR.ob){const w=CR.ob.was;CR.ob=null;CR.mt=(CR.mt||0)+1;if(a==='pp'&&w){CR.on=1;return crStart()}}
  if(CR.hear&&a!=='dd')crHearStop(0);
  if(a==='close')return crClose();
  if(a==='open')return crOpen(y);
  if(a==='m'){CR.m=y==='aku'?'aku':'dengar';CR.on=1;crUnlock();return crLoad()}
  if(a==='pp'){CR.mt=(CR.mt||0)+1;CR.pop=null;if(CR.tf)return crTFx(2);if(CR.on){crHush();CR.on=0;CR.msg=CR.m==='aku'?'Rehat. Tekan play untuk sambung.':'';return crDraw()}
    CR.on=1;if(CR.okTo>=1e4)return crTurn();return crStart()}
  if(a==='w')return crTap(+y);
  if(CR.v==='baca'&&!CR.ld){
    if(a==='dd')return CR.m==='aku'&&crHear();
    if(a==='slow'){CR.slow=CR.slow?0:1;if(CR.on&&CR.m!=='aku')return crDGo();return crDraw()}
    if(a==='tf')return crTF();
    if(a==='tfx')return crTFx(2);
    if(a==='tfh')return crTFSay();
    if(a==='sl')return crSelak();
    if(a==='bk')return crBack()}
  if(CR.v==='soalan'){if(a==='qa')return crQAns(+y);if(a==='qn')return crQNext();if(a==='qs')return crQSay()}}
/* leret kiri = muka seterusnya, kanan = muka sebelum (atas gambar sahaja) */
function crSwipe(el){el.addEventListener('touchstart',e=>{const t=e.touches[0];CR.sw=CR.v==='baca'&&!CR.ld&&!CR.tf&&e.touches.length===1&&e.target.closest('.crpic')?{x:t.clientX,y:t.clientY,t:Date.now()}:null},{passive:true});
  el.addEventListener('touchend',e=>{const s=CR.sw;CR.sw=null;if(!s)return;const t=e.changedTouches[0],dx=t.clientX-s.x,dy=t.clientY-s.y;
    if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.5||Date.now()-s.t>900)return;crAct(dx<0?'sl':'bk')},{passive:true})}

/* ---------- skrin ---------- */
const CRI={x:'<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  pause:'<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><rect x="6" y="4" width="6" height="22" rx="2" fill="currentColor"/><rect x="18" y="4" width="6" height="22" rx="2" fill="currentColor"/></svg>',
  play:'<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><path d="M9 5 L27 16 L9 27 Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  hp:'<svg width="56" height="56" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 38v-6a20 20 0 0 1 40 0v6"/><rect x="8" y="38" width="12" height="18" rx="5"/><rect x="44" y="38" width="12" height="18" rx="5"/></svg>',
  mic:'<svg width="56" height="56" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><rect x="22" y="6" width="20" height="34" rx="10"/><path d="M12 30a20 20 0 0 0 40 0M32 50v8"/></svg>',
  spk:'<svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h5l7-6v20l-7-6H5z"/><path d="M22 11a7 7 0 0 1 0 10M25.5 7.5a12 12 0 0 1 0 17"/></svg>',
  q:'<svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 11a5 5 0 1 1 7 4.6c-1.3.6-2 1.6-2 3V20"/><circle cx="16" cy="26" r=".6" fill="currentColor"/></svg>',
  turn:'<svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6h10a4 4 0 0 1 4 4v16a3 3 0 0 0-3-3H6z"/><path d="M22 12l5 4-5 4"/></svg>',
  slow:'<svg width="36" height="34" viewBox="0 0 36 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 22a11 11 0 0 1 22 0z"/><path d="M11 15l4 7M21 15l-4 7"/><path d="M27 20c2 0 4-1 4-3.5S29 13 27 14"/><path d="M8 22v3M24 22v3"/></svg>'};
function crDraw(){const el=crEl('crv');if(!el)return;el.classList.toggle('crlib',CR.v==='rak');if(CR.v==='rak'){const top=el.scrollTop;el.innerHTML=crLibV();el.scrollTop=top;return}
  if(!CR.ld&&CR.v==='baca'&&!crPg()){toast('Buku ni dah dikeluarkan dari rak.');return setTimeout(crClose,0)}
  const b=crIdx()[CR.bid]||{},d=crDoc(CR.bid)||{pg:[]},p=crPg(),N=d.pg.length,pv=CR.pv?'<p class="crlpv">Paparan Mama: sama macam Maliq nampak. Apa yang Mama tekan di sini tak disimpan.</p>':'';
  const prog=`<span class="crprog${CR.m==='aku'?' aku':''}" aria-label="Muka ${CR.p+1} daripada ${N}"><span><i style="width:${Math.round(100*(CR.p+1)/Math.max(1,N))}%"></i></span><small>${CR.p+1} / ${N}</small></span>`;
  const top=x=>`<div class="crtop"><button class="crx" data-cr="close" aria-label="Tutup buku">${CRI.x}</button>${x||''}<span class="crx0"></span></div>`;let h='';
  if(CR.v==='pilih')h=top()+`<div class="crpk"><img class="crcov" src="${crB(b.cov)}" alt="${esc(b.n)}"><h2>${esc(b.n)}</h2>${CR.p?`<p class="crpks">Sambung muka ${CR.p+1}</p>`:''}<p class="crpkq">Nak baca macam mana?</p>
    <div class="crmodes"><button class="crmd d" data-cr="m|dengar">${CRI.hp}<span>Dengar cerita</span></button><button class="crmd a" data-cr="m|aku">${CRI.mic}<span>Aku baca</span></button></div>${pv}</div>`;
  else if(CR.ld)h=top(prog)+`<div class="crload"><span class="crspin big"></span><b>Membuka muka surat ${CR.p+1}… <span id="crpt">${CR.pc}%</span></b><div class="crbar"><i id="crpc" style="width:${CR.pc}%"></i></div></div>`;
  else if(CR.v==='baca'){let g=0;const aku=CR.m==='aku';
    const cap=(p.s||[]).map(s=>`<span class="crsn">${crT(s).map(t=>`<button class="crq" data-q="${g}" data-cr="w|${g++}">${esc(t)}</button>`).join(' ')}</span>`).join(' ')||'<span class="crnone">Tengok gambar ni.</span>';
    const pop=CR.pop?`<div class="crpop" role="status"><b>${esc(CR.pop.r)}</b>${CR.pop.m?`<span>${esc(CR.pop.m)}</span>`:''}${CR.pop.b?`<small>BM: ${esc(CR.pop.b)}</small>`:''}</div>`:'';
    const msg=CR.msg||(aku?(CR.on?'Aku dengar… baca dari buku kau':'Tekan play untuk mula'):(CR.on?'Dengar dan tengok':'Rehat. Tekan play untuk sambung.'));
    const st=`<p class="crst${CR.wrong>=0?' bad':''}" id="crmsg" aria-live="polite"><i class="crdot ${!CR.on?'off':CR.wrong>=0?'bad':'on'}"></i><span>${esc(msg)}</span></p>`;
    const sim=HB.sim&&aku&&CR.on?'<input id="crsim" class="hbin" autocomplete="off" placeholder="Simulasi: taip apa yang didengar, Enter">':'';
    const T=CR.tf,tf=T?`<div class="crtf"><div class="crtfc" role="dialog" aria-label="Tak faham ayat"><p class="crtfs">${esc(T.t)}</p>${T.e?`<div class="crtfe"><small>Senang cerita</small><p>${esc(T.e)}</p></div>`:''}${T.bm?`<div class="crtfb"><small>Bahasa Melayu</small><p>${esc(T.bm)}</p></div>`:''}${T.e||T.bm?'':'<p class="crtfn">Tekan perkataan yang susah untuk tengok maksudnya.</p>'}
      <div class="crtfa"><button class="crtfh" data-cr="tfh">${CRI.spk}Dengar maksud</button><button class="crtfok" data-cr="tfx">Dah faham, sambung</button></div></div></div>`:'';
    const pc=v=>(v*100).toFixed(1)+'%',Y=p.ly&&p.ly.bg?p.ly:null,O=!aku&&!T?crObs(p):[],Z=CR.ob&&O[CR.ob.i];
    const STAR='<i class="crstar" style="--dx:-260%;--dy:-320%"></i><i class="crstar" style="--dx:260%;--dy:-320%"></i><i class="crstar" style="--dx:-420%;--dy:-60%"></i><i class="crstar" style="--dx:420%;--dy:-60%"></i><i class="crstar" style="--dx:0%;--dy:-460%"></i><i class="crstar" style="--dx:-300%;--dy:200%"></i><i class="crstar" style="--dx:300%;--dy:200%"></i>';
    const lyh=Y?(Y.fx||[]).map(f=>`<i class="crfx ${esc(f.k)}" style="${f.x!=null?`left:${+f.x}%;`:''}${f.y!=null?`top:${+f.y}%;`:''}${f.d?`animation-delay:-${+f.d}s`:''}"></i>`).join('')+(Y.L||[]).map((o,i)=>{const hit=Z&&CR.ob.i===i,tg=aku||T?'span':'button',fr=o.fr||[];
      return `<${tg} class="crlb ${esc(o.a||'breath')}${fr.length>3?' n4':''}${aku?' still':''}${hit?' hit':''}"${tg==='button'?` data-cr="ob|${i}" aria-label="${esc(o.n)}"`:''} style="left:${+o.l}%;bottom:${+o.bo}%;height:${+o.h}%;width:${(o.h*o.r/(Y.r||1)).toFixed(1)}%;--d:-${(i*2.3).toFixed(1)}s"><span class="in">${fr.map((f,j)=>`<img class="f${j}" src="${CR.src[f]||crB(f)}" alt="" style="height:${(((o.hs||[])[j]||1)*100).toFixed(0)}%">`).join('')}</span>${hit?STAR:''}</${tg}>`}).join(''):'';
    const obs=Y?`<div class="crlyw">${lyh}</div>`:O.map((o,i)=>({o,i})).sort((a,b)=>b.o.w*b.o.h-a.o.w*a.o.h).map(({o,i})=>`<button class="crob" data-cr="ob|${i}" aria-label="${esc(o.n)}" style="left:${pc(o.x)};top:${pc(o.y)};width:${pc(o.w)};height:${pc(o.h)}"><i></i></button>`).join('');
    const wordH=Z?`<div class="crobw" style="font-size:${Math.min(20,112/Z.n.length).toFixed(1)}cqw">${[...Z.n.toUpperCase()].map((ch,j)=>`<b style="animation-delay:${(.3+j*.13).toFixed(2)}s">${ch===' '?'&nbsp;':esc(ch)}</b>`).join('')}</div>${Z.b&&Z.b.toLowerCase()!==Z.n.toLowerCase()?`<small>${esc(Z.b)}</small>`:''}`:'';
    const big=Z?`<div class="crobv low${!Y&&Z.y+Z.h/2<.42?' bot':''}" role="status">${wordH}</div>`+(Y?'':`<i class="crobz at" style="left:${pc(Z.x)};top:${pc(Z.y)};width:${pc(Z.w)};height:${pc(Z.h)};background-image:url('${CR.src[p.img]||crB(p.img)}');background-size:${(100/Z.w).toFixed(1)}% ${(100/Z.h).toFixed(1)}%;background-position:${pc(Z.w<1?Z.x/(1-Z.w):0)} ${pc(Z.h<1?Z.y/(1-Z.h):0)}"></i>`):'';
    const sb=(a,l,ic,on)=>`<button class="crsb${on?' on':''}" data-cr="${a}" aria-label="${l}"${on!=null?` aria-pressed="${on?'true':'false'}"`:''}>${ic}<span>${l}</span></button>`;
    const side=(aku?sb('dd','Dengar dulu',CRI.spk,!!CR.hear):sb('slow','Perlahan',CRI.slow,!!CR.slow))+sb('tf','Tak faham',CRI.q,!!T)+sb('sl','Selak',CRI.turn,null)
      +`<button class="crplay ${aku?'aku':''}" data-cr="pp" aria-label="${CR.on?'Pause':'Play'}">${CR.on?CRI.pause:CRI.play}</button>`;
    h=top(prog)+`<div class="crmid ${aku?'aku':'dengar'}"><div class="crpic"><div class="crstage" id="crstage"><img src="${CR.src[crImg(p)]||crB(crImg(p))}" alt="Muka surat ${CR.p+1}">${obs}${big}</div>${tf}</div><div class="crside">${side}</div></div>
      <div class="crcapw ${aku?'aku':'dengar'}">${pop}<div class="crcap ${aku?'aku':'dengar'}" id="crcap">${cap}</div>${st}</div>${sim}${pv}`}
  else if(CR.v==='soalan'){const q=CR.qs[CR.qi]||{o:[]},a=+q.a,done=CR.qp>=0;
    h=top()+`<div class="crqz"><p class="crqn">Soalan ${CR.qi+1} / ${CR.qs.length}</p><h2>${esc(q.q)}</h2><button class="crqh" data-cr="qs">${CRI.spk}<span>Dengar soalan</span></button>
      <div class="crqos">${q.o.slice(0,4).map((o,i)=>`<button class="crqo${done?(i===a?' ok':i===CR.qp?' no':''):''}" data-cr="qa|${i}" ${done?'disabled':''}>${esc(o)}</button>`).join('')}</div>
      ${done?`<p class="crqr ${CR.qp===a?'ok':'no'}">${CR.qp===a?'Betul! Hebat.':'Jawapan betul: '+esc(q.o[a])}</p><button class="crmd d crend" data-cr="qn"><span>${CR.qi+1<CR.qs.length?'Soalan seterusnya':'Siap'}</span></button>`:''}${pv}</div>`}
  else if(CR.v==='habis'){const pt=CR.pv?0:crFinPts();
    h=top()+`<div class="crpk"><img class="crcov" src="${crB(b.cov)}" alt=""><h2>Tahniah! Kau habis baca ${esc(b.n)}.</h2>${CR.qs.length?`<p class="crpks">Soalan cerita: ${CR.qr} / ${CR.qs.length} betul</p>`:''}
      ${pt>0?`<p class="crpts">+${pt} Hero Points</p>`:pt===-2?`<p class="crpks">Baca sendiri (Aku baca) untuk dapat +${CR_PT.a} Hero Points.</p>`:pt<0?'<p class="crpks">Baca sendiri setiap muka (jangan selak laju) untuk dapat Hero Points.</p>':''}
      ${CR.bad.size?`<p class="crpks">Perkataan untuk latih esok: ${[...CR.bad].slice(0,8).map(esc).join(', ')}</p>`:''}<button class="crmd d crend" data-cr="close"><span>Pilih buku lain</span></button>${pv}</div>`}
  el.innerHTML=`<div class="crin crbook">${h}</div>`;if(CR.v==='baca'&&!CR.ld){crLeaf();requestAnimationFrame(crPaintW)}const i=crEl('crsim');if(i)i.focus()}

/* ---------- klik di skrin utama (app.js) ---------- */
function crClick(b,d){if(!d.cr)return false;const[a,x,y,z]=d.cr.split('|'),I=crIdx(),D=crDoc(x),R=()=>render(true);
  if(a==='open'){crOpen(x);return true}
  if(a==='lib'){if(wkid()){BKU.t='story';S.main='kbk';window.scrollTo(0,0);render(true)}else crLib();return true}
  if(wkid())return true;
  const sure=k=>{if(CR.sure===k){CR.sure='';return true}CR.sure=k;setTimeout(()=>{if(CR.sure===k){CR.sure='';render()}},4000);R();return false};
  if(a==='edit'){CR.edit=CR.edit===x?'':x;R()}
  if(a==='pass'&&I[x]&&sure(x)){I[x].st='lulus';wsave('bk-cerita');CR.edit='';toast('Buku masuk rak Maliq.');R()}
  if(a==='pull'&&I[x]){I[x].st='semak';wsave('bk-cerita');toast('Buku dikeluarkan dari rak.');R()}
  if(a==='ok'&&D){delete D.pg[+y].s[+z].ck;wsave('bk-cerita-'+x);R()}
  if(a==='mv'&&D){const i=+y,j=i+ +z;[D.pg[i],D.pg[j]]=[D.pg[j],D.pg[i]];wsave('bk-cerita-'+x);R()}
  if(a==='rm'&&D&&sure(x+y)){D.pg.splice(+y,1);wsave('bk-cerita-'+x);I[x].np=D.pg.length;wsave('bk-cerita');R()}
  return true}
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.crt&&!wkid()){const[id,i,j]=t.dataset.crt.split('|');crFix(id,+i,+j,t.value);render(true)}});
