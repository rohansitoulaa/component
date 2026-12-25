"use client";

import {
  Children,
  useEffect,
  useImperativeHandle,
  useRef,
  type ComponentProps,
} from "react";
import { cn } from "@/lib/utils";

// Splits by what people see as one letter, so accents and emoji stay whole.
const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });

/** Seconds a scrambled character stays before the next one. */
const flicker = 0.05;

type Cell = {
  node: HTMLSpanElement;
  letter: string;
  /** Characters about as wide as the letter, so they fit in its place. */
  choices: string[];
  /** Its middle, from the left of the button. */
  middle: number;
  solved: boolean;
};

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

export interface EncryptButtonProps extends ComponentProps<"button"> {
  /** The label. Text only, because it is taken apart letter by letter. */
  children: string | number | readonly (string | number)[];
  /** How long it takes to resolve the whole label, in milliseconds. */
  duration?: number;
  /** The characters to scramble with. */
  characters?: string;
}

export function EncryptButton({
  children,
  duration = 850,
  characters = "ABCDEFHKLNRSTUVXYZacdeghknopqsuvxyz0123456789#$%&*+=?/<>[]!:;|ijlt",
  type = "button",
  disabled,
  className,
  ref,
  ...props
}: EncryptButtonProps) {
  const words = Children.toArray(children).join("");
  const button = useRef<HTMLButtonElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const code = useRef<HTMLSpanElement>(null);
  const band = useRef<HTMLSpanElement>(null);

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  useEffect(() => {
    const element = button.current;
    const real = label.current;
    const cover = code.current;
    const light = band.current;
    if (!element || !real || !cover || !light || disabled) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let cells: Cell[] = [];
    let time = 0;
    let untilFlicker = 0;

    /** Makes a cell exactly where the browser placed each letter. */
    function takeApart() {
      const text = real?.firstChild;
      const pen = document.createElement("canvas").getContext("2d");
      if (!element || !real || !cover || !text || !pen) return [];
      pen.font = getComputedStyle(real).font;
      const pool = [...characters].map((character) => ({
        character,
        width: pen.measureText(character).width,
      }));
      const outer = element.getBoundingClientRect();
      const inner = cover.getBoundingClientRect();
      // A press shrinks the button for a moment, and the letters with it.
      const zoom = element.offsetWidth / outer.width;
      const range = document.createRange();
      const found: Cell[] = [];
      let from = 0;

      for (const { segment: letter } of segmenter.segment(words)) {
        range.setStart(text, from);
        from += letter.length;
        range.setEnd(text, from);
        if (letter.trim() === "") continue;
        const place = range.getBoundingClientRect();
        const width = place.width * zoom;
        const middle = place.left + place.width / 2;
        const fitting = pool.filter(
          (choice) => Math.abs(choice.width - width) < Math.max(width * 0.3, 2),
        );
        const node = document.createElement("span");
        node.className = "absolute -translate-1/2 whitespace-pre";
        node.style.left = `${(middle - inner.left) * zoom}px`;
        node.style.top = `${(place.top + place.height / 2 - inner.top) * zoom}px`;
        found.push({
          node,
          letter,
          choices: fitting.length
            ? fitting.map(({ character }) => character)
            : [letter],
          middle: (middle - outer.left) * zoom,
          solved: false,
        });
      }
      return found;
    }

    function finish() {
      if (!real || !cover || !light) return;
      cells = [];
      cover.replaceChildren();
      real.style.opacity = "";
      light.style.opacity = "0";
    }

    function step(seconds: number) {
      if (!element || !light) return false;
      time += seconds * 1000;
      if (time >= duration) {
        finish();
        return false;
      }
      untilFlicker -= seconds;
      const change = untilFlicker <= 0;
      if (change) untilFlicker = flicker;

      // The first fifth stays fully scrambled. Then the light sets off.
      const share = (time / duration - 0.2) / 0.8;
      const front = share * (element.offsetWidth + 40) - 20;
      for (const cell of cells) {
        if (cell.solved) continue;
        if (cell.middle < front) {
          cell.solved = true;
          cell.node.textContent = cell.letter;
        } else if (change) {
          const pick = Math.floor(Math.random() * cell.choices.length);
          cell.node.textContent = cell.choices[pick];
        }
      }
      light.style.translate = `${front - light.offsetWidth / 2}px 0`;
      light.style.opacity = String(Math.min(Math.max(share * 8, 0), 1));
      return true;
    }

    const loop = createLoop(element, step);

    function run() {
      if (!element || !real || !cover || cells.length > 0) return;
      if (reducedMotion.matches || element.matches(":disabled")) return;
      cells = takeApart();
      if (cells.length === 0) return;
      cover.replaceChildren(...cells.map(({ node }) => node));
      real.style.opacity = "0";
      time = untilFlicker = 0;
      step(0);
      loop.start();
    }
    function enter(event: PointerEvent) {
      if (event.pointerType !== "touch") run();
    }
    function tap(event: PointerEvent) {
      if (event.pointerType === "touch") run();
    }
    function focus() {
      if (element?.matches(":focus-visible")) run();
    }

    element.addEventListener("pointerenter", enter);
    element.addEventListener("pointerdown", tap);
    element.addEventListener("focus", focus);
    return () => {
      loop.destroy();
      element.removeEventListener("pointerenter", enter);
      element.removeEventListener("pointerdown", tap);
      element.removeEventListener("focus", focus);
      finish();
    };
  }, [words, characters, duration, disabled]);

  return (
    <button
      {...props}
      ref={button}
      type={type}
      disabled={disabled}
      className={cn(
        "relative isolate inline-flex h-12 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-input bg-secondary px-6 text-base font-semibold whitespace-nowrap text-secondary-foreground transition-[scale,border-color] duration-(--duration) ease-(--ease) select-none enabled:hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-[border-color] motion-reduce:duration-150",
        className,
      )}
    >
      <span
        ref={band}
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 -z-10 w-24 bg-linear-to-r from-transparent via-primary/35 to-transparent opacity-0"
      />
      {/* The label stays in place while the code covers it, so the width never
          changes and screen readers only ever find the real one. */}
      <span className="relative">
        <span ref={label}>{words}</span>
        <span
          ref={code}
          aria-hidden
          className="pointer-events-none absolute inset-0"
        />
      </span>
    </button>
  );
}
