const CACHE_NAME = 'radar-adsb-v1';
const APP_SHELL = [
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Solo se sirve desde caché el "shell" de la app (HTML/manifest/iconos).
// Las peticiones de datos de vuelos (OpenSky/adsbdb) siempre van a la red.
self.addEventListener('fetch', (event) => {
  const url = event.request.url;
  if (url.includes('opensky-network.org') || url.includes('adsbdb.com')) {
    return; // dejar pasar directo a la red
  }
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
