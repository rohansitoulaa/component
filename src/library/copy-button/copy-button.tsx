"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

const variants = {
  outline:
    "border border-border bg-card text-card-foreground enabled:hover:bg-accent enabled:hover:text-accent-foreground",
  ghost:
    "text-foreground enabled:hover:bg-accent enabled:hover:text-accent-foreground",
};

const sizes = {
  // Small on screen, but a finger gets a taller area to hit.
  sm: "h-8 px-3 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:top-1/2 pointer-coarse:after:h-11 pointer-coarse:after:-translate-y-1/2",
  md: "h-10 px-4",
};

const labels = { copied: "Copied", failed: "Failed" };

/** With reduced motion a new picture fades in. Each has a key, so it is new. */
const fadeIn =
  "motion-reduce:transition-opacity motion-reduce:duration-150 motion-reduce:starting:opacity-0";

export interface CopyButtonProps extends Omit<
  ComponentProps<"button">,
  "value" | "onClick"
> {
  /** The text placed on the clipboard. */
  value: string;
  /** The label before copying. */
  children?: React.ReactNode;
  /** With a border, or bare for use inside another surface. */
  variant?: "outline" | "ghost";
  /** Height and padding. */
  size?: "sm" | "md";
  /** How long the result stays, in milliseconds. */
  resetAfter?: number;
}

export function CopyButton({
  value,
  children = "Copy",
  variant = "outline",
  size = "md",
  resetAfter = 1500,
  className,
  ...props
}: CopyButtonProps) {
  const [result, setResult] = useState<{ status: "copied" | "failed" }>();
  const latest = useRef(0);
  const status = result?.status;

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(undefined), resetAfter);
    return () => clearTimeout(timer);
  }, [result, resetAfter]);

  async function copy() {
    const attempt = ++latest.current;
    let next: "copied" | "failed" = "copied";
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      next = "failed";
    }
    if (attempt === latest.current) setResult({ status: next });
  }

  return (
    <>
      <button
        {...props}
        type="button"
        onClick={copy}
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-[background-color,border-color,color,scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:enabled:active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-[background-color,border-color,color] motion-reduce:duration-150",
          variants[variant],
          sizes[size],
          className,
        )}
      >
        {status === "copied" && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] motion-reduce:hidden"
          >
            <span className="absolute inset-0 translate-x-full bg-primary/25 transition-transform duration-700 ease-(--ease) starting:-translate-x-full" />
          </span>
        )}
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
        >
          {status === "copied" ? (
            <path
              key="copied"
              d="m3 8.5 3.5 3.5L13 5"
              pathLength={1}
              strokeDasharray={1}
              className="transition-[stroke-dashoffset] duration-300 ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:[stroke-dashoffset:1] motion-reduce:starting:opacity-0 motion-reduce:starting:[stroke-dashoffset:0]"
            />
          ) : status === "failed" ? (
            <path key="failed" d="m4 4 8 8M12 4l-8 8" className={fadeIn} />
          ) : (
            <path
              key="copy"
              className={fadeIn}
              d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2m1-5h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1Z"
            />
          )}
        </svg>
        {/* The labels share one cell, so the button is as wide as the longest. */}
        <span className="grid justify-items-start *:col-start-1 *:row-start-1">
          <span className={cn(status && "invisible")}>{children}</span>
          <span className={cn(status !== "copied" && "invisible")}>
            {labels.copied}
          </span>
          <span className={cn(status !== "failed" && "invisible")}>
            {labels.failed}
          </span>
        </span>
      </button>
      <span role="status" className="sr-only">
        {status && labels[status]}
      </span>
    </>
  );
}
