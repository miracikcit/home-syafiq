/* Finance › Dashboard v2 (30 Nov 2026, pilihan Mira): empat bahagian Akaun (aset bersih) · Simpanan (kadar simpanan, isi sendiri)
   · Bajet (cincin + bar kategori) · Goals. Edit terus dalam kad (✎): baris jadi kotak taip, ＋ tambah, × buang, Simpan sekali.
   Data: well/fin-<s|m> {budget, accounts:[{n,k bank|cc|inv,bal,st,due}], sv:{'YYYY-MM':{i,s}}, svt sasaran %}. 0 token. */
const FNK=[['bank','Tunai & bank','Akaun simpanan, akaun semasa, e-wallet'],['cc','Kad kredit & paylater','Baki yang kena bayar'],['inv','Pelaburan','ASB, Tabung Haji, KWSP, emas, unit trust']];
const FNS=[['acc','Akaun'],['sv','Simpanan'],['bud','Bajet'],['goal','Goals']];
const FNCOL=['#7E9A86','#C98A5A','#5F8FB5','#8C7BB8','#D1A23A','#C2578E','#B0937B'];
const fnD=P=>WL()['fin-'+P]||{budget:{},accounts:[]};
const fnKind=a=>a.k||((+a.bal||0)<0?'cc':'bank');
const fnAmt=a=>fnKind(a)==='cc'?Math.abs(+a.bal||0):(+a.bal||0);
const fnHide=()=>{try{return localStorage.getItem('hs:fhide')==='1'}catch(e){return false}};
const fnRm=v=>fnHide()?'RM ••••':rm(v);
const fnN2=v=>fnHide()?'••••':n2(v);
const fnK=v=>fnHide()?'RM ••':'RM '+(Math.abs(v)>=1000?(Math.round(v/100)/10)+'k':Math.round(v));
const fnSeg=()=>FNS.some(s=>s[0]===W.fseg)?W.fseg:'acc';
const fnYear=()=>W.fy||now.getFullYear();
const fnMine=P=>P===wmyP()&&!(typeof pvOn==='function'&&pvOn());
/* berapa hari lagi sampai hari bulan `day` yang seterusnya */
function fnDue(day){day=+day;if(!day)return null;const t=new Date(now.getFullYear(),now.getMonth(),now.getDate()),dim=(y,m)=>new Date(y,m+1,0).getDate();
  let d=new Date(t.getFullYear(),t.getMonth(),Math.min(day,dim(t.getFullYear(),t.getMonth())));if(d<t)d=new Date(t.getFullYear(),t.getMonth()+1,Math.min(day,dim(t.getFullYear(),t.getMonth()+1)));
  return Math.round((d-t)/864e5)}
const fnRing=(p,r,col,sw)=>{const c=2*Math.PI*r,q=Math.max(0,Math.min(100,p));return`<circle cx="60" cy="60" r="${r}" fill="none" stroke="${col}" stroke-opacity=".18" stroke-width="${sw}"/><circle cx="60" cy="60" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${(c*q/100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 60 60)"/>`};
const fnPen=k=>`<button class="sedit fnpen" data-fned="${k}" aria-label="Edit">✎ Edit</button>`;
const fnActs=()=>`<div class="acts"><button class="btn ghost" data-fncancel="1">Batal</button><button class="btn" data-fnsave="1">Simpan</button></div>`;

function fnTabs(P){return`<div class="fntabs"><div class="fnseg" role="tablist">${FNS.map(s=>`<button role="tab" aria-selected="${fnSeg()===s[0]}" data-fnseg="${s[0]}">${s[1]}</button>`).join('')}</div><button class="fneye" data-fneye="1" aria-pressed="${fnHide()}" aria-label="${fnHide()?'Tunjuk jumlah':'Sorok jumlah'}">${fnHide()?'🙈':'👁'}</button></div>`}

/* ---------- Akaun: aset bersih ---------- */
function fnNet(P){const acc=fnD(P).accounts||[],g={bank:0,cc:0,inv:0};acc.forEach(a=>g[fnKind(a)]+=fnAmt(a));
  const debt=debtBalTot(P),ans=ansBalTot(P),as=r2(g.bank+g.inv),db=r2(g.cc+debt+ans);return{g,debt,ans,as,db,net:r2(as-db)}}
function fnAcc(P){const D=fnD(P),acc=D.accounts||[],mine=fnMine(P),N=fnNet(P);
  if(W.fed==='acc'&&mine)return fnAccEdit();
  const tot=N.as+N.db,pa=tot?Math.round(N.as/tot*100):0;
  let h=`<div class="card fnnet"><div class="head"><h2>Aset bersih</h2>${mine?fnPen('acc'):''}</div>
   <b class="fnbig ${N.net<0?'neg':''}">${fnRm(N.net)}</b>
   ${tot?`<div class="fnsplit" role="img" aria-label="Aset ${pa}%, hutang ${100-pa}%"><i class="a" style="width:${pa}%"></i><i class="d" style="width:${100-pa}%"></i></div>`:''}
   <div class="fntwo"><div><small>↗ Aset</small><b class="ok">${fnRm(N.as)}</b></div><div><small>↘ Hutang</small><b class="bad">${fnRm(N.db)}</b></div></div>
   ${acc.length?'':`<p class="note">${mine?'Belum ada akaun. Tekan ✎ Edit untuk masukkan akaun bank, kad kredit dan pelaburan. Baki dikemas kini sendiri (tiada sambungan bank).':'Belum ada akaun.'}</p>`}</div>`;
  FNK.forEach(([k,lab])=>{let rows=acc.map((a,i)=>({a,i})).filter(x=>fnKind(x.a)===k);if(!rows.length)return;
    if(k==='cc')rows=rows.sort((x,y)=>(fnDue(x.a.due)??99)-(fnDue(y.a.due)??99));
    h+=`<div class="card fngrp fn-${k}"><div class="head"><h2>${lab}</h2><span class="fnsum ${k==='cc'?'bad':'ok'}">${k==='cc'?'−':''}${fnRm(N.g[k])}</span></div>`+rows.map(({a,i})=>{const dd=k==='cc'?fnDue(a.due):null,v=fnAmt(a);
      return`<div class="row fnrow"><span class="fnav" style="background:${FNCOL[i%FNCOL.length]}">${esc((a.n||'A').trim()[0]||'A').toUpperCase()}</span><span class="nm">${esc(a.n)}${k==='cc'&&(a.st||a.due)?`<small class="fnchips">${a.st?`<i>Statement ${+a.st} hb</i>`:''}${a.due?`<i class="${v>0&&dd!=null&&dd<=3?'hot':''}">Due ${+a.due} hb${v>0&&dd!=null?' · '+(dd===0?'hari ni':dd+' hari lagi'):''}</i>`:''}</small>`:''}</span><span class="fnum">${fnRm(v)}</span></div>`}).join('')+`</div>`});
  if(N.debt||N.ans)h+=`<div class="card fngrp fn-cc"><div class="head"><h2>Hutang &amp; ansuran</h2><button class="sedit" data-ft="debt">Buka ›</button></div>
   ${N.debt?`<div class="row fnrow"><span class="fnav" style="background:#B0937B">H</span><span class="nm">Baki hutang<small>dari tab Hutang</small></span><span class="fnum">${fnRm(N.debt)}</span></div>`:''}
   ${N.ans?`<div class="row fnrow"><span class="fnav" style="background:#8C7BB8">A</span><span class="nm">Baki ansuran<small>dari tab Hutang</small></span><span class="fnum">${fnRm(N.ans)}</span></div>`:''}</div>`;
  return h}
function fnAccEdit(){const R=W.fdr||[];
  return`<div class="card fned"><div class="head"><h2>Edit akaun</h2><span class="note">kosongkan nama = buang</span></div>`+FNK.map(([k,lab,hint])=>`<div class="fnsec"><p class="fnlab">${lab}<small>${hint}</small></p>`+
    R.map((r,i)=>r.k!==k?'':`<div class="fnerow"><input class="txt" id="fa-n-${i}" value="${esc(r.n||'')}" placeholder="Nama" maxlength="40" autocomplete="off" aria-label="Nama akaun"><input class="txt num" id="fa-b-${i}" inputmode="decimal" value="${r.bal==null?'':r.bal}" placeholder="RM" autocomplete="off" aria-label="Baki RM"><button class="del" data-fndel="${i}" aria-label="Buang">×</button>${k==='cc'?`<label class="fnday">Statement<input class="txt" id="fa-s-${i}" inputmode="numeric" value="${r.st||''}" placeholder="hb" maxlength="2" autocomplete="off"></label><label class="fnday">Due<input class="txt" id="fa-d-${i}" inputmode="numeric" value="${r.due||''}" placeholder="hb" maxlength="2" autocomplete="off"></label>`:''}</div>`).join('')+
    `<button class="lk fnadd" data-fnadd="${k}">＋ Tambah</button></div>`).join('')+fnActs()+`</div>`}

/* ---------- Simpanan: kadar simpanan setahun (isi sendiri) ---------- */
function fnSvRows(P,y){const sv=fnD(P).sv||{};return MN.map((m,i)=>{const o=sv[y+'-'+pad(i+1)]||{},inc=+o.i||0,s=o.s==null?null:+o.s;return{m,i,inc,s,has:o.i!=null||o.s!=null,p:inc>0&&s!=null?s/inc*100:null}})}
function fnSave(P){const D=fnD(P),y=fnYear(),mine=fnMine(P),rows=fnSvRows(P,y),got=rows.filter(r=>r.p!=null),tgt=+D.svt||20;
  const nav=`<div class="fnyr"><button data-fny="-1" aria-label="Tahun sebelum">‹</button><b>${y}</b><button data-fny="1" aria-label="Tahun selepas">›</button></div>`;
  if(W.fed==='sv'&&mine){const R=W.fdr||{};return`<div class="card fned"><div class="head"><h2>Simpanan ${y}</h2><span class="note">isi sendiri</span></div>
    <div class="fnsvh"><span></span><span>Pendapatan</span><span>Disimpan</span></div>`+MN.map((m,i)=>`<div class="fnsvr"><span class="fnmon">${m}</span><input class="txt num" id="fs-i-${i}" inputmode="decimal" value="${(R.r&&R.r[i]&&R.r[i].i)??''}" placeholder="RM" autocomplete="off" aria-label="Pendapatan ${m}"><input class="txt num" id="fs-s-${i}" inputmode="decimal" value="${(R.r&&R.r[i]&&R.r[i].s)??''}" placeholder="RM" autocomplete="off" aria-label="Disimpan ${m}"></div>`).join('')+
    `<label class="fnday fntgt">Sasaran simpanan (%)<input class="txt" id="fs-t" inputmode="numeric" value="${R.t??tgt}" maxlength="2" autocomplete="off"></label>`+fnActs()+`</div>`}
  const ti=sum(got.map(r=>r.inc)),ts=sum(got.map(r=>r.s)),rate=ti?ts/ti*100:null,best=got.length>1?got.reduce((a,b)=>b.p>a.p?b:a):null;
  let h=`<div class="card fnsv"><div class="head"><h2>Kadar simpanan</h2>${mine?fnPen('sv'):''}</div>${nav}`;
  if(!got.length)return h+`<p class="note">${mine?'Belum ada rekod '+y+'. Tekan ✎ Edit, isi pendapatan dan berapa yang masuk simpanan setiap bulan.':'Belum ada rekod '+y+'.'}</p></div>`;
  h+=`<b class="fnbig c ${rate>=tgt?'ok':rate<0?'neg':''}">${rate.toFixed(1)}%</b><p class="fnpill ${rate>=tgt?'ok':''}">${fnK(ts)} disimpan · sasaran ${tgt}%</p>${fnSvChart(rows,tgt,best)}</div>`;
  h+=`<div class="card fnsvl">`+got.map(r=>{const c=r.p>=tgt?'ok':r.p>=tgt/2?'mid':'low';return`<div class="row fnrow"><span class="fnmon ${c}">${r.m}${best&&best.i===r.i?'<i>★</i>':''}</span><span class="nm"><b>${fnK(r.s)} disimpan</b><small>dari ${fnK(r.inc)} pendapatan</small></span><svg class="fnmr ${c}" viewBox="0 0 120 120" aria-hidden="true">${fnRing(r.p,46,'currentColor',16)}</svg><span class="fnpct ${c}">${r.p.toFixed(1)}%</span></div>`}).join('')+`</div>`;
  return h}
function fnSvChart(rows,tgt,best){const Wd=320,H=150,l=8,rt=30,t=12,b=20,mx=Math.max(50,Math.ceil(Math.max(tgt,...rows.map(r=>r.p||0))/25)*25),x=i=>l+i/11*(Wd-l-rt),y=p=>H-b-Math.max(0,Math.min(mx,p))/mx*(H-b-t),pts=rows.filter(r=>r.p!=null);
  const line=pts.map(r=>x(r.i).toFixed(1)+','+y(r.p).toFixed(1)).join(' '),gl=[];for(let g=0;g<=mx;g+=25)gl.push(g);
  return`<svg class="fnchart" viewBox="0 0 ${Wd} ${H}" role="img" aria-label="Kadar simpanan setiap bulan">`+gl.map(g=>`<line x1="${l}" x2="${Wd-rt}" y1="${y(g)}" y2="${y(g)}" class="gl"/><text x="${Wd-rt+4}" y="${y(g)+3}">${g}%</text>`).join('')+
   `<line x1="${l}" x2="${Wd-rt}" y1="${y(tgt)}" y2="${y(tgt)}" class="tg"/>`+
   (pts.length>1?`<polygon class="ar" points="${x(pts[0].i)},${y(0)} ${line} ${x(pts[pts.length-1].i)},${y(0)}"/><polyline class="ln" points="${line}"/>`:'')+
   pts.map(r=>`<circle class="pt" cx="${x(r.i)}" cy="${y(r.p)}" r="${best&&best.i===r.i?5:3.5}"/>`).join('')+(best?`<text class="st" x="${x(best.i)}" y="${y(best.p)-8}" text-anchor="middle">★ ${best.p.toFixed(0)}%</text>`:'')+
   rows.map(r=>`<text x="${x(r.i)}" y="${H-5}" text-anchor="middle" class="${r.p!=null?'on':''}">${r.m[0]}</text>`).join('')+`</svg>`}

/* ---------- Bajet: cincin (bajet diguna lawan bulan berlalu) + bar kategori ---------- */
function fnBudHero(o){const{bud,spent,un,cur,dim,dl,mine}=o,used=spent+un,left=bud-used,pu=bud?used/bud*100:0,pt=cur?now.getDate()/dim*100:(YM()<TODAY.slice(0,7)?100:0);
  if(!bud)return`<div class="card fnbh"><div class="head"><h2>Bajet ${MFULL[S.month]}</h2></div><b class="fnbig">${fnRm(spent)}</b><p class="note">Dah belanja bulan ni. ${mine?'Tetapkan bajet setiap kategori di bawah untuk nampak baki.':'Belum ada bajet.'}</p></div>`;
  const over=left<0,fast=pu>pt+5;
  return`<div class="card fnbh"><div class="head"><h2>Bajet ${MFULL[S.month]}</h2>${cur?`<span class="fnpill sm">${dl} hari lagi</span>`:''}</div>
   <div class="fnbhg"><svg class="fnrings" viewBox="0 0 120 120" role="img" aria-label="Bajet diguna ${Math.round(pu)}%, bulan berlalu ${Math.round(pt)}%">${fnRing(pu,50,over?'var(--warn)':'var(--fn-a)',11)}${fnRing(pt,35,'var(--fn-b)',9)}</svg>
   <div><small>${over?'Terlebih':'Baki bajet'}</small><b class="fnbig ${over?'neg':'ok'}">${fnRm(Math.abs(left))}</b>
    <p class="fnleg"><i style="background:${over?'var(--warn)':'var(--fn-a)'}"></i>Bajet diguna<b>${Math.round(pu)}%</b></p><p class="fnleg"><i style="background:var(--fn-b)"></i>Bulan berlalu<b>${Math.round(pt)}%</b></p></div></div>
   <p class="note">${over?'Dah lebih bajet '+fnRm(bud)+'.':fast?'Belanja lebih laju dari bulan. Perlahan sikit.':'Laju belanja okay.'}${un?' Termasuk bill belum bayar '+fnRm(un)+'.':''}${cur&&dl>0&&left>0?' Boleh belanja '+fnRm(left/dl)+' sehari.':''}</p></div>`}
function fnBudCats(P,by,mine){const D=fnD(P),B=D.budget||{},f=W.form;
  let h=`<div class="card fnbc"><div class="head"><h2>Ikut kategori</h2>${mine&&!(f&&f.t==='bud')?`<button class="sedit fnpen" data-wform="bud">✎ Edit</button>`:''}</div>`;
  if(f&&f.t==='bud')return h+WFC.map((c,i)=>`<div class="fnsvr b2"><span class="fnmon wide">${c}</span><input class="txt num" id="wf-b${i}" inputmode="decimal" value="${B[c]||''}" placeholder="RM 0" autocomplete="off" aria-label="Bajet ${c}"></div>`).join('')+wAct('bud')+`</div>`;
  const cs=WFC.filter(c=>B[c]||by[c]);if(!cs.length)return h+`<p class="note">Belum ada bajet atau belanja.</p></div>`;
  return h+cs.map(c=>{const b=+B[c]||0,v=by[c]||0,p=b?Math.round(v/b*100):0,o=b&&v>b,col=WFCOL[WFC.indexOf(c)];
    return`<div class="fnct"><div class="fnch"><b>${c}</b><span class="${o?'bad':''}">${b?(o?fnRm(v-b)+' lebih':fnRm(b-v)+' baki'):'tiada bajet'}</span></div><div class="bar"><i style="width:${b?Math.min(100,p):0}%;background:${o?'var(--warn)':col}"></i></div><div class="fnch s"><span>${fnN2(v)}${b?' / '+fnN2(b):''}</span>${b?`<span class="fnpct ${o?'low':p>=80?'mid':'ok'}">${p}%</span>`:''}</div></div>`}).join('')+`</div>`}

/* ---------- Goals ---------- */
function fnGoals(P){const gs=byOrder(S.goals||{}),mine=fnMine(P),col=P==='s'?'var(--cs)':'var(--cm)';
  if(!gs.length)return`<div class="card"><div class="head"><h2>Goals simpanan</h2><button class="sedit" data-main="goals">＋ Goal</button></div><p class="note">Belum ada goal. Tambah goal pertama, contohnya Tabung Haji atau cuti keluarga.</p></div>`;
  const tt=sum(gs.map(([,g])=>g.target)),ta=sum(gs.map(([,g])=>(+g.s||0)+(+g.m||0))),tp=tt?Math.min(100,Math.round(ta/tt*100)):0;
  let h=`<div class="card fngh"><div class="head"><h2>Goals simpanan</h2><button class="sedit" data-main="goals">Urus ›</button></div><b class="fnbig">${fnRm(ta)}</b><p class="note">${tt?'daripada '+fnRm(tt)+' · '+tp+'% · '+gs.length+' goal':gs.length+' goal'}</p>${tt?`<div class="bar"><i style="width:${tp}%"></i></div>`:''}</div>`;
  h+=gs.map(([id,g])=>{const s=+g.s||0,m=+g.m||0,t=+g.target||0,own=P==='s'?s:m,pct=t?Math.min(100,(s+m)/t*100):0,ps=t?Math.min(100,s/t*100):0,pm=Math.min(100-ps,t?m/t*100:0);
    return`<div class="card fngl"><div class="head"><h2>${esc(g.name)}</h2><span class="fnpct ${pct>=100?'ok':'mid'}">${Math.round(pct)}%</span></div>
     <div class="gbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}"><i style="width:${ps}%;background:var(--cs)"></i><i style="width:${pm}%;background:var(--cm)"></i></div>
     <div class="fnch s"><span>${fnRm(s+m)}${t?' / '+fnRm(t):''}</span><span>${t>s+m?fnRm(t-s-m)+' lagi':t?'Tercapai ✓':'<button class="lk" data-amt="goals|'+id+'||target">set jumlah</button>'}</span></div>
     ${mine&&!fnHide()?`<label class="fngin"><span><i style="background:${col}"></i>Bahagian ${PN[P]}</span><input class="gin" id="fg-${id}" data-gin="${id}|${P}" type="text" inputmode="decimal" value="${own||''}" placeholder="0.00"></label>`:`<p class="note">Bahagian ${PN[P]}: ${fnRm(own)}</p>`}</div>`}).join('');
  return h}

/* ---------- klik ---------- */
function fnRead(){const g=id=>{const e=document.getElementById(id);return e?e.value.trim():null};
  if(W.fed==='acc')(W.fdr||[]).forEach((r,i)=>{const n=g('fa-n-'+i);if(n==null)return;r.n=n;r.bal=g('fa-b-'+i);if(r.k==='cc'){r.st=g('fa-s-'+i);r.due=g('fa-d-'+i)}});
  if(W.fed==='sv'){const R=W.fdr=W.fdr||{};R.r=MN.map((m,i)=>({i:g('fs-i-'+i)||'',s:g('fs-s-'+i)||''}));R.t=g('fs-t')}}
function fnClick(b,d){const P=S.fp,Rn=()=>(render(true),true),day=v=>{const n=parseInt(v,10);return n>=1&&n<=31?n:null};
  if(d.fnseg){W.fseg=d.fnseg;W.fed=null;W.form=null;return Rn()}
  if(d.fneye){try{localStorage.setItem('hs:fhide',fnHide()?'0':'1')}catch(e){}return Rn()}
  if(d.fny){W.fy=fnYear()+(+d.fny);return Rn()}
  if(d.fncancel){W.fed=null;W.fdr=null;return Rn()}
  if(d.fned){if(!fnMine(P))return true;W.fed=d.fned;
    if(d.fned==='acc')W.fdr=(fnD(P).accounts||[]).map(a=>({k:fnKind(a),n:a.n,bal:fnAmt(a),st:a.st||'',due:a.due||''}));
    else{const sv=fnD(P).sv||{},y=fnYear();W.fdr={r:MN.map((m,i)=>{const o=sv[y+'-'+pad(i+1)]||{};return{i:o.i??'',s:o.s??''}}),t:+fnD(P).svt||20}}
    return Rn()}
  if(d.fnadd){fnRead();(W.fdr=W.fdr||[]).push({k:d.fnadd,n:'',bal:'',st:'',due:''});render(true);const e=document.getElementById('fa-n-'+(W.fdr.length-1));if(e)e.focus();return true}
  if(d.fndel){fnRead();W.fdr.splice(+d.fndel,1);return Rn()}
  if(d.fnsave){if(!fnMine(P))return true;fnRead();const D=wdoc('fin-'+P,{budget:{},accounts:[]});
    if(W.fed==='acc'){const out=[];for(const r of W.fdr||[]){if(!r.n)continue;const v=numIn(r.bal);if(Number.isNaN(v)){toast('Baki '+r.n+' mesti nombor.');return true}
        const a={n:r.n,k:r.k,bal:r.k==='cc'?-Math.abs(v||0):(v||0)};if(r.k==='cc'){const s=day(r.st),du=day(r.due);if(s)a.st=s;if(du)a.due=du}out.push(a)}
      D.accounts=out}
    else if(W.fed==='sv'){const y=fnYear(),sv=Object.assign({},D.sv),R=W.fdr||{r:[]};   /* salinan: satu bulan salah = tiada apa berubah */
      for(let i=0;i<12;i++){const a=numIn(R.r[i].i),s=numIn(R.r[i].s);if(Number.isNaN(a)||Number.isNaN(s)){toast('Bulan '+MN[i]+': masukkan nombor sahaja.');return true}
        const k=y+'-'+pad(i+1);if(a==null&&s==null)delete sv[k];else{sv[k]={};if(a!=null)sv[k].i=a;if(s!=null)sv[k].s=s}}
      const t=parseInt(R.t,10);if(t>0&&t<100)D.svt=t;D.sv=sv}
    wsave('fin-'+P);W.fed=null;W.fdr=null;toast('Disimpan.');return Rn()}
  return false}
