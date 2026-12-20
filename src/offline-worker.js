const scope = self.registration.scope
const prefix = `sushi-go:${scope}:`
const cacheName = prefix + __BUILD_REVISION__
const assets = new Set(__PRECACHE_FILES__.map(file => new URL(file, scope).href))
const shell = new URL('index.html', scope).href

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll([...assets].map(url => new Request(url, { cache: 'reload' }))),
  ))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName).map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  // SVG <use> references can reach the worker with a symbol fragment.
  url.hash = ''
  const navigation = request.mode === 'navigate' && (url.origin + url.pathname === scope || url.origin + url.pathname === shell)
  if (!navigation && !assets.has(url.href)) return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    // These are fixed, same-origin build files, not header-negotiated responses.
    // A module request can send Origin even when the precache request did not.
    return await cache.match(navigation ? shell : url.href, { ignoreVary: true }) ?? fetch(request)
  })())
})
