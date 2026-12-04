const CACHE_PREFIX = "pattern-game-";
const CACHE_NAME = `${CACHE_PREFIX}v1`;
const GAME_FILES = [
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(GAME_FILES))
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const scope = self.registration.scope;
  if (!url.href.startsWith(scope)) return;

  // Both the repository's main URL and index.html open the same game.
  const cachedFile = request.mode === "navigate" &&
    (url.pathname === new URL(scope).pathname ||
     url.pathname === new URL("./index.html", scope).pathname)
    ? new URL("./index.html", scope).href
    : request;

  event.respondWith(
    caches.open(CACHE_NAME).then(async cache => {
      const cached = await cache.match(cachedFile);
      return cached ?? fetch(request);
    })
  );
});