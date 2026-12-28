// Guarda la aplicación y los sonidos para abrirla sin conexión. Los datos de la hoja nunca pasan por aquí.
const V = "piano-e064f30d8e", SON = "piano-sonidos-1", BASE = ["./", "manifest.webmanifest", "icono-192.png", "icono-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("piano-") && x !== V && x !== SON).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => { const u = new URL(e.request.url); if (e.request.method !== "GET") return;
  if (u.hostname === "cdn.jsdelivr.net") return e.respondWith(caches.open(SON).then(async c => (await c.match(e.request)) ?? fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  if (u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(V).then(c => c.put(e.request.mode === "navigate" ? "./" : e.request, k)); } return r; }).catch(() => caches.match(e.request.mode === "navigate" ? "./" : e.request))); });
