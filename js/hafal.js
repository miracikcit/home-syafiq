/* Pembaca Surah Hafalan Maliq (7 Dis 2026, Mira): gaya sama dengan pembaca Al-Waqiah (quran-kanak.js), disesuaikan untuk hafal.
   Setiap ayat 3 langkah: 1 Dengar (Arab tajwid, rumi, BM, EN) → 2 Susun perkataan → 3 Tutup = CUBA HAFAL (baca, tekan kotak ikut nombor, semak sendiri, boleh ulang semula) → ✓ DAH HAFAL.
   ★ Semua = seluruh surah, tutup / tunjuk, rakam, UJI SAYA. Tanda hafal = p-maliq-ap.ay (sama macam dulu), hanya bila surah 'now' dan tablet Maliq.
   Teks dari QKanak.muat (data mushaf Journal), tiada AI. Ayat Kursi = 2:255 dipotong ikut waqaf kepada 5 bahagian (teks asal dipotong, bukan ditaip). */
const HF={o:null,A:null,B:null,i:0,st:1,show:0,peek:{},hide:0,sus:null,err:0,ke:0,t:0,tm:0,sig:'',au:null,aut:0};
const HF_AK=[[0,12],[12,19],[19,26],[26,40],[40,50]];
const hfEl=()=>document.getElementById('hfrd');
const hfSt=()=>apSurOpen()[HF.o.ix];
const hfCan=()=>apMe()&&hfSt()==='now';
const hfBits=()=>apBits(HF.o.k,HF.o.a);
const hfAk=()=>HF.o.k==='ak';
const hfNo=i=>hfAk()?(i===HF.A.length-1?255:0):i+1;
function hfMix(L){L=L.slice();for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L}
/* julat setiap perkataan dalam teks ayat: [mula, tamat] */
function hfWords(x){const R=[];let p=0;x[0].split(' ').forEach(w=>{if(w)R.push([p,p+w.length]);p+=w.length+1});return R}
function hfKursi(x){const W=hfWords(x);if(W.length!==50)throw new Error('ayat kursi');
  const cut=(t,M)=>{const P=[0];for(const m of M){const k=t.indexOf(m,P[P.length-1]);if(k<0)return null;P.push(k)}return P.map((a,i)=>t.slice(a,P[i+1]).trim())};
  const ru=cut(x[2]||'',['lahoo maa','man zal',"ya'lamu","wasi'a"]),bm=cut(x[3]||'',['Yang memiliki','Tiada sesiapa','yang mengetahui','Luasnya']),en=cut(x[4]||'',['To Him belongs','Who is it','He knows','His Kursi']);
  return HF_AK.map(([a,b],i)=>{const m=W[a][0],n=W[b-1][1];return[x[0].slice(m,n),x[1].filter(z=>z[0]>=m&&z[0]<n).map(z=>[z[0]-m,Math.min(z[1],n)-m,z[2]]),ru?ru[i].replace(/;$/,''):x[2],bm?bm[i]:x[3],en?en[i]:x[4]]})}

function hfOpen(ix){const s=AP_SUR[ix];if(!s)return;if(hfEl())hfClose(1);QKanak.gaya();apStop();
  HF.o=Object.assign({ix},s);HF.A=HF.B=null;HF.i=0;HF.st=1;HF.show=0;HF.peek={};HF.hide=0;HF.sus=null;HF.t=0;
  const el=document.createElement('div');el.id='hfrd';el.className='qkrd hfrd';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Hafal '+s.n);
  el.tabIndex=-1;el.addEventListener('click',hfTap);document.addEventListener('keydown',hfKey);document.body.appendChild(el);el.focus({preventScroll:true});hfLoad()}
function hfClose(q){hfQuiet();clearInterval(HF.tm);HF.ke++;const el=hfEl();if(el)el.remove();document.removeEventListener('keydown',hfKey);HF.o=null;HF.A=null;if(!q)apClick(null,{ap:'close|1'})}
function hfKey(e){if(e.key!=='Escape')return;const p=document.querySelector('#hfrd .qk-pop');if(p)p.remove();else hfClose()}
function hfLoad(){const o=HF.o,ke=++HF.ke,t0=Date.now();HF.err=0;HF.A=null;hfDraw();clearInterval(HF.tm);
  HF.tm=setInterval(()=>{const p=Math.round(95*(1-Math.exp(-(Date.now()-t0)/1500))),a=document.getElementById('hf-pct'),b=document.getElementById('hf-ldi');if(a)a.textContent=p+'%';if(b)b.style.width=p+'%'},120);
  const get=n=>QKanak.muat(n).catch(()=>apMqLoad(n).then(T=>T.map(t=>[t,[],'','',''])));   /* sandaran: Arab sahaja */
  const B=o.su!==1&&o.k!=='ak'?Promise.race([get(1).then(A=>A[0]).catch(()=>null),new Promise(f=>setTimeout(f,4000,null))]):null;
  Promise.all([get(o.su),B]).then(([A,b])=>{if(HF.ke!==ke)return;A=o.k==='ak'?hfKursi(A[254]):A;if(A.length!==o.a)throw new Error('bilangan ayat');HF.A=A;HF.B=b;
    const f=hfBits().indexOf(false),st=hfSt();if(st==='now'&&f>-1)HF.i=f;else if(st!=='lock')HF.i=A.length})
   .catch(()=>{if(HF.ke===ke)HF.err=1}).then(()=>{if(HF.ke===ke){clearInterval(HF.tm);hfDraw()}})}
/* dipanggil setiap render A+: lukis semula hanya bila rakaman / status surah berubah */
const hfSig=()=>{const R=AP.rec&&AP.rec.k===HF.o.k?AP.rec:null;return[R?(R.on?'on':R.url):'',((apK().rec||{})[HF.o.k]||{}).t||'',hfSt(),hfBits().map(Number).join('')].join('|')};
function hfSync(){if(!HF.o){if(AP.rec&&AP.rec.on&&AP.rec.r&&AP.rec.r.state==='recording')AP.rec.r.stop();return}if(HF.A&&HF.i>=HF.A.length&&hfSig()!==HF.sig)hfDraw(1)}

/* ---------- audio qari (everyayah.com): n kali ulang ---------- */
function hfAuBtn(id,st,p){const b=document.querySelector('#hfrd [data-hf="'+id+'"]');if(!b)return;b.dataset.st=st;p=Math.round(p||0);
  if(!b._t)b._t=b.innerHTML;const h={'':b._t,muat:'<span class="qk-sp k"></span>Sedang buka… '+p+'%',main:'⏹ Berhenti',gagal:'↻ Tak dapat main. Semak internet'}[st];
  if(b._h!==h){b._h=h;b.innerHTML=h+(st==='muat'||st==='main'?'<i></i>':'')}const i=b.querySelector('i');if(i)i.style.width=p+'%'}
function hfQuiet(st){clearInterval(HF.aut);const u=HF.au;HF.au=null;if(!u)return;u.a.onended=u.a.onerror=null;u.a.pause();u.a.removeAttribute('src');u.a.load();hfAuBtn(u.id,st||'');document.querySelectorAll('#hfrd .hfrow.play').forEach(e=>e.classList.remove('play'))}
function hfPlay(id,L){const same=HF.au&&HF.au.id===id;hfQuiet();if(same)return;
  const a=new Audio(),u=HF.au={a,id};let k=0,t0=0,last=-1;const bad=()=>{if(HF.au===u)hfQuiet('gagal')};
  const go=()=>{t0=Date.now();last=-1;a.src=L[k][0];const p=a.play();if(p)p.catch(bad);document.querySelectorAll('#hfrd .hfrow').forEach(e=>{const on=+e.dataset.n===L[k][1];e.classList.toggle('play',on);if(on&&L.length>1)e.scrollIntoView({block:'nearest',behavior:'smooth'})})};
  a.onended=()=>{if(HF.au!==u)return;if(++k<L.length)go();else hfQuiet()};a.onerror=bad;
  HF.aut=setInterval(()=>{if(HF.au!==u)return;const c=a.currentTime;if(c>0&&c!==last){last=c;t0=Date.now();return hfAuBtn(id,'main',a.duration?(k+c/a.duration)/L.length*100:0)}
    const w=Date.now()-t0;if(w>15000)return bad();if(w>400)hfAuBtn(id,'muat',95*(1-Math.exp(-w/1500)))},150);
  go()}
function hfUrls(i){const o=HF.o;if(hfAk())return[[apUrl(2,255),-1]];const bs=o.su!==1?[[apUrl(1,1),-1]]:[];
  return i==null?bs.concat(HF.A.map((_,n)=>[apUrl(o.su,n+1),n])):(i===0?bs:[]).concat([[apUrl(o.su,i+1),i]])}

/* ---------- lukis ---------- */
const hfNum=i=>{const n=hfNo(i);return n?`<span class="qk-no">&nbsp;${QKanak.nom(n)}</span>`:''};
const hfSize=x=>x[0].length>200?'s':x[0].length>110?'m':'';
const hfBis=()=>HF.B?`<div class="qk-bs"><p lang="ar" dir="rtl">${QKanak.warna(HF.B,'')}</p></div>`:'';
function hfSusNew(){const W=hfWords(HF.A[HF.i]);let m=hfMix(W.map((_,i)=>i));for(let n=0;n<9&&m.every((v,i)=>v===i);n++)m=hfMix(m);HF.sus={W,m,n:0,bad:-1}}
function hfStep(n){if(n===2&&hfWords(HF.A[HF.i]).length<2)n=3;HF.st=n;HF.show=0;HF.peek={};HF.kb=0;HF.sus=null;if(n===2)hfSusNew()}
function hfGo(i){HF.i=i;HF.hide=0;if(i<HF.A.length)hfStep(1);else HF.peek={}}
function hfDraw(keep){const el=hfEl(),o=HF.o;if(!el||!o)return;const y=keep&&el.querySelector('.qk-b')?el.querySelector('.qk-b').scrollTop:0;hfQuiet();
  const un=hfAk()?'bahagian':'ayat',A=HF.A,head=`<div class="qk-h"><span><b>${esc(o.n)}</b>${A?`<small>${HF.i<A.length?un+' '+(HF.i+1)+' / '+A.length:'semua '+un}</small>`:''}</span><button type="button" class="qk-x" data-hf="x" aria-label="Tutup">✕</button></div>`;
  if(!A){el.innerHTML=`<div class="qk-in">${head}<div class="qk-b"><div class="qk-m qk-w">${HF.err?'<p>Tak dapat buka surah. Sambung internet, kemudian cuba lagi.</p><button type="button" class="qk-btn" data-hf="r">↻ Cuba lagi</button>':'<span class="qk-sp"></span><p>Sedang buka surah… <b id="hf-pct">0%</b></p><div class="qk-ld"><i id="hf-ldi"></i></div>'}</div></div></div>`;return}
  const bits=hfBits(),st=hfSt(),okAll=st==='done'||st==='wait';
  const nav=`<div class="hfnav" role="group" aria-label="Pilih ${un}">${A.map((_,i)=>`<button type="button" class="${bits[i]||okAll?'on':''}" data-hf="g${i}" ${HF.i===i?'aria-current="true"':''} aria-label="${un} ${i+1}${bits[i]||okAll?', dah hafal':''}">${i+1}</button>`).join('')}<button type="button" class="all" data-hf="g${A.length}" ${HF.i===A.length?'aria-current="true"':''}>★ Semua</button></div>`;
  el.innerHTML=`<div class="qk-in">${head}${nav}${HF.i<A.length?hfOne():hfAll(bits,st)}</div>`;HF.sig=hfSig();
  if(y)el.querySelector('.qk-b').scrollTop=y}
/* kotak seterusnya dalam CUBA HAFAL; -1 = semua dah dibuka */
const hfNx=W=>W.findIndex((_,i)=>!HF.peek[i]);
function hfOne(){const x=HF.A[HF.i],W=hfWords(x),one=W.length<2,S3=HF.st,last=HF.i===HF.A.length-1;
  const steps=`<div class="hfst">${[[1,'Dengar'],[2,'Susun'],[3,'Tutup']].filter(s=>!(one&&s[0]===2)).map((s,i)=>`<button type="button" data-hf="s${s[0]}" class="${s[0]<S3?'ok':''}" ${s[0]===S3?'aria-current="step"':''}><i>${s[0]<S3?'✓':i+1}</i>${s[1]}</button>`).join('')}</div>`;
  let b='',f='';
  if(S3===1){b=`<div class="qk-al"><button type="button" data-hf="a1">🔊 Dengar${hfAk()?' penuh':''}</button><button type="button" data-hf="a3">🔁 Dengar 3 kali</button></div>`;
    return steps+b+`<div class="qk-b"><div class="qk-m">${HF.i===0?hfBis():''}${QKanak.isi(x,hfNo(HF.i))}</div></div><div class="qk-f"><button type="button" class="qk-btn" data-hf="p" ${HF.i?'':'disabled'}>‹ Sebelum</button><button type="button" class="qk-btn go" data-hf="s${one?3:2}">${one?'Cuba tutup ›':'Jom susun ›'}</button></div>`}
  if(S3===2){const q=HF.sus,done=q.n>=W.length;
    b=`<p class="qk-t">${done?'🎉 Betul! Baca sekali kuat-kuat.':'Tekan perkataan ikut susunan'}</p><p class="qk-ar ${hfSize(x)} hfline" lang="ar" dir="rtl">${W.map((w,i)=>i<q.n?QKanak.warna(x,'',w[0],w[1]):`<span class="hfgap ${i===q.n?'nx':''}">&nbsp;</span>`).join(' ')}${done?hfNum(HF.i):''}</p>
     ${done?'':`<div class="hftiles" dir="rtl">${q.m.map(i=>q.used&&q.used[i]?'':`<button type="button" lang="ar" class="${q.bad===i?'bad':''}" data-hf="w${i}">${esc(x[0].slice(W[i][0],W[i][1]))}</button>`).join('')}</div>`}`;
    f=done?`<button type="button" class="qk-btn" data-hf="s2">↻ Susun lagi</button><button type="button" class="qk-btn go" data-hf="s3">Cuba tutup ›</button>`:`<button type="button" class="qk-btn" data-hf="s1">‹ Dengar semula</button>`}
  else{const nx=hfNx(W),end=HF.show||nx<0;
    b=`<h2 class="hfcuba">CUBA HAFAL</h2><p class="qk-t s">${end?'Betul tak bacaan kamu?':W.length>1?'Baca tanpa tengok. Tekan kotak ikut nombor untuk semak.':'Baca tanpa tengok. Tekan kotak untuk semak.'}</p>
     <p class="qk-ar ${hfSize(x)} hfline" lang="ar" dir="rtl">${W.map((w,i)=>end||HF.peek[i]?QKanak.warna(x,'',w[0],w[1]):`<button type="button" class="hfhid ${i===nx?'nx'+(HF.kb?' bad':''):''}" data-hf="k${i}" aria-label="Kotak ${i+1}">${esc(x[0].slice(w[0],w[1]))}<i>${i+1}</i></button>`).join(' ')}${hfNum(HF.i)}</p>`;
    f=end?`<button type="button" class="qk-btn" data-hf="s3">↻ Ulang semula</button><button type="button" class="qk-btn ok" data-hf="ok">${hfCan()?'✓ DAH HAFAL':last?'✓ Boleh!':'✓ Boleh! Seterusnya'}</button>`:`<button type="button" class="qk-btn" data-hf="s1">‹ Dengar semula</button><button type="button" class="qk-btn go" data-hf="show">Dah baca, semak ›</button>`}
  return steps+`<div class="qk-b"><div class="qk-m">${b}</div></div><div class="qk-f">${f}</div>`}
function hfAll(bits,st){const o=HF.o,me=apMe(),n=bits.filter(Boolean).length,all=n===bits.length,rec=(apK().rec||{})[o.k],R=AP.rec&&AP.rec.k===o.k?AP.rec:null,un=hfAk()?'bahagian':'ayat',ok=(apD().ok||{})[o.k],due=st==='done'&&apDue().find(d=>d.k===o.k);
  const msg=st==='lock'?['think','Surah ni masih berkunci. Baca dan dengar dulu, hafal bila surah sebelum dah lulus.']:st==='wait'?['wave','Dah minta diuji! Baca depan Mama / Papa.']:st==='done'?['cheer','Dah lulus '+'★'.repeat(ok&&ok.s||3)+(due?' Masa untuk ulang kaji!':' Baca selalu supaya tak lupa.')]:all?['cheer','Semua '+un+' dah hafal! Tutup semua, baca sekali, kemudian minta diuji.']:['talk',n+' / '+bits.length+' '+un+' dah hafal. Tekan nombor di atas untuk sambung.'];
  const rc=!me||st!=='now'?'':`<div class="hfrec"><b>🎙 Rakam bacaan <small>(pilihan)</small></b>${R&&R.on?'<button type="button" class="qk-btn no" data-hf="recstop">⏹ Berhenti rakam</button>':R&&R.blob?`<audio controls src="${R.url}"></audio><div class="hfr2"><button type="button" class="qk-btn" data-hf="recdel">Buang</button><button type="button" class="qk-btn ok" data-hf="recsend">Hantar</button></div>`:`<button type="button" class="qk-btn" data-hf="rec">● ${rec?'Rakam semula':'Mula rakam'}</button>`}${rec?'<small>✓ Rakaman dah dihantar</small>':''}</div>`;
  const f=me&&st==='now'?(all?'<button type="button" class="qk-btn ok" data-hf="uji">UJI SAYA!</button>':`<button type="button" class="qk-btn go" data-hf="g${bits.indexOf(false)}">Sambung hafal ${un} ${bits.indexOf(false)+1} ›</button>`):due&&me?`<button type="button" class="qk-btn go" data-hf="rv">${hfAk()?'✓ DAH ULANG':'JOM ULANG KAJI!'}</button>`:'<button type="button" class="qk-btn" data-hf="x">Tutup</button>';
  return`<div class="qk-al"><button type="button" data-hf="a0">🔊 Dengar semua</button><button type="button" data-hf="hide">${HF.hide?'👁 Tunjuk semua':'🙈 Tutup semua'}</button></div><div class="qk-b"><div class="qk-m"><div class="hfmsg">${blHero(msg[0])}<p>${esc(msg[1])}</p></div>${hfBis()}
   ${HF.A.map((x,i)=>{const hid=HF.hide&&!HF.peek[i];return`<div class="hfrow" data-n="${i}">${hid?`<button type="button" class="hfcov" data-hf="v${i}">${un} ${i+1} · tekan untuk semak</button>`:`<p class="qk-ar" lang="ar" dir="rtl">${QKanak.warna(x,'',0,null,hfNum(i))}</p>${x[2]&&!HF.hide?`<small>${esc(x[2])}</small>`:''}`}</div>`}).join('')}${rc}</div></div><div class="qk-f">${f}</div>`}
function hfCheer(t){const el=hfEl();if(!el)return;const d=document.createElement('div');d.className='hfpow';d.textContent=t;el.appendChild(d);setTimeout(()=>d.remove(),900)}
/* tulis tanda hafal satu ayat */
function hfMark(i,v){if(!hfCan())return;const b=hfBits();if(b[i]===v)return;b[i]=v;const P=apKW();P.ay[HF.o.k]=b.map(z=>z?'1':'0').join('');apSaveK()}

function hfTap(e){const t=e.target.closest('[data-hf],[data-qk]');e.stopPropagation();if(!t||!HF.o)return;
  if(t.dataset.qk!=null){const q=t.dataset.qk;if(q==='c'){const p=hfEl().querySelector('.qk-pop');if(p)p.remove()}
    else if(q.slice(0,2)==='h:'){const r=t.closest('.hfrow'),x=t.closest('.qk-bs')?HF.B:HF.A[r?+r.dataset.n:HF.i];if(x)QKanak.kad(hfEl(),q.slice(2),x)}return}
  const a=t.dataset.hf,c=a[0],n=/^[gswkv]\d+$/.test(a)?+a.slice(1):-1,k=HF.o.k,now=Date.now();
  if(a==='x')return hfClose();if(a==='r')return hfLoad();if(!HF.A)return;
  if(a==='a1')return hfPlay(a,hfUrls(HF.i));if(a==='a0')return hfPlay(a,hfUrls());
  if(a==='a3'){const L=hfUrls(HF.i),z=L[L.length-1];return hfPlay(a,L.concat([z,z]))}
  if(a==='recstop')return apClick(null,{ap:'recstop|1'});
  if(a==='recsend'){if(t.disabled)return;t.disabled=true;t.innerHTML='<span class="qk-sp k"></span>Menghantar…';return apRecSend(k).finally(()=>{if(HF.o&&HF.o.k===k)hfDraw(1)})}
  if(a==='rec'){hfQuiet();return apClick(null,{ap:'rec|'+k})}
  if(a==='recdel')return apClick(null,{ap:'recdel|1'});
  if(n>=0&&c==='w'){const q=HF.sus,x=HF.A[HF.i];if(!q||q.n>=q.W.length)return;const tx=i=>x[0].slice(q.W[i][0],q.W[i][1]);
    q.used=q.used||{};if(tx(n)===tx(q.n)){q.used[n]=1;q.n++;q.bad=-1;if(q.n>=q.W.length){HF.t=now;hfDraw(1);hfCheer('BAM!');return}}else q.bad=n;return hfDraw(1)}
  if(n>=0&&c==='k'){const W=hfWords(HF.A[HF.i]);HF.kb=n===hfNx(W)?0:1;if(!HF.kb){HF.peek[n]=1;if(hfNx(W)<0)HF.t=now}return hfDraw(1)}   /* ikut nombor sahaja; silap = kotak betul bergoyang */
  if(n>=0&&c==='v'){HF.peek[n]=1;return hfDraw(1)}
  if(now-HF.t<350)return;HF.t=now;   /* tekan dua kali laju */
  if(n>=0&&c==='g'){if(n<=HF.A.length)hfGo(n)}
  else if(n>=0&&c==='s')hfStep(n);
  else if(a==='p'){if(HF.i)hfGo(HF.i-1)}
  else if(a==='show')HF.show=1;
  else if(a==='hide'){HF.hide=HF.hide?0:1;HF.peek={}}
  else if(a==='ok'){const can=hfCan();hfMark(HF.i,true);const b=hfBits(),L=HF.A.length;let nx=HF.i+1;if(can){nx=b.indexOf(false,HF.i+1);if(nx<0)nx=b.indexOf(false);if(nx<0)nx=L}hfGo(nx);hfDraw();hfCheer(can&&nx===L?'HEBAT!':'POW!');if(can&&nx===L)cjBoom();return}
  else if(a==='uji'){if(!hfCan()||!hfBits().every(Boolean))return;if(AP.rec&&AP.rec.on)return toast('Berhenti rakam dulu.');if(AP.rec&&AP.rec.blob)return toast('Hantar atau buang rakaman dulu.');hfClose(1);apClick(null,{ap:'uji|'+k});return}
  else if(a==='rv'){hfClose(1);apClick(null,{ap:'rv|'+k});return}
  else return;
  hfDraw()}
