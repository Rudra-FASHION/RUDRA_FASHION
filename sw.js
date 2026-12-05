// Network first, so the store and admin always load the newest files. Cached copy is only used offline.
const CACHE = "rudra-admin-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(r).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)).catch(() => {}); return res; })
      .catch(() => caches.match(r).then(hit => hit || caches.match(/admin|orders/.test(r.url) ? "admin.html" : "./")))
  );
});
