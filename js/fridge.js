/* In My Fridge (2 Dis 2026, v2 3 Dis 2026). Lakaran: https://claude.ai/artifact/JqwMWUVKM9mXsTgd4de5gt (aliran) dan
   https://claude.ai/artifact/QVuwxRniYyzPfb1VdTBNAQ (kad peti doodle). Tab kedua dalam Menu (W.mtab 'fridge').
   Keputusan Mira: semua label tab ni dalam ENGLISH (nama barang BM / English campur ok); peti doodle 4 pintu: pintu kiri = TO COOK,
   pintu kanan = READY TO EAT (leftover, kek, coklat, meal prep); atas Chiller, bawah Freezer; senarai di BAWAH peti dalam 4 pecahan
   buka / tutup (hijau = to cook, biru = ready to eat, tulisan CAPS); butang besar UPDATE FRIDGE; leftover Chiller 3 hari / Freezer 2 bulan;
   meal prep ikut bilangan bekas (Eat 1); amaran 3 hari; pantry tanpa amaran; TIADA notifikasi (kad Guna dulu dalam tab Menu).
   Data: well/fridge {items:[{id,n,q,loc f|z|p,t c|r,pc bekas,b beli,x guna sebelum,src}], life:{ingKey:hari}, log:[{n,d,k habis|buang}], done:{id resit:1}}
         well/fr-q {q:[{id,t,img | tg,w}]} -> Mac mini fridge_read.py (OCR percuma + Haiku) -> well/fr-r {r:{id:{st,shop,d,items:[{n,q,food,ready,rm}],tok,msg}}}
   Semua selain bacaan resit: 0 token. */
const FR={add:'',sel:'',busy:false,msg:'',off:{},up:false,tick:{},op:{},loc:'f'};
const FR_WARN=3;
const FR_LOC=[['f','Chiller'],['z','Freezer'],['p','Pantry']];
/* [corak, hari peti sejuk, hari sejuk beku, tempat lalai]; 0 = ikut tarikh bungkusan (Mira isi). Leftover / meal prep dulu. */
const FR_LIFE=[
 [/leftover|lauk lebih/,3,60,'f'],
 [/meal prep/,3,90,'z'],
 [/nugget|frozen|sejuk beku|aiskrim|ais krim|ice ?cream|paratha|karipap frozen|fries/,0,90,'z'],
 [/kek ikan|fishcake|fish ?ball|bebola|tauhu|tofu|tempe|santan|mee kuning|kuey ?teow|yong tau/,3,30,'f'],
 [/kek|cake|puding|pudding|kuih|tart|brownie/,4,30,'f'],
 [/coklat|chocolate|biskut|biscuit|cookie/,30,0,'f'],
 [/ayam|chicken|itik|duck|kisar|mince|ikan|fish|udang|prawn|sotong|squid|kerang|ketam|lala|seafood|salmon|siakap|kembung/,2,90,'f'],
 [/daging|beef|lembu|kambing|mutton|lamb|tulang|batang pinang/,3,180,'f'],
 [/tauge|taugeh|sprout|daun sup|daun bawang|daun ketumbar|pudina|kesum|selasih|kucai|daun kari/,3,0,'f'],
 [/cendawan|mushroom|strawberi|strawberry|anggur|grape|betik|papaya|tembikai|melon|mangga|mango/,5,0,'f'],
 [/sawi|bayam|spinach|kangkung|salad|lettuce|kailan|pak ?choy|sayur|greens|pucuk|ulam/,5,0,'f'],
 [/sosej|sosis|sausage|hotdog|burger/,7,60,'f'],
 [/lobak|carrot|kobis|kubis|cabbage|brokoli|broccoli|kacang|bean|terung|eggplant|bendi|okra|timun|cucumber|tomato|cili|chilli|lada benggala|capsicum|labu|pumpkin|jagung|corn|peria|petola|limau|lime|lemon|epal|apple|oren|orange|pear|kiwi/,10,0,'f'],
 [/telur|egg/,21,0,'f'],
 [/susu|milk|yogurt|yoghurt|keju|cheese|krim|cream|mentega|butter|roti|bread|tortilla|jus|juice/,0,0,'f'],
 [/pisang|banana/,4,0,'p']];
const FR_READY=/leftover|lauk lebih|meal prep|kek(?! ikan)|cake|puding|pudding|kuih|tart|brownie|coklat|chocolate|biskut|biscuit|cookie|aiskrim|ais krim|ice ?cream|jus|juice|yogurt|yoghurt|roti|bread|sandwich/;
const frDoc=()=>wdoc('fridge',{items:[]});
const frItems=()=>(WL().fridge||{}).items||[];
const frWho=()=>(window.HS&&HS.who&&HS.who())||'';
const frPlus=(d,n)=>{const t=new Date(d+'T12:00');t.setDate(t.getDate()+n);return iso(t)};
const FR_MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const frD=d=>{if(!d)return'';const t=new Date(d+'T12:00');return t.getDate()+' '+FR_MN[t.getMonth()]};
const frLeft=x=>x.x?Math.round((new Date(x.x+'T12:00')-new Date(TODAY+'T12:00'))/864e5):null;
const frT=x=>x.t||(FR_READY.test(String(x.n||'').toLowerCase())?'r':'c');
function frGuess(n,loc){const s=String(n||'').toLowerCase(),r=FR_LIFE.find(z=>z[0].test(s)),L=((WL().fridge||{}).life)||{},k=ingKey(n);
  const l=loc||(r?r[3]:'p');let days=l==='z'?(r&&r[2])||90:l==='f'?(r?r[1]:0):0;if(l==='f'&&L[k])days=L[k];
  return{loc:l,days,x:days?frPlus(TODAY,days):'',ask:l==='f'&&!!r&&!days}}
function frNew(n,q,src,o){o=o||{};const g=frGuess(n,o.loc),D=frDoc();D.items=D.items||[];
  const it={id:newId(),n:String(n).trim().slice(0,60),q:String(q||'').trim().slice(0,30),loc:g.loc,t:o.t||(FR_READY.test(String(n).toLowerCase())?'r':'c'),b:TODAY,x:o.x!=null?o.x:g.x,src:src||'',by:frWho()};
  if(o.pc)it.pc=o.pc;D.items.unshift(it);return it}
const frSoon=()=>frItems().filter(x=>x.loc!=='p'&&x.x&&frLeft(x)<=FR_WARN).sort((a,b)=>frLeft(a)-frLeft(b));
const frSame=(a,b)=>{const x=ingKey(a),y=ingKey(b);return x.length>2&&y.length>2&&(x===y||(' '+x+' ').includes(' '+y+' ')||(' '+y+' ').includes(' '+x+' '))};   /* perkataan penuh: ayam bukan bayam */
const frHas=n=>frItems().find(x=>frT(x)==='c'&&!(frLeft(x)<0)&&frSame(x.n,n));   /* dah lepas tarikh = tak dikira ada */
/* resepi yang guna bahan TO COOK nak rosak (sedia makan tak dikira) */
function frSuggest(){const soon=frSoon().filter(x=>frT(x)==='c'&&frLeft(x)>=0),pan=menuDoc().pantry||[],out=[];
  (menuDoc().items||[]).forEach((x,i)=>{if(x.cat==='Makan luar'||!(x.ing||[]).length)return;const use=soon.filter(s=>x.ing.some(g=>frSame(s.n,g.n)));
    const miss=x.ing.filter(g=>g.n!=='?'&&!frHas(g.n)&&!pan.includes(ingKey(g.n))&&!WSTAPLE.test(String(g.n).trim()));
    const have=x.ing.filter(g=>frHas(g.n)).length;if(soon.length?use.length:have>=2)out.push({x,i,use,miss,have})});
  return out.sort((a,b)=>b.use.length-a.use.length||a.miss.length-b.miss.length||b.have-a.have).slice(0,3)}
const frDays=l=>l<0?(-l)+(l===-1?' day ago':' days ago'):l===0?'today':l+(l===1?' day':' days');
const frPill=x=>{const l=frLeft(x);return l==null?(frGuess(x.n,x.loc).ask?'<span class="frp q">add date</span>':''):`<span class="frp ${l<=0?'r':l<=FR_WARN?'y':'g'}">${frDays(l)}</span>`};
const frDotC=x=>{const l=frLeft(x);return l==null?'none':l<=0?'#E77F72':l<=FR_WARN?'#F4D06A':'#8FCBA6'};

/* ---------- sticker doodle (garis #2E2723 macam sticker app) ---------- */
const FR_SK=[['bekas',/leftover|lauk lebih/],['prep',/meal prep/],['nugget',/nugget|frozen|sosej|sausage|hotdog|burger|fries/],['kekikan',/kek ikan|fishcake|fish ?ball|bebola|tauhu|tofu|tempe|keju|cheese/],
 ['kek',/kek|cake|puding|pudding|kuih|tart|brownie|aiskrim|ais krim|ice ?cream/],['coklat',/coklat|chocolate|biskut|biscuit|cookie/],['tauge',/tauge|taugeh|sprout/],['ayam',/ayam|chicken|itik|duck/],
 ['ikan',/ikan|fish|salmon|kembung|siakap|udang|prawn|sotong|squid|seafood|kerang|ketam/],['daging',/daging|beef|lembu|kambing|mutton|lamb|kisar|mince/],['telur',/telur|egg/],
 ['susu',/susu|milk|yogurt|yoghurt|jus|juice|krim|cream|santan/],['bawang',/bawang|onion|garlic|halia|ginger|kentang|potato|lobak|carrot/],
 ['sawi',/sawi|bayam|spinach|kangkung|sayur|salad|lettuce|kobis|kubis|cabbage|brokoli|broccoli|daun|greens|kailan|timun|cucumber|tomato|cili|chilli|lada|terung|bendi|kacang|bean|cendawan|mushroom|buah|fruit|epal|apple|oren|orange|pisang|banana|mangga|mango|anggur|grape|strawber|limau|lemon/]];
const frKind=n=>{const s=String(n||'').toLowerCase();return(FR_SK.find(z=>z[1].test(s))||[''])[0]};
const FR_SYM=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="frs-ayam" viewBox="0 0 40 40"><path d="M24 6c7 0 11 5 10 11-1 7-8 10-13 9l-6 6c-1 3-6 4-7 1-3-1-2-6 1-7l6-6c-2-6 2-14 9-14z" fill="#E9B27A" stroke="#2E2723" stroke-width="1.8" stroke-linejoin="round"/><circle cx="22" cy="15" r="1.3" fill="#2E2723"/><circle cx="28" cy="15" r="1.3" fill="#2E2723"/><path d="M23 19q2 2 4 0" fill="none" stroke="#2E2723" stroke-width="1.4" stroke-linecap="round"/></symbol>
<symbol id="frs-telur" viewBox="0 0 40 40"><path d="M20 5c7 0 12 11 12 18s-5 12-12 12S8 30 8 23 13 5 20 5z" fill="#FFF8EA" stroke="#2E2723" stroke-width="1.8"/><circle cx="16.5" cy="22" r="1.3" fill="#2E2723"/><circle cx="23.5" cy="22" r="1.3" fill="#2E2723"/><path d="M17.5 26q2.5 2 5 0" fill="none" stroke="#2E2723" stroke-width="1.4" stroke-linecap="round"/><circle cx="13" cy="25" r="1.6" fill="#F6B7C1"/><circle cx="27" cy="25" r="1.6" fill="#F6B7C1"/></symbol>
<symbol id="frs-susu" viewBox="0 0 40 40"><path d="M12 13l4-7h8l4 7v21H12z" fill="#CFE2FA" stroke="#2E2723" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 13h16" stroke="#2E2723" stroke-width="1.6"/><rect x="15" y="17" width="10" height="7" rx="2" fill="#fff" stroke="#2E2723" stroke-width="1.3"/><circle cx="17" cy="28" r="1.2" fill="#2E2723"/><circle cx="23" cy="28" r="1.2" fill="#2E2723"/><path d="M18.5 31q1.5 1.2 3 0" fill="none" stroke="#2E2723" stroke-width="1.3" stroke-linecap="round"/></symbol>
<symbol id="frs-sawi" viewBox="0 0 40 40"><path d="M20 35c-9-3-13-12-10-22 5 1 8 5 10 10 2-6 5-11 11-12 2 11-2 21-11 24z" fill="#9DD49B" stroke="#2E2723" stroke-width="1.8" stroke-linejoin="round"/><path d="M20 35V20" stroke="#2E2723" stroke-width="1.5"/><circle cx="16" cy="24" r="1.2" fill="#2E2723"/><circle cx="24" cy="24" r="1.2" fill="#2E2723"/><path d="M18 28q2 1.6 4 0" fill="none" stroke="#2E2723" stroke-width="1.3" stroke-linecap="round"/></symbol>
<symbol id="frs-tauge" viewBox="0 0 40 40"><path d="M9 33c3-10 6-17 4-25M18 34c1-9 3-16 7-24M27 34c-1-8 2-14 6-19" fill="none" stroke="#2E2723" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="13" cy="7" rx="3.2" ry="2.4" fill="#F4DF7A" stroke="#2E2723" stroke-width="1.4"/><ellipse cx="25" cy="9" rx="3.2" ry="2.4" fill="#F4DF7A" stroke="#2E2723" stroke-width="1.4"/><ellipse cx="33" cy="14" rx="3" ry="2.2" fill="#F4DF7A" stroke="#2E2723" stroke-width="1.4"/></symbol>
<symbol id="frs-kekikan" viewBox="0 0 40 40"><ellipse cx="20" cy="22" rx="14" ry="11" fill="#F7C9C9" stroke="#2E2723" stroke-width="1.8"/><path d="M11 18q9-6 18 0" fill="none" stroke="#E58C98" stroke-width="2.2" stroke-linecap="round"/><circle cx="16" cy="24" r="1.2" fill="#2E2723"/><circle cx="24" cy="24" r="1.2" fill="#2E2723"/><path d="M18 27.5q2 1.6 4 0" fill="none" stroke="#2E2723" stroke-width="1.3" stroke-linecap="round"/></symbol>
<symbol id="frs-bawang" viewBox="0 0 40 40"><path d="M20 8c2 4 12 8 12 17 0 6-5 10-12 10S8 31 8 25c0-9 10-13 12-17z" fill="#D9B3E6" stroke="#2E2723" stroke-width="1.8" stroke-linejoin="round"/><path d="M20 8V4" stroke="#2E2723" stroke-width="1.6" stroke-linecap="round"/><circle cx="16.5" cy="25" r="1.2" fill="#2E2723"/><circle cx="23.5" cy="25" r="1.2" fill="#2E2723"/><path d="M18.5 28.5q1.5 1.3 3 0" fill="none" stroke="#2E2723" stroke-width="1.3" stroke-linecap="round"/></symbol>
<symbol id="frs-nugget" viewBox="0 0 40 40"><path d="M9 20c0-7 6-11 12-10s11 5 10 12-6 10-12 9-10-4-10-11z" fill="#F1C766" stroke="#2E2723" stroke-width="1.8"/><circle cx="14" cy="16" r="1" fill="#C99430"/><circle cx="26" cy="27" r="1" fill="#C99430"/><circle cx="17" cy="21" r="1.2" fill="#2E2723"/><circle cx="24" cy="21" r="1.2" fill="#2E2723"/><path d="M19 24.5q1.5 1.3 3 0" fill="none" stroke="#2E2723" stroke-width="1.3" stroke-linecap="round"/></symbol>
<symbol id="frs-ikan" viewBox="0 0 40 40"><path d="M6 20c5-8 18-10 24-2l5-5v14l-5-5c-6 8-19 6-24-2z" fill="#A9C8F7" stroke="#2E2723" stroke-width="1.8" stroke-linejoin="round"/><circle cx="13" cy="19" r="1.4" fill="#2E2723"/><path d="M11 23q2 1.5 4 0" fill="none" stroke="#2E2723" stroke-width="1.3" stroke-linecap="round"/><path d="M20 15v10" stroke="#2E2723" stroke-width="1.2"/></symbol>
<symbol id="frs-daging" viewBox="0 0 40 40"><path d="M8 18c2-7 12-10 20-7s8 12 3 17-15 7-20 3-4-7-3-13z" fill="#EE9A93" stroke="#2E2723" stroke-width="1.8"/><path d="M14 17q8-4 15 1" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="16" cy="23" r="1.2" fill="#2E2723"/><circle cx="23" cy="23" r="1.2" fill="#2E2723"/><path d="M18 26.5q1.8 1.4 3.6 0" fill="none" stroke="#2E2723" stroke-width="1.3" stroke-linecap="round"/></symbol>
<symbol id="frs-bekas" viewBox="0 0 40 40"><rect x="8" y="16" width="24" height="17" rx="4" fill="#F6C27A" stroke="#2E2723" stroke-width="1.8"/><rect x="6" y="11" width="28" height="7" rx="3" fill="#CDB8F5" stroke="#2E2723" stroke-width="1.8"/><path d="M16 8q2-3 0-5M23 8q2-3 0-5" fill="none" stroke="#2E2723" stroke-width="1.2" stroke-linecap="round"/><circle cx="16.5" cy="24" r="1.2" fill="#2E2723"/><circle cx="23.5" cy="24" r="1.2" fill="#2E2723"/><path d="M18.5 27.5q1.5 1.3 3 0" fill="none" stroke="#2E2723" stroke-width="1.3" stroke-linecap="round"/></symbol>
<symbol id="frs-kek" viewBox="0 0 40 40"><path d="M6 31h28V15L6 24z" fill="#F7E3B5" stroke="#2E2723" stroke-width="1.8" stroke-linejoin="round"/><path d="M6 24l28-9v5L6 28z" fill="#F6B7C1" stroke="#2E2723" stroke-width="1.4" stroke-linejoin="round"/><circle cx="29" cy="12" r="3" fill="#E77F72" stroke="#2E2723" stroke-width="1.3"/><circle cx="20" cy="27" r="1.1" fill="#2E2723"/><circle cx="26" cy="25.5" r="1.1" fill="#2E2723"/></symbol>
<symbol id="frs-coklat" viewBox="0 0 40 40"><g transform="rotate(-14 20 20)"><rect x="9" y="7" width="22" height="27" rx="3" fill="#9A6A4A" stroke="#2E2723" stroke-width="1.8"/><path d="M9 16h22M9 25h22M20 7v9" stroke="#2E2723" stroke-width="1.2"/><path d="M9 25h22v6a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" fill="#D9DEE6" stroke="#2E2723" stroke-width="1.6"/><circle cx="16" cy="20" r="1.1" fill="#fff"/><circle cx="24" cy="20" r="1.1" fill="#fff"/></g></symbol>
<symbol id="frs-prep" viewBox="0 0 40 40"><rect x="5" y="11" width="30" height="21" rx="4" fill="#fff" stroke="#2E2723" stroke-width="1.8"/><path d="M19 11v21M19 21h16" stroke="#2E2723" stroke-width="1.4"/><circle cx="12" cy="21" r="5" fill="#F4F0E6" stroke="#2E2723" stroke-width="1.1"/><path d="M22 14h10v5H22z" fill="#9DD49B"/><path d="M22 24h10v5H22z" fill="#E9B27A"/><circle cx="10.5" cy="20" r="1" fill="#2E2723"/><circle cx="13.5" cy="20" r="1" fill="#2E2723"/></symbol>
<symbol id="frs-salji" viewBox="0 0 20 20"><path d="M10 2v16M3 6l14 8M17 6L3 14" stroke="#7FA3D6" stroke-width="1.6" stroke-linecap="round"/></symbol>
</defs></svg>`;
/* sticker dalam SVG peti; balang dengan huruf pertama bila tiada sticker */
function frStkSvg(x,cx,cy,sz,rot){const k=frKind(x.n),h=sz/2,c=frDotC(x),sel=FR.sel===x.id;
  const body=k?`<use href="#frs-${k}" x="${cx-h}" y="${cy-h}" width="${sz}" height="${sz}"/>`:
   `<rect x="${cx-h*.7}" y="${cy-h*.75}" width="${h*1.4}" height="${h*1.6}" rx="4" fill="#FFE9C7" stroke="#2E2723" stroke-width="1.5"/><rect x="${cx-h*.8}" y="${cy-h*.95}" width="${h*1.6}" height="${h*.45}" rx="2" fill="#CDB8F5" stroke="#2E2723" stroke-width="1.3"/><text x="${cx}" y="${cy+h*.45}" text-anchor="middle" font-family="Jost,sans-serif" font-size="${sz*.42}" font-weight="700" fill="#2E2723">${esc(String(x.n||'?').trim().charAt(0).toUpperCase())}</text>`;
  return`<g transform="rotate(${rot} ${cx} ${cy})">${sel?`<circle cx="${cx}" cy="${cy}" r="${h+3}" fill="#BFE6D2"/>`:''}${body}${c==='none'?`<circle cx="${cx+h*.75}" cy="${cy-h*.75}" r="3.4" fill="#fff" stroke="#2E2723" stroke-width="1.1" stroke-dasharray="1.6 1.4"/>`:`<circle cx="${cx+h*.75}" cy="${cy-h*.75}" r="3.4" fill="${c}" stroke="#2E2723" stroke-width="1.1"/>`}${x.pc>1?`<text x="${cx}" y="${cy+h+7}" text-anchor="middle" font-family="Jost,sans-serif" font-size="7" font-weight="700" fill="#2E2723">×${x.pc}</text>`:''}</g>`}
/* susun barang ikut pintu: yang nak rosak dulu */
const frOrder=L=>L.slice().sort((a,b)=>(frLeft(a)==null?9e9:frLeft(a))-(frLeft(b)==null?9e9:frLeft(b)));
const frDoor=(loc,t)=>frOrder(frItems().filter(x=>x.loc===loc&&frT(x)===t));
const FR_DOORS=[['f','c',15,40,113,'to cook','#9A4F5D'],['f','r',87,40,113,'ready to eat','#3D6FB0'],['z','c',15,167,78,'frozen','#3D6FB0'],['z','r',87,167,78,'leftovers & prep','#3D6FB0']];
function frFridge(){let st='',hot='';const any=frItems().some(x=>x.loc!=='p');
  FR_DOORS.forEach(([loc,t,x0,y0,h,lab,col])=>{const L=frDoor(loc,t),ch=loc==='f',rows=ch?[y0+28,y0+64]:[y0+33,y0+60],slots=[[x0+15,rows[0]],[x0+43,rows[0]],[x0+15,rows[1]],[x0+43,rows[1]]];
    st+=`<text x="${x0+29}" y="${y0+10}" text-anchor="middle" font-family="Caveat,cursive" font-size="10.5" font-weight="700" fill="${col}">${esc(lab)}</text>`;
    const show=L.length>4?L.slice(0,3):L;
    show.forEach((it,i)=>{const[cx,cy]=slots[i];st+=frStkSvg(it,cx,cy,ch?26:24,[-7,6,4,-5][i]);
      hot+=`<button class="frhot" style="left:${(cx/160*100).toFixed(1)}%;top:${(cy/268*100).toFixed(1)}%" data-fr="pick|${it.id}" aria-label="${esc(it.n)}"></button>`});
    if(L.length>4){const[cx,cy]=slots[3];st+=`<circle cx="${cx}" cy="${cy}" r="11" fill="#fff" stroke="#2E2723" stroke-width="1.3"/><text x="${cx}" y="${cy+4}" text-anchor="middle" font-family="Caveat,cursive" font-size="14" font-weight="700" fill="#2E2723">+${L.length-3}</text>`;
      hot+=`<button class="frhot" style="left:${(cx/160*100).toFixed(1)}%;top:${(cy/268*100).toFixed(1)}%" data-fr="grp|${loc}${t}" aria-label="Show all"></button>`}
    if(ch)st+=`<path d="M${x0+4} ${y0+46}H${x0+54}M${x0+4} ${y0+82}H${x0+54}" stroke="#2E2723" stroke-width="1.2" stroke-opacity=".25" stroke-linecap="round"/>`});
  return`<div class="frbox">${FR_SYM}<svg class="frsvg" viewBox="0 0 160 268" role="img" aria-label="Fridge with ${frItems().filter(x=>x.loc!=='p').length} items">
   <rect x="8" y="10" width="144" height="242" rx="20" fill="#E3F1EA" stroke="#2E2723" stroke-width="2.4"/>
   <circle cx="72" cy="22" r="1.8" fill="#2E2723"/><circle cx="88" cy="22" r="1.8" fill="#2E2723"/><path d="${any?'M75 26q5 4 10 0':'M75 27q5 -3 10 0'}" fill="none" stroke="#2E2723" stroke-width="1.8" stroke-linecap="round"/>
   <circle cx="64" cy="26" r="2.6" fill="#F6B7C1"/><circle cx="96" cy="26" r="2.6" fill="#F6B7C1"/>
   <path d="M8 160H152M80 34V252" stroke="#2E2723" stroke-width="2.2"/><path d="M8 34H152" stroke="#2E2723" stroke-width="1.6" stroke-dasharray="1 4" stroke-linecap="round"/>
   <rect x="15" y="40" width="58" height="113" rx="11" fill="#fff" fill-opacity=".72" stroke="#2E2723" stroke-opacity=".3" stroke-width="1.2"/><rect x="87" y="40" width="58" height="113" rx="11" fill="#fff" fill-opacity=".72" stroke="#2E2723" stroke-opacity=".3" stroke-width="1.2"/>
   <rect x="15" y="167" width="58" height="78" rx="11" fill="#EAF2FD" stroke="#2E2723" stroke-opacity=".3" stroke-width="1.2"/><rect x="87" y="167" width="58" height="78" rx="11" fill="#EAF2FD" stroke="#2E2723" stroke-opacity=".3" stroke-width="1.2"/>
   <rect x="72" y="88" width="5" height="26" rx="2.5" fill="#fff" stroke="#2E2723" stroke-width="1.6"/><rect x="83" y="88" width="5" height="26" rx="2.5" fill="#fff" stroke="#2E2723" stroke-width="1.6"/>
   <rect x="72" y="192" width="5" height="22" rx="2.5" fill="#fff" stroke="#2E2723" stroke-width="1.6"/><rect x="83" y="192" width="5" height="22" rx="2.5" fill="#fff" stroke="#2E2723" stroke-width="1.6"/>
   <use href="#frs-salji" x="17" y="236" width="8" height="8"/><use href="#frs-salji" x="135" y="236" width="8" height="8"/>
   <rect x="24" y="252" width="16" height="7" rx="3" fill="#2E2723"/><rect x="120" y="252" width="16" height="7" rx="3" fill="#2E2723"/>${st}</svg>${hot}</div>`}

/* ---------- senarai bawah peti: 4 pecahan buka / tutup ---------- */
const FR_GRP=[['f','c','🥕','TO COOK'],['f','r','🍰','READY TO EAT'],['z','c','🥕','FROZEN · TO COOK'],['z','r','🍱','LEFTOVERS & MEAL PREP']];
const frRow=x=>`<div class="frit${FR.sel===x.id?' on':''}"><button class="frhd" data-fr="sel|${x.id}" aria-expanded="${FR.sel===x.id}">${frStkMini(x)}<span class="nm"><span class="frnm">${esc(x.n)}</span><small>${[x.pc?x.pc+(x.pc===1?' box':' boxes'):x.q,x.b?'bought '+frD(x.b):''].filter(Boolean).map(esc).join(' · ')}</small></span>${frPill(x)}</button>${FR.sel===x.id?frEdit(x):''}</div>`;
const frStkMini=x=>{const k=frKind(x.n);return k?`<svg class="frmi" viewBox="0 0 40 40" aria-hidden="true"><use href="#frs-${k}"/></svg>`:`<span class="frmi frlt">${esc(String(x.n||'?').trim().charAt(0).toUpperCase())}</span>`};
function frEdit(x){return`<div class="fred"><div class="chips frwrap">${FR_LOC.map(l=>`<button class="pill" data-fr="loc|${x.id}|${l[0]}" aria-pressed="${x.loc===l[0]}">${l[1]}</button>`).join('')}</div>
  <div class="chips frwrap"><button class="pill" data-fr="typ|${x.id}|c" aria-pressed="${frT(x)==='c'}">🥕 To cook</button><button class="pill" data-fr="typ|${x.id}|r" aria-pressed="${frT(x)==='r'}">🍰 Ready to eat</button></div>
  <label class="fl">Use by<input class="txt" type="date" id="frx-${x.id}" data-frx="${x.id}" value="${esc(x.x||'')}"></label>
  <div class="racts">${x.pc?`<button class="sedit on" data-fr="eat|${x.id}">Eat 1 · ${x.pc} left</button>`:`<button class="sedit on" data-fr="gone|${x.id}|habis">Finished</button>`}<button class="sedit" data-fr="gone|${x.id}|buang">Throw away (spoiled)</button>${x.loc==='f'?`<button class="sedit" data-fr="loc|${x.id}|z">❄ Freeze</button>`:''}</div></div>`}
function frGroups(){let h='';['f','z'].forEach(loc=>{const G=FR_GRP.filter(g=>g[0]===loc).map(g=>[g,frDoor(loc,g[1])]).filter(z=>z[1].length);if(!G.length)return;
  h+=`<p class="frsec">${loc==='f'?'❄ CHILLER':'🧊 FREEZER'}</p>`;
  G.forEach(([[l,t,ic,lab],L])=>{const k=l+t,today=L.filter(x=>x.x&&frLeft(x)<=0).length,soon=L.filter(x=>x.x&&frLeft(x)>0&&frLeft(x)<=FR_WARN).length,op=FR.op[k]!=null?FR.op[k]:(today+soon>0);
    h+=`<details class="frgp ${t==='r'?'rdy':''}" data-frg="${k}" ${op?'open':''}><summary><span class="fgi">${ic}</span><span class="fgl">${lab}<small>${L.length} ${L.length===1?'item':'items'}</small></span>${today?`<span class="frp r">${today} today</span>`:soon?`<span class="frp y">${soon} expiring</span>`:''}<span class="fgc">▾</span></summary><div class="fgr">${L.map(frRow).join('')}</div></details>`})});
  return h}

/* ---------- UPDATE FRIDGE: tambah + tick yang habis + Save ---------- */
const FR_ADD=[['scan','📷 Scan receipt'],['man','＋ Type item'],['lo','🍱 Leftovers'],['prep','🥡 Meal prep'],['ck','✓ From checklist']];
const frCk=()=>(((S.lists||{}).checklist||{}).items||[]).map((z,i)=>[z,i]).filter(([z])=>z.done&&/^Beli: /.test(z.n)&&!z.fr);
const frLocPick=()=>`<div class="chips frwrap">${FR_LOC.slice(0,2).map(l=>`<button class="pill" data-fr="aloc|${l[0]}" aria-pressed="${FR.loc===l[0]}">${l[1]}</button>`).join('')}${FR.add==='man'?`<button class="pill" data-fr="aloc|p" aria-pressed="${FR.loc==='p'}">Pantry</button>`:''}</div>`;
function frAddForm(){const a=FR.add;if(!a)return'';
  if(a==='scan')return`<p class="note">${FR.busy?'Sending…':'Pick a receipt photo. You can also send it to the family Telegram with the caption <b>RESIT</b>.'}</p>`;
  if(a==='man')return`<div class="form">${wfl('Item',wIn('fr-n','e.g. Ayam paha / Chicken thigh'))}${wfl('Quantity (optional)',wIn('fr-q','e.g. 1 kg'))}</div>${frLocPick()}<div class="racts"><button class="sedit on" data-fr="msave">Add</button></div>`;
  if(a==='lo'){const t=menuOf(TODAY);return`<div class="form">${wfl('Dish',wIn('fr-n','e.g. Ayam masak merah',t&&t.n&&!/^Leftover/.test(t.n)?t.n:''))}${wfl('Boxes',wIn('fr-pc','1','1'))}</div>${frLocPick()}<p class="note">Chiller: use within 3 days. Freezer: 2 months.</p><div class="racts"><button class="sedit on" data-fr="losave">Add leftovers</button></div>`}
  if(a==='prep')return`<div class="form">${wfl('Meal',wIn('fr-n','e.g. Nasi ayam'))}${wfl('Boxes',wIn('fr-pc','4','4'))}</div>${frLocPick()}<p class="note">Tap "Eat 1" each time. It disappears at 0.</p><div class="racts"><button class="sedit on" data-fr="prsave">Add meal prep</button></div>`;
  if(a==='ck'){const L=frCk();return L.length?`<p class="note">Ticked "Beli" items in your checklist:</p>`+L.map(([z,i])=>`<button class="frck" data-fr="ktog|${i}" aria-pressed="${!FR.off['k'+i]}"><i>${FR.off['k'+i]?'':'✓'}</i><span class="nm">${esc(z.n.slice(6))}</span></button>`).join('')+`<div class="racts"><button class="sedit on" data-fr="ksave">Add to fridge</button></div>`:`<p class="note">No ticked "Beli" items yet. They appear in the checklist when you set a menu.</p>`}
  return''}
function frUpdate(){const its=frItems(),n=Object.keys(FR.tick).filter(k=>FR.tick[k]&&its.some(x=>x.id===k)).length;
  let h=`<div class="frad">${FR_ADD.map(([k,l])=>`<button class="fradb" data-fr="${k==='scan'?'scan':'add|'+k}" aria-pressed="${FR.add===k}">${l}${k==='scan'?' '+wtok('lo'):''}</button>`).join('')}</div>`+frAddForm()+(FR.msg?`<p class="note">${esc(FR.msg)}</p>`:'');
  if(its.length){h+=`<p class="frsec">TICK WHAT'S FINISHED</p>`;
    [['f','Chiller'],['z','Freezer'],['p','Pantry']].forEach(([loc,lab])=>{const L=frOrder(its.filter(x=>x.loc===loc));if(!L.length)return;h+=`<p class="frsub">${lab}</p>`+L.map(x=>`<div class="frur"><button class="frck" data-fr="utog|${x.id}" aria-pressed="${!!FR.tick[x.id]}"><i>${FR.tick[x.id]?'✓':''}</i><span class="nm">${esc(x.n)}${x.q?' <small>'+esc(x.q)+'</small>':''}</span></button>${x.pc?`<button class="sedit" data-fr="eat|${x.id}">Eat 1 · ${x.pc}</button>`:frPill(x)}</div>`).join('')})}
  return h+`<button class="frbig" data-fr="usave">${n?'SAVE · '+n+(n===1?' ITEM':' ITEMS')+' OUT OF FRIDGE':'DONE'}</button>`}

/* ---------- kad dalam tab Menu (BM, macam tab Menu): Guna dulu + Lepas masak ---------- */
function frTabs(){const n=frSoon().length+frPend().length;return`<div class="mtabs" role="tablist"><button role="tab" data-mtab="menu" aria-selected="${W.mtab!=='fridge'}">Menu &amp; resepi</button><button role="tab" data-mtab="fridge" aria-selected="${W.mtab==='fridge'}">In My Fridge${n?`<i class="bkn">${n}</i>`:''}</button></div>`}
function frSugHtml(S2,full,en){return S2.map(s=>`<div class="frsg"><span class="nm"><span class="cute">${esc(s.x.n)}</span><small>${s.use.length?(en?'Uses: ':'Guna: ')+s.use.map(u=>esc(u.n)+' ('+(en?frDays(frLeft(u)):frLeft(u)<=0?'hari ni':frLeft(u)+' hari')+')').join(', ')+' · ':''}${s.miss.length?(en?'missing '+s.miss.length:'kurang '+s.miss.length+' bahan'):(en?'you have everything else':'semua bahan lain ada')}</small></span><span class="frsga"><button class="sedit on" data-setmenu="${s.i}">${en?'Make today\'s menu':'Jadi menu'}</button>${full&&s.miss.length?`<button class="sedit" data-fr="groc|${s.i}">＋ Checklist</button>`:''}</span></div>`).join('')}
function frSoonCard(){const soon=frSoon();if(!soon.length)return'';const sg=frSuggest().filter(s=>s.use.length).slice(0,2),lo=soon.filter(x=>frT(x)==='r'&&frLeft(x)>=0);   /* dah lepas tarikh = tak dicadang untuk dimakan */
  return`<div class="card frsoon" data-ck="frsoon"><span class="stk s1">${wfood(soon[0].n,40)}</span><div class="head"><h2>Guna dulu</h2><button class="sedit" data-mtab="fridge">Buka peti</button></div>
   <div class="ings">${soon.slice(0,8).map(x=>`<span class="fr${frLeft(x)<=0?'r':'y'}">${esc(x.n)} · ${frLeft(x)<0?'dah lepas':frLeft(x)===0?'hari ni':frLeft(x)+' hari'}</span>`).join('')}</div>
   ${lo.length?`<div class="racts">${lo.slice(0,2).map(x=>`<button class="sedit on" data-fr="lonight|${x.id}">Makan ${esc(x.n.replace(/^Leftover:\s*/i,'leftover '))} malam ni</button>`).join('')}</div>`:''}
   ${sg.length?`<p class="dayh">Masak ni dulu</p>`+frSugHtml(sg):''}${wrow('pot,heart,sparkle,flower,star')}</div>`}
/* Lepas masak (14 Dis 2026, Mira: "A, but make it logical"): banding kuantiti resepi dengan kuantiti dalam peti, 0 token.
   1) unit sama → tolak: baki ≤ 10% = habis, selain tu kuantiti dalam peti dikemas kini
   2) guna sikit (sudu, ulas, secubit, kurang 1 unit) → ada lagi
   3) tak tahu kuantiti → ikut jenis: cepat rosak (≤ 5 hari: ayam, ikan, sayur daun) dalam Chiller = habis; telur, susu, sos, lobak, Freezer = ada lagi
   Mira boleh tekan untuk tukar. k = {id:{on:habis?, q:kuantiti baru}} */
const FR_FR={'½':.5,'¼':.25,'¾':.75,'⅓':1/3,'⅔':2/3};
const FR_U=[[/^(kg|kilo|kilogram)$/,'g',1000],[/^(g|gm|gram)$/,'g',1],[/^(lb|lbs|paun)$/,'g',454],[/^(l|liter|litre)$/,'ml',1000],[/^ml$/,'ml',1],[/^cawan$/,'ml',250],
  [/^(biji|pcs?|butir|s)$/,'biji',1],[/^(paket|peket|pek|pack|packs|pkt)$/,'paket',1],[/^(keping|slice|slices)$/,'keping',1],[/^(ketul|batang|ekor|ikat|tin|botol|kotak|blok|kepala|papan)$/,'',1]];
function frQty(q){let s=String(q||'').toLowerCase().replace(/\([^)]*\)/g,' ').replace(/(\d)\s*([½¼¾⅓⅔])/g,(_,a,b)=>String(+a+FR_FR[b])).replace(/[½¼¾⅓⅔]/g,m=>String(FR_FR[m])).replace(/(\d+)\s+(\d)\/(\d)/g,(_,a,b,c)=>String(+a+b/c)).replace(/(\d+)\/(\d+)/g,(_,a,b)=>String(a/b)).replace(/\bsetengah\b/g,'0.5').trim();
  const m=s.match(/^(\d+(?:\.\d+)?)(?:\s*[-–]\s*(\d+(?:\.\d+)?))?\s*['’]?\s*([a-z]*)/);if(!m)return null;const v=+(m[2]||m[1]),w=m[3];if(!(v>0))return null;
  if(!w)return{v,u:'biji',f:1,w:''};const r=FR_U.find(z=>z[0].test(w));return r?{v:v*r[2],u:r[1]||w,f:r[2],w}:null}
const FR_TINY=/\b(sudu|ulas|helai|secubit|sedikit|sikit|secukup\w*|segenggam|genggam|hiris|inci|ruas|titis|perahan|kiub|tbsp|tsp|sprig)\b/;
function frCalc(it,gs){const h=frQty(it.q),us=gs.map(g=>frQty(g.q)),num=v=>String(Math.round(v*100)/100);
  if(h&&us.every(u=>u&&u.u===h.u)){const left=h.v-us.reduce((s,u)=>s+u.v,0);if(left<=h.v*.1)return{on:1};
    const raw=String(it.q).trim(),q=h.u==='g'&&h.f>1||h.u==='ml'&&h.f>1?(left>=1000?num(left/1000)+(h.u==='g'?' kg':' L'):Math.round(left)+' '+h.u):h.u==='g'||h.u==='ml'?Math.round(left)+' '+h.u:(num(left)+' '+(h.w||(/^\d+$/.test(raw)?'':h.u))).trim();return{on:0,q}}
  if(gs.every((g,i)=>FR_TINY.test(String(g.q||'').toLowerCase())||(us[i]&&!/^(g|ml)$/.test(us[i].u)&&us[i].v<1)))return{on:0};
  const r=FR_LIFE.find(z=>z[0].test(String(it.n).toLowerCase()));return{on:it.loc==='f'&&r&&r[1]>0&&r[1]<=5?1:0}}
const FR_PATI=/\b(serbuk|kiub|cube|pati|stok|stock|perisa|powder|sos|kicap|minyak)\b/;
function frAfterCook(x){const k={},ing=(x.ing||[]).map(g=>({q:g.q,n:String(g.n||'').replace(/\([^)]*\)/g,' ').trim()})).filter(g=>g.n&&g.n!=='?');
  frItems().forEach(it=>{if(frT(it)!=='c')return;const a=String(it.n).toLowerCase(),gs=ing.filter(g=>frSame(it.n,g.n)&&FR_PATI.test(a)===FR_PATI.test(g.n.toLowerCase()));if(gs.length)k[it.id]=frCalc(it,gs)});
  W.frcook={n:x.n,ids:Object.keys(k),k};FR.off={}}
const frCookK=x=>((W.frcook||{}).k||{})[x.id]||{};
const frCookOn=x=>FR.off[x.id]!=null?FR.off[x.id]===1:!!frCookK(x).on;
function frCookCard(){const c=W.frcook;if(!c)return'';const its=frItems().filter(x=>c.ids.includes(x.id)),lo=FR.off.lo;
  return`<div class="card frsoon" data-ck="frcook"><div class="head"><h2>Lepas masak</h2></div>
   ${its.length?`<p class="note">Kau masak <b>${esc(c.n)}</b>. App dah agak ikut resepi. Salah? Tekan bahan tu untuk tukar.</p><div class="chips frwrap">${its.map(x=>`<button class="pill" data-fr="ctog|${x.id}" aria-pressed="${frCookOn(x)}">${esc(x.n)} · ${frCookOn(x)?'habis':frCookK(x).q?'baki '+esc(frCookK(x).q):'ada lagi'}</button>`).join('')}</div>`:''}
   <p class="note">Ada lebihan? Simpan sebagai leftover:</p><div class="chips frwrap"><button class="pill" data-fr="clo|f" aria-pressed="${lo==='f'}">Chiller (3 hari)</button><button class="pill" data-fr="clo|z" aria-pressed="${lo==='z'}">Freezer (2 bulan)</button></div>
   <div class="racts"><button class="sedit on" data-fr="cdone">Simpan</button><button class="sedit" data-fr="cskip">Langkau</button></div></div>`}

/* ---------- resit ---------- */
const frQ=()=>((WL()['fr-q']||{}).q)||[];
const frR=()=>((WL()['fr-r']||{}).r)||{};
const frPend=()=>{const dn=(WL().fridge||{}).done||{},R=frR();return frQ().filter(q=>R[q.id]&&!dn[q.id])};
const frWait=()=>{const R=frR();return frQ().filter(q=>!R[q.id]&&Date.now()-q.t<864e5)};
function frReceipt(q){const r=frR()[q.id];if(r.st!=='ok'||!(r.items||[]).length)return`<div class="card" data-ck="frrc"><div class="head"><h2>Receipt</h2></div><p class="note">⚠️ ${esc(r.msg||'Could not read this receipt. Take the photo again in good light.')}</p><div class="racts"><button class="sedit" data-fr="rdrop|${q.id}">OK</button></div></div>`;
  const on=(it,i)=>FR.off[q.id+i]==null?!!it.food:FR.off[q.id+i]===1,n=r.items.filter(on).length;
  return`<div class="card" data-ck="frrc"><div class="head"><h2>Receipt${r.shop?' · '+esc(r.shop):''}</h2>${wtok(r.tok?BL_TIER(r.tok):'')}</div><p class="note">Check first. Tap an item to leave it out or add it.</p>
   ${r.items.map((it,i)=>{const g=frGuess(it.n),t=it.ready||FR_READY.test(String(it.n).toLowerCase());return`<button class="frck" data-fr="rtog|${q.id}|${i}" aria-pressed="${on(it,i)}"><i>${on(it,i)?'✓':''}</i><span class="nm">${esc(it.n)}${it.q?' <small>'+esc(it.q)+'</small>':''}<small>${it.food?FR_LOC.find(l=>l[0]===g.loc)[1]+' · '+(t?'ready to eat':'to cook')+(g.x?' · use by '+frD(g.x):g.ask?' · check pack date':''):'not food'}</small></span></button>`}).join('')}
   <div class="racts"><button class="sedit on" data-fr="rsave|${q.id}">Add ${n} ${n===1?'item':'items'}</button><button class="sedit" data-fr="rdrop|${q.id}">Discard receipt</button></div></div>`}
async function frScan(){const inp=document.createElement('input');inp.type='file';inp.accept='image/*';
  inp.onchange=async()=>{const f=(inp.files||[])[0];if(!f)return;FR.busy=true;FR.msg='';render(true);
    try{const A=await window.claude.use('assets'),sm=typeof blShrink==='function'?await blShrink(f):f,r=await A.upload(sm);
      const Q=wdoc('fr-q',{q:[]});Q.q=Q.q||[];Q.q.push({id:newId(),t:Date.now(),img:r.id,w:frWho()});Q.q=Q.q.slice(-30);wsave('fr-q');FR.add='';FR.msg='Receipt sent. The Mac mini reads it in a few minutes.'}
    catch(e){FR.msg='Could not send the receipt. Try again.'}
    FR.busy=false;render(true)};inp.click()}

/* ---------- tab In My Fridge ---------- */
function vFridge(){const its=frItems(),soon=frSoon(),sg=frSuggest(),pan=frOrder(its.filter(x=>x.loc==='p')),inF=its.filter(x=>x.loc!=='p').length,lg=((WL().fridge||{}).log||[]).filter(l=>String(l.d).slice(0,7)===TODAY.slice(0,7));
  let h=`<div class="card" data-ck="frmain"><span class="stk s1">${wfood('sayur',40)}</span><div class="head"><h2>In My Fridge</h2><button class="sedit on" data-fr="up">${FR.up?'Close':'＋ Add'}</button></div>`+
   frWait().map(()=>`<p class="note">⏳ Reading a receipt…</p>`).join('')+
   `<p class="cute ctr">${its.length?its.length+(its.length===1?' item':' items')+' · '+(soon.length?soon.length+' to use first':'all still good'):'Nothing here yet'}</p>`+wrow('heart,pot,flower,star,sparkle,heart')+`</div>`;
  h+=frPend().map(frReceipt).join('');
  if(soon.length)h+=`<div class="card frsoon" data-ck="frguna"><div class="head"><h2>Use first</h2></div>${soon.map(frRow).join('')}${soon.some(x=>frT(x)==='r'&&frLeft(x)>=0)?`<div class="racts">${soon.filter(x=>frT(x)==='r'&&frLeft(x)>=0).slice(0,2).map(x=>`<button class="sedit on" data-fr="lonight|${x.id}">Have ${esc(x.n.replace(/^Leftover:\s*/i,''))} tonight</button>`).join('')}</div>`:''}</div>`;
  h+=`<div class="card frcard" data-ck="frpeti" id="frpeti"><div class="head"><h2>What's inside</h2><span class="note">${inF} ${inF===1?'item':'items'}</span></div>${frFridge()}
   <button class="frbig" data-fr="up">${FR.up?'✕ CLOSE UPDATE':'✎ UPDATE FRIDGE'}</button>`+
   (FR.up?frUpdate():(inF?frGroups()+`<p class="frleg"><span><i style="background:#E77F72"></i>today</span><span><i style="background:#F4D06A"></i>3 days or less</span><span><i style="background:#8FCBA6"></i>good</span><span><i class="dash"></i>no date</span></p>`:`<p class="note ctr">Your fridge is empty. Tap UPDATE FRIDGE to add items.</p>`))+`</div>`;
  const sc=sg.filter(s=>s.use.length||!soon.length);if(sc.length)h+=`<div class="card" data-ck="frsug"><div class="head"><h2>${soon.length?'Cook these first':'You can cook'}</h2></div>${frSugHtml(sc,true,1)}</div>`;
  if(pan.length&&!FR.up)h+=`<div class="card" data-ck="frp"><div class="head"><h2>Pantry</h2><span class="note">${pan.length}</span></div>${pan.map(frRow).join('')}</div>`;
  if(lg.length)h+=`<p class="note ctr">This month: ${lg.filter(l=>l.k==='habis').length} items used up, ${lg.filter(l=>l.k==='buang').length} thrown away.</p>`;
  return h}
function frGone(D,x,k){D.items=D.items.filter(z=>z.id!==x.id);D.log=(D.log||[]).concat([{n:x.n,d:TODAY,k}]).slice(-200);delete FR.tick[x.id]}
const frPcN=v=>Math.max(1,Math.min(30,parseInt(v,10)||1));
function frClick(b,d){if(d.mtab){W.mtab=d.mtab==='fridge'?'fridge':'';FR.sel='';return render(true),true}
  if(d.fr==null)return false;const[a,x,y]=d.fr.split('|'),R=()=>(render(true),true),D=frDoc(),sv=()=>wsave('fridge'),it=(D.items||[]).find(z=>z.id===x),val=id=>{const e=document.getElementById(id);return e?e.value.trim():''};
  D.items=D.items||[];
  if(a==='up'){FR.up=!FR.up;FR.add='';FR.msg='';FR.tick={};FR.sel='';R();if(FR.up)setTimeout(()=>{const e=document.getElementById('frpeti');if(e)e.scrollIntoView({block:'start',behavior:'smooth'})},60);return true}
  if(a==='add'){FR.add=FR.add===x?'':x;FR.off={};FR.msg='';FR.loc=x==='prep'?'z':'f';return R()}
  if(a==='aloc'){FR.loc=x;b.parentNode.querySelectorAll('[data-fr^="aloc|"]').forEach(e=>e.setAttribute('aria-pressed',e===b?'true':'false'));return true}   // tanpa render: nama yang ditaip kekal
  if(a==='scan'){FR.add='scan';frScan();return true}
  if(a==='pick'){FR.sel=FR.sel===x?'':x;const z=frItems().find(q=>q.id===x);if(z&&FR.sel)FR.op[z.loc+frT(z)]=true;R();setTimeout(()=>{const e=document.querySelector('.frit.on');if(e)e.scrollIntoView({block:'center',behavior:'smooth'})},60);return true}
  if(a==='grp'){FR.op[x]=true;R();setTimeout(()=>{const e=document.querySelector(`[data-frg="${x}"]`);if(e)e.scrollIntoView({block:'start',behavior:'smooth'})},60);return true}
  if(a==='sel'){FR.sel=FR.sel===x?'':x;return R()}
  if(a==='msave'){const n=val('fr-n');if(!n){toast('Type the item name first.');return true}frNew(n,val('fr-q'),'manual',{loc:FR.loc});sv();FR.add='';toast('Added.');return R()}
  if(a==='losave'||a==='prsave'){const n=val('fr-n');if(!n){toast('Type the name first.');return true}const lo=a==='losave',pc=frPcN(val('fr-pc'));
    frNew((lo?'Leftover: ':'Meal prep: ')+n.replace(/^(leftover|meal prep):\s*/i,''),'',lo?'leftover':'prep',{t:'r',loc:FR.loc,pc,x:frPlus(TODAY,FR.loc==='z'?(lo?60:90):3)});sv();FR.add='';toast('Added.');return R()}
  if(a==='ktog'){FR.off['k'+x]=!FR.off['k'+x];return R()}
  if(a==='ksave'){let n=0;frCk().forEach(([z,i])=>{if(FR.off['k'+i])return;const m=z.n.slice(6).match(/^(.*?)(?:\s*\(([^)]*)\))?$/);frNew(m[1],m[2]||'','ck');z.fr=1;n++});if(n){sv();save('lists','checklist')}FR.add='';FR.off={};toast(n+(n===1?' item':' items')+' added.');return R()}
  if(a==='utog'){FR.tick[x]=!FR.tick[x];return R()}
  if(a==='usave'){let n=0;D.items.filter(z=>FR.tick[z.id]).forEach(z=>{frGone(D,z,'habis');n++});if(n)sv();FR.tick={};FR.up=false;FR.add='';toast(n?n+(n===1?' item':' items')+' taken out.':'Fridge updated.');return R()}
  if(a==='eat'&&it){it.pc=(it.pc||1)-1;if(it.pc<=0)frGone(D,it,'habis');sv();toast(it.pc>0?it.pc+' left.':'All eaten.');return R()}
  if(a==='loc'&&it){if(it.loc===y)return R();it.loc=y;const g=frGuess(it.n,y);it.x=frT(it)==='r'&&/^(leftover|meal prep)/i.test(it.n)?frPlus(TODAY,y==='z'?(/^leftover/i.test(it.n)?60:90):3):g.x;sv();return R()}
  if(a==='typ'&&it){it.t=y;sv();return R()}
  if(a==='gone'&&it){frGone(D,it,y);sv();FR.sel='';toast(y==='buang'?'Recorded as thrown away.':'Finished.');return R()}
  if(a==='lonight'&&it){const M=wdoc('menu',{plan:{},items:[]});M.plan=M.plan||{};M.plan[TODAY]={n:it.n.replace(/^Leftover:\s*/i,'Leftover '),cook:'Leftover'};wsave('menu');toast('Menu hari ini: leftover.');return R()}
  if(a==='groc'){const r=(menuDoc().items||[])[+x];if(!r)return R();const C=S.lists.checklist=S.lists.checklist||{title:'Checklist',items:[]},pan=menuDoc().pantry||[];C.items=C.items||[];let n=0;
    r.ing.forEach(g=>{const nm=String(g.n||'').trim(),k=ingKey(nm);if(!k||nm==='?'||frHas(nm)||pan.includes(k)||WSTAPLE.test(nm)||C.items.some(z=>!z.done&&/^Beli: /.test(z.n)&&ingKey(z.n.slice(6).replace(/\s*\(.*$/,''))===k))return;const q=ingQ(g.q);C.items.push({n:'Beli: '+nm.replace(/^./,c=>c.toUpperCase())+(q?' ('+q+')':''),done:false,for:''});n++});
    if(n)save('lists','checklist');toast(n?n+' added to checklist.':'Already in checklist.');return R()}
  if(a==='ctog'){const z=frItems().find(q=>q.id===x);if(z)FR.off[x]=frCookOn(z)?0:1;return R()}
  if(a==='clo'){FR.off.lo=FR.off.lo===x?'':x;return R()}
  if(a==='cskip'){W.frcook=null;FR.off={};return R()}
  if(a==='cdone'){const c=W.frcook;let n=0,lo=FR.off.lo;let up=0;if(c){D.items.filter(z=>c.ids.includes(z.id)).forEach(z=>{if(frCookOn(z)){frGone(D,z,'habis');n++}else{const q=frCookK(z).q;if(q&&z.q!==q){z.q=q;up++}}});
      if(lo)frNew('Leftover: '+c.n,'','leftover',{t:'r',loc:lo,pc:1,x:frPlus(TODAY,lo==='z'?60:3)});if(n||lo||up)sv();toast((n?n+' bahan habis. ':'')+(up?up+' baki dikemas kini. ':'')+(lo?'Leftover disimpan.':'')||'Tiada perubahan.')}W.frcook=null;FR.off={};return R()}
  if(a==='rtog'){const r=frR()[x],itx=r&&r.items[+y];if(itx){const k=x+y,on=FR.off[k]==null?!!itx.food:FR.off[k]===1;FR.off[k]=on?0:1}return R()}
  if(a==='rsave'||a==='rdrop'){const r=frR()[x];let n=0;if(a==='rsave'&&r)(r.items||[]).forEach((itx,i)=>{const k=x+i,on=FR.off[k]==null?!!itx.food:FR.off[k]===1;if(on){frNew(itx.n,itx.q,'resit',itx.ready?{t:'r'}:{});n++}});
    D.done=D.done||{};D.done[x]=1;const ks=Object.keys(D.done);if(ks.length>60)ks.slice(0,ks.length-60).forEach(k=>delete D.done[k]);sv();FR.off={};if(a==='rsave')toast(n+(n===1?' item':' items')+' added.');return R()}
  return R()}
/* tarikh "use by": simpan, dan ingat pilihan Mira untuk bahan tu (life) */
document.addEventListener('change',e=>{const t=e.target,id=t&&t.dataset&&t.dataset.frx;if(!id)return;const D=frDoc(),x=(D.items||[]).find(z=>z.id===id);if(!x)return;x.x=t.value||'';
  if(x.x&&x.loc==='f'&&x.b&&frT(x)==='c'){const n=Math.round((new Date(x.x+'T12:00')-new Date(x.b+'T12:00'))/864e5);if(n>0&&n<120){D.life=D.life||{};D.life[ingKey(x.n)]=n}}wsave('fridge');render(true)});
/* ingat pecahan yang dibuka / ditutup */
document.addEventListener('toggle',e=>{const t=e.target,k=t&&t.dataset&&t.dataset.frg;if(k)FR.op[k]=t.open},true);
