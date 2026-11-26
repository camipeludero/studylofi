/** User images kept in IndexedDB (localStorage is too small for image files). */
export type StoredImage = { id: string; name: string; blob: Blob; added: number };

const DB = "studylofi";
const STORE = "images";
export const MAX_BYTES = 10 * 1024 * 1024;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const req = fn(db.transaction(STORE, mode).objectStore(STORE));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

export async function listImages(): Promise<StoredImage[]> {
  const all = await run<StoredImage[]>("readonly", (s) => s.getAll());
  return all.sort((a, b) => a.added - b.added);
}

/** Validates and stores an image file. Throws a readable Error when rejected. */
export async function addImage(file: File): Promise<StoredImage> {
  if (!file.type.startsWith("image/")) throw new Error("That file isn't an image");
  if (file.size > MAX_BYTES) throw new Error("Images must be under 10 MB");
  const image: StoredImage = { id: crypto.randomUUID(), name: file.name, blob: file, added: Date.now() };
  await run("readwrite", (s) => s.put(image));
  return image;
}

export const removeImage = (id: string) => run("readwrite", (s) => s.delete(id)).then(() => undefined);
