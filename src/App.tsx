import { useEffect, useState } from 'react';
import { loadItems, type Item } from './content';
import { DEFAULT_MEASUREMENTS } from './measurements';
import Setup from './Setup';
import Stereo from './Stereo';

/** The setup page shows the test chart. */
const NO_ITEMS: Item[] = [];

/** How long to press anywhere on the screen to open the setup page, in milliseconds. */
const PRESS_FOR_SETUP_MS = 2000;

function App() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [setup, setSetup] = useState(false);

  // After a change on the setup page. If reading fails, the list stays as it was.
  const reload = () => loadItems().then(setItems, readFailed);

  useEffect(() => {
    loadItems()
      .catch((error) => {
        readFailed(error);
        return [];
      })
      .then((loaded) => {
        setItems(loaded);
        // Nothing to show yet: start on the setup page.
        if (!loaded.length) setSetup(true);
      });
  }, []);

  useEffect(() => {
    let timer = 0;
    const press = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setSetup(true), PRESS_FOR_SETUP_MS);
    };
    const release = () => clearTimeout(timer);
    // Keeps a finger resting on the screen for the app, so that iPadOS doesn't take it over for its own long-press
    // handling and cancel it. Not on the setup page, whose buttons need their taps.
    const keep = (event: TouchEvent) => {
      if (!(event.target instanceof Element && event.target.closest('.setup'))) event.preventDefault();
    };
    addEventListener('pointerdown', press);
    addEventListener('pointerup', release);
    // A touch the iPad cancels, like a swipe from the edge or a hand holding the iPad, isn't a press.
    addEventListener('pointercancel', release);
    addEventListener('touchstart', keep, { passive: false });
    return () => {
      clearTimeout(timer);
      removeEventListener('pointerdown', press);
      removeEventListener('pointerup', release);
      removeEventListener('pointercancel', release);
      removeEventListener('touchstart', keep);
    };
  }, []);

  // Black for the moment it takes to read the content.
  if (!items) return null;

  return (
    <>
      <Stereo measurements={DEFAULT_MEASUREMENTS} items={setup ? NO_ITEMS : items} />
      {setup && <Setup items={items} onChange={reload} onClose={() => setSetup(false)} />}
    </>
  );
}

function readFailed(error: unknown) {
  alert(`Couldn't read the content (${error}). Close the app and open it again.`);
}

export default App;
