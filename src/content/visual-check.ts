import type { ContentItem } from '../content';
// Made by scripts/visual-check-images.mjs. Photo credits: src/media/visual-check/CREDITS.txt.
import fitCheck from '../media/visual-check/1-fit-check.svg';
import sharpness from '../media/visual-check/2-sharpness.svg';
import alignment from '../media/visual-check/3-alignment.svg';
import landscape2d from '../media/visual-check/4-landscape-2d.svg';
import landscape3d from '../media/visual-check/5-landscape-3d.svg';
import photoFitzRoy from '../media/visual-check/6-photo-fitzroy.svg';
import photoCuernos from '../media/visual-check/7-photo-cuernos.svg';
import photoGlacier from '../media/visual-check/8-photo-glacier.svg';
import photoGuanaco from '../media/visual-check/9-photo-guanaco.svg';
import photoPuma from '../media/visual-check/10-photo-puma.svg';

/**
 * The visual-check version's content: full-screen images with each eye's picture already placed on its lens
 * of the viewer in ../ipad/viewer_3d, to test the housing and optics.
 */
export const content: ContentItem[] = [
  { src: fitCheck, alt: 'Visual check 1: fit check, rings around each lens centre' },
  { src: sharpness, alt: 'Visual check 2: sharpness text and distortion grid' },
  { src: alignment, alt: 'Visual check 3: vertical alignment of the two eyes' },
  { src: landscape2d, alt: 'Visual check 4: landscape, flat (2D)' },
  { src: landscape3d, alt: 'Visual check 5: landscape, stereo (3D)' },
  { src: photoFitzRoy, alt: 'Fitz Roy above a glacial lake' },
  { src: photoCuernos, alt: 'Cuernos del Paine at sunrise' },
  { src: photoGlacier, alt: 'Perito Moreno Glacier' },
  { src: photoGuanaco, alt: 'A guanaco on a hillside' },
  { src: photoPuma, alt: 'A puma in the grass' },
];
