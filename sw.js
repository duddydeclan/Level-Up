/* Level Up offline support. © 2026 Declan Duddy. All rights reserved.
   Always tries the internet first so pupils get the latest version,
   and falls back to the saved copy if the Wi-Fi drops. */
var CACHE = "levelup-v13";
var CORE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "assets/css/levelup.css?v=13",
  "assets/js/content.js?v=13",
  "assets/js/app.js?v=13",
  "icons/icon-192.png",
  "icons/icon-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  if (new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        if (req.mode === "navigate") return caches.match("index.html").then(function (page) { return page || Response.error(); });
        return Response.error();
      });
    })
  );
});
