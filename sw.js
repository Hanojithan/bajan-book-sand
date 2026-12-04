/* Service worker: makes the song book work offline.
   __BUILD_VERSION__ is replaced automatically by the GitHub Action on every deploy,
   so phones pick up new versions and old caches are cleaned up. */
const VERSION = "__BUILD_VERSION__";
const CACHE = "bajan-book-" + VERSION;
const APP_SHELL = [
  "./",
  "./index.html",
  "./songs.json",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/apple-touch-icon.png"
];
const NETWORK_TIMEOUT = 4000; // on weak signal, fall back to the saved copy after 4 s

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("bajan-book-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Page and songs.json: try the network first (fresh songs), use the saved copy when offline/slow.
async function networkFirst(request, fallbackUrl) {
  const cache = await caches.open(CACHE);
  const network = fetch(request).then(response => {
    if (response.ok) cache.put(fallbackUrl || request, response.clone());
    return response;
  });
  try {
    return await Promise.race([
      network,
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), NETWORK_TIMEOUT))
    ]);
  } catch (error) {
    const saved = await cache.match(fallbackUrl || request, { ignoreSearch: true });
    if (saved) return saved;
    return network; // nothing saved yet: keep waiting for the network
  }
}

// Icons and other files: use the saved copy, download only if missing.
async function cacheFirst(request) {
  const saved = await caches.match(request, { ignoreSearch: true });
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok) (await caches.open(CACHE)).put(request, response.clone());
  return response;
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // GitHub fallback requests go straight to the network

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, "./index.html"));
  } else if (url.pathname.endsWith("/songs.json")) {
    event.respondWith(networkFirst(request, "./songs.json"));
  } else {
    event.respondWith(cacheFirst(request));
  }
});
