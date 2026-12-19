const CACHE_NAME = 'lerin-portfolio-v19';
const STATIC_ASSETS = [
  '/', '/index.html', '/site.css', '/site.js', '/favicon.svg', '/favicon.png',
  '/preview.jpg', '/lerin.webp', '/jole.webp', '/pb-fit.webp', '/olufemi.webp', '/blockchainltd.webp', '/Sarah-3.webp', '/olufemi-portrait.webp'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request);
      const network = fetch(request).then((response) => {
        if (response && response.status === 200 && response.type === 'basic') cache.put(request, response.clone());
        return response;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
