/**
 * What the app shows, in order.
 *
 * For now these are the try-out images in public/media/tryout/, made by scripts/tryout-images.mjs
 * (photo credits: public/media/tryout/CREDITS.txt), a test video made by scripts/viewer-video.sh, the same video
 * converted to 3D (depth estimated per frame by Depth Anything V2), and the ring test for the face test (a copy of
 * housing/ring_test.png).
 */

export interface ContentItem {
  /** Address of the image, or of a video (.mp4), which plays muted on a loop. */
  src: string;
  /** Short description, read by screen readers. */
  alt: string;
}

export const content: ContentItem[] = [
  { src: 'media/tryout/1-fit-check.svg', alt: 'Try-out 1: fit check, rings around each lens centre' },
  { src: 'media/tryout/2-sharpness.svg', alt: 'Try-out 2: sharpness text and distortion grid' },
  { src: 'media/tryout/3-alignment.svg', alt: 'Try-out 3: vertical alignment of the two eyes' },
  { src: 'media/tryout/4-landscape-2d.svg', alt: 'Try-out 4: landscape, flat (2D)' },
  { src: 'media/tryout/5-landscape-3d.svg', alt: 'Try-out 5: landscape, stereo (3D)' },
  { src: 'media/tryout/6-photo-fitzroy.svg', alt: 'Fitz Roy above a glacial lake' },
  { src: 'media/tryout/7-photo-cuernos.svg', alt: 'Cuernos del Paine at sunrise' },
  { src: 'media/tryout/8-photo-glacier.svg', alt: 'Perito Moreno Glacier' },
  { src: 'media/tryout/9-photo-guanaco.svg', alt: 'A guanaco on a hillside' },
  { src: 'media/tryout/10-photo-puma.svg', alt: 'A puma in the grass' },
  { src: 'media/video/condors-test.mp4', alt: 'Test video: Andean condors at their nest, flat (2D)' },
  { src: 'media/video/condors-3d.mp4', alt: 'Test video: Andean condors at their nest, converted to 3D' },
  { src: 'media/tryout/ring-test.png', alt: 'Ring test: numbered rings round each lens centre, for the face test' },
];
