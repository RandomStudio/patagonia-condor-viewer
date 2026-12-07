import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/**
 * Writes dist/sw.js after each production build, from the src/service-worker.js template.
 *
 * It fills in:
 * - the list of every file in dist/, so the service worker can cache all of them;
 * - a version computed from those files and the service worker code, so any change
 *   (including a replaced image with the same name) produces a new version and a fresh cache.
 */
function serviceWorker(): Plugin {
  let root = '';
  let outDir = '';

  return {
    name: 'service-worker',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const files = readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile() && !entry.name.startsWith('.') && entry.name !== 'sw.js')
        .map((entry) => relative(outDir, join(entry.parentPath, entry.name)))
        .sort();

      const template = readFileSync(resolve(root, 'src/service-worker.js'), 'utf8');

      // The version covers the service worker code itself plus every cached file.
      const hash = createHash('sha256').update(template);
      for (const file of files) {
        hash.update(file);
        hash.update(readFileSync(join(outDir, file)));
      }
      const version = hash.digest('hex').slice(0, 8);

      // Cache the start page as "./" rather than "index.html": some hosts (Cloudflare Pages, for one)
      // redirect /index.html to /, and browsers refuse a redirected response for a page load.
      const urls = files.map((file) => (file === 'index.html' ? './' : file));

      const sw = template
        .replace('__VERSION__', JSON.stringify(version))
        .replace('__FILES__', JSON.stringify(urls, null, 2));
      writeFileSync(join(outDir, 'sw.js'), sw);

      console.log(
        `\nservice worker: ${relative(root, outDir)}/sw.js caches ${files.length} files (version ${version})`,
      );
    },
  };
}

/**
 * The visual-check version (`--mode check`) gets its own page title and app name,
 * so when both versions are installed, their Home Screen icons can be told apart.
 */
function visualCheckLabel(): Plugin {
  let outDir = '';

  return {
    name: 'visual-check-label',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    transformIndexHtml(html) {
      return html.replace(/<title>(.*?)<\/title>/, '<title>$1 (visual check)</title>');
    },
    // Runs once public/manifest.json has been copied to the build, and before the service worker step lists the files.
    writeBundle() {
      const file = join(outDir, 'manifest.json');
      const manifest = JSON.parse(readFileSync(file, 'utf8'));
      manifest.name += ' (visual check)';
      manifest.short_name = 'Visual check';
      writeFileSync(file, `${JSON.stringify(manifest, null, 2)}\n`);
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), serviceWorker(), ...(mode === 'check' ? [visualCheckLabel()] : [])],
  resolve: {
    alias: {
      // The content list of the version being built (see src/content.ts). Only that list's images are
      // imported, so only they end up in the build.
      '@content-list': resolve(
        import.meta.dirname,
        mode === 'check' ? 'src/content/visual-check.ts' : 'src/content/placeholders.ts',
      ),
    },
  },
  // Listen on the local network (not just localhost) so the iPad can open the
  // dev server and the production preview over the same Wi-Fi.
  server: { host: true },
  preview: { host: true },
}));
