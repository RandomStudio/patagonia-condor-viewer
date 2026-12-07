# Hidden Treasures of Wild Patagonia — Interactive Viewer

A web app for a binocular-style installation on an iPad Pro 11-inch (M5). Visitors turn a rotary wheel to move through a sequence of images. The wheel's microcontroller acts as a USB keyboard: clockwise types Right Arrow, anticlockwise Left Arrow. After the first launch the app works offline.

| Folder      | Contents                                                            |
| ----------- | ------------------------------------------------------------------- |
| (root)      | The web app: React, TypeScript and Vite                             |
| `firmware/` | Code for the wheel's microcontroller ([README](firmware/README.md)) |
| `housing/`  | 3D-printable viewer and case ([README](housing/README.md))          |

There are two versions of the app, built from the same code:

| Version          | Shows                                                      | Build                 | Output        |
| ---------------- | ---------------------------------------------------------- | --------------------- | ------------- |
| **Normal**       | Placeholder images, until the real content arrives         | `npm run build`       | `dist/`       |
| **Visual check** | Test slides and photos for checking the housing and lenses | `npm run build:check` | `dist-check/` |

## Put it on an iPad

The app has to be served over HTTPS, without password protection, to install and work offline. We use Cloudflare Workers:

1. **Build:** `npm install`, then `npm run build` or `npm run build:check`.
2. **Upload:** in the Cloudflare dashboard, create a Worker from static files and drag in `dist/` or `dist-check/`. Use a separate Worker for each version, for example `patagonia-viewer` and `patagonia-viewer-check`. To update, upload again to the same Worker.
3. **Install:** on the iPad, open the address in Safari. Tap **Share** (on some versions under **•••**) → **Add to Home Screen**, leave **Open as Web App** on if shown, and tap **Add**. The visual-check version is named "Visual check".
4. **First launch:** open the app from the Home Screen while online and wait about 10 seconds while it saves everything. To test: turn on Airplane Mode, close the app completely, open it again and step through every image.
5. **Updating:** after uploading a new build, open the app once while online, close it completely and open it again. If it still shows the old version, remove the icon and install again.

Always open the app from its Home Screen icon. In a Safari tab the address bar takes up space, so the images no longer line up with the lenses.

**For the installation:** landscape with the front camera at the top and rotation lock on; **Settings → Display & Brightness → Auto-Lock → Never**; optionally **Guided Access** (Settings → Accessibility) to keep visitors inside the app.

**Controls:** the wheel, plugged into the iPad's USB-C port through a hub with charging pass-through, or Right / Left Arrow on a keyboard. The Previous / Next buttons are temporary, for testing by touch.

**Other devices:** iPhone works like the iPad. On Android, use Chrome's ⋮ menu → **Install app**. On a Mac or PC, use the install button in Chrome's or Edge's address bar.

## Development

Requires Node.js 20.19+ or 22.12+.

| Command               | What it does                                                  |
| --------------------- | ------------------------------------------------------------- |
| `npm run dev`         | Start the dev server with hot reload at http://localhost:5173 |
| `npm run build`       | Type-check, then build the normal version to `dist/`          |
| `npm run build:check` | The same for the visual-check version, to `dist-check/`       |
| `npm run preview`     | Serve the build in `dist/` at http://localhost:4173           |
| `npm run lint`        | Lint with oxlint                                              |
| `npm run format`      | Format with Prettier                                          |

For the visual-check version, use `npm run dev -- --mode check` and `npm run preview -- --outDir dist-check`. Both servers also listen on the local network, so the iPad can open the **Network** address that Vite prints (on the same Wi-Fi). Offline mode needs HTTPS, so it doesn't work that way.

**Content:** `src/content/placeholders.ts` and `src/content/visual-check.ts` list each version's images. `vite.config.ts` picks one, so each build contains only its own images.

**Offline:** a plugin in `vite.config.ts` turns `src/service-worker.js` into `sw.js`, with a list of every file in the build. On the first visit the app saves all of them, and from then on it loads only from that copy. It isn't active during `npm run dev`. Its console messages start with `[sw]` (on the iPad: Safari on a Mac → **Develop** → the iPad).

## Visual-check slides

Full-screen images at the iPad's own resolution (2420 × 1668), with each eye's picture centred on its lens of the housing.

| Slide          | Checks                                                                                                                                                          |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Fit check   | Without the viewer: the white frame runs along all four edges (image shown 1:1). With it: rings centred, how far each eye sees, each eye sees only its own word |
| 2. Sharpness   | Focus and lens distortion                                                                                                                                       |
| 3. Alignment   | Whether the two eyes' pictures are at the same height                                                                                                           |
| 4–5. Landscape | Flat (2D) and stereo (3D) drawing                                                                                                                               |
| 6–10. Photos   | Real photographic content                                                                                                                                       |

`node scripts/visual-check-images.mjs` regenerates them into `src/media/visual-check/`. The lens positions and optics are constants at the top of the script and must match the housing. The photos are from Wikimedia Commons; their authors and licences are in `src/media/visual-check/CREDITS.txt` and on each slide.
