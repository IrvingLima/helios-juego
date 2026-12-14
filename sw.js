// Sin conexión: primero la red (así no te quedas en una versión vieja) y, si falla, la copia.
// Solo funciona por HTTPS o en localhost.
const CACHE = 'mito';
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  const html = await (await fetch('./', { cache: 'no-store' })).text();
  const files = [...html.matchAll(/(?:src|href)="([^":]+\.(?:js|css)[^"]*)"/g)].map((m) => m[1]);
  await cache.addAll(['./', ...files]);
  self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request);
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(e.request);
      if (hit) return hit;
      throw err;
    }
  })());
});
