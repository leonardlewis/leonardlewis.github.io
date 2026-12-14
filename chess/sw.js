// Keeps Chess playground working offline: answers from the cache first,
// then refreshes the cache from the network so updates show on the next launch.
const CACHE = 'chess-playground-v1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(e.request, {ignoreSearch: true});
    const net = fetch(e.request)
      .then(res => { if (res.ok || res.type === 'opaque') cache.put(e.request, res.clone()); return res; })
      .catch(() => hit);
    e.waitUntil(net.catch(() => {}));
    return hit || net.then(res => res || Response.error());
  }));
});
