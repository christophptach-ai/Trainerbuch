/* Service Worker: hält die App für den Offline-Betrieb bereit. Enthält keine Daten, nur die Programmdateien.
   Bei jedem Update ändert sich VERSION. Der Browser erkennt die neue Datei, die App zeigt „Neue Version bereit“. */
const VERSION = '1.0.2';
const CACHE = 'trainerbuch-' + VERSION;
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('trainerbuch-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  if (r.mode === 'navigate'){
    e.respondWith(caches.match('./index.html', {cacheName: CACHE}).then(hit => hit || fetch(r)));
    return;
  }
  e.respondWith(caches.match(r, {ignoreSearch: true, cacheName: CACHE}).then(hit => hit || fetch(r)));
});
