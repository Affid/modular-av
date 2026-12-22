import type { Observable } from "@modular-av/api";
import type * as LibraryModule from "./library.ts";

/** Starts an own image's path, where others have an address. */
const OWN = "own:";

export const isOwnPath = (path: string): boolean => path.startsWith(OWN);

/** An image the player added from their computer. */
export interface OwnImage {
  /** What the image setting keeps: "own:<id>". */
  readonly path: string;
  readonly label: string;
  /** A blob address of this page. */
  readonly url: string;
}

export interface OwnState {
  /** False until the browser's storage has been read. */
  readonly loaded: boolean;
  readonly images: readonly OwnImage[];
}

export interface Added {
  /** The last one's path, null if none was added. */
  readonly last: string | null;
  readonly failures: readonly unknown[];
}

/** One after the other, going on after one that fails. */
async function addEach(
  files: readonly File[],
  addOne: (file: File) => Promise<string>,
): Promise<Added> {
  let added: Added = { last: null, failures: [] };
  for (const file of files)
    try {
      added = { ...added, last: await addOne(file) };
    } catch (error: unknown) {
      added = { ...added, failures: [...added.failures, error] };
    }
  return added;
}

/** What to tell the player of the files that weren't added. */
export function addingError(failures: readonly unknown[]): Error | null {
  if (failures.length === 0) return null;
  const reasons = failures.map((f) =>
    f instanceof Error ? f.message : String(f),
  );
  return new AggregateError(failures, reasons.join("; "));
}

export interface OwnImages extends Observable<OwnState> {
  /** Reads them once, the first time they are needed; never rejects. */
  load(): Promise<void>;
  /** Adds the files that are images, and says which ones failed. */
  add(files: readonly File[]): Promise<Added>;
  remove(path: string): Promise<void>;
  url(path: string): string | null;
}

export interface OwnImagesDeps {
  /** The storage's code, a lazy chunk. */
  readonly loadLibrary: () => Promise<
    Pick<typeof LibraryModule, "openLibrary" | "prepareImage">
  >;
  /** Whose images these are: the world and the user. */
  readonly owner: () => string;
  readonly newId: () => string;
  readonly onError: (error: unknown) => void;
  readonly urls?: Pick<typeof URL, "createObjectURL" | "revokeObjectURL">;
}

/**
 * The player's own images, kept in this browser (IndexedDB): never sent to
 * the server, and not on the player's other devices.
 */
export function createOwnImages(deps: OwnImagesDeps): OwnImages {
  const { newId, onError, urls = URL } = deps;
  const listeners = new Set<(state: OwnState) => void>();
  let state: OwnState = { loaded: false, images: [] };
  let loading: Promise<void> | null = null;
  const update = (next: OwnState): void => {
    state = next;
    for (const listener of [...listeners]) listener(state);
  };
  const shown = (stored: LibraryModule.StoredImage): OwnImage => ({
    path: `${OWN}${stored.id}`,
    label: stored.name,
    url: urls.createObjectURL(stored.blob),
  });
  const code = deps.loadLibrary;
  const read = async (): Promise<void> => {
    try {
      const { openLibrary } = await code();
      const stored = await openLibrary(deps.owner()).list();
      update({ loaded: true, images: stored.map(shown) });
    } catch (error: unknown) {
      // Storage may be off (private browsing): none, and the call goes on.
      onError(error);
      update({ loaded: true, images: [] });
    }
  };
  const load = (): Promise<void> => (loading ??= read());
  const addOne = async (file: File): Promise<string> => {
    const { openLibrary, prepareImage } = await code();
    const stored = { ...(await prepareImage(file)), id: newId() };
    await openLibrary(deps.owner()).add(stored);
    const image = shown(stored);
    update({ ...state, images: [...state.images, image] });
    return image.path;
  };
  return {
    get: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    load,
    async add(files) {
      await load();
      return addEach(files, addOne);
    },
    async remove(path) {
      const { openLibrary } = await code();
      await openLibrary(deps.owner()).remove(path.slice(OWN.length));
      const gone = state.images.find((image) => image.path === path);
      update({
        ...state,
        images: state.images.filter((image) => image.path !== path),
      });
      if (gone) urls.revokeObjectURL(gone.url);
    },
    url: (path) =>
      state.images.find((image) => image.path === path)?.url ?? null,
  };
}
