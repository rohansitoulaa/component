"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary:
    "bg-primary text-primary-foreground not-aria-disabled:hover:bg-primary/85",
  outline:
    "border border-border bg-card text-card-foreground not-aria-disabled:hover:bg-accent not-aria-disabled:hover:text-accent-foreground",
  ghost:
    "text-foreground not-aria-disabled:hover:bg-accent not-aria-disabled:hover:text-accent-foreground",
  destructive:
    "text-destructive not-aria-disabled:hover:bg-destructive not-aria-disabled:hover:text-destructive-foreground",
};

const sizes = {
  // Small on screen, but a finger gets a taller area to hit.
  sm: "size-8 [&_svg]:size-4 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:top-1/2 pointer-coarse:after:h-11 pointer-coarse:after:-translate-y-1/2",
  md: "size-10 [&_svg]:size-5",
  lg: "size-12 [&_svg]:size-6",
};

export interface IconButtonProps extends ComponentProps<"button"> {
  /** Says what the button does. Read by screen readers and shown on hover. */
  label: string;
  /** The icon. An svg is sized to fit. */
  children: React.ReactNode;
  /** How much the button stands out. */
  variant?: "primary" | "outline" | "ghost" | "destructive";
  /** Width and height. */
  size?: "sm" | "md" | "lg";
  /** Turns the icon half a turn on hover. Made for a close icon. */
  spin?: boolean;
  /** Turns the icon into a spinner and ignores clicks. Focus stays. */
  loading?: boolean;
  /** What screen readers hear while loading. */
  loadingLabel?: string;
}

export function IconButton({
  label,
  children,
  variant = "ghost",
  size = "md",
  spin,
  loading,
  loadingLabel = "Loading",
  type = "button",
  disabled,
  className,
  onClick,
  ...props
}: IconButtonProps) {
  const swap =
    "transition-[opacity,scale,rotate] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150";

  return (
    <>
      <button
        title={label}
        {...props}
        type={type}
        aria-label={label}
        disabled={disabled}
        aria-disabled={disabled || loading || undefined}
        aria-busy={loading || undefined}
        onClick={(event) => {
          if (loading) event.preventDefault();
          else onClick?.(event);
        }}
        className={cn(
          "group relative inline-grid shrink-0 cursor-pointer place-items-center rounded-lg transition-[background-color,color,scale] duration-(--duration) ease-(--ease) select-none *:col-start-1 *:row-start-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:not-aria-disabled:active:scale-95 aria-busy:cursor-progress disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-[background-color,color] motion-reduce:duration-150",
          variants[variant],
          sizes[size],
          className,
        )}
      >
        <span
          className={cn(
            swap,
            spin &&
              "group-not-aria-disabled:group-hover:rotate-180 group-focus-visible:rotate-180 motion-reduce:rotate-none!",
            loading && "scale-50 rotate-90 opacity-0",
          )}
        >
          {children}
        </span>
        {loading !== undefined && (
          <span className={cn(swap, !loading && "scale-50 opacity-0")}>
            <svg
              aria-hidden
              viewBox="0 0 20 20"
              className={cn(
                loading && "animate-spin motion-reduce:animate-pulse",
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
          </span>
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
