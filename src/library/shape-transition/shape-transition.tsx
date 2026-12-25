"use client";

import {
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

type Layer = { id: number; scene: string | number; content: ReactNode };
/** The scenes in the box, the lowest first. All but one are on their way out. */
type Stage = { layers: Layer[]; current: number; nextId: number };

/** One scene opening over those below it. It can turn round at any moment. */
type Move = { animations: Animation[]; rate: number };
type Play = (node: HTMLElement, below: HTMLElement[]) => Animation[];

function isBack(from: string | number, to: string | number) {
  return typeof from === "number" && typeof to === "number" && to < from;
}

function getNext(
  stage: Stage,
  scene: string | number,
  content: ReactNode,
  direction?: "forward" | "back",
): Stage {
  const { layers, current, nextId } = stage;
  const kept = layers.find((layer) => Object.is(layer.scene, scene));
  if (kept) {
    if (kept.id === current && kept.content === content) return stage;
    return {
      ...stage,
      current: kept.id,
      layers: layers.map((layer) =>
        layer === kept ? { ...layer, content } : layer,
      ),
    };
  }
  const shown = layers.find(({ id }) => id === current);
  const back = direction
    ? direction === "back"
    : !!shown && isBack(shown.scene, scene);
  const layer = { id: nextId, scene, content };
  return {
    // Going back puts the scene under the others, and they close over it.
    layers: back ? [layer, ...layers] : [...layers, layer],
    current: nextId,
    nextId: nextId + 1,
  };
}

/**
 * Holds the scenes and moves them. A scene chosen halfway either goes on top
 * of the ones still moving, or, when it is still there, they turn round.
 */
function useScenes(
  {
    scene,
    children,
    direction,
    duration,
  }: {
    scene: string | number;
    children: ReactNode;
    direction?: "forward" | "back";
    duration: number;
  },
  play: Play,
) {
  const root = useRef<HTMLDivElement>(null);
  const moves = useRef(new Map<number, Move>());
  const size = useRef({ width: 0, height: 0, held: false });
  const [stage, setStage] = useState<Stage>(() => ({
    layers: [{ id: 0, scene, content: children }],
    current: 0,
    nextId: 1,
  }));
  const next = getNext(stage, scene, children, direction);
  if (next !== stage) setStage(next);
  const { layers, current } = next;

  /** Takes out what can't be seen any more. */
  function settle(id: number, opened: boolean) {
    setStage((now) => {
      const index = now.layers.findIndex((layer) => layer.id === id);
      const target = now.layers.findIndex((layer) => layer.id === now.current);
      // It has been turned round since.
      if (index < 0 || opened !== index <= target) return now;
      return {
        ...now,
        layers: opened
          ? now.layers.slice(index)
          : now.layers.filter((layer) => layer.id !== id),
      };
    });
  }

  const update = useEffectEvent((order: string, shown: number) => {
    const box = root.current;
    if (!box) return;
    const ids = order.split(" ").map(Number);
    const nodes = [...box.children] as HTMLElement[];
    const target = ids.indexOf(shown);

    const focused = document.activeElement;
    if (nodes.some((node, i) => i !== target && node.contains(focused))) {
      nodes[target].tabIndex = -1;
      nodes[target].focus({ preventScroll: true });
    }

    // A scene of another height would move the page.
    const { height, held } = size.current;
    if (!held && height && Math.abs(box.offsetHeight - height) >= 1) {
      box.style.height = `${height}px`;
      size.current.held = true;
    }

    for (const [id, move] of moves.current) {
      if (ids.indexOf(id) > 0) continue;
      for (const animation of move.animations) animation.cancel();
      moves.current.delete(id);
    }

    ids.forEach((id, index) => {
      if (index === 0) return;
      const opens = index <= target;
      // Scenes that were passed over hurry, so they don't pile up.
      const speed = 1 + (opens ? target - index : index - target - 1);
      const rate = opens ? speed : -speed;
      let move = moves.current.get(id);
      if (!move) {
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const animations = still
          ? [
              nodes[index].animate(
                { opacity: [0, 1] },
                { duration: 150, fill: "both" },
              ),
            ]
          : play(nodes[index], nodes.slice(0, index));
        if (!opens) {
          for (const animation of animations) {
            animation.currentTime = still ? 150 : Math.max(duration, 1);
          }
        }
        const created = { animations, rate: 1 };
        animations[0].onfinish = () => settle(id, created.rate > 0);
        moves.current.set(id, created);
        move = created;
      }
      if (move.rate === rate) return;
      move.rate = rate;
      for (const animation of move.animations) {
        animation.updatePlaybackRate(rate);
      }
    });
  });

  const order = layers.map(({ id }) => id).join(" ");
  useLayoutEffect(() => update(order, current), [order, current]);

  useLayoutEffect(() => {
    const box = root.current;
    const running = moves.current;
    if (!box) return;
    let frame = 0;
    const observer = new ResizeObserver(([entry]) => {
      const { inlineSize: width, blockSize: height } = entry.borderBoxSize[0];
      const last = size.current;
      if (!last.held) {
        size.current = { width, height, held: false };
      } else if (Math.abs(width - last.width) >= 1) {
        // The page has a new layout, so the scene sets the height again.
        last.width = width;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          box.style.height = "";
          last.held = false;
        });
      }
    });
    observer.observe(box);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      for (const { animations } of running.values()) {
        for (const animation of animations) animation.cancel();
      }
      running.clear();
    };
  }, []);

  return { root, layers, current };
}

type Side = "left" | "right" | "top" | "bottom";
/** A shape, when its turn comes from 0 to 1, and its three positions: before,
    covering its part of the box, and after. */
type Piece = {
  node: HTMLElement;
  turn: number;
  poses: readonly [string, string, string];
};

/** All shapes cover the box from here until as long before the end. */
const covered = 0.47;
/** The share of that time one shape needs. The rest is the wait between them. */
const share = 0.5;
/** More tiles than this would be slow on a phone. */
const mostTiles = 160;

function makeNode(tinted: boolean) {
  const node = document.createElement("div");
  // Two shades, so the shapes stay apart while they lie side by side.
  node.className = tinted
    ? "absolute bg-[color-mix(in_oklab,var(--primary)_82%,var(--card))] will-change-transform"
    : "absolute bg-primary will-change-transform";
  return node;
}

/** Bands across the box that slide through, one after another. */
function makeBars(count: number, from: Side): Piece[] {
  const flat = from === "left" || from === "right";
  const sign = from === "left" || from === "top" ? -1 : 1;
  const axis = flat ? "X" : "Y";
  return Array.from({ length: count }, (_, index) => {
    const node = makeNode(index % 2 === 1);
    // A pixel wider than its place, so no line shows between two.
    const start = `${(index / count) * 100}%`;
    const size = `calc(${100 / count}% + 1px)`;
    Object.assign(
      node.style,
      flat
        ? { top: start, height: size, left: "0", width: "100%" }
        : { left: start, width: size, top: "0", height: "100%" },
    );
    return {
      node,
      turn: count > 1 ? index / (count - 1) : 0,
      poses: [
        `translate${axis}(${101 * sign}%)`,
        `translate${axis}(0%)`,
        `translate${axis}(${-101 * sign}%)`,
      ],
    };
  });
}

/** Slanted stripes that widen until they touch, then narrow to the far side. */
function makeDiagonals(
  count: number,
  from: Side,
  width: number,
  height: number,
): Piece[] {
  const flat = from === "left" || from === "right";
  const sign = from === "left" || from === "top" ? -1 : 1;
  const axis = flat ? "X" : "Y";
  const slant = flat ? 20 : 12;
  const [length, across] = flat ? [width, height] : [height, width];
  // The slant leaves two corners open, so the row of stripes is longer.
  const extra = Math.tan((slant * Math.PI) / 180) * across;
  const size = (length + extra) / count;
  return Array.from({ length: count }, (_, index) => {
    const node = makeNode(index % 2 === 1);
    // Two pixels wider than its place, so no line shows between two.
    const start = `${-extra / 2 + index * size - 1}px`;
    Object.assign(
      node.style,
      flat
        ? { left: start, width: `${size + 2}px`, top: "0", height: "100%" }
        : { top: start, height: `${size + 2}px`, left: "0", width: "100%" },
    );
    const place = count > 1 ? index / (count - 1) : 0;
    const skew = `skew${axis}(${-slant}deg)`;
    return {
      node,
      turn: sign < 0 ? place : 1 - place,
      poses: [
        `${skew} translate${axis}(${50 * sign}%) scale${axis}(0)`,
        `${skew} translate${axis}(0%) scale${axis}(1)`,
        `${skew} translate${axis}(${-50 * sign}%) scale${axis}(0)`,
      ],
    };
  });
}

/** A grid of squares or dots that grow until they touch. */
function makeGrid(
  count: number,
  from: Side,
  width: number,
  height: number,
  round: boolean,
): Piece[] {
  const most = Math.floor(Math.sqrt((mostTiles * width) / (height || 1)));
  const columns = Math.max(Math.min(count, most), 1);
  const rows = Math.max(Math.round((columns * height) / (width || 1)), 1);
  const full = round ? 1.5 : 1.03;
  return Array.from({ length: columns * rows }, (_, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const node = makeNode((column + row) % 2 === 1);
    if (round) node.classList.add("rounded-full");
    Object.assign(node.style, {
      left: `${(column / columns) * 100}%`,
      top: `${(row / rows) * 100}%`,
      width: `${100 / columns}%`,
      height: `${100 / rows}%`,
    });
    const x = columns > 1 ? column / (columns - 1) : 0;
    const y = rows > 1 ? row / (rows - 1) : 0;
    const [along, across] = {
      left: [x, y],
      right: [1 - x, y],
      top: [y, x],
      bottom: [1 - y, x],
    }[from];
    return {
      node,
      // The front leans, so the shapes don't switch on a whole row at a time.
      turn: along * 0.75 + across * 0.25,
      poses: ["scale(0)", `scale(${full})`, "scale(0)"],
    };
  });
}

function getFrames({ turn, poses }: Piece): Keyframe[] {
  const start = turn * covered * (1 - share);
  const time = covered * share;
  const later = 1 - covered;
  const easing = "cubic-bezier(0.645, 0.045, 0.355, 1)";
  return [
    { offset: 0, transform: poses[0] },
    { offset: start, transform: poses[0], easing },
    { offset: start + time, transform: poses[1] },
    { offset: later + start, transform: poses[1], easing },
    { offset: Math.min(later + start + time, 1), transform: poses[2] },
    { offset: 1, transform: poses[2] },
  ];
}

export interface ShapeTransitionProps extends Omit<
  ComponentProps<"div">,
  "children"
> {
  /** Which scene is shown, as an index or a key. A new one plays the change. */
  scene: string | number;
  /** What the scene shows. */
  children: ReactNode;
  /** Which way it goes. Numbers find out by themselves: a lower one is back. */
  direction?: "forward" | "back";
  /** How long the change takes, in milliseconds. */
  duration?: number;
  /** What sweeps across. */
  shape?: "bars" | "tiles" | "diagonals" | "dots";
  /** How many bars or stripes, or how many tiles or dots in a row. */
  count?: number;
  /** The side the sweep starts from. Going back it starts from the other. */
  from?: "left" | "right" | "top" | "bottom";
}

export function ShapeTransition({
  scene,
  children,
  direction,
  duration = 1200,
  shape = "bars",
  count = 6,
  from = "left",
  className,
  ref,
  ...props
}: ShapeTransitionProps) {
  const { root, layers, current } = useScenes(
    { scene, children, direction, duration },
    (node) => {
      const [content, cover] = [...node.children] as HTMLElement[];
      const width = node.offsetWidth;
      const height = node.offsetHeight;
      const amount = Math.max(Math.round(count), 1);
      const pieces =
        shape === "bars"
          ? makeBars(amount, from)
          : shape === "diagonals"
            ? makeDiagonals(amount, from, width, height)
            : makeGrid(amount, from, width, height, shape === "dots");
      cover.replaceChildren(...pieces.map((piece) => piece.node));

      const timing = { duration: Math.max(duration, 1), fill: "both" } as const;
      return [
        // Swapped while nothing of either scene can be seen.
        content.animate(
          [
            { opacity: 0, easing: "step-end" },
            { opacity: 1, offset: 0.5 },
            { opacity: 1 },
          ],
          timing,
        ),
        ...pieces.map((piece) => piece.node.animate(getFrames(piece), timing)),
      ];
    },
  );

  useImperativeHandle(ref, () => root.current as HTMLDivElement, [root]);

  return (
    <div
      {...props}
      ref={root}
      className={cn(
        "relative isolate grid grid-cols-1 grid-rows-1 overflow-clip",
        className,
      )}
    >
      {layers.map(({ id, content }, index) => (
        <div
          key={id}
          inert={id !== current}
          className="relative col-start-1 row-start-1 grid min-h-0 min-w-0 grid-cols-1 grid-rows-1 overflow-clip focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          <div className="min-h-0 min-w-0 overflow-x-hidden overflow-y-auto bg-background text-foreground">
            {content}
          </div>
          {/* The shapes, only while the scene comes in. */}
          {index > 0 && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 overflow-clip"
            />
          )}
        </div>
      ))}
    </div>
  );
}
