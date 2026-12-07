/**
 * Registers the service worker (src/service-worker.js, built to sw.js), which keeps a copy of the app
 * and its media so the app works offline.
 *
 * Production builds only: during `npm run dev` there is no service worker, so development never shows
 * stale cached files. Browsers only allow service workers over HTTPS (or on localhost).
 */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

  // Register after the page has loaded, so caching doesn't compete with the first screen.
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('sw.js')
      .catch((error) => console.error('[app] service worker registration failed:', error));
  });
}
