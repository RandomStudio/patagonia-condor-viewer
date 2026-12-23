import { useEffect, useRef } from 'react';
import { is3d, type Item } from './content';
import { PICTURE_HEIGHT_PER_WIDTH, PICTURE_SHIFT, PIXELS_PER_MM, type Measurements } from './measurements';

/**
 * How the picture changes to the next item, after Codrops' FullscreenScroll: the next item is uncovered from the
 * bottom (from the top when going back) while the item shown stretches away, and the next one settles from twice
 * its height. Both eyes change together.
 */
const TRANSITION_MS = 1600;
/** The reference's easing for the uncovering and the stretching away: GSAP's power3.inOut, a 4th power curve. */
const power3 = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (2 - 2 * t) ** 4 / 2);
/** The reference's easing for the settling: GSAP's power2.inOut, a 3rd power curve. */
const power2 = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

interface StereoProps {
  measurements: Measurements;
  /** What to show, in order. With nothing to show: the test chart. */
  items: Item[];
}

/** A loaded item. It stays off the page; the canvas draws it for each eye. */
interface Media {
  source: HTMLImageElement | HTMLVideoElement;
  is3d: boolean;
}

/**
 * The whole screen: one picture per eye, centred on its lens and cut off at the middle wall.
 * The wheel (the right and left arrow keys) changes the item, and goes round from the last to the first.
 */
function Stereo({ measurements, items }: StereoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const context = canvas.getContext('2d')!;
    const count = items.length;
    // Only the item shown and the ones before and after it are loaded: all of them would not fit in memory.
    const media = new Map<number, Media>();
    let current = 0;
    let transition: { from: number; direction: 1 | -1; start: number } | null = null;
    let frame = 0;
    let stopped = false;

    const redraw = () => {
      // stopped: a picture that finishes loading after the items have changed must not draw over the new ones.
      if (!stopped) frame ||= requestAnimationFrame(draw);
    };

    /** Loads the item shown and its neighbours, lets go of the others, and plays only the videos on screen. */
    function update() {
      const wanted = new Set(count ? [current, (current + 1) % count, (current + count - 1) % count] : []);
      for (const [index, loaded] of media) {
        if (!wanted.has(index)) {
          close(loaded);
          media.delete(index);
        }
      }
      for (const index of wanted) {
        if (!media.has(index)) media.set(index, open(items[index], redraw));
      }
      for (const [index, { source }] of media) {
        if (!(source instanceof HTMLVideoElement)) continue;
        if (index === current || index === transition?.from) {
          // Fails if the iPad doesn't let videos play by themselves, as in Low Power Mode.
          source.play().catch(() => {});
        } else {
          // Ready to start from the beginning next time.
          source.pause();
          if (source.currentTime) source.currentTime = 0;
        }
      }
    }

    function step(direction: 1 | -1) {
      // As in the reference, the wheel does nothing while the picture is changing. With one item, it comes in again.
      if (transition || !count) return;
      transition = { from: current, direction, start: performance.now() };
      current = (current + direction + count) % count;
      update();
      redraw();
    }

    function draw(now: number) {
      frame = 0;
      const progress = transition ? Math.min(1, Math.max(0, (now - transition.start) / TRANSITION_MS)) : 1;
      if (transition && progress === 1) {
        transition = null;
        update();
      }
      // A video starting over has no picture for a moment: keep the last frame then, rather than flash black. (Only
      // the drawing waits: a transition still ends on time, so the wheel keeps working.)
      if ([current, transition?.from].some((index) => index !== undefined && restarting(media.get(index)))) {
        redraw();
        return;
      }

      context.setTransform(1, 0, 0, 1, 0, 0);
      context.fillStyle = '#000';
      context.fillRect(0, 0, canvas.width, canvas.height);
      // From here on everything is in millimetres, with (0, 0) halfway between the lens centres and y pointing down.
      context.setTransform(
        PIXELS_PER_MM,
        0,
        0,
        PIXELS_PER_MM,
        canvas.width / 2,
        canvas.height / 2 + measurements.lensHeight * PIXELS_PER_MM,
      );
      const width = measurements.pictureWidth;
      const height = width * PICTURE_HEIGHT_PER_WIDTH;
      const top = -height / 2;

      for (const side of [-1, 1] as const) {
        // side is -1 for the left eye and 1 for the right eye.
        const centre = side * (measurements.lensSpacing / 2 - PICTURE_SHIFT);
        const left = centre - width / 2;
        const picture = { side, left, width, height };
        // Draw only inside the picture, cut off at the middle wall (x = 0).
        const clipLeft = side < 0 ? left : Math.max(0, left);
        const clipRight = side < 0 ? Math.min(0, left + width) : left + width;
        context.save();
        clip(context, clipLeft, top, clipRight - clipLeft, height);

        if (!count) {
          drawTestChart(context, centre, side);
        } else if (!transition) {
          drawItem(context, media.get(current), picture, top, 1);
        } else {
          const uncovered = power3(progress) * height;
          const settle = power2(progress);
          const next = transition.direction > 0;
          // The item shown slides away, stretching to twice its height by the end. Going forward it slides up with
          // its bottom edge in place; going back, down with its top edge in place.
          drawItem(context, media.get(transition.from), picture, next ? top - uncovered : top, 1 + uncovered / height);
          // The next item is uncovered from the bottom (going back: the top), and settles from twice its height.
          clip(context, clipLeft, next ? top + height - uncovered : top, clipRight - clipLeft, uncovered);
          context.fillStyle = '#000';
          context.fillRect(left, top, width, height);
          drawItem(context, media.get(current), picture, next ? top : top - (1 - settle) * height, 2 - settle);
        }
        context.restore();
      }

      // Keep drawing while the picture changes or a video plays.
      if (transition || media.get(current)?.source instanceof HTMLVideoElement) redraw();
    }

    const resize = () => {
      // One canvas pixel per screen pixel, for full sharpness.
      canvas.width = Math.round(innerWidth * devicePixelRatio);
      canvas.height = Math.round(innerHeight * devicePixelRatio);
      redraw();
    };
    const turn = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') step(1);
      if (event.key === 'ArrowLeft') step(-1);
    };
    // iPadOS pauses videos while the app is in the background.
    const resume = () => {
      if (document.visibilityState === 'visible') update();
    };

    resize();
    update();
    addEventListener('resize', resize);
    addEventListener('keydown', turn);
    document.addEventListener('visibilitychange', resume);
    return () => {
      stopped = true;
      removeEventListener('resize', resize);
      removeEventListener('keydown', turn);
      document.removeEventListener('visibilitychange', resume);
      cancelAnimationFrame(frame);
      for (const loaded of media.values()) close(loaded);
    };
  }, [items, measurements]);

  return <canvas ref={canvasRef} className="screen" />;
}

function open(item: Item, onLoad: () => void): Media {
  const url = URL.createObjectURL(item.file);
  let source;
  if (item.file.type.startsWith('video/')) {
    source = document.createElement('video');
    // Muted and inline, so that iPadOS lets it play by itself.
    source.muted = true;
    source.playsInline = true;
    source.loop = true;
    source.preload = 'auto';
    source.src = url;
  } else {
    source = new Image();
    // A loaded picture keeps its data, so its address can go then (and not before, or the loading fails).
    source.onload = source.onerror = () => URL.revokeObjectURL(url);
    source.src = url;
    // Decoded in advance, so that the first frame of the transition doesn't stall. Redrawn even if that fails:
    // drawItem skips a picture that can't be drawn.
    source.decode().then(onLoad, onLoad);
  }
  return { source, is3d: is3d(item.name) };
}

function close({ source }: Media) {
  // A picture needs nothing: it lets go of its address itself once loaded.
  if (source instanceof HTMLVideoElement) {
    const url = source.src;
    source.pause();
    // Frees the video decoder now, not whenever the browser gets round to it.
    source.removeAttribute('src');
    source.load();
    URL.revokeObjectURL(url);
  }
}

function clip(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) {
  context.beginPath();
  context.rect(x, y, width, height);
  context.clip();
}

/**
 * Draws an item over the eye's whole picture, cropped to the picture's shape around its middle.
 * It is drawn from y down, stretched to `stretch` times the picture's height.
 */
/** Whether a video that has been playing has no picture for the moment, as when it starts over. */
function restarting(item: Media | undefined) {
  const source = item?.source;
  return (
    source instanceof HTMLVideoElement &&
    source.played.length > 0 &&
    (source.seeking || source.readyState < HTMLMediaElement.HAVE_CURRENT_DATA)
  );
}

function drawItem(
  context: CanvasRenderingContext2D,
  item: Media | undefined,
  picture: { side: number; left: number; width: number; height: number },
  y: number,
  stretch: number,
) {
  if (!item) return;
  const { source } = item;
  const video = source instanceof HTMLVideoElement;
  if (video && source.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
  let sourceWidth = video ? source.videoWidth : source.naturalWidth;
  const sourceHeight = video ? source.videoHeight : source.naturalHeight;
  // Nothing to draw yet, or a file that can't be read.
  if (!sourceWidth || !sourceHeight) return;

  let sourceLeft = 0;
  if (item.is3d) {
    sourceWidth /= 2;
    if (picture.side > 0) sourceLeft = sourceWidth;
  }
  const scale = Math.min(sourceWidth / picture.width, sourceHeight / picture.height);
  const cropWidth = picture.width * scale;
  const cropHeight = picture.height * scale;
  context.drawImage(
    source,
    sourceLeft + (sourceWidth - cropWidth) / 2,
    (sourceHeight - cropHeight) / 2,
    cropWidth,
    cropHeight,
    picture.left,
    y,
    picture.width,
    picture.height * stretch,
  );
}

/**
 * Through the viewer: the rings sit centred in each lens, the two crosses merge into one,
 * and each eye sees only its own letter.
 */
function drawTestChart(context: CanvasRenderingContext2D, centre: number, side: number) {
  context.fillStyle = '#222';
  context.fillRect(centre - 100, -100, 200, 200);

  context.strokeStyle = '#fff';
  context.lineWidth = 0.3;
  for (let radius = 10; radius <= 60; radius += 10) {
    context.beginPath();
    context.arc(centre, 0, radius, 0, 2 * Math.PI);
    context.stroke();
  }
  context.beginPath();
  context.moveTo(centre - 4, 0);
  context.lineTo(centre + 4, 0);
  context.moveTo(centre, -4);
  context.lineTo(centre, 4);
  context.stroke();

  // Between the 20 and 30 mm rings.
  context.fillStyle = '#fff';
  context.font = '8px system-ui, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(side < 0 ? 'L' : 'R', centre + side * 17.7, -17.7);
}

export default Stereo;
