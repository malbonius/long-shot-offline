const prefix = "long-shot-" + self.registration.scope + "-",
  cacheName = prefix + "0.1.0";
const files = [
  "./",
  "index.html",
  "game.js",
  "manifest.webmanifest",
  "192.png",
  "512.png",
  ...[..."AFTHBDL"].flatMap((a) =>
    Array.from({ length: 8 }, (_, j) => "cards/" + a + (j + 1) + ".webp"),
  ),
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      let c = await caches.open(cacheName);
      await c.addAll(
        files.map(
          (f) =>
            new Request(new URL(f, self.registration.scope), {
              cache: "reload",
            }),
        ),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (let k of await caches.keys())
        if (k.startsWith(prefix) && k != cacheName) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method === "GET" &&
    e.request.url.startsWith(self.registration.scope)
  )
    e.respondWith(
      caches
        .open(cacheName)
        .then(
          async (c) =>
            (await c.match(e.request, { ignoreSearch: true })) ||
            fetch(e.request),
        ),
    );
});
