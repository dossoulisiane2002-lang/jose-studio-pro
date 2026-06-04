const CACHE = "jose-v5-offline";
const ASSETS = [
  "./index.html",
  "./css/lunari.css",
  "./js/lyrics-engine.js",
  "./js/beat-engine.js",
  "./js/vocal-engine.js",
  "./js/mix-engine.js",
  "./js/app.js",
  "./manifest.json",
  "./icons/icon.svg",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

async function networkFirst(request, fallbackPath) {
  const cache = await caches.open(CACHE);
  try {
    const fresh = await fetch(request);
    if (fresh.ok) cache.put(request, fresh.clone());
    return fresh;
  } catch (_) {
    return (await caches.match(request)) || caches.match(fallbackPath);
  }
}

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;

  const url = new URL(e.request.url);
  const isCodeAsset = url.pathname.endsWith(".js") || url.pathname.endsWith(".css") || url.pathname.endsWith(".json");

  if (e.request.mode === "navigate" || e.request.destination === "document") {
    e.respondWith(networkFirst(e.request, "./index.html"));
    return;
  }

  if (isCodeAsset) {
    e.respondWith(networkFirst(e.request, "./index.html"));
    return;
  }

  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request)
        .then((res) => {
          if (res.ok) caches.open(CACHE).then((c) => c.put(e.request, res.clone()));
          return res;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
