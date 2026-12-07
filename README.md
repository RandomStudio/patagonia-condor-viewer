# Hidden Treasures of Wild Patagonia — Interactive Viewer

A React + TypeScript progressive web app (PWA) for a binocular-style installation running on an iPad. Visitors turn a physical rotary wheel to move through a continuous sequence of images and videos. The wheel is read by a microcontroller that acts as a USB keyboard: clockwise types Right Arrow, anticlockwise Left Arrow.

The repository also holds the microcontroller's code (`firmware/`) and the 3D-printable viewer housing (`housing/`).

There are two versions, built from the same code:

| Version          | Shows                                                                                         | Build                 | Output        |
| ---------------- | --------------------------------------------------------------------------------------------- | --------------------- | ------------- |
| **Normal**       | Numbered placeholder images, until the real content arrives                                   | `npm run build`       | `dist/`       |
| **Visual check** | Test slides and photos for checking the viewer housing and lenses on an iPad Pro 11-inch (M5) | `npm run build:check` | `dist-check/` |

## Put it on an iPad (or another device)

The app has to be served over **HTTPS** to work offline and to install. Any static host will do, as long as it isn't password-protected (that blocks the icons and offline files). We use Cloudflare Workers:

1. **Build:** `npm install`, then `npm run build` (normal) or `npm run build:check` (visual check).
2. **Upload:** in the Cloudflare dashboard, create a Worker from static files and drag in the `dist/` or `dist-check/` folder. Use a **separate Worker for each version** (for example `patagonia-viewer` and `patagonia-viewer-check`); each address becomes its own app with its own offline storage. To update, upload the folder again to the same Worker.
3. **Install on the iPad:** open the address in Safari, tap **Share → Add to Home Screen → Add**. The visual-check version is named "Visual check".
4. **First launch, online:** open the app from the Home Screen and wait about 10 seconds while it saves everything for offline use. From then on it works without a connection. To test: turn on Airplane Mode, open the app from the Home Screen and step through every image.
5. **Updating:** after uploading a new build, open the app once while online, then close it completely (swipe it away in the app switcher) and open it again. If it still shows the old version, delete it from the Home Screen and add it again.

On the iPad, always open it **from the Home Screen**, in landscape with rotation locked. In a Safari tab the address bar takes up space, so the images are scaled and the visual-check slides no longer line up with the lenses.

**Other devices:** iPhone works the same way as the iPad. On Android, open the address in Chrome and choose **Install app** (or **Add to Home screen**) from the ⋮ menu. On a Mac or PC, Chrome and Edge offer an install button in the address bar. Without installing, the address simply works in any browser.

**Controls:** Right Arrow / Left Arrow, or the rotary wheel plugged into the iPad's USB-C port (through a hub with charging pass-through). The Previous / Next buttons at the bottom are temporary, for testing by touch.

## Requirements

- Node.js 20.19+ or 22.12+ (developed on Node 26)
- npm

## Scripts

| Command                 | What it does                                                               |
| ----------------------- | -------------------------------------------------------------------------- |
| `npm install`           | Install dependencies                                                       |
| `npm run dev`           | Start the dev server with hot reload at http://localhost:5173              |
| `npm run dev:check`     | The same, for the visual-check version                                     |
| `npm run build`         | Type-check, then write a production build of the normal version to `dist/` |
| `npm run build:check`   | The same for the visual-check version, to `dist-check/`                    |
| `npm run preview`       | Serve `dist/` at http://localhost:4173                                     |
| `npm run preview:check` | Serve `dist-check/` at http://localhost:4173                               |
| `npm run images:check`  | Regenerate the visual-check slides (see below)                             |
| `npm run lint`          | Lint the source with oxlint                                                |
| `npm run format`        | Format all files with Prettier                                             |
| `npm run format:check`  | Check formatting without changing files                                    |

The dev and preview servers also listen on the local network. To try the app on the iPad without uploading it, connect to the same Wi-Fi and open the **Network** address that Vite prints. Offline mode doesn't work that way, because it needs HTTPS.

## Offline support

Production builds include a service worker (`sw.js`, generated from `src/service-worker.js` by a small plugin in `vite.config.ts`). On the first visit it saves every file of the build; after that the app loads entirely from that copy, with or without a connection. It logs each step to the browser console with an `[sw]` prefix (on the iPad: Safari on a Mac, **Develop → [iPad] → the page**).

- It is not active during `npm run dev`, so development never shows stale files.
- Each version only contains, and saves, its own images.

## Visual-check slides

The slides are full-screen images (2420 × 1668, the iPad Pro 11-inch's own pixels) with each eye's picture already placed on its lens of the viewer housing in `housing/`. The housing is designed in a separate project (`ipad/viewer_3d`), which is the source of truth for the lens positions.

| Slide          | Checks                                                                                                                                                          |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Fit check   | Without the viewer: the white frame runs along all four edges (image shown 1:1). With it: rings centred, how far each eye sees, each eye sees only its own word |
| 2. Sharpness   | Focus and lens distortion                                                                                                                                       |
| 3. Alignment   | Whether the two eyes' pictures are at the same height                                                                                                           |
| 4–5. Landscape | Flat (2D) and stereo (3D) drawing                                                                                                                               |
| 6–10. Photos   | Real photographic content                                                                                                                                       |

`scripts/visual-check-images.mjs` generates them into `src/media/visual-check/`, with the lens positions and optics as constants at the top. The photos come from Wikimedia Commons; their authors and licences are in `src/media/visual-check/CREDITS.txt` and on each slide (outside the lenses).

## Project structure

```
index.html                       Page shell (iPad viewport, manifest and icon links)
vite.config.ts                   Vite configuration: version switch and service worker build step
public/manifest.json             App name, icons and display mode, for installing
public/manifest-check.json       The same for the visual-check version
public/icons/                    App icons (icon.svg is the source of the PNGs)
src/main.tsx                     Mounts the React app
src/App.tsx                      Root component: navigation state and arrow-key input
src/content.ts                   Content item type; the list comes from src/content/
src/content/placeholders.ts      Content list of the normal version
src/content/visual-check.ts      Content list of the visual-check version
src/media/placeholders/          Placeholder images
src/media/visual-check/          Visual-check slides and photo credits (generated)
src/Viewer.tsx                   Shows one content item
src/index.css                    Global styles
src/service-worker.js            Service worker template (offline caching)
src/registerServiceWorker.ts     Registers the service worker in production builds
scripts/visual-check-images.mjs  Generates the visual-check slides
scripts/visual-check-photos/     Photos for those slides, scaled and cropped, with credits
firmware/                        Code for the rotary wheel's microcontroller, see firmware/README.md
housing/                         3D-printable viewer and case (STL files), see housing/README.md
```
