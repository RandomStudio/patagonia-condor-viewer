/*
 * Service worker: keeps a copy of the app and its media so it runs offline.
 *
 * This file is a template. After each production build, vite.config.ts fills in
 * the two build-time values below and writes the result to dist/sw.js.
 *
 * It runs in the browser separately from the page. It logs installs, updates and anything
 * it has to fetch from the network with a "[sw]" prefix, visible in the developer tools.
 */

// Filled in at build time.
const VERSION = __VERSION__; // changes whenever any built file or this code changes
const FILES = __FILES__; // every file in dist/, relative to this script ("./" is the start page)

const CACHE = `patagonia-${VERSION}`;

function log(...args) {
  console.log('[sw]', ...args);
}

// 1. Install: download every file and save it in a cache named after this version.
//    If any download fails, the install fails and nothing changes.
self.addEventListener('install', (event) => {
  event.waitUntil(install());
});

async function install() {
  log(`installing version ${VERSION}: caching ${FILES.length} files`, FILES);
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES);
  log('install complete: all files cached');
}

// 2. Activate: this version takes over. Delete caches left by older versions, then take
//    control of pages that are already open. Without that, the page from the very first
//    visit keeps going to the network, so slides not yet seen fail if the connection drops.
self.addEventListener('activate', (event) => {
  event.waitUntil(activate());
});

async function activate() {
  for (const name of await caches.keys()) {
    if (name !== CACHE) {
      log('deleting old cache', name);
      await caches.delete(name);
    }
  }
  await self.clients.claim();
  log(`version ${VERSION} is active and controls open pages`);
}

// 3. Fetch: every request the page makes passes through here.
//    Answer from the cache; use the network only for files we don't have.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(respond(event.request));
});

async function respond(request) {
  const path = new URL(request.url).pathname;
  const cache = await caches.open(CACHE);

  // The app is a single page, so every page load is answered with the cached start page ("./").
  // ignoreVary: servers may send "Vary: Origin" (Vite's preview does), which would make the
  // app's script and stylesheet requests miss the cache. Our files are the same for everyone.
  const cached = await cache.match(request.mode === 'navigate' ? './' : request, { ignoreVary: true });
  const range = request.headers.get('range');
  if (cached) return range ? part(cached, range) : cached;

  log('from network:', path);
  return fetch(request);
}

// Videos are loaded in parts: the browser asks for a byte range ("Range: bytes=0-1"), and iPad Safari won't
// play a video if it gets the whole file instead. So cut the requested part out of the cached file.
async function part(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (match[1] === '' && match[2] === '')) return response;
  const blob = await response.blob();
  const start = match[1] === '' ? Math.max(0, blob.size - Number(match[2])) : Number(match[1]);
  const end = match[1] !== '' && match[2] !== '' ? Math.min(Number(match[2]), blob.size - 1) : blob.size - 1;
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': response.headers.get('Content-Type') ?? 'application/octet-stream',
      'Content-Range': `bytes ${start}-${end}/${blob.size}`,
      'Content-Length': String(end - start + 1),
    },
  });
}
