const VERSION = '0859871f5ea132'
const FILES = ["LICENSE-Baloo-2.txt","LICENSE-Nunito.txt","arcade.webp","assets/baloo-2-latin-wght-normal-BLAU-FGs.woff2","assets/index-B5hZOF6w.js","assets/index-BenUYgCf.css","assets/nunito-latin-wght-normal-DSmfDcam.woff2","bedtime.webp","faces.webp","icon-192.png","icon-512.png","index.html","manifest.webmanifest","night.webp","parts.webp","portrait.webp","reactions.webp","shirts.webp","softron.webp","treehouse.webp","visemes.webp"]
// FILES and VERSION are filled in by the build. Scope caches to this game's directory.
const prefix = 'softron-' + self.registration.scope + '-'
const name = prefix + VERSION
const urls = new Set(FILES.map(file => new URL(file, self.registration.scope).href))
const index = new URL('index.html', self.registration.scope).href

self.addEventListener('install', event => {
  // Reuse the fresh HTTP cache on first visit. Validate files for subsequent releases.
  const policy = self.registration.active ? 'no-cache' : 'default'
  event.waitUntil(caches.open(name).then(cache => cache.addAll(
    [...urls].map(url => new Request(url, { cache: policy }))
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
    event.respondWith(caches.open(name).then(async cache => (await cache.match(url)) || fetch(event.request)))
  }
})
