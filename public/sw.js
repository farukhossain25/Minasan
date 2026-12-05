/* Minasan offline service worker. Build replaces the two quoted tokens with
   the generated asset manifest. The development fallback keeps the file valid. */
const PRECACHE = "__MINASAN_PRECACHE__";
const BUILD = "__MINASAN_BUILD__";
const CACHE_PREFIX = 'minasan-offline-';
const CACHE_NAME = `${CACHE_PREFIX}${Array.isArray(BUILD) ? 'dev' : BUILD}`;
const ASSETS = Array.isArray(PRECACHE) ? PRECACHE : ['/', '/index.html', '/offline.html', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

function cacheResponse(request, response) {
  if (!response || !response.ok || response.type === 'opaque') return response;
  const copy = response.clone();
  caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
  return response;
}

// Vite and some static hosts send `Vary: Origin`. Module scripts are fetched
// in CORS mode (with an Origin header), while install-time cache.addAll uses
// no-cors requests. Ignoring Vary for same-origin entries lets the offline app
// find the assets it just cached without weakening cross-origin isolation.
function matchCached(request) {
  return caches.match(request, { ignoreVary: true });
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    return cacheResponse(request, response);
  } catch {
    const cached = await matchCached(request);
    return cached || matchCached('/index.html') || matchCached('/offline.html');
  }
}

async function cacheFirst(request) {
  const cached = await matchCached(request);
  if (cached) return cached;
  try {
    return cacheResponse(request, await fetch(request));
  } catch {
    return matchCached('/offline.html');
  }
}

async function staleWhileRevalidate(request, event) {
  const cached = await matchCached(request);
  const network = fetch(request).then((response) => cacheResponse(request, response)).catch(() => null);
  if (cached) {
    event.waitUntil(network);
    return cached;
  }
  return network.then((response) => response || matchCached('/offline.html'));
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
  } else if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/')) {
    event.respondWith(cacheFirst(request));
  } else {
    event.respondWith(staleWhileRevalidate(request, event));
  }
});
