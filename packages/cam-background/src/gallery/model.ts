import { type ImageChoice, PRESET_GROUPS } from "../presets.ts";

/** A folder on Foundry's server, as its file browser names it. */
export interface GalleryFolder {
  /** "data", "public" or "s3". */
  readonly source: string;
  readonly path: string;
  /** S3 only. */
  readonly bucket?: string;
}

export interface GalleryImage extends ImageChoice {
  /** Offered to players, while its group is. */
  readonly shown: boolean;
}

export interface GalleryGroup {
  readonly id: string;
  /** An i18n key (a preset's), or the GM's text. */
  readonly name: string;
  readonly shown: boolean;
  /** Null for a preset group, which can't be renamed or removed. */
  readonly folder: GalleryFolder | null;
  readonly images: readonly GalleryImage[];
}

export type Gallery = readonly GalleryGroup[];

export interface GroupedChoice extends ImageChoice {
  readonly group: string;
}

/** Most images kept of one folder: the list goes to every player's page. */
export const MAX_IMAGES = 200;

const decoded = (text: string): string => {
  try {
    return decodeURIComponent(text);
  } catch {
    // A "%" that encodes nothing: the name as it is.
    return text;
  }
};

export const fileName = (path: string): string =>
  path.split("/").filter(Boolean).at(-1) ?? path;

const readable = (name: string): string =>
  decoded(name).replaceAll("_", " ").trim();

/** An image's name for people, from its file's; never empty ("_.png"). */
export const imageLabel = (path: string): string =>
  readable(fileName(path).replace(/\.[a-z0-9]+$/i, "")) || fileName(path);

export const folderLabel = (folder: GalleryFolder): string =>
  readable(fileName(folder.path)) || folder.source;

const presets = (): Gallery =>
  PRESET_GROUPS.map((group) => ({
    id: group.id,
    name: group.name,
    shown: true,
    folder: null,
    images: group.images.map((image) => ({ ...image, shown: true })),
  }));

export const folderImages = (
  files: readonly string[],
  isShown: (path: string) => boolean,
): readonly GalleryImage[] =>
  files.slice(0, MAX_IMAGES).map((path) => ({
    path,
    label: imageLabel(path),
    shown: isShown(path),
  }));

/** What players may pick from, each image once. */
export function groupChoices(gallery: Gallery): readonly GroupedChoice[] {
  const all = gallery
    .filter((group) => group.shown)
    .flatMap((group) =>
      group.images
        .filter((image) => image.shown)
        .map(({ path, label }) => ({ path, label, group: group.name })),
    );
  return all.filter((c, at) => all.findIndex((o) => o.path === c.path) === at);
}

/** A group as the world setting keeps it. */
interface StoredGroup {
  readonly id: string;
  readonly shown: boolean;
  /** Paths of the images not shown. */
  readonly hidden: readonly string[];
  readonly name?: string;
  readonly folder?: GalleryFolder;
  readonly files?: readonly string[];
}

export const storedGallery = (gallery: Gallery): readonly StoredGroup[] =>
  gallery.map((group) => ({
    id: group.id,
    shown: group.shown,
    hidden: group.images.filter((i) => !i.shown).map((i) => i.path),
    ...(group.folder
      ? {
          name: group.name,
          folder: group.folder,
          files: group.images.map((i) => i.path),
        }
      : {}),
  }));

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null;

const texts = (value: unknown): readonly string[] =>
  Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string")
    : [];

function readFolder(value: unknown): GalleryFolder | null {
  if (!isRecord(value)) return null;
  const { source, path, bucket } = value;
  if (typeof source !== "string" || typeof path !== "string") return null;
  return { source, path, ...(typeof bucket === "string" ? { bucket } : {}) };
}

function readGroup(value: unknown): GalleryGroup | null {
  if (!isRecord(value) || typeof value.id !== "string") return null;
  const { id, name } = value;
  const shown = value.shown === true;
  const hidden = new Set(texts(value.hidden));
  const preset = presets().find((group) => group.id === id);
  if (preset)
    return {
      ...preset,
      shown,
      images: preset.images.map((i) => ({ ...i, shown: !hidden.has(i.path) })),
    };
  const folder = readFolder(value.folder);
  if (!folder) return null;
  return {
    id,
    name: typeof name === "string" && name ? name : folderLabel(folder),
    shown,
    folder,
    images: folderImages(texts(value.files), (path) => !hidden.has(path)),
  };
}

/** The gallery a world setting holds; a preset it doesn't know is shown. */
export function readGallery(value: unknown): Gallery {
  const stored = (Array.isArray(value) ? value : [])
    .map(readGroup)
    .filter((group) => group !== null);
  const known = new Set(stored.map((group) => group.id));
  return [...stored, ...presets().filter((group) => !known.has(group.id))];
}
