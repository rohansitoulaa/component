"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  type ComponentProps,
  type MouseEvent,
} from "react";
import { cn } from "@/lib/utils";

const styles = `
@keyframes send-button-ring {
  from { scale: 1; opacity: 0.5; }
  to { scale: 1.5; opacity: 0; }
}`;

const looks = {
  record:
    "bg-secondary text-secondary-foreground enabled:hover:bg-secondary/70",
  send: "bg-primary text-primary-foreground enabled:hover:bg-primary/85",
  stop: "bg-destructive text-destructive-foreground enabled:hover:bg-destructive/85",
};

const sizes = {
  sm: "size-9 [&_svg]:size-4",
  md: "size-11 [&_svg]:size-5",
  lg: "size-13 [&_svg]:size-6",
};

const icons = {
  record: {
    // The microphone sinks away while the plane comes in from below.
    away: "scale-50 -translate-y-1",
    drawing: (
      <path
        d="M10 2.5A2.5 2.5 0 0 0 7.5 5v4.5a2.5 2.5 0 0 0 5 0V5A2.5 2.5 0 0 0 10 2.5ZM4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5"
        fill="none"
      />
    ),
  },
  send: {
    away: "-translate-x-4 translate-y-4",
    drawing: (
      <path d="M17 3 3 8l5.5 3.5L12 17l5-14ZM8.5 11.5 11.5 8.5" fill="none" />
    ),
  },
  stop: {
    away: "scale-50 rotate-90",
    drawing: <rect x="5.5" y="5.5" width="9" height="9" rx="1.5" />,
  },
};

/** After a press changes the button, it takes no clicks for this long, in ms.
    The new action would sit right under the pointer. */
const settleTime = 600;

type State = keyof typeof icons;

const defaultLabels: Record<State, string> = {
  record: "Record a voice message",
  send: "Send message",
  stop: "Stop recording",
};

export interface SendButtonProps extends ComponentProps<"button"> {
  /** Corner radius in pixels. Leave out for fully round ends. */
  radius?: number;
  /** Width and height. */
  size?: "sm" | "md" | "lg";
  /** What pressing does now: start recording, send, or stop recording. */
  state?: "record" | "send" | "stop";
  /** Names for the states, for screen readers and the hover text. */
  labels?: Partial<Record<"record" | "send" | "stop", string>>;
  /** What screen readers hear when recording starts. */
  recordingLabel?: string;
}

export function SendButton({
  radius,
  size = "md",
  state = "send",
  labels,
  recordingLabel = "Recording",
  type = "button",
  className,
  ref,
  style,
  onClick,
  onKeyDown,
  ...props
}: SendButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  const press = useRef({ state, waiting: false, settled: 0 });
  const label = labels?.[state] ?? defaultLabels[state];

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

  // Only a change that follows a press starts the wait. Typing the first letter
  // also changes the button, and then it must send at once.
  useEffect(() => {
    if (!press.current.waiting) return;
    press.current.waiting = false;
    press.current.settled = performance.now() + settleTime;
  }, [state]);

  function click(event: MouseEvent<HTMLButtonElement>) {
    const now = performance.now();
    const last = press.current;
    const tooSoon = now < last.settled;
    // The later clicks of a double click never do what the first one didn't.
    if (tooSoon || (event.detail > 1 && state !== last.state)) {
      event.preventDefault();
      // A held key goes on for as long as it is held.
      if (tooSoon && event.detail === 0) last.settled = now + settleTime;
      return;
    }
    press.current = { state, waiting: true, settled: 0 };
    onClick?.(event);
  }

  // The recording ring rests while the button is off screen.
  useEffect(() => {
    if (!button.current) return;
    const element = button.current;
    const view = new IntersectionObserver((entries) =>
      element.toggleAttribute(
        "data-away",
        !entries[entries.length - 1].isIntersecting,
      ),
    );
    view.observe(element);
    return () => view.disconnect();
  }, []);

  return (
    <>
      <style href="send-button" precedence="component">
        {styles}
      </style>
      <button
        title={label}
        {...props}
        ref={button}
        type={type}
        aria-label={label}
        data-state={state}
        style={{ borderRadius: radius, ...style }}
        onClick={click}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          // Holding Enter would press again and again.
          if (event.repeat && event.key === "Enter") event.preventDefault();
        }}
        className={cn(
          "group relative inline-grid shrink-0 cursor-pointer place-items-center rounded-full transition-[background-color,color,scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-[background-color,color] motion-reduce:duration-150",
          looks[state],
          sizes[size],
          className,
        )}
      >
        {state === "stop" && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 animate-[send-button-ring_1.4s_ease-out_infinite] rounded-[inherit] border-2 border-destructive group-disabled:hidden group-data-away:[animation-play-state:paused] motion-reduce:hidden"
          />
        )}
        {/* Clipped, so the plane flies in from the edge of the button. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 grid place-items-center overflow-hidden rounded-[inherit]"
        >
          {(Object.keys(icons) as State[]).map((name) => (
            <svg
              key={name}
              viewBox="0 0 20 20"
              fill="currentColor"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={cn(
                "col-start-1 row-start-1 transition-[translate,scale,rotate,opacity] duration-300 ease-[cubic-bezier(0.3,1.35,0.5,1)] motion-reduce:transition-opacity motion-reduce:duration-150",
                name !== state && ["opacity-0", icons[name].away],
              )}
            >
              {icons[name].drawing}
            </svg>
          ))}
        </span>
      </button>
      <span role="status" className="sr-only">
        {state === "stop" && recordingLabel}
      </span>
    </>
  );
}
