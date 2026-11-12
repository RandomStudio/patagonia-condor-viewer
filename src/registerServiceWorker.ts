/**
 * Registers the service worker (src/service-worker.js, built to dist/sw.js),
 * which keeps a copy of the app and its media so the app works offline.
 *
 * Production builds only: during `npm run dev` there is no service worker,
 * so development never shows stale cached files.
 */
export function registerServiceWorker() {
  if (!import.meta.env.PROD) return;

  if (!('serviceWorker' in navigator)) {
    console.warn('[app] service workers are not available here (they need HTTPS or localhost)');
    return;
  }

  console.log(
    navigator.serviceWorker.controller
      ? '[app] page loaded through the service worker'
      : '[app] page loaded from the network (no service worker in control yet)',
  );

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    console.log('[app] service worker has taken control of this page');
  });

  // Register after the page has loaded, so caching doesn't compete with the first screen.
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then(
      (registration) => console.log('[app] service worker registered for', registration.scope),
      (error) => console.error('[app] service worker registration failed:', error),
    );
  });
}
