import type { Observable } from "@modular-av/api";
import { MODULE_ID } from "../constants.ts";
import { type Gallery, readGallery, storedGallery } from "./model.ts";

export const GALLERY_SETTING = "gallery";
export const OWN_IMAGES_SETTING = "playersOwnImages";

/** The slice of Foundry's settings the gallery uses: a world setting. */
export interface WorldSettings {
  register(module: string, key: string, data: object): void;
  get(module: string, key: string): unknown;
  set(module: string, key: string, value: unknown): Promise<unknown>;
}

export interface GalleryStore extends Observable<Gallery> {
  /**
   * Changes the gallery as it is once the edits before are saved, so quick
   * ones never undo each other; for GMs, Foundry refuses others.
   */
  edit(change: (gallery: Gallery) => Gallery): Promise<void>;
}

/**
 * The world's gallery: a GM writes it, every player reads it, so none
 * needs to browse the server's files. Read from Foundry once per change.
 */
export function registerGallery(settings: WorldSettings): GalleryStore {
  let read: Gallery | null = null;
  let last: Promise<unknown> = Promise.resolve();
  const listeners = new Set<(gallery: Gallery) => void>();
  const get = (): Gallery =>
    (read ??= readGallery(settings.get(MODULE_ID, GALLERY_SETTING)));
  settings.register(MODULE_ID, GALLERY_SETTING, {
    scope: "world",
    config: false,
    type: Array,
    default: [],
    onChange: () => {
      read = null;
      for (const listener of [...listeners]) listener(get());
    },
  });
  return {
    get,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    async edit(change) {
      const save = (): Promise<unknown> =>
        settings.set(MODULE_ID, GALLERY_SETTING, storedGallery(change(get())));
      // One that failed was told to its caller; the next goes on.
      const saved = last.then(save, save);
      last = saved;
      await saved;
    },
  };
}

export interface OwnImagesRule extends Observable<boolean> {
  set(allowed: boolean): Promise<void>;
}

/** The world's rule: whether players may use images of their own. */
export function registerOwnImagesRule(settings: WorldSettings): OwnImagesRule {
  const listeners = new Set<(allowed: boolean) => void>();
  let read: boolean | null = null;
  const get = (): boolean =>
    (read ??= settings.get(MODULE_ID, OWN_IMAGES_SETTING) !== false);
  settings.register(MODULE_ID, OWN_IMAGES_SETTING, {
    scope: "world",
    config: false,
    type: Boolean,
    default: true,
    onChange: () => {
      read = null;
      for (const listener of [...listeners]) listener(get());
    },
  });
  return {
    get,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    async set(allowed) {
      await settings.set(MODULE_ID, OWN_IMAGES_SETTING, allowed);
    },
  };
}
