/* Roydax Express: network first, saved copy if the phone is offline. */
const V = "roydax-express-v1";
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(k => k.put(e.request, c)).catch(() => {}); return r; })
      .catch(() => caches.match(e.request).then(hit => hit || caches.match("./")))
  );
});
