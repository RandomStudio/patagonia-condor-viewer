/**
 * The content sequence, in display order.
 *
 * This file is data only: components render whatever is listed here and
 * know nothing about specific images.
 */

export interface ContentItem {
  /**
   * File location relative to the app (files live in public/).
   * No leading slash, so it still works if the app is hosted in a subfolder.
   */
  src: string;
  /** Short description of the image, read by screen readers. */
  alt: string;
}

export const content: ContentItem[] = [
  { src: 'media/01.svg', alt: 'Placeholder 1' },
  { src: 'media/02.svg', alt: 'Placeholder 2' },
  { src: 'media/03.svg', alt: 'Placeholder 3' },
  { src: 'media/04.svg', alt: 'Placeholder 4' },
  { src: 'media/05.svg', alt: 'Placeholder 5' },
];
