import type {
  ButtonControl,
  ChoiceControl,
  Contribution,
  ControlContribution,
  RangeControl,
  SettingsSectionContribution,
} from "@modular-av/api";
import { describe, expect, it } from "vitest";
import { backgroundContributions } from "../src/controls.ts";
import { PRESET_IMAGES } from "../src/presets.ts";
import { MODULE_ID, registerSettings } from "../src/settings.ts";
import { fakeRule, fakeSettings, fakeSources } from "./fakes.ts";

function setup(
  picked: string | null = "worlds/w/tavern.png",
  isGM = false,
  sources = fakeSources(),
) {
  const opened: string[] = [];
  const asked: string[] = [];
  const settings = fakeSettings();
  const observed = registerSettings(settings, sources);
  const contributions = backgroundContributions({
    settings: observed,
    imageUrl: (path) => (path.includes("javascript:") ? null : `/${path}`),
    pickImage: (current) => {
      asked.push(current);
      return Promise.resolve(picked);
    },
    askFiles: () => Promise.resolve([new File(["x"], "attic.png")]),
    isGM: () => isGM,
    openGallery: () => {
      opened.push("gallery");
      return Promise.resolve();
    },
  });
  const find = (id: string): Contribution => {
    const found = contributions.find((c) => c.id === id);
    if (!found) throw new Error(`no ${id}`);
    return found;
  };
  return { contributions, settings, find, opened, asked };
}

describe("the camera background's controls", () => {
  it("attach to their effects, and keep the quality for the Video tab", () => {
    const { contributions } = setup();

    expect(
      contributions.map((c) => [
        c.id,
        c.kind === "control"
          ? c.effect
          : c.kind === "settings-section"
            ? c.tab
            : null,
      ]),
    ).toEqual([
      [`${MODULE_ID}.strength`, "background-blur"],
      [`${MODULE_ID}.image`, "background-replace"],
      [`${MODULE_ID}.add`, "background-replace"],
      [`${MODULE_ID}.pick`, "background-replace"],
      [`${MODULE_ID}.remove`, "background-replace"],
      [`${MODULE_ID}.section`, "video"],
    ]);
  });

  it("set the blur's strength in percent", async () => {
    const { find, settings } = setup();
    const strength = find(`${MODULE_ID}.strength`) as ControlContribution &
      RangeControl;

    await strength.set(80);

    expect(strength).toMatchObject({ min: 10, max: 100, step: 5, unit: "%" });
    expect(settings.get(MODULE_ID, "blurStrength")).toBe(0.8);
    expect(strength.state.get()).toBe(80);
  });

  it("offer the images as pictures, and the player's own once picked", async () => {
    // Arrange
    const { find, settings } = setup();
    const images = find(`${MODULE_ID}.image`) as ControlContribution &
      ChoiceControl;
    const pick = find(`${MODULE_ID}.pick`) as ControlContribution &
      ButtonControl;
    expect(images.options.map((o) => o.value)).toEqual(
      PRESET_IMAGES.map((i) => i.path),
    );
    expect(images.options[0]?.image).toBe(`/${PRESET_IMAGES[0]?.path ?? ""}`);

    // Act
    await pick.run();

    // Assert
    expect(settings.get(MODULE_ID, "image")).toBe("worlds/w/tavern.png");
    expect(images.state.get()).toBe("worlds/w/tavern.png");
    expect(images.options.at(-1)).toEqual({
      value: "worlds/w/tavern.png",
      label: `${MODULE_ID}.images.custom`,
      image: "/worlds/w/tavern.png",
      group: `${MODULE_ID}.groups.own`,
    });
  });

  it("add an image from the computer, use it, and take it off again", async () => {
    // Arrange
    const { find, settings, asked } = setup(null);
    const images = find(`${MODULE_ID}.image`) as ControlContribution &
      ChoiceControl;
    const button = (id: string) =>
      find(`${MODULE_ID}.${id}`) as ControlContribution & ButtonControl;
    const remove = button("remove");
    expect(remove.available?.get()).toBe(false);

    // Act
    await button("add").run();

    // Assert: in use, and Foundry's file browser never sees its path.
    expect(images.state.get()).toBe("own:id1");
    expect(images.options.at(-1)).toMatchObject({
      value: "own:id1",
      label: "attic.png",
      group: `${MODULE_ID}.groups.own`,
    });
    expect(remove.available?.get()).toBe(true);
    await button("pick").run();
    expect(asked).toEqual([""]);

    await remove.run();
    expect(settings.get(MODULE_ID, "image")).toBe("");
    expect(images.options).toHaveLength(PRESET_IMAGES.length);
    expect(remove.available?.get()).toBe(false);
  });

  it("hide what adds images while the GM allows none", async () => {
    const rule = fakeRule(false);
    const { find } = setup(null, false, fakeSources({ ownAllowed: rule }));
    const add = find(`${MODULE_ID}.add`) as ControlContribution & ButtonControl;
    const pick = find(`${MODULE_ID}.pick`) as ControlContribution &
      ButtonControl;
    expect([add.available?.get(), pick.available?.get()]).toEqual([
      false,
      false,
    ]);

    await rule.set(true);

    expect([add.available?.get(), pick.available?.get()]).toEqual([true, true]);
  });

  it("keep the image when the player picks none", async () => {
    const { find, settings } = setup(null);
    const pick = find(`${MODULE_ID}.pick`) as ControlContribution &
      ButtonControl;

    await pick.run();

    expect(settings.get(MODULE_ID, "image")).toBe("");
  });

  it("refuse an address that isn't an image's", async () => {
    const { find } = setup("javascript:alert(1)");
    const pick = find(`${MODULE_ID}.pick`) as ControlContribution &
      ButtonControl;

    await expect(pick.run()).rejects.toMatchObject({ name: "ImageLoadError" });
  });

  it("put only the quality in the settings section: the rest is with the effects", () => {
    const { find } = setup();

    const found = find(`${MODULE_ID}.section`) as SettingsSectionContribution;

    expect(found.settings).toEqual([`${MODULE_ID}.quality`]);
    expect(found.controls).toEqual([]);
  });

  it("open the gallery from the settings section, for a GM", async () => {
    const { find, opened } = setup(null, true);
    const section = find(`${MODULE_ID}.section`) as SettingsSectionContribution;
    const [button] = section.controls ?? [];
    if (button?.type !== "button") throw new Error("no button");

    await button.run();

    expect(button.id).toBe(`${MODULE_ID}.gallery`);
    expect(opened).toEqual(["gallery"]);
  });
});
