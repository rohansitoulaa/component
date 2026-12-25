"use client";

import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  useEffect,
  useRef,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const spring = { type: "spring", bounce: 0, duration: 0.4 } as const;
/** How far a finger moves sideways before it drags, in pixels. */
const dragStart = 4;
/** How long the divider glides on after a flick, in seconds. */
const glide = 0.12;

const shapes = {
  wide: "aspect-video",
  photo: "aspect-4/3",
  square: "aspect-square",
};

const clamp = (value: number) => Math.min(Math.max(value, 0), 100);

type Held = {
  id: number;
  startX: number;
  dragging: boolean;
  /** Where the pointer has been, for the speed. */
  trail: { x: number; time: number }[];
};

/** One of the two photos, with its word in a corner. */
function Side({
  photo,
  label,
  className,
}: {
  photo?: ReactNode;
  label?: string;
  className: string;
}) {
  return (
    <div
      data-failed={photo ? undefined : ""}
      ref={(box) => {
        // It may have failed before React was listening.
        const image = box?.querySelector("img");
        if (box && image?.complete && image.naturalWidth === 0) {
          box.dataset.failed = "";
        }
      }}
      onErrorCapture={(event) => {
        event.currentTarget.dataset.failed = "";
      }}
      onLoadCapture={(event) => {
        // The icon below loads too, being an svg.
        if (event.target instanceof HTMLImageElement) {
          delete event.currentTarget.dataset.failed;
        }
      }}
      className="group/photo absolute inset-0 bg-muted data-failed:[&_img]:opacity-0 [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover"
    >
      {photo}
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(
          "absolute top-1/2 hidden size-10 -translate-1/2 text-muted-foreground group-data-failed/photo:block",
          className === "left-3" ? "left-1/4" : "left-3/4",
        )}
      >
        <path d="M4 5h16v14H4zM4 16l5-5 4 4 2.5-2.5L20 17M15.5 9h.01" />
      </svg>
      {label && (
        <span
          className={cn(
            "absolute top-3 max-w-[calc(50%-1.25rem)] wrap-anywhere rounded-md bg-card px-2.5 py-1 text-sm font-semibold text-card-foreground",
            className,
          )}
        >
          {label}
        </span>
      )}
    </div>
  );
}

export interface BeforeAfterCardProps extends Omit<
  ComponentProps<"article">,
  "title" | "children"
> {
  /** The photo from before, such as an `<img>`. Shown on the left. */
  before: ReactNode;
  /** The photo from after, taken from the same spot. Shown on the right. */
  after: ReactNode;
  /** What was done, or where. */
  title?: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** A line or two about the work. */
  description?: ReactNode;
  /** Something to press below the text, such as a link to the project. */
  action?: ReactNode;
  /** Where the divider starts, from 0 at the left to 100. */
  start?: number;
  /** The shape of the photos. */
  shape?: "wide" | "photo" | "square";
  /** Shows the two words on the photos. */
  showLabels?: boolean;
  /** The word on the first photo. */
  beforeLabel?: string;
  /** The word on the second photo. */
  afterLabel?: string;
  /** Names the handle for screen readers. */
  label?: string;
}

export function BeforeAfterCard({
  before,
  after,
  title,
  headingLevel = 3,
  description,
  action,
  start = 50,
  shape = "photo",
  showLabels = true,
  beforeLabel = "Before",
  afterLabel = "After",
  label = `${beforeLabel} and ${afterLabel}`,
  className,
  ...props
}: BeforeAfterCardProps) {
  const Heading = `h${headingLevel}` as const;
  const reducedMotion = useReducedMotion();
  const first = clamp(start);
  const box = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const held = useRef<Held | null>(null);
  const position = useMotionValue(first);
  /** How far the divider still is from the pointer that drags it. */
  const behind = useMotionValue(0);
  /** Where the pointer is, in the same 0 to 100. */
  const pointer = useRef(0);

  const rest = useTransform(position, (value) => 100 - value);
  const clipPath = useMotionTemplate`inset(0 ${rest}% 0 0)`;
  const line = useMotionTemplate`translateX(${position}%)`;
  // The knob stays whole at both ends, while the line goes all the way.
  const knob = useMotionTemplate`translateX(clamp(1.75rem, ${position}%, calc(100% - 1.75rem)))`;

  const describe = (value: number) =>
    `${Math.round(value)}% ${beforeLabel}, ${100 - Math.round(value)}% ${afterLabel}`;

  useEffect(() => {
    position.stop();
    position.set(first);
  }, [first, position]);

  // Written straight to the element, since it changes on every frame.
  useMotionValueEvent(position, "change", (value) => {
    handle.current?.setAttribute("aria-valuenow", `${Math.round(value)}`);
    handle.current?.setAttribute("aria-valuetext", describe(value));
  });
  useMotionValueEvent(behind, "change", (value) => {
    if (held.current?.dragging) position.set(clamp(pointer.current + value));
  });

  function getSpot(clientX: number) {
    const { left, width } = box.current!.getBoundingClientRect();
    return width === 0 ? position.get() : ((clientX - left) / width) * 100;
  }

  function moveTo(next: number, velocity = 0) {
    if (reducedMotion) position.jump(clamp(next));
    else animate(position, clamp(next), { ...spring, velocity });
  }

  function take(event: PointerEvent<HTMLDivElement>, current: Held) {
    current.dragging = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    position.stop();
    behind.stop();
    pointer.current = getSpot(event.clientX);
    const gap = position.get() - pointer.current;
    behind.jump(gap);
    // Held by the knob it keeps its distance. From elsewhere it catches up.
    const onKnob = handle.current?.contains(event.target as Node);
    if (onKnob) return;
    if (reducedMotion) {
      behind.jump(0);
      position.jump(clamp(pointer.current));
    } else animate(behind, 0, spring);
  }

  function press(event: PointerEvent<HTMLDivElement>) {
    if (held.current || event.button !== 0) return;
    const { pointerId, clientX, timeStamp } = event;
    held.current = {
      id: pointerId,
      startX: clientX,
      dragging: false,
      trail: [{ x: clientX, time: timeStamp }],
    };
    // A finger may be on its way to scroll the page, so that one waits.
    if (event.pointerType === "mouse") take(event, held.current);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const current = held.current;
    if (current?.id !== event.pointerId) return;
    current.trail.push({ x: event.clientX, time: event.timeStamp });
    if (current.trail.length > 12) current.trail.shift();
    if (!current.dragging) {
      if (Math.abs(event.clientX - current.startX) < dragStart) return;
      take(event, current);
      return;
    }
    pointer.current = getSpot(event.clientX);
    position.set(clamp(pointer.current + behind.get()));
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    const current = held.current;
    if (current?.id !== event.pointerId) return;
    held.current = null;
    if (event.type !== "pointerup") {
      behind.stop();
      return;
    }
    const spot = getSpot(event.clientX);
    if (!current.dragging) {
      // A tap. On the knob itself there is nowhere to go.
      if (!handle.current?.contains(event.target as Node)) moveTo(spot);
      return;
    }
    const left = behind.get();
    const catching = behind.isAnimating();
    behind.stop();
    const width = box.current!.clientWidth;
    const recent = current.trail.find(
      ({ time }) => event.timeStamp - time < 80,
    );
    // Holding still before letting go leaves nothing recent, so no speed.
    const speed =
      recent && width > 0
        ? (((event.clientX - recent.x) / width) * 100 * 1000) /
          Math.max(event.timeStamp - recent.time, 1)
        : 0;
    if (reducedMotion) return;
    if (catching || Math.abs(speed) > 40) {
      moveTo(spot + (catching ? 0 : left) + speed * glide, speed);
    }
  }

  function pressKey(event: KeyboardEvent<HTMLDivElement>) {
    const value = position.get();
    const step = event.shiftKey ? 20 : 5;
    const next = {
      ArrowLeft: value - step,
      ArrowDown: value - step,
      ArrowRight: value + step,
      ArrowUp: value + step,
      PageDown: value - 20,
      PageUp: value + 20,
      Home: 0,
      End: 100,
    }[event.key];
    if (next === undefined || event.altKey || event.metaKey || event.ctrlKey) {
      return;
    }
    event.preventDefault();
    position.jump(clamp(next));
  }

  return (
    <article
      {...props}
      className={cn(
        "w-full min-w-0 rounded-2xl border border-border bg-card text-card-foreground shadow-base",
        className,
      )}
    >
      <div
        ref={box}
        onPointerDown={press}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={(event) => {
          // A finger leaves the photo it pressed for this box. That is no end.
          if (event.target === event.currentTarget) release(event);
        }}
        // Keeps the browser from picking up a photo instead.
        onDragStart={(event) => event.preventDefault()}
        className={cn(
          "group/compare relative touch-pan-y overflow-clip select-none",
          title || description || action
            ? "rounded-t-[calc(var(--radius)*1.8-1px)]"
            : "rounded-[calc(var(--radius)*1.8-1px)]",
          "cursor-ew-resize",
          shapes[shape],
        )}
      >
        <Side
          photo={after}
          label={showLabels ? afterLabel : undefined}
          className="right-3"
        />
        <motion.div className="absolute inset-0" style={{ clipPath }}>
          <Side
            photo={before}
            label={showLabels ? beforeLabel : undefined}
            className="left-3"
          />
        </motion.div>
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{ transform: line }}
        >
          <div className="absolute inset-y-0 left-0 w-0.5 -translate-x-1/2 bg-card" />
        </motion.div>
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{ transform: knob }}
        >
          <div
            ref={handle}
            role="slider"
            tabIndex={0}
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(first)}
            aria-valuetext={describe(first)}
            onKeyDown={pressKey}
            className="pointer-events-auto absolute top-1/2 left-0 grid size-11 -translate-1/2 place-items-center rounded-full border border-border bg-card text-card-foreground shadow-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-6 *:transition-[translate] *:duration-(--duration) *:ease-(--ease) motion-reduce:*:transition-none"
            >
              <path
                d="m9 7-5 5 5 5"
                className="group-active/compare:-translate-x-0.5"
              />
              <path
                d="m15 7 5 5-5 5"
                className="group-active/compare:translate-x-0.5"
              />
            </svg>
          </div>
        </motion.div>
      </div>

      {(title || description || action) && (
        <div className="flex flex-col items-start gap-4 p-5">
          {(title || description) && (
            <div className="flex flex-col gap-1.5">
              {title && (
                <Heading className="text-xl font-semibold text-balance wrap-anywhere">
                  {title}
                </Heading>
              )}
              {description && (
                <p className="text-pretty wrap-anywhere text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
          )}
          {action}
        </div>
      )}
    </article>
  );
}
