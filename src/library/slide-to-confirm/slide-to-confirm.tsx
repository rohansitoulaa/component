"use client";

import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";

/* The shimmer slides over the label while the label slides back by the same
   distance, so only the shimmer seems to move. This needs no repainting. */
const styles = `
@keyframes slide-to-confirm-shimmer {
  to { translate: 66.6667%; }
}
@keyframes slide-to-confirm-hold {
  to { translate: -200%; }
}`;

export interface SlideToConfirmProps extends Omit<
  ComponentProps<"div">,
  "children"
> {
  /** What sliding does. Shown in the track and read by screen readers. */
  label: string;
  /** Called when the handle reaches the end. Return a promise to show progress. */
  onConfirm: () => void | Promise<void>;
  /** Called with the error when onConfirm throws or rejects. */
  onFail?: (error: unknown) => void;
  /** The label once it is confirmed. */
  doneLabel?: string;
  /** The label when the promise is rejected. Sliding again retries. */
  failedLabel?: string;
  /** How far to drag before the handle finishes by itself, from 0 to 1. */
  threshold?: number;
  /** Seconds the shimmer takes to cross the label. */
  shimmer?: number;
  /** Go back to the start this many milliseconds after confirming. */
  resetAfter?: number;
  /** Blocks dragging and pressing. */
  disabled?: boolean;
}

export function SlideToConfirm({
  label,
  onConfirm,
  onFail,
  doneLabel = "Confirmed",
  failedLabel = "Failed, slide to retry",
  threshold = 0.7,
  shimmer = 3,
  resetAfter,
  disabled,
  className,
  style,
  ...props
}: SlideToConfirmProps) {
  const [status, setStatus] = useState<"idle" | "pending" | "done" | "failed">(
    "idle",
  );
  const rail = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();
  const x = useMotionValue(0);
  const settled = status === "pending" || status === "done";

  const labelOpacity = useTransform(x, (value) => 1 - value / 120);
  // The fill is a full width bar pushed left until it ends under the handle.
  const fill = useMotionTemplate`translateX(calc(${x}px + 2.75rem - 100%))`;

  const getEnd = () =>
    (rail.current?.clientWidth ?? 0) - (handle.current?.offsetWidth ?? 0);

  function moveTo(target: number) {
    animate(
      x,
      target,
      reducedMotion
        ? { duration: 0 }
        : { type: "spring", bounce: 0, duration: 0.45 },
    );
  }

  useEffect(() => {
    if (!settled) return;
    const stayAtEnd = () => x.set(getEnd());
    window.addEventListener("resize", stayAtEnd);
    return () => window.removeEventListener("resize", stayAtEnd);
  }, [settled, x]);

  const reset = useEffectEvent(() => {
    setStatus("idle");
    moveTo(0);
  });

  // Turned off during a drag, which then never ends by itself.
  const giveUp = useEffectEvent(() => {
    if (!settled) moveTo(0);
  });
  useEffect(() => {
    if (disabled) giveUp();
  }, [disabled]);

  useEffect(() => {
    if (status !== "done" || resetAfter === undefined) return;
    const timer = setTimeout(() => reset(), resetAfter);
    return () => clearTimeout(timer);
  }, [status, resetAfter]);

  async function confirm() {
    if (settled) return;
    // A fieldset can turn the handle off without changing its props.
    if (disabled || handle.current?.matches(":disabled")) return moveTo(0);
    setStatus("pending");
    // The handle travels while the work runs. Neither waits for the other.
    moveTo(getEnd());
    try {
      await onConfirm();
      setStatus("done");
    } catch (error) {
      setStatus("failed");
      moveTo(0);
      onFail?.(error);
    }
  }

  const shimmers = status === "idle" && !disabled;
  const shownLabel = status === "failed" ? failedLabel : label;

  return (
    <div
      {...props}
      style={{ "--shimmer": `${shimmer}s`, ...style } as CSSProperties}
      className={cn(
        "relative h-13 w-72 max-w-full rounded-lg bg-secondary p-1 text-secondary-foreground select-none has-disabled:cursor-not-allowed has-disabled:opacity-50",
        className,
      )}
    >
      <style href="slide-to-confirm" precedence="component">
        {styles}
      </style>
      <div ref={rail} className="relative h-full">
        <motion.span
          aria-hidden
          style={{ opacity: labelOpacity }}
          className="absolute inset-0 flex items-center justify-center pr-3 pl-13 text-sm font-semibold"
        >
          <span className="relative whitespace-nowrap">
            {/* Gives the box its width. */}
            <span className="invisible">{shownLabel}</span>
            <span
              className={cn(
                "absolute inset-y-0 -left-[200%] w-[300%]",
                shimmers &&
                  "animate-[slide-to-confirm-shimmer_var(--shimmer)_linear_infinite] [mask:linear-gradient(100deg,#000_35%,#0006_50%,#000_65%)_50%_0/66.6667%_100%] motion-reduce:animate-none motion-reduce:[mask:none] pointer-coarse:animate-none pointer-coarse:[mask:none]",
              )}
            >
              <span
                className={cn(
                  "absolute inset-y-0 right-0 w-1/3 whitespace-nowrap",
                  shimmers &&
                    "animate-[slide-to-confirm-hold_var(--shimmer)_linear_infinite] motion-reduce:animate-none pointer-coarse:animate-none",
                )}
              >
                {shownLabel}
              </span>
            </span>
          </span>
        </motion.span>
        <span
          aria-hidden
          className="absolute inset-0 overflow-hidden rounded-md"
        >
          <motion.span
            style={{ transform: fill }}
            className="absolute inset-0 rounded-md bg-primary"
          />
        </span>
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 flex items-center justify-center pr-13 pl-3 text-sm font-semibold text-primary-foreground transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150",
            status !== "done" && "opacity-0",
          )}
        >
          <span className="whitespace-nowrap">{doneLabel}</span>
        </span>
        <motion.button
          ref={handle}
          type="button"
          aria-label={label}
          aria-disabled={settled || undefined}
          aria-busy={status === "pending" || undefined}
          disabled={disabled}
          drag={settled || disabled ? false : "x"}
          dragConstraints={rail}
          dragElastic={0}
          dragMomentum={false}
          style={{ x }}
          onDragEnd={(event, { velocity }) => {
            // Swiping back, or a touch the browser took over, is not a yes.
            const meant = event.type !== "pointercancel" && velocity.x > -100;
            if (meant && x.get() >= getEnd() * threshold) confirm();
            else moveTo(0);
          }}
          onClick={(event) => {
            // Enter, Space and assistive tools confirm. A plain click only
            // nudges the handle, to show that it slides.
            if (event.detail === 0) confirm();
            else if (!settled && !reducedMotion && x.get() === 0) {
              animate(x, [0, 20, 0], { duration: 0.4 });
            }
          }}
          className="relative flex h-full w-11 cursor-grab items-center justify-center rounded-md bg-primary text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring active:cursor-grabbing disabled:pointer-events-none aria-disabled:cursor-default"
        >
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn(
              "size-5",
              status === "pending" &&
                "animate-spin motion-reduce:animate-pulse",
            )}
          >
            {status === "pending" ? (
              <path key="pending" d="M10 2.5a7.5 7.5 0 1 1-7.5 7.5" />
            ) : status === "done" ? (
              <path
                // A new path, so the tick draws itself.
                key="done"
                d="m4 10.5 4 4 8-9"
                pathLength={1}
                strokeDasharray={1}
                className="transition-[stroke-dashoffset] duration-300 ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:[stroke-dashoffset:1] motion-reduce:starting:opacity-0 motion-reduce:starting:[stroke-dashoffset:0]"
              />
            ) : (
              <path key="idle" d="m5 5 5 5-5 5m5-10 5 5-5 5" />
            )}
          </svg>
        </motion.button>
      </div>
      <span role="status" className="sr-only">
        {status === "pending" && "Working"}
        {status === "done" && doneLabel}
        {status === "failed" && failedLabel}
      </span>
    </div>
  );
}
