"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

type Point = { x: number; y: number };
type Box = { width: number; height: number; radius: number };

/** Where each strand leaves, counted from the nearest edge point, and how far
    past the reach it stretches before it snaps. */
const spots = [
  { offset: -9, give: 1.2 },
  { offset: 10, give: 1.14 },
  { offset: -27, give: 1.17 },
  { offset: 29, give: 1.1 },
  { offset: -46, give: 1.12 },
  { offset: 47, give: 1.05 },
];

/** Seconds a strand needs to reach its mark, and to vanish after it snaps. */
const flight = 0.09;
const fall = 0.38;
/** How long strands hold after a tap or keyboard focus, in seconds. */
const burstTime = 0.55;

/**
 * Calls `step` on every frame until it returns false. It waits while the
 * element is off screen or the tab is hidden.
 */
function createLoop(element: Element, step: (seconds: number) => boolean) {
  let frame = 0;
  let last = 0;
  let active = false;
  let onScreen = true;

  function tick(now: number) {
    const seconds = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    active = step(seconds);
    frame = active ? requestAnimationFrame(tick) : 0;
  }
  function update() {
    const run = active && onScreen && !document.hidden;
    if (run && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }
  const observer = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    update();
  });
  observer.observe(element);
  document.addEventListener("visibilitychange", update);

  return {
    isOnScreen: () => onScreen,
    start() {
      active = true;
      update();
    },
    destroy() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    },
  };
}

/** The point on the button's outline closest to `from`, and the way out. */
function findEdge(from: Point, { width, height, radius }: Box) {
  const inner = {
    x: Math.min(Math.max(from.x, radius), width - radius),
    y: Math.min(Math.max(from.y, radius), height - radius),
  };
  let out = { x: from.x - inner.x, y: from.y - inner.y };
  let gap = Math.hypot(out.x, out.y);
  if (gap < 0.01) {
    // Deep inside, so it leaves by the closest side.
    const sides = [
      { gap: from.x, x: -1, y: 0 },
      { gap: width - from.x, x: 1, y: 0 },
      { gap: from.y, x: 0, y: -1 },
      { gap: height - from.y, x: 0, y: 1 },
    ];
    const side = sides.reduce((a, b) => (b.gap < a.gap ? b : a));
    return {
      x: from.x + side.x * side.gap,
      y: from.y + side.y * side.gap,
      out: { x: side.x, y: side.y },
      gap: -side.gap,
    };
  }
  out = { x: out.x / gap, y: out.y / gap };
  gap -= radius;
  return {
    x: inner.x + out.x * radius,
    y: inner.y + out.y * radius,
    out,
    gap,
  };
}

const text = (point: Point) => `${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
const between = (a: Point, b: Point, share: number) => ({
  x: a.x + (b.x - a.x) * share,
  y: a.y + (b.y - a.y) * share,
});

/** A web spun into a corner: spokes, with threads sagging between them. */
function drawCornerWeb() {
  const angles = [0, 18, 36, 54, 72, 90].map((turn) => (turn * Math.PI) / 180);
  const at = (turn: number, far: number) =>
    text({ x: Math.cos(turn) * far, y: Math.sin(turn) * far });
  const spokes = angles.map((turn) => `M0 0L${at(turn, 46)}`);
  const threads = [13, 23, 34].flatMap((far) =>
    angles.slice(1).map((turn, index) => {
      const before = angles[index];
      return `M${at(before, far)}Q${at((turn + before) / 2, far * 0.84)} ${at(turn, far)}`;
    }),
  );
  return [...spokes, ...threads].join("");
}
const cornerWeb = drawCornerWeb();

/** The mark a strand leaves where it hits: uneven rays. */
function drawSplat({ x, y }: Point, size: number) {
  let rays = "";
  for (let index = 0; index < 7; index++) {
    const turn = (index / 7) * Math.PI * 2 + 0.4;
    const far = size * (index % 2 ? 1 : 0.7);
    const end = { x: x + Math.cos(turn) * far, y: y + Math.sin(turn) * far };
    rays += `M${text({ x, y })}L${text(end)}`;
  }
  return rays;
}

/** Calls `stop` when a fieldset around the button turns it off. The button's
    own `disabled` prop doesn't change then. */
function watchFieldsets(button: Element, stop: () => void) {
  const observer = new MutationObserver(() => {
    if (button.matches(":disabled")) stop();
  });
  let fieldset = button.closest("fieldset");
  while (fieldset) {
    observer.observe(fieldset, {
      attributes: true,
      attributeFilter: ["disabled"],
    });
    fieldset = fieldset.parentElement?.closest("fieldset") ?? null;
  }
  return observer;
}

export interface SpiderButtonProps extends ComponentProps<"button"> {
  /** Corner radius in pixels. Leave out for fully round ends. */
  radius?: number;
  /** How close the pointer must come before it is caught, in pixels. */
  reach?: number;
  /** How many strands are cast, from 1 to 6. */
  strands?: number;
}

export function SpiderButton({
  radius,
  reach = 46,
  strands = 6,
  type = "button",
  disabled,
  className,
  children,
  ref,
  style,
  ...props
}: SpiderButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  const web = useRef<SVGSVGElement>(null);

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  useEffect(() => {
    const element = button.current;
    const svg = web.current;
    if (!element || !svg || disabled) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const [rungs, splats, ...paths] = svg.querySelectorAll("path");
    const lines = spots.slice(0, strands).map((spot, index) => ({
      ...spot,
      path: paths[index],
      state: "idle" as "idle" | "flying" | "stuck" | "loose",
      /** Seconds in this state. Below zero while it waits its turn. */
      time: 0,
      root: { x: 0, y: 0 },
      out: { x: 0, y: -1 },
      tip: { x: 0, y: 0 },
      /** Where it is aimed when there is no pointer to catch. */
      mark: null as Point | null,
      /** Where its foot steps to when the pointer runs along the edge. */
      next: null as Point | null,
      shake: 0,
    }));
    /** The pointer in the window, while it is close enough to matter. */
    let pointer: Point | null = null;
    let burst = 0;
    let box: Box = { width: 0, height: 0, radius: 0 };

    function measure() {
      if (!element) return;
      const { offsetWidth: width, offsetHeight: height } = element;
      const corner = parseFloat(getComputedStyle(element).borderTopLeftRadius);
      box = { width, height, radius: Math.min(corner, height / 2, width / 2) };
    }

    /** A strand can't pass through the button or stretch forever. */
    function canHold(
      root: Point & { out: Point },
      tip: Point,
      { offset, give }: (typeof spots)[number],
    ) {
      const away = { x: tip.x - root.x, y: tip.y - root.y };
      return (
        Math.hypot(away.x, away.y) <= Math.hypot(reach, offset) * give &&
        away.x * root.out.x + away.y * root.out.y > 2
      );
    }

    /** Where a strand can start to reach the pointer in a straight line. Around
        a tight corner that is closer to the pointer than its usual place. */
    function findRoot(
      near: ReturnType<typeof findEdge>,
      from: Point,
      line: (typeof spots)[number],
    ) {
      return [1, 0.6, 0.3, 0.1]
        .map((share) =>
          findEdge(
            {
              x: near.x + near.out.x * 14 - near.out.y * line.offset * share,
              y: near.y + near.out.y * 14 + near.out.x * line.offset * share,
            },
            box,
          ),
        )
        .find((spot) => canHold(spot, from, line));
    }

    function step(seconds: number) {
      if (!element) return false;
      burst = Math.max(burst - seconds, 0);
      const frame = element.getBoundingClientRect();
      const from = pointer && {
        x: pointer.x - frame.left,
        y: pointer.y - frame.top,
      };
      const near = from && findEdge(from, box);
      let moving = burst > 0;
      let rungsDrawn = "";
      let splatsDrawn = "";

      lines.forEach((line, index) => {
        line.time += seconds;
        const { path } = line;

        if (line.state === "idle") {
          if (!from || !near || near.gap <= 5 || near.gap > reach) return;
          moving = true;
          if (line.time < 0) return;
          const start = findRoot(near, from, line);
          if (!start) return;
          line.root = line.tip = { x: start.x, y: start.y };
          line.out = start.out;
          line.mark = line.next = null;
          line.state = "flying";
          line.time = -0.03 * index;
          return;
        }

        if (line.next) {
          moving = true;
          line.root = between(
            line.root,
            line.next,
            1 - Math.exp(-seconds * 34),
          );
          const { x, y } = line.next;
          if (Math.hypot(x - line.root.x, y - line.root.y) < 0.5) {
            line.root = line.next;
            line.next = null;
          }
        }
        const { root, out } = line;
        const goal = line.mark ?? from;
        if (line.state === "flying") {
          moving = true;
          if (!goal) {
            line.state = "loose";
            line.time = 0;
          } else if (line.time >= 0) {
            line.tip = between(root, goal, Math.min(line.time / flight, 1));
            if (line.time >= flight) {
              line.state = "stuck";
              line.time = 0;
              line.shake = 1;
            }
          }
        } else if (line.state === "stuck") {
          const next = goal ?? line.tip;
          const held = line.mark
            ? burst > 0
            : near && near.gap > 5 && near.gap <= reach * line.give;
          const foot = line.next ?? root;
          const holds = line.mark || canHold({ ...foot, out }, next, line);
          const start =
            held && !holds && near ? findRoot(near, next, line) : null;
          if (start) {
            line.next = { x: start.x, y: start.y };
            line.out = start.out;
          }
          if (held && (holds || start)) {
            line.tip = next;
          } else {
            line.state = "loose";
            line.time = 0;
          }
        }

        const { tip } = line;
        if (line.state === "loose") {
          moving = true;
          const share = line.time / fall;
          if (share >= 1) {
            line.state = "idle";
            line.time = -0.12;
            path.setAttribute("d", "");
            return;
          }
          // It breaks in two. One half curls home, the other drops.
          const left = (1 - share) ** 2;
          const curl = Math.sin(share * 14) * 7 * (1 - share);
          const stub = between(root, tip, 0.55 * left);
          const bend = between(root, stub, 0.6);
          bend.x -= out.y * curl;
          bend.y += out.x * curl;
          const drop = { x: tip.x, y: tip.y + share * share * 14 };
          const end = between(tip, root, 0.4 * left);
          end.y += share * share * 22;
          const slack = { x: drop.x + curl, y: (drop.y + end.y) / 2 };
          path.setAttribute(
            "d",
            `M${text(root)}Q${text(bend)} ${text(stub)}M${text(drop)}Q${text(slack)} ${text(end)}`,
          );
          path.style.opacity = String(1 - share);
          return;
        }

        // Hitting the mark sets the strand humming.
        line.shake *= Math.exp(-seconds * 9);
        if (line.shake > 0.03) moving = true;
        else line.shake = 0;
        const hum = Math.sin(line.time * 90) * 3.5 * line.shake;
        const middle = between(root, tip, 0.5);
        middle.x -= out.y * hum;
        middle.y += out.x * hum;
        path.setAttribute("d", `M${text(root)}Q${text(middle)} ${text(tip)}`);
        path.style.opacity = "1";

        // Every strand on the pointer shares one mark.
        if (line.state === "stuck" && (line.mark || !splatsDrawn)) {
          const size = Math.min(line.time / 0.08, 1);
          if (size < 1) moving = true;
          splatsDrawn += drawSplat(tip, (line.mark ? 4.5 : 7) * size);
        }
      });

      // Rungs between neighbours make it a web, not a bundle of lines.
      const held = lines
        .filter((line) => line.state === "stuck" && !line.mark)
        .sort((a, b) => a.offset - b.offset);
      held.slice(1).forEach((line, index) => {
        const other = held[index];
        for (const share of [0.3, 0.55, 0.78]) {
          const a = between(other.root, other.tip, share);
          const b = between(line.root, line.tip, share);
          const sag = between(between(a, b, 0.5), line.tip, -0.08);
          rungsDrawn += `M${text(a)}Q${text(sag)} ${text(b)}`;
        }
      });
      rungs.setAttribute("d", rungsDrawn);
      splats.setAttribute("d", splatsDrawn);
      return moving;
    }

    const loop = createLoop(element, step);

    function lose() {
      if (!pointer) return;
      pointer = null;
      loop.start();
    }
    function track(event: PointerEvent) {
      if (event.pointerType === "touch" || reducedMotion.matches) return;
      // Nothing is measured while the button is off screen.
      if (!element || !loop.isOnScreen() || element.matches(":disabled")) {
        return lose();
      }
      const { left, right, top, bottom } = element.getBoundingClientRect();
      const gap = Math.hypot(
        Math.max(left - event.clientX, event.clientX - right, 0),
        Math.max(top - event.clientY, event.clientY - bottom, 0),
      );
      if (gap > reach * 1.3) return lose();
      pointer = { x: event.clientX, y: event.clientY };
      loop.start();
    }
    /** Casts in every direction, with no pointer to catch. */
    function cast() {
      if (reducedMotion.matches || element?.matches(":disabled")) return;
      // Tapped again while they hold: they just hold on longer.
      const holding = burst > 0;
      burst = burstTime;
      if (holding) return;
      lines.forEach((line, index) => {
        const turn = (index / lines.length) * Math.PI * 2 - 1.1;
        const start = findEdge(
          {
            x: box.width / 2 + Math.cos(turn) * box.width,
            y: box.height / 2 + Math.sin(turn) * box.height * 2,
          },
          box,
        );
        const far = Math.min(reach, 30) * (index % 2 ? 0.72 : 1);
        line.root = line.tip = { x: start.x, y: start.y };
        line.out = start.out;
        line.mark = {
          x: start.x + start.out.x * far,
          y: start.y + start.out.y * far,
        };
        line.next = null;
        line.state = "flying";
        line.time = -0.02 * index;
      });
      loop.start();
    }
    function tap(event: PointerEvent) {
      if (event.pointerType === "touch") cast();
    }
    function focus() {
      if (element?.matches(":focus-visible")) cast();
    }

    const fieldsets = watchFieldsets(element, () => {
      burst = 0;
      pointer = null;
      loop.start();
    });
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    window.addEventListener("pointermove", track, { passive: true });
    window.addEventListener("blur", lose);
    document.documentElement.addEventListener("pointerleave", lose);
    element.addEventListener("pointerdown", tap);
    element.addEventListener("focus", focus);
    return () => {
      loop.destroy();
      fieldsets.disconnect();
      resize.disconnect();
      window.removeEventListener("pointermove", track);
      window.removeEventListener("blur", lose);
      document.documentElement.removeEventListener("pointerleave", lose);
      element.removeEventListener("pointerdown", tap);
      element.removeEventListener("focus", focus);
      for (const path of [rungs, splats, ...paths]) path.setAttribute("d", "");
    };
  }, [reach, strands, radius, disabled]);

  return (
    <button
      {...props}
      ref={button}
      type={type}
      disabled={disabled}
      style={{ borderRadius: radius, ...style }}
      className={cn(
        "group relative isolate inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-destructive px-9 text-base font-semibold whitespace-nowrap text-destructive-foreground transition-[scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
        className,
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]"
      >
        {["top-0 left-0", "right-0 bottom-0 rotate-180"].map((corner) => (
          <svg
            key={corner}
            viewBox="0 0 46 46"
            fill="none"
            stroke="currentColor"
            className={cn(
              "absolute size-11 opacity-20 transition-opacity duration-(--duration) ease-(--ease) group-focus-visible:opacity-45 group-enabled:group-hover:opacity-45 motion-reduce:duration-150",
              corner,
            )}
          >
            <path d={cornerWeb} />
          </svg>
        ))}
      </span>
      <svg
        ref={web}
        aria-hidden
        fill="none"
        strokeLinecap="round"
        className="pointer-events-none absolute inset-0 -z-10 size-full overflow-visible stroke-foreground"
      >
        <path strokeWidth={0.75} strokeOpacity={0.6} />
        <path strokeWidth={1.25} />
        {spots.slice(0, strands).map((spot) => (
          <path key={spot.offset} strokeWidth={1.1} />
        ))}
      </svg>
      {children}
    </button>
  );
}
