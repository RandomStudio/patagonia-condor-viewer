/**
 * The viewer's measurements, in millimetres on the iPad screen, from the F100 box: lens B (Ø50 mm glass, F100)
 * about 85 mm from the screen, in the box "Test lens B F100, 68 mm apart" of 16 December 2026. Its opening for each eye
 * is 86.4 × 95.4 mm, reaching 53.55 mm out from the lens centre, 47.75 mm up and 47.65 mm down.
 */
export const DEFAULT_MEASUREMENTS = {
  /** From one lens centre to the other. */
  lensSpacing: 68,
  /** From the middle of the screen down to the lens centres. */
  lensHeight: 7.5,
  /** Width of each eye's picture, before it is cut off at the middle wall. */
  pictureWidth: 112,
};

export type Measurements = typeof DEFAULT_MEASUREMENTS;

/** Height of each eye's picture, as a share of its width. At 112 × 98 mm it covers the opening with 1 mm to spare. */
export const PICTURE_HEIGHT_PER_WIDTH = 98 / 112;

/** How far each eye's picture sits towards the nose, so that a flat picture appears 2 m away: 34 × 85 / 2000 mm. */
export const PICTURE_SHIFT = 1.45;

/** Whether this is an iPad. (Its Safari says it is a Mac, but only the iPad has a touch screen.) */
const IPAD = /iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 0;

/**
 * Screen pixels per millimetre. iPad minis have 326 pixels per inch and all other iPads 264; the minis are the only
 * iPads whose screen is less than 1180 points wide.
 *
 * A computer's browser can't tell how big its screen is. It is taken to be a MacBook Pro's (14" or 16") at the standard
 * display setting: 127 points per inch. There, at 100% zoom, the sizes are true; on other screens they are not.
 */
export const PIXELS_PER_MM =
  (IPAD ? (Math.max(screen.width, screen.height) < 1180 ? 326 : 264) : 127 * devicePixelRatio) / 25.4;
