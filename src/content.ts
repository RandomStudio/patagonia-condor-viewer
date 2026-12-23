/**
 * The content: the pictures and videos added on the setup page.
 *
 * They are kept in the app's own storage on the iPad (IndexedDB), so they work without internet and never leave
 * the iPad. Adding a file with the same name as one already there replaces it.
 */

export interface Item {
  /** The file name. The items are shown in the order of their names. */
  name: string;
  file: File;
}

/**
 * Files with "3d" as a word in their name, like "4 Cliff 3d.mp4", hold a picture for each eye, side by side: the
 * left eye's on the left. As a word, so that "13Dunes.mp4" or a code like "3D7F2A1C" in a name doesn't count.
 */
export function is3d(name: string) {
  return /(^|[^a-z0-9])3d([^a-z0-9]|$)/i.test(name);
}

export async function loadItems() {
  const items = await run<Item[]>('readonly', (store) => store.getAll());
  // "2 …" before "10 …".
  return items.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}

export function addItem(file: File) {
  return run('readwrite', (store) => store.put({ name: file.name, file } satisfies Item));
}

export function deleteItem(name: string) {
  return run('readwrite', (store) => store.delete(name));
}

/** Runs one request on the stored content. It opens the storage for this request only, and closes it again. */
function run<T>(mode: IDBTransactionMode, request: (store: IDBObjectStore) => IDBRequest): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('patagonia-viewer', 1);
    // Gives up if the storage doesn't open, instead of waiting for ever (and showing a black screen).
    const timeout = setTimeout(() => reject(new Error('The storage did not open')), 10_000);
    open.onupgradeneeded = () => open.result.createObjectStore('content', { keyPath: 'name' });
    open.onerror = () => {
      clearTimeout(timeout);
      reject(open.error);
    };
    open.onsuccess = () => {
      clearTimeout(timeout);
      const database = open.result;
      try {
        const transaction = database.transaction('content', mode);
        const result = request(transaction.objectStore('content'));
        // Done only once the transaction is complete, so that added content has been saved.
        transaction.oncomplete = () => {
          database.close();
          resolve(result.result);
        };
        transaction.onabort = () => {
          database.close();
          reject(transaction.error);
        };
      } catch (error) {
        database.close();
        reject(error);
      }
    };
  });
}
