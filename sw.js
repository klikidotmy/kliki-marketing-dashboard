// Service worker: simpan app shell untuk buka laju & offline. Data Google Sheet sentiasa dari network.
const CACHE = 'kliki-mkt-shell-v85';
const SHELL = ['./', 'index.html', 'styles.css?v=84', 'fon/inter.woff2', 'js/config.js?v=84', 'js/data.js?v=84', 'js/cover.js?v=84', 'js/app.js?v=84', 'manifest.webmanifest?v=84', 'icons/icon-192.png?v=84', 'icons/icon-512.png?v=84'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('kliki-mkt-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Google Sheet & font: terus ke network
  // network dulu supaya update GitHub terus nampak, fallback cache bila offline
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; // halaman error jangan disimpan
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
