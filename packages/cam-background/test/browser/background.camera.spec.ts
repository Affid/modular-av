import type { AVState } from "@modular-av/api";
import type {} from "@modular-av/testing/harness";
import { fileURLToPath } from "node:url";
import { expect, type Page, test } from "@playwright/test";
import type * as LibraryModule from "../../src/own/library.ts";

/** Served by the harness's Vite, as the module's own import is. */
const LIBRARY = `/@fs${fileURLToPath(new URL("../../src/own/library.ts", import.meta.url))}`;

/**
 * The module in the harness with the core and the mock service, on the
 * generated camera (a person before a bookshelf; scripts/foundry/
 * fake-camera.ts): what is sent is the effect's, with the shelf blurred.
 */

interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

interface Regions {
  readonly shelf: readonly Box[];
  readonly face: readonly Box[];
}

/** Regions of the generated camera: the bookshelf beside the person, the face. */
const REGIONS: Regions = {
  shelf: [
    { x: 10, y: 90, width: 100, height: 160 },
    { x: 530, y: 90, width: 100, height: 160 },
  ],
  face: [{ x: 290, y: 170, width: 60, height: 70 }],
};

/** Mean luma gradient in each kind of region of one frame of `source`. */
function detail(
  page: Page,
  source: "sent" | "raw",
): Promise<Record<keyof Regions, number>> {
  return page.evaluate(
    async ({ from, regions }) => {
      type Processor = new (init: { track: MediaStreamTrack }) => {
        readable: ReadableStream<VideoFrame>;
      };
      const track =
        from === "sent"
          ? window.harness?.pipeline?.track("camera")
          : (
              await navigator.mediaDevices.getUserMedia({ video: true })
            ).getVideoTracks()[0];
      if (!track) throw new Error(`no ${from} camera`);
      const Processor = (
        globalThis as unknown as { MediaStreamTrackProcessor: Processor }
      ).MediaStreamTrackProcessor;
      const reader = new Processor({
        track: track.clone(),
      }).readable.getReader();
      // Skip a few frames: the first can predate the effect's mask.
      let frame: VideoFrame | undefined;
      for (let i = 0; i < 5; i += 1) {
        frame?.close();
        frame = (await reader.read()).value;
      }
      await reader.cancel();
      if (!frame) throw new Error("no frame");
      const canvas = new OffscreenCanvas(640, 480);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no 2d context");
      ctx.drawImage(frame, 0, 0, 640, 480);
      frame.close();
      const measure = (r: {
        x: number;
        y: number;
        width: number;
        height: number;
      }): number => {
        const { data } = ctx.getImageData(r.x, r.y, r.width, r.height);
        const luma = (i: number): number =>
          0.299 * (data[i] ?? 0) +
          0.587 * (data[i + 1] ?? 0) +
          0.114 * (data[i + 2] ?? 0);
        let sum = 0;
        for (let y = 0; y < r.height - 1; y += 1)
          for (let x = 0; x < r.width - 1; x += 1) {
            const i = (y * r.width + x) * 4;
            sum +=
              Math.abs(luma(i) - luma(i + 4)) +
              Math.abs(luma(i) - luma(i + r.width * 4));
          }
        return sum / ((r.width - 1) * (r.height - 1));
      };
      const mean = (
        list: readonly {
          x: number;
          y: number;
          width: number;
          height: number;
        }[],
      ): number =>
        list.reduce((total, r) => total + measure(r), 0) / list.length;
      return { shelf: mean(regions.shelf), face: mean(regions.face) };
    },
    { from: source, regions: REGIONS },
  );
}

const state = (page: Page): Promise<AVState> =>
  page.evaluate(() => {
    const api = window.harness?.client.game.modules.get("modular-av")?.api as
      { state: { get(): AVState } } | undefined;
    if (!api) throw new Error("no core API");
    return api.state.get();
  });

const setEffect = (page: Page, id: string, on: boolean): Promise<void> =>
  page.evaluate(
    ({ effect, enabled }) =>
      (
        window.harness?.client.game.modules.get("modular-av")?.api as {
          commands: {
            setEffectEnabled(id: string, on: boolean): Promise<void>;
          };
        }
      ).commands.setEffectEnabled(effect, enabled),
    { effect: id, enabled: on },
  );

test("blur sends the camera with the shelf behind the person blurred and the face kept", async ({
  page,
}) => {
  // Arrange
  await page.goto("/?module=cam-background&service=mock");
  await page.waitForFunction(() => window.harness !== undefined);
  await expect
    .poll(() =>
      page.evaluate(() => window.harness?.pipeline?.published().camera?.id),
    )
    .toBeTruthy();
  const raw = await detail(page, "raw");

  // Act
  await setEffect(page, "background-blur", true);

  // Assert
  await expect
    .poll(
      async () => (await state(page)).local.effects["background-blur"]?.status,
      {
        timeout: 30_000,
      },
    )
    .toBe("running");
  // Running, then sent once the core's watchdog saw its frames.
  await expect
    .poll(async () => (await state(page)).local.cameraHold)
    .toBeNull();
  const sent = await detail(page, "sent");
  test.info().annotations.push({
    type: "detail",
    description: `shelf ${raw.shelf.toFixed(1)} → ${sent.shelf.toFixed(1)}, face ${raw.face.toFixed(1)} → ${sent.face.toFixed(1)}`,
  });
  expect(sent.shelf).toBeLessThan(raw.shelf * 0.4);
  expect(sent.face).toBeGreaterThan(raw.face * 0.6);
});

test("an own image from the computer replaces the background, and is there after a reload", async ({
  page,
}) => {
  // Arrange: a photo larger than any camera.
  await page.goto("/?module=cam-background&service=mock");
  await page.waitForFunction(() => window.harness !== undefined);
  const owner = await page.evaluate(() => {
    const { game } = globalThis as unknown as {
      game: { world: { id: string }; userId: string | null };
    };
    return `${game.world.id}.${game.userId ?? ""}`;
  });
  const stored = await page.evaluate(
    async ({ path, owner }) => {
      const { openLibrary, prepareImage } = (await import(
        path
      )) as typeof LibraryModule;
      const canvas = new OffscreenCanvas(4000, 1000);
      canvas.getContext("2d")?.fillRect(0, 0, 4000, 1000);
      const photo = await canvas.convertToBlob();
      const image = await prepareImage(new File([photo], "my_attic.png"));
      const { width, height } = await createImageBitmap(image.blob);
      const library = openLibrary(owner);
      await openLibrary("someone.else").add({ ...image, id: "theirs" });
      await library.add({ ...image, id: "first" });
      await library.add({ ...image, id: "second" });
      await library.remove("first");
      const text = new File(["not an image"], "notes.txt");
      const refused = await prepareImage(text).then(
        () => null,
        (error: unknown) => (error as Error).name,
      );
      const ids = (await library.list()).map((i) => i.id);
      return { width, height, refused, ids };
    },
    { path: LIBRARY, owner },
  );
  expect(stored).toEqual({
    width: 1920,
    height: 480,
    refused: "ImageLoadError",
    ids: ["second"],
  });

  // Act
  await page.reload();
  await page.waitForFunction(() => window.harness !== undefined);
  await page.evaluate(() =>
    (
      window.harness?.client.game.modules.get("modular-av")?.api as {
        settings: {
          set(module: string, key: string, value: unknown): Promise<void>;
        };
      }
    ).settings.set("modular-av-cam-background", "image", "own:second"),
  );
  await setEffect(page, "background-replace", true);

  // Assert: the plain picture is behind the person, not the shelf.
  await expect
    .poll(
      async () =>
        (await state(page)).local.effects["background-replace"]?.status,
      { timeout: 30_000 },
    )
    .toBe("running");
  await expect
    .poll(async () => (await state(page)).local.cameraHold)
    .toBeNull();
  const raw = await detail(page, "raw");
  const sent = await detail(page, "sent");
  expect(sent.shelf).toBeLessThan(raw.shelf * 0.2);
  expect(sent.face).toBeGreaterThan(raw.face * 0.6);
});
