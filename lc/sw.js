// Service worker: lets the app open with no internet.
// Network first, so a new push shows up next time you open the app online.
const CACHE = "lc-calendar";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", event => {
  const { request } = event;
  // LeetCode data goes straight to the Worker; the page keeps its own saved copy
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch (err) {
      return (await cache.match(request, { ignoreSearch: true })) || Response.error();
    }
  })());
});
