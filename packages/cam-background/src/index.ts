import type { ModularAV } from "@modular-av/api";
import type { FolderPicker } from "./gallery/folders.ts";
import { registerGalleryMenu } from "./gallery/menu.ts";
import { registerGallery, type WorldSettings } from "./gallery/store.ts";
import type { ApplicationBase } from "./gallery/window.ts";
import type { FoundryUi } from "./picker.ts";
import { registerBackground, reportError } from "./register.ts";
import {
  type CameraBackgroundSettings,
  MODULE_ID,
  registerSettings,
} from "./settings.ts";

/** The slice of Foundry's globals this module uses. */
declare global {
  var game: {
    settings: WorldSettings & {
      registerMenu(module: string, key: string, data: object): void;
    };
    user: { can(permission: string): boolean; readonly isGM: boolean } | null;
    i18n: {
      localize(key: string): string;
      format(key: string, data?: Readonly<Record<string, string>>): string;
    };
  };
  var foundry: {
    utils: { getRoute(path: string): string; randomID(): string };
    applications: {
      apps: {
        FilePicker: { implementation: FoundryUi["FilePicker"] & FolderPicker };
      };
      api: { ApplicationV2: ApplicationBase; DialogV2: FoundryUi["DialogV2"] };
    };
  };
  var Hooks: {
    once(hook: string, fn: (...args: never[]) => void): number;
  };
}

let settings: CameraBackgroundSettings | null = null;
let core: ModularAV | null = null;

Hooks.once("modularAV.register", (api: ModularAV) => {
  core = api;
  const gallery = registerGallery(game.settings);
  settings = registerSettings(api.settings, gallery);
  const openGallery = async (): Promise<void> => {
    const { openGallery: open } = await import("./gallery/open.ts");
    await open(gallery);
  };
  registerGalleryMenu({
    settings: game.settings,
    base: foundry.applications.api.ApplicationV2,
    open: () => {
      openGallery().catch(reportError);
    },
  });
  registerBackground(api, {
    settings,
    route: (path) => foundry.utils.getRoute(path),
    ui: () => ({
      canBrowseFiles: () => game.user?.can("FILES_BROWSE") ?? false,
      localize: (key) => game.i18n.localize(key),
      FilePicker: foundry.applications.apps.FilePicker.implementation,
      DialogV2: foundry.applications.api.DialogV2,
    }),
    isGM: () => game.user?.isGM ?? false,
    openGallery,
  });
});

// A player's camera background from LiveKit AVClient, once (see legacy.ts).
Hooks.once("ready", () => {
  const api = core;
  const own = settings;
  const old = localStorage.getItem("avclient-livekit.videoBackground");
  if (!api || !own || old === null) return;
  if (game.settings.get(MODULE_ID, "legacyImported") === true) return;
  import("./legacy.ts")
    .then(({ importLegacy }) =>
      importLegacy({
        storage: localStorage,
        settings: own,
        turnOn: (effect) => api.commands.setEffectEnabled(effect, true),
      }),
    )
    .catch(reportError);
});
