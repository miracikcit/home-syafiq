/* Bank soalan buku latihan Maliq (2 Dis 2026). Kad ibu bapa dalam Kids › Maliq: buku yang dihantar melalui Telegram
   ("BUKU <nama> 1-96", kemudian gambar / PDF; caption JAWAPAN untuk halaman jawapan), muka surat tertinggal / kabur, dan
   semakan soalan "tak pasti". Mac mini (buku_read.py) tulis well/bk-maliq (indeks), well/bk-maliq-<buku>-<n> (soalan) dan
   well/bk-maliq-<buku>-key. Ibu bapa hanya ubah: skip (bukan halaman soalan), buang amaran, betulkan jawapan (fx:1). 0 token di sini. */
const BKU={open:'',rv:''};
const bkIdx=()=>WL()['bk-maliq']||{};
const bkBooks=()=>Object.entries(bkIdx().b||{}).map(([id,b])=>Object.assign({id},b)).sort((a,b)=>String(a.n).localeCompare(String(b.n)));
function bkStat(b){const pg=b.pg||{},ns=Object.keys(pg).map(Number).sort((x,y)=>x-y),sk=b.skip||{},last=Math.max(b.last||0,ns.length?ns[ns.length-1]:0),miss=[];
  if(ns.length)for(let i=ns[0];i<=last;i++)if(!pg[i]&&!sk[i])miss.push(i);
  return{np:ns.length,nq:ns.reduce((a,n)=>a+(pg[n].nq||0),0),un:ns.reduce((a,n)=>a+(pg[n].ns||0),0),miss,bad:b.bad||[],last}}
const bkAttn=()=>bkBooks().reduce((a,b)=>{const s=bkStat(b);return a+s.un+s.bad.length+(s.miss.length?1:0)},0);
/* bulat kos sahaja, tiada tulisan (Mira 2 Dis): purata token setiap fail yang dibaca */
const bkDot=b=>b.np&&typeof wtok==='function'?wtok(BL_TIER(Math.round((b.tok||0)/b.np))):'';
const bkRange=a=>{const o=[];let s=null,p=null;a.forEach(n=>{if(s===null){s=p=n}else if(n===p+1)p=n;else{o.push(s===p?s:s+'–'+p);s=p=n}});if(s!==null)o.push(s===p?s:s+'–'+p);return o.join(', ')};
function bkCard(){if(wkid())return'';const B=bkBooks(),I=bkIdx(),pend=I.pend||0;
  let h=`<div class="card bkc" data-ck="bklat"><div class="head"><h2>📚 Buku latihan</h2>${pend?`<span class="bkpend">⏳ ${pend} sedang dibaca</span>`:''}</div>`;
  if(I.cap)h+=`<p class="note bkwarn">Had belanja scan dicapai. Baki gambar menunggu; beritahu Claude kalau nak teruskan.</p>`;
  if(!B.length)h+=`<p class="note">Belum ada buku. Dalam Telegram keluarga:</p><ol class="bkhow"><li>Hantar gambar kulit buku dengan caption <b>BUKU Matematik Tahun 2 1-96</b> (nama buku, kemudian muka surat pertama dan akhir).</li><li>Hantar semua halaman soalan. Satu muka surat, satu gambar.</li><li>Halaman jawapan: letak caption <b>JAWAPAN</b> pada gambar atau PDF pertama.</li><li>Taip <b>HABIS</b>. Buku seterusnya mula semula dengan BUKU …</li></ol>`;
  B.forEach(b=>{const s=bkStat(b),op=BKU.open===b.id,warn=s.un+s.bad.length+(s.miss.length?1:0);
    h+=`<div class="bkrow"><button class="bkhd" data-bk="open|${esc(b.id)}" aria-expanded="${op}">${b.cov?`<img src="blob/${encodeURIComponent(b.cov)}" alt="" onerror="this.style.visibility='hidden'">`:'<span class="bkno">📘</span>'}<span class="nm">${esc(b.n)}<small>${s.np} muka surat · ${s.nq} soalan · kunci ${b.kg?'✓':'tiada'}</small></span>${bkDot(b)}${warn?`<i class="bkn">${warn}</i>`:'<span class="bkok">✓</span>'}</button>`;
    if(op){
      if(s.miss.length)h+=`<div class="bkal"><b>Tiada muka surat ${esc(bkRange(s.miss))}</b><small>Snap dan hantar ke Telegram dengan caption <b>BUKU ${esc(b.n)}</b>. Kalau memang bukan halaman soalan:</small><button class="mini" data-bk="skip|${esc(b.id)}">Bukan halaman soalan</button></div>`;
      s.bad.forEach(x=>{h+=`<div class="bkal"><b>${x.ms?'Muka surat '+esc(x.ms):'Satu gambar'}: ${esc(x.why)}</b><small>Snap semula dan hantar dengan caption <b>BUKU ${esc(b.n)}</b>.</small><button class="mini" data-bk="unbad|${esc(b.id)}|${esc(x.id)}">Abaikan</button></div>`});
      if(!b.kg)h+=`<div class="bkal soft"><b>Kunci jawapan belum ada</b><small>Hantar caption <b>BUKU ${esc(b.n)}</b>, kemudian gambar atau PDF jawapan dengan caption <b>JAWAPAN</b>. Tanpa kunci, jawapan ikut Cikgu Hero sahaja.</small></div>`;
      h+=s.un?`<button class="btn bkrvb" data-bk="rv|${esc(b.id)}">${BKU.rv===b.id?'Tutup semakan':'Semak '+s.un+' soalan tak pasti'}</button>`:`<p class="note">✓ Tiada soalan tak pasti.</p>`;
      if(BKU.rv===b.id&&s.un)h+=bkReview(b);
      h+=`<p class="note">Muka surat dibaca: ${esc(bkRange(Object.keys(b.pg||{}).map(Number).sort((x,y)=>x-y)))||'tiada'}</p>`}
    h+=`</div>`});
  return h+`</div>`}
const bkDoc=(bid,c)=>WL()['bk-maliq-'+bid+'-'+c];
function bkReview(b){let h='';Object.keys(b.pg||{}).map(Number).sort((x,y)=>x-y).forEach(ms=>{const P=b.pg[ms];if(!P.ns)return;const pg=((bkDoc(b.id,P.c)||{}).pg||{})[ms];if(!pg)return;
    pg.q.forEach((q,i)=>{if(q.k==='buku'||q.ok)return;const k=[b.id,ms,i].join('|'),iid='bkf-'+b.id+'-'+ms+'-'+i;
      h+=`<div class="bkq"><small>m/s ${ms} · soalan ${esc(q.no)}${q.ar?' · '+esc(q.ar):''}</small><p>${esc(q.q)}</p>${q.o?`<small>${q.o.map(esc).join(' · ')}</small>`:''}${q.nt?`<small class="bknt">${esc(q.nt)}</small>`:''}
        ${P.img?`<details class="bkpg"><summary>Tengok halaman</summary><img src="blob/${encodeURIComponent(P.img)}" alt="Muka surat ${ms}" loading="lazy"></details>`:''}
        <label for="${iid}">Jawapan betul</label><input class="txt" id="${iid}" value="${esc(q.a||'')}" maxlength="300">
        <div class="cjrow wrap"><button class="mini hpyes" data-bk="fix|${esc(k)}">✓ Simpan jawapan</button><button class="mini" data-bk="tobook|${esc(k)}">Buku sahaja</button></div></div>`})});
  return h||'<p class="note">Soalan sedang dimuat. Cuba buka semula sekejap lagi.</p>'}
function bkRecount(bid,ms){const I=bkIdx(),b=(I.b||{})[bid];if(!b||!b.pg[ms])return;const pg=((bkDoc(bid,b.pg[ms].c)||{}).pg||{})[ms];if(!pg)return;
  b.pg[ms].ns=pg.q.filter(q=>q.k!=='buku'&&!q.ok).length;b.pg[ms].nb=pg.q.filter(q=>q.k==='buku').length;wsave('bk-maliq')}
function bkClick(el,d){if(d.bk==null)return false;const[a,x,y,z]=d.bk.split('|'),R=()=>(render(true),true);if(wkid())return true;const I=bkIdx(),b=(I.b||{})[x];
  if(a==='open'){BKU.open=BKU.open===x?'':x;BKU.rv='';return R()}
  if(a==='rv'){BKU.rv=BKU.rv===x?'':x;return R()}
  if(!b)return R();
  if(a==='skip'){b.skip=b.skip||{};bkStat(Object.assign({id:x},b)).miss.forEach(n=>b.skip[n]=1);wsave('bk-maliq');toast('Ditanda bukan halaman soalan.');return R()}
  if(a==='unbad'){b.bad=(b.bad||[]).filter(q=>q.id!==y);wsave('bk-maliq');return R()}
  if(a==='fix'||a==='tobook'){const P=b.pg[y],D=P&&bkDoc(x,P.c),q=D&&D.pg&&D.pg[y]&&D.pg[y].q[+z];if(!q)return R();
    if(a==='fix'){const v=(document.getElementById('bkf-'+x+'-'+y+'-'+z)||{}).value;if(!v||!v.trim()){toast('Isi jawapan dulu.');return true}q.a=v.trim().slice(0,300);q.ok=1;q.fx=1;delete q.nt}
    else{q.k='buku';delete q.a;delete q.ex;delete q.v;delete q.ok;delete q.nt}
    wsave('bk-maliq-'+x+'-'+P.c);bkRecount(x,y);toast(a==='fix'?'Disimpan.':'Ditanda buku sahaja.');return R()}
  return R()}
