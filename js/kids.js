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
    if(typeof cjPend==='function')add(cjPend().length,'misi cuti tunggu sahkan','cjpar');
    const D=hpDoc()||{},ack=D.hlp||{};add((((WL()['p-maliq-help']||{}).h)||[]).filter(h=>!ack[h.id]&&Date.now()-h.t<3*864e5).length,'minta tolong','cjhelp');
    const M=typeof hpModel==='function'?hpModel():null;if(M){add(M.pend.length,'tick Hero Points','hptr');add(Object.keys(M.H.cl).filter(k=>!(D.given||{})[k]).length,'claim hadiah','hptr')}
    if(typeof apPend==='function')add(apPend().length,'uji A+','apmini');
    const wh=(WL()['p-maliq-cj']||{}).wh||{};add(Object.keys(wh).filter(d=>!(D.whg||{})[d]).length,'hadiah roda','cjpar');}
  const P=WL()['p-'+id];if(P&&P.wal){const w=kwW(id),seen=(w.seen||{})[wme()]||0;add(Object.values(w.log).filter(l=>(l.at||0)>seen).length,'belanja baru','kidwal');if(w.daily>0&&kwBal(w)<w.daily*3)add(1,'baki duit belanja rendah','kidwal')}
  return out}
const kidsAttn=id=>kidsItems(id).reduce((a,x)=>a+x[0],0);
const kidsBadge=()=>wkid()?0:KIDS.reduce((a,id)=>a+kidsAttn(id),0);
function kidsAva(id){const p=FM(id),im=p.photo||p.cut,u=im?(im.id?'blob/'+encodeURIComponent(im.id):im.url||''):'';return u?`<img src="${esc(u)}" alt="" onerror="this.outerHTML='${esc(pname(id).slice(0,1))}'">`:`<span>${esc(pname(id).slice(0,1))}</span>`}
function vKids(){if(!S.ready)return wait();const id=KIDS.includes(S.kid)?S.kid:'maliq';
  let h=`<div class="kidsw" role="tablist">`+KIDS.map(k=>{const n=kidsAttn(k);return`<button class="kidsb ${PC[k]}" role="tab" data-kid="${k}" aria-selected="${k===id}"><span class="kidsav">${kidsAva(k)}</span><b>${esc(pname(k))}</b>${n?`<i class="kidsn">${n}</i>`:''}</button>`}).join('')+`</div>`;
  const it=kidsItems(id);
  h+=it.length?`<div class="card kidsatt"><h2>Perlu perhatian</h2><div class="kidschips">${it.map(x=>`<button data-kgo="${x[2]||''}"><b>${x[0]}</b> ${esc(x[1])} ›</button>`).join('')}</div></div>`:`<div class="card kidsatt ok"><p>✓ Tiada apa yang perlu perhatian untuk ${esc(pname(id))} sekarang.</p></div>`;
  if(id==='maliq'){
    const op=!!(typeof CJ!=='undefined'&&CJ.dk.hptr);
    h+=(typeof blHelpCard==='function'?blHelpCard():'')+(typeof apParentMini==='function'?apParentMini():'')+
      `<div class="hpth">${hpWellCard()}<details class="card hptrk" data-dk="hptr" data-ck="hptr" ${op?'open':''}><summary><span>Tracker Hero Points</span>${(()=>{const M=hpModel();return M&&M.pend.length?`<i class="kidsn">${M.pend.length}</i>`:''})()}</summary><div class="hptrin">${hpParent()}</div></details></div>`+
      (typeof cjParent==='function'?cjParent():'')+
      `<div class="card"><div class="head"><h2>A+ Maliq</h2><button class="sedit" data-kidgo="maliq|aplus">Buka ›</button></div><p class="note">Surah, sifir, Pop Quiz dan cabaran. Uji dan sahkan surah di sini.</p></div>`}
  else h+=`<div class="hpth">${hpMusa()}</div>`+(typeof apMusa==='function'?apMusa():'');
  h+=`<div data-ck="kidwal">${kDadWallet(id)}</div>`+chToday(id,'Tugas '+pname(id)+' hari ni');
  return h+`<button class="btn ghost kidsprof" data-person="${id}">Buka profil penuh ${esc(pname(id))} ›</button>`}
function kidsClick(b,d){
  if(d.kgo!=null){const g=d.kgo;if(g==='hptr'&&typeof CJ!=='undefined')CJ.dk.hptr=true;render(true);setTimeout(()=>{const el=document.querySelector('[data-ck="'+g+'"]');if(el)el.scrollIntoView({behavior:'smooth',block:'start'})},60);return true}if(d.kid){S.kid=d.kid;try{localStorage.setItem('kid',d.kid)}catch(_){}window.scrollTo(0,0);render(true);return true}
  if(d.kidgo){const[id,t]=d.kidgo.split('|');S.main='home';S.person=id;S.ptab=t;S.edit=false;window.scrollTo(0,0);render(true);return true}
  return false}
/* pilihan anak terakhir + ?kids=1 (dari notifikasi) dipulihkan dalam app.js selepas S wujud */
if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.t==='go'&&e.data.main==='kids'&&!wkid()){S.main='kids';S.person=null;render(true)}});
