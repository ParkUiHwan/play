// 오프라인에서도 열리게: 처음 받은 파일을 저장해 두고, 인터넷이 되면 새 것으로 바꾼다.
const C = 'sky-slab-202612111005';
const FILES = ['./', './index.html', './game.js', './art/fx_glint.webp', './art/fx_glitter.webp', './art/fx_orb.webp', './art/fx_rays.webp', './art/fx_ring.webp', './art/fx_spark.webp', './art/sky_high.webp', './art/sky_low.webp', './art/sky_space.webp', './manifest.webmanifest', './icon.svg', '../shared/core.js', '../shared/strings.js', '../shared/style.css', '../shared/audio.js', '../shared/meta.js', '../shared/ads.js', '../shared/portal.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('sky-slab-') && k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then((r) => { const cp = r.clone(); caches.open(C).then((c) => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
