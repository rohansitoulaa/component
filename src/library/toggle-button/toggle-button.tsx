"use client";

import { useState, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

const sizes = {
  // Small on screen, but a finger gets a taller area to hit.
  sm: "h-8 min-w-8 px-2 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:top-1/2 pointer-coarse:after:h-11 pointer-coarse:after:-translate-y-1/2",
  md: "h-10 min-w-10 px-3",
};

export interface ToggleButtonProps extends Omit<
  ComponentProps<"button">,
  "onClick"
> {
  /** Pressed or not, when the parent keeps the state. */
  pressed?: boolean;
  /** The starting state, when the button keeps its own. */
  defaultPressed?: boolean;
  /** Called with the new state. */
  onPressedChange?: (pressed: boolean) => void;
  /** Height and padding. */
  size?: "sm" | "md";
}

export function ToggleButton({
  pressed,
  defaultPressed = false,
  onPressedChange,
  size = "md",
  className,
  children,
  ...props
}: ToggleButtonProps) {
  const [ownPressed, setOwnPressed] = useState(defaultPressed);
  const on = pressed ?? ownPressed;

  return (
    <button
      {...props}
      type="button"
      aria-pressed={on}
      onClick={() => {
        setOwnPressed(!on);
        onPressedChange?.(!on);
      }}
      className={cn(
        "relative inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border text-sm font-semibold whitespace-nowrap transition-[background-color,border-color,color,scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-[background-color,border-color,color] motion-reduce:duration-150 [&_svg]:size-4",
        on
          ? "border-primary bg-primary text-primary-foreground enabled:hover:bg-primary/85"
          : "border-border bg-card text-card-foreground enabled:hover:bg-accent enabled:hover:text-accent-foreground",
        sizes[size],
        className,
      )}
    >
      {children}
    </button>
  );
}
