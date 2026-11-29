/* tree.js (29 Nov 2026): Family tree dalam tab Mira dan Syafiq. Tablet anak boleh tengok (family/* dalam kidRead), hanya ibu bapa boleh ubah.
 * Data: family/tree = {ppl:[{id, fam (1 = orang dalam app: nama, gambar, tarikh lahir dari family/<id>), n nama, pg panggilan, rel hubungan,
 *   g generasi (0 = Syafiq & Mira, -1 ibu bapa, 1 anak), o susunan dalam baris, sp id pasangan, dob, tel, note, ph gambar {id}, c warna, dead, imp (masuk Tarikh penting)}]}
 * Edit: S.tr = {on, sel, add, d (draf), nw (orang baru belum disimpan), sure}. Klik: data-tr="aksi|id". Input: data-tf="medan". */
const TRC = ['#D6E6FB', '#E9DFFA', '#FBF2CC', '#FCE3CF', '#CBEBDD', '#F7D6DE', '#EDE7DF'];
const TRBASE = () => ({ ppl: [
  { id: 'syafiq', fam: 1, g: 0, o: 1, sp: 'mira' }, { id: 'mira', fam: 1, g: 0, o: 2, sp: 'syafiq' },
  { id: 'maliq', fam: 1, g: 1, o: 1 }, { id: 'musa', fam: 1, g: 1, o: 2 }] });
const trDoc = () => { const t = S.family.tree; return t && Array.isArray(t.ppl) ? t : TRBASE(); };
const trFind = id => trDoc().ppl.find(x => x.id === id);
const trCan = () => !wkid();
function trView(x) {
  if (!x.fam) return { n: x.pg || x.n || '?', full: x.n || '', ph: x.ph, dob: x.dob, tel: x.tel, c: x.c || TRC[6] };
  const p = FM(x.id);
  return { n: x.pg || pname(x.id), full: pname(x.id), ph: p.photo, dob: p.dob, tel: p.tel, c: x.c || { syafiq: '#A2C3F2', mira: '#C8B2ED', maliq: '#F2DD90', musa: '#F5C196' }[x.id] };
}
function trNode(x) {
  const v = trView(x), T = S.tr || {}, sel = T.on && T.sel === x.id, rel = x.rel || (x.fam ? PROLE[x.id] : '');
  const act = T.on ? `data-tr="sel|${x.id}"` : `data-tr="view|${x.id}"`;
  return `<button class="trn ${sel ? 'on' : ''} ${x.dead ? 'dead' : ''}" ${act} aria-label="${esc(v.full || v.n)}${rel ? ', ' + esc(rel) : ''}">
    <span class="trav" style="background:${esc(v.c)}">${v.ph ? `<img src="${esc(bUrl(v.ph))}" alt="">` : esc(String(v.n).slice(0, 2).toUpperCase())}${T.on ? '<i class="trplus" aria-hidden="true">+</i>' : ''}</span>
    <b>${esc(v.n)}</b>${rel ? `<small>${esc(rel)}</small>` : ''}${x.dead ? '<em class="tralf">Al-Fatihah</em>' : ''}</button>`;
}
function trRows() {
  const P = trDoc().ppl.slice(), T = S.tr || {};
  if (T.nw && !P.some(x => x.id === T.nw.id)) P.push(T.nw);
  const gs = [...new Set(P.map(x => +x.g || 0))].sort((a, b) => a - b);
  return gs.map((g, gi) => {
    const row = P.filter(x => (+x.g || 0) === g).sort((a, b) => (a.o || 0) - (b.o || 0));
    let h = '';
    row.forEach((x, i) => { const nx = row[i + 1]; h += trNode(x); if (nx && (x.sp === nx.id || nx.sp === x.id)) h += '<span class="trlove" aria-hidden="true">♡</span>'; });
    return (gi ? '<div class="trcon" aria-hidden="true"></div>' : '') + `<div class="trrow">${h}</div>`;
  }).join('');
}
function trInfo(id) {
  const x = trFind(id); if (!x) return '';
  const v = trView(x), a = ageY(v.dob), nx = nextOcc(v.dob), r = [];
  if (v.full && v.full !== v.n) r.push(['Nama', esc(v.full)]);
  if (x.rel || x.fam) r.push(['Hubungan', esc(x.rel || PROLE[x.id] || '')]);
  if (v.dob) r.push(['Tarikh lahir', esc(fmtD(v.dob)) + (a != null && !x.dead ? ' · ' + a + ' thn' : '')]);
  if (nx && !x.dead) r.push(['Birthday', nx.days === 0 ? 'Hari ni! 🎉' : 'lagi ' + nx.days + ' hari']);
  if (v.tel && !wkid()) r.push(['Phone', `<a href="tel:${esc(String(v.tel).replace(/[^0-9+]/g, ''))}">${esc(v.tel)}</a>`]);
  if (x.note) r.push(['Nota', esc(x.note)]);
  return `<div class="trinfo"><b>${esc(v.n)}</b>${r.length ? `<dl class="bio">${r.map(([k, val]) => `<div><dt>${k}</dt><dd>${val}</dd></div>`).join('')}</dl>` : '<p class="note">Belum ada butiran.</p>'}</div>`;
}
const trF = (k, lab, ph, type) => `<label class="fl">${lab}<input class="txt" data-tf="${k}" type="${type || 'text'}" value="${esc(S.tr.d[k] ?? '')}" placeholder="${esc(ph || '')}" autocomplete="off" maxlength="120"></label>`;
function trPanel() {
  const T = S.tr; if (!T || !T.on) return '';
  if (!T.sel) return `<p class="note">Tekan orang untuk ubah, atau untuk tambah ibu bapa, adik-beradik, pasangan atau anak dia.</p>`;
  const x = T.nw && T.nw.id === T.sel ? T.nw : trFind(T.sel); if (!x) return '';
  const v = trView(x), d = T.d;
  if (T.add) return `<div class="trp"><b>Tambah untuk ${esc(v.n)}</b><div class="trbtns">
    <button class="btn ghost" data-tr="new|par">+ Ibu / ayah</button><button class="btn ghost" data-tr="new|sib">+ Adik-beradik</button>
    <button class="btn ghost" data-tr="new|sp">+ Pasangan</button><button class="btn ghost" data-tr="new|kid">+ Anak</button></div>
    <div class="acts"><button class="btn ghost" data-tr="add|0">Batal</button></div></div>`;
  return `<div class="trp"><b>${T.nw ? 'Orang baru' : 'Ubah: ' + esc(v.n)}</b>
    <div class="form">${x.fam ? '' : trF('n', 'Nama penuh', 'cth Ahmad bin Ali') }${trF('pg', 'Panggilan', 'cth Atuk, Opah, Pak Long')}${trF('rel', 'Hubungan', 'cth Ayah Mira')}
      ${x.fam ? '' : trF('dob', 'Tarikh lahir', '', 'date') + trF('tel', 'Phone', 'cth 012-345 6789', 'tel')}${trF('note', 'Nota', 'cth kampung, kerja, cerita')}
      <label class="fl">Warna bulat<span class="trcols">${TRC.map(c => `<button class="trcol ${d.c === c ? 'on' : ''}" data-tr="col|${c}" style="background:${c}" aria-label="Warna ${c}" aria-pressed="${d.c === c}"></button>`).join('')}</span></label></div>
    ${x.fam ? `<p class="note">Nama, gambar dan tarikh lahir ${esc(pname(x.id))} diubah dalam Butiran keluarga.</p>` : `<label class="trck"><input type="checkbox" data-tf="dead" ${d.dead ? 'checked' : ''}> Dah meninggal dunia (Al-Fatihah)</label>
      <label class="trck"><input type="checkbox" data-tf="imp" ${d.imp ? 'checked' : ''}> Birthday masuk Tarikh penting di Home</label>`}
    <div class="trbtns">${T.nw ? '' : `<button class="btn ghost" data-tr="add|1">+ Tambah saudara</button>`}${x.fam ? '' : `<button class="btn ghost" data-upl="tree|${x.id}">${d.ph ? 'Tukar gambar' : 'Upload gambar'}</button>`}
      ${T.nw ? '' : `<button class="btn ghost" data-tr="mv|-1" aria-label="Alih ke kiri">←</button><button class="btn ghost" data-tr="mv|1" aria-label="Alih ke kanan">→</button><button class="btn ghost" data-tr="gv|-1" aria-label="Naik satu generasi">↑</button><button class="btn ghost" data-tr="gv|1" aria-label="Turun satu generasi">↓</button>`}
      ${x.fam || T.nw ? '' : `<button class="btn ghost trdel" data-tr="del|1">${T.sure ? 'Pasti buang?' : 'Buang'}</button>`}</div>
    <div class="acts"><button class="btn ghost" data-tr="x|1">Batal</button><button class="btn" data-tr="ok|1">Simpan</button></div></div>`;
}
function treeCard() {
  if (!S.ready) return '';
  const T = S.tr || {}, on = !!T.on, vw = !on && S.open.trv;
  return `<div class="card ftree" data-ck="tree"><div class="head"><h2>Family tree</h2>${trCan() ? `<button class="sedit ${on ? 'on' : ''}" data-tr="edit|1">${on ? 'Siap' : 'Edit'}</button>` : ''}</div>
    <div class="trwrap"><div class="tree">${trRows()}</div></div>${vw ? trInfo(vw) : ''}${trPanel()}</div>`;
}
function trSaveDoc(t) { S.family.tree = t; save('family', 'tree'); }
function trClone() { return JSON.parse(JSON.stringify(trDoc())); }
function trSel(id) { const x = trFind(id) || (S.tr.nw && S.tr.nw.id === id ? S.tr.nw : null); if (!x) return; S.tr.sel = id; S.tr.add = false; S.tr.sure = false;
  if (S.tr.nw && S.tr.nw.id !== id) S.tr.nw = null; S.tr.d = { n: x.n || '', pg: x.pg || '', rel: x.rel || '', dob: x.dob || '', tel: x.tel || '', note: x.note || '', c: x.c || '', dead: !!x.dead, imp: !!x.imp, ph: x.ph || null }; }
function trClick(b, d) {
  if (!d.tr) return false;
  const [a, v] = d.tr.split('|'), R = () => (render(true), true);
  if (a === 'view') { S.open.trv = S.open.trv === v ? null : v; return R(); }
  if (!trCan()) return true;
  S.tr = S.tr || {};
  if (a === 'edit') { S.tr = S.tr.on ? {} : { on: true }; S.open.trv = null; return R(); }
  if (!S.tr.on) return true;
  if (a === 'sel') { if (S.tr.sel === v && !S.tr.nw) { S.tr.sel = null; return R(); } trSel(v); return R(); }
  if (a === 'add') { S.tr.add = v === '1'; return R(); }
  if (a === 'col') { S.tr.d.c = S.tr.d.c === v ? '' : v; return R(); }
  if (a === 'x') { S.tr.sel = null; S.tr.nw = null; S.tr.d = null; return R(); }
  const t = trClone(), anc = t.ppl.find(x => x.id === S.tr.sel);
  if (a === 'new' && anc) {
    const ag = +anc.g || 0, g = v === 'par' ? ag - 1 : v === 'kid' ? ag + 1 : ag, an = trView(anc).n;
    const rel = { par: (an ? 'Ibu / ayah ' + an : ''), sib: 'Adik-beradik ' + an, sp: 'Pasangan ' + an, kid: 'Anak ' + an }[v];
    const o = v === 'kid' || v === 'par' ? (anc.o || 0) : (anc.o || 0) + (v === 'sp' ? .5 : (anc.fam && anc.id === 'syafiq' ? -.5 : .5));
    const nw = { id: 't' + newId(), g, o, rel };
    if (v === 'sp') nw.sp = anc.id;
    S.tr.nw = nw; S.tr.sel = nw.id; S.tr.add = false; S.tr.d = { n: '', pg: '', rel, dob: '', tel: '', note: '', c: '', dead: false, imp: false, ph: null };
    return R();
  }
  if (a === 'ok') {
    const D = S.tr.d, tr = s => String(s ?? '').trim().slice(0, 120);
    let x = t.ppl.find(p => p.id === S.tr.sel);
    if (!x && S.tr.nw) { x = Object.assign({}, S.tr.nw); t.ppl.push(x); if (x.sp) { const o = t.ppl.find(p => p.id === x.sp); if (o && !o.sp) o.sp = x.id; } }
    if (!x) return R();
    if (!x.fam && !tr(D.n) && !tr(D.pg)) { toast('Isi nama atau panggilan dulu.'); return true; }
    ['pg', 'rel', 'note'].forEach(k => { x[k] = tr(D[k]) || undefined; });
    x.c = D.c || undefined;
    if (!x.fam) { x.n = tr(D.n) || undefined; x.dob = D.dob || undefined; x.tel = tr(D.tel).slice(0, 30) || undefined; x.dead = D.dead || undefined; x.imp = D.imp || undefined; x.ph = D.ph || undefined; }
    trNorm(t); trSaveDoc(JSON.parse(JSON.stringify(t)));
    S.tr = { on: true, sel: null }; toast('Disimpan.'); return R();
  }
  if (!anc) return R();
  if (a === 'mv') { const row = t.ppl.filter(p => (+p.g || 0) === (+anc.g || 0)).sort((p, q) => (p.o || 0) - (q.o || 0)), i = row.indexOf(anc), j = i + (+v);
    if (j < 0 || j >= row.length) return R(); const o = row[j].o; row[j].o = anc.o; anc.o = o; if (row[j].o === anc.o) anc.o += +v * .5; trNorm(t); trSaveDoc(t); return R(); }
  if (a === 'gv') { anc.g = (+anc.g || 0) + (+v); anc.o = 999; trNorm(t); trSaveDoc(t); return R(); }
  if (a === 'del' && !anc.fam) { if (!S.tr.sure) { S.tr.sure = true; return R(); }
    t.ppl = t.ppl.filter(p => p.id !== anc.id); t.ppl.forEach(p => { if (p.sp === anc.id) delete p.sp; }); trNorm(t); trSaveDoc(t); S.tr = { on: true, sel: null }; toast('Dibuang dari pokok.'); return R(); }
  return R();
}
function trNorm(t) { const gs = [...new Set(t.ppl.map(x => +x.g || 0))]; gs.forEach(g => t.ppl.filter(x => (+x.g || 0) === g).sort((a, b) => (a.o || 0) - (b.o || 0)).forEach((x, i) => { x.o = i + 1; })); }
function trInput(e) { const k = e.target.dataset && e.target.dataset.tf; if (!k || !S.tr || !S.tr.d) return; S.tr.d[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; }
document.addEventListener('input', trInput); document.addEventListener('change', trInput);
/* gambar orang dalam pokok (dipanggil dari pengendali upload dalam app.js) */
function trPhoto(id, r) { if (S.tr && S.tr.d && S.tr.sel === id) { S.tr.d.ph = { id: r.id }; return; }
  const t = trClone(), x = t.ppl.find(p => p.id === id); if (x) { x.ph = { id: r.id }; trSaveDoc(t); } }
/* birthday orang dalam pokok yang ditanda "masuk Tarikh penting" */
function trDates() { return trDoc().ppl.filter(x => !x.fam && x.imp && x.dob && !x.dead).map(x => { const nx = nextOcc(x.dob), n = x.pg || x.n;
  return { ic: '🎂', cls: '', n: 'Birthday ' + n, x: nx, sub: nx ? dm(nx.date) + ' · genap ' + nx.turns + ' tahun' + (x.rel ? ' · ' + x.rel : '') : '' }; }); }
