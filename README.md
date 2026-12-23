# Hidden Treasures of Wild Patagonia — Interactive Viewer

The app for the binocular viewer in the installation. It runs on an iPad Pro 11-inch (M5) inside a 3D-printed viewer. Visitors turn a wheel to step through the images. Once installed, the app works without internet.

| Folder        | What it is                                                     |
| ------------- | -------------------------------------------------------------- |
| (this folder) | The app                                                        |
| `firmware/`   | The code for the wheel ([README](firmware/README.md))          |
| `housing/`    | The 3D-printable viewer and case ([README](housing/README.md)) |

For now the app shows ten try-out images (five test images to check the viewer, and five photos of Patagonia), a test video of condors (flat and converted to 3D) and the ring test for the face test. The real content will replace them.

**For now the app is set up for testing on an iPad mini (5th generation).** Everything is shown at the same size in millimetres as on the iPad Pro, so it still lines up with the lenses, and the edges of each image are cut off (including image 1's white frame). One line in `src/screen.ts` switches back to the iPad Pro.

## Put the app on an iPad

1. Connect the iPad to Wi-Fi and open the app's address in Safari.
2. Tap **Share** (on some iPads it's under **•••**), then **Add to Home Screen**, then **Add**. If there's an **Open as Web App** switch, leave it on.
3. Open the app from the Home Screen and wait about 30 seconds while it saves everything.
4. Check that it works without internet: turn on **Airplane Mode**, close the app (swipe it away), open it again and step through everything, including the videos.

Always open the app from its Home Screen icon, not in Safari. In Safari the images don't line up with the viewer's lenses.

**For the installation:**

- Landscape, with the front camera at the top and rotation lock on (Control Centre).
- **Settings → Display & Brightness → Auto-Lock → Never**, so the screen stays on.
- Optional: **Guided Access** (Settings → Accessibility) keeps visitors inside the app.

**Controls:** turn the wheel, plugged into the iPad's USB-C port through a hub with charging pass-through. A keyboard's Right and Left Arrow keys do the same. The Previous / Next buttons on screen are temporary, for testing.

**Other devices:** an iPhone works the same way. On Android or a computer, open the address in Chrome, which offers to install the app.

## The try-out images

| Image          | What to check                                                                                                                                                                                                                                                      |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1. Fit check   | Without the viewer: a white frame runs along all four edges. With the viewer: the rings are centred in each lens, and each eye sees only its own word.                                                                                                             |
| 2. Sharpness   | The text is sharp. The grid may bend a little near the edge; that's normal.                                                                                                                                                                                        |
| 3. Alignment   | The two eyes' pictures are at the same height.                                                                                                                                                                                                                     |
| 4–5. Landscape | The same drawing flat (4) and in 3D (5). Image 5 should look deeper.                                                                                                                                                                                               |
| 6–10. Photos   | Real photos, to judge how actual content looks. They are from Wikimedia Commons; authors and licences are on each image and in `public/media/tryout/CREDITS.txt`.                                                                                                  |
| 11–12. Condors | The same test footage flat (11) and converted to 3D (12), playing muted on a loop. Each eye sees about 70% of the picture's width, with thin black edges at the top and bottom. In 12 the birds should stand in front of the cliff, with the mountains far behind. |
| 13. Ring test  | For the face test (see `housing/README.md`): with one eye, the largest ring you can see whole tells how far your eye is from the lens. The red outline shows where the stand goes.                                                                                 |
