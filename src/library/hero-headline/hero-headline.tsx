import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type HeroHeadlineAction = { label: ReactNode; href: string };

export interface HeroHeadlineProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  /** The visitor's problem in nine words or fewer. Text over 45 characters is set one size smaller. */
  title: ReactNode;
  /** The headline's level on the page. */
  headingLevel?: 1 | 2 | 3;
  /** One or two sentences: who you are and what happens next. */
  description?: ReactNode;
  /** One or two links that look like buttons. The first is the main one. */
  actions?: readonly HeroHeadlineAction[];
  /** The photo, such as an `<img>`. It is cropped to fit. Without one the ground turns quiet. */
  image?: ReactNode;
  /** How big the headline gets on a wide screen. */
  size?: "large" | "larger";
  /** The photo's shape. A phone always gets 4:3. */
  photoShape?: "21:9" | "16:9";
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

/** Smallest first. A long headline takes the row above. */
const sizes = [
  "text-4xl md:text-6xl xl:text-7xl",
  "text-5xl md:text-7xl xl:text-8xl",
  "text-5xl md:text-8xl xl:text-9xl",
];

const shapes = { "21:9": "md:aspect-21/9", "16:9": "md:aspect-video" };

const button =
  "inline-flex h-12 grow items-center justify-center rounded-lg px-4 text-base font-semibold whitespace-nowrap tabular-nums transition-[background-color,scale] duration-(--duration) ease-(--ease) select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.97] motion-reduce:transition-none sm:grow-0 sm:px-6";

const looks = {
  main: "bg-primary text-primary-foreground hover:bg-primary/85",
  other: "bg-secondary text-secondary-foreground hover:bg-secondary/70",
};

export function HeroHeadline({
  title,
  headingLevel = 1,
  description,
  actions = [],
  image,
  size = "large",
  photoShape = "21:9",
  linkComponent: Link = "a",
  className,
  ...props
}: HeroHeadlineProps) {
  const Heading = `h${headingLevel}` as const;
  const isLong = typeof title === "string" && title.length > 45;
  const step = (size === "larger" ? 2 : 1) - (isLong ? 1 : 0);

  return (
    <section
      {...props}
      className={cn(
        "px-4 pt-8 pb-12 text-foreground md:px-8 md:pt-12 md:pb-16 xl:px-20 xl:pb-20",
        image ? "bg-background" : "bg-muted",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-7xl">
        <Heading
          className={cn(
            "font-bold tracking-[-0.03em] text-balance wrap-anywhere xl:text-pretty",
            sizes[step],
            "leading-none",
          )}
        >
          {title}
        </Heading>
        {(description || actions.length > 0) && (
          <div className="mt-6 grid gap-x-6 gap-y-6 md:mt-8 lg:grid-cols-12 lg:items-end xl:gap-x-8">
            {description && (
              <p className="max-w-xl text-lg text-pretty wrap-anywhere lg:col-span-6 xl:text-xl">
                {description}
              </p>
            )}
            {actions.length > 0 && (
              // Two that don't fit side by side stack at full width.
              <div className="flex flex-wrap gap-3 lg:col-span-6 lg:col-start-7 lg:justify-end">
                {actions.map(({ label, href }, index) => (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      button,
                      index === 0 ? looks.main : looks.other,
                    )}
                  >
                    {label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
        {image && (
          <div
            className={cn(
              "relative mt-8 aspect-4/3 overflow-hidden rounded-xl bg-muted md:mt-10 xl:mt-12 [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover",
              shapes[photoShape],
            )}
          >
            {image}
          </div>
        )}
      </div>
    </section>
  );
}
