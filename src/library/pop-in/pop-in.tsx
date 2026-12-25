"use client";

import {
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

const lessMotion = "(prefers-reduced-motion: reduce)";

function onMotionChange(update: () => void) {
  const query = matchMedia(lessMotion);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

function useReducedMotion() {
  return useSyncExternalStore(
    onMotionChange,
    () => matchMedia(lessMotion).matches,
    () => false,
  );
}

/* Hides what came from the server until it can pop, so it never shows first
   and then vanishes. It comes back by itself when the script doesn't arrive. */
const styles = `
@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
  [data-pop-in="waiting"] > * { animation: pop-in-wait 4s step-end; }
}
@media print {
  [data-pop-in] > * { opacity: 1 !important; transform: none !important; }
}
@keyframes pop-in-wait { from { opacity: 0; } to { opacity: 1; } }
`;

const easeOut = "cubic-bezier(0.23, 1, 0.32, 1)";

/** How far away it starts, in pixels, unless it comes from the center. */
const distance = 56;
/** The last item of a group never waits longer than this, in milliseconds. */
const longestWait = 900;
/** How long an item that is already there takes to leave before it pops again. */
const leaveTime = 120;

/** Enough of it is on screen to be worth playing, however tall it is. */
const thresholds = [0, 0.01, 0.02, 0.05, 0.1, 0.2, 0.3];
function isInSight(entry: IntersectionObserverEntry) {
  const screen = entry.rootBounds?.height ?? innerHeight;
  return (
    entry.isIntersecting &&
    (entry.intersectionRatio >= 0.29 ||
      entry.intersectionRect.height >= screen * 0.3)
  );
}

/** Whether the styles above still hide what is inside. */
function isWaiting(box: Element) {
  return [...box.children].some((item) =>
    item
      .getAnimations()
      .some(
        (animation) =>
          animation instanceof CSSAnimation &&
          animation.animationName === "pop-in-wait",
      ),
  );
}

/** A spring as a CSS easing. It passes its end by `overshoot`, then settles. */
function getSpring(overshoot: number) {
  const steps = 48;
  const log = Math.log(Math.max(overshoot, 0.001));
  const damping = overshoot > 0.001 ? -log / Math.hypot(Math.PI, log) : 1;
  // Fast enough to be still by the end.
  const speed = damping === 1 ? 7.5 : 5.5 / damping;
  const swing = speed * Math.sqrt(1 - damping ** 2);
  const points = Array.from({ length: steps + 1 }, (_, index) => {
    const time = index / steps;
    if (index === steps) return 1;
    if (damping === 1) return 1 - (1 + speed * time) * Math.exp(-speed * time);
    const wave =
      Math.cos(swing * time) +
      ((damping * speed) / swing) * Math.sin(swing * time);
    return 1 - Math.exp(-damping * speed * time) * wave;
  });
  return `linear(${points.map((point) => point.toFixed(4)).join(",")})`;
}

type Side = "center" | "below" | "above" | "left" | "right";

/** Where an item starts and how far it may overshoot without leaving the
    window, because that would make the page scroll sideways. */
function getPath(item: Element, from: Side, overshoot: number) {
  const box = item.getBoundingClientRect();
  const page = document.documentElement;
  const roomLeft = Math.max(box.left, 0);
  const roomRight = Math.max(page.clientWidth - box.right, 0);
  const pageEnd = page.getBoundingClientRect().top + page.scrollHeight;

  const scale = from === "center" ? 0.6 : 0.85;
  const shrink = (box.width * (1 - scale)) / 2;
  let x = 0;
  let y = 0;
  if (from === "left") x = -Math.min(distance, roomLeft + shrink);
  if (from === "right") x = Math.min(distance, roomRight + shrink);
  if (from === "above") y = -distance;
  if (from === "below") y = Math.min(distance, pageEnd - box.bottom);

  const most = Math.min(
    ...[
      { room: roomRight, growth: shrink - x },
      { room: roomLeft, growth: shrink + x },
    ].map(({ room, growth }) => (growth > 0 ? room / growth : Infinity)),
  );
  return {
    start: `translate(${x}px, ${Math.max(y, -distance)}px) scale(${scale})`,
    overshoot: Math.min(Math.max(overshoot / 100, 0), 0.6, most),
  };
}

export interface PopInProps extends ComponentProps<"div"> {
  /** Where it comes from. */
  from?: "center" | "below" | "above" | "left" | "right";
  /** How far it goes past its place before settling, as a percentage of the way. 0 is not at all. */
  overshoot?: number;
  /** How long one item takes to settle, in milliseconds. */
  duration?: number;
  /** The wait between one item and the next, in milliseconds. */
  stagger?: number;
  /** What sets it off: coming into view, or only `replay`. */
  trigger?: "view" | "manual";
  /** Change it to play once more, whatever the trigger. */
  replay?: string | number;
}

export function PopIn({
  from = "center",
  overshoot = 18,
  duration = 650,
  stagger = 80,
  trigger = "view",
  replay,
  className,
  children,
  ref,
  ...props
}: PopInProps) {
  const root = useRef<HTMLDivElement>(null);
  const lastReplay = useRef(replay);
  /** What is hidden or on its way, with everything that moves it. */
  const moving = useRef(new Map<Element, Animation[]>());
  /** What is hidden because it hasn't been seen yet. */
  const unseen = useRef(new Set<Element>());
  const reducedMotion = useReducedMotion();

  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);

  /** Puts an item in its place. */
  const settle = useEffectEvent((item: Element) => {
    moving.current.get(item)?.forEach((animation) => animation.cancel());
    moving.current.delete(item);
    unseen.current.delete(item);
  });

  const hide = useEffectEvent((item: Element) => {
    settle(item);
    const hidden = item.animate({ opacity: [0, 0] }, { fill: "both" });
    moving.current.set(item, [hidden]);
    unseen.current.add(item);
  });

  const pop = useEffectEvent((items: Element[]) => {
    const now = items.map((item) => {
      const { opacity, transform } = getComputedStyle(item);
      return { opacity, transform };
    });
    items.forEach((item) => settle(item));
    const paths = items.map((item) => getPath(item, from, overshoot));

    const last = Math.max(items.length - 1, 1);
    const wait = Math.min(Math.max(stagger, 0) * last, longestWait);
    const time = Math.max(duration, 1);
    items.forEach((item, index) => {
      const { opacity, transform } = now[index];
      const path = paths[index];
      // From where it is now, so playing it again halfway doesn't jump.
      const leaving = Number(opacity) > 0 ? leaveTime : 0;
      const leave = item.animate(
        [
          { opacity, transform },
          { opacity: 0, transform: "scale(0.9)" },
        ],
        { duration: leaving, easing: easeOut, fill: "both" },
      );
      // The gaps get shorter, so the group gathers pace instead of ticking.
      const turn = 1 - (1 - index / last) ** 1.4;
      const delay = leaving + turn * wait;
      const appear = item.animate(
        { opacity: [0, 1] },
        {
          duration: Math.min(time * 0.3, 180),
          delay,
          easing: easeOut,
          fill: "forwards",
        },
      );
      const move = item.animate(
        { transform: [path.start, "translate(0px, 0px) scale(1)"] },
        {
          duration: time,
          delay,
          easing: getSpring(path.overshoot),
          fill: "forwards",
        },
      );
      move.onfinish = () => settle(item);
      moving.current.set(item, [leave, appear, move]);
    });
  });

  useLayoutEffect(() => {
    const box = root.current;
    if (!box) return;
    // Without a script in time, the items have shown themselves by now.
    const shown = box.dataset.popIn === "waiting" && !isWaiting(box);
    box.dataset.popIn = "ready";
    if (reducedMotion || trigger !== "view" || shown) return;

    const items = moving.current;
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries
          .filter(isInSight)
          .map(({ target }) => target)
          .filter((item) => unseen.current.has(item));
        if (seen.length > 0) pop(seen);
      },
      { threshold: thresholds },
    );
    const wait = (item: Element) => {
      hide(item);
      observer.observe(item);
    };
    [...box.children].forEach(wait);

    // An item added to the group later pops too.
    const watcher = new MutationObserver((changes) => {
      for (const { addedNodes, removedNodes } of changes) {
        for (const node of removedNodes) {
          if (!(node instanceof Element) || node.parentNode === box) continue;
          observer.unobserve(node);
          settle(node);
        }
        for (const node of addedNodes) {
          // One that only changed places is left alone.
          const moved = changes.some((change) =>
            [...change.removedNodes].includes(node),
          );
          if (node instanceof Element && node.parentNode === box && !moved) {
            wait(node);
          }
        }
      }
    });
    watcher.observe(box, { childList: true });

    return () => {
      observer.disconnect();
      watcher.disconnect();
      [...items.keys()].forEach((item) => settle(item));
    };
  }, [trigger, reducedMotion]);

  useLayoutEffect(() => {
    if (lastReplay.current === replay) return;
    lastReplay.current = replay;
    const box = root.current;
    if (!box || reducedMotion) return;
    // What is out of sight stays as it is.
    const items = [...box.children].filter((item) => {
      const { top, bottom } = item.getBoundingClientRect();
      return bottom > 0 && top < innerHeight;
    });
    pop(items);
  }, [replay, reducedMotion]);

  return (
    <>
      <style href="pop-in" precedence="component">
        {styles}
      </style>
      <div
        {...props}
        ref={root}
        data-pop-in={trigger === "view" ? "waiting" : "ready"}
        className={cn("min-w-0", className)}
      >
        {children}
      </div>
    </>
  );
}
