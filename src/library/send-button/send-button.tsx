"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  type ComponentProps,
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
    away: "scale-0 rotate-90",
    drawing: <rect x="5.5" y="5.5" width="9" height="9" rx="1.5" />,
  },
};

type State = keyof typeof icons;

const defaultLabels: Record<State, string> = {
  record: "Record a voice message",
  send: "Send message",
  stop: "Stop recording",
};

export interface SendButtonProps extends ComponentProps<"button"> {
  /** Corner radius in pixels. Leave out for fully round ends. */
  radius?: number;
  /** What pressing does now: start recording, send, or stop recording. */
  state?: "record" | "send" | "stop";
  /** Names for the states, for screen readers and the hover text. */
  labels?: Partial<Record<"record" | "send" | "stop", string>>;
  /** What screen readers hear when recording starts. */
  recordingLabel?: string;
}

export function SendButton({
  radius,
  state = "send",
  labels,
  recordingLabel = "Recording",
  type = "button",
  className,
  ref,
  style,
  ...props
}: SendButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  const label = labels?.[state] ?? defaultLabels[state];

  useImperativeHandle(ref, () => button.current as HTMLButtonElement, []);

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
        className={cn(
          "group relative inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-full transition-[background-color,color,scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring enabled:active:scale-90 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
          looks[state],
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
                "col-start-1 row-start-1 size-5 transition-[translate,scale,rotate,opacity] duration-300 ease-[cubic-bezier(0.3,1.4,0.5,1)] motion-reduce:transition-none",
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
