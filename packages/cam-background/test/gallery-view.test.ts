// @vitest-environment happy-dom
import { FakeApplicationV2 } from "@modular-av/testing";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GalleryContext } from "../src/gallery/context.ts";
import {
  type FolderPicker,
  listImages,
  pickFolder,
} from "../src/gallery/folders.ts";
import { registerGalleryMenu } from "../src/gallery/menu.ts";
import { type GalleryFolder, MAX_IMAGES } from "../src/gallery/model.ts";
import { renderGallery } from "../src/gallery/view.ts";
import { createGalleryWindow } from "../src/gallery/window.ts";
import { MODULE_ID } from "../src/settings.ts";
import { fakeGallery, fakeRule } from "./fakes.ts";

afterEach(() => {
  document.body.replaceChildren();
});

const CAIRO: GalleryFolder = { source: "data", path: "art/cairo" };
const settle = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 0));

function setup(files: Readonly<Record<string, readonly string[]>> = {}) {
  let picks: GalleryFolder[] = [CAIRO];
  let folders: Readonly<Record<string, readonly string[]>> = {
    "art/cairo": ["art/cairo/street.webp", "art/cairo/tomb.webp"],
    ...files,
  };
  const store = fakeGallery();
  const rule = fakeRule();
  const errors: unknown[] = [];
  let ids = 0;
  const ctx: GalleryContext = {
    store,
    rule,
    t: (key, data) => [key, ...Object.values(data ?? {})].join(" "),
    text: (label) => label,
    url: (path) => `/${path}`,
    pickFolder: () => {
      const [next, ...rest] = picks;
      picks = rest;
      return next ? Promise.resolve(next) : Promise.reject(new Error("none"));
    },
    listImages: (folder) => {
      const found = folders[folder.path];
      return found
        ? Promise.resolve(found)
        : Promise.reject(new Error("no such folder"));
    },
    newId: () => `g${String((ids += 1))}`,
    onError: (error) => errors.push(error),
  };
  const view = renderGallery(ctx, document);
  document.body.append(view.element);
  const find = (selector: string): HTMLElement => {
    const found = view.element.querySelector<HTMLElement>(selector);
    if (!found) throw new Error(`no ${selector}`);
    return found;
  };
  return {
    store,
    rule,
    view,
    errors,
    find,
    key: (key: string) => find(`[data-key="${key}"]`),
    click: async (selector: string): Promise<void> => {
      find(selector).click();
      await settle();
    },
    alert: () => find('[role="alert"]').textContent,
    names: () =>
      [...view.element.querySelectorAll("section")].map((s) =>
        s.getAttribute("aria-label"),
      ),
    picks: (next: GalleryFolder[]) => {
      picks = next;
    },
    folders: (next: typeof folders) => {
      folders = next;
    },
  };
}

describe("the GM's gallery", () => {
  it("adds a folder, hidden, which one switch shows", async () => {
    const { click, names, store, key } = setup();

    await click(".mav-gallery-add");

    expect(names()[0]).toBe("cairo");
    expect(key("g1:shown").getAttribute("aria-checked")).toBe("false");
    await click('[data-key="g1:shown"]');
    expect(key("g1:shown").getAttribute("aria-checked")).toBe("true");
    expect(store.get()[0]?.shown).toBe(true);
  });

  it("hides and shows one image, keeping the keyboard on it", async () => {
    const { click, key } = setup();
    await click(".mav-gallery-add");
    const image = '[data-key="g1:image:art/cairo/street.webp"]';
    key("g1:image:art/cairo/street.webp").focus();

    await click(image);

    const again = key("g1:image:art/cairo/street.webp");
    expect(again.getAttribute("aria-pressed")).toBe("false");
    expect(document.activeElement).toBe(again);
  });

  it("waits for a name to be typed before showing another GM's change", async () => {
    // Arrange
    const { click, key, names, store } = setup();
    await click(".mav-gallery-add");
    const input = key("g1:name") as HTMLInputElement;
    input.focus();
    input.value = "  Cairo at night ";

    // Act: another GM shows the group meanwhile.
    await store.edit((gallery) => gallery.map((g) => ({ ...g, shown: true })));
    expect(key("g1:name")).toBe(input);
    expect(key("g1:shown").getAttribute("aria-checked")).toBe("false");
    input.dispatchEvent(new Event("change"));
    input.blur();
    await settle();

    // Assert: both are there.
    expect(names()[0]).toBe("Cairo at night");
    expect(key("g1:shown").getAttribute("aria-checked")).toBe("true");
  });

  it("doesn't take a button away while it is pressed", async () => {
    const { click, key, store } = setup();
    await click(".mav-gallery-add");
    const button = key("g1:shown");
    const press = (type: string): boolean =>
      button.dispatchEvent(new Event(type, { bubbles: true }));

    press("pointerdown");
    await store.edit((gallery) =>
      gallery.map((g) => (g.id === "foundry" ? { ...g, shown: false } : g)),
    );
    expect(key("g1:shown")).toBe(button);
    press("pointerup");
    button.click();
    await settle();

    expect(key("g1:shown").getAttribute("aria-checked")).toBe("true");
    expect(key("foundry:shown").getAttribute("aria-checked")).toBe("false");
  });

  it("lets the GM stop players' own images, and follows another GM", async () => {
    const { alert, find, rule } = setup();
    const box = find(".mav-gallery-rule input") as HTMLInputElement;
    expect(box.checked).toBe(true);

    box.click();
    await settle();
    expect([rule.get(), box.checked]).toEqual([false, false]);

    await rule.set(true);
    expect(box.checked).toBe(true);

    // Refused: said so, and shown as it still is.
    vi.spyOn(rule, "set").mockRejectedValue(new Error("refused"));
    box.click();
    await settle();
    expect([box.checked, alert()]).toEqual([true, "failed"]);
  });

  it("keeps the keyboard in the list when a group is removed", async () => {
    const { click, key } = setup();
    await click(".mav-gallery-add");
    key("g1:remove").focus();

    await click('[data-key="g1:remove"]');

    expect(document.activeElement).toBe(key("built-in:fold"));
  });

  it("finds new images in a folder, hidden", async () => {
    const { click, folders, key } = setup();
    await click(".mav-gallery-add");
    folders({ "art/cairo": ["art/cairo/street.webp", "art/cairo/new.webp"] });

    await click('[data-key="g1:refresh"]');

    expect(
      key("g1:image:art/cairo/new.webp").getAttribute("aria-pressed"),
    ).toBe("false");
    expect(
      key("g1:image:art/cairo/street.webp").getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("says when a folder is gone, and takes where it is now", async () => {
    const { alert, click, errors, folders, picks, store } = setup();
    await click(".mav-gallery-add");
    folders({ "maps/cairo": ["maps/cairo/street.webp"] });

    await click('[data-key="g1:refresh"]');
    expect(alert()).toBe("noFolder art/cairo");
    expect(errors).toHaveLength(1);
    expect(store.get()[0]?.images).toHaveLength(2);

    picks([{ source: "data", path: "maps/cairo" }]);
    await click('[data-key="g1:locate"]');
    expect(alert()).toBe("");
    expect(store.get()[0]).toMatchObject({
      folder: { path: "maps/cairo" },
      images: [{ path: "maps/cairo/street.webp", shown: true }],
    });
  });

  it("doesn't add a folder twice", async () => {
    const { alert, click, picks, names } = setup();
    await click(".mav-gallery-add");
    picks([CAIRO]);

    await click(".mav-gallery-add");

    expect(alert()).toBe("alreadyThere");
    expect(names()).toHaveLength(3);
  });

  it("says when a folder has more images than it uses, or none", async () => {
    const many = Array.from(
      { length: MAX_IMAGES + 1 },
      (_, i) => `art/cairo/${String(i)}.png`,
    );
    const { alert, click, folders, find } = setup({ "art/cairo": many });
    await click(".mav-gallery-add");
    expect(alert()).toBe(`cut ${String(MAX_IMAGES)}`);

    folders({ "art/cairo": [] });
    await click('[data-key="g1:refresh"]');
    expect(find(".mav-gallery-empty").textContent).toBe("empty");
  });

  it("removes a folder and folds a group", async () => {
    const { click, key, names } = setup();
    await click(".mav-gallery-add");

    await click('[data-key="g1:fold"]');
    expect(key("g1:fold").getAttribute("aria-expanded")).toBe("false");
    await click('[data-key="g1:fold"]');
    expect(key("g1:fold").getAttribute("aria-expanded")).toBe("true");
    await click('[data-key="g1:remove"]');

    expect(names()).toHaveLength(2);
  });

  it("offers no rename or removal of the presets", () => {
    const { view } = setup();
    expect(view.element.querySelectorAll("section input")).toHaveLength(0);
    expect(view.element.querySelectorAll('[data-key$=":remove"]')).toHaveLength(
      0,
    );
  });

  it("says so when saving fails", async () => {
    const { alert, click, store, errors } = setup();
    const failure = new Error("refused");
    vi.spyOn(store, "edit").mockRejectedValue(failure);

    await click('[data-key="foundry:shown"]');

    expect(alert()).toBe("failed");
    expect(errors).toEqual([failure]);
  });

  it("stops following the gallery once closed", async () => {
    const { store, view, key } = setup();
    view.dispose();

    await store.edit((gallery) => gallery.map((g) => ({ ...g, shown: false })));

    expect(key("foundry:shown").getAttribute("aria-checked")).toBe("true");
  });
});

describe("Foundry's file browser", () => {
  const picker = (
    answer: (config: {
      callback: (path: string, picker: object) => void;
    }) => Promise<unknown>,
    files: readonly string[] = [],
  ) => {
    const browse = vi.fn(() => Promise.resolve({ files }));
    const Picker = class {
      static browse = browse;
      private readonly config: Parameters<typeof answer>[0];
      constructor(config: Parameters<typeof answer>[0]) {
        this.config = config;
      }
      render = (): Promise<unknown> => answer(this.config);
    };
    return { Picker: Picker as unknown as FolderPicker, browse };
  };

  it("gives the folder with its source, and the bucket on S3", async () => {
    const data = picker(({ callback }) => {
      callback("art/cairo/", { activeSource: "data", source: { bucket: "" } });
      return Promise.resolve();
    });
    const s3 = picker(({ callback }) => {
      callback("cairo", { activeSource: "s3", source: { bucket: "b" } });
      return Promise.resolve();
    });

    expect(await pickFolder(data.Picker, "")).toEqual(CAIRO);
    expect(await pickFolder(s3.Picker, "")).toEqual({
      source: "s3",
      path: "cairo",
      bucket: "b",
    });
  });

  it("rejects when it can't open", async () => {
    const { Picker } = picker(() => Promise.reject(new Error("no")));
    await expect(pickFolder(Picker, "")).rejects.toThrow("no");
  });

  it("lists a folder's images by name, numbers in order", async () => {
    const { Picker, browse } = picker(
      () => Promise.resolve(),
      ["a/10.png", "a/2.png"],
    );

    expect(await listImages(Picker, CAIRO)).toEqual(["a/2.png", "a/10.png"]);
    expect(browse).toHaveBeenCalledWith("data", "art/cairo", {
      extensions: expect.arrayContaining([".webp", ".png"]) as unknown,
    });
  });
});

describe("the gallery's window", () => {
  it("fills once, loads its styles once, and lets go when closed", async () => {
    const dispose = vi.fn();
    const fill = vi.fn((doc: Document) => ({
      element: doc.createElement("div"),
      dispose,
    }));
    const window = createGalleryWindow(FakeApplicationV2, {
      title: "Background gallery",
      stylesheet: "/gallery.css",
      fill,
    }) as unknown as FakeApplicationV2;

    await window.render({ force: true });
    await window.render({ force: true });
    expect(fill).toHaveBeenCalledOnce();
    expect(document.querySelectorAll('link[href="/gallery.css"]')).toHaveLength(
      1,
    );

    await window.close();
    expect(dispose).toHaveBeenCalledOnce();
  });

  it("opens from Foundry's module settings, for GMs", async () => {
    const open = vi.fn();
    const registerMenu = vi.fn();
    registerGalleryMenu({
      settings: { registerMenu },
      base: FakeApplicationV2,
      open,
    });
    const [id, key, menu] = registerMenu.mock.calls[0] as [
      string,
      string,
      { restricted: boolean; type: new () => { render(): Promise<unknown> } },
    ];

    await new menu.type().render();

    expect([id, key, menu.restricted]).toEqual([MODULE_ID, "gallery", true]);
    expect(open).toHaveBeenCalledOnce();
  });
});
