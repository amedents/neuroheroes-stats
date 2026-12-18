const CACHE = "neuroheroes-shell-v1";
const assets = ["./","./icon-180.png","./icon-512.png","./manifest.webmanifest"];
const allowed = new Set(assets.map(name => new URL(name, self.registration.scope).href));
self.addEventListener("install", event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(assets);
  await self.skipWaiting();
})()));
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || !allowed.has(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok) {
        try { await cache.put(request, response.clone()); }
        catch (error) { console.warn("Could not cache the latest app", error); }
      }
      return response;
    } catch (error) {
      return await cache.match(request) || Response.error();
    }
  })());
});
