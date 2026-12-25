import { useEffect, type RefObject } from "react";

/** Marks a row that lights up under the pointer and pops when clicked. */
export const rowClass = "nav-row";

function findRow(event: Event) {
  return (event.target as Element).closest<HTMLElement>(`.${rowClass}`);
}

/** Moves the light in a row without going through React. */
function light(event: PointerEvent) {
  if (event.pointerType === "touch") return;
  const row = findRow(event);
  if (!row) return;
  const box = row.getBoundingClientRect();
  row.style.setProperty("--light-x", `${event.clientX - box.left}px`);
  row.style.setProperty("--light-y", `${event.clientY - box.top}px`);
}

function lightCentre(event: FocusEvent) {
  const row = findRow(event);
  if (!row?.matches(":focus-visible")) return;
  row.style.removeProperty("--light-x");
  row.style.removeProperty("--light-y");
}

const popMs = 420;

function boink(event: MouseEvent) {
  const row = findRow(event);
  if (!row) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // `detail` is 0 when a key made the click, which then has no position.
  const box = row.getBoundingClientRect();
  const x = event.detail ? event.clientX - box.left : box.width / 2;
  const y = event.detail ? event.clientY - box.top : box.height / 2;

  // The ring is not React's, so a new page can't restart or remove it.
  const clip = document.createElement("span");
  clip.ariaHidden = "true";
  clip.className = "nav-row-pop";
  const ring = clip.appendChild(document.createElement("span"));
  ring.style.left = `${x}px`;
  ring.style.top = `${y}px`;
  row.append(clip);
  ring.animate(
    [
      { scale: 0.1, opacity: 1, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" },
      { scale: 1.35, opacity: 1, offset: 0.34, easing: "ease-in-out" },
      { scale: 0.86, opacity: 0.9, offset: 0.56, easing: "ease-in-out" },
      { scale: 1.08, opacity: 0.6, offset: 0.77, easing: "ease-in-out" },
      { scale: 1, opacity: 0 },
    ],
    { duration: popMs, fill: "forwards" },
  ).onfinish = () => clip.remove();

  // A second click carries on from the shape the first one left.
  const { scale } = getComputedStyle(row);
  for (const animation of row.getAnimations()) {
    if (animation.id === "squash") animation.cancel();
  }
  const transformOrigin = `${x}px ${y}px`;
  row.animate(
    [
      { transformOrigin, scale: scale === "none" ? "1 1" : scale },
      { transformOrigin, scale: "0.985 0.88", offset: 0.2 },
      { transformOrigin, scale: "1.006 1.06", offset: 0.48 },
      { transformOrigin, scale: "0.998 0.98", offset: 0.74 },
      { transformOrigin, scale: "1 1" },
    ],
    { id: "squash", duration: popMs, easing: "ease-in-out" },
  );
}

/** One set of listeners for every row inside `list`. */
export function useRowEffects(list: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = list.current;
    if (!element) return;
    element.addEventListener("pointerover", light);
    element.addEventListener("pointermove", light);
    element.addEventListener("focusin", lightCentre);
    element.addEventListener("click", boink);
    return () => {
      element.removeEventListener("pointerover", light);
      element.removeEventListener("pointermove", light);
      element.removeEventListener("focusin", lightCentre);
      element.removeEventListener("click", boink);
    };
  }, [list]);
}
