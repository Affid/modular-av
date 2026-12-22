// How a GM changes the gallery: loaded with the gallery's window only.
import {
  fileName,
  folderImages,
  folderLabel,
  type Gallery,
  type GalleryFolder,
  type GalleryGroup,
} from "./model.ts";

const change = (
  gallery: Gallery,
  id: string,
  edit: (group: GalleryGroup) => GalleryGroup,
): Gallery => gallery.map((group) => (group.id === id ? edit(group) : group));

export const showGroup = (
  gallery: Gallery,
  id: string,
  shown: boolean,
): Gallery => change(gallery, id, (group) => ({ ...group, shown }));

export const showImage = (
  gallery: Gallery,
  id: string,
  path: string,
  shown: boolean,
): Gallery =>
  change(gallery, id, (group) => ({
    ...group,
    images: group.images.map((image) =>
      image.path === path ? { ...image, shown } : image,
    ),
  }));

/** An empty name gives the folder's back. */
export const renameGroup = (
  gallery: Gallery,
  id: string,
  name: string,
): Gallery =>
  change(gallery, id, (group) =>
    group.folder
      ? { ...group, name: name.trim() || folderLabel(group.folder) }
      : group,
  );

/** The files stay on the server. */
export const removeGroup = (gallery: Gallery, id: string): Gallery =>
  gallery.filter((group) => group.id !== id || group.folder === null);

/** Hidden, with every image ready: one switch shows it to the table. */
export const addFolder = (
  gallery: Gallery,
  added: {
    readonly id: string;
    readonly folder: GalleryFolder;
    readonly files: readonly string[];
  },
): Gallery => [
  {
    id: added.id,
    name: folderLabel(added.folder),
    shown: false,
    folder: added.folder,
    images: folderImages(added.files, () => true),
  },
  ...gallery,
];

/** What the folder holds now: what wasn't there before starts hidden. */
export const refreshFolder = (
  gallery: Gallery,
  id: string,
  files: readonly string[],
): Gallery =>
  change(gallery, id, (group) => {
    const shown = new Set(
      group.images.filter((image) => image.shown).map((image) => image.path),
    );
    return { ...group, images: folderImages(files, (p) => shown.has(p)) };
  });

/** Its folder moved: the images are known by their file names. */
export const relocateFolder = (
  gallery: Gallery,
  id: string,
  folder: GalleryFolder,
  files: readonly string[],
): Gallery =>
  change(gallery, id, (group) => {
    const shown = new Set(
      group.images
        .filter((image) => image.shown)
        .map((image) => fileName(image.path)),
    );
    return {
      ...group,
      folder,
      images: folderImages(files, (p) => shown.has(fileName(p))),
    };
  });

export const hasFolder = (gallery: Gallery, folder: GalleryFolder): boolean =>
  gallery.some(
    (group) =>
      group.folder?.source === folder.source &&
      group.folder.path === folder.path &&
      group.folder.bucket === folder.bucket,
  );
