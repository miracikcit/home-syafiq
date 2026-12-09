/* ===== RESEPI BREAKFAST MALIQ (10 Dis 2026, Mira) =====
 * Tab Resepi Maliq (tablet + profil). SETIAP resepi tersorok daripada Maliq sampai Mama tekan LULUS.
 * Kelulusan: well/bk-resepi-maliq {s:{id:'ok'|'no'}} (awalan bk- = tablet anak baca sahaja, tak boleh tulis).
 * Maliq: well/p-maliq-resepi {made:{id:[tarikh]}}. Resepi baru = tambah baris dalam RS_L (menunggu sendiri), foto img/rs/<id>.webp.
 * Ubah isi resepi yang dah lulus = tukar id, supaya Mama luluskan semula. 0 token. */
/* mama: '' = boleh buat sendiri; ada teks = bahagian yang Mama / Papa kena buat atau tengok */
const RS_L=[
 {id:'senyum',n:'Roti Muka Senyum',m:5,mama:'',b:['Roti 1 keping','Keju krim','Pisang 1/2 biji','Kismis sikit'],
  c:['Sapu keju krim atas roti.','Potong pisang bulat-bulat guna pisau mentega.','Letak 2 keping pisang jadi mata.','Susun kismis jadi mulut senyum.']},
 {id:'gulung',n:'Sushi Roti Pisang',m:10,mama:'',b:['Roti 2 keping','Coklat sapu atau mentega kacang','Pisang 1 biji'],
  c:['Tekan roti sampai nipis guna cawan (golek).','Sapu coklat atas roti.','Letak pisang di tepi, gulung ketat-ketat.','Potong pendek-pendek guna pisau mentega.']},
 {id:'parfait',n:'Yogurt Pelangi',m:5,mama:'',b:['Yogurt 1 cawan','Bijirin segenggam','Strawberi atau pisang'],
  c:['Sudu yogurt ke dalam gelas.','Tabur bijirin.','Letak buah.','Ulang sekali lagi sampai penuh.']},
 {id:'oats',n:'Oat Coklat Semalaman',m:5,mama:'',b:['Oat 4 sudu','Susu 1/2 cawan','Serbuk koko 1 sudu','Madu 1 sudu','Pisang'],
  c:['Buat malam sebelum tidur.','Masukkan oat, susu, koko dan madu dalam balang.','Tutup ketat, goncang.','Simpan dalam peti ais.','Pagi esok, letak pisang atas dan makan.']},
 {id:'susu',n:'Susu Pisang Kocok',m:5,mama:'',b:['Pisang masak 1 biji','Susu 1 cawan','Botol bertutup'],
  c:['Lenyek pisang dalam mangkuk guna garfu.','Masukkan pisang dan susu dalam botol.','Tutup betul-betul ketat.','Goncang kuat 20 kali.','Tuang dalam gelas.']},
 {id:'bijirin',n:'Mangkuk Bijirin Buah',m:3,mama:'',b:['Bijirin 1 mangkuk','Susu 1 cawan','Pisang atau buah lain'],
  c:['Tuang bijirin dalam mangkuk.','Potong buah guna pisau mentega.','Tuang susu perlahan-lahan.']},
 {id:'telur',n:'Sandwich Telur',m:10,mama:'Mama rebus telur dulu.',b:['Telur rebus sejuk 1 biji','Mayonis 1 sudu','Roti 2 keping'],
  c:['Kupas kulit telur, buang semua serpihan.','Lenyek telur dalam mangkuk guna garfu.','Gaul dengan mayonis.','Sapu atas roti, tutup dengan roti kedua.']},
 {id:'timun',n:'Sandwich Bintang',m:10,mama:'Mama hiris timun dulu.',b:['Roti 2 keping','Keju 1 keping','Timun hiris','Acuan biskut bintang'],
  c:['Letak keju atas roti.','Susun timun atas keju.','Tutup dengan roti kedua.','Tekan acuan bintang kuat-kuat.']},
 {id:'pizza',n:'Pizza Roti Mini',m:15,mama:'Ketuhar panas: Mama yang masukkan dan keluarkan.',b:['Roti 1 keping','Sos tomato','Keju parut','Sosej masak dan jagung'],
  c:['Sapu sos tomato atas roti.','Tabur keju.','Susun sosej (Mama potong) dan jagung.','Panggil Mama untuk bakar.','Tunggu suam baru makan.']},
 {id:'mug',n:'Telur Dalam Mug',m:5,mama:'Mug panas: Mama tekan microwave dan keluarkan.',b:['Telur 1 biji','Susu 2 sudu','Garam sikit','Mug tahan microwave'],
  c:['Pecahkan telur dalam mug (basuh tangan lepas tu).','Tambah susu dan garam.','Pukul guna garfu.','Panggil Mama untuk microwave.']}];
const RSX={f:'all',open:''};
const rsOk=()=>(WL()['bk-resepi-maliq']||{}).s||{};
const rsMade=id=>(((WL()['p-maliq-resepi']||{}).made)||{})[id]||[];
const rsBoss=()=>!wkid()&&wme()==='mira';
const rsPend=()=>RS_L.filter(r=>!rsOk()[r.id]);
const rsImg=r=>`<img src="img/rs/${r.id}.webp" alt="" loading="lazy" onerror="this.remove()">`;
function rsTile(r,tag){const n=rsMade(r.id).length;
  return`<button class="rsi" data-rs="open|${r.id}"><span class="rsph">${rsImg(r)}</span><b>${esc(r.n)}</b><small>${r.m} minit · ${r.mama?'panggil Mama':'buat sendiri'}${n?' · dah buat '+n+'×':''}</small>${tag||''}</button>`}
function rsFull(r){const kid=wkid(),st=rsOk()[r.id]||'',n=rsMade(r.id).length;
  return`<div class="card rsf"><button class="back" data-rs="open|">‹ Semua resepi</button><div class="rsph big">${rsImg(r)}</div><h2>${esc(r.n)}</h2>
   <p class="rsmeta">${r.m} minit</p>${r.mama?`<p class="rsmama"><b>Panggil Mama / Papa.</b> ${esc(r.mama)}</p>`:`<p class="rsself">Kau boleh buat sendiri!</p>`}
   <h3>Bahan</h3><ul>${r.b.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
   <h3>Cara buat</h3><ol><li>Basuh tangan.</li>${r.c.map(x=>`<li>${esc(x)}</li>`).join('')}<li>Kemas meja lepas siap.</li></ol>
   ${kid?`<button class="btn rsbig" data-rs="made|${r.id}">${rsMade(r.id).includes(iso(new Date()))?'✓ HARI NI DAH BUAT':'AKU DAH BUAT!'}</button>`:''}
   ${rsBoss()?`<div class="rsact">${st!=='ok'?`<button class="btn" data-rs="ok|${r.id}">✓ Luluskan</button>`:''}${st!=='no'?`<button class="btn ghost" data-rs="no|${r.id}">${st==='ok'?'Sorok daripada Maliq':'Tolak'}</button>`:''}</div>`:''}
   ${!kid&&n?`<p class="note">Maliq dah buat ${n} kali.</p>`:''}</div>`}
function rsView(id){if(id!=='maliq'||!S.ready)return'';const O=rsOk(),kid=wkid(),r=RS_L.find(x=>x.id===RSX.open);
  if(r&&(!kid||O[r.id]==='ok'))return rsFull(r);
  const yes=RS_L.filter(x=>O[x.id]==='ok');let h='';
  if(!kid){const P=rsPend(),no=RS_L.filter(x=>O[x.id]==='no');
    h+=`<div class="card rsc" data-ck="rspend"><h2>Menunggu kelulusan (${P.length})</h2>${P.length?`<p class="note">${rsBoss()?'Tekan resepi, baca, kemudian Luluskan atau Tolak. Maliq belum nampak yang ni.':'Tunggu Mira luluskan.'}</p><div class="rsg">${P.map(x=>rsTile(x)).join('')}</div>`:'<p class="note">✓ Semua resepi dah disemak.</p>'}</div>`;
    h+=`<div class="card rsc" data-ck="rsok"><h2>Maliq nampak (${yes.length})</h2>${yes.length?`<div class="rsg">${yes.map(x=>rsTile(x)).join('')}</div>`:'<p class="note">Belum ada.</p>'}</div>`;
    if(no.length)h+=`<div class="card rsc" data-ck="rsno"><h2>Ditolak (${no.length})</h2><div class="rsg">${no.map(x=>rsTile(x)).join('')}</div></div>`;
    return h}
  const F=[['all','Semua'],['self','Buat sendiri'],['new','Belum cuba']],L=yes.filter(x=>RSX.f==='self'?!x.mama:RSX.f==='new'?!rsMade(x.id).length:true);
  return`<div class="card rsc" data-ck="rslist"><h2>Resepi Breakfast</h2>${yes.length?`<div class="chips">${F.map(f=>`<button class="pill" data-rs="f|${f[0]}" aria-pressed="${RSX.f===f[0]}">${f[1]}</button>`).join('')}</div>`+(L.length?`<div class="rsg">${L.map(x=>rsTile(x)).join('')}</div>`:'<p class="note">Tiada resepi di sini.</p>'):'<p class="note">Mama tengah pilih resepi. Datang tengok lagi nanti!</p>'}</div>`}
function rsClick(b,d){if(d.rs==null)return false;const[k,x]=d.rs.split('|');
  if(k==='open'){RSX.open=x;window.scrollTo(0,0)}
  else if(k==='f')RSX.f=x;
  else if((k==='ok'||k==='no')&&rsBoss()){const D=wdoc('bk-resepi-maliq',{});D.s=D.s||{};D.s[x]=k;wsave('bk-resepi-maliq');RSX.open='';window.scrollTo(0,0);toast(k==='ok'?'Diluluskan. Maliq boleh nampak.':'Disorok daripada Maliq.')}
  else if(k==='made'&&wkid()&&wme()==='maliq'&&rsOk()[x]==='ok'){const t=iso(new Date()),P=wdoc('p-maliq-resepi',{});P.made=P.made||{};const a=P.made[x]=P.made[x]||[];if(!a.includes(t)){a.push(t);wsave('p-maliq-resepi');toast('Hebat, Chef Maliq!')}}
  render(true);return true}
