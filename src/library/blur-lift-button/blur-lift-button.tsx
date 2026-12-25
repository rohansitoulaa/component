"use client";

import {
  useEffect,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  outline: "border border-input bg-card text-card-foreground",
};

/* --lift is 0 at rest and 1 on hover. Every letter is placed by it, and its
   own delay makes the row move as a wave. */
const letter =
  "inline-block whitespace-pre transition-[translate,rotate,scale,filter,opacity] delay-[calc(var(--i)*var(--blur-lift-stagger))] duration-(--blur-lift-time) ease-(--ease) motion-reduce:translate-none motion-reduce:scale-100 motion-reduce:rotate-0 motion-reduce:delay-0 motion-reduce:filter-none";
const leaving =
  "translate-y-[calc(var(--lift)*-110%)] opacity-[calc(1-var(--lift))] filter-[blur(calc(var(--lift)*var(--blur-lift-blur)))]";
const arriving =
  "translate-y-[calc((1-var(--lift))*110%)] opacity-(--lift) filter-[blur(calc((1-var(--lift))*var(--blur-lift-blur)))]";

// Splits by what people see as one letter, so accents and emoji stay whole.
const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });

/* Letters that join, or run from right to left, only read correctly side by
   side in one piece of text. */
const joined =
  /((?:[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Mongolian}\p{Mn}]+[\s\p{P}]*)+)/u;

function split(text: string) {
  return text
    .split(joined)
    .flatMap((part, index) =>
      index % 2 === 1
        ? [part]
        : Array.from(segmenter.segment(part), ({ segment }) => segment),
    );
}

/** The last letter starts at most this long after the first, in milliseconds. */
const longestWave = 300;

function Row({
  text,
  icon,
  className,
}: {
  text: string;
  icon?: ReactNode;
  className: string;
}) {
  const letters = split(text);
  return (
    <span
      aria-hidden
      className="col-start-1 row-start-1 inline-flex items-center gap-2"
    >
      <span>
        {letters.map((char, index) => (
          <span
            key={index}
            style={{ "--i": index } as CSSProperties}
            className={cn(letter, className)}
          >
            {char}
          </span>
        ))}
      </span>
      {icon && (
        <span
          style={{ "--i": letters.length + 1 } as CSSProperties}
          className={cn(
            letter,
            className,
            "scale-[calc(0.7+var(--lift)*0.3)] rotate-[calc((1-var(--lift))*-25deg)] [&_svg]:size-5",
          )}
        >
          {icon}
        </span>
      )}
    </span>
  );
}

export interface BlurLiftButtonProps extends Omit<
  ComponentProps<"button">,
  "children"
> {
  /** The text at rest, and what screen readers hear. */
  label: string;
  /** The text on hover. Leave out to bring the same words back. */
  hoverLabel?: string;
  /** An icon that arrives last, after the hover text. */
  icon?: ReactNode;
  /** How much the button stands out. */
  variant?: "primary" | "secondary" | "outline";
  /** Milliseconds between one letter and the next. */
  stagger?: number;
  /** Milliseconds each letter takes. */
  duration?: number;
  /** How far out of focus a letter goes, in pixels. */
  blur?: number;
}

export function BlurLiftButton({
  label,
  hoverLabel = label,
  icon,
  variant = "primary",
  stagger = 10,
  duration = 320,
  blur = 6,
  type = "button",
  className,
  style,
  onPointerDown,
  onPointerCancel,
  ...props
}: BlurLiftButtonProps) {
  // Counts taps, so a second one starts the time again.
  const [taps, setTaps] = useState(0);
  const last = Math.max(
    split(label).length - 1,
    split(hoverLabel).length + (icon ? 1 : -1),
    1,
  );

  // Touch has no hover, so a tap shows the second label for a moment.
  useEffect(() => {
    if (taps === 0) return;
    const timer = setTimeout(() => setTaps(0), 1200);
    return () => clearTimeout(timer);
  }, [taps]);

  return (
    <button
      {...props}
      type={type}
      data-tapped={taps > 0 || undefined}
      onPointerDown={(event) => {
        const off = event.currentTarget.matches(":disabled");
        if (event.pointerType !== "mouse" && !off) setTaps(taps + 1);
        onPointerDown?.(event);
      }}
      onPointerCancel={(event) => {
        setTaps(0);
        onPointerCancel?.(event);
      }}
      style={
        {
          "--blur-lift-stagger": `${Math.min(stagger, longestWave / last)}ms`,
          "--blur-lift-time": `${duration}ms`,
          "--blur-lift-blur": `${blur}px`,
          ...style,
        } as CSSProperties
      }
      className={cn(
        "inline-grid h-12 cursor-pointer place-items-center overflow-hidden rounded-xl px-6 text-base font-semibold whitespace-nowrap transition-[scale] duration-(--duration) ease-(--ease) select-none [--lift:0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:[--lift:1] enabled:hover:[--lift:1] motion-safe:enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 data-tapped:[--lift:1] motion-reduce:transition-none",
        variants[variant],
        className,
      )}
    >
      <span className="sr-only">{label}</span>
      <Row text={label} className={leaving} />
      <Row text={hoverLabel} icon={icon} className={arriving} />
    </button>
  );
}
