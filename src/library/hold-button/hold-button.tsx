"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type MouseEvent,
} from "react";
import { cn } from "@/lib/utils";

const tones = {
  primary: "bg-primary text-primary-foreground",
  destructive: "bg-destructive text-destructive-foreground",
};

const emptyFrom = {
  left: "inset(0 100% 0 0)",
  bottom: "inset(100% 0 0 0)",
};

/** A press shorter than this gets the hint, in milliseconds. */
const shortPress = 300;
/** How long the hint stays, in milliseconds. */
const hintTime = 2000;
/** How long the button waits for the second scripted click, in milliseconds. */
const askTime = 5000;
/** A click this soon after a press belongs to that press, in milliseconds. */
const pressEcho = 500;

type Status = "idle" | "holding" | "hinting" | "asking" | "done";

export interface HoldButtonProps extends Omit<
  ComponentProps<"button">,
  "onClick"
> {
  /** Called once, when the hold completes. */
  onHold?: () => void;
  /** How long to hold, in milliseconds. */
  duration?: number;
  /** The colour that fills the button. */
  tone?: "primary" | "destructive";
  /** Where the fill starts. */
  fillFrom?: "left" | "bottom";
  /** The label after a press that was too short. */
  hintLabel?: string;
  /** The label after a click sent by assistive tech, which can't hold. */
  againLabel?: string;
  /** The label after a completed hold. */
  doneLabel?: string;
  /** How long the check stays before the button is ready again, in milliseconds. */
  resetAfter?: number;
}

export function HoldButton({
  onHold,
  duration = 1200,
  tone = "destructive",
  fillFrom = "left",
  hintLabel = "Keep holding",
  againLabel = "Press again",
  doneLabel = "Done",
  resetAfter = 1500,
  disabled,
  className,
  children,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onBlur,
  onContextMenu,
  onKeyDown,
  onKeyUp,
  ...props
}: HoldButtonProps) {
  const [status, setStatus] = useState<Status>("idle");
  /** When the button was last pressed or released by hand. */
  const touched = useRef(-Infinity);
  const pressed = useRef<HTMLButtonElement>(null);
  /** Changes with every hold, and moves the end of the fill by nothing visible.
      Going back to the same end, CSS would shorten the time to get there. */
  const [end, setEnd] = useState("0px");
  const holding = status === "holding";

  // A button disabled during a hold must not finish it.
  if (disabled && status !== "idle" && status !== "done") setStatus("idle");

  function finish() {
    // A fieldset can turn the button off without changing its props.
    if (pressed.current?.matches(":disabled")) return setStatus("idle");
    setStatus("done");
    onHold?.();
  }
  const complete = useEffectEvent(finish);

  useEffect(() => {
    if (status === "idle") return;
    const timer = {
      holding: () => setTimeout(() => complete(), duration),
      hinting: () => setTimeout(() => setStatus("idle"), hintTime),
      asking: () => setTimeout(() => setStatus("idle"), askTime),
      done: () => setTimeout(() => setStatus("idle"), resetAfter),
    }[status]();
    return () => clearTimeout(timer);
  }, [status, duration, resetAfter]);

  function press(button: HTMLButtonElement) {
    if (button.matches(":disabled")) return;
    pressed.current = button;
    touched.current = performance.now();
    if (status === "done") return;
    setEnd(end === "0px" ? "-0.01px" : "0px");
    setStatus("holding");
  }

  function release() {
    const now = performance.now();
    const next = now - touched.current < shortPress ? "hinting" : "idle";
    touched.current = now;
    setStatus((current) => (current === "holding" ? next : current));
  }

  function cancel() {
    setStatus((current) => (current === "holding" ? "idle" : current));
  }

  /* Assistive tech can send a click with no press behind it. One alone may be
     a slip, so it takes a second. A click that ends a real press does nothing,
     because only the hold counts there. */
  function click(event: MouseEvent) {
    const byHand =
      event.detail !== 0 || performance.now() - touched.current < pressEcho;
    if (byHand || holding || status === "done") return;
    if (status === "asking") finish();
    else setStatus("asking");
  }

  const isKey = (key: string) => key === " " || key === "Enter";
  const hint =
    status === "hinting"
      ? hintLabel
      : status === "asking"
        ? againLabel
        : undefined;

  return (
    <>
      <button
        {...props}
        type="button"
        disabled={disabled}
        // The caller's handlers run first. Preventing a press skips ours.
        onPointerDown={(event) => {
          onPointerDown?.(event);
          if (event.defaultPrevented || event.button !== 0) return;
          // Touch ties the finger to the button. Letting go of that makes
          // sliding off count as leaving.
          const target = event.target as Element;
          if (target.hasPointerCapture(event.pointerId)) {
            target.releasePointerCapture(event.pointerId);
          }
          press(event.currentTarget);
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          release();
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          cancel();
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          cancel();
        }}
        onBlur={(event) => {
          onBlur?.(event);
          cancel();
        }}
        onContextMenu={(event) => {
          onContextMenu?.(event);
          event.preventDefault();
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || !isKey(event.key)) return;
          event.preventDefault();
          if (!event.repeat) press(event.currentTarget);
        }}
        onKeyUp={(event) => {
          onKeyUp?.(event);
          if (!isKey(event.key)) return;
          event.preventDefault();
          release();
        }}
        onClick={click}
        className={cn(
          "relative inline-flex h-12 cursor-pointer touch-manipulation items-center justify-center overflow-hidden rounded-lg bg-secondary px-6 text-base font-semibold whitespace-nowrap text-secondary-foreground transition-[scale] duration-(--duration) ease-(--ease) select-none [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
          holding && "motion-safe:scale-[0.98]",
          className,
        )}
      >
        {/* The labels share one cell, so the button is as wide as the longest. */}
        <span className="inline-grid justify-items-center text-center *:col-start-1 *:row-start-1">
          <span
            className={cn(
              "inline-flex items-center gap-2",
              hint && "invisible",
            )}
          >
            {children}
          </span>
          <span className={cn(status !== "hinting" && "invisible")}>
            {hintLabel}
          </span>
          <span className={cn(status !== "asking" && "invisible")}>
            {againLabel}
          </span>
        </span>
        {/* The filled button lies on top and is uncovered, so the label changes
            colour exactly where the fill passes. */}
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 flex [align-items:inherit] [justify-content:inherit] p-[inherit] text-center transition-[clip-path]",
            // With reduced motion it fades in for as long as the hold takes. It is
            // quick past the middle, where neither label can be read.
            "motion-reduce:transition-opacity motion-reduce:[clip-path:none]!",
            holding || status === "done"
              ? "motion-reduce:opacity-(--full) motion-reduce:ease-[linear(0,0.2_12%,0.25_45%,0.75_55%,0.85_90%,1)]!"
              : "motion-reduce:opacity-0",
            tones[tone],
          )}
          style={
            {
              "--full": end === "0px" ? 1 : 0.999,
              clipPath:
                holding || status === "done"
                  ? `inset(${end})`
                  : emptyFrom[fillFrom],
              transitionDuration: `${holding ? duration : 250}ms`,
              transitionTimingFunction: holding ? "linear" : "var(--ease)",
            } as CSSProperties
          }
        >
          {/* The same cell again, so both labels fall on the same spot. */}
          <span className="inline-grid justify-items-center *:col-start-1 *:row-start-1">
            {status === "done" ? (
              <span className="inline-flex items-center gap-2">
                <svg viewBox="0 0 16 16" className="size-4">
                  <path
                    d="m3 8.5 3.5 3.5L13 5"
                    pathLength={1}
                    strokeDasharray={1}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="transition-[stroke-dashoffset] duration-300 ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:[stroke-dashoffset:1] motion-reduce:starting:opacity-0 motion-reduce:starting:[stroke-dashoffset:0]"
                  />
                </svg>
                {doneLabel}
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                {hint ?? children}
              </span>
            )}
            <span className="invisible inline-flex items-center gap-2">
              {children}
            </span>
            <span className="invisible">{hintLabel}</span>
            <span className="invisible">{againLabel}</span>
          </span>
        </span>
      </button>
      <span role="status" className="sr-only">
        {hint}
        {status === "done" && doneLabel}
      </span>
    </>
  );
}
