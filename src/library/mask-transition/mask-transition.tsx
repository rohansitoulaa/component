"use client";

import {
  useEffect,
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

type Point = readonly [x: number, y: number];

const steps = 20;
/** A press this long ago, in milliseconds, didn't cause the change. */
const pressLasts = 1000;

function ring(count: number, getRadius: (index: number) => number): Point[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
    const radius = getRadius(index);
    return [Math.cos(angle) * radius, Math.sin(angle) * radius];
  });
}

/** Outlines around 0,0. A circle with radius 1 just fits inside each. */
const outlines = {
  diamond: ring(4, () => Math.SQRT2),
  star: ring(10, (index) => (index % 2 ? 1 : 2.1)),
  heart: Array.from({ length: 90 }, (_, index): Point => {
    const angle = (index / 90) * Math.PI * 2;
    const x = 16 * Math.sin(angle) ** 3;
    const y =
      13 * Math.cos(angle) -
      5 * Math.cos(2 * angle) -
      2 * Math.cos(3 * angle) -
      Math.cos(4 * angle);
    return [x / 8.3, -(y + 3.4) / 8.3];
  }),
};

const corners = {
  center: [0.5, 0.5],
  "top left": [0, 0],
  "top right": [1, 0],
  "bottom left": [0, 1],
  "bottom right": [1, 1],
} as const;

function getFrames(
  shape: "circle" | keyof typeof outlines,
  [x, y]: Point,
  width: number,
  height: number,
  turn: number,
): Keyframe[] {
  // Far enough to reach the corner that is furthest away.
  const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 2;
  if (shape === "circle") {
    return [0, reach].map((radius) => ({
      clipPath: `circle(${radius}px at ${x}px ${y}px)`,
    }));
  }
  return Array.from({ length: steps + 1 }, (_, step) => {
    const at = step / steps;
    const angle = ((at - 1) * turn * Math.PI) / 180;
    const cos = Math.cos(angle) * at * reach;
    const sin = Math.sin(angle) * at * reach;
    const outline = outlines[shape].map(([left, top]) => {
      const px = x + left * cos - top * sin;
      const py = y + left * sin + top * cos;
      return `${px.toFixed(1)}px ${py.toFixed(1)}px`;
    });
    return { clipPath: `polygon(${outline.join(", ")})` };
  });
}

export interface MaskTransitionProps extends Omit<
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
  /** The shape the next scene opens up in. */
  shape?: "circle" | "diamond" | "star" | "heart";
  /** Where it opens. "press" is the point that was clicked or tapped. */
  from?:
    | "center"
    | "press"
    | "top left"
    | "top right"
    | "bottom left"
    | "bottom right";
  /** How far the shape turns while it grows, in degrees. */
  turn?: number;
}

export function MaskTransition({
  scene,
  children,
  direction,
  duration = 900,
  shape = "circle",
  from = "center",
  turn = 0,
  className,
  ref,
  ...props
}: MaskTransitionProps) {
  const press = useRef({ x: 0, y: 0, time: -Infinity });
  const { root, layers, current } = useScenes(
    { scene, children, direction, duration },
    (node) => {
      const width = node.offsetWidth;
      const height = node.offsetHeight;
      const timing = {
        duration: Math.max(duration, 1),
        easing: "cubic-bezier(0.645, 0.045, 0.355, 1)",
        fill: "both",
      } as const;

      const [left, top] = corners[from === "press" ? "center" : from];
      let point: Point = [left * width, top * height];
      const { x, y, time } = press.current;
      if (from === "press" && performance.now() - time < pressLasts) {
        // A press outside opens at the nearest edge.
        const box = node.getBoundingClientRect();
        const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
        point = [
          clamp((x - box.left) / (box.width || 1)) * width,
          clamp((y - box.top) / (box.height || 1)) * height,
        ];
      }
      return [
        node.animate(getFrames(shape, point, width, height, turn), timing),
        // The scene leans in a little as it opens.
        (node.firstElementChild as HTMLElement).animate(
          { transform: ["scale(1.12)", "scale(1)"] },
          timing,
        ),
      ];
    },
  );

  useImperativeHandle(ref, () => root.current as HTMLDivElement, [root]);

  useEffect(() => {
    if (from !== "press") return;
    const onClick = (event: MouseEvent) => {
      let { clientX: x, clientY: y } = event;
      // The keyboard clicks without a place, so the control is the place.
      if (event.detail === 0 && event.target instanceof Element) {
        const box = event.target.getBoundingClientRect();
        x = box.left + box.width / 2;
        y = box.top + box.height / 2;
      }
      press.current = { x, y, time: performance.now() };
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [from]);

  return (
    <div
      {...props}
      ref={root}
      className={cn(
        "relative isolate grid grid-cols-1 grid-rows-1 overflow-clip",
        className,
      )}
    >
      {layers.map(({ id, content }) => (
        <div
          key={id}
          inert={id !== current}
          className="col-start-1 row-start-1 grid min-h-0 min-w-0 grid-cols-1 grid-rows-1 overflow-clip focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          <div className="min-h-0 min-w-0 overflow-x-hidden overflow-y-auto bg-background text-foreground">
            {content}
          </div>
        </div>
      ))}
    </div>
  );
}
