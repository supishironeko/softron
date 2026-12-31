const VERSION = 'c56364bb9d4a00'
const FILES = ["LICENSE-Baloo-2.txt","LICENSE-Nunito.txt","arcade.webp","assets/baloo-2-latin-wght-normal-BLAU-FGs.woff2","assets/index-Bsl1GTaO.css","assets/index-DCf95AJ5.js","assets/nunito-latin-wght-normal-DSmfDcam.woff2","bedtime.webp","faces.webp","fur/black/faces.webp","fur/black/parts.webp","fur/black/reactions.webp","fur/black/softron.webp","fur/black/visemes.webp","fur/gold/faces.webp","fur/gold/parts.webp","fur/gold/reactions.webp","fur/gold/softron.webp","fur/gold/visemes.webp","fur/snow/faces.webp","fur/snow/parts.webp","fur/snow/reactions.webp","fur/snow/softron.webp","fur/snow/visemes.webp","icon-192.png","icon-512.png","index.html","manifest.webmanifest","night.webp","parts.webp","portrait.webp","reactions.webp","rooms/bath-night-tall.webp","rooms/bath-night.webp","rooms/bath-tall.webp","rooms/bath.webp","rooms/garden-night-tall.webp","rooms/garden-night.webp","rooms/garden-tall.webp","rooms/garden.webp","rooms/kitchen-night-tall.webp","rooms/kitchen-night.webp","rooms/kitchen-tall.webp","rooms/kitchen.webp","shirts.webp","shirts2.webp","softron.webp","toys/ball.webp","toys/balloon.webp","toys/bongo.webp","treehouse.webp","visemes.webp"]
// FILES and VERSION are filled in by the build. Scope caches to this game's directory.
const prefix = 'softron-' + self.registration.scope + '-'
const name = prefix + VERSION
const urls = new Set(FILES.map(file => new URL(file, self.registration.scope).href))
const index = new URL('index.html', self.registration.scope).href
// Extra furs and rooms are kept the first time they are used, not all up front.
const later = new Set(FILES.filter(file => /^(fur|rooms)\//.test(file)).map(file => new URL(file, self.registration.scope).href))

self.addEventListener('install', event => {
  // Reuse the fresh HTTP cache on first visit. Validate files for subsequent releases.
  const policy = self.registration.active ? 'no-cache' : 'default'
  event.waitUntil(caches.open(name).then(cache => cache.addAll(
    [...urls].filter(url => !later.has(url)).map(url => new Request(url, { cache: policy }))
  )))
})
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== name) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const request = new URL(event.request.url)
  request.search = ''
  const url = request.href === self.registration.scope ? index : request.href
  if (urls.has(url)) {
    event.respondWith(caches.open(name).then(async cache => {
      const kept = await cache.match(url)
      if (kept) return kept
      const response = await fetch(event.request)
      if (response.ok && response.status === 200) event.waitUntil(cache.put(url, response.clone()))
      return response
    }))
  }
})
