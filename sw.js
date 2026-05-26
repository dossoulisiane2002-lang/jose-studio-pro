const CACHE = "jose-v4-offline";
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

function isAppRequest(url) {
  return url.includes("/lunari/") || url.endsWith(":8765/") || url.includes(":8765/index");
}

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;

  const url = new URL(e.request.url);

  if (e.request.mode === "navigate" || e.request.destination === "document") {
    e.respondWith(
      caches.match("./index.html").then(
        (cached) =>
          cached ||
          fetch(e.request).catch(() => caches.match("./index.html"))
      )
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request)
        .then((res) => {
          if (res.ok && (url.pathname.endsWith(".js") || url.pathname.endsWith(".css"))) {
            const clone = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, clone));
          }
          return res;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
