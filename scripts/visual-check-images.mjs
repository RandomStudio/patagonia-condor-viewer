/**
 * Writes the visual-check images for the binocular viewer in ../ipad/viewer_3d (made for an iPad Pro 11-inch (M5)).
 *
 * Each image fills the whole screen (2420 × 1668, the iPad's own pixels in landscape) and already has the
 * left-eye and right-eye pictures drawn on the two lenses. The app shows each image full-screen, so these work
 * without any app code for the two eyes. (Stage 5 will draw the two eye views in the app instead.)
 * They are the content of the visual-check version of the app (npm run build:check).
 *
 * Run: node scripts/visual-check-images.mjs   (writes src/media/visual-check/*.svg)
 * The photos in scripts/visual-check-photos are already scaled and cropped; credits are in photos.json.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '..', 'src', 'media', 'visual-check');
const PHOTOS = join(HERE, 'visual-check-photos'); // photos already scaled and cropped, with credits in photos.json

// Screen: iPad Pro 11-inch (M5) in landscape, in device pixels (2 per CSS pixel).
const W = 2420;
const H = 1668;
const px = (mm) => (mm / 25.4) * 264; // 264 pixels per inch

// The viewer: see "Drawing the image in the app" in ../ipad/viewer_3d/README.md.
const LENS_SPACING = 63.5; // mm between the two lens centres, which sit at the screen's vertical middle
const OPENING_R = 51; // mm, radius of each eye's opening in the viewer's plate
const GUARD = 0.5; // mm kept black either side of the centre line (behind the divider)
const FILL_PAST_EDGE = 3; // mm drawn past each opening, so a slightly misplaced viewer never shows a gap

// Optics with the default focus (lens 40 mm above the screen), from stereo_report() in generate.py.
const FOCUS_DISTANCE = 0.84; // m: where the picture appears, and where the eyes focus
const MM_PER_RADIAN = 41.0; // mm on the screen per radian of view, near the lens axis
const EYE_TO_LENS_CENTRE = 21.5; // mm

/**
 * How far to move each eye's picture towards the centre (in pixels) so it appears `metres` away.
 * Centred on the lenses (0 px) it appears infinitely far away.
 */
function inwardShift(metres) {
  return Math.round(px((MM_PER_RADIAN * (LENS_SPACING / 2)) / (metres * 1000 + EYE_TO_LENS_CENTRE)));
}

const CX = W / 2;
const CY = H / 2;
const EYES = [
  { side: 'left', x: CX - px(LENS_SPACING / 2), toCentre: 1 },
  { side: 'right', x: CX + px(LENS_SPACING / 2), toCentre: -1 },
];

// ---------------------------------------------------------------- SVG helpers

const r2 = (v) => Math.round(v * 100) / 100;
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

function text(x, y, size, content, { fill = '#fff', anchor = 'middle', weight = 400 } = {}) {
  return (
    `<text x="${r2(x)}" y="${r2(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}" ` +
    `text-anchor="${anchor}">${esc(content)}</text>`
  );
}

/** Each eye's opening, cut off at the divider. */
function eyeClips() {
  const radius = px(OPENING_R + FILL_PAST_EDGE);
  const guard = px(GUARD);
  return EYES.map((eye) => {
    const [x0, x1] = eye.side === 'left' ? [0, CX - guard] : [CX + guard, W];
    return (
      `<clipPath id="${eye.side}-opening"><circle cx="${r2(eye.x)}" cy="${CY}" r="${r2(radius)}"/></clipPath>` +
      `<clipPath id="${eye.side}-half"><rect x="${r2(x0)}" y="0" width="${r2(x1 - x0)}" height="${H}"/></clipPath>`
    );
  }).join('');
}

/** One eye's picture. `content` is drawn around (0, 0) = that eye's lens centre. */
function view(eye, content) {
  return (
    `<g clip-path="url(#${eye.side}-half)"><g clip-path="url(#${eye.side}-opening)">` +
    `<g transform="translate(${r2(eye.x)} ${CY})">${content}</g></g></g>`
  );
}

/** Part of an eye's picture, moved towards the centre so it appears `metres` away. */
function at(eye, metres, content) {
  return `<g transform="translate(${eye.toCentre * inwardShift(metres)} 0)">${content}</g>`;
}

function svg(title, defs, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<title>${esc(title)}</title>
<style>text { font-family: -apple-system, system-ui, 'Helvetica Neue', Helvetica, Arial, sans-serif; }</style>
<defs>${eyeClips()}${defs}</defs>
<rect width="${W}" height="${H}" fill="#000"/>
${body}
</svg>
`;
}

// ---------------------------------------------------------------- 1. Fit check

function fitCheck() {
  const eyePicture = (eye) => {
    let s = '<rect x="-700" y="-700" width="1400" height="1400" fill="#0c2430"/>';
    for (const mm of [10, 20, 30, 40, 50]) {
      const r = px(mm);
      s += `<circle r="${r2(r)}" fill="none" stroke="#7fd4e4" stroke-width="2"/>`;
      s += text(8, -r + 28, 22, `${mm} mm`, { fill: '#7fd4e4', anchor: 'start' });
    }
    s += '<path d="M -40 0 H 40 M 0 -40 V 40" stroke="#fff" stroke-width="2"/>';
    const [word, colour] = eye.side === 'left' ? ['LEFT', '#ffcf5a'] : ['RIGHT', '#8fe388'];
    s += text(-eye.toCentre * 175, 22, 60, word, { fill: colour, weight: 700 });
    s += text(0, 140, 26, 'Close one eye, then the other:');
    s += text(0, 174, 26, 'each eye sees only its own word.');
    return s;
  };

  // Outside the openings: only visible without the viewer. All at the top, clear of the app's buttons.
  let screen = `<rect x="3" y="3" width="${W - 6}" height="${H - 6}" fill="none" stroke="#fff" stroke-width="6"/>`;
  screen += text(CX, 96, 36, 'Fit check: look at this without the viewer first', { weight: 700 });
  screen += text(
    CX,
    142,
    26,
    'The white frame should run along all four edges of the screen. If there are black bars instead,',
  );
  screen += text(CX, 176, 26, 'the picture is not shown pixel for pixel and the eye pictures will miss the lenses.');
  screen += text(
    CX,
    226,
    26,
    'Dashed circles: the viewer’s openings. Rings: 10 mm apart, centred on each lens. Black strip: behind the divider.',
    { fill: '#9aa4ad' },
  );

  const openings = EYES.map(
    (eye) =>
      `<g clip-path="url(#${eye.side}-half)"><circle cx="${r2(eye.x)}" cy="${CY}" r="${r2(px(OPENING_R))}" ` +
      'fill="none" stroke="#ff9f1c" stroke-width="4" stroke-dasharray="20 14"/></g>',
  ).join('');

  return svg(
    'Visual check 1: fit check',
    '',
    screen + EYES.map((eye) => view(eye, eyePicture(eye))).join('') + openings,
  );
}

// ---------------------------------------------------------------- 2. Sharpness and distortion

function sharpness() {
  const step = Math.round(px(5)); // 5 mm, rounded to whole pixels so the lines stay crisp
  let grid = '<rect x="-700" y="-700" width="1400" height="1400" fill="#f3efe6"/>';
  for (let k = -12; k <= 12; k++) {
    const v = k * step;
    const colour = k % 2 === 0 ? '#9d9482' : '#cfc8b8';
    grid += `<path d="M ${v} -700 V 700 M -700 ${v} H 700" stroke="${colour}" stroke-width="2"/>`;
  }

  const lines = [
    [56, 'Patagonia'],
    [40, 'Is this sharp?'],
    [30, 'Glaciers and granite'],
    [22, 'Condors ride the wind over the steppe'],
    [16, 'Turquoise lakes are coloured by glacial flour'],
    [12, 'If this smallest line is crisp, the focus is right'],
  ];
  let card = '<rect x="-240" y="-170" width="480" height="340" rx="16" fill="#fff" stroke="#9d9482" stroke-width="2"/>';
  let top = -lines.reduce((sum, [size]) => sum + size * 1.35, 0) / 2;
  for (const [size, words] of lines) {
    card += text(0, top + size * 1.05, size, words, { fill: '#1a1a1a' });
    top += size * 1.35;
  }
  const notes =
    text(0, -205, 22, '5 mm squares', { fill: '#3b3628', weight: 700 }) +
    text(0, 215, 20, 'Lines curving near the edge: normal lens distortion', { fill: '#3b3628' });

  const picture = grid + card + notes;
  return svg(
    'Visual check 2: sharpness and distortion',
    '',
    EYES.map((eye) => view(eye, at(eye, FOCUS_DISTANCE, picture))).join(''),
  );
}

// ---------------------------------------------------------------- 3. Vertical alignment

function alignment() {
  const offsets = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6]; // pixels
  const pitch = 40;
  const tickHalf = 8;
  const lineEnd = 300;

  // Left eye: a white line with gaps. Right eye: an orange tick in each gap, each one pixel lower than the last.
  const edges = [-lineEnd, ...offsets.flatMap((k) => [k * pitch - tickHalf, k * pitch + tickHalf]), lineEnd];
  let line = '';
  for (let i = 0; i < edges.length; i += 2) {
    line += `<rect x="${edges[i]}" y="-1" width="${edges[i + 1] - edges[i]}" height="2" fill="#fff"/>`;
  }
  let ticks = '';
  for (const k of offsets) {
    ticks += `<rect x="${k * pitch - tickHalf}" y="${k - 1}" width="${2 * tickHalf}" height="2" fill="#ffa53a"/>`;
    ticks += text(k * pitch, 44, 20, k > 0 ? `+${k}` : k < 0 ? `−${-k}` : '0', { fill: '#ffa53a' });
  }

  const instructions =
    text(0, -170, 32, 'Vertical alignment', { weight: 700 }) +
    text(0, -120, 24, 'With both eyes open, find the orange') +
    text(0, -90, 24, 'tick that continues the white line.') +
    text(0, 110, 22, 'Its number: pixels to move the right') +
    text(0, 140, 22, 'eye’s picture down (minus = up).') +
    text(0, 185, 22, '0 or ±1 is ideal, up to ±4 is fine.', { fill: '#9aa4ad' });

  const background = '<rect x="-700" y="-700" width="1400" height="1400" fill="#101418"/>';
  return svg(
    'Visual check 3: vertical alignment',
    '',
    EYES.map((eye) =>
      view(eye, at(eye, FOCUS_DISTANCE, background + instructions + (eye.side === 'left' ? line : ticks))),
    ).join(''),
  );
}

// ---------------------------------------------------------------- 4 and 5. Landscape, flat and stereo

const sceneDefs = `
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#0f2742"/><stop offset="0.45" stop-color="#3f6f96"/>
  <stop offset="0.82" stop-color="#e9b98a"/><stop offset="1" stop-color="#f6d7a8"/>
</linearGradient>
<radialGradient id="sun">
  <stop offset="0" stop-color="#fff1cf" stop-opacity="0.9"/><stop offset="1" stop-color="#fff1cf" stop-opacity="0"/>
</radialGradient>
<linearGradient id="peaks" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#b3bfd0"/><stop offset="1" stop-color="#6c819e"/>
</linearGradient>
<linearGradient id="lake" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#63c3cc"/><stop offset="1" stop-color="#1f6f7c"/>
</linearGradient>`;

/** Deterministic pseudo-random numbers, so every run draws the same grass. */
function random(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/** The landscape as layers, each with its distance from the viewer in metres. */
function sceneLayers() {
  const sky =
    '<rect x="-700" y="-700" width="1400" height="790" fill="url(#sky)"/>' +
    '<circle cx="150" cy="30" r="260" fill="url(#sun)"/>' +
    '<g fill="#fff" opacity="0.25"><ellipse cx="-230" cy="-200" rx="120" ry="12"/>' +
    '<ellipse cx="210" cy="-250" rx="150" ry="14"/><ellipse cx="-40" cy="-300" rx="90" ry="10"/></g>';

  const peaks =
    '<path fill="url(#peaks)" d="M -700 50 L -700 -30 -560 -60 -500 -40 -440 -95 -390 -70 -330 -130 -290 -110 ' +
    '-250 -170 -215 -150 -180 -215 -150 -190 -120 -250 -95 -232 -70 -300 -40 -278 -10 -330 25 -290 50 -305 ' +
    '80 -255 110 -268 140 -210 175 -225 210 -160 250 -175 300 -110 350 -125 410 -70 470 -85 540 -40 700 -55 700 50 Z"/>' +
    '<path fill="#e3ebf2" opacity="0.9" d="M -300 50 L -260 -10 -200 -40 -150 -62 -100 -40 -60 -72 -20 -52 ' +
    '30 -82 70 -46 120 -56 170 -22 240 -30 300 50 Z"/>';

  const hills =
    '<path fill="#2c4648" d="M -700 130 L -700 10 C -540 -20 -470 30 -380 0 C -300 -30 -230 40 -140 20 ' +
    'C -60 0 0 50 80 30 C 170 5 250 -25 340 10 C 420 40 520 -10 700 20 L 700 130 Z"/>';

  const lake =
    '<rect x="-700" y="95" width="1400" height="605" fill="url(#lake)"/>' +
    '<path stroke="#c6f1f3" stroke-width="2" opacity="0.6" d="M -200 112 h 90 M 40 118 h 140 M -60 135 h 60 ' +
    'M 150 142 h 80 M -260 152 h 50 M -20 160 h 110"/>';

  // Bank along the front, with tussocks of grass and a boulder.
  const bankTop = [
    [-700, 175],
    [-330, 205],
    [-60, 250],
    [240, 215],
    [700, 165],
  ];
  const topAt = (x) => {
    for (let i = 1; i < bankTop.length; i++) {
      const [x0, y0] = bankTop[i - 1];
      const [x1, y1] = bankTop[i];
      if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
    return bankTop.at(-1)[1];
  };
  const rand = random(7);
  let grass = '';
  for (let i = 0; i < 90; i++) {
    const x = -640 + rand() * 1280;
    const y = topAt(x) + 12 + rand() * 260;
    const h = 16 + rand() * 18;
    for (const dx of [-9, -4, 0, 4, 9]) grass += `M ${r2(x)} ${r2(y)} l ${r2(dx * 1.3)} ${r2(-h + Math.abs(dx))} `;
  }
  const foreground =
    '<path fill="#3f4c25" d="M -700 700 L -700 175 C -520 160 -430 200 -330 205 C -230 210 -150 240 -60 250 ' +
    'C 40 258 140 235 240 215 C 340 195 450 170 700 165 L 700 700 Z"/>' +
    `<path stroke="#a4a95c" stroke-width="2.5" stroke-linecap="round" fill="none" d="${grass.trim()}"/>` +
    '<path fill="#6b6660" d="M -275 330 C -282 288 -245 262 -205 265 C -165 268 -140 296 -143 330 Z"/>' +
    '<path fill="none" stroke="#8c867e" stroke-width="3" d="M -250 290 C -235 276 -215 272 -195 276"/>';

  const condor =
    '<g transform="translate(-130 -150)">' +
    '<path fill="#161616" d="M -90 -4 L -70 -8 -74 -2 -60 -6 -62 0 -40 -2 C -25 -2 -12 -6 -6 -6 L -2 -10 4 -10 8 -6 ' +
    'C 14 -6 27 -2 40 -2 L 62 0 60 -6 74 -2 70 -8 90 -4 C 70 6 40 8 12 6 L 6 14 -6 14 -12 6 C -40 8 -70 6 -90 -4 Z"/>' +
    '<path fill="none" stroke="#d9d9d9" stroke-width="3" opacity="0.8" ' +
    'd="M -55 3 C -35 6 -20 5 -10 4 M 10 4 C 20 5 35 6 55 3"/>' +
    '<circle cx="1" cy="-8" r="3.5" fill="#eee"/></g>';

  return [
    { metres: Infinity, svg: sky + peaks },
    { metres: 4, svg: hills },
    { metres: 2, svg: lake },
    { metres: 1, svg: foreground },
    { metres: 0.7, svg: condor },
  ];
}

function caption(words) {
  const width = words.length * 12.5 + 40;
  return (
    `<rect x="${r2(-width / 2)}" y="215" width="${r2(width)}" height="40" rx="20" fill="#000" opacity="0.5"/>` +
    text(0, 243, 24, words)
  );
}

function landscape(stereo) {
  const words = stereo ? '3D: each eye gets its own picture' : '2D: the same picture for both eyes';
  return svg(
    stereo ? 'Visual check 5: landscape, stereo (3D)' : 'Visual check 4: landscape, flat (2D)',
    sceneDefs,
    EYES.map((eye) =>
      view(
        eye,
        // Flat: everything at the focus distance. Stereo: each layer at its own distance.
        sceneLayers()
          .map((layer) => at(eye, stereo ? layer.metres : FOCUS_DISTANCE, layer.svg))
          .join('') + at(eye, FOCUS_DISTANCE, caption(words)),
      ),
    ).join(''),
  );
}

// ---------------------------------------------------------------- 6 to 10. Real photos (flat)

/**
 * A photo from scripts/visual-check-photos, already scaled so 1 photo pixel = 1 screen pixel. `left` and `top` say where
 * its corner sits relative to the eye centre. The same photo goes to both eyes, moved like any flat picture.
 */
function photo(p) {
  const data = readFileSync(join(PHOTOS, p.file)).toString('base64');
  const image =
    `<image id="photo" x="${p.left}" y="${p.top}" width="${p.width}" height="${p.height}" ` +
    `href="data:image/jpeg;base64,${data}"/>`;
  // Outside the openings, so only visible without the viewer.
  const credit = text(CX, 120, 28, `${p.title}. Photo: ${p.credit}, ${p.license}, via Wikimedia Commons`, {
    fill: '#9aa4ad',
  });
  return svg(
    `Visual check photo: ${p.title}`,
    image,
    credit + EYES.map((eye) => view(eye, at(eye, FOCUS_DISTANCE, '<use href="#photo"/>'))).join(''),
  );
}

// ---------------------------------------------------------------- write

const photos = JSON.parse(readFileSync(join(PHOTOS, 'photos.json'), 'utf8'));
const images = {
  '1-fit-check.svg': fitCheck(),
  '2-sharpness.svg': sharpness(),
  '3-alignment.svg': alignment(),
  '4-landscape-2d.svg': landscape(false),
  '5-landscape-3d.svg': landscape(true),
};
photos.forEach((p, i) => (images[`${i + 6}-photo-${p.file.replace('.jpg', '.svg')}`] = photo(p)));
mkdirSync(OUT, { recursive: true });
for (const [name, content] of Object.entries(images)) writeFileSync(join(OUT, name), content);
writeFileSync(
  join(OUT, 'CREDITS.txt'),
  'Photos in the visual-check images (cropped and scaled):\n\n' +
    photos.map((p) => `${p.title}: ${p.credit}, ${p.license}, ${p.source}\n`).join(''),
);
console.log(`wrote ${Object.keys(images).length} images to src/media/visual-check/`);
console.log(
  `lens centres: ${EYES.map((e) => `(${r2(e.x)}, ${CY})`).join(' and ')} px; ` +
    `flat pictures shifted ${inwardShift(FOCUS_DISTANCE)} px towards the centre`,
);
console.log(
  'stereo layers (px towards the centre): ' +
    sceneLayers()
      .map((l) => `${l.metres === Infinity ? 'far peaks' : `${l.metres} m`} ${inwardShift(l.metres)}`)
      .join(', '),
);
