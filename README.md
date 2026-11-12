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

## Project structure

```
index.html        Page shell (viewport settings for iPad)
vite.config.ts    Vite configuration
public/           Files served as-is
public/media/     Content images
src/main.tsx      Mounts the React app
src/App.tsx       Root component; holds the navigation state
src/content.ts    The content sequence (data only)
src/Viewer.tsx    Shows one content item
src/index.css     Global styles
```
