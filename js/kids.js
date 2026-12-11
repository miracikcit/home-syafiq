/* kids.js (30 Nov 2026): tab KIDS dalam menu utama Mira / Syafiq (tablet anak tak nampak). Keputusan Mira: dua tab Maliq dan Musa;
 * SEMUA yang perlukan perhatian ibu bapa untuk anak masuk sini (dulu di Home dan tab sendiri Mira / Syafiq):
 *   Maliq: minta tolong (blHelpCard), uji A+ (apParentMini), kad Hero Points (hpWellCard, dipindah dari Wellness) + dropdown Tracker Hero Points (hpParent) bertema Hero Maliq (.hpth), Cuti Maliq (cjParent), wallet, tugas hari ni.
 *   Musa: duit belanja, Hero Points / A+ (kosong dulu), wallet, tugas hari ni.
 * Lencana nombor pada butang Kids = jumlah yang tunggu tindakan (kidsAttn). Notifikasi ibu bapa buka tab ni (?kids=1 atau mesej dari sw.js).
 */
const KIDS=['maliq','musa'];
/* senarai perkara yang tunggu tindakan ibu bapa: [bilangan, label] */
function kidsItems(id){if(wkid()||!S.ready)return[];const out=[],add=(n,l,g)=>{if(n>0)out.push([n,l,g])};   /* [bilangan, label, kad sasaran] */
  if(id==='maliq'){
    if(typeof rsPend==='function'&&wme()==='mira')add(rsPend().length,'resepi tunggu lulus','rskid');
    if(typeof cjPend==='function')add(cjPend().length,'misi cuti tunggu sahkan','cjpar');
    if(typeof cjFbNew==='function')add(cjFbNew().length,'kata Maliq (tak okay)','cjpar');
    const D=hpDoc()||{},ack=D.hlp||{};add((((WL()['p-maliq-help']||{}).h)||[]).filter(h=>!ack[h.id]&&Date.now()-h.t<3*864e5).length,'minta tolong','cjhelp');
    const M=typeof hpModel==='function'?hpModel():null;if(M){add(M.pend.length,'tick Hero Points','hptr');add(Object.keys(M.H.cl).filter(k=>!(D.given||{})[k]).length,'claim hadiah','hptr')}
    if(typeof apPend==='function')add(apPend().length,'uji A+','apmini');
    const wh=(WL()['p-maliq-cj']||{}).wh||{};add(Object.keys(wh).filter(d=>!(D.whg||{})[d]).length,'hadiah roda','cjpar');
    if(typeof bkAttn==='function')add(bkAttn(),'Mama perlu semak (buku)','bkmama');}
  const P=WL()['p-'+id];if(P&&P.wal){const w=kwW(id),seen=(w.seen||{})[wme()]||0;add(Object.values(w.log).filter(l=>(l.at||0)>seen).length,'belanja baru','kidwal');if(w.daily>0&&kwBal(w)<w.daily*3)add(1,'baki duit belanja rendah','kidwal')}
  return out}
const kidsAttn=id=>kidsItems(id).reduce((a,x)=>a+x[0],0);
const kidsBadge=()=>wkid()?0:KIDS.reduce((a,id)=>a+kidsAttn(id),0);
function kidsAva(id){const p=FM(id),im=(typeof frStk==='function'&&frStk(p))?p.stk:p.photo||p.cut,u=im?(im.id?'blob/'+encodeURIComponent(im.id):im.url||''):'';return u?`<img src="${esc(u)}" alt="" onerror="this.outerHTML='${esc(pname(id).slice(0,1))}'">`:`<span>${esc(pname(id).slice(0,1))}</span>`}
function vKids(){if(!S.ready)return wait();const id=KIDS.includes(S.kid)?S.kid:'maliq';
  /* tekan kad Hero Points = jalan Hero Points penuh (sama macam tablet Maliq) dengan butang back */
  if(S.kidv==='hp')return`<button class="back" data-kidv="">‹ Kids</button>`+hpKid('maliq')+`<button class="back" data-kidv="">‹ Kembali ke Kids</button>`;
  let h=`<div class="kidsw" role="tablist">`+KIDS.map(k=>{const n=kidsAttn(k);return`<button class="kidsb ${PC[k]}" role="tab" data-kid="${k}" aria-selected="${k===id}"><span class="kidsav">${kidsAva(k)}</span><b>${esc(pname(k))}</b>${n?`<i class="kidsn">${n}</i>`:''}</button>`}).join('')+`</div>`;
  const it=kidsItems(id);
  h+=it.length?`<div class="card kidsatt"><h2>Perlu perhatian</h2><div class="kidschips">${it.map(x=>`<button data-kgo="${x[2]||''}"><b>${x[0]}</b> ${esc(x[1])} ›</button>`).join('')}</div></div>`:`<div class="card kidsatt ok"><p>✓ Tiada apa yang perlu perhatian untuk ${esc(pname(id))} sekarang.</p></div>`;
  if(id==='maliq'){
    const op=!!(typeof CJ!=='undefined'&&CJ.dk.hptr);
    h+=(typeof bkMama==='function'?bkMama():'')+(typeof blHelpCard==='function'?blHelpCard():'')+(typeof apParentMini==='function'?apParentMini():'')+
      `<div class="hpth">${hpWellCard().replace('data-person="maliq"','data-kidv="hp"')}<details class="card hptrk" data-dk="hptr" data-ck="hptr" ${op?'open':''}><summary><span>Tracker Hero Points</span>${(()=>{const M=hpModel();return M&&M.pend.length?`<i class="kidsn">${M.pend.length}</i>`:''})()}</summary><div class="hptrin">${hpParent()}</div></details>${typeof hpMinusBig==='function'?hpMinusBig(hpModel()):''}</div>`+
      (typeof cjList==='function'?'<div class="hpth">'+cjList()+'</div>':'')+(typeof cjParent==='function'?cjParent():'')+(typeof bkCard==='function'?bkCard():'')+(typeof rsPend==='function'?`<div class="card" data-ck="rskid"><h2>Resepi Maliq</h2><p class="note">${rsPend().length?rsPend().length+' resepi menunggu kelulusan.':'✓ Semua resepi dah disemak.'}</p><button class="btn" data-kidgo="maliq|resepi">Buka resepi ›</button></div>`:'')+(typeof ktCard==='function'?ktCard():'')+
      kidsAp()+(typeof hbCard==='function'?'<div class="hpth">'+hbCard()+'</div>':'')+(typeof drCard==='function'?'<div class="hpth">'+drCard()+'</div>':'')}
  else h+=`<div class="hpth">${hpMusa()}</div>`+(typeof apMusa==='function'?apMusa():'');
  h+=`<div data-ck="kidwal">${kDadWallet(id)}</div>`+chToday(id,'Tugas '+pname(id)+' hari ni');
  return h+`<button class="btn ghost kidsprof" data-person="${id}">Buka profil penuh ${esc(pname(id))} ›</button>`}
/* kad A+ Maliq: 4 butang keputusan ujian, tekan untuk markah penuh (Mira 30 Nov 2026) */
function kidsAp(){if(typeof apQStats!=='function')return'';const Q=apQStats(),Sm=apSum(),O=apD().ok||{},K=apK(),op=S.kap||'',d2=d=>esc(dm(new Date(d+'T12:00')));
  const last=Q.ds.length?Q.q[Q.ds[Q.ds.length-1]]:null,sifs=AP_SIF.concat(['mx']),ko=sifs.filter(n=>apBz(n).ko).length;
  const P=typeof blS==='function'?blS():{},ot=(P.s||[]).map(x=>Object.assign({k:'sb'},x)).concat((P.lt||[]).map(x=>Object.assign({k:'lt'},x))).sort((a,b)=>b.t-a.t),ol=ot[0];
  const B=[['quiz','🧠','Pop Quiz',last?last[0]+'/20':'—',last?'Gred '+apGrade(last[0]):'belum main'],['sifir','🔢','Raksasa Sifir',ko+'/'+sifs.length,'dikalahkan'],
    ['surah','📖','Surah',Sm.sur+'/'+AP_SUR.length,'lulus'],['otak','📘','Misi Otak',ol?ol.ok+'/'+ol.n:'—',ol?(ol.k==='lt'?'latihan':'semak buku'):'belum ada']];
  let det='';
  if(op==='quiz')det=Q.ds.length?`<div class="apkd"><p class="note">Terbaik ${Q.best?Q.best[0]+'/20 ('+d2(Q.best[2])+')':'—'} · purata 7 hari ${Q.avg??'—'} · streak ${Q.stk} hari</p><table><tr><th>Tarikh</th><th>Markah</th><th>Gred</th><th>Masa</th></tr>${Q.ds.slice(-14).reverse().map(d=>`<tr><td>${d2(d)}</td><td><b>${Q.q[d][0]}/20</b></td><td>${apGrade(Q.q[d][0])}</td><td>${apFmtS(Math.round(Q.q[d][1]))}</td></tr>`).join('')}</table></div>`:'<p class="note apkd">Maliq belum main Pop Quiz.</p>';
  else if(op==='sifir')det=`<div class="apkd apkg">${sifs.map(n=>{const b=apBz(n);return`<div class="${b.ko?'ko':''}"><b>${n==='mx'?'Campur':'×'+n}</b><span>${b.b!=null?b.b+'/10':'—'}</span><small>${b.ko?'KALAH ✓':b.bt?b.bt+'s':''}</small></div>`}).join('')}</div><p class="note">KALAH = 10/10 dalam 40 saat, tiga kali.</p>`;
  else if(op==='surah')det=`<div class="apkd">${AP_SUR.map(s=>{const st=apSt(s.k),o=O[s.k];return`<div class="row"><span class="nm">${esc(s.n)}<small>${o?'lulus '+(o.t?d2(iso(new Date(o.t))):'')+(o.w?' · '+esc(o.w):''):st==='wait'?'tunggu diuji':'belum'}</small></span><span class="apks">${o?(o.pre?'✓ dah hafal':'★'.repeat(+o.s||0)):st==='wait'?'⏳':''}</span></div>`}).join('')}</div>`;
  else if(op==='otak')det=ot.length?`<div class="apkd"><table><tr><th>Tarikh</th><th>Apa</th><th>Markah</th></tr>${ot.slice(0,14).map(x=>`<tr><td>${d2(x.d)}</td><td>${x.k==='lt'?'Latihan '+esc(BL_SN(x.sub)):esc(x.bkn||'Buku')+' m/s '+esc(x.pg)}</td><td><b>${x.ok}/${x.n}</b></td></tr>`).join('')}</table></div>`:'<p class="note apkd">Belum ada latihan atau semak buku.</p>';
  return`<div class="hpth"><div class="card apk" data-ck="apk"><div class="head"><h2>A+ Maliq</h2><span class="tot">${esc(Sm.rank)}</span></div>
   <div class="apkb">${B.map(x=>`<button data-kap="${x[0]}" aria-pressed="${op===x[0]}"><i>${x[1]}</i><b>${x[3]}</b><span>${x[2]}</span><small>${x[4]}</small></button>`).join('')}</div>${det}
   <button class="btn apkopen" data-kidgo="maliq|aplus">Buka A+ Maliq ›</button></div></div>`}
function kidsClick(b,d){
  if(d.kidv!=null){S.kidv=d.kidv;window.scrollTo(0,0);render(true);return true}
  if(d.kap){S.kap=S.kap===d.kap?'':d.kap;render(true);return true}
  if(d.kgo!=null){const g=d.kgo;if(g==='hptr'&&typeof CJ!=='undefined')CJ.dk.hptr=true;render(true);setTimeout(()=>{const el=document.querySelector('[data-ck="'+g+'"]');if(el)el.scrollIntoView({behavior:'smooth',block:'start'})},60);return true}if(d.kid){S.kid=d.kid;try{localStorage.setItem('kid',d.kid)}catch(_){}window.scrollTo(0,0);render(true);return true}
  if(d.kidgo){const[id,t]=d.kidgo.split('|');S.main='home';S.person=id;S.ptab=t;S.edit=false;window.scrollTo(0,0);render(true);return true}
  return false}
/* pilihan anak terakhir + ?kids=1 (dari notifikasi) dipulihkan dalam app.js selepas S wujud */
if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.t==='go'&&e.data.main==='kids'&&!wkid()){S.main='kids';S.person=null;render(true)}});
