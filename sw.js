/* Home Syafiq: simpan app dalam phone (buka tanpa internet) dan hidang gambar dari Drive private (laluan blob/<id>). */
const V = '2026.12.17-3';
const CORE = ['./', 'index.html', 'img/hq/t-eja.webp', 'img/hq/t-topeng.webp', 'img/hq/t-baca.webp', 'img/hq/t-diari.webp', 'img/hq/t-otak.webp', 'img/hq/t-quiz.webp', 'img/hq/t-sifir.webp', 'img/hq/t-surah.webp', 'img/hq/t-muqaddam.webp', 'img/hq/t-doa.webp', 'img/hq/t-rukun.webp', 'img/hq/t-wuduk.webp', 'img/hq/t-solat.webp', 'img/hq/t-sains.webp', 'img/hq/t-buku.webp', 'img/kt/b-tanya.webp', 'img/kt/b-topeng.webp', 'img/kt/b-eja.webp', 'img/kt/b-hadiah.webp', 'img/kt/b-dengar.webp', 'img/kt/b-faham.webp', 'img/kt/b-fikir.webp', 'img/kt/b-mama.webp', 'img/kt/b-tulis.webp', 'img/cj/solat.webp', 'img/cj/mengaji.webp', 'img/cj/gigi.webp', 'img/cj/mandi.webp', 'img/cj/sarapan.webp', 'img/cj/adik.webp', 'img/cj/pinggan.webp', 'img/cj/sidai.webp', 'img/cj/behave.webp', 'img/cj/dengar.webp', 'img/cj/buku.webp', 'img/cj/sifir.webp', 'img/cj/quiz.webp', 'img/cj/eja.webp', 'img/cj/surah.webp', 'img/cj/rehat.webp', 'img/cj/main.webp', 'img/cj/nap.webp', 'img/cj/tv.webp', 'img/cj/luar.webp', 'img/cj/makan.webp', 'img/cj/diari.webp', 'img/cj/tidur.webp', 'img/cj/bintang.webp', 'img/cj/jam.webp', 'img/hq/bg.webp', 'fonts/hq-display.woff2', 'img/hq/hero-s.webp','img/hq/fireworks.webp','img/hq/kem-askar.webp', 'img/hq/ik-english.webp', 'img/hq/ik-bm.webp', 'img/hq/ik-sifir.webp', 'img/hq/ik-matematik.webp', 'img/hq/ik-sains.webp', 'img/hq/ik-islam.webp', 'img/hq/ik-jawi.webp', 'img/hq/ik-misi-buku.webp', 'img/hq/ik-bilik-trofi.webp', 'img/hq/cikgu-hero.webp', 'img/hq/cikgu-wave.webp', 'img/hq/cikgu-talk.webp', 'img/hq/cikgu-think.webp', 'img/hq/cikgu-cheer.webp', 'img/hq/cikgu-point.webp', 'manifest.webmanifest', 'css/app.css?v=' + V, 'js/config.js?v=' + V, 'js/runtime.js?v=' + V, 'js/more.js?v=' + V, 'js/fin.js?v=' + V, 'js/bayar.js?v=' + V, 'js/hero.js?v=' + V, 'js/quran-kanak.js?v=' + V, 'js/aplus.js?v=' + V, 'js/hafal.js?v=' + V, 'js/sbank.js?v=' + V, 'js/cuti.js?v=' + V, 'js/belajar.js?v=' + V, 'js/buku.js?v=' + V, 'js/fridge.js?v=' + V, 'js/diari.js?v=' + V, 'js/hb.js?v=' + V, 'js/cerita.js?v=' + V, 'js/eja.js?v=' + V, 'js/kamus.js?v=' + V, 'js/kata.js?v=' + V, 'js/pz.js?v=' + V, 'js/resepi.js?v=' + V, 'js/layout.js?v=' + V, 'js/tree.js?v=' + V, 'js/app.js?v=' + V, 'js/kids.js?v=' + V, 'icons/icon-180.png', 'icons/icon-192.png'];
let CFG = null;

self.addEventListener('install', e => { e.waitUntil(caches.open('hs-' + V).then(c => c.addAll(CORE))); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hs-2') && k !== 'hs-' + V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.t === 'skip') self.skipWaiting();
  if (d.t === 'cfg') { CFG = { api: d.api, code: d.code }; e.waitUntil(caches.open('hs-meta').then(c => c.put('/hs-cfg', new Response(JSON.stringify(CFG))))); }
});
async function cfg() {
  if (CFG) return CFG;
  const r = await (await caches.open('hs-meta')).match('/hs-cfg');
  return (CFG = r ? await r.json() : null);
}
async function blob(id) {
  const key = self.registration.scope + 'img/' + encodeURIComponent(id);
  const cache = await caches.open('hs-img');
  const hit = await cache.match(key);
  if (hit) return hit;
  const c = await cfg();
  if (!c) return new Response('belum masuk', { status: 401 });
  const r = await fetch(c.api, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action: 'file', code: c.code, id }) });
  const j = await r.json();
  if (!j.ok) return new Response(j.error || 'tiada', { status: 404 });
  const bin = atob(j.b64), u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const res = new Response(u8, { headers: { 'Content-Type': j.mime || 'image/jpeg' } });
  cache.put(key, res.clone()).catch(() => {});
  return res;
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const m = u.origin === location.origin && u.pathname.match(/\/blob\/([^/]+)$/);
  if (m) { e.respondWith(blob(decodeURIComponent(m[1])).catch(() => new Response('', { status: 502 }))); return; }
  const same = u.origin === location.origin, font = u.hostname.includes('fonts.g');
  if (!same && !font) return;
  // rangkaian dulu supaya sentiasa versi terbaru; cache bila offline
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open('hs-' + V).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});

/* 30 Nov 2026: notifikasi push Jadual Cuti (dihantar oleh Mac mini cuti_push.py). */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { title: 'Home Syafiq', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Home Syafiq', {
    body: d.body || '', tag: d.tag || undefined, renotify: !!d.tag, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { url: d.url || './' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if (c.url.startsWith(self.registration.scope) && 'focus' in c) { if (/kids=1/.test(url)) c.postMessage({ t: 'go', main: 'kids' }); return c.focus(); } }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
