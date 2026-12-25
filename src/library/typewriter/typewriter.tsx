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

/* Hides the text from the server until the typing can start, so it never
   shows in full first. It comes back by itself when the script doesn't
   arrive. The caret is solid while it moves and blinks while it rests. */
const styles = `
@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
  [data-typewriter="waiting"] { animation: typewriter-wait 4s step-end; }
}
[data-typewriter="resting"] [data-caret] { animation: typewriter-blink 1s step-end infinite; }
[data-typewriter="done"] [data-caret] { animation: typewriter-blink 1s step-end 4 forwards; }
[data-typewriter="paused"] [data-caret] { animation: none; }
@keyframes typewriter-wait { from { opacity: 0; } to { opacity: 1; } }
@keyframes typewriter-blink { 0% { opacity: 1; } 50%, 100% { opacity: 0; } }
`;

// Splits by what people see as one letter, so accents and emoji stay whole.
const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });

function toLetters(text: string) {
  return Array.from(segmenter.segment(text), (part) => part.segment);
}

/** Whether the text from the server is on screen and can already be read. */
function isAlreadyRead(element: Element) {
  const { top, bottom, width } = element.getBoundingClientRect();
  const hidden = element
    .getAnimations()
    .some(
      (animation) =>
        animation instanceof CSSAnimation &&
        animation.animationName === "typewriter-wait",
    );
  return width > 0 && bottom > 0 && top < innerHeight && !hidden;
}

/** The part of a line where `letter` is, or nothing when the line is empty. */
function getPlace(node: Node | null, start: number, end: number) {
  if (!node) return;
  const range = document.createRange();
  range.setStart(node, start);
  range.setEnd(node, end);
  return [...range.getClientRects()].at(-1);
}

/* The space after the text is the caret's own, so it never sticks out. */
const carets = {
  bar: { space: "pe-[0.16em]", shape: "start-[0.05em] h-[1.1em] w-[0.08em]" },
  block: { space: "pe-[0.6em]", shape: "start-[0.05em] h-[1.1em] w-[0.5em]" },
  underline: {
    space: "pe-[0.6em]",
    shape: "start-[0.05em] mt-[0.5em] h-[0.08em] w-[0.5em]",
  },
  none: { space: "", shape: "hidden" },
};

export interface TypewriterProps extends Omit<
  ComponentProps<"span">,
  "children"
> {
  /** What is typed. A list is typed, erased and replaced, one after another. */
  text: string | readonly string[];
  /** Milliseconds for each letter. Erasing is more than twice as fast. */
  speed?: number;
  /** How long a finished text stays before it is erased, in milliseconds. */
  hold?: number;
  /** Starts the list over after its last text. Without it, the last one stays. */
  loop?: boolean;
  /** Types in an uneven rhythm with a short stop after a comma or full stop. */
  natural?: boolean;
  /** The shape of the caret. */
  caret?: "bar" | "block" | "underline" | "none";
}

export function Typewriter({
  text,
  speed = 60,
  hold = 1600,
  loop = false,
  natural = true,
  caret = "bar",
  className,
  ref,
  ...props
}: TypewriterProps) {
  const texts = typeof text === "string" ? [text] : text;
  // The same words in a new list are not a change.
  const key = JSON.stringify(texts);
  /** What shows without motion or script. */
  const still = loop ? 0 : texts.length - 1;
  const root = useRef<HTMLSpanElement>(null);
  const caretBox = useRef<HTMLSpanElement>(null);
  /** The text being typed, and how many of its letters show. */
  const place = useRef({ index: 0, count: 0, erasing: false });
  const before = useRef<string[]>(undefined);
  const reducedMotion = useReducedMotion();

  useImperativeHandle(ref, () => root.current as HTMLSpanElement, []);

  const getTiming = useEffectEvent(() => ({ speed, hold, natural }));

  useLayoutEffect(() => {
    const box = root.current;
    const mark = caretBox.current;
    if (!box || !mark) return;

    const now = place.current;
    const lines = (JSON.parse(key) as string[]).map(toLetters);
    const slots = [...box.querySelectorAll<HTMLElement>("[data-line]")].map(
      (line) => ({
        line,
        typed: line.querySelector<HTMLElement>("[data-typed]")!,
        rest: line.querySelector<HTMLElement>("[data-rest]")!,
      }),
    );
    if (lines.length === 0) return;

    /** Every text whole, and only the one that stays in sight. */
    function showStill() {
      slots.forEach(({ line, typed, rest }, index) => {
        line.style.visibility = index === still ? "visible" : "hidden";
        typed.textContent = lines[index].join("");
        rest.textContent = "";
      });
      Object.assign(now, {
        index: still,
        count: lines[still].length,
        erasing: false,
      });
    }

    /** The caret goes to the edge of the last letter, where the browser put it. */
    function moveCaret() {
      if (!box || !mark) return;
      const { typed, rest } = slots[now.index];
      const letters = lines[now.index];
      const last = letters[now.count - 1];
      const length = typed.textContent.length;
      const spot = last
        ? getPlace(typed.firstChild, length - last.length, length)
        : getPlace(rest.firstChild, 0, letters[0]?.length ?? 0);
      const outer = box.getBoundingClientRect();
      const rtl = getComputedStyle(typed).direction === "rtl";
      // Something around it may be scaled.
      const zoom = outer.width ? box.offsetWidth / outer.width : 1;
      const area = spot ?? outer;
      const edge = Boolean(last) === rtl ? area.left : area.right;
      mark.dir = rtl ? "rtl" : "ltr";
      mark.style.translate = `${((spot ? edge : outer.left) - outer.left) * zoom}px ${(area.top + area.height / 2 - outer.top) * zoom}px`;
    }

    function show() {
      slots.forEach(({ line }, index) => {
        line.style.visibility = index === now.index ? "visible" : "hidden";
      });
      const { typed, rest } = slots[now.index];
      const letters = lines[now.index];
      typed.textContent = letters.slice(0, now.count).join("");
      rest.textContent = letters.slice(now.count).join("");
      moveCaret();
    }

    const read = box.dataset.typewriter === "waiting" && isAlreadyRead(box);
    if (reducedMotion || read) {
      showStill();
      box.dataset.typewriter = "still";
      before.current = lines.map((letters) => letters.join(""));
      return;
    }

    // New words keep the letters they start with, and go on from there.
    const old = before.current?.[now.index];
    now.index = Math.min(now.index, lines.length - 1);
    if (old !== undefined && old !== lines[now.index].join("")) {
      const was = toLetters(old).slice(0, now.count);
      const same = was.findIndex((part, at) => part !== lines[now.index][at]);
      now.count = same === -1 ? was.length : same;
      now.erasing = false;
    }
    before.current = lines.map((letters) => letters.join(""));
    now.count = Math.min(now.count, lines[now.index].length);
    show();
    box.dataset.typewriter = "paused";

    let timer: ReturnType<typeof setTimeout> | undefined;
    let onScreen = false;

    function wait(time: number) {
      timer = setTimeout(step, time);
    }

    /** One letter more or less, then the wait until the next. */
    function step() {
      if (!box) return;
      const timing = getTiming();
      const letters = lines[now.index];
      const isLast = now.index === lines.length - 1;

      if (now.erasing) {
        if (now.count > 0) {
          now.count--;
          box.dataset.typewriter = "typing";
          show();
          wait(timing.speed * 0.45);
          return;
        }
        now.erasing = false;
        now.index = isLast ? 0 : now.index + 1;
        show();
        wait(timing.speed * 5);
        return;
      }
      if (now.count < letters.length) {
        now.count++;
        box.dataset.typewriter = "typing";
        show();
        const pause = /[.,!?;:…،؟。、]$/.test(letters[now.count - 1]) ? 4 : 1;
        const uneven = timing.natural ? (0.6 + Math.random() * 0.8) * pause : 1;
        const finished = now.count === letters.length;
        wait(finished ? 0 : timing.speed * uneven);
        return;
      }
      if (lines.length === 1 || (isLast && !loop)) {
        box.dataset.typewriter = "done";
        return;
      }
      box.dataset.typewriter = "resting";
      now.erasing = true;
      wait(timing.hold);
    }

    function update() {
      if (!box) return;
      clearTimeout(timer);
      timer = undefined;
      if (onScreen && !document.hidden) wait(0);
      else box.dataset.typewriter = "paused";
    }

    const observer = new IntersectionObserver((entries) => {
      const next = entries[entries.length - 1].isIntersecting;
      if (next === onScreen) return;
      onScreen = next;
      update();
    });
    // The lines may break elsewhere once the box or the font changes.
    const resizer = new ResizeObserver(moveCaret);
    observer.observe(box);
    resizer.observe(box);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      resizer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [key, still, loop, reducedMotion]);

  return (
    <span
      {...props}
      ref={root}
      data-typewriter="waiting"
      className={cn(
        "relative inline-grid max-w-full wrap-anywhere",
        carets[caret].space,
        className,
      )}
    >
      <style href="typewriter" precedence="component">
        {styles}
      </style>
      <span className="sr-only select-none">{texts.join(", ")}</span>
      {/* All texts share one place, so the longest one sets the size. The
          letters still to come are there already, which keeps every word on
          its line. */}
      {texts.map((line, index) => (
        <span
          key={index}
          data-line
          aria-hidden
          className={cn(
            "col-start-1 row-start-1 min-w-0",
            index !== still && "invisible",
          )}
        >
          <bdi>
            <span data-typed>{line}</span>
            <span data-rest className="opacity-0 print:opacity-100" />
          </bdi>
        </span>
      ))}
      <span
        ref={caretBox}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 size-0 in-data-[typewriter=still]:hidden in-data-[typewriter=waiting]:hidden print:hidden"
      >
        <span
          data-caret
          className={cn(
            "absolute top-0 -translate-y-1/2 bg-primary forced-colors:bg-[CanvasText]",
            carets[caret].shape,
          )}
        />
      </span>
    </span>
  );
}
