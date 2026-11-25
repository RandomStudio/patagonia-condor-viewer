# Hidden Treasures of Wild Patagonia — Interactive Viewer

A React + TypeScript progressive web app (PWA) for a binocular-style installation running on an iPad. Visitors turn a physical rotary wheel to move through a continuous sequence of images and videos.

## Requirements

- Node.js 20.19+ or 22.12+ (developed on Node 26)
- npm

## Scripts

| Command                | What it does                                                     |
| ---------------------- | ---------------------------------------------------------------- |
| `npm install`          | Install dependencies                                             |
| `npm run dev`          | Start the dev server with hot reload at http://localhost:5173    |
| `npm run build`        | Type-check, then write a production build to `dist/`             |
| `npm run preview`      | Serve the production build from `dist/` at http://localhost:4173 |
| `npm run lint`         | Lint the source with oxlint                                      |
| `npm run format`       | Format all files with Prettier                                   |
| `npm run format:check` | Check formatting without changing files                          |

Both `dev` and `preview` also listen on the local network. To test on the iPad, connect it to the same Wi-Fi network and open the **Network** URL that Vite prints in the terminal.

## Offline support

Production builds include a service worker (`dist/sw.js`, generated from `src/service-worker.js` by a small plugin in `vite.config.ts`). On the first visit it caches every file in `dist/`; after that the app loads entirely from the cache, with or without a server. It logs each step to the browser console with an `[sw]` prefix.

- It is not active during `npm run dev`, so development never shows stale files.
- Service workers only run on `localhost` or over HTTPS, so the iPad cannot use it via the local-network `http://` address.

## Project structure

```
index.html                    Page shell (iPad viewport, manifest and icon links)
vite.config.ts                Vite configuration, including the service worker build step
public/                       Files served as-is
public/manifest.json          App name, icons and display mode (for installing)
public/icons/                 App icons (icon.svg is the source of the PNGs)
public/media/                 Content images
src/main.tsx                  Mounts the React app
src/App.tsx                   Root component; holds the navigation state
src/content.ts                The content sequence (data only)
src/Viewer.tsx                Shows one content item
src/index.css                 Global styles
src/service-worker.js         Service worker template (offline caching)
src/registerServiceWorker.ts  Registers the service worker in production builds
```
