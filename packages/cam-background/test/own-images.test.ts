// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { askFiles } from "../src/own/ask-files.ts";
import { PRESET_IMAGES } from "../src/presets.ts";
import { MODULE_ID, registerSettings } from "../src/settings.ts";
import {
  fakeGallery,
  fakeLibrary,
  fakeOwn,
  fakeRule,
  fakeSettings,
  fakeSources,
} from "./fakes.ts";

const file = (name: string): File => new File(["x"], name);
const STORED = { id: "old", name: "Attic", blob: new Blob(["x"]) };

describe("a player's own images", () => {
  it("are read once from the browser's storage", async () => {
    const library = fakeLibrary([STORED]);
    const list = vi.spyOn(library, "list");
    const own = fakeOwn(library);
    expect(own.get()).toEqual({ loaded: false, images: [] });

    await Promise.all([own.load(), own.load()]);

    expect(list).toHaveBeenCalledTimes(1);
    expect(own.get()).toEqual({
      loaded: true,
      images: [{ path: "own:old", label: "Attic", url: "blob:1" }],
    });
    expect(own.url("own:old")).toBe("blob:1");
    expect(own.url("own:other")).toBeNull();
  });

  it("add what can be read, and tell of the rest", async () => {
    const library = fakeLibrary();
    const own = fakeOwn(library);
    const settings = fakeSettings();
    const read = registerSettings(settings, fakeSources({ own }));

    await expect(
      read.addOwn([
        file("a.png"),
        file("broken.txt"),
        file("b.png"),
        file("broken.heic"),
      ]),
    ).rejects.toThrow("broken.txt isn't an image; broken.heic isn't an image");

    expect(library.ids()).toEqual(["id1", "id2"]);
    expect(read.image.get()).toBe("own:id2");
    await read.addOwn([]);
    expect(read.image.get()).toBe("own:id2");
  });

  it("are deleted from the storage, and their address given back", async () => {
    const library = fakeLibrary([STORED]);
    const own = fakeOwn(library);
    await own.load();

    await own.remove("own:old");

    expect(library.ids()).toEqual([]);
    expect(own.get().images).toEqual([]);
    expect(own.revoked).toEqual(["blob:1"]);
  });

  it("are none when the storage is off, and the error is told", async () => {
    const errors: unknown[] = [];
    const library = fakeLibrary();
    vi.spyOn(library, "list").mockRejectedValue(new Error("private browsing"));
    const own = fakeOwn(library, (e) => errors.push(e));

    await own.load();

    expect(own.get()).toEqual({ loaded: true, images: [] });
    expect(errors).toHaveLength(1);
  });
});

describe("own images among the settings", () => {
  it("come after the GM's, and one missing in this browser counts as none", async () => {
    // Arrange: chosen on another computer.
    const settings = fakeSettings();
    const read = registerSettings(settings, fakeSources());
    settings.store("image", "own:elsewhere");
    expect(read.image.get()).toBe("own:elsewhere");

    // Act
    await read.loadOwn();
    await read.keepImage();

    // Assert: the default here, still the player's choice over there.
    expect(read.image.get()).toBe(PRESET_IMAGES[0]?.path);
    expect(settings.get(MODULE_ID, "image")).toBe("own:elsewhere");
    await read.addOwn([file("a.png"), file("b.png")]);
    expect(
      read.images
        .get()
        .slice(-2)
        .map((i) => i.path),
    ).toEqual(["own:id1", "own:id2"]);
    expect(read.image.get()).toBe("own:id2");
  });

  it("stay in use when the GM stops them, until another is picked", async () => {
    // Arrange
    const rule = fakeRule();
    const read = registerSettings(
      fakeSettings(),
      fakeSources({ ownAllowed: rule }),
    );
    await read.set("customImage", "https://example.com/a.png");
    await read.addOwn([file("a.png"), file("b.png")]);
    let told = 0;
    read.images.subscribe(() => (told += 1));

    // Act
    await rule.set(false);

    // Assert
    expect(told).toBe(1);
    expect(read.image.get()).toBe("own:id2");
    expect(read.images.get().map((i) => i.path)).toEqual([
      "own:id2",
      ...PRESET_IMAGES.map((i) => i.path),
    ]);
    await read.set("image", PRESET_IMAGES[1]?.path);
    expect(read.images.get()).toHaveLength(PRESET_IMAGES.length);
  });

  it("are never sent before the player picked one", async () => {
    const gallery = fakeGallery();
    const read = registerSettings(
      fakeSettings(),
      fakeSources({ gallery, own: fakeOwn(fakeLibrary([STORED])) }),
    );
    await gallery.edit((g) => g.map((group) => ({ ...group, shown: false })));

    await read.loadOwn();

    expect(read.images.get().map((i) => i.path)).toContain("own:old");
    expect(read.image.get()).toBe(PRESET_IMAGES[0]?.path);
  });

  it("can't be added while the GM stops them", async () => {
    const own = fakeOwn();
    const read = registerSettings(
      fakeSettings(),
      fakeSources({ own, ownAllowed: fakeRule(false) }),
    );

    await read.addOwn([file("a.png")]);

    expect(own.get().images).toEqual([]);
  });

  it("don't count an address the gallery offers as the player's", async () => {
    const read = registerSettings(fakeSettings(), fakeSources());
    const night = PRESET_IMAGES[1]?.path;
    await read.set("customImage", night);
    await read.set("image", night);

    expect(read.isOwn.get()).toBe(false);
  });

  it("forget an address too", async () => {
    const settings = fakeSettings();
    const read = registerSettings(settings, fakeSources());
    await read.set("customImage", "https://example.com/a.png");
    await read.set("image", "https://example.com/a.png");
    expect(read.isOwn.get()).toBe(true);

    await read.removeOwn();

    expect(settings.get(MODULE_ID, "customImage")).toBe("");
    expect(read.isOwn.get()).toBe(false);
    // Nothing of the player's in use: nothing to remove.
    await read.removeOwn();
    expect(read.images.get()).toHaveLength(PRESET_IMAGES.length);
  });
});

describe("asking for files", () => {
  // happy-dom has no user activation.
  beforeEach(() => {
    vi.stubGlobal("navigator", { userActivation: { isActive: false } });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const ask = async (event: string): Promise<readonly File[]> => {
    const input = document.createElement("input");
    vi.spyOn(input, "click").mockImplementation(() => {
      input.dispatchEvent(new Event(event));
    });
    vi.spyOn(document, "createElement").mockReturnValueOnce(input);
    const files = await askFiles([document]);
    expect(input).toMatchObject({
      type: "file",
      accept: "image/*",
      multiple: true,
    });
    return files;
  };

  it("asks in the window the player clicked in", () => {
    const other = document.implementation.createHTMLDocument();
    const create = vi.spyOn(other, "createElement");
    Object.defineProperty(other, "defaultView", {
      value: { navigator: { userActivation: { isActive: true } } },
    });

    void askFiles([document, other]);

    expect(create).toHaveBeenCalledWith("input");
  });

  it("gives none when closed or when nothing was chosen", async () => {
    expect(await ask("cancel")).toEqual([]);
    expect(await ask("change")).toEqual([]);
  });
});
