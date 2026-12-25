"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export interface SlideTextButtonProps extends ComponentProps<"button"> {
  /** The label. */
  children: React.ReactNode;
  /** What slides in on hover, focus and tap. The same label when left out. */
  hoverLabel?: React.ReactNode;
  /** Which way the labels travel. */
  direction?: "up" | "down";
}

export function SlideTextButton({
  children,
  hoverLabel = children,
  direction = "up",
  type = "button",
  className,
  onPointerDown,
  onPointerCancel,
  ...props
}: SlideTextButtonProps) {
  const [tapped, setTapped] = useState(false);
  const up = direction === "up";
  const slide =
    "col-start-1 row-start-1 inline-flex h-full items-center justify-center gap-2 transition-[translate] duration-(--duration) ease-(--ease) motion-reduce:transition-none";

  // Touch has no hover, so a tap shows the second label for a moment.
  useEffect(() => {
    if (!tapped) return;
    const timer = setTimeout(() => setTapped(false), 1200);
    return () => clearTimeout(timer);
  }, [tapped]);

  return (
    <button
      {...props}
      type={type}
      data-tapped={tapped || undefined}
      onPointerDown={(event) => {
        if (event.pointerType !== "mouse") setTapped(true);
        onPointerDown?.(event);
      }}
      onPointerCancel={(event) => {
        setTapped(false);
        onPointerCancel?.(event);
      }}
      className={cn(
        "group inline-flex h-12 cursor-pointer items-center justify-center rounded-lg bg-primary px-6 text-base font-semibold whitespace-nowrap text-primary-foreground transition-[scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
        className,
      )}
    >
      <span className="grid h-full overflow-hidden">
        <span
          className={cn(
            slide,
            up
              ? "group-focus-visible:-translate-y-full group-enabled:group-hover:-translate-y-full group-data-tapped:-translate-y-full"
              : "group-focus-visible:translate-y-full group-enabled:group-hover:translate-y-full group-data-tapped:translate-y-full",
          )}
        >
          {children}
        </span>
        <span
          aria-hidden
          className={cn(
            slide,
            up ? "translate-y-full" : "-translate-y-full",
            "group-focus-visible:translate-y-0 group-enabled:group-hover:translate-y-0 group-data-tapped:translate-y-0",
          )}
        >
          {hoverLabel}
        </span>
      </span>
    </button>
  );
}
