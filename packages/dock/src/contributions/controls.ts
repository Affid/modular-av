import type {
  ChoiceControl,
  ChoiceOption,
  Control,
  ControlContribution,
  Observable,
  RangeControl,
  ToggleControl,
} from "@modular-av/api";
import { el, iconOf, uniqueId } from "@modular-av/kit";
import type { DockContext } from "../context.ts";
import { run } from "../ui/run.ts";

/** Something drawn, with what undoes its subscriptions. */
export interface Rendered {
  readonly element: HTMLElement;
  dispose(): void;
}

/** The current value and each change, until disposed. */
function follow<T>(
  observable: Observable<T>,
  apply: (value: T) => void,
  onError: (error: unknown) => void,
): () => void {
  const safe = (value: T): void => {
    try {
      apply(value);
    } catch (error: unknown) {
      onError(error);
    }
  };
  safe(observable.get());
  return observable.subscribe(safe);
}

/** The label row of a control: its icon (if any) and text, as text. */
function labelOf(
  ctx: DockContext,
  doc: Document,
  control: Control,
  forId?: string,
): HTMLElement {
  return el(forId ? "label" : "span", {
    doc,
    className: "mav-control-label",
    attrs: forId ? { for: forId } : {},
    children: [
      control.icon ? iconOf(control.icon, doc) : null,
      ctx.text(control.label),
    ],
  });
}

function toggle(
  ctx: DockContext,
  doc: Document,
  control: ToggleControl,
  alerts: HTMLElement | null,
): Rendered {
  const button = el("button", {
    doc,
    className: "mav-control-switch",
    attrs: { type: "button", role: "switch", "aria-checked": "false" },
    children: [labelOf(ctx, doc, control)],
  });
  const nested = el("div", { doc, className: "mav-control-nested" });
  let on = false;
  let children: readonly Rendered[] = [];
  button.addEventListener("click", () => {
    run(ctx, alerts, () => control.set(!on));
  });
  const off = follow(
    control.state,
    (state) => {
      on = state.on;
      button.setAttribute("aria-checked", String(state.on));
      button.disabled = state.disabled === true;
      button.toggleAttribute("aria-busy", state.busy === true);
      nested.hidden = !state.on;
      if (state.on && children.length === 0 && control.controls)
        children = control.controls.map((c) =>
          renderControl(ctx, doc, c, alerts),
        );
      nested.replaceChildren(...children.map((c) => c.element));
    },
    ctx.onError,
  );
  const element = el("div", {
    doc,
    className: "mav-control",
    attrs: { "data-control": control.type },
    children: [button, nested],
  });
  return {
    element,
    dispose() {
      off();
      for (const c of children) c.dispose();
    },
  };
}

function range(
  ctx: DockContext,
  doc: Document,
  control: RangeControl,
  alerts: HTMLElement | null,
): Rendered {
  const id = uniqueId(doc, "mav-control");
  const unit = control.unit ? ctx.text(control.unit) : "";
  const input = el("input", {
    doc,
    attrs: {
      id,
      type: "range",
      min: String(control.min),
      max: String(control.max),
      step: String(control.step),
    },
  });
  const describe = (): void => {
    input.setAttribute("aria-valuetext", `${input.value}${unit}`);
  };
  input.addEventListener("input", describe);
  input.addEventListener("change", () => {
    run(ctx, alerts, () => control.set(Number(input.value)));
  });
  const off = follow(
    control.state,
    (value) => {
      input.value = String(value);
      describe();
    },
    ctx.onError,
  );
  const element = el("div", {
    doc,
    className: "mav-control",
    attrs: { "data-control": "range" },
    children: [labelOf(ctx, doc, control, id), input],
  });
  return { element, dispose: off };
}

const STEPS: Readonly<Record<string, number>> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

/** One option of a picture choice: a thumbnail named by its label. */
function pictureRadio(
  ctx: DockContext,
  doc: Document,
  option: ChoiceOption,
  pick: (value: string) => void,
): HTMLButtonElement {
  const label = ctx.text(option.label);
  const radio = el("button", {
    doc,
    className: "mav-control-picture",
    attrs: {
      type: "button",
      role: "radio",
      "aria-checked": "false",
      "aria-label": label,
      title: label,
      "data-value": option.value,
    },
    children: [
      option.image
        ? el("img", {
            doc,
            attrs: {
              src: option.image,
              alt: "",
              loading: "lazy",
              draggable: "false",
              // A plugin's picture may be on another server.
              referrerpolicy: "no-referrer",
            },
          })
        : el("span", { doc, text: label }),
    ],
  });
  radio.addEventListener("click", () => {
    pick(option.value);
  });
  return radio;
}

/** Arrow keys move to the next option and pick it (one tab stop). */
function rovingKeys(
  group: HTMLElement,
  radios: () => readonly HTMLButtonElement[],
  pick: (value: string) => void,
): void {
  group.addEventListener("keydown", (event) => {
    const all = radios();
    const step = STEPS[event.key];
    const at = all.findIndex((r) => r === event.target);
    if (step === undefined || at < 0) return;
    event.preventDefault();
    const next = all[(at + step + all.length) % all.length];
    next?.focus();
    const value = next?.dataset.value;
    if (value !== undefined) pick(value);
  });
}

/** Marks the picked one; the tab stop is it, or the first if none is. */
function markPicked(radios: readonly HTMLButtonElement[], value: string): void {
  const current = radios.some((r) => r.dataset.value === value);
  radios.forEach((r, i) => {
    const checked = r.dataset.value === value;
    r.setAttribute("aria-checked", String(checked));
    r.tabIndex = checked || (!current && i === 0) ? 0 : -1;
  });
}

const sameOption = (a: ChoiceOption, b: ChoiceOption | undefined): boolean =>
  a.value === b?.value &&
  a.label === b.label &&
  a.image === b.image &&
  a.group === b.group;

/** Whether the options changed since they were drawn. */
const changed = (
  drawn: readonly ChoiceOption[],
  now: readonly ChoiceOption[],
): boolean =>
  drawn.length !== now.length || drawn.some((o, i) => !sameOption(o, now[i]));

interface OptionGroup {
  /** Undefined for options under no heading. */
  readonly name: string | undefined;
  readonly options: readonly ChoiceOption[];
}

/** The options by heading, in the order they come. */
const grouped = (options: readonly ChoiceOption[]): readonly OptionGroup[] =>
  options.reduce<readonly OptionGroup[]>((groups, option) => {
    const last = groups.at(-1);
    return last && last.name === option.group
      ? [
          ...groups.slice(0, -1),
          { ...last, options: [...last.options, option] },
        ]
      : [...groups, { name: option.group, options: [option] }];
  }, []);

/** One heading's thumbnails. */
function pictureGroup(
  ctx: DockContext,
  doc: Document,
  { name }: OptionGroup,
  radios: readonly HTMLElement[],
): HTMLElement {
  const pictures = el("div", {
    doc,
    className: "mav-control-pictures",
    children: radios,
  });
  if (name === undefined) return pictures;
  const label = ctx.text(name);
  return el("div", {
    doc,
    className: "mav-control-picture-group",
    attrs: { role: "group", "aria-label": label },
    children: [
      el("span", {
        doc,
        className: "mav-control-picture-heading",
        attrs: { "aria-hidden": "true" },
        text: label,
      }),
      pictures,
    ],
  });
}

/**
 * A choice whose options have pictures: a radio group of thumbnails, named
 * by their labels, under their headings if they have any. Drawn anew when
 * the options change (a GM's gallery, the player's own image).
 */
function pictureChoice(
  ctx: DockContext,
  doc: Document,
  control: ChoiceControl,
  alerts: HTMLElement | null,
): Rendered {
  const pick = (value: string): void => {
    run(ctx, alerts, () => control.set(value));
  };
  let drawn: readonly ChoiceOption[] = [];
  let radios: readonly HTMLButtonElement[] = [];
  const group = el("div", {
    doc,
    className: "mav-control-picture-groups",
    attrs: { role: "radiogroup", "aria-label": ctx.text(control.label) },
  });
  const draw = (options: readonly ChoiceOption[]): void => {
    const groups = grouped(options).map((g) => ({
      ...g,
      radios: g.options.map((o) => pictureRadio(ctx, doc, o, pick)),
    }));
    drawn = options;
    radios = groups.flatMap((g) => g.radios);
    group.replaceChildren(
      ...groups.map((g) => pictureGroup(ctx, doc, g, g.radios)),
    );
  };
  rovingKeys(group, () => radios, pick);
  const off = follow(
    control.state,
    (value) => {
      const options = control.options;
      const focused = radios.find((r) => r === doc.activeElement)?.dataset
        .value;
      const redraw = changed(drawn, options);
      if (redraw) draw(options);
      markPicked(radios, value);
      if (!redraw || focused === undefined) return;
      // One that is gone leaves the keyboard at the group's tab stop.
      const again =
        radios.find((r) => r.dataset.value === focused) ??
        radios.find((r) => r.tabIndex === 0);
      again?.focus();
    },
    ctx.onError,
  );
  const element = el("div", {
    doc,
    className: "mav-control",
    attrs: { "data-control": "choice" },
    children: [labelOf(ctx, doc, control), group],
  });
  return { element, dispose: off };
}

/** A list's options, under their headings if they have any. */
const listOptions = (
  ctx: DockContext,
  doc: Document,
  options: readonly ChoiceOption[],
): readonly HTMLElement[] =>
  grouped(options).flatMap(({ name, options: own }) => {
    const items = own.map((o) =>
      el("option", { doc, text: ctx.text(o.label), attrs: { value: o.value } }),
    );
    return name === undefined
      ? items
      : [
          el("optgroup", {
            doc,
            attrs: { label: ctx.text(name) },
            children: items,
          }),
        ];
  });

function choice(
  ctx: DockContext,
  doc: Document,
  control: ChoiceControl,
  alerts: HTMLElement | null,
): Rendered {
  if (control.options.some((o) => o.image))
    return pictureChoice(ctx, doc, control, alerts);
  const id = uniqueId(doc, "mav-control");
  const select = el("select", { doc, attrs: { id } });
  let drawn: readonly ChoiceOption[] = [];
  select.addEventListener("change", () => {
    run(ctx, alerts, () => control.set(select.value));
  });
  const off = follow(
    control.state,
    (value) => {
      const options = control.options;
      if (changed(drawn, options)) {
        drawn = options;
        select.replaceChildren(...listOptions(ctx, doc, options));
      }
      select.value = value;
    },
    ctx.onError,
  );
  const element = el("div", {
    doc,
    className: "mav-control",
    attrs: { "data-control": "choice" },
    children: [labelOf(ctx, doc, control, id), select],
  });
  return { element, dispose: off };
}

/** Where the keyboard goes when `element` is hidden: the control before. */
function neighbour(element: HTMLElement): HTMLElement | null {
  const around = [
    ...(element.parentElement?.querySelectorAll<HTMLElement>(
      "button, input, select",
    ) ?? []),
  ].filter(
    (n) =>
      !element.contains(n) &&
      n.tabIndex >= 0 &&
      !n.matches(":disabled") &&
      !n.closest("[hidden]"),
  );
  const before = around.filter(
    (n) =>
      element.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_PRECEDING,
  );
  return before.at(-1) ?? around[0] ?? null;
}

/** One control of a contribution, in the dock's style, while available. */
export function renderControl(
  ctx: DockContext,
  doc: Document,
  control: Control,
  alerts: HTMLElement | null,
): Rendered {
  const drawn = drawControl(ctx, doc, control, alerts);
  if (!control.available) return drawn;
  const { element } = drawn;
  const off = follow(
    control.available,
    (available) => {
      const focused = element.contains(doc.activeElement);
      const next = available || !focused ? null : neighbour(element);
      element.hidden = !available;
      next?.focus();
    },
    ctx.onError,
  );
  return {
    element,
    dispose() {
      off();
      drawn.dispose();
    },
  };
}

function drawControl(
  ctx: DockContext,
  doc: Document,
  control: Control,
  alerts: HTMLElement | null,
): Rendered {
  if (control.type === "toggle") return toggle(ctx, doc, control, alerts);
  if (control.type === "range") return range(ctx, doc, control, alerts);
  if (control.type === "choice") return choice(ctx, doc, control, alerts);
  const button = el("button", {
    doc,
    className: "mav-control-button",
    attrs: { type: "button" },
    children: [labelOf(ctx, doc, control)],
  });
  button.addEventListener("click", () => {
    run(ctx, alerts, () => control.run());
  });
  const element = el("div", {
    doc,
    className: "mav-control",
    attrs: { "data-control": "button" },
    children: [button],
  });
  return { element, dispose: () => undefined };
}

/** A contribution's own drawing, for what a declaration can't express. */
function custom(
  ctx: DockContext,
  doc: Document,
  draw: (element: HTMLElement) => () => void,
): Rendered {
  const element = el("div", { doc, className: "mav-control-custom" });
  let undo: () => void = () => undefined;
  try {
    const result: unknown = draw(element);
    if (typeof result === "function") undo = result as () => void;
  } catch (error: unknown) {
    ctx.onError(error);
  }
  return { element, dispose: undo };
}

const byOrder = <T extends { readonly order?: number }>(a: T, b: T): number =>
  (a.order ?? 0) - (b.order ?? 0);

/** Every control contributed for `place`, in order. */
export function renderContributedControls(
  ctx: DockContext,
  doc: Document,
  place: ControlContribution["place"],
  alerts: HTMLElement | null,
): readonly Rendered[] {
  return ctx.api.contributions
    .list()
    .filter(
      // Those attached to an effect show with its choice instead.
      (c): c is ControlContribution =>
        c.kind === "control" && c.place === place && c.effect === undefined,
    )
    .sort(byOrder)
    .map((c) => {
      const rendered = c.render
        ? custom(ctx, doc, c.render)
        : renderControl(ctx, doc, c, alerts);
      rendered.element.dataset.contribution = c.id;
      return rendered;
    });
}

export { byOrder, follow };
