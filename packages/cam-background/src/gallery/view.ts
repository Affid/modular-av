import { el, icon } from "@modular-av/kit";
import { createActions } from "./actions.ts";
import type { GalleryContext } from "./context.ts";
import { renderGroup } from "./view-group.ts";

export interface GalleryView {
  readonly element: HTMLElement;
  dispose(): void;
}

const keyed = (list: HTMLElement): readonly HTMLElement[] => [
  ...list.querySelectorAll<HTMLElement>("[data-key]"),
];

/** Draws the list anew, keeping where the keyboard is. */
function replaceKeepingFocus(
  list: HTMLElement,
  groups: readonly HTMLElement[],
): void {
  const active = list.ownerDocument.activeElement as HTMLElement | null;
  const key = active && list.contains(active) ? active.dataset.key : undefined;
  list.replaceChildren(...groups);
  if (key === undefined) return;
  const nodes = keyed(list);
  // What was removed leaves the keyboard at the start of the list.
  const next = nodes.find((node) => node.dataset.key === key) ?? nodes[0];
  next?.focus({ preventScroll: true });
}

/** A name being typed and not saved yet. */
function isTyping(list: HTMLElement): boolean {
  const active = list.ownerDocument.activeElement as HTMLInputElement | null;
  return (
    active?.tagName === "INPUT" &&
    list.contains(active) &&
    active.dataset.saved === undefined &&
    active.value !== active.defaultValue
  );
}

/**
 * Draws when asked, but never under the GM's hands: a change that comes
 * while a name is typed or a button is held down waits until that ends, so
 * neither the text nor the click is lost.
 */
function patientDraw(list: HTMLElement, draw: () => void): () => void {
  let held = false;
  let waiting = false;
  const ask = (): void => {
    waiting = held || isTyping(list);
    if (!waiting) draw();
  };
  const settle = (): void => {
    // After the click or the field's change, which come next.
    setTimeout(() => {
      held = false;
      if (waiting) ask();
    }, 0);
  };
  list.addEventListener("pointerdown", () => {
    held = true;
    for (const end of ["pointerup", "pointercancel"])
      list.ownerDocument.addEventListener(end, settle, { once: true });
  });
  list.addEventListener("focusout", () => {
    if (!held) settle();
  });
  return ask;
}

/** Whether players may use images of their own. */
function ruleSwitch(
  ctx: GalleryContext,
  doc: Document,
  allow: (allowed: boolean) => void,
): GalleryView {
  const own = el("input", { doc, attrs: { type: "checkbox" } });
  const show = (): void => {
    own.checked = ctx.rule.get();
  };
  own.addEventListener("change", () => {
    const wanted = own.checked;
    // Drawn as it is until saved: a refused change shows as not made.
    show();
    allow(wanted);
  });
  show();
  const element = el("label", {
    doc,
    className: "mav-gallery-rule",
    children: [own, el("span", { doc, text: ctx.t("ownAllowed") })],
  });
  return { element, dispose: ctx.rule.subscribe(show) };
}

/** The GM's gallery: which backgrounds the players may pick. */
export function renderGallery(ctx: GalleryContext, doc: Document): GalleryView {
  const alert = el("p", {
    doc,
    className: "mav-gallery-alert",
    attrs: { role: "alert" },
  });
  const list = el("div", { doc, className: "mav-gallery-list" });
  const draw = patientDraw(list, () => {
    replaceKeepingFocus(
      list,
      ctx.store.get().map((group) => renderGroup(ctx, doc, actions, group)),
    );
  });
  const actions = createActions({
    ctx,
    tell(text) {
      alert.textContent = text;
    },
    redraw: draw,
  });
  const add = el("button", {
    doc,
    className: "mav-gallery-add",
    attrs: { type: "button" },
    children: [icon("fa-plus", doc), ctx.t("add")],
  });
  add.addEventListener("click", () => {
    actions.add();
  });
  const rule = ruleSwitch(ctx, doc, (allowed) => {
    actions.allowOwn(allowed);
  });
  draw();
  const off = ctx.store.subscribe(draw);
  const element = el("div", {
    doc,
    className: "mav-gallery",
    children: [
      el("div", {
        doc,
        className: "mav-gallery-top",
        children: [el("p", { doc, text: ctx.t("intro") }), add],
      }),
      rule.element,
      alert,
      list,
    ],
  });
  return {
    element,
    dispose() {
      off();
      rule.dispose();
    },
  };
}
