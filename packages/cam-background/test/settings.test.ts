import { describe, expect, it } from "vitest";
import { addFolder, showGroup, showImage } from "../src/gallery/edit.ts";
import { PRESET_IMAGES } from "../src/presets.ts";
import { imageUrl, MODULE_ID, registerSettings } from "../src/settings.ts";
import { fakeGallery, fakeSettings, fakeSources } from "./fakes.ts";

describe("the camera background's settings", () => {
  it("keep the quality with the device, and the strength and images with the player", () => {
    const settings = fakeSettings();

    registerSettings(settings, fakeSources());

    expect(settings.configs()).toMatchObject({
      quality: {
        storage: "device",
        type: String,
        default: "standard",
        name: `${MODULE_ID}.settings.quality.name`,
        choices: {
          standard: `${MODULE_ID}.settings.quality.choices.standard`,
          high: `${MODULE_ID}.settings.quality.choices.high`,
        },
      },
      blurStrength: { storage: "player", type: Number, default: 0.5 },
      image: { storage: "player", type: String, default: "" },
      customImage: { storage: "player", type: String, default: "" },
      legacyImported: { storage: "device", type: Boolean, default: false },
    });
  });

  it("read back what was saved, and fall back on anything else", () => {
    const settings = fakeSettings();
    const read = registerSettings(settings, fakeSources());

    settings.store("quality", "high");
    settings.store("blurStrength", 0.8);
    expect(read.quality.get()).toBe("high");
    expect(read.strength.get()).toBe(0.8);

    settings.store("quality", "ultra");
    settings.store("blurStrength", "lots");
    expect(read.quality.get()).toBe("standard");
    expect(read.strength.get()).toBe(0.5);
  });

  it("tell listeners when a setting changes", async () => {
    const settings = fakeSettings();
    const read = registerSettings(settings, fakeSources());
    const seen: number[] = [];
    const off = read.strength.subscribe((v) => seen.push(v));

    await settings.set(MODULE_ID, "blurStrength", 0.3);
    off();
    await settings.set(MODULE_ID, "blurStrength", 0.9);

    expect(seen).toEqual([0.3]);
  });

  it("offer our images and Foundry's own, then the player's", () => {
    const settings = fakeSettings();
    const read = registerSettings(settings, fakeSources());
    expect(read.images.get().map((i) => i.path)).toEqual(
      PRESET_IMAGES.map((i) => i.path),
    );

    settings.store("customImage", "worlds/table/tavern.webp");

    expect(read.images.get().at(-1)).toEqual({
      path: "worlds/table/tavern.webp",
      label: `${MODULE_ID}.images.custom`,
      group: `${MODULE_ID}.groups.own`,
    });
  });

  it("leave out what the GM hides, but keep the image in use, first", async () => {
    // Arrange: the player uses the night sky.
    const [study, night, forest] = PRESET_IMAGES.map((i) => i.path);
    const gallery = fakeGallery();
    const read = registerSettings(fakeSettings(), fakeSources({ gallery }));
    await read.set("image", night);
    let told = 0;
    read.image.subscribe(() => (told += 1));

    // Act
    await gallery.edit((g) =>
      showGroup(showImage(g, "built-in", night ?? "", false), "foundry", false),
    );

    // Assert
    expect(told).toBe(1);
    expect(read.image.get()).toBe(night);
    expect(read.images.get()).toEqual([
      {
        path: night,
        label: `${MODULE_ID}.images.night`,
        group: `${MODULE_ID}.groups.inUse`,
      },
      expect.objectContaining({ path: study }),
      expect.objectContaining({ path: forest }),
    ]);

    // Another picked: the hidden one is gone.
    await read.set("image", forest);
    expect(read.images.get().map((i) => i.path)).toEqual([study, forest]);
  });

  it("start from the default while the GM shows it, whatever comes before", async () => {
    const gallery = fakeGallery();
    const read = registerSettings(fakeSettings(), fakeSources({ gallery }));

    await gallery.edit((g) =>
      showGroup(
        addFolder(g, {
          id: "g",
          folder: { source: "data", path: "a" },
          files: ["a/b.png"],
        }),
        "g",
        true,
      ),
    );

    expect(read.images.get()[0]?.path).toBe("a/b.png");
    expect(read.image.get()).toBe(PRESET_IMAGES[0]?.path);
  });

  it("start from the first image shown if the default is hidden, and keep it once in use", async () => {
    const [study, night] = PRESET_IMAGES.map((i) => i.path);
    const gallery = fakeGallery();
    const read = registerSettings(fakeSettings(), fakeSources({ gallery }));
    await gallery.edit((g) => showImage(g, "built-in", study ?? "", false));
    expect(read.image.get()).toBe(night);

    await read.keepImage();
    await gallery.edit((g) => showImage(g, "built-in", study ?? "", true));

    expect(read.image.get()).toBe(night);
  });

  it("have an image to start with even when the GM shows none", async () => {
    const gallery = fakeGallery();
    const settings = fakeSettings();
    const read = registerSettings(settings, fakeSources({ gallery }));

    await gallery.edit((g) =>
      g.reduce((all, { id }) => showGroup(all, id, false), g),
    );
    await read.keepImage();

    expect(read.image.get()).toBe(PRESET_IMAGES[0]?.path);
    expect(settings.get(MODULE_ID, "image")).toBe("");
  });
});

describe("an image's address", () => {
  const route = (path: string): string => `/prefix/${path}`;
  const page = { origin: "https://table.example", secure: true };

  it("goes through Foundry's route for a path on its server", () => {
    expect(imageUrl("ui/backgrounds/setup.webp", route, page)).toBe(
      "/prefix/ui/backgrounds/setup.webp",
    );
    expect(imageUrl("/worlds/w/a.png", route, page)).toBe(
      "/prefix/worlds/w/a.png",
    );
  });

  it("is kept as it is for a full https address", () => {
    expect(imageUrl("https://example.com/a.png", route, page)).toBe(
      "https://example.com/a.png",
    );
  });

  it("may be plain http only on a Foundry served over http", () => {
    expect(imageUrl("http://lan.local/a.png", route, page)).toBeNull();
    expect(
      imageUrl("http://lan.local/a.png", route, { ...page, secure: false }),
    ).toBe("http://lan.local/a.png");
  });

  it.each([
    "javascript:alert(1)",
    "file:///etc/passwd",
    "data:text/html,x",
    "//evil.example/x.png",
    "/\\evil.example/x.png",
    "/\t/evil.example/x.png",
    "a".repeat(2049),
  ])("is refused for %j", (path) => {
    expect(imageUrl(path, route, page)).toBeNull();
  });
});
