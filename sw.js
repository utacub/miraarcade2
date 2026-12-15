// Mira Arcade 2 · service worker (closca 0.21.0) · © UTAC · GPL-3.0-or-later
// El manifest té un id absolut i propi (/miraarcade2/): amb "./" totes les apps de utacub.github.io compartien l'id https://utacub.github.io/ i el sistema les confonia.
// - Closca (portada, menú, icones, portades): es desa en instal·lar-se; index.html i offline.json van primer a la xarxa.
// - Cada joc té la seva memòria «ma2-g-<joc>», que omple la closca quan l'usuari el descarrega (finestra «Instal·lar»).
//   Si el joc és al dia (empremta igual que a offline.json), es serveix des de la memòria; si no, de la xarxa
//   i, sense connexió, des de la memòria igualment.
// - Els vídeos i sons es demanen a trossos (Range): es responen amb 206 des de la memòria (Safari ho necessita).
// - Els recursos externs d'alguns jocs (Google Fonts, three.js de jsDelivr) es desen a «ma2-ext».
const V = '0.21.0', SHELL = 'ma2-shell', EXT = 'ma2-ext', EXTH = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'], GP = 'ma2-g-', META = '__ma2meta__';
const SCOPE = new URL(self.registration.scope), BASE = SCOPE.pathname;
const key = u => { u = new URL(u, SCOPE); let p = u.pathname; if (p.endsWith('/')) p += 'index.html'; return u.origin + p };
let CUR = null; // {joc: empremta} de l'offline.json actual

async function cur() {
  if (CUR) return CUR;
  try { const r = await caches.match(key('offline.json'), { cacheName: SHELL }); if (r) { const j = await r.json(); CUR = {}; for (const g in j.games) CUR[g] = j.games[g].h } } catch (e) {}
  return CUR || {};
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    let list = ['index.html', 'manifest.webmanifest', 'icona-180.png', 'icona-192.png', 'icona-512.png'];
    try {
      const r = await fetch('offline.json', { cache: 'no-cache' });
      if (r.ok) { const j = await r.clone().json(); await c.put(key('offline.json'), r); list = j.shell.map(f => f[0]) }
    } catch (e) {}
    await Promise.all(list.map(async f => { try { const r = await fetch(f, { cache: 'no-cache' }); if (r.ok) await c.put(key(f), r) } catch (e) {} }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()) });

self.addEventListener('message', e => { const d = e.data || {}; if (d.ma2cur) CUR = d.ma2cur });

self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET') return;
  const u = new URL(q.url);
  if (u.origin === SCOPE.origin) { if (u.pathname.startsWith(BASE)) e.respondWith(local(q, u, e)); return }
  if (EXTH.includes(u.hostname)) e.respondWith(ext(q));
});

async function local(q, u, ev) {
  const k = key(u), rel = k.slice(SCOPE.origin.length + BASE.length);
  const m = /^jocs\/([a-z0-9]+)(?:\.html$|\/)/.exec(rel);
  if (m) {
    const c = await caches.open(GP + m[1]);
    const hit = await c.match(k);
    if (hit) {
      let ok = false;
      try { const mt = await c.match(META); if (mt) ok = (await mt.json()).h === (await cur())[m[1]] } catch (e) {}
      if (ok) return ranged(q, hit);
      try { return await fetch(q) } catch (e) { return ranged(q, hit) }
    }
    return fetch(q);
  }
  if (rel === 'index.html' || rel === 'offline.json') {
    // primer la xarxa (per rebre les versions noves); si triga més de 4 s o falla, la còpia desada
    const old = await caches.match(k, { cacheName: SHELL });
    const net = fetch(q, rel === 'offline.json' ? { cache: 'no-cache' } : undefined).then(r => {
      if (r.ok) { const cp = r.clone(); ev.waitUntil(caches.open(SHELL).then(c => c.put(k, cp)).then(() => { if (rel === 'offline.json') CUR = null }).catch(() => {})) }
      return r;
    });
    if (!old) return net;
    ev.waitUntil(net.catch(() => {}));
    return Promise.race([net.catch(() => old), new Promise(z => setTimeout(() => z(old), 4000))]);
  }
  const s = await caches.match(k, { cacheName: SHELL });
  if (s) return ranged(q, s);
  return fetch(q);
}

async function ranged(q, res) {
  const rg = q.headers.get('range');
  if (!rg || res.status !== 200) return res;
  const m = /bytes=(\d*)-(\d*)/.exec(rg); if (!m) return res;
  const b = await res.blob(), n = b.size;
  let s, end;
  if (m[1] === '') { s = Math.max(0, n - (+m[2] || 0)); end = n - 1 } else { s = +m[1]; end = m[2] === '' ? n - 1 : Math.min(+m[2], n - 1) }
  if (s >= n || s > end) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
  const part = b.slice(s, end + 1);
  return new Response(part, { status: 206, statusText: 'Partial Content', headers: {
    'Content-Type': res.headers.get('Content-Type') || b.type || 'application/octet-stream',
    'Content-Range': 'bytes ' + s + '-' + end + '/' + n, 'Content-Length': String(part.size), 'Accept-Ranges': 'bytes' } });
}

async function ext(q) {
  const c = await caches.open(EXT);
  const hit = await c.match(q.url);
  if (hit) return hit;
  const r = await fetch(q);
  if (r.ok || r.type === 'opaque') { try { await c.put(q.url, r.clone()) } catch (e) {} }
  return r;
}
