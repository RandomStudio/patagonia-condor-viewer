import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { content } from './content';
import { SCALE } from './screen';
import Viewer from './Viewer';

/** Keeps an index inside 0..length-1, wrapping around in both directions. */
function wrap(index: number, length: number) {
  return ((index % length) + length) % length;
}

function App() {
  // Position of the item on screen. This single number is the whole navigation state.
  const [index, setIndex] = useState(0);

  // Move forward (positive step) or backward (negative step).
  // The updater form uses the latest index, so quick repeated presses are never lost.
  // useCallback keeps the same function between renders, so the key listener below
  // is attached once instead of after every move.
  const go = useCallback((step: number) => {
    setIndex((current) => wrap(current + step, content.length));
  }, []);

  // The rotary wheel is a USB keyboard to the iPad (see firmware/):
  // each click clockwise types Right Arrow, each click anticlockwise Left Arrow.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        go(1);
      } else if (event.key === 'ArrowLeft') {
        go(-1);
      } else {
        return;
      }
      // Stop Safari from also using the key, for example to scroll the page.
      event.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [go]);

  return (
    <main className="app" style={{ '--scale': SCALE } as CSSProperties}>
      <Viewer item={content[index]} />

      {/* Temporary controls for testing with mouse or touch. */}
      <nav className="controls">
        <button type="button" onClick={() => go(-1)}>
          Previous
        </button>
        <span>
          {index + 1} / {content.length}
        </span>
        <button type="button" onClick={() => go(1)}>
          Next
        </button>
      </nav>
    </main>
  );
}

export default App;
