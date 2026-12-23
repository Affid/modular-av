// The scattered layout in a real browser: where tiles go, how they move,
// and that Foundry's controls stay clear. The harness has none of
// Foundry's interface, so the tests add stand-ins with Foundry's ids.
import type {} from "@modular-av/testing/harness";
import { expect, type Locator, type Page, test } from "@playwright/test";

test.use({ viewport: { width: 1280, height: 720 } });

interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

const SIDEBAR = { x: 980, y: 0, width: 300, height: 720 };
const HOTBAR = { x: 400, y: 660, width: 480, height: 60 };

/**
 * Foundry's sidebar content and hotbar, as fixed boxes with their ids,
 * inside a `#sidebar` as in Foundry.
 */
async function addControls(page: Page): Promise<void> {
  await page.evaluate(
    ([sidebar, hotbar]) => {
      const container = document.createElement("aside");
      container.id = "sidebar";
      document.body.append(container);
      for (const [id, box, parent] of [
        ["sidebar-content", sidebar, container],
        ["hotbar", hotbar, document.body],
      ] as const) {
        const el = document.createElement("div");
        el.id = id;
        Object.assign(el.style, {
          position: "fixed",
          left: `${String(box.x)}px`,
          top: `${String(box.y)}px`,
          width: `${String(box.width)}px`,
          height: `${String(box.height)}px`,
          background: "#333",
        });
        parent.append(el);
      }
    },
    [SIDEBAR, HOTBAR] as const,
  );
}

async function scattered(page: Page): Promise<void> {
  await page.goto("/?module=dock&service=mock&players=p1,p2");
  await page.waitForFunction(() => window.harness !== undefined);
  await expect(page.locator(".mav-dock-tile")).toHaveCount(3, {
    timeout: 20_000,
  });
  await addControls(page);
  await page.locator(".mav-dock-placement").click();
  await page
    .getByRole("menuitemradio", { name: "Scattered over the screen" })
    .click();
  await expect(page.locator(".mav-dock")).toHaveAttribute(
    "data-placement",
    "scattered",
  );
}

const tile = (page: Page, id: string): Locator =>
  page.locator(`.mav-dock-tile[data-participant-id="${id}"]`);

async function boxOf(target: Locator): Promise<Box> {
  const box = await target.boundingBox();
  if (!box) throw new Error("not on screen");
  return box;
}

const overlaps = (a: Box, b: Box): boolean =>
  a.x < b.x + b.width &&
  b.x < a.x + a.width &&
  a.y < b.y + b.height &&
  b.y < a.y + a.height;

async function expectClear(page: Page, sidebar: Box = SIDEBAR): Promise<void> {
  const all = [
    ...(await page.locator(".mav-dock-tile").all()),
    page.locator(".mav-dock-panel"),
  ];
  for (const target of all) {
    const box = await boxOf(target);
    expect(overlaps(box, sidebar), "covers the sidebar").toBe(false);
    expect(overlaps(box, HOTBAR), "covers the hotbar").toBe(false);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(1280);
    expect(box.y + box.height).toBeLessThanOrEqual(720);
  }
}

test("scatters the tiles to free corners, clear of Foundry's controls", async ({
  page,
}) => {
  await scattered(page);

  await expectClear(page);
  const anchors = await page
    .locator(".mav-dock-tile")
    .evaluateAll((tiles) =>
      tiles.map((t) => (t as HTMLElement).dataset.anchor),
    );
  expect(new Set(anchors).size).toBe(3);
  await expect(page.locator(".mav-dock-panel")).toHaveAttribute(
    "data-anchor",
    "bottom-left",
  );
});

/**
 * Foundry's list of scenes in the top left corner, each part a fixed box
 * with its id: v14's viewed scene and its levels (v13 has neither), and
 * the arrow that opens the rest.
 */
const SCENES: Readonly<Record<string, Box>> = {
  "scene-navigation-viewed": { x: 100, y: 16, width: 170, height: 32 },
  "scene-navigation-levels": { x: 100, y: 56, width: 170, height: 120 },
  "scene-navigation-expand": { x: 200, y: 20, width: 24, height: 24 },
};

for (const [id, box] of Object.entries(SCENES))
  test(`keeps clear of #${id} in Foundry's scene list`, async ({ page }) => {
    await scattered(page);
    // Without it, the local player's tile takes that corner.
    expect(
      overlaps(await boxOf(page.locator(".mav-dock-tile").first()), box),
    ).toBe(true);

    await page.evaluate(
      ([id, box]) => {
        const nav = document.createElement("nav");
        nav.id = "scene-navigation";
        const part = document.createElement("menu");
        part.id = id;
        part.append(document.createElement("li"));
        for (const el of [part, part.firstElementChild as HTMLElement])
          Object.assign(el.style, {
            position: "fixed",
            margin: "0",
            left: `${String(box.x)}px`,
            top: `${String(box.y)}px`,
            width: `${String(box.width)}px`,
            height: `${String(box.height)}px`,
          });
        nav.append(part);
        document.body.append(nav);
      },
      [id, box] as const,
    );
    // The list came after the dock: placed again as the window changes.
    await page.setViewportSize({ width: 1270, height: 720 });

    for (const target of await page.locator(".mav-dock-tile").all())
      await expect
        .poll(async () => overlaps(await boxOf(target), box))
        .toBe(false);
  });

test("follows the sidebar when it collapses and opens", async ({ page }) => {
  await scattered(page);
  const pushed = await boxOf(tile(page, "p1"));
  expect(pushed.x + pushed.width).toBeLessThanOrEqual(SIDEBAR.x);

  await page.evaluate(() => {
    const sidebar = document.getElementById("sidebar-content");
    if (sidebar) sidebar.style.width = "40px";
    if (sidebar) sidebar.style.left = "1240px";
  });

  // Back against the window's right edge, clear of the narrow sidebar.
  await expect
    .poll(async () => {
      const box = await boxOf(tile(page, "p1"));
      return Math.round(box.x + box.width);
    })
    .toBeGreaterThan(SIDEBAR.x);
  await expectClear(page, { x: 1240, y: 0, width: 40, height: 720 });
});

test("a dragged tile stays against its corner when the window resizes", async ({
  page,
}) => {
  await scattered(page);
  const before = await boxOf(tile(page, "p2"));

  await page.mouse.move(before.x + 60, before.y + 40);
  await page.mouse.down();
  await page.mouse.move(700, 520, { steps: 5 });
  await page.mouse.up();

  await expect(tile(page, "p2")).toHaveAttribute("data-anchor", "bottom");
  const placed = await boxOf(tile(page, "p2"));
  await page.setViewportSize({ width: 1100, height: 620 });
  await expect
    .poll(async () => Math.round(620 - (await boxOf(tile(page, "p2"))).y))
    .toBe(Math.round(720 - placed.y));
});

test("moves and resizes a tile with the keyboard", async ({ page }) => {
  await scattered(page);
  const target = tile(page, "p1");
  const before = await boxOf(target);
  const move = target.locator(".mav-dock-tile-move");

  await move.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await target.locator(".mav-dock-tile-resize").focus();
  await page.keyboard.press("Shift+ArrowRight");

  const after = await boxOf(target);
  expect(Math.round(after.y - before.y)).toBe(20);
  expect(Math.round(after.width - before.width)).toBe(50);
  await expect(target.locator(".mav-dock-tile-resize")).toBeFocused();
});

test("a tile dragged wider stops at its largest width while dragged", async ({
  page,
}) => {
  await scattered(page);
  const target = tile(page, "p1");
  const handle = await boxOf(target.locator(".mav-dock-tile-resize"));
  const x = handle.x + handle.width / 2;
  const y = handle.y + handle.height / 2;

  await target.hover();
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 900, y, { steps: 5 });

  // Mid-drag, before the drop could put it back.
  expect(Math.round((await boxOf(target)).width)).toBe(640);
  await page.mouse.up();
  expect(Math.round((await boxOf(target)).width)).toBe(640);
});

test("a tile's connection details open by that tile, not by the voice panel", async ({
  page,
}) => {
  await scattered(page);
  const target = tile(page, "p1");
  await target.hover();
  await target.locator(".mav-dock-tile-menu").click();

  await page.getByRole("button", { name: /Connection details for/ }).click();

  const details = page.locator(".mav-dock-connection");
  await expect(details).toBeVisible();
  const box = await boxOf(details);
  const near = await boxOf(target);
  const panel = await boxOf(page.locator(".mav-dock-panel"));
  const distance = (a: Box, b: Box): number => Math.hypot(a.x - b.x, a.y - b.y);
  expect(distance(box, near)).toBeLessThan(distance(box, panel));
});

test("saves where a tile was moved in the player's setting", async ({
  page,
}) => {
  await scattered(page);
  await tile(page, "p1").locator(".mav-dock-tile-move").focus();
  await page.keyboard.press("Shift+ArrowDown");
  const moved = await boxOf(tile(page, "p1"));
  // The setting is saved asynchronously: wait for it, a busy machine is slow.
  const saved = () =>
    page.evaluate(() =>
      window.harness?.client.game.settings.get(
        "modular-av-dock",
        "scatteredLayouts",
      ),
    );

  await expect
    .poll(saved)
    .toMatchObject({ own: { tiles: { p1: { anchor: expect.any(String) } } } });
  expect(moved.y).toBeGreaterThan(0);
});

test("a dragged tile follows the pointer while Foundry's controls change, and stays where it is dropped", async ({
  page,
}) => {
  await scattered(page);
  const target = tile(page, "p2");
  const start = await boxOf(target);

  // Pressed at (60, 40) inside the tile: the tile moves as the pointer does.
  const grab = { x: start.x + 60, y: start.y + 40 };
  await page.mouse.move(grab.x, grab.y);
  await page.mouse.down();
  await page.mouse.move(grab.x - 200, grab.y - 100, { steps: 4 });
  // Mid-drag, Foundry's controls change (a hover transition ends, the
  // sidebar re-renders): the dock must not snap the tile back.
  await page.evaluate(() => {
    const sidebar = document.getElementById("sidebar-content");
    sidebar?.dispatchEvent(new Event("transitionend", { bubbles: true }));
    sidebar?.setAttribute("class", "expanded");
  });
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  const during = await boxOf(target);
  await page.mouse.move(grab.x - 240, grab.y - 120, { steps: 2 });
  await page.mouse.up();

  expect(Math.round(during.x - start.x)).toBe(-200);
  const dropped = await boxOf(target);
  expect(Math.round(dropped.x - start.x)).toBe(-240);
  expect(Math.round(dropped.y - start.y)).toBe(-120);
});
