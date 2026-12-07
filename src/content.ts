/**
 * The content sequence, in display order.
 *
 * This file is data only: components render whatever is listed here and
 * know nothing about specific images.
 *
 * There are two versions of the app, chosen when it is built (see README):
 * - the normal version shows the placeholders (src/content/placeholders.ts);
 * - the visual-check version (`--mode check`) shows the test slides and photos for the viewer housing
 *   (src/content/visual-check.ts).
 * vite.config.ts points `@content-list` at one of the two, so a build contains, and caches for offline use,
 * only its own version's images.
 */

export interface ContentItem {
  /** URL of the image, as returned by importing the image file. */
  src: string;
  /** Short description of the image, read by screen readers. */
  alt: string;
}

export { content } from '@content-list';
