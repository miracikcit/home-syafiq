/* cerita.js (16 Dis 2026): BUKU MAYA dalam Hero Baca, Maliq. Lakaran lulus https://claude.ai/artifact/VfBTvyYMrvjWeq4FjFxs8X
 * Buku sebenar (gambar) dari Telegram, kulit caption "storybook" -> Mac mini cerita_read.py -> well/bk-cerita (indeks) + well/bk-cerita-<id>.
 * Keputusan Mira: highlight ikut SETIAP perkataan; perkataan TEPAT macam muka surat; ayat lain malap; tekan perkataan = sebut, maksud, cuba 3 kali;
 * Tak faham ayat = ayat senang + BM; pilih ikut kulit; 2 muka surat satu pusingan kemudian soalan / rehat; pembetulan lembut (tiada BERHENTI merah).
 * Mac mini semak dua kali dan terus masuk rak (Mira 16 Dis: jangan tambah kerja dia); Kids > Maliq > Hero Baca untuk betulkan / keluarkan bila perlu. Tiada Hero Points (belum diputuskan).
 * Mikrofon guna enjin hb.js (hrRecStart, hrSet, hrAlign). Suara: fail Google (pg.aud + tm) atau suara iPad bila tiada.
 * Data Maliq: well/p-maliq-hb .cr{bid:{p, t, done, n, w:{kata:n}, q:[betul,jumlah]}}. 0 token di sini. Uji: ?hbsim=1.
 * 17 Dis 2026 (Mira lulus lakaran https://claude.ai/artifact/21HJH4qvhVTrpTLJk8Czas): Perpustakaan penuh skrin (crLib, butang MY LIBRARY di Hero Baca,
 * salinan Mama di Kids > Maliq > Belajar, pv) + laporan Susah sebut / Susah faham (crReport, Kids > Maliq > Laporan).
 * Log .crl[] {t,b,p,k,w,x} had 400: k s=mic salah (x=iPad dengar) c=hasil cubaan (x=1/2/3, 0=belum lepas) k=ketuk perkataan (x d|g + m=ada maksud)
 * a=TAK FAHAM AYAT q=jawapan soalan (x=[pilih,betul,1/0]). .crd{tarikh:{pg,s}} muka siap + saat membaca (had 62 hari). */
const CR={v:'',bid:'',p:0,s:0,k:-1,pv:0,slow:0,au:null,raf:0,run:0,src:{},ld:0,done:0,skip:new Set(),bad:new Set(),w:null,back:'dengar',n:0,msg:'',q:null,seen:[],tm:0,wl:null,edit:'',sure:'',hint:0};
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
/* cls: 'on' (dengar) atau 'ok' (Maliq baca); tanpa lukis semula supaya tak berkelip */
function crMark(k,okTo){const E=crEl('crv');if(!E)return;CR.k=k;E.querySelectorAll('[data-k]').forEach(e=>{const i=+e.dataset.k;e.classList.toggle('on',i===k);e.classList.toggle('ok',okTo!=null&&i<okTo)})}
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
function crPlay(){const p=crPg(),s=crS();if(!p||!s)return;crHush();crUnlock();CR.msg='';CR.play=1;crDraw();const me=CR.run,end=()=>{CR.play=0;crDraw();crMark(-1)};
  if(p.aud&&s.tm)crClip(p.aud,s.a,s.z+.05,t=>{let i=-1;s.tm.forEach((x,k)=>{if(t>=x[0]-.03)i=k});if(i!==CR.k&&CR.run===me)crMark(i)},end);
  else crSpeak(s.t,i=>crMark(i),end)}
function crWord(w,slow,cb){const d=crDoc(CR.bid)||{},o=(d.wo||{})[crN(w)],was=CR.slow;crHush();crUnlock();CR.slow=slow;const end=()=>{cb&&cb()};
  if(d.wa&&o)crClip(d.wa,o[0],o[1]+.08,null,end);else crSpeak(String(w).replace(/[^A-Za-z0-9'’-]/g,''),null,end);CR.slow=was}

/* ---------- Maliq baca ---------- */
function crRead(){const s=crS();if(!s)return;crHush();crUnlock();CR.msg='';CR.done=0;CR.lis=1;hrSet(s.t);HR.lang='en';HR.blocked=false;CR.map=[];crT(s).forEach((w,i)=>{if(hrN(w))CR.map.push(i)});CR.idle=0;CR.last='';crDraw();crListen()}
function crHint(){clearTimeout(CR.hint);CR.hint=setTimeout(()=>{const e=crEl('crmsg');if(e&&CR.lis)e.textContent='Susah? Tekan perkataan kuning.'},7000)}
function crPaint(ptr){const i=CR.map[ptr];crMark(i==null?-1:i,i==null?1e4:i)}
function crListen(){const me=CR.run;HR.mode='cr';crPaint(HR.base);crHint();
  hrRecStart((t,fin)=>{if(CR.run!==me)return;CR.last=t;CR.idle=0;const e=crEl('crheard');if(e)e.textContent='iPad dengar: '+t.trim();crStep(hrWs(t),fin,false)},
    ()=>{if(CR.run!==me)return;crStep(hrWs(CR.last),true,true);if(CR.run!==me||!CR.lis)return;CR.last='';
      if(HR.blocked||!HB_SR&&!HB.sim){CR.lis=0;CR.msg='Mikrofon tak jalan. Buka app ni dalam Safari dan benarkan mikrofon.';return crDraw()}
      if(++CR.idle>5){CR.lis=0;CR.msg='Tak dengar apa-apa. Tekan Aku baca bila dah sedia.';return crDraw()}crListen()},'en')}
/* perkataan yang dah dicuba 3 kali (CR.skip): dikira lepas, supaya dia tak tersangkut. Teks yang didengar diganti, HR.base tak berubah. */
function crStep(T,fin,commit){T=T.slice();let a=hrAlign(T,fin),g=0;
  while(a.bad>=0&&CR.skip.has(HR.E[a.bad].n)&&g++<9){const at=Math.min(T.length,a.bad-HR.base),n=HR.E[a.bad].n;
    if(a.why==='salah'){const k=[0,1,-1,2,-2].map(x=>at+x).find(x=>T[x]===a.heard);T[k==null?at:k]=n}else T.splice(at,0,n);a=hrAlign(T,fin)}
  if(a.ptr>=HR.E.length&&a.bad<0){crHush();CR.lis=0;CR.done=1;CR.msg='';crDraw();crMark(-1,1e4);hrSay('Well done!',null,.9,'en');return}
  if(a.bad>=0){const w=HR.E[a.bad],i=CR.map[a.bad];CR.bad.add(w.n);crPut((o,P)=>{o.w[w.n]=(o.w[w.n]||0)+1;hbLtAdd(P,w,'en')});crEv('s',w.raw||w.n,a.why==='salah'?a.heard:'');return crHelp(i,'giliran')}
  if(commit)HR.base=a.ptr;if(a.ptr!==CR.ptr){CR.ptr=a.ptr;crHint()}crPaint(a.ptr)}

/* ---------- tolong perkataan ---------- */
function crHelp(i,back){const w=crT(crS())[i];if(!w||!crN(w))return;crHush();CR.lis=0;CR.play=0;CR.back=back||CR.v;CR.w={i,r:w.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g,''),n:crN(w)};CR.n=0;CR.ok=0;CR.msg='Dengar dulu.';CR.v='kata';crDraw();crWord(CR.w.r,0,()=>{CR.msg='Sekarang kau sebut.';crDraw()})}
function crTry(){if(CR.n>=3)return;crHush();crUnlock();const me=CR.run,w=CR.w;let last='',fin=0,id=0;CR.lis=1;CR.msg='Aku dengar…';crDraw();
  const hit=t=>hrWs(t).some(x=>hrSim(w.n,x)||hrPhon(w.n,x)||w.n.length<=3&&hrPkey(w.n)===hrPkey(x));
  const end=ok=>{if(fin||CR.run!==me)return;fin=1;clearTimeout(id);crHush();CR.lis=0;CR.n++;
    if(ok){CR.ok=1;CR.msg='Betul!';CR.n=Math.max(CR.n,1);crEv('c',w.r,CR.n);crDraw();hrSay('Correct!',null,.9,'en')}
    else if(CR.n>=3){CR.skip.add(w.n);crEv('c',w.r,0);CR.msg='Bagus, kau dah cuba 3 kali. Kita latih lagi esok.';crPut((o,P)=>hbLtAdd(P,{n:w.n,raw:w.r},'en'));crDraw()}
    else{CR.msg='Dengar sekali lagi, lepas tu cuba.';crDraw();crWord(w.r,1,()=>{CR.msg='Cuba lagi.';crDraw()})}};
  CR.ok=0;HR.mode='cr';id=setTimeout(()=>end(hit(last)),HB.sim?60000:6500);
  hrRecStart((t,f,alt)=>{last=t+' '+(alt||'');if(hit(last))end(true)},()=>end(hit(last)),'en')}

/* ---------- aliran ---------- */
function crOpen(id){const d=crDoc(id);if(!d||!(d.pg||[]).length){toast('Buku ni belum sampai ke tablet. Cuba sekejap lagi.');return}
  crHush();crUnlock();const r=crLog()[id]||{};crTime();Object.assign(CR,{bid:id,ta:Date.now(),pv:hbMe()?0:1,p:Math.min(r.p||0,d.pg.length-1),s:0,done:0,msg:'',seen:[],q:null,v:'dengar',play:0,lis:0});CR.skip.clear();CR.bad.clear();
  crBox();
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>CR.wl=l).catch(()=>{})}catch(_){}
  crLoad()}
function crLoad(){const p=crPg();CR.s=0;CR.done=0;CR.k=-1;if(!p)return crEnd();const me=++CR.ldn||(CR.ldn=1),L=[p.img,p.aud,(crDoc(CR.bid)||{}).wa].filter(x=>x&&!CR.src[x]);let n=0;
  const nx=((crDoc(CR.bid)||{}).pg||[])[CR.p+1],pre=()=>{if(nx)[nx.img,nx.aud].filter(Boolean).forEach(x=>crGet(x).catch(()=>{}))};
  if(!L.length){CR.ld=0;crDraw();return pre()}CR.ld=1;CR.pc=8;crDraw();
  Promise.all(L.map(x=>crGet(x).catch(()=>{}).then(()=>{n++;CR.pc=Math.round(100*n/L.length);if(CR.ldn===me){const b=crEl('crpc');if(b){b.style.width=CR.pc+'%';crEl('crpt').textContent=CR.pc+'%'}}}))).then(()=>{if(CR.ldn===me&&crEl('crv')){CR.ld=0;crDraw();pre()}})}
function crNext(){const p=crPg();if(!p||CR.ld)return;CR.skip.clear();CR.done=0;CR.msg='';if(CR.s<p.s.length-1){CR.s++;CR.v='dengar';return crDraw()}
  CR.seen.push(CR.p);crPut(o=>{o.p=CR.p+1});crDay(x=>x.pg++);const last=CR.p>=crDoc(CR.bid).pg.length-1;
  if(CR.seen.length>=2||last){const q=CR.seen.map(i=>crDoc(CR.bid).pg[i].q).filter(Boolean);CR.seen=[];CR.q={l:q,i:0,pk:-1,ok:0};CR.v='soalan';return crDraw()}
  CR.p++;CR.v='dengar';crLoad()}
function crEnd(){crPut(o=>{o.p=0;o.done=Date.now()});crTime();CR.v='habis';CR.ld=0;crDraw()}
function crGo(){if(CR.p>=crDoc(CR.bid).pg.length-1)return crEnd();CR.p++;crPut(o=>{o.p=CR.p});CR.v='dengar';CR.msg='';crLoad()}
function crClose(){crTime();crHush();Object.values(CR.src).forEach(u=>{try{URL.revokeObjectURL(u)}catch(_){}});CR.src={};CR.cur='';CR.ldn=(CR.ldn||0)+1;try{CR.wl&&CR.wl.release()}catch(_){}CR.wl=null;
  if(CR.lib&&CR.v!=='rak'&&crEl('crv')){CR.v='rak';CR.bid='';CR.ld=0;crDraw();crEl('crv').scrollTop=0;return render(true)}
  CR.lib=0;const e=crEl('crv');if(e)e.remove();CR.v='';render(true)}
function crAct(x){const[a,y]=x.split('|');
  if(a==='close')return crClose();
  if(a==='open')return crOpen(y);
  if(a==='play'){if(CR.play){crHush();CR.play=0;crDraw();return}return crPlay()}
  if(a==='slow'){CR.slow=CR.slow?0:1;const w=CR.play;if(w)return crPlay();return crDraw()}
  if(a==='s'){crHush();CR.play=CR.lis=0;CR.s=+y;CR.done=0;CR.msg='';CR.v='dengar';crDraw();return crPlay()}
  if(a==='w'){const w=crT(crS())[+y]||'';if(crN(w))crEv('k',w.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g,''),(CR.v==='giliran'?'g':'d')+(((crPg()||{}).kw||{})[crN(w)]?'m':''));return crHelp(+y)}
  if(a==='turn'){crHush();CR.play=0;CR.v='giliran';CR.done=0;CR.msg='';return crDraw()}
  if(a==='listen'){crHush();CR.lis=0;CR.v='dengar';crDraw();return crPlay()}
  if(a==='read')return crRead();
  if(a==='stop'){crHush();CR.lis=0;return crDraw()}
  if(a==='sent'){crEv('a',(crS()||{}).t);crHush();CR.play=CR.lis=0;CR.back=CR.v;CR.v='ayat';CR.msg='';return crDraw()}
  if(a==='ret'){crHush();CR.lis=0;CR.v=CR.back;CR.msg='';CR.done=0;return crDraw()}
  if(a==='next'){crHush();return crNext()}
  if(a==='hear'){CR.msg='';return crWord(CR.w.r,+y)}
  if(a==='try')return crTry();
  if(a==='easy'){crHush();crUnlock();return hrSay(crS().e||crS().t,null,1,'en')}
  if(a==='qsay'){crHush();crUnlock();const q=CR.q.l[CR.q.i];return hrSay(q.q+' '+q.o.map((o,i)=>'ABC'[i]+', '+o).join('. '),null,1,'en')}
  if(a==='pick'){const Q=CR.q;if(Q.pk>=0)return;Q.pk=+y;const q=Q.l[Q.i];if(Q.pk===q.a)Q.ok++;crEv('q',q.q,[q.o[Q.pk]||'',q.o[q.a]||'',Q.pk===q.a?1:0]);return crDraw()}
  if(a==='qnext'){const Q=CR.q;Q.i++;Q.pk=-1;if(Q.i>=Q.l.length&&Q.l.length)crPut(o=>{const z=o.q||[0,0];o.q=[z[0]+Q.ok,z[1]+Q.l.length]});return crDraw()}
  if(a==='go')return crGo()}

/* ---------- skrin ---------- */
function crDraw(){const el=crEl('crv');if(!el)return;el.classList.toggle('crlib',CR.v==='rak');if(CR.v==='rak'){const top=el.scrollTop;el.innerHTML=crLibV();el.scrollTop=top;return}
  if(!CR.ld&&CR.v!=='habis'&&!crPg()){toast('Buku ni dah dikeluarkan dari rak.');return setTimeout(crClose,0)}
  const b=crIdx()[CR.bid]||{},d=crDoc(CR.bid)||{pg:[]},p=crPg(),s=crS(),N=(p&&p.s||[]).length,top=el.scrollTop;
  const bar=(t,x)=>`<div class="blbar"><b>${t}</b>${x||''}<button class="blx" data-cr="close" aria-label="Tutup">✕</button></div>`,dots=(n,f)=>`<span class="crdots">${Array.from({length:n},(_,i)=>`<i class="${i<f?'f':''}"></i>`).join('')}</span>`;
  const sim=HB.sim&&CR.lis?'<input id="crsim" class="hbin" autocomplete="off" placeholder="Simulasi: taip apa yang didengar, Enter">':'',msg=`<p class="hbst" id="crmsg" aria-live="polite">${esc(CR.msg)}</p>`;let h='';
  if(CR.ld)h=bar(esc(b.n))+`<div class="crload"><span class="crspin big"></span><b>Membuka muka surat ${CR.p+1}… <span id="crpt">${CR.pc}%</span></b><div class="crbar"><i id="crpc" style="width:${CR.pc}%"></i></div></div>`;
  else if(CR.v==='dengar'||CR.v==='giliran'){const me=CR.v==='giliran',left=N-CR.s-(CR.done?1:0);
    const box=(w,cls,at)=>w?`<button class="${cls}" ${at} style="left:${(w[0]*100-.5).toFixed(2)}%;top:${(w[1]*100).toFixed(2)}%;width:${(w[2]*100+1).toFixed(2)}%;height:${(w[3]*100).toFixed(2)}%"></button>`:'';
    const page=`<div class="crpage"><img src="${CR.src[p.img]||crB(p.img)}" alt="Muka surat ${CR.p+1}">${(p.s||[]).map((x,i)=>i===CR.s?(x.w||[]).map((w,k)=>box(w,'crw',`data-k="${k}" data-cr="w|${k}" aria-label="${esc(crT(x)[k]||'')}" tabindex="-1"`)).join(''):(x.w||[]).map(w=>box(w,'crdim',`data-cr="s|${i}" aria-label="Ayat ${i+1}" tabindex="-1"`)).join('')).join('')}</div>`;
    const side=s?`<div class="crline">${crT(s).map((w,k)=>`<button class="crt" data-k="${k}" data-cr="w|${k}">${esc(w)}</button>`).join(' ')}</div>${msg}
      ${me?(CR.done?`<p class="hbok">✓ Bagus! Kau dah baca ayat ni.</p><button class="hbgo" data-cr="next">${CR.s<N-1?'AYAT SETERUSNYA ›':'SETERUSNYA ›'}</button>`:`<button class="hbgo ${CR.lis?'y':''}" data-cr="${CR.lis?'stop':'read'}">${CR.lis?'🎤 AKU DENGAR… BACALAH':'🎤 AKU BACA'}</button><div class="hbrow2"><button class="hbgo w sm" data-cr="listen">DENGAR DULU</button><button class="hbgo w sm" data-cr="sent">TAK FAHAM AYAT</button></div><button class="hblink" data-cr="next">Langkau ayat ni ›</button>`)+`<p class="hbheard" id="crheard"></p>${sim}`
      :`<button class="hbgo" data-cr="play">${CR.play?'■ BERHENTI':'▶ DENGAR'}</button><div class="hbrow2"><button class="hbgo w sm" data-cr="slow" aria-pressed="${!!CR.slow}">${CR.slow?'LAJU BIASA':'PERLAHAN'}</button><button class="hbgo w sm" data-cr="sent">TAK FAHAM AYAT</button></div><button class="hbgo y" data-cr="turn">GILIRAN AKU ›</button>`}`
      :`<p class="hbst">Tengok gambar ni dulu.</p><button class="hbgo" data-cr="go">SETERUSNYA ›</button>`;
    h=bar(me?'GILIRAN KAU':'DENGAR',N?`<span class="crleft">${N<=8?dots(N,CR.s+(CR.done?1:0)):''}${left} ayat lagi</span>`:'')+`<div class="crcols">${page}<div class="crside">${side}</div></div>`}
  else if(CR.v==='kata'){const m=(p.kw||{})[CR.w.n]||{};
    h=bar('TOLONG PERKATAAN')+`<div class="crbox"><div class="crbig">${esc(CR.w.r)}</div>${m.s&&/·/.test(m.s)?`<div class="crsy">${esc(m.s)}</div>`:''}<div class="hbrow2"><button class="hbgo w sm" data-cr="hear|0">🔊 DENGAR</button><button class="hbgo w sm" data-cr="hear|1">PERLAHAN</button></div>
      ${CR.n<3&&!CR.ok?`<button class="hbgo ${CR.lis?'y':''}" data-cr="try">${CR.lis?'🎤 SEBUT SEKARANG':'🎤 AKU CUBA'}</button>`:''}<div class="crc">${dots(3,CR.n)}</div>${msg}${sim}
      ${m.m||m.b?`<div class="crmean">${m.m?`<p><b>Maksud:</b> ${esc(m.m)}</p>`:''}${m.b?`<p><b>BM:</b> ${esc(m.b)}</p>`:''}</div>`:''}</div><button class="hbgo y" data-cr="ret">BACA AYAT TADI SEKALI LAGI ›</button>`}
  else if(CR.v==='ayat')h=bar('TOLONG AYAT')+`<div class="crbox"><div class="crline">${esc(s.t)}</div><div class="crmean"><p><b>Senang cerita:</b> ${esc(s.e)}</p><p><b>BM:</b> ${esc(s.bm)}</p></div><button class="hbgo w sm" data-cr="easy">🔊 DENGAR MAKSUD</button></div><button class="hbgo y" data-cr="ret">DAH FAHAM, SAMBUNG ›</button>`;
  else if(CR.v==='soalan'){const Q=CR.q,q=Q.l[Q.i],end=CR.p>=d.pg.length-1;
    h=q?bar('SOALAN CERITA')+blSays(Q.pk<0?'think':Q.pk===q.a?'cheer':'talk',`<b>${esc(q.q)}</b>`)+`<div class="blopts">${q.o.map((o,i)=>`<button class="blopt big ${Q.pk<0?'':i===q.a?'hbright':i===Q.pk?'hbwrong':''}" data-cr="pick|${i}" ${Q.pk>=0?'disabled':''}>${'ABC'[i]}. ${esc(o)}</button>`).join('')}</div><button class="hblink" data-cr="qsay">🔊 Dengar soalan</button>${Q.pk>=0?'<button class="hbgo" data-cr="qnext">SETERUSNYA ›</button>':''}`
      :bar('BAGUS, MALIQ!')+blSays('cheer',`<b>${end?'Kau dah sampai hujung cerita!':'Satu pusingan siap.'}</b>${Q.l.length?` ${Q.ok} daripada ${Q.l.length} soalan betul.`:''}`)+(end?'<button class="hbgo" data-cr="go">🏁 HABIS BUKU</button>':'<button class="hbgo" data-cr="go">SAMBUNG BACA ›</button><button class="hbgo w" data-cr="close">REHAT DULU</button>')}
  else if(CR.v==='habis')h=bar('HABIS BUKU!')+blSays('cheer',`<b>Tahniah! Kau habis baca ${esc(b.n)}.</b>`)+(CR.bad.size?`<p class="hbnote">Perkataan untuk latih esok: ${[...CR.bad].slice(0,8).map(esc).join(', ')}</p>`:'')+'<button class="hbgo" data-cr="close">PILIH BUKU LAIN</button>';
  el.innerHTML=`<div class="crin">${h}</div>`;el.scrollTop=top;if(CR.lis&&CR.v==='giliran'&&CR.map)crPaint(HR.base);const i=crEl('crsim');if(i)i.focus()}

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
