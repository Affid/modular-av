import { ImageLoadError } from "../errors.ts";
import { imageLabel } from "../gallery/model.ts";

/** An own image as its player knows it. */
export interface StoredImage {
  readonly id: string;
  readonly name: string;
  readonly blob: Blob;
}

export interface Library {
  /** In the order they were added. */
  list(): Promise<readonly StoredImage[]>;
  add(image: StoredImage): Promise<void>;
  remove(id: string): Promise<void>;
}

const DATABASE = "modular-av-cam-background";
const STORE = "own-images";
/** Far above any photo; more could take the page down while decoding. */
const MAX_FILE_BYTES = 50 * 1024 * 1024;
const MAX_PIXELS = 100_000_000;
/** No camera is sent larger: a photo from a phone is kept at this size. */
const LONGEST_SIDE = 1920;
const QUALITY = 0.9;

const settled = <T>(request: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => {
      resolve(request.result);
    };
    request.onerror = () => {
      reject(request.error ?? new Error("The browser's storage failed"));
    };
  });

/** Saved once the transaction is, not when its request succeeds. */
const committed = (transaction: IDBTransaction): Promise<void> =>
  new Promise((resolve, reject) => {
    transaction.oncomplete = () => {
      resolve();
    };
    transaction.onabort = () => {
      reject(transaction.error ?? new Error("The browser's storage is full"));
    };
  });

function open(): Promise<IDBDatabase> {
  const request = indexedDB.open(DATABASE, 1);
  request.onupgradeneeded = () => {
    // The key grows by itself: images come back in the order added.
    request.result
      .createObjectStore(STORE, { autoIncrement: true })
      .createIndex("id", "id", { unique: true });
  };
  return settled(request);
}

async function using<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => Promise<T>,
): Promise<T> {
  const database = await open();
  try {
    const transaction = database.transaction(STORE, mode);
    const done = committed(transaction);
    const [result] = await Promise.all([
      run(transaction.objectStore(STORE)),
      done,
    ]);
    return result;
  } finally {
    database.close();
  }
}

/** With whose it is: people may share a computer and its browser. */
interface OwnedImage extends StoredImage {
  readonly owner: string;
}

/** The images `owner` added, in this browser's IndexedDB. */
export const openLibrary = (owner: string): Library => ({
  async list() {
    const all = await using("readonly", (store) =>
      settled(store.getAll() as IDBRequest<OwnedImage[]>),
    );
    return all.filter((image) => image.owner === owner);
  },
  async add(image) {
    await using("readwrite", (store) =>
      settled(store.add({ ...image, owner } satisfies OwnedImage)),
    );
  },
  async remove(id) {
    await using("readwrite", async (store) => {
      const key = await settled(store.index("id").getKey(id));
      if (key !== undefined) await settled(store.delete(key));
    });
  },
});

/** The file as an image of a camera's size at most; rejects for others. */
export async function prepareImage(
  file: File,
): Promise<Pick<StoredImage, "name" | "blob">> {
  const url = URL.createObjectURL(file);
  try {
    if (file.size > MAX_FILE_BYTES) throw new Error("The file is too large");
    // An element decodes SVG too, which createImageBitmap doesn't.
    const image = new Image();
    image.src = url;
    await image.decode();
    const { naturalWidth: width, naturalHeight: height } = image;
    if (width * height > MAX_PIXELS) throw new Error("The image is too large");
    const scale = Math.min(1, LONGEST_SIDE / Math.max(width, height));
    const canvas = new OffscreenCanvas(
      Math.max(1, Math.round(width * scale)),
      Math.max(1, Math.round(height * scale)),
    );
    const context = canvas.getContext("2d");
    if (!context) throw new Error("no canvas to draw on");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await canvas.convertToBlob({
      type: "image/webp",
      quality: QUALITY,
    });
    return { name: imageLabel(file.name), blob };
  } catch (error: unknown) {
    throw new ImageLoadError(
      `"${file.name}" isn't an image this browser reads, or is too large`,
      {
        cause: error,
      },
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
