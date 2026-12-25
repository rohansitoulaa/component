import { useEffect, type RefObject } from "react";

/** Marks a row that has a hover background and ripples on a click. */
export const rowClass = "nav-row";

/**
 * Uncovers the highlight of `row` in a circle from the point that was clicked.
 * With `fade` it goes away again, for a row that doesn't stay highlighted.
 */
function ripple(row: HTMLElement, event: MouseEvent, fade: boolean) {
  // `detail` is 0 when a key made the click, which then has no position.
  const box = row.getBoundingClientRect();
  const x = event.detail ? event.clientX - box.left : box.width / 2;
  const y = event.detail ? event.clientY - box.top : box.height / 2;
  const reach = Math.max(x, box.width - x);
  const radius = Math.hypot(reach, Math.max(y, box.height - y));

  const grow = 200 + 100 * (reach / box.width);
  const circle = (size: number) => `circle(${size}px at ${x}px ${y}px)`;
  const pseudoElement = "::before";
  row.animate(
    { clipPath: [circle(12), circle(radius)] },
    {
      duration: grow,
      easing: "cubic-bezier(0.25, 0.5, 0.5, 1)",
      pseudoElement,
    },
  );
  if (!fade) return;
  const duration = grow + 150;
  const opacity = "var(--sheen-tint)";
  row.animate(
    [{ opacity }, { opacity, offset: grow / duration }, { opacity: 0 }],
    { duration, pseudoElement },
  );
}

/** One set of listeners for every row inside `list`. */
export function useRowEffects(list: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = list.current;
    if (!element) return;
    let picked: HTMLElement | undefined;

    /** Highlights a row before its page is open, in place of the open one. */
    function pick(row?: HTMLElement) {
      delete picked?.dataset.picked;
      picked = row;
      if (picked) picked.dataset.picked = "";
      element?.toggleAttribute("data-picking", !!picked);
    }

    function onClick(event: MouseEvent) {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const target = event.target as Element;
      const newTab =
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
      const link = newTab ? null : target.closest("a");
      const row = target.closest<HTMLElement>(`.${rowClass}`);
      const inList = row && element?.contains(row);
      const isLit = row?.matches("[aria-current], [data-picked]");

      if (inList && !isLit) ripple(row, event, !link);
      // Any other link replaces the page that was on its way.
      if (link && link !== picked) {
        pick(inList && !isLit ? row : undefined);
      }
    }

    const pages = new MutationObserver(() => pick());
    pages.observe(element, {
      subtree: true,
      attributeFilter: ["aria-current"],
    });
    // Before React starts on the next page, so that measuring stays cheap.
    document.addEventListener("click", onClick, { capture: true });
    return () => {
      pages.disconnect();
      document.removeEventListener("click", onClick, { capture: true });
    };
  }, [list]);
}
