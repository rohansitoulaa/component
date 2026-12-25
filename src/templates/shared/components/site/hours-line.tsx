"use client";

import { cn } from "@/lib/utils";
import type { Site } from "../../lib/site-type";
import { getClosingTime, isOpen, type Clock } from "../../lib/site";
import { useNow } from "./use-now";

/** "Open until 5", or who answers after that. Without scripts, the hours. */
export function HoursLine({
  clock,
  hoursLabel,
  answers: { openShort, closedShort },
  className,
}: {
  clock: Clock;
  hoursLabel: string;
  answers: Pick<Site["answers"], "openShort" | "closedShort">;
  className?: string;
}) {
  const now = useNow(clock.now);
  const open = openShort.replace(
    "{time}",
    now ? getClosingTime(clock, now) : "",
  );
  const label = !now ? hoursLabel : isOpen(clock, now) ? open : closedShort;

  return (
    // As wide as the longest of the three, so nothing moves.
    <span className={cn("grid", className)}>
      {[hoursLabel, open, closedShort].map((text) => (
        <span
          key={text}
          aria-hidden={text !== label}
          className={cn(
            "col-start-1 row-start-1",
            text !== label && "invisible",
          )}
        >
          {text}
        </span>
      ))}
    </span>
  );
}
