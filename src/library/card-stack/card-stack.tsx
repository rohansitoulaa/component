"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  Children,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const settle = { type: "spring", stiffness: 260, damping: 26 } as const;
const leave = { duration: 0.28, ease: [0.4, 0, 0.7, 1] } as const;

/** A card on its way out: thrown from the front, or fetched from the back. */
type Trip = { index: number; x: number; kind: "next" | "previous" };

function StackCard({
  depth,
  visible,
  dealing,
  zIndex,
  exit,
  draggable,
  onThrow,
  onArrive,
  children,
}: {
  /** 0 is the front card. */
  depth: number;
  /** How many cards show at once. */
  visible: number;
  /** Whether this card is on a trip. */
  dealing: boolean;
  zIndex: number;
  /** Where the card goes on its trip, in pixels from its place. */
  exit: number;
  draggable: boolean;
  onThrow: (x: number) => void;
  onArrive: () => void;
  children: ReactNode;
}) {
  const reducedMotion = useReducedMotion();
  const card = useRef<HTMLLIElement>(null);
  const dragged = useRef(false);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-400, 400], [-14, 14]);
  // Gone by the time it changes layers, so it never blinks through the deck.
  const fade = useTransform(x, (value) => {
    const width = card.current?.offsetWidth ?? 400;
    return Math.min(1, Math.max(0, 2.4 - (Math.abs(value) / width) * 2.4));
  });
  const place = Math.min(depth, visible);

  return (
    <motion.li
      ref={card}
      inert={depth !== 0}
      style={{
        x,
        rotate: reducedMotion ? 0 : rotate,
        opacity: fade,
        zIndex,
        transformOrigin: "50% 100%",
      }}
      initial={false}
      animate={{ x: exit, y: place * 12, scale: 1 - place * 0.06 }}
      transition={
        reducedMotion
          ? { duration: 0 }
          : { default: settle, x: dealing ? leave : settle }
      }
      onAnimationComplete={() => {
        if (dealing) onArrive();
      }}
      // Motion keeps up and down swipes for scrolling the page.
      drag={draggable && depth === 0 ? "x" : false}
      dragSnapToOrigin
      dragElastic={1}
      dragConstraints={{ left: 0, right: 0 }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDragEnd={(_, { offset, velocity }) => {
        const width = card.current?.offsetWidth ?? 400;
        const reach = offset.x + velocity.x * 0.2;
        if (Math.abs(reach) > width * 0.35) onThrow(Math.sign(reach) * width);
      }}
      onPointerDownCapture={() => {
        dragged.current = false;
      }}
      onClickCapture={(event) => {
        // Letting go over a link is the end of a drag, not a press.
        if (dragged.current) event.preventDefault();
      }}
      className={cn(
        "col-start-1 row-start-1 min-w-0",
        draggable && depth === 0 && "cursor-grab active:cursor-grabbing",
      )}
    >
      <div
        className={cn(
          "h-full overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-base transition-opacity duration-(--duration) ease-(--ease) select-none [&_img]:pointer-events-none",
          depth >= visible && "opacity-0",
        )}
      >
        {children}
      </div>
    </motion.li>
  );
}

export interface CardStackProps extends ComponentProps<"section"> {
  /** One card per child. Each gets the surface, so pass only what goes on it. */
  children: ReactNode;
  /** Names the stack for screen readers. */
  label: string;
  /** The widest a card gets, in pixels. Extra room is where thrown cards go. */
  cardWidth?: number;
  /** How many cards show at once, with the front one. */
  visible?: number;
  /** Called with the position of the new front card, from 0. */
  onFrontChange?: (index: number) => void;
}

export function CardStack({
  children,
  label,
  cardWidth = 320,
  visible = 3,
  onFrontChange,
  onKeyDown,
  className,
  ...props
}: CardStackProps) {
  const cards = Children.toArray(children);
  const total = cards.length;
  const deck = useRef<HTMLUListElement>(null);
  const [front, setFront] = useState(0);
  const [trip, setTrip] = useState<Trip | null>(null);
  const several = total > 1;
  // Stays in range when cards are removed.
  const current = total > 0 ? front % total : 0;

  function show(index: number) {
    setFront(index);
    onFrontChange?.(index);
  }

  /** The front card, counting a fetched one that hasn't landed yet. */
  function landed() {
    return trip?.kind === "previous" ? trip.index : current;
  }

  function next(x: number) {
    if (!several) return;
    const index = landed();
    show((index + 1) % total);
    setTrip({ index, x, kind: "next" });
  }

  function previous(x: number) {
    if (!several) return;
    const index = landed();
    if (index !== current) show(index);
    setTrip({ index: (index - 1 + total) % total, x, kind: "previous" });
  }

  function arrive(index: number) {
    if (trip?.index !== index) return;
    if (trip.kind === "previous") show(index);
    setTrip(null);
  }

  const width = () => deck.current?.offsetWidth ?? 400;
  const round =
    "grid size-10 cursor-pointer place-items-center rounded-full border border-border bg-card text-card-foreground transition-[background-color,scale] duration-(--duration) ease-(--ease) hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 motion-reduce:transition-none";
  const chevron = {
    "aria-hidden": true,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: "size-4",
  } as const;

  return (
    <section
      {...props}
      aria-label={label}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        const field = (event.target as Element).closest(
          "input, textarea, select",
        );
        if (event.defaultPrevented || field) return;
        if (event.key === "ArrowRight") next(width());
        else if (event.key === "ArrowLeft") previous(-width());
        else return;
        event.preventDefault();
      }}
      // Clipped sideways, so a thrown card never makes the page scroll.
      className={cn(
        "flex w-full min-w-0 flex-col gap-4 overflow-x-clip px-4",
        className,
      )}
    >
      <ul
        ref={deck}
        className="isolate mx-auto grid w-full"
        style={{
          maxWidth: cardWidth,
          paddingBottom: Math.min(visible - 1, total - 1) * 12,
        }}
      >
        {cards.map((card, index) => {
          const depth = (index - current + total) % total;
          const dealing = trip?.index === index;
          return (
            <StackCard
              key={index}
              depth={depth}
              visible={visible}
              dealing={dealing}
              zIndex={
                dealing && trip.kind === "next" ? total + 1 : total - depth
              }
              exit={dealing ? trip.x : 0}
              draggable={several}
              onThrow={next}
              onArrive={() => arrive(index)}
            >
              {card}
            </StackCard>
          );
        })}
      </ul>
      {several && (
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            aria-label="Previous card"
            onClick={() => previous(-width())}
            className={round}
          >
            <svg {...chevron}>
              <path d="m10 3-5 5 5 5" />
            </svg>
          </button>
          <p role="status" className="text-sm font-medium tabular-nums">
            <span className="sr-only">Card </span>
            {current + 1} of {total}
          </p>
          <button
            type="button"
            aria-label="Next card"
            onClick={() => next(width())}
            className={round}
          >
            <svg {...chevron}>
              <path d="m6 3 5 5-5 5" />
            </svg>
          </button>
        </div>
      )}
    </section>
  );
}
