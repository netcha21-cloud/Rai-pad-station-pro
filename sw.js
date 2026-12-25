const C = "rai-pad-pro3-v4";
const LOOPS = Array.from({ length: 9 }, (_, i) => `./loops/pad_${String(i + 1).padStart(2, "0")}.mp3`);
const ASSETS = ["./", "./manifest.json", "./icons/icon-192.png", "./icons/icon-512.png", ...LOOPS];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then((c) => c.addAll(ASSETS)));
});

self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== C).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // Pages: network first so updates arrive, cached app when offline.
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).catch(() => caches.match("./")));
    return;
  }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
