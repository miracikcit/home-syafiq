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
 * a=TAK FAHAM AYAT q=jawapan soalan (x=[pilih,betul,1/0]). .crd{tarikh:{pg,s}} muka siap + saat membaca (had 62 hari). */
const CR={v:'',bid:'',p:0,s:0,k:-1,m:'',on:0,okTo:0,wrong:-1,pop:null,tr:{},mt:0,pv:0,slow:0,au:null,raf:0,run:0,src:{},ld:0,done:0,skip:new Set(),bad:new Set(),w:null,back:'dengar',n:0,msg:'',q:null,seen:[],tm:0,wl:null,edit:'',sure:'',hint:0};
const crIdx=()=>(WL()['bk-cerita']||{}).b||{};
const crDoc=id=>WL()['bk-cerita-'+id];
const crN=w=>String(w||'').toLowerCase().replace(/’/g,"'").replace(/[^a-z0-9]/g,'');
const crB=id=>'blob/'+encodeURIComponent(id||'');
const crPg=()=>((crDoc(CR.bid)||{}).pg||[])[CR.p]||null;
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
  el.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.target.id==='crsim'){const t=e.target.value,r=HR.onRes,n=HR.onEnd;e.target.value='';if(r)r(t,true,'');if(HR.onEnd===n&&n){HR.rec=null;n()}}});return el}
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
    else if(e.k==='k'){const und=/m/.test(e.x)||/^d/.test(e.x),o=g(und?U:S,e);o.k++;o.e=e;if(und&&/m/.test(e.x))o.m=1}
    else if(e.k==='a'){const o=A[e.w]=A[e.w]||{n:0,e};o.n++;o.e=e}
    else if(e.k==='q'&&Array.isArray(e.x)){qn++;if(e.x[2])qr++;else Q.push(e)}});
  const say=Object.values(S).filter(o=>o.s||o.k||(o.c!=null&&o.c!==1)).sort((a,b)=>(a.c===0?0:1)-(b.c===0?0:1)||b.s-a.s),so=kmOp('crs');
  const sayR=say.slice(0,so?999:8).map(o=>kmRow({t:esc(o.w),s:(o.h?'iPad dengar "'+esc(o.h)+'" · ':o.k&&!o.s?'tekan minta tolong · ':'')+bn(o.e)+(o.s>1?' · '+o.s+' kali':''),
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
async function crGet(id){if(!id)return'';if(CR.src[id])return CR.src[id];const r=await fetch(crB(id));if(!r.ok)throw 0;return CR.src[id]=URL.createObjectURL(await r.blob())}
function crUnlock(){hrUnlock();if(!CR.au){CR.au=new Audio();CR.au.preload='auto';CR.au.preservesPitch=true;
  CR.au.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';CR.au.play().catch(()=>{})}}
function crHush(){CR.run++;cancelAnimationFrame(CR.raf);clearTimeout(CR.tm);clearTimeout(CR.hint);try{CR.au&&CR.au.pause()}catch(_){}hrHush();hrRecStop();HR.mode='idle'}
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

/* ---------- pembaca (17 Dis 2026, Mira lulus lakaran https://claude.ai/artifact/XYYpAgnceNsC6Dd8eDowBh) ----------
 * Buka buku = pilih mod: 'dengar' (suara baca, Maliq dengar + tengok sahaja) atau 'aku' (Maliq baca dari buku SEBENAR, iPad terus dengar tanpa
 * tekan mikrofon, betulkan bila salah: perkataan oren + sebut, cuba lagi; 3 kali = dilepaskan, latih esok). Gambar muka surat (dipotong kemas
 * Mac mini, kertas_potong) + kotak tulisan SEMUA perkataan muka tu; perkataan semasa membesar macam dock Mac (crDock). Butang: pause / play
 * sahaja (+ ✕ tutup). Tekan perkataan = sebut + maksud. Muka seterusnya automatik. Soalan / TAK FAHAM AYAT / perlahan dibuang (Mira 17 Dis). */
const crPW=()=>{const L=[];((crPg()||{}).s||[]).forEach((s,si)=>crT(s).forEach((t,wi)=>L.push({t,si,wi})));return L};
const crBare=w=>String(w||'').replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g,'');
function crMsg(t){CR.msg=t;const e=crEl('crmsg');if(!e)return;e.lastChild.textContent=t;e.classList.toggle('bad',CR.wrong>=0);e.firstChild.className='crdot '+(!CR.on?'off':CR.wrong>=0?'bad':'on')}
function crPaintW(){const E=crEl('crcap');if(!E)return;E.querySelectorAll('[data-q]').forEach(e=>{const g=+e.dataset.q;e.classList.toggle('on',g===CR.k);e.classList.toggle('bad',g===CR.wrong);e.classList.toggle('ok',g<CR.okTo&&g!==CR.k)});crDock()}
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
  const w=W[k],t=w.offsetTop;if(t<E.scrollTop+8||t+w.offsetHeight>E.scrollTop+E.clientHeight-8)E.scrollTo({top:Math.max(0,t-E.clientHeight/3),behavior:'smooth'})}
window.addEventListener('resize',()=>{if(crEl('crcap'))crDock()});
const crStart=()=>CR.m==='aku'?crAGo():crDGo();

/* ---------- mod Dengar: fail suara Google (pg.aud + tm) atau suara iPad ---------- */
function crDGo(){const p=crPg();if(!p)return;crHush();crUnlock();CR.on=1;CR.msg='';crDraw();const me=CR.run,W=crPW(),S=p.s||[];if(!W.length)return crPgDone(me);
  let g=CR.k>=0&&CR.k<W.length?CR.k:0;const set=i=>{if(CR.run!==me||i===CR.k)return;CR.k=i;CR.okTo=i;crPaintW()};
  if(p.aud&&S.every(s=>s.tm&&s.tm.length===crT(s).length&&s.z!=null)){const T=S.flatMap(s=>s.tm);
    crClip(p.aud,Math.max(0,T[g][0]-.05),S[S.length-1].z+.05,t=>{let i=g;for(let x=g;x<T.length;x++)if(t>=T[x][0]-.03)i=x;set(i)},()=>crPgDone(me))}
  else{const go=n=>{if(CR.run!==me)return;const s=S[n];if(!s)return crPgDone(me);const o=W.findIndex(w=>w.si===n);crSpeak(s.t,i=>set(o+i),()=>{CR.tm=setTimeout(()=>go(n+1),HB.sim?20:350)})};go(W[g].si)}}
/* muka habis: rehat sekejap, terus muka seterusnya (kedua-dua mod) */
function crPgDone(me){if(CR.run!==me)return;CR.k=-1;CR.okTo=1e4;CR.wrong=-1;crPaintW();CR.tm=setTimeout(()=>{if(CR.run===me&&CR.on)crTurn()},HB.sim?60:1400)}
function crTurn(){const d=crDoc(CR.bid);if(!d)return;crPut(o=>{o.p=CR.p+1});crDay(x=>x.pg++);if(CR.p>=d.pg.length-1)return crEnd();CR.p++;crPut(o=>{o.p=CR.p});crLoad()}

/* ---------- mod Aku baca: dengar terus, betulkan bila salah ---------- */
function crAGo(){const W=crPW();crHush();crUnlock();CR.on=1;CR.idle=0;CR.last='';CR.mt=(CR.mt||0)+1;
  hrSet(W.map(w=>w.t).join(' '));HR.lang='en';HR.blocked=false;CR.map=[];W.forEach((w,i)=>{if(hrN(w.t))CR.map.push(i)});
  const b=CR.map.findIndex(g=>g>=CR.okTo);if(!CR.map.length||b<0){crDraw();return crPgDone(CR.run)}
  HR.base=b;if(CR.wrong<0)CR.msg='Aku dengar… baca dari buku kau';crDraw();crAListen()}
function crAPaint(ptr){const g=CR.map[ptr];if(CR.wrong<0){CR.k=g==null?-1:g;CR.okTo=g==null?1e4:g}crPaintW()}
function crAListen(){const me=CR.run;HR.mode='cr';crAPaint(HR.base);
  hrRecStart((t,fin)=>{if(CR.run!==me)return;CR.last=t;CR.idle=0;crAStep(hrWs(t),fin,false)},
    ()=>{if(CR.run!==me)return;crAStep(hrWs(CR.last),true,true);if(CR.run!==me||!CR.on)return;CR.last='';
      if(HR.blocked||!HB_SR&&!HB.sim){crHush();CR.on=0;CR.msg='Mikrofon tak jalan. Buka app ni dalam Safari dan benarkan mikrofon.';return crDraw()}
      if(++CR.idle>8){crHush();CR.on=0;CR.msg='Rehat dulu. Tekan play bila nak sambung.';return crDraw()}crAListen()},'en')}
/* perkataan yang dah dicuba 3 kali (CR.skip) dikira lepas supaya dia tak tersangkut */
function crAStep(T,fin,commit){T=T.slice();let a=hrAlign(T,fin),g=0;
  while(a.bad>=0&&CR.skip.has(HR.E[a.bad].n)&&g++<9){const at=Math.min(T.length,a.bad-HR.base),n=HR.E[a.bad].n;
    if(a.why==='salah'){const k=[0,1,-1,2,-2].map(x=>at+x).find(x=>T[x]===a.heard);T[k==null?at:k]=n}else T.splice(at,0,n);a=hrAlign(T,fin)}
  if(a.bad>=0)return crAMiss(a.bad,a);
  if(CR.wrong>=0&&a.ptr>CR.wb){const w=HR.E[CR.wb];crEv('c',crBare(w.raw)||w.n,CR.tr[w.n]||1);CR.wrong=-1;crMsg('Betul! Teruskan.')}
  if(a.ptr>=HR.E.length){crHush();CR.msg='';crAPaint(a.ptr);hrSay('Good job!',null,.9,'en');return crPgDone(CR.run)}
  if(commit)HR.base=a.ptr;crAPaint(a.ptr)}
function crAMiss(e,a){const w=HR.E[e],n=w.n,r=crBare(w.raw)||n;crHush();const t=CR.tr[n]=(CR.tr[n]||0)+1;CR.bad.add(n);
  crPut((o,P)=>{o.w[n]=(o.w[n]||0)+1;if(t===1)hbLtAdd(P,w,'en')});crEv('s',r,a.why==='salah'?a.heard:'');
  HR.base=e;CR.wb=e;CR.wrong=CR.k=CR.okTo=CR.map[e];
  if(t>=3){CR.skip.add(n);crEv('c',r,0);CR.msg='Tak apa. Kita latih "'+r+'" esok.'}else CR.msg=(a.why==='tinggal'?'Tertinggal "':'Hampir! Bunyinya "')+r+'". Cuba lagi.';
  crDraw();const tok=CR.mt=(CR.mt||0)+1;
  crWord(r,0,()=>{if(CR.mt!==tok||!CR.on)return;if(t>=3){CR.wrong=-1;HR.base=e+1}crAListen()})}

/* ---------- tekan perkataan: sebut + maksud, kemudian sambung ---------- */
function crTap(g){const w=crPW()[g];if(!w||!crN(w.t))return;const r=crBare(w.t),m=((crPg()||{}).kw||{})[crN(w.t)]||{},was=CR.on;
  crEv('k',r,(CR.m==='aku'?'g':'d')+(m.m?'m':''));crHush();CR.on=0;CR.pop={g,r,m:m.m||'',b:m.b||''};crDraw();const tok=CR.mt=(CR.mt||0)+1;
  crWord(r,0,()=>{if(CR.mt!==tok)return;CR.tm=setTimeout(()=>{if(CR.mt!==tok)return;CR.pop=null;if(was)crStart();else crDraw()},m.m||m.b?2800:900)})}

/* ---------- aliran ---------- */
function crOpen(id){const d=crDoc(id);if(!d||!(d.pg||[]).length){toast('Buku ni belum sampai ke tablet. Cuba sekejap lagi.');return}
  crHush();const r=crLog()[id]||{};crTime();Object.assign(CR,{bid:id,ta:Date.now(),pv:hbMe()?0:1,p:Math.min(r.p||0,d.pg.length-1),k:-1,okTo:0,wrong:-1,on:0,m:'',msg:'',pop:null,tr:{},ld:0,v:'pilih'});CR.skip.clear();CR.bad.clear();
  crBox();try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>CR.wl=l).catch(()=>{})}catch(_){}
  crDraw();crEl('crv').scrollTop=0;const p=crPg();[p.img,p.aud,d.wa].filter(Boolean).forEach(x=>crGet(x).catch(()=>{}))}
/* muat gambar + suara muka ni; siap = terus mula (CR.on) atau lukis */
function crLoad(){const p=crPg();Object.assign(CR,{k:-1,okTo:0,wrong:-1,pop:null,v:'baca'});if(!p)return crEnd();const me=++CR.ldn||(CR.ldn=1),L=[p.img,p.aud,(crDoc(CR.bid)||{}).wa].filter(x=>x&&!CR.src[x]);let n=0;
  const nx=((crDoc(CR.bid)||{}).pg||[])[CR.p+1],pre=()=>{if(nx)[nx.img,nx.aud].filter(Boolean).forEach(x=>crGet(x).catch(()=>{}))},go=()=>{CR.ld=0;if(CR.on)crStart();else crDraw();pre()};
  if(!L.length)return go();CR.ld=1;CR.pc=8;crDraw();
  Promise.all(L.map(x=>crGet(x).catch(()=>{}).then(()=>{n++;CR.pc=Math.round(100*n/L.length);if(CR.ldn===me){const b=crEl('crpc');if(b){b.style.width=CR.pc+'%';crEl('crpt').textContent=CR.pc+'%'}}}))).then(()=>{if(CR.ldn===me&&crEl('crv'))go()})}
function crEnd(){crHush();CR.on=0;crPut(o=>{o.p=0;o.done=Date.now()});crTime();CR.v='habis';CR.ld=0;crDraw()}
function crClose(){crTime();crHush();CR.on=0;CR.mt=(CR.mt||0)+1;Object.values(CR.src).forEach(u=>{try{URL.revokeObjectURL(u)}catch(_){}});CR.src={};CR.cur='';CR.ldn=(CR.ldn||0)+1;try{CR.wl&&CR.wl.release()}catch(_){}CR.wl=null;
  if(CR.lib&&CR.v!=='rak'&&crEl('crv')){CR.v='rak';CR.bid='';CR.ld=0;crDraw();crEl('crv').scrollTop=0;return render(true)}
  CR.lib=0;const e=crEl('crv');if(e)e.remove();CR.v='';render(true)}
function crAct(x){const[a,y]=x.split('|');
  if(a==='close')return crClose();
  if(a==='open')return crOpen(y);
  if(a==='m'){CR.m=y==='aku'?'aku':'dengar';CR.on=1;crUnlock();return crLoad()}
  if(a==='pp'){CR.mt=(CR.mt||0)+1;CR.pop=null;if(CR.on){crHush();CR.on=0;CR.msg=CR.m==='aku'?'Rehat. Tekan play untuk sambung.':'';return crDraw()}
    CR.on=1;if(CR.okTo>=1e4)return crTurn();return crStart()}
  if(a==='w')return crTap(+y)}

/* ---------- skrin ---------- */
const CRI={x:'<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  pause:'<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><rect x="6" y="4" width="6" height="22" rx="2" fill="currentColor"/><rect x="18" y="4" width="6" height="22" rx="2" fill="currentColor"/></svg>',
  play:'<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><path d="M9 5 L27 16 L9 27 Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  hp:'<svg width="56" height="56" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 38v-6a20 20 0 0 1 40 0v6"/><rect x="8" y="38" width="12" height="18" rx="5"/><rect x="44" y="38" width="12" height="18" rx="5"/></svg>',
  mic:'<svg width="56" height="56" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><rect x="22" y="6" width="20" height="34" rx="10"/><path d="M12 30a20 20 0 0 0 40 0M32 50v8"/></svg>'};
function crDraw(){const el=crEl('crv');if(!el)return;el.classList.toggle('crlib',CR.v==='rak');if(CR.v==='rak'){const top=el.scrollTop;el.innerHTML=crLibV();el.scrollTop=top;return}
  if(!CR.ld&&CR.v==='baca'&&!crPg()){toast('Buku ni dah dikeluarkan dari rak.');return setTimeout(crClose,0)}
  const b=crIdx()[CR.bid]||{},d=crDoc(CR.bid)||{pg:[]},p=crPg(),N=d.pg.length,pv=CR.pv?'<p class="crlpv">Paparan Mama: sama macam Maliq nampak. Apa yang Mama tekan di sini tak disimpan.</p>':'';
  const prog=`<span class="crprog" aria-label="Muka ${CR.p+1} daripada ${N}"><span><i style="width:${Math.round(100*(CR.p+1)/Math.max(1,N))}%"></i></span><small>${CR.p+1} / ${N}</small></span>`;
  const top=x=>`<div class="crtop"><button class="crx" data-cr="close" aria-label="Tutup buku">${CRI.x}</button>${x||''}<span class="crx0"></span></div>`;let h='';
  if(CR.v==='pilih')h=top()+`<div class="crpk"><img class="crcov" src="${crB(b.cov)}" alt="${esc(b.n)}"><h2>${esc(b.n)}</h2>${CR.p?`<p class="crpks">Sambung muka ${CR.p+1}</p>`:''}<p class="crpkq">Nak baca macam mana?</p>
    <div class="crmodes"><button class="crmd d" data-cr="m|dengar">${CRI.hp}<span>Dengar cerita</span></button><button class="crmd a" data-cr="m|aku">${CRI.mic}<span>Aku baca</span></button></div>${pv}</div>`;
  else if(CR.ld)h=top(prog)+`<div class="crload"><span class="crspin big"></span><b>Membuka muka surat ${CR.p+1}… <span id="crpt">${CR.pc}%</span></b><div class="crbar"><i id="crpc" style="width:${CR.pc}%"></i></div></div>`;
  else if(CR.v==='baca'){let g=0;const aku=CR.m==='aku';
    const cap=(p.s||[]).map(s=>`<span class="crsn">${crT(s).map(t=>`<button class="crq" data-q="${g}" data-cr="w|${g++}">${esc(t)}</button>`).join(' ')}</span>`).join(' ')||'<span class="crnone">Tengok gambar ni.</span>';
    const pop=CR.pop?`<div class="crpop" role="status"><b>${esc(CR.pop.r)}</b>${CR.pop.m?`<span>${esc(CR.pop.m)}</span>`:''}${CR.pop.b?`<small>BM: ${esc(CR.pop.b)}</small>`:''}</div>`:'';
    const st=aku||CR.msg?`<p class="crst${CR.wrong>=0?' bad':''}" id="crmsg" aria-live="polite"><i class="crdot ${!CR.on?'off':CR.wrong>=0?'bad':'on'}"></i><span>${esc(CR.msg||(aku?(CR.on?'Aku dengar… baca dari buku kau':'Tekan play untuk mula'):''))}</span></p>`:'';
    const sim=HB.sim&&aku&&CR.on?'<input id="crsim" class="hbin" autocomplete="off" placeholder="Simulasi: taip apa yang didengar, Enter">':'';
    h=top(prog)+`<div class="crpic"><img src="${CR.src[p.img]||crB(p.img)}" alt="Muka surat ${CR.p+1}"></div><div class="crcapw">${pop}<div class="crcap ${aku?'aku':'dengar'}" id="crcap">${cap}</div></div>${st}
      <div class="crpp"><button class="crplay ${aku?'aku':''}" data-cr="pp" aria-label="${CR.on?'Pause':'Play'}">${CR.on?CRI.pause:CRI.play}</button></div>${sim}${pv}`}
  else if(CR.v==='habis')h=top()+`<div class="crpk"><img class="crcov" src="${crB(b.cov)}" alt=""><h2>Tahniah! Kau habis baca ${esc(b.n)}.</h2>${CR.bad.size?`<p class="crpks">Perkataan untuk latih esok: ${[...CR.bad].slice(0,8).map(esc).join(', ')}</p>`:''}<button class="crmd d crend" data-cr="close"><span>Pilih buku lain</span></button></div>`;
  el.innerHTML=`<div class="crin crbook">${h}</div>`;if(CR.v==='baca'&&!CR.ld)requestAnimationFrame(crPaintW);const i=crEl('crsim');if(i)i.focus()}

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
