// FILES and VERSION are filled in by the build. Scope caches to this game's directory.
const prefix = 'softron-' + self.registration.scope + '-'
const name = prefix + VERSION
const urls = new Set(FILES.map(file => new URL(file, self.registration.scope).href))
const index = new URL('index.html', self.registration.scope).href

self.addEventListener('install', event => {
  event.waitUntil(caches.open(name).then(cache => cache.addAll(
    [...urls].map(url => new Request(url, { cache: 'reload' }))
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
