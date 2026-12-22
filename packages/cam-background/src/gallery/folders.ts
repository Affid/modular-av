import type { GalleryFolder } from "./model.ts";

/** Foundry's image types a browser can draw. */
const EXTENSIONS = [
  ".apng",
  ".avif",
  ".bmp",
  ".gif",
  ".jpeg",
  ".jpg",
  ".png",
  ".svg",
  ".webp",
] as const;

/** An open file browser, as its callback gives it. */
interface OpenPicker {
  readonly activeSource: string;
  readonly source?: { readonly bucket?: string };
}

/** Foundry's file browser, as far as the gallery uses it. */
export interface FolderPicker {
  new (config: {
    type: "folder";
    current: string;
    callback: (path: string, picker: OpenPicker) => void;
  }): { render(options: { force: boolean }): Promise<unknown> };
  browse(
    source: string,
    target: string,
    options: { extensions: readonly string[]; bucket?: string },
  ): Promise<{ readonly files: readonly string[] }>;
}

/** Asks for a folder; closing the browser without one never answers. */
export const pickFolder = (
  picker: FolderPicker,
  current: string,
): Promise<GalleryFolder> =>
  new Promise((resolve, reject) => {
    const Picker = picker;
    new Picker({
      type: "folder",
      current,
      callback(path, { activeSource, source }) {
        const bucket = activeSource === "s3" ? source?.bucket : undefined;
        resolve({
          source: activeSource,
          path: path.replace(/\/+$/, ""),
          ...(bucket ? { bucket } : {}),
        });
      },
    })
      .render({ force: true })
      .catch(reject);
  });

/** The images in a folder, by name; rejects if it can't be read. */
export async function listImages(
  picker: FolderPicker,
  folder: GalleryFolder,
): Promise<readonly string[]> {
  const { files } = await picker.browse(folder.source, folder.path, {
    extensions: EXTENSIONS,
    ...(folder.bucket ? { bucket: folder.bucket } : {}),
  });
  return files.toSorted((a, b) =>
    a.localeCompare(b, undefined, { numeric: true }),
  );
}
