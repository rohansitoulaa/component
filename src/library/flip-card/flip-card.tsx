"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const face =
  "col-start-1 row-start-1 flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-base backface-hidden";

/** Presses on these do their own job and don't turn the card. */
const interactive = "a, button, input, select, textarea, label, summary";

export interface FlipCardProps extends Omit<ComponentProps<"div">, "title"> {
  /** A picture for the front, such as an `<img>`. It is cropped to fit. */
  image?: ReactNode;
  /** The heading on the front. */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** The text on the front. */
  children?: ReactNode;
  /** Everything on the back. */
  back: ReactNode;
  /** The button on the front. Say what the back holds. */
  flipLabel?: string;
  /** The button on the back. */
  returnLabel?: string;
  /** Which side shows, when the parent keeps the state. */
  flipped?: boolean;
  /** The side it starts on, when the card keeps its own state. */
  defaultFlipped?: boolean;
  /** Called with the new side. */
  onFlippedChange?: (flipped: boolean) => void;
}

export function FlipCard({
  image,
  title,
  headingLevel = 3,
  children,
  back,
  flipLabel = "Turn over",
  returnLabel = "Turn back",
  flipped,
  defaultFlipped = false,
  onFlippedChange,
  className,
  style,
  onClick,
  ...props
}: FlipCardProps) {
  const Heading = `h${headingLevel}` as const;
  const reducedMotion = useReducedMotion();
  const [ownFlipped, setOwnFlipped] = useState(defaultFlipped);
  const turned = flipped ?? ownFlipped;
  const frontButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);

  function flip() {
    setOwnFlipped(!turned);
    onFlippedChange?.(!turned);
  }

  // The side facing away can't be reached, so focus goes round with the card.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    const button = turned ? backButton : frontButton;
    button.current?.focus({ preventScroll: true });
  }, [turned]);

  const turnButton = (side: "front" | "back") => (
    <button
      ref={side === "front" ? frontButton : backButton}
      type="button"
      onClick={() => {
        moveFocus.current = true;
        flip();
      }}
      className="mt-auto -mb-2 -ml-3 inline-flex min-h-10 cursor-pointer items-center gap-2 self-start rounded-lg px-3 py-2 text-left text-sm font-semibold wrap-anywhere transition-colors duration-(--duration) ease-(--ease) hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none"
    >
      {side === "front" ? flipLabel : returnLabel}
      <svg
        aria-hidden
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("size-5 shrink-0", side === "back" && "-scale-x-100")}
      >
        <path d="M3 10c0-2.2 3.1-4 7-4s7 1.8 7 4-3.1 4-7 4" />
        <path d="m12.5 11.5-2.5 2.5 2.5 2.5" />
      </svg>
    </button>
  );

  return (
    <div
      {...props}
      style={{ perspective: 1200, ...style }}
      onClick={(event) => {
        onClick?.(event);
        const pressed = event.target as Element;
        if (event.defaultPrevented || pressed.closest(interactive)) return;
        // Selecting text isn't a press.
        if (window.getSelection()?.toString()) return;
        flip();
      }}
      className={cn("@container w-full min-w-0 cursor-pointer", className)}
    >
      <motion.div
        initial={false}
        animate={{ rotateY: turned ? 180 : 0 }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 130, damping: 16 }
        }
        className="grid h-full transform-3d"
      >
        <div inert={turned} className={face}>
          {image && (
            <div className="aspect-4/3 shrink-0 overflow-hidden bg-muted [&_img]:size-full [&_img]:object-cover">
              {image}
            </div>
          )}
          <div className="flex grow flex-col gap-4 p-5 @md:p-6">
            <div className="flex flex-col gap-1">
              <Heading className="text-xl font-semibold text-balance wrap-anywhere">
                {title}
              </Heading>
              {children && (
                <div className="text-sm text-pretty wrap-anywhere text-muted-foreground">
                  {children}
                </div>
              )}
            </div>
            {turnButton("front")}
          </div>
        </div>
        <div inert={!turned} className={cn(face, "rotate-y-180")}>
          <div className="flex grow flex-col gap-4 p-5 @md:p-6">
            <div className="text-sm text-pretty wrap-anywhere">{back}</div>
            {turnButton("back")}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
