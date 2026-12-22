import type {
  ModuleSettings,
  Observable,
  SettingStorage,
  SettingTexts,
  SettingType,
} from "@modular-av/api";
import { withCurrent, withOwn } from "./choices.ts";
import { MODULE_ID } from "./constants.ts";
import {
  type Gallery,
  type GroupedChoice,
  groupChoices,
} from "./gallery/model.ts";
import { addingError, isOwnPath, type OwnImages } from "./own/own-images.ts";
import { PRESET_IMAGES } from "./presets.ts";

export { MODULE_ID } from "./constants.ts";

/** The core's settings, as far as this module uses them. */
export type SettingsApi = Pick<ModuleSettings, "register" | "get" | "set">;

export type Quality = "standard" | "high";
const QUALITIES: readonly Quality[] = ["standard", "high"];
const DEFAULT_STRENGTH = 0.5;
const QUALITY_TEXT = `${MODULE_ID}.settings.quality`;
const STRENGTH = { min: 0.1, max: 1, step: 0.05 } as const;

export const SETTINGS = {
  quality: "quality",
  strength: "blurStrength",
  image: "image",
  customImage: "customImage",
  /** LiveKit AVClient's choices were brought over (see legacy.ts). */
  imported: "legacyImported",
} as const;

const DEFAULT_IMAGE = PRESET_IMAGES[0]?.path ?? "";

/** Where the images to pick from come from, besides the settings. */
export interface ImageSources {
  readonly gallery: Observable<Gallery>;
  readonly own: OwnImages;
  /** Whether this user may use images of their own (a GM's rule). */
  readonly ownAllowed: Observable<boolean>;
}

/** Tells listeners about the sources, among the settings' keys. */
const SOURCES = "sources";

/**
 * What this computer can run stays with the device (the quality); what the
 * player likes follows them (how strong the blur, which image). Returns
 * them as observables, told by each setting's `onChange`.
 */
export function registerSettings(
  settings: SettingsApi,
  sources: ImageSources,
): CameraBackgroundSettings {
  const observed = settingsOf(settings, sources);
  const changed = (): void => {
    observed.changed(SOURCES);
  };
  sources.gallery.subscribe(changed);
  sources.own.subscribe(changed);
  sources.ownAllowed.subscribe(changed);
  const keep = (
    key: string,
    storage: SettingStorage,
    type: SettingType,
    value: unknown,
    texts: SettingTexts = {},
  ): void => {
    settings.register(MODULE_ID, key, {
      ...texts,
      storage,
      type,
      default: value,
      onChange: () => {
        observed.changed(key);
      },
    });
  };
  keep(SETTINGS.quality, "device", String, "standard", {
    name: `${QUALITY_TEXT}.name`,
    hint: `${QUALITY_TEXT}.hint`,
    choices: Object.fromEntries(
      QUALITIES.map((q) => [q, `${QUALITY_TEXT}.choices.${q}`]),
    ),
  });
  keep(SETTINGS.strength, "player", Number, DEFAULT_STRENGTH);
  keep(SETTINGS.image, "player", String, "");
  keep(SETTINGS.customImage, "player", String, "");
  keep(SETTINGS.imported, "device", Boolean, false);
  return observed;
}

export interface CameraBackgroundSettings {
  readonly quality: Observable<Quality>;
  /** 0.1 to 1. */
  readonly strength: Observable<number>;
  /**
   * The chosen image's path or address; before the player chose one, the
   * default, or the first the GM shows if that is hidden. Also told when
   * what there is to pick changes.
   */
  readonly image: Observable<string>;
  /**
   * What to pick from: the GM's gallery, then the player's own images if
   * the GM lets them. The chosen image comes first when it is no longer
   * offered: it stays until the player picks another.
   */
  readonly images: Observable<readonly GroupedChoice[]>;
  readonly ownAllowed: Observable<boolean>;
  /** Whether the chosen image is one of the player's own. */
  readonly isOwn: Observable<boolean>;
  /** Reads the player's own images, before one is used or shown. */
  loadOwn(): Promise<void>;
  /** Adds them and uses the last; rejects with what couldn't be added. */
  addOwn(files: readonly File[]): Promise<void>;
  /** Takes the chosen image, one of the player's own, off their list. */
  removeOwn(): Promise<void>;
  /**
   * Saves the image in use as the player's, so no gallery change moves it;
   * not one the GM hides, used only because nothing is shown.
   */
  keepImage(): Promise<void>;
  set(key: keyof typeof SETTINGS, value: unknown): Promise<void>;
}

const readQuality = (value: unknown): Quality =>
  QUALITIES.find((q) => q === value) ?? "standard";

const readStrength = (value: unknown): number =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value >= STRENGTH.min &&
  value <= STRENGTH.max
    ? value
    : DEFAULT_STRENGTH;

const readText = (value: unknown, fallback: string): string =>
  typeof value === "string" ? value : fallback;

/** Observables of settings, told by key when one changes. */
function keyedListeners(): {
  readonly observable: <T>(
    keys: readonly string[],
    read: () => T,
  ) => Observable<T>;
  readonly changed: (key: string) => void;
} {
  const listeners = new Map<string, Set<() => void>>();
  return {
    observable: (keys, read) => ({
      get: read,
      subscribe(listener) {
        const call = (): void => {
          listener(read());
        };
        for (const key of keys) {
          const set = listeners.get(key) ?? new Set();
          set.add(call);
          listeners.set(key, set);
        }
        return () => {
          for (const key of keys) listeners.get(key)?.delete(call);
        };
      },
    }),
    changed: (key) => {
      for (const listener of [...(listeners.get(key) ?? [])]) listener();
    },
  };
}

/** Reading, adding and removing the player's own images. */
function ownCommands(deps: {
  readonly own: OwnImages;
  readonly ownAllowed: Observable<boolean>;
  readonly isOwn: () => boolean;
  readonly image: () => string;
  readonly save: (key: string, value: unknown) => Promise<void>;
}): Pick<CameraBackgroundSettings, "loadOwn" | "addOwn" | "removeOwn"> {
  const { own, ownAllowed, isOwn, image, save } = deps;
  return {
    loadOwn: () => own.load(),
    async addOwn(files) {
      // Asked again: the GM may have said no while the player chose.
      if (!ownAllowed.get()) return;
      const { last, failures } = await own.add(files);
      if (last) await save(SETTINGS.image, last);
      const error = addingError(failures);
      if (error) throw error;
    },
    async removeOwn() {
      if (!isOwn()) return;
      const path = image();
      await save(SETTINGS.image, "");
      if (isOwnPath(path)) await own.remove(path);
      else await save(SETTINGS.customImage, "");
    },
  };
}

/** The settings as observables; `changed` tells the key's listeners. */
function settingsOf(
  settings: SettingsApi,
  { gallery, own, ownAllowed }: ImageSources,
): CameraBackgroundSettings & {
  changed(key: string): void;
} {
  const get = (key: string): unknown => settings.get(MODULE_ID, key);
  const { observable, changed } = keyedListeners();
  const stored = (): string => readText(get(SETTINGS.image), "");
  const custom = (): string => readText(get(SETTINGS.customImage), "");
  /** One of the player's own that isn't in this browser: as if none. */
  const saved = (): string => {
    const path = stored();
    const missing =
      isOwnPath(path) && own.get().loaded && own.url(path) === null;
    return missing ? "" : path;
  };
  const offered = (): readonly GroupedChoice[] => {
    const choices = groupChoices(gallery.get());
    return ownAllowed.get() ? withOwn(choices, own.get(), custom()) : choices;
  };
  const isOffered = (path: string): boolean =>
    offered().some((choice) => choice.path === path);
  const image = (): string =>
    saved() ||
    (isOffered(DEFAULT_IMAGE)
      ? DEFAULT_IMAGE
      : // Never one of the player's own: those are sent only once picked.
        (groupChoices(gallery.get())[0]?.path ?? DEFAULT_IMAGE));
  const isOwn = (): boolean =>
    isOwnPath(image()) ||
    // One the GM's gallery has too is theirs to offer.
    (custom() === image() &&
      !groupChoices(gallery.get()).some((c) => c.path === image()));
  const imageKeys = [SETTINGS.image, SETTINGS.customImage, SOURCES];
  const save = (key: string, value: unknown): Promise<void> =>
    settings.set(MODULE_ID, key, value);
  return {
    quality: observable([SETTINGS.quality], () =>
      readQuality(get(SETTINGS.quality)),
    ),
    strength: observable([SETTINGS.strength], () =>
      readStrength(get(SETTINGS.strength)),
    ),
    image: observable(imageKeys, image),
    images: observable(imageKeys, () =>
      withCurrent(offered(), image(), gallery.get(), own.get()),
    ),
    ownAllowed,
    isOwn: observable(imageKeys, isOwn),
    ...ownCommands({ own, ownAllowed, isOwn, image, save }),
    async keepImage() {
      // Another device's own image stays the player's choice there.
      if (!stored() && isOffered(image())) await save(SETTINGS.image, image());
    },
    set: (key, value) => save(SETTINGS[key], value),
    changed,
  };
}

/** Where the page is served from, to keep image addresses on it. */
export interface PageOrigin {
  readonly origin: string;
  /** Served over https: no plain http image is loaded. */
  readonly secure: boolean;
}

/** The page this runs in (outside a browser, as if on http://localhost). */
const currentPage = (): PageOrigin =>
  typeof location === "undefined"
    ? { origin: "http://localhost", secure: false }
    : { origin: location.origin, secure: location.protocol === "https:" };

/** Longest image path or address kept. */
export const MAX_IMAGE_LENGTH = 2048;

/** Control characters or a backslash, which URL parsers read in odd ways. */
function hasUnsafeCharacters(text: string): boolean {
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code < 32 || code === 0x5c) return true;
  }
  return false;
}

/**
 * The address to load an image from: a full https address as it is (plain
 * http only on a Foundry served over http), a path through Foundry's route
 * and on its server; anything else (other schemes, control characters,
 * backslashes, addresses that leave the server) refused.
 */
export function imageUrl(
  path: string,
  route: (path: string) => string,
  page: PageOrigin = currentPage(),
): string | null {
  if (path.length > MAX_IMAGE_LENGTH || hasUnsafeCharacters(path)) return null;
  if (/^https?:\/\//i.test(path)) {
    if (page.secure && /^http:/i.test(path)) return null;
    return URL.canParse(path) ? path : null;
  }
  if (path.startsWith("//") || /^[a-z][\w+.-]*:/i.test(path)) return null;
  const routed = route(path.replace(/^\/+/, ""));
  return URL.parse(routed, page.origin)?.origin === page.origin ? routed : null;
}
