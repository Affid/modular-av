import type {
  ModuleSettings,
  Observable,
  SettingStorage,
  SettingTexts,
  SettingType,
} from "@modular-av/api";
import { MODULE_ID } from "./constants.ts";
import {
  type Gallery,
  type GroupedChoice,
  groupChoices,
  imageLabel,
} from "./gallery/model.ts";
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

/** Tells listeners about the GM's gallery, among the settings' keys. */
const GALLERY = "gallery";

/**
 * What this computer can run stays with the device (the quality); what the
 * player likes follows them (how strong the blur, which image). Returns
 * them as observables, told by each setting's `onChange`.
 */
export function registerSettings(
  settings: SettingsApi,
  gallery: Observable<Gallery>,
): CameraBackgroundSettings {
  const observed = settingsOf(settings, gallery);
  gallery.subscribe(() => {
    observed.changed(GALLERY);
  });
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
   * default, or the first the GM shows if that is hidden. Also told when what there is to pick changes.
   */
  readonly image: Observable<string>;
  /**
   * What to pick from: the GM's gallery, then the player's own image if
   * they picked one. The chosen image comes first when the GM has hidden
   * it since: it stays until the player picks another.
   */
  readonly images: Observable<readonly GroupedChoice[]>;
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

/** The player's own image last, unless the gallery has it. */
const withOwn = (
  choices: readonly GroupedChoice[],
  own: string,
): readonly GroupedChoice[] =>
  !own || choices.some((c) => c.path === own)
    ? choices
    : [
        ...choices,
        {
          path: own,
          label: `${MODULE_ID}.images.custom`,
          group: `${MODULE_ID}.groups.own`,
        },
      ];

/** The image in use first, if it is no longer among the choices. */
function withCurrent(
  choices: readonly GroupedChoice[],
  path: string,
  gallery: Gallery,
): readonly GroupedChoice[] {
  if (choices.some((c) => c.path === path)) return choices;
  const known = gallery.flatMap((g) => g.images).find((i) => i.path === path);
  const label = known?.label ?? imageLabel(path);
  return [{ path, label, group: `${MODULE_ID}.groups.inUse` }, ...choices];
}

/** The settings as observables; `changed` tells the key's listeners. */
function settingsOf(
  settings: SettingsApi,
  gallery: Observable<Gallery>,
): CameraBackgroundSettings & {
  changed(key: string): void;
} {
  const get = (key: string): unknown => settings.get(MODULE_ID, key);
  const { observable, changed } = keyedListeners();
  const saved = (): string => readText(get(SETTINGS.image), "");
  const offered = (): readonly GroupedChoice[] =>
    withOwn(
      groupChoices(gallery.get()),
      readText(get(SETTINGS.customImage), ""),
    );
  const isOffered = (path: string): boolean =>
    offered().some((choice) => choice.path === path);
  const image = (): string =>
    saved() ||
    (isOffered(DEFAULT_IMAGE)
      ? DEFAULT_IMAGE
      : (offered()[0]?.path ?? DEFAULT_IMAGE));
  const imageKeys = [SETTINGS.image, SETTINGS.customImage, GALLERY];
  return {
    quality: observable([SETTINGS.quality], () =>
      readQuality(get(SETTINGS.quality)),
    ),
    strength: observable([SETTINGS.strength], () =>
      readStrength(get(SETTINGS.strength)),
    ),
    image: observable(imageKeys, image),
    images: observable(imageKeys, () =>
      withCurrent(offered(), image(), gallery.get()),
    ),
    async keepImage() {
      if (!saved() && isOffered(image()))
        await settings.set(MODULE_ID, SETTINGS.image, image());
    },
    async set(key, value) {
      await settings.set(MODULE_ID, SETTINGS[key], value);
    },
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
