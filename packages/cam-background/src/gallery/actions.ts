import type { GalleryActions, GalleryContext } from "./context.ts";
import {
  addFolder,
  hasFolder,
  refreshFolder,
  relocateFolder,
  removeGroup,
  renameGroup,
  showGroup,
  showImage,
} from "./edit.ts";
import { type Gallery, type GalleryFolder, MAX_IMAGES } from "./model.ts";

/** Something to tell the GM in the window's own words. */
class GalleryNotice extends Error {
  override readonly name = "GalleryNotice";
}

export interface ActionsDeps {
  readonly ctx: GalleryContext;
  /** Says it in the window; "" clears what was said. */
  readonly tell: (text: string) => void;
  /** Draws anew what the gallery itself doesn't tell of (a fold). */
  readonly redraw: () => void;
}

/** The folder's images, or why there are none, for the GM. */
async function imagesOf(
  { ctx, tell }: ActionsDeps,
  folder: GalleryFolder,
): Promise<readonly string[]> {
  let files: readonly string[];
  try {
    files = await ctx.listImages(folder);
  } catch (error: unknown) {
    throw new GalleryNotice(ctx.t("noFolder", { path: folder.path }), {
      cause: error,
    });
  }
  if (files.length > MAX_IMAGES)
    tell(ctx.t("cut", { max: String(MAX_IMAGES) }));
  return files;
}

export function createActions(
  deps: ActionsDeps,
): GalleryActions & {
  add(): void;
  allowOwn(allowed: boolean, refused: () => void): void;
} {
  const { ctx, tell, redraw } = deps;
  // Groups players don't see start folded; one just added doesn't.
  let folded: ReadonlySet<string> = new Set(
    ctx.store
      .get()
      .filter((group) => !group.shown)
      .map((group) => group.id),
  );
  const run = (action: () => Promise<void>): void => {
    tell("");
    action().catch((error: unknown) => {
      const told = error instanceof GalleryNotice;
      tell(told ? error.message : ctx.t("failed"));
      ctx.onError(told ? error.cause : error);
    });
  };
  const edit = (change: (gallery: Gallery) => Gallery): void => {
    run(() => ctx.store.edit(change));
  };
  const chooseFolder = async (current: string): Promise<GalleryFolder> => {
    const folder = await ctx.pickFolder(current);
    if (hasFolder(ctx.store.get(), folder))
      throw new GalleryNotice(ctx.t("alreadyThere"));
    return folder;
  };
  return {
    isOpen: (id) => !folded.has(id),
    fold(id) {
      folded = folded.has(id)
        ? new Set([...folded].filter((other) => other !== id))
        : new Set([...folded, id]);
      redraw();
    },
    showGroup: (id, shown) => {
      edit((gallery) => showGroup(gallery, id, shown));
    },
    showImage: (id, path, shown) => {
      edit((gallery) => showImage(gallery, id, path, shown));
    },
    rename: (id, name) => {
      edit((gallery) => renameGroup(gallery, id, name));
    },
    remove: (id) => {
      edit((gallery) => removeGroup(gallery, id));
    },
    refresh: (id, folder) => {
      run(async () => {
        const files = await imagesOf(deps, folder);
        await ctx.store.edit((gallery) => refreshFolder(gallery, id, files));
      });
    },
    relocate: (id, from) => {
      run(async () => {
        const folder = await chooseFolder(from.path);
        const files = await imagesOf(deps, folder);
        await ctx.store.edit((g) => relocateFolder(g, id, folder, files));
      });
    },
    allowOwn: (allowed, refused) => {
      run(async () => {
        try {
          await ctx.rule.set(allowed);
        } catch (error: unknown) {
          refused();
          throw error;
        }
      });
    },
    add: () => {
      run(async () => {
        const folder = await chooseFolder("");
        const files = await imagesOf(deps, folder);
        const id = ctx.newId();
        await ctx.store.edit((g) => addFolder(g, { id, folder, files }));
      });
    },
  };
}
