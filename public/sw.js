const CACHE_NAME = 'pragathi-agri-v3';
const PRECACHE_URLS = [
  '/',
  '/products',
  '/crops',
  '/problems',
  '/calculators/fertilizer',
  '/calculators/pesticide',
  '/calculators/seed',
  '/calculators/area',
  '/calculators/spray',
  '/calculators/cost',
  '/calculators/shc',
  '/calculators/results',
  '/visit-contact',
  '/about',
  '/manifest.webmanifest',
  '/images/map-facade.svg',
  '/images/products/fertilizer-bag.svg',
  '/images/products/bottle.svg',
  '/images/products/pouch.svg',
  '/images/products/seed-pack.svg',
  '/images/products/accessory.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Stock endpoints stay network-first so stale stock is never silently masked
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/stock-check') || url.pathname.startsWith('/admin')) {
    event.respondWith(fetch(req).catch(() => caches.match(req)));
    return;
  }

  // Static assets & agronomic / calculator pages: stale-while-revalidate
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((resp) => {
          if (resp && resp.status === 200) {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return resp;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
