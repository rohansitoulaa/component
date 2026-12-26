import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps extends Omit<
  ComponentProps<"div">,
  "title" | "children"
> {
  /** What goes here, said as the thing to do: "Add the first plant". */
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** One sentence that makes the first step smaller. */
  description?: ReactNode;
  /** The one next step, such as a Button. */
  action?: ReactNode;
  /** A small drawing of what will be here. Decoration only. */
  picture?: ReactNode;
  /** Small fits in a table or a card, large takes the place of a page. */
  size?: "sm" | "lg";
  /** A line around it, for a page where nothing else marks the place. */
  framed?: boolean;
}

export function EmptyState({
  title,
  headingLevel = 3,
  description,
  action,
  picture,
  size = "lg",
  framed = false,
  className,
  ...props
}: EmptyStateProps) {
  const Heading = `h${headingLevel}` as const;
  const isLarge = size === "lg";

  return (
    <div
      {...props}
      className={cn(
        "flex w-full min-w-0 flex-col items-center text-center",
        isLarge ? "px-4 py-12" : "p-4",
        framed &&
          "rounded-xl border border-border bg-card text-card-foreground",
        className,
      )}
    >
      {picture && (
        <div
          aria-hidden
          className={cn(
            "text-muted-foreground",
            isLarge ? "mb-6 [&_svg]:h-24" : "mb-4 [&_svg]:h-14",
          )}
        >
          {picture}
        </div>
      )}
      <Heading
        className={cn(
          "max-w-[28ch] font-semibold text-balance wrap-anywhere",
          isLarge ? "text-2xl" : "text-lg",
        )}
      >
        {title}
      </Heading>
      {description && (
        <p className="mt-2 max-w-[44ch] text-base text-pretty wrap-anywhere text-muted-foreground">
          {description}
        </p>
      )}
      {action && (
        <div className="mt-6 flex max-w-full flex-wrap justify-center gap-3">
          {action}
        </div>
      )}
    </div>
  );
}
