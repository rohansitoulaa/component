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

type Side = "bottom" | "top" | "left" | "right";

const steps = 24;
const points = 44;
/** The paler liquid, the liquid and the scene set off one after another. Each
    needs this share of the time to fill the box. */
const share = 0.68;

/** How far the surface has come at one spot, in percent of the box. */
function getLevel(along: number, at: number, waves: number, height: number) {
  const turn = Math.PI * 2;
  const swell =
    0.62 * Math.sin(turn * (along * waves + at * 1.1)) +
    0.38 * Math.sin(turn * (along * waves * 1.7 - at * 0.8 + 0.3));
  // Low enough to be out of sight at the start, and past the edge at the end.
  return at * (100 + 2 * height) - height + swell * height;
}

function getFrames(delay: number, from: Side, waves: number, height: number) {
  return Array.from({ length: steps + 1 }, (_, step) => {
    const at = Math.min(Math.max((step / steps - delay) / share, 0), 1);
    const place = (along: number, level: number) => {
      const far = from === "bottom" || from === "right" ? 100 - level : level;
      return from === "bottom" || from === "top"
        ? `${along.toFixed(1)}% ${far.toFixed(2)}%`
        : `${far.toFixed(2)}% ${along.toFixed(1)}%`;
    };
    const surface = Array.from({ length: points + 1 }, (_, point) => {
      const along = point / points;
      return place(along * 100, getLevel(along, at, waves, height));
    });
    return {
      clipPath: `polygon(${[place(0, -1), ...surface, place(100, -1)].join(", ")})`,
    };
  });
}

export interface LiquidTransitionProps extends Omit<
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
  /** The side the liquid comes in from. It drains back there. */
  from?: "bottom" | "top" | "left" | "right";
  /** How many waves the surface has. */
  waves?: number;
  /** How high the waves are, in percent of the box. */
  waveHeight?: number;
}

export function LiquidTransition({
  scene,
  children,
  direction,
  duration = 1300,
  from = "bottom",
  waves = 1.5,
  waveHeight = 9,
  className,
  ref,
  ...props
}: LiquidTransitionProps) {
  const { root, layers, current } = useScenes(
    { scene, children, direction, duration },
    (node) =>
      ([...node.children] as HTMLElement[]).map((part, index) =>
        part.animate(
          getFrames((index * (1 - share)) / 2, from, waves, waveHeight),
          {
            duration: Math.max(duration, 1),
            easing: "cubic-bezier(0.45, 0.05, 0.55, 0.95)",
            fill: "both",
          },
        ),
      ),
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
          className="relative col-start-1 row-start-1 grid min-h-0 min-w-0 grid-cols-1 grid-rows-1 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          {/* Only while the scene comes in. A paler wave runs just ahead. */}
          {index > 0 && (
            <>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-primary/45 motion-reduce:hidden"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-primary motion-reduce:hidden"
              />
            </>
          )}
          <div className="relative min-h-0 min-w-0 overflow-x-hidden overflow-y-auto bg-background text-foreground">
            {content}
          </div>
        </div>
      ))}
    </div>
  );
}
