/* pz.js (12 Dis 2026, Mira: "supaya app boleh tangkap apa dia lemah dan perbanyakkan soalan itu sebagai pop quiz"): Pop Quiz "Jadi Kuat" Maliq.
 * Bank soalan: well/bk-maliq-pz {v:{id:{k:'s'|'d',sj,tt,q:[{i,q,o,A,ex}],b,t}|{err,t}}}, dibuat Mac mini pz_make.py (6 soalan setiap soalan Misi Buku yang salah, 8 soalan
 *   semakan setiap unit; soalan semakan yang salah jadi kelemahan baru). 0 token di sini.
 * Tablet tulis well/p-maliq-pz {r:{idSoalan:[[masa,1|0,jawapan salah]]}, s:{tarikh:[betul,jumlah]}, m:{'7×8':{n salah,ok betul lepas tu,t,q,c}}}.
 * Satu pusingan PZ_N soalan: kelemahan dulu, 2 semakan, maks 2 kira-kira yang pernah salah, 1 perkataan yang dia pernah tanya. Tiada Hero Points sendiri; sebagai extra lepas latihan = +2 biasa (ktClaim 'pq').
 * KUAT = 4 jawapan terakhir betul semua pada sekurang-kurangnya 2 hari (pzKuat MESTI sama dengan kuat() dalam pz_make.py). */
const PZ_N=10,PZ={L:[],i:0,pick:-1,ok:0,ref:'',won:0};
const pzV=()=>((WL()['bk-maliq-pz']||{}).v)||{};
const pzD=()=>WL()['p-maliq-pz']||{};
function pzW(){const P=wdoc('p-maliq-pz',{});['r','s','m'].forEach(k=>P[k]=P[k]||{});return P}
const pzSave=()=>wsave('p-maliq-pz');
const pzRes=id=>(pzD().r||{})[id]||[];
function pzKuat(L){const l=L.slice().sort((a,b)=>a[0]-b[0]).slice(-4);return l.length===4&&l.every(x=>x[1]===1)&&new Set(l.map(x=>iso(new Date(x[0])))).size>=2}
/* keadaan satu sumber: {n soalan, sn dah cuba, ok, tot, kuat, last, t} */
function pzSt(v){const all=(v.q||[]).flatMap(q=>pzRes(q.i)).sort((a,b)=>a[0]-b[0]),l=all[all.length-1];return{n:(v.q||[]).length,sn:(v.q||[]).filter(q=>pzRes(q.i).length).length,ok:all.filter(x=>x[1]===1).length,tot:all.length,kuat:pzKuat(all),last:l?l[1]:-1,t:l?l[0]:0}}
const pzShuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* soalan seterusnya dalam satu sumber: belum pernah, kemudian yang terakhir salah, kemudian paling lama tak jawab */
function pzNext(v,skip){const L=(v.q||[]).filter(q=>!skip(q));const w=q=>{const r=pzRes(q.i),l=r[r.length-1];return!l?0:l[1]===0?1:2};return L.sort((a,b)=>w(a)-w(b)||((pzRes(a.i).slice(-1)[0]||[0])[0]-(pzRes(b.i).slice(-1)[0]||[0])[0]))[0]}
function pzNum(c){const s=new Set([c]),C=pzShuf([c+1,c-1,c+2,c-2,c+10,c-10].filter(x=>x>=0));while(s.size<3&&C.length)s.add(C.pop());return pzShuf([...s]).map(String)}
/* kira-kira: fakta yang pernah salah (Pop Quiz 20 / Raksasa Sifir) sampai betul 3 kali; sifir yang terbaiknya bawah 8/10 */
function pzMath(){const M=pzD().m||{},out=Object.keys(M).filter(k=>M[k]&&(M[k].ok||0)<3).sort((a,b)=>(M[b].n||0)-(M[a].n||0)).map(k=>({id:'m|'+k,q:k+' = ?',c:M[k].c}));
  const ky=k=>{const m=k.match(/^m\|(\d+) × (\d+)$/);return m?[+m[1],+m[2]].sort((a,b)=>a-b).join('×'):k},us=new Set(out.map(x=>ky(x.id)));
  if(typeof apBz==='function')AP_SIF.forEach(n=>{const b=apBz(n);if(b.b!=null&&b.b<8){const r=Math.floor(Math.random()*8);for(let j=0;j<8;j++){const y=2+(r+j)%8,id='m|'+n+' × '+y;if(us.has(ky(id)))continue;us.add(ky(id));out.push({id,q:n+' × '+y+' = ?',c:n*y});break}}});   /* fakta lain terus kalau dah ada, jadi bilangan soalan tetap */
  const sn=new Set();
  return out.filter(x=>{const k=ky(x.id);if(sn.has(k))return false;sn.add(k);return true}).map(x=>({id:x.id,q:x.q,A:String(x.c),o:pzNum(+x.c),ex:x.q.replace('?',x.c)+'.',tt:'Kira-kira',sj:'mt'}))}
/* perkataan yang dia tanya (Tak faham): maksud dari kamus / jawapan Cikgu Hero yang dah ada */
function pzWord(){const L=(typeof ktD==='function'?ktD().log:[])||[],seen={},out=[];L.slice().reverse().forEach(l=>{if(!l||!l.w||seen[l.w]||l.w.split(' ').length>2||Date.now()-l.t<864e5)return;seen[l.w]=1;const M=ktIgM(l.w),id='w|'+l.w;if(M&&!pzKuat(pzRes(id)))out.push({id,q:'Apakah maksud "'+l.w+'"?',A:M.m,o:pzShuf(ktIgOpts(Object.assign({w:l.w},M))),ex:'"'+l.w+'" bermaksud: '+M.m,tt:'Perkataan',sj:l.sj,t:(pzRes(id).slice(-1)[0]||[0])[0]})});
  return out.sort((a,b)=>a.t-b.t)}
function pzList(){const V=pzV(),td=cjToday(),seen=new Set(),out=[],nm=q=>String(q.q).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const skip=q=>seen.has(nm(q))||pzRes(q.i).some(r=>r[1]===1&&iso(new Date(r[0]))===td),add=(q,v)=>{seen.add(nm(q));out.push({id:q.i,q:q.q,o:pzShuf(q.o),A:q.A,ex:q.ex,tt:v.tt,sj:v.sj})};
  const S1=Object.values(V).filter(v=>v&&v.q&&v.k!=='d').map(v=>({v,s:pzSt(v)})).filter(x=>!x.s.kuat).sort((a,b)=>(a.s.last===0?0:1)-(b.s.last===0?0:1)||a.s.t-b.s.t),Dg=pzShuf(Object.values(V).filter(v=>v&&v.q&&v.k==='d'));
  const fill=(G,n,only)=>{let go=1;while(out.length<n&&go){go=0;for(const v of G){if(out.length>=n)break;const q=pzNext(v,x=>skip(x)||(only&&pzRes(x.i).length));if(q){add(q,v);go=1}}}};
  const ext=pzMath().slice(0,2).concat(pzWord().slice(0,1)).filter(x=>x.o.length===3),dgN=Dg.some(v=>v.q.some(q=>!pzRes(q.i).length))?2:0;
  fill(S1.map(x=>x.v),PZ_N-ext.length-dgN);fill(Dg,PZ_N-ext.length,1);
  return pzShuf(out.concat(ext))}
const pzReady=()=>(Object.values(pzV()).some(v=>v&&v.q&&(v.k==='d'?v.q.some(q=>!pzRes(q.i).length):!pzSt(v).kuat))||pzMath().length>0)&&pzList().length>=3;   /* sama dengan syarat pzOpen */
const pzToday=()=>(pzD().s||{})[cjToday()]||null;

/* ---------- tablet ---------- */
const pzEl=()=>document.getElementById('pzv');
function pzOpen(ref){if(!bxMe()){toast('Pop Quiz Jadi Kuat dibuat di tablet Maliq.');return}const L=pzList();if(L.length<3){toast('Soalan belum sedia. Cuba lagi nanti.');return render(true)}
  Object.assign(PZ,{L,i:0,pick:-1,ok:0,ref:ref||'',won:0,bad:[]});let el=pzEl();if(!el){el=document.createElement('div');el.id='pzv';el.className='blv bxv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.appendChild(el);
    el.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(b&&b.dataset.pz&&!b.disabled)pzAct(b.dataset.pz)});el.addEventListener('keydown',e=>e.stopPropagation())}
  pzDraw()}
function pzDraw(){const el=pzEl();if(!el)return;const q=PZ.L[PZ.i],n=PZ.L.length,P=PZ.pick;
  let h=`<div class="bxtop"><button class="bxx" data-pz="close" aria-label="Tutup">✕</button><span class="bxtl">💪 Jadi Kuat</span><span class="bxms">${Math.min(PZ.i+1,n)} / ${n}</span></div>`;
  if(!q){const all=PZ.ok===n;h=(PZ.ok>=n*.7?bxConf():'')+h+`<div class="bxcard bxscore"><div class="bxsub">Pop Quiz siap!</div><div class="bxn">${PZ.ok} / ${n}</div><div class="bxsub">betul</div>${PZ.won?`<div class="bxjar"><span>🏆</span><div><b>⭐ +${KT_PT} Hero Points masuk!</b></div></div>`:''}</div>`+
      (PZ.bad.length?`<div class="bxcard"><div class="bxsub">Baca semula yang ni</div>${PZ.bad.map(x=>`<p class="pzb">${esc(x.q)}<b>${esc(x.A)}</b></p>`).join('')}</div>`:'')+
      bxSay('cheer',all?'Semua betul! Kau makin kuat!':'Bagus sebab cuba! Yang salah akan keluar lagi sampai kau kuat.')+`<button class="bxbtn g" data-pz="more">💪 Satu pusingan lagi</button><button class="bxbtn" data-pz="close">Siap</button>`}
  else{h+=`<p class="bxsub c">${esc(KT_SJ[q.sj]||'')}${q.tt?' · '+esc(q.tt):''}</p><p class="bxq">${esc(q.q)}</p><div class="bxopt">${q.o.map((o,i)=>{const c=P<0?'':o===q.A?'good':i===P?'pick':'';return`<button data-pz="pick|${i}" class="${c}" ${P>=0?'disabled':''}>${esc(o)}${c==='good'?' ✓':c==='pick'?' ✗':''}</button>`}).join('')}</div>`;
    if(P>=0){const ok=q.o[P]===q.A;h+=ktVd(ok)+bxSay(ok?'cheer':'think',(ok?'Betul! ':'Jawapan betul: <b>'+esc(q.A)+'</b>. ')+esc(q.ex||''))+`<button class="bxbtn" data-pz="next">${PZ.i+1<n?'Seterusnya ▶':'Siap ▶'}</button>`}}
  el.innerHTML=`<div class="bxwrap">${h}</div>`}
function pzAct(s){const[a,x]=s.split('|'),q=PZ.L[PZ.i];
  if(a==='close'){const el=pzEl();if(el)el.remove();render(true);return}
  if(a==='more'){pzOpen();return}
  if(a==='pick'&&q&&PZ.pick<0){PZ.pick=+x;const ok=q.o[+x]===q.A,W=pzW(),now=Date.now(),d=W.s[cjToday()]=W.s[cjToday()]||[0,0];if(ok)PZ.ok++;else PZ.bad.push(q);
    W.r[q.id]=(W.r[q.id]||[]).concat([ok?[now,1]:[now,0,String(q.o[+x]).slice(0,80)]]).slice(-8);d[1]++;if(ok)d[0]++;Object.keys(W.s).sort().slice(0,-120).forEach(k=>delete W.s[k]);
    if(q.id.startsWith('m|'))pzFact(W,q.id.slice(2),+q.A,ok);pzSave();pzDraw();return}
  if(a==='next'){PZ.i++;PZ.pick=-1;if(PZ.i>=PZ.L.length&&PZ.ref&&typeof ktClaim==='function'){PZ.won=ktClaim(PZ.ref,'pq');PZ.ref=''}pzDraw();const el=pzEl();if(el)el.scrollTop=0}}
/* rekod fakta kira-kira: salah = masuk senarai; lepas tu betul 3 kali = keluar */
function pzFact(W,k,c,ok){const m=W.m[k];if(ok){if(m){m.ok=(m.ok||0)+1;m.t=Date.now();if(m.ok>=3)delete W.m[k]}}else W.m[k]={n:((m||{}).n||0)+1,ok:0,t:Date.now(),c}}
/* dipanggil apQuizEnd / apGameEnd: L = [[a,op,b,c,betul]] */
function pzLog(L){if(!bxMe()||!L.length)return;const O={'+':'+','-':'−','x':'×','/':'÷'},M=pzD().m||{},U=L.filter(x=>!x[4]||M[x[0]+' '+O[x[1]]+' '+x[2]]);if(!U.length)return;const W=pzW();U.forEach(x=>pzFact(W,x[0]+' '+O[x[1]]+' '+x[2],x[3],x[4]));pzSave()}
/* kad besar Markas Hero + butang */
function pzCard(me){if(!me||!pzReady())return'';const t=pzToday();return`<button class="apmw pz" data-pzo="1"><span class="apmwi"><img src="img/hq/t-quiz.webp" alt=""></span><span class="apmwt"><small>POP QUIZ</small><b>💪 Jadi Kuat</b><em>${t?'Hari ni '+t[0]+' / '+t[1]+' betul':'10 soalan untuk kau jadi lebih kuat'}</em></span></button>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pzo]');if(b){e.stopPropagation();pzOpen()}},true);

/* ---------- Laporan ibu bapa (kids.js kmLap) ---------- */
function pzTag(id){const v=pzV()[id];if(!v||!v.q)return'';const s=pzSt(v);return`<p class="kmba"><small>Pop Quiz</small>${s.kuat?'💪 dah kuat · ':''}${s.tot?'betul '+s.ok+' / '+s.tot:s.n+' soalan sedia, belum cuba'}</p>`}
function pzReport(t0,t1){const V=pzV(),G={},M=pzD().m||{},inR=x=>x[0]>=t0&&x[0]<t1;Object.entries(V).forEach(([id,v])=>{if(!v||!v.q)return;const g=G[v.tt]=G[v.tt]||{n:v.tt,sj:v.sj,q:0,src:0,ku:0,ok:0,tot:0,bad:[]},s=pzSt(v);g.q+=s.n;if(v.k!=='d'){g.src++;if(s.kuat)g.ku++}
    v.q.forEach(q=>pzRes(q.i).filter(inR).forEach(r=>{g.tot++;if(r[1]===1)g.ok++;else g.bad.push({q:q.q,A:q.A,ex:q.ex,u:r[2],t:r[0]})}))});
  const L=Object.values(G).sort((a,b)=>b.bad.length-a.bad.length||(b.src-b.ku)-(a.src-a.ku)),mk=Object.keys(M);if(!L.length&&!mk.length)return'';
  return kmCard('kmpz','Pop Quiz Jadi Kuat',L.map(g=>kmRow({k:g.bad.length?'pz'+g.n.replace(/[^A-Za-z0-9]/g,''):'',t:esc(g.n),s:(g.src?g.ku+' / '+g.src+' kelemahan dah kuat':'semakan sahaja')+' · '+g.q+' soalan sedia',end:`<span class="kmcnt">${g.tot?g.ok+' / '+g.tot+' betul':'belum cuba'}</span>`,
    body:g.bad.sort((a,b)=>b.t-a.t).slice(0,12).map(x=>`<div class="kmbad"><p class="kmbh"><span>${esc(dm(new Date(x.t)))}</span></p><p class="kmbq">${esc(x.q)}</p><p class="kmba no"><small>Dia jawab</small>${esc(x.u||'')}</p><p class="kmba ok"><small>Betul</small>${esc(x.A)}</p><p class="kmba"><small>Sebab</small>${esc(x.ex||'')}</p></div>`).join('')})).join('')+
    (mk.length?kmRow({t:'Kira-kira yang masih salah',s:mk.sort((a,b)=>M[b].n-M[a].n).slice(0,12).map(esc).join(', ')}):'')+`<p class="note kmnote">Kuat = 4 jawapan terakhir betul, pada 2 hari berlainan.</p>`,'kmwrap')}
