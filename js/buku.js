/* Bank soalan buku latihan Maliq (2 Dis 2026). Kad ibu bapa dalam Kids › Maliq: buku yang dihantar melalui Telegram
   ("BUKU <nama> 1-96", kemudian gambar / PDF; caption JAWAPAN untuk halaman jawapan), muka surat tertinggal / kabur, dan
   semakan soalan "tak pasti". Mac mini (buku_read.py) tulis well/bk-maliq (indeks), well/bk-maliq-<buku>-<n> (soalan) dan
   well/bk-maliq-<buku>-key. Ibu bapa hanya ubah: skip (bukan halaman soalan), buang amaran, betulkan jawapan (fx:1). 0 token di sini. */
const BKU={open:'',rv:'',mo:'',t:''};   /* t: '' Buku Latihan | 'story' Storybooks (17 Dis 2026, Mira: semua buku dalam satu tab) */
const bkIdx=()=>WL()['bk-maliq']||{};
const bkBooks=()=>Object.entries(bkIdx().b||{}).map(([id,b])=>Object.assign({id},b)).sort((a,b)=>String(a.n).localeCompare(String(b.n)));
function bkStat(b){const pg=b.pg||{},ns=Object.keys(pg).map(Number).sort((x,y)=>x-y),sk=b.skip||{},last=Math.max(b.last||0,ns.length?ns[ns.length-1]:0),miss=[];
  if(ns.length)for(let i=ns[0];i<=last;i++)if(!pg[i]&&!sk[i])miss.push(i);
  return{np:ns.length,nq:ns.reduce((a,n)=>a+(pg[n].nq||0),0),un:ns.reduce((a,n)=>a+(pg[n].ns||0),0),miss,bad:b.bad||[],last}}
/* ---------- Mama perlu semak (11 Dis 2026, Mira pelan E): SATU senarai untuk semua kerja Mama buku latihan ----------
 * buku tanpa kunci, muka surat tertinggal / kabur, soalan tak pasti, soalan yang Maliq lapor pelik (p-maliq-bkx.pl, tablet tulis).
 * Mama tanda okay = pts-maliq.bxpl[id] (macam hlp). Kad hilang sendiri bila kosong. cuti_push.py mm_count() MESTI kira sama (push 9 malam). */
const bkPlAck=()=>((hpDoc()||{}).bxpl)||{};
const bkPlOpen=()=>{const A=bkPlAck();return(bxD().pl||[]).filter(p=>p&&p.id&&!A[p.id])};
function bkMamaItems(){if(!S.ready)return[];const out=[];
  const A=bkPlAck(),td=cjToday();if(td>='2026-12-15'&&td<'2027-01-01'&&!A.exp2027)out.push({k:'exp',b:{}});bkBooks().forEach(b=>{const s=bkStat(b);if(!b.kg)out.push({k:'key',b});if(s.miss.length)out.push({k:'miss',b,s});s.bad.forEach(x=>out.push({k:'bad',b,x}));if(b.kg&&s.un)out.push({k:'un',b,s});
    Object.keys(b.pg||{}).filter(ms=>b.pg[ms].qw&&!A['qw|'+b.id+'|'+ms]&&!(b.skip||{})[ms]).sort((x,y)=>x-y).forEach(ms=>out.push({k:'qw',b,ms}))});
  bkPlOpen().forEach(p=>out.push({k:'pel',b:Object.assign({id:p.b},bxBook(p.b)),p}));return out}
const bkAttn=()=>wkid()?0:bkMamaItems().length;
function bkPelRow(b,p){const pg=bxPg(p.b,p.ms),q=p.i>=0&&pg&&(pg.q||[])[p.i],key=q?(q.a&&(q.ok||q.fx)?q.a:bxKeyAns(p.b,pg,q.no)):'',k=[p.b,p.ms,p.i].join('|'),iid='bkp-'+p.b+'-'+p.ms+'-'+p.i;
  return`<div class="bkal bkmi"><b>🤔 Maliq kata ${q?'soalan':'muka surat'} ni pelik: ${esc(b.n||'Buku')} m/s ${esc(p.ms)}${q?' no. '+esc(q.no||p.no||''):''}</b>`+
    (q?`<p>${esc(q.q)}</p>${q.o&&q.o.length?`<small>${q.o.map(esc).join(' · ')}</small>`:''}<small>Jawapan dalam app: <b>${esc(key||'tiada, buku sahaja')}</b></small>`:'')+
    (pg&&pg.img?`<details class="bkpg"><summary>Tengok halaman</summary><img src="blob/${encodeURIComponent(pg.img)}" alt="Muka surat ${esc(p.ms)}" loading="lazy"></details>`:'')+
    (q&&q.k!=='buku'?`<label for="${iid}">Jawapan betul (ikut kunci buku)</label><input class="txt" id="${iid}" value="${esc(key||'')}" maxlength="300">`:'')+
    `<div class="cjrow wrap">${q&&q.k!=='buku'?`<button class="mini hpyes" data-bk="fix|${esc(k)}|pl">✓ Simpan jawapan</button><button class="mini" data-bk="tobook|${esc(k)}|pl">Buku sahaja</button>`:''}<button class="mini" data-bk="plok|${esc(p.id)}">Okay, tak perlu ubah</button></div></div>`}
/* semakan percuma Mac mini (ms_kemas.q_check): nombor soalan tercetak tiada dalam bank / soalan lukis-warna bukan "buku sahaja" */
function bkQwRow(b,ms){const pg=bxPg(b.id,ms),w=(pg&&pg.qw)||{},m=w.m||[],t=w.t||[],P=bxPI(pg),id='qw|'+b.id+'|'+ms;
  return`<div class="bkal bkmi"><b>🔢 ${esc(b.n||'Buku')} m/s ${esc(ms)}: ${[m.length?'mungkin ada soalan tertinggal (no. '+m.map(esc).join(', ')+')':'',t.length?'soalan '+t.map(esc).join(', ')+' nampak macam lukis / warna':''].filter(Boolean).join('; ')}</b>`+
    `<small>${m.length?'Kalau betul tertinggal, snap semula muka surat ni dan hantar dengan caption <b>BUKU '+esc(b.n||'')+'</b>. ':''}${t.length?'Lukis / warna patut buat dalam buku sahaja. ':''}Kalau semua okay, tekan Okay.</small>`+
    (P.img?`<details class="bkpg"><summary>Tengok halaman</summary><img src="blob/${encodeURIComponent(P.img)}" alt="Muka surat ${esc(ms)}" loading="lazy"></details>`:'')+
    `<div class="cjrow wrap">${t.length?`<button class="mini" data-bk="qwbk|${esc(b.id)}|${esc(ms)}">Jadikan buku sahaja</button>`:''}<button class="mini" data-bk="plok|${esc(id)}">Okay</button></div></div>`}
/* 11 Dis (Kids kemas, Mira "okay boleh"): baris dikumpul ikut buku, satu baris 44 px setiap buku; tekan buku = butiran (BKU.mo) */
const BK_SUM={key:['kunci belum ada'],miss:['tiada'],bad:['kabur'],un:['soalan tak pasti'],pel:['pelik'],qw:['semak nombor']};
function bkMama(){if(wkid())return'';const L=bkMamaItems();if(!L.length)return'';
  const row=(ic,t,sub,btn)=>`<div class="bkal bkmi"><b>${ic} ${t}</b>${sub?`<small>${sub}</small>`:''}${btn?`<div class="cjrow wrap">${btn}</div>`:''}</div>`;
  const det=it=>{const b=it.b,n=esc(b.n||'Buku');
    if(it.k==='exp')return row('⏳','Scan semua buku sebelum 1 Jan 2027','Kunci AI untuk baca buku tamat 1 Jan. Hantar semua buku latihan yang belum dihantar ke group Telegram sekarang.',`<button class="mini" data-bk="plok|exp2027">Semua buku dah dihantar</button>`);
    if(it.k==='key')return row('🔑',n+': kunci jawapan belum ada','Hantar PDF atau gambar halaman Jawapan ke group Telegram, tanpa tulis apa-apa. Buku ni terkunci untuk Maliq sampai kunci masuk.','');
    if(it.k==='miss')return row('📷',n+': tiada muka surat '+esc(bkRange(it.s.miss)),'Snap dan hantar dengan caption <b>BUKU '+n+'</b>.',`<button class="mini" data-bk="skip|${esc(b.id)}">Bukan halaman soalan</button>`);
    if(it.k==='bad')return row('🌫️',n+': '+(it.x.ms?'m/s '+esc(it.x.ms):'satu gambar')+', '+esc(it.x.why),'Snap semula, hantar dengan caption <b>BUKU '+n+'</b>.',`<button class="mini" data-bk="unbad|${esc(b.id)}|${esc(it.x.id)}">Abaikan</button>`);
    if(it.k==='un')return row('❓',n+': '+it.s.un+' soalan tak pasti','Jawapan belum disahkan dengan kunci. Betulkan, atau tanda buku sahaja.',`<button class="mini" data-bk="rv|${esc(b.id)}">${BKU.rv===b.id?'Tutup':'Semak'}</button>`)+(BKU.rv===b.id?bkReview(b):'');
    if(it.k==='pel')return bkPelRow(b,it.p);
    if(it.k==='qw')return bkQwRow(b,it.ms);return''};
  const G={},ord=[];L.forEach(it=>{const k=it.k==='exp'?'':it.b.id;if(!G[k]){G[k]=[];ord.push(k)}G[k].push(it)});
  let h=`<div class="card bkmama km" data-ck="bkmama"><div class="kmh">Buku perlu semak (${L.length})</div>`;
  ord.forEach(k=>{const I=G[k];if(!k){h+=I.map(det).join('');return}
    const b=I[0].b,op=BKU.mo===k,c={};I.forEach(it=>{const v=it.k==='miss'?it.s.miss.length:it.k==='un'?it.s.un:1;c[it.k]=(c[it.k]||0)+v});
    const sum=Object.keys(BK_SUM).filter(x=>c[x]).map(x=>x==='key'?BK_SUM.key[0]:c[x]+' '+BK_SUM[x][0]).join(' · ');
    h+=`<button class="kmr" data-bk="mo|${esc(k)}" aria-expanded="${op}"><span class="kmic">${esc(bkAbbr(b))}</span><span class="kmt"><b>${esc(b.n||'Buku')}</b><small>${esc(sum)}</small></span><i class="kmn">${I.length}</i><span class="kmch" aria-hidden="true">${op?'⌄':'›'}</span></button>`+(op?`<div class="kmdet">${I.map(det).join('')}</div>`:'')});
  return h+`</div>`}
/* singkatan subjek untuk petak ikon (EN, SN, MT, BM ...) */
const bkAbbr=b=>{const n=String(b.n||'').toLowerCase(),sj=(/sains|science/.test(n)?'sn':/english|inggeris/.test(n)?'bi':/matemat|math/.test(n)?'mt':/melayu/.test(n)?'bm':/islam/.test(n)?'pi':/jawi/.test(n)?'jw':b.sj||'');return({sn:'SN',bi:'EN',mt:'MT',bm:'BM',pi:'PI',jw:'JW'})[sj]||String(b.n||'B').slice(0,2).toUpperCase()};
/* Maliq: butang "Soalan ni pelik" (i = -1 muka surat). Lapor sahaja, soalan tetap perlu dijawab (tak boleh jadi jalan pintas) */
const bxPelId=i=>BX.k+'|'+i;
function bxPelB(i){if(!bxMe())return'';const id=bxPelId(i),w=i<0?'Muka surat':'Soalan';return(bxD().pl||[]).some(p=>p&&p.id===id)?`<p class="bxsub c bxpeld">✓ Mama akan semak ${w.toLowerCase()} ni</p>`:`<button class="bxpel" data-bx="pel|${i}">🤔 ${w} ni pelik</button>`}
function bxPel(i){const id=bxPelId(i),W=bxW();W.pl=(W.pl||[]).filter(p=>p&&p.id!==id);const[b,ms]=BX.k.split('|'),pg=bxPg(b,ms),q=i>=0&&pg&&(pg.q||[])[i];
  W.pl.push({id,t:Date.now(),b,ms,i,no:q?String(q.no||''):''});W.pl=W.pl.slice(-60);bxSave();toast('Terima kasih! Mama akan semak.')}
/* bulat kos sahaja, tiada tulisan (Mira 2 Dis): purata token setiap fail yang dibaca */
const bkDot=b=>b.np&&typeof wtok==='function'?wtok(BL_TIER(Math.round((b.tok||0)/b.np))):'';
const bkRange=a=>{const o=[];let s=null,p=null;a.forEach(n=>{if(s===null){s=p=n}else if(n===p+1)p=n;else{o.push(s===p?s:s+'–'+p);s=p=n}});if(s!==null)o.push(s===p?s:s+'–'+p);return o.join(', ')};
function bkCard(){if(wkid())return'';const B=bkBooks(),I=bkIdx(),pend=I.pend||0;
  let h=`<div class="card bkc" data-ck="bklat"><div class="head"><h2>📚 Buku Latihan</h2>${pend?`<span class="bkpend">⏳ ${pend} sedang dibaca</span>`:''}</div>`;
  h+=bxParent();if(I.cap)h+=`<p class="note bkwarn">Had belanja scan dicapai. Baki gambar menunggu; beritahu Claude kalau nak teruskan.</p>`;
  if(!B.length)h+=`<p class="note">Belum ada buku. Dalam Telegram keluarga:</p><ol class="bkhow"><li>Hantar gambar kulit buku dengan caption <b>BUKU Matematik Tahun 2 1-96</b> (nama buku, kemudian muka surat pertama dan akhir).</li><li>Hantar semua halaman soalan. Satu muka surat, satu gambar.</li><li>Halaman jawapan: letak caption <b>JAWAPAN</b> pada gambar atau PDF pertama.</li><li>Taip <b>HABIS</b>. Buku seterusnya mula semula dengan BUKU …</li></ol>`;
  B.forEach(b=>{const s=bkStat(b),op=BKU.open===b.id,warn=(b.kg?s.un:0)+s.bad.length+(s.miss.length?1:0),cv=bkCv(b),P=bkProg(b),nk=bkKeyN(b.id);
    h+=`<div class="bkrow"><button class="bkhd" data-bk="open|${esc(b.id)}" aria-expanded="${op}">${cv?`<img src="blob/${encodeURIComponent(cv)}" alt="" onerror="this.style.visibility='hidden'">`:'<span class="bkno">📘</span>'}<span class="nm">${esc(b.n)}<small>${s.np?s.np+' muka surat · '+s.nq+' soalan':'📷 Gambar buku belum dihantar'}</small>`+
      (b.kg?`<span class="bkst ok">✓ Kunci diterima${nk?' · '+nk+' jawapan':''}</span>`:`<span class="bkst no">⚠ Kunci jawapan belum ada</span>`)+
      `<small>${b.kg&&!s.np?'Hantar kulit buku, kemudian semua halaman, ke Telegram':b.kg?'Maliq: '+P.d+' / '+P.t+' helai siap'+(P.n?' · markah '+Math.round(P.sc*100/P.n)+'%':''):'🔒 Belum dibuka untuk Maliq'}</small></span>${bkDot(b)}${!b.kg?'<i class="bkup">Upload kunci</i>':warn?`<i class="bkn">${warn}</i>`:'<span class="bkok">✓</span>'}</button>`;
    if(op){
      if(warn||!b.kg)h+=`<p class="note">📋 Perkara untuk disemak ada dalam kad <b>Mama perlu semak</b> di atas.</p>`;
      h+=`<p class="note">Muka surat dibaca: ${esc(bkRange(Object.keys(b.pg||{}).map(Number).sort((x,y)=>x-y)))||'tiada'}</p>`}
    h+=`</div>`});
  return h+`</div>`}
const bkDoc=(bid,c)=>WL()['bk-maliq-'+bid+'-'+c];
/* ---------- Senarai BUKU LATIHAN (6 Dis 2026, Mira): tab Buku Latihan Maliq (tablet + profil) dan Kids › Maliq ----------
 * Kulit dikemaskan Mac mini (kulit_kemas.py -> b.cvk.id). Buku tanpa kunci jawapan (b.kg) = 🔒 untuk Maliq dan
 * tak masuk Misi Buku; ibu bapa nampak "Upload kunci". */
const bkCv=b=>(b.cvk&&b.cvk.id)||b.cov||'';
const bkKeyN=bid=>((WL()['bk-maliq-'+bid+'-key']||{}).g||[]).reduce((a,g)=>a+Object.keys(g.a||{}).length,0);
function bkProg(b){const R=bxD().r||{},ms=Object.keys(b.pg||{}).filter(m=>!(b.skip||{})[m]);let d=0,sc=0,n=0;
  ms.forEach(m=>{const r=R[bxKey(b.id,m)];if(r&&r.done){d++;sc+=r.sc||0;n+=r.n||0}});return{d,t:ms.length,sc,n}}
function bkKidList(){const B=bkBooks().filter(b=>Object.keys(b.pg||{}).length);let h=`<div class="card bkl" data-ck="bklist"><h2>📚 Buku Latihan</h2>`;
  if(!B.length)return h+`<p class="note">Belum ada buku. Mama akan hantar buku latihan.</p></div>`;
  h+=`<div class="bklg">`+B.map(b=>{const cv=bkCv(b),P=bkProg(b),ok=!!b.kg,pc=P.t?Math.round(P.d*100/P.t):0;
    return`<div class="bkli${ok?'':' lock'}">${cv?`<img src="blob/${encodeURIComponent(cv)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`:'<span class="bkno">📘</span>'}${ok?'':'<i class="bklk">🔒</i>'}
      <b>${esc(b.n)}</b>${ok?`<div class="bkbar" role="progressbar" aria-valuenow="${pc}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pc}%"></i></div><small>${P.d} / ${P.t} helai siap${P.n?' · '+Math.round(P.sc*100/P.n)+'% betul':''}</small>`:`<small>Tunggu Mama hantar kunci jawapan</small>`}</div>`}).join('')+`</div>`;
  return h+`</div>`}
function bkTab(id){if(id!=='maliq')return'';const has=typeof crStoryTab==='function',st=has&&BKU.t==='story';
  const seg=has?`<div class="bkseg" role="tablist"><button role="tab" data-bk="tab|" aria-selected="${!st}">📒 Buku Latihan</button><button role="tab" data-bk="tab|story" aria-selected="${st}">📚 Storybooks</button></div>`:'';
  return seg+(st?crStoryTab():wkid()?bkKidList():bkCard())}
function bkReview(b){let h='';Object.keys(b.pg||{}).map(Number).sort((x,y)=>x-y).forEach(ms=>{const P=b.pg[ms];if(!P.ns)return;const pg=((bkDoc(b.id,P.c)||{}).pg||{})[ms];if(!pg)return;
    pg.q.forEach((q,i)=>{if(q.k==='buku'||q.ok)return;const k=[b.id,ms,i].join('|'),iid='bkf-'+b.id+'-'+ms+'-'+i;
      h+=`<div class="bkq"><small>m/s ${ms} · soalan ${esc(q.no)}${q.ar?' · '+esc(q.ar):''}</small><p>${esc(q.q)}</p>${q.o?`<small>${q.o.map(esc).join(' · ')}</small>`:''}${q.nt?`<small class="bknt">${esc(q.nt)}</small>`:''}
        ${P.img?`<details class="bkpg"><summary>Tengok halaman</summary><img src="blob/${encodeURIComponent(P.img)}" alt="Muka surat ${ms}" loading="lazy"></details>`:''}
        <label for="${iid}">Jawapan betul</label><input class="txt" id="${iid}" value="${esc(q.a||'')}" maxlength="300">
        <div class="cjrow wrap"><button class="mini hpyes" data-bk="fix|${esc(k)}">✓ Simpan jawapan</button><button class="mini" data-bk="tobook|${esc(k)}">Buku sahaja</button></div></div>`})});
  return h||'<p class="note">Soalan sedang dimuat. Cuba buka semula sekejap lagi.</p>'}
function bkRecount(bid,ms){const I=bkIdx(),b=(I.b||{})[bid];if(!b||!b.pg[ms])return;const pg=((bkDoc(bid,b.pg[ms].c)||{}).pg||{})[ms];if(!pg)return;
  b.pg[ms].ns=pg.q.filter(q=>q.k!=='buku'&&!q.ok).length;b.pg[ms].nb=pg.q.filter(q=>q.k==='buku').length;wsave('bk-maliq')}
function bkClick(el,d){if(d.bk==null)return false;const[a,x,y,z]=d.bk.split('|'),R=()=>(render(true),true);if(a==='tab'){BKU.t=x||'';window.scrollTo(0,0);return R()}if(wkid())return true;const I=bkIdx(),b=(I.b||{})[x];
  if(a==='open'){BKU.open=BKU.open===x?'':x;BKU.rv='';return R()}
  if(a==='rv'){BKU.rv=BKU.rv===x?'':x;return R()}
  if(a==='mo'){BKU.mo=BKU.mo===x?'':x;BKU.rv='';return R()}
  if(a==='plok'){const D=hpDoc();if(D){D.bxpl=D.bxpl||{};D.bxpl[d.bk.slice(5)]=Date.now();hpSaveD();toast('Ditanda okay.')}return R()}
  if(!b)return R();
  if(a==='qwbk'){const P=b.pg[y],D=P&&bkDoc(x,P.c),pg=D&&D.pg&&D.pg[y],t=(pg&&pg.qw&&pg.qw.t)||[];if(!pg)return R();
    pg.q.forEach(q=>{if(t.includes(String(q.no||''))&&q.k!=='buku'){q.k='buku';q.nb=1;delete q.a;delete q.ex;delete q.v;delete q.ok;delete q.nt;delete q.ws}});
    if(pg.qw){delete pg.qw.t;if(!(pg.qw.m||[]).length)delete pg.qw}wsave('bk-maliq-'+x+'-'+P.c);bkRecount(x,y);
    const H=hpDoc();if(H&&!pg.qw){H.bxpl=H.bxpl||{};H.bxpl['qw|'+x+'|'+y]=Date.now();hpSaveD()}toast('Ditanda buku sahaja.');return R()}
  if(a==='skip'){b.skip=b.skip||{};bkStat(Object.assign({id:x},b)).miss.forEach(n=>b.skip[n]=1);wsave('bk-maliq');toast('Ditanda bukan halaman soalan.');return R()}
  if(a==='unbad'){b.bad=(b.bad||[]).filter(q=>q.id!==y);wsave('bk-maliq');return R()}
  if(a==='fix'||a==='tobook'){const P=b.pg[y],D=P&&bkDoc(x,P.c),q=D&&D.pg&&D.pg[y]&&D.pg[y].q[+z];if(!q)return R();
    if(a==='fix'){const v=(document.getElementById((d.bk.split('|')[4]==='pl'?'bkp-':'bkf-')+x+'-'+y+'-'+z)||{}).value;if(!v||!v.trim()){toast('Isi jawapan dulu.');return true}q.a=v.trim().slice(0,300);q.ok=1;q.fx=1;delete q.nt;delete q.ws;delete q.wv}
    else{q.k='buku';q.nb=1;delete q.a;delete q.ex;delete q.v;delete q.ok;delete q.nt}
    wsave('bk-maliq-'+x+'-'+P.c);bkRecount(x,y);const pid=[x,y,z].join('|'),H=hpDoc();if(H&&bkPlOpen().some(p=>p.id===pid)){H.bxpl=H.bxpl||{};H.bxpl[pid]=Date.now();hpSaveD()}toast(a==='fix'?'Disimpan.':'Ditanda buku sahaja.');return R()}
  return R()}

/* ---------- MISI BUKU Maliq (fasa 2, 3 Dis 2026; lakaran v2 https://claude.ai/artifact/AVrNWuUsnjGy6Q3h2XobAF, Maliq ADHD = banyak visual) ----------
 * Jadual 3 helai sehari (9.30 / 11.00 / 2.30) di Home tablet, selang-seli buku. Maliq tulis dalam buku dulu, kemudian semak: dia jawab dulu
 * (taip / mic papan kekunci), app tunjuk jawapan + emoji + penerangan Cikgu Hero (dari bank, 0 token), dia tanda sendiri; soalan pilihan = butang;
 * soalan "buku sahaja" / tak pasti = kunci buku (kalau ada) + tanda sendiri; lepas tu betulkan yang salah; markah + Hero Points
 * (1 mata sehelai, +2 semua betul; kongsi had A+ seminggu melalui apEvents). Gambar halaman dizum ke soalan guna q.bx (OCR Apple di Mac mini, percuma).
 * Data well/p-maliq-bkx (tablet tulis): d:{tarikh:[{b,ms}]} jadual hari tu, r:{'bid|ms':{t,a:{i:{u,m}},fx,done,sc,n}}.
 * Uji tanpa tablet: localhost + ?bxsim=1. */
const BX_T=['9.30','11.00','2.30'],BX_N=3,BX_PT={sh:1,all:2},BX_SJ={sn:'🔬',bm:'📖',bi:'🔤',mt:'➗',pi:'🕌',jw:'✍️'};
const BX_EMO=[[/bau|hidu|smell/,'👃'],[/lihat|penglihatan|sight|mata|eye/,'👁️'],[/dengar|pendengaran|hear|telinga/,'👂'],[/rasa|taste|lidah/,'👅'],[/sentuh|touch|tangan/,'✋'],
  [/tinggi|tall/,'🌳'],[/rendah|short|low/,'🌱'],[/bertambah|increas|banyak/,'📈'],[/berkurang|decreas|sikit/,'📉'],[/matahari|siang|sun/,'☀️'],[/bulan|malam|moon/,'🌙'],[/bintang|star/,'⭐'],
  [/awan|cloud/,'☁️'],[/hujan|rain/,'🌧️'],[/air|water/,'💧'],[/ketam|crab/,'🦀'],[/ikan|fish/,'🐟'],[/kucing|cat/,'🐱'],[/ayam|chicken/,'🐔'],[/burung|bird/,'🐦'],[/pokok|tree|tumbuh/,'🌳'],
  [/daun|leaf/,'🍃'],[/bunga|flower/,'🌸'],[/kaki|leg/,'🦵'],[/sepit|claw/,'🦀'],[/kulit|skin|keras/,'🛡️'],[/panas|hot/,'🔥'],[/sejuk|cold/,'❄️'],[/makan|food/,'🍽️'],[/^\s*\d+\s*$/,'🔢']];
const BX={v:null,sid:'',x:0,zm:0,bk:'',wr:'',k:'',i:0,ans:'',pick:-1,rev:0,fix:[],fi:0};
const bxD=()=>WL()['p-maliq-bkx']||{};
function bxW(){const P=wdoc('p-maliq-bkx',{});P.d=P.d||{};P.r=P.r||{};P.s=P.s||{};return P}
/* tulis terus macam cjSaveK: giliran wsave boleh ditindih bila cjSaveK simpan serentak. Objek bxW() lama tak sah selepas ni */
const bxSave=()=>{const id='p-maliq-bkx';if(!db)return wsave(id);db.collection('well').doc(id).set(JSON.parse(JSON.stringify(WL()[id]))).catch(fail)};
const bxSim=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&/[?&]bxsim=1/.test(location.search);
const bxMe=()=>(wkid()&&wme()==='maliq')||bxSim;
const bxNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const bxEmo=(...a)=>{const s=bxNorm(a.join(' '));const m=BX_EMO.find(e=>new RegExp('\\b(?:'+e[0].source+')',e[0].flags).test(s));return m?m[1]:''};
/* jawapan ayat (isi): Maliq MESTI jawab dulu; semak sendiri ikut perkataan kunci (11 Dis, Mira: tiada lagi tanda sendiri ✓) */
const BX_STOP=new Set('dan yang di ke dari ialah iaitu adalah ini itu untuk dengan pada akan atau juga the a an is are of to in and or it'.split(' '));
/* 13 Dis 2026: kata nafi disatukan jadi "tidak" supaya maksud berlawanan dapat dikesan; kata ganti / kata bantu tak dikira */
const BX_NEG=new Set('tidak tak tidaklah tidakkah bukan bukanlah tiada takda takde takkan jangan no not never cannot cant dont doesnt didnt isnt arent wasnt werent hasnt havent wont couldnt shouldnt'.split(' ')),BX_YA=new Set('ya yes betul benar'.split(' '));
const BX_ST2=new Set('ada mempunyai mempunya has have had i you he she we they my your his her their our do does did can was were be been saya kamu dia mereka kami kita kerana sebab menyebabkan because supaya manakala'.split(' '));
const bxRaw=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’‘`]/g,'').replace(/(\d)([a-z])/g,'$1 $2').replace(/\brm(?=\d)/g,' ').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
const bxWd=t=>bxRaw(t).filter(w=>!BX_STOP.has(w)&&!BX_ST2.has(w)).map(w=>BX_NEG.has(w)?'tidak':w);
function bxNear(a,b){if(a===b)return true;if(a.length>=4&&b.length>=4&&(a.startsWith(b.slice(0,4))&&Math.abs(a.length-b.length)<=2))return true;if(Math.abs(a.length-b.length)>1||a.length<4)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++e>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}}return e+(a.length-i)+(b.length-j)<=1}
const bxHit=(w,k)=>/\d/.test(w+k)?w===k:bxNear(w,k)||(Math.min(w.length,k.length)>=4&&(w.includes(k)||k.includes(w)));
function bxLcs(a,b){let p=Array(b.length+1).fill(0);a.forEach(x=>{const c=[0];b.forEach((y,j)=>{c[j+1]=bxHit(y,x)?p[j]+1:Math.max(p[j+1],c[j])});p=c});return p[b.length]}
/* u = jawapan Maliq, A = kunci, q = teks soalan (pilihan). Perkataan kunci yang DAH ADA dalam soalan tak dikira, jadi "selari" cukup untuk "Urat daun selari"
 * bila soalan sebut urat daun; nombor mesti tepat; nafi mesti sama; soalan susun / bina ayat (semua perkataan dalam soalan) = turutan mesti betul */
function bxIsiOk(u,A,q){if(bxOk(u,A))return true;A=String(A||'');const alt=A.match(/^([^()]+?)\s*\((?:atau\s+)?([^()]+)\)\s*\.?$/i);if(alt&&(bxIsi1(u,alt[1],q)||bxIsi1(u,alt[2],q)))return true;
  if(/\s(atau|or)\s/i.test(A)&&!/[;:]/.test(A)&&A.split(/\s(?:atau|or)\s/i).some(x=>bxOk(u,x)))return true;return bxIsi1(u,A,q)}
function bxIsi1(u,A,q){const ra=bxRaw(A),ru=bxRaw(u);if(!ra.length||!ru.length)return false;const join=/^(dan|and)$/,la=ra.filter(w=>!join.test(w));
  if(la.length&&la.every(w=>/^[a-z]$/.test(w))){const lu=ru.filter(w=>!join.test(w)),s=/susun|tertib|urut|arrange|order/i.test(q||'')?x=>x.join():x=>x.slice().sort().join();return s(la)===s(lu)}
  const KL=bxWd(A),U=bxWd(u),K=[...new Set(KL)];if(!K.length||!U.length)return false;const nk=K.includes('tidak'),nu=U.includes('tidak'),multi=/[;:]|\bmanakala\b|\bwhile\b|[.,]\s+\S/i.test(A.trim());
  if(nu&&!nk)return false;if(nk&&!nu&&(!multi||KL[0]==='tidak'))return false;if(nu&&BX_YA.has(KL[0])&&!nk)return false;
  const head=A.match(/^\s*(tidak|ya|yes|no|benar|betul)\s*[.,]\s+\S/i);if(head&&U.length===1&&!/mengapa|kenapa|sebab|why|terangkan|jelaskan/i.test(q||''))return bxHit(U[0],BX_NEG.has(head[1].toLowerCase())?'tidak':head[1].toLowerCase());
  if(BX_YA.has(U[0])&&U.length===1&&K.length===1&&BX_YA.has(K[0]))return true;
  if(U.some(w=>/^\d+$/.test(w)&&!K.includes(w)&&!bxRaw(q).includes(w)))return false;
  const Q=new Set(bxWd(q)),N=K.filter(k=>k!=='tidak'&&!Q.has(k)),hit=L=>L.filter(k=>U.some(w=>bxHit(w,k))).length;
  if(N.length)return hit(N)/N.length>=(N.length<=2?1:.6);
  if(q&&KL.length>=3)return bxLcs(KL,U)/KL.length>=.85;
  return hit(K)/K.length>=(K.length<=2?1:.6)}
const bxOk=(o,a)=>{const O=bxNorm(o),A=bxNorm(a),O2=O.replace(/^[a-d] /,'');return!!A&&(O===A||O2===A||(A.length===1&&O[0]===A&&/^[a-d] /.test(O)))};
const bxBlob=id=>'blob/'+encodeURIComponent(id);
/* muka surat dikemas Mac mini (ms_kemas.py, 11 Dis 2026): pg.imk + kotak pg.kb ikut gambar dikemas; tiada = gambar asal + q.bx / pg.msb */
function bxPI(pg){const k=!!(pg&&pg.imk&&pg.kb);return{img:k?pg.imk:pg&&pg.img,msb:k?pg.kb.msb:pg&&pg.msb,ar:k&&+pg.kb.ar||.75,bx:q=>k?((pg.kb.bx||{})[q.i]||null):q&&q.bx}}
function bxPg(bid,ms){const b=(bkIdx().b||{})[bid];if(!b||!b.pg||!b.pg[ms])return null;return((bkDoc(bid,b.pg[ms].c)||{}).pg||{})[ms]||null}
const bxKey=(b,ms)=>b+'|'+ms;
/* kunci buku ikut tajuk unit / lembaran (kunci PBD dikumpul ikut "Unit / Lembaran", bukan muka surat) */
function bxKeyAns(bid,pg,no){const K=(WL()['bk-maliq-'+bid+'-key']||{}).g||[];if(!pg||!K.length)return'';const T=bxNorm(pg.t),UL=s=>{const m=bxNorm(s).match(/\bunit (\d+)\b.*?\blembaran pbd (\d+)\b/);return m?m[1]+','+m[2]:''},ul=UL(pg.t),num=s=>(bxNorm(s).match(/\d+/g)||[]).join(',');
  const g=K.find(g=>{const t=bxNorm(g.t);if(ul)return UL(g.t)===ul&&t.split(' ').every(w=>T.split(' ').includes(w));return t&&num(g.t)&&T.includes('unit')&&num(g.t)===num(T.replace(/sk\s*\d+(\s\d+)*/g,'').replace(/tp\s*\d+/g,'')).slice(0,num(g.t).length)&&t.split(' ').every(w=>T.includes(w))});
  const a=g&&g.a&&g.a[no];return typeof a==='string'&&!/^\(/.test(a)?a:''}
/* soalan padan / bulat / tanda (k 'buku') yang ada pilihan bertulis + kunci (12 Dis 2026, Mira): pulang pilihan yang SATU-SATUNYA sama dengan kunci, '' = kekal buku sahaja */
function bxPad1(q,A){const O=(q.o||[]).map(String),a=bxNorm(A),w=' '+a+' ',neg=/(^| )(tidak|bukan|not|un\w+)( |$)/;if(O.length<2||!a)return'';
  const body=o=>bxNorm(o).replace(/^[a-h] (?=.)/,''),one=f=>{const L=O.filter(f);return L.length===1?L[0]:''};
  if(/^[a-h]$/.test(a))return one(o=>bxNorm(o)===a||/^\s*\(?[a-h]\s*[).:]/i.test(o)&&bxNorm(o)[0]===a);
  return one(o=>bxNorm(o)===a||body(o)===a)||(a.length>3?one(o=>(' '+body(o)+' ').includes(w)&&neg.test(body(o))===neg.test(a)):'')}
/* satu kumpulan (arahan + pilihan sama): semua mesti sepadan kunci, kalau tak semuanya kekal dalam buku */
function bxPadA(pg,bid,q){if(q.nb||(q.o||[]).length<2)return'';const f=z=>bxPad1(z,bxKeyAns(bid,pg,z.no)),g=z=>z.k==='buku'&&!z.nb&&z.ar===q.ar&&String(z.o)===String(q.o);return(pg.q||[]).filter(g).every(f)?f(q):''}
/* senarai halaman yang belum siap, ikut buku, giliran antara buku */
function bxQueue(){const R=bxD().r||{},B=bkBooks().filter(b=>b.pg&&b.kg),L=B.map(b=>Object.keys(b.pg).filter(ms=>!(b.skip||{})[ms]&&!bxDone({b:b.id,ms})).map(Number).sort((x,y)=>x-y).map(ms=>({b:b.id,ms:String(ms)})));
  const o=[];for(let i=0;o.length<40&&L.some(l=>l.length);i++){const l=L[i%L.length];if(l.length)o.push(l.shift())}return o}
/* ---------- sesi 7 muka surat masa cuti (7 Dis 2026, Mira) ----------
 * Setiap blok jadual "Misi Buku" = satu sesi BX_SN muka surat. bkx.s[tarikh][id blok] = [{b,ms}], ditulis bila sesi dibuka.
 * Siap semua = cjFin sendiri (tiada DAH SIAP). Masa habis = muka surat yang sedang dibuat boleh disiapkan (BX_GR minit), lepas tu dihantar sendiri dengan
 * markah ikut muka surat (cj sub.bx=[siap,jumlah], cjSug); bakinya jadi yang pertama dalam sesi seterusnya. Siap awal = pilihan sambung, +BX_XP setiap muka surat
 * (r.x='tarikh|id blok', maks BX_XN sesesi, di luar had A+). Mata A+ biasa: 3 muka surat pertama sehari sahaja supaya had minggu tak habis. */
const BX_SN=7,BX_GR=10,BX_XP=2,BX_XN=7;
/* r.ro = muka surat siap yang dibuka semula untuk dijawab di app (12 Dis 2026): done lama kekal (mata + tarikh tak berubah), bxFinish buang ro */
const bxDone=p=>{const r=bxR(bxKey(p.b,p.ms));return!!(r&&r.done&&!r.ro)};
const bxIsB=b=>!!b&&b.k==='task'&&!!b.lt&&/buku/i.test(b.n||'');
const bxBlks=()=>typeof cjDay==='function'&&cjOn(cjToday())?cjDay(cjToday()).filter(bxIsB):[];
const bxBlk=id=>bxBlks().find(b=>b.id===id)||null;
const bxOpenSt=b=>['','no'].includes(cjSt(cjToday(),b.id));
/* sesi boleh dibuka: gilirannya dah sampai (tunggu MULA) atau dah mula */
const bxReady=b=>bxOpenSt(b)&&(b.wt!=null||!!cjGoT(cjToday(),b.id));
function bxCb(){const d=cjToday(),B=bxBlks(),m=cjNowMin(),st=b=>cjSt(d,b.id);return B.find(b=>st(b)===''&&cjGoT(d,b.id))||B.find(b=>b.wt!=null)||B.find(b=>st(b)==='no')||B.find(b=>st(b)===''&&cjMin(b.t)+(+b.m||0)>m)||B[B.length-1]||null}
const bxLeft=b=>Object.keys(b.pg||{}).filter(ms=>!(b.skip||{})[ms]).sort((x,y)=>x-y).map(ms=>({b:b.id,ms:String(ms)})).filter(p=>!bxDone(p));
/* n muka surat seterusnya: baki sesi lepas dulu, lepas tu satu buku sampai cukup (bk = buku pilihan) */
function bxPick(n,bk){const B=bkBooks().filter(b=>b.pg&&b.kg),A=bxD().s||{},all=[];Object.keys(A).sort().forEach(d=>Object.values(A[d]||{}).forEach(L=>all.push(L)));
  all.sort((x,y)=>(x.t||0)-(y.t||0));const last=all[all.length-1],ll=(last&&last.L)||[],out=[],has=p=>out.some(o=>o.b===p.b&&o.ms===p.ms),put=p=>{if(out.length<n&&!has(p))out.push(p)};
  const ok=p=>{const b=B.find(b=>b.id===p.b);return b&&b.pg[p.ms]&&!(b.skip||{})[p.ms]&&!bxDone(p)};
  if(!bk)ll.filter(ok).forEach(put);
  let i=B.findIndex(b=>b.id===(bk||(out[0]&&out[0].b)));if(i<0)i=ll.length?(B.findIndex(b=>b.id===ll[ll.length-1].b)+1)%Math.max(1,B.length):0;
  for(let k=0;k<B.length&&out.length<n;k++)bxLeft(B[(i+k)%B.length]).forEach(put);return out}
const bxSes=id=>((bxD().s||{})[cjToday()]||{})[id]||null;
function bxSesL(id){const s=bxSes(id);return s?s.L.filter(p=>bxBook(p.b).kg):bxPick(BX_SN)}
function bxKeep(id){if(bxSes(id))return;const L=bxPick(BX_SN);if(!L.length)return;const W=bxW(),d=cjToday();(W.s[d]=W.s[d]||{})[id]={t:Date.now(),L};Object.keys(W.s).sort().slice(0,-30).forEach(k=>delete W.s[k]);bxSave()}
function bxCnt(id){const L=bxSesL(id);return[L.filter(bxDone).length,L.length]}
/* [siap, jumlah] untuk disimpan sekali dengan hantaran blok; null = bukan sesi Misi Buku */
function bxSub(d,id){const s=((bxD().s||{})[d]||{})[id];if(!s)return null;const L=s.L.filter(p=>bxBook(p.b).kg);return L.length?[L.filter(bxDone).length,L.length]:null}
const bxXs=sid=>Object.values(bxD().r||{}).filter(r=>r&&r.done&&r.x===cjToday()+'|'+sid).length;
function bxXok(sid){const b=bxBlk(sid),q=bxSub(cjToday(),sid),s=b&&cjSub(cjToday(),sid);return!!(q&&s&&q[0]>=q[1]&&cjSug(cjToday(),b).ot&&bxXs(sid)<BX_XN&&bxPick(1).length)}
function bxStart(id){const b=bxBlk(id);if(!b)return;if(!bxReady(b)){if(bxXok(id))return bxMore(id);toast(bxOpenSt(b)?'🔒 Sesi ni mula '+cjTm(b.t)+'.':'Sesi ni dah dihantar.');return}
  if(!bxSesL(id).length){toast('Tiada muka surat lagi untuk sesi ni. Beritahu Mama.');return}if(b.wt!=null&&!cjMula(cjToday(),id))return;bxKeep(id);const p=bxSesL(id).find(p=>!bxDone(p));if(!p){toast('Semua muka surat dah siap.');return}bxOpen(p.b,p.ms,id)}
function bxMore(sid){if(!bxXok(sid)){toast('Cukup untuk sesi ni. Hebat!');return}const L=bxSesL(sid),p=bxPick(1,L.length?L[L.length-1].b:'')[0];if(p)bxOpen(p.b,p.ms,sid,1)}
const bxBusy=b=>bxIsB(b)&&!!bxEl()&&BX.sid===b.id&&!BX.x;
const bxMinLeft=b=>Math.max(0,Math.ceil((+b.m0||30)-(Date.now()-cjGoT(cjToday(),b.id))/6e4));
/* dipanggil cjTick: masa sesi habis */
function bxTime(){if(!bxMe())return;const d=cjToday();bxBlks().forEach(b=>{const g=cjGoT(d,b.id);if(!g||cjSt(d,b.id)!=='')return;const el=(Date.now()-g)/6e4,m=+b.m0||30;if(el<m)return;
  bxKeep(b.id);const q=bxSub(d,b.id);if(!q)return;if(q[0]>=q[1]){cjFin(d,b.id,b.n,b.p);return}
  if(bxBusy(b)&&BX.v!=='done'&&el<m+BX_GR){if(BX.wr!==b.id){BX.wr=b.id;toast('⏰ Masa habis. Siapkan muka surat ni dulu.')}return}
  bxCut(b)})}
function bxCut(b){const d=cjToday(),q=bxSub(d,b.id);if(!cjFin(d,b.id,b.n,b.p,'',1))return;if(bxBusy(b))bxClose();const nx=bxBlks().find(z=>z.id!==b.id&&cjSt(d,z.id)===''&&cjMin(z.t)>cjNowMin());
  cjPopShow({ty:'cut',b,q,nx:nx?'sesi '+cjTm(nx.t):'esok'});render(true)}
function bxPlan(){const cb=bxCb();if(cb)return bxSesL(cb.id);const t=TODAY,P=bxD(),d=((P.d||{})[t]||[]).filter(p=>bxBook(p.b).kg);if(d.length)return d;const q=bxQueue().slice(0,BX_N);
  if(q.length&&wkid()&&wme()==='maliq'){const W=bxW();W.d[t]=q;Object.keys(W.d).sort().slice(0,-30).forEach(k=>delete W.d[k]);bxSave()}return q}
/* jenis cara jawab: obj = butang pilihan; num = papan nombor; w3 = 3 butang (kunci + 2 salah q.ws); isi = cakap / taip, app semak ikut kunci.
   k 'buku' (lukis / warna) DAN soalan tanpa kunci (kecuali bxPad1: padan yang pilihannya sepadan kunci = obj) = buku sahaja, tiada markah (tak masuk bxQs) */
/* jawapan nombor (13 Dis 2026): 1,234 / 1 234 = ribuan · 0.5, 0,5, RM28.50 = perpuluhan · "462, 465" = DUA jawapan. bxNumL = senarai nombor dalam kunci, null = bukan nombor */
function bxNumL(s){const P=String(s||'').replace(/[−–]/g,'-').trim().split(/\s*;\s*|,\s+|\s+dan\s+/i),o=[];for(let p of P){p=p.trim().replace(/^rm\s*/i,'');if(/^-?[1-9]\d{0,2}([ ,]\d{3})+(\.\d{1,3})?$/.test(p))p=p.replace(/[ ,]/g,'');else p=p.replace(/^(-?\d+),(\d{1,3})$/,'$1.$2');if(!/^-?\d{1,7}(\.\d{1,3})?$/.test(p))return null;o.push(+p)}return o.length?o:null}
const bxNum=s=>!!bxNumL(s);
function bxNumOk(u,A){const a=bxNumL(A);if(!a)return false;const b=(a.length>1?String(u||'').split(','):[String(u||'').replace(/,/g,'')]).map(x=>x.trim()).filter(Boolean).map(Number);return a.length===b.length&&a.every((x,i)=>Math.abs(x-b[i])<1e-9)}
/* papan nombor dikongsi Misi Buku (at 'bx') dan ulang kaji (at 'uk'): ada titik; koma hanya bila kunci ada lebih satu jawapan */
function bxKeyAdd(ans,x,A){if(x==='del')return ans.slice(0,-1);const m=(bxNumL(A)||[]).length>1,c=ans.split(',').pop();if(x==='.'&&c.includes('.'))return ans;if(x===','&&(!m||!c))return ans;if(x==='-'&&c)return ans;if(/^[\d.]$/.test(x)&&c.length>=12)return ans;return ans.length<40?ans+x:ans}
function bxKeyPad(at,ans,A){const N=bxNumL(A)||[],n=N.length,m=n>1,xk=(m?[',']:[]).concat(N.some(v=>v<0)?['-']:[]),rm=/^\s*rm/i.test(A||'');return(m?`<p class="bxsub c">Ada <b>${n} jawapan</b>. Tekan <b>,</b> antara jawapan</p>`:'')+`<div class="bxscr">${rm&&!m?'RM ':''}${esc(ans)||'_'}</div><div class="bxpad">${['1','2','3','4','5','6','7','8','9','.','0','⌫'].concat(xk).map(k=>`<button data-${at}="key|${k==='⌫'?'del':k}"${k==='.'?' aria-label="titik"':k===','?' aria-label="koma"':k==='-'?' aria-label="tolak"':k==='⌫'?' aria-label="padam"':''}>${k}</button>`).join('')}<button class="go" style="grid-column:span ${3-xk.length}" data-${at}="key|ok" ${ans?'':'disabled'}>✓ Hantar</button></div>`}
function bxQs(pg,bid){bid=bid||String(BX.k||'').split('|')[0];return(pg&&pg.q||[]).map((q,i)=>Object.assign({},q,{i})).map(q=>{if(q.k!=='buku')return q;const A=bxPadA(pg,bid,q);return A?Object.assign(q,{k:'obj',a:A,ok:1,pd:1}):q}).filter(q=>q.k!=='buku').map(q=>{const A=q.a&&(q.ok||q.fx)?q.a:bxKeyAns(bid,pg,q.no);
  const t=!A?'self':q.k==='obj'&&q.o&&q.o.length?'obj':q.k!=='ayat'&&bxNum(A)?'num':q.k==='isi'&&Array.isArray(q.ws)&&q.ws.length===2?'w3':'isi';return Object.assign(q,{t,A})}).filter(q=>q.t!=='self')}
/* 11 Dis 2026 (Mira, pelan A): soalan tanpa kunci = buat dalam buku sahaja, tiada markah (tiada lagi ✓ Dah buat / ✗ Tak pasti) */
const bxApp=(pg,bid)=>new Set(bxQs(pg,bid).map(q=>q.i));
function bxW3(q){const o=[q.A,...q.ws],k=(q.i*7+3)%3;return o.slice(k).concat(o.slice(0,k))}
const bxR=k=>(bxD().r||{})[k]||null;
function bxSc(k){const r=bxR(k);if(!r||!r.a)return{sc:0,n:0};const a=Object.values(r.a);return{sc:a.filter(x=>x.m===1).length,n:a.length}}
function bxBook(bid){return(bkIdx().b||{})[bid]||{}}
function bxTitle(pg){const t=String(pg&&pg.t||''),lp=t.match(/lembaran\s*pbd\s*\d+/i);if(lp)return lp[0].replace(/\s+/g,' ').replace(/^l/,'L');const m=t.split(/\s[-–]\s/).filter(Boolean);return(m[m.length-1]||t).replace(/\(?SK\s?[\d.]+[^)]*\)?/gi,'').trim().slice(0,40)||'Latihan'}
function bxPgEmo(bid,pg){return bxEmo(pg&&pg.t,(pg&&pg.q||[]).map(q=>q.a||'').join(' '))||BX_SJ[(pg&&pg.sj)||bxBook(bid).sj]||'📘'}

/* ---------- mata ---------- */
function bxEvents(){const R=bxD().r||{},ev=[],dn={};Object.entries(bxD().us||{}).forEach(([d,t])=>{if(t)ev.push({id:'bxu'+d,t,v:UK_P,n:'Buku: ulang kaji siap',nc:1})});Object.keys(R).filter(k=>R[k]&&R[k].done).sort((a,b)=>R[a].done-R[b].done).forEach(k=>{const r=R[k],[bid,ms]=k.split('|'),nm='Buku: siap m/s '+ms,d=iso(new Date(r.done));
  if(r.x)ev.push({id:'bxx'+k,t:r.done+2,v:BX_XP,n:'Buku: sambung lagi m/s '+ms,nc:1});dn[d]=(dn[d]||0)+1;if(dn[d]>BX_N)return;
  ev.push({id:'bx'+k,t:r.done,v:BX_PT.sh,n:nm});if(r.n&&r.sc===r.n)ev.push({id:'bxa'+k,t:r.done+1,v:BX_PT.all,n:'Buku: semua betul m/s '+ms})});return ev}

/* ---------- kad jadual di Home tablet (dan ringkasan ibu bapa) ---------- */
function bxWeek(){const R=bxD().r||{},days={};Object.values(R).forEach(r=>{if(r&&r.done)days[iso(new Date(r.done))]=1});const d=new Date(),dw=(d.getDay()+6)%7,mon=new Date(d);mon.setDate(d.getDate()-dw);
  return['Isn','Sel','Rab','Kha','Jum'].map((n,i)=>{const x=new Date(mon);x.setDate(mon.getDate()+i);const k=iso(x),t=k===TODAY;return`<div class="${t?'t':''}">${n}<i>${days[k]?(t?'🔥':'⭐'):x>d?'':'·'}</i></div>`}).join('')}
function bxKid(){if(!bxMe()||!S.ready)return'';const plan=bxPlan(),cb=bxCb();setTimeout(ukSync,0);const uk=ukDue(),ig=typeof ktIg==='function'?ktIg():'',ukB=uk.length?`<button type="button" class="bxbtn g" data-bx="uk">🔁 Ulang kaji: ${uk.length} soalan</button>`:'';
  if(!plan.length)return ig||ukB?`<div class="card bxk" data-ck="bxkid"><div class="bxtt">Misi Buku</div>${ig}${ukB}</div>`:'';const rdy=!cb||bxReady(cb),xs=cb?bxBlks().filter(b=>bxXok(b.id)).pop():null;const b0=bxBook(plan[0].b);let nowI=-1;
  const rows=plan.map((p,i)=>{const pg=bxPg(p.b,p.ms),r=bxR(bxKey(p.b,p.ms)),done=r&&r.done&&!r.ro;if(!done&&nowI<0)nowI=i;const s=bxSc(bxKey(p.b,p.ms));
    const st=done?'done':nowI===i&&rdy?'now':'lock';
    return`<button type="button" class="bxmis ${st}" data-i="${i+1}" data-bx="${cb?'ses|'+esc(cb.id):'go|'+esc(p.b)+'|'+esc(p.ms)}" ${st==='lock'?'aria-disabled="true"':''}>${pg&&pg.img?`<img class="bxth" src="${bxBlob(bxPI(pg).img)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`:'<span class="bxth">📘</span>'}
      <span class="bxmt"><b>${esc(pg?bxTitle(pg):'Muka surat '+p.ms)}</b><span class="bxchip">${cb?'📖 m/s '+esc(p.ms):'⏰ '+(BX_T[i]||'')} · ${done?'✓ '+s.sc+'/'+s.n:st==='now'?'SEKARANG':'🔒'}</span></span><span class="bxic">${bxPgEmo(p.b,pg)}</span></button>`}).join('');
  const nd=plan.filter(p=>bxDone(p)).length;
  return`<div class="card bxk" data-ck="bxkid"><div class="bxhead">${bkCv(b0)?`<img class="bxcov" src="${bxBlob(bkCv(b0))}" alt="" onerror="this.style.visibility='hidden'">`:'<span class="bxcov">📚</span>'}
    <div><div class="bxtt">Misi Buku Hari Ni</div><div class="bxsub">${cb?'Sesi '+cjTm(cb.t)+' · ':''}${nd} / ${plan.length} ${cb?'muka surat ':''}siap</div><div class="bxstars">${plan.map((_,i)=>`<span class="${i<nd?'on':''}">⭐</span>`).join('')}</div></div></div>
    ${ig}<div class="bxpath">${rows}</div>${ukB}<div class="bxweek">${bxWeek()}</div>
    ${xs?`<button type="button" class="bxbtn g" data-bx="more|${esc(xs.id)}">➕ Sambung lagi (+${BX_XP} setiap muka surat)</button>`:''}${cb&&nowI>=0?(rdy?`<button type="button" class="bxbtn" data-bx="ses|${esc(cb.id)}">▶ ${nd?'Sambung':'Mula'} muka surat ${esc(plan[nowI].ms)}</button>`:`<div class="bxall">${bxOpenSt(cb)&&cjMin(cb.t)>cjNowMin()?'🔒 Mula '+cjTm(cb.t):'Sambung esok'}</div>`):nowI>=0?`<button type="button" class="bxbtn" data-bx="go|${esc(plan[nowI].b)}|${esc(plan[nowI].ms)}">▶ Mula misi ${nowI+1}</button>`:`<div class="bxall">🏆 Semua misi hari ni siap!</div>`}</div>`}
function bxParent(){const B=bxBlks();if(B.length)return`<div class="bxpar"><b>Misi Buku Maliq hari ni</b>${B.map(b=>{const q=bxSub(cjToday(),b.id),s=bxSes(b.id),x=bxXs(b.id);return`<span>${cjTm(b.t)} · ${q?q[0]+' / '+q[1]+' muka surat siap · m/s '+esc(s.L.map(p=>p.ms).join(', '))+(x?' · tambahan '+x:''):cjSub(cjToday(),b.id)?'dah dihantar':'belum'}</span>`}).join('')}</div>`;
  const plan=bxPlan();if(!plan.length)return'';return`<div class="bxpar"><b>Misi Buku Maliq hari ni</b>${plan.map((p,i)=>{const r=bxR(bxKey(p.b,p.ms)),s=bxSc(bxKey(p.b,p.ms));
  return`<span>${BX_T[i]||''} · m/s ${esc(p.ms)} · ${r&&r.done&&!r.ro?'✓ '+s.sc+'/'+s.n:r&&r.a?'sedang buat':'belum'}</span>`}).join('')}</div>`}

/* ---------- panel penuh skrin ---------- */
const bxEl=()=>document.getElementById('bxv');
function bxOpen(bid,ms,sid,x){if(!bxMe()){toast('Misi Buku dibuat di tablet Maliq.');return}const pg=bxPg(bid,ms);if(!pg){toast('Halaman sedang dimuat. Cuba sekejap lagi.');return}
  const same=!!sid&&!!bxEl()&&BX.bk===bid;BX.sid=sid||'';BX.x=x?1:0;BX.bk=bid;BX.k=bxKey(bid,ms);const r=bxR(BX.k);BX.i=0;BX.ans='';BX.pick=-1;BX.rev=0;BX.fix=[];BX.fi=0;
  let el=bxEl();if(!el){el=document.createElement('div');el.id='bxv';el.className='blv bxv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.appendChild(el);
    el.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(b&&b.dataset.ktq){ktStart(b.dataset.ktq);return}if(b&&b.dataset.bx&&!b.disabled)bxAct(b.dataset.bx)});
    el.addEventListener('input',e=>{e.stopPropagation();if(e.target.id==='bxin'){BX.ans=e.target.value.slice(0,200);const sb=el.querySelector('[data-bx="show"]');if(sb)sb.disabled=BX.ans.trim().length<2}});
    el.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.target.id==='bxin'){e.preventDefault();bxAct('show')}})}
  if(r&&r.done&&!r.ro){bxGo('done');return}
  if(r&&r.a&&!(r.ro&&!Object.keys(r.a).length)){const qs=bxQs(pg,bid),n=qs.findIndex(q=>!r.a[q.i]);BX.i=n<0?qs.length:n;bxGo(n<0?'fixs':'q');return}
  bxGo(same?'page':'book')}
function bxClose(){ktClose();const el=bxEl();if(el)el.remove();BX.v=null;render(true)}
function bxCur(){const[bid,ms]=BX.k.split('|');return{bid,ms,pg:bxPg(bid,ms)}}
function bxGo(v){BX.v=v;if(v==='fixs'){const{pg}=bxCur(),r=bxR(BX.k)||{};BX.fix=bxQs(pg).filter(q=>((r.a||{})[q.i]||{}).m===0&&!(r.fx||{})[q.i]).map(q=>q.i);BX.fi=0;BX.v=BX.fix.length?'fix':'done';if(BX.v==='done')bxFinish()}bxDraw();const el=bxEl();if(el)el.scrollTop=0;
  if(BX.v==='q'){const i=document.getElementById('bxin');if(i&&!BX.rev)setTimeout(()=>{try{i.focus()}catch(_){}},60)}}
/* zum gambar halaman (andaian foto 3:4) ke kotak q.bx dalam bingkai 4:3; tiada bx = halaman penuh */
function bxZoom(pg,q,lbl){const P=bxPI(pg);if(!P.img)return'';const src=bxBlob(P.img),bx=q&&P.bx(q),num=q?`<span class="bxnum">${esc(q.no)}</span>`:'';
  if(!bx)return`<div class="bxpage"><img src="${src}" alt="Muka surat" onerror="this.parentNode.classList.add('err')">${num}<span class="bxlbl">📖 ${esc(lbl)}</span></div>`;
  const[x,y,w,h]=bx,pad=.03,s=Math.min(2.6,Math.max(1,.75/(w+pad*2))),r=s*(4/3)/P.ar,cx=x+w/2,cy=y+h/2,cl=v=>Math.max(0,Math.min(1,v)),
    px=s>1?cl((cx*s-.5)/(s-1)):0,py=r>1?cl((cy*r-.5)/(r-1)):0,ox=px*(1-s),oy=py*(1-r),
    L=(ox+(x-pad)*s)*100,T=(oy+(y-pad)*r)*100,W=(w+pad*2)*s*100,H=(h+pad*2)*r*100;
  return`<div class="bxzoom" style="background-image:url('${src}');background-size:${s*100}% auto;background-position:${px*100}% ${py*100}%"><span class="bxring" style="left:${L}%;top:${T}%;width:${W}%;height:${H}%"></span>${num}<span class="bxlbl">📖 ${esc(lbl)}</span></div>`}
/* versi digital: gambar soalan DIPOTONG dari buku (q.gi, ms_kemas.py), bukan dilukis semula; tekan = tengok dalam muka surat */
function bxDig(q,nz){return`<div class="bxdig"><span class="bxnum">${esc(q.no)}</span><img src="${bxBlob(q.gi)}" alt="Gambar soalan ${esc(q.no)}" onerror="this.parentNode.classList.add('err')">${nz?'':`<button class="bxdz" data-bx="zm">📖 Tengok dalam buku</button>`}</div>`}
function bxProg(qs,cur){const r=bxR(BX.k)||{},a=r.a||{};return`<span class="bxprog">${qs.map(q=>{const m=(a[q.i]||{}).m;return`<i class="${m===1?'ok':m===0?'no':q.i===cur?'now':''}">${m===1?'✓':m===0?'✗':esc(q.no||'')}</i>`}).join('')}</span>`}
function bxSay(m,t){return`<div class="bxhero">${typeof blHero==='function'?blHero(m):''}<div class="bxbub">${t}</div></div>`}
function bxConf(){return`<div class="bxconf" aria-hidden="true">${Array.from({length:26},(_,k)=>`<i style="left:${(k*37)%100}%;background:${['#ffd23f','#3fe0ff','#ff8a1f','#38d97a','#ff5470'][k%5]};animation-delay:${((k*.13)%2.6).toFixed(2)}s"></i>`).join('')}</div>`}
function bxQt(q){return esc(String(q.q||'').replace(/\((gambar|picture)[^)]*\)/gi,'').trim()||q.ar||'')}
/* gambar halaman penuh + bulatan kuning berdenyut pada nombor m/s tercetak (pg.msb dari OCR Mac mini) */
function bxMsPage(pg,ms){const P=bxPI(pg);if(!P.img)return'';const b=P.msb;
  const ring=b?`<span class="bxmsring" style="left:${(b[0]+b[2]/2)*100}%;top:${(b[1]+b[3]/2)*100}%"></span><span class="bxmstag" style="left:${Math.min(70,(b[0]+b[2]/2)*100+8)}%;top:${Math.max(2,(b[1]+b[3]/2)*100-9)}%">Nombor ni!</span>`:'';
  return`<div class="bxmspage"><img src="${bxBlob(P.img)}" alt="Muka surat ${esc(ms)}" onerror="this.parentNode.classList.add('err')">${ring}</div>`}
function bxDraw(){const el=bxEl();if(!el)return;const{bid,ms,pg}=bxCur();if(!pg){bxClose();return}const qs=bxQs(pg,bid),r=bxR(BX.k)||{},T=bxTitle(pg),v=BX.v,b=bxBook(bid);let h='';
  const top=(extra)=>`<div class="bxtop"><button class="bxx" data-bx="close" aria-label="Tutup">✕</button><span class="bxtl">${bxPgEmo(bid,pg)} ${esc(T)}</span>${extra||''}</div>`;
  const sb=BX.sid?bxBlk(BX.sid):null,pi=(BX.sid?bxSesL(BX.sid):bxPlan()).findIndex(p=>bxKey(p.b,p.ms)===BX.k),mis=BX.x?'➕ Tambahan':sb?`${pi+1} / ${bxSesL(BX.sid).length}`:pi>=0?`Misi ${pi+1}${BX_T[pi]?' · '+BX_T[pi]:''}`:'';
  if(v==='book'){const cv=bkCv(b);h=top(`<span class="bxms">${esc(mis)}</span>`)+`<div class="bxbook">${cv?`<img src="${bxBlob(cv)}" alt="" onerror="this.style.visibility='hidden'">`:'<span class="bxbkemo">📚</span>'}<div class="bxbkt"><small>Ambil buku</small>${esc(b.n||'Buku latihan')}</div></div>`+
    (typeof ktIg==='function'?ktIg():'')+bxSay('point','Pergi ambil buku ni dengan <b>pensel</b>. Dah ada dalam tangan? Tekan butang oren!')+`<button class="bxbtn" data-bx="go|page">✋ Dah ambil buku</button>`}
  else if(v==='page'){h=top(BX.sid?`<span class="bxms">${esc(mis)}</span>`:'')+`<div class="bxmsrow"><div class="bxmsbig"><b>${esc(ms)}</b><small>muka surat</small></div><div class="bxmst">Buka muka surat ${esc(ms)}<small>${pg.msb?'Cari nombor dalam bulatan kuning':'Nombor ada di tepi halaman'}</small></div></div>`+bxMsPage(pg,ms)+
    `<button class="bxbtn" data-bx="go|write">📖 Dah buka</button>`}
  else if(v==='write'){const all=(pg.q||[]),ap=bxApp(pg,bid),nb=all.filter((q,i)=>!ap.has(i)).length;
    h=top(`<span class="bxms">m/s ${esc(ms)}</span>`)+`<div class="bxtt c">Buat soalan ni dalam buku</div><div class="bxqno">${all.map((q,i)=>`<span class="${ap.has(i)?'':'pen'}">${esc(q.no||'•')}</span>`).join('')}</div>`+
      (nb?`<p class="bxsub c">✏️ Kotak berbintik = buat dalam buku sahaja, tiada markah</p>`:'')+bxSay('point',`Tulis semua jawapan dengan pensel. Siap semua? Tekan butang oren!`)+ktBtn()+`<button class="bxbtn" data-bx="written">✏️ Dah siap tulis</button>`+bxPelB(-1)}
  else if(v==='q'){const q=qs[BX.i];if(!q){bxGo('fixs');return}
    h=top(bxProg(qs,q.i))+(q.gi&&!BX.zm?bxDig(q):bxZoom(pg,q,'m/s '+ms)+(q.gi?`<p class="bxsub c"><button class="bxdz" data-bx="zm">🔍 Balik ke gambar soalan</button></p>`:''))+`<p class="bxq">${bxQt(q)}</p>`;
    if(q.t==='obj'||q.t==='w3'){const O=q.t==='obj'?q.o:bxW3(q),pick=BX.pick,ok=pick>=0&&bxOk(O[pick],q.A);
      h+=`<p class="bxsub c">Tekan apa yang kau tulis dalam buku</p><div class="bxopt${O.some(o=>String(o).length>16)?' w2':''}">${O.map((o,i)=>{const good=bxOk(o,q.A),c=pick<0?'':good?'good':i===pick?'pick':'';
        return`<button data-bx="pick|${i}" class="${c}" ${pick>=0?'disabled':''}>${esc(o)}${c==='good'?' ✓':c==='pick'?' ✗':''}</button>`}).join('')}</div>`;
      if(pick>=0)h+=ktVd(ok)+bxSay(ok?'cheer':'think',ok?'Betul! '+esc(q.ex||''):'Jawapan betul: <b>'+esc(q.A)+'</b>. '+esc(q.ex||''))+`<button class="bxbtn" data-bx="next">Seterusnya ▶</button>`}
    else if(q.t==='num'){if(!BX.rev)h+=`<p class="bxsub c">Tekan nombor yang kau tulis dalam buku</p>`+bxKeyPad('bx',BX.ans,q.A);
      else{const ok=bxNumOk(BX.ans,q.A);h+=`<div class="bxcard"><div class="bxbig"><div class="bxemo">${ok?'✅':'❌'}</div><div><div class="bxsub">Kau jawab: ${esc(BX.ans)}</div><div class="bxans">${esc(q.A)}</div></div></div></div>`+
        ktVd(ok)+bxSay(ok?'cheer':'think',ok?'Bagus, kau jawab dengan betul!':'Jawapan betul <b>'+esc(q.A)+'</b>. Kita betulkan nanti.')+`<button class="bxbtn" data-bx="next">Seterusnya ▶</button>`}}
    else if(q.t==='isi'){
      if(!BX.rev)h+=`<div class="bxinp"><input id="bxin" class="txt" value="${esc(BX.ans)}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Taip atau tekan 🎤 pada papan kekunci" maxlength="200"></div><p class="bxsub c">Jawab dulu, baru boleh tengok jawapan</p><button class="bxbtn" data-bx="show" ${String(BX.ans||'').trim().length<2?'disabled':''}>👀 Semak jawapan aku</button>`;
      else{const ok=bxIsiOk(BX.ans,q.A,q.q);h+=`<div class="bxcard"><div class="bxbig"><div class="bxemo">${ok?'✅':'❌'}</div><div><div class="bxsub">Kau jawab: ${esc(BX.ans)}</div><div class="bxans">${esc(q.A)}</div><div class="bxsub">dari kunci buku</div></div></div></div>`+
        ktVd(ok)+bxSay(ok?'cheer':'think',ok?'Betul! '+esc(q.ex||''):'Jawapan kau tak sama dengan kunci buku. Tanda ✗ dalam buku, kita betulkan nanti. '+esc(q.ex||''))+`<button class="bxbtn" data-bx="next">Seterusnya ▶</button>`}}
  }
  if(v==='q'&&qs[BX.i]&&BX.pick<0&&!BX.rev)h+=ktBtn(qs[BX.i].i)+bxPelB(qs[BX.i].i);
  if(v==='fix'){const q=qs.find(x=>x.i===BX.fix[BX.fi]);if(!q){bxFinish();bxGo('done');return}
    h=top(bxProg(qs,-1))+`<div class="bxtt c">Jom betulkan! ${BX.fi+1} / ${BX.fix.length}</div>`+bxZoom(pg,q,'m/s '+ms)+
      (q.gi?bxDig(q,1):'')+`<p class="bxq">${bxQt(q)}</p>`+(q.A?`<div class="bxcard"><div class="bxans">${bxEmo(q.A)?bxEmo(q.A)+' ':''}${esc(q.A)}</div></div>`:'')+
      bxSay('point','Baca soalan kuat-kuat dulu. '+esc(q.ex||'')+' Padam, tulis semula!')+`<button class="bxbtn g" data-bx="fixed">✏️ Dah betulkan</button>`}
  else if(v==='done'&&sb){const s=bxSc(BX.k),[n,t]=bxCnt(BX.sid),L=bxSesL(BX.sid),nx=L.find(p=>!bxDone(p)),E=bxEvents().filter(e=>['bx','bxa','bxx'].some(z=>e.id===z+BX.k)).reduce((a,e)=>a+e.v,0),more=!nx&&bxXok(BX.sid),lf=bxMinLeft(sb),xn=bxXs(BX.sid);
    h=(nx?'':bxConf())+top()+`<div class="bxcard bxscore"><div class="bxsub">${BX.x?'Muka surat tambahan siap!':nx?'Muka surat '+esc(ms)+' siap!':'Semua '+t+' muka surat siap!'}</div><div class="bxn">${BX.x?'➕ '+xn:n+' / '+t}</div><div class="bxsub">${[s.n?`Betul ${s.sc} / ${s.n}`:'',E?'⭐ +'+E:''].filter(Boolean).join(' · ')}</div><div class="bxres">${L.map(p=>`<div class="${bxDone(p)?'k':''}">${esc(p.ms)}${bxDone(p)?' ✓':''}</div>`).join('')}</div></div>`+
      (nx&&!bxOpenSt(sb)?bxSay('talk','Sesi ni dah dihantar. Bakinya sambung nanti.')+`<button class="bxbtn" data-bx="close">🗺 Balik ke jadual</button>`
      :nx?bxSay('cheer',lf?`Tinggal ${lf} minit. Jom muka surat <b>${esc(nx.ms)}</b>!`:'Bagus!')+`<button class="bxbtn" data-bx="nextpg">Muka surat ${esc(nx.ms)} ▶</button>`
      :more?bxSay('cheer',`Kau siap awal! Nak sambung lagi? <b>+${BX_XP} mata</b> setiap muka surat.`)+`<button class="bxbtn g" data-bx="more">➕ Sambung lagi</button><button class="bxbtn" data-bx="close">🏁 Cukup, balik ke jadual</button>`
      :bxSay('cheer','JOB WELL DONE! Dah dihantar pada Mama / Papa.')+(ukDue().length?`<button class="bxbtn g" data-bx="uk">🔁 Ulang kaji ${ukDue().length} soalan</button>`:'')+(typeof pzReady==='function'&&pzReady()&&!pzToday()?`<button class="bxbtn g" data-bx="pz">💪 Pop Quiz Jadi Kuat</button>`:'')+`<button class="bxbtn" data-bx="close">🗺 Balik ke jadual</button>`)}
  else if(v==='done'){const s=bxSc(BX.k),all=s.n&&s.sc===s.n,plan=bxPlan(),ni=plan.findIndex(p=>!bxDone(p));
    h=bxConf()+top()+`<div class="bxcard bxscore"><div class="bxsub">Misi siap!</div><div class="bxn">${s.sc} / ${s.n}</div><div class="bxres">${qs.map(q=>{const m=((r.a||{})[q.i]||{}).m;return`<div class="${m===1?'k':'s'}">${esc(q.no||'')} ${m===1?'✓':'✗'}</div>`}).join('')}</div>
      <div class="bxjar"><span>🏆</span><div><b>⭐ Hero Points masuk!</b><div class="bxsub">Siap sehelai +${BX_PT.sh}${all?' · Semua betul +'+BX_PT.all:''}</div></div></div></div>`+
      bxSay('cheer','JOB WELL DONE!'+(ni>=0?` Misi seterusnya pukul ${BX_T[ni]||''} ${bxPgEmo(plan[ni].b,bxPg(plan[ni].b,plan[ni].ms))}`:' Semua misi hari ni siap!'))+(ktOut('tp').concat(ktOut('ej')).length?ktBar():'')+`<button class="bxbtn" data-bx="close">🗺 Balik ke jadual</button>`}
  el.innerHTML=`<div class="bxwrap">${h}</div>`}
function bxNextI(qs){const a=(bxR(BX.k)||{}).a||{},q=qs.find(q=>!a[q.i]);return q?qs.indexOf(q):qs.length}
function bxMark(i,m,u){const W=bxW(),r=W.r[BX.k]=W.r[BX.k]||{t:Date.now(),a:{}};r.a=r.a||{};r.a[i]={u:String(u||'').slice(0,120),m};bxSave()}
function bxFinish(){const W=bxW(),r=W.r[BX.k]=W.r[BX.k]||{t:Date.now(),a:{}};const ro=r.ro&&r.done;if(r.done&&!ro)return;delete r.ro;if(BX.x&&BX.sid&&!ro)r.x=cjToday()+'|'+BX.sid;const a=Object.values(r.a||{});r.sc=a.filter(x=>x.m===1).length;r.n=a.length;if(ro)r.d2=Date.now();else r.done=Date.now();/* 12 Dis 2026 (Mira, Laporan teliti): jawapan yang SALAH disimpan (u), yang betul dibuang */Object.values(r.a||{}).forEach(x=>{if(x.m!==0)delete x.u});bxSave();
  if(BX.sid&&!BX.x){const b=bxBlk(BX.sid),q=b&&bxSub(cjToday(),BX.sid);if(q&&bxOpenSt(b)){if(q[0]>=q[1])cjFin(cjToday(),b.id,b.n,b.p);else if(cjSt(cjToday(),b.id)===''&&!bxMinLeft(b))setTimeout(bxTime,1500)}}}
function bxAct(s){const[a,x]=s.split('|'),{pg,bid}=bxCur(),qs=bxQs(pg,bid),q=qs[BX.i];
  if(a==='close'){bxClose();return}
  if(a==='kt'){ktOpen(x);return}
  if(a==='nextpg'){bxStart(BX.sid);return}
  if(a==='more'){bxMore(BX.sid);return}
  if(a==='go'&&/^(page|write)$/.test(x)){bxGo(x);return}
  if(a==='written'){BX.i=bxNextI(qs);bxGo(BX.i>=qs.length?'fixs':'q');return}
  if(a==='show'&&q&&!BX.rev){const i=document.getElementById('bxin');if(i)BX.ans=i.value.slice(0,200);if(BX.ans.trim().length<2)return;BX.rev=1;bxMark(q.i,bxIsiOk(BX.ans,q.A,q.q)?1:0,BX.ans);bxDraw();return}
  if(a==='key'&&q&&!BX.rev){if(x==='ok'){if(!BX.ans)return;BX.rev=1;bxMark(q.i,bxNumOk(BX.ans,q.A)?1:0,BX.ans)}else BX.ans=bxKeyAdd(BX.ans,x,q.A);bxDraw();return}
  if(a==='pick'&&q&&BX.pick<0){const O=q.t==='obj'?q.o:bxW3(q);BX.pick=+x;bxMark(q.i,bxOk(O[+x],q.A)?1:0,O[+x]);bxDraw();return}
  if(a==='pel'){bxPel(+x);bxDraw();return}
  if(a==='ig'){if(typeof ktIgPick==='function')ktIgPick(+x);return}
  if(a==='uk'){bxClose();ukOpen();return}
  if(a==='pz'){bxClose();pzOpen();return}
  if(a==='zm'){BX.zm=BX.zm?0:1;bxDraw();return}
  if(a==='mark'&&q){bxMark(q.i,+x,BX.ans);BX.i=bxNextI(qs);BX.ans='';BX.pick=-1;BX.rev=0;bxGo(BX.i>=qs.length?'fixs':'q');return}
  if(a==='next'){BX.zm=0;BX.i=bxNextI(qs);BX.ans='';BX.pick=-1;BX.rev=0;bxGo(BX.i>=qs.length?'fixs':'q');return}
  if(a==='fixed'){const W=bxW(),r=W.r[BX.k];if(r){r.fx=r.fx||{};r.fx[BX.fix[BX.fi]]=Date.now();bxSave()}BX.fi++;if(BX.fi>=BX.fix.length){bxFinish();bxGo('done')}else bxDraw();return}}
function bxClick(b,d){if(d.bx==null)return false;const[a,x,y]=d.bx.split('|');
  if(a==='uk'){ukOpen();return true}if(a==='ig'){if(typeof ktIgPick==='function')ktIgPick(+x);return true}
  if(a==='ses'||a==='more'){if(b.getAttribute('aria-disabled')==='true'){const z=bxBlk(x);toast(z&&!bxReady(z)?'🔒 Belum masa Misi Buku.':'🔒 Siapkan muka surat sebelum ni dulu!');return true}if(a==='more')bxMore(x);else bxStart(x);return true}
  if(a==='go'){if(b.getAttribute('aria-disabled')==='true'){toast('🔒 Siapkan misi sebelum ni dulu!');return true}bxOpen(x,y);return true}
  return true}

/* ---------- Ulang kaji soalan salah (11 Dis 2026, Mira pelan F) ----------
 * Tablet salin soalan yang salah ke p-maliq-bkx.wq (dengan jawapan kunci, ukSync). Mac mini cuti_push.py uk_run buat SATU soalan serupa
 * (nombor / perkataan lain; API sekali setiap soalan) ke well/bk-maliq-uk {v:{id:{q,t,o,A,ex}}} ({err:1} = gagal, tak keluar).
 * Keluar UK_D hari selepas salah, maksimum UK_N sehari di kad Misi Buku. Salah lagi = keluar semula UK_D hari kemudian, sampai UK_TRY kali cuba.
 * Jawapan p-maliq-bkx.uk[id]={t,d,m,n}. Mata (Mira 11 Dis): +UK_P setiap set = habis semua ulang kaji hari tu, sekali sehari, terus masuk (nc, luar had A+); p-maliq-bkx.us[tarikh]=masa. */
const UK_N=5,UK_D=3,UK_TRY=3,UK_P=5,UK={L:[],V:{},W:{},i:0,ans:'',pick:-1,rev:0,ok:0};
const ukV=()=>((WL()['bk-maliq-uk']||{}).v)||{};
function ukSync(){if(!bxMe()||!S.ready)return;const D=bxD(),R=D.r||{},have=new Set((D.wq||[]).map(w=>w&&w.id)),add=[];
  Object.keys(R).forEach(k=>{const r=R[k];if(!r||!r.done||r.ro)return;const[bid,ms]=k.split('|'),pg=bxPg(bid,ms);if(!pg)return;
    bxQs(pg,bid).forEach(q=>{const a=(r.a||{})[q.i],id=k+'|'+q.i;if(a&&a.m===0&&!have.has(id))add.push({id,t:r.d2||r.done,q:ktClean(q.q).slice(0,500),ty:q.t,o:q.t==='obj'?q.o:q.t==='w3'?bxW3(q):null,A:String(q.A||'').slice(0,200),sj:pg.sj||bxBook(bid).sj||'',tt:bxTopic(pg.t)})})});
  if(!add.length)return;const W=bxW();W.wq=(W.wq||[]).concat(add).slice(-150);bxSave()}
function ukDue(){const D=bxD(),V=ukV(),U=D.uk||{},td=cjToday(),dn=Object.values(U).filter(u=>u&&u.d===td).length,due=t=>iso(new Date(t+UK_D*864e5))<=td;
  return(D.wq||[]).filter(w=>{if(!w)return false;const v=V[w.id],u=U[w.id];if(!v||v.err||!v.q)return false;return!u?due(w.t):u.m===0&&(u.n||0)<UK_TRY&&u.d!==td&&due(u.t)}).slice(0,Math.max(0,UK_N-dn))}
const ukEl=()=>document.getElementById('ukv');
function ukOpen(){if(!bxMe()){toast('Ulang kaji dibuat di tablet Maliq.');return}const dl=ukDue(),V=ukV();UK.L=dl.map(w=>w.id);UK.V={};UK.W={};UK.pt=0;dl.forEach(w=>{const v=V[w.id];UK.V[w.id]=v.t==='num'&&!bxNum(v.A)?Object.assign({},v,{t:'isi'}):v;UK.W[w.id]=w});if(!UK.L.length){toast('Tiada ulang kaji hari ni.');return render(true)}Object.assign(UK,{i:0,ans:'',pick:-1,rev:0,ok:0});
  let el=ukEl();if(!el){el=document.createElement('div');el.id='ukv';el.className='blv bxv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.appendChild(el);
    el.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(b&&b.dataset.uk&&!b.disabled)ukAct(b.dataset.uk)});
    el.addEventListener('input',e=>{e.stopPropagation();if(e.target.id==='ukin'){UK.ans=e.target.value.slice(0,200);const sb=el.querySelector('[data-uk="show"]');if(sb)sb.disabled=!UK.ans.trim()}});
    el.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.target.id==='ukin'){e.preventDefault();ukAct('show')}})}
  ukDraw()}
function ukClose(){const el=ukEl();if(el)el.remove();render(true)}
function ukDraw(){const el=ukEl();if(!el)return;const id=UK.L[UK.i],v=id&&UK.V[id],w=id&&UK.W[id],n=UK.L.length;
  let h=`<div class="bxtop"><button class="bxx" data-uk="close" aria-label="Tutup">✕</button><span class="bxtl">🔁 Ulang kaji</span><span class="bxms">${Math.min(UK.i+1,n)} / ${n}</span></div>`;
  if(!v){const all=UK.ok===n;h=(all?bxConf():'')+h+`<div class="bxcard bxscore"><div class="bxsub">Ulang kaji siap!</div><div class="bxn">${UK.ok} / ${n}</div><div class="bxsub">betul</div>${UK.pt?`<div class="bxjar"><span>🏆</span><div><b>⭐ +${UK_P} Hero Points masuk!</b><div class="bxsub">Ulang kaji hari ni siap</div></div></div>`:''}</div>`+
    bxSay('cheer',all?'Hebat! Soalan yang kau salah hari tu, sekarang kau dah boleh jawab!':'Bagus sebab cuba! Yang salah akan keluar lagi '+UK_D+' hari lagi.')+`<button class="bxbtn" data-uk="close">🗺 Balik ke jadual</button>`}
  else{h+=(w?`<p class="bxsub c">${esc(KT_SJ[w.sj]||'')}${w.tt?' · '+esc(w.tt):''}</p>`:'')+(UK.i?'':bxSay('talk','Ingat soalan yang kau salah hari tu? Ni soalan yang <b>hampir sama</b>. Jawab terus dalam tablet, tak perlu buku.'))+`<p class="bxq">${esc(v.q)}</p>`;
    if(v.t==='obj'){const P=UK.pick,ok=P>=0&&bxOk(v.o[P],v.A);h+=`<div class="bxopt">${v.o.map((o,i)=>{const g=bxOk(o,v.A),c=P<0?'':g?'good':i===P?'pick':'';return`<button data-uk="pick|${i}" class="${c}" ${P>=0?'disabled':''}>${esc(o)}${c==='good'?' ✓':c==='pick'?' ✗':''}</button>`}).join('')}</div>`;if(P>=0)h+=ukRes(v,ok)}
    else if(v.t==='num'){if(!UK.rev)h+=bxKeyPad('uk',UK.ans,v.A);else{const ok=bxNumOk(UK.ans,v.A);h+=`<div class="bxcard"><div class="bxbig"><div class="bxemo">${ok?'✅':'❌'}</div><div><div class="bxsub">Kau jawab: ${esc(UK.ans)}</div><div class="bxans">${esc(v.A)}</div></div></div></div>`+ukRes(v,ok)}}
    else{if(!UK.rev)h+=`<div class="bxinp"><input id="ukin" class="txt" value="${esc(UK.ans)}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Taip atau tekan 🎤 pada papan kekunci" maxlength="200"></div><button class="bxbtn" data-uk="show" ${UK.ans.trim()?'':'disabled'}>👀 Semak jawapan aku</button>`;
      else{const ok=bxIsiOk(UK.ans,v.A,v.q);h+=`<div class="bxcard"><div class="bxbig"><div class="bxemo">${ok?'✅':'❌'}</div><div><div class="bxsub">Kau jawab: ${esc(UK.ans)}</div><div class="bxans">${esc(v.A)}</div></div></div></div>`+ukRes(v,ok)}}}
  el.innerHTML=`<div class="bxwrap">${h}</div>`;const i=document.getElementById('ukin');if(i)setTimeout(()=>{try{i.focus()}catch(_){}},60)}
function ukRes(v,ok){return ktVd(ok)+bxSay(ok?'cheer':'think',(ok?'Betul! ':'Jawapan betul: <b>'+esc(v.A)+'</b>. ')+esc(v.ex||''))+`<button class="bxbtn" data-uk="next">${UK.i+1<UK.L.length?'Seterusnya ▶':'Siap ▶'}</button>`}
function ukMark(ok,ans){const id=UK.L[UK.i],W=bxW();W.uk=W.uk||{};const u=W.uk[id]||{};W.uk[id]={t:Date.now(),d:cjToday(),m:ok?1:0,n:(u.n||0)+1};if(!ok)W.uk[id].u=String(ans||'').slice(0,120);if(ok)UK.ok++;bxSave()}
function ukAct(s){const[a,x]=s.split('|'),v=UK.V[UK.L[UK.i]];
  if(a==='close'){ukClose();return}
  if(a==='next'){UK.i++;UK.ans='';UK.pick=-1;UK.rev=0;if(UK.i>=UK.L.length){const td=cjToday(),W=bxW();W.us=W.us||{};if(!W.us[td]&&!ukDue().length){W.us[td]=Date.now();UK.pt=1;bxSave()}}ukDraw();const el=ukEl();if(el)el.scrollTop=0;return}
  if(!v||UK.rev)return;
  if(a==='pick'){UK.pick=+x;UK.rev=1;ukMark(bxOk(v.o[+x],v.A),v.o[+x]);ukDraw();return}
  if(a==='key'){if(x==='ok'){if(!UK.ans)return;UK.rev=1;ukMark(bxNumOk(UK.ans,v.A),UK.ans)}else UK.ans=bxKeyAdd(UK.ans,x,v.A);ukDraw();return}
  if(a==='show'){const i=document.getElementById('ukin');if(i)UK.ans=i.value.slice(0,200);if(!UK.ans.trim())return;UK.rev=1;ukMark(bxIsiOk(UK.ans,v.A,v.q),UK.ans);ukDraw();return}}
/* ---------- Laporan teliti (12 Dis 2026, Mira "nak detail teliti apa yang dia lemah"), 0 token ----------
 * Setiap topik (unit) dalam tempoh: {n,s,sj,ok,tot,own,book,bad:[soalan salah penuh]}. own = jawapan betul yang Maliq tanda SENDIRI (soalan ayat sebelum BX_OWN). */
const BX_OWN=new Date('2026-12-11T09:42:00+08:00').getTime();
function bxReport(t0,t1){const D=bxD(),C={},G={};
  Object.entries(D.r||{}).forEach(([k,r])=>{if(!r||!r.done||r.done<t0||r.done>=t1)return;const[bid,ms]=k.split('|'),u=bxUnitOf(C,bid,ms),gk=u.sj+'|'+u.n,g=G[gk]=G[gk]||{k:gk,n:u.n,s:u.s,sj:u.sj,ok:0,tot:0,own:0,book:0,bad:[],pg:{}};
    const pg=bxPg(bid,ms),Q={};bxQs(pg,bid).forEach(q=>Q[q.i]=q);const A=Object.entries(r.a||{});g.pg[bid+'|'+ms]=1;if(!A.length)g.book++;
    A.forEach(([i,a])=>{if(!a)return;g.tot++;const q=Q[i]||((pg&&pg.q)||[])[i]||{};
      if(a.m===1){g.ok++;if(q.t==='isi'&&r.done<BX_OWN)g.own++}
      else{const id=k+'|'+i;g.bad.push({id,bid,ms,no:q.no||'',q:q.q||'',o:q.t==='obj'?q.o:null,A:q.A||q.a||'',ex:q.ex||'',u:a.u||'',t:r.done,fx:!!(r.fx||{})[i],uk:(D.uk||{})[id]||null,img:pg?bxPI(pg).img:''})}})});
  return Object.values(G).sort((a,b)=>b.bad.length-a.bad.length||(a.tot?a.ok/a.tot:2)-(b.tot?b.ok/b.tot:2))}

/* ---------- topik lemah (laporan Kids › Maliq; cuti_push.py weak_topics MESTI sama, push Ahad 9 malam) ---------- */
function bxTopic(t){t=String(t||'');const u=t.match(/Unit\s*\d+\s+([A-Za-z][^-–()]*)/);if(u)return u[1].trim().slice(0,40);
  const P=t.split(/\s[-–]\s/).map(x=>x.replace(/\([^)]*\)?/g,'').trim()).filter(x=>x&&!/^unit/i.test(x));return(P.length?P[P.length-1]:t.trim()).slice(0,40)||'Latihan'}
/* unit sebenar setiap muka surat (12 Dis 2026): tajuk tanpa nama unit ikut unit muka surat sebelumnya; Praktis Formatif = kumpulan sendiri.
   Dikunci ikut NAMA unit (nombor unit kadang-kadang silap baca). cuti_push.py pg_units MESTI sama. */
function bxUnits(bid){const P=bxBook(bid).pg||{},o={},nm={};let cur=null;
  Object.keys(P).sort((a,b)=>a-b).forEach(ms=>{const pg=bxPg(bid,ms),t=String(pg&&pg.t||''),sj=(pg&&pg.sj)||bxBook(bid).sj||'';let m;
    if(m=t.match(/Praktis\s+(?:Formatif|Sumatif)\s*\d*/i))cur={n:m[0].trim(),s:'ulangan '+((t.match(/\(([^)]*Unit[^)]*)\)/)||[])[1]||'unit sebelum ni'),sj};
    else if(m=t.match(/(?:Unit|Tema)\s*\d+\s*:?\s*([A-Za-z][^-–:()\/]*)/)){const n=m[1].trim().slice(0,60),k=n.toLowerCase();cur=nm[k]=nm[k]||{n,s:'',sj}}
    o[ms]=cur||{n:bxTopic(t),s:'',sj}});return o}
function bxUnitOf(C,bid,ms){const U=C[bid]=C[bid]||bxUnits(bid);return U[ms]||{n:'Latihan',s:'',sj:bxBook(bid).sj||''}}
function bxWeak(t0,t1){t1=t1||Infinity;const D=bxD(),n={},C={},add=(bid,ms,c)=>{const u=bxUnitOf(C,bid,ms),k=u.sj+'\u0001'+u.n;n[k]=(n[k]||0)+c};
  Object.entries(D.r||{}).forEach(([k,r])=>{if(!r||(r.done||0)<t0||r.done>=t1)return;const[bid,ms]=k.split('|'),bad=Object.values(r.a||{}).filter(a=>a&&a.m===0).length;if(bad)add(bid,ms,bad)});
  Object.entries(D.uk||{}).forEach(([i,u])=>{if(u&&u.m===0&&(u.t||0)>=t0&&u.t<t1){const[bid,ms]=i.split('|');add(bid,ms,1)}});
  return Object.entries(n).filter(([,c])=>c>=2).map(([k,c])=>{const[sj,tt]=k.split('\u0001');return{sj,tt,c}}).sort((a,b)=>b.c-a.c)}
