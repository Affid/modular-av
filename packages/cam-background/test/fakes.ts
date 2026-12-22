import type { ModuleSetting } from "@modular-av/api";
import {
  type GalleryStore,
  type OwnImagesRule,
  registerGallery,
  registerOwnImagesRule,
} from "../src/gallery/store.ts";
import type { Library, StoredImage } from "../src/own/library.ts";
import { createOwnImages, type OwnImages } from "../src/own/own-images.ts";
import type { ImageSources, SettingsApi } from "../src/settings.ts";
import { MODULE_ID } from "../src/settings.ts";

type Config = ModuleSetting;

/** Foundry's settings, as much as this module uses: stored per key. */
export function fakeSettings(): SettingsApi & {
  configs(): Readonly<Record<string, Config>>;
  /** Saves a value without its onChange, as if it was there at load. */
  store(key: string, value: unknown): void;
} {
  const configs = new Map<string, Config>();
  const values = new Map<string, unknown>();
  const full = (namespace: string, key: string): string =>
    `${namespace}.${key}`;
  return {
    register(namespace, key, config) {
      configs.set(full(namespace, key), config);
    },
    get(namespace, key) {
      const id = full(namespace, key);
      return values.has(id) ? values.get(id) : configs.get(id)?.default;
    },
    set(namespace, key, value) {
      const id = full(namespace, key);
      values.set(id, value);
      configs.get(id)?.onChange?.(value);
      return Promise.resolve();
    },
    configs: () =>
      Object.fromEntries(
        [...configs].map(([id, c]) => [id.slice(MODULE_ID.length + 1), c]),
      ),
    store(key, value) {
      values.set(full(MODULE_ID, key), value);
    },
  };
}

/** The gallery on a world setting, as a GM's page has it. */
export function fakeGallery(stored?: unknown): GalleryStore {
  let value = stored;
  let onChange: () => void = () => undefined;
  return registerGallery({
    register(_module, _key, data) {
      onChange = (data as { onChange: () => void }).onChange;
    },
    get: () => value ?? [],
    set(_module, _key, next) {
      value = JSON.parse(JSON.stringify(next)) as unknown;
      onChange();
      return Promise.resolve(next);
    },
  });
}

/** The GM's rule on a world setting. */
export function fakeRule(allowed = true): OwnImagesRule {
  let value: unknown = allowed;
  let onChange: () => void = () => undefined;
  return registerOwnImagesRule({
    register(_module, _key, data) {
      onChange = (data as { onChange: () => void }).onChange;
    },
    get: () => value,
    set(_module, _key, next) {
      value = next;
      onChange();
      return Promise.resolve(next);
    },
  });
}

/** The browser's storage in memory; "broken" files aren't images. */
export function fakeLibrary(stored: readonly StoredImage[] = []): Library & {
  readonly ids: () => readonly string[];
} {
  let images = stored;
  return {
    ids: () => images.map((image) => image.id),
    list: () => Promise.resolve(images),
    add(image) {
      images = [...images, image];
      return Promise.resolve();
    },
    remove(id) {
      images = images.filter((image) => image.id !== id);
      return Promise.resolve();
    },
  };
}

export function fakeOwn(
  library: Library = fakeLibrary(),
  onError: (error: unknown) => void = () => undefined,
): OwnImages & { readonly revoked: readonly string[] } {
  const revoked: string[] = [];
  let ids = 0;
  let urls = 0;
  const own = createOwnImages({
    loadLibrary: () =>
      Promise.resolve({
        openLibrary: () => library,
        prepareImage: (file: File) =>
          file.name.startsWith("broken")
            ? Promise.reject(new Error(`${file.name} isn't an image`))
            : Promise.resolve({ name: file.name, blob: file }),
      }),
    owner: () => "world.user",
    newId: () => `id${String((ids += 1))}`,
    onError,
    urls: {
      createObjectURL: () => `blob:${String((urls += 1))}`,
      revokeObjectURL: (url) => {
        revoked.push(url);
      },
    },
  });
  return { ...own, revoked };
}

export const fakeSources = (
  over: Partial<ImageSources> = {},
): ImageSources => ({
  gallery: fakeGallery(),
  own: fakeOwn(),
  ownAllowed: fakeRule(),
  ...over,
});
