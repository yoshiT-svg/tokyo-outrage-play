// Network-first: always fetch the latest game; cache is only an offline fallback.
// The build ID below is rewritten by build.py. Only this game's own caches (tokyo-outrage-*) are ever deleted:
// GitHub Pages serves every repo from one origin, so other games' caches live in the same storage.
const CACHE = "tokyo-outrage-v6-9e196d3e6c";
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("tokyo-outrage-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request, { cache: 'no-store' }).then(res => {
      if (res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
