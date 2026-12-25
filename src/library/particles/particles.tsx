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

/** Pieces in the air at once, at most, however often it is set off. */
const mostPieces = 240;
/** Pixels in the canvas, at most. A bigger area is drawn less sharply. */
const mostPixels = 2_400_000;

/** Theme colours, so it fits in light and dark. */
const themeColors = [
  "var(--primary)",
  "var(--destructive)",
  "color-mix(in oklab, var(--primary) 50%, var(--card))",
  "color-mix(in oklab, var(--destructive) 45%, var(--card))",
  "var(--foreground)",
];

const shapes = ["dot", "square", "strip", "triangle"] as const;
type Shape = (typeof shapes)[number];

type Piece = {
  born: number;
  /** In milliseconds. */
  life: number;
  x: number;
  y: number;
  /** How far the launch carries it, before the air stops it. */
  reachX: number;
  reachY: number;
  /** How fast it sinks, in pixels a second. */
  fall: number;
  size: number;
  shape: Shape;
  color: string;
  angle: number;
  /** Turns a second, and how often its paper flips over. */
  spin: number;
  flip: number;
};

function between(low: number, high: number) {
  return low + Math.random() * (high - low);
}

function draw(pen: CanvasRenderingContext2D, piece: Piece, now: number) {
  const age = now - piece.born;
  if (age < 0) return;
  const seconds = age / 1000;
  const launched = 1 - Math.exp(-4.5 * seconds);
  const x = piece.x + piece.reachX * launched;
  const y =
    piece.y + piece.reachY * launched + piece.fall * (seconds - launched / 4.5);
  const { size } = piece;

  pen.save();
  pen.translate(x, y);
  pen.rotate((piece.angle + piece.spin * seconds) * Math.PI * 2);
  pen.scale(1, Math.cos(piece.flip * seconds * Math.PI * 2));
  pen.globalAlpha = Math.min(age / 60, (1 - age / piece.life) / 0.3, 1);
  pen.fillStyle = piece.color;
  pen.beginPath();
  if (piece.shape === "dot") {
    pen.arc(0, 0, size * 0.5, 0, Math.PI * 2);
  } else if (piece.shape === "triangle") {
    pen.moveTo(0, -size * 0.62);
    pen.lineTo(size * 0.58, size * 0.42);
    pen.lineTo(-size * 0.58, size * 0.42);
  } else {
    const width = piece.shape === "strip" ? size * 1.7 : size;
    const height = piece.shape === "strip" ? size * 0.5 : size;
    pen.rect(-width / 2, -height / 2, width, height);
  }
  pen.fill();
  pen.restore();
}

export interface ParticlesProps extends ComponentProps<"div"> {
  /** What sets it off: coming into view, the pointer, or only `replay`. */
  trigger?: "view" | "hover" | "manual";
  /** How many pieces fly out. 240 are in the air at most. */
  count?: number;
  /** How far the launch carries them, in pixels. */
  spread?: number;
  /** How fast they sink afterwards. 0 leaves them floating. */
  gravity?: number;
  /** What the pieces look like. */
  shape?: "mixed" | "dot" | "square" | "strip" | "triangle";
  /** Any CSS colours, taken by turns. */
  colors?: readonly string[];
  /** The wait before they set off, in milliseconds. */
  delay?: number;
  /** Change it to play once more, whatever the trigger. */
  replay?: string | number;
}

export function Particles({
  trigger = "view",
  count = 90,
  spread = 130,
  gravity = 1,
  shape = "mixed",
  colors = themeColors,
  delay = 0,
  replay,
  className,
  children,
  ref,
  ...props
}: ParticlesProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const flying = useRef<Piece[]>([]);
  const frame = useRef(0);

  useImperativeHandle(ref, () => root.current as HTMLDivElement, []);

  function stop() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    flying.current = [];
    const sheet = canvas.current;
    if (!sheet) return;
    // An empty canvas holds no memory.
    sheet.width = 0;
    sheet.height = 0;
    sheet.style.display = "none";
  }

  function play() {
    const outer = root.current;
    const sheet = canvas.current;
    const pen = sheet?.getContext("2d");
    if (!outer || !sheet || !pen) return;
    const box = getContentBox(outer, sheet);
    if (!box.width || !box.height) return;

    // Pieces still in the air keep the canvas they are drawn on.
    if (flying.current.length === 0) {
      const place = outer.getBoundingClientRect();
      const room = getRoom(outer);
      const reach = spread * 1.15 + 12;
      const left = Math.max(box.left - reach, room.left);
      const right = Math.min(box.right + reach, room.right);
      const top = box.top - spread * 1.6 - 12;
      const bottom = Math.min(
        box.bottom + reach + 170 * Math.max(gravity, 0),
        room.bottom,
      );
      const width = Math.max(right - left, 1);
      const height = Math.max(bottom - top, 1);
      const sharpness = Math.min(
        devicePixelRatio,
        2,
        Math.sqrt(mostPixels / (width * height)),
      );
      sheet.width = Math.round(width * sharpness);
      sheet.height = Math.round(height * sharpness);
      Object.assign(sheet.style, {
        display: "block",
        left: `${left - place.left}px`,
        top: `${top - place.top}px`,
        width: `${width}px`,
        height: `${height}px`,
      });
      pen.scale(sharpness, sharpness);
    }

    const sheetBox = sheet.getBoundingClientRect();
    const middleX = box.left + box.width / 2 - sheetBox.left;
    const middleY = box.top + box.height / 2 - sheetBox.top;
    const paints = (colors.length > 0 ? colors : themeColors).map((color) => {
      sheet.style.color = color;
      return getComputedStyle(sheet).color;
    });
    const now = performance.now();
    const total = Math.min(
      Math.round(Math.max(count, 0)),
      mostPieces - flying.current.length,
    );

    for (let index = 0; index < total; index++) {
      // They start all over the content and leave past its nearest edge.
      const [startX, startY] = [between(-0.48, 0.48), between(-0.48, 0.48)];
      const away = Math.atan2(startY, startX) + between(-0.6, 0.6);
      const power = spread * between(0.45, 1.1);
      flying.current.push({
        born: now + delay + between(0, 60),
        life: between(1100, 2000),
        x: middleX + startX * box.width,
        y: middleY + startY * box.height,
        reachX: Math.cos(away) * power,
        // More up than down, as from a popper.
        reachY: Math.sin(away) * power - spread * 0.45,
        fall: between(70, 130) * Math.max(gravity, 0),
        size: between(5, 10),
        shape: shape === "mixed" ? shapes[index % shapes.length] : shape,
        color: paints[index % paints.length],
        angle: Math.random(),
        spin: between(-0.8, 0.8),
        flip: between(0.4, 1.2),
      });
    }

    function step() {
      if (!pen || !sheet) return;
      const time = performance.now();
      flying.current = flying.current.filter(
        ({ born, life }) => time < born + life,
      );
      if (flying.current.length === 0) {
        stop();
        return;
      }
      pen.clearRect(0, 0, sheet.clientWidth, sheet.clientHeight);
      for (const piece of flying.current) draw(pen, piece, time);
      frame.current = requestAnimationFrame(step);
    }
    if (!frame.current) frame.current = requestAnimationFrame(step);
  }

  useTrigger({ root, trigger, replay, onPlay: play, onStop: stop });

  return (
    <div
      {...props}
      ref={root}
      className={cn("relative isolate min-w-0", className)}
    >
      {children}
      {/* Behind the content, so that stays readable. */}
      <canvas
        ref={canvas}
        aria-hidden
        width={0}
        height={0}
        className="pointer-events-none absolute -z-10 hidden max-w-none print:hidden"
      />
    </div>
  );
}
