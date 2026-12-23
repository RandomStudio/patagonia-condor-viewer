import { useState } from 'react';
import { addItem, deleteItem, is3d, type Item } from './content';

interface SetupProps {
  items: Item[];
  /** After content was added or deleted. */
  onChange: () => void;
  onClose: () => void;
}

/** The setup page, over the test chart: the content, in the order it is shown. */
function Setup({ items, onChange, onClose }: SetupProps) {
  const [busy, setBusy] = useState(false);

  async function change(task: () => Promise<unknown>) {
    setBusy(true);
    try {
      await task();
    } catch (error) {
      // For example when the iPad is full.
      alert(`That didn't work: ${error}`);
    }
    setBusy(false);
    onChange();
  }

  const add = (files: File[]) =>
    change(async () => {
      for (const file of files) await addItem(file);
      // Asks the iPad not to clear the content when it runs low on space. (Not available over plain http.)
      await navigator.storage?.persist();
    });

  const remove = (name: string) => {
    if (confirm(`Delete ${name}?`)) change(() => deleteItem(name));
  };

  return (
    <div className="setup">
      <h1>Content</h1>
      <p>
        Shown in the order of the file names. A file with “3d” as a word in its name holds the left and right picture
        side by side.
      </p>
      <ul>
        {items.map((item) => (
          <li key={item.name}>
            <span>
              {item.name}
              {is3d(item.name) && <b> 3D</b>}
            </span>
            <button disabled={busy} onClick={() => remove(item.name)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      {!items.length && <p>No content yet.</p>}
      <div className="buttons">
        <label className={busy ? 'button disabled' : 'button'}>
          {busy ? 'Saving…' : 'Add content'}
          <input
            type="file"
            accept="image/*,video/*"
            multiple
            disabled={busy}
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              // So that choosing the same file again counts as a change.
              event.target.value = '';
              if (files.length) add(files);
            }}
          />
        </label>
        <button disabled={busy} onClick={onClose}>
          Done
        </button>
      </div>
    </div>
  );
}

export default Setup;
