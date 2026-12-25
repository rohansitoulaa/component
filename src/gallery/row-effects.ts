import { useEffect, type RefObject } from "react";

/** Marks a row that lights up under the pointer and takes a wave on a click. */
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

/** The width of the soft edge, the same as in the mask in globals.css. */
const edge = 90;
/** The radius of the ripples before they grow. */
const rippleRadius = 100;

function add(parent: HTMLElement, name: string, style: Record<string, number>) {
  const element = parent.appendChild(document.createElement("span"));
  element.className = name;
  for (const [key, value] of Object.entries(style)) {
    element.style.setProperty(key, `${value}px`);
  }
  return element;
}

/**
 * Draws a wave that spreads through `row` from a point. Only transforms and
 * opacity move, so it stays smooth while the next page is being built.
 */
function drawWave(
  row: HTMLElement,
  x: number,
  y: number,
  { fill, fade }: { fill: boolean; fade: boolean },
) {
  const { offsetWidth: width } = row;
  const reach = Math.max(x, width - x);
  const travel = reach + edge;
  const timing = {
    duration: 500 + 150 * (reach / width),
    easing: "cubic-bezier(0.25, 0.4, 0.5, 1)",
    fill: "both",
  } as const;

  // Not React's, so a new page can't restart or remove it.
  const wave = add(row, "nav-row-wave", {});
  wave.ariaHidden = "true";

  if (fill) {
    // The edge moves out and the sheen inside it moves back by as much, so the
    // sheen stands still exactly where the highlight of the open page will be.
    // The two sides overlap by a pixel to leave no seam at any zoom.
    const tint = add(wave, "nav-row-wave-tint", {});
    for (const direction of [-1, 1]) {
      const left = direction < 0;
      const side = add(tint, "nav-row-wave-side", {
        left: left ? 0 : x,
        width: left ? x + 1 : width - x,
      });
      const front = add(side, "nav-row-wave-front", {
        left: left ? x : -travel - 2,
        width: travel + 2,
        "--wave-y": y,
      });
      front.dataset.side = left ? "left" : "right";
      const sheen = add(front, "nav-row-wave-sheen", {
        left: left ? -x : travel + 2 - x,
        width,
      });
      const move = (by: number) => [
        { transform: "translateX(0)" },
        { transform: `translateX(${by}px)` },
      ];
      front.animate(move(direction * travel), timing);
      sheen.animate(move(-direction * travel), timing);
    }
  }

  const ripples = add(wave, "nav-row-wave-ripples", { left: x, top: y });
  ripples.animate(
    [
      { transform: "scale(0)" },
      { transform: `scale(${travel / rippleRadius})` },
    ],
    timing,
  );
  const end = ripples.animate(
    [{ opacity: 1 }, { opacity: 0.85, offset: 0.55 }, { opacity: 0 }],
    { duration: timing.duration, fill: "both" },
  );
  if (fade) {
    wave.animate(
      [{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }],
      { duration: timing.duration, fill: "both" },
    );
  }
  return { wave, end };
}

function fadeOut(wave: HTMLElement) {
  const { opacity } = getComputedStyle(wave);
  wave.animate([{ opacity }, { opacity: 0 }], {
    duration: 260,
    fill: "forwards",
  }).onfinish = () => wave.remove();
}

/** A wave that turns into the highlight of the page it opens. */
type Selection = {
  row: HTMLElement;
  wave: HTMLElement;
  finished: boolean;
  opened: boolean;
};

function createWaves(list: HTMLElement) {
  let selection: Selection | undefined;

  function drop() {
    if (!selection) return;
    delete selection.row.dataset.wave;
    fadeOut(selection.wave);
    selection = undefined;
  }

  /** Swaps the wave for the highlight it has become. */
  function settle() {
    if (!selection?.finished || !selection.opened) return;
    const { row, wave } = selection;
    selection = undefined;
    row.dataset.wave = "settled";
    wave.remove();
    // Reading the style makes the swap happen now, without a transition.
    void getComputedStyle(row, "::before").opacity;
    delete row.dataset.wave;
  }

  function onClick(event: MouseEvent) {
    const row = findRow(event);
    if (!row) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // `detail` is 0 when a key made the click, which then has no position.
    const box = row.getBoundingClientRect();
    const x = event.detail ? event.clientX - box.left : box.width / 2;
    const y = event.detail ? event.clientY - box.top : box.height / 2;

    const isOpen = row.hasAttribute("aria-current");
    const newTab =
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    const opens = row.matches("a") && !newTab;
    const isOpening = selection?.row === row;
    const selects = opens && !isOpen && !isOpening;

    if (opens && !isOpening) {
      drop();
      const open = list.querySelector<HTMLElement>("[aria-current]");
      if (open && selects) open.dataset.left = "";
      else delete row.dataset.left;
    }

    const { wave, end } = drawWave(row, Math.round(x), Math.round(y), {
      fill: !isOpen && !isOpening,
      fade: !selects,
    });
    if (!selects) {
      end.onfinish = () => wave.remove();
      return;
    }
    row.dataset.wave = "running";
    const started: Selection = { row, wave, finished: false, opened: false };
    selection = started;
    end.onfinish = () => {
      started.finished = true;
      if (selection === started) settle();
    };
  }

  /** Another page opened, through a row or in any other way. */
  function onOpen() {
    for (const row of list.querySelectorAll<HTMLElement>("[data-left]")) {
      delete row.dataset.left;
    }
    if (!selection) return;
    if (selection.row.hasAttribute("aria-current")) {
      selection.opened = true;
      settle();
    } else drop();
  }

  return { onClick, onOpen };
}

/** One set of listeners for every row inside `list`. */
export function useRowEffects(list: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = list.current;
    if (!element) return;
    const { onClick, onOpen } = createWaves(element);
    const pages = new MutationObserver(onOpen);
    pages.observe(element, {
      subtree: true,
      attributeFilter: ["aria-current"],
    });
    element.addEventListener("pointerover", light);
    element.addEventListener("pointermove", light);
    element.addEventListener("click", onClick);
    return () => {
      pages.disconnect();
      element.removeEventListener("pointerover", light);
      element.removeEventListener("pointermove", light);
      element.removeEventListener("click", onClick);
    };
  }, [list]);
}
