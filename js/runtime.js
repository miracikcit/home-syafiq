/* Home Syafiq runtime: ganti window.claude (artifact) dengan Apps Script dalam Sheet SPENDING.
   Data: tab APP DATA (sync semua phone, simpan dalam phone bila offline, hantar bila online semula).
   Sheets: get_values / update_values melalui Apps Script. Gambar: folder Drive private, dihidang oleh sw.js. */
(function () {
  const API = window.HS_CONFIG.api;
  const LS = k => 'homesyafiq:' + k;
  const lsGet = (k, d) => { try { const v = localStorage.getItem(LS(k)); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(LS(k), JSON.stringify(v)); return true; } catch (e) { return false; } };
  let CODE = lsGet('code', ''), WHO = lsGet('who', '');
  /* 29 Nov 2026: Mira sahaja boleh preview app sebagai akaun lain (butang kecil di Home). Hanya paparan bertukar; semua simpanan
     disekat (tak dihantar ke Sheet). Disimpan dalam sessionStorage, jadi tutup app = kembali ke akaun sendiri. */
  const PV = (() => { try { const v = sessionStorage.getItem('hs:pv') || ''; return WHO === 'Mira' && ['Syafiq', 'Maliq', 'Musa'].includes(v) ? v : ''; } catch (e) { return ''; } })();
  const PV_READ = ['pull', 'file', 'check', 'get_values', 'og', 'info', 'trx_list', 'work_list', 'hello'];
  const err = (code, message) => Object.assign(new Error(message || code), { code });

  /* 14 Dis 2026: had masa. Permintaan yang tergantung dulu menunggu selamanya dan sekat semua tarikan berikutnya (iPad Maliq: Home kosong).
     put yang diputuskan selamat: kekal dalam outbox, cap jari (w.s) kenal tulisan sendiri kalau ia sebenarnya dah sampai. */
  const HAD = { pull: 30000, check: 30000, hello: 30000, put: 90000 };
  async function call(action, body, opt) {
    if (PV && !PV_READ.includes(action)) { toastSoon('Preview: tak disimpan'); throw err('preview'); }
    if (!navigator.onLine) throw err('unavailable');
    if (!CODE && !(opt && opt.noAuth)) throw err('locked');   // belum masuk kod: jangan hantar (elak reload berulang di skrin Masuk)
    let r, j;
    const ac = HAD[action] && window.AbortController ? new AbortController() : null, tm = ac && setTimeout(() => ac.abort(), HAD[action]);
    try {
      r = await fetch(API, { method: 'POST', signal: ac ? ac.signal : undefined, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow',
        body: JSON.stringify(Object.assign({ action, code: CODE, who: WHO }, body || {})) });
      j = await r.json();
    } catch (e) { throw err('unavailable'); }
    finally { clearTimeout(tm); }
    if (!j.ok) {
      if (j.auth && !(opt && opt.noAuth) && lsGet('code', '')) { lsSet('code', ''); location.reload(); }
      throw Object.assign(err(j.conflict ? 'conflict' : 'tool_error', j.error), { res: j });
    }
    return j;
  }

  /* ---------------- data store (bentuk sama dengan db artifact) ---------------- */
  const cache = lsGet('cache', {});          // path -> data
  const ver = lsGet('ver', {});              // path -> updated (ms) yang phone ni kenal
  let since = lsGet('since', 0);
  let outbox = lsGet('outbox', []);          // [{p,d,b}]  b = versi asas
  if (lsGet('syncv', 0) < 2) {                // 3 Dis 2026: salinan lama mungkin ada ver lebih baru dari isinya: tarik semua sekali
    Object.keys(ver).forEach(k => delete ver[k]); since = 0; lsSet('syncv', 2);
  }
  const colSubs = {};
  let fullT = 0;
  /* 13 Dis 2026: simpanan yang belum dihantar (outbox) disimpan DULU. Salinan data tak muat = ver / since pun tak dinaikkan, supaya data tu ditarik semula bila app dibuka. */
  const persist = () => {
    if (PV) return;
    let ok = lsSet('outbox', outbox);
    if (!ok) { try { Object.keys(localStorage).filter(k => k.startsWith(LS('w:'))).forEach(k => localStorage.removeItem(k)); } catch (e) {} ok = lsSet('outbox', outbox); }
    const c = lsSet('cache', cache); if (c) { lsSet('ver', ver); lsSet('since', since); }
    if ((!ok || !c) && Date.now() - fullT > 10 * 60000) { fullT = Date.now(); toastSoon(ok ? 'Storan phone penuh. App masih jalan, tapi perlukan internet setiap kali dibuka.' : 'Storan phone penuh. Jangan tutup app sampai perubahan siap dihantar.'); }
  };
  const hsh = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0; return h + ':' + s.length; };
  const sig = d => hsh(JSON.stringify(d === undefined ? null : d));
  const colOf = p => p.split('/').slice(0, -1).join('/');
  function emitCol(col) {
    (colSubs[col] || []).forEach(cb => {
      const docs = Object.keys(cache).filter(p => colOf(p) === col && cache[p] != null)
        .map(p => ({ id: p.split('/').pop(), data: () => JSON.parse(JSON.stringify(cache[p])) }));
      try { cb({ docs }); } catch (e) { console.error(e); }
    });
  }
  function apply(p, d) { if (d == null) delete cache[p]; else cache[p] = d; emitCol(colOf(p)); }

  let pulling = null, flushing = false, ready = false;
  const inflight = new Set();
  const pull = () => pulling || (pulling = pull0().finally(() => { pulling = null; }));   // pulang true bila data betul-betul sampai
  async function pull0() {
    try {
      await flush();
      if (flushing) return;                    // tulis lain masih dalam perjalanan: tarik lain kali (jawapan tarikan boleh jadi lebih lama dari tulis tu)
      const j = await call('pull', { since });
      const pending = new Set(outbox.map(w => w.p));
      /* 3 Dis 2026: ver = versi data yang ADA dalam phone. Dulu ver dinaikkan walaupun data tak dipakai (ada tulis belum siap),
         dan jawapan tarikan yang lambat pulangkan versi lama selepas tulis dah siap. Kedua-duanya buat tulis seterusnya tindih
         Sheet dengan data lama (contoh mesej Telegram yang dah dibuang muncul semula, tanda scan hilang). */
      j.docs.forEach(x => {
        since = Math.max(since, x.u);
        if (pending.has(x.p) || x.u <= (ver[x.p] || 0)) return;
        ver[x.p] = x.u; apply(x.p, x.d);
      });
      persist(); setNet('ok'); return true;
    } catch (e) { setNet(e.code === 'unavailable' ? 'offline' : 'err'); }
    return false;
  }
  /* hasil put: buang dari outbox, simpan versi baru. same = cubaan semula satu-satu (konflik dengan data sama = memang dah tersimpan). */
  function settle(ws, res, same) {
    outbox = outbox.filter(w => !ws.includes(w));
    (res || []).forEach((r, i) => {
      const w = ws[i], later = outbox.find(x => x.p === w.p);   // tulis baru semasa batch ni dalam perjalanan
      if (!r) return;
      if (!r.conflict || (same && JSON.stringify(r.d) === JSON.stringify(w.d))) { ver[w.p] = r.u; if (later) later.b = r.u; return; }
      /* 13 Dis 2026: tulisan kita sendiri dah sampai tapi jawapannya hilang (talian putus): bukan konflik. Suntingan yang lebih baru dihantar atas versi tu. */
      if (sig(r.d) === sig(w.d) || (r.d != null && (w.s || []).includes(sig(r.d)))) { ver[w.p] = r.u; if (later) later.b = r.u; else if (sig(r.d) !== sig(w.d)) outbox.push({ p: w.p, d: w.d, b: r.u }); return; }
      /* konflik: data phone dah lama. Tulis seterusnya pun dibina atas data lama, jadi biar ia konflik juga (versi asas kekal).
         Dulu versi asasnya dinaikkan dan ia tindih Sheet dengan data lama. */
      if (!later) { ver[w.p] = r.u; apply(w.p, r.d); toastSoon('Ada perubahan dari phone lain. Data dah dikemas kini, cuba ubah lagi.'); }
    });
    persist();
  }
  /* 3 Dis 2026: satu tulisan yang pelayan tolak (contoh dokumen terlalu besar, path tak dibenarkan) tak lagi sekat semua sync.
     Ia diasingkan: salinan disimpan dalam phone (localStorage 'rejected', 10 terakhir) dan dibuang dari outbox. */
  const FATAL = /terlalu besar|path salah|tak dibenarkan/i;   // penolakan TETAP dari Code.gs; ralat lain (Sheet sibuk, kod salah) kekal dalam outbox
  function shelve(w, e) {
    outbox = outbox.filter(x => x !== w);
    const q = lsGet('rejected', []), it = { p: w.p, d: w.d, t: Date.now(), why: String((e && e.message) || '') };
    let kept = 'full';
    try { localStorage.setItem(LS('rejected'), JSON.stringify(q.concat([it]).slice(-10))); }
    catch (_) {   // tiada ruang: simpan rekod tanpa isi
      delete it.d; kept = 'meta';
      try { localStorage.setItem(LS('rejected'), JSON.stringify(q.map(x => ({ p: x.p, t: x.t, why: x.why })).concat([it]).slice(-10))); } catch (_2) { kept = ''; }
    }
    if (ver[w.p]) { since = Math.min(since, ver[w.p] - 1); ver[w.p] -= 1; } else apply(w.p, null);   // tarik semula versi dalam Sheet (ver diturunkan supaya tarikan tak dilangkau)
    persist(); toastSoon('Satu simpanan ditolak (' + w.p.split('/').pop() + '). ' + (kept === 'full' ? 'Salinan disimpan dalam phone ni.' : 'Storan phone penuh, isi perubahan tu tak dapat disimpan.'));
  }
  const wire = w => ({ p: w.p, d: w.d, b: w.b });
  /* satu dokumen = satu tulisan setiap hantaran: dua suntingan tertunggu disatukan (isi terbaru, versi asas paling lama), supaya yang kedua tak dianggap konflik */
  function tidy() {
    const m = new Map();
    outbox.forEach(w => { const q = m.get(w.p); if (!q) return void m.set(w.p, w); m.set(w.p, { p: w.p, d: w.d, b: Math.min(q.b, w.b), s: (q.s || []).concat(w.s || []).slice(-8) }); });
    if (m.size !== outbox.length) outbox = [...m.values()];
  }
  async function flush() {
    if (flushing || !outbox.length) return; flushing = true;
    try {
      while (outbox.length) {
        tidy();
        const batch = outbox.slice(0, 20); batch.forEach(w => { inflight.add(w); const h = sig(w.d); if (w.d != null && navigator.onLine && !(w.s || []).includes(h)) w.s = (w.s || []).concat(h).slice(-8); });   // s = cap jari setiap isi yang betul-betul dihantar (padam tak dikira: phone lain pun boleh padam)
        lsSet('outbox', outbox);
        try {
          let j = null;
          try { j = await call('put', { writes: batch.map(wire) }); }
          catch (e) { if (e.code !== 'tool_error' || !FATAL.test(e.message || '')) throw e; }
          if (j) { settle(batch, j.res); continue; }
          for (const w of batch) {                                // batch ditolak: hantar satu-satu, asingkan yang gagal
            let r = null;
            try { r = await call('put', { writes: [wire(w)] }); }
            catch (e) { if (e.code !== 'tool_error' || !FATAL.test(e.message || '')) throw e; shelve(w, e); continue; }
            settle([w], r.res, true);
          }
        } finally { batch.forEach(w => inflight.delete(w)); }
      }
      setNet('ok');
    } finally { flushing = false; }
  }
  function write(p, d) {
    if (PV) { toastSoon('Preview sebagai ' + PV + ': perubahan tak disimpan'); return Promise.resolve(); }
    const prev = outbox.find(w => w.p === p && !inflight.has(w));      // belum dihantar: ganti, kekal versi asas
    apply(p, d);
    outbox = outbox.filter(w => w !== prev); outbox.push(Object.assign({ p, d, b: prev ? prev.b : (ver[p] || 0) }, prev && prev.s ? { s: prev.s } : {})); persist();
    return flush().catch(e => { setNet(e.code === 'unavailable' ? 'offline' : 'err'); });
  }
  const db = {
    collection(col) {
      return {
        onSnapshot(cb) { (colSubs[col] = colSubs[col] || []).push(cb); if (ready) setTimeout(() => emitCol(col), 0); return () => {}; },
        doc(id) { const p = col + '/' + id; return { set: d => write(p, d), delete: () => write(p, null) }; }
      };
    }
  };

  /* ---------------- Google Sheets (bentuk sama dengan connector lama) ---------------- */
  const watchers = [];
  async function callTool(server, tool, args) {
    if (tool !== 'get_values' && tool !== 'update_values') throw err('not_in_manifest');
    const j = await call(tool, args);
    return { payload: j.payload || {} };
  }
  function runWatch(w) {
    callTool(w.server, w.tool, w.args).then(r => {
      lsSet('w:' + w.key, r.payload);
      w.cb({ type: 'data', result: { payload: r.payload } });
    }).catch(e => w.cb({ type: 'error', error: { code: e.code } }));
  }
  const mcp = {
    callTool,
    watchTool(server, tool, args, cb, opt) {
      const w = { server, tool, args, cb, key: tool + JSON.stringify(args) };
      watchers.push(w);
      const c = lsGet('w:' + w.key, null);
      if (c) setTimeout(() => cb({ type: 'data', result: { payload: c } }), 0);
      runWatch(w);
      const ms = Math.max(20000, (opt && opt.refetchInterval) || 60000);
      setInterval(() => { if (document.visibilityState === 'visible') runWatch(w); }, ms);
      return () => {};
    },
    async invalidate(server, tool) { watchers.filter(w => w.tool === tool).forEach(runWatch); }
  };

  /* ---------------- gambar dan fail (Google Drive, private) ---------------- */
  const toB64 = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(f); });
  const assets = {
    async upload(f) {
      if (f.size > 20 * 1048576) throw err('too_large');
      const type = f.type || 'image/jpeg';
      if (!/^image\/|pdf|^audio\//.test(type)) throw err('unsupported_type');   // audio: rakaman bacaan A+ (29 Nov 2026)
      const j = await call('upload', { name: f.name || ('gambar-' + Date.now() + '.jpg'), mime: type, b64: await toB64(f) });
      return { id: j.id, contentType: type };
    }
  };

  /* ---------------- muat turun / kongsi fail ---------------- */
  const downloads = {
    async save({ filename, data }) {
      const blob = data instanceof Blob ? data : new Blob([data]);
      const file = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: filename }); return; }
        catch (e) { if (e && e.name === 'AbortError') throw err('declined'); }
      }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    }
  };

  window.claude = {
    async use(name) {
      if (name === 'db') return db;
      if (name === 'mcp') return mcp;
      if (name === 'assets') return assets;
      if (name === 'downloads') return downloads;
      throw err('capability_disabled');
    }
  };

  /* ---------------- status rangkaian ---------------- */
  let net = 'ok';
  function setNet(s) {
    if (s === net) return; net = s;
    const el = document.getElementById('netpill'); if (!el) return;
    el.hidden = s === 'ok';
    el.textContent = s === 'offline' ? 'Offline · perubahan disimpan dalam phone' : 'Tak dapat sync, cuba lagi sekejap';
  }
  function toastSoon(t) { setTimeout(() => { if (window.toast) window.toast(t); }, 300); }
  window.addEventListener('online', () => pull());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pull(); });
  setInterval(() => { if (document.visibilityState === 'visible') pull(); }, 15000);

  /* sw.js perlukan alamat + kod untuk ambil gambar dari Drive */
  function tellSw() {
    if (!navigator.serviceWorker || !CODE) return;
    navigator.serviceWorker.ready.then(r => r.active && r.active.postMessage({ t: 'cfg', api: API, code: CODE })).catch(() => {});
  }

  /* ---------------- kod rahsia keluarga ---------------- */
  function gate(sw) {   // sw = tukar akaun dari dalam app: akaun lama kekal sampai kod baru disahkan, ada Batal
    return new Promise(resolve => {
      if (!sw && CODE && WHO) { tellSw(); if (!lsGet('sheets', null)) call('check').then(j => j.sheets && lsSet('sheets', j.sheets)).catch(() => {}); return resolve(); }
      const box = document.createElement('div');
      box.className = 'gate';
      box.innerHTML = `<div class="gate-in card"><p class="hand">Home Syafiq</p><h1>${sw ? 'Tukar akaun' : 'Masuk'}</h1>
        <p class="note" id="gMsg">${sw ? 'Sekarang: ' + WHO + '. Pilih akaun baru dan taip kodnya.' : 'Taip kod rahsia.'} Syafiq / Mira: kod keluarga. Maliq / Musa: kod anak.</p>
        <input class="txt" id="gCode" type="password" autocomplete="current-password" placeholder="Kod rahsia">
        <p class="lbl" style="margin-top:4px">Siapa guna phone / iPad ni?</p>
        <div class="two"><button class="btn ghost ps" data-gwho="Syafiq" aria-pressed="false">Syafiq</button><button class="btn ghost pm" data-gwho="Mira" aria-pressed="false">Mira</button></div>
        <div class="two"><button class="btn ghost" data-gwho="Maliq" aria-pressed="false">Maliq</button><button class="btn ghost" data-gwho="Musa" aria-pressed="false">Musa</button></div>
        <button class="btn" id="gGo">${sw ? 'Tukar' : 'Masuk'}</button>${sw ? '<button class="btn ghost" id="gNo">Batal</button>' : ''}</div>`;
      document.body.appendChild(box);
      ['click', 'change', 'input', 'keydown', 'focusout'].forEach(t => box.addEventListener(t, e => e.stopPropagation()));   // jangan sampai ke pengendali app
      let fresh = false, who = WHO;
      box.querySelectorAll('[data-gwho]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.gwho === who));
        b.onclick = () => { who = b.dataset.gwho; box.querySelectorAll('[data-gwho]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); };
      });
      const msg = t => { document.getElementById('gMsg').textContent = t; };
      if (sw) document.getElementById('gNo').onclick = () => { box.remove(); resolve(); };
      call('hello', {}, { noAuth: true }).then(j => { if (!j.hasCode) { fresh = true; msg('Kali pertama: cipta kod rahsia keluarga (sekurang-kurangnya 6 aksara). Syafiq guna kod yang sama.'); document.getElementById('gGo').textContent = 'Cipta kod'; } }).catch(() => {});
      const go = async () => {
        const v = document.getElementById('gCode').value.trim();
        if (!v) return msg('Taip kod rahsia dulu.');
        if (!who) return msg('Pilih siapa guna.');
        try {   // 3 Dis 2026: kod baru hanya dipakai lepas semakan peranan, supaya sync berkala tak hantar simpanan lama dengan kod lain
          if (fresh) await call('setup', { code: v }, { noAuth: true });
          const ck = await call('check', { code: v, who }, { noAuth: true }); if (ck.sheets) lsSet('sheets', ck.sheets);
          const kid = ck.role === 'kid', kidWho = who === 'Maliq' || who === 'Musa';
          if (kid !== kidWho) { return msg(kid ? 'Kod ni kod anak. Pilih Maliq atau Musa.' : 'Maliq dan Musa masuk guna kod anak.'); }
          const role = kid ? 'kid' : 'family', prev = lsGet('role', '');
          if (prev && prev !== role && outbox.length) return msg('Ada perubahan akaun lama yang belum dihantar. Masuk semula sebagai akaun lama, sambung internet dan buka app sekejap dulu.');
          CODE = v; WHO = who;
          lsSet('role', role); lsSet('code', v); lsSet('who', who);
          if (prev && prev !== role) {   // 3 Dis 2026: peranan bertukar (phone ibu bapa jadi tablet anak): buang salinan data, simpanan tertunda dan bacaan Sheet akaun lama
            try { Object.keys(localStorage).filter(k => k.startsWith(LS('w:'))).forEach(k => localStorage.removeItem(k)); } catch (e) {}
            ['cache', 'ver', 'since', 'outbox', 'sheets'].forEach(k => { try { localStorage.removeItem(LS(k)); } catch (e) {} });
            if (ck.sheets) lsSet('sheets', ck.sheets);
            try { await caches.delete('hs-img'); } catch (e) {}   // gambar akaun lama
            return location.reload();
          }
          if (sw) { try { localStorage.setItem('main', 'home'); } catch (e) {} return location.reload(); }
          box.remove(); tellSw(); resolve();
        } catch (e) { if (!sw) CODE = ''; msg(e.code === 'unavailable' ? 'Tiada internet. Cuba lagi.' : 'Kod salah. Cuba lagi.'); }
      };
      document.getElementById('gGo').onclick = go;
      document.getElementById('gCode').onkeydown = e => { if (e.key === 'Enter') go(); };
    });
  }

  /* ---------------- loader data pertama ---------------- */
  async function muatPertama() {
    const el = document.createElement('div'); el.id = 'hsld'; el.className = 'card'; el.setAttribute('role', 'status');
    const app = document.getElementById('app'); app.parentNode.insertBefore(el, app); document.body.classList.add('hsload');
    let t0 = Date.now(), wake = null, kira = 0;
    const pct = () => Math.min(95, Math.round(95 * (1 - Math.exp(-(Date.now() - t0) / 4000))));   // anggaran: biasa 3-7 saat
    const tunggu = () => { el.innerHTML = `<div class="hsld-h"><i class="hsld-s" aria-hidden="true"></i><b>Ambil data keluarga</b><span id="hsldP">0%</span></div><div class="bar"><i id="hsldB" style="width:0%"></i></div><p class="note" id="hsldN">Sekejap ya.</p>`; };
    const tick = setInterval(() => { const p = document.getElementById('hsldP'); if (!p) return; const v = pct(); p.textContent = v + '%'; document.getElementById('hsldB').style.width = v + '%'; if (Date.now() - t0 > 10000) document.getElementById('hsldN').textContent = 'Lambat sikit dari biasa. Masih mencuba.'; }, 200);
    for (;;) {
      t0 = Date.now(); tunggu();
      if (await pull()) break;
      const off = !navigator.onLine;
      let s = 10;
      el.innerHTML = `<div class="hsld-h"><b>${off ? 'Tiada internet' : 'Data belum sampai'}</b></div><p class="note">${off ? 'Semak WiFi.' : 'Sambungan terputus atau terlalu lambat.'} Data keluarga selamat. Cuba semula sendiri dalam <span id="hsldC">${s}</span> saat.</p><button type="button" class="btn" id="hsldR">Cuba lagi</button><button type="button" class="btn ghost" data-tukar="1">Akaun: ${WHO} · Tukar akaun</button>`;
      await new Promise(res => {
        wake = res; document.getElementById('hsldR').onclick = e => { e.stopPropagation(); res(); };
        window.addEventListener('online', res, { once: true });
        kira = setInterval(() => { document.getElementById('hsldC').textContent = --s; if (s <= 0) res(); }, 1000);
      });
      clearInterval(kira); window.removeEventListener('online', wake);
    }
    clearInterval(tick); el.remove(); document.body.classList.remove('hsload');
  }

  window.HS = {
    async ready() {
      await gate();
      if (Object.keys(cache).length) { ready = true; pull(); return; }   // buka laju dari salinan dalam phone
      /* 14 Dis 2026: tiada salinan dalam phone = tunggu data betul-betul sampai (loader + cuba semula). Dulu gagal sekali pun app terus
         "siap" dengan Home kosong, dan simpanan automatik dibina atas data kosong. */
      since = 0; Object.keys(ver).forEach(k => delete ver[k]);
      await muatPertama(); ready = true;
    },
    tukar: () => { if (!document.querySelector('.gate')) gate(true); },
    lock() { lsSet('code', ''); location.reload(); },
    pullNow: () => pull(),   // 30 Nov 2026: belajar.js tarik data cepat semasa tunggu jawapan Cikgu Hero
    who: () => PV || WHO,
    role: () => PV ? (PV === 'Maliq' || PV === 'Musa' ? 'kid' : 'family') : lsGet('role', 'family'),
    realWho: () => WHO,
    pv: () => PV,
    setPv(v) { if (WHO !== 'Mira') return; try { if (v) sessionStorage.setItem('hs:pv', v); else sessionStorage.removeItem('hs:pv'); } catch (e) {}
      if (PV && !outbox.length) { lsSet('cache', {}); lsSet('ver', {}); lsSet('since', 0); }   // keluar preview: buang salinan tempatan supaya ubahan preview tak tertinggal
      try { localStorage.setItem('main', 'home'); } catch (e) {} location.reload(); },
    call: (action, body) => call(action, body),
    sheetId: k => (lsGet('sheets', {})[k]) || k
  };
})();
