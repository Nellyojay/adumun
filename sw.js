const CACHE_NAME = 'adumun-pwa-v1'
const CACHE_PREFIX = 'adumun-pwa-'

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const appShell = self.registration.scope
    const response = await fetch(new Request(appShell, { cache: 'reload' }))

    if (!response.ok) {
      throw new Error(`Failed to cache app shell: ${response.status}`)
    }

    const html = await response.clone().text()
    const resources = new Set([appShell])
    const assetPattern = /(?:src|href)=["']([^"']+)["']/g

    for (const match of html.matchAll(assetPattern)) {
      const url = new URL(match[1], appShell)
      if (url.origin === self.location.origin && url.href.startsWith(appShell)) {
        resources.add(url.href)
      }
    }

    const cache = await caches.open(CACHE_NAME)
    await cache.addAll([...resources])
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys()
    await Promise.all(
      cacheNames
        .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
        .map((name) => caches.delete(name)),
    )
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  if (
    request.method !== 'GET'
    || url.origin !== self.location.origin
    || !url.href.startsWith(self.registration.scope)
  ) {
    return
  }

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request)
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME)
          await cache.put(self.registration.scope, response.clone())
        }
        return response
      } catch {
        const cachedShell = await caches.match(self.registration.scope)
        if (cachedShell) return cachedShell
        throw new Error('No cached app shell is available offline.')
      }
    })())
    return
  }

  event.respondWith((async () => {
    const cachedResponse = await caches.match(request, { ignoreVary: true })
    if (cachedResponse) return cachedResponse

    const response = await fetch(request)
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME)
      await cache.put(request, response.clone())
    }
    return response
  })())
})
