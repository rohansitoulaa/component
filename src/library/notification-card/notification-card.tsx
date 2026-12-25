"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  type PanInfo,
} from "motion/react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const spring = { type: "spring", bounce: 0, duration: 0.45 } as const;
/** The space between two messages once they are spread out, in pixels. */
const gap = 8;
/** How much smaller each message further back is. */
const shrink = 0.05;
/** How many show behind the first while they are stacked. */
const behind = 2;
/** A swipe faster than this sends it away, in pixels per second. */
const flick = 500;
/** How long the mouse can be off the stack before it closes, in milliseconds. */
const closeDelay = 180;

const textButton =
  "min-h-11 cursor-pointer touch-manipulation rounded-lg px-3 text-sm font-semibold whitespace-nowrap transition-[background-color,color,scale] duration-(--duration) ease-(--ease) select-none hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.98] motion-reduce:transition-[background-color,color] motion-reduce:duration-150";

export type Notification = {
  id: string;
  title: ReactNode;
  body?: ReactNode;
  /** When it came, such as "2 min". */
  time?: ReactNode;
  /** A small picture or icon in front. */
  icon?: ReactNode;
  /** Where the message leads. */
  href?: string;
};

type MessageProps = Notification & {
  /** Its place, the newest first. */
  index: number;
  total: number;
  open: boolean;
  /** Far enough back to be out of sight while stacked. */
  y: number;
  /** The height of the first message, once known. */
  front?: number;
  ownHeight: number;
  /** Off until the first heights are known, so nothing moves on load. */
  ready: boolean;
  peek: number;
  dismissLabel: string;
  onHeight: (id: string, height: number) => void;
  onDismiss: (id: string) => void;
};

function Message({
  id,
  title,
  body,
  time,
  icon,
  href,
  index,
  total,
  open,
  y,
  front,
  ownHeight,
  ready,
  peek,
  dismissLabel,
  onHeight,
  onDismiss,
}: MessageProps) {
  const reducedMotion = useReducedMotion();
  const titleId = useId();
  const card = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  /** The way it leaves: with the finger, or to the end for the button. */
  const way = useRef(1);
  const dragged = useRef(false);

  useLayoutEffect(() => {
    const element = card.current;
    if (!element) return;
    const measure = () => onHeight(id, element.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [id, onHeight]);

  function endDrag(_: unknown, { offset, velocity }: PanInfo) {
    const width = card.current?.offsetWidth ?? 0;
    const along = Math.sign(offset.x) || 1;
    const fast = velocity.x * along > flick;
    // Flicked back towards the middle, it stays.
    const back = velocity.x * along < -flick / 2;
    if (!fast && (back || Math.abs(offset.x) < width * 0.4)) return;
    way.current = along;
    onDismiss(id);
  }

  const measured = ownHeight > 0;
  const level = front ?? ownHeight;
  const hidden = !open && index > behind;
  // Stacked, only the lower edge shows, so a tall one is cut off at the top.
  const cut = open ? 0 : Math.max(ownHeight - level, 0);
  const move = !ready
    ? { duration: 0 }
    : reducedMotion
      ? { duration: 0, opacity: { duration: 0.15 } }
      : spring;

  return (
    <motion.li
      inert={!open && index > 0}
      data-message={id}
      style={{ zIndex: total - index }}
      className={cn(
        "inset-x-0 top-0 origin-bottom",
        measured || index > 0 ? "absolute" : "relative",
        // Bridges the gap, so the mouse never leaves on its way down.
        open &&
          index > 0 &&
          "before:absolute before:inset-x-0 before:-top-2 before:h-2",
      )}
      initial={{ opacity: 0, y: reducedMotion ? 0 : -24 }}
      animate={{
        opacity: hidden || !measured ? 0 : 1,
        y: open ? y : index * peek + level - ownHeight,
        scale: open ? 1 : 1 - Math.min(index, behind + 1) * shrink,
      }}
      exit="gone"
      variants={{
        gone: () => ({
          opacity: 0,
          transition: { duration: reducedMotion ? 0.15 : 0.2 },
        }),
      }}
      transition={move}
    >
      <motion.div
        ref={card}
        drag="x"
        dragDirectionLock
        dragSnapToOrigin
        dragMomentum={false}
        dragTransition={{ bounceStiffness: 400, bounceDamping: 40 }}
        style={{ x }}
        onPointerDownCapture={() => {
          dragged.current = false;
        }}
        onDragStart={() => {
          dragged.current = true;
        }}
        onDragEnd={endDrag}
        onClickCapture={(event) => {
          // Letting go over the link ends a drag. It is not a press.
          if (!dragged.current || event.detail === 0) return;
          event.preventDefault();
          event.stopPropagation();
        }}
        variants={{
          gone: () => ({
            x: reducedMotion
              ? x.get()
              : way.current * ((card.current?.offsetWidth ?? 400) + 40),
            transition: reducedMotion
              ? { duration: 0 }
              : { ...spring, duration: 0.35 },
          }),
        }}
        animate={{
          clipPath: `inset(${cut}px -2rem -2rem -2rem)`,
        }}
        initial={false}
        transition={move}
        aria-labelledby={titleId}
        className="relative flex touch-pan-y items-start gap-3 rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-base select-none"
      >
        {icon && (
          <div
            ref={(box) => {
              // It may have failed before React was listening.
              const image = box?.querySelector("img");
              if (box && image?.complete && image.naturalWidth === 0) {
                box.dataset.failed = "";
              }
            }}
            // The words are enough without the picture.
            onErrorCapture={(event) => {
              event.currentTarget.dataset.failed = "";
            }}
            className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-secondary text-secondary-foreground [&_img]:size-full [&_img]:object-cover [&_svg]:size-5 data-failed:hidden"
          >
            {icon}
          </div>
        )}
        <div className="flex min-w-0 grow flex-col gap-0.5">
          <div className="flex items-baseline justify-between gap-3 pe-10">
            <p
              id={titleId}
              className="min-w-0 font-semibold text-pretty wrap-anywhere"
            >
              {href ? (
                <a
                  href={href}
                  draggable={false}
                  className="before:absolute before:inset-0 before:rounded-2xl focus-visible:outline-none focus-visible:before:outline-2 focus-visible:before:-outline-offset-4 focus-visible:before:outline-ring"
                >
                  {title}
                </a>
              ) : (
                title
              )}
            </p>
            {time && (
              <span className="shrink-0 text-sm whitespace-nowrap text-muted-foreground">
                {time}
              </span>
            )}
          </div>
          {body && (
            <p className="text-pretty wrap-anywhere text-muted-foreground">
              {body}
            </p>
          )}
        </div>
        <button
          type="button"
          aria-label={dismissLabel}
          aria-describedby={titleId}
          data-dismiss
          onClick={() => {
            const rtl =
              card.current !== null &&
              getComputedStyle(card.current).direction === "rtl";
            way.current = rtl ? -1 : 1;
            onDismiss(id);
          }}
          className="absolute end-1.5 top-1.5 grid size-11 cursor-pointer touch-manipulation place-items-center rounded-xl text-muted-foreground transition-[background-color,color,scale] duration-(--duration) ease-(--ease) hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.96] motion-reduce:transition-[background-color,color] motion-reduce:duration-150"
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            className="size-5"
          >
            <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />
          </svg>
        </button>
      </motion.div>
    </motion.li>
  );
}

export interface NotificationCardProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  /** What the messages are, such as "Messages". */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** The messages, newest first. */
  items: readonly Notification[];
  /** Called with the ids that were sent away. Take them out of `items`. */
  onDismiss: (ids: string[]) => void;
  /** The most that are spread out at once. The rest follow as these go. */
  limit?: number;
  /** How far each message sticks out below the one in front, in pixels. */
  peek?: number;
  /** The button while stacked. */
  openLabel?: (count: number) => string;
  /** The button while spread out. */
  closeLabel?: string;
  /** The button that sends all of them away. */
  clearLabel?: string;
  /** Names the button on each message. */
  dismissLabel?: string;
  /** Shown when there are none. */
  emptyLabel?: ReactNode;
}

export function NotificationCard({
  title,
  headingLevel = 3,
  items,
  onDismiss,
  limit = 4,
  peek = 10,
  openLabel = (count) => `Show all ${count}`,
  closeLabel = "Show less",
  clearLabel = "Clear all",
  dismissLabel = "Dismiss",
  emptyLabel = "Nothing new",
  className,
  ...props
}: NotificationCardProps) {
  const Heading = `h${headingLevel}` as const;
  const listId = useId();
  const section = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const closing = useRef<number>(undefined);
  const [wanted, setWanted] = useState(false);
  const [ready, setReady] = useState(false);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const several = items.length > 1;
  const open = wanted && several;
  const shown = items.slice(0, Math.max(limit, 1));
  const front = shown.length > 0 ? heights[shown[0].id] : undefined;

  useEffect(() => () => window.clearTimeout(closing.current), []);

  const measured = front !== undefined;
  useEffect(() => {
    if (ready || !measured) return;
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, [ready, measured]);

  const [setHeight] = useState(() => (id: string, height: number) => {
    setHeights((all) => (all[id] === height ? all : { ...all, [id]: height }));
  });

  function setOpen(next: boolean) {
    window.clearTimeout(closing.current);
    setWanted(next);
  }

  function dismiss(ids: string[]) {
    // The button that was pressed goes away, so focus moves on first.
    const from = document.activeElement?.closest("[data-message]");
    if (from && section.current?.contains(from)) {
      const place = shown.findIndex(({ id }) => ids.includes(id));
      const next = shown[place + 1] ?? shown[place - 1];
      const button = next
        ? [
            ...section.current.querySelectorAll<HTMLElement>("[data-message]"),
          ].find((message) => message.dataset.message === next.id)
        : undefined;
      if (button) {
        // Stacked, the next one takes no focus until it is in front.
        button.inert = false;
        button
          .querySelector<HTMLElement>("[data-dismiss]")
          ?.focus({ preventScroll: true });
      } else heading.current?.focus({ preventScroll: true });
    }
    onDismiss(ids);
  }

  const places: number[] = [];
  let below = 0;
  for (const { id } of shown) {
    places.push(below);
    below += (heights[id] ?? 0) + gap;
  }

  return (
    <section
      {...props}
      ref={section}
      aria-labelledby={`${listId}-title`}
      className={cn("w-full min-w-0 text-foreground", className)}
    >
      <div className="flex min-h-11 flex-wrap items-center gap-x-2 pb-2">
        <Heading
          ref={heading}
          id={`${listId}-title`}
          tabIndex={-1}
          className="min-w-0 grow basis-32 rounded-sm text-xl font-semibold text-balance wrap-anywhere focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {title}
        </Heading>
        {several && (
          <div className="flex flex-wrap items-center">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={listId}
              onClick={() => setOpen(!open)}
              className={textButton}
            >
              {open ? closeLabel : openLabel(items.length)}
            </button>
            <button
              type="button"
              onClick={() => {
                heading.current?.focus({ preventScroll: true });
                onDismiss(items.map(({ id }) => id));
              }}
              className={textButton}
            >
              {clearLabel}
            </button>
          </div>
        )}
      </div>

      <div
        // Only the first message takes up room. The rest spread over the page.
        style={{ paddingBottom: Math.min(shown.length - 1, behind) * peek }}
        className={cn(open && "relative z-10")}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setOpen(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== "mouse" || event.buttons > 0) return;
          window.clearTimeout(closing.current);
          closing.current = window.setTimeout(
            () => setWanted(false),
            closeDelay,
          );
        }}
        onClickCapture={(event) => {
          // The first tap on a stack spreads it. Keys have no detail.
          if (open || !several || event.detail === 0) return;
          if ((event.target as Element).closest("[data-dismiss]")) return;
          event.preventDefault();
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            event.stopPropagation();
            setOpen(false);
          }
        }}
      >
        <ul id={listId} style={{ height: front }} className="relative isolate">
          <AnimatePresence initial={false}>
            {shown.map((item, index) => (
              <Message
                key={item.id}
                {...item}
                index={index}
                total={shown.length}
                open={open}
                y={places[index]}
                front={front}
                ownHeight={heights[item.id] ?? 0}
                ready={ready}
                peek={peek}
                dismissLabel={dismissLabel}
                onHeight={setHeight}
                onDismiss={(id) => dismiss([id])}
              />
            ))}
          </AnimatePresence>
        </ul>
        {items.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border p-5 text-muted-foreground starting:opacity-0 transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150">
            {emptyLabel}
          </p>
        )}
      </div>
    </section>
  );
}
