import { describe, expect, it } from "vitest";
import {
  addFolder,
  refreshFolder,
  relocateFolder,
  removeGroup,
  renameGroup,
  showGroup,
  showImage,
} from "../src/gallery/edit.ts";
import {
  type GalleryGroup,
  groupChoices,
  MAX_IMAGES,
  readGallery,
  storedGallery,
} from "../src/gallery/model.ts";
import { registerGallery } from "../src/gallery/store.ts";
import { PRESET_IMAGES } from "../src/presets.ts";

const CAIRO = { source: "data", path: "backgrounds/act2_cairo" };
const FILES = [
  "backgrounds/act2_cairo/old_street.webp",
  "backgrounds/act2_cairo/Caf%C3%A9.png",
];

const withCairo = (): readonly GalleryGroup[] =>
  addFolder(readGallery([]), { id: "g1", folder: CAIRO, files: FILES });

const paths = (groups: readonly GalleryGroup[]): readonly string[] =>
  groupChoices(groups).map((c) => c.path);

describe("the gallery", () => {
  it("shows the built-in images and Foundry's until a GM changes it", () => {
    const gallery = readGallery([]);

    expect(gallery.map((g) => [g.id, g.shown])).toEqual([
      ["built-in", true],
      ["foundry", true],
    ]);
    expect(paths(gallery)).toEqual(PRESET_IMAGES.map((i) => i.path));
  });

  it("adds a folder first, hidden, with its images ready to show", () => {
    const gallery = withCairo();

    expect(gallery[0]).toMatchObject({
      id: "g1",
      name: "act2 cairo",
      shown: false,
      images: [
        { label: "old street", shown: true },
        { label: "Café", shown: true },
      ],
    });
    expect(paths(gallery)).not.toContain(FILES[0]);
    expect(paths(showGroup(gallery, "g1", true)).slice(0, 2)).toEqual(FILES);
  });

  it("hides one image, which stays hidden while its group is hidden and shown", () => {
    const file = FILES[0] ?? "";
    const hidden = showImage(
      showGroup(withCairo(), "g1", true),
      "g1",
      file,
      false,
    );

    const again = showGroup(showGroup(hidden, "g1", false), "g1", true);

    expect(paths(again)).not.toContain(file);
    expect(paths(again)).toContain(FILES[1]);
  });

  it("survives being saved and read back", () => {
    const changed = showImage(
      showGroup(renameGroup(withCairo(), "g1", "Cairo"), "foundry", false),
      "built-in",
      PRESET_IMAGES[0]?.path ?? "",
      false,
    );

    const stored: unknown = JSON.parse(JSON.stringify(storedGallery(changed)));

    expect(readGallery(stored)).toEqual(changed);
  });

  it("goes back to the folder's name when a group's is emptied", () => {
    const named = renameGroup(withCairo(), "g1", "  Cairo ");
    expect(named[0]?.name).toBe("Cairo");
    expect(renameGroup(named, "g1", " ")[0]?.name).toBe("act2 cairo");
  });

  it("hides images found later, and drops those gone", () => {
    const gallery = showGroup(withCairo(), "g1", true);
    const found = "backgrounds/act2_cairo/tomb.webp";

    const next = refreshFolder(gallery, "g1", [FILES[1] ?? "", found]);

    expect(next[0]?.images.map((i) => [i.path, i.shown])).toEqual([
      [FILES[1], true],
      [found, false],
    ]);
  });

  it("keeps the name and what was hidden when a group's folder moved", () => {
    const gallery = showImage(
      renameGroup(withCairo(), "g1", "Cairo"),
      "g1",
      FILES[0] ?? "",
      false,
    );

    const moved = relocateFolder(
      gallery,
      "g1",
      { source: "data", path: "art/cairo" },
      ["art/cairo/old_street.webp", "art/cairo/Caf%C3%A9.png"],
    );

    expect(moved[0]).toMatchObject({
      name: "Cairo",
      folder: { path: "art/cairo" },
      images: [
        { path: "art/cairo/old_street.webp", shown: false },
        { path: "art/cairo/Caf%C3%A9.png", shown: true },
      ],
    });
  });

  it("removes a folder, never the built-in groups", () => {
    const gallery = withCairo();

    expect(removeGroup(gallery, "g1").map((g) => g.id)).toEqual([
      "built-in",
      "foundry",
    ]);
    expect(removeGroup(gallery, "built-in")).toEqual(gallery);
  });

  it("keeps no more images of a folder than every player's page can take", () => {
    const files = Array.from(
      { length: MAX_IMAGES + 5 },
      (_, i) => `a/${String(i)}.png`,
    );

    const gallery = addFolder([], { id: "g", folder: CAIRO, files });

    expect(gallery[0]?.images).toHaveLength(MAX_IMAGES);
  });

  it.each([
    null,
    "x",
    [null, 3, { id: 4 }, { id: "g", shown: true }],
    [{ id: "g", folder: { source: "data" }, files: ["a.png"] }],
  ])("reads what isn't a gallery as the default: %j", (value) => {
    expect(readGallery(value)).toEqual(readGallery([]));
  });

  it("names a file whose address isn't well encoded as it is", () => {
    const gallery = addFolder([], {
      id: "g",
      folder: CAIRO,
      files: ["a/100%.png"],
    });
    expect(gallery[0]?.images[0]?.label).toBe("100%");
  });

  it("never leaves an image without a name", () => {
    const gallery = addFolder([], {
      id: "g",
      folder: CAIRO,
      files: ["a/_.png", "a/%20.jpg"],
    });
    expect(gallery[0]?.images.map((i) => i.label)).toEqual([
      "_.png",
      "%20.jpg",
    ]);
  });
});

describe("the gallery's world setting", () => {
  it("saves quick edits one after the other, and goes on after a failure", async () => {
    // Arrange: a server that answers later, and refuses the second save.
    let value: unknown = [];
    let saves = 0;
    let onChange: () => void = () => undefined;
    const store = registerGallery({
      register(_module, _key, data) {
        onChange = (data as { onChange: () => void }).onChange;
      },
      get: () => value,
      async set(_module, _key, next) {
        saves += 1;
        const refused = saves === 2;
        await new Promise((resolve) => setTimeout(resolve, 1));
        if (refused) throw new Error("refused");
        value = next;
        onChange();
        return next;
      },
    });
    const [study, night, forest] = PRESET_IMAGES.map((i) => i.path);
    const hide = (path: string | undefined): Promise<void> =>
      store.edit((g) => showImage(g, "built-in", path ?? "", false));

    // Act
    const results = await Promise.allSettled([
      hide(study),
      hide(night),
      hide(forest),
    ]);

    // Assert
    expect(results.map((r) => r.status)).toEqual([
      "fulfilled",
      "rejected",
      "fulfilled",
    ]);
    expect(store.get()[0]?.images.map((i) => i.shown)).toEqual([
      false,
      true,
      false,
    ]);
  });
});
