/* kids.js (30 Nov 2026): tab KIDS dalam menu utama Mira / Syafiq (tablet anak tak nampak). Keputusan Mira: dua tab Maliq dan Musa;
 * SEMUA yang perlukan perhatian ibu bapa untuk anak masuk sini (dulu di Home dan tab sendiri Mira / Syafiq):
 *   Maliq: minta tolong (blHelpCard), uji A+ (apParentMini), duit belanja (kidsWalAlert), Cuti Maliq (cjParent), Hero Points (hpParent), wallet, tugas hari ni.
 *   Musa: duit belanja, Hero Points / A+ (kosong dulu), wallet, tugas hari ni.
 * Lencana nombor pada butang Kids = jumlah yang tunggu tindakan (kidsAttn). Notifikasi ibu bapa buka tab ni (?kids=1 atau mesej dari sw.js).
 */
const KIDS=['maliq','musa'];
/* senarai perkara yang tunggu tindakan ibu bapa: [bilangan, label] */
function kidsItems(id){if(wkid()||!S.ready)return[];const out=[],add=(n,l)=>{if(n>0)out.push([n,l])};
  if(id==='maliq'){
    if(typeof cjPend==='function')add(cjPend().length,'misi cuti tunggu sahkan');
    const D=hpDoc()||{},ack=D.hlp||{};add((((WL()['p-maliq-help']||{}).h)||[]).filter(h=>!ack[h.id]&&Date.now()-h.t<3*864e5).length,'minta tolong');
    const M=typeof hpModel==='function'?hpModel():null;if(M){add(M.pend.length,'tick Hero Points');add(Object.keys(M.H.cl).filter(k=>!(D.given||{})[k]).length,'claim hadiah')}
    if(typeof apPend==='function')add(apPend().length,'uji A+');
    const wh=(WL()['p-maliq-cj']||{}).wh||{};add(Object.keys(wh).filter(d=>!(D.whg||{})[d]).length,'hadiah roda');}
  const P=WL()['p-'+id];if(P&&P.wal){const w=kwW(id),seen=(w.seen||{})[wme()]||0;add(Object.values(w.log).filter(l=>(l.at||0)>seen).length,'belanja baru');if(w.daily>0&&kwBal(w)<w.daily*3)add(1,'baki duit belanja rendah')}
  return out}
const kidsAttn=id=>kidsItems(id).reduce((a,x)=>a+x[0],0);
const kidsBadge=()=>wkid()?0:KIDS.reduce((a,id)=>a+kidsAttn(id),0);
function kidsAva(id){const p=FM(id),ph=p.cut||(p.photo&&p.photo.id);return ph?`<img src="blob/${encodeURIComponent(ph)}" alt="" onerror="this.outerHTML='${esc(pname(id).slice(0,1))}'">`:`<span>${esc(pname(id).slice(0,1))}</span>`}
/* amaran duit belanja seorang anak (dari dadAlert, ditapis) */
function kidsWalAlert(id){const P=WL()['p-'+id];if(!P||!P.wal)return'';const w=kwW(id),seen=(w.seen||{})[wme()]||0,nw=Object.entries(w.log).filter(([,l])=>(l.at||0)>seen),b=kwBal(w),low=w.daily>0&&b<w.daily*3;if(!nw.length&&!low)return'';
  return`<div class="card kwalert" data-ck="kidwal"><div class="head"><h2>Duit belanja ${esc(pname(id))}</h2></div><div class="row"><span class="nm">${nw.length?'Belanja '+rm(nw.reduce((s,[,l])=>s+(+l.s||0),0))+(nw.length>1?' ('+nw.length+' hari)':nw[0][0]===TODAY?' hari ni':' · '+dLab(nw[0][0])):'Baki rendah'}<small>baki ${rm(b)}${low?' · perlu tambah duit':''}</small></span>${nw.length?`<button class="sedit" data-kwseen="${id}">Okay</button>`:''}</div></div>`}
function vKids(){if(!S.ready)return wait();const id=KIDS.includes(S.kid)?S.kid:'maliq';
  let h=`<div class="kidsw" role="tablist">`+KIDS.map(k=>{const n=kidsAttn(k);return`<button class="kidsb ${PC[k]}" role="tab" data-kid="${k}" aria-selected="${k===id}"><span class="kidsav">${kidsAva(k)}</span><b>${esc(pname(k))}</b>${n?`<i class="kidsn">${n}</i>`:''}</button>`}).join('')+`</div>`;
  const it=kidsItems(id);
  h+=it.length?`<div class="card kidsatt"><h2>Perlu perhatian</h2><div class="kidschips">${it.map(x=>`<span><b>${x[0]}</b> ${esc(x[1])}</span>`).join('')}</div></div>`:`<div class="card kidsatt ok"><p>✓ Tiada apa yang perlu perhatian untuk ${esc(pname(id))} sekarang.</p></div>`;
  if(id==='maliq'){
    h+=(typeof blHelpCard==='function'?blHelpCard():'')+(typeof apParentMini==='function'?apParentMini():'')+kidsWalAlert(id)+(typeof cjParent==='function'?cjParent():'')+hpParent()+
      `<div class="card"><div class="head"><h2>A+ Maliq</h2><button class="sedit" data-kidgo="maliq|aplus">Buka ›</button></div><p class="note">Surah, sifir, Pop Quiz dan cabaran. Uji dan sahkan surah di sini.</p></div>`}
  else h+=kidsWalAlert(id)+hpMusa()+(typeof apMusa==='function'?apMusa():'');
  h+=kDadWallet(id)+chToday(id,'Tugas '+pname(id)+' hari ni');
  return h+`<button class="btn ghost kidsprof" data-person="${id}">Buka profil penuh ${esc(pname(id))} ›</button>`}
function kidsClick(b,d){if(d.kid){S.kid=d.kid;try{localStorage.setItem('kid',d.kid)}catch(_){}window.scrollTo(0,0);render(true);return true}
  if(d.kidgo){const[id,t]=d.kidgo.split('|');S.main='home';S.person=id;S.ptab=t;S.edit=false;window.scrollTo(0,0);render(true);return true}
  return false}
/* pilihan anak terakhir + ?kids=1 (dari notifikasi) dipulihkan dalam app.js selepas S wujud */
if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.t==='go'&&e.data.main==='kids'&&!wkid()){S.main='kids';S.person=null;render(true)}});
