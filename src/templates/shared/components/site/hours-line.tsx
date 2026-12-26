"use client";

import { cn } from "@/lib/utils";
import type { Site } from "../../lib/site-type";
import { fillTime, isOpen, type Clock } from "../../lib/site";
import { useNow } from "./use-now";

/** "Open until 5", or who answers after that. Without scripts, the hours. */
export function HoursLine({
  clock,
  hoursLabel,
  answers,
  isTight = false,
  className,
}: {
  clock: Clock;
  hoursLabel: string;
  /** Without them the hours stand there at any time. */
  answers?: Pick<NonNullable<Site["answers"]>, "openShort" | "closedShort">;
  /**
   * For a row with other things in it. The hours are often the longest of the
   * three, so they only take room where there are no scripts.
   */
  isTight?: boolean;
  className?: string;
}) {
  const now = useNow(clock.now);
  if (!answers || clock.hours.length === 0) {
    return <span className={className}>{hoursLabel}</span>;
  }
  const { openShort, closedShort } = answers;
  const open = now ? fillTime(openShort, clock, now) : openShort;
  const label = !now ? hoursLabel : isOpen(clock, now) ? open : closedShort;

  return (
    // As wide as the longest, so nothing moves.
    <span className={cn("grid", className)}>
      {[hoursLabel, open, closedShort].map((text, index) => (
        <span
          key={index}
          aria-hidden={text !== label}
          className={cn(
            "col-start-1 row-start-1",
            text !== label && "invisible",
            isTight && index === 0 && "hidden noscript:block",
          )}
        >
          {text}
        </span>
      ))}
    </span>
  );
}
