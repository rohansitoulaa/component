"use client";

import {
  useEffect,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";

const styles = `
@keyframes loader-appear { from { opacity: 0 } }
@keyframes loader-dot { 0%, 60%, 100% { opacity: 0.25 } 30% { opacity: 1 } }
@keyframes loader-bar { 0%, 60%, 100% { scale: 1 0.4 } 30% { scale: 1 1 } }
`;

const sizes = {
  sm: "text-sm [--loader:1rem]",
  md: "text-base [--loader:1.5rem]",
  lg: "text-base [--loader:2.25rem]",
};

export interface LoaderProps extends Omit<ComponentProps<"div">, "children"> {
  /** What is on its way, such as "Looking for free tables". */
  label?: string;
  /** Shows the words beside the mark. Screen readers hear them either way. */
  showLabel?: boolean;
  /** The mark that moves while people wait. */
  kind?: "ring" | "dots" | "bars";
  /** How large the mark is. */
  size?: "sm" | "md" | "lg";
  /** How long it waits before it shows, in milliseconds. A quick load never sees it. */
  delay?: number;
}

export function Loader({
  label = "Loading",
  showLabel = false,
  kind = "ring",
  size = "md",
  delay = 300,
  className,
  style,
  ...props
}: LoaderProps) {
  const [isLate, setIsLate] = useState(false);

  // Screen readers read what is added to the page, and not what was there.
  useEffect(() => {
    const timer = setTimeout(() => setIsLate(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      {...props}
      style={{ "--loader-delay": `${delay}ms`, ...style } as CSSProperties}
      className={cn(
        "inline-flex max-w-full animate-[loader-appear_150ms_ease_var(--loader-delay)_backwards] items-center gap-3",
        sizes[size],
        className,
      )}
    >
      <style href="loader" precedence="component">
        {styles}
      </style>
      <span
        aria-hidden
        className="grid size-(--loader) shrink-0 place-items-center text-primary forced-colors:text-[Highlight]"
      >
        {kind === "ring" ? <Ring /> : <Row kind={kind} />}
      </span>
      {showLabel && (
        <span aria-hidden className="min-w-0 text-pretty wrap-anywhere">
          {label}
        </span>
      )}
      <span role="status" className="sr-only">
        {isLate && label}
      </span>
    </div>
  );
}

function Ring() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      className="size-full animate-spin [animation-duration:800ms] motion-reduce:animate-pulse motion-reduce:[animation-duration:2s]"
    >
      <circle cx="12" cy="12" r="9.5" className="opacity-20" />
      <path d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5" />
    </svg>
  );
}

/** Three marks that take turns, from left to right. */
function Row({ kind }: { kind: "dots" | "bars" }) {
  return (
    <span className="flex size-full items-center justify-between">
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          style={{ animationDelay: `${index * 160}ms` }}
          className={cn(
            "w-[24%] rounded-full bg-current",
            kind === "dots"
              ? "aspect-square animate-[loader-dot_1.2s_ease-in-out_infinite_both]"
              : "h-[80%] animate-[loader-bar_1.2s_ease-in-out_infinite_both] motion-reduce:animate-[loader-dot_1.2s_ease-in-out_infinite_both]",
          )}
        />
      ))}
    </span>
  );
}
