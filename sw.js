const CACHE_NAME = "muscu-tracker-v33";
const ASSETS = [
  "./",
  "./index.html",
  "./dashboard.html",
  "./manifest.json",
  "./favicon/favicon.ico",
  "./favicon/favicon-96x96.png",
  "./favicon/apple-touch-icon.png",
  "./favicon/web-app-manifest-192x192.png",
  "./favicon/web-app-manifest-512x512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const url = event.request.url;
  // Ne jamais mettre en cache les appels API Apps Script dans le SW
  if (url.includes("script.google.com") || event.request.method !== "GET") {
    return;
  }
  event.respondWith(
    fetch(event.request, { cache: "no-cache" })
      .then(response => {
        if (response && response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then(cached => cached || caches.match("./index.html")))
  );
});
