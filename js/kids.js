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
function kidsAva(id){const p=FM(id),fx=typeof fxToday==='function'?fxToday(id):null,im=fx?fx.o:p.photo||p.cut,u=im?(im.id?'blob/'+encodeURIComponent(im.id):im.url||''):'';return u?`<img src="${esc(u)}" alt="" onerror="this.outerHTML='${esc(pname(id).slice(0,1))}'">`:`<span>${esc(pname(id).slice(0,1))}</span>`}
/* ===== Kids › Maliq versi kemas (11 Dis 2026, Mira lulus lakaran https://claude.ai/artifact/GCThq7Nz8GaoLHCRse2hP2) =====
 * Jalur ringkasan biru (satu-satunya kulit Hero) + 5 sub-tab S.kmt: hari (Hari ni) · lap (Laporan) · pts (Points) · bel (Belajar) · urus (Urus).
 * Satu kulit krim (.km), baris 44 px (.kmr). Extra +1..+10 di belakang ★ (cuti.js CJ.xs). Buku perlu semak dikumpul ikut buku (buku.js BKU.mo).
 * Jadual: slot sekarang + seterusnya, jadual penuh di belakang satu butang. Laporan dikira dari rekod sedia ada (0 token): p-maliq-kata log, p-maliq-bkx r, p-maliq-help.
 * data-ck kad lama dikekalkan (sasaran pil Perlu perhatian, susunan Mira dalam layout.js). Tablet Maliq tak berubah. */
const KM_T=[['hari','Hari ni'],['lap','Laporan'],['pts','Points'],['bel','Belajar'],['urus','Urus']];
const KM_GO={rskid:'bel',cjpar:'hari',cjhelp:'hari',hptr:'pts',apmini:'hari',bkmama:'hari',kidwal:'urus'};
const kmOp=k=>!!(S.open&&S.open['km'+k]);
/* baris seragam 44 px: ic petak, tajuk, satu baris kecil, lencana, hujung (butang / chevron). body = isi bila dibuka (data-kmo) */
function kmRow(o){const op=o.k&&kmOp(o.k),tag=o.k||o.at?'button':'div',at=o.k?` data-kmo="${o.k}" aria-expanded="${op}"`:o.at?' '+o.at:'';
  return`<${tag} class="kmr"${at}>${o.ic!=null?`<span class="kmic">${o.ic}</span>`:''}<span class="kmt"><b>${o.t}</b>${o.s?`<small>${o.s}</small>`:''}${o.bar!=null?`<span class="kmbar"><i style="width:${Math.max(0,Math.min(100,o.bar)).toFixed(0)}%"></i></span>`:''}</span>${o.n?`<i class="kmn">${o.n}</i>`:''}${o.end!=null?o.end:(o.k||o.at)?`<span class="kmch" aria-hidden="true">${op?'⌄':'›'}</span>`:''}</${tag}>`+(op&&o.body?`<div class="kmdet">${o.body}</div>`:'')}
const kmCard=(ck,h,body,cls)=>body?`<div class="card km ${cls||''}"${ck?` data-ck="${ck}"`:''}>${h?`<div class="kmh">${h}</div>`:''}${body}</div>`:'';
/* jalur ringkasan atas: Hero Points, mata minggu ni, pangkat camp, wallet */
function kmTop(id){const M=typeof hpModel==='function'?hpModel():null,K=typeof cjCamp==='function'?cjCamp():null,d=typeof cjToday==='function'?cjToday():iso(new Date());
  const st=[];st.push(`<button data-kidv="hp"><b>${M?M.pos.toLocaleString('en'):'—'}</b><small>Hero Points</small></button>`);st.push(`<div><b>${M?M.wkPts:'—'}</b><small>minggu ni</small></div>`);
  if(K&&d<=K.d){const p=Math.max(0,cjCampPts()),dl=Math.max(0,Math.round((cjT12(K.d)-cjT12(d))/864e5));st.push(`<div><b>${esc(CJ_RK[cjRk(p)][0])}</b><small>camp ${dl} hari</small></div>`)}
  const P=WL()['p-'+id];if(P&&P.wal){const w=kwW(id),b=kwBal(w);st.push(`<button data-kgo="kidwal" class="${w.daily>0&&b<w.daily*3?'low':''}"><b>RM ${esc(String(+b.toFixed(2)))}</b><small>wallet</small></button>`)}
  const dt=new Date(d+'T12:00');
  return`<div class="kmtop layx"><div class="kmwho"><span class="kidsav">${kidsAva(id)}</span><b>${esc(pname(id)).toUpperCase()}</b><span>${esc(DAYS[dt.getDay()])} ${esc(dm(dt))}</span></div><div class="kmst" style="grid-template-columns:repeat(${st.length},1fr)">${st.join('')}</div></div>`}
function vKids(){if(!S.ready)return wait();const id=KIDS.includes(S.kid)?S.kid:'maliq';
  /* tekan Hero Points = jalan Hero Points penuh (sama macam tablet Maliq) dengan butang back */
  if(S.kidv==='hp')return`<button class="back" data-kidv="">‹ Kids</button>`+hpKid('maliq')+`<button class="back" data-kidv="">‹ Kembali ke Kids</button>`;
  let h=`<div class="kidsw layx" role="tablist">`+KIDS.map(k=>{const n=kidsAttn(k);return`<button class="kidsb ${PC[k]}" role="tab" data-kid="${k}" aria-selected="${k===id}"><span class="kidsav">${kidsAva(k)}</span><b>${esc(pname(k))}</b>${n?`<i class="kidsn">${n}</i>`:''}</button>`}).join('')+`</div>`;
  if(id!=='maliq'){const it=kidsItems(id);
    h+=it.length?`<div class="card kidsatt"><h2>Perlu perhatian</h2><div class="kidschips">${it.map(x=>`<button data-kgo="${x[2]||''}"><b>${x[0]}</b> ${esc(x[1])} ›</button>`).join('')}</div></div>`:`<div class="card kidsatt ok"><p>✓ Tiada apa yang perlu perhatian untuk ${esc(pname(id))} sekarang.</p></div>`;
    h+=`<div class="hpth">${hpMusa()}</div>`+(typeof apMusa==='function'?apMusa():'')+`<div data-ck="kidwal">${kDadWallet(id)}</div>`+chToday(id,'Tugas '+pname(id)+' hari ni');
    return h+`<button class="btn ghost kidsprof" data-person="${id}">Buka profil penuh ${esc(pname(id))} ›</button>`}
  if(typeof hpSync==='function')hpSync();
  const t=KM_T.some(x=>x[0]===S.kmt)?S.kmt:'hari',na=kidsAttn('maliq');
  h+=kmTop(id)+`<div class="kmtabs layx" role="tablist">${KM_T.map(x=>`<button role="tab" data-kmt="${x[0]}" aria-selected="${x[0]===t}">${x[1]}${x[0]==='hari'&&na?` <i class="kmn">${na}</i>`:''}</button>`).join('')}</div>`;
  return h+(t==='lap'?kmLap():t==='pts'?kmPts():t==='bel'?kmBel():t==='urus'?kmUrus(id):kmHari())}
/* ---------- Info Sekolah (15 Dis 2026; 17 Dis Mira: di HOME, bukan Kids): info group kelas Maliq (Telegram + WhatsApp) ----------
 * Mac mini sekolah.py tulis well/sekolah-maliq {items:[{id,src tg|wa,g,t (saat),k segera|penting|biasa,s ringkasan,x teks asal,im gambar Drive,ev [id acara],wi}],tg:{ok,err,t},wa:{t}}.
 * Tablet anak tak boleh baca (kidRead). Dah baca = well/sekolah-baca {<mira|syafiq>: saat}. Acara bertarikh masuk events/ tentative (kad 2 minggu, butang Confirm). 0 token dalam app. */
const skDoc=()=>WL()['sekolah-maliq']||null;
const skSeen=()=>+((WL()['sekolah-baca']||{})[wme()]||0);
const skNew=()=>{const D=skDoc();return D?(D.items||[]).filter(x=>x.t>skSeen()&&(x.k==='segera'||x.k==='penting')):[]};
const skWhen=t=>{const d=new Date(t*1e3),n=new Date(),hm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),dd=Math.round((new Date(n.toDateString())-new Date(d.toDateString()))/864e5);return(dd===0?'Hari ni':dd===1?'Semalam':esc(dm(d)))+' '+hm};
/* link dalam info sekolah: dari Mac mini (x.l, termasuk link tersembunyi Telegram) + yang tertulis dalam teks; terus boleh tekan (Mira 17 Dis) */
const SK_URL=/https?:\/\/[^\s<>"']+|\b(?:[a-z0-9-]+\.)+(?:com|my|gov|edu|org|net|io|app|gle|gl|ly|me|co|info|site)(?:\.[a-z]{2})?\b(?:\/[^\s<>"')\]]*)?/gi;
const skUrls=x=>{const o=[];(x.l||[]).concat(String((x.x||'')+' '+(x.s||'')).match(SK_URL)||[]).forEach(u=>{u=String(u).replace(/[.,;:!?)]+$/,'');if(!/^https?:\/\//i.test(u))u='https://'+u;if(!o.some(v=>v.replace(/\/$/,'')===u.replace(/\/$/,'')))o.push(u)});return o.slice(0,4)};
const skLab=u=>u.replace(/^https?:\/\/(www\.)?/i,'').replace(/\/$/,'').slice(0,40);
const skLinks=x=>{const u=skUrls(x);return u.length?`<div class="sklinks">${u.map(v=>`<a href="${esc(v)}" target="_blank" rel="noopener">🔗 ${esc(skLab(v))}</a>`).join('')}</div>`:''};
const skTx=t=>esc(t).replace(SK_URL,m=>{const c=m.replace(/[.,;:!?)]+$/,''),r=m.slice(c.length),h=/^https?:\/\//i.test(c)?c:'https://'+c;return`<a href="${h}" target="_blank" rel="noopener">${c}</a>${r}`}).replace(/\n/g,'<br>');
function kmSekolah(){const D=skDoc();if(!D)return'';const seen=skSeen(),wk=Date.now()/1e3-7*86400;
  const all=(D.items||[]).filter(x=>x.t>wk||(x.k==='segera'&&x.t>seen)),full=kmOp('skall'),nw=skNew().length;
  const st=D.tg&&!D.tg.ok?`<p class="note kmnote">⚠️ Telegram belum disambung di Mac mini${D.tg.err&&!/login/.test(D.tg.err)?' ('+esc(D.tg.err)+')':''}.</p>`:'';
  const rows=(full?all:all.slice(0,5)).map(x=>{const u=x.t>seen&&x.k!=='biasa',ic=x.k==='segera'?'❗':x.src==='tg'?'TG':'WA';
    const body=(x.x?`<p class="sktx">${skTx(x.x)}</p>`:'')+(x.im?`<img class="skim" src="blob/${encodeURIComponent(x.im)}" alt="Poster" loading="lazy">`:'')+(x.ev&&x.ev.length?`<p class="note">📅 Masuk kalendar sebagai tentative (${x.ev.length}). Tekan Confirm dalam kad 2 minggu di Home.</p>`:'')+(x.wi?'<p class="note">Gambar dari WhatsApp tak dibaca. Buka WhatsApp untuk tengok.</p>':'');
    return kmRow({ic,t:(u?'<i class="skdot"></i>':'')+esc(x.s),s:`${x.src==='tg'?'Telegram':'WhatsApp'}${x.g?' · '+esc(x.g):''} · ${skWhen(x.t)}${x.k==='segera'?' · <b class="skurg">perlu buat</b>':''}`,k:'sk'+x.id,body:body||'<p class="note">Tiada teks asal.</p>'})+skLinks(x)}).join('');
  const h=`🏫 Info Sekolah${nw?` <i class="kmn">${nw}</i>`:''}${nw?`<button class="kmlk" data-skread="1">✓ Dah baca</button>`:''}`;
  const more=all.length>5?`<button class="kmmore" data-kmo="skall">${full?'Tunjuk 5 sahaja ⌃':'Tengok semua 7 hari ('+all.length+') ›'}</button>`:'';
  return kmCard('sekolah',h,(rows||`<p class="note kmnote">Tiada info kelas 7 hari lepas.</p>`)+more+st,'kmsk kmwrap')}
/* ---------- Hari ni ---------- */
function kmHari(){let h='';const ok=typeof cjD==='function'&&cjSync()!==false&&cjD();   /* info sekolah belum dibaca = paling atas */
  if(ok){const p=cjPend();if(p.length)h+=kmCard('cjpar',`Tunggu sahkan · ${p.length}${p.length>1?`<button class="kmlk" data-cj="okall">✓ Sahkan semua</button>`:''}`,cjPendRows(p),'kmsah')}
  /* Maliq perlukan Mama: kad sedia ada (minta tolong, kata Maliq, uji A+) + baris pendek untuk benda di tab lain */
  const C=ok?cjD():null,vd=C?(cjToday()<C.start?C.start:cjToday()>C.end?C.end:cjToday()):'',D=hpDoc()||{};let m='';
  m+=(typeof blHelpCard==='function'?blHelpCard():'')+(ok&&cjFbNew().length?`<div class="kmfb">${cjFbCard()}</div>`:'')+(typeof apParentMini==='function'?apParentMini():'');
  if(C){const wh=cjWh(vd);if(wh&&!(D.whg||{})[vd])m+=kmRow({ic:'🎡',t:'Hadiah roda: '+esc(wh.r),s:'Hari Hero Penuh',end:`<button class="mini hpyes" data-cj="whg|${vd}">Dah tunaikan</button>`})}
  kidsItems('maliq').filter(x=>['hptr','rskid','kidwal'].includes(x[2])).forEach(x=>m+=kmRow({ic:x[2]==='kidwal'?'RM':x[2]==='rskid'?'🍳':'★',t:x[0]+' '+esc(x[1]),at:`data-kgo="${x[2]}"`}));
  h+=kmCard('kmmama','Maliq perlukan Mama',m,'kmnest');
  h+=typeof bkMama==='function'?bkMama():'';
  if(C){const d=cjToday(),L=cjDay(vd),fr=!!(C.free||{})[vd],nw=new Date(),mn=nw.getHours()*60+nw.getMinutes();
    let i=vd===d?L.reduce((a,b,j)=>cjMin(b.t)<=mn?j:a,-1):-1;if(i<0)i=0;
    const full=kmOp('jd'),show=fr?[]:full?L:L.slice(i,i+2);
    let b=fr?`<p class="note kmnote">Hari bebas. Tiada jadual, tiada peringatan.</p>`:`<div class="cjlist par">${show.map(x=>cjParRow(vd,x,L)).join('')}</div>`;
    if(!fr&&L.length>2)b+=`<button class="kmmore" data-kmo="jd">${full?'Tutup jadual penuh':'Tengok jadual penuh ('+L.length+' slot)'} ${full?'⌃':'›'}</button>`;
    const tm=cjAddD(d<C.start?cjAddD(C.start,-1):d,1),bh=(C.bh||{})[tm];if(bh&&cjOn(tm)&&!(C.free||{})[tm])b+=`<p class="cjbh">🧺 Bahan Misi Tema ${tm===cjAddD(d,1)?'esok':esc(fmtD(tm))}: <b>${esc(bh)}</b></p>`;
    h+=kmCard('cjjd',`${vd===d?'Jadual hari ni':'Jadual '+esc(fmtD(vd))} · ${cjDayPts(vd)} / ${cjMax(vd)}<button class="kmlk" data-cj="ed">${CJ.ed?'Tutup':'Ubah'}</button>`,b,'kmjd')+(CJ.ed?cjEditor():'')}
  if(!h.includes('kmsah')&&!m&&!h.includes('bkmama'))h=`<div class="card km kidsatt ok"><p>✓ Tiada apa yang perlu perhatian untuk Maliq sekarang.</p></div>`+h;
  return h}
/* ---------- Points ---------- */
function kmPts(){const M=typeof hpModel==='function'?hpModel():null;if(!M)return`<div class="card km"><p class="note">Hero Points belum dimulakan.</p></div>`;
  const pos=M.pos,nx=hpNx(pos),pv=HP_CP.filter(c=>pos>=c.at).pop(),b0=pv?pv.at:0;let s='';
  if(nx)s+=kmRow({t:esc(nx.n)+' · '+pos+' / '+nx.at,s:'lagi '+(nx.at-pos)+' · '+esc(nx.rs||nx.r),bar:(pos-b0)/(nx.at-b0)*100,at:'data-kidv="hp"'});
  const K=cjCamp(),d=cjToday();if(K&&d<=K.d){const p=Math.max(0,cjCampPts()),tg=+K.tg||550,i=cjRk(p),n2=CJ_RK[i+1],dr=Math.max(1,Math.round((cjT12(K.e)-cjT12(d<K.s?K.s:d))/864e5)+1),left=Math.max(0,tg-p);
    s+=kmRow({t:'Camp Askar · '+esc(CJ_RK[i][0])+' '+p+' / '+tg,s:(n2?'lagi '+(n2[1]-p)+' ke '+esc(n2[0]):'Kapten!')+(left&&d<=K.e?' · perlu '+Math.ceil(left/dr)+' mata sehari':''),bar:p/tg*100})}
  const tg=M.tgt(M.cw);s+=kmRow({t:'Treat minggu ni · '+M.wkPts+' / '+tg,s:M.wkPts>=tg?'dah capai':'lagi '+(tg-M.wkPts),bar:M.wkPts/Math.max(1,tg)*100});
  const D=M.D,cl=Object.keys(M.H.cl).filter(k=>!(D.given||{})[k]).length,L=(typeof cjK==='function'?(cjK().ses||[]):[]).filter(z=>z.d===d);
  let u=`<div data-ck="hptr">`+kmRow({ic:'✓',t:'Tracker Hero Points',s:M.pend.length?M.pend.length+' tick menunggu':'tiada tick menunggu',n:M.pend.length,k:'hptr',body:`<div class="kmnest">${hpParent()}</div>`})+`</div>`;
  u+=kmRow({ic:'P',t:'Pasport Hero',s:cl?cl+' claim menunggu':'tiada claim menunggu',n:cl,at:'data-kidv="hp"'});
  u+=kmRow({ic:'⏱',t:'Rekod masa',s:'hari ni '+L.reduce((a,z)=>a+z.m,0)+' minit',k:'ses',body:typeof cjSesCard==='function'?(cjSesCard()||'<p class="note">Tiada rekod 7 hari lepas.</p>'):''});
  u+=kmRow({ic:'W',t:'Laporan minggu',s:'jadual cuti 7 hari',k:'rep',body:typeof cjReport==='function'&&cjD()?cjReport(d):''});
  return kmCard('','Sasaran',s)+kmCard('kmpts','Urus points',u,'kmnest')+`<div class="kmmb">${hpMinusBig(M)}</div>`}
/* ---------- Belajar ---------- */
function kmBel(){let h=kidsAp(),o='';
  if(typeof crLibV==='function'){const L=crReady(),R=crLog(),c=L.filter(([i])=>(R[i]||{}).p).length;if(L.length)o+=kmRow({ic:'📚',t:'Perpustakaan Maliq',s:L.length+' buku dalam rak'+(c?' · '+c+' sedang baca':'')+' · sama macam dia nampak',at:'data-cr="lib"'})}
  if(typeof hbCard==='function'){const n=hbDone().length,op=hbOpen();o+=kmRow({ic:'HB',t:'Hero Baca',s:n?n+' buku siap'+(op&&op.length?' · '+op.length+' sedang baca':''):'belum mula',n:typeof crIdx==='function'?Object.values(crIdx()).filter(b=>b.st==='semak').length:0,k:'hb',body:hbCard()})}
  if(typeof drCard==='function'){const e=drDoc(),n=Object.keys(e).filter(d=>e[d]&&(e[d].tx||e[d].rec)).length;o+=kmRow({ic:'D',t:'Diari Hero',s:n+' episod',k:'dr',body:drCard()})}
  if(typeof rsPend==='function'){const n=rsPend().length;o+=`<div data-ck="rskid">`+kmRow({ic:'R',t:'Resepi Maliq',s:n?n+' resepi menunggu kelulusan':'semua dah disemak',n,at:'data-kidgo="maliq|resepi"'})+`</div>`}
  return h+kmCard('kmlain','Lain-lain',o,'kmnest')}
/* ---------- Urus ---------- */
function kmUrus(id){const C=typeof cjD==='function'?cjD():null,d=cjToday(),vd=C?(d<C.start?C.start:d>C.end?C.end:d):d,fr=C&&!!(C.free||{})[vd];let j='',b='',p='';
  if(C){j+=kmRow({t:'Ubah jadual',s:'cuti '+esc(fmtD(C.start))+' – '+esc(fmtD(C.end)),at:'data-cj="ed"',end:`<span class="kmch">${CJ.ed?'⌄':'›'}</span>`});
    j+=kmRow({t:'Hari bebas',s:fr?'✓ '+esc(vd===d?'hari ni':fmtD(vd))+' hari bebas':'trip / kenduri: tiada jadual hari tu',at:`data-cj="free|${vd}" aria-pressed="${fr}"`,end:`<span class="kmtg ${fr?'on':''}">${fr?'ON':'OFF'}</span>`})}
  const bk=typeof bkBooks==='function'?bkBooks():[],nk=bk.filter(x=>!x.kg).length;
  if(typeof bkCard==='function')b+=`<div data-ck="bklat">`+kmRow({ic:'📚',t:'Buku latihan & kunci',s:bk.length+' buku'+(nk?' · '+nk+' tanpa kunci':''),n:nk,k:'bk',body:bkCard()})+`</div>`;
  const P=WL()['p-'+id];if(P&&P.wal){const w=kwW(id);b+=`<div data-ck="kidwal">`+kmRow({ic:'RM',t:'Wallet '+esc(pname(id)),s:'baki RM '+(+kwBal(w).toFixed(2))+(w.daily?' · RM '+(+w.daily).toFixed(2)+' sehari':''),k:'wal',body:kDadWallet(id)})+`</div>`}
  else b+=`<div data-ck="kidwal">${kDadWallet(id)}</div>`;
  const ch=chToday(id,'Tugas '+pname(id)+' hari ni');if(ch)b+=kmRow({ic:'☑',t:'Tugas '+esc(pname(id))+' hari ni',k:'ch',body:ch});
  if(C)p+=`<div class="kmpush">${cjPushBtn('parent')}</div>`;
  if(typeof blAiUse==='function'){const u=blAiUse([d]),sr=window.blStudyRows?blStudyRows(d):'';p+=kmRow({ic:'🤖',t:'Cikgu Hero hari ni',s:u.n?u.n+' kali · '+u.tok.toLocaleString('en')+' token':'belum guna (0 token)',k:sr?'ai':'',body:sr})}
  if(window.blKeyCard)p+=`<div class="kmkey">${blKeyCard()}</div>`;
  p+=kmRow({t:'Buka profil penuh '+esc(pname(id)),at:`data-person="${id}"`});
  return`<div class="kmls">${typeof cjList==='function'?cjList():''}</div>`+kmCard('kmjk','Jadual & kerja',j)+(CJ.ed?cjEditor():'')+kmCard('kmbd','Buku & duit',b,'kmnest')+kmCard('kmph','Phone ni',p,'kmnest')}
/* ---------- Laporan (0 token): tempoh Hari ni / Semalam / 7 hari lepas / Bulan lepas (30 hari) ---------- */
const KM_LP=[['h','Hari ni'],['s','Semalam'],['w','7 hari lepas'],['m','Bulan lepas']];
const KM_KS={a:'Dah kuasai',b:'Sedang belajar',c:'Masih keliru',z:'Belum jumpa'};
function kmRange(k){const td=cjToday(),T=x=>new Date(x+'T00:00').getTime();if(k==='s')return[T(cjAddD(td,-1)),T(td),cjAddD(td,-1),cjAddD(td,-1)];
  if(k==='w')return[T(cjAddD(td,-6)),Infinity,cjAddD(td,-6),td];if(k==='m')return[T(cjAddD(td,-29)),Infinity,cjAddD(td,-29),td];return[T(td),Infinity,td,td]}
/* status setiap perkataan Kamus Hero (sepanjang masa): sama dengan ktWeek (3 kali betul = kuasai; panggil Mama / tanya 3 kali / salah = keliru) */
function kmWordSt(){const D=typeof ktD==='function'?ktD():{},G=D.g||{},n={},h={};(D.log||[]).forEach(l=>{if(!l||!l.w)return;n[l.w]=(n[l.w]||0)+1;if(l.h)h[l.w]=1});
  return w=>{const g=G[w]||{};return((g.ok||[]).length>=3)?'a':(h[w]||(n[w]||0)>=3||g.no)?'c':(n[w]||g.ok&&g.ok.length||G[w])?'b':'z'}}
/* Dia lemah di mana: setiap soalan yang salah, jawapan dia, jawapan kunci, sebab, dan perkataan yang dia tanya dalam topik tu. Topik paling lemah terbuka sendiri. */
function kmBad(x){const tag=x.uk?(x.uk.m===1?['a','Ulang kaji betul']:['c','Ulang kaji salah lagi']):x.fx?['b','Dah betulkan dalam buku']:['z','Belum dibetulkan'];
  return`<div class="kmbad"><p class="kmbh"><b>m/s ${esc(x.ms)}${x.no?' · no. '+esc(x.no):''}</b><span>${esc(dm(new Date(x.t)))}</span><i class="kmtag ${tag[0]}">${tag[1]}</i></p><p class="kmbq">${esc(x.q||'Soalan tak dapat dimuat')}</p>${x.o?`<p class="kmbo">${x.o.map(esc).join(' · ')}</p>`:''}
    <p class="kmba no"><small>Dia jawab</small>${x.u?esc(x.u):'<em>tak direkod</em>'}</p><p class="kmba ok"><small>Betul</small>${esc(x.A||'tiada kunci')}</p>${x.uk&&x.uk.m===0&&x.uk.u?`<p class="kmba no"><small>Ulang kaji</small>${esc(x.uk.u)}</p>`:''}${x.ex?`<p class="kmba"><small>Sebab</small>${esc(x.ex)}</p>`:''}${typeof pzTag==='function'?pzTag(x.id):''}
    ${x.img?`<details class="bkpg"><summary>Tengok muka surat</summary><img src="blob/${encodeURIComponent(x.img)}" alt="Muka surat ${esc(x.ms)}" loading="lazy"></details>`:''}</div>`}
function kmWeakDet(G,L){const bad=G.filter(g=>g.bad.length),nb=bad.reduce((s,g)=>s+g.bad.length,0),sj=g=>esc(KT_SJ[g.sj]||'Buku')+(g.s?' · '+esc(g.s):'');
  const rows=bad.map((g,i)=>{const key='wt'+g.k.replace(/[^A-Za-z0-9]/g,''),op=i===0?!kmOp(key):kmOp(key),w=[...new Set(L.filter(l=>g.pg[l.b+'|'+l.ms]).map(l=>l.w))];
    return`<button class="kmr" data-kmo="${key}" aria-expanded="${op}"><span class="kmt"><b>${esc(g.n)}</b><small>${sj(g)} · betul ${g.ok} / ${g.tot}</small></span><span class="kmcnt">${g.bad.length} salah</span><span class="kmch" aria-hidden="true">${op?'⌄':'›'}</span></button>`+
      (op?`<div class="kmdet">${g.bad.sort((a,b)=>a.t-b.t||a.ms-b.ms).map(kmBad).join('')}${w.length?`<p class="kmbw"><b>Perkataan dia tanya dalam topik ni:</b> ${w.map(esc).join(', ')}</p>`:''}</div>`:'')}).join('');
  let h=kmCard('',`Dia lemah di mana · ${nb} soalan salah`,rows||`<p class="note kmnote">${G.length?'Tiada soalan salah dalam tempoh ni.':'Maliq belum siapkan muka surat buku dalam tempoh ni.'}</p>`);
  const own=G.reduce((s,g)=>s+g.own,0),bk=G.reduce((s,g)=>s+g.book,0);
  if(G.length)h+=kmCard('','Markah setiap topik',G.slice().sort((a,b)=>(a.tot?a.ok/a.tot:2)-(b.tot?b.ok/b.tot:2)).map(g=>kmRow({t:esc(g.n),s:sj(g)+(g.own?' · '+g.own+' ditanda sendiri':'')+(g.book?' · '+g.book+' m/s tiada markah':''),bar:g.tot?g.ok/g.tot*100:0,end:`<span class="kmcnt">${g.tot?g.ok+' / '+g.tot+' · '+Math.round(g.ok*100/g.tot)+'%':'–'}</span>`})).join('')+
    (own||bk||bad.some(g=>g.bad.some(x=>!x.u))?`<p class="note kmnote">${bad.some(g=>g.bad.some(x=>!x.u))?"Jawapan salah dia mula direkod 12 Dis. ":""}${own?own+' jawapan betul ditanda oleh Maliq sendiri sebelum semakan automatik (11 Dis), jadi markah sebenar mungkin lebih rendah. ':''}${bk?bk+' muka surat lukis / warna / padan dalam buku, app tak boleh tanda.':''}</p>`:''));
  return h}
/* kemahiran luar buku: Topeng Kata salah (ikut tempoh), ejaan dan sifir (keadaan sekarang, rekod tiada tarikh) */
function kmSkill(d0,d1){const g=ktD().g||{},tp=Object.keys(g).filter(w=>g[w]&&g[w].no&&g[w].no>=d0&&g[w].no<=d1),ej=Object.keys((typeof ejD==='function'?ejD():{}).m||{}).map(x=>x.split('|').pop());
  const sf=typeof apBz==='function'?AP_SIF.concat(['mx']).filter(n=>{const b=apBz(n);return b.b!=null&&b.b<8}):[],r=(t,s)=>kmRow({t,s});
  return kmCard('kmsk','Lemah di luar buku',(tp.length?r('Kata dasar (Topeng Kata)','salah: '+tp.map(esc).join(', ')):'')+(ej.length?r('Ejaan (Eja Hero), setakat ni','salah: '+ej.map(esc).join(', ')):'')+(sf.length?r('Sifir, setakat ni',sf.map(n=>(n==='mx'?'Campur':'×'+n)+' terbaik '+apBz(n).b+'/10').join(', ')):''),'kmwrap')}
function kmLap(){if(typeof ktD!=='function')return'';const k=KM_LP.some(x=>x[0]===S.klp)?S.klp:'h',[t0,t1,d0,d1]=kmRange(k),inR=t=>t>=t0&&t<t1;
  const KD=ktD(),L=(KD.log||[]).filter(l=>l&&l.w&&inR(l.t)),HP=(((WL()['p-maliq-help']||{}).h)||[]).filter(x=>inR(x.t||0)&&!/ m\/s .*: tak faham "/.test(x.msg||''));   /* Panggil Mama dari Tak faham dah ada dalam L (h:1) */
  const X=typeof bxD==='function'?bxD():{},R=X.r||{},pages=Object.entries(R).filter(([,r])=>r&&r.done&&inR(r.done)),wk=typeof bxWeak==='function'?bxWeak(t0,t1):[];
  const wds=[...new Set(L.map(l=>l.w))],kam=L.filter(l=>l.s==='k').length,ai=L.filter(l=>l.s==='a'||l.s==='c').length,mama=L.filter(l=>l.h).length+HP.length;
  const first=Math.min(...[(KD.log||[])[0]&&KD.log[0].t,...Object.values(R).map(r=>r&&r.done)].filter(Boolean)),lbl=x=>esc(dm(new Date(x+'T12:00')));
  let h=`<div class="kmlap ktrep"><div class="kmseg" role="tablist">${KM_LP.map(x=>`<button role="tab" data-klp="${x[0]}" aria-selected="${x[0]===k}">${x[1]}</button>`).join('')}</div>
   <p class="kmrng">${d0===d1?lbl(d0):lbl(d0)+' – '+lbl(d1)}${isFinite(first)&&first>t0?' · rekod bermula '+esc(dm(new Date(first))):''}</p>
   <div class="kmk4"><div><b>${L.length+HP.length}</b><small>minta bantuan</small></div><div><b>${wds.length}</b><small>tak faham</small></div><div><b>${wk.length}</b><small>topik lemah</small></div><div><b>${pages.length}</b><small>m/s siap</small></div></div>`;
  h+=kmWeakDet(bxReport(t0,t1),L)+(typeof pzReport==='function'?pzReport(t0,t1):'')+kmSkill(d0,d1);
  const lastOf=f=>{const z=L.filter(f).pop();return z?esc(KT_SJ[z.sj]||bxBook(z.b).n||'Buku')+' m/s '+esc(z.ms)+' no. '+esc(z.no)+' · '+cjWhen(z.t):''};
  const hl=HP[HP.length-1];
  h+=kmCard('',`Minta bantuan · ${L.length+HP.length} kali`,kmRow({t:'Kamus Hero',s:kam?lastOf(l=>l.s==='k'):'cari maksud sendiri, 0 token',end:`<span class="kmcnt">${kam} kali</span>`})+kmRow({t:'Tanya Cikgu Hero (AI)',s:ai?lastOf(l=>l.s==='a'||l.s==='c'):'penerangan, bukan jawapan',end:`<span class="kmcnt">${ai} kali</span>`})+kmRow({t:'Panggil Mama',s:mama?(hl?esc(hl.blk||'Misi')+' · '+cjWhen(hl.t):lastOf(l=>l.h)):'belum panggil',end:`<span class="kmcnt">${mama} kali</span>`}));
  /* Kamus dia: semua 260 perkataan Kamus Hero dengan tanda */
  const st=kmWordSt(),all=KT_L.map(o=>({w:o.w,s:st(o.w)})),cnt={a:0,b:0,c:0,z:0};all.forEach(x=>cnt[x.s]++);
  const nIn={};L.forEach(l=>nIn[l.w]=(nIn[l.w]||0)+1);
  const tg=s=>`<i class="kmtag ${s}">${KM_KS[s]}</i>`,wo=kmOp('kw'),rows=wds.sort((x,y)=>nIn[y]-nIn[x]).slice(0,wo?999:8).map(w=>{const l=L.filter(z=>z.w===w).pop();return kmRow({t:esc(w),s:esc(KT_SJ[l.sj]||bxBook(l.b).n||'Buku')+' m/s '+esc(l.ms)+' no. '+esc(l.no)+(L.some(z=>z.w===w&&z.h)?' · panggil Mama':'')+(KT_M[w]?'':' · luar kamus'),end:`<span class="kmcnt">${nIn[w]}×</span>${KT_M[w]?tg(st(KT_M[w].w)):''}`})}).join('');
  let kb=`<div class="kmks">${['a','b','c','z'].map(s=>`<span class="kmtag ${s}"><b>${cnt[s]}</b> ${KM_KS[s]}</span>`).join('')}</div>`+(rows?`<p class="kmsub">Perkataan dia tanya dalam tempoh ni (${wds.length})</p>`+rows+(wds.length>8?`<button class="kmmore" data-kmo="kw">${wo?'Tutup':'Semua '+wds.length+' perkataan dia tanya'} ›</button>`:''):`<p class="note kmnote">Dia tak tanya maksud apa-apa perkataan dalam tempoh ni.</p>`);
  const fo=kmOp('kam');kb+=`<button class="kmmore" data-kmo="kam">${fo?'Tutup':'Semua '+all.length+' perkataan Kamus Hero'} ${fo?'⌃':'›'}</button>`;
  if(fo)kb+=['c','b','a','z'].map(s=>{const W=all.filter(x=>x.s===s);return W.length?`<p class="kmsub">${KM_KS[s]} (${W.length})</p><p class="kmwl">${W.map(x=>esc(x.w)).join(', ')}</p>`:''}).join('');
  h+=kmCard('','Kamus dia',kb);
  /* Buku dia */
  const B=(typeof bkBooks==='function'?bkBooks():[]).filter(b=>b.kg||Object.keys(b.pg||{}).length),pc={};pages.forEach(([kk])=>{const bid=kk.split('|')[0];pc[bid]=(pc[bid]||0)+1});
  const lab={h:'hari ni',s:'semalam',w:'7 hari',m:'30 hari'}[k];
  const br=B.map(b=>{const P=bkProg(b);return{b,P,n:pc[b.id]||0}}).sort((x,y)=>y.n-x.n||y.P.d-x.P.d),showAll=kmOp('bkd');
  const bb=br.slice(0,showAll?99:3).map(({b,P,n})=>kmRow({ic:esc(bkAbbr(b)),t:esc(b.n),s:(b.kg?P.d+' / '+P.t+' helai'+(P.n?' · markah '+Math.round(P.sc*100/P.n)+'%':'')+(n?' · '+lab+' '+n+' m/s':''):'🔒 kunci belum ada'),bar:P.t?P.d/P.t*100:0})).join('')+(br.length>3?`<button class="kmmore" data-kmo="bkd">${showAll?'Tutup':'Semua buku ('+br.length+')'} ›</button>`:'');
  h+=kmCard('','Buku dia',bb||`<p class="note kmnote">Belum ada buku.</p>`);
  if(typeof crReport==='function')h+=crReport(t0,t1,d0,d1);   /* Buku maya: susah sebut / susah faham (17 Dis 2026) */
  /* game extra dalam tempoh */
  const GP=KD.p||{},gd=Object.keys(GP).filter(x=>x>=d0&&x<=d1),g=gd.reduce((s,x)=>[s[0]+GP[x][0],s[1]+GP[x][1],s[2]+GP[x][2]],[0,0,0]),ex=Object.keys(KD.r||{}).filter(r=>r.slice(0,10)>=d0&&r.slice(0,10)<=d1).reduce((s,r)=>s+KT_XG.filter(g=>KD.r[r][g[0]]).length,0)*KT_PT;
  if(g[2]||ex)h+=kmCard('','Game',(g[2]?kmRow({t:'Topeng Kata',s:gd.length+' hari main, '+g[2]+' pusingan',end:`<span class="kmcnt">${g[0]} / ${g[1]} betul</span>`}):'')+(ex?kmRow({t:'Extra lepas latihan',s:'Topeng Kata, Eja Hero, Raksasa Sifir, Pop Quiz',end:`<span class="kmcnt">+${ex}</span>`}):''));
  return h+`</div>`}
/* kad A+ Maliq dalam Belajar: 4 baris, tekan untuk markah penuh (Mira 30 Nov 2026) */
function kidsAp(){if(typeof apQStats!=='function')return'';const Q=apQStats(),Sm=apSum(),O=apD().ok||{},op=S.kap||'',d2=d=>esc(dm(new Date(d+'T12:00')));
  const last=Q.ds.length?Q.q[Q.ds[Q.ds.length-1]]:null,sifs=AP_SIF.concat(['mx']),ko=sifs.filter(n=>apBz(n).ko).length;
  const P=typeof blS==='function'?blS():{},ot=(P.s||[]).map(x=>Object.assign({k:'sb'},x)).concat((P.lt||[]).map(x=>Object.assign({k:'lt'},x))).sort((a,b)=>b.t-a.t),ol=ot[0];
  const B=[['quiz','PQ','Pop Quiz',last?last[0]+'/20 · gred '+apGrade(last[0]):'belum main'],['sifir','×','Raksasa Sifir',ko+' / '+sifs.length+' dikalahkan'],
    ['surah','S','Surah',Sm.sur+' / '+AP_SUR.length+' lulus'],['otak','MO','Misi Otak',ol?ol.ok+'/'+ol.n+' '+(ol.k==='lt'?'latihan':'semak buku'):'belum ada']];
  const det=k=>{
  if(k==='quiz')return Q.ds.length?`<div class="apkd"><p class="note">Terbaik ${Q.best?Q.best[0]+'/20 ('+d2(Q.best[2])+')':'—'} · purata 7 hari ${Q.avg??'—'} · streak ${Q.stk} hari</p><table><tr><th>Tarikh</th><th>Markah</th><th>Gred</th><th>Masa</th></tr>${Q.ds.slice(-14).reverse().map(d=>`<tr><td>${d2(d)}</td><td><b>${Q.q[d][0]}/20</b></td><td>${apGrade(Q.q[d][0])}</td><td>${apFmtS(Math.round(Q.q[d][1]))}</td></tr>`).join('')}</table></div>`:'<p class="note apkd">Maliq belum main Pop Quiz.</p>';
  if(k==='sifir')return`<div class="apkd apkg">${sifs.map(n=>{const b=apBz(n);return`<div class="${b.ko?'ko':''}"><b>${n==='mx'?'Campur':'×'+n}</b><span>${b.b!=null?b.b+'/10':'—'}</span><small>${b.ko?'KALAH ✓':b.bt?b.bt+'s':''}</small></div>`}).join('')}</div><p class="note">KALAH = 10/10 dalam 40 saat, tiga kali.</p>`;
  if(k==='surah')return`<div class="apkd">${AP_SUR.map(s=>{const st=apSt(s.k),o=O[s.k];return`<div class="row"><span class="nm">${esc(s.n)}<small>${o?'lulus '+(o.t?d2(iso(new Date(o.t))):'')+(o.w?' · '+esc(o.w):''):st==='wait'?'tunggu diuji':'belum'}</small></span><span class="apks">${o?(o.pre?'✓ dah hafal':'★'.repeat(+o.s||0)):st==='wait'?'⏳':''}</span></div>`}).join('')}</div>`;
  return ot.length?`<div class="apkd"><table><tr><th>Tarikh</th><th>Apa</th><th>Markah</th></tr>${ot.slice(0,14).map(x=>`<tr><td>${d2(x.d)}</td><td>${x.k==='lt'?'Latihan '+esc(BL_SN(x.sub)):esc(x.bkn||'Buku')+' m/s '+esc(x.pg)}</td><td><b>${x.ok}/${x.n}</b></td></tr>`).join('')}</table></div>`:'<p class="note apkd">Belum ada latihan atau semak buku.</p>'};
  const rows=B.map(x=>{const o=op===x[0];return`<button class="kmr" data-kap="${x[0]}" aria-expanded="${o}"><span class="kmic">${x[1]}</span><span class="kmt"><b>${x[2]}</b><small>${x[3]}</small></span><span class="kmch" aria-hidden="true">${o?'⌄':'›'}</span></button>`+(o?`<div class="kmdet">${det(x[0])}</div>`:'')}).join('');
  return kmCard('apk','A+ · '+esc(Sm.rank),rows+kmRow({t:'Buka A+ Maliq',at:'data-kidgo="maliq|aplus"'}),'apk')}
function kidsClick(b,d){
  if(d.kidv!=null){S.kidv=d.kidv;window.scrollTo(0,0);render(true);return true}
  if(d.kmt){S.kmt=d.kmt;try{localStorage.setItem('kmt',d.kmt)}catch(_){}window.scrollTo(0,0);render(true);return true}
  if(d.kmo){const k='km'+d.kmo;S.open[k]=!S.open[k];if(d.kmo==='hptr'&&typeof CJ!=='undefined')CJ.dk.hptr=S.open[k];render(true);return true}
  if(d.klp){S.klp=d.klp;render(true);return true}
  if(d.skread){const D=skDoc(),t=Math.max(0,...((D&&D.items)||[]).map(x=>x.t)),B=WL()['sekolah-baca']=Object.assign({},WL()['sekolah-baca']||{});B[wme()]=Math.max(t,Math.floor(Date.now()/1e3));save('well','sekolah-baca');render(true);return true}
  if(d.kap){S.kap=S.kap===d.kap?'':d.kap;render(true);return true}
  if(d.kgo!=null){const g=d.kgo;if(KM_GO[g]){S.kmt=KM_GO[g];if(g==='hptr')S.open.kmhptr=true;if(g==='kidwal')S.open.kmwal=true}if(g==='hptr'&&typeof CJ!=='undefined')CJ.dk.hptr=true;render(true);setTimeout(()=>{const el=document.querySelector('[data-ck="'+g+'"]');if(el)el.scrollIntoView({behavior:'smooth',block:'start'})},60);return true}
  if(d.kid){S.kid=d.kid;try{localStorage.setItem('kid',d.kid)}catch(_){}window.scrollTo(0,0);render(true);return true}
  if(d.kidgo){const[id,t]=d.kidgo.split('|');S.main='home';S.person=id;S.ptab=t;S.edit=false;window.scrollTo(0,0);render(true);return true}
  return false}
/* pilihan anak terakhir + ?kids=1 (dari notifikasi) dipulihkan dalam app.js selepas S wujud */
if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.t==='go'&&e.data.main==='kids'&&!wkid()){S.main='kids';S.person=null;render(true)}});
