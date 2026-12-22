import { MODULE_ID } from "./constants.ts";

/** A background to pick. */
export interface ImageChoice {
  /** A path on Foundry's server, or a full http(s) address. */
  readonly path: string;
  /** An i18n key, or plain text. */
  readonly label: string;
}

export interface PresetGroup {
  readonly id: string;
  /** An i18n key. */
  readonly name: string;
  readonly images: readonly ImageChoice[];
}

/**
 * What every table has: this module's own backgrounds (drawn for it) and
 * the art of Foundry's setup screen, which every Foundry server has (used
 * where it is, never copied).
 */
export const PRESET_GROUPS: readonly PresetGroup[] = [
  {
    id: "built-in",
    name: `${MODULE_ID}.groups.builtIn`,
    images: ["study", "night", "forest"].map((name) => ({
      path: `modules/${MODULE_ID}/backgrounds/${name}.svg`,
      label: `${MODULE_ID}.images.${name}`,
    })),
  },
  {
    id: "foundry",
    name: `${MODULE_ID}.groups.foundry`,
    images: [
      {
        path: "ui/backgrounds/setup.webp",
        label: `${MODULE_ID}.images.foundryFantasy`,
      },
      {
        path: "ui/backgrounds/setup-scifi.webp",
        label: `${MODULE_ID}.images.foundryScifi`,
      },
    ],
  },
];

export const PRESET_IMAGES: readonly ImageChoice[] = PRESET_GROUPS.flatMap(
  (group) => group.images,
);
