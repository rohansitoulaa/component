"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary:
    "bg-primary text-primary-foreground not-aria-disabled:hover:bg-primary/85",
  secondary:
    "bg-secondary text-secondary-foreground not-aria-disabled:hover:bg-secondary/70",
  outline:
    "border border-border bg-card text-card-foreground not-aria-disabled:hover:bg-accent not-aria-disabled:hover:text-accent-foreground",
  ghost:
    "text-foreground not-aria-disabled:hover:bg-accent not-aria-disabled:hover:text-accent-foreground",
  destructive:
    "bg-destructive text-destructive-foreground not-aria-disabled:hover:bg-destructive/85",
};

const sizes = {
  // Small on screen, but a finger gets a taller area to hit.
  xs: "h-6 rounded-md px-2 text-xs pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2.5",
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
};

export interface ButtonProps extends ComponentProps<"button"> {
  /** How much the button stands out. Use one primary per view. */
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive";
  /** Height, padding and text size. */
  size?: "xs" | "sm" | "md" | "lg";
  /** Swaps the label for a spinner and ignores clicks. Focus and width stay. */
  loading?: boolean;
  /** What screen readers hear while loading. */
  loadingLabel?: string;
}

/** The look on its own, for a link: `<a href="/" className={getButtonClass()}>`. */
export function getButtonClass({
  variant = "primary",
  size = "md",
  className,
}: Pick<ButtonProps, "variant" | "size" | "className"> = {}) {
  return cn(
    "relative inline-flex cursor-pointer items-center justify-center rounded-lg font-semibold whitespace-nowrap transition-[background-color,color,scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:not-aria-disabled:active:scale-[0.98] aria-busy:cursor-progress disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-[background-color,color] motion-reduce:duration-150",
    variants[variant],
    sizes[size],
    className,
  );
}

export function Button({
  variant = "primary",
  size = "md",
  loading,
  loadingLabel = "Loading",
  type = "button",
  disabled,
  className,
  onClick,
  children,
  ...props
}: ButtonProps) {
  return (
    <>
      <button
        {...props}
        type={type}
        disabled={disabled}
        aria-disabled={disabled || loading || undefined}
        aria-busy={loading || undefined}
        onClick={(event) => {
          if (loading) event.preventDefault();
          else onClick?.(event);
        }}
        className={getButtonClass({ variant, size, className })}
      >
        <span
          className={cn(
            "inline-flex items-center gap-2",
            loading && "opacity-0",
          )}
        >
          {children}
        </span>
        {loading && (
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            className={cn(
              "absolute animate-spin motion-reduce:animate-pulse",
              size === "xs" ? "size-4" : "size-5",
            )}
          >
            <path
              d="M10 2.5a7.5 7.5 0 1 1-7.5 7.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        )}
      </button>
      {loading !== undefined && (
        <span role="status" className="sr-only">
          {loading && loadingLabel}
        </span>
      )}
    </>
  );
}
