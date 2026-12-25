"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
} from "react";
import { cn } from "@/lib/utils";

const arrow = "M8 2.5v7m-3-3 3 3 3-3M3 13h10";
const check = "m3 8.5 3.5 3.5L13 5";

const sizes = {
  sm: { button: "h-8", layer: "px-3" },
  md: { button: "h-10", layer: "px-4" },
  lg: { button: "h-12 text-base", layer: "px-6" },
};

export interface DownloadButtonProps extends Omit<
  ComponentProps<"button">,
  "onClick"
> {
  /**
   * Does the download. Call report with the share that has arrived, from 0 to
   * 1. The signal aborts if the button leaves the page.
   */
  onDownload: (
    report: (share: number) => void,
    signal: AbortSignal,
  ) => Promise<void>;
  /** Called with the error when the download rejects. */
  onFail?: (error: unknown) => void;
  /** The label before the download starts. */
  children?: React.ReactNode;
  /** The label when everything has arrived. */
  doneLabel?: string;
  /** The label when the promise is rejected. Clicking again retries. */
  failedLabel?: string;
  /** Height, padding and text size. */
  size?: "sm" | "md" | "lg";
  /** How long the finished state stays, in milliseconds. */
  resetAfter?: number;
}

export function DownloadButton({
  onDownload,
  onFail,
  children = "Download",
  doneLabel = "Downloaded",
  failedLabel = "Try again",
  size = "md",
  resetAfter = 2000,
  disabled,
  className,
  onKeyDown,
  ...props
}: DownloadButtonProps) {
  const [status, setStatus] = useState<
    "idle" | "downloading" | "done" | "failed"
  >("idle");
  const [share, setShare] = useState(0);
  const current = useRef<AbortController>(undefined);
  const busy = status === "downloading";
  const shown = status === "done" ? 1 : busy ? share : 0;

  useEffect(() => {
    if (status !== "done") return;
    const timer = setTimeout(() => setStatus("idle"), resetAfter);
    return () => clearTimeout(timer);
  }, [status, resetAfter]);

  useEffect(() => () => current.current?.abort(), []);

  async function download(event: MouseEvent) {
    // A short download can finish between the clicks of a double click.
    if (busy || event.detail > 1) return;
    const attempt = new AbortController();
    current.current = attempt;
    setShare(0);
    setStatus("downloading");
    try {
      await onDownload((next) => {
        // A late report from an earlier download must not move this one.
        if (attempt === current.current) {
          setShare(Math.min(Math.max(next, 0), 1));
        }
      }, attempt.signal);
      setStatus("done");
    } catch (error) {
      if (attempt.signal.aborted) return;
      setStatus("failed");
      onFail?.(error);
    }
  }

  const layer = cn(
    "inline-flex items-center justify-center gap-2",
    sizes[size].layer,
  );
  const content = (
    <>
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
        {status === "done" ? (
          <path
            // A new path, so the tick draws itself.
            key="check"
            d={check}
            pathLength={1}
            strokeDasharray={1}
            className="transition-[stroke-dashoffset] duration-300 ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 starting:[stroke-dashoffset:1] motion-reduce:starting:opacity-0 motion-reduce:starting:[stroke-dashoffset:0]"
          />
        ) : (
          <path key="arrow" d={arrow} />
        )}
      </svg>
      {/* The labels share one cell, so the button is as wide as the longest. */}
      <span className="grid justify-items-center tabular-nums *:col-start-1 *:row-start-1">
        <span className={cn(status !== "idle" && "invisible")}>{children}</span>
        <span className={cn(!busy && "invisible")}>
          {Math.round(share * 100)}%
        </span>
        <span className={cn(status !== "done" && "invisible")}>
          {doneLabel}
        </span>
        <span className={cn(status !== "failed" && "invisible")}>
          {failedLabel}
        </span>
      </span>
    </>
  );

  return (
    <>
      <button
        {...props}
        type="button"
        disabled={disabled}
        aria-disabled={disabled || busy || undefined}
        aria-busy={busy || undefined}
        onClick={download}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          // Holding Enter would press again and again.
          if (event.repeat && event.key === "Enter") event.preventDefault();
        }}
        className={cn(
          "relative inline-flex cursor-pointer overflow-hidden rounded-lg border border-border bg-card text-sm font-semibold whitespace-nowrap text-card-foreground transition-[background-color,border-color,color,scale] duration-(--duration) ease-(--ease) select-none not-aria-disabled:hover:bg-accent not-aria-disabled:hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:not-aria-disabled:active:scale-[0.97] aria-busy:cursor-progress disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-[background-color,border-color,color] motion-reduce:duration-150",
          sizes[size].button,
          className,
        )}
      >
        <span className={cn(layer, "h-full grow")}>{content}</span>
        {/* The same content in the fill colours, uncovered as bytes arrive. */}
        <span
          aria-hidden
          className={cn(
            layer,
            "absolute inset-0 bg-primary text-primary-foreground transition-[clip-path] duration-200 ease-linear motion-reduce:transition-none",
          )}
          style={{ clipPath: `inset(0 ${100 - shown * 100}% 0 0)` }}
        >
          {content}
        </span>
      </button>
      <span role="status" className="sr-only">
        {busy && "Downloading"}
        {status === "done" && doneLabel}
        {status === "failed" && "Download failed"}
      </span>
    </>
  );
}
