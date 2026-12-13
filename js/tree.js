/* tree.js (29 Nov 2026, v2 30 Nov 2026): Family tree dalam tab Mira dan Syafiq. Tablet anak boleh tengok (family/* dalam kidRead), hanya ibu bapa boleh ubah.
 * Data: family/tree = {v:2, ppl:[{id, fam (1 = orang dalam app: nama, gambar, tarikh lahir dari family/<id>), n nama, pg panggilan, pgs {ab,ak,c}, est {dob}, rel hubungan, jk 'L'|'P',
 *   pa [id ibu bapa], sps [{id pasangan, st 'm' berkahwin | 'c' bercerai, d tarikh nikah, dc tarikh cerai}] (disimpan dua belah), o susunan adik-beradik,
 *   dob, tel, note, ph gambar {id}, c warna, dead, imp (masuk Tarikh penting)}]}. Data v1 (g generasi, sp) dinaik taraf oleh trUp() masa dibaca.
 * Paparan: susun atur JS (trTree) dengan garisan SVG. Fokus: tab Syafiq = belah Syafiq, tab Mira = belah Mira (S.open.trf {o tab, id}).
 *   Akar = moyang paling atas orang fokus (trTop). Gaya Album Moden disimpan dalam hs:trmode.
 * Edit: S.tr = {on, sel, add, d (draf), nw (orang baru belum disimpan), sure}. Klik: data-tr="aksi|id". Input: data-tf="medan", data-tsp="i|medan". */
const TRC = ['#D6E6FB', '#E9DFFA', '#FBF2CC', '#FCE3CF', '#CBEBDD', '#F7D6DE', '#EDE7DF'];
const TRMODES = { tree: 'Pokok', list: 'Senarai', radial: 'Bulatan' };
let trAlbumMode = 'tree', trAlbumPlay = true;
const trAlbumFolds = new Map();
try { const saved = localStorage.getItem('hs:trmode'); if (Object.hasOwn(TRMODES, saved)) trAlbumMode = saved; } catch (_) {}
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
/* Satu unit mengumpulkan ahli direct, pasangan dan anak mengikut ibu bapa. */
function trLayout(t, rootId) {
  const people = new Map(t.ppl.map(x => [x.id, x])), seen = new Set(), units = new Map();
  function build(id, depth) {
    if (seen.has(id) || !people.has(id)) return null;
    seen.add(id);
    const x = people.get(id);
    const spouses = (x.sps || []).filter(s => people.has(s.id) && !seen.has(s.id));
    spouses.forEach(s => seen.add(s.id));
    const ex = spouses.filter(s => s.st === 'c').reverse(), current = spouses.filter(s => s.st !== 'c');
    const order = [...ex.map(s => s.id), '', ...current.map(s => s.id)];
    const children = new Map(order.map(key => [key, []]));
    t.ppl.filter(k => (k.pa || []).includes(id) && !seen.has(k.id)).sort(trSiblingOrder).forEach(k => {
      const other = k.pa.find(p => p !== id && children.has(p)) || '';
      children.get(other).push(k.id);
    });
    const u = { id, depth, ex, current, groups: [], count: 0 };
    units.set(id, u);
    children.forEach((ids, spouse) => {
      const kids = ids.map(k => build(k, depth + 1)).filter(Boolean);
      if (kids.length) u.groups.push({ spouse, kids });
      u.count += kids.reduce((sum, k) => sum + 1 + k.count, 0);
    });
    return u;
  }
  return { root: build(rootId, 0), seen, units };
}
function trSiblingOrder(a, b) {
  return ((a.o || Infinity) - (b.o || Infinity) || 0)
    || String(trView(a).dob || '9999').localeCompare(String(trView(b).dob || '9999'));
}
function trCalls(x, direct) {
  const pg = x.pgs || {}, calls = [], base = direct || x;
  const key = trPaKey(base);
  const siblings = key ? trDoc().ppl.filter(q => trPaKey(q) === key).sort(trSiblingOrder) : [];
  const i = siblings.findIndex(q => q.id === base.id), rank = Math.min(i, 5);
  const youngest = i >= 0 && i === siblings.length - 1 && siblings.length > 2;
  const suffix = youngest ? 'Su' : ['Long', 'Ngah', 'Lang', 'Andak', 'Cik', 'Uda'][rank];
  const sex = p => p.jk || (p.fam ? ({ mira: 'P', syafiq: 'L', maliq: 'L', musa: 'L' })[p.id] : '');
  const jk = sex(x), baseSex = sex(base);
  const sibling = youngest ? 'Usu' : jk === 'P'
    ? 'Kak ' + ['Long', 'Ngah', 'Lang', 'Andak', 'Chik', 'Uda'][rank]
    : ['Along', 'Angah', 'Alang', 'Andak', 'Achik', 'Uda'][rank];
  const directTitle = base.pgs?.ak || (/^(Mak|Pak)\s+/i.test(base.pg || '') ? base.pg : '');
  const spouseSuffix = directTitle.replace(/^(Mak|Pak)\s+/i, '');
  const akSuffix = direct ? (spouseSuffix || suffix) : suffix;
  const add = (label, value, guess) => { if (value || guess) calls.push([label, value || guess, !value]); };
  add('Panggilan', x.pg);
  add('Adik-beradik', pg.ab, !direct && jk && i >= 0 ? sibling : '');
  const prefix = jk === 'P' || (!jk && direct && baseSex === 'L') ? 'Mak' : jk === 'L' || (!jk && direct && baseSex === 'P') ? 'Pak' : '';
  add('Anak buah', pg.ak, prefix && akSuffix && (spouseSuffix || i >= 0) ? prefix + ' ' + akSuffix : '');
  add('Cucu', pg.c);
  return calls;
}
const trYear = dob => String(dob || '').match(/^\d{4}/)?.[0] || '';
function trBirth(x, v = trView(x)) {
  const year = trYear(v.dob);
  if (x.est?.dob && year) return '~' + year + ' (anggaran)';
  return /^\d{4}-\d{2}-\d{2}$/.test(v.dob || '') ? fmtD(v.dob) : String(v.dob || '');
}
function trAvatar(v) {
  const initials = [...String(v.n)].slice(0, 2).join('').toUpperCase();
  const url = v.ph && bUrl(v.ph);
  const color = /^#[\da-f]{3,8}$/i.test(v.c || '') ? v.c : TRC[6];
  return `<span class="trav" style="background:${color}" aria-hidden="true"><span>${esc(initials)}</span>${url ? `<img src="${esc(url)}" alt="" loading="lazy">` : ''}</span>`;
}
function trNode(x, direct, foc, selected) {
  const v = trView(x), birth = trBirth(x, v);
  const calls = trCalls(x, direct).filter(([label]) => label !== 'Panggilan' || x.pg !== v.n);
  const action = S.tr?.on ? 'sel' : 'view';
  return `<button type="button" class="trn ${x.dead ? 'dead' : ''}" data-tr="${action}|${esc(x.id)}" data-tr-person="${esc(x.id)}" ${x.id === selected || x.id === foc ? 'aria-current="true"' : ''} aria-label="${esc(v.full || v.n)}">
    ${trAvatar(v)}<b class="trname">${esc(v.n)}</b>
    ${calls.map(([label, name, guess]) => `<span class="trcall">${label} <b class="${guess ? 'trauto' : ''}">${esc(name)}</b></span>`).join('')}
    ${birth ? `<span class="trbirth ${x.est?.dob ? 'trest' : ''}">${esc(birth)}</span>` : ''}</button>`;
}
function trUnit(u, foc, selected, folded, position = '') {
  const x = trFind(u.id);
  const direct = trNode(x, null, foc, selected);
  const pairs = u.current.length ? u.current.map(s => `<div class="trpair">${direct}<span class="trheart" aria-hidden="true"><i>♥</i></span>${trNode(trFind(s.id), x, foc, selected)}</div>`).join('') : `<div class="trpair solo">${direct}</div>`;
  const ex = u.ex.map(s => {
    const v = trView(trFind(s.id)), years = [trYear(s.d), trYear(s.dc)].filter(Boolean).join('–') || trYear(v.dob);
    return `<button type="button" class="trex" data-tr="${S.tr?.on ? 'sel' : 'view'}|${esc(s.id)}" data-tr-person="${esc(s.id)}" aria-label="Bekas pasangan: ${esc(v.n)}" ${[foc, selected].includes(s.id) ? 'aria-current="true"' : ''}><b>${esc(v.n)}</b>${years ? `<span>${years}</span>` : ''}</button>`;
  }).join('');
  const toggle = u.count ? `<button type="button" class="trfold" data-tr="fold|${esc(u.id)}" aria-expanded="${!folded}" aria-label="${folded ? 'Buka ' + u.count + ' keturunan' : 'Lipat cabang'} ${esc(trView(x).n)}">${folded ? '+' + u.count + ' ▾' : 'Lipat ▴'}</button>` : '';
  return `<div class="trunit ${u.depth ? '' : 'trroot'} ${u.current.length ? '' : 'trsingle'}" style="--tr-depth:${Math.min(u.depth, 8)};${position}">${ex ? `<div class="trexes">${ex}</div>` : ''}<div class="trpairs">${pairs}${toggle}</div></div>`;
}
function trTree(foc, selected, mode, owner, reveal = false) {
  const t = trDoc(), L = trLayout(t, trTop(t, foc));
  if (!L.root) return { ...L, h: '' };
  const scope = owner + '|' + L.root.id;
  if (!trAlbumFolds.has(scope)) trAlbumFolds.set(scope, new Map());
  const overrides = trAlbumFolds.get(scope);
  const folded = u => u.count && (overrides.get(u.id) ?? (u.depth >= 2 && !S.tr?.on));
  const contains = (u, id) => u.id === id || [...u.ex, ...u.current].some(s => s.id === id);
  function revealFocus(u) {
    if (contains(u, foc)) return true;
    if (!u.groups.some(g => g.kids.some(revealFocus))) return false;
    if (folded(u)) overrides.set(u.id, false);
    return true;
  }
  if (reveal) revealFocus(L.root);
  const groups = u => folded(u) ? [] : u.groups;
  const kids = u => groups(u).flatMap(g => g.kids);
  const card = (u, style) => trUnit(u, foc, selected, folded(u), style);
  if (mode === 'list') {
    const row = u => `<li>${card(u)}${groups(u).map(g => `<ul>${g.kids.map(row).join('')}</ul>`).join('')}</li>`;
    return { ...L, scope, h: `<ul class="trlist">${row(L.root)}</ul>` };
  }

  const gap = 20, pos = new Map(), sizes = new Map(), levels = [], lines = [], rings = [];
  function measure(u) {
    const width = (u.current.length ? 244 : 140) + (u.ex.length ? 78 : 0);
    const height = Math.max(184 * Math.max(1, u.current.length) + 28, 56 * u.ex.length + 12);
    const branch = kids(u).map(measure).reduce((sum, k, i) => sum + k.branch + (i ? gap : 0), 0);
    const size = { width, height, branch: Math.max(width, branch), childrenWidth: branch };
    sizes.set(u, size);
    (levels[u.depth] ??= []).push(u);
    return size;
  }
  const rootSize = measure(L.root);
  let width, height;
  if (mode === 'radial') {
    const leaves = new Map();
    function weigh(u) {
      const weight = kids(u).map(weigh).reduce((a, b) => a + b, 0) || 1;
      leaves.set(u, weight);
      return weight;
    }
    weigh(L.root);
    function angles(u, start, span) {
      pos.set(u, { angle: start + span / 2 });
      kids(u).forEach(k => {
        const step = span * leaves.get(k) / leaves.get(u);
        angles(k, start, step); start += step;
      });
    }
    const turn = 2 * Math.PI;
    angles(L.root, -Math.PI / 2, turn);
    const radii = [0];
    const clearance = levels.map(row => Math.max(...row.map(u => {
      const size = sizes.get(u);
      return Math.hypot(size.width, size.height) / 2;
    })));
    levels.slice(1).forEach((row, index) => {
      const d = index + 1, order = row.map(u => (pos.get(u).angle + turn) % turn).sort((a, b) => a - b);
      const separation = order.length > 1 ? Math.min(...order.map((a, i) => ((order[(i + 1) % order.length] - a + turn) % turn))) : Math.PI;
      radii[d] = Math.ceil(Math.max(radii[d - 1] + clearance[d - 1] + clearance[d] + gap,
        (2 * clearance[d] + gap) / (2 * Math.sin(separation / 2))));
    });
    const center = Math.ceil(radii.at(-1) + clearance.at(-1) + 14);
    width = height = Math.max(320, 2 * center);
    radii.slice(1).forEach(r => rings.push(`<circle cx="${center}" cy="${center}" r="${r}"/>`));
    pos.forEach((p, u) => {
      p.x = center + Math.cos(p.angle) * radii[u.depth];
      p.y = center + Math.sin(p.angle) * radii[u.depth];
    });
    pos.forEach((p, u) => kids(u).forEach(k => {
      const q = pos.get(k);
      lines.push(`M${p.x},${p.y}L${q.x},${q.y}`);
    }));
  } else {
    const rows = [12], rowHeights = levels.map(row => Math.max(...row.map(u => sizes.get(u).height)));
    rowHeights.forEach(h => rows.push(rows.at(-1) + h + 28));
    function place(u, left) {
      const { branch, childrenWidth } = sizes.get(u), x = left + branch / 2, y = rows[u.depth];
      pos.set(u, { x, y });
      let next = left + (branch - childrenWidth) / 2;
      groups(u).forEach(g => {
        const size = sizes.get(u), former = u.ex.findIndex(s => s.id === g.spouse);
        const from = former >= 0 ? x - size.width / 2 + 35 : x + (u.ex.length ? 39 : 0);
        const pair = Math.max(0, u.current.findIndex(s => s.id === g.spouse));
        g.kids.forEach(k => {
          place(k, next);
          const q = pos.get(k), to = q.x + (k.ex.length ? 39 : 0), mid = q.y - 14;
          const start = y + (former >= 0 ? 56 * former + 25 : 184 * pair + 178);
          lines.push(`M${from},${start}V${mid}H${to}V${q.y}`);
          next += sizes.get(k).branch + gap;
        });
      });
    }
    place(L.root, 10);
    width = rootSize.branch + 20;
    height = rows.at(-1) - 16;
  }
  const nodes = [...pos].map(([u, p]) => card(u, `left:${p.x}px;top:${p.y}px;width:${sizes.get(u).width}px`)).join('');
  return { ...L, scope, h: `<div class="tree ${mode === 'radial' ? 'trradial' : ''}" style="width:${width}px;height:${height}px">
    <svg class="trsvg" width="${width}" height="${height}" aria-hidden="true">${rings.join('')}<path d="${lines.join('')}"/></svg>${nodes}</div>` };
}
function trInfo(id, foc, units) {
  const t = trDoc(), x = trFind(id); if (!x) return '';
  const v = trView(x), year = trYear(v.dob), birth = trBirth(x, v);
  const exact = !x.est?.dob && /^\d{4}-\d{2}-\d{2}$/.test(v.dob || '');
  const age = exact ? ageY(v.dob) : x.est?.dob && year ? new Date().getFullYear() - +year : null;
  const nx = exact && nextOcc(v.dob), rows = [], nm = q => esc(trView(trFind(q)).n);
  const relation = x.rel || (x.fam && PROLE[x.id]);
  if (relation) rows.push(['Hubungan', esc(relation)]);
  if (x.jk) rows.push(['Jantina', x.jk === 'L' ? 'Lelaki' : 'Perempuan']);
  if (birth) rows.push(['Tarikh lahir', esc(birth)]);
  if (!x.dead && Number.isFinite(age) && age >= 0) rows.push(['Umur', (x.est?.dob ? '~' : '') + age + ' tahun']);
  if (nx && !x.dead) rows.push(['Birthday', nx.days === 0 ? 'Hari ni! 🎉' : 'lagi ' + nx.days + ' hari']);
  if (x.dead) rows.push(['', 'Al-Fatihah']);
  const pa = (x.pa || []).filter(trFind);
  if (pa.length) rows.push(['Anak kepada', pa.map(nm).join(' &amp; ')]);
  const unit = [...units.values()].find(u => u.current.some(s => s.id === id));
  trCalls(x, unit && trFind(unit.id)).forEach(([label, name, guess]) =>
    rows.push([label, guess ? `<span class="trauto">${esc(name)}</span> <small>(anggaran)</small>` : esc(name)]));
  (x.sps || []).forEach(s => {
    const other = trFind(s.id); if (!other) return;
    const spouse = trView(other), bd = trBirth(other, spouse);
    rows.push([s.st === 'c' ? 'Bekas pasangan' : 'Pasangan',
      esc(spouse.full || spouse.n) + (bd ? ' · lahir ' + esc(bd) : '')
      + (s.d ? ' · nikah ' + esc(fmtD(s.d)) : '') + (s.st === 'c' && s.dc ? ' · cerai ' + esc(fmtD(s.dc)) : ''), true]);
  });
  const kids = t.ppl.filter(q => (q.pa || []).includes(id)).sort(trSiblingOrder);
  if (kids.length) rows.push(['Anak', kids.map(k => esc(trView(k).n)).join(', '), true]);
  if (v.tel && !wkid()) rows.push(['Phone', `<a href="tel:${esc(String(v.tel).replace(/[^0-9+]/g, ''))}">${esc(v.tel)}</a>`]);
  if (x.note) rows.push(['Nota', esc(x.note), true]);
  const mini = !!S.open.trmini;
  return `<section class="trinfo" aria-label="Butiran keluarga" aria-live="polite">
    <div class="trinfohead">${trAvatar(v)}<strong>${esc(v.full || v.n)}</strong>
      <button type="button" data-tr="mini|1" aria-label="${mini ? 'Besarkan panel' : 'Kecilkan panel'}" aria-expanded="${!mini}">${mini ? '▴' : '▾'}</button>
      <button type="button" data-tr="close|1" aria-label="Tutup panel">✕</button></div>
    ${mini ? '' : `<div class="trinfobody"><dl>${rows.map(([key, val, wide]) => `<div class="${wide ? 'trwide' : ''}"><dt>${key}</dt><dd>${val}</dd></div>`).join('')}</dl>
      ${id !== foc ? `<button type="button" class="trfocusbtn" data-tr="foc|${esc(id)}">Fokus pada ${esc(v.n)}</button>` : ''}</div>`}</section>`;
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
      ${trF('pgs.ab', 'Adik-beradik panggil', 'cth Kak Long')}${trF('pgs.ak', 'Anak buah panggil', 'cth Pak Ngah')}${trF('pgs.c', 'Cucu panggil', 'cth Opah')}
      ${x.fam ? '' : `<label class="fl">Jantina<span class="trjk"><button class="${d.jk === 'L' ? 'on' : ''}" data-tr="jk|L" aria-pressed="${d.jk === 'L'}">Lelaki</button><button class="${d.jk === 'P' ? 'on' : ''}" data-tr="jk|P" aria-pressed="${d.jk === 'P'}">Perempuan</button></span></label>`}
      ${x.fam ? '' : trF('dob', 'Tarikh lahir', '', 'date') + trF('tel', 'Phone', 'cth 012-345 6789', 'tel')}
      <label class="trck"><input type="checkbox" data-tf="est.dob" ${d['est.dob'] ? 'checked' : ''}> Tarikh lahir dianggar</label>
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
  const T = S.tr || {}, on = !!T.on, foc = trFoc(owner), mode = trAlbumMode;
  const vw = !on && S.open.trvOwner === owner && trFind(S.open.trv) ? S.open.trv : null;
  const scopeKey = owner + '|' + foc + '|' + mode;
  const old = document.querySelector('.ftree .trwrap');
  const changed = old?.dataset.trChart !== scopeKey, play = changed || trAlbumPlay;
  const R = trTree(foc, on ? T.sel : vw, mode, owner, old?.dataset.trFocus !== owner + '|' + foc);
  trAlbumPlay = false;
  let loose = '';
  if (on) {
    const t = trDoc(), seen = new Set([...R.seen, ...trLayout(t, trTop(t, 'syafiq')).seen, ...trLayout(t, trTop(t, 'mira')).seen]);
    const lo = t.ppl.filter(x => !seen.has(x.id));
    if (lo.length) loose = `<div class="trloose"><p class="note">Belum disambung. Tekan, kemudian pilih "Anak kepada" atau tambah pasangan:</p><div class="trbtns">${lo.map(x => `<button class="btn ghost ${T.sel === x.id ? 'on' : ''}" data-tr="sel|${esc(x.id)}">${esc(trView(x).n)}</button>`).join('')}</div></div>`;
  }
  /* 13 Dis 2026: carta ikut satu keturunan; ibu bapa pasangan yang tak masuk carta jadi butang "Keluarga ..." supaya tiada cabang hilang */
  let other = '';
  if (!on && R.seen) { const t = trDoc(), sn = new Set(R.seen), L = t.ppl.filter(x => sn.has(x.id) && (x.pa || []).some(p => trFind(p) && !sn.has(p)));
    if (L.length) other = `<div class="trbtns trother">${L.slice(0, 8).map(x => { const ps = (x.pa || []).filter(p => trFind(p)), ms = ps.filter(p => !sn.has(p)); return `<button class="btn ghost" data-tr="foc|${esc(ms[0])}">Keluarga ${esc(trView(ms.length === ps.length ? x : trFind(ms[0])).n)} ›</button>`; }).join('')}</div>`; }
  const tabs = ['syafiq', 'mira'].map(id => `<button role="tab" aria-selected="${foc === id}" data-tr="foc|${id}">Belah ${esc(pname(id))}</button>`).join('')
    + (foc !== 'syafiq' && foc !== 'mira' ? `<button role="tab" aria-selected="true" data-tr="foc|${owner}" aria-label="Tutup fokus">${esc(trView(trFind(foc)).n)} ✕</button>` : '');
  const modes = Object.entries(TRMODES).map(([id, label]) =>
    `<button type="button" aria-pressed="${mode === id}" data-tr="mode|${id}">${label}</button>`).join('');
  trCenter(changed ? null : old, on && T.sel || foc, mode, scopeKey);
  return `<div class="card ftree" data-ck="tree"><div class="head"><h2>Family tree</h2>${trCan() ? `<button class="sedit ${on ? 'on' : ''}" data-tr="edit|1">${on ? 'Siap' : 'Edit'}</button>` : ''}</div>
    <div class="trfoc" role="tablist" aria-label="Belah keluarga">${tabs}</div>
    <div class="trmodes" role="group" aria-label="Gaya paparan">${modes}</div>
    <div class="trtools">${R.root?.count ? '<button type="button" data-tr="all|open">Buka semua</button><button type="button" data-tr="all|fold">Lipat</button>' : ''}<button type="button" data-tr="replay|1">Main semula</button></div>
    <div class="trwrap ${play ? 'trenter' : ''}" data-tr-chart="${esc(scopeKey)}" data-tr-focus="${esc(owner + '|' + foc)}" role="region" aria-label="Carta keluarga" tabindex="0">${R.h || '<p class="note">Belum ada ahli keluarga.</p>'}</div>
    ${other}${loose}${trPanel()}${vw ? trInfo(vw, foc, R.units) : ''}</div>`;
}
function trCenter(old, id, mode, key) {
  const scroll = old && [old.scrollLeft, old.scrollTop];
  const panelTop = document.querySelector('.ftree .trinfobody')?.scrollTop;
  const active = document.activeElement;
  const action = active?.closest('.ftree') ? active.dataset.tr : null;
  requestAnimationFrame(() => {
    const w = document.querySelector('.ftree .trwrap');
    if (!w || w.dataset.trChart !== key) return;
    if (scroll) { w.scrollLeft = scroll[0]; w.scrollTop = scroll[1]; }
    else if (mode !== 'list') {
      const n = (mode === 'tree' && id === S.person ? null : [...w.querySelectorAll('[data-tr-person]')].find(el => el.dataset.trPerson === id)) || w.querySelector('.trn'); /* Pokok: mula dari moyang di atas */
      if (n) {
        const a = n.getBoundingClientRect(), b = w.getBoundingClientRect();
        w.scrollLeft += a.left - b.left + (a.width - b.width) / 2;
        if (mode === 'radial') w.scrollTop += a.top - b.top + (a.height - b.height) / 2;
      }
    }
    const panel = document.querySelector('.ftree .trinfobody');
    if (panel && panelTop && !S.open.trResetPanel) panel.scrollTop = panelTop;
    S.open.trResetPanel = false;
    if (action && document.activeElement === document.body) {
      const next = [...document.querySelectorAll('.ftree [data-tr]')].find(el => el.dataset.tr === action);
      next?.focus({ preventScroll: true });
    }
  });
}
function trSaveDoc(t) { t.v = 2; S.family.tree = t; save('family', 'tree'); }
function trClone() { return JSON.parse(JSON.stringify(trDoc())); }
function trSel(id) { const x = trFind(id); if (!x) return; S.tr.sel = id; S.tr.add = false; S.tr.sure = false; S.tr.nw = null;
  S.tr.d = { n: x.n || '', pg: x.pg || '', rel: x.rel || '', jk: x.jk || '', dob: x.dob || '', tel: x.tel || '', note: x.note || '', c: x.c || '', dead: !!x.dead, imp: !!x.imp, ph: x.ph || null,
    'pgs.ab': x.pgs?.ab || '', 'pgs.ak': x.pgs?.ak || '', 'pgs.c': x.pgs?.c || '', 'est.dob': !!x.est?.dob,
    pa: trPaKey(x), sps: (x.sps || []).filter(s => trFind(s.id)).map(s => Object.assign({}, s)) }; }
function trClick(b, d) {
  if (!d.tr) return false;
  const [a, v] = d.tr.split('|'), R = () => (render(true), true);
  if (a === 'view') {
    S.open.trv = v; S.open.trvOwner = S.person; S.open.trmini = false; S.open.trResetPanel = true;
    return R();
  }
  if (a === 'mini') { S.open.trmini = !S.open.trmini; return R(); }
  if (a === 'close') { S.open.trv = null; return R(); }
  if (a === 'foc') { S.open.trf = { o: S.person, id: v }; S.open.trv = null; return R(); }
  if (a === 'mode' && Object.hasOwn(TRMODES, v)) {
    trAlbumMode = v;
    try { localStorage.setItem('hs:trmode', v); } catch (_) {}
    return R();
  }
  if (a === 'replay') { trAlbumPlay = true; return R(); }
  if (a === 'fold' || a === 'all') {
    const t = trDoc(), foc = trFoc(S.person), L = trLayout(t, trTop(t, foc));
    const overrides = L.root && trAlbumFolds.get(S.person + '|' + L.root.id);
    if (!overrides) return true;
    if (a === 'all') L.units.forEach(u => { if (u.count) overrides.set(u.id, v === 'fold' && u.depth > 0); });
    else {
      const u = L.units.get(v);
      if (u?.count) overrides.set(v, !(overrides.get(v) ?? (u.depth >= 2 && !S.tr?.on)));
    }
    return R();
  }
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
    const pgs = { ...x.pgs }, est = { ...x.est };
    ['ab', 'ak', 'c'].forEach(k => {
      const value = tr(D['pgs.' + k]);
      if (value) pgs[k] = value; else delete pgs[k];
    });
    if (D['est.dob']) est.dob = 1; else delete est.dob;
    x.pgs = Object.keys(pgs).length ? pgs : undefined;
    x.est = Object.keys(est).length ? est : undefined;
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
      else if (k && p0.length === 1 && ((t.ppl.find(q => q.id === p0[0]) || {}).sps || []).some(s => s.id !== x.id)) k.pa = [p0[0], x.id];   // ibu / ayah tu ada pasangan lain: anak ni sahaja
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
