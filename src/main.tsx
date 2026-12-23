import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// The offline copy (src/service-worker.js, built to sw.js). Built app only: during `npm run dev` nothing is cached,
// so you never see old files. Browsers only allow it over HTTPS or on localhost.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => {
    navigator.serviceWorker
      .register('sw.js')
      .catch((error) => console.error('[app] service worker registration failed:', error));
  });
}
