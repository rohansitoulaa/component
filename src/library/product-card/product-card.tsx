"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/** How far a mouse drags before the picture changes, in pixels. */
const dragDistance = 40;

/** Pictures side by side in a strip that scrolls and snaps. */
function Pictures({ images, label }: { images: ReactNode[]; label: string }) {
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; index: number } | null>(null);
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
      left: Math.min(Math.max(next, 0), last) * element.clientWidth,
      behavior: still ? "auto" : "smooth",
    });
  }

  // Touch and trackpads scroll the strip by themselves. A mouse needs help.
  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!several || event.pointerType !== "mouse" || event.button !== 0) return;
    window.clearTimeout(snapAgain.current);
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.style.scrollSnapType = "none";
    drag.current = { x: event.clientX, index };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const element = event.currentTarget;
    element.scrollLeft =
      drag.current.index * element.clientWidth + drag.current.x - event.clientX;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const { x, index: from } = drag.current;
    const moved = x - event.clientX;
    drag.current = null;
    goTo(Math.abs(moved) > dragDistance ? from + Math.sign(moved) : from);
    // Snapping stops a smooth scroll, so it waits until that is over.
    const element = event.currentTarget;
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
          setIndex(Math.round(scrollLeft / clientWidth));
        }}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className={cn(
          "flex aspect-square snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain rounded-t-[calc(var(--radius)*1.8-1px)] bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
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
        <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 rounded-full bg-card px-1">
          {images.map((_, position) => (
            // The keyboard has the arrow keys, so these are not tab stops.
            <button
              key={position}
              type="button"
              tabIndex={-1}
              aria-label={`Picture ${position + 1} of ${images.length}`}
              aria-current={position === index || undefined}
              onClick={() => goTo(position)}
              className="group grid size-6 cursor-pointer place-items-center rounded-full"
            >
              <span className="size-2 rounded-full bg-input transition-[background-color,scale] duration-(--duration) ease-(--ease) group-aria-[current]:scale-125 group-aria-[current]:bg-primary" />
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
  /** The most someone can add. */
  max?: number;
  /** The button before anything is added. */
  addLabel?: string;
}

export function ProductCard({
  images = [],
  imagesLabel = "Pictures",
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
  const [up, setUp] = useState(true);
  const count = quantity ?? ownQuantity;
  const added = count > 0;
  const addButton = useRef<HTMLButtonElement>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    trailingZeroDisplay: "stripIfInteger",
  });

  function change(next: number) {
    if (next < 0 || next > max) return;
    // The pressed button is about to go, so focus moves to its replacement.
    moveFocus.current = next > 0 !== added;
    setUp(next > count);
    setOwnQuantity(next);
    onQuantityChange?.(next);
  }

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    const button = added ? moreButton : addButton;
    button.current?.focus({ preventScroll: true });
  }, [added]);

  const step =
    "grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg transition-[background-color,scale] duration-(--duration) ease-(--ease) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 motion-reduce:transition-none";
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
        <Pictures images={[...images]} label={imagesLabel} />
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

        <div className="relative mt-auto h-11">
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 rounded-lg border border-input transition-opacity duration-(--duration) ease-(--ease)",
              !added && "opacity-0",
            )}
          />
          {/* One plate is the whole button first, then shrinks to the plus. */}
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 bg-primary transition-[clip-path] duration-[calc(var(--duration)*2)] ease-(--ease)",
              added
                ? "[clip-path:inset(0_0_0_calc(100%-2.75rem)_round_var(--radius))]"
                : "[clip-path:inset(0_0_0_0%_round_var(--radius))]",
            )}
          />
          <button
            ref={addButton}
            type="button"
            inert={added}
            onClick={() => change(1)}
            className={cn(
              "absolute inset-0 cursor-pointer truncate rounded-lg px-4 text-base font-semibold text-primary-foreground transition-[opacity,background-color] duration-(--duration) ease-(--ease) hover:bg-primary-foreground/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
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
              "absolute inset-0 flex items-center justify-between transition-opacity duration-(--duration) ease-(--ease)",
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
                  className="inline-block"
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
          <span role="status" className="sr-only">
            {added && `${count} in the basket`}
          </span>
        </div>
      </div>
    </article>
  );
}
