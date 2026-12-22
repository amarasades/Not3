// Only the app shell is cached. Pairing, board data and private files are excluded.
const cacheName = "not3-web-v1";
const shell = [
  "./", "index.html", "icon.svg", "manifest.webmanifest",
  "offline.js", "app.js", "icons.js", "not3-file.js",
].map(path => new URL(path, self.registration.scope).href);

self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell)));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith("not3-web-") && key !== cacheName)
      .map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (!shell.includes(url.href)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match(url.href)) || fetch(event.request)
  ));
});
