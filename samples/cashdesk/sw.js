// Works without internet: answers from the pantry first and refills it in the background.
const PANTRY = "cashdesk-1"; // new number = new version
const FILES = ["./", "index.html", "app.js", "store.js", "cash.js", "icon.svg", "manifest.webmanifest"];

self.addEventListener("install", (e) => e.waitUntil(caches.open(PANTRY).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k !== PANTRY).map((k) => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const pantry = await caches.open(PANTRY), old = await pantry.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then((r) => { if (r.ok) pantry.put(e.request, r.clone()); return r; });
    if (old) { fresh.catch(() => {}); return old; }
    return fresh;
  })());
});
