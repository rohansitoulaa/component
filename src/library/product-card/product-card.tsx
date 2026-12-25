"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/** How far a mouse moves before a press becomes a drag, in pixels. */
const dragStart = 5;
/** How fast it has to go to change the picture, in pixels a millisecond. */
const flick = 0.2;

/** Scroll positions count down from 0 in right-to-left pages. */
function getSide(element: HTMLElement) {
  return getComputedStyle(element).direction === "rtl" ? -1 : 1;
}

const shapes = {
  square: "aspect-square",
  wide: "aspect-4/3",
  tall: "aspect-4/5",
};

/** Pictures side by side in a strip that scrolls and snaps. */
function Pictures({
  images,
  label,
  shape,
}: {
  images: ReactNode[];
  label: string;
  shape: keyof typeof shapes;
}) {
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    x: number;
    /** Where the strip was when it began to follow. */
    from?: number;
    /** Where the mouse has been, for the speed. */
    trail: { x: number; time: number }[];
  } | null>(null);
  const dragged = useRef(false);
  const snapAgain = useRef<number>(undefined);
  const [index, setIndex] = useState(0);
  const several = images.length > 1;

  useEffect(() => () => window.clearTimeout(snapAgain.current), []);

  function goTo(next: number) {
    const element = strip.current;
    if (!element) return;
    const last = images.length - 1;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({
      left:
        Math.min(Math.max(next, 0), last) *
        element.clientWidth *
        getSide(element),
      behavior: still ? "auto" : "smooth",
    });
  }

  // Touch and trackpads scroll the strip by themselves. A mouse needs help.
  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!several || event.pointerType !== "mouse" || event.button !== 0) return;
    const x = event.clientX;
    drag.current = { x, trail: [{ x, time: event.timeStamp }] };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current) return;
    const element = event.currentTarget;
    const moved = current.x - event.clientX;
    current.trail.push({ x: event.clientX, time: event.timeStamp });
    if (current.from === undefined) {
      if (event.buttons === 0) {
        // Let go outside the strip, before it was a drag.
        drag.current = null;
        return;
      }
      if (Math.abs(moved) < dragStart) return;
      // Capturing sooner would take a plain click away from a link.
      element.setPointerCapture(event.pointerId);
      element.style.scrollSnapType = "none";
      window.clearTimeout(snapAgain.current);
      current.from = element.scrollLeft;
      dragged.current = true;
    }
    element.scrollLeft = current.from + moved;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const { from, trail } = drag.current;
    drag.current = null;
    if (from === undefined) return;
    const element = event.currentTarget;
    if (element.clientWidth === 0) {
      element.style.scrollSnapType = "";
      return;
    }
    const position = Math.abs(element.scrollLeft) / element.clientWidth;
    // Holding still before letting go leaves nothing recent, so no speed.
    const recent = trail.find(({ time }) => event.timeStamp - time < 100);
    const speed = recent
      ? ((recent.x - event.clientX) * getSide(element)) /
        Math.max(event.timeStamp - recent.time, 1)
      : 0;
    if (Math.abs(speed) < flick) goTo(Math.round(position));
    else goTo(speed > 0 ? Math.ceil(position) : Math.floor(position));
    // Snapping stops a smooth scroll, so it waits until that is over.
    snapAgain.current = window.setTimeout(() => {
      element.style.scrollSnapType = "";
    }, 600);
  }

  return (
    <div className="relative shrink-0">
      <div
        ref={strip}
        role={several ? "group" : undefined}
        aria-label={several ? label : undefined}
        tabIndex={several ? 0 : undefined}
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget;
          // Without a width it is hidden, and there is nothing to work out.
          if (clientWidth === 0) return;
          setIndex(Math.round(Math.abs(scrollLeft) / clientWidth));
        }}
        onPointerDownCapture={() => {
          dragged.current = false;
        }}
        onClickCapture={(event) => {
          // Letting go over a link is the end of a drag, not a press. Presses
          // from the keyboard have no detail.
          if (!dragged.current || event.detail === 0) return;
          event.preventDefault();
          event.stopPropagation();
        }}
        // Keeps the browser from picking up a link or picture instead.
        onDragStart={(event) => event.preventDefault()}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className={cn(
          "flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain rounded-t-[calc(var(--radius)*1.8-1px)] bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
          shapes[shape],
          several && "cursor-grab active:cursor-grabbing",
        )}
      >
        {images.map((image, position) => (
          <div
            key={position}
            className="size-full shrink-0 snap-start snap-always select-none [&_img]:pointer-events-none [&_img]:size-full [&_img]:object-cover"
          >
            {image}
          </div>
        ))}
      </div>
      {several && (
        <div className="absolute inset-x-2 bottom-2 mx-auto flex w-fit max-w-[calc(100%-1rem)] rounded-full bg-card px-1">
          {images.map((_, position) => (
            // The keyboard has the arrow keys, so these are not tab stops.
            <button
              key={position}
              type="button"
              tabIndex={-1}
              aria-label={`Picture ${position + 1} of ${images.length}`}
              aria-current={position === index || undefined}
              onClick={() => goTo(position)}
              className="group relative grid size-6 min-w-0 cursor-pointer place-items-center rounded-full pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2.5"
            >
              <span className="size-2 rounded-full bg-input transition-[background-color,scale] duration-(--duration) ease-(--ease) group-aria-[current]:scale-125 group-aria-[current]:bg-primary motion-reduce:transition-[background-color] motion-reduce:duration-150" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export interface ProductCardProps extends Omit<
  ComponentProps<"article">,
  "title" | "children"
> {
  /** Pictures to swipe through, such as `<img>` elements. */
  images?: readonly ReactNode[];
  /** Names the pictures for screen readers. */
  imagesLabel?: string;
  /** How the pictures are cropped. */
  imageShape?: "square" | "wide" | "tall";
  /** The product's name. */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Where the name leads. */
  href?: string;
  /** A short line under the name. */
  description?: ReactNode;
  /** The price of one. */
  price: number;
  /** A currency code such as USD, EUR or NPR. */
  currency?: string;
  /** The language the price is written for. */
  locale?: string;
  /** How many are in the basket, when the parent keeps the number. */
  quantity?: number;
  /** The starting number, when the card keeps its own. */
  defaultQuantity?: number;
  /** Called with the new number. 0 means it was taken out. */
  onQuantityChange?: (quantity: number) => void;
  /** The most someone can add. 0 shows the button as unavailable. */
  max?: number;
  /** The button before anything is added. */
  addLabel?: string;
}

export function ProductCard({
  images = [],
  imagesLabel = "Pictures",
  imageShape = "square",
  title,
  headingLevel = 3,
  href,
  description,
  price,
  currency = "USD",
  locale = "en",
  quantity,
  defaultQuantity = 0,
  onQuantityChange,
  max = 99,
  addLabel = "Add to basket",
  className,
  ...props
}: ProductCardProps) {
  const Heading = `h${headingLevel}` as const;
  const reducedMotion = useReducedMotion();
  const [ownQuantity, setOwnQuantity] = useState(defaultQuantity);
  const count = quantity ?? ownQuantity;
  const added = count > 0;
  // Which way the number last went, whoever changed it.
  const [last, setLast] = useState({ count, up: true });
  if (last.count !== count) setLast({ count, up: count > last.count });
  const { up } = last;
  const addButton = useRef<HTMLButtonElement>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  /** The click that swapped the button and the stepper. */
  const swapped = useRef(false);
  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    trailingZeroDisplay: "stripIfInteger",
  });

  function change(next: number) {
    if (next > count && next > max) return;
    // Going down from above the limit lands on the limit.
    const allowed = Math.max(Math.min(next, max), 0);
    if (allowed > 0 !== added) swapped.current = true;
    setOwnQuantity(allowed);
    onQuantityChange?.(allowed);
  }

  // The focused button may have just gone, so focus moves to its replacement.
  useLayoutEffect(() => {
    const focused = document.activeElement;
    if (!actions.current?.contains(focused) || !focused?.closest("[inert]")) {
      return;
    }
    const button = added ? moreButton : addButton;
    button.current?.focus({ preventScroll: true });
  }, [added]);

  const step =
    "grid size-11 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-lg transition-[background-color,scale] duration-(--duration) ease-(--ease) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-95 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 motion-reduce:transition-[background-color] motion-reduce:duration-150";
  const icon = {
    "aria-hidden": true,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    className: "size-4",
  } as const;

  return (
    <article
      {...props}
      className={cn(
        "flex w-full min-w-0 flex-col rounded-2xl border border-border bg-card text-card-foreground shadow-base",
        className,
      )}
    >
      {images.length > 0 && (
        <Pictures images={[...images]} label={imagesLabel} shape={imageShape} />
      )}
      <div className="flex grow flex-col gap-4 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <Heading className="min-w-0 text-lg font-semibold text-balance wrap-anywhere">
            {href ? (
              <a
                href={href}
                className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {title}
              </a>
            ) : (
              title
            )}
          </Heading>
          <p className="text-lg font-semibold wrap-anywhere tabular-nums">
            {money.format(price)}
          </p>
          {description && (
            <p className="w-full text-sm text-pretty wrap-anywhere text-muted-foreground">
              {description}
            </p>
          )}
        </div>

        <div
          ref={actions}
          onClickCapture={(event) => {
            // The rest of a double click lands on what the first one brought.
            if (event.detail <= 1) swapped.current = false;
            else if (swapped.current) event.stopPropagation();
          }}
          className="relative mt-auto h-11"
        >
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 rounded-lg border border-input transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150",
              !added && "opacity-0",
            )}
          />
          {/* One plate is the whole button first, then shrinks to the plus. */}
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 bg-primary transition-[clip-path] duration-[calc(var(--duration)*2)] ease-(--ease) motion-reduce:transition-none",
              added
                ? "[clip-path:inset(0_0_0_calc(100%-2.75rem)_round_var(--radius))] rtl:[clip-path:inset(0_calc(100%-2.75rem)_0_0%_round_var(--radius))]"
                : cn(
                    "[clip-path:inset(0_0_0_0%_round_var(--radius))] rtl:[clip-path:inset(0_0%_0_0%_round_var(--radius))]",
                    max <= 0 && "opacity-50",
                  ),
            )}
          />
          <button
            ref={addButton}
            type="button"
            inert={added}
            aria-disabled={max <= 0 || undefined}
            onClick={() => change(1)}
            className={cn(
              "absolute inset-0 cursor-pointer touch-manipulation rounded-lg px-4 text-base font-semibold whitespace-nowrap text-primary-foreground transition-[opacity,background-color] duration-(--duration) ease-(--ease) not-aria-disabled:hover:bg-primary-foreground/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-disabled:cursor-not-allowed motion-reduce:duration-150",
              added && "opacity-0",
            )}
          >
            {addLabel}
          </button>
          <div
            role="group"
            aria-label="Quantity"
            inert={!added}
            className={cn(
              "absolute inset-0 flex items-center justify-between transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150",
              !added && "opacity-0",
            )}
          >
            <button
              type="button"
              aria-label={count === 1 ? "Take out" : "One less"}
              onClick={() => change(count - 1)}
              className={cn(
                step,
                "hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <svg {...icon}>
                <path d="M3 8h10" />
              </svg>
            </button>
            <span
              aria-hidden
              className="relative overflow-hidden px-1 text-base font-semibold tabular-nums"
            >
              <AnimatePresence mode="popLayout" initial={false} custom={up}>
                <motion.span
                  // Zero never shows. The one stays while the stepper fades.
                  key={Math.max(count, 1)}
                  className="inline-block motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:starting:opacity-0"
                  custom={up}
                  variants={{
                    enter: (rise: boolean) => ({ y: rise ? "100%" : "-100%" }),
                    leave: (rise: boolean) => ({ y: rise ? "-100%" : "100%" }),
                  }}
                  initial="enter"
                  animate={{ y: 0 }}
                  exit="leave"
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { type: "spring", bounce: 0, duration: 0.35 }
                  }
                >
                  {Math.max(count, 1)}
                </motion.span>
              </AnimatePresence>
            </span>
            <button
              ref={moreButton}
              type="button"
              aria-label="One more"
              // Still focusable, so the keyboard keeps its place at the limit.
              aria-disabled={count >= max || undefined}
              onClick={() => change(count + 1)}
              className={cn(
                step,
                "text-primary-foreground not-aria-disabled:hover:bg-primary-foreground/15",
              )}
            >
              <svg {...icon}>
                <path d="M3 8h10M8 3v10" />
              </svg>
            </button>
          </div>
          <span role="status" className="sr-only select-none">
            {added
              ? `${count} in the basket`
              : !up && "Taken out of the basket"}
          </span>
        </div>
      </div>
    </article>
  );
}
