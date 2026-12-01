/* Bayaran bulanan: SATU senarai (2 Dis 2026, keputusan Mira: Bill dan Komitmen disamakan).
   Baris = bill (tab BILL, ada due) + item Komitmen yang TIADA bill sama (item berpaut `it.bl` = nama bill disorok, `bl:'-'` = bukan sama).
   Semua baris ada tick, jumlah ikut bulan dan warna siapa bayar. Jumlah bulanan, cashflow dan Transfer kuning dikira dari senarai ni.
   `lists/fin-mo` {o:{ym:{kunci:jumlah}} jumlah bulan tu sahaja, p:{ym:{kunci:true}} tick baris komitmen}. Kunci: 'b:'+nama bill, 'c:'+id doc+':'+nama item. */
const MO=()=>S.lists['fin-mo']||{};
function moDoc(){return S.lists['fin-mo']||(S.lists['fin-mo']={title:'Jumlah ikut bulan',section:'sys',o:{},p:{}})}
const cymNow=()=>TODAY.slice(0,7);
const pnrm=s=>String(s||'').trim().toLowerCase();
const billByName=n=>{const B=BILLS();return(B&&(B.items||[]).find(b=>pnrm(b.n)===pnrm(n)))||null};
const comLinked=it=>!!(it.bl&&it.bl!=='-'&&billByName(it.bl));
const moOv=(ym,k)=>{const v=((MO().o||{})[ym]||{})[k];return v==null?null:+v};
function payRows(w,ym){ym=ym||cymNow();const F=fhOf(ym),o=[];
  billsAt(ym).forEach(([it,i,lk])=>{if(w!=='b'&&it.w!==w)return;const k='b:'+it.n,ov=moOv(ym,k);
    o.push({k,src:'b',n:it.n,a:ov!=null?ov:it.a,base:it.a,ov:ov!=null,due:it.due,w:it.w,ylw:it.w==='s'&&bY(it.n),paid:!!(it.paid&&it.paid[ym]),i,lk,hint:it.hint})});
  o.sort((a,b)=>(a.due||99)-(b.due||99));
  sec('commitment').forEach(([id,d])=>(d.items||[]).forEach((it,i)=>{if((w!=='b'&&it.w!==w)||comLinked(it))return;const k='c:'+id+':'+it.n,ov=moOv(ym,k);
    if(F&&F.k&&!(k in F.k))return;const fz=F&&F.k&&F.k[k]!=null?+F.k[k]:null;
    o.push({k,src:'c',n:it.n,a:ov!=null?ov:(fz!=null?fz:it.a),base:it.a,ov:ov!=null,w:it.w,ylw:it.w==='s'&&!!it.mb,paid:!!(((MO().p||{})[ym]||{})[k]),id,i,d,note:it.note,lk:!!F})}));
  return o}
const payTotW=(w,ym)=>r2(sum(payRows(w,ym).map(r=>r.a)));
const ylwRows=ym=>payRows('s',ym).filter(r=>r.ylw);

function payCard(w){const ym=YM(),R=payRows(w,ym),B=w==='b',o=w==='s'?'m':'s',fz=!!fhOf(ym);
  return ekW('pay',()=>{const ed=S.edit;
    const row=r=>{const col=r.ylw?'ylw':pc(r.w),sub=[];
      if(r.src==='b'){sub.push(r.lk?(r.due?'Due '+r.due+' hb':'bill'):`<button class="lk" data-amt="lists|bills|${r.i}|due">${r.due?'Due '+r.due+' hb':'Due: belum tahu'}</button>`);if(r.hint)sub.push(esc(r.hint))}
      else{sub.push('untuk '+esc(forLabel(r.d)));if(r.note)sub.push(esc(r.note))}
      if(r.ylw)sub.push('Mira tolong bayar');if(r.ov)sub.push('jumlah '+MN[S.month]+' sahaja');
      let ctl='';
      if(ed&&!r.lk){if(r.src==='b')ctl=`<button class="who ${bc({w:r.w,n:r.n})}" data-who="bills|${r.i}" aria-label="Tukar siapa bayar ${esc(r.n)}"></button>`;
        else ctl=(r.w==='s'?`<button class="who ylwb" data-mb="${r.id}|${r.i}" aria-pressed="${r.ylw}" aria-label="${r.ylw?'Buang tanda kuning':'Tanda kuning: Mira tolong bayarkan'}"></button>`:'')+`<button class="mini" data-who="${r.id}|${r.i}" aria-label="Pindah ${esc(r.n)} ke ${PN[r.w==='s'?'m':'s']}">→ ${PN[r.w==='s'?'m':'s']}</button>`}
      if(ed&&r.ov)ctl+=`<button class="mini" data-moreset="${esc(r.k)}" aria-label="Guna jumlah biasa semula">↺</button>`;
      const pe=S.pe&&S.pe.k===r.k?S.pe:null;
      return`<div class="row ${r.paid?'paid':''} ${ed?'ped':''}"><input type="checkbox" data-chk="p|${esc(r.k)}" ${r.paid?'checked':''} aria-label="${esc(r.n)} dah bayar"><span class="nm">${esc(r.n)}<small>${sub.filter(Boolean).join(' · ')}</small></span>${ctl}<button class="amt ${col} ${(pe?pe.v:r.a)==null?'none':''}" data-pamt="${esc(r.k)}">${(pe?pe.v:r.a)==null?'isi':rm(pe?pe.v:r.a)}</button>${ed&&r.src==='c'&&!r.lk?delBtn('lists|'+r.id+'|'+r.i,r.n):''}</div>`+
       (pe?`<div class="pech" role="group" aria-label="Jumlah baru untuk bulan mana"><span>${pe.v==null?'Kosongkan':rm(pe.v)} untuk:</span><button class="mini on" data-pe="1">${MN[S.month]} sahaja</button><button class="mini on" data-pe="2">${MN[S.month]} dan seterusnya</button><button class="mini" data-pe="0">Batal</button></div>`:'')};
    let h=`<div class="card" data-ck="fpay"><div class="head"><h2>Bayaran ${B?'':PN[w]+' · '}${MN[S.month]} ${S.fy}</h2>${ekPen('pay')}</div>`+(R.length?R.map(row).join(''):`<p class="note">Belum ada item. Tekan ✎ Edit untuk tambah.</p>`);
    if(fz)h+=`<p class="note">🔒 ${MN[S.month]} dah lepas: senarai dan siapa bayar dikunci. Tick dan jumlah bulan tu masih boleh diubah.</p>`;
    if(ed){const lk=[];sec('commitment').forEach(([id,d])=>(d.items||[]).forEach((it,i)=>{if((B||it.w===w)&&comLinked(it))lk.push({id,i,it,d})}));
      if(!fz)h+=`<p class="hand" style="margin:10px 0 2px">Tambah</p>`+`<div class="add padd"><input class="txt" id="pay-new" placeholder="Nama item baru" maxlength="60" autocomplete="off"><select class="txt" id="pay-new-k" aria-label="Jenis item"><option value="bills">Bill (ada due)</option>${sec('commitment').map(([id,d])=>`<option value="${id}">Untuk ${esc(forLabel(d))}</option>`).join('')}</select><button class="btn" data-padd="1">Tambah</button></div>`;
      if(lk.length)h+=`<p class="hand" style="margin:10px 0 2px">Disorok sebab sama dengan bill</p>`+lk.map(x=>`<div class="row"><span class="nm">${esc(x.it.n)}<small>untuk ${esc(forLabel(x.d))} · ${x.it.a==null?'—':rm(x.it.a)} → bill ${esc(x.it.bl)}</small></span><button class="mini" data-plkx="${x.id}|${x.i}">Asingkan</button></div>`).join('');
      h+=`<p class="note" style="margin-top:6px">Tekan jumlah untuk ubah; app akan tanya bulan ni sahaja atau seterusnya. Bulat warna: biru Syafiq, purple Mira, kuning duit Syafiq tapi Mira tolong bayarkan. Untuk buang bill, padam barisnya dalam Sheet.</p>`}
    return h+`</div>`})}

/* cadangan pautan: item Komitmen yang nampak sama dengan satu bill */
function linkSug(w){if(w==='b'||ymOld())return'';const B=((BILLS()||{}).items)||[],out=[],wd=s=>pnrm(s).replace(/[().,]/g,' ').split(/\s+/).filter(Boolean);
  sec('commitment').forEach(([id,d])=>(d.items||[]).forEach((it,i)=>{if(it.w!==w||it.bl)return;const a=wd(it.n);if(!a.length)return;let best=null;
    B.forEach(b=>{const c=wd(b.n);if(!c.length)return;let sc=0;if(pnrm(b.n)===pnrm(it.n))sc+=3;else{if(a[0].length>=3&&c[0].length>=3&&(a[0].startsWith(c[0])||c[0].startsWith(a[0])))sc+=1;if(a.some(x=>x.length>=4&&c.includes(x)))sc+=1}
      if(!sc)return;if(b.a!=null&&+b.a===+it.a)sc+=1;if(b.w===it.w)sc+=.5;if(!best||sc>best.sc)best={b,sc}});
    if(best)out.push({id,i,it,d,b:best.b})}));
  if(!out.length)return'';
  return`<div class="card" data-ck="flink"><div class="head"><h2>Mungkin item sama</h2><span class="tot">${out.length}</span></div>`+out.map(x=>`<div class="row"><span class="nm">${esc(x.it.n)} · ${x.it.a==null?'—':rm(x.it.a)}<small>sama dengan bill ${esc(x.b.n)} · ${x.b.a==null?'—':rm(x.b.a)} (${PN[x.b.w]} bayar)?</small></span><button class="mini on" data-plk="${x.id}|${x.i}|${esc(x.b.n)}">Sama</button><button class="mini" data-plkno="${x.id}|${x.i}">Bukan</button></div>`).join('')+
   `<p class="note" style="margin-top:6px">Sama = item tu disorok dan hanya bill dikira (elak kira dua kali). Bukan = dua-dua kekal dikira.</p></div>`}
const ymOld=()=>YM()<cymNow();

function payApply(key,v,mode){const ym=YM(),r=payRows('b',ym).find(x=>x.k===key);if(!r)return;const D=moDoc(),o=D.o=D.o||{},cur=cymNow();
  if(mode===1||ym<cur){o[ym]=o[ym]||{};if(v==null||v===r.base){delete o[ym][key];if(v==null&&r.base!=null)o[ym][key]=0}else o[ym][key]=v}
  else{if(r.base!=null){let[y,m]=cur.split('-').map(Number);for(let g=0;g<36;g++){const mm=y+'-'+pad(m);if(mm>=ym)break;if(!o[mm]||o[mm][key]==null)(o[mm]=o[mm]||{})[key]=r.base;m++;if(m>12){m=1;y++}}}
    Object.keys(o).forEach(mm=>{if(mm>=ym&&o[mm])delete o[mm][key]});
    if(r.src==='b'){const it=BILLS().items[r.i];if(SB.ready)it.a=v;bWrite(it,()=>sUpd('B'+it.row,[[v==null?'':v]]))}
    else{S.lists[r.id].items[r.i].a=v;save('lists',r.id)}}
  Object.keys(o).forEach(mm=>{if(!Object.keys(o[mm]).length)delete o[mm]});save('lists','fin-mo')}
function startPay(btn){const key=btn.dataset.pamt,ym=YM(),r=payRows('b',ym).find(x=>x.k===key);if(!r)return;
  const inp=document.createElement('input');inp.className='amtin';inp.type='text';inp.inputMode='decimal';inp.id='amt-edit';inp.setAttribute('aria-label','Jumlah '+r.n+' '+MN[S.month]);inp.value=r.a==null?'':r.a;
  btn.replaceWith(inp);inp.focus();inp.select();let live=true;
  const done=ok=>{if(!live)return;live=false;
    if(ok){const v=numIn(inp.value);if(Number.isNaN(v))toast('Masukkan nombor sahaja.');else if(v!==r.a){if(ym<cymNow()){payApply(key,v,1);toast('Disimpan untuk '+MN[S.month]+' sahaja.')}else S.pe={k:key,v}}}
    render(true)};
  inp.onblur=()=>done(true);inp.onkeydown=e=>{if(e.key==='Enter')done(true);if(e.key==='Escape')done(false)}}
function payClick(b,d){const R=()=>(render(true),true),item=s=>{const[id,i]=s.split('|');return{id,it:((S.lists[id]||{}).items||[])[+i]}};
  if(d.pamt){startPay(b);return true}
  if(d.padd){const n=val('pay-new');if(!n)return true;const k=document.getElementById('pay-new-k').value;
    if(k==='bills')bWrite(null,cur=>sUpd('A'+cur.nextRow+':D'+cur.nextRow,[[n,'','',S.fp==='s'?'Syafiq':'Mira']]));
    else if(S.lists[k]){S.lists[k].items.push(Object.assign({n},TPL.commitment(k)));save('lists',k)}return R()}
  if(d.pe){const p=S.pe;S.pe=null;if(p&&d.pe!=='0'){payApply(p.k,p.v,+d.pe);toast(d.pe==='1'?'Disimpan untuk '+MN[S.month]+' sahaja.':'Disimpan dari '+MN[S.month]+' ke depan.')}return R()}
  if(d.moreset){const o=(moDoc().o||{})[YM()];if(o){delete o[d.moreset];save('lists','fin-mo')}return R()}
  if(d.plk){const p=d.plk.split('|'),x=item(p[0]+'|'+p[1]),bn=p.slice(2).join('|'),bi=billByName(bn);if(!x.it||!bi)return R();x.it.bl=bi.n;if(x.it.mb&&bi.w==='s')tfBill(bi.n,true);save('lists',x.id);toast(x.it.n+' kini ikut bill '+bi.n+'.');return R()}
  if(d.plkno){const x=item(d.plkno);if(x.it){x.it.bl='-';save('lists',x.id)}return R()}
  if(d.plkx){const x=item(d.plkx);if(x.it){x.it.bl='-';save('lists',x.id);toast('Diasingkan. Dua-dua dikira semula.')}return R()}
  return false}
