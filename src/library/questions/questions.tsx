import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type QuestionsItem = { question: ReactNode; answer: ReactNode };

export interface QuestionsProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2 | 3 | 4 | 5;
  /** One or two sentences under the heading. */
  description?: ReactNode;
  /** The questions people really ask, most asked first. One alone is always open. */
  items: readonly QuestionsItem[];
  /** Opens the first answer, so people see how short they are. */
  firstOpen?: boolean;
  /** The ground of the page, or a quiet one. */
  tone?: "plain" | "muted";
}

const text = "max-w-[60ch] text-base text-pretty wrap-anywhere";

export function Questions({
  title,
  headingLevel = 2,
  description,
  items,
  firstOpen = true,
  tone = "plain",
  className,
  ...props
}: QuestionsProps) {
  const Heading = `h${headingLevel}` as const;
  const ItemHeading = `h${headingLevel + 1}` as "h3";

  return (
    <section
      {...props}
      className={cn(
        "px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        tone === "muted" ? "bg-muted" : "bg-background",
        className,
      )}
    >
      <div className="mx-auto grid w-full max-w-7xl gap-x-6 gap-y-6 md:gap-y-8 lg:grid-cols-12 xl:gap-x-8">
        <div className="min-w-0 lg:col-span-4">
          <Heading className="text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl">
            {title}
          </Heading>
          {description && (
            <p className="mt-3 max-w-[60ch] text-lg text-pretty wrap-anywhere text-muted-foreground md:mt-4">
              {description}
            </p>
          )}
        </div>
        <div className="min-w-0 divide-y divide-border lg:col-span-7 lg:col-start-6">
          {items.length === 1
            ? items.map(({ question, answer }, index) => (
                <div key={index} className="lg:pt-3">
                  <ItemHeading className="text-xl leading-snug font-semibold text-balance wrap-anywhere">
                    {question}
                  </ItemHeading>
                  <div className={cn("mt-2", text)}>{answer}</div>
                </div>
              ))
            : items.map(({ question, answer }, index) => (
                <details
                  key={index}
                  open={firstOpen && index === 0}
                  // It fades in when somebody opens it, and leaves at once.
                  className="group details-content:opacity-0 open:details-content:opacity-100 open:details-content:transition-opacity open:details-content:duration-150 motion-reduce:details-content:transition-none"
                >
                  <summary className="flex -mx-2 min-h-14 cursor-pointer list-none items-center justify-between gap-6 rounded-lg px-2 py-3 text-lg leading-snug font-semibold focus-visible:outline-2 focus-visible:outline-ring xl:text-xl xl:leading-snug [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 text-balance decoration-1 underline-offset-4 wrap-anywhere group-[:not([open])]:[summary:hover_&]:underline">
                      {question}
                    </span>
                    <svg
                      aria-hidden
                      viewBox="0 0 20 20"
                      className="size-5 shrink-0 text-muted-foreground transition-[rotate] duration-200 ease-(--ease) group-open:rotate-45 motion-reduce:transition-none"
                    >
                      <path
                        d="M10 3v14M3 10h14"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                      />
                    </svg>
                  </summary>
                  <div
                    className={cn(
                      "pr-11 pb-6 [&_a]:rounded-sm [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-4 [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-2 [&_a]:focus-visible:outline-ring",
                      text,
                    )}
                  >
                    {answer}
                  </div>
                </details>
              ))}
        </div>
      </div>
    </section>
  );
}
