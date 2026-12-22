import type { GalleryFolder } from "./model.ts";
import type { GalleryStore, OwnImagesRule } from "./store.ts";

/** What the gallery's view needs of the page around it. */
export interface GalleryContext {
  readonly store: GalleryStore;
  readonly rule: OwnImagesRule;
  /** This module's text, by key under "gallery". */
  t(key: string, data?: Readonly<Record<string, string>>): string;
  /** An i18n key's text; any other text as it is. */
  text(label: string): string;
  /** The address to load an image from, or null if it isn't one. */
  url(path: string): string | null;
  /** Asks for a folder, starting at `current`. */
  pickFolder(current: string): Promise<GalleryFolder>;
  listImages(folder: GalleryFolder): Promise<readonly string[]>;
  newId(): string;
  onError(error: unknown): void;
}

/** What a group's parts call. */
export interface GalleryActions {
  isOpen(id: string): boolean;
  fold(id: string): void;
  showGroup(id: string, shown: boolean): void;
  showImage(id: string, path: string, shown: boolean): void;
  rename(id: string, name: string): void;
  refresh(id: string, folder: GalleryFolder): void;
  relocate(id: string, folder: GalleryFolder): void;
  remove(id: string): void;
}
