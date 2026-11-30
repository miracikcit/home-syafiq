/* tree.js (29 Nov 2026, v2 30 Nov 2026): Family tree dalam tab Mira dan Syafiq. Tablet anak boleh tengok (family/* dalam kidRead), hanya ibu bapa boleh ubah.
 * Data: family/tree = {v:2, ppl:[{id, fam (1 = orang dalam app: nama, gambar, tarikh lahir dari family/<id>), n nama, pg panggilan, rel hubungan, jk 'L'|'P',
 *   pa [id ibu bapa], sps [{id pasangan, st 'm' berkahwin | 'c' bercerai, d tarikh nikah, dc tarikh cerai}] (disimpan dua belah), o susunan adik-beradik,
 *   dob, tel, note, ph gambar {id}, c warna, dead, imp (masuk Tarikh penting)}]}. Data v1 (g generasi, sp) dinaik taraf oleh trUp() masa dibaca.
 * Paparan: susun atur JS (trTree) dengan garisan SVG. Fokus: tab Syafiq = belah Syafiq, tab Mira = belah Mira (S.open.trf {o tab, id}).
 *   Akar = moyang paling atas orang fokus (trTop). Saiz gambar 3 tahap (localStorage hs:trz).
 * Edit: S.tr = {on, sel, add, d (draf), nw (orang baru belum disimpan), sure}. Klik: data-tr="aksi|id". Input: data-tf="medan", data-tsp="i|medan". */
const TRC = ['#D6E6FB', '#E9DFFA', '#FBF2CC', '#FCE3CF', '#CBEBDD', '#F7D6DE', '#EDE7DF'];
const TRZ = [{ w: 52, av: 34, f: 9.5 }, { w: 60, av: 42, f: 10.5 }, { w: 72, av: 52, f: 11.5 }];
const TRBASE = () => ({ v: 2, ppl: [
  { id: 'syafiq', fam: 1, o: 1, sps: [{ id: 'mira', st: 'm' }] }, { id: 'mira', fam: 1, o: 1, sps: [{ id: 'syafiq', st: 'm' }] },
  { id: 'maliq', fam: 1, o: 1, pa: ['syafiq', 'mira'] }, { id: 'musa', fam: 1, o: 2, pa: ['syafiq', 'mira'] }] });
/* naik taraf data v1: sp -> sps, g -1 jadi ibu bapa Syafiq / Mira (ikut hubungan), g 1 jadi anak Syafiq & Mira */
function trUp(t) {
  if (t.v === 2) return t;
  const P = t.ppl.map(x => Object.assign({}, x)), by = id => P.find(q => q.id === id);
  P.forEach(x => { x.sps = x.sp && by(x.sp) ? [{ id: x.sp, st: 'm' }] : []; delete x.sp; });
  const side = x => /mira/i.test(x.rel || '') ? 'mira' : /syafiq/i.test(x.rel || '') ? 'syafiq' : '';
  P.forEach(x => { const g = +x.g || 0;
    if (g === 1 && !x.pa) x.pa = ['syafiq', 'mira'];
    if (g === -1) { let s = side(x); if (!s) { const o = x.sps[0] && by(x.sps[0].id); s = (o && side(o)) || 'syafiq'; }
      const k = by(s); if (k && !(k.pa || []).includes(x.id)) k.pa = (k.pa || []).concat(x.id).slice(0, 2); } });
  P.forEach(x => { delete x.g; if (!x.sps.length) delete x.sps; });
  return { v: 2, ppl: P };
}
let _trRaw = null, _trDoc = null;
const trDoc = () => { const t = S.family.tree; if (!(t && Array.isArray(t.ppl))) return TRBASE(); if (t !== _trRaw) { _trRaw = t; _trDoc = trUp(t); } return _trDoc; };
const trFind = id => trDoc().ppl.find(x => x.id === id);
const trCan = () => !wkid();
const trPaKey = x => (x && x.pa || []).slice().sort().join(',');
function trZ() { let z = 1; try { const v = localStorage.getItem('hs:trz'); if (v != null) z = +v; } catch (e) {} return z >= 0 && z <= 2 ? z : 1; }
function trView(x) {
  if (!x) return { n: '?', full: '', c: TRC[6] };
  if (!x.fam) return { n: x.pg || x.n || '?', full: x.n || '', ph: x.ph, dob: x.dob, tel: x.tel, c: x.c || TRC[6] };
  const p = FM(x.id);
  return { n: x.pg || pname(x.id), full: pname(x.id), ph: p.photo, dob: p.dob, tel: p.tel, c: x.c || { syafiq: '#A2C3F2', mira: '#C8B2ED', maliq: '#F2DD90', musa: '#F5C196' }[x.id] };
}
/* moyang paling atas: utamakan ibu / ayah yang ada ibu bapa sendiri, kemudian lelaki, kemudian susunan data */
function trTop(t, id) {
  const M = new Map(t.ppl.map(x => [x.id, x])), seen = new Set();
  let x = M.get(id);
  while (x && !seen.has(x.id)) { seen.add(x.id);
    const ps = (x.pa || []).map(p => M.get(p)).filter(Boolean); if (!ps.length) break;
    ps.sort((a, b) => ((b.pa || []).some(q => M.has(q)) - (a.pa || []).some(q => M.has(q))) || ((b.jk === 'L') - (a.jk === 'L')) || (t.ppl.indexOf(a) - t.ppl.indexOf(b)));
    x = ps[0]; }
  return x ? x.id : id;
}
/* susun atur: setiap unit = orang + pasangan (bekas di kiri, semasa di kanan), anak dikumpul ikut pasangan */
function trLayout(t, rootId, W, GS, GC) {
  const M = new Map(t.ppl.map(x => [x.id, x])), seen = new Set(), blood = new Set();
  const kidsOf = id => t.ppl.filter(x => (x.pa || []).includes(id));
  function build(id) {
    if (seen.has(id) || !M.has(id)) return null;
    seen.add(id); blood.add(id);
    const x = M.get(id), sp = (x.sps || []).filter(s => M.has(s.id) && !seen.has(s.id));
    sp.forEach(s => seen.add(s.id));
    const ex = sp.filter(s => s.st === 'c'), cur = sp.filter(s => s.st !== 'c');
    const mem = [...ex.slice().reverse().map(s => s.id), id, ...cur.map(s => s.id)];
    const others = mem.filter(m => m !== id), keys = [...ex.slice().reverse().map(s => s.id), '', ...cur.map(s => s.id)];
    const ks = kidsOf(id).filter(k => !seen.has(k.id)).sort((a, b) => ((a.o || 0) - (b.o || 0)) || String(a.dob || '').localeCompare(String(b.dob || '')));
    const grp = new Map();
    ks.forEach(k => { const o = (k.pa || []).find(p => p !== id), g = o && others.includes(o) ? o : ''; if (!grp.has(g)) grp.set(g, []); grp.get(g).push(k.id); });
    const groups = keys.filter(g => grp.has(g)).map(g => ({ sp: g, kids: grp.get(g).map(build).filter(Boolean) })).filter(g => g.kids.length);
    const cw = mem.length * W + (mem.length - 1) * GS;
    let kw = 0; groups.forEach((g, gi) => g.kids.forEach((k, i) => { kw += k.w + (gi || i ? GC : 0) + (gi && !i ? GC : 0); }));
    return { id, mem, sps: sp, groups, cw, kw, w: Math.max(cw, kw) };
  }
  return { u: build(rootId), seen, blood };
}
function trTree(foc, tg) {
  const t = trDoc(), T = S.tr || {}, Z = TRZ[trZ()], W = Z.w, AV = Z.av, NH = AV + 30, RH = NH + 26, GS = 14, GC = 8;
  const L = trLayout(t, trTop(t, foc), W, GS, GC); if (!L.u) return { h: '', seen: L.seen };
  const pos = {}, lines = [], dash = [], marks = []; let maxD = 0;
  const cx = id => pos[id].x + W / 2;
  function place(u, x, d) {
    maxD = Math.max(maxD, d);
    const cl = x + (u.w - u.cw) / 2, y = d * RH, cy = y + AV / 2;
    u.mem.forEach((m, i) => { pos[m] = { x: cl + i * (W + GS), y }; });
    u.sps.forEach(s => { const a = u.mem.indexOf(u.id), b = u.mem.indexOf(s.id), x1 = cx(u.id), x2 = cx(s.id), arr = s.st === 'c' ? dash : lines;
      if (Math.abs(a - b) === 1) { const l = Math.min(x1, x2) + AV / 2, r = Math.max(x1, x2) - AV / 2; arr.push(`M${l},${cy}H${r}`); marks.push([(x1 + x2) / 2, cy, s.st]); }
      else { const top = y - 6; arr.push(`M${x1},${y}V${top}H${x2}V${y}`); marks.push([(x1 + x2) / 2, top, s.st]); } });
    let kx = x + (u.w - u.kw) / 2;
    u.groups.forEach((g, gi) => {
      const start = [];
      g.kids.forEach((k, i) => { if (gi || i) kx += GC; if (gi && !i) kx += GC; place(k, kx, d + 1); start.push(cx(k.id)); kx += k.w; });
      const dx = g.sp ? (cx(u.id) + cx(g.sp)) / 2 : cx(u.id), dy = g.sp ? cy + 8 : y + NH, by = (d + 1) * RH - 11 - gi * 4;
      lines.push(`M${dx},${dy}V${by}`, `M${Math.min(dx, ...start)},${by}H${Math.max(dx, ...start)}`, ...start.map(s => `M${s},${by}V${(d + 1) * RH - 2}`));
    });
  }
  place(L.u, 0, 0);
  const w = L.u.w, h = maxD * RH + NH;
  const nodes = Object.keys(pos).map(id => { const x = t.ppl.find(p => p.id === id);
    return trNode(x, pos[id], { fx: id === foc, sel: T.on && T.sel === id, tg: id === tg, up: !L.blood.has(id) && (x.pa || []).some(p => trFind(p)) }); }).join('');
  const mk = marks.map(([x, y, st]) => `<span class="trmk ${st === 'c' ? 'c' : ''}" style="left:${x}px;top:${y}px" aria-hidden="true">${st === 'c' ? '💔' : '♥'}</span>`).join('');
  return { seen: L.seen, h: `<div class="tree" style="width:${w}px;height:${h}px;--tw:${W}px;--ta:${AV}px;--tf:${Z.f}px"><svg class="trsvg" width="${w}" height="${h}" aria-hidden="true"><path d="${lines.join('')}"/><path class="c" d="${dash.join('')}"/></svg>${mk}${nodes}</div>` };
}
function trNode(x, p, o) {
  const v = trView(x), T = S.tr || {}, rel = x.rel || (x.fam ? PROLE[x.id] : '') || (x.dead ? 'Al-Fatihah' : '');
  const act = T.on ? `data-tr="sel|${x.id}"` : `data-tr="view|${x.id}"`;
  return `<button class="trn ${o.sel ? 'on' : ''} ${o.fx ? 'fx' : ''} ${o.tg ? 'tg' : ''} ${x.dead ? 'dead' : ''}" style="left:${p.x}px;top:${p.y}px" ${act} aria-label="${esc(v.full || v.n)}${rel ? ', ' + esc(rel) : ''}">
    <span class="trav" style="background:${esc(v.c)}">${v.ph ? `<img src="${esc(bUrl(v.ph))}" alt="">` : esc(String(v.n).slice(0, 2).toUpperCase())}${T.on ? '<i class="trplus" aria-hidden="true">+</i>' : ''}${o.up ? '<i class="trup" aria-hidden="true">↑</i>' : ''}</span>
    <b>${esc(v.n)}</b>${rel ? `<small>${esc(rel)}</small>` : ''}</button>`;
}
function trInfo(id, foc) {
  const t = trDoc(), x = trFind(id); if (!x) return '';
  const v = trView(x), a = ageY(v.dob), nx = nextOcc(v.dob), r = [], nm = q => esc(trView(trFind(q)).n);
  if (v.full && v.full !== v.n) r.push(['Nama', esc(v.full)]);
  if (x.rel || x.fam) r.push(['Hubungan', esc(x.rel || PROLE[x.id] || '')]);
  if (x.jk) r.push(['Jantina', x.jk === 'L' ? 'Lelaki' : 'Perempuan']);
  if (v.dob) r.push(['Tarikh lahir', esc(fmtD(v.dob)) + (a != null && !x.dead ? ' · ' + a + ' thn' : '')]);
  if (nx && !x.dead) r.push(['Birthday', nx.days === 0 ? 'Hari ni! 🎉' : 'lagi ' + nx.days + ' hari']);
  if (x.dead) r.push(['', 'Al-Fatihah']);
  const pa = (x.pa || []).filter(trFind); if (pa.length) r.push(['Anak kepada', pa.map(nm).join(' & ')]);
  (x.sps || []).filter(s => trFind(s.id)).forEach(s => r.push([s.st === 'c' ? 'Bekas pasangan' : 'Pasangan',
    nm(s.id) + (s.st === 'c' ? ' · bercerai' + (s.dc ? ' ' + esc(fmtD(s.dc)) : '') : ' · berkahwin') + (s.d ? ' · nikah ' + esc(fmtD(s.d)) : '')]));
  const kids = t.ppl.filter(q => (q.pa || []).includes(id)); if (kids.length) r.push(['Anak', kids.map(k => esc(trView(k).n)).join(', ')]);
  if (v.tel && !wkid()) r.push(['Phone', `<a href="tel:${esc(String(v.tel).replace(/[^0-9+]/g, ''))}">${esc(v.tel)}</a>`]);
  if (x.note) r.push(['Nota', esc(x.note)]);
  return `<div class="trinfo"><b>${esc(v.n)}</b>${r.length ? `<dl class="bio">${r.map(([k, val]) => `<div><dt>${k}</dt><dd>${val}</dd></div>`).join('')}</dl>` : '<p class="note">Belum ada butiran.</p>'}
    ${id !== foc ? `<div class="trbtns"><button class="btn ghost" data-tr="foc|${id}">Fokus pada ${esc(v.n)}</button></div>` : ''}</div>`;
}
const trF = (k, lab, ph, type) => `<label class="fl">${lab}<input class="txt" data-tf="${k}" type="${type || 'text'}" value="${esc(S.tr.d[k] ?? '')}" placeholder="${esc(ph || '')}" autocomplete="off" maxlength="120"></label>`;
/* pilihan "Anak kepada": pasangan dalam pokok + seorang sahaja; tak boleh pilih diri sendiri atau keturunan sendiri */
function trPaOpts(self) {
  const t = trDoc(), bad = new Set([self]); let grow = true;
  while (grow) { grow = false; t.ppl.forEach(x => { if (!bad.has(x.id) && (x.pa || []).some(p => bad.has(p))) { bad.add(x.id); grow = true; } }); }
  const nm = id => trView(trFind(id)).n, out = [], ks = new Set();
  t.ppl.forEach(x => { if (bad.has(x.id)) return; (x.sps || []).forEach(s => { if (bad.has(s.id) || !trFind(s.id)) return; const k = [x.id, s.id].sort().join(','); if (ks.has(k)) return; ks.add(k); out.push([k, nm(x.id) + ' & ' + nm(s.id) + (s.st === 'c' ? ' (bercerai)' : '')]); }); });
  t.ppl.forEach(x => { if (!bad.has(x.id)) out.push([x.id, nm(x.id) + ' sahaja']); });
  return out;
}
function trPanel() {
  const T = S.tr; if (!T || !T.on) return '';
  if (!T.sel) return `<p class="note">Tekan orang untuk ubah, atau untuk tambah ibu bapa, adik-beradik, pasangan atau anak dia.</p>`;
  const x = T.nw && T.nw.id === T.sel ? T.nw : trFind(T.sel); if (!x) return '';
  const v = T.nw ? { n: T.d.pg || T.d.n || 'orang baru' } : trView(x), d = T.d;
  if (T.add) return `<div class="trp"><b>Tambah untuk ${esc(v.n)}</b><div class="trbtns">
    <button class="btn ghost" data-tr="new|par">+ Ibu / ayah</button><button class="btn ghost" data-tr="new|sib">+ Adik-beradik</button>
    <button class="btn ghost" data-tr="new|sp">+ Pasangan</button><button class="btn ghost" data-tr="new|kid">+ Anak</button></div>
    <div class="acts"><button class="btn ghost" data-tr="add|0">Batal</button></div></div>`;
  const po = trPaOpts(x.id); if (d.pa && !po.some(o => o[0] === d.pa)) po.unshift([d.pa, d.pa.split(',').map(i => trView(trFind(i)).n).join(' & ')]);
  const sibs = T.nw ? [] : trDoc().ppl.filter(q => trPaKey(q) === trPaKey(x));
  const sps = (d.sps || []).map((s, i) => { const o = trFind(s.id); if (!o) return ''; return `<div class="trsp"><span class="trspn">${esc(trView(o).n)}</span>
      <select class="txt" data-tsp="${i}|st" aria-label="Status dengan ${esc(trView(o).n)}"><option value="m" ${s.st !== 'c' ? 'selected' : ''}>Berkahwin</option><option value="c" ${s.st === 'c' ? 'selected' : ''}>Bercerai</option></select>
      <button class="btn ghost" data-tr="spx|${i}" aria-label="Buang pautan pasangan">✕</button>
      <label class="fl">Tarikh nikah<input class="txt" type="date" data-tsp="${i}|d" value="${esc(s.d || '')}"></label>
      ${s.st === 'c' ? `<label class="fl">Tarikh cerai<input class="txt" type="date" data-tsp="${i}|dc" value="${esc(s.dc || '')}"></label>` : ''}</div>`; }).join('');
  return `<div class="trp"><b>${T.nw ? 'Orang baru' + (d.rel ? ': ' + esc(d.rel) : '') : 'Ubah: ' + esc(v.n)}</b>
    <div class="form">${x.fam ? '' : trF('n', 'Nama penuh', 'cth Ahmad bin Ali')}${trF('pg', 'Panggilan', 'cth Atuk, Opah, Pak Long')}${trF('rel', 'Hubungan', 'cth Abang Syafiq')}
      ${x.fam ? '' : `<label class="fl">Jantina<span class="trjk"><button class="${d.jk === 'L' ? 'on' : ''}" data-tr="jk|L" aria-pressed="${d.jk === 'L'}">Lelaki</button><button class="${d.jk === 'P' ? 'on' : ''}" data-tr="jk|P" aria-pressed="${d.jk === 'P'}">Perempuan</button></span></label>`}
      ${x.fam ? '' : trF('dob', 'Tarikh lahir', '', 'date') + trF('tel', 'Phone', 'cth 012-345 6789', 'tel')}
      <label class="fl">Anak kepada<select class="txt" data-tf="pa"><option value="">Tiada / belum tahu</option>${po.map(([k, n]) => `<option value="${esc(k)}" ${d.pa === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      ${sps ? `<div class="fl trspw">Pasangan<div class="trsps">${sps}</div></div>` : ''}
      ${trF('note', 'Nota', 'cth kampung, kerja, cerita')}
      <label class="fl">Warna bulat<span class="trcols">${TRC.map(c => `<button class="trcol ${d.c === c ? 'on' : ''}" data-tr="col|${c}" style="background:${c}" aria-label="Warna ${c}" aria-pressed="${d.c === c}"></button>`).join('')}</span></label></div>
    ${x.fam ? `<p class="note">Nama, gambar dan tarikh lahir ${esc(pname(x.id))} diubah dalam Butiran keluarga.</p>` : `<label class="trck"><input type="checkbox" data-tf="dead" ${d.dead ? 'checked' : ''}> Dah meninggal dunia (Al-Fatihah)</label>
      <label class="trck"><input type="checkbox" data-tf="imp" ${d.imp ? 'checked' : ''}> Birthday masuk Tarikh penting di Home</label>`}
    <div class="trbtns">${T.nw ? '' : `<button class="btn ghost" data-tr="add|1">+ Tambah saudara</button>`}${x.fam ? '' : `<button class="btn ghost" data-upl="tree|${x.id}">${d.ph ? 'Tukar gambar' : 'Upload gambar'}</button>`}
      ${sibs.length > 1 ? `<button class="btn ghost" data-tr="mv|-1" aria-label="Alih ke kiri">← Kiri</button><button class="btn ghost" data-tr="mv|1" aria-label="Alih ke kanan">Kanan →</button>` : ''}
      ${x.fam || T.nw ? '' : `<button class="btn ghost trdel" data-tr="del|1">${T.sure ? 'Pasti buang?' : 'Buang'}</button>`}</div>
    <div class="acts"><button class="btn ghost" data-tr="x|1">Batal</button><button class="btn" data-tr="ok|1">Simpan</button></div></div>`;
}
function trFoc(owner) { const f = S.open.trf; return f && f.o === owner && trFind(f.id) ? f.id : owner; }
function treeCard(owner) {
  if (!S.ready) return '';
  owner = owner === 'mira' ? 'mira' : 'syafiq';
  const T = S.tr || {}, on = !!T.on, vw = !on && S.open.trv && trFind(S.open.trv) ? S.open.trv : null, foc = trFoc(owner);
  const R = trTree(foc, vw), z = trZ();
  let loose = '';
  if (on) { const seen = new Set([...R.seen, ...trTree('syafiq').seen, ...trTree('mira').seen]), lo = trDoc().ppl.filter(x => !seen.has(x.id));
    if (lo.length) loose = `<div class="trloose"><p class="note">Belum disambung. Tekan, kemudian pilih "Anak kepada" atau tambah pasangan:</p><div class="trbtns">${lo.map(x => `<button class="btn ghost ${T.sel === x.id ? 'on' : ''}" data-tr="sel|${x.id}">${esc(trView(x).n)}</button>`).join('')}</div></div>`; }
  const tabs = ['syafiq', 'mira'].map(id => `<button role="tab" aria-selected="${foc === id}" data-tr="foc|${id}">Belah ${esc(pname(id))}</button>`).join('')
    + (foc !== 'syafiq' && foc !== 'mira' ? `<button role="tab" aria-selected="true" data-tr="foc|${owner}" aria-label="Tutup fokus">${esc(trView(trFind(foc)).n)} ✕</button>` : '');
  trCenter();
  return `<div class="card ftree" data-ck="tree"><div class="head"><h2>Family tree</h2><span class="trzm"><button data-tr="z|-1" aria-label="Rapatkan gambar" ${z <= 0 ? 'disabled' : ''}>−</button><button data-tr="z|1" aria-label="Besarkan gambar" ${z >= 2 ? 'disabled' : ''}>+</button></span>${trCan() ? `<button class="sedit ${on ? 'on' : ''}" data-tr="edit|1">${on ? 'Siap' : 'Edit'}</button>` : ''}</div>
    <div class="trfoc" role="tablist">${tabs}</div>
    <div class="trwrap">${R.h}</div>${loose}${vw ? trInfo(vw, foc) : ''}${trPanel()}</div>`;
}
/* tengahkan orang yang dipilih / fokus selepas render */
function trCenter() { requestAnimationFrame(() => { const w = document.querySelector('.ftree .trwrap'); if (!w) return;
  const n = w.querySelector('.trn.on') || w.querySelector('.trn.tg') || w.querySelector('.trn.fx'); if (n) w.scrollLeft = Math.max(0, n.offsetLeft + n.offsetWidth / 2 - w.clientWidth / 2); }); }
function trSaveDoc(t) { t.v = 2; S.family.tree = t; save('family', 'tree'); }
function trClone() { return JSON.parse(JSON.stringify(trDoc())); }
function trSel(id) { const x = trFind(id); if (!x) return; S.tr.sel = id; S.tr.add = false; S.tr.sure = false; S.tr.nw = null;
  S.tr.d = { n: x.n || '', pg: x.pg || '', rel: x.rel || '', jk: x.jk || '', dob: x.dob || '', tel: x.tel || '', note: x.note || '', c: x.c || '', dead: !!x.dead, imp: !!x.imp, ph: x.ph || null,
    pa: trPaKey(x), sps: (x.sps || []).filter(s => trFind(s.id)).map(s => Object.assign({}, s)) }; }
function trClick(b, d) {
  if (!d.tr) return false;
  const [a, v] = d.tr.split('|'), R = () => (render(true), true);
  if (a === 'view') { S.open.trv = S.open.trv === v ? null : v; return R(); }
  if (a === 'foc') { S.open.trf = { o: S.person, id: v }; S.open.trv = null; return R(); }
  if (a === 'z') { try { localStorage.setItem('hs:trz', String(Math.max(0, Math.min(2, trZ() + (+v))))); } catch (e) {} return R(); }
  if (!trCan()) return true;
  S.tr = S.tr || {};
  if (a === 'edit') { S.tr = S.tr.on ? {} : { on: true }; S.open.trv = null; return R(); }
  if (!S.tr.on) return true;
  if (a === 'sel') { if (S.tr.sel === v && !S.tr.nw) { S.tr.sel = null; return R(); } trSel(v); return R(); }
  if (a === 'add') { S.tr.add = v === '1'; return R(); }
  if (a === 'col') { S.tr.d.c = S.tr.d.c === v ? '' : v; return R(); }
  if (a === 'jk') { S.tr.d.jk = S.tr.d.jk === v ? '' : v; return R(); }
  if (a === 'spx') { S.tr.d.sps.splice(+v, 1); return R(); }
  if (a === 'x') { S.tr.sel = null; S.tr.nw = null; S.tr.d = null; return R(); }
  const t = trClone(), anc = t.ppl.find(x => x.id === S.tr.sel), has = id => t.ppl.some(q => q.id === id);
  if (a === 'new' && anc) {
    const an = trView(anc).n, pa = (anc.pa || []).filter(has), sp = (anc.sps || []).filter(s => has(s.id));
    const nw = { id: 't' + newId(), o: 999 }; let dpa = '', dsps = [], rel = '';
    if (v === 'par') { if (pa.length >= 2) { toast(an + ' dah ada ibu dan ayah. Tekan mereka untuk ubah.'); return true; }
      nw.lk = anc.id; rel = 'Ibu / ayah ' + an; if (pa.length === 1) dsps = [{ id: pa[0], st: 'm' }]; }
    if (v === 'sib') { if (!pa.length) { toast('Tambah ibu atau ayah ' + an + ' dulu, baru boleh tambah adik-beradik.'); return true; }
      dpa = pa.slice().sort().join(','); nw.o = (anc.o || 0) + .5; rel = 'Adik-beradik ' + an; }
    if (v === 'sp') { dsps = [{ id: anc.id, st: 'm' }]; rel = 'Pasangan ' + an; }
    if (v === 'kid') { const cur = sp.filter(s => s.st !== 'c'), o = cur[cur.length - 1] || sp[sp.length - 1]; dpa = (o ? [anc.id, o.id] : [anc.id]).sort().join(','); rel = 'Anak ' + an; }
    S.tr.nw = nw; S.tr.sel = nw.id; S.tr.add = false; S.tr.sure = false;
    S.tr.d = { n: '', pg: '', rel, jk: '', dob: '', tel: '', note: '', c: '', dead: false, imp: false, ph: null, pa: dpa, sps: dsps };
    return R();
  }
  if (a === 'ok') {
    const D = S.tr.d, tr = s => String(s ?? '').trim().slice(0, 120), nw = S.tr.nw && S.tr.nw.id === S.tr.sel ? S.tr.nw : null;
    let x = t.ppl.find(p => p.id === S.tr.sel);
    if (!x && nw) x = { id: nw.id, o: nw.o };
    if (!x) return R();
    if (!x.fam && !tr(D.n) && !tr(D.pg)) { toast('Isi nama atau panggilan dulu.'); return true; }
    if (nw) t.ppl.push(x);
    ['pg', 'rel', 'note'].forEach(k => { x[k] = tr(D[k]) || undefined; });
    x.c = D.c || undefined;
    if (!x.fam) { x.n = tr(D.n) || undefined; x.jk = D.jk || undefined; x.dob = D.dob || undefined; x.tel = tr(D.tel).slice(0, 30) || undefined; x.dead = D.dead || undefined; x.imp = D.imp || undefined; x.ph = D.ph || undefined; }
    const pa = (D.pa ? D.pa.split(',') : []).filter(id => id !== x.id && has(id)); x.pa = pa.length ? pa : undefined;
    /* pasangan disimpan dua belah */
    const old = (x.sps || []).map(s => s.id), nsp = (D.sps || []).filter(s => s.id !== x.id && has(s.id)).map(s => ({ id: s.id, st: s.st === 'c' ? 'c' : 'm', d: s.d || undefined, dc: s.st === 'c' && s.dc || undefined }));
    x.sps = nsp.length ? nsp : undefined;
    old.filter(id => !nsp.some(s => s.id === id)).forEach(id => { const o = t.ppl.find(q => q.id === id); if (o && o.sps) { o.sps = o.sps.filter(s => s.id !== x.id); if (!o.sps.length) delete o.sps; } });
    nsp.forEach(s => { const o = t.ppl.find(q => q.id === s.id); o.sps = (o.sps || []).filter(q => q.id !== x.id).concat({ id: x.id, st: s.st, d: s.d, dc: s.dc }); });
    /* ibu / ayah baru: sambung pada anak; kalau dah ada seorang, semua anak orang tu dapat ibu bapa yang sama */
    if (nw && nw.lk) { const k = t.ppl.find(q => q.id === nw.lk), p0 = k ? (k.pa || []).filter(has) : [];
      if (k && !p0.length) k.pa = [x.id];
      else if (k && p0.length === 1) t.ppl.forEach(q => { const qp = (q.pa || []).filter(has); if (qp.length === 1 && qp[0] === p0[0]) q.pa = [p0[0], x.id]; }); }
    trNorm(t); trSaveDoc(JSON.parse(JSON.stringify(t)));
    S.tr = { on: true, sel: null }; toast('Disimpan.'); return R();
  }
  if (!anc) return R();
  if (a === 'mv') { const k = trPaKey(anc), row = t.ppl.filter(p => trPaKey(p) === k).sort((p, q) => (p.o || 0) - (q.o || 0)), i = row.indexOf(anc), j = i + (+v);
    if (j < 0 || j >= row.length) return R(); const o = row[j].o; row[j].o = anc.o; anc.o = o; if (row[j].o === anc.o) anc.o += +v * .5; trNorm(t); trSaveDoc(t); return R(); }
  if (a === 'del' && !anc.fam) { if (!S.tr.sure) { S.tr.sure = true; return R(); }
    t.ppl = t.ppl.filter(p => p.id !== anc.id);
    t.ppl.forEach(p => { if (p.sps) { p.sps = p.sps.filter(s => s.id !== anc.id); if (!p.sps.length) delete p.sps; } if (p.pa) { p.pa = p.pa.filter(q => q !== anc.id); if (!p.pa.length) delete p.pa; } });
    trNorm(t); trSaveDoc(t); S.tr = { on: true, sel: null }; toast('Dibuang dari pokok.'); return R(); }
  return R();
}
/* nombor susunan semula dalam setiap kumpulan adik-beradik (ibu bapa sama) */
function trNorm(t) { const g = {}; t.ppl.forEach(x => { const k = trPaKey(x) || '-'; (g[k] = g[k] || []).push(x); });
  Object.values(g).forEach(a => a.sort((p, q) => (p.o || 0) - (q.o || 0)).forEach((x, i) => { x.o = i + 1; })); }
function trInput(e) { const ds = e.target.dataset || {}; if (!S.tr || !S.tr.d) return;
  if (ds.tf) { S.tr.d[ds.tf] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; return; }
  if (ds.tsp) { const [i, k] = ds.tsp.split('|'), s = S.tr.d.sps && S.tr.d.sps[+i]; if (!s) return; s[k] = e.target.value; if (k === 'st' && e.type === 'change') render(true); } }
document.addEventListener('input', trInput); document.addEventListener('change', trInput);
/* gambar orang dalam pokok (dipanggil dari pengendali upload dalam app.js) */
function trPhoto(id, r) { if (S.tr && S.tr.d && S.tr.sel === id) { S.tr.d.ph = { id: r.id }; return; }
  const t = trClone(), x = t.ppl.find(p => p.id === id); if (x) { x.ph = { id: r.id }; trSaveDoc(t); } }
/* birthday orang dalam pokok yang ditanda "masuk Tarikh penting" */
function trDates() { return trDoc().ppl.filter(x => !x.fam && x.imp && x.dob && !x.dead).map(x => { const nx = nextOcc(x.dob), n = x.pg || x.n;
  return { ic: '🎂', cls: '', n: 'Birthday ' + n, x: nx, sub: nx ? dm(nx.date) + ' · genap ' + nx.turns + ' tahun' + (x.rel ? ' · ' + x.rel : '') : '' }; }); }
