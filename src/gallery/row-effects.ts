import { useEffect, type RefObject } from "react";

/** Marks a row that has a hover background and ripples on a click. */
export const rowClass = "nav-row";

/** Uncovers the highlight of `row` in a circle from the pointer. */
function ripple(row: HTMLElement, event: MouseEvent, fromCentre: boolean) {
  const box = row.getBoundingClientRect();
  const x = fromCentre ? box.width / 2 : event.clientX - box.left;
  const y = fromCentre ? box.height / 2 : event.clientY - box.top;
  const reach = Math.max(x, box.width - x);
  const radius = Math.hypot(reach, Math.max(y, box.height - y));
  const circle = (size: number) => `circle(${size}px at ${x}px ${y}px)`;
  return row.animate(
    { clipPath: [circle(12), circle(radius)] },
    {
      duration: 200 + 100 * (reach / box.width),
      easing: "cubic-bezier(0.25, 0.5, 0.5, 1)",
      pseudoElement: "::before",
    },
  );
}

/** Takes the highlight away once `circle` has covered the row. */
function fade(row: HTMLElement, circle: Animation) {
  const { duration } = circle.effect!.getComputedTiming();
  const left = Number(duration) - Number(circle.currentTime);
  const opacity = "var(--sheen-tint)";
  row.animate(
    [{ opacity }, { opacity, offset: left / (left + 150) }, { opacity: 0 }],
    { duration: left + 150, pseudoElement: "::before" },
  );
}

const hasModifier = (event: MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

/** One set of listeners for every row inside `list`. */
export function useRowEffects(list: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = list.current;
    if (!element) return;
    /** The row whose page is on its way. */
    let opening: HTMLElement | undefined;
    /** The row the mouse is held down on. */
    let pressed: { row: HTMLElement; circle: Animation } | undefined;

    function update() {
      const picked = pressed?.row ?? opening;
      for (const row of element!.querySelectorAll<HTMLElement>("[data-picked]"))
        if (row !== picked) delete row.dataset.picked;
      if (picked) picked.dataset.picked = "";
      // The open row gives way to another page, but not to a heading.
      element!.toggleAttribute("data-picking", !!picked?.matches("a"));
    }

    /** The row in this list that an event is for, if it may move. */
    function findRow(event: Event) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const row = (event.target as Element).closest<HTMLElement>(
        `.${rowClass}`,
      );
      return row && element!.contains(row) ? row : undefined;
    }

    const isLit = (row: HTMLElement) =>
      row.matches("[aria-current], [data-picked]");

    // The mouse lights a row up on the press, because the click also starts the
    // next page, which holds up the first frame. A finger may be scrolling.
    function onPointerDown(event: PointerEvent) {
      release();
      if (event.pointerType !== "mouse" || event.button || hasModifier(event))
        return;
      const row = findRow(event);
      if (!row || isLit(row)) return;
      pressed = { row, circle: ripple(row, event, false) };
      update();
    }

    /** Gives up on a press that didn't become a click. */
    function release() {
      if (!pressed) return;
      pressed = undefined;
      update();
    }

    function onPointerUp(event: PointerEvent) {
      if (!pressed?.row.contains(event.target as Element)) release();
    }

    function onClick(event: MouseEvent) {
      const row = findRow(event);
      const link = (event.target as Element).closest("a");
      const opens = link && !hasModifier(event);
      const press = pressed;
      pressed = undefined;

      if (row && (press?.row === row || !isLit(row))) {
        // `detail` is 0 when a key made the click, which has no position.
        const circle =
          press?.row === row
            ? press.circle
            : ripple(row, event, event.detail === 0);
        if (!opens) fade(row, circle);
      }
      // Any other link replaces the page that was on its way.
      if (opens) {
        opening = row?.hasAttribute("aria-current") ? undefined : row;
      }
      update();
    }

    const pages = new MutationObserver(() => {
      opening = undefined;
      update();
    });
    pages.observe(element, {
      subtree: true,
      attributeFilter: ["aria-current"],
    });
    // Before React starts on the next page, so that measuring stays cheap.
    const options = { capture: true };
    document.addEventListener("pointerdown", onPointerDown, options);
    document.addEventListener("pointerup", onPointerUp, options);
    document.addEventListener("pointercancel", release, options);
    document.addEventListener("click", onClick, options);
    return () => {
      pages.disconnect();
      document.removeEventListener("pointerdown", onPointerDown, options);
      document.removeEventListener("pointerup", onPointerUp, options);
      document.removeEventListener("pointercancel", release, options);
      document.removeEventListener("click", onClick, options);
    };
  }, [list]);
}
