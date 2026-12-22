import { el } from "@modular-av/kit";
import { MODULE_ID } from "../constants.ts";
import type { GalleryView } from "./view.ts";

/** Foundry's ApplicationV2: any class to extend. */
export type ApplicationBase = abstract new (...args: never[]) => object;

/** The parts of ApplicationV2 the window overrides or calls. */
interface ApplicationLike {
  render(options?: object): Promise<unknown>;
  _renderHTML(context: object, options: object): Promise<unknown>;
  _replaceHTML(result: unknown, content: HTMLElement, options: object): void;
  _onClose(options: object): void;
}

const STYLESHEET_ID = `${MODULE_ID}-gallery-styles`;

function loadStyles(doc: Document, href: string): void {
  if (doc.getElementById(STYLESHEET_ID)) return;
  doc.head.append(
    el("link", { doc, attrs: { id: STYLESHEET_ID, rel: "stylesheet", href } }),
  );
}

export interface GalleryWindowDeps {
  readonly title: string;
  readonly stylesheet: string;
  fill(doc: Document): GalleryView;
}

/** A Foundry window of its own: moved, minimized and closed like any other. */
export function createGalleryWindow(
  base: ApplicationBase,
  deps: GalleryWindowDeps,
): { render(options?: object): Promise<unknown> } {
  const Base = base as unknown as new (...args: unknown[]) => ApplicationLike;
  // Not private members: Foundry's constructor may call overridden methods.
  let view: GalleryView | null = null;

  class BackgroundGallery extends Base {
    static DEFAULT_OPTIONS = {
      id: `${MODULE_ID}-gallery`,
      tag: "section",
      window: {
        title: deps.title,
        icon: "fa-solid fa-images",
        resizable: true,
      },
      position: { width: 760, height: 720 },
    };

    override _renderHTML(): Promise<unknown> {
      return Promise.resolve({});
    }

    override _replaceHTML(_result: unknown, content: HTMLElement): void {
      if (view) return;
      content.style.overflowY = "auto";
      loadStyles(content.ownerDocument, deps.stylesheet);
      view = deps.fill(content.ownerDocument);
      content.replaceChildren(view.element);
    }

    override _onClose(options: object): void {
      super._onClose(options);
      view?.dispose();
      view = null;
    }
  }

  return new BackgroundGallery();
}
