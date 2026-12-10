/* ===== RESEPI MALIQ (sarapan, nasi & lauk, snek) (10 Dis 2026, Mira) =====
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
  c:['Pecahkan telur dalam mug (basuh tangan lepas tu).','Tambah susu dan garam.','Pukul guna garfu.','Panggil Mama untuk microwave.']},
 {id:'mata',n:'Telur Mata',m:10,mama:'Api panas: Mama hidupkan api dan berdiri sebelah.',s:1,b:['Telur 1 biji','Minyak 1 sudu','Kuali kecil dan sudip'],
  c:['Pecahkan telur dalam mangkuk kecil.','Letak minyak dalam kuali. Mama hidupkan api kecil.','Tuang telur perlahan-lahan, dekat dengan kuali.','Tunggu sampai putih dan kuning telur masak betul.','Tutup api. Angkat guna sudip.']},
 {id:'dadar',n:'Telur Dadar',m:10,mama:'Api panas: Mama hidupkan api dan berdiri sebelah.',s:1,b:['Telur 2 biji','Garam sikit','Minyak 1 sudu'],
  c:['Pecahkan telur dalam mangkuk, tambah garam.','Pukul guna garfu sampai sekata.','Api kecil. Letak minyak, tuang telur perlahan-lahan.','Bila atas dah tak cair, lipat dua. Tunggu sampai tengah masak.','Tutup api. Angkat ke pinggan.']},
 {id:'rotitelur',n:'Roti Telur Manis',m:15,mama:'Api panas: Mama hidupkan api dan berdiri sebelah.',s:1,b:['Roti 2 keping','Telur 1 biji','Susu 2 sudu','Mentega 1 sudu','Madu sikit'],
  c:['Pukul telur dan susu dalam mangkuk leper.','Celup roti, dua-dua belah.','Cairkan mentega, letak roti dalam kuali. Api kecil.','Bawah dah perang, balikkan. Tunggu sebelah ni perang juga.','Tutup api. Angkat, tuang madu sikit.']},
 {id:'pancake',n:'Pancake Mini',m:15,mama:'Api panas: Mama hidupkan api dan berdiri sebelah.',s:1,b:['Tepung pancake segera 1 cawan','Telur 1 biji','Susu 1/2 cawan','Mentega sikit'],
  c:['Masukkan tepung, telur dan susu dalam mangkuk.','Kacau sampai tak berketul.','Api kecil. Letak mentega, sudu adunan jadi bulat kecil.','Timbul buih, balikkan. Tunggu bawah pun perang.','Tutup api. Angkat ke pinggan.']},
 {id:'rotikeju',n:'Roti Keju Panggang',m:10,mama:'Api panas: Mama hidupkan api dan berdiri sebelah.',s:1,b:['Roti 2 keping','Keju 1 keping','Mentega 1 sudu'],
  c:['Sapu mentega di luar roti.','Letak keju di tengah, tutup jadi sandwich.','Letak dalam kuali. Api kecil.','Bawah perang, balikkan. Tunggu sampai keju cair.','Tutup api. Angkat, tunggu suam.']},
 {id:'tanak',n:'Tanak Nasi',k:'nasi',nw:1,m:30,mama:'Mama tuang air dan tengok plug periuk nasi.',b:['Beras 2 cawan','Air ikut garisan periuk','Periuk nasi'],
  c:['Sukat 2 cawan beras ke dalam periuk.','Basuh beras 2 kali, tuang air basuhan.','Mama isi air ikut garisan.','Lap luar periuk, letak dalam periuk nasi.','Tutup, tekan masak. Tunggu sampai periuk habis masak.']},
 {id:'nasikepal',n:'Nasi Kepal',k:'nasi',nw:1,m:15,mama:'',b:['Nasi suam 1 mangkuk','Isi tuna masak 2 sudu','Garam sikit','Plastik bersih'],
  c:['Letak nasi suam dalam mangkuk, tabur garam.','Letak plastik atas tapak tangan, isi nasi.','Letak tuna di tengah.','Bungkus dan kepal jadi bulat.','Buka plastik, susun atas pinggan.']},
 {id:'nasigoreng',n:'Nasi Goreng Telur',k:'nasi',nw:1,m:20,mama:'Api panas: Mama hidupkan api dan berdiri sebelah.',s:1,b:['Nasi semalam dari peti ais 1 mangkuk','Telur 1 biji','Sayur campur beku sikit','Kicap 1 sudu','Minyak 1 sudu'],
  c:['Pecahkan telur dalam mangkuk, pukul.','Api kecil. Letak minyak, masak telur sampai keras.','Masukkan sayur, kacau.','Masukkan nasi dan kicap.','Kacau sampai sayur lembut dan nasi betul panas. Tutup api.']},
 {id:'nasilemak',n:'Nasi Lemak Periuk',k:'nasi',nw:1,m:35,mama:'Mama tuang santan dan tengok periuk nasi.',b:['Beras 2 cawan','Santan 1 kotak kecil','Air','Halia 2 hiris','Daun pandan','Garam 1 sudu kecil'],
  c:['Basuh beras dalam periuk.','Mama tuang santan dan air ikut garisan.','Masukkan halia, daun pandan dan garam.','Kacau perlahan-lahan.','Mama tekan masak. Tunggu sampai periuk habis masak.']},
 {id:'sup',n:'Sup Sayur',k:'nasi',nw:1,m:25,mama:'Api panas: Mama hidupkan api dan berdiri sebelah.',s:1,b:['Lobak merah dan kentang (Mama potong)','Kobis sikit','Kiub pati ayam 1/2','Air 3 cawan'],
  c:['Basuh sayur.','Koyak kobis kecil-kecil.','Mama masak air sampai menggelegak.','Mama masukkan lobak, kentang dan kiub.','Masukkan kobis, tunggu sayur lembut. Tutup api.']},
 {id:'kubis',n:'Kubis Goreng Telur',k:'nasi',nw:1,m:15,mama:'Api panas: Mama hidupkan api dan berdiri sebelah.',s:1,b:['Kobis 1 mangkuk','Telur 1 biji','Bawang putih (Mama cincang)','Minyak 1 sudu','Garam sikit'],
  c:['Koyak kobis dan basuh.','Api kecil. Letak minyak dan bawang putih.','Masukkan kobis, kacau.','Pecahkan telur, kacau sampai masak.','Tabur garam, kacau. Tutup api.']},
 {id:'tauhu',n:'Tauhu Kicap',k:'nasi',nw:1,m:10,mama:'Mama kukus atau panaskan tauhu.',b:['Tauhu lembut 1 bekas','Kicap 2 sudu','Daun bawang','Gunting kanak-kanak'],
  c:['Buka bekas tauhu, toskan air.','Terbalikkan tauhu atas mangkuk tahan panas.','Mama kukus tauhu sampai panas.','Bila Mama kata boleh, tuang kicap.','Gunting daun bawang, tabur atas.']},
 {id:'ayam',n:'Ayam Air Fryer',k:'nasi',nw:1,m:35,mama:'Air fryer panas: Mama masukkan, balikkan, keluarkan dan semak ayam dah masak.',b:['Ayam drumstick 4 ketul','Serbuk kunyit 1 sudu kecil','Garam 1 sudu kecil','Minyak 1 sudu'],
  c:['Letak ayam dalam mangkuk besar.','Tabur kunyit dan garam, tuang minyak.','Gaul guna sudu. Lepas tu basuh tangan dengan sabun.','Mama masukkan ayam dalam air fryer, 180°C, 25 minit.','Mama balikkan separuh masa. Isi dekat tulang tak boleh pink.']},
 {id:'mee',n:'Mee Goreng Sayur',k:'snek',nw:1,m:20,mama:'Api panas: Mama hidupkan api dan berdiri sebelah.',s:1,b:['Mee kuning 1 mangkuk','Telur 1 biji','Sawi','Sos tiram 1 sudu','Minyak 1 sudu'],
  c:['Koyak sawi dan basuh.','Api kecil. Letak minyak, masak telur sampai keras.','Masukkan sawi, kacau.','Masukkan mee dan sos tiram.','Kacau sampai panas. Tutup api.']},
 {id:'kentang',n:'Kentang Lenyek',k:'snek',nw:1,m:20,mama:'Mama rebus kentang dan toskan.',b:['Kentang rebus 2 biji (sudah suam)','Mentega 1 sudu','Susu 3 sudu','Garam sikit'],
  c:['Kupas kulit kentang suam.','Lenyek kentang guna garfu.','Masukkan mentega.','Masukkan susu dan garam.','Gaul sampai lembut.']},
 {id:'jeli',n:'Jeli Buah',k:'snek',nw:1,m:20,mama:'Air panas: Mama masak dan tuang jeli. Tunggu sejuk.',b:['Serbuk jeli 1 paket','Gula ikut paket','Air ikut paket','Strawberi dan anggur','Cawan kecil'],
  c:['Basuh buah.','Mama belah anggur. Susun buah dalam cawan.','Mama masak serbuk jeli, gula dan air.','Mama tuang jeli panas dalam cawan.','Bila dah sejuk, simpan dalam peti ais.']},
 {id:'limau',n:'Air Limau Ais',k:'snek',nw:1,m:10,mama:'Mama potong limau.',b:['Limau kasturi 6 biji','Gula 2 sudu','Air suam 1/2 cawan','Air sejuk dan ais'],
  c:['Basuh limau.','Perah limau dalam jag, buang biji.','Masukkan gula dan air suam, kacau.','Tambah air sejuk dan ais.','Tuang dalam gelas.']},
 {id:'pisangcoklat',n:'Pisang Coklat Beku',k:'manis',nw:1,m:20,mama:'Mama cairkan coklat sebab panas.',b:['Pisang 2 biji','Coklat masak 1 cawan','Muruku coklat warna-warni','Batang aiskrim'],
  c:['Kupas pisang, potong dua guna pisau mentega.','Cucuk batang aiskrim dalam pisang.','Mama cairkan coklat. Biar suam.','Salut pisang dengan coklat, tabur muruku.','Susun dalam bekas, simpan dalam peti ais.']},
 {id:'pudingjagung',n:'Puding Jagung',k:'manis',nw:1,m:30,mama:'Api panas: Mama hidupkan api dan berdiri sebelah.',s:1,b:['Tepung jagung 3 sudu','Susu 2 cawan','Gula 2 sudu','Jagung krim 1 tin'],
  c:['Kacau tepung jagung dengan susu sejuk dalam periuk.','Masukkan gula dan jagung krim.','Api kecil. Kacau tanpa henti.','Bila pekat dan meletup-letup, tutup api.','Mama tuang dalam cawan. Sejukkan.']},
 {id:'bebola',n:'Bebola Biskut Coklat',k:'manis',nw:1,m:20,mama:'',b:['Biskut Marie 15 keping','Susu pekat 3 sudu','Serbuk koko 1 sudu','Kelapa kering','Beg plastik bersih'],
  c:['Masukkan biskut dalam beg, ketuk sampai hancur.','Tuang biskut dalam mangkuk, masukkan koko.','Tuang susu pekat, gaul.','Bulatkan kecil-kecil guna tangan.','Golek dalam kelapa kering.']},
 {id:'kekmug',n:'Kek Coklat Mug',k:'manis',nw:1,m:10,mama:'Mug panas: Mama tekan microwave dan keluarkan.',b:['Tepung naik sendiri 4 sudu','Gula 2 sudu','Serbuk koko 1 sudu','Susu 3 sudu','Minyak 2 sudu','Mug tahan microwave'],
  c:['Masukkan tepung, gula dan koko dalam mug.','Tambah susu dan minyak.','Kacau sampai tak berketul.','Mama microwave 1 minit lebih, sampai tengah masak.','Tunggu suam baru makan.']},
 {id:'kekcawan',n:'Kek Keju Cawan',k:'manis',nw:1,m:20,mama:'Mama cairkan mentega.',b:['Biskut Marie 6 keping','Mentega cair 1 sudu (Mama cairkan)','Keju krim 4 sudu','Susu pekat 2 sudu','Strawberi'],
  c:['Hancurkan biskut dalam beg plastik.','Gaul biskut dengan mentega, tekan dalam cawan.','Kacau keju krim dengan susu pekat.','Sudu keju atas biskut.','Letak strawberi, sejukkan dalam peti ais.']},
 {id:'aiskrimyogurt',n:'Aiskrim Yogurt Buah',k:'manis',nw:1,m:15,mama:'Mama potong buah.',b:['Yogurt 1 cawan','Madu 1 sudu','Strawberi dan mangga (Mama potong)','Acuan aiskrim'],
  c:['Basuh strawberi.','Kacau yogurt dengan madu.','Masukkan buah, gaul.','Sudu ke dalam acuan, pasang batang.','Beku semalaman dalam peti sejuk beku.']},
 {id:'saladbuah',n:'Salad Buah',k:'manis',nw:1,m:15,mama:'Mama potong buah keras dan belah anggur.',b:['Epal, tembikai, pisang','Anggur (Mama belah)','Yogurt 3 sudu','Mangkuk besar'],
  c:['Basuh semua buah.','Potong pisang guna pisau mentega.','Masukkan semua buah dalam mangkuk.','Tambah yogurt.','Gaul perlahan-lahan.']},
 {id:'gulungsosej',n:'Roti Gulung Sosej',nw:1,m:15,mama:'Kuali panas: Mama panaskan sosej dan roti.',b:['Roti 3 keping','Sosej 3 batang','Sos 1 sudu','Mentega sikit'],
  c:['Tekan roti sampai nipis.','Mama masak sosej sampai masak ke tengah.','Sapu sos atas roti, letak sosej suam.','Gulung ketat-ketat, sapu mentega di luar.','Mama bakar sampai perang, potong pendek.']},
 {id:'tunasandwich',n:'Sandwich Tuna',nw:1,m:10,mama:'Mama buka tin tuna sebab tepi tajam.',b:['Tuna 1 tin kecil','Mayonis 2 sudu','Roti 4 keping','Salad'],
  c:['Basuh daun salad.','Mama tuang tuna. Toskan guna penapis.','Gaul tuna dengan mayonis.','Letak salad dan tuna atas roti.','Tutup dengan roti, potong dua guna pisau mentega.']},
 {id:'buburoat',n:'Bubur Oat Pisang',nw:1,m:10,mama:'Api panas: Mama hidupkan api dan berdiri sebelah.',s:1,b:['Oat 6 sudu','Susu 1 cawan','Pisang 1 biji','Madu 1 sudu'],
  c:['Masukkan oat dan susu dalam periuk kecil.','Api kecil. Kacau perlahan-lahan.','Kacau sampai pekat. Tutup api.','Mama tuang dalam mangkuk.','Letak pisang dan madu.']},
 {id:'telurkukus',n:'Telur Kukus',k:'nasi',nw:1,m:20,mama:'Air kukus panas: Mama letak dan angkat mangkuk.',b:['Telur 2 biji','Air 1/2 cawan','Garam sikit','Daun bawang','Gunting kanak-kanak'],
  c:['Pecahkan telur dalam mangkuk tahan panas.','Tambah air dan garam, pukul.','Gunting daun bawang, tabur atas.','Mama kukus 12 minit sampai tengah keras.','Mama angkat. Tunggu suam.']},
 {id:'sosejkicap',n:'Sosej Masak Kicap',k:'nasi',nw:1,m:20,mama:'Api panas: Mama hidupkan api dan berdiri sebelah.',s:1,b:['Sosej 5 batang','Bawang besar (Mama hiris)','Kicap 2 sudu','Sos 1 sudu','Minyak 1 sudu'],
  c:['Potong sosej guna pisau mentega.','Api kecil. Letak minyak dan bawang.','Masukkan sosej, kacau sampai perang.','Masukkan kicap dan sos.','Kacau sampai sosej masak ke tengah. Tutup api.']},
 {id:'timunlobak',n:'Salad Timun Lobak',k:'nasi',nw:1,m:15,mama:'Mama hiris timun dan lobak.',b:['Timun 1 batang','Lobak merah 1/2','Limau kasturi 2 biji','Gula 1 sudu kecil','Garam sikit'],
  c:['Basuh timun, lobak dan limau.','Masukkan timun dan lobak hiris dalam mangkuk.','Perah limau, buang biji.','Tabur gula dan garam.','Gaul sampai rata.']},
 {id:'bihunsup',n:'Bihun Sup',k:'nasi',nw:1,m:30,mama:'Air menggelegak: Mama masak kuah dan tuang.',b:['Bihun 1 keping','Kiub pati ayam 1/2','Sawi','Bebola ikan 6 biji','Air 3 cawan'],
  c:['Rendam bihun dalam air suam.','Koyak sawi dan basuh.','Mama belah bebola ikan, masak sampai timbul.','Mama celur sawi dan bihun.','Susun dalam mangkuk, Mama tuang kuah.']},
 {id:'miloais',n:'Milo Ais',k:'snek',nw:1,m:5,mama:'Mama tuang air panas.',b:['Milo 3 sudu','Susu pekat 1 sudu','Air panas sikit','Air sejuk dan ais'],
  c:['Masukkan Milo dalam gelas.','Mama tuang air panas dan kacau. Biar suam.','Tambah susu pekat, kacau.','Tambah air sejuk.','Masukkan ais.']},
 {id:'satebuah',n:'Sate Buah',k:'snek',nw:1,m:15,mama:'Mama potong buah dan belah anggur.',b:['Tembikai, mangga, anggur belah','Lidi aiskrim atau straw kertas','Coklat sapu sikit','Pinggan'],
  c:['Basuh buah.','Susun buah potong dalam mangkuk ikut warna.','Cucuk buah pada straw perlahan-lahan.','Susun atas pinggan.','Picit coklat sikit atasnya.']},
 {id:'quesadilla',n:'Tortilla Keju',k:'snek',nw:1,m:15,mama:'Api panas: Mama hidupkan api dan berdiri sebelah.',s:1,b:['Roti tortilla 2 keping','Keju parut 1/2 cawan','Jagung rebus 2 sudu','Mentega sikit'],
  c:['Letak keju atas satu tortilla.','Tabur jagung, tutup dengan tortilla kedua.','Api kecil. Letak mentega dan tortilla dalam kuali.','Bawah perang, balikkan. Tunggu keju cair.','Tutup api. Mama potong empat.']}];
const RSX={f:'all',open:''};
/* jenis: k 'nasi' / 'manis' / 'snek', tiada = sarapan. nw = gambar budak lelaki (basuh-b / kemas-b) */
const RS_F=[['all','Semua'],['pagi','Sarapan'],['nasi','Nasi & Lauk'],['manis','Dessert'],['snek','Snek & Minuman'],['stove','Atas dapur'],['self','Buat sendiri'],['new','Belum cuba']];
const rsHit=x=>RSX.f==='all'||(RSX.f==='pagi'?!x.k:RSX.f==='stove'?!!x.s:RSX.f==='self'?!x.mama:RSX.f==='new'?!rsMade(x.id).length:x.k===RSX.f);
const rsChips=()=>`<div class="chips">${RS_F.map(f=>`<button class="pill" data-rs="f|${f[0]}" aria-pressed="${RSX.f===f[0]}">${f[1]}</button>`).join('')}</div>`;
const rsOk=()=>(WL()['bk-resepi-maliq']||{}).s||{};
const rsMade=id=>(((WL()['p-maliq-resepi']||{}).made)||{})[id]||[];
const rsBoss=()=>!wkid()&&wme()==='mira';
const rsPend=()=>RS_L.filter(r=>!rsOk()[r.id]);
const rsImg=r=>`<img src="img/rs/${r.id}.webp" alt="" loading="lazy" onerror="this.remove()">`;
function rsTile(r,tag){const n=rsMade(r.id).length;
  return`<button class="rsi" data-rs="open|${r.id}"><span class="rsph">${rsImg(r)}</span><b>${esc(r.n)}</b><small>${r.m} minit · ${r.s?'atas dapur':r.mama?'panggil Mama':'buat sendiri'}${n?' · dah buat '+n+'×':''}</small>${tag||''}</button>`}
const rsStep=(img,t)=>`<li><span class="rsph"><img src="img/rs/${img}.webp" alt="" loading="lazy" onerror="this.parentNode.remove()"></span><p>${esc(t)}</p></li>`;
function rsFull(r){const kid=wkid(),st=rsOk()[r.id]||'',n=rsMade(r.id).length;
  return`<div class="card rsf"><button class="back" data-rs="open|">‹ Semua resepi</button><div class="rsph big">${rsImg(r)}</div><h2>${esc(r.n)}</h2>
   <p class="rsmeta">${r.m} minit</p>${r.mama?`<p class="rsmama"><b>Panggil Mama / Papa.</b> ${esc(r.mama)}</p>`:`<p class="rsself">Kau boleh buat sendiri!</p>`}
   <h3>Bahan</h3><ul>${r.b.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
   <h3>Cara buat</h3><ol class="rsst">${rsStep(r.nw?'basuh-b':'basuh','Basuh tangan.')}${r.c.map((x,i)=>rsStep(r.id+'-'+(i+1),x)).join('')}${rsStep(r.nw?'kemas-b':'kemas',r.s?'Pastikan api dah tutup. Kemas meja.':'Kemas meja lepas siap.')}</ol>
   ${kid?`<button class="btn rsbig" data-rs="made|${r.id}">${rsMade(r.id).includes(iso(new Date()))?'✓ HARI NI DAH BUAT':'AKU DAH BUAT!'}</button>`:''}
   ${rsBoss()?`<div class="rsact">${st!=='ok'?`<button class="btn" data-rs="ok|${r.id}">✓ Luluskan</button>`:''}${st!=='no'?`<button class="btn ghost" data-rs="no|${r.id}">${st==='ok'?'Sorok daripada Maliq':'Tolak'}</button>`:''}</div>`:''}
   ${!kid&&n?`<p class="note">Maliq dah buat ${n} kali.</p>`:''}</div>`}
function rsView(id){if(id!=='maliq'||!S.ready)return'';const O=rsOk(),kid=wkid(),r=RS_L.find(x=>x.id===RSX.open);
  if(r&&(!kid||O[r.id]==='ok'))return rsFull(r);
  const yes=RS_L.filter(x=>O[x.id]==='ok');let h='';
  if(!kid){const P=rsPend().filter(rsHit),no=RS_L.filter(x=>O[x.id]==='no'&&rsHit(x)),ok=yes.filter(rsHit);
    h+=`<div class="card rsc" data-ck="rspend"><h2>Menunggu kelulusan (${rsPend().length})</h2>${rsChips()}${P.length?`<p class="note">${rsBoss()?'Tekan resepi, baca, kemudian Luluskan atau Tolak. Maliq belum nampak yang ni.':'Tunggu Mira luluskan.'}</p><div class="rsg">${P.map(x=>rsTile(x)).join('')}</div>`:'<p class="note">✓ Tiada yang menunggu di sini.</p>'}</div>`;
    h+=`<div class="card rsc" data-ck="rsok"><h2>Maliq nampak (${ok.length})</h2>${ok.length?`<div class="rsg">${ok.map(x=>rsTile(x)).join('')}</div>`:'<p class="note">Belum ada.</p>'}</div>`;
    if(no.length)h+=`<div class="card rsc" data-ck="rsno"><h2>Ditolak (${no.length})</h2><div class="rsg">${no.map(x=>rsTile(x)).join('')}</div></div>`;
    return h}
  const L=yes.filter(rsHit);
  return`<div class="card rsc" data-ck="rslist"><h2>Resepi Chef Maliq</h2>${yes.length?rsChips()+(L.length?`<div class="rsg">${L.map(x=>rsTile(x)).join('')}</div>`:'<p class="note">Tiada resepi di sini.</p>'):'<p class="note">Mama tengah pilih resepi. Datang tengok lagi nanti!</p>'}</div>`}
function rsClick(b,d){if(d.rs==null)return false;const[k,x]=d.rs.split('|');
  if(k==='open'){RSX.open=x;window.scrollTo(0,0)}
  else if(k==='f')RSX.f=x;
  else if((k==='ok'||k==='no')&&rsBoss()){const D=wdoc('bk-resepi-maliq',{});D.s=D.s||{};D.s[x]=k;wsave('bk-resepi-maliq');RSX.open='';window.scrollTo(0,0);toast(k==='ok'?'Diluluskan. Maliq boleh nampak.':'Disorok daripada Maliq.')}
  else if(k==='made'&&wkid()&&wme()==='maliq'&&rsOk()[x]==='ok'){const t=iso(new Date()),P=wdoc('p-maliq-resepi',{});P.made=P.made||{};const a=P.made[x]=P.made[x]||[];if(!a.includes(t)){a.push(t);wsave('p-maliq-resepi');toast('Hebat, Chef Maliq!')}}
  render(true);return true}
