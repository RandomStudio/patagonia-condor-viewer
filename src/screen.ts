/**
 * The iPad the app is set up for.
 *
 * All content is drawn for the iPad Pro 11-inch (M5). On another iPad it is shown at the same size in millimetres,
 * centred, so it still lines up with the viewer's lenses; whatever doesn't fit on a smaller screen is cut off.
 */
const SCREENS = {
  pro11: { name: 'iPad Pro 11-inch (M5)', pixelsPerInch: 264 },
  mini5: { name: 'iPad mini (5th generation)', pixelsPerInch: 326 },
};

/** For now the iPad mini, for testing. For the installation, change this to SCREENS.pro11. */
export const SCREEN = SCREENS.mini5;

/** How many times bigger than on the Pro to draw the content, so it keeps its size in millimetres. */
export const SCALE = SCREEN.pixelsPerInch / SCREENS.pro11.pixelsPerInch;
