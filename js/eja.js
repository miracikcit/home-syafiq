/* ===== EJA HERO: game ejaan Maliq (5 Dis 2026, Mira) =====
 * Tekan huruf untuk isi kotak kosong, tekan Semak. 9 perkataan satu pusingan.
 * BM + English selang-seli ikut hari. Senarai siap (0 token). Tiada Hero Points KECUALI pusingan extra lepas latihan (+2, EJ.bn, kata.js; Mira 9 Dis).
 * Perkataan salah diulang dalam pusingan seterusnya. Data: well/p-maliq-ej {m:{lg|w:kali salah}, d:{tarikh:{lg,sc,n,k}}} */
const EJ_W={
 en:[['cat','🐱','kucing'],['dog','🐶','anjing'],['sun','☀️','matahari'],['fish','🐟','ikan'],['bird','🐦','burung'],['tree','🌳','pokok'],['book','📘','buku'],['milk','🥛','susu'],['cake','🍰','kek'],['ball','⚽','bola'],
  ['moon','🌙','bulan'],['star','⭐','bintang'],['frog','🐸','katak'],['duck','🦆','itik'],['rain','🌧️','hujan'],['ship','🚢','kapal'],['bike','🚲','basikal'],['door','🚪','pintu'],['hand','✋','tangan'],['foot','🦶','kaki'],
  ['apple','🍎','epal'],['house','🏠','rumah'],['chair','🪑','kerusi'],['table','🍽️','meja'],['water','💧','air'],['happy','😀','gembira'],['think','🤔','fikir'],['sleep','😴','tidur'],['smile','😊','senyum'],['train','🚆','kereta api'],
  ['plane','✈️','kapal terbang'],['truck','🚚','lori'],['clock','🕒','jam'],['bread','🍞','roti'],['grape','🍇','anggur'],['lemon','🍋','lemon'],['tiger','🐯','harimau'],['horse','🐴','kuda'],['sheep','🐑','biri-biri'],['snake','🐍','ular'],
  ['robot','🤖','robot'],['heart','❤️','hati'],['cloud','☁️','awan'],['flower','🌸','bunga'],['school','🏫','sekolah'],['friend','🧑‍🤝‍🧑','kawan'],['mother','👩','ibu'],['father','👨','bapa'],['banana','🍌','pisang'],['orange','🍊','oren'],
  ['rocket','🚀','roket'],['rabbit','🐰','arnab'],['monkey','🐒','monyet'],['turtle','🐢','penyu'],['garden','🌷','taman'],['pencil','✏️','pensel'],['window','🪟','tingkap'],['jump','🤸','lompat'],['swim','🏊','berenang'],['read','📖','baca'],
  ['write','✍️','tulis'],['green','🟢','hijau'],['yellow','🟡','kuning'],['purple','🟣','ungu'],['brown','🟤','coklat'],['seven','7️⃣','tujuh'],['eight','8️⃣','lapan'],['three','3️⃣','tiga'],['hero','🦸','wira'],['brave','🦁','berani'],
  ['strong','💪','kuat'],['fast','⚡','laju'],['big','🐘','besar'],['small','🐜','kecil'],['hot','🔥','panas'],['cold','🧊','sejuk'],['egg','🥚','telur'],['bed','🛏️','katil'],['cup','☕','cawan'],['hat','🎩','topi']],
 ms:[['ikan','🐟','fish'],['kucing','🐱','cat'],['ayam','🐔','chicken'],['buku','📘','book'],['bola','⚽','ball'],['pokok','🌳','tree'],['rumah','🏠','house'],['kereta','🚗','car'],['bulan','🌙','moon'],['bintang','⭐','star'],
  ['hujan','🌧️','rain'],['awan','☁️','cloud'],['bunga','🌸','flower'],['epal','🍎','apple'],['pisang','🍌','banana'],['susu','🥛','milk'],['roti','🍞','bread'],['nasi','🍚','rice'],['telur','🥚','egg'],['air','💧','water'],
  ['meja','🍽️','table'],['kerusi','🪑','chair'],['pintu','🚪','door'],['tingkap','🪟','window'],['katil','🛏️','bed'],['jam','🕒','clock'],['kasut','👟','shoes'],['baju','👕','shirt'],['topi','🧢','cap'],['beg','🎒','bag'],
  ['pensel','✏️','pencil'],['sekolah','🏫','school'],['cikgu','🧑‍🏫','teacher'],['kawan','🧑‍🤝‍🧑','friend'],['ibu','👩','mother'],['bapa','👨','father'],['adik','👶','younger sibling'],['gajah','🐘','elephant'],['harimau','🐯','tiger'],['arnab','🐰','rabbit'],
  ['monyet','🐒','monkey'],['katak','🐸','frog'],['burung','🐦','bird'],['ular','🐍','snake'],['kuda','🐴','horse'],['lembu','🐄','cow'],['itik','🦆','duck'],['penyu','🐢','turtle'],['kapal','🚢','ship'],['roket','🚀','rocket'],
  ['basikal','🚲','bicycle'],['lori','🚚','truck'],['matahari','☀️','sun'],['gembira','😀','happy'],['sedih','😢','sad'],['tidur','😴','sleep'],['makan','🍽️','eat'],['minum','🥤','drink'],['lari','🏃','run'],['lompat','🤸','jump'],
  ['baca','📖','read'],['tulis','✍️','write'],['senyum','😊','smile'],['fikir','🤔','think'],['berani','🦁','brave'],['kuat','💪','strong'],['laju','⚡','fast'],['besar','🐘','big'],['kecil','🐜','small'],['panas','🔥','hot'],
  ['sejuk','🧊','cold'],['merah','🔴','red'],['biru','🔵','blue'],['hijau','🟢','green'],['kuning','🟡','yellow'],['satu','1️⃣','one'],['dua','2️⃣','two'],['tiga','3️⃣','three'],['wira','🦸','hero'],['robot','🤖','robot']]};
const EJ_N=9,EJ_LG={en:{nm:'English',say:'en'},ms:{nm:'Bahasa Melayu',say:'ms'}};
const EJ={v:null,lg:'en',q:[],i:0,fill:[],ch:[],used:[],res:null,sc:0,miss:[]};
const ejToday=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const ejSim=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&/[?&](bxsim|ejsim)=1/.test(location.search);
const ejMe=()=>(wkid()&&wme()==='maliq')||ejSim;
const ejD=()=>WL()['p-maliq-ej']||{};
function ejW(){const P=wdoc('p-maliq-ej',{});P.m=P.m||{};P.d=P.d||{};return P}
const ejLgOf=t=>(Math.floor(new Date(t+'T12:00').getTime()/864e5)%2)?'ms':'en';
function ejRnd(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function ejShuf(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* pilih 9: perkataan salah dulu (sampai 3), selebihnya rawak */
function ejPick(lg){const r=ejRnd(Date.now()),m=ejD().m||{},bank=EJ_W[lg];
  const miss=bank.filter(w=>m[lg+'|'+w[0]]>0).slice(0,3),rest=ejShuf(bank.filter(w=>!miss.includes(w)),r);
  return ejShuf(miss.concat(rest.slice(0,EJ_N-miss.length)),r)}
/* kotak kosong: 1 untuk ≤3 huruf, 2 untuk 4–6, 3 untuk 7+ ; pilihan = huruf hilang + 1–2 pengacau */
function ejSetup(){const w=EJ.q[EJ.i][0],r=ejRnd(Date.now()+EJ.i),L=[...w],nb=L.length<=3?1:L.length<=6?2:3;
  const idx=ejShuf(L.map((_,i)=>i).filter(i=>L[i]!==' '&&L[i]!=='-'),r).slice(0,nb).sort((a,b)=>a-b);
  const az='abcdefghijklmnopqrstuvwxyz',miss=idx.map(i=>L[i]),ext=[];
  while(ext.length<(nb===1?2:nb===2?1:2)){const c=az[Math.floor(r()*26)];if(!miss.includes(c)&&!ext.includes(c))ext.push(c)}
  EJ.blank=idx;EJ.fill=idx.map(()=>null);EJ.ch=ejShuf(miss.concat(ext),r);EJ.used=EJ.ch.map(()=>false);EJ.res=null}
function ejTile(me){const t=(ejD().d||{})[ejToday()],lg=ejLgOf(ejToday());
  return`<button class="apworld ejtile" data-ej="${me?'open':'pv'}" style="background:#FFE3A8"><span class="apic dremo">🔤</span><b>Eja Hero</b><small>${t?'Hari ni '+t.sc+' / '+t.n+' ⭐':'Hari ni: '+EJ_LG[lg].nm}</small>${typeof apBar==='function'?apBar(t?100:0,'#E8443A'):''}</button>`}
const ejEl=()=>document.getElementById('ejv');
function ejOpen(bn){if(!ejMe()){toast('Eja Hero dimainkan di tablet Maliq.');return}
  EJ.bn=typeof bn==='string'?bn:'';EJ.won=0;EJ.t=ejToday();EJ.lg=ejLgOf(EJ.t);EJ.q=ejPick(EJ.lg);EJ.i=0;EJ.sc=0;EJ.miss=[];ejSetup();
  let el=ejEl();if(!el){el=document.createElement('div');el.id='ejv';el.className='blv ejv';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.appendChild(el);
    el.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(b&&b.dataset.ejx&&!b.disabled)ejAct(b.dataset.ejx)})}
  EJ.v='q';ejDraw();setTimeout(()=>ejSay(),300)}
function ejClose(){try{speechSynthesis.cancel()}catch(_){}const el=ejEl();if(el)el.remove();EJ.v=null;render(true)}
function ejSay(){const w=EJ.q[EJ.i];if(!w||!ejEl()||EJ.v!=='q')return;if(typeof hrSay==='function')hrSay(w[0],null,1,EJ_LG[EJ.lg].say)}
function ejHero(m){return typeof blHero==='function'?blHero(m,'ejh'):''}
function ejDraw(){const el=ejEl();if(!el)return;const top=`<div class="ejtop"><button class="ejx" data-ejx="close" aria-label="Tutup">✕</button><span>Soalan ${Math.min(EJ.i+1,EJ_N)} / ${EJ_N}</span>${EJ.v==='done'?'':ktTag(EJ.bn)}<span class="ejsc">⭐ ${EJ.sc}</span></div>`;
  if(EJ.v==='done'){const all=EJ.sc===EJ_N;
    el.innerHTML=top+`<div class="ejcard ejdone">${ejHero('cheer')}<div class="ejbig">${all?'🏆':EJ.sc>=6?'🎉':'💪'}</div><h2>${all?'SEMPURNA, HERO!':EJ.sc>=6?'HEBAT!':'CUBA LAGI, HERO!'}</h2>
     <div class="ejstars">${Array.from({length:EJ_N},(_,i)=>`<i class="${i<EJ.sc?'on':''}">★</i>`).join('')}</div>${EJ.won?`<span class="ktwon">+${KT_PT} HERO POINTS</span>`:''}<p class="ejmsg">${EJ.sc} / ${EJ_N} betul</p>
     ${EJ.miss.length?`<p class="ejmsg">Latih lagi: ${EJ.miss.map(w=>`<b>${esc(w[1])} ${esc(w[0])}</b>`).join(' · ')}</p>`:''}
     ${EJ.bn&&ktOut('tp').includes(EJ.bn)?`<button class="ejgo ejtp" data-ejx="tp">${ktIc('topeng')}TOPENG KATA +${KT_PT} LAGI</button>`:''}<div class="ejrow"><button class="ejgo" data-ejx="again">🔁 MAIN LAGI</button><button class="ejgo2" data-ejx="close">SELESAI</button></div></div>`;return}
  const w=EJ.q[EJ.i],L=[...w[0]];let bi=0;
  const slots=L.map((c,i)=>{if(!EJ.blank.includes(i))return c===' '?'<span class="ejsp"></span>':`<span class="ejl">${esc(c)}</span>`;const k=bi++,f=EJ.fill[k];
    const cls=EJ.res==null?'':EJ.res?'ok':'no';return`<button class="ejbox ${f!=null?'full':''} ${cls}" data-ejx="un|${k}" ${EJ.res!=null?'disabled':''}>${f!=null?esc(EJ.ch[f]):''}</button>`}).join('');
  const full=EJ.fill.every(x=>x!=null);
  el.innerHTML=top+`<div class="ejcard"><div class="ejemo">${w[1]}</div><p class="ejmean">= ${esc(w[2])}</p>
   <button class="ejsay" data-ejx="say">🔊 Dengar</button><div class="ejword">${slots}</div>
   ${EJ.res==null?`<div class="ejch">${EJ.ch.map((c,i)=>`<button class="ejk" data-ejx="pk|${i}" ${EJ.used[i]?'disabled':''}>${esc(c)}</button>`).join('')}</div>
    <button class="ejgo" data-ejx="chk" ${full?'':'disabled'}>✓ SEMAK</button>`
   :`<div class="ejfb ${EJ.res?'ok':'no'}">${ejHero(EJ.res?'cheer':'point')}<div><b>${EJ.res?['BETUL!','POWER!','HEBAT, HERO!'][EJ.i%3]:'Hampir!'}</b><span>${EJ.res?'':'Ejaan betul: '}<em>${esc(w[0])}</em></span></div></div>
    <button class="ejgo" data-ejx="next">${EJ.i+1>=EJ_N?'TENGOK MARKAH ▶':'SETERUSNYA ▶'}</button>`}</div>`}
function ejAct(a){const[k,x]=a.split('|');
  if(k==='close')return ejClose();
  if(k==='say')return ejSay();
  if(k==='again')return ejOpen();
  if(k==='tp'){const r=EJ.bn;ejClose();return ktPlay(r)}
  if(k==='pk'){const s=EJ.fill.indexOf(null);if(s<0)return;EJ.fill[s]=+x;EJ.used[+x]=true;return ejDraw()}
  if(k==='un'){const f=EJ.fill[+x];if(f==null)return;EJ.used[f]=false;EJ.fill[+x]=null;return ejDraw()}
  if(k==='chk'){const w=EJ.q[EJ.i],L=[...w[0]];EJ.res=EJ.blank.every((p,j)=>EJ.ch[EJ.fill[j]]===L[p]);
    const P=ejW(),key=EJ.lg+'|'+w[0];
    if(EJ.res){EJ.sc++;if(P.m[key]){P.m[key]--;if(P.m[key]<=0)delete P.m[key]}}else{EJ.miss.push(w);P.m[key]=Math.min(3,(P.m[key]||0)+1)}if(!ejSim)wsave('p-maliq-ej');
    ejDraw();if(!EJ.res)setTimeout(ejSay,250);return}
  if(k==='next'){EJ.i++;if(EJ.i>=EJ_N){ejFinish();return}ejSetup();ejDraw();setTimeout(ejSay,250);const el=ejEl();if(el)el.scrollTop=0}}
function ejFinish(){const P=ejW(),t=EJ.t||ejToday(),o=P.d[t];if(!o||EJ.sc>=o.sc)P.d[t]={lg:EJ.lg,sc:EJ.sc,n:EJ_N,k:(o&&o.k||0)+1};else o.k=(o.k||0)+1;
  Object.keys(P.d).sort().slice(0,-60).forEach(d=>delete P.d[d]);if(!ejSim)wsave('p-maliq-ej');EJ.v='done';if(EJ.bn)EJ.won=ktClaim(EJ.bn,'ej');ejDraw();if(!ejSim&&!EJ.bn)cjAuto('eja','Eja Hero '+EJ.sc+'/'+EJ_N)}
function ejClick(b,d){if(!d.ej)return false;if(d.ej==='open'){ejOpen();return true}
  if(d.ej==='pv'){const D=ejD().d||{},ks=Object.keys(D).sort().slice(-7);toast(ks.length?'Eja Hero: '+ks.map(k=>D[k].sc+'/'+D[k].n).join(' · '):'Maliq belum main Eja Hero.');return true}return false}
