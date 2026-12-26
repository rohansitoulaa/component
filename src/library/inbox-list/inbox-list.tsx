"use client";

import {
  useRef,
  useState,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/library/button/button";
import { Skeleton } from "@/library/skeleton/skeleton";

export type InboxItem = {
  id: string;
  title: string;
  text?: ReactNode;
  /** When it came in, as it is shown, such as "23:40". Or what else stands in front, such as a number. */
  time: string;
  /** The same for machines, such as "2027-06-13T23:40". */
  dateTime?: string;
  /** A quiet line under the text: who wrote it, who it is for, when it was read. */
  detail?: ReactNode;
  /** Where the title leads. */
  href?: string;
  /** Leave it out of every item, and `onRead` too, when nobody keeps who read what. */
  isRead?: boolean;
  /** The one that can't wait. It goes first and is set larger. Only one is. */
  isLead?: boolean;
  /** More buttons beside the first one, such as "Ring them". */
  actions?: ReactNode;
};

export interface InboxListProps extends Omit<
  ComponentProps<"section">,
  "children"
> {
  /** The heading over the list. */
  label: string;
  /** The heading's level on the page. The titles in the list are one below it. */
  headingLevel?: 2 | 3 | 4;
  /** Keeps the heading for screen readers only, where the page has said it already. */
  hideLabel?: boolean;
  /** The rows, in the order they are shown. */
  items: readonly InboxItem[];
  /** Paper is for a page to work through. A dot is for a long list. */
  look?: "paper" | "dot";
  /** Called when somebody has dealt with one. The row changes at once. If the promise fails, it changes back. */
  onRead?: (id: string) => unknown;
  /** On the button of a row that isn't read. */
  readLabel?: string;
  /** Takes the button's place afterwards. */
  doneLabel?: string;
  /** What screen readers hear before a title that isn't read. */
  unreadLabel?: string;
  /** Stands in the row when it couldn't be saved. */
  errorText?: ReactNode;
  /** Stands under the list once every row is read. Its line is kept free until then. */
  allReadText?: ReactNode;
  /** Takes the place of the rows when there are none. */
  emptyText?: ReactNode;
  /** Loading shows grey rows until there are some. */
  state?: "ready" | "loading";
  /** The link element, such as Next's `Link`. */
  linkComponent?: ElementType;
}

export function InboxList({
  label,
  headingLevel = 2,
  hideLabel = false,
  items,
  look = "paper",
  onRead,
  readLabel = "Got it",
  doneLabel = "Read",
  unreadLabel = "Not read",
  errorText = "Not saved. Try again.",
  allReadText,
  emptyText = "Nothing came in.",
  state = "ready",
  linkComponent = "a",
  className,
  ...props
}: InboxListProps) {
  /** The rows somebody pressed the button of, and how that went. Once the
      parent has it as read, only the parent counts. */
  const [pressed, setPressed] = useState<
    Record<string, "read" | "failed" | "known">
  >({});
  const known = items.find(
    ({ id, isRead }) => isRead && pressed[id] && pressed[id] !== "known",
  );
  if (known) setPressed({ ...pressed, [known.id]: "known" });
  const Heading = `h${headingLevel}` as const;
  const lead = items.find((item) => item.isLead);
  const rows = lead ? [lead, ...items.filter((item) => item !== lead)] : items;
  const isRead = ({ id, isRead = false }: InboxItem) =>
    isRead || pressed[id] === "read";
  /** Without them no row is new, and none says "Not read". */
  const hasMarks =
    onRead !== undefined || items.some((item) => item.isRead !== undefined);
  const isLoading = state === "loading" && items.length === 0;

  async function read(id: string) {
    setPressed((all) => ({ ...all, [id]: "read" }));
    try {
      await onRead?.(id);
    } catch {
      setPressed((all) => ({ ...all, [id]: "failed" }));
    }
  }

  return (
    <section
      {...props}
      aria-label={label}
      aria-busy={state === "loading" || undefined}
      className={cn(
        "@container bg-background px-4 py-6 text-foreground md:px-8",
        className,
      )}
    >
      <Heading
        className={cn(
          "mb-3 text-lg font-semibold text-balance wrap-anywhere",
          hideLabel && "sr-only",
        )}
      >
        {label}
      </Heading>
      {isLoading ? (
        <Waiting look={look} />
      ) : items.length === 0 ? (
        <p className="text-pretty text-muted-foreground">{emptyText}</p>
      ) : (
        <ul
          className={cn(
            // Not wider than its words, so the button stays near them.
            "max-w-[52rem]",
            // The sheets reach out a little, so that their words line up with
            // the heading.
            look === "paper"
              ? "-mx-3 flex flex-col gap-0.5"
              : "divide-y divide-border border-y border-border",
          )}
        >
          {rows.map((item) => (
            <Row
              key={item.id}
              item={item}
              look={look}
              level={(headingLevel + 1) as 3 | 4 | 5}
              isLead={item === lead}
              isRead={isRead(item)}
              hasMarks={hasMarks}
              wasPressed={pressed[item.id] !== undefined}
              onRead={onRead && (() => read(item.id))}
              error={pressed[item.id] === "failed" && errorText}
              words={{ readLabel, doneLabel, unreadLabel }}
              linkComponent={linkComponent}
            />
          ))}
        </ul>
      )}
      {allReadText && items.length > 0 && (
        <p
          role="status"
          className="mt-4 min-h-6 text-pretty text-muted-foreground"
        >
          {rows.every(isRead) && allReadText}
        </p>
      )}
    </section>
  );
}

function Row({
  item: { title, text, time, dateTime, detail, href, actions },
  look,
  level,
  isLead,
  isRead: isMarkedRead,
  hasMarks,
  wasPressed,
  onRead,
  error,
  words,
  linkComponent: Link,
}: {
  item: InboxItem;
  look: "paper" | "dot";
  level: 3 | 4 | 5;
  isLead: boolean;
  isRead: boolean;
  hasMarks: boolean;
  /** Read just now, so the row keeps the size it had. */
  wasPressed: boolean;
  onRead?: () => void;
  error: ReactNode;
  words: { readLabel: string; doneLabel: string; unreadLabel: string };
  linkComponent: ElementType;
}) {
  const row = useRef<HTMLLIElement>(null);
  const isRead = isMarkedRead || !hasMarks;
  const hasDot = look === "dot" && hasMarks;
  const Time = dateTime === undefined ? "span" : "time";
  const Title = `h${level}` as const;
  const hasButton = onRead && (!isRead || wasPressed);
  /** What stood there before the button was pressed. */
  const [firstDetail] = useState(detail);

  return (
    <li
      ref={row}
      tabIndex={-1}
      data-unread={!isRead || undefined}
      className={cn(
        "grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-3 py-3.5 focus-visible:outline-2 focus-visible:outline-ring",
        look === "paper"
          ? "rounded-lg px-3 transition-colors duration-(--duration) ease-(--ease) data-unread:bg-mark motion-reduce:duration-150 forced-colors:border forced-colors:border-transparent forced-colors:data-unread:border-current"
          : hasDot && "grid-cols-[0.5rem_3.5rem_minmax(0,1fr)]",
        !isLead &&
          (hasDot
            ? "@xl:grid-cols-[0.5rem_3.5rem_minmax(0,1fr)_auto]"
            : "@xl:grid-cols-[3.5rem_minmax(0,1fr)_auto]"),
      )}
    >
      {hasDot && (
        <span
          aria-hidden
          className={cn(
            "mt-2 size-2 rounded-full bg-primary transition-opacity duration-(--duration) ease-(--ease) motion-reduce:duration-150 forced-colors:bg-[CanvasText]",
            isLead && "mt-3",
            isRead && "opacity-0",
          )}
        />
      )}
      <Time
        {...(dateTime !== undefined && { dateTime })}
        className={cn(
          "text-sm leading-6 whitespace-nowrap text-muted-foreground tabular-nums",
          isLead && "leading-8",
        )}
      >
        {time}
      </Time>
      <div className="max-w-[42.5rem] min-w-0">
        <Title
          className={cn(
            "text-pretty wrap-anywhere",
            isLead ? "text-[1.375rem]/8 tracking-[-0.01em]" : "text-base",
            !hasMarks
              ? "font-medium"
              : isRead
                ? "font-normal"
                : "font-semibold",
          )}
        >
          {!isRead && <span className="sr-only">{words.unreadLabel}. </span>}
          <span className="grid">
            <span className="relative col-start-1 row-start-1">
              {href === undefined ? (
                title
              ) : (
                <Link
                  href={href}
                  className="rounded-sm underline decoration-transparent underline-offset-4 transition-colors duration-(--duration) ease-(--ease) hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:duration-150 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2.5"
                >
                  {title}
                </Link>
              )}
            </span>
            {/* Lighter letters are narrower. The bold ones keep the lines they
                had, so nothing below moves. */}
            {wasPressed && isRead && (
              <span
                aria-hidden
                className="invisible col-start-1 row-start-1 font-semibold select-none"
              >
                {title}
              </span>
            )}
          </span>
        </Title>
        {text && (
          <div
            className={cn(
              "mt-0.5 text-pretty wrap-anywhere transition-colors duration-(--duration) ease-(--ease) motion-reduce:duration-150",
              isRead && hasMarks && "text-muted-foreground",
            )}
          >
            {text}
          </div>
        )}
        <div
          // Only what changes after the button is read out.
          role={wasPressed ? "status" : undefined}
          className={cn(
            "grid text-sm/6 text-pretty wrap-anywhere *:col-start-1 *:row-start-1",
            // Room for the time it was read, or for what went wrong.
            hasButton && "min-h-6",
          )}
        >
          {error ? (
            <span className="text-destructive">{error}</span>
          ) : (
            <span className="text-muted-foreground">{detail}</span>
          )}
          {/* A shorter line doesn't pull up what is below. */}
          {wasPressed && (
            <span aria-hidden className="invisible select-none">
              {firstDetail}
            </span>
          )}
        </div>
      </div>
      {(hasButton || actions) && (
        <div
          className={cn(
            "mt-2.5 flex flex-wrap items-center gap-2",
            hasDot ? "col-start-3" : "col-start-2",
            isLead
              ? hasDot
                ? "@max-xl:col-span-3 @max-xl:col-start-1"
                : "@max-xl:col-span-2 @max-xl:col-start-1"
              : [
                  "@xl:mt-0 @xl:self-start",
                  hasDot ? "@xl:col-start-4" : "@xl:col-start-3",
                ],
          )}
        >
          {hasButton && (
            <span className="grid place-items-center">
              <Button
                size="sm"
                variant={isLead ? "primary" : "outline"}
                aria-label={`${words.readLabel}, ${title}`}
                onClick={() => {
                  // The button goes, so the focus stays on the row.
                  flushSync(onRead);
                  row.current?.focus({ preventScroll: true });
                }}
                className={cn(
                  "col-start-1 row-start-1 h-9 noscript:hidden pointer-coarse:h-11",
                  isRead && "invisible",
                )}
              >
                {words.readLabel}
              </Button>
              {isRead && (
                <span className="col-start-1 row-start-1 text-sm text-muted-foreground">
                  {words.doneLabel}
                </span>
              )}
            </span>
          )}
          {actions}
        </div>
      )}
    </li>
  );
}

/** Rows of the same size as real ones. */
function Waiting({ look }: { look: "paper" | "dot" }) {
  return (
    <div className={look === "paper" ? "flex flex-col gap-0.5" : undefined}>
      {["w-3/5", "w-2/5", "w-1/2", "w-1/3"].map((width, index) => (
        <div
          key={width}
          className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-3 py-3.5"
        >
          <Skeleton
            lines={1}
            className="w-10 text-sm leading-6"
            label={index === 0 ? "Loading" : undefined}
          />
          <div className="max-w-[42.5rem]">
            <Skeleton lines={1} className={width} />
            <Skeleton lines={2} className="mt-0.5" />
          </div>
        </div>
      ))}
    </div>
  );
}
