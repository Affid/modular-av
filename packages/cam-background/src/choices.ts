import { MODULE_ID } from "./constants.ts";
import {
  type Gallery,
  type GroupedChoice,
  imageLabel,
} from "./gallery/model.ts";
import { isOwnPath, type OwnState } from "./own/own-images.ts";

const OWN_GROUP = `${MODULE_ID}.groups.own`;

/** The player's own last: their files, then the address they picked. */
export function withOwn(
  choices: readonly GroupedChoice[],
  own: OwnState,
  custom: string,
): readonly GroupedChoice[] {
  const files = own.images.map(({ path, label }) => ({
    path,
    label,
    group: OWN_GROUP,
  }));
  const address =
    !custom || choices.some((c) => c.path === custom)
      ? []
      : [
          {
            path: custom,
            label: `${MODULE_ID}.images.custom`,
            group: OWN_GROUP,
          },
        ];
  return [...choices, ...files, ...address];
}

/** The image in use first, if it is no longer among the choices. */
export function withCurrent(
  choices: readonly GroupedChoice[],
  path: string,
  gallery: Gallery,
  own: OwnState,
): readonly GroupedChoice[] {
  if (choices.some((c) => c.path === path)) return choices;
  const known = [...gallery.flatMap((g) => g.images), ...own.images].find(
    (image) => image.path === path,
  );
  // An own image not read yet has nothing to show.
  if (!known && isOwnPath(path)) return choices;
  const label = known?.label ?? imageLabel(path);
  return [{ path, label, group: `${MODULE_ID}.groups.inUse` }, ...choices];
}
