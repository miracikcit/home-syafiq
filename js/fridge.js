/* In My Fridge (2 Dis 2026, lakaran https://claude.ai/artifact/JqwMWUVKM9mXsTgd4de5gt). Tab kedua dalam Menu (W.mtab 'fridge').
   Keputusan Mira: scan resit dari app DAN Telegram (caption RESIT); TIADA notifikasi, amaran = kad "Guna dulu" dalam Menu;
   amaran 3 hari sebelum tarikh; pantry disimpan tanpa amaran tarikh; gaya ikut tab resepi.
   Data: well/fridge {items:[{id,n,q,loc f|z|p,b beli,x guna sebelum ('' = tiada),src}], life:{kunci:hari} pilihan Mira, log:[{n,d,k habis|buang}], done:{id resit:1}}
         well/fr-q {q:[{id,t,img (fail Drive) atau tg (fail Telegram),w}]}  barisan resit  ->  Mac mini fridge_read.py (OCR percuma + Haiku)
         well/fr-r {r:{id:{st ok|x,shop,d,items:[{n,q,food,rm}],tok,msg,t}}}   hasil; tiada apa masuk peti tanpa Mira tekan Simpan.
   Tarikh, amaran, cadangan resepi, tolak bahan lepas masak: 0 token. */
const FR={add:'',sel:'',busy:false,msg:'',off:{}};
const FR_WARN=3;
const FR_LOC=[['f','Peti sejuk'],['z','Sejuk beku'],['p','Pantry']];
/* [corak, hari dalam peti sejuk, hari sejuk beku, tempat lalai]; 0 = ikut tarikh bungkusan (Mira isi) */
const FR_LIFE=[
 [/nugget|frozen|sejuk beku|aiskrim|ais krim|paratha|karipap frozen/,0,90,'z'],
 [/ayam|itik|kisar|ikan|udang|sotong|kerang|ketam|lala|seafood|salmon|siakap|kembung|bilis basah/,2,90,'f'],
 [/daging|lembu|kambing|tulang|batang pinang/,3,180,'f'],
 [/tauge|taugeh|daun sup|daun bawang|daun ketumbar|pudina|kesum|selasih|kucai|daun kari/,3,0,'f'],
 [/cendawan|strawberi|strawberry|anggur|betik|tembikai|mangga/,5,0,'f'],
 [/sawi|bayam|kangkung|salad|kailan|pak choy|pakchoy|sayur|pucuk|ulam/,5,0,'f'],
 [/tauhu|tofu|tempe|fishcake|kek ikan|fish ?ball|bebola|santan|mee kuning|kuey ?teow|yong tau/,3,30,'f'],
 [/sosej|sosis|hotdog|burger/,7,60,'f'],
 [/lobak|kobis|kubis|brokoli|kacang|terung|bendi|timun|tomato|cili|lada benggala|capsicum|labu|jagung|peria|petola|limau|lemon|epal|oren|pear|kiwi/,10,0,'f'],
 [/telur/,21,0,'f'],
 [/susu|yogurt|yoghurt|keju|cheese|krim|cream|mentega|butter|roti|tortilla|jus/,0,0,'f'],
 [/pisang/,4,0,'p']];
const frDoc=()=>wdoc('fridge',{items:[]});
const frItems=()=>(WL().fridge||{}).items||[];
const frWho=()=>(window.HS&&HS.who&&HS.who())||'';
const frPlus=(d,n)=>{const t=new Date(d+'T12:00');t.setDate(t.getDate()+n);return iso(t)};
const frD=d=>d?dm(new Date(d+'T12:00')):'';
const frLeft=x=>x.x?Math.round((new Date(x.x+'T12:00')-new Date(TODAY+'T12:00'))/864e5):null;
function frGuess(n,loc){const s=String(n||'').toLowerCase(),r=FR_LIFE.find(z=>z[0].test(s)),L=((WL().fridge||{}).life)||{},k=ingKey(n);
  const l=loc||(r?r[3]:'p');let days=l==='z'?(r&&r[2])||90:l==='f'?(r?r[1]:0):0;if(l==='f'&&L[k])days=L[k];
  return{loc:l,days,x:days?frPlus(TODAY,days):'',ask:l==='f'&&!!r&&!days,fresh:!!r}}
function frNew(n,q,src){const g=frGuess(n),D=frDoc();D.items=D.items||[];D.items.unshift({id:newId(),n:String(n).trim().slice(0,60),q:String(q||'').trim().slice(0,30),loc:g.loc,b:TODAY,x:g.x,src:src||'',by:frWho()})}
const frSoon=()=>frItems().filter(x=>x.loc!=='p'&&x.x&&frLeft(x)<=FR_WARN).sort((a,b)=>frLeft(a)-frLeft(b));
const frSame=(a,b)=>{const x=ingKey(a),y=ingKey(b);return x.length>2&&y.length>2&&(x===y||x.includes(y)||y.includes(x))};
const frHas=n=>frItems().find(x=>frSame(x.n,n));
/* resepi dari buku resepi yang guna bahan nak rosak: paling banyak bahan nak rosak dulu, kemudian paling sikit bahan kurang */
function frSuggest(){const soon=frSoon(),pan=menuDoc().pantry||[],out=[];
  (menuDoc().items||[]).forEach((x,i)=>{if(x.cat==='Makan luar'||!(x.ing||[]).length)return;const use=soon.filter(s=>x.ing.some(g=>frSame(s.n,g.n)));
    const miss=x.ing.filter(g=>g.n!=='?'&&!frHas(g.n)&&!pan.includes(ingKey(g.n))&&!WSTAPLE.test(String(g.n).trim()));
    const have=x.ing.filter(g=>frHas(g.n)).length;if(soon.length?use.length:have>=2)out.push({x,i,use,miss,have})});
  return out.sort((a,b)=>b.use.length-a.use.length||a.miss.length-b.miss.length||b.have-a.have).slice(0,3)}
const frPill=x=>{const l=frLeft(x);return l==null?(frGuess(x.n,x.loc).ask?'<span class="frp q">isi tarikh</span>':''):`<span class="frp ${l<=0?'r':l<=FR_WARN?'y':'g'}">${l<0?'lepas '+(-l)+' hari':l===0?'hari ni':l+' hari'}</span>`};
const frRow=x=>`<div class="frit"><button class="frhd" data-fr="sel|${x.id}" aria-expanded="${FR.sel===x.id}">${wfood(x.n,34)}<span class="nm"><span class="cute">${esc(x.n)}</span><small>${[x.q,x.b?'beli '+frD(x.b):''].filter(Boolean).map(esc).join(' · ')}</small></span>${frPill(x)}</button>${FR.sel===x.id?frEdit(x):''}</div>`;
function frEdit(x){return`<div class="fred"><div class="chips">${FR_LOC.map(l=>`<button class="pill" data-fr="loc|${x.id}|${l[0]}" aria-pressed="${x.loc===l[0]}">${l[1]}</button>`).join('')}</div>
  <label class="fl">Guna sebelum<input class="txt" type="date" id="frx-${x.id}" data-frx="${x.id}" value="${esc(x.x||'')}"></label>
  <div class="racts"><button class="sedit on" data-fr="gone|${x.id}|habis">Dah habis</button><button class="sedit" data-fr="gone|${x.id}|buang">Buang (rosak)</button>${x.loc==='f'?`<button class="sedit" data-fr="loc|${x.id}|z">❄ Bekukan</button>`:''}</div></div>`}
function frSugHtml(S2,full){return S2.map(s=>`<div class="frsg"><span class="nm"><span class="cute">${esc(s.x.n)}</span><small>${s.use.length?'Guna: '+s.use.map(u=>esc(u.n)+' ('+(frLeft(u)<=0?'hari ni':frLeft(u)+' hari')+')').join(', ')+' · ':''}${s.miss.length?'kurang '+s.miss.length+' bahan':'semua bahan lain ada'}</small></span><span class="frsga"><button class="sedit on" data-setmenu="${s.i}">Jadi menu</button>${full&&s.miss.length?`<button class="sedit" data-fr="groc|${s.i}">＋ Checklist</button>`:''}</span></div>`).join('')}
/* tab di atas halaman Menu */
function frTabs(){const n=frSoon().length+frPend().length;return`<div class="mtabs" role="tablist"><button role="tab" data-mtab="menu" aria-selected="${W.mtab!=='fridge'}">Menu &amp; resepi</button><button role="tab" data-mtab="fridge" aria-selected="${W.mtab==='fridge'}">In My Fridge${n?`<i class="bkn">${n}</i>`:''}</button></div>`}
/* kad comel dalam Menu hari ini: bahan nak rosak + cadangan menu (ganti notifikasi, Mira 2 Dis) */
function frSoonCard(){const soon=frSoon();if(!soon.length)return'';const sg=frSuggest().filter(s=>s.use.length).slice(0,2);
  return`<div class="card frsoon" data-ck="frsoon"><span class="stk s1">${wfood(soon[0].n,40)}</span><div class="head"><h2>Guna dulu</h2><button class="sedit" data-mtab="fridge">Buka peti</button></div>
   <div class="ings">${soon.slice(0,8).map(x=>`<span class="fr${frLeft(x)<=0?'r':'y'}">${esc(x.n)} · ${frLeft(x)<0?'dah lepas':frLeft(x)===0?'hari ni':frLeft(x)+' hari'}</span>`).join('')}</div>
   ${sg.length?`<p class="dayh">Masak ni dulu</p>`+frSugHtml(sg):`<p class="note">Tiada resepi dalam buku resepi yang guna bahan ni. Cari satu dan hantar link ke Telegram.</p>`}${wrow('pot,heart,sparkle,flower,star')}</div>`}
/* lepas tekan "Dah masak": bahan mana yang dah habis? */
function frAfterCook(x){const ids=frItems().filter(it=>(x.ing||[]).some(g=>frSame(it.n,g.n))).map(it=>it.id);if(ids.length){W.frcook={n:x.n,ids};FR.off={}}}
function frCookCard(){const c=W.frcook;if(!c)return'';const its=frItems().filter(x=>c.ids.includes(x.id));if(!its.length){W.frcook=null;return''}
  return`<div class="card frsoon" data-ck="frcook"><div class="head"><h2>Lepas masak</h2></div><p class="note">Kau masak <b>${esc(c.n)}</b>. Bahan mana yang dah habis?</p>
   <div class="chips frwrap">${its.map(x=>`<button class="pill" data-fr="ctog|${x.id}" aria-pressed="${!FR.off[x.id]&&x.loc==='f'||FR.off[x.id]===1}">${esc(x.n)}</button>`).join('')}</div>
   <div class="racts"><button class="sedit on" data-fr="cdone">Kemas kini peti</button><button class="sedit" data-fr="cskip">Langkau</button></div></div>`}
const frCookOn=x=>FR.off[x.id]===1||(FR.off[x.id]==null&&x.loc==='f');
/* resit */
const frQ=()=>((WL()['fr-q']||{}).q)||[];
const frR=()=>((WL()['fr-r']||{}).r)||{};
const frPend=()=>{const dn=(WL().fridge||{}).done||{},R=frR();return frQ().filter(q=>R[q.id]&&!dn[q.id])};
const frWait=()=>{const R=frR();return frQ().filter(q=>!R[q.id]&&Date.now()-q.t<864e5)};
function frReceipt(q){const r=frR()[q.id];if(r.st!=='ok'||!(r.items||[]).length)return`<div class="card" data-ck="frrc"><div class="head"><h2>Resit</h2></div><p class="note">⚠️ ${esc(r.msg||'Resit tak dapat dibaca. Snap semula dengan cahaya terang.')}</p><div class="racts"><button class="sedit" data-fr="rdrop|${q.id}">Okay</button></div></div>`;
  const on=(it,i)=>FR.off[q.id+i]==null?!!it.food:FR.off[q.id+i]===1,n=r.items.filter(on).length;
  return`<div class="card" data-ck="frrc"><div class="head"><h2>Resit${r.shop?' '+esc(r.shop):''}</h2>${wtok(r.tok?BL_TIER(r.tok):'')}</div><p class="note">Semak dulu. Tekan untuk buang atau masukkan sesuatu barang.</p>
   ${r.items.map((it,i)=>{const g=frGuess(it.n);return`<button class="frck" data-fr="rtog|${q.id}|${i}" aria-pressed="${on(it,i)}"><i>${on(it,i)?'✓':''}</i><span class="nm">${esc(it.n)}${it.q?' <small>'+esc(it.q)+'</small>':''}<small>${it.food?FR_LOC.find(l=>l[0]===g.loc)[1]+(g.x?' · guna sebelum '+frD(g.x):g.ask?' · ikut tarikh bungkusan':''):'bukan bahan masak'}</small></span></button>`}).join('')}
   <div class="racts"><button class="sedit on" data-fr="rsave|${q.id}">Simpan ${n} bahan</button><button class="sedit" data-fr="rdrop|${q.id}">Buang resit</button></div></div>`}
async function frScan(){const inp=document.createElement('input');inp.type='file';inp.accept='image/*';
  inp.onchange=async()=>{const f=(inp.files||[])[0];if(!f)return;FR.busy=true;FR.msg='';render(true);
    try{const A=await window.claude.use('assets'),sm=typeof blShrink==='function'?await blShrink(f):f,r=await A.upload(sm);
      const Q=wdoc('fr-q',{q:[]});Q.q=Q.q||[];Q.q.push({id:newId(),t:Date.now(),img:r.id,w:frWho()});Q.q=Q.q.slice(-30);wsave('fr-q');FR.add='';FR.msg='Resit dihantar. Mac mini baca dalam beberapa minit.'}
    catch(e){FR.msg='Tak dapat hantar resit. Cuba lagi.'}
    FR.busy=false;render(true)};inp.click()}
const frCk=()=>(((S.lists||{}).checklist||{}).items||[]).map((z,i)=>[z,i]).filter(([z])=>z.done&&/^Beli: /.test(z.n)&&!z.fr);
function frAddPanel(){const a=FR.add;if(!a)return'';
  let h=`<div class="fradd"><div class="racts"><button class="sedit ${a==='scan'?'on':''}" data-fr="scan" ${FR.busy?'disabled':''}>${FR.busy?'Menghantar…':'📷 Scan resit'} ${wtok('lo')}</button><button class="sedit ${a==='ck'?'on':''}" data-fr="add|ck">✓ Dari Checklist</button><button class="sedit ${a==='man'?'on':''}" data-fr="add|man">✎ Taip sendiri</button></div>`;
  if(a==='man')h+=`<div class="form">${wfl('Bahan',wIn('fr-n','cth Ayam paha'))}${wfl('Kuantiti (pilihan)',wIn('fr-q','cth 1 kg'))}</div><div class="racts"><button class="sedit on" data-fr="msave">Simpan</button></div>`;
  if(a==='ck'){const L=frCk();h+=L.length?`<p class="note">Barang "Beli" yang dah ditick dalam Checklist:</p>`+L.map(([z,i])=>`<button class="frck" data-fr="ktog|${i}" aria-pressed="${!FR.off['k'+i]}"><i>${FR.off['k'+i]?'':'✓'}</i><span class="nm">${esc(z.n.slice(6))}</span></button>`).join('')+`<div class="racts"><button class="sedit on" data-fr="ksave">Masuk peti</button></div>`:`<p class="note">Tiada barang "Beli" yang dah ditick. Barang ni masuk Checklist bila kau tetapkan menu.</p>`}
  if(a==='scan'||a==='1')h+=`<p class="note">Resit juga boleh dihantar ke Telegram keluarga dengan caption <b>RESIT</b>.</p>`;
  return h+`</div>`}
function vFridge(){const its=frItems(),soon=frSoon(),sg=frSuggest(),lg=((WL().fridge||{}).log||[]).filter(l=>String(l.d).slice(0,7)===TODAY.slice(0,7));
  let h=`<div class="card" data-ck="frmain"><span class="stk s1">${wfood('sayur',40)}</span><div class="head"><h2>In My Fridge</h2><button class="sedit on" data-fr="add|${FR.add?'':'1'}">${FR.add?'Tutup':'＋ Tambah'}</button></div>`+frAddPanel()+(FR.msg?`<p class="note">${esc(FR.msg)}</p>`:'')+
   frWait().map(()=>`<p class="note">⏳ Resit sedang dibaca oleh Mac mini…</p>`).join('')+
   (its.length?`<p class="cute ctr">${its.length} bahan · ${soon.length?soon.length+' perlu guna dulu':'semua masih elok'}</p>`:`<p class="note">Peti masih kosong. Tekan ＋ Tambah: scan resit, ambil dari Checklist, atau taip sendiri.</p>`)+wrow('heart,pot,flower,star,sparkle,heart')+`</div>`;
  h+=frPend().map(frReceipt).join('');
  if(soon.length)h+=`<div class="card frsoon" data-ck="frguna"><div class="head"><h2>Guna dulu</h2></div>${soon.map(frRow).join('')}</div>`;
  if(sg.length)h+=`<div class="card" data-ck="frsug"><div class="head"><h2>${soon.length?'Masak ni dulu':'Boleh masak'}</h2></div>${frSugHtml(sg,true)}</div>`;
  FR_LOC.forEach(l=>{const L=its.filter(x=>x.loc===l[0]&&!soon.includes(x)).sort((a,b)=>(frLeft(a)==null?9e9:frLeft(a))-(frLeft(b)==null?9e9:frLeft(b)));if(L.length)h+=`<div class="card" data-ck="fr${l[0]}"><div class="head"><h2>${l[1]}</h2><span class="note">${L.length}</span></div>${L.map(frRow).join('')}</div>`});
  if(lg.length)h+=`<p class="note ctr">Bulan ni: ${lg.filter(l=>l.k==='habis').length} bahan habis dimasak, ${lg.filter(l=>l.k==='buang').length} dibuang.</p>`;
  return h}
function frGone(D,x,k){D.items=D.items.filter(z=>z.id!==x.id);D.log=(D.log||[]).concat([{n:x.n,d:TODAY,k}]).slice(-200)}
function frClick(b,d){if(d.mtab){W.mtab=d.mtab==='fridge'?'fridge':'';FR.sel='';return render(true),true}
  if(d.fr==null)return false;const[a,x,y]=d.fr.split('|'),R=()=>(render(true),true),D=frDoc(),sv=()=>wsave('fridge'),it=(D.items||[]).find(z=>z.id===x),val=id=>{const e=document.getElementById(id);return e?e.value.trim():''};
  D.items=D.items||[];
  if(a==='add'){FR.add=x||'';FR.off={};FR.msg='';return R()}
  if(a==='scan'){FR.add='scan';frScan();return true}
  if(a==='sel'){FR.sel=FR.sel===x?'':x;return R()}
  if(a==='msave'){const n=val('fr-n');if(!n){toast('Isi nama bahan dulu.');return true}frNew(n,val('fr-q'),'manual');sv();FR.add='';toast('Masuk peti.');return R()}
  if(a==='ktog'){FR.off['k'+x]=!FR.off['k'+x];return R()}
  if(a==='ksave'){let n=0;frCk().forEach(([z,i])=>{if(FR.off['k'+i])return;const m=z.n.slice(6).match(/^(.*?)(?:\s*\(([^)]*)\))?$/);frNew(m[1],m[2]||'','ck');z.fr=1;n++});if(n){sv();save('lists','checklist')}FR.add='';FR.off={};toast(n+' bahan masuk peti.');return R()}
  if(a==='loc'&&it){it.loc=y;const g=frGuess(it.n,y);it.x=g.x;sv();return R()}
  if(a==='gone'&&it){frGone(D,it,y);sv();FR.sel='';toast(y==='buang'?'Direkod sebagai dibuang.':'Dah habis.');return R()}
  if(a==='groc'){const r=(menuDoc().items||[])[+x];if(!r)return R();const C=S.lists.checklist=S.lists.checklist||{title:'Checklist',items:[]},pan=menuDoc().pantry||[];C.items=C.items||[];let n=0;
    r.ing.forEach(g=>{const nm=String(g.n||'').trim(),k=ingKey(nm);if(!k||nm==='?'||frHas(nm)||pan.includes(k)||WSTAPLE.test(nm)||C.items.some(z=>!z.done&&/^Beli: /.test(z.n)&&ingKey(z.n.slice(6).replace(/\s*\(.*$/,''))===k))return;const q=ingQ(g.q);C.items.push({n:'Beli: '+nm.replace(/^./,c=>c.toUpperCase())+(q?' ('+q+')':''),done:false,for:''});n++});
    if(n)save('lists','checklist');toast(n?n+' bahan masuk Checklist.':'Semua dah ada dalam Checklist.');return R()}
  if(a==='ctog'){const z=frItems().find(q=>q.id===x);if(z)FR.off[x]=frCookOn(z)?0:1;return R()}
  if(a==='cskip'){W.frcook=null;return R()}
  if(a==='cdone'){const c=W.frcook;if(c){let n=0;D.items.filter(z=>c.ids.includes(z.id)&&frCookOn(z)).forEach(z=>{frGone(D,z,'habis');n++});if(n)sv();toast(n?n+' bahan ditolak dari peti.':'Tiada perubahan.')}W.frcook=null;FR.off={};return R()}
  if(a==='rtog'){const r=frR()[x],itx=r&&r.items[+y];if(itx){const k=x+y,on=FR.off[k]==null?!!itx.food:FR.off[k]===1;FR.off[k]=on?0:1}return R()}
  if(a==='rsave'||a==='rdrop'){const r=frR()[x];let n=0;if(a==='rsave'&&r)(r.items||[]).forEach((itx,i)=>{const k=x+i,on=FR.off[k]==null?!!itx.food:FR.off[k]===1;if(on){frNew(itx.n,itx.q,'resit');n++}});
    D.done=D.done||{};D.done[x]=1;const ks=Object.keys(D.done);if(ks.length>60)ks.slice(0,ks.length-60).forEach(k=>delete D.done[k]);sv();FR.off={};if(a==='rsave')toast(n+' bahan masuk peti.');return R()}
  return R()}
/* tukar tarikh "guna sebelum": simpan, dan ingat pilihan Mira untuk bahan tu (life) */
document.addEventListener('change',e=>{const t=e.target,id=t&&t.dataset&&t.dataset.frx;if(!id)return;const D=frDoc(),x=(D.items||[]).find(z=>z.id===id);if(!x)return;x.x=t.value||'';
  if(x.x&&x.loc==='f'&&x.b){const n=Math.round((new Date(x.x+'T12:00')-new Date(x.b+'T12:00'))/864e5);if(n>0&&n<120){D.life=D.life||{};D.life[ingKey(x.n)]=n}}wsave('fridge');render(true)});
