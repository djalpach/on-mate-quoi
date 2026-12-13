const CACHE = 'omq-v092-r2';
const ASSETS = ['./index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  // Le cache HTTP peut encore contenir la page de la version précédente.
  const requests = ASSETS.map(path => new Request(new URL(path, self.location.href), {cache: 'reload'}));
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(requests))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith('omq-') && key !== CACHE)
      .map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request, {cache: 'no-cache'})
      .catch(() => caches.match('./index.html', {cacheName: CACHE})));
    return;
  }
  event.respondWith(caches.match(request, {cacheName: CACHE}).then(hit => hit || fetch(request)));
});
