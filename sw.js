const prefix = "long-shot-" + self.registration.scope + "-",
  cacheName = prefix + "0.9.3";
const files = [
  "./",
  ...Array.from({ length: 8 }, (_, j) => "deals/" + (j + 1) + ".webp"),
  "index.html",
  "data/game.js",
  "engine/setup.js",
  "engine/context.js",
  "engine/movement.js",
  "events/track.js",
  "actions/player.js",
  "actions/concessions.js",
  "engine/rounds.js",
  "abilities/apple.js",
  "abilities/fence.js",
  "abilities/trophy.js",
  "abilities/horse.js",
  "abilities/boot.js",
  "abilities/hot-dog.js",
  "abilities/blank.js",
  "engine/scoring.js",
  "events/decisions.js",
  "actions/options.js",
  "engine/commands.js",
  "engine/solo.js",
  "ui/solo.js",
  "ui/solo.css",
  "assets/soloSheet.jpg",
  "storage/session.js",
  "ui/helpers.js",
  "ui/events.js",
  "ui/events.css",
  "assets/track-events.jpg",
  "ui/track.js",
  "ui/board.js",
  "ui/market.js",
  "ui/market.css",
  "assets/track.webp",
  ...["horse", "d8-", "d6-"].flatMap((prefix) =>
    Array.from(
      { length: prefix === "d6-" ? 3 : 8 },
      (_, j) => "assets/" + prefix + (j + 1) + ".webp",
    ),
  ),
  "ui/players.js",
  "ui/barn.js",
  "ui/barn.css",
  "abilities/barn.js",
  "ui/sheet.js",
  "ui/sheet.css",
  "assets/player-sheet.jpg",
  "ui/controls.js",
  "ui/setup.js",
  "ui/files.js",
  "game.js",
  "ui/style.css",
  "ui/layout.css",
  "ui/layout.js",
  "ui/display.css",
  "ui/review.css",
  "ui/review.js",
  "assets/playerAid1.png",
  "assets/playerAid2.png",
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
