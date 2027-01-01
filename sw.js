// Oflayn işləmək üçün: əvvəl şəbəkə (yeni versiya dərhal görünür), internet yoxdursa yaddaş.
const NAME = 'masin-futbolu-v28c';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'maskable-512.png'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('masin-futbolu-') && n !== NAME).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(x => { if (x.ok && x.status === 200) { const c = x.clone(); e.waitUntil(caches.open(NAME).then(s => s.put(r, c))); } return x; }).catch(() => caches.match(r, { ignoreSearch: true }).then(x => x || Response.error())));
});