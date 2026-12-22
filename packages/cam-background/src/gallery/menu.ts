import { MODULE_ID } from "../constants.ts";
import type { ApplicationBase } from "./window.ts";

export interface MenuDeps {
  readonly settings: {
    registerMenu(module: string, key: string, data: object): void;
  };
  /** Foundry's ApplicationV2: a menu's type must extend it. */
  readonly base: ApplicationBase;
  readonly open: () => void;
}

/** For a world with no dock: Foundry's module settings open the gallery. */
export function registerGalleryMenu(deps: MenuDeps): void {
  const Base = deps.base as unknown as new () => {
    render(options?: object): unknown;
  };
  class OpenGallery extends Base {
    override render(): Promise<this> {
      deps.open();
      return Promise.resolve(this);
    }
  }
  deps.settings.registerMenu(MODULE_ID, "gallery", {
    name: `${MODULE_ID}.gallery.title`,
    label: `${MODULE_ID}.gallery.open`,
    hint: `${MODULE_ID}.gallery.menuHint`,
    icon: "fa-solid fa-images",
    type: OpenGallery,
    restricted: true,
  });
}
