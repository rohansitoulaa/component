"use client";

import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useRef,
  useSyncExternalStore,
  type ComponentProps,
  type RefObject,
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

/** Plays once in view, on hover or when `replay` changes, but never off screen
    or with reduced motion. */
function useTrigger({
  root,
  trigger,
  replay,
  onPlay,
  onStop,
}: {
  root: RefObject<HTMLElement | null>;
  trigger: "view" | "hover" | "manual";
  replay?: string | number;
  onPlay: () => void;
  onStop: () => void;
}) {
  const lastReplay = useRef(replay);
  const onScreen = useRef(false);
  const reducedMotion = useReducedMotion();
  const play = useEffectEvent(onPlay);
  const stop = useEffectEvent(onStop);

  useEffect(() => {
    const box = root.current;
    if (!box || reducedMotion) return;
    const controller = new AbortController();
    const { signal } = controller;
    let played = false;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        onScreen.current = entry.isIntersecting;
        if (!entry.isIntersecting) stop();
        if (trigger === "view" && !played && isInSight(entry)) {
          played = true;
          play();
        }
      },
      { threshold: thresholds },
    );
    observer.observe(box);

    if (trigger === "hover") {
      // A tap counts as hover, and so does reaching it with the keyboard.
      const onPointer = (event: PointerEvent) => {
        const touch = event.pointerType === "touch";
        if (touch === (event.type === "pointerdown")) play();
      };
      const onFocus = () => {
        if (box.querySelector(":focus-visible")) play();
      };
      box.addEventListener("pointerenter", onPointer, { signal });
      box.addEventListener("pointerdown", onPointer, { signal });
      box.addEventListener("focusin", onFocus, { signal });
    }
    return () => {
      controller.abort();
      observer.disconnect();
      onScreen.current = false;
      stop();
    };
  }, [root, trigger, reducedMotion]);

  useEffect(() => {
    if (lastReplay.current === replay) return;
    lastReplay.current = replay;
    if (!reducedMotion && onScreen.current) play();
  }, [replay, reducedMotion]);
}

/** The part of the page that can be drawn on without adding a scrollbar. */
function getRoom(element: Element) {
  const page = document.documentElement;
  const room = {
    left: 0,
    right: page.clientWidth,
    bottom: page.getBoundingClientRect().top + page.scrollHeight,
  };
  let parent = element.parentElement;
  for (; parent && parent !== document.body; parent = parent.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(parent);
    if (!/auto|scroll/.test(overflowX + overflowY)) continue;
    const box = parent.getBoundingClientRect();
    const left = box.left + parent.clientLeft;
    const top = box.top + parent.clientTop;
    room.left = Math.max(room.left, left);
    room.right = Math.min(room.right, left + parent.clientWidth);
    room.bottom = Math.min(
      room.bottom,
      top - parent.scrollTop + parent.scrollHeight,
    );
  }
  return room;
}

/** The box round everything inside, up to `end`. The wrapper can be wider. */
function getContentBox(root: HTMLElement, end: Element) {
  const range = document.createRange();
  range.setStart(root, 0);
  range.setEndBefore(end);
  return range.getBoundingClientRect();
}

/** Drops at once, at most. */
const mostDrops = 12;
/** The grid the outline is traced on, in pixels. */
const cell = 3;
/** How quickly the surface pulls the drops back. Higher is faster. */
const tension = 3.4;

type Box = {
  width: number;
  height: number;
  radius: number;
  /** Where the page ends, from its top left corner. */
  room: { left: number; right: number; bottom: number };
};

type Drop = {
  /** Where it leaves the content, from its top left corner, and the way out. */
  x: number;
  y: number;
  right: number;
  down: number;
  size: number;
  /** How far out its middle is and how fast it goes. */
  out: number;
  speed: number;
  /** The same, sideways along the edge. */
  along: number;
  drift: number;
  /** The farthest its middle can go. */
  far: number;
};

/** How far a point is from a box with round corners. Inside is negative. */
function getDistance(x: number, y: number, { width, height, radius }: Box) {
  const right = Math.abs(x - width / 2) - width / 2 + radius;
  const down = Math.abs(y - height / 2) - height / 2 + radius;
  return (
    Math.hypot(Math.max(right, 0), Math.max(down, 0)) +
    Math.min(Math.max(right, down), 0) -
    radius
  );
}

/** Joins two surfaces. Within `stick` pixels a neck grows between them. */
function join(a: number, b: number, stick: number) {
  if (stick <= 0) return Math.min(a, b);
  const near = Math.max(stick - Math.abs(a - b), 0) / stick;
  return Math.min(a, b) - (near * near * stick) / 4;
}

/** Outlines everything that is liquid outside the content. */
function trace(drops: Drop[], box: Box, stick: number) {
  const balls = drops.map((drop) => ({
    x: drop.x + drop.right * drop.out - drop.down * drop.along,
    y: drop.y + drop.down * drop.out + drop.right * drop.along,
    size: drop.size,
    // It starts to pull at the surface as it comes through.
    stick: stick * Math.min(Math.max(drop.out / drop.size + 1, 0), 1),
  }));

  const measured = new Map<string, number>();
  /** Below 0 there is liquid. */
  function measure(column: number, row: number) {
    const key = `${column} ${row}`;
    const old = measured.get(key);
    if (old !== undefined) return old;
    const [x, y] = [column * cell, row * cell];
    const body = getDistance(x, y, box);
    let liquid = body;
    for (const ball of balls) {
      const gap = Math.hypot(x - ball.x, y - ball.y) - ball.size;
      liquid = join(liquid, gap, ball.stick);
    }
    // Under the content only a rim is needed.
    const value = Math.max(liquid, -body - 2);
    measured.set(key, value);
    return value;
  }

  // Liquid past the end of the page would make it scroll.
  const firstColumn = Math.ceil(box.room.left / cell);
  const lastColumn = Math.floor(box.room.right / cell);
  const lastRow = Math.floor(box.room.bottom / cell);
  const done = new Set<string>();
  let path = "";
  for (const ball of balls) {
    // The neck pulls at the content this far to the sides.
    const reach = ball.size + ball.stick + cell;
    const fromRow = Math.floor((ball.y - reach) / cell);
    const toRow = Math.min(Math.ceil((ball.y + reach) / cell), lastRow);
    const fromColumn = Math.max(
      Math.floor((ball.x - reach) / cell),
      firstColumn,
    );
    const toColumn = Math.min(Math.ceil((ball.x + reach) / cell), lastColumn);
    for (let row = fromRow; row < toRow; row++) {
      for (let column = fromColumn; column < toColumn; column++) {
        const key = `${column} ${row}`;
        if (done.has(key)) continue;
        done.add(key);
        const corners = [
          [column, row],
          [column + 1, row],
          [column + 1, row + 1],
          [column, row + 1],
        ];
        const values = corners.map(([x, y]) => measure(x, y));
        if (values.every((value) => value >= 0)) continue;
        // The part of this cell that is liquid. Neighbours share their sides,
        // and all of it is one path, so no seams show.
        const points: string[] = [];
        corners.forEach(([x, y], index) => {
          const next = (index + 1) % 4;
          const [value, after] = [values[index], values[next]];
          if (value < 0) points.push(`${x * cell} ${y * cell}`);
          if (value < 0 === after < 0) return;
          const share = value / (value - after);
          const [nextX, nextY] = corners[next];
          points.push(
            `${((x + (nextX - x) * share) * cell).toFixed(2)} ${((y + (nextY - y) * share) * cell).toFixed(2)}`,
          );
        });
        path += `M${points.join("L")}Z`;
      }
    }
  }
  return path;
}

export interface LiquidBlobsProps extends ComponentProps<"div"> {
  /** What sets it off: coming into view, the pointer, or only `replay`. */
  trigger?: "view" | "hover" | "manual";
  /** How many drops come out. 12 at most. */
  count?: number;
  /** How far they get, in pixels. */
  spread?: number;
  /** How big a drop is, in pixels from its middle. */
  size?: number;
  /** How far apart they still hold on to each other, in pixels. */
  stickiness?: number;
  /** Any CSS colour. Left out, it is the background of what is inside. */
  color?: string;
  /** Change it to play once more, whatever the trigger. */
  replay?: string | number;
}

export function LiquidBlobs({
  trigger = "view",
  count = 7,
  spread = 44,
  size = 13,
  stickiness = 36,
  color,
  replay,
  className,
  children,
  ref,
  ...props
}: LiquidBlobsProps) {
  const root = useRef<HTMLDivElement>(null);
  const sheet = useRef<SVGSVGElement>(null);
  const liquid = useRef<SVGPathElement>(null);
  const drops = useRef<Drop[]>([]);
  /** The content those drops came from. */
  const source = useRef<Box>(undefined);
  const frame = useRef(0);

  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);

  function stop() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    drops.current = [];
    liquid.current?.setAttribute("d", "");
  }

  function play() {
    const outer = root.current;
    const svg = sheet.current;
    const path = liquid.current;
    if (!outer || !svg || !path) return;
    const content = getContentBox(outer, svg);
    if (!content.width || !content.height) return;
    const place = outer.getBoundingClientRect();
    // Something around it may be scaled.
    const zoom = outer.offsetWidth / place.width;
    const only = outer.childElementCount === 2 ? outer.firstElementChild : null;
    const look = only && getComputedStyle(only);
    const room = getRoom(outer);
    const box: Box = {
      width: content.width * zoom,
      height: content.height * zoom,
      radius: 0,
      room: {
        left: (room.left - content.left) * zoom,
        right: (room.right - content.left) * zoom,
        bottom: (room.bottom - content.top) * zoom,
      },
    };
    box.radius = Math.min(
      parseFloat(look?.borderTopLeftRadius ?? "") || 0,
      box.width / 2,
      box.height / 2,
    );
    svg.style.left = `${(content.left - place.left) * zoom}px`;
    svg.style.top = `${(content.top - place.top) * zoom}px`;
    const own = look?.backgroundColor;
    const isClear = !own || /^rgba\(.*, 0\)$|^transparent$/.test(own);
    path.style.fill = color ?? (isClear ? "var(--primary)" : own);

    const total = Math.round(Math.min(Math.max(count, 1), mostDrops));
    const before = source.current;
    const isSame =
      before &&
      Math.abs(before.width - box.width) < 1 &&
      Math.abs(before.height - box.height) < 1;
    source.current = box;
    const sway = spread / 4;
    if (drops.current.length !== total || !isSame) {
      drops.current = Array.from({ length: total }, (_, index) => {
        // Around the content, but never at even steps.
        const turn = ((index + Math.random() * 0.6) / total) * Math.PI * 2;
        // The side of the box in that direction.
        const wide = (Math.cos(turn) * box.width) / 2;
        const tall = (Math.sin(turn) * box.height) / 2;
        const grow = Math.min(
          box.width / 2 / Math.abs(wide || 1e-6),
          box.height / 2 / Math.abs(tall || 1e-6),
        );
        const x = box.width / 2 + wide * grow;
        const y = box.height / 2 + tall * grow;
        const slope = Math.atan2(
          (y - box.height / 2) / box.height ** 2,
          (x - box.width / 2) / box.width ** 2,
        );
        const [right, down] = [Math.cos(slope), Math.sin(slope)];
        const own = size * (0.65 + Math.random() * 0.5);
        const pageX = content.left + x / zoom;
        const pageY = content.top + y / zoom;
        const far = Math.min(
          spread * (0.6 + Math.random() * 0.4),
          right > 0.01 ? (room.right - own - sway - pageX) / right : Infinity,
          right < -0.01 ? (room.left + own + sway - pageX) / right : Infinity,
          down > 0.01 ? (room.bottom - own - sway - pageY) / down : Infinity,
        );
        return {
          ...{ x, y, right, down, far, size: own },
          ...{ out: -own - 2, speed: 0, along: 0, drift: 0 },
        };
      });
    }
    for (const drop of drops.current) {
      // Just enough push to get there. One that is out already needs less, and
      // goes on from where it is.
      const rest = -drop.size - 2;
      const left = Math.max(drop.far - drop.out, 0);
      const share = left / Math.max(drop.far - rest, 1);
      drop.speed = Math.max((drop.far - rest) * share * tension * Math.E, 0);
      drop.drift += (Math.random() - 0.5) * spread * 4;
    }

    let last = performance.now();
    function step(now: number) {
      if (!path) return;
      // A frame can carry a time from just before it was asked for.
      const seconds = Math.min(Math.max(now - last, 0) / 1000, 1 / 30);
      last = now;
      let moving = false;
      for (const drop of drops.current) {
        const rest = -drop.size - 2;
        drop.speed +=
          ((rest - drop.out) * tension ** 2 - drop.speed * tension * 2) *
          seconds;
        drop.out += drop.speed * seconds;
        drop.drift +=
          (-drop.along * tension ** 2 - drop.drift * tension * 2) * seconds;
        drop.along += drop.drift * seconds;
        drop.along = Math.min(Math.max(drop.along, -sway), sway);
        moving ||= drop.out > rest + 0.5 || drop.speed > 1;
      }
      if (!moving) {
        stop();
        return;
      }
      path.setAttribute("d", trace(drops.current, box, stickiness));
      frame.current = requestAnimationFrame(step);
    }
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(step);
  }

  useTrigger({ root, trigger, replay, onPlay: play, onStop: stop });

  return (
    <div
      {...props}
      ref={root}
      className={cn("relative isolate min-w-0", className)}
    >
      {children}
      {/* Behind the content, so the drops come out from under its edge. */}
      <svg
        ref={sheet}
        aria-hidden
        width="1"
        height="1"
        className="pointer-events-none absolute -z-10 overflow-visible print:hidden"
      >
        <path ref={liquid} />
      </svg>
    </div>
  );
}
