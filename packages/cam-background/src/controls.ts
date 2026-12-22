import type {
  ButtonControl,
  ChoiceControl,
  ChoiceOption,
  Contribution,
  ControlContribution,
  Observable,
  RangeControl,
} from "@modular-av/api";
import { ImageLoadError } from "./errors.ts";
import { isOwnPath } from "./own/own-images.ts";
import { type CameraBackgroundSettings, MODULE_ID } from "./settings.ts";

export interface ControlsDeps {
  readonly settings: CameraBackgroundSettings;
  /** Where to load an image from by its path, or null if it isn't one. */
  readonly imageUrl: (path: string) => string | null;
  /** Asks the player for an image: a path or an address, or null. */
  readonly pickImage: (current: string) => Promise<string | null>;
  /** Asks the player for images on their computer. */
  readonly askFiles: () => Promise<readonly File[]>;
  /** Whether this user curates what players pick from. */
  readonly isGM: () => boolean;
  /** Opens the GM's gallery of backgrounds. */
  readonly openGallery: () => Promise<void>;
}

function map<A, B>(source: Observable<A>, f: (a: A) => B): Observable<B> {
  return {
    get: () => f(source.get()),
    subscribe: (listener) =>
      source.subscribe((value) => {
        listener(f(value));
      }),
  };
}

/** Shown with the effect's choice, while it is chosen. */
const attachedTo = (effect: string) =>
  ({ kind: "control", place: "quick", effect }) as const;

function strengthControl(
  settings: CameraBackgroundSettings,
): RangeControl & ControlContribution {
  return {
    ...attachedTo("background-blur"),
    type: "range",
    id: `${MODULE_ID}.strength`,
    label: `${MODULE_ID}.controls.strength`,
    min: 10,
    max: 100,
    step: 5,
    unit: "%",
    state: map(settings.strength, (s) => Math.round(s * 100)),
    set: (value) => settings.set("strength", value / 100),
  };
}

/** Adding images of the player's own, and taking one off again. */
function ownButtons(deps: ControlsDeps): readonly ControlContribution[] {
  const { settings } = deps;
  const add: ButtonControl & ControlContribution = {
    ...attachedTo("background-replace"),
    type: "button",
    id: `${MODULE_ID}.add`,
    label: `${MODULE_ID}.controls.add`,
    icon: "fa-solid fa-upload",
    available: settings.ownAllowed,
    run: async () => settings.addOwn(await deps.askFiles()),
  };
  const remove: ButtonControl & ControlContribution = {
    ...attachedTo("background-replace"),
    type: "button",
    id: `${MODULE_ID}.remove`,
    label: `${MODULE_ID}.controls.remove`,
    icon: "fa-solid fa-trash",
    available: settings.isOwn,
    run: () => settings.removeOwn(),
  };
  const pick: ButtonControl & ControlContribution = {
    ...attachedTo("background-replace"),
    type: "button",
    id: `${MODULE_ID}.pick`,
    label: `${MODULE_ID}.controls.pick`,
    icon: "fa-solid fa-folder-open",
    available: settings.ownAllowed,
    async run() {
      if (!settings.ownAllowed.get()) return;
      const current = settings.image.get();
      // An own image's path means nothing to Foundry's file browser.
      const from = isOwnPath(current) ? "" : current;
      const path = (await deps.pickImage(from))?.trim();
      if (!path) return;
      if (!deps.imageUrl(path))
        throw new ImageLoadError(`Not an image address: ${path}`);
      await settings.set("customImage", path);
      await settings.set("image", path);
    },
  };
  return [add, pick, remove];
}

function imageControls(deps: ControlsDeps): readonly ControlContribution[] {
  const { settings } = deps;
  const choice: ChoiceControl & ControlContribution = {
    ...attachedTo("background-replace"),
    type: "choice",
    id: `${MODULE_ID}.image`,
    label: `${MODULE_ID}.controls.image`,
    // Read whenever the state tells: the GM's gallery and the player's own
    // image change the list.
    get options(): readonly ChoiceOption[] {
      return settings.images.get().map((i) => {
        const url = deps.imageUrl(i.path);
        return {
          value: i.path,
          label: i.label,
          group: i.group,
          ...(url ? { image: url } : {}),
        };
      });
    },
    state: {
      get: () => settings.image.get(),
      subscribe(listener) {
        // Drawn: now the player's own images are needed.
        void settings.loadOwn();
        return settings.image.subscribe(listener);
      },
    },
    set: (value) => settings.set("image", value),
  };
  return [choice, ...ownButtons(deps)];
}

const galleryButton = (deps: ControlsDeps): ButtonControl => ({
  type: "button",
  id: `${MODULE_ID}.gallery`,
  label: `${MODULE_ID}.gallery.open`,
  icon: "fa-solid fa-images",
  run: () => deps.openGallery(),
});

/**
 * The blur's strength and the replacement's images, each shown with its
 * effect's choice, and the quality on the settings window's Video tab:
 * every UI draws them its way.
 */
export function backgroundContributions(
  deps: ControlsDeps,
): readonly Contribution[] {
  return [
    strengthControl(deps.settings),
    ...imageControls(deps),
    {
      kind: "settings-section",
      id: `${MODULE_ID}.section`,
      label: `${MODULE_ID}.section`,
      icon: "fa-solid fa-user",
      tab: "video",
      settings: [`${MODULE_ID}.quality`],
      // Read when a UI draws it: who the user is isn't known at the start.
      get controls() {
        return deps.isGM() ? [galleryButton(deps)] : [];
      },
    },
  ];
}
