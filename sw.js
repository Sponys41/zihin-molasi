const AD = 'zm-1', DOSYA = ['./', 'index.html', 'manifest.json', 'simge.svg', 'src/ana.js', 'src/oyunlar.js', 'src/depo.js', 'src/stil.css', 'src/onest-latin-wght-normal.woff2', 'src/onest-latin-ext-wght-normal.woff2'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(AD).then((c) => c.addAll(DOSYA)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((x) => x.startsWith('zm-') && x !== AD).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
// Önce ağ: yeni sürüm hemen görünür. Ağ yoksa kayıtlı kopya açılır.
self.addEventListener('fetch', (e) => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(fetch(e.request).then((y) => { if (y.ok) { const k = y.clone(); caches.open(AD).then((c) => c.put(e.request, k)); } return y; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
