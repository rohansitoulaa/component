"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
} from "react";
import { cn } from "@/lib/utils";

/* Registering the angle lets the ring drain smoothly. */
const styles = `
@property --undo-left {
  syntax: "<angle>";
  inherits: false;
  initial-value: 360deg;
}
@keyframes undo-drain {
  to { --undo-left: 0deg; }
}`;

/** Keeps the padding of a box and cuts out its middle. */
const borderOnly =
  "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)";

/** After a press the button takes no clicks for this long, in ms, so a double
    click doesn't undo what it just started. */
const settleTime = 600;

export interface UndoButtonProps extends Omit<
  ComponentProps<"button">,
  "onClick"
> {
  /** The action, such as Archive. */
  children: React.ReactNode;
  /**
   * Does the action for real, once the time to undo has passed. The function
   * from the moment of the press is the one that runs.
   */
  onCommit: () => void;
  /** Called on the first press. Show the result here, before it is final. */
  onStart?: () => void;
  /** Called when it is taken back. */
  onUndo?: () => void;
  /** How long undo stays available, in milliseconds. */
  duration?: number;
  /** Width of the ring that shows the time left, in pixels. */
  thickness?: number;
  /** The label while it can be taken back. */
  undoLabel?: string;
  /** The label once it is final. */
  doneLabel?: string;
  /** Blocks new presses. An action already under way can still be undone. */
  disabled?: boolean;
  /** Be ready again this many milliseconds after finishing. */
  resetAfter?: number;
}

export function UndoButton({
  children,
  onCommit,
  onStart,
  onUndo,
  duration = 5000,
  thickness = 2,
  undoLabel = "Undo",
  doneLabel = "Done",
  resetAfter,
  disabled,
  className,
  onKeyDown,
  ...props
}: UndoButtonProps) {
  const [status, setStatus] = useState<"idle" | "waiting" | "done">("idle");
  const [secondsLeft, setSecondsLeft] = useState(0);
  // The commit and undo of the press under way. A button reused for another
  // item must not finish the first one with the second one's functions.
  const pending = useRef<{ commit: () => void; undo?: () => void } | null>(
    null,
  );
  // Fixed by the press, so a new duration never moves a clock that runs.
  const [time, setTime] = useState(duration);
  const pressedAt = useRef(-settleTime);
  const blocked = disabled && status !== "waiting";

  function commit() {
    const press = pending.current;
    pending.current = null;
    press?.commit();
  }

  useEffect(() => {
    if (status === "waiting") {
      const end = performance.now() + time;
      const timer = setTimeout(() => {
        setStatus("done");
        commit();
      }, time);
      const countdown = setInterval(
        () => setSecondsLeft(Math.ceil((end - performance.now()) / 1000)),
        250,
      );
      return () => {
        clearTimeout(timer);
        clearInterval(countdown);
      };
    }
    if (status === "done" && resetAfter !== undefined) {
      const timer = setTimeout(() => setStatus("idle"), resetAfter);
      return () => clearTimeout(timer);
    }
  }, [status, time, resetAfter]);

  // Leaving is not an undo, so the action still goes through when the button
  // is removed, or the tab is closed or reloaded.
  useEffect(() => {
    function leave() {
      if (!pending.current) return;
      setStatus("done");
      commit();
    }
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      commit();
    };
  }, []);

  function press(event: MouseEvent) {
    if (status === "done") return;
    const now = performance.now();
    if (event.detail > 1 || now - pressedAt.current < settleTime) return;
    pressedAt.current = now;
    if (status === "waiting") {
      const undo = pending.current?.undo;
      pending.current = null;
      setStatus("idle");
      undo?.();
    } else {
      pending.current = { commit: onCommit, undo: onUndo };
      setTime(duration);
      setSecondsLeft(Math.ceil(duration / 1000));
      setStatus("waiting");
      onStart?.();
    }
  }

  const label =
    "inline-flex items-center justify-center gap-2 transition-[opacity,visibility] duration-(--duration) ease-(--ease) motion-reduce:duration-150";
  const hidden = "invisible opacity-0";

  return (
    <>
      <style href="undo-button" precedence="component">
        {styles}
      </style>
      <button
        {...props}
        type="button"
        disabled={blocked}
        aria-disabled={blocked || status === "done" || undefined}
        onClick={press}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          // Holding Enter would press again and again.
          if (event.repeat && event.key === "Enter") event.preventDefault();
        }}
        className={cn(
          "relative inline-grid h-10 cursor-pointer items-center rounded-lg bg-secondary px-4 text-sm font-semibold whitespace-nowrap text-secondary-foreground transition-[background-color,border-color,color,scale] duration-(--duration) ease-(--ease) select-none *:row-start-1 not-aria-disabled:hover:bg-accent not-aria-disabled:hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:not-aria-disabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-default motion-reduce:transition-[background-color,border-color,color] motion-reduce:duration-150",
          className,
        )}
      >
        <span className={cn(label, "col-start-1", status !== "idle" && hidden)}>
          {children}
        </span>
        <span
          className={cn(label, "col-start-1", status !== "waiting" && hidden)}
        >
          <svg aria-hidden viewBox="0 0 16 16" className="size-4">
            <path
              d="M6 3 3 6l3 3M3 6h6.5a3.5 3.5 0 0 1 0 7H7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {undoLabel}
          <span
            aria-hidden
            className="hidden tabular-nums motion-reduce:inline"
          >
            {secondsLeft}
          </span>
        </span>
        <span className={cn(label, "col-start-1", status !== "done" && hidden)}>
          {doneLabel}
        </span>
        {status === "waiting" && (
          <span
            aria-hidden
            className="absolute inset-0 animate-[undo-drain_linear_forwards] rounded-[inherit] motion-reduce:animate-none"
            style={{
              padding: thickness,
              animationDuration: `${time}ms`,
              backgroundImage:
                "conic-gradient(var(--primary) var(--undo-left, 360deg), transparent 0)",
              mask: borderOnly,
            }}
          />
        )}
      </button>
      <span role="status" className="sr-only">
        {status === "waiting" && `${undoLabel} is available`}
        {status === "done" && doneLabel}
      </span>
    </>
  );
}
