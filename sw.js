// غيّر الرقم إذا عدلت ملفات اللعبة
const CACHE = "empty-keyboard-1";
const FILES = ["./", "manifest.json", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-180.png"];
const FONT = "https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;700;800&display=swap";

// يحفظ الخط مع اللعبة. لو فشل، تشتغل اللعبة بخط الجهاز
async function cacheFont(cache) {
  try {
    const res = await fetch(FONT, { mode: "cors" });
    if (!res.ok) return;
    const css = await res.clone().text();
    await cache.put(FONT, res);
    await cache.addAll([...new Set([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]))]);
  } catch {}
}

self.addEventListener("install", e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map(f => new Request(f, { cache: "reload" })));
  await cacheFont(cache);
  await self.skipWaiting();
})()));

self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("empty-keyboard-") && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = e.request.mode === "navigate" ? await cache.match("./") : await cache.match(e.request);
    return hit || fetch(e.request);
  })());
});
