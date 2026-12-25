"use client";

import {
  useId,
  useState,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { getButtonClass } from "@/library/button/button";
import { Checkbox } from "@/library/checkbox/checkbox";

export type HeroProductReply = {
  author: string;
  time: string;
  body: ReactNode;
};

export type HeroProductNote = {
  author: string;
  /** As it should be read, such as "23:40". */
  time: string;
  body: ReactNode;
  replies?: readonly HeroProductReply[];
  /** It was seen before the page opened. */
  seen?: boolean;
};

export interface HeroProductProps extends Omit<
  ComponentProps<"section">,
  "title"
> {
  /** The headline. It is also the title of the first note. */
  title: ReactNode;
  /** The headline's level on the page. */
  headingLevel?: 1 | 2 | 3;
  /** The first note, without its title. */
  note: HeroProductNote;
  /** The other notes in the list, newest first. */
  notes?: readonly (HeroProductNote & {
    /** Never changes, so "Seen" stays with its note when others arrive. */
    id: string;
    title: ReactNode;
  })[];
  /** Which note is open at the start. 0 is the headline. */
  defaultOpen?: number;
  /** Called with the number of the note someone opens, and its id. The headline has none. */
  onOpenChange?: (index: number, id?: string) => void;
  /** Shows the list beside the note, from a tablet up. */
  showList?: boolean;
  /** What screen readers call the list. */
  listLabel?: string;
  /** Who the reader is, and when they read it. */
  seenBy: { name: string; time: string };
  /** The label of the tick box. */
  seenLabel?: string;
  /** What screen readers hear once it is ticked. */
  seenText?: (seenBy: { name: string; time: string }) => string;
  /** Called when a note is ticked or unticked. The headline has no id. */
  onSeenChange?: (index: number, seen: boolean, id?: string) => void;
  /** What it is, in one sentence, under the notes. */
  description?: ReactNode;
  /** One or two links that look like buttons. */
  actions?: readonly { label: ReactNode; href: string }[];
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

export function HeroProduct({
  title,
  headingLevel = 1,
  note,
  notes = [],
  defaultOpen = 0,
  onOpenChange,
  showList = true,
  listLabel = "Notes",
  seenBy,
  seenLabel = "Seen",
  seenText = ({ name, time }) => `Seen by ${name}, ${time}`,
  onSeenChange,
  description,
  actions = [],
  linkComponent: Link = "a",
  className,
  children,
  ...props
}: HeroProductProps) {
  const Heading = `h${headingLevel}` as const;
  const NoteHeading = `h${headingLevel + 1}` as "h2" | "h3" | "h4";
  const id = useId();
  const all: (HeroProductNote & { id?: string; title: ReactNode })[] = [
    { ...note, title },
    ...notes,
  ];
  /** The id of the open note. The headline has none. */
  const [picked, setPicked] = useState(all[defaultOpen]?.id);
  /** What was ticked here, by id. The rest is as the notes say. */
  const [ticked, setTicked] = useState(new Map<string | undefined, boolean>());
  const open = Math.max(
    all.findIndex((item) => item.id === picked),
    0,
  );
  const current = all[open];
  const getSeen = (item: (typeof all)[number]) =>
    ticked.get(item.id) ?? !!item.seen;
  const isSeen = getSeen(current);
  const hasList = showList && notes.length > 0;
  const headline =
    "text-4xl leading-[1.05] font-bold tracking-[-0.03em] text-balance wrap-anywhere md:text-5xl md:leading-[1.05] xl:text-6xl xl:leading-[1.05]";

  /** The times share one column, from the night into the morning. */
  const line =
    "grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-3 md:gap-x-4 xl:grid-cols-[6rem_minmax(0,1fr)]";
  const clock =
    "text-2xl leading-tight font-semibold tracking-[-0.02em] tabular-nums xl:text-3xl xl:leading-tight";
  const columns =
    "md:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]";

  function changeSeen(next: boolean) {
    setTicked((last) => new Map(last).set(current.id, next));
    onSeenChange?.(open, next, current.id);
  }

  return (
    <section
      {...props}
      className={cn(
        "bg-background px-4 pt-6 pb-12 text-foreground md:px-8 md:pb-16 xl:px-20 xl:pb-20",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
          <div
            className={cn(
              // The night, dark in both modes. The class is for projects that
              // set the mode with one.
              "dark grid bg-card text-foreground [color-scheme:dark] lg:min-h-120",
              hasList && columns,
            )}
          >
            {hasList && (
              <ul
                aria-label={listLabel}
                className="hidden p-2 md:block xl:p-6 xl:pr-2"
              >
                {all.map((item, index) => (
                  <li key={item.id ?? "headline"}>
                    <button
                      type="button"
                      aria-current={index === open ? "true" : undefined}
                      aria-controls={`${id}-note`}
                      onClick={() => {
                        setPicked(item.id);
                        onOpenChange?.(index, item.id);
                      }}
                      className={cn(
                        "grid w-full cursor-pointer grid-cols-[3.25rem_minmax(0,1fr)] rounded-lg p-3 text-left text-base leading-snug transition-colors duration-(--duration) ease-(--ease) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:duration-150 xl:p-4",
                        index === open
                          ? "bg-secondary text-secondary-foreground"
                          : "hover:bg-muted",
                      )}
                    >
                      <span className="text-muted-foreground tabular-nums">
                        {item.time}
                      </span>
                      <span className="min-w-0 text-pretty wrap-anywhere">
                        {item.title}
                        {getSeen(item) && (
                          <span className="mt-0.5 block text-sm text-muted-foreground">
                            {seenLabel}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <article
              id={`${id}-note`}
              aria-labelledby={`${id}-title`}
              className="min-w-0 p-4 pt-6 pb-8 md:p-6 md:pb-10 xl:p-10"
            >
              {/* The page keeps its headline while another note is open. */}
              <Heading
                id={open === 0 ? `${id}-title` : undefined}
                className={open === 0 ? headline : "sr-only"}
              >
                {title}
              </Heading>
              {open > 0 && (
                <NoteHeading id={`${id}-title`} className={headline}>
                  {current.title}
                </NoteHeading>
              )}
              <div className="mt-8 grid gap-6 xl:mt-10 xl:gap-8">
                {[current, ...(current.replies ?? [])].map((entry, index) => (
                  <div key={index} className={line}>
                    <p className={clock}>{entry.time}</p>
                    <div className="min-w-0 pt-0.5 xl:pt-1">
                      <p className="text-base text-muted-foreground">
                        {entry.author}
                      </p>
                      <div className="mt-1 max-w-lg text-lg text-pretty wrap-anywhere xl:text-xl">
                        {entry.body}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </div>

          {/* The morning, light in both modes. */}
          <div
            className={cn(
              "light grid min-h-18 bg-popover text-popover-foreground [color-scheme:light] grid-cols-[auto_minmax(0,1fr)] items-center gap-x-6 xl:min-h-22",
              hasList && cn("md:gap-x-0", columns),
            )}
          >
            <Checkbox
              label={seenLabel}
              checked={isSeen}
              onChange={(event) => changeSeen(event.target.checked)}
              // The label is as tall as a finger.
              className="pl-4 md:pl-5 xl:pl-10 [&_label]:-my-3 [&_label]:py-3"
            />
            <p role="status" className="min-w-0 py-3 pr-4 md:px-6 xl:px-10">
              {isSeen && (
                <>
                  <span className="sr-only">{seenText(seenBy)}</span>
                  <span
                    key={current.id}
                    aria-hidden
                    className={cn(
                      line,
                      "items-baseline transition-[opacity,translate] duration-(--duration) ease-(--ease) motion-reduce:transition-opacity motion-reduce:duration-150 max-md:justify-end starting:translate-y-1 starting:opacity-0",
                    )}
                  >
                    <span className={clock}>{seenBy.time}</span>
                    <span className="min-w-0 text-lg wrap-anywhere xl:text-xl">
                      {seenBy.name}
                    </span>
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        {(description || actions.length > 0) && (
          <div className="mt-6 flex flex-col gap-6 md:mt-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
            {description && (
              <p className="max-w-2xl text-lg text-balance wrap-anywhere xl:text-xl">
                {description}
              </p>
            )}
            {actions.length > 0 && (
              // Two that don't fit side by side stack at full width.
              <div className="flex shrink-0 flex-wrap gap-3">
                {actions.map(({ label, href }, index) => (
                  <Link
                    key={href}
                    href={href}
                    className={getButtonClass({
                      variant: index === 0 ? "primary" : "secondary",
                      size: "lg",
                      className: "grow px-4 sm:grow-0 sm:px-6",
                    })}
                  >
                    {label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
