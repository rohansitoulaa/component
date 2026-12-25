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

type Scene = {
  scene: string | number;
  content: ReactNode;
  /** The point to dive into, in percent. */
  x: number;
  y: number;
};
type Layer = Scene & { id: number };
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
  scene: Scene,
  direction?: "forward" | "back",
): Stage {
  const { layers, current, nextId } = stage;
  const kept = layers.find((layer) => Object.is(layer.scene, scene.scene));
  if (kept) {
    const same =
      kept.content === scene.content &&
      kept.x === scene.x &&
      kept.y === scene.y;
    if (kept.id === current && same) return stage;
    return {
      ...stage,
      current: kept.id,
      layers: layers.map((layer) =>
        layer === kept ? { ...layer, ...scene } : layer,
      ),
    };
  }
  const shown = layers.find(({ id }) => id === current);
  const back = direction
    ? direction === "back"
    : !!shown && isBack(shown.scene, scene.scene);
  const layer = { id: nextId, ...scene };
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
    x,
    y,
  }: {
    scene: string | number;
    children: ReactNode;
    direction?: "forward" | "back";
    duration: number;
    x: number;
    y: number;
  },
  play: Play,
) {
  const root = useRef<HTMLDivElement>(null);
  const moves = useRef(new Map<number, Move>());
  const size = useRef({ width: 0, height: 0, held: false });
  const [stage, setStage] = useState<Stage>(() => ({
    layers: [{ id: 0, scene, content: children, x, y }],
    current: 0,
    nextId: 1,
  }));
  const next = getNext(stage, { scene, content: children, x, y }, direction);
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

const steps = 24;

/** A camera at an even speed makes things grow by the same factor each step,
    which takes more than two keyframes. */
function getFrames(x: number, y: number, getScale: (at: number) => number) {
  return Array.from({ length: steps + 1 }, (_, step) => ({
    transform: `translate(${x}%, ${y}%) scale(${getScale(step / steps)}) translate(${-x}%, ${-y}%)`,
  }));
}

export interface ZoomThroughProps extends Omit<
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
  /** The point of this scene to dive into, in percent from the left. */
  x?: number;
  /** The point of this scene to dive into, in percent from the top. */
  y?: number;
  /** How far the camera zooms. A detail a sixth of the width is filled by 6. */
  depth?: number;
}

export function ZoomThrough({
  scene,
  children,
  direction,
  duration = 1100,
  x = 50,
  y = 50,
  depth = 6,
  className,
  ref,
  ...props
}: ZoomThroughProps) {
  const { root, layers, current } = useScenes(
    { scene, children, direction, duration, x, y },
    (node, below) => {
      const under = below[below.length - 1];
      const point = [Number(under.dataset.x), Number(under.dataset.y)] as const;
      const zoom = Math.max(depth, 1);
      const timing = {
        duration: Math.max(duration, 1),
        easing: "cubic-bezier(0.645, 0.045, 0.355, 1)",
        fill: "both",
      } as const;
      return [
        // The next scene sits inside the point and grows along with it.
        node.animate(
          getFrames(...point, (at) => zoom ** (at - 1)),
          timing,
        ),
        node.animate(
          [
            { opacity: 0 },
            { opacity: 0, offset: 0.15 },
            { opacity: 1, offset: 0.5 },
            { opacity: 1 },
          ],
          timing,
        ),
        ...below.map((other) => {
          const inner = other.firstElementChild as HTMLElement;
          return inner.animate(
            getFrames(...point, (at) => zoom ** at),
            {
              ...timing,
              // Two dives at once multiply, so neither one jumps.
              composite: inner.getAnimations().length ? "add" : "replace",
            },
          );
        }),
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
      {layers.map(({ id, content, x: left, y: top }) => (
        <div
          key={id}
          inert={id !== current}
          data-x={left}
          data-y={top}
          className={cn(
            "col-start-1 row-start-1 grid min-h-0 min-w-0 origin-top-left grid-cols-1 grid-rows-1 overflow-clip focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
            layers.length > 1 && "will-change-transform",
          )}
        >
          <div
            className={cn(
              "min-h-0 min-w-0 origin-top-left overflow-x-hidden overflow-y-auto bg-background text-foreground",
              layers.length > 1 && "will-change-transform",
            )}
          >
            {content}
          </div>
        </div>
      ))}
    </div>
  );
}
