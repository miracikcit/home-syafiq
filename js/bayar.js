/* Bill + pecahan (3 Dis 2026, keputusan Mira, lakaran "Bill dan pecahan"). SATU senarai = tab BILL (sama dengan Planner Mira).
   Setiap bill: jumlah (lajur B, boleh lain ikut bulan), dibayar dari akaun siapa (lajur D), dan pecahan ikut orang.
   lists/pecah {b:{nama bill:{p:[{w:'s'|'m'|'f', n label / nama keluarga, a}], r baki kepada 's'|'m' (lalai = pembayar), u 'maliq'|'musa'}},
                m:{ym:{nama bill:{...}}} pecahan bulan tu sahaja}.
   Keluarga (w 'f', contoh Mak Ayah, Adik) bayar sendiri: TAK dikira dalam jumlah kami. Baki selepas semua pecahan pergi kepada `r`.
   Kuning = bahagian Syafiq dalam bill yang Mira bayar dari akaun dia. Transfer = kuning − bahagian Mira dalam bill yang Syafiq bayar.
   `lists/fin-mo` {o:{ym:{'b:'+nama:jumlah}}} jumlah bulan tu sahaja. Senarai Komitmen lama (c-*, k-*, split) tak dipakai lagi (simpan sebagai sejarah). */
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
function pecOf(n,ym){const F=fhOf(ym);if(F&&F.p)return F.p[n]||null;const D=PCD(),mm=((D.m||{})[ym]||{})[n];return mm||((D.b||{})[n])||null}
/* pecahan satu bill untuk jumlah T: bahagian Syafiq / Mira, keluarga, baki */
function bSplit(it,ym,T){const P=pecOf(it.n,ym)||{},ps=(P.p||[]).filter(x=>x&&(+x.a||0)>0),pay=it.w,r=P.r||pay,sh={s:0,m:0};
  ps.forEach(x=>{if(x.w==='s'||x.w==='m')sh[x.w]+=+x.a});const fam=ps.filter(x=>x.w==='f'),famT=r2(sum(fam.map(x=>x.a))),used=sum(ps.map(x=>x.a)),rest=r2((+T||0)-used);
  if(rest>0)sh[r]+=rest;return{pay,r,u:P.u||'',ps,fam,famT,s:r2(sh.s),m:r2(sh.m),rest,over:rest<0?r2(-rest):0,own:r2((+T||0)-famT)}}
/* baris Bayaran: w 's'/'m' = bahagian orang tu sahaja; 'b' = bill penuh (a = jumlah yang kami bayar, tanpa bahagian keluarga) */
function payRows(w,ym){ym=ym||cymNow();const o=[];
  billsAt(ym).forEach(([it,i,lk])=>{const k='b:'+it.n,ov=moOv(ym,k),T=ov!=null?ov:it.a,X=bSplit(it,ym,T);
    const r={k,src:'b',n:it.n,T,base:it.a,ov:ov!=null,due:it.due,pay:it.w,X,u:X.u,paid:!!(it.paid&&it.paid[ym]),i,lk,hint:it.hint};
    if(w==='b'){r.a=T==null?null:X.own;r.w=it.w;o.push(r);return}
    const mine=X[w]>0||(T==null&&X.r===w&&!X.ps.length);if(!mine)return;r.a=T==null?null:X[w];r.w=w;r.ylw=w==='s'&&it.w==='m';r.rv=w==='m'&&it.w==='s';o.push(r)});
  return o.sort((a,b)=>(a.due||99)-(b.due||99))}
const payTotW=(w,ym)=>r2(sum(payRows(w,ym).map(r=>r.a)));
/* transfer: bahagian Syafiq yang Mira bayarkan (kuning) dan bahagian Mira yang Syafiq bayarkan (ditolak) */
const ylwRows=ym=>payRows('s',ym).filter(r=>r.ylw&&r.a);
const revRows=ym=>payRows('m',ym).filter(r=>r.rv&&r.a);
const kidBills=id=>payRows('b').filter(r=>r.u===id).map(r=>({n:r.n,a:+r.a||0,w:r.pay}));
const nC=v=>(+v%1?n2(v):String(+v));
const famLine=X=>X.fam.map(x=>esc(x.n||'Keluarga')+' '+nC(x.a)).join(' + ');

/* jalur pecahan kecil bawah nama bill */
function pBar(r){const X=r.X,T=+r.T||0;if(!T||(!X.ps.length&&X.r===X.pay))return'';const seg=[];
  if(X.s)seg.push([X.s,X.pay==='m'?'#F2C94C':'var(--cs)','Syafiq']);if(X.m)seg.push([X.m,'var(--cm)','Mira']);X.fam.forEach(f=>seg.push([+f.a,'#CFC6BC',f.n||'Keluarga']));
  return`<span class="pbar" role="img" aria-label="${seg.map(s=>s[2]+' '+n2(s[0])).join(', ')}">${seg.map(s=>`<i style="width:${Math.max(3,s[0]/T*100)}%;background:${s[1]}"></i>`).join('')}</span>`}
const pDot=r=>{const X=r.X;return X.pay==='m'&&X.r==='s'?'ylw':pc(X.pay)};

function payCard(w){const ym=YM(),R=payRows(w,ym),B=w==='b',fz=!!fhOf(ym);
  return ekW('pay',()=>{const ed=S.edit;
    const row=r=>{const X=r.X,sub=[],mn=MN[S.month];let col=B?pDot(r):r.ylw?'ylw':pc(w);
      if(r.due)sub.push('Due '+r.due+' hb');
      if(B){sub.push('akaun '+PN[X.pay]);if(X.ps.length){const pp=[];if(X.s)pp.push('Syafiq '+nC(X.s));if(X.m)pp.push('Mira '+nC(X.m));if(pp.length)sub.push(pp.join(' · '))}else if(X.r!==X.pay)sub.push('duit '+PN[X.r]);
        if(X.famT)sub.push(famLine(X)+' bayar sendiri')}
      else{if(r.ylw)sub.push('Mira bayarkan');if(r.rv)sub.push('Syafiq bayarkan');if(r.T!=null&&r.a!==r.T)sub.push('daripada '+rm(r.T))}
      if(r.u)sub.push('untuk '+KIDU[r.u]);if(r.hint&&B&&!X.ps.length&&!/^untuk (maliq|musa)$/i.test(r.hint))sub.push(esc(r.hint));if(r.ov)sub.push('jumlah '+mn+' sahaja');if(X.over)sub.push('⚠ pecahan lebih '+rm(X.over));
      let ctl='';
      if(ed&&!r.lk)ctl=`<button class="who ${pDot(r)}" data-pcyc="${esc(r.n)}" aria-label="Tukar warna ${esc(r.n)}: biru Syafiq, purple Mira, kuning duit Syafiq Mira bayarkan"></button><button class="mini" data-pec="${esc(r.n)}">Pecahan</button>`;
      if(ed&&r.ov)ctl+=`<button class="mini" data-moreset="${esc(r.k)}" aria-label="Guna jumlah biasa semula">↺</button>`;
      const pe=S.pe&&S.pe.k===r.k?S.pe:null,own=!B&&(X.ps.length||X.pay!==w||X.r!==X.pay),shown=pe?pe.v:B?r.T:r.a;
      const ab=own?`<button class="amt ${col}" data-pec="${esc(r.n)}" aria-label="Bahagian ${PN[w]} ${esc(r.n)}, tekan untuk tengok pecahan">${shown==null?'—':rm(shown)}</button>`:`<button class="amt ${col} ${shown==null?'none':''}" data-pamt="${esc(r.k)}">${shown==null?'isi':rm(shown)}</button>`;
      return`<div class="row ${r.paid?'paid':''} ${ed?'ped':''}"><input type="checkbox" data-chk="p|${esc(r.k)}" ${r.paid?'checked':''} aria-label="${esc(r.n)} dah bayar"><span class="nm">${esc(r.n)}<small>${sub.filter(Boolean).join(' · ')}</small>${B?pBar(r):''}</span>${ctl}${ab}</div>`+
       (pe?`<div class="pech" role="group" aria-label="Jumlah baru untuk bulan mana"><span>${pe.v==null?'Kosongkan':rm(pe.v)} untuk:</span><button class="mini on" data-pe="1">${mn} sahaja</button><button class="mini on" data-pe="2">${mn} dan seterusnya</button><button class="mini" data-pe="0">Batal</button></div>`:'')+
       (S.pec&&S.pec.n===r.n?pecEd(r):'')};
    const tot=r2(sum(R.map(r=>r.a))),fam=B?r2(sum(R.map(r=>r.X.famT))):0;
    let h=`<div class="card" data-ck="fpay"><div class="head"><h2>${B?'Bill':'Bahagian '+PN[w]} · ${MN[S.month]} ${S.fy}</h2>${ekPen('pay')}</div>`+(R.length?R.map(row).join(''):`<p class="note">Belum ada bill. Tekan ✎ Edit untuk tambah.</p>`);
    if(B&&fam)h+=`<p class="note" style="margin-top:6px">Kita bayar ${rm(tot)}. Bahagian keluarga ${rm(fam)} (bayar sendiri) tak dikira.</p>`;
    if(fz)h+=`<p class="note">🔒 ${MN[S.month]} dah lepas: senarai, akaun dan pecahan dikunci. Tick dan jumlah bulan tu masih boleh diubah.</p>`;
    if(ed){if(!fz)h+=`<p class="hand" style="margin:10px 0 2px">Tambah bill</p><div class="add padd"><input class="txt" id="pay-new" placeholder="Nama bill / bayaran baru" maxlength="60" autocomplete="off"><select class="txt" id="pay-new-w" aria-label="Duit siapa"><option value="${S.fp==='m'?'m':'s'}">${PN[S.fp==='m'?'m':'s']} bayar</option><option value="${S.fp==='m'?'s':'m'}">${PN[S.fp==='m'?'s':'m']} bayar</option><option value="y">Kuning: duit Syafiq, Mira bayarkan</option></select><select class="txt" id="pay-new-u" aria-label="Untuk siapa"><option value="">Untuk rumah / kami</option><option value="maliq">Untuk Maliq</option><option value="musa">Untuk Musa</option></select><button class="btn" data-padd="1">Tambah</button></div>`;
      h+=`<p class="note" style="margin-top:6px">Bulat warna: biru = Syafiq, purple = Mira, kuning = duit Syafiq tapi Mira bayarkan (masuk transfer). Pecahan = bill yang dikongsi; bahagian keluarga yang bayar sendiri tak dikira. Untuk buang bill, padam barisnya dalam tab BILL.</p>`}
    return h+`</div>`})}

/* editor pecahan satu bill (bawah barisnya) */
function pecEd(r){const P=S.pec,d=P.d,mn=MN[S.month],T=+r.T||0,used=r2(sum(d.p.map(x=>+x.a||0))),rest=r2(T-used),fz=!!fhOf(YM());
  const tg=(k,v,l)=>`<button class="mini ${d[k]===v?'on':''}" data-px="${k}|${v}" aria-pressed="${d[k]===v}">${l}</button>`;
  return`<div class="pecx"><p class="hand">Pecahan ${esc(r.n)} · ${rm(T)}${r.ov?' ('+mn+')':''}</p>`+
   `<div class="pxl"><span>Dibayar dari akaun</span>${tg('pay','s','Syafiq')}${tg('pay','m','Mira')}</div>`+
   `<div class="pxl"><span>Untuk</span>${tg('u','','Rumah / kami')}${tg('u','maliq','Maliq')}${tg('u','musa','Musa')}</div>`+
   d.p.map((x,j)=>`<div class="pxr"><select class="txt" id="px-w-${j}" aria-label="Pecahan ${j+1}: siapa"><option value="s" ${x.w==='s'?'selected':''}>Syafiq</option><option value="m" ${x.w==='m'?'selected':''}>Mira</option><option value="f" ${x.w==='f'?'selected':''}>Keluarga (bayar sendiri)</option></select><input class="txt" id="px-n-${j}" value="${esc(x.n||'')}" placeholder="${x.w==='f'?'Nama, contoh Mak Ayah':'Label (pilihan)'}" maxlength="30" autocomplete="off"><input class="amtin" id="px-a-${j}" inputmode="decimal" value="${x.a==null?'':x.a}" placeholder="RM" aria-label="Pecahan ${j+1}: jumlah"><button class="del" data-px="del|${j}" aria-label="Buang pecahan ${j+1}">×</button></div>`).join('')+
   `<button class="lk" data-px="add|1">+ Tambah pecahan</button>`+
   `<div class="pxl"><span>${rest>=0?'Baki '+rm(rest)+' pergi kepada':'⚠ Pecahan lebih '+rm(-rest)+' dari jumlah bill'}</span>${rest>=0?tg('r','s','Syafiq')+tg('r','m','Mira'):''}</div>`+
   (d.pay==='m'&&d.r==='s'?`<p class="note">Kuning: baki ni duit Syafiq, Mira bayarkan. Masuk kiraan transfer.</p>`:'')+
   `<p class="note">Akaun pembayar ditukar untuk semua bulan. Pecahan ikut pilihan di bawah.</p>`+
   `<div class="acts">${fz?`<button class="btn" data-px="save|1">Simpan ${mn}</button>`:`<button class="btn" data-px="save|1">${mn} sahaja</button><button class="btn" data-px="save|2">${mn} dan seterusnya</button>`}<button class="btn ghost" data-px="x|0">Batal</button></div></div>`}
function pxRead(){const P=S.pec;if(!P)return;P.d.p.forEach((x,j)=>{const g=id=>document.getElementById(id);if(!g('px-a-'+j))return;x.w=g('px-w-'+j).value;x.n=g('px-n-'+j).value.trim();const v=numIn(g('px-a-'+j).value);x.a=Number.isNaN(v)?null:v})}
function pxOpen(n){const it=billByName(n);if(!it)return;const P=pecOf(it.n,YM())||{};S.pec={n:it.n,d:{pay:it.w,r:P.r||it.w,u:P.u||'',p:JSON.parse(JSON.stringify(P.p||[]))}};S.pe=null}
function pxSave(mode){pxRead();const P=S.pec,ym=YM(),it=billByName(P.n);if(!it){S.pec=null;return}const d=P.d,cur=cymNow();
  const ps=d.p.filter(x=>(+x.a||0)>0).map(x=>{const o={w:x.w,a:r2(x.a)};if(x.n)o.n=x.n;return o});
  if(ps.some(x=>x.w==='f'&&!x.n)){toast('Isi nama untuk pecahan keluarga.');return false}
  const v={p:ps};if(d.r!==d.pay)v.r=d.r;if(d.u)v.u=d.u;const empty=!ps.length&&!v.r&&!v.u,D=pecDoc();D.b=D.b||{};D.m=D.m||{};
  if(mode===1||ym<cur)(D.m[ym]=D.m[ym]||{})[P.n]=v;
  else{const old=D.b[P.n]||{p:[]};if(ym>cur){let[y,m]=cur.split('-').map(Number);for(let g=0;g<36;g++){const mm=y+'-'+pad(m);if(mm>=ym)break;if(!(D.m[mm]||{})[P.n])(D.m[mm]=D.m[mm]||{})[P.n]=old;m++;if(m>12){m=1;y++}}}
    Object.keys(D.m).forEach(mm=>{if(mm>=ym&&D.m[mm])delete D.m[mm][P.n]});if(empty)delete D.b[P.n];else D.b[P.n]=v}
  Object.keys(D.m).forEach(mm=>{if(!Object.keys(D.m[mm]).length)delete D.m[mm]});save('lists','pecah');
  if(d.pay!==it.w){if(SB.ready){it.w=d.pay;bWrite(it,()=>sUpd('D'+it.row,[[d.pay==='s'?'Syafiq':'Mira']]))}else toast('Tak dapat sambung ke Sheet, jadi akaun pembayar belum ditukar.')}
  S.pec=null;toast(mode===1||ym<cur?'Pecahan disimpan untuk '+MN[S.month]+' sahaja.':'Pecahan disimpan dari '+MN[S.month]+' ke depan.');return true}
/* bulat warna: biru (Syafiq bayar, duit Syafiq) → purple (Mira) → kuning (Mira bayar, duit Syafiq) → biru */
function pcCycle(n){const it=billByName(n);if(!it)return;if(!SB.ready)return toast('Tak dapat sambung ke Sheet sekarang.');const D=pecDoc();D.b=D.b||{};const b=D.b[it.n]||{p:[]},r=b.r||it.w;
  let np,nr;if(it.w==='s'&&r==='s'){np='m';nr='m'}else if(it.w==='m'&&r==='m'){np='m';nr='s'}else{np='s';nr='s'}
  if(nr!==np)b.r=nr;else delete b.r;if(!(b.p||[]).length&&!b.r&&!b.u)delete D.b[it.n];else D.b[it.n]=b;
  const mm=(D.m||{})[YM()];if(mm&&mm[it.n]){if(nr!==np)mm[it.n].r=nr;else delete mm[it.n].r}save('lists','pecah');
  if(np!==it.w){it.w=np;bWrite(it,()=>sUpd('D'+it.row,[[np==='s'?'Syafiq':'Mira']]))}}

function payApply(key,v,mode){const ym=YM(),r=payRows('b',ym).find(x=>x.k===key);if(!r)return;const D=moDoc(),o=D.o=D.o||{},cur=cymNow();
  if(mode===1||ym<cur){o[ym]=o[ym]||{};if(v==null||v===r.base){delete o[ym][key];if(v==null&&r.base!=null)o[ym][key]=0}else o[ym][key]=v}
  else{if(r.base!=null){let[y,m]=cur.split('-').map(Number);for(let g=0;g<36;g++){const mm=y+'-'+pad(m);if(mm>=ym)break;if(!o[mm]||o[mm][key]==null)(o[mm]=o[mm]||{})[key]=r.base;m++;if(m>12){m=1;y++}}}
    Object.keys(o).forEach(mm=>{if(mm>=ym&&o[mm])delete o[mm][key]});const it=BILLS().items[r.i];if(SB.ready)it.a=v;bWrite(it,()=>sUpd('B'+it.row,[[v==null?'':v]]))}
  Object.keys(o).forEach(mm=>{if(!Object.keys(o[mm]).length)delete o[mm]});save('lists','fin-mo')}
function startPay(btn){const key=btn.dataset.pamt,ym=YM(),r=payRows('b',ym).find(x=>x.k===key);if(!r)return;
  const inp=document.createElement('input');inp.className='amtin';inp.type='text';inp.inputMode='decimal';inp.id='amt-edit';inp.setAttribute('aria-label','Jumlah '+r.n+' '+MN[S.month]);inp.value=r.T==null?'':r.T;
  btn.replaceWith(inp);inp.focus();inp.select();let live=true;
  const done=ok=>{if(!live)return;live=false;
    if(ok){const v=numIn(inp.value);if(Number.isNaN(v))toast('Masukkan nombor sahaja.');else if(v!==r.T){if(ym<cymNow()){payApply(key,v,1);toast('Disimpan untuk '+MN[S.month]+' sahaja.')}else S.pe={k:key,v}}}
    render(true)};
  inp.onblur=()=>done(true);inp.onkeydown=e=>{if(e.key==='Enter')done(true);if(e.key==='Escape')done(false)}}

/* Transfer Syafiq ke Mira (3 Dis 2026): perlu = kuning − bahagian Mira yang Syafiq bayarkan. Syafiq isi berapa dia transfer;
   baki = transfer − perlu (− kurang bulan lepas), merah bila negatif. lists/tf-syafiq {m:{ym:transfer}, n:{ym:perlu dirakam}, cf0} */
function tfCard(w){const ym=YM(),M=tfModel(ym),Y=ylwRows(ym),V=revRows(ym),mn=MFULL[S.month],cur=ym===TODAY.slice(0,7),need=r2(M.tot+M.cf),bal=M.t==null?null:r2(M.t-need);
  if(!Y.length&&!V.length&&M.t==null&&!M.cf)return w==='s'?`<div class="card tfc" data-ck="tfc"><div class="head"><h2>Transfer ke Mira</h2><span class="tag ylw">${mn}</span></div><p class="note">Belum ada bill kuning. Dalam senarai Bill tekan ✎ Edit, kemudian tekan bulat warna sampai jadi kuning (duit Syafiq, Mira bayarkan).</p></div>`:'';
  const D=TFD(),hs=[...new Set(Object.keys(D.n||{}).concat(Object.keys(D.m||{})))].filter(k=>k<=TODAY.slice(0,7)).sort().reverse().slice(0,12),op=!!S.open.tfh,ob=!!S.open.tfb;
  let h=`<div class="card tfc" data-ck="tfc"><div class="head"><h2>${w==='s'?'Transfer ke Mira':'Syafiq transfer'}</h2><span class="tag ylw">${mn}</span></div>`+
   finTop(['Perlu transfer',rm(need),(Y.length+V.length)+' bill'+(M.cf?' · bawaan '+(M.cf>0?'+':'−')+n2(Math.abs(M.cf)):''),'ylw'],
     [w==='s'?'Aku dah transfer':'Syafiq dah transfer','','','',`<input class="amtin" id="tf-in" data-tfin="1" inputmode="decimal" placeholder="isi RM" value="${M.t==null?'':M.t}" aria-label="Jumlah transfer ke akaun Mira bulan ${mn}">`])+
   (M.t==null?`<div class="acts" style="justify-content:flex-start;margin-top:-4px"><button class="mini" data-tfq="1000">Isi RM 1,000</button></div>`:'')+
   `<div class="tfbal ${bal==null?'':bal<0?'neg':'ok'}"><span>Baki</span><b>${bal==null?'—':(bal<0?'−':'+')+rm(Math.abs(bal))}</b><small>${bal==null?'Isi jumlah transfer untuk kira':bal<0?'Kurang transfer '+rm(-bal):bal>0?'Lebih '+rm(bal)+(cur?', dibawa ke bulan depan':''):'Cukup-cukup ✓'}</small></div>`+
   `<button class="lk" data-open="tfb" aria-expanded="${ob}">${ob?'Sorok kiraan':'Tengok kiraan'}</button>`;
  if(ob)h+=`<p class="hand" style="margin:8px 0 2px">Bahagian Syafiq, Mira bayarkan</p>`+(Y.length?Y.map(r=>`<div class="row"><span class="nm">${esc(r.n)}<small>${r.paid?'Mira dah bayar':'belum bayar'}${r.X.ps.length?' · daripada '+rm(r.T):''}</small></span><span class="amt ylw">${rm(r.a)}</span></div>`).join(''):'<p class="note">Tiada.</p>')+
    (V.length?`<p class="hand" style="margin:8px 0 2px">Tolak: bahagian Mira, Syafiq bayarkan</p>`+V.map(r=>`<div class="row"><span class="nm">${esc(r.n)}<small>daripada ${rm(r.T)}</small></span><span class="amt pm">−${rm(r.a)}</span></div>`).join(''):'')+
    (M.cf?`<div class="row"><span class="nm">${M.cf>0?'Kurang transfer bulan lepas':'Lebih transfer bulan lepas'}<small><button class="lk" data-tfcf="1">Abaikan baki lama</button></small></span><span class="amt">${M.cf>0?'+':'−'}${rm(Math.abs(M.cf))}</span></div>`:'')+
    `<div class="row"><span class="nm"><b>Perlu transfer</b></span><b class="amt ylw">${rm(need)}</b></div>`;
  if(hs.length>1||(hs.length&&!cur))h+=`<button class="lk" data-open="tfh" aria-expanded="${op}">${op?'Sorok sejarah':'Sejarah transfer'}</button>`+(op?hs.map(k=>{const has=k===TODAY.slice(0,7)||(D.n||{})[k]!=null,n=tfNeed(k),t=+((D.m||{})[k])||0,df=r2(t-n),p=ymP(k);return`<div class="row"><span class="nm">${MN[p[1]-1]} ${p[0]}<small>${has?'perlu '+rm(n):'jumlah perlu tak direkod'}</small></span><span class="amt ylw">${rm(t)}</span>${has?`<span class="cd ${df>=0?'now':'neg'}">${df>=0?'+'+n2(df):'−'+n2(-df)}</span>`:''}</div>`}).join(''):'');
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
  if(d.pec){if(S.pec&&S.pec.n===d.pec)S.pec=null;else pxOpen(d.pec);return R()}
  if(d.pcyc){pcCycle(d.pcyc);return R()}
  if(d.px){const[a,v]=d.px.split('|'),P=S.pec;if(!P)return R();
    if(a==='save'){pxSave(+v);return R()}if(a==='x'){S.pec=null;return R()}
    pxRead();if(a==='add')P.d.p.push({w:P.d.pay==='s'?'m':'s',a:null});else if(a==='del')P.d.p.splice(+v,1);else P.d[a]=v;return R()}
  if(d.padd){const n=val('pay-new');if(!n)return true;if(billByName(n)){toast('Nama bill tu dah ada.');return true}if(!SB.ready){toast('Tak dapat sambung ke Sheet sekarang.');return true}
    const wv=document.getElementById('pay-new-w').value,u=document.getElementById('pay-new-u').value,pay=wv==='y'?'m':wv;
    if(wv==='y'||u){const D=pecDoc();D.b=D.b||{};const v={p:[]};if(wv==='y')v.r='s';if(u)v.u=u;D.b[n]=v;save('lists','pecah')}
    bWrite(null,cur=>sUpd('A'+cur.nextRow+':E'+cur.nextRow,[[n,'','',pay==='s'?'Syafiq':'Mira',u?'untuk '+KIDU[u]:'']]));toast('Tekan "isi" untuk masukkan jumlah.');return R()}
  if(d.pe){const p=S.pe;S.pe=null;if(p&&d.pe!=='0'){payApply(p.k,p.v,+d.pe);toast(d.pe==='1'?'Disimpan untuk '+MN[S.month]+' sahaja.':'Disimpan dari '+MN[S.month]+' ke depan.')}return R()}
  if(d.moreset){const o=(moDoc().o||{})[YM()];if(o){delete o[d.moreset];save('lists','fin-mo')}return R()}
  if(d.tfq){const D=S.lists['tf-syafiq']=S.lists['tf-syafiq']||{title:'Transfer Mira bayar',section:'sys',m:{}};D.m=D.m||{};D.m[YM()]=+d.tfq;save('lists','tf-syafiq');return R()}
  return false}
