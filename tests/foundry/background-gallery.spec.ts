// The GM's gallery of camera backgrounds, in the local Foundry world with
// the dock: a GM adds a folder and shows it; a player who may not browse
// files picks from it. No call is needed, so no service runs.
import { expect, type Page, test } from "@playwright/test";
import { configureWorld, openGm, openPlayer, type Player } from "./world.ts";

test.describe.configure({ mode: "serial" });

const MODULE = "modular-av-cam-background";
const FOLDER = "worlds/modular-av-test/mav_gallery_test";

let open: Player[] = [];

const track = (player: Player): Player => {
  open = [...open, player];
  return player;
};

/** The world's gallery and the player's image, as before any test. */
const forget = (player: Player, key: string, value: unknown): Promise<void> =>
  player.run(
    async (_api, game, a) => {
      await game.settings.set(a.module, a.key, a.value);
    },
    { module: MODULE, key, value },
  );

test.beforeAll(async ({ browser }) => {
  await configureWorld(browser, "p2p", "dock");
});

test.afterAll(async ({ browser }) => {
  const gm = await openGm(browser);
  await forget(gm, "gallery", []);
  await forget(gm, "playersOwnImages", true);
  const player = await openPlayer(browser, "Player4");
  await forget(player, "image", "");
  await Promise.all([gm.close(), player.close()]);
  await configureWorld(browser, "livekit", "foundry");
});

test.afterEach(async () => {
  await Promise.all(open.map((p) => p.close()));
  open = [];
});

/** Two pictures in a folder of the world, made once. */
const makeFolder = (gm: Player): Promise<void> =>
  gm.page.evaluate(async (folder) => {
    interface Picker {
      browse(source: string, target: string): Promise<unknown>;
      createDirectory(source: string, target: string): Promise<unknown>;
      upload(
        source: string,
        path: string,
        file: File,
        body: object,
        options: object,
      ): Promise<unknown>;
    }
    const picker = (
      globalThis as unknown as {
        foundry: {
          applications: { apps: { FilePicker: { implementation: Picker } } };
        };
      }
    ).foundry.applications.apps.FilePicker.implementation;
    await picker
      .browse("data", folder)
      .catch(() => picker.createDirectory("data", folder));
    for (const [name, color] of [
      ["old street.png", "#b5723a"],
      ["tomb.png", "#3c5a78"],
    ] as const) {
      const canvas = document.createElement("canvas");
      canvas.width = 160;
      canvas.height = 120;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no canvas");
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 160, 120);
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve);
      });
      if (!blob) throw new Error("no picture");
      await picker.upload(
        "data",
        folder,
        new File([blob], name, { type: "image/png" }),
        {},
        { notify: false },
      );
    }
  }, FOLDER);

async function videoTab(page: Page) {
  await page.locator(".mav-dock-settings").click();
  const window = page.locator("#modular-av-settings");
  await window.getByRole("tab", { name: "Video" }).click();
  return window;
}

test("a GM shows a folder of backgrounds to players who can't browse files", async ({
  browser,
}) => {
  // Arrange: the player's list is open while the GM works.
  const gm = track(await openGm(browser));
  await makeFolder(gm);
  await forget(gm, "gallery", []);
  const player = track(await openPlayer(browser, "Player4"));
  await forget(player, "image", "");
  const settings = await videoTab(player.page);
  await expect(
    settings.getByRole("button", { name: "Background gallery" }),
  ).toHaveCount(0);
  await settings.getByRole("button", { name: "Replace", exact: true }).click();
  const images = settings.getByRole("radiogroup", {
    name: "Background image",
  });
  await expect(images.getByRole("radio")).toHaveCount(5);

  await expect(settings.getByLabel("Background quality")).toHaveValue(
    "standard",
  );

  // Act: add the folder in Foundry's file browser.
  await (
    await videoTab(gm.page)
  )
    .getByRole("button", { name: "Background gallery" })
    .click();
  const gallery = gm.page.locator(`#${MODULE}-gallery`);
  await gallery.getByRole("button", { name: "Add a folder" }).click();
  const files = gm.page.locator("form.application.file-picker, #file-picker");
  await files.locator('input[name="file"]').fill(FOLDER);
  await files.locator('button[type="submit"]').click();

  // Assert: hidden from the player until the GM shows it.
  const group = gallery.getByRole("region", { name: "mav gallery test" });
  await expect(group.getByRole("button", { pressed: true })).toHaveCount(2);
  await expect(images.getByRole("radio")).toHaveCount(5);
  await group.getByRole("switch").click();
  const offered = images.getByRole("group", { name: "mav gallery test" });
  await expect(offered.getByRole("radio")).toHaveCount(2);
  await expect
    .poll(() =>
      offered
        .locator("img")
        .first()
        .evaluate((img: HTMLImageElement) => img.naturalWidth),
    )
    .toBe(160);

  // The player's pick stays when the GM hides it.
  await offered.getByRole("radio", { name: "old street" }).click();
  await gm.page.screenshot({ path: test.info().outputPath("gm.png") });
  await player.page.screenshot({ path: test.info().outputPath("player.png") });
  await group.getByRole("button", { name: "Players see old street" }).click();
  await expect(offered.getByRole("radio")).toHaveCount(1);
  await expect(
    images
      .getByRole("group", { name: "In use" })
      .getByRole("radio", { name: "old street" }),
  ).toBeChecked();

  // Foundry refuses a player who tries to write the gallery.
  await expect(forget(player, "gallery", [])).rejects.toThrow();
});

test("a player adds an image from their computer, until the GM says no", async ({
  browser,
}) => {
  // Arrange
  const gm = track(await openGm(browser));
  await forget(gm, "gallery", []);
  await forget(gm, "playersOwnImages", true);
  const player = track(await openPlayer(browser, "Player4"));
  await forget(player, "image", "");
  const settings = await videoTab(player.page);
  await settings.getByRole("button", { name: "Replace", exact: true }).click();
  const images = settings.getByRole("radiogroup", { name: "Background image" });
  const own = images.getByRole("group", { name: "Your own" });
  const add = settings.getByRole("button", { name: "Add from your computer" });
  const picture = Buffer.from(
    await player.page.evaluate(async () => {
      const canvas = new OffscreenCanvas(320, 240);
      canvas.getContext("2d")?.fillRect(0, 0, 320, 240);
      const blob = await canvas.convertToBlob();
      return [...new Uint8Array(await blob.arrayBuffer())];
    }),
  );
  const file = (name: string) => ({
    name,
    mimeType: "image/png",
    buffer: picture,
  });

  // Act
  const chooser = player.page.waitForEvent("filechooser");
  await add.click();
  await (await chooser).setFiles([file("my attic.png"), file("cellar.png")]);

  // Assert: both there, the last in use, and drawn from this browser.
  await expect(own.getByRole("radio")).toHaveCount(2);
  await expect(own.getByRole("radio", { name: "cellar" })).toBeChecked();
  await expect(own.locator("img").first()).toHaveAttribute("src", /^blob:/);
  await expect(images.getByRole("radio", { checked: true })).toHaveCount(1);
  await player.page.screenshot({ path: test.info().outputPath("own.png") });
  await settings.getByRole("button", { name: "Remove this image" }).click();
  await expect(own.getByRole("radio")).toHaveCount(1);
  await own.getByRole("radio", { name: "my attic" }).click();

  // The GM's rule: nothing more is added, what is in use stays.
  await (
    await videoTab(gm.page)
  )
    .getByRole("button", { name: "Background gallery" })
    .click();
  await gm.page.getByLabel("Players can use their own images").uncheck();
  await expect(add).toBeHidden();
  await gm.page.screenshot({ path: test.info().outputPath("rule.png") });
  await expect(own).toHaveCount(0);
  await expect(
    images
      .getByRole("group", { name: "In use" })
      .getByRole("radio", { name: "my attic" }),
  ).toBeChecked();
  await expect(forget(player, "playersOwnImages", true)).rejects.toThrow();
});
