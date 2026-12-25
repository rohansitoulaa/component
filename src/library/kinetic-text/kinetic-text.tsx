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

/* Hides the text from the server until the letters can move, so it never
   shows first and then vanishes. It comes back by itself when the script
   doesn't arrive. */
const styles = `
@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
  [data-kinetic-text="waiting"] { animation: kinetic-text-wait 4s step-end; }
}
@keyframes kinetic-text-wait { from { opacity: 0; } to { opacity: 1; } }
`;

// Splits by what people see as one letter, so accents and emoji stay whole.
const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });

/** Scripts whose letters are joined. Their words move in one piece. */
const joined =
  /[\p{Script=Arabic}\p{Script=Syriac}\p{Script=Mongolian}\p{Script=Nko}\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Gurmukhi}]/u;

/** Above this many letters whole words move, to keep it smooth. */
const manyLetters = 120;
/** The last letter never waits longer than this, in milliseconds. */
const longestWait = 1500;

const settle = "cubic-bezier(0.22, 1, 0.36, 1)";
const overshoot = "cubic-bezier(0.34, 1.35, 0.64, 1)";

type Movement = "flip" | "spin" | "scatter";
type Order = "start" | "end" | "center" | "random";
type Piece = { node: HTMLSpanElement; left: number; right: number };

function isInSight(element: Element) {
  const { top, bottom, width } = element.getBoundingClientRect();
  return width > 0 && bottom > 0 && top < innerHeight;
}

/** Whether the text from the server is on screen and can already be read. */
function isAlreadyRead(element: Element) {
  const hidden = element
    .getAnimations()
    .some(
      (animation) =>
        animation instanceof CSSAnimation &&
        animation.animationName === "kinetic-text-wait",
    );
  return isInSight(element) && !hidden;
}

/** Makes a piece exactly where the browser placed each letter. */
function takeApart(text: Text, box: HTMLElement): Piece[] {
  const letters = Array.from(
    segmenter.segment(text.data),
    (part) => part.segment,
  );
  const outer = box.getBoundingClientRect();
  // Something around it may be scaled.
  const zoom = outer.width ? box.offsetWidth / outer.width : 1;
  const range = document.createRange();
  const groups: { text: string; whole: boolean; rect: DOMRect }[] = [];
  let from = 0;
  let previous: (typeof groups)[number] | undefined;

  for (const letter of letters) {
    range.setStart(text, from);
    from += letter.length;
    range.setEnd(text, from);
    if (letter.trim() === "") {
      previous = undefined;
      continue;
    }
    const rect = range.getBoundingClientRect();
    const whole = letters.length > manyLetters || joined.test(letter);
    if (
      previous?.whole &&
      whole &&
      Math.abs(previous.rect.top - rect.top) < 1
    ) {
      const left = Math.min(previous.rect.left, rect.left);
      const right = Math.max(previous.rect.right, rect.right);
      previous.text += letter;
      previous.rect = new DOMRect(left, rect.top, right - left, rect.height);
    } else {
      previous = { text: letter, whole, rect };
      groups.push(previous);
    }
  }

  return groups.map(({ text: content, rect }) => {
    const node = document.createElement("span");
    node.className = "absolute -translate-1/2 leading-none whitespace-pre";
    node.style.left = `${(rect.left + rect.width / 2 - outer.left) * zoom}px`;
    node.style.top = `${(rect.top + rect.height / 2 - outer.top) * zoom}px`;
    node.textContent = content;
    return { node, left: rect.left, right: rect.right };
  });
}

function between(low: number, high: number) {
  return low + Math.random() * (high - low);
}

/** Where a piece comes from. It ends in its own place. */
function getFrames(movement: Movement, { left, right }: Piece): Keyframe[] {
  if (movement === "flip") {
    return [
      { opacity: 0, transform: "perspective(5em) rotateX(-110deg)" },
      { opacity: 1, offset: 0.25 },
      { opacity: 1, transform: "perspective(5em) rotateX(0deg)" },
    ];
  }
  if (movement === "spin") {
    return [
      { opacity: 0, transform: "rotate(-300deg) scale(0.4)" },
      { opacity: 1, offset: 0.35 },
      { opacity: 1, transform: "rotate(0deg) scale(1)" },
    ];
  }
  // Stays inside the window, so the page never gets wider.
  const size = right - left;
  const room = document.documentElement.clientWidth - right - size;
  const x = Math.min(Math.max(between(-60, 60), size - left), room);
  const y = between(0.7, 1.5) * (Math.random() < 0.5 ? -1 : 1);
  const angle = between(-140, 140);
  return [
    {
      opacity: 0,
      transform: `translate(${x}px, ${y}em) rotate(${angle}deg) scale(0.7)`,
    },
    { opacity: 1, offset: 0.4 },
    { opacity: 1, transform: "translate(0px, 0em) rotate(0deg) scale(1)" },
  ];
}

/** When each piece sets off, from 0 for the first to 1 for the last. */
function getTurns(count: number, order: Order) {
  const middle = (count - 1) / 2;
  const ranks = Array.from({ length: count }, (_, index) => {
    if (order === "end") return count - 1 - index;
    if (order === "center") return Math.abs(index - middle);
    if (order === "random") return Math.random() * count;
    return index;
  });
  const last = Math.max(...ranks, 1);
  // The gaps get shorter, so the row gathers pace instead of ticking.
  return ranks.map((rank) => 1 - (1 - rank / last) ** 1.4);
}

export interface KineticTextProps extends Omit<
  ComponentProps<"span">,
  "children"
> {
  /** The words. New ones play again. */
  text: string;
  /** How the letters arrive. */
  movement?: "flip" | "spin" | "scatter";
  /** Which letter goes first. */
  order?: "start" | "end" | "center" | "random";
  /** How long each letter moves, in milliseconds. */
  duration?: number;
  /** The wait between one letter and the next, in milliseconds. */
  stagger?: number;
}

export function KineticText({
  text,
  movement = "flip",
  order = "start",
  duration = 800,
  stagger = 45,
  className,
  ref,
  ...props
}: KineticTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  const real = useRef<HTMLSpanElement>(null);
  const stage = useRef<HTMLSpanElement>(null);
  /** The letters on their way. */
  const moving = useRef<HTMLSpanElement>(undefined);
  /** The words shown last. */
  const words = useRef(text);
  const seen = useRef(false);
  const reducedMotion = useReducedMotion();

  useImperativeHandle(ref, () => root.current as HTMLSpanElement, []);

  /** Starts every letter and returns their animations. */
  const start = useEffectEvent((pieces: Piece[]) => {
    const turns = getTurns(pieces.length, order);
    const wait = Math.min(stagger * (pieces.length - 1), longestWait);
    return pieces.map((piece, index) =>
      piece.node.animate(getFrames(movement, piece), {
        duration: Math.max(duration, 1),
        delay: turns[index] * wait,
        easing: movement === "scatter" ? settle : overshoot,
        fill: "backwards",
      }),
    );
  });

  useLayoutEffect(() => {
    const box = root.current;
    const label = real.current;
    const cover = stage.current;
    if (!box || !label || !cover) return;

    const old = words.current;
    words.current = text;
    const read = box.dataset.kineticText === "waiting" && isAlreadyRead(box);
    box.dataset.kineticText = "ready";

    function finish() {
      if (!label) return;
      seen.current = true;
      moving.current?.remove();
      moving.current = undefined;
      label.style.opacity = "";
    }

    /** The old words fade as one, letters halfway included. */
    function leave() {
      const node = label?.firstChild;
      if (!label || !cover || !(node instanceof Text)) return;
      // Puts the old words back for a moment, to see where they were.
      node.data = old;
      const was = cover.getBoundingClientRect();
      const group = moving.current ?? document.createElement("span");
      if (!moving.current) {
        group.className = "absolute inset-0";
        group.append(...takeApart(node, cover).map((piece) => piece.node));
        cover.append(group);
      }
      node.data = text;
      const now = cover.getBoundingClientRect();
      moving.current = undefined;
      for (const animation of group.getAnimations({ subtree: true })) {
        animation.pause();
      }
      const place = `translate(${was.left - now.left}px, ${was.top - now.top}px)`;
      group.animate(
        [
          { opacity: 1, transform: place },
          { opacity: 0, transform: `${place} translateY(-0.25em)` },
        ],
        { duration: 180, easing: settle, fill: "forwards" },
      ).onfinish = () => group.remove();
    }

    if (reducedMotion || read || text.trim() === "") {
      finish();
      return;
    }
    if (seen.current && old === text && !moving.current) return;
    if (seen.current && old !== text && old !== "" && isInSight(box)) leave();
    label.style.opacity = "0";

    let stopped = false;
    let played = false;
    let size = "";

    function play() {
      const node = label?.firstChild;
      if (!box || !cover || !(node instanceof Text)) return;
      const pieces = takeApart(node, cover);
      const group = document.createElement("span");
      group.className = "absolute inset-0";
      group.append(...pieces.map((piece) => piece.node));
      moving.current?.remove();
      moving.current = group;
      cover.append(group);
      seen.current = true;
      size = `${box.offsetWidth} ${box.offsetHeight}`;
      Promise.all(start(pieces).map(({ finished }) => finished)).then(
        () => {
          if (!stopped && moving.current === group) finish();
        },
        // Taken away halfway.
        () => {},
      );
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries[entries.length - 1].isIntersecting) {
        if (!played) play();
        played = true;
      } else if (seen.current) {
        played = true;
        finish();
      }
    });
    // The letters stand where the lines were, so new lines end the show.
    const resizer = new ResizeObserver(() => {
      if (moving.current && size !== `${box.offsetWidth} ${box.offsetHeight}`) {
        finish();
      }
    });
    observer.observe(box);
    resizer.observe(box);
    return () => {
      stopped = true;
      observer.disconnect();
      resizer.disconnect();
    };
  }, [text, reducedMotion]);

  return (
    <span
      dir="auto"
      {...props}
      ref={root}
      data-kinetic-text="waiting"
      className={cn(
        "relative inline-block max-w-full wrap-anywhere",
        className,
      )}
    >
      <style href="kinetic-text" precedence="component">
        {styles}
      </style>
      {/* The words themselves hold the place, unseen while the letters move.
          They are what gets read, copied and printed. */}
      <span ref={real} className="print:opacity-100!">
        {text}
      </span>
      <span
        ref={stage}
        aria-hidden
        className="pointer-events-none absolute inset-0 select-none print:hidden"
      />
    </span>
  );
}
