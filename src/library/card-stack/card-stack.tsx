"use client";

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  Children,
  isValidElement,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ComponentProps,
  type Key,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const settle = { type: "spring", stiffness: 260, damping: 26 } as const;
/** How much further than its own width a card aims, so it is quick to get there. */
const beyond = 1.25;

/** A card on its way out: thrown from the front, or fetched from the back. */
type Trip = {
  key: Key;
  x: number;
  kind: "next" | "previous";
  /** How fast it left the hand, in pixels a second. */
  speed?: number;
};

/** No bounce. It starts at the speed the card already has. */
function getLeave({ speed }: Trip) {
  const spring = { type: "spring", stiffness: 170, damping: 26 } as const;
  return speed === undefined ? spring : { ...spring, velocity: speed };
}

/**
 * Cards go by key, so they keep their place when others come and go. The trips
 * are in the order they began.
 */
type Deck = { keys: Key[]; front?: Key; trips: Trip[] };

function getKey(card: ReactNode, index: number): Key {
  return isValidElement(card) && card.key !== null ? card.key : index;
}

function getNeighbour(keys: Key[], key: Key, step: 1 | -1) {
  return keys[(keys.indexOf(key) + step + keys.length) % keys.length];
}

/** The deck with a new set of cards. */
function replaceCards({ keys: old, front, trips }: Deck, keys: Key[]): Deck {
  const from = front === undefined ? 0 : old.indexOf(front);
  // The front card, or the first one behind it that is still there.
  const kept = [...old.slice(from), ...old.slice(0, from)].find((key) =>
    keys.includes(key),
  );
  return {
    keys,
    front: kept ?? keys[0],
    trips: keys.length > 1 ? trips.filter(({ key }) => keys.includes(key)) : [],
  };
}

/** The deck after a step. A throw takes the front card, whatever is on its way. */
function step(deck: Deck, kind: Trip["kind"], x: number, speed?: number): Deck {
  const { keys, front, trips } = deck;
  if (front === undefined) return deck;
  const fetched = trips.findLast((trip) => trip.kind === "previous");

  if (kind === "next") {
    // It hasn't reached the front yet, so it only has to turn back.
    if (fetched && speed === undefined) {
      return { ...deck, trips: trips.filter((trip) => trip !== fetched) };
    }
    const leaving = trips.filter(
      (trip) => trip.kind === "next" && trip.key !== front,
    );
    return {
      keys,
      front: getNeighbour(keys, front, 1),
      trips: [...leaving, { key: front, x, kind, speed }],
    };
  }

  const key = getNeighbour(keys, fetched?.key ?? front, -1);
  const others = trips.filter((trip) => trip.key !== key);
  // Still on its way out, so it comes straight back.
  if (others.length < trips.length && !fetched) {
    return { keys, front: key, trips: others };
  }
  return { ...deck, trips: [...others, { key, x, kind }] };
}

/** The deck once a card has reached the end of its trip. */
function land(deck: Deck, key: Key): Deck {
  const index = deck.trips.findIndex((trip) => trip.key === key);
  if (index === -1) return deck;
  if (deck.trips[index].kind === "next") {
    return { ...deck, trips: deck.trips.filter((trip) => trip.key !== key) };
  }
  // Cards fetched before this one belong under it.
  const trips = deck.trips.filter(
    (trip, position) => trip.kind === "next" || position > index,
  );
  return { ...deck, front: key, trips };
}

/** Controls and text that use the arrow keys themselves. */
const usesArrows =
  "input, textarea, select, audio, video, [contenteditable]:not([contenteditable=false]), [role]:not([role=button], [role=link], [role=group], [role=img], [role=article])";

/** Whether the arrow keys already do something where the focus is. */
function keepsArrows(target: Element, stack: Element) {
  for (
    let element: Element | null = target;
    element && element !== stack;
    element = element.parentElement
  ) {
    if (element.matches(usesArrows)) return true;
    const { overflowX } = getComputedStyle(element);
    if (
      /auto|scroll/.test(overflowX) &&
      element.scrollWidth > element.clientWidth
    ) {
      return true;
    }
  }
  return false;
}

function StackCard({
  depth,
  visible,
  trip,
  zIndex,
  draggable,
  onThrow,
  onArrive,
  children,
}: {
  /** 0 is the front card. */
  depth: number;
  /** How many cards show at once. */
  visible: number;
  /** The trip this card is on. */
  trip?: Trip;
  zIndex: number;
  draggable: boolean;
  onThrow: (x: number, speed: number) => void;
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
  const exit = trip?.x ?? 0;
  const loose = draggable && depth === 0 && !trip;

  // Its width away it can't be seen, so there is no need to wait for a stop.
  useMotionValueEvent(x, "change", (value) => {
    if (trip && Math.abs(value) >= Math.abs(exit) / beyond) onArrive();
  });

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
      // With reduced motion x still runs, for the fade, but nobody sees it move.
      transformTemplate={
        reducedMotion
          ? (_, whole) =>
              trip || !dragged.current
                ? whole.replace(/translateX\([^)]*\) ?/, "") || "none"
                : whole
          : undefined
      }
      initial={false}
      animate={{ x: exit, y: place * 12, scale: 1 - place * 0.06 }}
      transition={
        reducedMotion
          ? { duration: 0, x: { duration: 0.15 } }
          : { default: settle, x: trip ? getLeave(trip) : settle }
      }
      // Motion keeps up and down swipes for scrolling the page.
      drag={loose ? "x" : false}
      dragSnapToOrigin
      dragElastic={1}
      dragConstraints={{ left: 0, right: 0 }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDragEnd={(event, { offset, velocity }) => {
        // The browser took the touch over, so nobody let go.
        if (event.type === "pointercancel") return;
        const width = card.current?.offsetWidth ?? 400;
        const reach = offset.x + velocity.x * 0.2;
        if (Math.abs(reach) > width * 0.35) {
          onThrow(Math.sign(reach) * width, velocity.x);
        }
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
      className={cn(
        "pointer-events-auto col-start-1 row-start-1 min-w-0",
        loose && "cursor-grab active:cursor-grabbing",
      )}
    >
      <div
        className={cn(
          "h-full overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-base transition-opacity duration-(--duration) ease-(--ease) select-none motion-reduce:duration-150 [&_img]:pointer-events-none",
          // A card on its way out fades with the distance instead.
          depth >= visible && trip?.kind !== "next" && "opacity-0",
        )}
      >
        {children}
      </div>
    </motion.li>
  );
}

export interface CardStackProps extends ComponentProps<"section"> {
  /** One card per child. Each gets the surface, so pass only what goes on it. Give them keys when the list can change. */
  children: ReactNode;
  /** Names the stack for screen readers. */
  label: string;
  /** The widest a card gets, in pixels. Extra room is where thrown cards go. */
  cardWidth?: number;
  /** How many cards show at once, with the front one. */
  visible?: number;
  /** Called when another card comes to the front, or its position changes. Gets the position, from 0. */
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
  const keys = cards.map(getKey);
  const total = cards.length;
  const list = useRef<HTMLUListElement>(null);
  const title = useRef<HTMLSpanElement>(null);
  const previousButton = useRef<HTMLButtonElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const [saved, setDeck] = useState<Deck>({ keys, front: keys[0], trips: [] });
  const changed =
    keys.length !== saved.keys.length ||
    keys.some((key, index) => key !== saved.keys[index]);
  const deck = changed ? replaceCards(saved, keys) : saved;
  if (changed) setDeck(deck);
  const { front, trips } = deck;
  const several = total > 1;
  const current = front === undefined ? -1 : keys.indexOf(front);

  const shown = useRef({ front, current });
  const announce = useEffectEvent(() => {
    if (shown.current.front === front && shown.current.current === current) {
      return;
    }
    if (title.current && shown.current.front !== front) {
      const heading = list.current?.children[current]?.querySelector(
        "h1, h2, h3, h4, h5, h6",
      );
      title.current.textContent = heading ? `, ${heading.textContent}` : "";
    }
    shown.current = { front, current };
    if (current !== -1) onFrontChange?.(current);
  });
  useEffect(() => announce(), [front, current]);

  function move(kind: Trip["kind"], x: number, speed?: number) {
    if (!several) return;
    // The front card is about to be out of reach, with whatever has focus.
    if (list.current?.contains(document.activeElement)) {
      const button = kind === "next" ? nextButton : previousButton;
      button.current?.focus({ preventScroll: true });
    }
    setDeck((now) => step(now, kind, x * beyond, speed));
  }

  const width = () => list.current?.offsetWidth ?? 400;
  const round =
    "relative grid size-10 cursor-pointer touch-manipulation place-items-center rounded-full border border-border bg-card text-card-foreground transition-[background-color,scale] duration-(--duration) ease-(--ease) hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-95 motion-reduce:transition-[background-color] motion-reduce:duration-150 pointer-coarse:after:absolute pointer-coarse:after:-inset-1";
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
        const { key, altKey, ctrlKey, metaKey, shiftKey } = event;
        if (key !== "ArrowRight" && key !== "ArrowLeft") return;
        if (event.defaultPrevented) return;
        // These belong to the browser, such as Alt and Left for Back.
        if (altKey || ctrlKey || metaKey || shiftKey) return;
        if (keepsArrows(event.target as Element, event.currentTarget)) return;
        event.preventDefault();
        if (key === "ArrowRight") move("next", width());
        else move("previous", -width());
      }}
      className={cn("flex w-full min-w-0 flex-col gap-4", className)}
    >
      {/* Clipped sideways, so a thrown card never makes the page scroll, with a
          soft edge for it to leave through. The extra height, which the margin
          takes back, is for the corners of a turned card. */}
      <div
        className={cn(
          "pointer-events-none px-4",
          several &&
            "-mt-16 -mb-12 overflow-x-clip mask-[linear-gradient(to_right,transparent,#000_1rem,#000_calc(100%-1rem),transparent)] pt-16 pb-12",
        )}
      >
        <ul
          ref={list}
          className="isolate mx-auto grid w-full"
          style={{
            maxWidth: cardWidth,
            paddingBottom: Math.min(visible - 1, total - 1) * 12,
          }}
        >
          {cards.map((card, index) => {
            const key = keys[index];
            const depth = (index - current + total) % total;
            const turn = trips.findIndex((trip) => trip.key === key);
            const trip: Trip | undefined = trips[turn];
            return (
              <StackCard
                key={key}
                depth={depth}
                visible={visible}
                trip={trip}
                zIndex={
                  // The one that left first stays on top.
                  trip?.kind === "next"
                    ? total + trips.length - turn
                    : total - depth
                }
                draggable={several}
                onThrow={(x, speed) => move("next", x, speed)}
                onArrive={() => setDeck((now) => land(now, key))}
              >
                {card}
              </StackCard>
            );
          })}
        </ul>
      </div>
      {several && (
        <div className="relative flex items-center justify-center gap-4">
          <button
            ref={previousButton}
            type="button"
            aria-label="Previous card"
            onClick={() => move("previous", -width())}
            className={round}
          >
            <svg {...chevron}>
              <path d="m10 3-5 5 5 5" />
            </svg>
          </button>
          <p role="status" className="text-sm font-medium tabular-nums">
            <span className="sr-only">Card </span>
            {current + 1} of {total}
            <span ref={title} className="sr-only" />
          </p>
          <button
            ref={nextButton}
            type="button"
            aria-label="Next card"
            onClick={() => move("next", width())}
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
