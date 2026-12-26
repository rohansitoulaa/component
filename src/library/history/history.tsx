"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/library/button/button";
import { TextArea } from "@/library/text-area/text-area";

export type HistoryEntry = {
  id: string;
  /** When it happened, as it is shown, such as "23:40". */
  time: string;
  /** The same for machines, such as "2027-06-13T23:40". */
  dateTime?: string;
  /** The day it belongs to, such as "Sunday 13 June". A new one is named above its first entry. */
  day?: string;
  /** Who wrote it. */
  who?: string;
  text: ReactNode;
  /** The app wrote it, not a person. It is one quiet line. */
  isSystem?: boolean;
};

type Added = {
  key: number;
  /** The same when it is sent again. */
  id: string;
  text: string;
  state: "sending" | "failed" | "sent";
  /** What the server made of it. */
  entry?: HistoryEntry;
};

export interface HistoryProps extends Omit<
  ComponentProps<"section">,
  "children"
> {
  /** The heading over it. */
  label: string;
  /** The heading's level on the page. The days are one below it. */
  headingLevel?: 2 | 3 | 4;
  /** What happened, the oldest first. */
  entries: readonly HistoryEntry[];
  /** Called with what was typed. The entry stands there at once. Give back the saved entry, or put it into `entries` before the promise is done. If it fails, the words stay, and sending them again gives the same `id`, so that nothing is written twice. */
  onAdd?: (
    text: string,
    id: string,
  ) => Promise<HistoryEntry | void> | HistoryEntry | void;
  /** Where the form is posted without scripts. */
  action?: string;
  /** The name of the field in that form. */
  name?: string;
  /** On the button. */
  addLabel?: string;
  /** What the field is for. It stands above it. */
  fieldLabel?: string;
  placeholder?: string;
  /** Takes the place of the field when nobody may write, and says why. */
  closedText?: ReactNode;
  /** How many of the oldest stay in sight when there are many. */
  showFirst?: number;
  /** How many of the newest stay in sight. */
  showLast?: number;
  /** On the button between them. */
  getMoreText?: (count: number) => string;
  /** Takes the place of the entries when there are none. */
  emptyText?: ReactNode;
  sendingText?: string;
  failedText?: ReactNode;
  retryLabel?: string;
}

/** `crypto.randomUUID` is only there on secure pages. */
const makeId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

const subscribeToNothing = () => () => {};

export function History({
  label,
  headingLevel = 2,
  entries,
  onAdd,
  action,
  name = "text",
  addLabel = "Add",
  fieldLabel = "Tell the others",
  placeholder,
  closedText,
  showFirst = 2,
  showLast = 10,
  getMoreText = (count) => `Show ${count} more`,
  emptyText = "Nothing yet.",
  sendingText = "Sending",
  failedText = "That didn’t get through.",
  retryLabel = "Send it again",
  className,
  ...props
}: HistoryProps) {
  const Heading = `h${headingLevel}` as const;
  const Day = `h${headingLevel + 1}` as "h3" | "h4" | "h5";
  const list = useRef<HTMLOListElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const lastKey = useRef(0);
  const [typed, setTyped] = useState("");
  /** False in the server's HTML, and until the scripts have taken over. */
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const [added, setAdded] = useState<readonly Added[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  /** Where the newest ones began. A new entry doesn't push another one away. */
  const [foldEnd, setFoldEnd] = useState<number>();
  if (foldEnd === undefined && entries.length > 0) {
    setFoldEnd(entries.length - showLast);
  }

  // What was typed before the scripts came is in the field, but not here.
  useLayoutEffect(() => {
    if (field.current?.value) setTyped(field.current.value);
  }, []);

  const known = new Set(entries.map(({ id }) => id));
  const own = added.filter(({ entry }) => !entry || !known.has(entry.id));
  const hidden = isOpen
    ? 0
    : Math.max(0, Math.min(foldEnd ?? 0, entries.length) - showFirst);

  // The button goes, so the focus goes to the first one it brought.
  useEffect(() => {
    if (!isOpen) return;
    list.current
      ?.querySelector<HTMLElement>("[data-first]")
      ?.focus({ preventScroll: true });
  }, [isOpen]);

  function change(key: number, next: Partial<Added> | null) {
    setAdded((all) =>
      next === null
        ? all.filter((each) => each.key !== key)
        : all.map((each) => (each.key === key ? { ...each, ...next } : each)),
    );
  }

  async function send({ key, id, text }: Pick<Added, "key" | "id" | "text">) {
    try {
      const entry = await onAdd?.(text, id);
      change(key, entry ? { state: "sent", entry } : null);
    } catch {
      change(key, { state: "failed" });
    }
  }

  function add() {
    const text = typed.trim();
    if (text === "") {
      field.current?.focus();
      return;
    }
    lastKey.current += 1;
    const key = lastKey.current;
    const next = { key, id: makeId(), text };
    setAdded((all) => [...all, { ...next, state: "sending" }]);
    setTyped("");
    send(next);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || !(event.ctrlKey || event.metaKey)) return;
    if (!onAdd || event.nativeEvent.isComposing) return;
    event.preventDefault();
    add();
  }

  return (
    <section
      {...props}
      aria-label={label}
      className={cn(
        "bg-background px-4 py-6 text-foreground md:px-8",
        className,
      )}
    >
      <div className="max-w-[42.5rem]">
        <Heading className="text-lg font-semibold text-balance wrap-anywhere">
          {label}
        </Heading>
        {entries.length + own.length === 0 ? (
          <p className="mt-3 text-pretty text-muted-foreground">{emptyText}</p>
        ) : (
          <ol ref={list} className="mt-3 flex flex-col gap-3">
            {entries.map((entry, index) => {
              const isHidden = index >= showFirst && index < showFirst + hidden;
              // The one before it that is in sight.
              const before =
                hidden > 0 && index === showFirst + hidden
                  ? entries[showFirst - 1]
                  : entries[index - 1];
              return (
                <Entry
                  key={entry.id}
                  entry={entry}
                  day={entry.day !== before?.day && entry.day}
                  dayTag={Day}
                  isHidden={isHidden}
                  isFirst={index === showFirst}
                >
                  {hidden > 0 && index === showFirst + hidden && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setIsOpen(true)}
                      className="mt-1 mb-4 ml-[4.25rem] h-9 noscript:hidden pointer-coarse:h-11"
                    >
                      {getMoreText(hidden)}
                    </Button>
                  )}
                </Entry>
              );
            })}
            {own.map(({ key, id, text, state, entry }, index) => {
              const before = own[index - 1]?.entry ?? entries.at(-1);
              if (entry) {
                return (
                  <Entry
                    key={`added-${key}`}
                    entry={entry}
                    day={entry.day !== before?.day && entry.day}
                    dayTag={Day}
                  />
                );
              }
              return (
                <Entry
                  key={`added-${key}`}
                  entry={{
                    id: String(key),
                    time: "",
                    text: <span className="whitespace-pre-line">{text}</span>,
                  }}
                  dayTag={Day}
                  status={
                    <span
                      role="status"
                      className="flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1"
                    >
                      {state === "failed" ? (
                        <span className="text-destructive">{failedText}</span>
                      ) : (
                        <span className="text-muted-foreground">
                          {sendingText}
                        </span>
                      )}
                      {state === "failed" && (
                        <button
                          type="button"
                          onClick={(event) => {
                            // This button goes, so the focus stays on the entry.
                            event.currentTarget.closest("li")?.focus();
                            change(key, { state: "sending" });
                            send({ key, id, text });
                          }}
                          className="relative cursor-pointer touch-manipulation rounded-sm font-medium whitespace-nowrap text-foreground underline decoration-border underline-offset-4 transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:duration-150 pointer-coarse:after:absolute pointer-coarse:after:-inset-x-2 pointer-coarse:after:-inset-y-2.5"
                        >
                          {retryLabel}
                        </button>
                      )}
                    </span>
                  }
                />
              );
            })}
          </ol>
        )}
        {closedText ? (
          <p className="mt-6 text-pretty wrap-anywhere text-muted-foreground">
            {closedText}
          </p>
        ) : (
          (onAdd || action) && (
            <form
              method="post"
              action={action}
              onSubmit={(event) => {
                if (!onAdd) return;
                event.preventDefault();
                add();
              }}
              className={cn(
                "mt-6 flex flex-col items-start gap-3",
                // It has nowhere to go without them.
                !action && "noscript:hidden",
              )}
            >
              <TextArea
                ref={field}
                label={fieldLabel}
                name={name}
                placeholder={placeholder}
                minRows={2}
                value={typed}
                onChange={(event) => setTyped(event.target.value)}
                onKeyDown={onKeyDown}
                required
                requiredMark={false}
              />
              <Button
                type="submit"
                // Before that it would post to this page, and the words be lost.
                disabled={!ready && !action}
                className="pointer-coarse:h-11"
              >
                {addLabel}
              </Button>
            </form>
          )
        )}
      </div>
    </section>
  );
}

function Entry({
  entry: { time, dateTime, who, text, isSystem },
  day,
  dayTag: Day,
  isHidden = false,
  isFirst = false,
  status,
  children,
}: {
  entry: HistoryEntry;
  /** Named when it is another one than before. */
  day?: string | false;
  dayTag: "h3" | "h4" | "h5";
  /** Folded away, but there without scripts. */
  isHidden?: boolean;
  /** The first one after those that always show. */
  isFirst?: boolean;
  /** Stands where the name does. */
  status?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <li
      tabIndex={-1}
      data-first={isFirst || undefined}
      className={cn(
        "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
        isHidden && "hidden noscript:block",
      )}
    >
      {children}
      {day && (
        <Day className="mb-2 text-sm font-semibold [li:not(:first-child)>&]:mt-3">
          {day}
        </Day>
      )}
      <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-3">
        <time
          dateTime={dateTime}
          className="text-sm leading-6 whitespace-nowrap text-muted-foreground tabular-nums"
        >
          {time}
        </time>
        {isSystem ? (
          <p className="text-sm/6 text-pretty wrap-anywhere text-muted-foreground">
            {text}
          </p>
        ) : (
          <div className="min-w-0">
            <div className="text-pretty wrap-anywhere">{text}</div>
            <div className="text-sm/6 wrap-anywhere text-muted-foreground">
              {status ?? who}
            </div>
          </div>
        )}
      </div>
    </li>
  );
}
