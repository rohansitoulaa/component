"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** How long one step waits for the one before it, in durations. */
const stagger = 0.6;
/** Filling many steps at once never takes longer than this many. */
const longestWait = 4;

const clamp = (value: number, most: number) =>
  Math.min(Math.max(Number.isFinite(value) ? value : 0, 0), most);

export type ProgressStep = {
  title: ReactNode;
  /** A line below it, such as a date. */
  detail?: ReactNode;
};

export interface ProgressCardProps extends Omit<
  ComponentProps<"article">,
  "title" | "children"
> {
  /** What is on its way, such as an order or a course. */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** A line below the title. */
  description?: ReactNode;
  /** The steps, first to last. */
  steps: readonly ProgressStep[];
  /** How many steps are finished. */
  done: number;
  /** How far the current step is, from 0 to 1. */
  stepProgress?: number;
  /** Across puts the steps side by side when there is room. */
  direction?: "down" | "across";
  /** The count beside the title. Pass a function for another language. */
  countLabel?: (done: number, total: number) => string;
  /** Read out after a finished step. */
  doneLabel?: string;
  /** Something to press below the steps. */
  action?: ReactNode;
}

export function ProgressCard({
  title,
  headingLevel = 3,
  description,
  steps,
  done,
  stepProgress = 0,
  direction = "down",
  countLabel = (count, total) => `${count} of ${total}`,
  doneLabel = "Done",
  action,
  className,
  ...props
}: ProgressCardProps) {
  const Heading = `h${headingLevel}` as const;
  const across = direction === "across";
  const count = Math.floor(clamp(done, steps.length));
  const part = clamp(stepProgress, 1);
  // Where it came from, so several steps fill one after another.
  const [move, setMove] = useState({ from: count, to: count });
  if (move.to !== count) setMove({ from: move.to, to: count });

  /** How long a step waits its turn. A half is the line after it. */
  function getDelay(place: number) {
    const { from, to } = move;
    const turn = to >= from ? place - from : from - 0.5 - place;
    const last = Math.max(Math.abs(to - from), 1);
    if (turn <= 0 || turn > last) return undefined;
    const wait = (turn / last) * Math.min(last * stagger, longestWait);
    return `calc(var(--duration) * ${wait.toFixed(2)})`;
  }

  return (
    <article
      {...props}
      className={cn(
        "@container w-full min-w-0 rounded-2xl border border-border bg-card text-card-foreground shadow-base",
        className,
      )}
    >
      <div className="flex flex-col gap-6 p-5 @md:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <Heading className="min-w-0 grow basis-48 text-xl font-semibold text-balance wrap-anywhere">
            {title}
          </Heading>
          {steps.length > 0 && (
            <p role="status" className="font-semibold tabular-nums">
              {countLabel(count, steps.length)}
            </p>
          )}
          {description && (
            <p className="basis-full text-pretty wrap-anywhere text-muted-foreground">
              {description}
            </p>
          )}
        </div>

        {steps.length > 0 && (
          <ol
            className={cn(
              "flex flex-col",
              across && "@min-[34rem]:flex-row @min-[34rem]:gap-1",
            )}
          >
            {steps.map(({ title: name, detail }, index) => {
              const finished = index < count;
              const current = index === count;
              const fill = finished ? 1 : current ? part : 0;
              const last = index === steps.length - 1;
              return (
                <li
                  key={index}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    "flex min-w-0 gap-4",
                    across &&
                      "@min-[34rem]:flex-1 @min-[34rem]:flex-col @min-[34rem]:gap-3",
                  )}
                >
                  <div
                    aria-hidden
                    className={cn(
                      "flex flex-col items-center gap-1",
                      across && "@min-[34rem]:flex-row",
                    )}
                  >
                    <div
                      className={cn(
                        "relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border-2 bg-secondary transition-[border-color] duration-(--duration) ease-(--ease) motion-reduce:duration-150",
                        finished || current
                          ? "border-primary"
                          : "border-transparent",
                      )}
                    >
                      <div
                        style={{
                          transform: `scaleY(${fill})`,
                          transitionDelay: getDelay(index),
                        }}
                        className="absolute -inset-px origin-bottom bg-primary transition-transform duration-[calc(var(--duration)*2)] ease-(--ease) motion-reduce:transition-none"
                      />
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ transitionDelay: getDelay(index + 0.25) }}
                        className={cn(
                          "relative size-4 text-primary-foreground transition-[opacity,scale] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150",
                          !finished && "scale-75 opacity-0",
                        )}
                      >
                        <path d="m5 12.5 4.5 4.5L19 7.5" />
                      </svg>
                    </div>
                    {!last && (
                      <div
                        className={cn(
                          "min-h-6 w-0.5 grow overflow-hidden rounded-full bg-secondary",
                          across &&
                            "@min-[34rem]:h-0.5 @min-[34rem]:min-h-0 @min-[34rem]:w-auto",
                        )}
                      >
                        <div
                          data-filled={finished ? "" : undefined}
                          style={{ transitionDelay: getDelay(index + 0.5) }}
                          className={cn(
                            "size-full origin-top scale-y-0 bg-primary transition-[scale] duration-[calc(var(--duration)*2)] ease-(--ease) data-filled:scale-y-100 motion-reduce:transition-none",
                            across &&
                              "@min-[34rem]:origin-left @min-[34rem]:scale-x-0 @min-[34rem]:scale-y-100 @min-[34rem]:data-filled:scale-x-100 @min-[34rem]:rtl:origin-right",
                          )}
                        />
                      </div>
                    )}
                  </div>
                  <div
                    className={cn(
                      "flex min-w-0 flex-col gap-0.5 pt-1",
                      !last && "pb-6",
                      across && "@min-[34rem]:pe-3 @min-[34rem]:pb-0",
                    )}
                  >
                    <p
                      className={cn(
                        "text-pretty wrap-anywhere",
                        current ? "font-semibold" : "font-medium",
                        !finished && !current && "text-muted-foreground",
                      )}
                    >
                      {name}
                      {finished && (
                        <span className="sr-only">, {doneLabel}</span>
                      )}
                    </p>
                    {detail && (
                      <p className="text-sm text-pretty wrap-anywhere text-muted-foreground">
                        {detail}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {action}
      </div>
    </article>
  );
}
