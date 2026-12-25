/* Keeps OddKeys usable without the internet. Pages come from the network first, so you always get the newest version.
   Files with a hash in their name, the sounds, and the fonts never change, so they come from here. */
const store = "oddkeys-1";
const fixed = /\/assets\/(piano\/|fonts\/|.*-[\w-]{8}\.\w+$)/;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(store);
    const saved = await cache.match(request, { ignoreVary: true });
    if (saved && fixed.test(request.url)) return saved;
    try {
      const fresh = await fetch(request);
      if (fresh.status === 200) await cache.put(request, fresh.clone());
      return fresh;
    } catch (error) {
      if (saved) return saved;
      throw error;
    }
  })());
});
/** The app sends the files that were loaded before this worker was there. */
self.addEventListener("message", (event) => {
  if (!Array.isArray(event.data)) return;
  event.waitUntil(caches.open(store).then((cache) => Promise.all(event.data.map(async (address) => { if (new URL(address).origin === location.origin && !(await cache.match(address))) await cache.add(address); }))));
});
