import { MODULE_ID } from "../constants.ts";
import { reportError } from "../register.ts";
import { imageUrl } from "../settings.ts";
import { listImages, pickFolder } from "./folders.ts";
import type { GalleryStore, OwnImagesRule } from "./store.ts";
import { renderGallery } from "./view.ts";
import { createGalleryWindow } from "./window.ts";

let window: ReturnType<typeof createGalleryWindow> | null = null;

function create(
  store: GalleryStore,
  rule: OwnImagesRule,
): ReturnType<typeof createGalleryWindow> {
  const { utils, applications } = foundry;
  const picker = applications.apps.FilePicker.implementation;
  const route = (path: string): string => utils.getRoute(path);
  return createGalleryWindow(applications.api.ApplicationV2, {
    title: game.i18n.localize(`${MODULE_ID}.gallery.title`),
    stylesheet: route(`modules/${MODULE_ID}/styles/gallery.css`),
    fill: (doc) =>
      renderGallery(
        {
          store,
          rule,
          t: (key, data) =>
            game.i18n.format(`${MODULE_ID}.gallery.${key}`, data),
          text: (label) => game.i18n.localize(label),
          url: (path) => imageUrl(path, route),
          pickFolder: (current) => pickFolder(picker, current),
          listImages: (folder) => listImages(picker, folder),
          newId: () => utils.randomID(),
          onError: reportError,
        },
        doc,
      ),
  });
}

/** The one gallery window, however often it is asked for. */
export async function openGallery(
  store: GalleryStore,
  rule: OwnImagesRule,
): Promise<void> {
  window ??= create(store, rule);
  await window.render({ force: true });
}
