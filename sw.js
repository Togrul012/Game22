// Oflayn işləmək üçün: əvvəl şəbəkə (yeni versiya dərhal görünür), internet yoxdursa yaddaş.
const NAME = 'masin-futbolu-v29';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', ...['main', 'view', 'data', 'physics', 'bot', 'net', 'car', 'ball', 'stadium', 'effects', 'post', 'input', 'camera', 'audio', 'profile', 'i18n', 'thumbs', 'games', 'ads', 'coins', 'plus', 'hudpc', 'lands', 'world3d', 'races', 'cloud', 'life', 'people', 'device', 'referee', 'extra', 'modes', 'live', 'club', 'lobby', 'coop', 'addon', 'roam', 'engine', 'engsnd', 'eng3d', 'engfx', 'engui', 'lab', 'gauge', 'bay', 'fresh', 'tricks'].map(f => `js/${f}.js`), 'lib/three.module.min.js', 'lib/peerjs.min.js', 'lib/addons/utils/BufferGeometryUtils.js', ...[500, 700, 800].flatMap(w => ['barlow-latin', 'barlow-latin-ext', 'sofia-cyrillic'].map(f => `lib/fonts/${f}-${w}.woff2`))];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('masin-futbolu-') && n !== NAME).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(x => { if (x.ok && x.status === 200) { const c = x.clone(); e.waitUntil(caches.open(NAME).then(s => s.put(r, c))); } return x; }).catch(() => caches.match(r, { ignoreSearch: true }).then(x => x || Response.error())));
});