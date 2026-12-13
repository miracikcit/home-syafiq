/* Bill + pecahan (3 Dis 2026, keputusan Mira, lakaran "Bill dan pecahan"). SATU senarai = tab BILL (sama dengan Planner Mira).
   Setiap bill: jumlah (lajur B, boleh lain ikut bulan), dibayar dari akaun siapa (lajur D), dan pecahan ikut orang.
   lists/pecah {b:{nama bill:{p:[{w:'s'|'m'|'f', n label / nama keluarga, a}], r baki kepada 's'|'m' (lalai = pembayar), u 'maliq'|'musa'}},
                m:{ym:{nama bill:{...}}} pecahan bulan tu sahaja}.
   Keluarga (w 'f', contoh Mak Ayah, Adik) bayar sendiri: TAK dikira dalam jumlah kami. Baki selepas semua pecahan pergi kepada `r`.
   Kuning = bahagian Syafiq dalam bill yang Mira bayar dari akaun dia. Transfer = kuning − bahagian Mira dalam bill yang Syafiq bayar.
   `lists/fin-mo` {o:{ym:{'b:'+nama:jumlah}}} jumlah bulan tu sahaja. Senarai Komitmen lama (c-*, k-*, split) tak dipakai lagi (simpan sebagai sejarah).
   4 Dis 2026 (Mira): flag dalam pecah.b[nama]: v:1 = jumlah berubah setiap bulan (anggaran = jumlah bulan lepas, pil OREN sampai jumlah sebenar diisi
   atau ditick), ev:3 + st:'YYYY-MM' = bil setiap 3 bulan dari bulan st (IWK). Caj tambahan sekali bayar dalam lists/fin-caj {items:[{id,n,a,u,ym,dd,md,pd,pb,src,from,note,at}]}:
   md 's' Syafiq (lalai) | 'y' kuning | 'm' Mira | 'h' Mira bayar dulu = hutang Syafiq, masuk bill Syafiq bulan berikutnya (pil merah jambu). Mac mini (caj_read.py)
   tulis caj dari notis Telegram sendiri. Transfer lebih TAK dibawa: masuk Rekod › Belanja extra (nota tf-syafiq.ex[ym]); kurang masih dibawa. */
const MO=()=>S.lists['fin-mo']||{};
function moDoc(){return S.lists['fin-mo']||(S.lists['fin-mo']={title:'Jumlah ikut bulan',section:'sys',o:{},p:{}})}
const PCD=()=>S.lists.pecah||{};
function pecDoc(){return S.lists.pecah||(S.lists.pecah={title:'Pecahan bill',section:'sys',b:{},m:{}})}
const cymNow=()=>TODAY.slice(0,7);
const pnrm=s=>String(s||'').trim().toLowerCase();
const billByName=n=>{const B=BILLS();return(B&&(B.items||[]).find(b=>pnrm(b.n)===pnrm(n)))||null};
const moOv=(ym,k)=>{const v=((MO().o||{})[ym]||{})[k];return v==null?null:+v};
const ymOld=()=>YM()<cymNow();
const KIDU={maliq:'Maliq',musa:'Musa'};
const ymAdd=(ym,n)=>{let[y,m]=ym.split('-').map(Number);m+=n;while(m>12){m-=12;y++}while(m<1){m+=12;y--}return y+'-'+pad(m)};
const ymDiff=(a,b)=>{const[y1,m1]=a.split('-').map(Number),[y2,m2]=b.split('-').map(Number);return(y2-y1)*12+m2-m1};
const ymLab=ym=>{const p=ymP(ym);return MN[p[1]-1]+(p[0]!==now.getFullYear()?' '+p[0]:'')};
const PB=n=>(PCD().b||{})[n]||{};
/* jumlah sebenar terakhir sebelum bulan ym (anggaran untuk bill yang berubah setiap bulan) */
function lastAct(k,ym,base){const o=MO().o||{},ks=Object.keys(o).filter(m=>m<ym&&o[m][k]!=null).sort();return ks.length?+o[ks[ks.length-1]][k]:base}
const CAJ=()=>S.lists['fin-caj']||{};
function cajDoc(){return S.lists['fin-caj']||(S.lists['fin-caj']={title:'Caj tambahan',section:'sys',items:[]})}
const cajById=id=>(CAJ().items||[]).find(c=>c.id===id);
const CAJM={s:['Syafiq','ps'],y:['Kuning: Mira bayarkan','ylw'],h:['Mira bayar dulu','hut'],m:['Mira','pm']},CAJN={s:'y',y:'h',h:'m',m:'s'};
function cajRows(w,ym){const o=[];(CAJ().items||[]).forEach(c=>{const md=c.md||'s',a=c.a==null?null:+c.a,X={ps:[],fam:[],famT:0,pay:md==='s'?'s':'m',r:md==='m'?'m':'s',s:0,m:0,own:a||0,over:0};
    const b={src:'x',c,n:c.n,T:a,a,base:a,due:c.dd?+c.dd.slice(8,10):null,u:c.u||'',X,pay:X.pay,cls:CAJM[md][1],one:1};
    if(c.ym===ym){const r=Object.assign({},b,{k:'x:'+c.id,paid:!!c.pd});
      if(w==='b')o.push(Object.assign(r,{w:X.pay}));else if(w==='s'&&(md==='s'||md==='y'))o.push(Object.assign(r,{w:'s',ylw:md==='y'}));else if(w==='m'&&md==='m')o.push(Object.assign(r,{w:'m'}))}
    if(md==='h'&&w==='s'&&ymAdd(c.ym,1)===ym)o.push(Object.assign({},b,{k:'h:'+c.id,src:'h',paid:!!c.pb,hut:1,w:'s'}))});
  return o}
function pecOf(n,ym){const F=fhOf(ym);if(F&&F.p)return F.p[n]||null;const D=PCD(),mm=((D.m||{})[ym]||{})[n];return mm||((D.b||{})[n])||null}
/* pecahan satu bill untuk jumlah T: bahagian Syafiq / Mira, keluarga, baki */
function bSplit(it,ym,T){const P=pecOf(it.n,ym)||{},ps=(P.p||[]).filter(x=>x&&(+x.a||0)>0),pay=it.w,r=P.r||pay,sh={s:0,m:0};
  ps.forEach(x=>{if(x.w==='s'||x.w==='m')sh[x.w]+=+x.a});const fam=ps.filter(x=>x.w==='f'),famT=r2(sum(fam.map(x=>x.a))),used=sum(ps.map(x=>x.a)),rest=r2((+T||0)-used);
  if(rest>0)sh[r]+=rest;
  if(rest<0&&T!=null){let cut=-rest;[r,r==='s'?'m':'s'].forEach(w=>{const d=Math.min(sh[w],cut);sh[w]-=d;cut-=d})}   /* 13 Dis 2026: bil lebih kecil dari pecahan = tolak dari pemegang baki dulu, jadi Syafiq + Mira tetap sama dengan bil */
  return{pay,r,u:P.u||'',ps,fam,famT,s:r2(sh.s),m:r2(sh.m),rest,over:rest<0?r2(-rest):0,own:Math.max(0,r2((+T||0)-famT))}}
/* baris Bayaran: w 's'/'m' = bahagian orang tu sahaja; 'b' = bill penuh (a = jumlah yang kami bayar, tanpa bahagian keluarga) */
function payRows(w,ym){ym=ym||cymNow();const o=[];
  billsAt(ym).forEach(([it,i,lk])=>{const k='b:'+it.n,ov=moOv(ym,k),F=PB(it.n),vb=!!F.v;
    if(F.ev&&F.st&&ov==null){const df=ymDiff(F.st,ym);if(df<0||df%F.ev)return}
    const est=vb&&ov==null&&!lk,T=ov!=null?ov:est?lastAct(k,ym,it.a):it.a,X=bSplit(it,ym,T);
    const r={k,src:'b',n:it.n,T,base:it.a,ov:ov!=null&&!vb,act:vb&&ov!=null,vb,est,ev:F.ev||0,due:it.due,pay:it.w,X,u:X.u,paid:!!(it.paid&&it.paid[ym]),i,lk,hint:it.hint};
    if(w==='b'){r.a=T==null?null:X.own;r.w=it.w;o.push(r);return}
    const mine=X[w]>0||(T==null&&X.r===w&&!X.ps.length);if(!mine)return;r.a=T==null?null:X[w];r.est=est&&X.r===w;r.w=w;r.ylw=w==='s'&&it.w==='m';r.rv=w==='m'&&it.w==='s';o.push(r)});
  return o.concat(cajRows(w,ym)).sort((a,b)=>(a.hut||0)-(b.hut||0)||(a.due||99)-(b.due||99))}
const payTotW=(w,ym)=>r2(sum(payRows(w,ym).map(r=>r.a)));
/* transfer: bahagian Syafiq yang Mira bayarkan (kuning) dan bahagian Mira yang Syafiq bayarkan (ditolak) */
const ylwRows=ym=>payRows('s',ym).filter(r=>(r.ylw||r.hut)&&r.a);
const revRows=ym=>payRows('m',ym).filter(r=>r.rv&&r.a);
const kidBills=id=>payRows('b').filter(r=>r.u===id).map(r=>({n:r.n,a:+r.a||0,w:r.pay}));
const nC=v=>(+v%1?n2(v):String(+v));
const famLine=X=>X.fam.map(x=>esc(x.n||'Keluarga')+' '+nC(x.a)).join(' + ');

/* jalur pecahan kecil bawah nama bill */
function pBar(r){const X=r.X,T=+r.T||0;if(!T||(!X.ps.length&&X.r===X.pay))return'';const seg=[];
  if(X.s)seg.push([X.s,X.pay==='m'?'#F2C94C':'var(--cs)','Syafiq']);if(X.m)seg.push([X.m,'var(--cm)','Mira']);X.fam.forEach(f=>seg.push([+f.a,'#CFC6BC',f.n||'Keluarga']));
  return`<span class="pbar" role="img" aria-label="${esc(seg.map(s=>s[2]+' '+n2(s[0])).join(', '))}">${seg.map(s=>`<i style="width:${Math.max(3,s[0]/T*100)}%;background:${s[1]}"></i>`).join('')}</span>`}
const pDot=r=>{const X=r.X;return X.pay==='m'&&X.r==='s'?'ylw':pc(X.pay)};

function payCard(w){const ym=YM(),R=payRows(w,ym),B=w==='b',fz=!!fhOf(ym);
  return ekW('pay',()=>{const ed=S.edit;
    const row=r=>{const X=r.X,sub=[],mn=MN[S.month];let col=r.est?'est':r.cls||(B?pDot(r):r.ylw?'ylw':pc(w));
      if(r.due)sub.push('Due '+r.due+' hb');
      if(r.src==='h')sub.push('Mira bayar dulu '+ymLab(r.c.ym));else if(r.one)sub.push('caj sekali'+(B||r.ylw?' · '+CAJM[r.c.md||'s'][0]:'')+(r.c.md==='h'?' · Syafiq bayar balik '+ymLab(ymAdd(r.c.ym,1)):''));
      if(r.est)sub.push('anggaran ikut bulan lepas, tekan untuk isi jumlah '+(r.a!==r.T&&!B?'bil penuh':'sebenar'));if(r.ev)sub.push('setiap '+r.ev+' bulan');
      if(r.one){}else if(B){sub.push('akaun '+PN[X.pay]);if(X.ps.length){const pp=[];if(X.s)pp.push('Syafiq '+nC(X.s));if(X.m)pp.push('Mira '+nC(X.m));if(pp.length)sub.push(pp.join(' · '))}else if(X.r!==X.pay)sub.push('duit '+PN[X.r]);
        if(X.famT)sub.push(famLine(X)+' bayar sendiri · bil penuh '+rm(r.T))}
      else{if(r.ylw)sub.push('Mira bayarkan');if(r.rv)sub.push('Syafiq bayarkan');if(r.T!=null&&r.a!==r.T)sub.push('daripada '+rm(r.T))}
      if(r.u)sub.push('untuk '+KIDU[r.u]);if(r.hint&&B&&!X.ps.length&&!/^untuk (maliq|musa)$/i.test(r.hint))sub.push(esc(r.hint));if(r.ov)sub.push('jumlah '+mn+' sahaja');if(X.over)sub.push('⚠ pecahan lebih '+rm(X.over));
      let ctl='';
      if(ed&&r.c&&(r.src==='x'||r.src==='h'))ctl=`<button class="who ${r.cls}" data-cajm="${r.c.id}" aria-label="Tukar siapa bayar ${esc(r.n)}: ${CAJM[r.c.md||'s'][0]}"></button><button class="del" data-cajdel="${r.c.id}" aria-label="Buang ${esc(r.n)}">×</button>`;
      else if(ed&&!r.lk&&!r.one)ctl=`<button class="who ${pDot(r)}" data-pcyc="${esc(r.n)}" aria-label="Tukar warna ${esc(r.n)}: biru Syafiq, purple Mira, kuning duit Syafiq Mira bayarkan"></button><button class="mini" data-pec="${esc(r.n)}">Pecahan</button>`;
      if(ed&&r.ov)ctl+=`<button class="mini" data-moreset="${esc(r.k)}" aria-label="Guna jumlah biasa semula">↺</button>`;
      const pe=S.pe&&S.pe.k===r.k?S.pe:null,own=!B&&!r.one&&(X.ps.length||X.pay!==w||X.r!==X.pay),shown=pe?pe.v:r.a;
      const ab=own&&!r.vb?`<button class="amt ${col}" data-pec="${esc(r.n)}" aria-label="Bahagian ${PN[w]} ${esc(r.n)}, tekan untuk tengok pecahan">${shown==null?'—':rm(shown)}</button>`:`<button class="amt ${col} ${shown==null?'none':''}" data-pamt="${esc(r.k)}"${own?` aria-label="Bahagian ${PN[w]} ${esc(r.n)}, tekan untuk isi jumlah bil penuh"`:''}>${shown==null?'isi':rm(shown)}</button>`;
      return`<div class="row ${r.paid?'paid':''} ${ed?'ped':''} ${r.hut?'hutr':''}"><input type="checkbox" data-chk="p|${esc(r.k)}" ${r.paid?'checked':''} aria-label="${esc(r.n)} dah bayar"><span class="nm">${esc(r.n)}<small>${sub.filter(Boolean).join(' · ')}</small>${B?pBar(r):''}</span>${ctl}${ab}</div>`+
       (pe?`<div class="pech" role="group" aria-label="Jumlah baru untuk bulan mana"><span>${pe.v==null?'Kosongkan':rm(pe.v)} untuk:</span><button class="mini on" data-pe="1">${mn} sahaja</button><button class="mini on" data-pe="2">${mn} dan seterusnya</button><button class="mini" data-pe="0">Batal</button></div>`:'')+
       (S.pec&&S.pec.n===r.n?pecEd(r):'')};
    const N=R.filter(r=>!r.hut),H=R.filter(r=>r.hut),tot=r2(sum(R.map(r=>r.a))),fam=B?r2(sum(R.map(r=>r.X.famT))):0,ne=R.filter(r=>r.est).length,oh=!!S.open.hutg;
    let h=`<div class="card" data-ck="fpay"><div class="head"><h2>${B?'Bill':'Bahagian '+PN[w]} · ${MN[S.month]} ${S.fy}</h2>${ekPen('pay')}</div>`+(ne?`<p class="note estn">${ne} bill oren = anggaran ikut bulan lepas. Tekan jumlah untuk isi jumlah sebenar bila bil keluar.</p>`:'')+(N.length?N.map(row).join(''):`<p class="note">Belum ada bill. Tekan ✎ Edit untuk tambah.</p>`);
    if(H.length)h+=`<div class="hutg"><button class="row trow" data-open="hutg" aria-expanded="${oh}"><span class="nm"><b>Hutang kepada Mira</b><small>${H.length} caj Mira bayar dulu bulan lepas · tekan untuk ${oh?'sorok':'tengok'} senarai</small></span><span class="amt hut">${rm(sum(H.map(r=>r.a)))}</span><span class="cd">${oh?'−':'+'}</span></button>${oh?H.map(row).join(''):''}</div>`;
    if(B&&fam)h+=`<p class="note" style="margin-top:6px">Kita bayar ${rm(tot)}. Bahagian keluarga ${rm(fam)} (bayar sendiri) tak dikira.</p>`;
    if(fz)h+=`<p class="note">🔒 ${MN[S.month]} dah lepas: senarai, akaun dan pecahan dikunci. Tick dan jumlah bulan tu masih boleh diubah.</p>`;
    if(ed){if(!fz)h+=`<p class="hand" style="margin:10px 0 2px">Tambah bill</p><div class="add padd"><input class="txt" id="pay-new" placeholder="Nama bill / bayaran baru" maxlength="60" autocomplete="off"><select class="txt" id="pay-new-w" aria-label="Duit siapa"><option value="${S.fp==='m'?'m':'s'}">${PN[S.fp==='m'?'m':'s']} bayar</option><option value="${S.fp==='m'?'s':'m'}">${PN[S.fp==='m'?'s':'m']} bayar</option><option value="y">Kuning: duit Syafiq, Mira bayarkan</option><option value="h">Mira bayar dulu (hutang Syafiq, caj sekali sahaja)</option></select><select class="txt" id="pay-new-t" aria-label="Jenis"><option value="b">Bill setiap bulan</option><option value="x">Caj sekali, ${MN[S.month]} sahaja</option></select><select class="txt" id="pay-new-u" aria-label="Untuk siapa"><option value="">Untuk rumah / kami</option><option value="maliq">Untuk Maliq</option><option value="musa">Untuk Musa</option></select><button class="btn" data-padd="1">Tambah</button></div>`;
      h+=`<p class="note" style="margin-top:6px">Bulat warna: biru = Syafiq, purple = Mira, kuning = duit Syafiq tapi Mira bayarkan (masuk transfer), merah jambu = Mira bayar dulu (hutang Syafiq, masuk bill dia bulan depan), oren = anggaran. Pecahan = bill yang dikongsi; bahagian keluarga yang bayar sendiri tak dikira. Untuk buang bill, padam barisnya dalam tab BILL.</p>`}
    return h+`</div>`})}

/* editor pecahan satu bill (bawah barisnya) */
function pecEd(r){const P=S.pec,d=P.d,mn=MN[S.month],T=+r.T||0,used=r2(sum(d.p.map(x=>+x.a||0))),rest=r2(T-used),fz=!!fhOf(YM());
  const tg=(k,v,l)=>`<button class="mini ${d[k]===v?'on':''}" data-px="${k}|${v}" aria-pressed="${d[k]===v}">${l}</button>`;
  return`<div class="pecx"><p class="hand">Pecahan ${esc(r.n)} · ${rm(T)}${r.ov?' ('+mn+')':''}</p>`+
   `<div class="pxl"><span>Dibayar dari akaun</span>${tg('pay','s','Syafiq')}${tg('pay','m','Mira')}</div>`+
   `<div class="pxl"><span>Untuk</span>${tg('u','','Rumah / kami')}${tg('u','maliq','Maliq')}${tg('u','musa','Musa')}</div>`+
   `<div class="pxl"><span>Jumlah bil</span>${tg('v','','Tetap')}${tg('v','1','Berubah setiap bulan (anggaran oren)')}</div>`+
   `<div class="pxl"><span>Kekerapan</span>${tg('ev','','Setiap bulan')}${tg('ev','2','2 bulan')}${tg('ev','3','3 bulan')}${tg('ev','6','6 bulan')}${tg('ev','12','Setahun')}</div>`+
   (d.ev?`<div class="pxl"><span>Bil terakhir keluar bulan</span><input class="txt" type="month" id="px-st" value="${esc(d.st||cymNow())}" style="max-width:180px"></div>`:'')+
   d.p.map((x,j)=>`<div class="pxr"><select class="txt" id="px-w-${j}" aria-label="Pecahan ${j+1}: siapa"><option value="s" ${x.w==='s'?'selected':''}>Syafiq</option><option value="m" ${x.w==='m'?'selected':''}>Mira</option><option value="f" ${x.w==='f'?'selected':''}>Keluarga (bayar sendiri)</option></select><input class="txt" id="px-n-${j}" value="${esc(x.n||'')}" placeholder="${x.w==='f'?'Nama, contoh Mak Ayah':'Label (pilihan)'}" maxlength="30" autocomplete="off"><input class="amtin" id="px-a-${j}" inputmode="decimal" value="${x.a==null?'':x.a}" placeholder="RM" aria-label="Pecahan ${j+1}: jumlah"><button class="del" data-px="del|${j}" aria-label="Buang pecahan ${j+1}">×</button></div>`).join('')+
   `<button class="lk" data-px="add|1">+ Tambah pecahan</button>`+
   `<div class="pxl"><span>${rest>=0?'Baki '+rm(rest)+' pergi kepada':'⚠ Pecahan lebih '+rm(-rest)+' dari jumlah bill'}</span>${rest>=0?tg('r','s','Syafiq')+tg('r','m','Mira'):''}</div>`+
   (d.pay==='m'&&d.r==='s'?`<p class="note">Kuning: baki ni duit Syafiq, Mira bayarkan. Masuk kiraan transfer.</p>`:'')+
   `<p class="note">Akaun pembayar, jenis jumlah dan kekerapan ikut semua bulan. Pecahan ikut pilihan di bawah.</p>`+
   `<div class="acts">${fz?`<span class="note">🔒 ${mn} dah lepas, pecahan dikunci.</span>`:`<button class="btn" data-px="save|1">${mn} sahaja</button><button class="btn" data-px="save|2">${mn} dan seterusnya</button>`}<button class="btn ghost" data-px="x|0">${fz?'Tutup':'Batal'}</button></div></div>`}
function pxRead(){const P=S.pec;if(!P)return;const st=document.getElementById('px-st');if(st&&st.value)P.d.st=st.value;P.d.p.forEach((x,j)=>{const g=id=>document.getElementById(id);if(!g('px-a-'+j))return;x.w=g('px-w-'+j).value;x.n=g('px-n-'+j).value.trim();const v=numIn(g('px-a-'+j).value);x.a=Number.isNaN(v)?null:v})}
function pxOpen(n){const it=billByName(n);if(!it)return;const P=pecOf(it.n,YM())||{};const F=PB(it.n);S.pec={n:it.n,d:{pay:it.w,r:P.r||it.w,u:P.u||'',v:F.v?'1':'',ev:F.ev?String(F.ev):'',st:F.st||'',p:JSON.parse(JSON.stringify(P.p||[]))}};S.pe=null}
function pxSave(mode){pxRead();const P=S.pec,ym=YM(),it=billByName(P.n);if(!it){S.pec=null;return}const d=JSON.parse(JSON.stringify(P.d)),cur=cymNow();if(fhOf(ym)){S.pec=null;toast('Bulan dah lepas, pecahan dikunci.');return false}
  const ps=d.p.filter(x=>(+x.a||0)>0).map(x=>{const o={w:x.w,a:r2(x.a)};if(x.n)o.n=x.n;return o});
  if(ps.some(x=>x.w==='f'&&!x.n)){toast('Isi nama untuk pecahan keluarga.');return false}
  {const rw=rowOf('b:'+P.n),T=rw&&rw.T!=null&&(!d.v||rw.act)?+rw.T:!d.v&&it.a!=null&&it.a!==''?+it.a:null,used=r2(sum(ps.map(x=>x.a)));if(T!=null&&used>T+0.004){toast('Jumlah pecahan RM '+n2(used)+' lebih dari bill RM '+n2(T)+'.');return false}}   /* 3 Dis 2026 */
  if(d.pay!==it.w&&(!SB.ready||SB.busy)){toast('Tak dapat tukar akaun pembayar sekarang, jadi tiada apa disimpan. Cuba lagi sekejap.');return false}
  const done=()=>{   /* 13 Dis 2026: akaun pembayar (Sheet) ditulis DULU; pecahan disimpan hanya bila Sheet berjaya */
  const v={p:ps};if(d.r!==d.pay)v.r=d.r;if(d.u)v.u=d.u;const empty=!ps.length&&!v.r&&!v.u,D=pecDoc();D.b=D.b||{};D.m=D.m||{};
  if(mode===1||ym<cur)(D.m[ym]=D.m[ym]||{})[P.n]=v;
  else{const old=D.b[P.n]||{p:[]};if(ym>cur){let[y,m]=cur.split('-').map(Number);for(let g=0;g<36;g++){const mm=y+'-'+pad(m);if(mm>=ym)break;if(!(D.m[mm]||{})[P.n])(D.m[mm]=D.m[mm]||{})[P.n]=old;m++;if(m>12){m=1;y++}}}
    Object.keys(D.m).forEach(mm=>{if(mm>=ym&&D.m[mm])delete D.m[mm][P.n]});const of=D.b[P.n]||{};D.b[P.n]=Object.assign(v,{v:of.v,ev:of.ev,st:of.st})}
  const o0=PB(P.n),gl=(d.v?1:0)!==(o0.v?1:0)||(+d.ev||0)!==(+o0.ev||0)||(d.ev&&(d.st||cur)!==(o0.st||cur));   /* jenis + kekerapan = milik bil, bukan bulan: disentuh hanya bila diubah */
  const fb=D.b[P.n]||(D.b[P.n]={p:[]});if(gl){if(d.v)fb.v=1;else delete fb.v;if(d.ev){fb.ev=+d.ev;fb.st=d.st||cur}else{delete fb.ev;delete fb.st}}
  ['v','ev','st'].forEach(x=>{if(fb[x]==null)delete fb[x]});if(!(fb.p||[]).length&&!fb.r&&!fb.u&&!fb.v&&!fb.ev)delete D.b[P.n];void empty;
  Object.keys(D.m).forEach(mm=>{if(!Object.keys(D.m[mm]).length)delete D.m[mm]});save('lists','pecah');
  if(S.pec===P)S.pec=null;toast(mode===1||ym<cur?'Pecahan disimpan untuk '+MN[+ym.slice(5)-1]+' sahaja.':'Pecahan disimpan dari '+MN[+ym.slice(5)-1]+' ke depan.')};
  if(d.pay!==it.w)bWrite(it,()=>sUpd('D'+it.row,[[d.pay==='s'?'Syafiq':'Mira']])).then(ok=>{if(!ok)return;const n=billByName(P.n);if(n)n.w=d.pay;done();render(true)});else done();
  return true}
/* bulat warna: biru (Syafiq bayar, duit Syafiq) → purple (Mira) → kuning (Mira bayar, duit Syafiq) → biru */
function pcCycle(n){const it=billByName(n);if(!it)return;if(!SB.ready||SB.busy)return toast(SB.busy?'Sedang simpan ke Sheet. Tunggu sekejap.':'Tak dapat sambung ke Sheet sekarang.');const ym=YM(),r=PB(it.n).r||it.w;
  let np,nr;if(it.w==='s'&&r==='s'){np='m';nr='m'}else if(it.w==='m'&&r==='m'){np='m';nr='s'}else{np='s';nr='s'}
  const done=()=>{const D=pecDoc();D.b=D.b||{};const b=D.b[it.n]||{p:[]};if(nr!==np)b.r=nr;else delete b.r;if(!(b.p||[]).length&&!b.r&&!b.u&&!b.v&&!b.ev)delete D.b[it.n];else D.b[it.n]=b;
  const mm=(D.m||{})[ym];if(mm&&mm[it.n]){if(nr!==np)mm[it.n].r=nr;else delete mm[it.n].r}save('lists','pecah')};
  if(np!==it.w)bWrite(it,()=>sUpd('D'+it.row,[[np==='s'?'Syafiq':'Mira']])).then(ok=>{if(!ok)return;const x=billByName(n);if(x)x.w=np;done();render(true)});else done()}

function payApply(key,v,mode){const ym=YM(),r=payRows('b',ym).find(x=>x.k===key);if(!r)return;const D=moDoc(),o=D.o=D.o||{},cur=cymNow();
  if(mode===1||ym<cur){o[ym]=o[ym]||{};if(v==null||v===r.base){delete o[ym][key];if(v==null&&r.base!=null)o[ym][key]=0}else o[ym][key]=v}
  else{if(r.base!=null){let[y,m]=cur.split('-').map(Number);for(let g=0;g<36;g++){const mm=y+'-'+pad(m);if(mm>=ym)break;if(!o[mm]||o[mm][key]==null)(o[mm]=o[mm]||{})[key]=r.base;m++;if(m>12){m=1;y++}}}
    Object.keys(o).forEach(mm=>{if(mm>=ym&&o[mm])delete o[mm][key]});const it=BILLS().items[r.i];if(SB.ready)it.a=v;bWrite(it,()=>sUpd('B'+it.row,[[v==null?'':v]]))}
  Object.keys(o).forEach(mm=>{if(!Object.keys(o[mm]).length)delete o[mm]});save('lists','fin-mo')}
const rowOf=key=>{const ym=YM();return payRows('b',ym).find(x=>x.k===key)||payRows('s',ym).find(x=>x.k===key)};
/* bill berubah setiap bulan: jumlah sebenar bulan tu disimpan dan jadi anggaran bulan depan (lajur B Sheet ikut jumlah terkini) */
function payVar(r,v){const ym=YM(),D=moDoc(),o=D.o=D.o||{};(o[ym]=o[ym]||{})[r.k]=v;save('lists','fin-mo');
  if(v!=null&&r.X&&r.X.ps.length){const used=r2(sum(r.X.ps.map(x=>x.a)));if(used>v+0.004)setTimeout(()=>toast('Pecahan RM '+n2(used)+' lebih dari bil RM '+n2(v)+'. Ubah pecahan '+r.n+'.'),1600)}   /* 3 Dis 2026 */
  if(ym===cymNow()&&v!==r.base){   /* bulan depan: simpan dalam bulan tu sahaja, lajur B kekal */const it=BILLS().items[r.i];if(SB.ready)it.a=v;bWrite(it,()=>sUpd('B'+it.row,[[v==null?'':v]]))}}
function startPay(btn){const key=btn.dataset.pamt,ym=YM(),r=rowOf(key);if(!r)return;
  const inp=document.createElement('input');inp.className='amtin';inp.type='text';inp.inputMode='decimal';inp.id='amt-edit';inp.setAttribute('aria-label','Jumlah '+(r.vb?'bil penuh ':'')+r.n+' '+MN[S.month]);inp.value=r.T==null?'':r.T;
  btn.replaceWith(inp);inp.focus();inp.select();let live=true;
  const done=ok=>{if(!live)return;live=false;
    if(ok){const v=numIn(inp.value);if(Number.isNaN(v))toast('Masukkan nombor sahaja.');
      else if(r.one){const c=cajById(r.c.id);if(c&&v!==c.a){c.a=v;save('lists','fin-caj')}}
      else if(r.vb){if(v!==r.T||r.est){payVar(r,v);toast('Jumlah sebenar '+MN[S.month]+' disimpan.')}}
      else if(v!==r.T){if(ym<cymNow()){payApply(key,v,1);toast('Disimpan untuk '+MN[S.month]+' sahaja.')}else S.pe={k:key,v}}}
    render(true)};
  inp.onblur=()=>done(true);inp.onkeydown=e=>{if(e.key==='Enter')done(true);if(e.key==='Escape')done(false)}}

/* Transfer Syafiq ke Mira (3 Dis 2026): perlu = kuning − bahagian Mira yang Syafiq bayarkan. Syafiq isi berapa dia transfer;
   baki = transfer − perlu (− kurang bulan lepas), merah bila negatif. lists/tf-syafiq {m:{ym:transfer}, n:{ym:perlu dirakam}, cf0} */
function tfCard(w){const ym=YM();let Y=ylwRows(ym);const M=tfModel(ym),V=revRows(ym),mn=MFULL[S.month],cur=ym===TODAY.slice(0,7),need=r2(M.tot+M.cf),bal=M.t==null?null:r2(M.t-need),exA=bal==null?0:r2(Math.min(bal,Math.max(0,M.t)));   /* lebih = tak melebihi jumlah yang betul-betul ditransfer */
  if(!Y.length&&!V.length&&M.t==null&&!M.cf)return w==='s'?`<div class="card tfc" data-ck="tfc"><div class="head"><h2>Transfer ke Mira</h2><span class="tag ylw">${mn}</span></div><p class="note">Belum ada bill kuning. Dalam senarai Bill tekan ✎ Edit, kemudian tekan bulat warna sampai jadi kuning (duit Syafiq, Mira bayarkan).</p></div>`:'';
  const ob=!!S.open.tfb;void cur;
  let h=`<div class="card tfc" data-ck="tfc"><div class="head"><h2>${w==='s'?'Transfer ke Mira':'Syafiq transfer'}</h2><span class="tag ylw">${mn}</span></div>`+
   finTop(['Perlu transfer',rm(need),(Y.length+V.length)+' item'+(M.cf?' · kurang bulan lepas '+n2(M.cf):''),'ylw'],
     [w==='s'?'Aku dah transfer':'Syafiq dah transfer','','','',`<input class="amtin" id="tf-in" data-tfin="1" inputmode="decimal" placeholder="isi RM" value="${M.t==null?'':M.t}" aria-label="Jumlah transfer ke akaun Mira bulan ${mn}">`])+
   (M.t==null?`<div class="acts" style="justify-content:flex-start;margin-top:-4px"><button class="mini" data-tfq="1000">Isi RM 1,000</button></div>`:'')+
   `<div class="tfbal ${bal==null?'':bal<0?'neg':'ok'}"><span>Baki</span><b>${bal==null?'—':(bal<0?'−':'+')+rm(Math.abs(bal))}</b><small>${bal==null?'Isi jumlah transfer untuk kira':bal<0?'Kurang transfer '+rm(-bal)+', dibawa ke bulan depan':exA>0?'Lebih '+rm(exA)+' masuk Belanja extra':bal>0?'Tiada transfer perlu bulan ni':'Cukup-cukup ✓'}</small>${exA>0?'<button class="lk" data-xgo="1">Belanja extra ›</button>':''}</div>`+
   `<button class="lk" data-open="tfb" aria-expanded="${ob}">${ob?'Sorok kiraan':'Tengok kiraan'}</button>`;
  const YH=Y.filter(r=>r.hut);Y=Y.filter(r=>!r.hut);
  if(ob)h+=`<p class="hand" style="margin:8px 0 2px">Bahagian Syafiq, Mira bayarkan</p>`+(Y.length?Y.map(r=>`<div class="row"><span class="nm">${esc(r.n)}<small>${r.paid?'Mira dah bayar':'belum bayar'}${r.X.ps.length?' · daripada '+rm(r.T):''}</small></span><span class="amt ylw">${rm(r.a)}</span></div>`).join(''):'<p class="note">Tiada.</p>')+
    (YH.length?`<p class="hand" style="margin:8px 0 2px">Hutang: Mira bayar dulu bulan lepas</p>`+YH.map(r=>`<div class="row"><span class="nm">${esc(r.n)}<small>${ymLab(r.c.ym)}${r.u?' · untuk '+KIDU[r.u]:''}</small></span><span class="amt hut">${rm(r.a)}</span></div>`).join(''):'')+
    (V.length?`<p class="hand" style="margin:8px 0 2px">Tolak: bahagian Mira, Syafiq bayarkan</p>`+V.map(r=>`<div class="row"><span class="nm">${esc(r.n)}<small>daripada ${rm(r.T)}</small></span><span class="amt pm">−${rm(r.a)}</span></div>`).join(''):'')+
    (M.cf?`<div class="row"><span class="nm">Kurang transfer bulan lepas<small><button class="lk" data-tfcf="1">Abaikan baki lama</button></small></span><span class="amt">+${rm(M.cf)}</span></div>`:'')+
    `<div class="row"><span class="nm"><b>Perlu transfer</b></span><b class="amt ylw">${rm(need)}</b></div>`;
  h+=`<button class="lk" data-xgo="t">Rekod transfer ›</button>`;
  return h+`</div>`}

/* Bersama › Ringkasan: antara Syafiq & Mira + untuk anak, dikira dari pecahan bill */
function vTanggung(){if(!S.ready)return wait();const ym=TODAY.slice(0,7),Y=ylwRows(ym),V=revRows(ym),y=r2(sum(Y.map(r=>r.a))),v=r2(sum(V.map(r=>r.a))),R=payRows('b',ym),fam=R.filter(r=>r.X.famT);
  let h=`<div class="card"><div class="head"><h2>Antara Syafiq &amp; Mira</h2><span class="tag ylw">${MN[now.getMonth()]}</span></div>
   <div class="row"><span class="nm">Mira bayarkan untuk Syafiq<small>${Y.length} bill kuning</small></span><span class="amt ylw">${rm(y)}</span></div>
   <div class="row"><span class="nm">Syafiq bayarkan untuk Mira<small>${V.length} bill</small></span><span class="amt pm">${rm(v)}</span></div>
   <button class="row trow" data-fgo="s|bulanan"><span class="nm"><b>Syafiq perlu transfer</b><small>tengok baki transfer</small></span><b class="amt ylw">${rm(y-v)}</b><span class="cd">›</span></button></div>`;
  ['maliq','musa'].forEach(id=>{const K=R.filter(r=>r.u===id);if(!K.length)return;h+=`<div class="card"><div class="head"><h2>Untuk ${KIDU[id]}</h2><span class="tot">${rm(sum(K.map(r=>r.a)))} sebulan</span></div>`+K.map(r=>`<div class="row"><span class="nm">${esc(r.n)}<small>akaun ${PN[r.pay]}</small></span><span class="amt ${pDot(r)}">${rm(r.a)}</span></div>`).join('')+`</div>`});
  if(fam.length)h+=`<div class="card"><div class="head"><h2>Keluarga bayar sendiri</h2><span class="tot">${rm(sum(fam.map(r=>r.X.famT)))}</span></div>`+fam.map(r=>`<div class="row"><span class="nm">${esc(r.n)}<small>${famLine(r.X)}</small></span><span class="amt">${rm(r.X.famT)}</span></div>`).join('')+`<p class="note">Tak dikira dalam jumlah Syafiq &amp; Mira.</p></div>`;
  return h}

function payClick(b,d){const R=()=>(render(true),true);
  if(d.pamt){startPay(b);return true}
  if(d.cajm){const c=cajById(d.cajm);if(c){c.md=CAJN[c.md||'s'];save('lists','fin-caj');toast(CAJM[c.md][0]+(c.md==='h'?': masuk bill Syafiq '+ymLab(ymAdd(c.ym,1))+' bawah Hutang.':'.'))}return R()}
  if(d.cajdel){const D=cajDoc(),c=cajById(d.cajdel);if(c&&S.cajx!==c.id){S.cajx=c.id;toast('Tekan × sekali lagi untuk buang '+c.n+'.');return true}D.items=(D.items||[]).filter(x=>x.id!==d.cajdel);S.cajx=null;save('lists','fin-caj');return R()}
  if(d.xgo){S.main='finance';S.ft='rekod';S.rk=d.xgo==='t'?'transfer':'extra';window.scrollTo(0,0);return R()}
  if(d.pec){if(S.pec&&S.pec.n===d.pec)S.pec=null;else pxOpen(d.pec);return R()}
  if(d.pcyc){pcCycle(d.pcyc);return R()}
  if(d.px){const[a,v]=d.px.split('|'),P=S.pec;if(!P)return R();
    if(a==='save'){pxSave(+v);return R()}if(a==='x'){S.pec=null;return R()}
    pxRead();if(a==='add')P.d.p.push({w:P.d.pay==='s'?'m':'s',a:null});else if(a==='del')P.d.p.splice(+v,1);else P.d[a]=v;return R()}
  if(d.padd){const n=val('pay-new');if(!n)return true;const wv=document.getElementById('pay-new-w').value,u=document.getElementById('pay-new-u').value,ty=document.getElementById('pay-new-t').value,pay=wv==='y'||wv==='h'?'m':wv;
    if(ty==='x'||wv==='h'){const D=cajDoc();D.items=D.items||[];D.items.push({id:newId(),n,a:null,u,ym:YM(),md:wv,src:'app',at:Date.now()});save('lists','fin-caj');toast('Caj sekali ditambah. Tekan "isi" untuk jumlah.');return R()}
    if(billByName(n)){toast('Nama bill tu dah ada.');return true}if(!SB.ready){toast('Tak dapat sambung ke Sheet sekarang.');return true}
    if(wv==='y'||u){const D=pecDoc();D.b=D.b||{};const v={p:[]};if(wv==='y')v.r='s';if(u)v.u=u;D.b[n]=v;save('lists','pecah')}
    bWrite(null,cur=>sUpd('A'+cur.nextRow+':E'+cur.nextRow,[[n,'','',pay==='s'?'Syafiq':'Mira',u?'untuk '+KIDU[u]:'']]));toast('Tekan "isi" untuk masukkan jumlah.');return R()}
  if(d.pe){const p=S.pe;S.pe=null;if(p&&d.pe!=='0'){payApply(p.k,p.v,+d.pe);toast(d.pe==='1'?'Disimpan untuk '+MN[S.month]+' sahaja.':'Disimpan dari '+MN[S.month]+' ke depan.')}return R()}
  if(d.moreset){const o=(moDoc().o||{})[YM()];if(o){delete o[d.moreset];save('lists','fin-mo')}return R()}
  if(d.tfq){const D=S.lists['tf-syafiq']=S.lists['tf-syafiq']||{title:'Transfer Mira bayar',section:'sys',m:{}};D.m=D.m||{};D.m[YM()]=+d.tfq;save('lists','tf-syafiq');return R()}
  return false}

/* tick dah bayar: bill (lajur bulan dalam tab BILL; bill anggaran ditick = jumlah tu disahkan), caj sekali (pd) dan hutang dibayar balik (pb) */
function payTick(key,on){const ym=YM(),r=rowOf(key);if(!r)return;
  if(r.src==='x'||r.src==='h'){const c=cajById(r.c.id);if(!c)return;if(r.src==='x'){if(on)c.pd=TODAY;else delete c.pd}else{if(on)c.pb=TODAY;else delete c.pb}save('lists','fin-caj');return}
  if(SB.busy){toast('Sedang simpan ke Sheet. Tunggu sekejap.');return render(true)}
  const it=BILLS().items[r.i];if(!it){toast('Bill ni dah tiada dalam tab BILL, jadi tick tak boleh diubah.');return render(true)}if(SB.ready){it.paid=it.paid||{};if(on)it.paid[ym]=true;else delete it.paid[ym]}
  if(on&&r.est&&r.T!=null){const D=moDoc();D.o=D.o||{};(D.o[ym]=D.o[ym]||{})[key]=r.T;save('lists','fin-mo')}
  bWrite(it,cur=>setPaid(cur,it.row,on,ym))}

/* sejarah transfer: kurang dibawa ke bulan depan, lebih masuk Belanja extra (tak dibawa) */
function tfHist(end){const D=TFD(),n=D.n||{},m=D.m||{},f=D.cf0||'',cur=cymNow();end=end||cur;
  const ks=[...new Set(Object.keys(n).concat(Object.keys(m),[cur]))].filter(k=>k>=f&&k<=end).sort();let carry=0;const rows=[];
  ks.forEach(k=>{const need=tfNeed(k),t=m[k]!=null?+m[k]:null,cin=carry;
    if(k===cur&&t==null){rows.push({ym:k,need,t,cin,bal:null,ex:0});return}
    const bal=r2((t||0)-need-cin);let ex=0;if(bal<0)carry=-bal;else{ex=r2(Math.min(bal,Math.max(0,t||0)));carry=0}rows.push({ym:k,need,t,cin,bal,ex})});
  return{rows,carry:r2(carry)}}
function tfCarry(ym){return tfHist(ymAdd(ym,-1)).carry}
function vTfRek(){if(!S.ready)return wait();const R=tfHist().rows.slice().reverse(),y=String(now.getFullYear()),Ry=R.filter(r=>r.ym.startsWith(y));
  return finTop(['Transfer '+y,rm(sum(Ry.map(r=>r.t))),Ry.length+' bulan','ylw'],['Perlu '+y,rm(sum(Ry.map(r=>r.need))),'kuning + hutang − bahagian Mira'])+
   `<div class="card"><div class="head"><h2>Rekod transfer Syafiq</h2></div>`+(R.length?R.map(r=>`<div class="row"><span class="nm">${ymLab(r.ym)} ${ymP(r.ym)[0]}<small>perlu ${rm(r.need)}${r.cin?' + kurang bulan lepas '+n2(r.cin):''} · transfer ${r.t==null?'belum':rm(r.t)}</small></span><span class="amt ${r.bal==null?'':r.bal<0?'neg':'ok'}">${r.bal==null?'—':(r.bal<0?'−':'+')+rm(Math.abs(r.bal))}</span>${r.ex?'<span class="cd now">extra</span>':''}</div>`).join(''):'<p class="note">Belum ada rekod.</p>')+
   `<p class="note" style="margin-top:6px">Kurang dibawa ke bulan depan. Lebih masuk Belanja extra.</p></div>`}
function vExtra(){if(!S.ready)return wait();const D=TFD(),ex=D.ex||{},R=tfHist().rows.filter(r=>r.ex>0).reverse(),y=String(now.getFullYear());
  return finTop(['Belanja extra '+y,rm(sum(R.filter(r=>r.ym.startsWith(y)).map(r=>r.ex))),'lebihan transfer Syafiq','ok'],['Bulan',String(R.length),'ada lebihan'])+
   `<div class="card"><div class="head"><h2>Belanja extra</h2></div>`+(R.length?R.map(r=>{const k='ex'+r.ym,op=!!S.open[k],nt=ex[r.ym]||'';
     return`<button class="row trow" data-open="${k}" aria-expanded="${op}"><span class="nm">${ymLab(r.ym)} ${ymP(r.ym)[0]}<small>${nt?esc(nt.slice(0,70)):'Tekan untuk tulis guna untuk apa'}</small></span><span class="amt ok">${rm(r.ex)}</span><span class="cd">${op?'−':'+'}</span></button>`+
      (op?`<div class="sub"><label class="fl full">Guna untuk apa<textarea class="txt" id="exn-${r.ym}" data-exn="${r.ym}" rows="3" maxlength="600" placeholder="Contoh: barang dapur, hadiah birthday Musa">${esc(nt)}</textarea></label><p class="note">Disimpan bila keluar dari kotak.</p></div>`:'')}).join(''):'<p class="note">Belum ada lebihan transfer. Bila Syafiq transfer lebih dari perlu, jumlah lebih masuk sini.</p>')+`</div>`}
/* hutang Syafiq kepada Mira (caj Mira bayar dulu yang belum dibayar balik) */
function hutCard(w){const L=(CAJ().items||[]).filter(c=>c.md==='h'&&!c.pb);if(!L.length)return'';const op=!!S.open.huts;
  return`<div class="card hutc" data-ck="hutc"><div class="head"><h2>${w==='s'?'Hutang kepada Mira':'Syafiq hutang aku'}</h2><span class="amt hut">${rm(sum(L.map(c=>c.a)))}</span></div>
   <button class="row trow" data-open="huts" aria-expanded="${op}"><span class="nm">${L.length} caj Mira bayar dulu<small>masuk bill Syafiq bulan berikutnya, bawah Hutang · tekan untuk ${op?'sorok':'tengok'} senarai</small></span><span class="cd">${op?'−':'+'}</span></button>`+
   (op?L.map(c=>`<div class="row hutr"><span class="nm">${esc(c.n)}<small>Mira bayar ${ymLab(c.ym)} · bayar balik ${ymLab(ymAdd(c.ym,1))}${c.u?' · untuk '+KIDU[c.u]:''}${c.src==='Telegram'?' · dari Telegram':''}</small></span><span class="amt hut">${c.a==null?'—':rm(c.a)}</span></div>`).join(''):'')+`</div>`}
function payNote(t){const D=S.lists['tf-syafiq']=S.lists['tf-syafiq']||{title:'Transfer Mira bayar',section:'sys',m:{}};D.ex=D.ex||{};const v=t.value.trim();if(v)D.ex[t.dataset.exn]=v;else delete D.ex[t.dataset.exn];save('lists','tf-syafiq');toast('Nota disimpan.')}
