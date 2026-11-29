// Research Index — the web version's service worker: the site opens from this browser's own copy of the app.
// The app's files (pages, styles, scripts, its code modules) are kept in a cache per published version; a visit gets
// them from there at once, without asking GitHub whether each has changed, and works offline (your papers are in
// the browser's database already). The browser checks this file on every visit; when a new version is published it
// differs (the version and file list below change), so the new files are fetched in the background and used from
// the next visit on. Fonts are cached as they are first used. The paper snapshots (a first visit only) and other
// sites (arXiv, Europe PMC, the AI) are not cached here.
// build.mjs fills in __VERSION__ and __SHELL__ (the app's files, relative to this file).

const VERSION = '__VERSION__';
const SHELL = __SHELL__;
const SHELL_CACHE = `ri-shell-${VERSION}`;
const STATIC_CACHE = 'ri-static'; // fonts: kept across versions (their names change when their contents do)
const BASE = new URL('./', self.location).pathname;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    // straight from the network (not the browser's HTTP cache, which may still hold the previous version)
    await cache.addAll(SHELL.map((f) => new Request(f, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('ri-shell-') && key !== SHELL_CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  if (url.pathname.includes('/assets/mobile/seed/')) return; // the paper snapshots: always the network
  // a page: this version's copy (the address may carry a #hash or ?query), else the network
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE);
      const path = url.pathname.endsWith('/') ? `${url.pathname}index.html` : url.pathname;
      return (await cache.match(path)) || fetch(req).catch(async () => (await cache.match(`${BASE}index.html`)) || Response.error());
    })());
    return;
  }
  event.respondWith((async () => {
    const hit = (await caches.match(req, { ignoreSearch: true }));
    if (hit) return hit;
    const res = await fetch(req);
    // fonts (Inter, KaTeX's) are kept once used
    if (res.ok && /\.woff2$/.test(url.pathname)) { const c = await caches.open(STATIC_CACHE); c.put(req, res.clone()); }
    return res;
  })());
});
