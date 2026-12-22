import { el, icon, setLabel } from "@modular-av/kit";
import type { GalleryActions, GalleryContext } from "./context.ts";
import type { GalleryGroup, GalleryImage } from "./model.ts";

/** What a group's parts are drawn with. */
interface GroupView {
  readonly ctx: GalleryContext;
  readonly doc: Document;
  readonly actions: GalleryActions;
  readonly group: GalleryGroup;
  /** The group's name as shown. */
  readonly name: string;
}

/** `key` finds the control again after the window is drawn anew. */
function iconButton(
  { doc, group }: GroupView,
  glyph: string,
  label: string,
  key: string,
  run: () => void,
): HTMLButtonElement {
  const button = el("button", {
    doc,
    className: "mav-gallery-icon",
    attrs: { type: "button", "data-key": `${group.id}:${key}` },
    children: [icon(glyph, doc)],
  });
  // The label may hold the GM's own text: never as HTML.
  setLabel(button, label, { trusted: false });
  button.addEventListener("click", run);
  return button;
}

function imageButton(view: GroupView, image: GalleryImage): HTMLElement {
  const { ctx, doc, actions, group } = view;
  const url = ctx.url(image.path);
  const label = ctx.text(image.label);
  const button = el("button", {
    doc,
    className: "mav-gallery-image",
    attrs: {
      type: "button",
      "aria-pressed": String(image.shown),
      "aria-label": ctx.t("showImage", { name: label }),
      "data-key": `${group.id}:image:${image.path}`,
    },
    children: [
      url
        ? el("img", {
            doc,
            attrs: {
              src: url,
              alt: "",
              loading: "lazy",
              draggable: "false",
              // An S3 folder's pictures are on another server.
              referrerpolicy: "no-referrer",
            },
          })
        : el("span", { doc, className: "mav-gallery-blank" }),
      icon(image.shown ? "fa-eye" : "fa-eye-slash", doc),
      el("span", { doc, className: "mav-gallery-label", text: label }),
    ],
  });
  button.addEventListener("click", () => {
    actions.showImage(group.id, image.path, !image.shown);
  });
  return button;
}

/** The name: a field for the GM's own groups, text for the presets. */
function nameOf({ ctx, doc, actions, group, name }: GroupView): HTMLElement {
  if (!group.folder)
    return el("span", { doc, className: "mav-gallery-name", text: name });
  const input = el("input", {
    doc,
    className: "mav-gallery-name",
    attrs: {
      type: "text",
      maxlength: "60",
      value: name,
      "aria-label": ctx.t("name"),
      "data-key": `${group.id}:name`,
    },
  });
  input.addEventListener("change", () => {
    input.dataset.saved = "";
    actions.rename(group.id, input.value);
  });
  return input;
}

function folderButtons(view: GroupView): readonly HTMLElement[] {
  const { ctx, actions, group, name } = view;
  const { folder } = group;
  if (!folder) return [];
  return [
    iconButton(view, "fa-rotate", ctx.t("refresh", { name }), "refresh", () => {
      actions.refresh(group.id, folder);
    }),
    iconButton(
      view,
      "fa-folder-open",
      ctx.t("locate", { name }),
      "locate",
      () => {
        actions.relocate(group.id, folder);
      },
    ),
    iconButton(view, "fa-trash", ctx.t("remove", { name }), "remove", () => {
      actions.remove(group.id);
    }),
  ];
}

function groupSwitch({
  ctx,
  doc,
  actions,
  group,
  name,
}: GroupView): HTMLElement {
  const button = el("button", {
    doc,
    className: "mav-gallery-switch",
    attrs: {
      type: "button",
      role: "switch",
      "aria-checked": String(group.shown),
      "aria-label": ctx.t("showGroup", { name }),
      "data-key": `${group.id}:shown`,
    },
    children: [
      el("span", {
        doc,
        className: "mav-gallery-state",
        text: ctx.t(group.shown ? "shown" : "hidden"),
      }),
      el("span", { doc, className: "mav-gallery-track" }),
    ],
  });
  button.addEventListener("click", () => {
    actions.showGroup(group.id, !group.shown);
  });
  return button;
}

function headOf(view: GroupView, open: boolean): HTMLElement {
  const { ctx, doc, actions, group, name } = view;
  const fold = iconButton(
    view,
    open ? "fa-chevron-down" : "fa-chevron-right",
    ctx.t("fold", { name }),
    "fold",
    () => {
      actions.fold(group.id);
    },
  );
  fold.setAttribute("aria-expanded", String(open));
  const count = ctx.t("count", {
    shown: String(group.images.filter((image) => image.shown).length),
    total: String(group.images.length),
  });
  const from = group.folder
    ? group.folder.path
    : ctx.t(group.id === "foundry" ? "foundryFrom" : "builtInFrom");
  return el("div", {
    doc,
    className: "mav-gallery-head",
    children: [
      fold,
      el("div", {
        doc,
        className: "mav-gallery-title",
        children: [
          nameOf(view),
          el("span", {
            doc,
            className: "mav-gallery-hint",
            text: `${count} · ${from}`,
          }),
        ],
      }),
      ...folderButtons(view),
      groupSwitch(view),
    ],
  });
}

/** One group: its name, where it comes from, its switch and its images. */
export function renderGroup(
  ctx: GalleryContext,
  doc: Document,
  actions: GalleryActions,
  group: GalleryGroup,
): HTMLElement {
  const name = ctx.text(group.name);
  const view = { ctx, doc, actions, group, name };
  const open = actions.isOpen(group.id);
  const images =
    group.images.length > 0
      ? el("div", {
          doc,
          className: "mav-gallery-images",
          children: group.images.map((image) => imageButton(view, image)),
        })
      : el("p", {
          doc,
          className: "mav-gallery-hint mav-gallery-empty",
          text: ctx.t("empty"),
        });
  return el("section", {
    doc,
    className: "mav-gallery-group",
    attrs: { "aria-label": name, "data-shown": String(group.shown) },
    children: [headOf(view, open), open ? images : null],
  });
}
