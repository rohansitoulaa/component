"use client";

import {
  useId,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type AccordionItem = {
  value: string;
  /** What the row says while it is closed. */
  title: ReactNode;
  /** What opens under it. */
  content: ReactNode;
};

export interface AccordionProps extends Omit<
  ComponentProps<"div">,
  "children"
> {
  /** The rows, in order. */
  items: readonly AccordionItem[];
  /** Lets several be open at once. Otherwise opening one closes the last. */
  multiple?: boolean;
  /** The values that start open. */
  defaultOpen?: readonly string[];
  /** The level of the titles on the page, when they are headings there. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Lines between the rows, or a box around them. */
  look?: "lines" | "box";
  /** How long a row takes to open, in milliseconds. */
  speed?: number;
}

export function Accordion({
  items,
  multiple = false,
  defaultOpen = [],
  headingLevel,
  look = "lines",
  speed = 220,
  className,
  style,
  ...props
}: AccordionProps) {
  const group = useId();
  const Title = headingLevel ? (`h${headingLevel}` as const) : "span";
  // Only the first ones count. Others later would close what is being read.
  const [open] = useState(() => {
    const values = items.map(({ value }) => value);
    const opened = values.filter((value) => defaultOpen.includes(value));
    return multiple ? opened : opened.slice(0, 1);
  });

  return (
    <div
      {...props}
      style={{ "--accordion": `${speed}ms`, ...style } as CSSProperties}
      className={cn(
        "w-full min-w-0 divide-y divide-border text-left [interpolate-size:allow-keywords]",
        look === "box" &&
          "rounded-xl border border-border bg-card text-card-foreground",
        className,
      )}
    >
      {items.map((item) => (
        <details
          key={item.value}
          // The browser closes the others of the same name.
          name={multiple ? undefined : group}
          open={open.includes(item.value)}
          // Where the browser can't grow to an unknown height, it is there at once.
          className="group/row details-content:h-0 details-content:overflow-clip details-content:opacity-0 details-content:transition-[height,opacity,content-visibility] details-content:transition-discrete details-content:duration-(--accordion) details-content:ease-(--ease) open:details-content:h-auto open:details-content:opacity-100 motion-reduce:details-content:h-auto motion-reduce:details-content:transition-[opacity,content-visibility] motion-reduce:details-content:duration-150"
        >
          <summary
            className={cn(
              "flex min-h-12 cursor-pointer touch-manipulation list-none items-center justify-between gap-4 rounded-lg py-3 text-base font-semibold transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:bg-foreground/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-foreground/5 motion-reduce:duration-150 [&::-webkit-details-marker]:hidden",
              look === "box" ? "px-4" : "-mx-2 px-2",
            )}
          >
            <Title className="min-w-0 text-pretty wrap-anywhere">
              {item.title}
            </Title>
            <svg
              aria-hidden
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5 shrink-0 text-muted-foreground transition-[rotate] duration-(--accordion) ease-(--ease) group-open/row:rotate-180 motion-reduce:transition-none"
            >
              <path d="m5 7.5 5 5 5-5" />
            </svg>
          </summary>
          <div
            className={cn(
              "pt-1 pb-5 text-pretty wrap-anywhere",
              look === "box" ? "px-4" : "pr-9",
            )}
          >
            {item.content}
          </div>
        </details>
      ))}
    </div>
  );
}
