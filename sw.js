const CACHE_NAME = 'radar-adsb-v1';
const APP_SHELL = [
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './airports.json'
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
// Las peticiones de datos de vuelos (adsb.fi / proxy de respaldo) siempre van directo a la red.
self.addEventListener('fetch', (event) => {
  const url = event.request.url;
  if (url.includes('adsb.fi') || url.includes('allorigins.win') || url.includes('googleapis.com') || url.includes('gstatic.com')) {
    return; // dejar pasar directo a la red, sin pasar por el service worker
  }
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
