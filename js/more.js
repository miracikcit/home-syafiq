/* more.js (26 Nov 2026): Wellness, period tracker + Mood Meter Bonda, Menu + tracker makan, Parenting, Trips, Lagi.
   Dimuat SEBELUM app.js; hanya fungsi, guna S / save / esc / pad dari app.js masa dipanggil.
   Data: koleksi "well" (a-<orang>-<tahun>-<bulan>, p-<orang>, period, menu, meal-<tahun>-<bulan>, parenting, trips). */
const W=(()=>{const n=new Date();return{y:n.getFullYear(),m:n.getMonth(),sel:n.getDate(),pmode:'haid',mmode:'bonda',cat:{},form:null,open:{}}})();
const WCOL={syafiq:['#D6E6FB','#BCD5F7','#A2C3F2','#88B0EA'],mira:['#E9DFFA','#D9C9F4','#C8B2ED','#B79CE4'],maliq:['#FBF2CC','#F7E8AE','#F2DD90','#ECD173'],musa:['#FCE3CF','#F9D2B2','#F5C196','#F0AF7A']};
const WA=['Bersenam','Mengaji','Solat malam','Puasa'],WPT=['Ramadan','Sunat','Qada'],WPID=['syafiq','mira','maliq','musa'];
const WSK='stroke="#2E2723" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const wsv=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const WAI=['<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>','<path d="M4 6c3-1 6-1 8 1 2-2 5-2 8-1v12c-3-1-6-1-8 1-2-2-5-2-8-1zM12 7v12"/>','<path d="M16 4a8 8 0 1 0 4 12A7 7 0 0 1 16 4z"/>','<ellipse cx="12" cy="14" rx="4.5" ry="6.5"/><path d="M12 7.5V3M10 12v4"/>'].map(wsv);
const WPI=['<path d="M15 3a9 9 0 1 0 6 15.7A8 8 0 0 1 15 3z" fill="currentColor"/>','<path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.200l7.1-.6z" fill="currentColor"/>','<path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 3v5h5"/>'].map(wsv);
const WFACE=(x,y)=>`<circle cx="${x-6}" cy="${y}" r="2.2" fill="#2E2723"/><circle cx="${x+6}" cy="${y}" r="2.2" fill="#2E2723"/><path d="M${x-4} ${y+6}q4 4 8 0" fill="none" ${WSK}/><circle cx="${x-11}" cy="${y+5}" r="3" fill="#F7B8C0"/><circle cx="${x+11}" cy="${y+5}" r="3" fill="#F7B8C0"/>`;
/* sticker hiasan doodle (29 Nov 2026: tambah muka comel, highlight dan perincian) */
const WFm=(x,y)=>`<circle cx="${x-2.7}" cy="${y}" r="1.15" fill="#2E2723" stroke="none"/><circle cx="${x+2.7}" cy="${y}" r="1.15" fill="#2E2723" stroke="none"/><path d="M${x-1.3} ${y+1.9}q1.3 1.3 2.6 0" fill="none" stroke-width="1.1"/><ellipse cx="${x-5}" cy="${y+1.9}" rx="1.6" ry="1" fill="#F59FB1" stroke="none" opacity=".8"/><ellipse cx="${x+5}" cy="${y+1.9}" rx="1.6" ry="1" fill="#F59FB1" stroke="none" opacity=".8"/>`;
const WHs=d=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="1.5" opacity=".95"/>`;
const WSTK={
 heart:`<path d="M15 26C6 19 3 14 4.5 9c1.500-4.500 7-5.500 10.500-.5 3.500-5 9-4 10.500.5C27 14 24 19 15 26z" fill="#F4A9B8"/>${WHs('M8 11q1-3 4-3.2')}${WFm(15,14.5)}`,
 star:`<path d="M15 3l3.4 7.4 8 .8-6 5.4 1.800 8L15 20.400 7.800 24.600l1.800-8-6-5.400 8-.8z" fill="#F7E8AE"/>${WHs('M12.6 9.6l1.2-2.6')}${WFm(15,14.6)}`,
 flower:`<g fill="#F7C6D0"><circle cx="15" cy="7.5" r="4.5"/><circle cx="22.5" cy="13" r="4.5"/><circle cx="19.5" cy="21.5" r="4.5"/><circle cx="10.5" cy="21.5" r="4.5"/><circle cx="7.5" cy="13" r="4.5"/></g><circle cx="15" cy="15" r="4.2" fill="#F7E8AE"/>${WHs('M13 6.2q1.2-1.2 3 -.8')}<circle cx="13.6" cy="14.6" r=".8" fill="#2E2723" stroke="none"/><circle cx="16.4" cy="14.6" r=".8" fill="#2E2723" stroke="none"/><path d="M14.2 16.3q.8.8 1.6 0" fill="none" stroke-width="1"/>`,
 moon:`<path d="M20 4a11 11 0 1 0 6 19A10 10 0 0 1 20 4z" fill="#F7E8AE"/>${WHs('M9 9q2-3 5-4')}${WFm(12.5,16)}<path d="M25 6.5l.8 1.6 1.6.8-1.6.8-.8 1.6-.8-1.6-1.6-.8 1.6-.8z" fill="#F9D2B2" stroke-width="1"/>`,
 drop:`<path d="M15 4c-6 8-8 12-8 15a8 8 0 0 0 16 0c0-3-2-7-8-15z" fill="#F7B8C0"/>${WHs('M11 15q.8-3 2.6-5.4')}${WFm(15,19.5)}`,
 cloud:`<path d="M8 22a5 5 0 0 1 0-10 7 7 0 0 1 13-2 6 6 0 0 1 2 12z" fill="#D6E6FB"/>${WHs('M11 11.5q2-3 5.5-3')}${WFm(15.5,16.5)}`,
 bow:`<path d="M15 15L4 8v14zM15 15l11-7v14z" fill="#D9C9F4"/><path d="M7 12l4 2M7 18l4-2M23 12l-4 2M23 18l-4-2" fill="none" stroke="#B79CE4" stroke-width="1.1"/><circle cx="15" cy="15" r="3.2" fill="#F7C6D0"/>${WHs('M14 13.6h1.6')}`,
 sparkle:`<path d="M15 3c1 7 4 10 11 12-7 2-10 5-11 12-1-7-4-10-11-12 7-2 10-5 11-12z" fill="#F9D2B2"/>${WHs('M13.6 9.5l.8-2.5')}<circle cx="25" cy="6" r="1.4" fill="#F7E8AE"/><circle cx="6" cy="24" r="1.1" fill="#F7C6D0"/>`,
 fire:`<path d="M15 3c1 6 8 8 8 15a8 8 0 0 1-16 0c0-4 3-5 3-9 2 1 4 2 5-6z" fill="#F5C196"/><path d="M15 13c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 2-3 2-5 1 .5 2 0 2-3z" fill="#F7E8AE" stroke-width="1.1"/>${WFm(15,20.5)}`,
 pot:`<path d="M10 7q-2-2 0-4M15 7q-2-2 0-4M20 7q-2-2 0-4" fill="none" stroke="#B9A9A0" stroke-width="1.2"/><path d="M6 13h18v8a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4zM3 15h3M24 15h3" fill="#F7C6D0"/><path d="M8 13q7-5 14 0z" fill="#FBDDE3"/><circle cx="15" cy="9.4" r="1.4" fill="#FFF6E0"/>${WFm(15,18.5)}`,
 chef:`<path d="M9 17a5 5 0 0 1 1-10 6 6 0 0 1 10 0 5 5 0 0 1 1 10v8H9z" fill="#FFFFFF"/><path d="M9 20h12v5H9z" fill="#BCD5F7"/><path d="M12 12v4M15 11v5M18 12v4" fill="none" stroke="#C9D7EC" stroke-width="1.1"/>${WHs('M11 9q1.5-2 3.5-2')}`,
 box:`<path d="M5 12h20l-2 13H7z" fill="#F7E8AE"/><path d="M4 8h22v4H4z" fill="#fff"/>${WFm(15,17)}${WHs('M8 15l.6 6')}`,
 bag:`<path d="M7 11h16l2 15H5z" fill="#F9D2B2"/><path d="M11 13V9a4 4 0 0 1 8 0v4" fill="none"/>${WFm(15,18.5)}${WHs('M8.6 14l-.7 7')}`,
 shop:`<path d="M6 14h18v11H6z" fill="#FFF6E0"/><path d="M4 14l3-7h16l3 7z" fill="#BFE6D3"/><path d="M10 7l-1.6 7M15 7v7M20 7l1.6 7" fill="none" stroke-width="1.1"/><path d="M13 25v-6h4v6" fill="#F9D2B2"/><circle cx="12.3" cy="16.6" r=".8" fill="#2E2723" stroke="none"/><circle cx="17.7" cy="16.6" r=".8" fill="#2E2723" stroke="none"/>`};
const wstk=k=>`<svg class="wsk" viewBox="0 0 30 30" aria-hidden="true" stroke="#2E2723" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${WSTK[k]||WSTK.star}</svg>`;
const wparade=l=>`<div class="dparade">${l.split(',').map(k=>wfood(k,40)).join('')}</div>`;   // barisan doodle makanan (kad tanpa gambar)
const wrow=l=>`<div class="stkrow">${l.split(',').map(wstk).join('')}</div>`;
/* 29 Nov 2026: ikon makanan doodle comel (garis tebal, warna pastel, mata berkilat, pipi merah, highlight, pinggan). */
const WS2='stroke="#2E2723" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
const WEY=(x,y,s)=>{s=s||1;const e=(dx)=>`<circle cx="${x+dx*s}" cy="${y}" r="${2.8*s}" fill="#2E2723"/><circle cx="${x+dx*s+1*s}" cy="${y-1*s}" r="${1*s}" fill="#fff"/>`;
  return e(-7)+e(7)+`<path d="M${x-3.2*s} ${y+4*s}q${1.6*s} ${2.2*s} ${3.2*s} 0q${1.6*s} ${2.2*s} ${3.2*s} 0" fill="none" ${WS2}/><ellipse cx="${x-12.5*s}" cy="${y+4.5*s}" rx="${3.6*s}" ry="${2.3*s}" fill="#F59FB1" opacity=".75"/><ellipse cx="${x+12.5*s}" cy="${y+4.5*s}" rx="${3.6*s}" ry="${2.3*s}" fill="#F59FB1" opacity=".75"/>`};
const WHL=d=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity=".95"/>`;
const WSPK=(x,y,s,c)=>`<path d="M${x} ${y-6*s}q${1.2*s} ${4.8*s} ${6*s} ${6*s}q${-4.8*s} ${1.2*s} ${-6*s} ${6*s}q${-1.2*s} ${-4.8*s} ${-6*s} ${-6*s}q${4.8*s} ${-1.2*s} ${6*s} ${-6*s}z" fill="${c||'#F7E8AE'}" ${WS2}/>`;
const WPLATE=`<ellipse cx="50" cy="80" rx="43" ry="11.5" fill="#FFFFFF" ${WSK}/><ellipse cx="50" cy="79" rx="32" ry="6.8" fill="none" stroke="#E9DED5" stroke-width="2.2"/>`;
const WSTEAM=`<path d="M38 22q-5-6 0-12M50 19q-5-6 0-12M62 22q-5-6 0-12" fill="none" stroke="#B9A9A0" stroke-width="2.6" stroke-linecap="round"/>`;
const WBOWL=c=>`<path d="M13 52h74c0 20-17 35-37 35S13 72 13 52z" fill="${c}" ${WSK}/>${WHL('M22 62q3 9 10 13')}<path d="M24 58h52" stroke="#fff" stroke-width="2.4" stroke-dasharray="1 6" stroke-linecap="round" opacity=".8"/>`;
const WFOOD={
 ayam:`${WPLATE}<g transform="rotate(-35 72 30)"><circle cx="86" cy="25" r="6" fill="#FFF8EC" ${WSK}/><circle cx="86" cy="35" r="6" fill="#FFF8EC" ${WSK}/><rect x="62" y="25" width="25" height="10" rx="5" fill="#FFF8EC" ${WSK}/></g>
   <path d="M20 63c-6-19 9-37 30-37 12 0 21 6 23 15 2 9-5 17-13 23-10 8-23 13-31 9-4-2-8-5-9-10z" fill="#EBA25E" ${WSK}/>${WHL('M28 46q4-10 14-13')}<g fill="#C9763B"><circle cx="58" cy="44" r="1.6"/><circle cx="62" cy="52" r="1.4"/><circle cx="30" cy="62" r="1.5"/><circle cx="52" cy="62" r="1.4"/></g>${WEY(42,52,.95)}${WSPK(86,60,.8)}`,
 daging:`${WPLATE}<path d="M18 61c0-14 13-24 31-24s33 6 33 18-11 21-29 21-35-3-35-15z" fill="#C97E66" ${WSK}/><path d="M30 50q9 4 15-2M60 46q6 7 15 4M26 64q6 3 10 0" fill="none" stroke="#F8DDD0" stroke-width="3.2" stroke-linecap="round"/>${WHL('M28 47q5-5 12-6')}<path d="M68 34c6-9 15-9 20-4-5 7-13 9-20 4z" fill="#A6DC9F" ${WSK}/><path d="M70 34q8-2 14-3" fill="none" ${WS2}/>${WEY(50,60,.95)}`,
 ikan:`${WPLATE}<path d="M78 56l15-11-3 14 3 14-15-10z" fill="#88B0EA" ${WSK}/><path d="M44 45q9-12 20-3" fill="#88B0EA" ${WSK}/><path d="M16 61c9-15 25-21 41-19 11 1 19 6 23 13-4 7-12 12-23 13-17 2-33-3-41-7z" fill="#AFCBF6" ${WSK}/><path d="M52 50q5 7 0 14M62 50q5 7 0 14" fill="none" ${WS2}/>${WHL('M26 54q8-8 18-9')}<circle cx="30" cy="57" r="2.8" fill="#2E2723"/><circle cx="31" cy="56" r="1" fill="#fff"/><path d="M22 63q3 2 5 0" fill="none" ${WS2}/><ellipse cx="37" cy="62" rx="3.4" ry="2.2" fill="#F59FB1" opacity=".75"/><circle cx="82" cy="78" r="8" fill="#F7E8AE" ${WSK}/><path d="M82 72v12M76 78h12" stroke="#E8C95A" stroke-width="1.6"/>`,
 udang:`${WPLATE}<path d="M30 70c-12-14-3-39 22-41 19-2 29 12 25 25" fill="none" stroke="#2E2723" stroke-width="21" stroke-linecap="round"/><path d="M30 70c-12-14-3-39 22-41 19-2 29 12 25 25" fill="none" stroke="#F6A27D" stroke-width="16.5" stroke-linecap="round"/><path d="M27 52l9 3M33 38l7 7M46 31l2 9M60 31l-2 9M71 38l-6 6" stroke="#2E2723" stroke-width="1.8" stroke-linecap="round"/>${WHL('M30 44q4-7 10-10')}<path d="M30 70l-12 6 4-10-10-3 12-3z" fill="#F6A27D" ${WSK}/><path d="M76 52q8-14 14-16M78 56q12-6 16-4" fill="none" ${WS2}/><circle cx="72" cy="50" r="2.6" fill="#2E2723"/><circle cx="73" cy="49" r=".9" fill="#fff"/><ellipse cx="66" cy="56" rx="3.2" ry="2.1" fill="#F59FB1" opacity=".8"/>`,
 nasi:`${WSTEAM}<path d="M17 53c2-17 16-27 33-27s31 10 33 27z" fill="#FFFFFF" ${WSK}/><g fill="#EFE7DE"><ellipse cx="34" cy="42" rx="2.4" ry="1.3" transform="rotate(-25 34 42)"/><ellipse cx="48" cy="35" rx="2.4" ry="1.3"/><ellipse cx="62" cy="40" rx="2.4" ry="1.3" transform="rotate(25 62 40)"/><ellipse cx="44" cy="47" rx="2.4" ry="1.3" transform="rotate(15 44 47)"/><ellipse cx="68" cy="49" rx="2.4" ry="1.3"/></g>${WBOWL('#BCD5F7')}${WEY(50,68)}`,
 mee:`<path d="M58 8l-5 40M70 10l-9 38" stroke="#2E2723" stroke-width="6.5" stroke-linecap="round"/><path d="M58 8l-5 40M70 10l-9 38" stroke="#E2B17E" stroke-width="3.5" stroke-linecap="round"/><path d="M16 53c4-11 17-15 34-15s30 4 34 15z" fill="#F7DE95" ${WSK}/><path d="M26 48q4-5 8 0t8 0 8 0 8 0 8 0 8 0" fill="none" stroke="#D9B65A" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="32" cy="44" rx="8.5" ry="5.5" fill="#fff" ${WS2}/><circle cx="32" cy="44" r="3.2" fill="#F5B83F"/><path d="M70 44l6-4 2 6z" fill="#A6DC9F" ${WS2}/>${WBOWL('#F7C6D0')}${WEY(50,68)}`,
 sup:`${WSTEAM}<rect x="12" y="38" width="76" height="10" rx="5" fill="#FFF6E0" ${WSK}/><ellipse cx="50" cy="40" rx="30" ry="3.2" fill="#F5B07A"/><circle cx="38" cy="40" r="2.6" fill="#F08A4B" ${WS2}/><circle cx="58" cy="39.5" r="2.6" fill="#F08A4B" ${WS2}/><path d="M18 48h64v20c0 10-8 17-18 17H36c-10 0-18-7-18-17z" fill="#F5C196" ${WSK}/><path d="M18 54h-8M82 54h8" ${WSK}/>${WHL('M25 56q1 12 9 16')}${WEY(50,64)}`,
 sayur:`${WPLATE}<path d="M60 76l14-34 10 4-14 33z" fill="#F6A55E" ${WSK}/><path d="M68 56l7 3M65 64l6 3" stroke="#2E2723" stroke-width="1.6" stroke-linecap="round"/><path d="M76 42c-2-8 2-12 6-12-1 5 0 8 3 10M80 44c4-6 10-6 12-3-4 3-8 4-12 3" fill="#8FD19A" ${WS2}/><path d="M36 78l4-18h10l4 18z" fill="#CFE8B8" ${WSK}/><g fill="#9AD69A" ${WSK}><circle cx="30" cy="48" r="10"/><circle cx="58" cy="48" r="10"/><circle cx="44" cy="38" r="12"/><circle cx="36" cy="56" r="9"/><circle cx="52" cy="56" r="9"/></g>${WHL('M37 32q4-4 9-4')}${WEY(44,50,.85)}`,
 telur:`${WPLATE}<path d="M20 68c-9-12 1-27 16-27 6-9 23-9 29 1 13 0 19 13 13 23-6 11-23 11-31 9-10 5-23 3-27-6z" fill="#FFFFFF" ${WSK}/>${WHL('M28 52q4-6 10-7')}<circle cx="50" cy="60" r="14" fill="#F7BE45" ${WSK}/>${WHL('M42 54q3-4 7-5')}${WEY(50,61,.75)}${WSPK(84,40,.8,'#F9D2B2')}`,
 kek:`${WPLATE}<rect x="23" y="45" width="54" height="33" rx="7" fill="#F7C6D0" ${WSK}/><path d="M23 59h54" stroke="#F4A9B8" stroke-width="3"/><path d="M23 52c0-6 4-9 9-9h36c5 0 9 3 9 9v3c-3 0-3 6-7 6s-4-6-8-6-4 8-8 8-4-8-8-8-4 7-8 7-4-7-8-7-4 6-7 6z" fill="#FFF6E0" ${WSK}/><path d="M50 43c-7 0-9-9-4-14h8c5 5 3 14-4 14z" fill="#F07A8A" ${WSK}/><path d="M46 29q4-5 8 0" fill="#A6DC9F" ${WS2}/><g fill="#fff"><circle cx="48" cy="36" r=".9"/><circle cx="52" cy="34" r=".9"/></g>${WEY(50,67,.85)}${WSPK(86,30,.8,'#F7E8AE')}`,
 roti:`<path d="M24 82V48c-9-2-11-15-2-21 9-6 21-6 28-4 7-2 19-2 28 4 9 6 7 19-2 21v34z" fill="#E8B577" ${WSK}/><path d="M31 76V47c-6-2-6-10 0-14 6-3 13-3 19-1 6-2 13-2 19 1 6 4 6 12 0 14v29z" fill="#FBE3B8"/><rect x="56" y="38" width="12" height="9" rx="2" fill="#FFF3A6" ${WS2}/>${WHL('M60 40h4')}${WEY(48,58)}`,
 burger:`<path d="M18 46c0-16 14-26 32-26s32 10 32 26z" fill="#F0B56B" ${WSK}/><g fill="#FFF6E0"><ellipse cx="38" cy="30" rx="2.2" ry="1.3" transform="rotate(-20 38 30)"/><ellipse cx="52" cy="26" rx="2.2" ry="1.3"/><ellipse cx="64" cy="32" rx="2.2" ry="1.3" transform="rotate(20 64 32)"/></g><path d="M14 50q6-6 12 0t12 0 12 0 12 0 12 0 12 0v4H14z" fill="#9AD69A" ${WSK}/><path d="M22 54h56l-6 9-6-5-6 6-38-1z" fill="#F7D35A" ${WSK}/><rect x="16" y="58" width="68" height="11" rx="5.5" fill="#8C5A43" ${WSK}/><path d="M18 70h64c0 8-6 13-14 13H32c-8 0-14-5-14-13z" fill="#F0B56B" ${WSK}/>${WHL('M28 34q5-6 12-8')}${WEY(50,38,.85)}`,
 minum:`<path d="M58 6l-6 26" stroke="#2E2723" stroke-width="6.5" stroke-linecap="round"/><path d="M58 6l-6 26" stroke="#F4A9B8" stroke-width="3.5" stroke-linecap="round"/><path d="M28 30h44l-6 56H34z" fill="#D9C9F4" ${WSK}/><path d="M30 46h40l-4 40H34z" fill="#C8A98C" opacity=".55"/><rect x="24" y="24" width="52" height="9" rx="4.5" fill="#FFFFFF" ${WSK}/><g fill="#5A3E33"><circle cx="40" cy="78" r="3"/><circle cx="50" cy="80" r="3"/><circle cx="60" cy="77" r="3"/><circle cx="45" cy="72" r="3"/><circle cx="56" cy="71" r="3"/></g>${WHL('M35 40l2 26')}${WEY(50,54,.85)}`,
 kedai:`<rect x="20" y="44" width="60" height="42" rx="3" fill="#FFF6E0" ${WSK}/>${[0,1,2,3,4,5].map(i=>`<path d="M${14+12*i} 30h12v11a6 6 0 0 1-12 0z" fill="${i%2?'#FFFFFF':'#F7A8B8'}" ${WS2}/>`).join('')}<path d="M14 30h72" ${WSK}/><rect x="34" y="14" width="32" height="12" rx="6" fill="#BFE6D3" ${WSK}/><path d="M50 24c-3-2-5-4-4-6 1-1 3-1 4 1 1-2 3-2 4-1 1 2-1 4-4 6z" fill="#F07A8A"/><path d="M42 86V68a8 8 0 0 1 16 0v18" fill="#F9D2B2" ${WSK}/><circle cx="55" cy="77" r="1.4" fill="#2E2723"/><rect x="24" y="58" width="13" height="12" rx="2" fill="#D6E6FB" ${WS2}/><rect x="63" y="58" width="13" height="12" rx="2" fill="#D6E6FB" ${WS2}/>${WEY(50,54,.7)}`,
 deliv:`<path d="M6 54h12M2 64h14M6 74h12" stroke="#A2C3F2" stroke-width="3.2" stroke-linecap="round"/><path d="M38 36c0-13 24-13 24 0" fill="none" ${WSK}/><path d="M24 40h52l-4 46H28z" fill="#F9D2B2" ${WSK}/><path d="M24 40l4-8h44l4 8z" fill="#F5C196" ${WSK}/>${WHL('M31 48l-1 24')}<path d="M64 74c-4-3-6-5-5-8 1-2 4-2 5 0 1-2 4-2 5 0 1 3-1 5-5 8z" fill="#F07A8A" ${WS2}/>${WEY(50,60)}${WSPK(86,30,.8,'#F7E8AE')}`,
 bowl:`${WSTEAM}<path d="M18 53c3-13 16-20 32-20s29 7 32 20z" fill="#F4A65A" ${WSK}/><circle cx="38" cy="45" r="4" fill="#F7E8AE" ${WS2}/><circle cx="58" cy="43" r="3.5" fill="#9AD69A" ${WS2}/><path d="M70 30l12-18" stroke="#2E2723" stroke-width="6" stroke-linecap="round"/><path d="M70 30l12-18" stroke="#E9DFFA" stroke-width="3" stroke-linecap="round"/>${WBOWL('#F9D2B2')}${WEY(50,68)}`};
const foodKind=n=>{n=String(n||'').toLowerCase();const R=[['deliv',/deliv|order|grab|foodpanda|shopeefood/],['kedai',/kedai|restoran|makan luar|cafe|kafe|mamak/],['ayam',/ayam|chicken/],['daging',/daging|beef|lembu|kambing|rendang|steak|meat/],['udang',/udang|sotong|ketam|kerang|seafood|prawn|squid/],['ikan',/ikan|fish|sardin|salmon|siakap|keli/],['mee',/\bmee?\b|bihun|kuey|teow|pasta|spaghetti|laksa|noodle|ramen|mihun/],['sup',/\bsup\b|soup|tom ?yam|asam pedas/],['kek',/kek|kuih|cake|puding|pudding|biskut|dessert|manis|cookie|brownie|tart/],['roti',/roti|bread|sandwic|toast|pancake|lempeng|waffle/],['burger',/burger|pizza|western|hotdog/],['minum',/\bair\b|jus|juice|minuman|drink|\bteh\b|kopi|coffee|smoothie|latte|boba/],['telur',/telur|egg|omelet/],['sayur',/sayur|salad|kobis|kubis|bayam|kangkung|brokoli|vegetable|sawi/],['nasi',/nasi|rice|biryani|briyani/]];
  return(R.find(r=>r[1].test(n))||['bowl'])[0]};
const wfood=(n,sz)=>`<svg class="food" style="width:${sz||46}px;height:${sz||46}px" viewBox="0 0 100 100" aria-hidden="true">${WFOOD[foodKind(n)]}</svg>`;
function wanimal(k,c,extra){const ear={bear:`<circle cx="27" cy="28" r="12" fill="${c}" ${WSK}/><circle cx="73" cy="28" r="12" fill="${c}" ${WSK}/>`,
  rabbit:`<ellipse cx="36" cy="20" rx="8" ry="19" fill="${c}" ${WSK}/><ellipse cx="64" cy="20" rx="8" ry="19" fill="${c}" ${WSK}/><ellipse cx="36" cy="22" rx="3" ry="11" fill="#F7C6D0"/><ellipse cx="64" cy="22" rx="3" ry="11" fill="#F7C6D0"/>`,
  cat:`<path d="M23 44l3-28 22 14z" fill="${c}" ${WSK}/><path d="M77 44l-3-28-22 14z" fill="${c}" ${WSK}/>`,
  fox:`<path d="M20 46l2-34 26 18z" fill="${c}" ${WSK}/><path d="M80 46l-2-34-26 18z" fill="${c}" ${WSK}/>`}[k];
  const ex={bear:`<ellipse cx="50" cy="66" rx="11" ry="8" fill="#FFF6E0" ${WSK}/>`,rabbit:'',cat:`<path d="M24 58h-10M24 63l-9 3M76 58h10M76 63l9 3" fill="none" ${WSK}/>`,fox:`<path d="M24 62q26 30 52 0-10 22-26 22T24 62z" fill="#FFF6E0" ${WSK}/>`}[k];
  return`<svg viewBox="0 0 100 100" aria-hidden="true">${ear}<circle cx="50" cy="58" r="30" fill="${c}" ${WSK}/>${ex}${WFACE(50,54)}<path d="M47 61h6l-3 3z" fill="#2E2723"/>${extra||''}</svg>`}
const WMASC={syafiq:['bear','#A2C3F2'],mira:['rabbit','#C8B2ED'],maliq:['cat','#F2DD90'],musa:['fox','#F5C196']};
const wmasc=(p,extra)=>wanimal(WMASC[p][0],WMASC[p][1],extra);
const WCROWN='<path d="M34 12l5 12 11-13 11 13 5-12 3 24H31z" fill="#F7E8AE" stroke="#2E2723" stroke-width="2.2" stroke-linejoin="round" transform="translate(0 -4) scale(1 .7)"/>';
const WBABY=`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M26 58c0-16 10-24 24-24s24 8 24 24-8 34-24 34-24-18-24-34z" fill="#D6E6FB" ${WSK}/><path d="M30 60q20 14 40 0M34 74q16 10 32 0" fill="none" stroke="#88B0EA" stroke-width="2" stroke-linecap="round"/><circle cx="50" cy="36" r="21" fill="#FCE9DA" ${WSK}/><path d="M29 33c1-14 10-21 21-21s20 7 21 21c-12-6-30-6-42 0z" fill="#F7C6D0" ${WSK}/><circle cx="50" cy="10" r="5" fill="#fff" ${WSK}/><path d="M39 40q4 3 8 0M53 40q4 3 8 0" fill="none" ${WSK}/><circle cx="50" cy="49" r="3.6" fill="#F7E8AE" ${WSK}/><circle cx="36" cy="46" r="3.4" fill="#F7B8C0"/><circle cx="64" cy="46" r="3.4" fill="#F7B8C0"/></svg>`;

/* ---------- data ---------- */
const WL=()=>S.well||(S.well={});
const wme=()=>String((window.HS&&HS.who&&HS.who())||'').toLowerCase();
const wdoc=(id,def)=>WL()[id]||(WL()[id]=def);
const wsave=id=>save('well',id);
const wiso=(y,m,d)=>y+'-'+pad(m+1)+'-'+pad(d);
const wAId=(p,y,m)=>'a-'+p+'-'+y+'-'+pad(m+1);
const aGet=(p,y,m)=>WL()[wAId(p,y,m)]||{d:{},q:{}};
const aStr=(p,y,m,day)=>String((aGet(p,y,m).d||{})[day]||'');
const wOwe=p=>+((WL()['p-'+p]||{}).owe)||0;
function wOweAdd(p,dv){const doc=wdoc('p-'+p,{owe:0});doc.owe=Math.max(0,(+doc.owe||0)+dv);wsave('p-'+p)}
const wrole=()=>(window.HS&&HS.role&&HS.role())||'family',wkid=()=>wrole()==='kid',wcall=(a,b)=>HS.call(a,b);
const wCan=p=>wkid()?p===wme():(p==='maliq'||p==='musa'||p===wme());
function aToggle(p,y,m,day,i){const id=wAId(p,y,m),doc=wdoc(id,{d:{},q:{}});doc.d=doc.d||{};doc.q=doc.q||{};let s=String(doc.d[day]||'');const on=s.includes(i);
  if(i===3){const t=on?(+doc.q[day]||0):-1;
    if(!on){s+='3';doc.q[day]=0}else if(t<2){doc.q[day]=t+1;if(t+1===2&&wOwe(p)>0){wOweAdd(p,-1);doc.q[day]=2;doc.qd=doc.qd||{};doc.qd[day]=1}}
    else{s=s.replace('3','');delete doc.q[day];if(doc.qd&&doc.qd[day]){delete doc.qd[day];wOweAdd(p,1)}}}
  else s=on?s.replace(String(i),''):s+i;
  if(s)doc.d[day]=s;else delete doc.d[day];wsave(id)}
const wWeek=()=>{const t=new Date();t.setHours(0,0,0,0);const o=[];for(let i=0;i<7;i++){const d=new Date(t);d.setDate(t.getDate()-t.getDay()+i);o.push(d)}return o};
const wCount=(p,dates)=>dates.reduce((n,d)=>n+aStr(p,d.getFullYear(),d.getMonth(),d.getDate()).length,0);
function wStreak(p){let n=0;const d=new Date();d.setHours(0,0,0,0);for(let i=0;i<60;i++){if(aStr(p,d.getFullYear(),d.getMonth(),d.getDate()).length)n++;else if(i>0)break;d.setDate(d.getDate()-1)}return n}

/* ---------- Wellness ---------- */
const wNav=t=>`<div class="head"><h2>${t||''}${MFULL[W.m]} ${W.y}</h2><div style="display:flex;gap:8px"><button class="round" data-wnav="-1" aria-label="Bulan sebelum">‹</button><button class="round" data-wnav="1" aria-label="Bulan depan">›</button></div></div>`;
const wHead=()=>DAYS.map(d=>`<div class="wd">${d.slice(0,3)}</div>`).join('');
const wBeads=(p,s,tag)=>[0,1,2,3].map(i=>`<${tag} class="bead" style="${s.includes(i)?'background:'+WCOL[p][3]:''}"></${tag}>`).join('');
/* 29 Nov 2026 (Mira): tab Wellness = DASHBOARD MINGGU. Atas: Hero Points Maliq (hpWellCard, hero.js). Kemudian 4 orang dalam bingkai kaca
   bulat + cincin progress minggu ni (tick / 28), streak, juara; grid minggu ni (orang × hari) yang boleh terus ditick (pilih kotak, tick
   di panel bawah, kebenaran ikut wCan); kalendar bulan dalam dropdown (W.open.wcal); period tracker di bawah (bukan tablet anak). */
function wRing(p,n,sz){const r=sz/2-4,c=2*Math.PI*r,f=Math.min(1,n/28),ph=FM(p).photo;
  return`<span class="wring" style="width:${sz}px;height:${sz}px"><svg viewBox="0 0 ${sz} ${sz}" aria-hidden="true"><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="5"/>${f?`<circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="${WCOL[p][3]}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(c*f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${sz/2} ${sz/2})"/>`:''}</svg><span class="wph">${ph?`<img src="${esc(bUrl(ph))}" alt="">`:wmasc(p)}</span></span>`}
function wDash(){const wk=wWeek(),tm=new Date();tm.setHours(0,0,0,0);const cnt=WPID.map(p=>[p,wCount(p,wk)]),best=cnt.slice().sort((a,b)=>b[1]-a[1])[0];
  const mine=WPID.includes(wme())?wme():'mira';if(!W.wsel||!wk.some(d=>iso(d)===W.wsel.d))W.wsel={p:mine,d:iso(tm)};
  const sp=W.wsel.p,sd=new Date(W.wsel.d+'T00:00');
  const ppl=`<div class="wdppl">${cnt.map(([p,n])=>{const st=wStreak(p),cr=best[1]>0&&best[0]===p;return`<button class="wdp ${sp===p?'on':''}" data-wdsel="${p}" aria-label="${esc(pname(p))}: ${n} tick minggu ni">${cr?'<span class="wdcr" aria-hidden="true">👑</span>':''}${wRing(p,n,64)}<b>${esc(pname(p))}</b><small>${n}/28${st>1?' · 🔥'+st:''}</small>${wOwe(p)?`<span class="wdq">ganti ${wOwe(p)}</span>`:''}</button>`}).join('')}</div>`;
  const champ=best[1]?`<p class="wdch">🏆 Juara minggu ni: <b>${esc(pname(best[0]))}</b> · ${best[1]} tick${wStreak(best[0])>1?' · streak '+wStreak(best[0])+' hari':''}</p>`:`<p class="wdch">Belum ada tick minggu ni. Jom mula hari ni!</p>`;
  const grid=`<div class="wdg" role="grid"><span></span>${wk.map(d=>`<span class="wdh ${iso(d)===iso(tm)?'td':''}">${DAYS[d.getDay()].slice(0,3)}<b>${d.getDate()}</b></span>`).join('')}`+
    WPID.map(p=>`<span class="wdn" style="--pc:${WCOL[p][3]}">${esc(pname(p))}</span>`+wk.map(d=>{const k=iso(d),fut=d>tm,s=aStr(p,d.getFullYear(),d.getMonth(),d.getDate()),on=sp===p&&W.wsel.d===k;
      return`<button class="wdc ${on?'on':''} ${s.length===4?'all':''} ${k===iso(tm)?'td':''}" ${fut?'disabled':''} data-wdcell="${p}|${k}" aria-label="${esc(pname(p))} ${d.getDate()} ${MN[d.getMonth()]}: ${s.length} tick">${s.length===4?'⭐':`<span class="wdb">${[0,1,2,3].map(i=>`<i style="${s.includes(i)?'background:'+WCOL[p][3]:''}"></i>`).join('')}</span>`}</button>`}).join('')).join('')+`</div>`;
  const can=wCan(sp),s=aStr(sp,sd.getFullYear(),sd.getMonth(),sd.getDate()),q=(aGet(sp,sd.getFullYear(),sd.getMonth()).q||{})[sd.getDate()];
  const pan=`<div class="wdt glassf"><p class="wdtt"><span class="wdtd" style="background:${WCOL[sp][3]}"></span><b>${esc(pname(sp))}</b> · ${dLab(W.wsel.d)}${s.length===4?' · semua siap ⭐':''}</p><div class="kwbtns">${WA.map((a,i)=>{const on=s.includes(i);return`<button class="kwb ${on?'on':''}" ${can?'':'disabled'} aria-pressed="${on}" data-wt="${sp}|${sd.getFullYear()}|${sd.getMonth()}|${sd.getDate()}|${i}" style="${on?'background:'+WCOL[sp][2]:''}">${i===3&&on?WPI[q||0]:WAI[i]}<span>${a}${i===3&&on?' · '+WPT[q||0]:''}</span>${on?'<em>✓</em>':''}</button>`}).join('')}</div>`+
    `<p class="note ctr">${can?'Tekan kotak dalam grid untuk tukar orang atau hari. Puasa: tekan lagi untuk tukar jenis.':'Hanya '+esc(pname(sp))+' boleh tick untuk diri sendiri.'}</p></div>`;
  return`<div class="card wdash" data-ck="wdash"><div class="head"><h2>Minggu ni</h2><span class="tot">${dm(wk[0])} – ${dm(wk[6])}</span></div>${ppl}${champ}${grid}${pan}</div>`}
function wMonth(){const open=!!W.open.wcal;
  if(!open)return`<div class="card wmon" data-ck="wmon"><div class="head"><h2>Kalendar bulan</h2><button class="sedit dd" data-wopen="wcal" aria-expanded="false">Buka ▾</button></div></div>`;
  const y=W.y,m=W.m,first=new Date(y,m,1).getDay(),dim=new Date(y,m+1,0).getDate(),tm=new Date();if(W.sel>dim)W.sel=dim;
  let cells='<div></div>'.repeat(first);
  for(let d=1;d<=dim;d++){const td=y===tm.getFullYear()&&m===tm.getMonth()&&d===tm.getDate();
    cells+=`<button class="wbox ${td?'today':''} ${d===W.sel?'sel':''}" data-wday="${d}" aria-label="${d} ${MFULL[m]}">${WPID.map(p=>wBeads(p,aStr(p,y,m,d),'span')).join('')}<span class="wn">${d}</span></button>`}
  return`<div class="card wmon" data-ck="wmon"><div class="head"><h2>Kalendar bulan</h2><button class="sedit dd on" data-wopen="wcal" aria-expanded="true">Tutup ▴</button></div>
   <div class="wmnav"><button class="round" data-wnav="-1" aria-label="Bulan sebelum">‹</button><b>${MFULL[m]} ${y}</b><button class="round" data-wnav="1" aria-label="Bulan depan">›</button></div>
   <div class="wcal7">${wHead()}</div><div class="wcal7">${cells}</div>
   <div class="wleg">${WPID.map(p=>`<span><i style="background:${WCOL[p][3]}"></i>${esc(pname(p))}</span>`).join('')}<span>baris = orang · lajur:</span>${WA.map((a,i)=>`<span>${WAI[i]}${a}</span>`).join('')}</div>
   <div class="wdet"><b>${W.sel} ${MFULL[m]}</b>${WPID.map(p=>{const s=aStr(p,y,m,W.sel),q=(aGet(p,y,m).q||{})[W.sel];return`<div class="who3"><span class="wmini">${wBeads(p,s,'i')}</span><b>${esc(pname(p))}</b><span>${s?[...s].sort().map(c=>+c===3?'Puasa '+(WPT[q||0]||'').toLowerCase():WA[+c]).join(', '):'Belum ada'}</span></div>`}).join('')}</div></div>`}
/* 12 Dis 2026 (Mira): Cuti Sekolah 2027 Kumpulan B. Kad bawah Kalendar bulan (rupa ikut poster rasmi) + tanda dalam kalendar bulan (cuti sekolah biru, cuti umum merah). */
const CS27=[
 ['JANUARI','#D8343C',['1-3 : CUTI SEKOLAH AKHIR 2026','22-24 : CUTI THAIPUSAM (22hb)*']],
 ['FEBRUARI','#F26B21',['5-14 : CUTI TAHUN BAHARU CINA (10 HARI)','6-7 : CUTI TAHUN BAHARU CINA','*8 : 1 RAMADAN = PUASA','24 : CUTI NUZUL AL-QURAN']],
 ['MAC','#F5A623',['6-14 : CUTI SEKOLAH PENGGAL 1 (9 HARI)','*10 : HARI RAYA PUASA']],
 ['APRIL','#8CC63F',['TIADA CUTI']],
 ['MEI','#2E9E6B',['1 : CUTI HARI PEKERJA','15/5 - 7/6 : CUTI TENGAH TAHUN (24 hari)','*17 : CUTI RAYA HAJI','20 : CUTI WESAK']],
 ['JUN','#2BA8B8',['15/5 - 7/6 : CUTI SEKOLAH TENGAH TAHUN (24 hari)','6 : CUTI AWAL MUHARAM','7 : CUTI HARI AGONG']],
 ['JULAI','#3B9BE0',['TIADA CUTI']],
 ['OGOS','#2F6FD0',['14-16 : CUTI MAULIDUR RASUL (15hb)','28/8 - 5/9 : CUTI PENGGAL 2 (9 HARI)','31 : CUTI MERDEKA']],
 ['SEPTEMBER','#6C3FA8',['28/8 - 5/9 : CUTI SEKOLAH PENGGAL 2 (9 HARI)','16 : CUTI HARI MALAYSIA']],
 ['OKTOBER','#D6336C',['27-31 : CUTI SEKOLAH DEEPAVALI (5 HARI)*','28-31 : CUTI SEKOLAH DEEPAVALI (Sarawak)','28 : CUTI DEEPAVALI']],
 ['NOVEMBER','#8E3FC0',['TIADA CUTI']],
 ['DISEMBER','#3E4CC4',['4-31 : CUTI SEKOLAH AKHIR TAHUN','25 : CUTI KRISMAS']]];
const CS_SCH=[['2027-01-01','2027-01-03','Cuti sekolah akhir 2026'],['2027-02-05','2027-02-14','Cuti Tahun Baharu Cina'],['2027-03-06','2027-03-14','Cuti Penggal 1'],['2027-05-15','2027-06-07','Cuti Tengah Tahun'],['2027-08-28','2027-09-05','Cuti Penggal 2'],['2027-10-27','2027-10-31','Cuti Deepavali'],['2027-12-04','2027-12-31','Cuti akhir tahun']];
const CS_PUB={'2027-01-22':'Thaipusam','2027-02-06':'Tahun Baharu Cina','2027-02-07':'Tahun Baharu Cina','2027-02-24':'Nuzul Al-Quran','2027-03-10':'Hari Raya Puasa','2027-05-01':'Hari Pekerja','2027-05-17':'Hari Raya Haji','2027-05-20':'Hari Wesak','2027-06-06':'Awal Muharam','2027-06-07':'Hari Agong','2027-08-14':'Maulidur Rasul','2027-08-15':'Maulidur Rasul','2027-08-16':'Maulidur Rasul','2027-08-31':'Hari Merdeka','2027-09-16':'Hari Malaysia','2027-10-28':'Deepavali','2027-12-25':'Krismas'};
function csDay(y,m,d){if(y!==2027)return{};const k=y+'-'+pad(m+1)+'-'+pad(d),r=CS_SCH.find(x=>k>=x[0]&&k<=x[1]);return{s:r?r[2]:'',h:CS_PUB[k]||'',n:k==='2027-02-08'?'1 Ramadan (mula puasa)':''}}   /* n = catatan, bukan cuti umum (tiada titik merah) */
function wCuti(){return`<div class="card cscard" data-ck="wcuti"><div class="head"><h2>Cuti sekolah 2027</h2><span class="tot">Kumpulan B</span></div>`+
  CS27.map(([n,c,L])=>`<div class="row csrow"><span class="csdot" style="background:${c}"></span><span class="nm">${n[0]+n.slice(1).toLowerCase()}<small>${L.map(x=>esc(x.replace(/^\*/,'').replace(/ : /,' · ').replace(/\*$/,''))).join('<br>')}</small></span></div>`).join('')+`<p class="note">Biru dalam kalendar = cuti sekolah · titik merah = cuti umum</p></div>`}
function vWell(){if(!S.ready)return wait();return(window.hpWellCard&&wkid()?hpWellCard():'')+   /* 30 Nov 2026: kad Hero Points ibu bapa dipindah ke tab Kids */wDash()+wMonth()+(wkid()?'':vPeriod())}
/* Wellness tab sendiri: semua orang guna kad butang besar (29 Nov 2026, dulu bulat kecil untuk dewasa) */
function wellWeek(id){if(!S.ready||!WCOL[id])return'';return kWellBig(id)}

/* ---------- Period tracker + Mood Meter ---------- */
const WPH={
 haid:{n:'Fasa Kucing Manja',w:'Bonda perlukan rehat, coklat dan urut',s:['Senggugut','Penat','Nak manja','Sakit pinggang'],h:'#D9C9F4'},
 ceria:{n:'Fasa Matahari',w:'Bonda ceria, masa sesuai ajak keluar',s:['Tenaga tinggi','Mood baik','Rajin'],h:'#F7C6D0'},
 subur:{n:'Fasa Bunga',w:'Bonda berseri-seri hari ini',s:['Berseri','Yakin','Mesra'],h:'#F7C6D0'},
 lapar:{n:'Fasa Lapar',w:'Selera Bonda tinggi, sediakan makanan',s:['Selera tinggi','Nak manis','Cepat penat'],h:'#F7E8AE'},
 singa:{n:'Fasa Singa',w:'Hati-hati, Bonda dalam fasa Singa',s:['Mood swing','Bloated','Sensitif','Jerawat','Mengidam'],h:'#F5C196'}};
const perDoc=()=>WL().period||{days:[],love:[]};
const wms=s=>new Date(s+'T00:00').getTime();
function perModel(){const P=perDoc(),set=new Set(P.days||[]);if(!set.size)return null;const ds=[...set].sort(),starts=ds.filter(s=>{const d=new Date(s+'T00:00');d.setDate(d.getDate()-1);return!set.has(iso(d))}).map(wms);
  let len=28;if(starts.length>1){const g=[];for(let i=1;i<starts.length;i++){const x=Math.round((starts[i]-starts[i-1])/864e5);if(x>=20&&x<=45)g.push(x)}if(g.length)len=Math.round(g.reduce((a,b)=>a+b,0)/g.length)}
  return{set,starts,len}}
function phaseOf(s,M){M=M||perModel();if(!M)return null;const t=wms(s);let base=M.starts[0];for(const x of M.starts)if(x<=t)base=x;
  const diff=Math.round((t-base)/864e5),len=M.len,cd=((diff%len)+len)%len+1,ov=len-14,real=M.set.has(s);
  const k=real||cd<=5?'haid':cd>=ov-5&&cd<=ov+1?'subur':cd>len-6?'singa':cd>ov+1?'lapar':'ceria';
  return{k,cd,ov:!real&&cd===ov,real,next:new Date(base+(Math.floor(diff/len)+1)*len*864e5)}}
function wgirl(m){const p=WPH[m];let o=`<svg class="girl" viewBox="0 0 100 100" role="img" aria-label="${p.n}">`;
  if(m==='singa')for(let i=0;i<12;i++){const a=i/12*Math.PI*2;o+=`<circle cx="${(50+37*Math.cos(a)).toFixed(1)}" cy="${(50+37*Math.sin(a)).toFixed(1)}" r="11" fill="#F0AF7A" ${WSK}/>`}
  o+=`<path d="M50 14c-21 0-33 15-33 35 0 13 4 21 2 32 10 6 52 6 62 0-2-11 2-19 2-32 0-20-12-35-33-35z" fill="${p.h}" ${WSK}/><ellipse cx="50" cy="48" rx="19" ry="20" fill="#FCE9DA" ${WSK}/><circle cx="37" cy="54" r="4" fill="#F7B8C0"/><circle cx="63" cy="54" r="4" fill="#F7B8C0"/>`;
  const dots='<circle cx="42" cy="46" r="2.4" fill="#2E2723"/><circle cx="58" cy="46" r="2.4" fill="#2E2723"/>';
  if(m==='singa')o+=`<path d="M35 38l10 4M65 38l-10 4M43 58l3.5-3 3.500 3 3.500-3 3.500 3M30 50h-9M30 54l-8 3M70 50h9M70 54l8 3" fill="none" ${WSK}/>${dots}<path d="M80 18l5-6M84 22l7-2M78 14l1-7" fill="none" stroke="#C2534F" stroke-width="2.4" stroke-linecap="round"/>`;
  if(m==='haid')o+=`<path d="M38 45q4 3 8 0M54 45q4 3 8 0M45 58q5-3 10 0" fill="none" ${WSK}/><path d="M66 50c-2 3-3 5 0 6 3-1 2-3 0-6z" fill="#A2C3F2" ${WSK}/>`;
  if(m==='ceria')o+=`${dots}<path d="M42 54q8 8 16 0" fill="none" ${WSK}/><path d="M84 16v8M80 20h8M14 26v6M11 29h6" fill="none" stroke="#D1A23A" stroke-width="2.2" stroke-linecap="round"/>`;
  if(m==='subur')o+=`<path d="M42 49c-5-3-6-7-3-8 2 0 3 1 3 2 0-1 1-2 3-2 3 1 2 5-3 8zM58 49c-5-3-6-7-3-8 2 0 3 1 3 2 0-1 1-2 3-2 3 1 2 5-3 8z" fill="#E58A99" stroke="#2E2723" stroke-width="1.2"/><path d="M43 56q7 7 14 0" fill="none" ${WSK}/>`;
  if(m==='lapar')o+=`${dots}<ellipse cx="50" cy="58" rx="5" ry="4" fill="#C2534F" ${WSK}/><circle cx="82" cy="78" r="10" fill="#F5C196" ${WSK}/><circle cx="82" cy="78" r="3.5" fill="#F7F3EF" ${WSK}/>`;
  return o+'</svg>'}
function moodSync(){if(wme()!=='mira'||wkid())return;const M=perModel(),cur=WL().mood||{};if(!M||cur.at===TODAY&&cur.n===M.set.size)return;const days={},d=new Date();d.setHours(0,0,0,0);for(let i=0;i<40;i++){const s=iso(d),f=phaseOf(s,M);if(f)days[s]=f.k;d.setDate(d.getDate()+1)}WL().mood={at:TODAY,n:M.set.size,days};wsave('mood')}
function moodBox(){if(!S.ready)return'';let t;if(wkid()){const k=((WL().mood||{}).days||{})[TODAY];t=k&&WPH[k]?{k}:null}else{t=phaseOf(TODAY);moodSync()}if(!t)return'';
  return`<button class="mood" data-main="well">${wgirl(t.k)}<span><span class="lab">Mood meter Bonda</span><b class="cute">${WPH[t.k].w}</b></span>${t.k==='haid'?`<span class="db">${wstk('drop')}Datang Bulan</span>`:''}</button>`}
/* 29 Nov 2026: kotak mood kecil terapung di atas bingkai gambar Mira (Home), tak tutup muka */
function moodChip(){if(!S.ready)return'';let t;if(wkid()){const k=((WL().mood||{}).days||{})[TODAY];t=k&&WPH[k]?{k}:null}else{t=phaseOf(TODAY);moodSync()}if(!t)return'';
  const P=WPH[t.k];return`<button class="moodc" data-main="well" aria-label="Mood meter Bonda: ${esc(P.n)}. ${esc(P.w)}">${wgirl(t.k)}<span><small>Mood Bonda</small><b class="cute">${esc(P.n.replace(/^Fasa /,''))}</b></span>${t.k==='haid'?`<span class="mdrop" title="Datang Bulan">${wstk('drop')}</span>`:''}</button>`}
function vPeriod(){const y=W.y,m=W.m,first=new Date(y,m,1).getDay(),dim=new Date(y,m+1,0).getDate(),M=perModel(),P=perDoc(),love=new Set(P.love||[]),can=wme()==='mira',rows=Math.ceil((first+dim)/7);
  let cells='<div></div>'.repeat(first),babies='';
  for(let d=1;d<=dim;d++){const s=wiso(y,m,d),f=phaseOf(s,M);let c='';
    if(f){c=f.k==='haid'?(f.real?'haid':'ramal'):f.k==='subur'?(f.ov?'ov':'subur'):f.k==='ceria'?'':f.k;
      if(f.ov){const i=first+d-1,col=i%7,row=Math.floor(i/7),two=col>0&&d>1;babies+=`<div class="baby" style="left:${((two?col:col+.5)/7*100).toFixed(2)}%;top:${((row+.5)/rows*100).toFixed(2)}%">${WBABY}<b>HATI-HATI!</b></div>`}}
    cells+=`<button class="pc ${c} ${s===TODAY?'today':''}" data-pday="${s}" ${can?'':'disabled'} aria-label="${d} ${MFULL[m]}${f?' '+WPH[f.k].n:''}${love.has(s)?' bersama':''}">${d}${f&&f.ov?'<span class="mk">✿</span>':''}${love.has(s)?`<span class="hrt">${wstk('heart')}</span>`:''}</button>`}
  const t=phaseOf(TODAY,M);
  return`<div class="card per"><span class="stk s1">${wstk('star')}</span><span class="stk s2">${wstk('flower')}</span>
   ${wNav('Period tracker Bonda · ')}
   <div class="pnow">${t?`${wgirl(t.k)}<div><h3 class="cute">${WPH[t.k].n}</h3><span class="note">Hari ke-${t.cd} kitaran · haid seterusnya dijangka ${t.next.getDate()} ${MN[t.next.getMonth()]}</span><div class="sym">${WPH[t.k].s.map(x=>`<span>${x}</span>`).join('')}</div><span class="note">Peluang hamil hari ini: <b class="${t.k==='subur'?'hi':'lo'}">${t.k==='subur'?'tinggi':'rendah'}</b></span></div>`:`<span></span><span class="note">${can?'Tanda hari haid dalam kalendar untuk mula ramalan.':'Bonda belum isi tarikh haid.'}</span>`}</div>
   ${can?`<div class="head" style="margin:0"><span class="note">Tekan tarikh untuk tanda:</span><span style="display:flex;gap:6px"><button class="pill" data-pmode="haid" aria-pressed="${W.pmode==='haid'}">Haid</button><button class="pill" data-pmode="love" aria-pressed="${W.pmode==='love'}">♥ Bersama</button></span></div>`:''}
   <div class="wcal7">${wHead()}</div><div class="wcal7 pcal">${cells}${babies}</div>
   <div class="wleg">${[['#F7B8C0','Haid'],['#FBE1E5','Ramalan haid'],['#CFE8D8','Subur (peluang tinggi)'],['#A9D8BC','✿ Ovulasi'],['#FBF2CC','Selera tinggi'],['#FCE3CF','Singa (PMS)']].map(x=>`<span><i style="background:${x[0]}"></i>${x[1]}</span>`).join('')}<span>♥ Tarikh bersama</span></div>
   <p class="note">Ramalan ialah anggaran dari tarikh yang diisi${M?' (kitaran '+M.len+' hari)':''}. Makin banyak bulan diisi, makin tepat. Jangan guna sebagai kaedah perancang keluarga.</p></div>`}

/* ---------- Menu + tracker makan ---------- */
const WMCAT=['Ayam','Daging','Ikan & seafood','Sayur','Kuih & manis','Anak-anak','Makan luar','Lain-lain'];
const WMK=[['bonda','Bonda masak','pot','#FBDDE3'],['apak','Apak masak','chef','#D6E6FB'],['left','Leftover','box','#FBF2CC'],['deliv','Delivery','bag','#FCE3CF'],['luar','Makan luar','shop','#DDEFE5']];
const menuDoc=()=>WL().menu||{plan:{},items:[]};
const wfl=(l,h)=>`<label class="fl full">${l}${h}</label>`;
const wAct=k=>`<div class="acts"><button class="btn ghost" data-wcancel="1">Batal</button><button class="btn" data-wsave="${k}">Simpan</button></div>`;
const wIn=(id,ph,v)=>`<input class="txt" id="${id}" placeholder="${ph||''}" maxlength="120" autocomplete="off" value="${esc(v||'')}">`;
const wSel=(id,opts,v)=>`<select class="txt" id="${id}">${opts.map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}</select>`;
const wChips=(k,list)=>`<div class="chips">${['Semua',...list].map(c=>`<button class="pill" data-wcat="${k}|${c==='Semua'?'':c}" aria-pressed="${(W.cat[k]||'')===(c==='Semua'?'':c)}">${c}</button>`).join('')}</div>`;
function menuOf(d){const D=menuDoc(),p=(D.plan||{})[d];if(p&&p.n)return p;const w=D.week;if(w&&w.names){const i=Math.round((wms(d)-wms(w.start))/864e5);if(i>=0&&i<7&&w.names[i])return{n:w.names[i],cook:''}}return null}
const cookLab=c=>/^(Bonda|Apak)$/.test(c||'')?c+' masak':(c||'');
/* 29 Nov 2026 (v2): Menu hari ini = carousel. Atas tengah: pilihan yang dimasak (plan hari ini), atau undi paling ramai.
   Bawah: sampai 6 pilihan dalam bingkai kaca (resepi lengkap dulu, kemudian Order makanan + Makan luar), seret ke tepi.
   Siapa tekan, nama dia keluar di bawah bingkai. Undi dalam well/p-<orang>.mv = {d, k} (tak bertembung; tablet anak tulis doc sendiri).
   Phone ibu bapa salin pilihan ke well/p-menu = {d, o:[{k,n,img,f,sub}], t:{n,cook}} supaya tablet anak (tak boleh baca well/menu) nampak dan boleh undi. */
const MVX=[{k:'deliv',n:'Order makanan',cook:'Delivery',f:'deliv',sub:'Grab / Foodpanda',d:'Pesan makanan dari Grab atau Foodpanda'},{k:'luar',n:'Makan luar',cook:'Makan luar',f:'kedai',sub:'Cari kedai',d:'Keluar makan sekeluarga'}];
function mVotes(){const o={};PPL.forEach(([id])=>{const v=(WL()['p-'+id]||{}).mv;if(v&&v.d===TODAY&&v.k)(o[v.k]=o[v.k]||[]).push(id)});return o}
function mPicks(){const D=menuDoc(),yd=new Date();yd.setDate(yd.getDate()-1);const last=((D.plan||{})[iso(yd)]||{}).n,seed=Math.floor(wms(TODAY)/864e5);
  const ok=(D.items||[]).filter(x=>x.cat!=='Makan luar'&&(x.ing||[]).length&&!x.st&&x.n!==last);
  const fav=ok.filter(x=>x.fav),rest=ok.filter(x=>!x.fav),rot=a=>a.length?a.slice(seed%a.length).concat(a.slice(0,seed%a.length)):a;   // tukar susunan setiap hari
  return rot(fav).concat(rot(rest)).slice(0,4)}
const mPhoto=u=>/^(https:\/\/|blob\/)/i.test(String(u||''))?String(u):'';
function mOpts(){if(wkid()){const P=WL()['p-menu']||{};return P.d===TODAY?(P.o||[]):[]}
  return mPicks().map(x=>({k:'r:'+rkey(x),n:x.n,img:mPhoto(x.img),f:x.n+' '+(x.cat||''),sub:x.fav?'♥ favourite':(x.ing||[]).length+' bahan',d:x.desc||'',j:x.jenis||'',v:x.link||''})).concat(MVX.map(m=>({k:m.k,n:m.n,img:'',f:m.f,sub:m.sub,d:m.d,j:'',v:''})))}
function mOpt(k){if(k.startsWith('r:')){const x=(menuDoc().items||[]).find(z=>'r:'+rkey(z)===k);return x?{n:x.n,x}:null}const m=MVX.find(z=>z.k===k);return m?{n:m.n,m}:null}
const mThumb=(o,sz)=>o&&o.img?rimg(o.img,'mimg'):`<span class="mdood">${wfood(o?o.f||o.n:'',sz)}</span>`;
const mNames=w=>w.map(id=>`<span class="who2 ${PC[id]||''}">${esc(pname(id))}</span>`).join('');
/* 29 Nov 2026: tetapkan menu (tekan "Jadi menu" atau undi tutup pukul 5 petang). Tanda tracker makan, dan bahan resepi
   yang tiada di rumah (bukan pantry, bukan bahan asas dapur) masuk Checklist sebagai "Beli: ...". */
const MCLOSE=17,WSTAPLE=/^(air|ais|garam|gula|minyak|serbuk|kicap|sos|cuka|tepung|perasa|ajinomoto|rempah|lada hitam|lada sulah|stok|kiub|majerin|mentega|bawang (besar|putih|merah|kecil|holland|kuning)|halia|beras|nasi|madu|mirin|sake|arak|bijan|lada putih)/i;   // 15 Dis: bahan asas dapur tak masuk senarai beli
const ingQ=q=>String(q||'').replace(/^[\s'"`\-–]+|[\s'"`\-–]+$/g,'');   // sukatan kosong kadang datang sebagai '' atau -
function mGroc(x){const pan=menuDoc().pantry||[],C=S.lists.checklist=S.lists.checklist||{title:'Checklist',items:[]};C.items=C.items||[];let n=0;
  const n0=C.items.length;C.items=C.items.filter(z=>!(z.am===TODAY&&!z.done));const gone=C.items.length!==n0;   // tukar menu hari sama: buang barang auto menu tadi yang belum ditick
  (x.ing||[]).forEach(g=>{const nm=String(g.n||'').trim(),k=ingKey(nm);if(!k||pan.includes(k)||WSTAPLE.test(nm))return;
    if(C.items.some(z=>!z.done&&/^Beli: /.test(z.n)&&ingKey(z.n.slice(6).replace(/\s*\(.*$/,''))===k))return;
    const q=ingQ(g.q);C.items.push({n:'Beli: '+nm.replace(/^./,c=>c.toUpperCase())+(q?' ('+q+')':''),done:false,for:'',am:TODAY});n++});
  if(n||gone)save('lists','checklist');return n}
/* k = kunci pilihan carousel, atau satu resepi terus (butang "Jadi menu" dalam Buku resepi / Fridge): tracker makan + Checklist sama */
function mSet(k,auto){const o=k&&typeof k==='object'?{n:k.n,x:k}:mOpt(k);if(!o)return'';const me=(window.HS&&HS.who&&HS.who())||'',D=wdoc('menu',{plan:{},items:[]});D.plan=D.plan||{};
  const cook=o.x?(auto||o.x.cat==='Makan luar'?'':me==='Syafiq'?'Apak':'Bonda'):o.m.cook;D.plan[TODAY]=Object.assign({n:o.x?o.x.n:o.m.n,cook},auto?{auto:1}:{});wsave('menu');
  const tk=o.x?(cook?cook.toLowerCase():''):o.m.k;if(tk){const t0=new Date(),mid='meal-'+t0.getFullYear()+'-'+pad(t0.getMonth()+1),M=wdoc(mid,{d:{}});M.d=M.d||{};M.d[t0.getDate()]=tk;wsave(mid)}   // tracker makan
  const g=mGroc(o.x||{ing:[]});
  return(auto?'Undi tutup pukul 5. Menu hari ni: ':'Menu hari ini: ')+o.n+(tk?' · tracker ditanda':'')+(g?' · '+g+' bahan masuk Checklist':'')}
function mAutoClose(opts,V,t){if(wkid()||(t&&t.n)||new Date().getHours()<MCLOSE||W.mauto===TODAY)return;
  const top=Object.entries(V).filter(([k])=>opts.some(o=>o.k===k)).sort((a,b)=>b[1].length-a[1].length||opts.findIndex(o=>o.k===a[0])-opts.findIndex(o=>o.k===b[0]))[0];   // seri: ikut susunan carousel (sama di semua phone)
  if(!top)return;W.mauto=TODAY;setTimeout(()=>{if(menuOf(TODAY))return;const m=mSet(top[0],true);if(m){toast(m);render()}},0)}
function menuSync(o,t){if(wkid()||!S.ready)return;const cur=WL()['p-menu']||{},nx={d:TODAY,o,t:t&&t.n?{n:t.n,cook:t.cook||''}:null};
  if(JSON.stringify([cur.d,cur.o,cur.t||null])===JSON.stringify([nx.d,nx.o,nx.t]))return;const P=wdoc('p-menu',{});Object.assign(P,nx);wsave('p-menu')}
/* 29 Nov 2026: tekan gambar menu = maklumat resepi (W.minfo: penerangan + jenis masakan dari Mac mini, butang video, undi).
   Lepas pukul 8 malam (MRATE) semua orang boleh rate menu hari tu: well/p-<orang>.rt[tarikh] = {n, s 1-5, c komen}. Carta ikut purata. */
const MRATE=20;
function mInfo(o,V,me,kid){if(!o)return'';const w=V[o.k]||[],mine=w.includes(me),isR=o.k.startsWith('r:');
  return`<div class="minfo glassf"><button class="mix" data-minfo="" aria-label="Tutup">×</button><div class="mih"><span class="mith">${mThumb(o,60)}</span><div><b class="cute">${esc(o.n)}</b>${o.j?`<span class="mij">${esc(o.j)}</span>`:''}<p>${o.d?esc(o.d)+(isR?' '+wtok('lo'):''):isR?'Mac mini sedang tulis penerangan resepi ni.':''}</p></div></div>`+
   `<div class="miact">${o.v?`<a class="btn" href="${esc(o.v)}" target="_blank" rel="noopener">▶ Tengok video masakan</a>`:''}<button class="btn ${mine||o.v?'ghost':''}" data-mvote="${esc(o.k)}">${mine?'Tarik undi':'♥ Undi ni'}</button>${kid?'':`<button class="btn ghost" data-mset="${esc(o.k)}">Jadi menu</button>`}</div>${w.length?`<span class="mvn">${mNames(w)}</span>`:''}</div>`}
function mRates(){const o=[];PPL.forEach(([id])=>{const rt=(WL()['p-'+id]||{}).rt||{};Object.entries(rt).forEach(([d,r])=>{if(r&&r.n&&r.s)o.push({id,d,n:r.n,s:+r.s,c:r.c||''})})});return o}
const mStars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
const mToday=()=>{if(wkid()){const PM=WL()['p-menu']||{};return PM.d===TODAY?PM.t:null}return menuOf(TODAY)};
function mRateBox(t){if(!t||!t.n||new Date().getHours()<MRATE)return'';const me=wme(),mine=((WL()['p-'+me]||{}).rt||{})[TODAY],today=mRates().filter(r=>r.d===TODAY&&r.n===t.n);
  if(W.mrate){const s=W.mst||(mine&&mine.s)||0,c=W.mrc!=null?W.mrc:((mine&&mine.c)||'');
    return`<div class="mrate glassf"><span class="mlab">Rate ${esc(t.n)}</span><div class="mstars">${[1,2,3,4,5].map(i=>`<button class="mst ${i<=s?'on':''}" data-mstar="${i}" aria-label="${i} bintang">★</button>`).join('')}</div><textarea class="txt" id="mr-c" rows="2" maxlength="200" placeholder="Komen (pilihan): sedap, masin sikit, nak lagi...">${esc(c)}</textarea><div class="acts"><button class="btn ghost" data-mrate="0">Batal</button><button class="btn" data-mrsave="1">Simpan</button></div></div>`}
  return`<div class="mrlist">${today.map(r=>`<div class="mrr"><span class="who2 ${PC[r.id]||''}">${esc(pname(r.id))}</span><span class="mrs">${mStars(r.s)}</span>${r.c?`<small>${esc(r.c)}</small>`:''}</div>`).join('')}<button class="btn ${mine?'ghost':''}" data-mrate="1">${mine?'Ubah rating aku':'⭐ Rate menu malam ni'}</button></div>`}
function mChart(){const by={};mRates().forEach(r=>{const k=r.n.trim().toLowerCase(),e=by[k]=by[k]||{n:r.n,t:0,c:0,last:null};e.t+=r.s;e.c++;if(r.c&&(!e.last||r.d>=e.last.d))e.last=r});
  const L=Object.values(by).map(e=>Object.assign(e,{a:e.t/e.c})).sort((a,b)=>b.a-a.a||b.c-a.c).slice(0,8);
  return`<div class="card per mchart" data-ck="mchart"><span class="stk s1">${wstk('star')}</span><div class="head"><h2>Carta menu keluarga</h2>${L.length?'<span class="tot">ikut rating</span>':''}</div>`+
   (L.length?L.map((e,i)=>`<div class="mrk"><span class="mrkp">${i<3?['🥇','🥈','🥉'][i]:i+1}</span><span class="mrkn">${esc(e.n)}${e.last?`<small>“${esc(e.last.c)}” · ${esc(pname(e.last.id))}</small>`:''}</span><span class="mrkb"><i style="width:${(e.a/5*100).toFixed(0)}%"></i></span><b>${e.a.toFixed(1)}★</b><small class="mrkc">${e.c}×</small></div>`).join('')
    :`<p class="note">Lepas pukul 8 malam, semua orang boleh rate menu hari tu dalam kad Menu hari ini di Home. Menu paling tinggi rating keluar di sini.</p>`)+`</div>`}
function menuHomeCard(){if(!S.ready)return'';const kid=wkid(),PM=WL()['p-menu']||{},t=kid?(PM.d===TODAY?PM.t:null):menuOf(TODAY),opts=mOpts(),V=mVotes(),me=wme();
  if(!kid){menuSync(opts,t);mAutoClose(opts,V,t)}
  const top=Object.entries(V).filter(([k])=>opts.some(o=>o.k===k)).sort((a,b)=>b[1].length-a[1].length||b[1].includes(me)-a[1].includes(me))[0],topO=top&&opts.find(o=>o.k===top[0]);
  const chosen=t&&t.n?(opts.find(o=>o.n===t.n)||{n:t.n,f:t.n,img:''}):null;
  const head=kid?`<div class="head"><h2>Menu hari ini</h2></div>`:`<div class="head"><h2>Menu hari ini</h2><div class="hr"><button class="sedit on" data-rbook="1">📖 Resepi Book</button><button class="sedit" data-rpaste="1" aria-label="Tampal link resepi">＋ Link</button></div></div>`;
  let hero;
  const ck=chosen&&(opts.find(o=>o.n===chosen.n)||{}).k;
  if(chosen)hero=`<div class="mtop"><span class="mlab">Hari ni makan</span><button class="mbig glassf" ${ck?`data-minfo="${esc(ck)}"`:''} aria-label="Maklumat ${esc(chosen.n)}">${mThumb(chosen,92)}<span class="mok">✓</span></button><span class="cute mname">${esc(chosen.n)}</span><span class="note">${t.cook?esc(cookLab(t.cook))+' · ':''}${t.auto?'dipilih ikut undi pukul 5 · ':''}yum!</span>`+mRateBox(t)+
    (!kid&&topO&&topO.n!==chosen.n?`<button class="btn ghost" data-mset="${esc(top[0])}">Tukar ke ${esc(topO.n)} · ${top[1].length} undi</button>`:'')+`</div>`;
  else if(topO)hero=`<div class="mtop"><span class="mlab">Paling ramai pilih</span><button class="mbig glassf" data-minfo="${esc(topO.k)}" aria-label="Maklumat ${esc(topO.n)}">${mThumb(topO,92)}</button><span class="cute mname">${esc(topO.n)}</span><span class="mvn">${mNames(top[1])}</span>${kid?'':`<button class="btn" data-mset="${esc(top[0])}">Jadi menu hari ni</button>`}</div>`;
  else hero=`<div class="mtop"><span class="mlab">Belum pilih</span><div class="mbig glassf">${mThumb({f:'bowl'},92)}</div><span class="cute mname">Nak makan apa hari ni?</span><span class="note">Tekan gambar di bawah</span></div>`;
  const car=opts.length?`<div class="mcar" role="list">${opts.map(o=>{const w=V[o.k]||[],mine=w.includes(me),on=!!chosen&&o.n===chosen.n;
      return`<div class="mci" role="listitem"><button class="glassf mcf ${mine?'mine':''} ${on?'on':''} ${W.minfo===o.k?'open':''}" data-minfo="${esc(o.k)}" aria-expanded="${W.minfo===o.k}" aria-label="Maklumat ${esc(o.n)}"><span class="mth">${mThumb(o,62)}${w.length?`<span class="mvb">${w.length}</span>`:''}${on?'<span class="mok">✓</span>':''}</span><b>${esc(o.n)}</b><small>${esc(o.sub||'')}</small></button><span class="mvn">${mNames(w)}</span></div>`}).join('')}</div>`+
      mInfo(opts.find(o=>o.k===W.minfo),V,me,kid)+`<p class="note mhint">${opts.length>3?'Seret ke tepi · ':''}tekan gambar untuk maklumat dan undi${chosen?'':' · undi tutup pukul 5 petang'}</p>`
    :`<p class="note mhint">${kid?'Pilihan menu hari ni belum siap. Cuba lagi sekejap.':'Belum ada pilihan.'}</p>`;
  return`<div class="card mhome mcarc" data-ck="menu">${head}${hero}${car}</div>`}
function vMenu(){if(!S.ready)return wait();const D=menuDoc(),t=menuOf(TODAY),tm=new Date();tm.setDate(tm.getDate()+1);const e=menuOf(iso(tm)),cat=W.cat.menu||'',items=(D.items||[]).map((x,i)=>[x,i]).filter(([x])=>!cat||x.cat===cat),f=W.form,FRJ=typeof frTabs==='function';
  if(FRJ&&W.mtab==='fridge')return frTabs()+vFridge();
  let h=(FRJ?frTabs()+frCookCard():'')+`<div class="card"><div class="head"><h2>Menu hari ini</h2><button class="sedit" data-wform="plan">${t&&t.n?'Tukar':'Pilih'}</button></div>`+
   (f&&f.t==='plan'?`<div class="form">${wfl('Hidangan utama',wIn('wf-n','cth Ayam masak merah',t&&t.n))}${wfl('Siapa masak',wSel('wf-cook',['Bonda','Apak','Leftover','Delivery','Makan luar'],t&&t.cook))}${wfl('Untuk',wSel('wf-day',['Hari ini','Esok'],'Hari ini'))}</div>${wAct('plan')}`
    :t&&t.n?`<div class="mhero"><span><span class="lab">${t.cook?esc(cookLab(t.cook)):'Makan hari ini'}</span><span class="cute big">${esc(t.n)}</span></span>${wfood(t.n,78)}</div>`:`<p class="note">Belum pilih. Tekan Pilih, atau tekan "Jadi menu" pada resepi di bawah.</p>`)+
   `<p class="note" style="margin-top:6px"><b>Esok:</b> ${e&&e.n?esc(e.n):'belum pilih'}</p>${wrow('heart,star,pot,flower,sparkle,heart')}</div>`+(FRJ?frSoonCard():'')+mChart()+wChips('menu',WMCAT)+
   weekCard(D)+groceryCard(D)+
   rBook(D,cat,f);
  /* tracker makan */
  const y=W.y,m=W.m,first=new Date(y,m,1).getDay(),dim=new Date(y,m+1,0).getDate(),md=(WL()['meal-'+y+'-'+pad(m+1)]||{}).d||{},c={};Object.values(md).forEach(k=>c[k]=(c[k]||0)+1);
  let cells='<div></div>'.repeat(first);for(let d=1;d<=dim;d++){const k=WMK.find(x=>x[0]===md[d]);cells+=`<button class="pc mc ${wiso(y,m,d)===TODAY?'today':''}" data-mday="${d}" style="${k?'background:'+k[3]:''}" aria-label="${d} ${MFULL[m]}${k?' '+k[1]:''}">${k?wstk(k[2]):''}${d}</button>`}
  return h+`<div class="card per"><span class="stk s1">${wfood('ayam',36)}</span>${wNav('Tracker makan · ')}${wrow('pot,heart,chef,star,box,bag,shop,sparkle')}
   <div class="tot5">${WMK.map(k=>`<div>${wstk(k[2])}<b>${c[k[0]]||0}</b><span>${k[1]}</span></div>`).join('')}</div>
   <p class="cute ctr">${Object.keys(md).length} hari direkod · masak di rumah ${(c.bonda||0)+(c.apak||0)} hari</p>
   <span class="note">Pilih jenis, lepas tu tekan tarikh:</span><div class="chips">${WMK.map(k=>`<button class="pill mbtn" data-mmode="${k[0]}" aria-pressed="${W.mmode===k[0]}">${wstk(k[2])}${k[1]}</button>`).join('')}</div>
   <div class="wcal7">${wHead()}</div><div class="wcal7">${cells}</div></div>`}

/* ---------- Parenting ---------- */
const WPCAT=['Doa','Tips','Disiplin','Kesihatan','Sekolah'];
function vParenting(){if(!S.ready)return wait();const D=WL().parenting||{items:[]},cat=W.cat.par||'',all=(D.items||[]).map((x,i)=>[x,i]),doa=all.filter(([x])=>x.cat==='Doa'),f=W.form;
  const list=all.filter(([x])=>!cat||x.cat===cat).sort((a,b)=>(b[0].pin?1:0)-(a[0].pin?1:0)),dy=Math.floor((Date.now()-new Date(new Date().getFullYear(),0,0))/864e5),td=doa.length?doa[dy%doa.length][0]:null;
  return`<button class="back" data-main="lagi">‹ Lagi</button><div class="card"><div class="head"><h2>Doa hari ini</h2></div>${td?`<div class="mhero dua"><span><span class="cute big">${esc(td.n)}</span>${td.body?`<span class="pbody">${esc(td.body)}</span>`:''}</span></div>`:`<p class="note">Tambah nota kategori Doa, dan satu doa akan keluar di sini setiap hari.</p>`}${wrow('moon,star,heart,flower,sparkle')}</div>`+wChips('par',WPCAT)+
   `<div class="card"><div class="head"><h2>Nota disimpan</h2><button class="sedit" data-wform="par">+ Tambah</button></div>`+
   (f&&f.t==='par'?`<div class="form">${wfl('Tajuk',wIn('wf-n','cth Doa sebelum tidur'))}${wfl('Kategori',wSel('wf-cat',WPCAT,cat||'Doa'))}${wfl('Untuk',wSel('wf-for',['Semua','Maliq','Musa'],'Semua'))}<label class="fl full">Isi<textarea class="txt" id="wf-body" rows="4" maxlength="2000" placeholder="Teks doa, tips atau nota"></textarea></label>${wfl('Link (pilihan)',wIn('wf-link','https://'))}</div>${wAct('par')}`:'')+
   (list.length?list.map(([x,i])=>`<div class="row prow"><span class="nm"><span class="cute">${x.pin?'📌 ':''}${esc(x.n)}</span><small>${esc(x.cat||'')}${x.for&&x.for!=='Semua'?' · '+esc(x.for):''}${x.by?' · '+esc(x.by):''}</small>${W.open['p'+i]&&x.body?`<span class="pbody">${esc(x.body)}</span>`:''}${x.link?`<a class="lk" href="${esc(x.link)}" target="_blank" rel="noopener">Buka link</a>`:''}</span>${wtok(x.tok)}${x.body?`<button class="sedit" data-wopen="p${i}">${W.open['p'+i]?'Tutup':'Baca'}</button>`:''}<button class="sedit" data-wpin="${i}">${x.pin?'Nyahsemat':'Semat'}</button>${S.edit?`<button class="del" data-wdel="parenting|${i}" aria-label="Buang ${esc(x.n)}">×</button>`:''}</div>`).join(''):`<p class="note">Belum ada nota. Tekan + Tambah. Tekan Edit di atas untuk buang.</p>`)+`</div>`}

/* ---------- Trips ---------- */
const WTST=[['impian','Impian'],['dirancang','Dirancang'],['pergi','Dah pergi']];
const WCOVER=['linear-gradient(135deg,#A2C3F2,#CFE3D6)','linear-gradient(135deg,#C8B2ED,#F9D2B2)','linear-gradient(135deg,#F7C6D0,#F7E8AE)','linear-gradient(135deg,#BFE6D3,#F2DD90)'];
const wimg=(u,c)=>/^https:\/\//i.test(String(u||''))?`<img class="${c}" src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'';
const tripImg=x=>x.img||((x.hotels||[]).find(h=>h.img)||{}).img||'';
function tripCard(x,i,f){return`<div class="card"><div class="cover" style="background:${WCOVER[i%4]}">${wimg(tripImg(x),'cimg')}<span>${esc(x.n)}</span></div>
     <div class="head" style="margin-top:8px"><span class="note">${esc(x.when||'Belum ada tarikh')}${x.bud?' · bajet '+rm(x.bud):''}</span>${S.edit?`<button class="del" data-wdel="trips|${i}" aria-label="Buang ${esc(x.n)}">×</button>`:''}</div>
     ${x.note?`<p class="note">${esc(x.note)}</p>`:''}
     <div class="chips">${WTST.map(c=>`<button class="pill" data-tst="${i}|${c[0]}" aria-pressed="${x.st===c[0]}">${c[1]}</button>`).join('')}</div>
     ${(x.hotels||[]).map((hh,j)=>`<div class="row">${wimg(hh.img,'hth')||'<span class="ic">🏨</span>'}<span class="nm">${esc(hh.n)}<small>${hh.price?rm(hh.price)+' / malam':'harga belum diisi'}${hh.note?' · '+esc(hh.note):''}${hh.by?' · '+esc(hh.by):''}</small>${hh.link?`<a class="lk" href="${esc(hh.link)}" target="_blank" rel="noopener">Buka link</a>`:''}</span>${wtok(hh.tok)}<button class="sedit" data-hlove="${i}|${j}">${(hh.love||[]).length?'♥ '+hh.love.length:'♡'}</button>${S.edit?`<button class="del" data-wdel="hotel|${i}|${j}" aria-label="Buang ${esc(hh.n)}">×</button>`:''}</div>`).join('')}
     ${f&&f.t==='hotel'&&f.i===i?`<div class="form">${wfl('Hotel',wIn('wf-n','Nama hotel'))}${wfl('Harga semalam RM (pilihan)',wIn('wf-price','cth 420'))}${wfl('Link (pilihan)',wIn('wf-link','https://'))}${wfl('Nota (pilihan)',wIn('wf-note','bilik keluarga, kolam, sarapan'))}</div>${wAct('hotel')}`:`<button class="lk" data-wform="hotel|${i}">+ Hotel</button>`}</div>`}
function vTrips(){if(!S.ready)return wait();if(!W.tv){try{W.tv=localStorage.getItem('tview')||'grid'}catch(_){W.tv='grid'}}
  const D=WL().trips||{items:[]},st=W.cat.trip||'',f=W.form,all=(D.items||[]).map((x,i)=>[x,i]),list=all.filter(([x])=>!st||x.st===st),grid=W.tv==='grid',one=grid&&W.topen!=null&&all[W.topen];
  let h=`<button class="back" data-main="lagi">‹ Lagi</button>`;
  if(one)return h+`<button class="back" data-topen="-1">‹ Semua trip</button>`+tripCard(one[0],one[1],f);
  h+=`<div class="tbar"><div class="chips">${[['','Semua'],...WTST].map(c=>`<button class="pill" data-wcat="trip|${c[0]}" aria-pressed="${st===c[0]}">${c[1]}</button>`).join('')}</div><div class="vsw" role="group" aria-label="Cara paparan"><button data-tview="grid" aria-pressed="${grid}">Kotak</button><button data-tview="list" aria-pressed="${!grid}">List</button></div></div>`+
   (f&&f.t==='trip'?`<div class="card"><div class="form">${wfl('Destinasi',wIn('wf-n','cth Langkawi'))}${wfl('Bila (pilihan)',wIn('wf-when','cth Cuti sekolah Dis, 4 hari 3 malam'))}${wfl('Bajet RM (pilihan)',wIn('wf-bud','cth 3000'))}${wfl('Nota (pilihan)',wIn('wf-note','aktiviti, barang nak bawa'))}</div>${wAct('trip')}</div>`:`<button class="lk" data-wform="trip" style="align-self:flex-start">+ Destinasi</button>`);
  if(!list.length)return h+`<div class="card"><p class="note">Belum ada destinasi. Tekan + Destinasi, atau hantar link hotel kepada bot Telegram.</p></div>`;
  if(!grid)return h+list.map(([x,i])=>tripCard(x,i,f)).join('');
  return h+`<div class="tgrid">${list.map(([x,i])=>`<button class="ttile" data-topen="${i}" style="background:${WCOVER[i%4]}" aria-label="Buka ${esc(x.n)}">${wimg(tripImg(x),'cimg')}<span class="tst">${esc((WTST.find(c=>c[0]===x.st)||['','Impian'])[1])}</span><span class="tnm"><b>${esc(x.n)}</b><small>${(x.hotels||[]).length} hotel${x.when?' · '+esc(x.when):''}</small></span></button>`).join('')}</div>`}

/* ---------- Lagi ---------- */
function vLagi(){const T=[['parenting','Parenting','Doa dan tips','moon'],['trips','Trips','Bucket list dan hotel','cloud'],['chores','Chores','Tugas rumah bergilir','fire'],['check','Checklist','Sama-sama settle','star'],['goals','Goals','Simpan sama-sama','heart'],['tetapan','Bot & tetapan','Telegram, kod anak, Apple Pay','sparkle']];
  return`<div class="lagi">${T.map(t=>`<button class="card" data-main="${t[0]}">${wstk(t[3])}<b>${t[1]}</b><span class="note">${t[2]}</span></button>`).join('')}</div>`}

/* ---------- klik ---------- */
function moreClick(b,d){const v=id=>{const e=document.getElementById(id);return e?e.value.trim():''},num=s=>{const n=parseFloat(String(s).replace(/[^0-9.]/g,''));return isFinite(n)?n:null},who=()=>(window.HS&&HS.who&&HS.who())||'',lk=u=>/^https?:\/\//i.test(u)?u:'',R=()=>(render(true),true);
  if(d.wnav){W.m+=+d.wnav;if(W.m<0){W.m=11;W.y--}if(W.m>11){W.m=0;W.y++}return R()}
  if(d.wday){W.sel=+d.wday;return R()}
  if(d.wdsel){W.wsel={p:d.wdsel,d:(W.wsel&&W.wsel.d)||TODAY};return R()}
  if(d.wdcell){const[p,k]=d.wdcell.split('|');W.wsel={p,d:k};return R()}
  if(d.wt){const[p,y,m,day,i]=d.wt.split('|');if(wCan(p))aToggle(p,+y,+m,+day,+i);return R()}
  if(d.wowe){const[p,n]=d.wowe.split('|');if(wCan(p))wOweAdd(p,+n);return R()}
  if(d.pmode){W.pmode=d.pmode;return R()}
  if(d.pday){if(wme()!=='mira')return true;const P=wdoc('period',{days:[],love:[]}),k=W.pmode==='haid'?'days':'love';P[k]=P[k]||[];const i=P[k].indexOf(d.pday);i>=0?P[k].splice(i,1):P[k].push(d.pday);wsave('period');return R()}
  if(d.mmode){W.mmode=d.mmode;return R()}
  if(d.mday){const id='meal-'+W.y+'-'+pad(W.m+1),D=wdoc(id,{d:{}});D.d=D.d||{};D.d[d.mday]===W.mmode?delete D.d[d.mday]:D.d[d.mday]=W.mmode;wsave(id);return R()}
  if(d.wcat!=null){const[k,c]=d.wcat.split('|');W.cat[k]=c||'';return R()}
  if(d.wform){const[t,i]=d.wform.split('|');W.form={t,i:i==null?null:+i};return R()}
  if(d.wcancel){W.form=null;return R()}
  if(d.wopen){W.open[d.wopen]=!W.open[d.wopen];return R()}
  if(d.rbook){S.main='menu';S.edit=false;S.person=null;S.fe=null;S.evf=null;W.form=null;W.mtab='';W.cat.menu='';try{localStorage.setItem('main','menu')}catch(_){}
    render(true);setTimeout(()=>{const e=document.getElementById('rbook');if(e)e.scrollIntoView({block:'start'})},80);return true}
  if(d.mvote){const me=wme();if(!me)return true;if(new Date().getHours()>=MCLOSE){toast('Undi dah tutup pukul 5 petang.');W.minfo=null;return R()}const id='p-'+me,P=wdoc(id,{}),cur=P.mv&&P.mv.d===TODAY?P.mv.k:'';
    if(cur===d.mvote)delete P.mv;else P.mv={d:TODAY,k:d.mvote};wsave(id);return R()}
  if(d.minfo!=null){W.minfo=d.minfo&&W.minfo!==d.minfo?d.minfo:null;return R()}
  if(d.mrate!=null){W.mrate=d.mrate==='1';W.mst=0;W.mrc=null;return R()}
  if(d.mstar){W.mrc=v('mr-c');W.mst=+d.mstar;return R()}
  if(d.mrsave){const t=mToday(),me=wme();if(!t||!t.n||!me)return R();const P=wdoc('p-'+me,{});P.rt=P.rt||{};const old=P.rt[TODAY],s=W.mst||(old&&old.s)||0;
    if(!s){toast('Pilih bintang dulu.');return true}P.rt[TODAY]={n:t.n,s,c:v('mr-c').slice(0,200)};W.mrate=false;W.mst=0;W.mrc=null;wsave('p-'+me);toast('Terima kasih! Rating disimpan.');return R()}
  if(d.mset){const m=mSet(d.mset,false);if(m)toast(m);return R()}
  if(d.setmenu){const D=wdoc('menu',{plan:{},items:[]}),x=(D.items||[])[+d.setmenu];if(x)toast(mSet(x,false)||'Jadi menu hari ini.');return R()}
  if(d.wpin){const D=wdoc('parenting',{items:[]}),x=D.items[+d.wpin];if(x){x.pin=!x.pin;wsave('parenting')}return R()}
  if(d.tst){const[i,s]=d.tst.split('|'),D=wdoc('trips',{items:[]}),x=D.items[+i];if(x){x.st=s;wsave('trips')}return R()}
  if(d.hlove){const[i,j]=d.hlove.split('|'),D=wdoc('trips',{items:[]}),hh=((D.items[+i]||{}).hotels||[])[+j];if(hh){hh.love=hh.love||[];const w=who()||'?',k=hh.love.indexOf(w);k>=0?hh.love.splice(k,1):hh.love.push(w);wsave('trips')}return R()}
  if(d.wdel){const[c,i,j]=d.wdel.split('|');if(c==='hotel'){const D=wdoc('trips',{items:[]});((D.items[+i]||{}).hotels||[]).splice(+j,1);wsave('trips')}else{const D=wdoc(c,{items:[]});(D.items||[]).splice(+i,1);wsave(c)}return R()}
  if(recipeClick(b,d,R,v))return true;
  if(kidClick(b,d,R,v))return true;
  if(choreClick(b,d,R,v))return true;
  if(workClick(b,d,R))return true;
  if(d.wsave&&!['trx','bud','acc'].includes(d.wsave)){const k=d.wsave,n=v('wf-n');if(!n){toast('Isi nama dulu.');return true}
    if(k==='plan'){const D=wdoc('menu',{plan:{},items:[]}),tm=new Date();if(v('wf-day')==='Esok')tm.setDate(tm.getDate()+1);D.plan=D.plan||{};D.plan[iso(tm)]={n,cook:v('wf-cook')};wsave('menu')}
    if(k==='recipe'){const D=wdoc('menu',{plan:{},items:[]});D.items=D.items||[];D.items.unshift({n,cat:v('wf-cat'),ing:v('wf-ing').split('\n').map(z=>z.trim()).filter(Boolean).slice(0,40).map(z=>({n:z,q:'',p:WFRESH.test(z)})),link:lk(v('wf-link')),note:v('wf-note'),by:who(),id:newId(),how:v('wf-how').split('\n').map(z=>z.replace(/^\s*\d{1,2}[.)]\s*/,'').trim()).filter(Boolean).slice(0,20).map(z=>z.slice(0,240)),hu:1});wsave('menu')}
    if(k==='redit'){const D=wdoc('menu',{plan:{},items:[]}),x=(D.items||[])[W.form.i];if(x){const old={};(x.ing||[]).forEach(g=>old[(g.q?g.q+' ':'')+g.n]=g);x.n=n;x.nu=1;x.cat=v('wf-cat');x.note=v('wf-note');x.ing=v('wf-ing').split('\n').map(z=>z.trim()).filter(Boolean).slice(0,40).map(z=>old[z]||{n:z,q:'',p:WFRESH.test(z)});const hw=v('wf-how').split('\n').map(z=>z.replace(/^\s*\d{1,2}[.)]\s*/,'').trim()).filter(Boolean).slice(0,20).map(z=>z.slice(0,240));if(hw.join('\n')!==rHowTxt(x)){x.how=hw;x.hu=1}const nl=lk(v('wf-link'));if(nl!==(x.link||'')){x.link=nl;x.src=nl?rsrc(nl):''}if(x.ing.length&&x.st==='x'){x.st='';x.err=''}W.rsel=rkey(x);wsave('menu')}}
    if(k==='par'){const D=wdoc('parenting',{items:[]});D.items=D.items||[];D.items.unshift({n,cat:v('wf-cat'),for:v('wf-for'),body:v('wf-body'),link:lk(v('wf-link')),by:who()});wsave('parenting')}
    if(k==='trip'){const D=wdoc('trips',{items:[]});D.items=D.items||[];D.items.unshift({n,when:v('wf-when'),bud:num(v('wf-bud')),note:v('wf-note'),st:'impian',hotels:[]});wsave('trips')}
    if(k==='hotel'){const D=wdoc('trips',{items:[]}),x=D.items[W.form.i];if(x){x.hotels=x.hotels||[];const hh={n,price:num(v('wf-price')),link:lk(v('wf-link')),note:v('wf-note'),by:who(),love:[]};x.hotels.push(hh);wsave('trips');if(hh.link)wcall('og',{url:hh.link}).then(j=>{if(j&&j.img){hh.img=j.img;wsave('trips');render()}}).catch(()=>{})}}
    W.form=null;return R()}
  return more2Click(b,d,R,v,num,who)}

/* ================= Fasa 3 & 5: peti Telegram, penunjuk token, tetapan, Finance dashboard ================= */
const WTOK={lo:'Token rendah',mid:'Token sederhana',hi:'Token tinggi'};
const wtok=l=>WTOK[l]?`<span class="tokd ${l}" role="img" aria-label="${WTOK[l]}" title="${WTOK[l]}"></span>`:'';
const WIT={event:['Acara','📅'],resepi:['Resepi','🍳'],makan:['Makan luar','🍽️'],parenting:['Parenting','🤲'],trip:['Trip','🏨'],belanja:['Belanja','💳']};
const wmyP=()=>wme()==='syafiq'?'s':wme()==='mira'?'m':'';
function tgPull(){if(wkid()||!window.HS||!HS.call||Date.now()-(W.pullAt||0)<60000)return;W.pullAt=Date.now();HS.call('tg_poll').catch(()=>{})}
const IBDONE=new Set();                       // 29 Nov 2026: mesej yang dah diterima sesi ni (tarikan data lama tak buat ulangan)
const IBGONE=new Set((()=>{try{return JSON.parse(localStorage.getItem('hs:ibgone')||'[]')}catch(e){return[]}})());                       // 3 Dis 2026: mesej yang ditekan × sesi ni; kalau versi Sheet pulangkannya (bot / Mac mini tulis serentak), buang semula
const dupN=t=>String(t||'').toLowerCase().replace(/[^a-z0-9]/g,'');
function ibAuto(){const me=(window.HS&&HS.who&&HS.who())||'',D=WL().inbox;if(!me||!D||!(D.items||[]).length)return;
  if(IBGONE.size&&D.items.some(x=>IBGONE.has(x.id))){D.items=D.items.filter(x=>!IBGONE.has(x.id));wsave('inbox')}const go=D.items.filter(x=>!x.raw&&x.auto===me&&x.f&&x.f.type&&x.f.type!=='abai'),msgs=[];if(!go.length)return;
  go.forEach(x=>{if(IBDONE.has(x.id)){D.items=D.items.filter(z=>z!==x);return}const m=ibAccept(x);if(m!=null){IBDONE.add(x.id);msgs.push(m);D.items=D.items.filter(z=>z!==x)}else x.auto=''});wsave('inbox');if(msgs.length)setTimeout(()=>toast(go.length>1?go.length+' cadangan dari Telegram masuk sendiri.':msgs[0]),300)}
/* 12 Dis 2026 (Mira): link video resepi dibaca sendiri oleh Mac mini (tg_videos), jadi tiada butang Scan selagi beratur.
   x.nr = Mac mini dah baca dan bukan resepi / tak dapat dibuka: butang Scan keluar semula. */
const ibBeratur=x=>{const u=String(x.text||'').match(/https?:\/\/\S+/g)||[];return!!x.raw&&!x.q&&!x.nr&&!x.photo&&u.length===1&&(['TikTok','Instagram','Facebook','YouTube'].includes(rsrc(u[0]))||/xiaohongshu\.|xhslink\./i.test(u[0]))};
function inboxCard(){tgPull();if(!S.ready||wkid())return'';ibAuto();const it=(WL().inbox||{}).items||[];if(!it.length)return'';const sc=W.scan||{};
  return`<div class="card"><div class="head"><h2>Dari Telegram</h2><span class="tot">${it.length}</span></div>`+it.slice(0,W.open.iball?80:6).map(x=>{const f=x.f||{},T=WIT[f.type]||['Lain','📌'],del=`<button class="del" data-ibno="${x.id}" aria-label="Buang">×</button>`;
    if(x.raw)return`<div class="row prow"><span class="ic">💬</span><span class="nm">${esc(String(x.text||'(gambar sahaja)').slice(0,110))}<small>${esc(x.from||'')}${x.chat?' · '+esc(x.chat):''}${x.photo?' · ada gambar':''} · ${x.q?'Mac mini sedang baca, masuk sendiri dalam beberapa minit':ibBeratur(x)?'resepi dibaca sendiri, tak perlu tekan apa-apa':x.nr?'bukan resepi atau link tak dapat dibuka':'belum discan'}</small></span>${x.q?'<span class="qtag">⏳ sedang dibaca</span>':ibBeratur(x)?'<span class="qtag">⏳ beratur</span>':`<button class="sedit" data-ibscan="${x.id}" ${sc[x.id]?'disabled':''}>${sc[x.id]?'Menghantar…':'Scan '+wtok(x.photo?'mid':'lo')}</button>`}${del}</div>`;
    if(f.type==='abai'||!f.type)return`<div class="row prow"><span class="ic">💬</span><span class="nm">${esc(String(x.text||'').slice(0,90))}<small>Dah discan: tiada apa untuk disimpan</small></span>${wtok(x.lvl)}${del}</div>`;
    return`<div class="row prow"><span class="ic">${T[1]}</span><span class="nm">${esc(f.title||T[0])}<small>${T[0]}${f.date?' · '+dLab(f.date):''}${f.time?' · '+fmtT(f.time):''}${f.price!=null?' · '+rm(f.price):''}${f.place?' · '+esc(f.place):''}${(f.ing||[]).length?' · '+f.ing.length+' bahan':''}${x.from?' · '+esc(x.from):''}</small>${f.note?`<small>${esc(f.note)}</small>`:''}</span>${x.by?'':wtok(x.lvl)}<button class="sedit" data-ibok="${x.id}">Terima</button>${del}</div>`}).join('')+
   (it.length>6?`<button class="lk" data-wopen="iball">${W.open.iball?'Tunjuk 6 sahaja':'Tunjuk semua '+it.length}</button>`:'')+`<p class="note">Link, screenshot dan teks resepi dibaca sendiri dan terus masuk Buku resepi. Untuk benda lain (poster, jemputan), tekan Scan: hasil masuk sendiri ke kalendar / senarai, acara sebagai tentative. Semua bacaan guna kredit API.</p></div>`}
function ibAccept(x){const f=x.f||{},t=f.type,n=f.title||'Tanpa tajuk',pick=(list,def)=>list.find(c=>f.cat&&c.toLowerCase().includes(String(f.cat).toLowerCase().split(' ')[0]))||def;
  if(t==='event'){const dd=f.date||TODAY,ex=Object.values(S.events).find(e=>e.date===dd&&dupN(e.title)===dupN(n));if(ex)return'Dah ada dalam kalendar: '+n+'.';const id=newId();S.events[id]={title:n,date:f.date||TODAY,time:f.time||'',type:guessType(n+' '+(f.note||'')),who:f.who||[],note:f.note||'',tent:true,tg:x.photo||f.photo||''};save('events',id);return f.date?'Masuk kalendar (tentative).':'Tiada tarikh dalam mesej, jadi masuk hari ini. Betulkan tarikh dalam kalendar.'}
  if(t==='resepi'||t==='makan'){const D=wdoc('menu',{plan:{},items:[]});D.items=D.items||[];const ex=D.items.find(z=>dupN(z.n)===dupN(n)||(f.link&&z.link===f.link));
    if(ex){let ch=false;if(!(ex.how||[]).length&&(f.how||[]).length){ex.how=f.how;ch=true}if(!ex.shot&&f.shot){ex.shot=f.shot;ch=true}if(!ex.img&&(f.img||f.shot)){ex.img=f.img||f.shot;ch=true}if(!ex.link&&f.link){ex.link=f.link;ex.src=rsrc(f.link);ch=true}if(!(ex.ing||[]).length&&(f.ing||[]).length){ex.ing=f.ing;ch=true}if(ch){wsave('menu');return'Resepi dilengkapkan: '+ex.n+'.'}return'Dah ada dalam Menu: '+n+'.'}
    D.items.unshift({id:newId(),n,cat:t==='makan'?'Makan luar':pick(WMCAT,'Lain-lain'),ing:f.ing||[],how:f.how||[],img:f.img||f.shot||'',shot:f.shot||'',link:f.link||'',src:f.link?rsrc(f.link):'',note:f.note||'',by:x.from||'Telegram',tok:x.lvl});wsave('menu');return'Masuk Menu.'}
  if(t==='parenting'){const D=wdoc('parenting',{items:[]});D.items=D.items||[];if(D.items.some(z=>dupN(z.n)===dupN(n)))return'Dah ada dalam Parenting: '+n+'.';D.items.unshift({n,cat:pick(WPCAT,'Tips'),for:(f.who||[]).includes('maliq')&&!(f.who||[]).includes('musa')?'Maliq':(f.who||[]).includes('musa')&&!(f.who||[]).includes('maliq')?'Musa':'Semua',body:f.body||f.note||'',link:f.link||'',by:x.from||'Telegram',tok:x.lvl});wsave('parenting');return'Masuk Parenting.'}
  if(t==='trip'){const D=wdoc('trips',{items:[]});D.items=D.items||[];const pl=String(f.place||n);let tr=D.items.find(z=>z.n&&z.n.toLowerCase()===pl.toLowerCase());if(!tr){tr={n:pl,when:'',bud:null,note:'',st:'impian',hotels:[]};D.items.unshift(tr)}
    tr.hotels=tr.hotels||[];tr.hotels.push({n,price:f.price,img:f.img||'',link:f.link||'',note:f.note||'',by:x.from||'Telegram',love:[],tok:x.lvl});wsave('trips');return'Masuk Trips bawah '+pl+'.'}
  if(t==='belanja'){const o=wmyP();if(!o||f.price==null)return null;if(W.ibw===x.id)return'Sedang direkod…';W.ibw=x.id;
    /* 13 Dis 2026: mesej dibuang HANYA lepas belanja betul-betul masuk Sheet; rid = tekan semula tak jadi dua kali */
    wcall('trx_add',{owner:o,rid:'tg-'+x.id,row:{item:n,amt:f.price,date:f.date||'',src:'Telegram',note:f.note||''}}).then(()=>{W.ibw=null;W.trx={};const D=wdoc('inbox',{items:[]});D.items=(D.items||[]).filter(z=>z.id!==x.id);wsave('inbox');toast('Belanja direkod.');render()}).catch(()=>{W.ibw=null;toast('Belanja belum direkod, mesej disimpan. Cuba lagi bila ada internet.');render()});return'Merekod belanja…'}
  return null}
async function whash(p){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('homesyafiq:'+p));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}

/* ---------- Bot & tetapan ---------- */
function vTetapan(){if(!S.ready)return wait();if(wkid())return'';const tg=WL().tg||{},pend=Object.entries(tg.pending||{}),chats=Object.entries(tg.chats||{}),I=W.info,ym=TODAY.slice(0,7),us=(tg.use||{})[ym],pins=WL().pins||{},me=wmyP();
  if(!I&&!W.infoBusy){W.infoBusy=true;wcall('info').then(j=>{W.info=j;W.infoBusy=false;render()}).catch(()=>{W.info={old:true};W.infoBusy=false;render()})}
  const yn=v=>v?'<b class="lo">sedia</b>':'<b class="hi">belum</b>';
  return`<button class="back" data-main="lagi">‹ Lagi</button>
  <div class="card"><div class="head"><h2>Bot Telegram</h2></div>
   ${!I?'<p class="note">Menyemak…</p>':I.old?'<p class="note">Backend belum dikemas kini. Tampal Code.gs baru dalam Apps Script dan deploy versi baru dulu.</p>':`<div class="row"><span class="nm">Token bot<small>Script Property TG_TOKEN</small></span>${yn(I.hasBot)}</div><div class="row"><span class="nm">Kunci AI<small>Script Property AI_KEY</small></span>${yn(I.hasAi)}</div><div class="row"><span class="nm">Bot disambung ke app<small>dibuat dari Mac mini</small></span>${yn(I.hook)}</div>`}
   ${pend.length?`<p class="dayh">Minta kebenaran</p>`+pend.map(([id,c])=>`<div class="row"><span class="nm">${esc(c.title)}<small>Chat baru hantar mesej kepada bot</small></span><button class="sedit" data-tgok="${esc(id)}|${esc(c.title)}">Benarkan</button><button class="del" data-tgno="${esc(id)}" aria-label="Tolak">×</button></div>`).join(''):''}
   ${chats.length?`<p class="dayh">Chat dibenarkan</p>`+chats.map(([id,t])=>`<div class="row"><span class="nm">${esc(t)}</span><button class="sedit" data-tgno="${esc(id)}">Buang</button></div>`).join(''):'<p class="note">Belum ada chat dibenarkan. Hantar satu mesej kepada bot, lepas tu ia keluar di sini.</p>'}
   <p class="note" style="margin-top:6px">Bulan ni: ${us?us.n+' mesej dibaca · '+(us.tok||0).toLocaleString('en-MY')+' token':'belum ada bacaan'}.</p></div>
  <div class="card"><div class="head"><h2>Penunjuk token</h2></div><div class="wleg"><span>${wtok('lo')} Rendah</span><span>${wtok('mid')} Sederhana</span><span>${wtok('hi')} Tinggi</span><span>Tiada bulat = percuma</span></div><p class="note">Hanya mesej yang dibaca bot guna token. Tick, tracker, belanja Apple Pay dan semua paparan percuma.</p></div>
  <div class="card"><div class="head"><h2>Kod anak</h2></div><p class="note">Tablet Maliq / Musa masuk guna kod ni. Mereka nampak Home, tab sendiri, Wellness dan Mood Meter sahaja.${I&&!I.old?' Sekarang: '+(I.hasKid?'dah ada kod.':'belum ada kod.'):''}</p><div class="add"><input class="txt" id="wf-kid" type="password" autocomplete="new-password" placeholder="Kod anak (4 aksara atau lebih)" maxlength="40"><button class="btn" data-setkid="1">Simpan</button></div></div>
  <div class="card"><div class="head"><h2>Kunci tab Finance</h2></div><p class="note">Password ni diminta bila orang lain buka tab Finance ${me?esc(PN[me]):'kau'}. Tab sendiri terus buka. Ini kunci skrin dalam app, bukan penyulitan data.${me?' Sekarang: '+(pins[me]?'dah ada password.':'belum ada password.'):''}</p>${me?`<div class="add"><input class="txt" id="wf-pin" type="password" autocomplete="new-password" placeholder="Password Finance ${esc(PN[me])}" maxlength="40"><button class="btn" data-setpin="1">Simpan</button></div>`:''}</div>
  <div class="card"><div class="head"><h2>Rekod kerja Syafiq</h2><button class="sedit" data-paykey="1">Tunjuk kunci</button></div>
   ${W.pay?`<p class="note">Alamat (URL):</p><p class="mono">${esc(window.HS_CONFIG.api)}</p><p class="note">Kunci (pay):</p><p class="mono">${esc(W.pay)}</p>`:''}
   <p class="note">Ganti Life360: iPhone Syafiq rekod sendiri masa sampai dan keluar tempat kerja. Percuma, tiada token. Hasil dalam tab Syafiq dan tab KERJA SYAFIQ dalam Sheet.</p>
   <ol class="steps"><li>Di iPhone Syafiq: Shortcuts › Automation › + › <b>Arrive</b>. Pilih lokasi pejabat, pilih <b>Run Immediately</b> dan MATIKAN <b>Notify When Run</b> (tiada notifikasi), Next › New Blank Automation.</li><li>Tambah action "Get Contents of URL". URL: alamat di atas. Method: POST. Request Body: JSON.</li><li>Tambah medan: <b>pay</b> = kunci di atas, <b>work</b> = Masuk, <b>place</b> = nama tempat (cth Pejabat).</li><li>Buat automation kedua: <b>Leave</b> lokasi yang sama, medan sama tetapi <b>work</b> = Keluar.</li><li>Untuk tapak / site lain: ulang langkah 1 hingga 4 dengan lokasi tu, atau buat Shortcut biasa di Home Screen dengan <b>work</b> = Singgah dan <b>place</b> = Shortcut Input (taip nama tempat).</li></ol></div>
  <div class="card"><div class="head"><h2>Apple Pay ke Finance</h2><button class="sedit" data-paykey="1">Tunjuk kunci</button></div>
   ${W.pay?`<p class="note">Alamat (URL):</p><p class="mono">${esc(window.HS_CONFIG.api)}</p><p class="note">Kunci (pay):</p><p class="mono">${esc(W.pay)}</p>`:''}
   <ol class="steps"><li>Buka app Shortcuts › Automation › + › Transaction.</li><li>Pilih kad, pilih Run Immediately, tekan Next › New Blank Automation.</li><li>Tambah action "Get Contents of URL". URL: alamat di atas. Method: POST. Request Body: JSON.</li><li>Tambah medan: <b>pay</b> = kunci di atas, <b>who</b> = ${esc(me?PN[me]:'Mira')}, <b>amount</b> = Shortcut Input › Amount, <b>merchant</b> = Shortcut Input › Merchant, <b>card</b> = Shortcut Input › Card or Pass.</li><li>Setiap kali tap Apple Pay, belanja masuk tab TRX dalam Sheet dan Dashboard Finance. Percuma, tiada token.</li></ol></div>`}

/* ---------- Finance dashboard ---------- */
const WFC=['Makan','Barang dapur','Bil & utiliti','Kereta & minyak','Shopping','Anak','Kesihatan','Lain-lain'],WFCOL=['#C98A5A','#7E9A86','#5F8FB5','#B0937B','#8C7BB8','#D1A23A','#C2578E','#9A8F87'];
const finLocked=P=>P!=='b'&&P!==wmyP()&&!!(WL().pins||{})[P]&&!(W.unl||{})[P];
function vFinLock(P){return`<div class="card lockc">${wstk('moon')}<span class="cute big">Tab ${esc(PN[P])} dikunci</span><p class="note">Tab sendiri terus buka. Tab orang lain perlu password tuan punya.</p><input class="txt" id="wf-unl" type="password" autocomplete="off" placeholder="Password ${esc(PN[P])}"><button class="btn" data-unlock="${P}">Buka</button></div>`}
function finChart(rows,bud,dim){const Wd=300,H=120,l=30,b=14,daily=Array(dim).fill(0);rows.forEach(r=>{const d=+String(r.date).slice(8,10);if(d>=1&&d<=dim)daily[d-1]+=r.amt});
  const tot=daily.reduce((a,c)=>a+c,0),max=Math.max(tot,bud||0,100)*1.15,x=d=>l+(d-1)/(dim-1)*(Wd-l-4),y=a=>H-b-a/max*(H-b-6),last=Math.max(1,...rows.map(r=>+String(r.date).slice(8,10)||1));let c=0;
  const pts=daily.slice(0,last).map((a,i)=>{c+=a;return x(i+1).toFixed(1)+','+y(c).toFixed(1)}),step=max>4000?2000:max>1500?1000:max>600?500:200,ticks=[];for(let t=0;t<=max;t+=step)ticks.push(t);
  return`<svg class="fchart" viewBox="0 0 ${Wd} ${H}" role="img" aria-label="Belanja terkumpul ${rm(tot)}${bud?' lawan bajet '+rm(bud):''}">`+ticks.map(a=>`<line x1="${l}" x2="${Wd-4}" y1="${y(a)}" y2="${y(a)}" stroke="var(--hair)"/><text x="${l-4}" y="${y(a)+3}" text-anchor="end">${a}</text>`).join('')+
   `<polygon points="${x(1)},${y(0)} ${pts.join(' ')} ${x(last)},${y(0)}" fill="#5E8A72" opacity=".22"/><polyline points="${pts.join(' ')}" fill="none" stroke="#5E8A72" stroke-width="2" stroke-linejoin="round"/>`+
   (bud?`<line x1="${l}" x2="${Wd-4}" y1="${y(bud)}" y2="${y(bud)}" stroke="#C98A5A" stroke-width="1.5" stroke-dasharray="4 3"/>`:'')+[1,8,15,22,29].filter(d=>d<=dim).map(d=>`<text x="${x(d)}" y="${H-3}" text-anchor="middle">${d}</text>`).join('')+`</svg>`}
function vFinDash(P){const ym=YM(),key=P+ym,T=(W.trx=W.trx||{})[key],mine=P===wmyP(),D=WL()['fin-'+P]||{budget:{},accounts:[]},f=W.form;
  if(!T){W.trx[key]={load:true};wcall('trx_list',{owner:P,ym}).then(j=>{W.trx[key]={rows:j.rows||[]};render()}).catch(e=>{W.trx[key]={err:e&&e.code==='unavailable'?'Tiada internet.':'Backend belum dikemas kini. Tampal Code.gs baru dan deploy versi baru dulu.'};render()})}
  const rows=(T&&T.rows)||[],spent=sum(rows.map(r=>r.amt)),bud=sum(WFC.map(c=>D.budget&&D.budget[c])),by={};rows.forEach(r=>{const c=WFC.includes(r.cat)?r.cat:'Lain-lain';by[c]=(by[c]||0)+r.amt});
  const un=r2(sum(payRows(P,ym).filter(r=>!r.paid).map(r=>+r.a||0))),dim=new Date(S.fy,S.month+1,0).getDate(),cur=ym===TODAY.slice(0,7),left=bud-spent-un,dl=cur?dim-now.getDate()+1:0;
  const dw=Array(7).fill(0);rows.forEach(r=>{const d=new Date(r.date+'T00:00');if(!isNaN(d))dw[d.getDay()]+=r.amt});const mx=Math.max(...dw,1),acc=D.accounts||[];
  let h=fnTabs(P);const sg=fnSeg();if(sg==='acc')return h+fnAcc(P);if(sg==='sv')return h+fnSave(P);if(sg==='goal')return h+fnGoals(P);
  h+=months()+fnBudHero({bud,spent,un,cur,dim,dl,mine})+(T&&T.load?'<p class="note">Mengambil belanja…</p>':T&&T.err?`<p class="note">${T.err}</p>`:'')+fnBudCats(P,by,mine);
  h+=`<div class="card"><div class="head"><h2>Terkini</h2>${mine?`<div class="hr"><button class="sedit" data-wform="trx">+ Belanja</button>${rows.length?ekPen('trx'):''}</div>`:''}</div>`+
   (f&&f.t==='trx'?`<div class="form">${wfl('Perkara',wIn('wf-n','cth Makan tengah hari'))}${wfl('Jumlah RM',`<input class="txt" id="wf-amt" inputmode="decimal" placeholder="cth 12.50" autocomplete="off">`)}${wfl('Kategori',wSel('wf-cat',['Auto',...WFC],'Auto'))}${wfl('Akaun (pilihan)',wIn('wf-acc','cth E-wallet'))}</div>${wAct('trx')}`:'')+
   (rows.length?rows.slice().reverse().slice(0,W.open.trxall?200:10).map(r=>`<div class="row"><span class="ic" style="background:${WFCOL[Math.max(0,WFC.indexOf(r.cat))]}55">${esc((r.cat||'L')[0])}</span><span class="nm">${esc(r.item||r.cat)}<small>${esc(r.date.slice(8,10))} ${MN[S.month]} · ${esc(r.cat)}${r.acc?' · '+esc(r.acc):''} · ${esc(r.src)}</small></span><span class="fnum">−${fnN2(r.amt)}</span>${mine&&S.ek==='trx'?`<button class="del" data-trxvoid="${r.row}" aria-label="Batal ${esc(r.item)}">×</button>`:''}</div>`).join('')+(rows.length>10?`<button class="lk" data-wopen="trxall">${W.open.trxall?'Tunjuk 10 sahaja':'Tunjuk semua '+rows.length}</button>`:''):`<p class="note">Belum ada belanja bulan ni.${mine?' Tekan + Belanja, atau pasang Apple Pay dalam Lagi › Bot & tetapan.':''}</p>`)+`</div>`;
  if(rows.length)h+=`<div class="card"><div class="head"><h2>Corak belanja</h2><span class="note">terkumpul${bud?' · garis putus = bajet':''}</span></div>${fnHide()?'<p class="note">Jumlah disorok. Tekan ikon mata untuk tengok graf.</p>':finChart(rows,bud,dim)}</div>
   <div class="card"><div class="head"><h2>Hari paling banyak belanja</h2><span class="note">${DAYS[dw.indexOf(Math.max(...dw))]}</span></div><div class="dowc">${dw.map((v,i)=>`<div style="background:color-mix(in srgb,#5E8A72 ${Math.round(v/mx*60)+6}%,var(--glass2))">${DAYS[i].slice(0,3)}<b>${fnHide()?'••':Math.round(v)}</b></div>`).join('')}</div></div>`;
  return h+`<p class="note">Semua belanja disimpan dalam tab ${P==='s'?'TRX SYAFIQ':'TRX MIRA'} dalam Sheet SPENDING. Tekan ✎ Edit pada kad Terkini untuk batalkan satu belanja (baris ditanda BATAL, tak dipadam).</p>`}

function more2Click(b,d,R,v,num,who){
  if(d.ibscan){const id=d.ibscan;(W.scan=W.scan||{})[id]=1;wcall('tg_scan',{id}).then(j=>{const D=wdoc('inbox',{items:[]}),k=(D.items||[]).findIndex(z=>z.id===id);if(k>=0&&j.item&&D.items[k].raw)D.items[k]=j.item;delete W.scan[id];if(j.queued)toast('Dihantar ke Mac mini. Hasil masuk sendiri dalam beberapa minit.');if(window.HS&&HS.pullNow)HS.pullNow();render(true)}).catch(e=>{delete W.scan[id];toast(e&&e.message&&!/tindakan/.test(e.message)?e.message:'Tak dapat scan. Backend mungkin belum dikemas kini.');render(true)});return R()}
  if(d.wkgen){const D=wdoc('menu',{plan:{},items:[]});weekGen(D);wsave('menu');return R()}
  if(d.wksel!=null){const c=document.querySelector('.wkcar'),sl=c?c.scrollLeft:0;W.wksel=+d.wksel;const r=R(),fix=()=>{const m=document.querySelector('.wkcar');if(m)m.scrollLeft=sl};fix();requestAnimationFrame(fix);return r}
  if(d.wkswap){const D=wdoc('menu',{plan:{},items:[]});weekSwap(D,+d.wkswap);wsave('menu');return R()}
  if(d.pantry){const D=wdoc('menu',{plan:{},items:[]});D.pantry=D.pantry||[];const k=D.pantry.indexOf(d.pantry);k>=0?D.pantry.splice(k,1):D.pantry.push(d.pantry);wsave('menu');return R()}
  if(d.grocery){const G=groceryList(menuDoc()).filter(g=>!g.have),C=S.lists.checklist=S.lists.checklist||{title:'Checklist',items:[]};C.items=C.items||[];let n=0;G.forEach(g=>{const nm='Beli: '+g.label;if(!C.items.some(z=>z.n===nm&&!z.done)){C.items.push({n:nm,done:false,for:''});n++}});if(n)save('lists','checklist');toast(n?n+' barang masuk Checklist.':'Semua dah ada dalam Checklist.');return R()}
  if(d.cooked){const D=wdoc('menu',{plan:{},items:[]}),x=(D.items||[])[+d.cooked];if(x){x.c=(x.c||0)+1;x.last=TODAY;wsave('menu');const t=new Date(),id='meal-'+t.getFullYear()+'-'+pad(t.getMonth()+1),M=wdoc(id,{d:{}});M.d=M.d||{};M.d[t.getDate()]=who()==='Syafiq'?'apak':'bonda';wsave(id);toast('Ditanda dah masak. Tracker makan hari ini diisi.');if(typeof frAfterCook==='function'){frAfterCook(x);if(W.frcook)W.mtab=''}}return R()}
  if(d.tview){W.tv=d.tview;W.topen=null;try{localStorage.setItem('tview',W.tv)}catch(_){}return R()}
  if(d.topen!=null){W.topen=+d.topen<0?null:+d.topen;window.scrollTo(0,0);return R()}
  if(d.ibno){IBGONE.add(d.ibno);try{localStorage.setItem('hs:ibgone',JSON.stringify([...IBGONE].slice(-60)))}catch(e){}const D=wdoc('inbox',{items:[]});D.items=(D.items||[]).filter(x=>x.id!==d.ibno);wsave('inbox');return R()}
  if(d.ibok){const D=wdoc('inbox',{items:[]}),x=(D.items||[]).find(z=>z.id===d.ibok);if(!x)return R();const msg=ibAccept(x);if(msg==null){toast('Tak dapat terima: maklumat tak cukup (contoh tiada jumlah).');return true}if((x.f||{}).type!=='belanja'){D.items=D.items.filter(z=>z.id!==d.ibok);wsave('inbox')}toast(msg);return R()}
  if(d.tgok){const[id,...t]=d.tgok.split('|');wcall('tg_allow',{id,title:t.join('|')}).then(()=>{toast('Chat dibenarkan.');render()}).catch(()=>toast('Tak berjaya. Cuba lagi.'));return true}
  if(d.tgno){wcall('tg_allow',{id:d.tgno,off:true}).then(()=>{toast('Chat dibuang.');render()}).catch(()=>toast('Tak berjaya. Cuba lagi.'));return true}
  if(d.setkid){const k=v('wf-kid');if(k.length<4){toast('Kod anak sekurang-kurangnya 4 aksara.');return true}wcall('setkid',{kid:k}).then(()=>{W.info=null;toast('Kod anak disimpan.');render(true)}).catch(e=>toast(e&&e.message&&!/tindakan/.test(e.message)?e.message:'Backend belum dikemas kini.'));return true}
  if(d.setpin){const k=v('wf-pin'),me=wmyP();if(!me||k.length<4){toast('Password sekurang-kurangnya 4 aksara.');return true}whash(k).then(h=>{const D=wdoc('pins',{});D[me]=h;wsave('pins');toast('Password Finance disimpan.');render(true)});return true}
  if(d.unlock){const P=d.unlock;whash(v('wf-unl')).then(h=>{if(h===(WL().pins||{})[P]){(W.unl=W.unl||{})[P]=true;render(true)}else toast('Password salah.')});return true}
  if(d.paykey){wcall('paykey').then(j=>{W.pay=j.key;render(true)}).catch(()=>toast('Backend belum dikemas kini.'));return true}
  if(d.trxvoid){const P=wmyP();wcall('trx_void',{owner:P,row:+d.trxvoid}).then(()=>{W.trx={};toast('Belanja dibatalkan.');render(true)}).catch(()=>toast('Tak berjaya. Cuba lagi.'));return true}
  if(d.accdel){const P=wmyP(),D=wdoc('fin-'+P,{budget:{},accounts:[]});(D.accounts||[]).splice(+d.accdel,1);wsave('fin-'+P);return R()}
  if(d.wsave==='trx'||d.wsave==='bud'||d.wsave==='acc'){const P=wmyP(),k=d.wsave;if(!P)return true;
    if(k==='bud'){const D=wdoc('fin-'+P,{budget:{},accounts:[]});D.budget={};WFC.forEach((c,i)=>{const x=num(v('wf-b'+i));if(x)D.budget[c]=x});wsave('fin-'+P);W.form=null;return R()}
    const n=v('wf-n'),raw=v('wf-amt'),a=parseFloat(raw.replace(/[^0-9.\-]/g,''));if(!n||!isFinite(a)){toast('Isi nama dan jumlah.');return true}
    if(k==='acc'){const D=wdoc('fin-'+P,{budget:{},accounts:[]});D.accounts=D.accounts||[];D.accounts.push({n,bal:a});wsave('fin-'+P);W.form=null;return R()}
    if(a<=0){toast('Jumlah mesti lebih dari 0.');return true}const c=v('wf-cat');W.form=null;
    wcall('trx_add',{owner:P,rid:'app-'+newId(),row:{item:n,amt:a,cat:c==='Auto'?'':c,acc:v('wf-acc'),src:'App'}}).then(()=>{W.trx={};toast('Belanja direkod.');render(true)}).catch(()=>toast('Tak dapat rekod. Backend mungkin belum dikemas kini.'));return R()}
  return false}

/* ---------- Buku resepi: menu mingguan auto + senarai barang (dikira dalam app, tiada token) ---------- */
/* 15 Dis 2026 (Mira): menu minggu dipilih ikut bahan CEPAT ROSAK (sayur, tenusu, santan, tauhu, herba). Ayam / daging / seafood
   boleh beli banyak dan beku, jadi TAK dikira bila mencari bahan dikongsi (WMEAT). */
const WFRESH=/kobis|kubis|sawi|bayam|kangkung|selada|tomato|timun|lobak|kacang (panjang|buncis|pis)|buncis|terung|brokoli|kembang kol|bendi|cendawan|enoki|shiitake|shimeji|tauge|daun|salad|santan|krim|tauhu|tofu|tempe|susu|keju|cheese|yogurt|avokado|cili (padi|api|merah|hijau)|lada benggala|capsicum|zucchini|zukini|kentang|labu|peria|petola|jagung manis|limau|serai|kesum|kantan|petai|kimchi/i,
  WMEAT=/ayam|daging|lembu|kambing|ikan|udang|sotong|kerang|ketam|tuna|salmon|siakap|kembong|tenggiri|sosej|bebola|kek ikan|bacon|ham\b/i;
const ingKey=n=>String(n||'').toLowerCase().replace(/[0-9½¼¾\/.,()+-]/g,' ').replace(/\b(biji|sudu|besar|kecil|teh|makan|cawan|gram|g|kg|ml|liter|l|ulas|batang|helai|keping|ekor|inci|ikat|tin|paket|peket|sedikit|secukup|rasa|segar|dihiris|dicincang|dipotong|ditumbuk|kisar|dan|atau|untuk|yang)\b/g,' ').replace(/\s+/g,' ').trim().split(' ').slice(0,2).join(' ');
/* 15 Dis 2026 (Mira, kali 2): bahan dikongsi = SAYUR + KEJU sahaja (susah beli sikit). Santan / krim / susu dijual pek kecil, tak dikira. */
const WSHARE=/kobis|kubis|sawi|bayam|kangkung|selada|tomato|timun|lobak|kacang (panjang|buncis|pis)|buncis|terung|brokoli|kembang kol|bendi|cendawan|enoki|shiitake|shimeji|tauge|daun (bawang|ketumbar|kari|kesum|sup|selasih|limau)|ketumbar|pasli|parsli|parsley|salad|lettuce|cili (padi|api|merah|hijau)|lada benggala|capsicum|paprika segar|zucchini|zukini|kentang|keledek|labu|peria|petola|jagung manis|serai|kesum|kantan|petai|avokado|keju|cheese|mozzarella|cheddar|parmesan/i;
const freshKeys=x=>[...new Set((x.ing||[]).filter(g=>WSHARE.test(g.n)&&!WMEAT.test(g.n)&&!/serbuk|kering|sos |pes /i.test(g.n)).map(g=>ingKey(g.n)).filter(Boolean))];
const weekStartIso=()=>iso(wWeek()[0]);
const cookable=D=>(D.items||[]).filter(x=>x.n&&x.cat!=='Makan luar');
/* 15 Dis 2026 (Mira, kali 2): SETIAP hari jenis masakan berlainan (tiada dua hari sama jenis dalam seminggu bila resepi cukup,
   tak pernah berturut-turut); Melayu, Western dan Fusion mesti ada. SATU hari mee / pasta, hari lain nasi / lauk dengan nasi.
   Bahan dikongsi = sayur + keju (freshKeys). Bukan sarapan, snek, kuih, roti, meal prep. */
const WNOOD=/\b(mee|mi|maggi|pasta|spaghetti|makaroni|macaroni|udon|ramen|kuey ?teow|bihun|laksa|lasagna|fettuccine|penne|soba|tteokbokki)\b/i,
  WNOTMAIN=/nugget|burger|wrap|roti|bagel|muffin|pizza|piza|pankek|pancake|waffle|biskut|keropok|\boat|\bbar\b|kek|brownie|aiskrim|puding|\bsos\b|\bstok|kiub|meal prep|jeruk|sambal belacan|\bair\b|\bdip\b|keripik|toast|sandwich|ciabatta|quiche|hash brown|hot pocket|taco|luncheon|\bham\b|telur (rebus|rendam|perap)|minyak|perapan|\bpes\b|hirisan|dumpling|sous vide|kentang (air fryer|baby)|cawan|beku|freezer|kit\b|cube/i,
  wCuis=x=>{const j=String((x||{}).jenis||'');return/fusion/i.test(j)?'Fusion':/melayu/i.test(j)&&!/cina/i.test(j)?'Melayu':/western|barat/i.test(j)?'Western':/korea/i.test(j)?'Korea':/jepun/i.test(j)?'Jepun':/cina/i.test(j)?'Cina':/thai/i.test(j)?'Thai':/arab|turki|timur tengah|mediterranean/i.test(j)?'Timur Tengah':/indian|india/i.test(j)?'India':/indonesia/i.test(j)?'Indonesia':''},
  WMUST=['Melayu','Western','Fusion'],
  wDinner=D=>cookable(D).filter(x=>!['Kuih & manis','Anak-anak'].includes(x.cat)&&!WNOTMAIN.test(x.n)&&wCuis(x)&&(x.ing||[]).length),
  wNood=x=>WNOOD.test(x.n);
function weekScore(c,picks,prev){const have={};picks.forEach(p=>freshKeys(p).forEach(k=>have[k]=(have[k]||0)+1));let sh=0;freshKeys(c).forEach(k=>{if(have[k])sh+=have[k]%2?3:1});
  const cu=wCuis(c),cs=picks.map(wCuis);return sh+(prev.includes(c.n)?-4:0)+(!c.c?1:0)-(cs.includes(cu)?20:0)+(WMUST.includes(cu)&&!cs.includes(cu)?6:0)+Math.random()*.9}
function weekOrder(L){const out=[],rest=L.slice();while(rest.length){const last=out.length?wCuis(out[out.length-1]):'',k=rest.findIndex(x=>wCuis(x)!==last);out.push(rest.splice(k<0?0:k,1)[0])}return out}   // jenis sama tak berturut-turut
function weekGen(D){const pool=wDinner(D),start=weekStartIso(),prev=D.week&&D.week.start!==start?(D.week.names||[]):(D.prevWeek||[]);
  if(D.week&&D.week.start!==start)D.prevWeek=D.week.names||[];
  const nood=pool.filter(wNood),rice=pool.filter(x=>!wNood(x)),fresh=nood.filter(x=>!prev.includes(x.n)),n0=(fresh.length?fresh:nood)[Math.floor(Math.random()*(fresh.length||nood.length))],picks=n0?[n0]:[];
  while(picks.length<7){const rest=rice.filter(x=>!picks.includes(x));if(!rest.length)break;picks.push(rest.map(c=>[weekScore(c,picks,prev),c]).sort((a,b)=>b[0]-a[0])[0][1])}
  const r=weekOrder(picks.filter(x=>x!==n0)),at=Math.min(3,r.length);if(n0){let k=at;for(let j=0;j<=r.length;j++){const t=(at+j)%(r.length+1);if(wCuis(r[t-1])!==wCuis(n0)&&wCuis(r[t])!==wCuis(n0)){k=t;break}}r.splice(k,0,n0)}   // mee / pasta di tengah minggu
  D.week={start,names:r.map(x=>x.n).concat(Array(7).fill('')).slice(0,7)}}
function weekSwap(D,i){const w=D.week;if(!w)return;const pool=wDinner(D),f=n=>pool.find(x=>x.n===n),old=f(w.names[i]),nd=old?wNood(old):!w.names.some(n=>f(n)&&wNood(f(n))),
    cur=w.names.filter((n,k)=>n&&k!==i),picks=cur.map(f).filter(Boolean),nb=[w.names[i-1],w.names[i+1]].map(f).filter(Boolean).map(wCuis),
    rest=pool.filter(x=>!w.names.includes(x.n)&&wNood(x)===nd&&!nb.includes(wCuis(x)));
  if(!rest.length){toast('Tiada resepi lain yang sesuai dalam buku resepi.');return}
  w.names[i]=rest.map(c=>[weekScore(c,picks,D.prevWeek||[]),c]).sort((a,b)=>b[0]-a[0])[0][1].n}
function weekCard(D){const pool=cookable(D),w=D.week&&D.week.start===weekStartIso()?D.week:null,wk=wWeek();
  if(pool.length<3)return`<div class="card per"><span class="stk s1">${wfood('nasi',42)}</span><div class="head"><h2>Menu minggu ini</h2></div>${wparade('mee,sup,ayam,sayur,kek')}<p class="note">Tambah sekurang-kurangnya 3 resepi dalam buku resepi, dan app akan cadang menu seminggu yang kongsi bahan supaya tak membazir.</p></div>`;
  if(!w)return`<div class="card per"><span class="stk s1">${wfood('nasi',42)}</span><div class="head"><h2>Menu minggu ini</h2><button class="sedit" data-wkgen="1">Cadang menu</button></div>${wparade('mee,sup,ayam,sayur,kek')}<p class="note">Belum ada menu untuk minggu ni. Tekan Cadang menu.</p></div>`;
  /* 15 Dis 2026 (Mira): gaya kad Menu hari ini. Atas = preview besar hari yang ditekan (tekan = pop-out resepi);
     bawah = slide gambar dengan hari di bawah setiap gambar. Hari lepas yang kosong disorok. */
  const T=wk.map((d,i)=>({d,i,n:w.names[i]})).filter(t=>t.n||iso(t.d)>=TODAY),rx=n=>{const k=(D.items||[]).findIndex(z=>z.n===n);return k>=0?[k,D.items[k]]:[-1,null]};
  let sel=T.find(t=>t.i===W.wksel)||T.find(t=>t.n&&iso(t.d)>=TODAY)||T[0];
  const th=(t,x,sz)=>t.n?mThumb({n:t.n,f:t.n+' '+((x||{}).cat||''),img:x&&x.img},sz):mThumb({f:'bowl'},sz);
  let hero='';if(sel){const[k,x]=rx(sel.n),dl=`${DAYS[sel.d.getDay()]}, ${sel.d.getDate()} ${MN[sel.d.getMonth()]}${iso(sel.d)===TODAY?' · hari ni':''}`;
    hero=sel.n?`<div class="mtop wktop"><span class="mlab">${dl}</span><button class="mbig wkbig glassf" ${k>=0?`data-rpop="${k}"`:''} aria-label="Buka resepi ${esc(sel.n)}">${th(sel,x,120)}</button><span class="cute mname">${esc(sel.n)}</span><span class="note">${x&&!x.c?'resepi baru · ':''}${esc((x||{}).cat||'')}</span><div class="wkbtn">${k>=0?`<button class="btn" data-rpop="${k}">Buka resepi</button>`:''}<button class="btn ghost" data-wkswap="${sel.i}">Tukar menu</button></div></div>`
     :`<div class="mtop wktop"><span class="mlab">${dl}</span><div class="mbig wkbig glassf">${th(sel,null,120)}</div><span class="cute mname">Belum ada menu</span><div class="wkbtn"><button class="btn" data-wkswap="${sel.i}">Pilih menu</button></div></div>`}
  return`<div class="card per mcarc"><span class="stk s1">${wfood('nasi',42)}</span><div class="head"><h2>Menu minggu ini</h2><button class="sedit" data-wkgen="1">Cadang semula</button></div>${hero}<div class="mcar wkcar" role="list">`+
   T.map(t=>{const[,x]=rx(t.n),on=sel&&t.i===sel.i,td=iso(t.d)===TODAY;return`<div class="mci" role="listitem"><button class="glassf mcf ${on?'on':''}" data-wksel="${t.i}" aria-pressed="${on}" aria-label="${esc(DAYS[t.d.getDay()])}: ${esc(t.n||'kosong')}"><span class="mth">${th(t,x,62)}</span><b>${esc(t.n||'kosong')}</b></button><span class="wkday ${td?'td':''} ${on?'on':''}">${DAYS[t.d.getDay()].slice(0,3)}<b>${t.d.getDate()}</b></span></div>`}).join('')+
   `</div><p class="note mhint">${T.length>3?'Seret ke tepi · ':''}tekan gambar untuk tengok menu hari tu. Dikira dalam app, tiada token.</p></div>`}
function groceryList(D){const w=D.week&&D.week.start===weekStartIso()?D.week:null;if(!w)return[];const pool=cookable(D),m={},pan=D.pantry||[];
  w.names.forEach(n=>{const x=pool.find(z=>z.n===n);if(!x)return;(x.ing||[]).forEach(g=>{const k=ingKey(g.n);if(!k||WSTAPLE.test(String(g.n||'').trim()))return;const e=m[k]=m[k]||{k,name:g.n,qs:[],rc:new Set(),p:false};if(g.q)e.qs.push(g.q);e.rc.add(x.n);e.p=e.p||!!g.p||WFRESH.test(g.n)})});
  return Object.values(m).map(e=>({k:e.k,p:e.p,n:e.rc.size,have:pan.includes(e.k),label:e.name.replace(/^\s*[0-9½¼¾\/.]+\s*(g|kg|ml|biji|ulas|batang|cawan|sudu besar|sudu kecil|sudu teh|sudu makan|helai|keping|ekor|ikat|tin)?\s*/i,'').replace(/^./,c=>c.toUpperCase())+(e.qs.length?' ('+e.qs.join(' + ')+')':'')})).sort((a,b)=>(b.p-a.p)||a.label.localeCompare(b.label))}
function groceryCard(D){const G=groceryList(D);if(!G.length)return'';const need=G.filter(g=>!g.have),have=G.filter(g=>g.have);
  return`<div class="card per"><span class="stk s1">${wfood('sayur',42)}</span><span class="stk s2">${wstk('heart')}</span><div class="head"><h2>Barang dapur minggu ini</h2><button class="sedit" data-grocery="1">Masuk Checklist</button></div>`+
   need.map(g=>`<div class="row"><span class="nm">${esc(g.label)}<small>${g.p?'segar · ':''}${g.n>1?'guna dalam '+g.n+' resepi':g.p?'guna sekali sahaja minggu ni':'1 resepi'}</small></span><button class="sedit" data-pantry="${esc(g.k)}">Dah ada</button></div>`).join('')+
   (have.length?`<p class="dayh">Sentiasa ada di rumah</p><div class="ings">${have.map(g=>`<button class="sedit" data-pantry="${esc(g.k)}">${esc(g.label)} ×</button>`).join('')}</div>`:'')+
   `<p class="note">Bahan asas dapur (bawang, halia, kicap, sos, minyak, beras) tak disenaraikan. Bahan segar yang "guna sekali sahaja" mungkin berlebih. Tekan Tukar pada menu untuk cari resepi yang guna bahan sama.</p></div>`}


/* ================= Buku resepi dari link (27 Nov 2026) =================
   Tampal link dari mana-mana platform: kad terus muncul (tiada token). Kalau mod "Mac mini isi bahan", resepi ditanda st:'q';
   Mac mini (recipe_read.py) ambil kapsyen, transkrip suara dan teks skrin tanpa token, kemudian Haiku susun bahan (token rendah)
   dan tulis terus ke resepi yang sama ikut id. st: 'q' beratur, 'x' tak lengkap, '' siap. */
const RSRC=[['TikTok',/tiktok\./],['Instagram',/instagram\./],['Facebook',/facebook\.|fb\.watch|fb\.com/],['YouTube',/youtube\.|youtu\.be/],['Threads',/threads\./],['X',/twitter\.|\/\/x\.com/],['Pinterest',/pinterest\.|pin\.it/]];
const rsrc=u=>{const h=String(u||'').toLowerCase();return(RSRC.find(z=>z[1].test(h))||['Web'])[0]};
const rurl=t=>{const m=String(t||'').match(/https?:\/\/[^\s<>"']+/i);return m?m[0].replace(/[).,!?]+$/,''):''};
const rimg=(u,c)=>/^(https:\/\/|blob\/)/i.test(String(u||''))?`<img class="${c}" src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'';
const rkey=x=>x.id||x.n;
const rneed=x=>!!x.link&&x.cat!=='Makan luar'&&!(x.ing||[]).length;
const rkT=x=>(x.n+' '+(x.cat||'')+' '+(x.src||'')+' '+(x.ing||[]).map(g=>g.n).join(' ')).toLowerCase(),rk=x=>esc(rkT(x));
const rhid=x=>W.rq&&!rkT(x).includes(W.rq)?' hidden':'';
function rAdd(link){const D=wdoc('menu',{plan:{},items:[]});D.items=D.items||[];const dup=D.items.find(x=>x.link===link);
  if(dup){W.rsel=rkey(dup);toast('Link ni dah ada dalam buku resepi.');return}
  const auto=(D.rmode||'auto')==='auto',it={id:newId(),n:'Resepi dari '+rsrc(link),cat:'',ing:[],link,src:rsrc(link),note:'',by:(window.HS&&HS.who&&HS.who())||'',st:auto?'q':''};
  D.items.unshift(it);W.rsel=it.id;W.rq='';W.rf='';W.cat.menu='';wsave('menu');toast(auto?'Disimpan. Mac mini isi bahan dalam beberapa minit.':'Link disimpan dalam buku resepi.');
  wcall('og',{url:link}).then(j=>{const x=(menuDoc().items||[]).find(z=>z.id===it.id);if(!x||!j)return;let ch=false;
    const t=String(j.title||'').replace(/\s*[|–-]\s*(TikTok|Instagram|Facebook|YouTube).*$/i,'').trim();
    if(t&&!x.nu&&/^Resepi dari /.test(x.n)&&!/^(tiktok|instagram|facebook|youtube|log ?in|login|masuk)\b/i.test(t)){x.n=t.slice(0,80);ch=true}
    if(j.img&&!x.img){x.img=j.img;ch=true}
    if(ch){wsave('menu');render()}}).catch(()=>{})}
function rPaste(){const go=u=>{S.main='menu';W.mtab='';S.edit=false;S.person=null;S.fe=null;S.evf=null;try{localStorage.setItem('main','menu')}catch(_){}
    if(u){W.form=null;rAdd(u)}else{W.form={t:'rlink'};toast('Tiada link dalam clipboard. Tampal dalam kotak ni.')}
    render(true);setTimeout(()=>{const e=document.getElementById(u?'rbook':'wf-link');if(e){e.scrollIntoView({block:u?'start':'center'});if(!u)e.focus()}},80)};
  let p;try{p=navigator.clipboard.readText()}catch(_){p=Promise.reject()}
  p.then(t=>go(rurl(t))).catch(()=>go(''))}
/* 2 Dis 2026 (Mira): butang link besar di atas, cara masak (how), bahan yang hanya pautan kedai (n '?' / Shopee, u = pautan), screenshot asal (shot) */
const rUnk=g=>g.n==='?'||/shopee|lazada|tiktok shop|pautan /i.test(g.n);
const rHowTxt=x=>(x.how||[]).join('\n');
/* 15 Dis 2026 (Mira: pop-out serabut): kemudian minta gambar besar + tukar tempat: kiri = gambar besar 9:16 + cara masak; kanan = tajuk, link, nota + bahan; semua butang satu baris dalam kotak bawah. */
function rCardPop(x,i){const ing=x.ing||[],f=W.form,lo=wtok('lo'),out=x.cat==='Makan luar',how=x.how||[],unk=ing.filter(rUnk).length,
   sub=[x.cat,x.src,ing.length?ing.length+' bahan':out?'':x.st==='q'?'sedang dibaca':'bahan belum ada',x.c?'dimasak '+x.c+'×':out?'':'belum cuba',x.by].filter(Boolean).map(esc).join(' · ');
  let h=`<div class="rcard rpc" data-rk="${rk(x)}"${rhid(x)}><button class="rpx" data-rpop="" aria-label="Tutup">×</button><div class="rptop"><div class="rpL"><div class="rpth">${rimg(x.img,'rpimg')||`<span class="rpnop">${wfood(out?'kedai':x.n+' '+x.cat,62)}</span>`}${wkid()?'':`<button class="rpicb2" data-rpic="${esc(rkey(x))}" aria-label="${x.img?'Tukar gambar':'Tambah gambar'}">📷</button>`}</div>@@HOW@@</div>`+
   `<div class="rpR"><div class="rpinfo"><h3 class="cute">${x.fav?'♥ ':''}${esc(x.n)}</h3><small>${sub}${x.st==='q'?' ⏳':''} ${wtok(x.tok)}</small>`+
   (x.link?`<a class="rbig rplink" href="${esc(x.link)}" target="_blank" rel="noopener">▶ ${x.src||rsrc(x.link)!=='Web'?'Buka di '+esc(x.src||rsrc(x.link)):'Buka resepi asal'}</a>`:'')+
   (x.note?`<p class="note">${esc(x.note)}</p>`:'')+`</div>@@ING@@</div></div>`+
   (x.shot?`<details class="rshot"><summary>Tengok screenshot asal</summary>${rimg(x.shot,'rshotimg')}</details>`:'')+
   (x.st==='q'?`<p class="note">⏳ Mac mini sedang baca link ni (kapsyen, suara dan teks dalam video). Bahan masuk sendiri dalam beberapa minit.</p>`:'')+
   (x.st==='x'&&x.err?`<p class="note">⚠️ ${esc(x.err)}</p>`:'');
  if(f&&f.t==='rcap'&&f.i===i)return h.replace(/@@(HOW|ING)@@/g,'')+`<label class="fl full">Kapsyen atau senarai bahan<textarea class="txt" id="wf-cap" rows="6" maxlength="5000" placeholder="Salin kapsyen dari post tu dan tampal di sini"></textarea></label><div class="racts"><button class="sedit on" data-rcapq="${i}">Mac mini susun ${lo}</button><button class="sedit" data-rcapf="${i}">Setiap baris = satu bahan</button><button class="sedit" data-wcancel="1">Batal</button></div><p class="note">"Setiap baris = satu bahan" tak guna token: sesuai kalau kau tampal senarai bahan sahaja.</p></div>`;
  if(f&&f.t==='redit'&&f.i===i)return h.replace(/@@(HOW|ING)@@/g,'')+`<div class="form">${wfl('Nama',wIn('wf-n','',x.n))}${wfl('Kategori',wSel('wf-cat',WMCAT,x.cat||'Lain-lain'))}<label class="fl full">Bahan (satu baris satu bahan)<textarea class="txt" id="wf-ing" rows="7" maxlength="2500">${esc(ing.map(g=>(g.q?g.q+' ':'')+g.n).join('\n'))}</textarea></label>${unk?`<p class="note full">Baris bertanda ? atau "Produk Shopee" ialah bahan yang post asal tak namakan. Padam dan taip bahan sebenar, contoh: 3 sudu besar sos cili.</p>`:''}<label class="fl full">Cara masak (satu baris satu langkah)<textarea class="txt" id="wf-how" rows="7" maxlength="3500" placeholder="Perap ayam 30 minit&#10;Tumis bawang sampai wangi">${esc(rHowTxt(x))}</textarea></label>${wfl('Link (pilihan)',wIn('wf-link','https://',x.link||''))}${wfl('Nota (pilihan)',wIn('wf-note','masa, harga',x.note))}</div>${wAct('redit')}</div>`;
  const bL=`<div class="rpcol"><p class="dayh rsub">Bahan</p>`+(ing.length?`<ul class="rping">${ing.map(g=>rUnk(g)?`<li class="unk">❓ ${esc(ingQ(g.q)?ingQ(g.q)+' ':'')}bahan tak dinamakan${g.u?` · <a href="${esc(g.u)}" target="_blank" rel="noopener">kedai</a>`:''}</li>`:`<li class="${g.p?'fresh':''}">${ingQ(g.q)?`<b>${esc(ingQ(g.q))}</b> `:''}${esc(g.n)}</li>`).join('')}</ul>`:`<p class="note">Bahan belum ada.</p>`)+
   (unk?`<p class="note runk">${unk} bahan tak dinamakan. <button class="lk" data-wform="redit|${i}">Isi nama</button></p>`:'')+
   (x.st==='q'?`<button class="sedit rpsm" data-rstop="${i}">Batal baca</button>`:rneed(x)?`<button class="sedit rpsm" data-rread="${i}">${x.st==='x'?'Cuba lagi':'Mac mini baca bahan'} ${lo}</button><button class="sedit rpsm" data-wform="rcap|${i}">Tampal kapsyen</button>`:'')+`</div>`,
   bR=`<div class="rpcol"><p class="dayh rsub">Cara masak</p>`+(how.length?`<ol class="rhow">${how.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`:`<p class="note">Belum ada. <button class="lk" data-wform="redit|${i}">Tulis sendiri</button>${x.link&&rsrc(x.link)!=='Threads'&&ing.length&&x.st!=='q'?` atau <button class="lk" data-rread="${i}">Mac mini baca semula ${lo}</button>`:''}</p>`)+
   (x.via?`<p class="note rpvia">Dibaca dari: ${esc(x.via)}</p>`:'')+`</div>`;
  h=h.replace('@@HOW@@',bR).replace('@@ING@@',bL);return h+`<div class="rpbar"><button data-setmenu="${i}">🍽<span>Menu hari ini</span></button>${out?'':`<button data-cooked="${i}">✓<span>Dah masak</span></button>`}<button class="${x.fav?'on':''}" data-rfav="${i}" aria-pressed="${!!x.fav}">♥<span>Favourite</span></button><button data-wform="redit|${i}">✎<span>Edit</span></button>${S.edit?`<button class="rpdel" data-wdel="menu|${i}" aria-label="Buang ${esc(x.n)}">×<span>Buang</span></button>`:''}</div></div>`}
function rCard(x,i,open,pop){if(pop)return rCardPop(x,i);const ing=x.ing||[],f=W.form,lo=wtok('lo'),out=x.cat==='Makan luar',
   sub=[x.cat,x.src,ing.length?ing.length+' bahan':out?'':x.st==='q'?'sedang dibaca':'bahan belum ada',x.c?'dimasak '+x.c+'×':out?'':'belum cuba',x.by].filter(Boolean).map(esc).join(' · ');
  let h=`<div class="rcard" data-rk="${rk(x)}"${rhid(x)}><button class="rhead" ${pop?'data-rpop=""':`data-rsel="${i}"`} aria-expanded="${!!open}">${rimg(x.img,'hth')||wfood(out?'kedai':x.n+' '+x.cat,42)}<span class="nm"><span class="cute">${x.fav?'♥ ':''}${esc(x.n)}</span><small>${sub}</small></span>${x.st==='q'?'<span class="qtag">⏳</span>':''}${wtok(x.tok)}${pop?'<span class="sedit">Tutup</span>':`<span class="chev">${open?'▾':'▸'}</span>`}</button>`;
  if(!open)return h+'</div>';
  const how=x.how||[],unk=ing.filter(rUnk).length;
  h+=`<div class="rbody">`+(x.link?`<a class="rbig" href="${esc(x.link)}" target="_blank" rel="noopener">▶ Buka resepi asal${x.src||rsrc(x.link)!=='Web'?' di '+esc(x.src||rsrc(x.link)):''}</a>`:'')+
   (wkid()?'':`<button class="btn ghost rpicb" data-rpic="${esc(rkey(x))}">📷 ${x.img?'Tukar gambar':'Tambah gambar'}</button>`)+(x.shot?`<details class="rshot"><summary>Tengok screenshot asal</summary>${rimg(x.shot,'rshotimg')}</details>`:'')+(x.st==='q'?`<p class="note">⏳ Mac mini sedang baca link ni (kapsyen, suara dan teks dalam video). Bahan masuk sendiri dalam beberapa minit.</p>`:'')+
   (x.st==='x'&&x.err?`<p class="note">⚠️ ${esc(x.err)}</p>`:'')+
   (ing.length?`<p class="dayh rsub">Bahan</p><div class="ings">${ing.map(g=>rUnk(g)?`<span class="unk">❓ ${esc(ingQ(g.q)?ingQ(g.q)+' ':'')}bahan tak dinamakan${g.u?` · <a href="${esc(g.u)}" target="_blank" rel="noopener">tengok kedai</a>`:''}</span>`:`<span class="${g.p?'fresh':''}">${esc(ingQ(g.q)?ingQ(g.q)+' ':'')}${esc(g.n)}</span>`).join('')}</div>`:'')+
   (unk?`<p class="note runk">${unk} bahan hanya ditulis sebagai link kedai dalam post asal. <button class="lk" data-wform="redit|${i}">Isi nama bahan sebenar</button></p>`:'')+
   (how.length?`<p class="dayh rsub">Cara masak</p><ol class="rhow">${how.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`:ing.length&&x.st!=='q'&&x.cat!=='Makan luar'?`<p class="note">Cara masak belum ada. <button class="lk" data-wform="redit|${i}">Tulis sendiri</button>${x.link&&rsrc(x.link)!=='Threads'?` atau <button class="lk" data-rread="${i}">Mac mini baca semula ${wtok('lo')}</button>`:''}</p>`:'')+
   (x.note?`<p class="note">${esc(x.note)}</p>`:'')+(x.via?`<p class="note">Dibaca dari: ${esc(x.via)}</p>`:'');
  if(f&&f.t==='rcap'&&f.i===i)return h+`<label class="fl full">Kapsyen atau senarai bahan<textarea class="txt" id="wf-cap" rows="6" maxlength="5000" placeholder="Salin kapsyen dari post tu dan tampal di sini"></textarea></label><div class="racts"><button class="sedit on" data-rcapq="${i}">Mac mini susun ${lo}</button><button class="sedit" data-rcapf="${i}">Setiap baris = satu bahan</button><button class="sedit" data-wcancel="1">Batal</button></div><p class="note">"Setiap baris = satu bahan" tak guna token: sesuai kalau kau tampal senarai bahan sahaja.</p></div></div>`;
  if(f&&f.t==='redit'&&f.i===i)return h+`<div class="form">${wfl('Nama',wIn('wf-n','',x.n))}${wfl('Kategori',wSel('wf-cat',WMCAT,x.cat||'Lain-lain'))}<label class="fl full">Bahan (satu baris satu bahan)<textarea class="txt" id="wf-ing" rows="7" maxlength="2500">${esc(ing.map(g=>(g.q?g.q+' ':'')+g.n).join('\n'))}</textarea></label>${unk?`<p class="note full">Baris bertanda ? atau "Produk Shopee" ialah bahan yang post asal tak namakan. Padam dan taip bahan sebenar, contoh: 3 sudu besar sos cili.</p>`:''}<label class="fl full">Cara masak (satu baris satu langkah)<textarea class="txt" id="wf-how" rows="7" maxlength="3500" placeholder="Perap ayam 30 minit&#10;Tumis bawang sampai wangi">${esc(rHowTxt(x))}</textarea></label>${wfl('Link (pilihan)',wIn('wf-link','https://',x.link||''))}${wfl('Nota (pilihan)',wIn('wf-note','masa, harga',x.note))}</div>${wAct('redit')}</div></div>`;
  return h+`<div class="racts"><button class="sedit" data-setmenu="${i}">Jadi menu hari ini</button>${out?'':`<button class="sedit" data-cooked="${i}">Dah masak</button>`}<button class="sedit ${x.fav?'on':''}" data-rfav="${i}" aria-pressed="${!!x.fav}">♥ Favourite</button>`+
   (x.st==='q'?`<button class="sedit" data-rstop="${i}">Batal baca</button>`:rneed(x)?`<button class="sedit" data-rread="${i}">${x.st==='x'?'Cuba lagi':'Mac mini baca bahan'} ${lo}</button><button class="sedit" data-wform="rcap|${i}">Tampal kapsyen</button>`:'')+
   `<button class="sedit" data-wform="redit|${i}">Edit</button>${S.edit?`<button class="del" data-wdel="menu|${i}" aria-label="Buang ${esc(x.n)}">×</button>`:''}</div></div></div>`}
/* 12 Dis 2026 (Mira: tekan kotak nampak glitch, tak buka): dulu butiran dibuka di ATAS grid, jadi bila dah skrol ia keluar di luar skrin dan grid melompat.
   Kini pop-out sama gaya evPop. Buka / tutup tanpa lukis semula page (gambar tak berkelip, kedudukan skrol kekal). */
function rPop(D){const i=W.rpop==null?-1:(D.items||[]).findIndex(x=>rkey(x)===W.rpop);if(i<0)return'';
  const o=document.querySelector('#rpop .evpbox'),y=o?o.scrollTop:0;if(y)queueMicrotask(()=>{const n=document.querySelector('#rpop .evpbox');if(n)n.scrollTop=y});
  return`<div class="evpov" id="rpop"><button class="evpbg" data-rpop="" aria-label="Tutup"></button><div class="evpbox" role="dialog" aria-label="${esc(D.items[i].n)}">${rCard(D.items[i],i,true,true)}</div></div>`}
function rBook(D,cat,f){if(!W.rv){try{W.rv=localStorage.getItem('rview')||'grid'}catch(_){W.rv='grid'}}
  const rf=W.rf||'',grid=W.rv==='grid',mode=D.rmode||'auto',all=(D.items||[]).map((x,i)=>[x,i]),
   list=all.filter(([x])=>(!cat||x.cat===cat)&&(rf==='nak'?!x.c&&x.cat!=='Makan luar':rf==='dah'?x.c>0:rf==='fav'?!!x.fav:true)),
   need=list.filter(([x])=>rneed(x)),rest=list.filter(([x])=>!rneed(x)),sel=W.rsel,isSel=x=>sel!=null&&rkey(x)===sel;
  let h=`<div class="card rtg"><div class="head"><h2>Tambah resepi baru</h2></div><p class="note">Hantar link ke Telegram Home Syafiq. Mac mini baca dan resepi masuk sini sendiri.</p><div class="rtgrow"><input class="txt" id="rtg-link" type="url" inputmode="url" autocomplete="off" placeholder="Tampal link TikTok, Instagram, Facebook, YouTube" aria-label="Link resepi"><button class="sedit on" data-rtg="1">✈ Hantar ke Telegram</button></div></div>`+`<div class="card" id="rbook"><div class="head"><h2>Buku resepi</h2><button class="sedit on" data-rpaste="1">＋ Link</button><button class="sedit" data-wform="recipe">+ Tulis</button></div>`+
   (f&&f.t==='rlink'?`<label class="fl full">Link resepi<input class="txt" id="wf-link" type="url" inputmode="url" autocomplete="off" placeholder="TikTok, Instagram, Facebook, YouTube, blog"></label><div class="racts" style="margin:8px 0"><button class="sedit on" data-rlinkok="1">Simpan</button><button class="sedit" data-wcancel="1">Batal</button></div>`:'')+
   (f&&f.t==='recipe'?`<div class="form">${wfl('Nama',wIn('wf-n','cth Ayam goreng berempah'))}${wfl('Kategori',wSel('wf-cat',WMCAT,cat||'Ayam'))}${wfl('Link video (pilihan)',wIn('wf-link','https://'))}<label class="fl full">Bahan (satu baris satu bahan)<textarea class="txt" id="wf-ing" rows="5" maxlength="1500" placeholder="1/2 biji kobis&#10;300g ayam&#10;2 ulas bawang putih"></textarea></label><label class="fl full">Cara masak (pilihan, satu baris satu langkah)<textarea class="txt" id="wf-how" rows="5" maxlength="3500" placeholder="Perap ayam 30 minit&#10;Tumis bawang sampai wangi"></textarea></label>${wfl('Nota (pilihan)',wIn('wf-note','masa, harga'))}</div>${wAct('recipe')}`:'');
  if(!all.length)return h+`<p class="note">Belum ada resepi. Copy link resepi dari TikTok, Instagram, Facebook atau YouTube, kemudian tekan ＋ Link. Tekan + Tulis untuk taip sendiri.</p></div>`;
  h+=`<div class="rtool"><input class="txt" id="rsearch" type="search" autocomplete="off" placeholder="Cari nama atau bahan" value="${esc(W.rq||'')}" aria-label="Cari resepi"><div class="vsw" role="group" aria-label="Cara paparan"><button data-rview="grid" aria-pressed="${grid}">Kotak</button><button data-rview="list" aria-pressed="${!grid}">List</button></div></div>`+
   `<div class="chips">${[['','Semua'],['nak','Nak cuba'],['dah','Dah cuba'],['fav','♥ Favourite']].map(c=>`<button class="pill" data-rf="${c[0]}" aria-pressed="${rf===c[0]}">${c[1]}</button>`).join('')}</div>`;
  if(need.length)h+=`<p class="dayh">Belum lengkap <small class="note">${need.length} link tanpa bahan</small></p>`+need.map(([x,i])=>rCard(x,i,isSel(x))).join('');
  if(need.length&&rest.length)h+=`<p class="dayh">Resepi</p>`;
  if(!list.length)h+=`<p class="note">Tiada resepi dalam pilihan ni.</p>`;
  if(grid)h+=`<div class="tgrid rgrid">${rest.map(([x,i])=>`<button class="ttile rtile" data-rpop="${i}" data-rk="${rk(x)}"${rhid(x)} style="background:${WCOVER[i%4]}" aria-label="Buka ${esc(x.n)}">${rimg(x.img,'cimg')||`<span class="rnop">${wstk(['sparkle','heart','star','flower'][i%4])}</span><span class="rfood">${wfood(x.cat==='Makan luar'?'kedai':x.n+' '+x.cat,62)}</span>`}${x.src?`<span class="tst">${esc(x.src)}</span>`:''}${x.fav?'<span class="rfav">♥</span>':''}<span class="tnm"><b>${esc(x.n)}</b><small>${esc(x.cat||'')}${(x.ing||[]).length?' · '+x.ing.length+' bahan':''}</small></span></button>`).join('')}</div>`;
  else h+=rest.map(([x,i])=>rCard(x,i,isSel(x))).join('');
  const om=!!W.open.rmodebox;
  return h+`<button class="row trow rmodeh" data-wopen="rmodebox" aria-expanded="${om}"><span class="nm">Tetapan bila tampal link<small>${mode==='auto'?'Mac mini isi bahan':'Simpan link sahaja'}</small></span><span class="cd">${om?'▾':'▸'}</span></button>`+(!om?'':`<div class="chips"><button class="pill" data-rmode="auto" aria-pressed="${mode==='auto'}">Mac mini isi bahan ${wtok('lo')}</button><button class="pill" data-rmode="link" aria-pressed="${mode==='link'}">Simpan link sahaja</button></div>`+
   `<p class="note">${mode==='auto'?'Kad muncul terus, kemudian Mac mini baca kapsyen, suara dan teks video (tiada token) dan Claude susun bahan (token rendah, langganan sedia ada). Siap dalam 1 hingga 5 minit.':'Link disimpan dengan gambar dan tajuk sahaja, tiada token. Tekan "Mac mini baca bahan" pada mana-mana kad bila perlu.'}</p>`+
   `<p class="note tokleg">${wtok('lo')} token rendah ${wtok('mid')} sederhana ${wtok('hi')} tinggi · tiada bulat = tiada token</p>`)+`</div>`+(grid?rPop(D):'')}
function recipeClick(b,d,R,v){const D=()=>wdoc('menu',{plan:{},items:[]}),at=i=>(D().items||[])[+i],sv=()=>wsave('menu');let x;
  if(d.main)W.rpop=null;
  if(d.rpic){pickFile('photo-r|'+d.rpic);return true}   // 15 Dis: gambar resepi dari phone (resepi tanpa gambar)
  if('rpop' in d){x=d.rpop===''?null:at(d.rpop);W.rpop=x?rkey(x):null;if(W.form&&['redit','rcap'].includes(W.form.t))W.form=null;
    const o=document.getElementById('rpop');if(o)o.remove();if(x)document.getElementById('app').insertAdjacentHTML('beforeend',rPop(D()));return true}
  if(d.rpaste){rPaste();return true}
  if(d.rtg){const el=document.getElementById('rtg-link'),go=u=>{u=(u||'').trim();if(!/^https?:\/\//i.test(u)){toast('Tampal link resepi dulu.');if(el)el.focus();return}window.open('https://t.me/share/url?url='+encodeURIComponent(u),'_blank','noopener')};if(el&&el.value.trim())go(el.value);else if(navigator.clipboard&&navigator.clipboard.readText)navigator.clipboard.readText().then(t=>{if(el)el.value=(t||'').trim();go(t)},()=>go(''));else go('');return true}
  if(d.rlinkok){const u=rurl(v('wf-link'));if(!u){toast('Link tak sah. Mesti bermula dengan https://');return true}W.form=null;rAdd(u);return R()}
  if(d.rsel!=null){x=at(d.rsel);if(x){const k=rkey(x);W.rsel=W.rsel===k?null:k;W.form=null}return R()}
  if(d.rf!=null){W.rf=d.rf;return R()}
  if(d.rview){W.rv=d.rview;W.rpop=null;try{localStorage.setItem('rview',W.rv)}catch(_){}return R()}
  if(d.rmode){D().rmode=d.rmode;sv();return R()}
  if(d.rfav!=null){x=at(d.rfav);if(x){x.fav=!x.fav;sv()}return R()}
  if(d.rread!=null){x=at(d.rread);if(x){if(!x.id){x.id=newId();W.rsel=x.id;if(W.rpop!=null)W.rpop=x.id}x.st='q';x.err='';sv();toast('Beratur. Mac mini baca dalam beberapa minit.')}return R()}
  if(d.rstop!=null){x=at(d.rstop);if(x){x.st='';delete x.cap;sv()}return R()}
  if(d.rcapq!=null||d.rcapf!=null){x=at(d.rcapq!=null?d.rcapq:d.rcapf);const t=v('wf-cap');if(!x)return R();if(t.length<5){toast('Tampal kapsyen dulu.');return true}
    if(d.rcapq!=null){if(!x.id){x.id=newId();W.rsel=x.id;if(W.rpop!=null)W.rpop=x.id}x.cap=t.slice(0,5000);x.st='q';x.err='';toast('Beratur. Mac mini susun dalam beberapa minit.')}
    else{x.ing=t.split('\n').map(z=>z.replace(/^[\s•*\-–·]+/,'').replace(/^\d{1,2}[.)]\s+/,'').trim()).filter(z=>z.length>1&&!/:$/.test(z)).slice(0,40).map(z=>({n:z.slice(0,80),q:'',p:WFRESH.test(z)}));x.st='';x.err=''}
    W.form=null;sv();return R()}
  return false}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='rsearch'){W.rq=e.target.value.trim().toLowerCase();document.querySelectorAll('[data-rk]').forEach(el=>{el.hidden=!!W.rq&&!el.dataset.rk.includes(W.rq)})}});

/* ================= Anak: wallet belanja sekolah, jadual sekolah, beg esok (27 Nov 2026) =================
   Data dalam well/p-<anak> (tablet anak boleh baca dan tulis):
   wal:{daily, days:[1..7 Isnin=1], top:[{d,a,by,n}], log:{YYYY-MM-DD:{s,at,by}}, cuti:{YYYY-MM:n}, seen:ms}
   jw:{sk:{1:[{n,b}],..}, ag:{..}}   bawa:[{n,d}]   pack:{YYYY-MM-DD:[kunci]} */
const KWD={maliq:6,musa:0};
const kwP=id=>wdoc('p-'+id,{owe:0});
const kwW=id=>{const P=kwP(id);P.wal=P.wal||{};const w=P.wal;if(w.daily==null)w.daily=KWD[id]||0;w.days=w.days||[1,2,3,4,5];w.top=w.top||[];w.log=w.log||{};w.cuti=w.cuti||{};return w};
const kwIn=w=>w.top.reduce((s,t)=>s+(+t.a||0),0),kwOut=w=>Object.values(w.log).reduce((s,l)=>s+(+l.s||0),0),kwBal=w=>kwIn(w)-kwOut(w);
const hIdx=d=>(d.getDay()+6)%7+1;
function schDays(w,y,m){const dim=new Date(y,m+1,0).getDate();let n=0;for(let d=1;d<=dim;d++)if(w.days.includes(hIdx(new Date(y,m,d))))n++;return Math.max(0,n-(+w.cuti[y+'-'+pad(m+1)]||0))}
const kwMon=(w,y,m)=>schDays(w,y,m)*(+w.daily||0);
const KM=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'];
function vKWallet(id){if(!S.ready)return wait();const w=kwW(id),nm=pname(id),b=kwBal(w),n=new Date(),y=n.getFullYear(),m=n.getMonth(),ny=m===11?y+1:y,nm2=(m+1)%12,
   need=kwMon(w,y,m),need2=kwMon(w,ny,nm2),kid=wkid(),low=w.daily>0&&b<w.daily*3,f=W.form||{},
   lg=Object.entries(w.log).sort((a,c)=>a[0]<c[0]?1:-1),ym=y+'-'+pad(m+1),usedM=lg.filter(([d])=>d.startsWith(ym)).reduce((s,[,l])=>s+(+l.s||0),0);
  let h=`<div class="card kwal"><div class="head"><h2>Duit belanja ${esc(nm)}</h2>${kid?'':`<button class="sedit" data-wform="kwset|${id}">Tetapan</button>`}</div>
   <div class="kwbig ${low?'low':''}"><small>Baki dalam tabung</small><b>${rm(b)}</b>${low?`<span class="kwwarn">Tinggal kurang dari 3 hari belanja</span>`:''}</div>
   <div class="kwgrid"><div><b>${rm(w.daily)}</b><small>sehari</small></div><div><b>${schDays(w,y,m)}</b><small>hari sekolah ${KM[m]}</small></div><div><b>${rm(usedM)}</b><small>dibelanja ${KM[m]}</small></div></div>`;
  if(f.t==='kwset'&&f.i===id)h+=`<div class="form">${wfl('Duit belanja sehari (RM)',wIn('wf-kwd','6',String(w.daily)))}${wfl('Hari cuti '+KM[m]+' (tolak dari kiraan)',wIn('wf-kwc','0',String(w.cuti[ym]||0)))}${wfl('Hari cuti '+KM[nm2]+' '+ny,wIn('wf-kwc2','0',String(w.cuti[ny+'-'+pad(nm2+1)]||0)))}<label class="fl full">Hari sekolah<span class="chips">${HARI.map((d,i)=>`<button class="pill" data-kwday="${id}|${i+1}" aria-pressed="${w.days.includes(i+1)}">${d.slice(0,3)}</button>`).join('')}</span></label></div>${wAct('kwset')}`;
  if(!kid)h+=`<div class="kwneed"><span>Apak perlu masukkan<small>${schDays(w,y,m)} hari × ${rm(w.daily)} (${KM[m]}) · ${KM[nm2]}: ${rm(need2)}</small></span><b>${rm(need)}</b></div>`+
   (f.t==='kwtop'&&f.i===id?`<div class="form">${wfl('Jumlah masuk (RM)',wIn('wf-kwa',String(need),String(Math.max(0,need-0))))}${wfl('Nota (pilihan)',wIn('wf-kwn','cth Duit belanja '+KM[m]))}</div>${wAct('kwtop')}`
    :`<div class="racts"><button class="sedit on" data-wform="kwtop|${id}">+ Masukkan duit</button><button class="sedit" data-kwquick="${id}|${need}">Masuk ${rm(need)} (${KM[m]})</button></div>`);
  h+=kwToday(id)+`<p class="dayh">Rekod</p>`+
   ([...w.top.map((t,i)=>({d:t.d,a:+t.a,t:'in',n:t.n||'Apak masukkan',by:t.by,i})),...lg.map(([d,l])=>({d,a:-(+l.s||0),t:'out',n:'Belanja sekolah',by:l.by}))].sort((a,c)=>a.d<c.d?1:-1).slice(0,W.open['kwall'+id]?200:10)
     .map(r=>`<div class="row kwr ${r.t}"><span class="nm">${esc(r.n)}<small>${dLab(r.d)}${r.by?' · '+esc(r.by):''}</small></span><span class="amt">${r.a>=0?'+':''}${rm(r.a)}</span>${!kid&&S.edit&&r.t==='in'?`<button class="del" data-kwdel="${id}|${r.i}" aria-label="Buang">×</button>`:''}</div>`).join('')||'<p class="note">Belum ada rekod.</p>')+
   (w.top.length+lg.length>10?`<button class="lk" data-wopen="kwall${id}">${W.open['kwall'+id]?'Tunjuk 10 sahaja':'Tunjuk semua'}</button>`:'')+`</div>`;
  return h}
function kwToday(id){const w=kwW(id),l=w.log[TODAY],can=wkid()?wme()===id:true,school=w.days.includes(hIdx(new Date()));
  if(l)return`<div class="kwtoday done"><span>Hari ni ${esc(pname(id))} belanja<small>${school?'':'hari tak sekolah · '}tekan Ubah kalau salah</small></span><b>${rm(l.s)}</b>${can?`<button class="sedit" data-kwundo="${id}">Ubah</button>`:''}</div>`;
  if(!can)return`<div class="kwtoday"><span>Belum isi belanja hari ni</span></div>`;
  return`<div class="kwtoday"><label class="fl" for="kw-s-${id}">Hari ni aku belanja berapa? (RM)</label><div class="add"><input class="txt" id="kw-s-${id}" type="number" inputmode="decimal" min="0" step="0.1" placeholder="${w.daily||''}"><button class="btn" data-kwlog="${id}">Simpan</button></div><button class="lk" data-kwzero="${id}">Hari ni tak belanja</button></div>`}
function dadAlert(){if(wkid()||!S.ready)return'';const me=wme(),out=[];['maliq','musa'].forEach(id=>{const P=WL()['p-'+id];if(!P||!P.wal)return;const w=kwW(id),seen=(w.seen||{})[me]||0,nw=Object.entries(w.log).filter(([,l])=>(l.at||0)>seen),b=kwBal(w),low=w.daily>0&&b<w.daily*3;
    if(nw.length||low)out.push(`<div class="row"><span class="nm">${esc(pname(id))}${nw.length?' belanja '+rm(nw.reduce((s,[,l])=>s+(+l.s||0),0))+(nw.length>1?' ('+nw.length+' hari)':nw[0][0]===TODAY?' hari ni':' · '+dLab(nw[0][0])):''}<small>baki ${rm(b)}${low?' · perlu tambah duit':''}</small></span><button class="sedit" data-person="${id}" data-kwgo="1">Tengok</button>${nw.length?`<button class="sedit" data-kwseen="${id}">Okay</button>`:''}</div>`)});
  return out.length?`<div class="card kwalert"><div class="head"><h2>Duit belanja anak</h2></div>${out.join('')}</div>`:''}

/* ---------- jadual sekolah ---------- */
const KSCH=[['sk','Sekolah kebangsaan'],['ag','Sekolah agama']];
const kjw=id=>{const P=kwP(id);P.jw=P.jw||{sk:{},ag:{}};return P.jw};
const kjDay=(id,s,i)=>((kjw(id)[s]||{})[i]||[]);
function vKSek(id){if(!S.ready)return wait();const jw=kjw(id),f=W.form||{},td=hIdx(new Date()),kid=wkid(),ed=f.t==='kjw'&&f.i===id,sel=W.ksch||'sk';
  let h=`<div class="card"><div class="head"><h2>Jadual sekolah</h2>${kid?'':`<button class="sedit ${ed?'on':''}" data-wform="${ed?'':'kjw|'+id}" ${ed?'data-wcancel="1"':''}>${ed?'Batal':'Edit'}</button>`}</div>
   <div class="chips">${KSCH.map(([k,n])=>`<button class="pill" data-ksch="${k}" aria-pressed="${sel===k}">${n}</button>`).join('')}</div>`;
  if(ed){h+=`<p class="note">Satu baris satu subjek ikut susunan. Tulis barang tambahan selepas tanda |, contoh <b>Pendidikan Jasmani | baju sukan, kasut</b>. Setiap subjek dikira sebagai buku subjek tu.</p><div class="form">`+
     HARI.map((d,i)=>`<label class="fl full">${d}<textarea class="txt" id="kj-${i+1}" rows="${i<5?4:2}" maxlength="800" placeholder="${i<5?'Bahasa Melayu\nMatematik\nSains | buku latihan':'kosong kalau tiada sekolah'}">${esc(kjDay(id,sel,i+1).map(r=>r.n+(r.b?' | '+r.b:'')).join('\n'))}</textarea></label>`).join('')+`</div>${wAct('kjw')}</div>`;return h}
  const any=HARI.some((d,i)=>kjDay(id,sel,i+1).length);
  if(!any)return h+`<p class="note">${kid?'Jadual belum diisi. Minta Bonda atau Apak isi.':'Belum ada jadual. Tekan Edit dan taip subjek setiap hari.'}</p></div>`;
  h+=`<div class="kjgrid">`+HARI.map((d,i)=>{const r=kjDay(id,sel,i+1);if(!r.length)return'';return`<div class="kjday ${td===i+1?'today':''}"><b>${d}${td===i+1?' · hari ni':''}</b>${r.map(x=>`<span>${esc(x.n)}${x.b?`<small>+ ${esc(x.b)}</small>`:''}</span>`).join('')}</div>`}).join('')+`</div></div>`;
  return h+kEsok(id,true)}

/* ---------- beg esok: buku ikut jadual + peringatan + aktiviti sekolah dari Telegram ---------- */
function kNext(id){const d=new Date();d.setHours(0,0,0,0);for(let k=1;k<=7;k++){d.setDate(d.getDate()+1);const i=hIdx(d);if(kjDay(id,'sk',i).length||kjDay(id,'ag',i).length)return[new Date(d),i]}const t=new Date();t.setDate(t.getDate()+1);return[t,hIdx(t)]}
function kEsok(id,compact){if(!S.ready)return'';const P=kwP(id),[dt,i]=kNext(id),key=iso(dt),sk=kjDay(id,'sk',i),ag=kjDay(id,'ag',i),pk=(P.pack||{})[key]||[],can=wkid()?wme()===id:true,
   rem=(P.bawa||[]).map((r,j)=>[r,j]).filter(([r])=>!r.d||r.d===key),
   evs=Object.entries(S.events||{}).filter(([,e])=>e.date>=TODAY&&e.date<=iso(new Date(dt.getTime()+6*864e5))&&whoOf(e).includes(id)).sort((a,c)=>a[1].date<c[1].date?-1:1),
   items=[...sk.map(r=>['sk:'+r.n,'Buku '+r.n,r.b]),...ag.map(r=>['ag:'+r.n,'Buku '+r.n+' (agama)',r.b]),...rem.map(([r,j])=>['r:'+r.n,r.n,'',j]),...evs.filter(([,e])=>e.date===key&&e.note).map(([eid,e])=>['e:'+eid,e.title,e.note])],
   dn=items.filter(x=>pk.includes(x[0])).length,lab=key===iso(new Date(Date.now()+864e5))?'esok':DAYS[dt.getDay()]+' '+dt.getDate()+' '+KM[dt.getMonth()],f=W.form||{};
  if(compact&&!items.length&&!evs.length)return'';
  let h=`<div class="card kbag"><div class="head"><h2>Beg ${esc(lab)}</h2><span class="tot">${dn} / ${items.length}</span></div>`+
   (items.length?items.map(([k,n,b,j])=>`<label class="row kbr ${pk.includes(k)?'paid':''}"><input type="checkbox" data-kpack="${id}|${key}|${esc(k)}" ${pk.includes(k)?'checked':''} ${can?'':'disabled'}><span class="nm">${esc(n)}${b?`<small>${esc(b)}</small>`:''}</span>${j!=null&&!wkid()&&S.edit?`<button class="del" data-kbdel="${id}|${j}" aria-label="Buang">×</button>`:''}</label>`).join('')
    :`<p class="note">Tiada buku untuk ${esc(lab)}. ${wkid()?'':'Isi jadual dalam tab Jadual sekolah.'}</p>`)+
   (items.length&&dn===items.length?`<p class="cute ctr">Beg dah siap! ✓</p>`:'');
  if(!wkid())h+=f.t==='kbawa'&&f.i===id?`<div class="form">${wfl('Perlu bawa',wIn('wf-n','cth Duit yuran RM5, botol air'))}${wfl('Untuk',wSel('wf-kbd',['Hari '+lab,'Setiap hari'],'Hari '+lab))}</div>${wAct('kbawa')}`:`<button class="lk" data-wform="kbawa|${id}">+ Peringatan bawa barang</button>`;
  if(evs.length)h+=`<p class="dayh">Aktiviti sekolah</p>`+evs.map(([eid,e])=>`<div class="row"><span class="nm">${esc(e.title)}${e.tent?' <small class="qtag">dari Telegram</small>':''}<small>${dLab(e.date)}${e.time?' · '+fmtT(e.time):''}${e.note?' · '+esc(e.note):''}</small></span></div>`).join('');
  return h+`</div>`}
function kidToday(id){if(!S.ready||!['maliq','musa'].includes(id))return'';return chToday(id,'Tugas aku hari ni')+kEsok(id)+(kwW(id).daily>0||kwW(id).top.length?vKWallet(id):'')}
function kidClick(b,d,R,v){const num=s=>{const n=parseFloat(String(s).replace(/[^0-9.]/g,''));return isFinite(n)?n:null},me=(window.HS&&HS.who&&HS.who())||'';
  if(d.kwgo){S.main='home';S.person=d.person;S.ptab='belanja';S.edit=false;S.fe=null;S.evf=null;window.scrollTo(0,0);return R()}
  if(d.ksch){W.ksch=d.ksch;W.form=null;return R()}
  if(d.kwday){const[id,i]=d.kwday.split('|'),w=kwW(id),k=+i,j=w.days.indexOf(k);j>=0?w.days.splice(j,1):w.days.push(k);w.days.sort();wsave('p-'+id);return R()}
  if(d.kwquick){const[id,a]=d.kwquick.split('|');if(!(+a>0)){toast('Jumlah RM 0. Semak tetapan.');return true}kwW(id).top.push({d:TODAY,a:+a,by:me,n:'Duit belanja '+KM[new Date().getMonth()]});wsave('p-'+id);toast('Masuk '+rm(+a)+' ke tabung '+pname(id)+'.');return R()}
  if(d.kwlog||d.kwzero){const id=d.kwlog||d.kwzero,s=d.kwzero?0:num(v('kw-s-'+id));if(s==null){toast('Isi jumlah dulu.');return true}kwW(id).log[TODAY]={s,at:Date.now(),by:me};wsave('p-'+id);toast(s?'Direkod. Apak boleh nampak.':'Okay, tak belanja hari ni.');return R()}
  if(d.kwundo){delete kwW(d.kwundo).log[TODAY];wsave('p-'+d.kwundo);return R()}
  if(d.kwseen){const w=kwW(d.kwseen);w.seen=w.seen||{};w.seen[wme()]=Date.now();wsave('p-'+d.kwseen);return R()}
  if(d.kwdel){const[id,i]=d.kwdel.split('|');kwW(id).top.splice(+i,1);wsave('p-'+id);return R()}
  if(d.kbdel){const[id,j]=d.kbdel.split('|'),P=kwP(id);(P.bawa||[]).splice(+j,1);wsave('p-'+id);return R()}
  if(d.wsave==='kwset'){const id=W.form.i,w=kwW(id),n=new Date(),y=n.getFullYear(),m=n.getMonth(),ny=m===11?y+1:y,m2=(m+1)%12;w.daily=num(v('wf-kwd'))||0;w.cuti[y+'-'+pad(m+1)]=num(v('wf-kwc'))||0;w.cuti[ny+'-'+pad(m2+1)]=num(v('wf-kwc2'))||0;wsave('p-'+id);W.form=null;return R()}
  if(d.wsave==='kwtop'){const id=W.form.i,a=num(v('wf-kwa'));if(!(a>0)){toast('Isi jumlah dulu.');return true}kwW(id).top.push({d:TODAY,a,by:me,n:v('wf-kwn')||'Apak masukkan'});wsave('p-'+id);W.form=null;toast('Masuk '+rm(a)+'.');return R()}
  if(d.wsave==='kjw'){const id=W.form.i,jw=kjw(id),s=W.ksch||'sk';jw[s]={};HARI.forEach((x,i)=>{const r=v('kj-'+(i+1)).split('\n').map(z=>z.trim()).filter(Boolean).slice(0,15).map(z=>{const[n,...b]=z.split('|');return{n:n.trim().slice(0,40),b:b.join('|').trim().slice(0,80)}}).filter(r=>r.n);if(r.length)jw[s][i+1]=r});wsave('p-'+id);W.form=null;toast('Jadual disimpan.');return R()}
  if(d.wsave==='kbawa'){const id=W.form.i,n=v('wf-n');if(!n){toast('Isi barang dulu.');return true}const P=kwP(id),[dt]=kNext(id);P.bawa=P.bawa||[];P.bawa.push({n:n.slice(0,80),d:/^Setiap/.test(v('wf-kbd'))?'':iso(dt)});wsave('p-'+id);W.form=null;return R()}
  return false}
document.addEventListener('change',e=>{const t=e.target,k=t&&t.dataset&&t.dataset.kpack;if(!k)return;const[id,key,...r]=k.split('|'),kk=r.join('|'),P=kwP(id);P.pack=P.pack||{};
  Object.keys(P.pack).forEach(x=>{if(x<TODAY)delete P.pack[x]});const a=P.pack[key]=P.pack[key]||[],j=a.indexOf(kk);t.checked?(j<0&&a.push(kk)):(j>=0&&a.splice(j,1));wsave('p-'+id);render(true)});

/* ================= 28 Nov 2026: kotak anak, wallet Syafiq, wellness anak, perbelanjaan, chores, rekod kerja ================= */
const ymOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1);
const kwTopM=(w,ym)=>w.top.filter(t=>String(t.d).startsWith(ym)).reduce((s,t)=>s+(+t.a||0),0);
const kwOutM=(w,ym)=>Object.entries(w.log).filter(([d])=>d.startsWith(ym)).reduce((s,[,l])=>s+(+l.s||0),0);
/* komitmen bulanan anak: kad Finance (ibu bapa sahaja), disalin ke p-<anak>.cm supaya tablet anak dan bulan lepas tahu */
function kCom(id){if(wkid())return null;const cl=kidList(id);return cl?(cl[1].items||[]).map(i=>({n:i.n,a:+i.a||0,w:i.w})):null}
function kCm(id,ym){const P=kwP(id),c=kCom(id),cur=ym===ymOf(new Date());if(c&&cur){const t=c.reduce((s,i)=>s+i.a,0);P.cm=P.cm||{};if(P.cm[ym]!==t){P.cm[ym]=t;setTimeout(()=>wsave('p-'+id),0)}return t}return +((P.cm||{})[ym])||0}
const kxExtra=(id,ym)=>(kwP(id).exp||[]).filter(x=>String(x.d).startsWith(ym));
const kxTot=(id,ym)=>kCm(id,ym)+kwTopM(kwW(id),ym)+kxExtra(id,ym).reduce((s,x)=>s+(+x.a||0),0);
function kTiles(id){const w=kwW(id),n=new Date(),ym=ymOf(n),nm=pname(id);
  return`<div class="tiles"><div class="card tile"><b>${n2(kxTot(id,ym)).split('.')[0]}</b><small>RM belanja ${esc(nm)} ${KM[n.getMonth()]}</small></div><div class="card tile"><b>${n2(kwMon(w,n.getFullYear(),n.getMonth())).split('.')[0]}</b><small>RM duit belanja sebulan</small></div><div class="card tile"><b>${n2(kwBal(w)).split('.')[0]}</b><small>RM baki wallet sekolah</small></div></div>`}
/* anggaran tambah duit bulan depan: keperluan bulan depan tolak baki yang dijangka tinggal hujung bulan ni */
function kwEst(id){const w=kwW(id),n=new Date(),y=n.getFullYear(),m=n.getMonth(),dim=new Date(y,m+1,0).getDate(),ny=m===11?y+1:y,m2=(m+1)%12;let left=0;
  for(let d=n.getDate();d<=dim;d++){const dt=new Date(y,m,d);if(w.days.includes(hIdx(dt))&&!(d===n.getDate()&&w.log[TODAY]))left++}
  left=Math.max(0,left-Math.max(0,(+w.cuti[y+'-'+pad(m+1)]||0)-0));const need=kwMon(w,ny,m2),end=kwBal(w)-left*(+w.daily||0);return{need,end,add:Math.max(0,Math.ceil(need-end)),mon:KM[m2],y:ny,m2}}
function kDadWallet(only){if(!S.ready)return'';const n=new Date(),d26=n.getDate()>=26,me=wme();
  const rows=['maliq','musa'].filter(x=>!only||x===only).map(id=>{const w=kwW(id),b=kwBal(w),e=kwEst(id),seen=(w.seen||{})[me]||0,nw=Object.entries(w.log).filter(([,l])=>(l.at||0)>seen).sort((a,c)=>a[0]<c[0]?1:-1),low=w.daily>0&&b<w.daily*3,ym=ymOf(n);
    return`<div class="kdw"><div class="kdwh"><button class="lk" data-person="${id}" data-kwgo="1">${esc(pname(id))}</button><b class="${low?'neg':''}">${rm(b)}</b></div>
     <div class="kwgrid"><div><b>${rm(kwOutM(w,ym))}</b><small>dibelanja ${KM[n.getMonth()]}</small></div><div><b>${rm(kwTopM(w,ym))}</b><small>dimasukkan ${KM[n.getMonth()]}</small></div><div><b>${rm(w.daily)}</b><small>sehari</small></div></div>
     ${nw.length?`<div class="row"><span class="nm">Belanja baru: ${nw.slice(0,3).map(([d,l])=>rm(l.s)+' ('+(d===TODAY?'hari ni':dLab(d))+')').join(', ')}</span><button class="sedit" data-kwseen="${id}">Okay</button></div>`:''}
     ${low?`<p class="kwwarn">Baki tinggal kurang dari 3 hari belanja</p>`:''}
     <div class="kwneed ${d26?'hot':''}"><span>${d26?'Tambah untuk '+e.mon:'Anggaran tambah '+e.mon}<small>${e.mon}: ${rm(e.need)} · dijangka tinggal ${rm(Math.max(0,e.end))} hujung bulan</small></span><b>${rm(e.add)}</b></div>
     ${d26&&e.add>0?`<button class="sedit on" data-kwquick="${id}|${e.add}">Dah masuk ${rm(e.add)} untuk ${e.mon}</button>`:''}</div>`}).join('');
  return`<div class="card kdwal"><div class="head"><h2>Wallet ${only?esc(pname(only)):'anak'}</h2><span class="tot">${rm(only?kwBal(kwW(only)):kwBal(kwW('maliq'))+kwBal(kwW('musa')))}</span></div>${rows}<p class="note">${d26?'Hari ni 26hb atau selepas: masa tambah duit belanja bulan depan.':'Setiap 26hb kotak ni bertukar warna dan tunjuk berapa perlu ditambah untuk bulan depan.'}</p></div>`}

/* ---------- wellness anak: butang besar untuk satu hari ---------- */
function kWellBig(id){const wk=wWeek(),can=wCan(id),tm=new Date();tm.setHours(0,0,0,0);W.kday=W.kday||{};const sel=W.kday[id]&&wk.some(d=>iso(d)===W.kday[id])?W.kday[id]:iso(tm),sd=wk.find(d=>iso(d)===sel)||tm,
   s=aStr(id,sd.getFullYear(),sd.getMonth(),sd.getDate()),q=(aGet(id,sd.getFullYear(),sd.getMonth()).q||{})[sd.getDate()],all=s.length===4;
  const ad=id==='syafiq'||id==='mira',ttl=id===wme()?'Wellness aku':'Wellness '+esc(ad?{syafiq:'Apak',mira:'Bonda'}[id]:pname(id));let mt=0;if(ad){const dim=new Date(tm.getFullYear(),tm.getMonth()+1,0).getDate();for(let x=1;x<=dim;x++)mt+=aStr(id,tm.getFullYear(),tm.getMonth(),x).length}
  return`<div class="card wkc kwell" ${ad?'data-ck="card.wkc|wellness minggu ini"':''}><div class="head"><h2>${ttl}</h2><span class="tot">${wCount(id,wk)} ⭐ minggu ni</span></div>
   <div class="kwdays">${wk.map(d=>{const k=iso(d),fut=d>tm,n=aStr(id,d.getFullYear(),d.getMonth(),d.getDate()).length;return`<button class="kwd ${k===sel?'on':''}" ${fut?'disabled':''} data-kwellday="${id}|${k}"><span>${DAYS[d.getDay()].slice(0,3)}</span><b>${d.getDate()}</b><i>${n===4?'⭐':'•'.repeat(n)||'·'}</i></button>`}).join('')}</div>
   <div class="kwbtns">${WA.map((a,i)=>{const on=s.includes(i);return`<button class="kwb ${on?'on':''}" ${can?'':'disabled'} aria-pressed="${on}" data-wt="${id}|${sd.getFullYear()}|${sd.getMonth()}|${sd.getDate()}|${i}" style="${on?'background:'+WCOL[id][2]:''}">${i===3&&on?WPI[q||0]:WAI[i]}<span>${a}${i===3&&on?' · '+WPT[q||0]:''}</span>${on?'<em>✓</em>':''}</button>`}).join('')}</div>
   ${all?`<p class="cute ctr kwall">Hebat! Semua siap ${iso(sd)===iso(tm)?'hari ni':''} ⭐</p>`:`<p class="note ctr">${can?'Tekan kotak bila dah buat. Puasa: tekan lagi untuk tukar jenis.':'Hanya '+esc(pname(id))+' boleh tick.'}</p>`}
   ${ad?`<div class="wst"><div><b>${wStreak(id)}</b><small>hari streak</small></div><div><b>${mt}</b><small>tick ${KM[tm.getMonth()]}</small></div><div><span class="wow">${can?`<button class="round" data-wowe="${id}|-1" aria-label="Kurang puasa ganti">−</button>`:''}<b>${wOwe(id)}</b>${can?`<button class="round" data-wowe="${id}|1" aria-label="Tambah puasa ganti">+</button>`:''}</span><small>puasa ganti</small></div></div></div>`
   :`<div class="champ">${wmasc(id)}<span><span class="cute">${wStreak(id)>1?'Streak '+wStreak(id)+' hari!':'Jom mula!'}</span><span class="note" style="display:block">${wOwe(id)?'Baki puasa ganti: '+wOwe(id)+' hari':'Kumpul bintang setiap hari'}</span></span></div></div>`}`}

/* ---------- perbelanjaan anak ---------- */
const KXC=['Pakaian','Sekolah','Kesihatan','Mainan','Makan','Aktiviti','Lain-lain'];
function vKExp(id){if(!S.ready)return wait();W.kxm=W.kxm||ymOf(new Date());const ym=W.kxm,[yy,mm]=ym.split('-').map(Number),w=kwW(id),nm=pname(id),c=kCom(id),cm=kCm(id,ym),cur=ym===ymOf(new Date()),
   top=w.top.filter(t=>String(t.d).startsWith(ym)),ex=kxExtra(id,ym).map(x=>[x,(kwP(id).exp||[]).indexOf(x)]),tot=kxTot(id,ym),f=W.form||{},kid=wkid();
  let h=`<div class="card"><div class="head"><button class="round" data-kxm="-1" aria-label="Bulan sebelum">‹</button><h2>Belanja ${esc(nm)} · ${KM[mm-1]} ${yy}</h2><button class="round" data-kxm="1" aria-label="Bulan depan">›</button></div>
   <div class="kwbig"><small>Jumlah bulan ni</small><b>${rm(tot)}</b></div>
   <div class="kwgrid"><div><b>${rm(cm)}</b><small>aktiviti / komitmen</small></div><div><b>${rm(kwTopM(w,ym))}</b><small>duit belanja</small></div><div><b>${rm(tot-cm-kwTopM(w,ym))}</b><small>tambahan lain</small></div></div></div>`;
  h+=`<div class="card"><div class="head"><h2>Aktiviti &amp; komitmen</h2><span class="tot">${rm(cm)}</span></div>`+
   (cur&&c?(c.length?c.map(i=>`<div class="row"><span class="nm">${esc(i.n)}</span><span class="amt ${pc(i.w)}">${rm(i.a)}</span></div>`).join(''):`<p class="note">Kad komitmen ${esc(nm)} kosong.</p>`)
    :`<p class="note">${cm?'Jumlah komitmen bulan ni: '+rm(cm)+'.':cur?'Tiada kad komitmen untuk '+esc(nm)+' dalam Finance.':'Tiada rekod komitmen untuk bulan ni.'}</p>`)+`</div>`;
  h+=`<div class="card"><div class="head"><h2>Duit belanja sekolah</h2><span class="tot">${rm(kwTopM(w,ym))}</span></div>`+
   (top.length?top.map(t=>`<div class="row"><span class="nm">${esc(t.n||'Duit belanja')}<small>${dLab(t.d)}${t.by?' · '+esc(t.by):''}</small></span><span class="amt">${rm(+t.a)}</span></div>`).join(''):'<p class="note">Belum ada duit dimasukkan bulan ni.</p>')+
   `<p class="note">${esc(nm)} belanja ${rm(kwOutM(w,ym))} di sekolah bulan ni.</p></div>`;
  h+=`<div class="card"><div class="head"><h2>Tambahan lain</h2>${kid?'':`<button class="sedit" data-wform="kxadd|${id}">+ Tambah</button>`}</div>`+
   (f.t==='kxadd'&&f.i===id?`<div class="form">${wfl('Apa',wIn('wf-n','cth Kasut sekolah'))}${wfl('RM',wIn('wf-kxa','0.00'))}${wfl('Kategori',wSel('wf-kxc',KXC,'Sekolah'))}${wfl('Tarikh',`<input class="txt" id="wf-kxd" type="date" value="${cur?TODAY:ym+'-01'}">`)}${wfl('Siapa bayar',wSel('wf-kxw',['Syafiq','Mira','Bersama'],(window.HS&&HS.who&&HS.who())||'Mira'))}</div>${wAct('kxadd')}`:'')+
   (ex.length?ex.sort((a,c)=>a[0].d<c[0].d?1:-1).map(([x,i])=>`<div class="row"><span class="nm">${esc(x.n)}<small>${esc(x.c||'')} · ${dLab(x.d)}${x.w?' · '+esc(x.w)+' bayar':''}</small></span><span class="amt">${rm(+x.a)}</span>${!kid&&S.edit?`<button class="del" data-kxdel="${id}|${i}" aria-label="Buang">×</button>`:''}</div>`).join(''):'<p class="note">Tiada belanja tambahan bulan ni.</p>')+`</div>`;
  /* carta 12 bulan */
  const ms=[];for(let k=11;k>=0;k--){const d=new Date(yy,mm-1-k,1);ms.push([ymOf(d),KM[d.getMonth()]])}const vals=ms.map(([k])=>kxTot(id,k)),mx=Math.max(1,...vals),W0=320,H0=150,bw=W0/12;
  h+=`<div class="card"><div class="head"><h2>Belanja setiap bulan</h2><span class="tot">${rm(vals.reduce((a,b)=>a+b,0))}</span></div><div class="kxchart"><svg viewBox="0 0 ${W0} ${H0+34}" role="img" aria-label="Carta belanja ${esc(nm)} 12 bulan">`+
   [0.5,1].map(f=>`<line x1="0" x2="${W0}" y1="${H0-H0*f*.86}" y2="${H0-H0*f*.86}" class="kxg"/><text x="0" y="${H0-H0*f*.86-3}" class="kxt">${n2(mx*f).split('.')[0]}</text>`).join('')+
   vals.map((v,i)=>{const hh=v/mx*H0*.86,x=i*bw+bw*.18,on=ms[i][0]===ym;return`<rect x="${x}" y="${H0-hh}" width="${bw*.64}" height="${Math.max(hh,v?2:0)}" rx="4" class="kxb ${on?'on':''}"/><text x="${x+bw*.32}" y="${H0+14}" text-anchor="middle" class="kxt ${on?'b':''}">${ms[i][1]}</text>${on&&v?`<text x="${x+bw*.32}" y="${H0-hh-5}" text-anchor="middle" class="kxt b">${n2(v).split('.')[0]}</text>`:''}`}).join('')+
   `<line x1="0" x2="${W0}" y1="${H0}" y2="${H0}" class="kxa"/></svg></div><p class="note">RM setiap bulan: komitmen + duit belanja dimasukkan + tambahan. Bulan sebelum app dipakai kosong.</p></div>`;
  return h}

/* ---------- chores keluarga ---------- */
const CHIC=['🍽️','🚿','🛏️','🗑️','🧺','🧹','🪴','🧸','🐱','🚗','🍳','🪟','👕','📚'];
const CHM=[['f','Tetap'],['d','Giliran setiap hari'],['w','Giliran setiap minggu']];
const chDoc=()=>wdoc('chores',{items:[],done:{}});
const wkNo=d=>Math.floor((wms(iso(d))-wms('2026-01-05'))/(7*864e5));
const dayNo=d=>Math.round((wms(iso(d))-wms('2026-01-05'))/864e5);
function chDefs(){if(wkid()){const P=WL()['p-'+wme()]||{};return P.chl||[]}return(WL().chores||{}).items||[]}
/* siapa buat tugas c pada tarikh d: senarai id orang */
function chWho(c,d){const who=(c.who||[]).filter(Boolean);if(!who.length)return[];if((c.days||[]).length&&!c.days.includes(hIdx(d)))return[];
  if(c.m==='d')return[who[((dayNo(d)%who.length)+who.length)%who.length]];if(c.m==='w')return[who[((wkNo(d)%who.length)+who.length)%who.length]];return who}
function chDone(c,d,p){const k=iso(d);if(p==='maliq'||p==='musa'){const P=WL()['p-'+p]||{};if(((P.chd||{})[k]||[]).includes(c.id))return true}return!!(((WL().chores||{}).done||{})[k]||{})[c.id+'|'+p]}
function chPts(p,days){let n=0;chDefs().forEach(c=>days.forEach(d=>{if(chWho(c,d).includes(p)&&chDone(c,d,p))n+=+c.pts||1}));return n}
function chMirror(){const D=chDoc();['maliq','musa'].forEach(id=>{const P=kwP(id);P.chl=(D.items||[]).map(c=>({id:c.id,n:c.n,ic:c.ic,who:c.who,m:c.m,days:c.days,pts:c.pts}));wsave('p-'+id)})}
function chToday(p,title){const tm=new Date();tm.setHours(0,0,0,0);const mine=chDefs().filter(c=>chWho(c,tm).includes(p));if(!mine.length)return'';const dn=mine.filter(c=>chDone(c,tm,p)).length,can=wkid()?wme()===p:true;
  return`<div class="card chcard"><div class="head"><h2>${title||'Tugas hari ni'}</h2><span class="tot">${dn} / ${mine.length}</span></div><div class="chgrid">${mine.map(c=>{const on=chDone(c,tm,p);return`<button class="chb ${on?'on':''}" ${can?'':'disabled'} aria-pressed="${on}" data-chtick="${c.id}|${p}"><span class="chi">${c.ic||'⭐'}</span><span>${esc(c.n)}</span><small>${'⭐'.repeat(+c.pts||1)}</small>${on?'<em>✓</em>':''}</button>`}).join('')}</div>${dn===mine.length?`<p class="cute ctr">Semua tugas siap! Terima kasih ♡</p>`:''}</div>`}
function vChores(){if(!S.ready)return wait();const D=chDoc(),it=D.items||[],f=W.form||{},tm=new Date();tm.setHours(0,0,0,0);const wk=wWeek(),ppl=['syafiq','mira','maliq','musa'],me=wme();
  const sc=ppl.map(p=>[p,chPts(p,wk.filter(d=>d<=tm))]).sort((a,b)=>b[1]-a[1]),top=sc[0]&&sc[0][1]>0?sc[0][0]:'';
  let h=`<div class="card"><div class="head"><h2>Juara chores minggu ni</h2></div><div class="chlead">${sc.map(([p,n])=>`<div class="chp ${p===top?'top':''}">${wmasc(p,p===top?WCROWN:'')}<b>${n} ⭐</b><span>${esc(pname(p))}</span></div>`).join('')}</div><p class="note">Setiap tugas siap dapat bintang. Kiraan bermula semula setiap Isnin.</p></div>`;
  h+=`<div class="card"><div class="head"><h2>Hari ni</h2><span class="tot">${DAYS[tm.getDay()]}</span></div>`+
   (it.length?ppl.map(p=>{const mine=it.filter(c=>chWho(c,tm).includes(p));if(!mine.length)return'';return`<p class="dayh">${esc(pname(p))}</p><div class="chgrid">${mine.map(c=>{const on=chDone(c,tm,p);return`<button class="chb ${on?'on':''}" aria-pressed="${on}" data-chtick="${c.id}|${p}"><span class="chi">${c.ic||'⭐'}</span><span>${esc(c.n)}</span><small>${'⭐'.repeat(+c.pts||1)}</small>${on?'<em>✓</em>':''}</button>`}).join('')}</div>`}).join('')||'<p class="note">Tiada tugas hari ni.</p>'
    :`<p class="note">Belum ada tugas. Tambah sendiri, atau mula dengan senarai contoh dan ubah ikut keluarga.</p><div class="racts"><button class="sedit on" data-chseed="1">Mula dengan contoh</button></div>`)+`</div>`;
  h+=`<div class="card"><div class="head"><h2>Senarai tugas</h2><button class="sedit" data-wform="chadd">+ Tugas</button></div>`;
  const form=(c,k)=>`<div class="form">${wfl('Tugas',wIn('wf-n','cth Basuh pinggan',c&&c.n))}<label class="fl full">Ikon<span class="chips">${CHIC.map(x=>`<button class="pill chic" data-chic="${x}" aria-pressed="${(W.chic||(c&&c.ic)||CHIC[0])===x}">${x}</button>`).join('')}</span></label>
     <label class="fl full">Siapa<span class="chips">${ppl.map(p=>`<button class="pill" data-chwho="${p}" aria-pressed="${(W.chwho||(c&&c.who)||[]).includes(p)}">${esc(pname(p))}</button>`).join('')}</span></label>
     ${wfl('Cara bahagi',wSel('wf-chm',CHM.map(x=>x[1]),(CHM.find(x=>x[0]===(c&&c.m))||CHM[0])[1]))}${wfl('Bintang',wSel('wf-chp',['1','2','3'],String((c&&c.pts)||1)))}
     <label class="fl full">Hari (kosong = setiap hari)<span class="chips">${HARI.map((d,i)=>`<button class="pill" data-chday="${i+1}" aria-pressed="${(W.chdays||(c&&c.days)||[]).includes(i+1)}">${d.slice(0,3)}</button>`).join('')}</span></label></div>${wAct(k)}`;
  if(f.t==='chadd')h+=form(null,'chadd');
  h+=it.map((c,i)=>f.t==='chedit'&&f.i===i?form(c,'chedit'):`<div class="row"><span class="ic">${c.ic||'⭐'}</span><span class="nm">${esc(c.n)}<small>${(c.who||[]).map(pname).join(', ')||'belum pilih'} · ${(CHM.find(x=>x[0]===c.m)||CHM[0])[1]}${(c.days||[]).length?' · '+c.days.map(d=>HARI[d-1].slice(0,3)).join(' '):''} · ${'⭐'.repeat(+c.pts||1)}</small></span><button class="sedit" data-wform="chedit|${i}">Ubah</button>${S.edit?`<button class="del" data-chdel="${i}" aria-label="Buang ${esc(c.n)}">×</button>`:''}</div>`).join('');
  return h+`<p class="note">Giliran bertukar sendiri setiap hari atau setiap minggu ikut susunan nama. Tablet anak nampak tugas mereka di Home.</p></div>`}
function choreClick(b,d,R,v){const D=chDoc(),me=(window.HS&&HS.who&&HS.who())||'';
  if(d.chtick){const[cid,p]=d.chtick.split('|'),k=TODAY;if(wkid()){if(wme()!==p)return true;const P=kwP(p);P.chd=P.chd||{};const a=P.chd[k]=P.chd[k]||[],j=a.indexOf(cid);j>=0?a.splice(j,1):a.push(cid);Object.keys(P.chd).forEach(x=>{if(x<iso(new Date(Date.now()-40*864e5)))delete P.chd[x]});wsave('p-'+p)}
    else if(p==='maliq'||p==='musa'){const P=kwP(p);P.chd=P.chd||{};const a=P.chd[k]=P.chd[k]||[],j=a.indexOf(cid);j>=0?a.splice(j,1):a.push(cid);wsave('p-'+p)}
    else{D.done=D.done||{};const m=D.done[k]=D.done[k]||{},kk=cid+'|'+p;m[kk]?delete m[kk]:m[kk]=me||1;Object.keys(D.done).forEach(x=>{if(x<iso(new Date(Date.now()-40*864e5)))delete D.done[x]});wsave('chores')}return R()}
  if(d.chic){W.chic=d.chic;return R()}
  if(d.chwho){const f=W.form||{},c=f.t==='chedit'?D.items[f.i]:null;W.chwho=W.chwho||(c?[...(c.who||[])]:[]);const j=W.chwho.indexOf(d.chwho);j>=0?W.chwho.splice(j,1):W.chwho.push(d.chwho);return R()}
  if(d.chday){const f=W.form||{},c=f.t==='chedit'?D.items[f.i]:null;W.chdays=W.chdays||(c?[...(c.days||[])]:[]);const k=+d.chday,j=W.chdays.indexOf(k);j>=0?W.chdays.splice(j,1):W.chdays.push(k);W.chdays.sort();return R()}
  if(d.chdel){D.items.splice(+d.chdel,1);wsave('chores');chMirror();return R()}
  if(d.chseed){D.items=[['Basuh pinggan','🍽️',['syafiq','mira'],'d',[],2],['Bersih bilik air','🚿',['syafiq','mira'],'w',[6],3],['Kemas bilik tidur','🛏️',['maliq'],'f',[],1],['Buang sampah','🗑️',['maliq','syafiq'],'d',[],1],['Lipat baju','🧺',['mira','maliq'],'w',[7],2],['Kemas mainan','🧸',['musa'],'f',[],1]].map(([n,ic,who,m,days,pts])=>({id:newId(),n,ic,who,m,days,pts}));wsave('chores');chMirror();return R()}
  if(d.wsave==='chadd'||d.wsave==='chedit'){const n=v('wf-n');if(!n){toast('Isi nama tugas dulu.');return true}const f=W.form,old=d.wsave==='chedit'?D.items[f.i]:null,
     c={id:old?old.id:newId(),n:n.slice(0,40),ic:W.chic||(old&&old.ic)||CHIC[0],who:W.chwho||(old?old.who:[])||[],m:(CHM.find(x=>x[1]===v('wf-chm'))||CHM[0])[0],days:W.chdays||(old?old.days:[])||[],pts:+v('wf-chp')||1};
    if(!c.who.length){toast('Pilih sekurang-kurangnya seorang.');return true}if(old)D.items[f.i]=c;else D.items.push(c);W.chic=W.chwho=W.chdays=null;W.form=null;wsave('chores');chMirror();return R()}
  if(d.wform==='chadd'||String(d.wform||'').startsWith('chedit')||d.wcancel){W.chic=W.chwho=W.chdays=null}
  return false}

/* ---------- rekod kerja Syafiq (Shortcuts iPhone: Arrive / Leave → Apps Script → tab KERJA SYAFIQ) ---------- */
function vWork(){if(!S.ready)return'';W.wkm=W.wkm||ymOf(new Date());const ym=W.wkm,[yy,mm]=ym.split('-').map(Number);W.work=W.work||{};const r=W.work[ym];
  if(r===undefined){W.work[ym]=null;HS.call('work_list',{ym}).then(j=>{W.work[ym]=j.rows||[];render()}).catch(e=>{W.work[ym]={err:String(e&&e.message||e)};render()})}
  const head=`<div class="head"><button class="round" data-wkm="-1" aria-label="Bulan sebelum">‹</button><h2>Rekod kerja · ${KM[mm-1]} ${yy}</h2><button class="round" data-wkm="1" aria-label="Bulan depan">›</button></div>`;
  if(!r)return`<div class="card">${head}<p class="note">Memuat…</p></div>`;
  if(r.err)return`<div class="card">${head}<p class="note">${/kenal|unknown|undefined|tak dibenarkan/i.test(r.err)?'Backend belum dikemas kini untuk rekod kerja. Tampal Code.gs baru dan deploy versi baru.':'Tak dapat ambil rekod: '+esc(r.err)}</p><p class="note">Cara sediakan: Lagi › Bot &amp; tetapan › Rekod kerja Syafiq.</p></div>`;
  const by={};r.forEach(x=>(by[x.d]=by[x.d]||[]).push(x));const days=Object.keys(by).sort().reverse();let tot=0,nd=0;
  const rows=days.map(d=>{const L=by[d].sort((a,c)=>a.t<c.t?-1:1),i=L.find(x=>x.k==='Masuk'),o=[...L].reverse().find(x=>x.k==='Keluar'),pl=[...new Set(L.map(x=>x.p).filter(Boolean))].join(', ');let hrs=null;
    if(i&&o&&o.t>i.t){const[a,b]=i.t.split(':').map(Number),[c,e]=o.t.split(':').map(Number);hrs=(c*60+e-a*60-b)/60;tot+=hrs;nd++}
    return`<tr><td>${dLab(d)}</td><td>${i?i.t:'—'}</td><td>${o?o.t:'—'}</td><td class="n">${hrs==null?'—':hrs.toFixed(1)}</td><td class="pl">${esc(pl)}</td></tr>`}).join('');
  return`<div class="card wktab">${head}<div class="kwgrid"><div><b>${nd}</b><small>hari lengkap</small></div><div><b>${tot.toFixed(1)}</b><small>jumlah jam</small></div><div><b>${nd?(tot/nd).toFixed(1):'—'}</b><small>purata jam sehari</small></div></div>`+
   (days.length?`<div class="wkscroll"><table><thead><tr><th>Tarikh</th><th>Masuk</th><th>Balik</th><th>Jam</th><th>Tempat</th></tr></thead><tbody>${rows}</tbody></table></div>`:`<p class="note">Tiada rekod bulan ni. Rekod masuk sendiri bila Shortcuts iPhone Syafiq dipasang (Lagi › Bot &amp; tetapan › Rekod kerja Syafiq).</p>`)+
   `<p class="note">Masuk = rekod Masuk pertama, Balik = rekod Keluar terakhir hari tu. Data dalam tab KERJA SYAFIQ dalam Sheet.</p></div>`}
function workClick(b,d,R){if(d.wkm||d.kxm||d.kwellday){if(d.kwellday){const[id,k]=d.kwellday.split('|');W.kday=W.kday||{};W.kday[id]=k;return R()}const key=d.wkm?'wkm':'kxm',[y,m]=(W[key]||ymOf(new Date())).split('-').map(Number),dt=new Date(y,m-1+(+(d.wkm||d.kxm)),1);W[key]=ymOf(dt);return R()}
  if(d.kxdel){const[id,i]=d.kxdel.split('|'),P=kwP(id);(P.exp||[]).splice(+i,1);wsave('p-'+id);return R()}
  if(d.wsave==='kxadd'){const id=W.form.i,n=b.closest('.card').querySelector('#wf-n').value.trim(),a=parseFloat(String(document.getElementById('wf-kxa').value).replace(/[^0-9.]/g,''));if(!n||!(a>0)){toast('Isi apa dan RM.');return true}const P=kwP(id);P.exp=P.exp||[];P.exp.push({n:n.slice(0,60),a,c:document.getElementById('wf-kxc').value,d:document.getElementById('wf-kxd').value||TODAY,w:document.getElementById('wf-kxw').value});W.kxm=ymOf(new Date((document.getElementById('wf-kxd').value||TODAY)+'T00:00'));wsave('p-'+id);W.form=null;return R()}
  return false}
