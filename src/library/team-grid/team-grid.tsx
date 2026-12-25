import type {
  ComponentProps,
  CSSProperties,
  ElementType,
  ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type TeamGridPerson = {
  /** When their day starts, as 24-hour HH:MM. */
  time?: string;
  /** What they do then, in one sentence. */
  line: ReactNode;
  name: ReactNode;
  role?: ReactNode;
  /** An `<img>`. Hands at work say more here than a face. */
  image?: ReactNode;
  /** Such as when someone who is away comes back. */
  note?: ReactNode;
  /** Their page. The whole person can be clicked. */
  href?: string;
};

export interface TeamGridProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title: ReactNode;
  /** The heading's level on the page. */
  headingLevel?: 1 | 2 | 3;
  /** Three to eight people, in the order they start. */
  people: readonly TeamGridPerson[];
  /** The photos in the first row get shorter one by one. */
  falling?: boolean;
  /** How many stand side by side from a tablet up. */
  columns?: 3 | 4;
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

/** Height for a width of 1, falling by the same step each time. */
const heights = { 3: [1.35, 1.15, 0.95], 4: [1.62, 1.44, 1.26, 1.08] };
const level = 1.25;

export function TeamGrid({
  title,
  headingLevel = 2,
  people,
  falling = true,
  columns = 4,
  linkComponent: Link = "a",
  className,
  ...props
}: TeamGridProps) {
  const Heading = `h${headingLevel}` as const;

  return (
    <section
      {...props}
      className={cn(
        "bg-muted px-4 py-12 text-foreground md:px-8 md:py-16 xl:px-20 xl:py-20",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-7xl">
        <Heading className="text-3xl font-semibold tracking-[-0.02em] text-balance wrap-anywhere md:text-4xl xl:text-5xl">
          {title}
        </Heading>
        <ol
          className={cn(
            "mt-8 grid gap-8 md:mt-10 md:gap-x-6 md:gap-y-12 xl:mt-12 xl:gap-x-8",
            columns === 3 ? "md:grid-cols-3" : "md:grid-cols-4",
          )}
        >
          {people.map(
            ({ time, line, name, role, image, note, href }, index) => (
              <li
                key={index}
                className="group relative grid grid-cols-[2fr_3fr] items-start gap-x-4 md:block"
              >
                {image && (
                  <div
                    className="relative aspect-4/3 overflow-hidden rounded-xl bg-secondary md:aspect-(--shape) [&_img]:absolute [&_img]:inset-0 [&_img]:size-full [&_img]:object-cover"
                    style={
                      {
                        "--shape": `1 / ${(falling && heights[columns][index]) || level}`,
                      } as CSSProperties
                    }
                  >
                    {image}
                  </div>
                )}
                <div
                  className={cn("min-w-0", image ? "md:mt-4" : "col-span-2")}
                >
                  {time && (
                    <time
                      dateTime={time}
                      className="block text-2xl leading-none font-semibold tracking-[-0.02em] tabular-nums xl:text-3xl xl:leading-none"
                    >
                      {time}
                    </time>
                  )}
                  <p className="mt-2 text-lg leading-snug text-pretty wrap-anywhere xl:mt-3 xl:text-xl xl:leading-snug">
                    {line}
                  </p>
                  <p className="mt-2 text-base text-pretty wrap-anywhere text-muted-foreground xl:mt-3">
                    {href ? (
                      <Link
                        href={href}
                        className="underline-offset-4 outline-none group-hover:underline after:absolute after:-inset-2 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-ring"
                      >
                        {name}
                      </Link>
                    ) : (
                      name
                    )}
                    {role && <>, {role}</>}
                  </p>
                  {note && (
                    <p className="mt-1 text-base font-medium text-pretty wrap-anywhere">
                      {note}
                    </p>
                  )}
                </div>
              </li>
            ),
          )}
        </ol>
      </div>
    </section>
  );
}
