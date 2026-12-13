/* hero.js (28 Nov 2026): Hero Points Maliq. Jalan ke phone (7 bintang RM10, 3 perisai, phone), misi mingguan, kad ibu bapa.
 * Data:
 *   well/pts-maliq       ibu bapa tulis, tablet baca: {start, cap, cfg:{target,ctarget,rules,missions,minus,bonus}, log:[{id,t,v,n,w,k,ref,wt}], given:{key:t}, cuti:{wk:1}}
 *   well/pts-maliq-plan  ibu bapa sahaja (tablet tak boleh baca, lihat kidRead dalam Code.gs): {start, end}
 *   well/p-maliq.hp      tablet tulis: {tk:[{id,m,n,p,v,t}] tick misi, food:{wk:k} treat dipilih, cl:{key:t} claim}
 * Kunci jadual: hero tak boleh lebih dari `cap` (dikira oleh phone ibu bapa dari plan). Phone hanya bila tarikh akhir sampai.
 */
const HPK='maliq',HP_GOAL=4500,HP_LEAD=300;
const HP={f:{tab:'plus',lvl:'M',pts:5,n:'',c:'Chores',fr:'1',v:true},cn:'',cv:'',synced:0};
const HP_CP=[
  {k:'f',n:'Fireworks di hotel',r:'600 points + khatam Muqaddam · sebelum malam 31 Dis',rs:'Sebelum 31 Dis',at:600,img:'img/hq/fireworks.webp',mq:1,by:'2026-12-31'},   /* 6 Dis 2026 (Mira): ganti RM10 pertama */{k:'b',n:'Bintang 2',r:'RM10',at:800},
  {k:'t',n:'Perisai Gangsa',r:'RM30',at:1250,f:'#D9873E',l:'RM30'},
  {k:'b',n:'Bintang 3',r:'RM10',at:1650},{k:'b',n:'Bintang 4',r:'RM10',at:2050},
  {k:'t',n:'Perisai Perak',r:'RM50',at:2500,f:'#BFC8D6',l:'RM50'},
  {k:'b',n:'Bintang 5',r:'RM10',at:2900},{k:'b',n:'Bintang 6',r:'RM10',at:3300},
  {k:'t',n:'Perisai Emas',r:'Hadiah Maliq pilih · bajet RM150',at:3750,f:'#FFC928',l:'gift'},
  {k:'b',n:'Bintang 7',r:'RM10',at:4150},
  {k:'g',n:'Grand Reward',r:'Phone',at:HP_GOAL}];
const HP_LV={L:{s:2,min:1,max:3,d:'1–3 · rutin bawah 5 minit'},M:{s:5,min:4,max:7,d:'4–7 · 15–30 minit, perlu usaha'},H:{s:10,min:8,max:15,d:'8–15 · lebih 30 min / seminggu sekali'}};
const HP_LVM={L:{s:2,d:'salah kecil, lupa'},M:{s:5,d:'melawan, tak dengar kata'},H:{s:10,d:'tipu, bergaduh, kasar'}};
const HP_LN={L:'Low',M:'Mid',H:'High'};
const HP_FOOD={burger:'Burger',pizza:'Pizza',froyo:'Frozen yogurt',boba:'Tealive',ayam:'Ayam goreng',aiskrim:'Ais krim',donut:'Donut'};   /* 10 Dis 2026 (Mira): Pasport Hero, sticker Codex img/hq/stk-<k>.webp */
const HP_STK={f:'fireworks',b:'bintang',g:'phone','Perisai Gangsa':'gangsa','Perisai Perak':'perak','Perisai Emas':'emas'};
const HP_FREQ=[[7,'Setiap hari'],[5,'Hari sekolah (5×)'],[4,'4× seminggu'],[3,'3× seminggu'],[2,'2× seminggu'],[1,'Sekali seminggu']];

/* ---------- data ---------- */
const hpDoc=()=>WL()['pts-'+HPK]||null;
const hpPlan=()=>WL()['pts-'+HPK+'-plan']||null;
const hpHp=()=>{const P=WL()['p-'+HPK]||{},h=P.hp||{};return{tk:h.tk||[],food:h.food||{},cl:h.cl||{}}};
const hpHpW=()=>{const P=kwP(HPK);P.hp=P.hp||{};const h=P.hp;h.tk=h.tk||[];h.food=h.food||{};h.cl=h.cl||{};return h};
const hpSaveD=()=>wsave('pts-'+HPK),hpSaveP=()=>wsave('p-'+HPK);
const hpWho=()=>{const w=wme();return w==='syafiq'?'Papa':w==='mira'?'Mama':''};
const hpMe=()=>wkid()&&wme()===HPK;
const hpT0=s=>new Date(s+'T00:00').getTime();
function hpWk(t){const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getTime()}
const hpWkKey=t=>iso(new Date(hpWk(t)));
const hpDead=t=>hpWk(t)+6*864e5+21*36e5;             // Ahad 9 malam minggu tick tu
const hpClamp=p=>Math.max(0,Math.min(15,+p||0));
function hpDefaults(){const m=(n,c,f,p,v)=>({id:newId(),n,c,f,p,v,by:'Mama'}),q=(n,p)=>({id:newId(),n,p,by:'Mama'});
  return{start:'2026-12-01',cap:HP_LEAD,given:{},cuti:{},log:[],cfg:{target:100,ctarget:70,rules:{auto:1,cap:20,tebus:50,streak:30},
    missions:[m('Kemas katil','Chores',7,2,false),m('Baju kotor dalam bakul','Chores',7,1,false),m('Basuh pinggan lepas makan','Chores',4,3,true),m('Lipat & simpan baju','Chores',1,8,true),m('Kemas bilik main (Sabtu)','Chores',1,10,true),
      m('Ulang kaji 20 minit','Ulang kaji',5,5,true),m('Latihan Matematik 1 muka surat','Ulang kaji',3,5,true),m('Latihan BM / English','Ulang kaji',3,5,true),m('Baca buku 15 minit','Ulang kaji',4,3,true),m('Siap homework tanpa diingatkan','Ulang kaji',5,5,true)],
    minus:[q('Tak kemas lepas main',-2),q('Melawan cakap',-5),q('Tipu',-10),q('Bergaduh dengan adik',-10)],
    bonus:[q('Tolong adik',5),q('Jujur mengaku salah',5),q('Cikgu puji',10)]}}}
/* siling jalan ikut tarikh: phone (HP_GOAL) hanya bila tarikh akhir sampai.
   6 Dis 2026 (Mira): hari cuti sekolah buka jalan lebih laju (latihan penuh), hari sekolah perlahan (malam: diari + sifir sahaja).
   Hari cuti = dalam Jadual Cuti atau minggu ditanda "Minggu cuti". Kira: 30 hari cuti Dis + ~70 hari cuti 2027 x 25, hari sekolah x 6 ≈ 4500. */
const HP_RC=25,HP_RS=6;
function hpCap(P,D){const s=hpT0(P.start),e=hpT0(P.end),n=Date.now();if(n>=e)return HP_GOAL;let c=HP_LEAD;
  for(let t=s;t<=n;t+=864e5){const d=iso(new Date(t+432e5)),cu=(typeof cjOn==='function'&&cjOn(d))||!!((D&&D.cuti)||{})[hpWkKey(t+432e5)];c+=cu?HP_RC:HP_RS}
  return Math.min(HP_GOAL-10,Math.round(c))}

function hpModel(){const D=hpDoc();if(!D||!D.cfg)return null;const H=hpHp(),R=D.cfg.rules||{},st=hpT0(D.start||'2026-12-01'),now=Date.now(),dec={},ev=[],pend=[];
  (D.log||[]).forEach(e=>{if(e.ref)dec[e.ref]=e});
  (D.log||[]).forEach(e=>{if(e.k==='x')return;const t=e.wt||e.t;if(t<st)return;ev.push({t,at:e.t,v:+e.v||0,n:e.n,w:e.w,k:e.k,id:e.id})});
  H.tk.forEach(k=>{if(dec[k.id]||k.t<st)return;const p=hpClamp(k.p);
    if(!k.v||(R.auto!==0&&now>hpDead(k.t)))ev.push({t:k.t,at:k.t,v:p,n:k.n,w:'',k:'tk',id:k.id});else pend.push(k)});
  /* A+ (aplus.js): mata auto quiz / blitz / ulang kaji / kuiz / kiraan, dihadkan seminggu (cfg.wcap). Mata yang ibu bapa sahkan ada dalam log. */
  if(window.apEvents){const cap=apWcap(),used={};apEvents().forEach(e=>{if(e.t<st)return;if(e.nc){ev.push({t:e.t,at:e.t,v:e.v,n:e.n,w:'',k:'ap',id:e.id});return}const w=hpWkKey(e.t),u=used[w]||0,v=Math.max(0,Math.min(e.v,cap-u));used[w]=u+v;if(v>0)ev.push({t:e.t,at:e.t,v,n:(/^(Baca|Buku)/.test(e.n)?'':'A+ · ')+e.n,w:'',k:'ap',id:e.id})})}
  const wk={};ev.forEach(e=>{const w=hpWkKey(e.t);wk[w]=(wk[w]||0)+e.v});
  const tgt=w=>((D.cuti||{})[w]||(typeof cjWkCuti==='function'&&cjWkCuti(w)))?(+D.cfg.ctarget||70):(+D.cfg.target||100),cw=hpWkKey(now);
  let streak=0,bonus=0;
  for(let t=hpWk(st);t<hpWk(now);t+=7*864e5){const w=hpWkKey(t+36e5);if((wk[w]||0)>=tgt(w)){streak++;if(R.streak&&streak%3===0)bonus+=+R.streak}else streak=0}
  const earned=Math.max(0,ev.reduce((s,e)=>s+e.v,0)+bonus),cap=D.cap==null?HP_LEAD:+D.cap;
  return{D,H,R,ev,pend,wk,tgt,cw,wkPts:wk[cw]||0,streak,bonus,earned,cap,pos:Math.min(earned,cap),st,dec,started:now>=st}}
/* misi tebus: dari tolakan 7 hari lepas yang belum ditebus */
function hpRedeem(M){const R=M.R;if(!R.tebus)return[];const lim=Date.now()-7*864e5,done=new Set(M.H.tk.map(k=>k.m));
  return(M.D.log||[]).filter(e=>e.k==='q'&&e.v<0&&e.t>=lim&&!done.has('r:'+e.id)).map(e=>({id:'r:'+e.id,n:'Tebus: '+e.n,p:Math.max(1,Math.ceil(-e.v*R.tebus/100)),v:true,f:1,c:'Tebus'}))}
const hpWeekTk=(M,mid)=>M.H.tk.filter(k=>k.m===mid&&hpWkKey(k.t)===M.cw&&!(M.dec[k.id]&&M.dec[k.id].k==='x'));
function hpCanTick(M,m){const l=hpWeekTk(M,m.id);if(l.length>=(+m.f||1))return false;if((+m.f||1)>=5&&l.some(k=>iso(new Date(k.t))===iso(new Date())))return false;return true}
const hpState=(M,k)=>{const d=M.dec[k.id];if(d)return d.k==='x'?'x':'ok';return!k.v||M.ev.some(e=>e.id===k.id)?'ok':'wait'};

/* ibu bapa: kira siling, salin tarikh mula, selesaikan tick lama (lebih 14 hari) ke dalam log */
function hpSync(){if(wkid()||!S.ready)return;if(typeof cjSync==='function')setTimeout(cjSync,0);let D=hpDoc(),P=hpPlan(),chD=false,chP=false;
  if(!P){P=WL()['pts-'+HPK+'-plan']={start:'2026-12-01',end:'2027-12-31'};setTimeout(()=>wsave('pts-'+HPK+'-plan'),0)}
  if(!D){D=WL()['pts-'+HPK]=hpDefaults();chD=true}
  /* 30 Nov 2026 (Mira): semua tick Maliq perlu Mama / Papa sahkan, tiada auto-sah. Sekali sahaja; Mira boleh ubah balik dalam Peraturan. */
  /* 6 Dis 2026 (Mira): sebab tolak biasa + target treat minggu cuti ikut mata jadual (~50 sehari) */
  if(D.cfg&&!D.cfg.mv2){D.cfg.mv2=1;D.cfg.minus=D.cfg.minus||[];[['Tak gosok gigi',-2],['Tak dengar cakap',-3],['Tak basuh pinggan',-2],['Tak solat',-2]].forEach(([n,p])=>{if(!D.cfg.minus.some(x=>x.n===n))D.cfg.minus.push({id:newId(),n,p,by:'Mama'})});if((+D.cfg.ctarget||70)===70)D.cfg.ctarget=200;chD=true}
  if(D.cfg&&!D.cfg.sah2){D.cfg.sah2=1;(D.cfg.missions||[]).forEach(m=>m.v=true);D.cfg.rules=D.cfg.rules||{};D.cfg.rules.auto=0;chD=true}
  /* 8 Dis 2026 (Mira): harga misi hari sekolah ikut senarai baru; yang Mama dah ubah tak disentuh */
  if(D.cfg&&!D.cfg.mv3){D.cfg.mv3=1;(D.cfg.missions||[]).forEach(m=>{[['Basuh pinggan lepas makan',3,1],['Lipat & simpan baju',8,5],['Baca buku 15 minit',3,5]].forEach(([n,a,b])=>{if(m.n===n&&+m.p===a)m.p=b})});chD=true}
  const cap=hpCap(P,D);if(D.cap!==cap){D.cap=cap;chD=true}if(D.start!==P.start){D.start=P.start;chD=true}
  if(Date.now()-HP.synced>36e5){HP.synced=Date.now();const M=hpModel(),old=Date.now()-14*864e5,H=WL()['p-'+HPK]&&WL()['p-'+HPK].hp;
    if(M&&H&&(H.tk||[]).some(k=>k.t<old)){D.log=D.log||[];
      H.tk.forEach(k=>{if(k.t>=old||M.dec[k.id])return;if(M.ev.some(e=>e.id===k.id))D.log.push({id:newId(),t:Date.now(),v:hpClamp(k.p),n:k.n,w:'',k:'auto',ref:k.id,wt:k.t})});
      const ref=new Set(D.log.filter(e=>e.ref).map(e=>e.ref));H.tk=H.tk.filter(k=>k.t>=old||!ref.has(k.id));chD=true;chP=true}}
  if(chD)setTimeout(hpSaveD,0);if(chP)setTimeout(hpSaveP,0)}

/* ---------- gambar ---------- */
const HPDEFS=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<pattern id="hp-dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.3" fill="#1B1B1F" opacity=".18"/></pattern>
<pattern id="hp-dotsW" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.4" fill="#FFFFFF" opacity=".35"/></pattern>
<pattern id="hp-stripe" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(90)"><rect width="12" height="12" fill="#fff"/><rect width="6" height="12" fill="#F6A6C1"/></pattern>
<path id="hp-shield" d="M0 -30 L26 -22 V2 C26 18 14 28 0 34 C-14 28 -26 18 -26 2 V-22 Z"/>
<path id="hp-star" d="M0 -16 L4.7 -5 L16 -4.9 L7.4 2.6 L10 14 L0 8 L-10 14 L-7.4 2.6 L-16 -4.9 L-4.7 -5 Z"/>
<path id="hp-bolt" d="M4 -16 L-8 2 H0 L-4 16 L9 -3 H1 Z"/>
<g id="hp-gift" stroke="#1B1B1F" stroke-width="2.5" stroke-linejoin="round"><rect x="-12" y="-4" width="24" height="16" fill="#E8443A"/><rect x="-14" y="-10" width="28" height="7" fill="#E8443A"/><path d="M0 -10 V12" stroke="#FFD23F" stroke-width="4"/><path d="M0 -10 Q-10 -20 -8 -10 M0 -10 Q10 -20 8 -10" fill="none"/></g>
</defs></svg>`;
const HPSK='stroke="#1B1B1F" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"';
const HP_FSVG={
  burger:`<g ${HPSK}><path d="M22 76 Q60 92 98 76 L94 90 Q60 102 26 90 Z" fill="#F4A340"/><path d="M18 66 H102 Q104 76 96 76 H24 Q16 76 18 66 Z" fill="#7A3B1E"/><path d="M26 66 L40 58 L52 70 L64 58 L76 70 L90 58 L98 66 Z" fill="#FFD23F"/><path d="M16 60 Q22 52 28 60 Q34 52 40 60 Q46 52 52 60 Q58 52 64 60 Q70 52 76 60 Q82 52 88 60 Q94 52 104 60 L100 64 H20 Z" fill="#3FB56B"/><path d="M18 54 Q18 22 60 22 Q102 22 102 54 Z" fill="#F4A340"/><path d="M18 54 Q18 22 60 22 Q102 22 102 54 Z" fill="url(#hp-dotsW)" stroke="none"/><g fill="#FFF6D6" stroke-width="2"><ellipse cx="44" cy="34" rx="3.5" ry="2"/><ellipse cx="62" cy="30" rx="3.5" ry="2"/><ellipse cx="78" cy="37" rx="3.5" ry="2"/><ellipse cx="54" cy="43" rx="3.5" ry="2"/></g></g>`,
  pizza:`<g ${HPSK}><path d="M20 30 Q60 10 100 30 L60 104 Z" fill="#FFD23F"/><path d="M20 30 Q60 10 100 30 L95 40 Q60 22 25 40 Z" fill="#D9873E"/><g fill="#E8443A"><circle cx="48" cy="50" r="7"/><circle cx="72" cy="52" r="6.5"/><circle cx="60" cy="74" r="6"/></g><path d="M38 62 Q44 66 40 72 M80 44 Q84 48 80 52" fill="none" stroke="#3FB56B" stroke-width="3"/></g>`,
  froyo:`<g ${HPSK}><path d="M30 62 H90 L82 108 H38 Z" fill="url(#hp-stripe)"/><path d="M26 56 H94 V64 H26 Z" fill="#E8443A"/><path d="M34 56 Q30 44 44 42 Q40 30 56 30 Q54 18 62 14 Q66 22 74 28 Q88 30 82 42 Q94 44 88 56 Z" fill="#FFFFFF"/><path d="M40 48 Q60 54 80 46 M48 38 Q62 42 72 36" fill="none" stroke-width="2.5"/><g stroke-width="2"><rect x="44" y="40" width="7" height="3" rx="1.5" fill="#3FB56B" transform="rotate(-20 47 41)"/><rect x="70" y="44" width="7" height="3" rx="1.5" fill="#2F6BD8" transform="rotate(25 73 45)"/><rect x="58" y="24" width="7" height="3" rx="1.5" fill="#FFD23F" transform="rotate(10 61 25)"/><circle cx="76" cy="34" r="4" fill="#E8443A"/></g></g>`,
  boba:`<g ${HPSK}><path d="M70 6 L62 40" stroke-width="9"/><path d="M70 6 L62 40" stroke-width="4" stroke="#E8443A"/><path d="M32 40 Q60 22 88 40 Z" fill="#E6F0FF"/><path d="M28 40 H92 V48 H28 Z" fill="#FFFFFF"/><path d="M32 48 H88 L80 110 H40 Z" fill="#C89B6D"/><path d="M33 49 H87 L86 62 H34 Z" fill="#E8D2B4" stroke="none"/><path d="M33 62 H87" fill="none" stroke-width="2"/><g fill="#1B1B1F" stroke="none"><circle cx="48" cy="100" r="5"/><circle cx="60" cy="102" r="5"/><circle cx="72" cy="100" r="5"/><circle cx="54" cy="92" r="5"/><circle cx="66" cy="92" r="5"/></g><path d="M40 54 L42 82" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/></g>`};
function hpBurst(cx,cy,r1,r2,n){const p=[];for(let i=0;i<n*2;i++){const a=Math.PI*i/n-Math.PI/2,r=i%2?r2:r1;p.push((cx+r*Math.cos(a)).toFixed(1)+','+(cy+r*Math.sin(a)).toFixed(1))}return p.join(' ')}
const hpFood=(k,cls)=>`<img class="hpstk ${cls||''}" src="img/hq/stk-${HP_FOOD[k]?k:'burger'}.webp" alt="">`;
const hpFoodOld=(k,cls)=>`<svg class="${cls||''}" viewBox="0 0 120 120" aria-hidden="true"><polygon points="${hpBurst(60,60,58,44,14)}" fill="#FFD23F" stroke="#1B1B1F" stroke-width="3"/>${HP_FSVG[k]||HP_FSVG.burger}</svg>`;
const hpCpOn=(c,pos)=>pos>=c.at&&(!c.mq||typeof cjMqKhatam!=='function'||cjMqKhatam());
/* ganjaran bertarikh (Fireworks, by = hari terakhir claim): lepas tarikh tak boleh claim lagi, kecuali yang dah diclaim */
const hpCpX=c=>!!c.by&&iso(new Date())>c.by;
const hpNx=pos=>HP_CP.find(c=>pos<c.at&&!hpCpX(c));
const hpIcon=c=>c.img?`<img class="hpcpi" src="${c.img}" alt="">`:c.k==='b'?`<svg viewBox="-20 -20 40 40" aria-hidden="true"><use href="#hp-star" fill="#FFD23F" stroke="#1B1B1F" stroke-width="2.5"/></svg>`:c.k==='t'?`<svg viewBox="-32 -34 64 70" aria-hidden="true"><use href="#hp-shield" fill="${c.f}" stroke="#1B1B1F" stroke-width="4"/></svg>`:`<svg viewBox="-20 -24 40 48" aria-hidden="true"><rect x="-12" y="-20" width="24" height="40" rx="5" fill="#1B1B1F"/><rect x="-9" y="-15" width="18" height="30" rx="2" fill="#2F6BD8"/><use href="#hp-bolt" transform="scale(.7)" fill="#FFD23F"/></svg>`;

/* jalan zigzag: geometri dikira terus (tiada DOM) */
const HPS=(()=>{const R=55,P=Math.PI/2,L=(a,b)=>({len:Math.hypot(b[0]-a[0],b[1]-a[1]),pt:f=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}),
  A=(cx,cy,a0,a1)=>({len:Math.abs(a1-a0)*R,pt:f=>{const a=a0+(a1-a0)*f;return[cx+R*Math.cos(a),cy+R*Math.sin(a)]}}),
  C=(p0,p1,p2,p3)=>{const pt=f=>{const u=1-f;return[0,1].map(i=>u*u*u*p0[i]+3*u*u*f*p1[i]+3*u*f*f*p2[i]+f*f*f*p3[i])};let len=0,pr=p0;for(let i=1;i<=48;i++){const q=pt(i/48);len+=Math.hypot(q[0]-pr[0],q[1]-pr[1]);pr=q}return{len,pt}};
  const seg=[L([60,60],[300,60]),A(300,115,-P,P),L([300,170],[60,170]),A(60,225,3*P,P),L([60,280],[300,280]),A(300,335,-P,P),L([300,390],[60,390]),C([60,390],[10,390],[0,500],[180,500])],c=[0];
  seg.forEach(s=>c.push(c[c.length-1]+s.len));const tot=c[c.length-1];
  const node=[c[0]+120,c[1],c[2],c[2]+120,c[3],c[4],c[4]+120,c[5],c[6],c[6]+120];
  return{seg,c,tot,node,pos:[[180,60],[300,60],[300,170],[180,170],[60,170],[60,280],[180,280],[300,280],[300,390],[180,390]]}})();
function hpPt(l){l=Math.max(0,Math.min(HPS.tot,l));for(let i=0;i<HPS.seg.length;i++){if(l<=HPS.c[i+1]||i===HPS.seg.length-1)return HPS.seg[i].pt(Math.min(1,(l-HPS.c[i])/HPS.seg[i].len))}}
function hpLen(pts){const L=[0].concat(HPS.node,[HPS.tot]),A=[0].concat(HP_CP.map(c=>c.at));pts=Math.max(0,Math.min(HP_GOAL,pts));
  for(let i=1;i<A.length;i++)if(pts<=A[i])return L[i-1]+(pts-A[i-1])/(A[i]-A[i-1])*(L[i]-L[i-1]);return HPS.tot}
const HPD='M60 60 H300 A55 55 0 0 1 300 170 H60 A55 55 0 0 0 60 280 H300 A55 55 0 0 1 300 390 H60 C10 390 0 500 180 500';
function hpRoadSvg(pos){const lp=hpLen(pos),[hx,hy]=hpPt(lp),T=(x,y,s,sz,f,ex)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="${sz}" fill="${f}" letter-spacing="1" ${ex||''}>${s}</text>`,open=pos>=HP_GOAL;
  let s=`<svg class="hproad" viewBox="0 -214 360 974" role="img" aria-label="Jalan ke phone: ${pos} points">`;
  s+=`<path d="${HPD}" fill="none" stroke="#1B1B1F" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/><path d="${HPD}" fill="none" stroke="#5A5A66" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`;
  if(lp>1)s+=`<path d="${HPD}" fill="none" stroke="#E8443A" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${lp.toFixed(1)} ${HPS.tot.toFixed(0)}"/>`;
  s+=`<path d="${HPD}" fill="none" stroke="#FFD23F" stroke-width="3" stroke-dasharray="10 12" stroke-linecap="round" opacity=".9"/>`;
  s+=`<g transform="translate(60 60)"><rect x="-30" y="-15" width="60" height="30" rx="6" fill="#fff" stroke="#1B1B1F" stroke-width="3"/>${T(0,7,'MULA',18,'#1B1B1F')}</g>`;
  // phone
  s+=`<g${open?'':' class="hpdim2"'}><polygon points="${hpBurst(180,620,128,96,18)}" fill="#FFD23F" stroke="#1B1B1F" stroke-width="3.5"/><polygon points="${hpBurst(180,620,98,80,18)}" fill="#E8443A" stroke="#1B1B1F" stroke-width="3" transform="rotate(10 180 620)"/>
   <g class="hpphone"><g transform="rotate(-7 180 620)"><rect x="130" y="520" width="100" height="200" rx="20" fill="#1B1B1F"/><rect x="138" y="536" width="84" height="168" rx="10" fill="#2F6BD8"/><rect x="138" y="536" width="84" height="168" rx="10" fill="url(#hp-dotsW)"/><rect x="166" y="524" width="28" height="6" rx="3" fill="#4B4B55"/>
   <use href="#hp-bolt" transform="translate(180 606) scale(3)" fill="#FFD23F" stroke="#1B1B1F" stroke-width="1" stroke-linejoin="round"/><path d="M146 548 Q150 540 160 540" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
   ${open?'':`<path d="M166 668 V658 Q166 646 180 646 Q194 646 194 658 V668" fill="none" stroke="#FFD23F" stroke-width="5"/><rect x="160" y="666" width="40" height="28" rx="5" fill="#FFD23F" stroke="#1B1B1F" stroke-width="3"/><circle cx="180" cy="678" r="4" fill="#1B1B1F"/>`}</g></g>
   ${[[66,560],[296,580],[84,700],[288,700]].map(p=>`<use href="#hp-star" transform="translate(${p[0]} ${p[1]}) scale(.8)" fill="#fff" stroke="#1B1B1F" stroke-width="2.5"/>`).join('')}
   <path d="M108 718 H252 L242 734 L252 750 H108 L118 734 Z" fill="#E8443A" stroke="#1B1B1F" stroke-width="3" stroke-linejoin="round"/>${T(180,742,'GRAND REWARD',20,'#fff','stroke="#1B1B1F" stroke-width=".8"')}</g>`;
  HPS.pos.forEach((p,i)=>{const c=HP_CP[i],on=hpCpOn(c,pos);s+=`<g transform="translate(${p[0]} ${p[1]})"${on||c.img?'':' class="hpdim"'}>`;
    if(c.k==='t')s+=`<use href="#hp-shield" fill="${c.f}" stroke="#1B1B1F" stroke-width="3.5" stroke-linejoin="round" transform="scale(1.15)"/><use href="#hp-shield" fill="url(#hp-dots)" transform="scale(1.15)"/>`+(c.l==='gift'?`<use href="#hp-gift" transform="translate(0 2) scale(1.1)"/>`:T(0,9,c.l,17,'#1B1B1F'));
    else if(c.img)s+=`<g class="hpfw"><circle r="30" fill="#1B2F66" stroke="#FFD23F" stroke-width="3"/><image href="${c.img}" x="-34" y="-38" width="68" height="68"/></g><g transform="translate(0 40)"><rect x="-44" y="-11" width="88" height="18" rx="6" fill="#FFD23F" stroke="#1B1B1F" stroke-width="2"/>${T(0,3,'FIREWORKS',12,'#1B1B1F')}</g>`;
    else s+=`<use href="#hp-star" fill="#FFD23F" stroke="#1B1B1F" stroke-width="2.6" stroke-linejoin="round" transform="scale(1.5)"/><g transform="translate(0 32)"><rect x="-19" y="-10" width="38" height="16" rx="5" fill="#fff" stroke="#1B1B1F" stroke-width="2"/>${T(0,3,'RM10',12,'#1B1B1F')}</g>`;
    s+='</g>'});
  /* 6 Dis 2026 (Mira): dua bulatan besar atas jalan, Kem Askar dulu kemudian Fireworks, beza hari di tengah */
  {const ca=window.cjCampAt?cjCampAt(pos):null,K=typeof cjCamp==='function'?cjCamp():null,fw=HP_CP[0],td=iso(new Date()),dd=(a,b)=>Math.max(0,Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5));
   const fwOn=hpCpOn(fw,pos),[wx,wy]=hpPt(hpLen(fw.at));
   const big=(cx,cy,img,on,lab,sub,col)=>`<g transform="translate(${cx} ${cy})"><circle r="52" fill="${on?'#3DDC84':'#0B1F45'}" stroke="${col}" stroke-width="5"/><g class="hpfw"><image href="${img}" x="-44" y="-46" width="88" height="88"/></g><g transform="translate(0 64)"><rect x="-56" y="-13" width="112" height="22" rx="7" fill="${col}" stroke="#1B1B1F" stroke-width="2"/>${T(0,4,lab,14,'#1B1B1F')}</g>${T(0,90,sub,13,'#EAF6FF')}</g>`;
   if(ca&&K&&td<=K.d&&ca.at<HP_GOAL){const[fx,fy]=hpPt(hpLen(ca.at));
     s+=`<path d="M92 -38 Q${fx} ${(fy-60).toFixed(0)} ${fx.toFixed(1)} ${fy.toFixed(1)}" fill="none" stroke="#9BE35A" stroke-width="3" stroke-dasharray="5 5"/><circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="9" fill="#9BE35A" stroke="#1B1B1F" stroke-width="2.5"/>`;
     s+=`<path d="M268 -38 Q${wx} ${(wy-60).toFixed(0)} ${wx.toFixed(1)} ${(wy-26).toFixed(1)}" fill="none" stroke="#FFD23F" stroke-width="3" stroke-dasharray="5 5"/>`;
     s+=`<path d="M146 -150 H214" stroke="#EAF6FF" stroke-width="4" stroke-dasharray="6 6"/><g transform="translate(180 -150)"><rect x="-34" y="-30" width="68" height="44" rx="12" fill="#FF8A1F" stroke="#1B1B1F" stroke-width="2.5"/>${T(0,-6,'+'+dd(K.d,'2026-12-31'),22,'#1B1B1F')}${T(0,9,'HARI',12,'#1B1B1F')}</g>`;
     s+=big(92,-150,'img/hq/kem-askar.webp',ca.ok,'KEM ASKAR',ca.ok?'KAPTEN! ✓':'Kapten '+(+K.tg||550)+' · '+dd(td,K.d)+' hari','#9BE35A');
     s+=big(268,-150,fw.img,fwOn,'FIREWORKS',fwOn?'DAPAT! ✓':fw.at+' + Muqaddam · '+dd(td,'2026-12-31')+' hari','#FFD23F')}}
  const run=typeof cjImg==='function'?cjImg('run'):'';   /* 6 Dis 2026 (Mira): doodle Maliq kepala besar berlari ganti smiley */
  if(run){s+=`<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)})"><g class="hprun"><ellipse cx="0" cy="22" rx="20" ry="5" fill="#000" opacity=".25"/><image href="${esc(run)}" x="-40" y="-62" width="84" height="84"/></g><g class="hpspk" fill="#FFD23F"><path d="M-44 -40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path d="M46 -52l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g></g>`}
  else s+=`<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)})"><circle r="17" fill="#FFD23F" stroke="#1B1B1F" stroke-width="3.5"/><path d="M-13 -3 Q-7 -9 0 -4 Q7 -9 13 -3 Q12 5 4 4 Q0 1 -4 4 Q-12 5 -13 -3 Z" fill="#E8443A" stroke="#1B1B1F" stroke-width="2.5" stroke-linejoin="round"/><circle cx="-6" cy="-1" r="2.2" fill="#fff"/><circle cx="6" cy="-1" r="2.2" fill="#fff"/><path d="M-6 8 Q0 12 6 8" fill="none" stroke="#1B1B1F" stroke-width="2.5" stroke-linecap="round"/><g transform="translate(0 -30)"><rect x="-26" y="-10" width="52" height="18" rx="5" fill="#1B1B1F"/>${T(0,4,'MALIQ',13,'#FFD23F')}</g></g>`;
  return s+'</svg>'}

/* ---------- pop komik ---------- */
function hpPop(t,neg){let e=document.getElementById('hppop');if(!e){e=document.createElement('div');e.id='hppop';e.className='hppop';e.setAttribute('aria-hidden','true');document.body.appendChild(e)}
  e.textContent=t;e.classList.toggle('neg',!!neg);e.classList.remove('on');void e.offsetWidth;e.classList.add('on');clearTimeout(hpPop.t);hpPop.t=setTimeout(()=>e.classList.remove('on'),900)}

/* ---------- tab Maliq ---------- */
const hpWhoTxt=w=>w==='Mama'||w==='Papa'?w:w==='auto'?'auto':'';
function hpKid(id,mid){if(id==='musa')return hpMusa();if(id!==HPK||!S.ready)return'';const M=hpModel();
  if(!M)return`<div class="card hpwait">${HPDEFS}<h2>Hero Points</h2><p class="note">${wkid()?'Hero Points akan dibuka tak lama lagi.':'Buka tab Kids untuk mulakan Hero Points.'}</p></div>`;
  const me=hpMe(),pos=M.pos,nx=hpNx(pos),stored=M.earned-pos;
  if(me){try{const on=HP_CP.map((c,i)=>hpCpOn(c,pos)&&!hpCpX(c)?i:-1).filter(i=>i>=0),sk=JSON.parse(localStorage.getItem('hpSeenK')||'null')||on.slice(0,+localStorage.getItem('hpSeen')||0),nw=on.filter(i=>!sk.includes(i)),got=on.length;if(nw.length){const c=HP_CP[nw[nw.length-1]];localStorage.setItem('hpSeenK',JSON.stringify(on));setTimeout(()=>hpPop(c.k==='b'?'BINTANG! RM10':c.k==='g'?'PHONE!!!':c.n.toUpperCase()+'!'),400);localStorage.setItem('hpSeen',got)}}catch(_){}}
  let h=HPDEFS+`<div class="hpb"><div class="hpb-ttl">📱 MISI DAPATKAN PHONE</div>${(()=>{const f=((FM('maliq')||{}).hero||{}).face;return f?`<img class="hqhero hqface" src="${esc(bUrl({id:f}))}" alt="">`:'<img class="hqhero" src="img/hq/hero-s.webp" alt="">'})()}<div class="hpb-top"><div><div class="hpb-l">Hero Points</div><div class="hpbig">${pos.toLocaleString('en')}</div></div><div class="hpnext">${nx?`<b>${esc(nx.n.toUpperCase())}</b>${esc(nx.rs||nx.r)} · lagi ${nx.at-pos}`:'<b>PHONE DIBUKA!</b>Claim di bawah'}</div></div>`+
    (stored>0?`<p class="hpchg">⚡ Kuasa simpanan ${stored} · masuk ke jalan sedikit demi sedikit</p>`:'')+hpRoadSvg(pos)+`</div>`;
  h+=hpWeekCard(M,me)+(mid||'')+`<div class="card hplosc">${hpLoss(M,M.cw)}</div>`+hpRewards(M,me)+hpFeed(M);
  return h}
function hpWeekCard(M,me){const D=M.D,cw=M.cw,tg=M.tgt(cw),wp=M.wkPts,food=M.H.food[cw]||'burger',cl=M.H.cl['w'+cw],gv=(D.given||{})['w'+cw],cuti=!!((D.cuti||{})[cw]||(typeof cjWkCuti==='function'&&cjWkCuti(cw)));
  if(!M.started)return`<div class="card hpw"><h2>Misi minggu ni</h2><p class="note">Hero Points mula Selasa, 1 Disember. Misi boleh ditick mula hari tu.</p></div>`;
  let h=`<div class="card hpw${me?' hpbig':''}"><div class="hpwh">${hpFood(food,'hpwf')}<div class="hpwt"><div class="hpwr"><h2>Misi minggu ni</h2><span class="tot">${wp} / ${tg}</span></div><div class="hpbar"><i style="width:${Math.min(100,wp/tg*100).toFixed(1)}%"></i><span>${wp>=tg?'CAPAI! Claim '+esc(HP_FOOD[food]):'Lagi '+(tg-wp)+' untuk '+esc(HP_FOOD[food])+'!'}</span></div></div></div>`;
  const s=M.R.streak?[0,1,2].map(i=>`<i class="${i<M.streak%3?'on':''}"></i>`).join(''):'';
  h+=`<div class="hpwr2">${M.R.streak?`<span class="hpstk">Streak ${s}${M.streak%3===2?' satu minggu lagi = +'+M.R.streak:''}</span>`:''}${cuti?'<span class="hpcuti">Minggu cuti</span>':''}</div>`;
  if(wp>=tg)h+=gv?`<p class="hpok">✓ ${esc(HP_FOOD[food])} dah dapat minggu ni</p>`:cl?`<p class="hpok">Claim dihantar. Tunggu Mama / Papa.</p>`:me?`<button class="hpclaim" data-hp="claim|w${cw}">CLAIM ${esc(HP_FOOD[food].toUpperCase())}</button>`:'';
  if(me&&!cl)h+=`<div class="hpfoods">${Object.keys(HP_FOOD).map(k=>`<button class="hpf" data-hp="food|${k}" aria-pressed="${food===k}">${hpFood(k)}<span>${HP_FOOD[k]}</span></button>`).join('')}</div>`;
  const cuti2=!!(typeof cjOn==='function'&&cjOn(iso(new Date()))),ms=(D.cfg.missions||[]).filter(m=>!cuti2||!(m.c==='Ulang kaji'||/kemas katil|basuh pinggan/i.test(m.n))),red=hpRedeem(M);   /* 30 Nov: misi yang bertindih dengan Jadual Cuti disorok masa cuti */let g='';
  h+=`<div class="hptasks">`;
  red.forEach(r=>{h+=hpRow(M,r,me,'redeem')});
  let wkb='';if(cuti2&&typeof cjWkBig==='function'){wkb=cjWkBig(cw);if(wkb){h+=wkb;ms.forEach(m=>{h+=hpRow(M,m,me,'cjx')});return h+`</div></div>`}}
  ms.slice().sort((a,b)=>String(a.c).localeCompare(String(b.c))).forEach(m=>{if(m.c!==g){g=m.c;h+=`<p class="hpgrp">${esc(g)}${cuti&&g==='Ulang kaji'?' · pilihan minggu cuti':''}</p>`}h+=hpRow(M,m,me)});
  return h+`</div>${me?'':'<p class="note">Maliq tick dari tablet dia. Sahkan di tab Mira / Syafiq.</p>'}</div>`}
/* 6 Dis 2026 (Mira): Maliq nampak setiap kesalahan, berapa kena tolak, dan jumlah besar */
function hpLoss(M,cw){const L=M.ev.filter(e=>e.v<0&&hpWkKey(e.t)===cw).sort((a,b)=>b.t-a.t),tot=-L.reduce((a,e)=>a+e.v,0),ms=typeof cjMissed==='function'?cjMissed(cw):[],mt=ms.reduce((a,x)=>a+x.p,0);
  if(!L.length&&!ms.length)return`<div class="hploss ok"><b>0</b><span>Hilang points minggu ni<small>Tiada kesalahan. Hebat, hero!</small></span></div>`;
  return`<div class="hploss"><div class="hpl-h"><span class="hpl-t">💔 HILANG POINTS MINGGU NI</span><b class="hpl-n">${tot?'−'+tot:0}</b></div>`+
   L.map(e=>`<div class="hpl-r"><span>${esc(e.n)}<small>${DAYS[new Date(e.t).getDay()]} ${dm(new Date(e.t))}</small></span><b>${e.v}</b></div>`).join('')+
   (ms.length?`<p class="hpl-s">Terlepas (points tak dapat: ${mt})</p>`+ms.map(x=>`<div class="hpl-r miss"><span>Tak buat: ${esc(x.n)}<small>${x.c} kali · terlepas ${x.p} points</small></span><b>✗${x.c}</b></div>`).join(''):'')+`</div>`}
function hpRow(M,m,me,cls){const l=hpWeekTk(M,m.id),f=+m.f||1,can=me&&hpCanTick(M,m),st=l.map(k=>hpState(M,k)),wait=st.filter(x=>x==='wait').length,
  tdy=l.filter(k=>iso(new Date(k.t))===TODAY),full=l.length>=f||(f>=5&&tdy.length&&tdy.every(k=>hpState(M,k)==='ok')),
  last=l[l.length-1],undo=me&&last&&hpState(M,last)==='wait'&&iso(new Date(last.t))===TODAY;
  const sub=cls==='cjx'?`+${m.p} setiap kali`+(wait?' · tunggu Mama / Papa':''):cls==='redeem'?'misi tebus · dapat balik sebahagian':(f>=5?(tdy.length?'siap hari ni · ':'sehari sekali · '):'')+l.length+' / '+f+' minggu ni'+(wait?' · '+wait+' tunggu Mama / Papa':'')+(!m.v?' · terus masuk':'');
  return`<div class="hpm ${cls||''} ${full?'full':''} ${wait?'wait':''}"><button class="hpmb" ${can?`data-hp="tick|${m.id}"`:'disabled'}>${me&&typeof cjStk==='function'?cjStk(cjIk({n:m.n}),'sm'):''}<span class="hpck">${full?'✓':wait?'…':''}</span><span class="hpnm">${esc(m.n)}<small>${sub}</small></span><span class="hppv">+${m.p}</span></button>${undo?`<button class="hpundo" data-hp="undo|${last.id}" aria-label="Batal tick ${esc(m.n)}">↶</button>`:''}</div>`}
/* 10 Dis 2026 (Mira): Pasport Hero. Kad kecil = treat mingguan, kad besar = ganjaran besar. Capai = sticker keluar, CLAIM = cop CLAIMED. */
function hpPsCard(o){const st=o.gv?'<span class="psst ok">✓ DAPAT</span>':o.cl?'<span class="psst">Tunggu Mama / Papa</span>':'';
  return`<div class="ps ${o.sz} ${o.on?'on':'off'} ${o.cl||o.gv?'cl':''}"><div class="psimg"><img src="img/hq/stk-${o.img}.webp" alt=""></div><div class="psnm">${esc(o.n)}<small>${esc(o.r)}</small></div>${o.act||''}${st}${o.cl||o.gv?'<div class="pscop" aria-label="Claimed">CLAIMED</div>':''}</div>`}
function hpRewards(M,me){const pos=M.pos,D=M.D,G=D.given||{};
  const wks=[...new Set([...Object.keys(M.wk),M.cw])].filter(w=>M.started&&w<=M.cw).sort().reverse();
  const small=wks.map(w=>{const tg=M.tgt(w),p=M.wk[w]||0,on=p>=tg,k='w'+w,f=M.H.food[w]||'burger',cl=M.H.cl[k],gv=G[k];if(!on&&w!==M.cw&&!cl&&!gv)return'';
    const act=!on?`<span class="psleft">lagi ${tg-p}</span>`:cl||gv?'':me?`<button class="psbtn" data-hp="claim|${k}">CLAIM</button>`:'<span class="psleft">Belum claim</span>';
    return hpPsCard({sz:'sm',on,cl,gv,img:f,n:HP_FOOD[f],r:'Minggu '+dm(new Date(w+'T00:00')),act})}).join('');
  const K=typeof cjCamp==='function'?cjCamp():null,kp=K&&typeof cjCampPts==='function'?Math.max(0,cjCampPts()):0,ktg=K?+K.tg||550:550;
  const camp=K?hpPsCard({sz:'lg',on:kp>=ktg,img:'askar',n:'Kem Askar · Kapten',r:fmtD(K.d)+' · '+kp+' / '+ktg+' mata camp',act:kp>=ktg?'<span class="psst ok">✓ KAPTEN!</span>':`<span class="psleft">lagi ${ktg-kp}</span>`}):'';
  const big=HP_CP.map((c,i)=>{const k='c'+i,cl=M.H.cl[k],gv=G[k],x=hpCpX(c)&&!cl&&!gv,on=hpCpOn(c,pos)&&!x;
    const act=x?'<span class="psleft">Tarikh dah tamat</span>':!on?(pos>=c.at?'<span class="psleft">Khatam Muqaddam dulu</span>':`<span class="psleft">lagi ${c.at-pos}</span>`):cl||gv?'':me?`<button class="psbtn" data-hp="claim|${k}">CLAIM</button>`:'<span class="psleft">Belum claim</span>';
    return hpPsCard({sz:c.k==='b'?'md':'lg',on,cl,gv,img:HP_STK[c.n]||HP_STK[c.k]||'bintang',n:c.n,r:c.r,act})}).join('');
  return`<div class="card hprw pspt"><h2>Pasport Hero</h2><p class="pssub">Hadiah mingguan</p><div class="psgs">${small}</div><p class="pssub">Hadiah besar</p><div class="psgb">${camp}${big}</div></div>`}
function hpFeed(M){const ev=M.ev.filter(e=>e.v).sort((a,b)=>b.at-a.at).slice(0,8);if(!ev.length)return'';
  return`<div class="card"><h2>Rekod</h2><div class="hpfeed">${ev.map(e=>`<div><b class="${e.v>0?'p':'m'}">${e.v>0?'+':''}${e.v}</b><span>${esc(e.n)}</span><small>${hpWhoTxt(e.w)?hpWhoTxt(e.w)+' · ':''}${dm(new Date(e.at))}</small></div>`).join('')}</div></div>`}
/* 29 Nov 2026: kad ringkas Hero Points Maliq di paling atas tab Wellness (keputusan Mira). Tekan untuk buka tab Maliq. */
function hpWellCard(){if(!S.ready)return'';if(!wkid())hpSync();const M=hpModel();if(!M)return'';const pos=M.pos,nx=hpNx(pos),pv=HP_CP.filter(c=>pos>=c.at).pop(),b0=pv?pv.at:0,
  pc=nx?Math.max(4,Math.min(100,(pos-b0)/(nx.at-b0)*100)):100,tg=M.tgt(M.cw),wp=M.wkPts,food=M.H.food[M.cw]||'burger',wait=wkid()?0:M.pend.length,got=HP_CP.filter((c,i)=>hpCpOn(c,pos)&&(!hpCpX(c)||M.H.cl['c'+i]||(M.D.given||{})['c'+i])).length;
  return HPDEFS+`<div class="card hpwell" data-ck="hpwell"><button class="hpwb" data-person="maliq" aria-label="Buka Hero Points Maliq"><span class="hpwi">${hpIcon(nx||HP_CP[HP_CP.length-1])}</span>`+
   `<span class="hpwm"><span class="hpb-l">Hero Points Maliq</span><span class="hpwn"><b>${pos.toLocaleString('en')}</b><small>mata</small></span><span class="hpbar"><i style="width:${pc.toFixed(1)}%"></i><span>${nx?'Lagi '+(nx.at-pos)+' ke '+esc(nx.n):'Phone dibuka!'}</span></span><small class="hpwr">${nx?esc(nx.rs||nx.r):'Claim dalam tab Maliq'}</small></span><span class="chev" aria-hidden="true">›</span></button>`+
   `<div class="hpwrow"><span>${hpFood(food,'hpwfs')}<b>${M.started?wp+' / '+tg:'1 Dis'}</b><small>${M.started?'misi minggu ni':'mula misi'}</small></span><span><b>${got}</b><small>ganjaran dapat</small></span><span><b>${M.streak}</b><small>minggu streak</small></span>${wait?`<span class="hpwwait"><b>${wait}</b><small>tunggu sahkan</small></span>`:''}</div></div>`}
/* 12 Dis 2026 (Mira): kotak Hero Points ganti Together di Home tablet Maliq (tekan = tab Points) */
function hpHomeBox(){const M=S.ready&&hpModel();if(!M)return'';const pos=M.pos,nx=hpNx(pos),pv=HP_CP.filter(c=>pos>=c.at).pop(),b0=pv?pv.at:0,pc=nx?Math.max(4,Math.min(100,(pos-b0)/(nx.at-b0)*100)):100;
  return`<button class="sbox hphb" data-main="kp" aria-label="Buka Hero Points"><span class="hphb-t">⭐ Hero Points</span><span class="hphb-n"><b>${pos.toLocaleString('en')}</b><small>mata</small></span><span class="hpbar"><i style="width:${pc.toFixed(1)}%"></i></span><small class="hphb-r">${nx?'Lagi '+(nx.at-pos)+' ke '+esc(nx.n):'Phone dibuka!'}</small></button>`}
function hpMusa(){return`<div class="card hpmusa"><h2>Hero Points Musa</h2><p class="note">Akan datang. Mama sediakan misi dan hadiah Musa dulu.</p><div class="hpms">${['Treat mingguan','Bintang & perisai','Grand reward'].map((t,i)=>`<div><span style="background:${['#FCD9BF','#D3E6FA','#E7DBF8'][i]}">?</span>${t}</div>`).join('')}</div></div>`}

/* ---------- tab Mira / Syafiq ---------- */
function hpParent(){if(wkid()||!S.ready)return'';hpSync();const M=hpModel();if(!M)return'';const D=M.D,P=hpPlan()||{},R=M.R,cw=M.cw,tg=M.tgt(cw),now=Date.now();
  const s=hpT0(P.start||D.start),e=hpT0(P.end||'2027-12-31'),wTot=Math.max(1,Math.round((e-s)/(7*864e5))),wNow=Math.max(0,Math.min(wTot,Math.ceil((now-s)/(7*864e5)))),left=Math.max(0,HP_GOAL-M.earned),need=Math.ceil(left/Math.max(1,wTot-wNow));
  const lastW=hpWkKey(now-7*864e5),lw=M.wk[lastW]||0,ltg=M.tgt(lastW);
  let st;if(!M.started)st=['ok','Mula Selasa 1 Dis. Tablet Maliq boleh tick mula hari tu.'];else if(!left&&now<e)st=['ok','Points dah cukup. Phone tetap dikunci sampai '+fmtD(P.end)+'.'];else if(need>100)st=['warn','Lambat: Maliq perlu '+need+' points seminggu untuk sampai '+fmtD(P.end)+'. Tambah misi bonus atau naikkan points misi.'];else st=['ok','Ikut jadual. Phone '+fmtD(P.end)+', tak boleh lebih awal.'];
  let h=HPDEFS+`<div class="card hpp"><div class="head"><h2>Hero Points Maliq</h2><span class="tot">${M.pos.toLocaleString('en')}</span></div>
   <div class="hpgrid3"><div><b>${M.wkPts}<small> / ${tg}</small></b><span>Minggu ni</span></div><div><b>${lw}<small> / ${ltg}</small></b><span>Minggu lepas</span></div><div><b>${M.streak}</b><span>Streak minggu</span></div></div>
   <p class="hpst ${st[0]}">${esc(st[1])}</p>
   <details class="hpdet"><summary>Jadual phone (ibu bapa sahaja)</summary><div class="hpgrid3"><div><b>${wNow}<small> / ${wTot}</small></b><span>Minggu</span></div><div><b>${M.cap.toLocaleString('en')}</b><span>Siling jalan</span></div><div><b>${M.earned.toLocaleString('en')}</b><span>Points sebenar</span></div></div>
    <p class="note">Hero Maliq tak boleh lepas siling. Lebihan jadi kuasa simpanan dan masuk sendiri setiap minggu. Phone hanya terbuka pada tarikh ni:</p>
    <label class="fl">Tarikh phone<input class="txt" type="date" id="hp-end" value="${esc(P.end||'')}" min="${TODAY}"></label></details>
   <div class="hprow2"><button class="btn ghost" data-hp="cuti|${cw}" aria-pressed="${!!(D.cuti||{})[cw]}">Minggu cuti (target ${+D.cfg.ctarget||70})</button></div></div>`;
  // pengesahan + claim
  const pend=M.pend.slice().sort((a,b)=>a.t-b.t),cls=Object.keys(M.H.cl).filter(k=>!(D.given||{})[k]);
  h+=`<div class="card"><div class="head"><h2>Tunggu pengesahan</h2>${pend.length>1?`<button class="sedit" data-hp="okall">✓ Semua</button>`:''}</div>`+
   (pend.length?pend.map(k=>`<div class="row"><span class="nm">${esc(k.n)} <b>+${hpClamp(k.p)}</b><small>${DAYS[new Date(k.t).getDay()]} ${dm(new Date(k.t))}${R.auto!==0?' · masuk sendiri Ahad 9 malam':''}</small></span><button class="mini hpyes" data-hp="ok|${k.id}">✓ Sah</button><button class="mini" data-hp="no|${k.id}" aria-label="Tolak">✗</button></div>`).join(''):'<p class="note">Tiada tick menunggu.</p>')+
   (cls.length?`<p class="hpsub">Claim menunggu</p>`+cls.map(k=>`<div class="row"><span class="nm">${esc(hpClaimName(k,M))}<small>Maliq claim ${dm(new Date(M.H.cl[k]))}</small></span><button class="mini hpyes" data-hp="give|${k}">Dah beri</button></div>`).join(''):'')+`</div>`;
  // tambah / tolak cepat
  const t0=new Date();t0.setHours(0,0,0,0);const used=-(D.log||[]).filter(x=>x.v<0&&x.t>=t0.getTime()).reduce((a,x)=>a+x.v,0);
  h+=`<div class="card"><div class="head"><h2>Tambah / tolak</h2>${R.cap?`<span class="tot">−${used} / ${R.cap}</span>`:''}</div><div class="hpq">`+
   (D.cfg.bonus||[]).map(x=>`<button class="hpqb hpplus" data-hp="q|b|${x.id}"><span>${esc(x.n)}</span><b>+${x.p}</b></button>`).join('')+
   (D.cfg.minus||[]).map(x=>`<button class="hpqb hpminus" data-hp="q|m|${x.id}"><span>${esc(x.n)}</span><b>${x.p}</b></button>`).join('')+
   `</div><div class="hpcus"><input class="txt" id="hp-cn" placeholder="Sebab lain" maxlength="40" autocomplete="off" value="${esc(HP.cn)}"><input class="txt hpnum" id="hp-cv" inputmode="numeric" placeholder="10" maxlength="3" autocomplete="off" value="${esc(HP.cv)}" aria-label="Points"><button class="mini hpyes" data-hp="cus|1">+</button><button class="mini hpno" data-hp="cus|-1">−</button></div>
   <p class="note">Direkod sebagai ${hpWho()}. Maliq nampak sebab dalam Rekod.${R.tebus?' Setiap tolakan beri Maliq misi tebus.':''}</p></div>`;
  h+=hpEditor(M)+hpRules(M)+hpLog(M);
  return h}
function hpClaimName(k,M){if(k[0]==='c'){const c=HP_CP[+k.slice(1)];return c?c.n+' · '+c.r:k}const w=k.slice(1);return'Treat minggu '+dm(new Date(w+'T00:00'))+': '+(HP_FOOD[M.H.food[w]]||'Burger')}
function hpEditor(M){const D=M.D,F=HP.f,open=!!S.open.hped,tab=F.tab,neg=tab==='minus',list=tab==='plus'?D.cfg.missions||[]:neg?D.cfg.minus||[]:D.cfg.bonus||[];
  let h=`<div class="card"><div class="head"><h2>Editor misi</h2><button class="sedit" data-open="hped">${open?'Tutup':'Buka'}</button></div>`;
  if(!open)return h+`<p class="note">${(D.cfg.missions||[]).length} misi · ${(D.cfg.bonus||[]).length} bonus · ${(D.cfg.minus||[]).length} sebab tolak</p></div>`;
  h+=`<div class="hpseg">${[['plus','Misi'],['bonus','Bonus'],['minus','Tolak']].map(t=>`<button class="btn ghost" data-hp="tab|${t[0]}" aria-pressed="${tab===t[0]}">${t[1]}</button>`).join('')}</div>`;
  h+=list.map(m=>`<div class="row"><span class="nm">${esc(m.n)}<small>${tab==='plus'?esc(m.c)+' · '+((HP_FREQ.find(x=>x[0]===+m.f)||[,m.f+'×'])[1])+(m.v?'':' · terus masuk')+' · ':''}oleh ${esc(m.by||'')}</small></span><span class="tot ${m.p<0?'hpneg':''}">${m.p>0?'+':''}${m.p}</span><button class="del" data-hp="rm|${tab}|${m.id}" aria-label="Buang ${esc(m.n)}">×</button></div>`).join('')||'<p class="note">Kosong.</p>';
  if(tab==='plus'){const mx=(D.cfg.missions||[]).reduce((a,m)=>a+(+m.f||1)*(+m.p||0),0),tg=+D.cfg.target||100,r=mx?tg/mx:9,ok=r>=.6&&r<=.8;
    h+=`<p class="hpst ${ok?'ok':'warn'}">Maks seminggu ${mx} · target ${tg} (${Math.round(r*100)}%). ${ok?'Seimbang.':r>.8?'Terlalu susah, tambah misi atau naikkan points.':'Terlalu senang, buang misi atau naikkan target.'} Sasaran 60–80%.</p>`}
  const src=neg?HP_LVM:HP_LV,sg=neg?'−':'+',o=HP_LV[F.lvl];
  let hint='',al=false;if(!neg&&(F.pts<o.min||F.pts>o.max)){hint='Luar julat '+HP_LN[F.lvl]+' ('+o.min+'–'+o.max+')';al=true}
  if(tab==='plus'){const add=(+F.fr||1)*F.pts,mx=(D.cfg.missions||[]).reduce((a,m)=>a+(+m.f||1)*(+m.p||0),0)+add;hint+=(hint?' · ':'')+'+'+add+' seminggu';if((+D.cfg.target||100)/mx<.6){hint+=' · misi ni buat target terlalu senang';al=true}}
  h+=`<div class="hpform"><input class="txt" id="hp-n" maxlength="40" autocomplete="off" placeholder="${tab==='plus'?'Misi baru, contoh: Siram pokok':neg?'Sebab tolak, contoh: Main phone waktu makan':'Bonus, contoh: Tolong jiran'}" value="${esc(F.n)}">`+
   (tab==='plus'?`<div class="two"><select class="txt" id="hp-c">${['Chores','Ulang kaji','Sikap'].map(c=>`<option ${F.c===c?'selected':''}>${c}</option>`).join('')}</select><select class="txt" id="hp-fr">${HP_FREQ.map(x=>`<option value="${x[0]}" ${+F.fr===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></div>`:'')+
   `<div class="hplv">${['L','M','H'].map(k=>`<button class="btn ghost" data-hp="lv|${k}" aria-pressed="${F.lvl===k}">${HP_LN[k]} ${sg}${src[k].s}<small>${src[k].d}</small></button>`).join('')}</div>
   <div class="hpstep"><button class="round" data-hp="st|-1" aria-label="Kurang">−</button><b>${sg}${F.pts}</b><button class="round" data-hp="st|1" aria-label="Tambah">+</button><span class="hphint ${al?'al':''}">${esc(hint)}</span></div>`+
   (tab==='plus'?`<label class="hpchk"><input type="checkbox" id="hp-v" ${F.v?'checked':''}> Perlu disahkan dulu</label>`:'')+
   `<button class="btn" data-hp="add|1">${tab==='plus'?'Tambah misi':neg?'Tambah sebab tolak':'Tambah bonus'}</button></div></div>`;
  return h}
function hpRules(M){const D=M.D,R=M.R,open=!!S.open.hprule,c=(k,v,l)=>`<button class="btn ghost" data-hp="rule|${k}|${v}" aria-pressed="${String((k==='target'||k==='ctarget'?D.cfg[k]:R[k])??'')===String(v)}">${l}</button>`;
  let h=`<div class="card"><div class="head"><h2>Peraturan</h2><button class="sedit" data-open="hprule">${open?'Tutup':'Buka'}</button></div>`;
  if(!open)return h+`<p class="note">Target ${+D.cfg.target||100} seminggu${R.cap?' · tolak maks '+R.cap+' sehari':''}${R.streak?' · streak +'+R.streak:''}${R.tebus?' · tebus '+R.tebus+'%':''}${R.auto!==0?' · auto-sah Ahad 9 malam':''}</p></div>`;
  const row=(t,sub,btns)=>`<div class="hprule"><span class="nm">${t}<small>${sub}</small></span><div class="hpchips">${btns}</div></div>`;
  h+=row('Target seminggu','Untuk treat mingguan dan streak',[70,80,100,120].map(v=>c('target',v,v)).join(''));
  h+=row('Target minggu cuti','Tekan "Minggu cuti" dalam kad atas',[50,70,80].map(v=>c('ctarget',v,v)).join(''));
  h+=row('Auto-sah Ahad 9 malam','Tick yang tak disahkan masuk sendiri',c('auto',1,'Buka')+c('auto',0,'Tutup'));
  h+=row('Had tolak sehari','Satu hari teruk tak padam usaha seminggu',[0,10,20,30].map(v=>c('cap',v,v?'−'+v:'Tutup')).join(''));
  h+=row('Misi tebus','Lepas kena tolak, Maliq boleh dapat balik',[0,50,100].map(v=>c('tebus',v,v?v+'%':'Tutup')).join(''));
  h+=row('Streak 3 minggu','Capai target 3 minggu berturut',[0,20,30,50].map(v=>c('streak',v,v?'+'+v:'Tutup')).join(''));
  return h+`<p class="note">Ganjaran tetap: Fireworks di hotel (600 + khatam Muqaddam), 6 bintang RM10, Perisai Gangsa RM30, Perak RM50, Emas hadiah pilihan (RM150), phone.</p></div>`}
function hpMinusBig(M){if(wkid()||!M)return'';const L=M.ev.filter(e=>e.v<0&&hpWkKey(e.t)===M.cw),tot=-L.reduce((a,e)=>a+e.v,0),op=!!S.open.hpmb,ed=op&&!!S.open.hpmed;
  const hd=`<div class="head"><h2>Tolak points Maliq</h2><div class="hr"><span class="tot hpneg">${tot?'−'+tot:0} minggu ni</span><button class="sedit dd${op?' on':''}" data-open="hpmb" aria-expanded="${op}">${op?'Tutup ▴':'Buka ▾'}</button></div></div>`;
  if(!op)return`<div class="card hpmbig hpmc">${hd}</div>`;
  const chips=(M.D.cfg.minus||[]).map(x=>ed?`<span class="hpqb hpminus hped"><button class="hpedb" data-hp="me|m|${x.id}" aria-label="Ubah ${esc(x.n)}"><span>${esc(x.n)}</span><b>${x.p}</b></button><button class="del" data-hp="rm|minus|${x.id}" aria-label="Buang ${esc(x.n)}">×</button></span>`:`<button class="hpqb hpminus" data-hp="q|m|${x.id}"><span>${esc(x.n)}</span><b>${x.p}</b></button>`).join('');
  return`<div class="card hpmbig hpmc">${hd}
   <div class="hpmtool"><button class="lk" data-open="hpmed">${ed?'Siap edit':'✎ Edit senarai'}</button></div>
   <div class="hpmq">${chips}</div>
   ${ed?'<p class="hpsub">Tekan satu untuk ubah nama / points, × untuk buang. Tulis di bawah untuk tambah sebab tetap.</p>':''}
   <div class="hpmrow"><input class="txt" id="hp-mn" maxlength="40" autocomplete="off" placeholder="Sebab, contoh: Tak kemas mainan" aria-label="Sebab" value="${esc(HP.mn||'')}"><input class="txt hpmv" id="hp-mv" inputmode="numeric" maxlength="2" autocomplete="off" placeholder="5" aria-label="Berapa points nak tolak" value="${esc(HP.mv||'')}"></div>
   ${ed?`<button class="btn hpmadd" data-hp="madd|1">+ TAMBAH SEBAB TETAP</button>`:''}
   <button class="btn hpmgo" data-hp="mcus|1">− TOLAK POINTS</button>
   ${L.length?`<p class="hpsub">Tolakan minggu ni (tekan × untuk padam)</p>`+M.D.log.filter(e=>e.v<0&&hpWkKey(e.wt||e.t)===M.cw).sort((a,b)=>b.t-a.t).map(e=>`<div class="row"><span class="nm">${esc(e.n)}<small>${esc(e.w||'')} · ${dm(new Date(e.t))}</small></span><span class="tot hpneg">${e.v}</span><button class="del" data-hp="dl|${e.id}" aria-label="Padam tolakan ${esc(e.n)}">×</button></div>`).join(''):''}
   </div>`}
function hpLog(M){const L=(M.D.log||[]).filter(e=>e.k!=='auto').slice().sort((a,b)=>b.t-a.t),open=S.open.hplog!==false&&!S.open.hplogc;
  let h=`<div class="card"><div class="head"><h2>Rekod points</h2><button class="sedit" data-open="hplogc">${open?'Tutup':'Buka'}</button></div>`;
  if(!open)return h+`<p class="note">${L.length} rekod oleh Mama dan Papa</p></div>`;
  return h+(L.slice(0,30).map(e=>`<div class="row"><span class="nm">${esc(e.n)}<small>${e.k==='x'?'ditolak · ':''}${esc(e.w||'')} · ${dm(new Date(e.t))}</small></span><span class="tot ${e.v<0?'hpneg':''}">${e.k==='x'?'✗':(e.v>0?'+':'')+e.v}</span><button class="del" data-hp="dl|${e.id}" aria-label="Buang rekod ${esc(e.n)}">×</button></div>`).join('')||'<p class="note">Belum ada.</p>')+`</div>`}

/* ---------- klik ---------- */
function hpForm(){const g=id=>document.getElementById(id);if(g('hp-n'))HP.f.n=g('hp-n').value;if(g('hp-c'))HP.f.c=g('hp-c').value;if(g('hp-fr'))HP.f.fr=g('hp-fr').value;if(g('hp-v'))HP.f.v=g('hp-v').checked;if(g('hp-cn'))HP.cn=g('hp-cn').value;if(g('hp-cv'))HP.cv=g('hp-cv').value;if(g('hp-mn'))HP.mn=g('hp-mn').value;if(g('hp-mv'))HP.mv=g('hp-mv').value}
function hpLogAdd(D,e){D.log=D.log||[];D.log.push(Object.assign({id:newId(),t:Date.now(),w:hpWho()},e));hpSaveD()}
function hpQ(v,n){const D=hpDoc(),R=D.cfg.rules||{};if(v<0&&R.cap){const t0=new Date();t0.setHours(0,0,0,0);const used=-(D.log||[]).filter(x=>x.v<0&&x.t>=t0.getTime()).reduce((a,x)=>a+x.v,0),room=R.cap-used;
    if(room<=0){toast('Had tolak hari ni dah capai (−'+R.cap+').');return}if(-v>room){v=-room;toast('Ditolak '+v+' sahaja (had −'+R.cap+' sehari).')}}
  hpLogAdd(D,{v,n,k:'q'});hpPop((v>0?'+':'')+v,v<0)}
function hpClick(b,d){if(!d.hp)return false;const[a,x,y]=d.hp.split('|'),R=()=>(render(true),true);hpForm();
  if(hpMe()){const M=hpModel();if(!M)return R();
    if(a==='tick'){const m=(M.D.cfg.missions||[]).find(z=>z.id===x)||hpRedeem(M).find(z=>z.id===x);if(!m||!hpCanTick(M,m)||!M.started)return R();
      const h=hpHpW();h.tk.push({id:newId(),m:m.id,n:m.n,p:hpClamp(m.p),v:!!m.v,t:Date.now()});hpSaveP();hpPop(m.v?'HANTAR!':'POW! +'+m.p);return R()}
    if(a==='undo'){const h=hpHpW(),k=h.tk.find(z=>z.id===x);if(k&&!M.dec[k.id]){h.tk=h.tk.filter(z=>z.id!==x);hpSaveP()}return R()}
    if(a==='food'&&HP_FOOD[x]){const h=hpHpW();if(!h.cl['w'+M.cw]){h.food[M.cw]=x;hpSaveP()}return R()}
    if(a==='claim'){const h=hpHpW(),c=/^c\d+$/.test(x)?HP_CP[+x.slice(1)]:null;if(c&&!h.cl[x]&&(!hpCpOn(c,M.pos)||hpCpX(c))){toast(hpCpX(c)?'Tarikh claim dah tamat.':'Belum cukup lagi.');return R()}if(!h.cl[x]){h.cl[x]=Date.now();hpSaveP();hpPop('CLAIM!')}return R()}
    return R()}
  if(wkid())return R();
  const D=hpDoc();if(!D)return R();const F=HP.f;
  if(a==='ok'||a==='no'){const M=hpModel(),k=M.pend.find(z=>z.id===x);if(k)hpLogAdd(D,{v:a==='ok'?hpClamp(k.p):0,n:k.n,k:a==='ok'?'ok':'x',ref:k.id,wt:k.t});return R()}
  if(a==='okall'){const M=hpModel();D.log=D.log||[];M.pend.forEach(k=>D.log.push({id:newId(),t:Date.now(),w:hpWho(),v:hpClamp(k.p),n:k.n,k:'ok',ref:k.id,wt:k.t}));hpSaveD();toast(M.pend.length+' tick disahkan.');return R()}
  if(a==='give'){D.given=D.given||{};D.given[x]=Date.now();hpSaveD();return R()}
  if(a==='cuti'){D.cuti=D.cuti||{};if(D.cuti[x])delete D.cuti[x];else D.cuti[x]=1;hpSaveD();return R()}
  if(a==='q'){const z=(x==='b'?D.cfg.bonus:D.cfg.minus).find(q=>q.id===y);if(z)hpQ(+z.p,z.n);return R()}
  if(a==='mcus'){const n=(HP.mn||'').trim(),v=Math.round(Math.abs(parseFloat(HP.mv)));if(!n){toast('Tulis sebab dulu.');return R()}if(!(v>0&&v<=50)){toast('Points antara 1 hingga 50.');return R()}hpQ(-v,n);HP.mn='';HP.mv='';return R()}
  if(a==='cus'){const n=HP.cn.trim(),v=Math.round(Math.abs(parseFloat(HP.cv)));if(!n){toast('Tulis sebab dulu.');return R()}if(!(v>0&&v<=50)){toast('Points antara 1 hingga 50.');return R()}hpQ(v*(+x),n);HP.cn='';HP.cv='';return R()}
  if(a==='tab'){F.tab=x;F.lvl='M';F.pts=5;return R()}
  if(a==='lv'){F.lvl=x;F.pts=(F.tab==='minus'?HP_LVM:HP_LV)[x].s;return R()}
  if(a==='st'){F.pts=Math.max(1,Math.min(30,F.pts+(+x)));return R()}
  if(a==='add'){const n=F.n.trim();if(!n){toast('Tulis nama dulu.');return R()}const by=hpWho()||'Mama';
    if(F.tab==='plus')(D.cfg.missions=D.cfg.missions||[]).push({id:newId(),n,c:F.c,f:+F.fr||1,p:F.pts,v:!!F.v,by});
    else(D.cfg[F.tab]=D.cfg[F.tab]||[]).push({id:newId(),n,p:F.tab==='minus'?-F.pts:F.pts,by});
    F.n='';hpSaveD();toast('Ditambah: '+n);return R()}
  if(a==='madd'){const n=(HP.mn||'').trim(),v=Math.round(Math.abs(parseFloat(HP.mv)));if(!n){toast('Tulis sebab dulu.');return R()}if(!(v>0&&v<=50)){toast('Points antara 1 hingga 50.');return R()}(D.cfg.minus=D.cfg.minus||[]).push({id:newId(),n,p:-v,by:hpWho()||'Mama'});HP.mn='';HP.mv='';hpSaveD();toast('Ditambah: '+n);return R()}
  if(a==='me'){const z=(D.cfg.minus||[]).find(q=>q.id===y);if(!z)return R();const n=prompt('Nama sebab',z.n);if(n===null)return R();const v=prompt('Berapa points ditolak (1–50)',String(Math.abs(z.p)));if(v===null)return R();const pv=Math.round(Math.abs(parseFloat(v)));if(!n.trim()||!(pv>0&&pv<=50)){toast('Nama kosong atau points tak sah.');return R()}z.n=n.trim().slice(0,40);z.p=-pv;hpSaveD();return R()}
  if(a==='rm'){const k=x==='plus'?'missions':x;D.cfg[k]=(D.cfg[k]||[]).filter(m=>m.id!==y);hpSaveD();return R()}
  if(a==='rule'){const v=+y;if(x==='target'||x==='ctarget')D.cfg[x]=v;else{D.cfg.rules=D.cfg.rules||{};D.cfg.rules[x]=v}hpSaveD();return R()}
  if(a==='dl'){if(!confirm('Padam rekod points ni?'))return R();{const e=(D.log||[]).find(z=>z.id===x),m=e&&String(e.ref||'').match(/^cj:(\d{4}-\d\d-\d\d):(.+)$/);if(m&&!/^(full|kombo)$/.test(m[2])&&typeof cjUndo==='function'){cjUndo(m[1],m[2]);hpSaveD();toast('Dibatalkan. Kerja ni tunggu disahkan semula.');return R()}}D.log=(D.log||[]).filter(e=>e.id!==x);hpSaveD();return R()}
  return R()}
document.addEventListener('change',e=>{const t=e.target;if(t.id!=='hp-end'||wkid())return;const v=t.value,P=hpPlan();if(!P||!/^\d{4}-\d{2}-\d{2}$/.test(v))return;
  if(v<=TODAY){toast('Tarikh phone mesti selepas hari ni.');return render(true)}P.end=v;wsave('pts-'+HPK+'-plan');HP.synced=0;hpSync();toast('Tarikh phone: '+fmtD(v));render(true)});
