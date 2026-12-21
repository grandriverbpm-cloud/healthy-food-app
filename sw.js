const CACHE = 'ri-ri-food-v2.0';
const ROOT = new URL('./', self.registration.scope);
const SHELL = new URL('index.html', ROOT).href;
const ASSETS = ['index.html','manifest.webmanifest','icon-192.png','icon-512.png','nutrition17.js','meals20.js'].map(path => new URL(path, ROOT).href);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith('ri-ri-food-') && name !== CACHE) await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  if (req.mode === 'navigate') {
    if (![ROOT.pathname, new URL(SHELL).pathname].includes(url.pathname)) return;
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await fetch(req, {cache:'no-cache'});
        if (res.ok) await cache.put(SHELL, res.clone());
        if (res.ok) return res;
        return (await cache.match(SHELL)) || res;
      } catch (_) { return (await cache.match(SHELL)) || Response.error(); }
    })());
  } else if ((url.href === new URL('tomato-egg-steps-v15.webp', ROOT).href || ((url.pathname.startsWith(new URL('lessons/', ROOT).pathname) || url.pathname.startsWith(new URL('dining/', ROOT).pathname)) && url.pathname.endsWith('.webp')))) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(req);
      if (cached) return cached;
      try {
        const response = await fetch(req);
        if (response.ok) await cache.put(req, response.clone());
        return response;
      } catch (_) { return Response.error(); }
    })());
  } else if (ASSETS.includes(url.href)) {
    event.respondWith((async () => (await caches.match(req)) || fetch(req))());
  }
});
