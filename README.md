# Hidden Treasures of Wild Patagonia — Interactive Viewer

The app for the binocular viewer: an iPad inside the F100 box, and a wheel that visitors turn to step through pictures and videos. Once installed, it works without internet.

## The viewer

- **Lenses:** F100, Ø50 mm K9 glass (lens B), about 85 mm from the screen.
- **Lens spacing:** 68 mm between the lens centres, which sit 7.5 mm below the middle of the screen.
- **Box:** "Test lens B F100, 68 mm apart" (16 December 2026). Opening per eye: 86.4 × 95.4 mm.
- **Picture per eye:** 112 × 98 mm, cut off at the middle wall. It covers the opening with 1 mm to spare, and sits 1.45 mm in from its lens (towards the nose), so that a flat picture appears 2 m away.
- **iPad:** iPad mini 8.3-inch (6th generation or A17 Pro). The openings need 175 mm of screen width, more than the 7.9-inch iPad mini has. Sizes are true in millimetres on any iPad.

These values are in `src/measurements.ts`.

## Put the app on the iPad

1. Connect the iPad to the internet and open the app's address in **Safari**.
2. Tap **Share** (on some iPads under **•••**), then **Add to Home Screen**, then **Add**. If there's an **Open as Web App** switch, leave it on.
3. Open the app from the Home Screen once while still online, so it saves itself.
4. Check that it works offline: turn on **Airplane Mode**, close the app (swipe it away) and open it again.

Always open it from the Home Screen icon. In Safari the pictures don't line up with the lenses.

**iPad settings:**

- Landscape, front camera at the top, rotation lock on (Control Centre).
- **Settings → Display & Brightness → Auto-Lock → Never.**
- **Display Zoom** (Settings → Display & Brightness), if there is one: **Default**. Anything else changes the size of everything on screen.
- **Low Power Mode** off (Settings → Battery), or videos don't start by themselves.
- Keep the iPad charging. Optional: **Guided Access** (Settings → Accessibility) keeps visitors in the app.

## Content

Press and hold anywhere on the screen for **2 seconds** to open the setup page. (With no content yet, the app starts there.)

- **Add content** adds pictures (JPEG, PNG) and videos (MP4 or MOV, H.264) from Files or Photos. A file with the same name as one already there replaces it. **Delete** removes one; **Done** goes back to the content.
- Add the content in the app opened from the Home Screen: Safari keeps separate storage. Removing the app from the Home Screen deletes its content.
- The order follows the file names, so start them with a number: `1 Condors.mp4`, `2 Nest.jpg`, … (`10` comes after `9`).
- **3D:** put **3d** as a word in the name, like `4 Cliff 3d.mp4`. The file holds the left and right eye's pictures side by side at **full width** each (for 1080p: 3840 × 1080), left eye on the left. Half-width side by side looks squeezed. The setup page marks 3D files **3D**.
- Each eye's picture is 112 × 98 mm. Content of another shape is cropped to fit, keeping its middle: 16:9 footage loses some of its sides.
- Videos play without sound, on a loop.

## The wheel

A rotary encoder on a Seeed Studio XIAO ESP32-S3, which the iPad sees as a USB keyboard: one click clockwise is one Right Arrow, anticlockwise one Left Arrow. It plugs into the iPad's USB-C port through a hub with charging pass-through. Wiring and upload: [firmware/README.md](firmware/README.md).

## Trying it on a MacBook

Open the app's address in Chrome or Safari. On a MacBook Pro 14" or 16" at the standard display setting, with the browser at 100% zoom, everything is the same size as on the iPad, so the box can be held against the screen. Other screens aren't true to size: a browser can't tell how big its screen is. The arrow keys work as the wheel, and holding the mouse button for 2 seconds opens the setup page. Content added there stays in that browser.

## How the app behaves

- Each eye sees its own picture, centred on its lens and cut off at the middle wall.
- Turning the wheel changes the item with the transition of [Codrops' FullscreenScroll](https://tympanus.net/Development/FullscreenScroll/) (1.6 s); turns during a transition are ignored. After the last item comes the first; with a single item, it comes in again.
- Only the item on screen plays. Videos loop without a flash.
- The content stays on the iPad and never goes online.
- Behind the setup page is a test chart. Through the viewer the rings sit centred in each lens, the two crosses merge into one, and each eye sees only its own letter (L or R).
- If the iPad can't read the content, the app asks for it to be closed and opened again, then opens the setup page.
