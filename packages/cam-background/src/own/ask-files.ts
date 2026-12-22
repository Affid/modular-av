/** The document the player is clicking in: a window may be detached. */
const clickedIn = (documents: readonly Document[]): Document =>
  documents.find((d) => d.defaultView?.navigator.userActivation.isActive) ??
  document;

/**
 * Asks for images on the player's computer; none if they close it. Call it
 * straight from a click, with every window's document: browsers open no
 * file window for a page that wasn't clicked in.
 */
export const askFiles = (
  documents: readonly Document[] = [document],
): Promise<readonly File[]> =>
  new Promise((resolve) => {
    const input = clickedIn(documents).createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = true;
    input.addEventListener("change", () => {
      resolve([...(input.files ?? [])]);
    });
    input.addEventListener("cancel", () => {
      resolve([]);
    });
    input.click();
  });
