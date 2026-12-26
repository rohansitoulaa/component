"use client";

import {
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/library/button/button";

/** Who wrote it. There is no default, so that nobody passes a machine off as a colleague. */
export type MessageWriter =
  | { kind: "person"; name: string }
  /** A machine that finds its own words. Its name comes after the word "Assistant". */
  | { kind: "assistant"; name?: string }
  /** A fixed text, such as a reminder. */
  | { kind: "automatic"; name?: string };

/** What is known about a message on its way out, and never more than that. */
export type MessageState =
  /** Still in this browser, because it is offline. */
  | "waiting"
  /** Handed to the server, which hasn't answered. */
  | "sending"
  /** The service that carries it has taken it. */
  | "sent"
  /** That service has said that it arrived. */
  | "delivered"
  /** It went out, and word came back that it didn't arrive. */
  | "returned"
  /** It certainly didn't go out. */
  | "failed"
  /** No answer came. The customer may have it or not. */
  | "unknown";

export type MessageFile = {
  name: string;
  /** Without it the file is gone, and the thread says so. */
  href?: string;
  /** As it is shown, such as "2.1 MB". */
  size?: string;
};

type Base = {
  /** Keep it when the message is sent again and when the server has it. */
  id: string;
  /** As it is shown, such as "19:46". */
  time: string;
  /** The same for machines, such as "2027-10-04T19:46". */
  dateTime?: string;
  /** The day it belongs to, such as "Monday 4 October". It is named above its first entry. */
  day?: string;
};

export type ThreadEntry =
  | (Base & {
      kind: "message";
      from: "customer";
      text: string;
      files?: readonly MessageFile[];
    })
  | (Base & {
      kind: "message";
      from: "business";
      writer: MessageWriter;
      /** The person who sent what the assistant had written. */
      sentBy?: string;
      /** That person changed it first. */
      wasChanged?: boolean;
      text: string;
      files?: readonly MessageFile[];
      /** Without it nothing is said about how it went. */
      state?: MessageState;
      /** Why it failed or came back, as a sentence. */
      reason?: string;
    })
  /** For the team. It goes to nobody. */
  | (Base & {
      kind: "note";
      writer: MessageWriter;
      text: string;
      files?: readonly MessageFile[];
      /** Only until your server has it. Without it, it has. */
      state?: "waiting" | "sending" | "failed" | "unknown";
      reason?: string;
    })
  /** A call, a booking or something else that happened. */
  | (Base & { kind: "event"; text: ReactNode; action?: ReactNode });

const defaultLabels = {
  /** What screen readers call the part that scrolls. */
  conversation: (name: string) => `Conversation with ${name}`,
  assistant: "Assistant",
  automatic: "Automatic",
  /** Stands there when the data doesn't say who wrote it. */
  unknownWriter: "Writer not known",
  writtenByAssistant: (name: string, wasChanged: boolean) =>
    `Written by the assistant, ${wasChanged ? "changed and sent" : "sent"} by ${name}`,
  noteReaders: "Only your team sees this.",
  waiting: "Not sent yet. It goes when you’re back online.",
  sending: "Sending.",
  sent: "Sent.",
  delivered: "Delivered.",
  returned: "Sent, but it didn’t arrive.",
  failed: "Not sent.",
  unknown: "We don’t know if this went out.",
  noteWaiting: "Not added yet. It goes when you’re back online.",
  noteSending: "Adding.",
  noteFailed: "Not added.",
  noteUnknown: "We don’t know if this was added.",
  noteRetry: "Add it again",
  noteCancel: "Don’t add it",
  cancel: "Don’t send it",
  retry: "Send it again",
  check: "Check",
  cancelling: "Stopping it.",
  checking: "Asking.",
  cancelFailed: "It couldn’t be stopped.",
  checkFailed: "Still no answer.",
  showAll: "Show all of it",
  showLess: "Show less",
  /** After the name of a file without an address. */
  fileGone: "isn’t there any more",
  newBelow: (count: number) => `${count} new below`,
  older: "Older messages",
  loadingOlder: "Loading older messages",
  olderFailed: "The older ones didn’t come through.",
  retryOlder: "Try again",
  loading: "Loading messages",
};
export type ThreadLabels = typeof defaultLabels;

export interface MessageThreadProps extends Omit<
  ComponentProps<"section">,
  "title"
> {
  /** Their name, or their number if there is none. */
  customerName: string;
  /** The heading. Without it, the customer's name. */
  title?: ReactNode;
  /** The heading's level on the page. The days are one below it. */
  headingLevel?: 2 | 3 | 4;
  /** The oldest first. An entry keeps its object until something in it changes, so that long threads stay quick. */
  entries: readonly ThreadEntry[];
  /** Sends a failed message again, with the same `id`. Put the new state into `entries` before the promise is done. Let it fail only if no answer came: then the thread says that nobody knows. */
  onRetry?: (id: string) => Promise<unknown>;
  /** Asks the server what became of a message. It must not send it. */
  onCheck?: (id: string) => Promise<unknown>;
  /** Takes back a message that waits in this browser. */
  onCancel?: (id: string) => Promise<unknown>;
  /** Puts older ones in front of `entries`. Called near the top and by the button there. */
  onOlder?: () => Promise<unknown>;
  hasOlder?: boolean;
  loading?: boolean;
  /** Takes the place of the entries when they didn't load. */
  error?: ReactNode;
  emptyText?: ReactNode;
  /** Takes the place of the box, and says why nobody can write. */
  closedText?: ReactNode;
  /** What you write in, such as Message Box. It stays below the thread. */
  children?: ReactNode;
  labels?: Partial<ThreadLabels>;
}

type Action = "retry" | "check" | "cancel";
type Doing = {
  /** "done" keeps in mind that somebody waits to hear how it went. */
  what: Action | "lost" | "cancelFailed" | "checkFailed" | "done";
  /** What the entry said then. Once it says something else, that counts. */
  before: string;
};

const actionOf: { [state in MessageState]?: Action } = {
  waiting: "cancel",
  failed: "retry",
  unknown: "check",
};
const wentWrong = new Set<MessageState | undefined>([
  "returned",
  "failed",
  "unknown",
]);

/** What comes from here, and may go wrong on its way. */
const isOurs = (entry: ThreadEntry) =>
  entry.kind === "note" ||
  (entry.kind === "message" && entry.from === "business");
const getState = (entry: ThreadEntry): MessageState | undefined =>
  isOurs(entry) && "state" in entry ? entry.state : undefined;
const getReason = (entry: ThreadEntry) =>
  isOurs(entry) && "reason" in entry ? entry.reason : undefined;

/** A note isn't sent, so it has words of its own. */
function nameIt(
  words: ThreadLabels,
  entry: ThreadEntry,
  what: MessageState | Action,
) {
  if (entry.kind === "note") {
    const own = `note${what[0].toUpperCase()}${what.slice(1)}`;
    if (own in words) return words[own as "noteFailed"];
  }
  return words[what];
}

/** Hidden characters that turn the direction can make an .exe look like a .jpg. */
const withoutTurns = (text: string) =>
  text.replace(/[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, "");
const sum = (entry: ThreadEntry) =>
  `${getState(entry)} ${getReason(entry) ?? ""}`;

/** The first that ends below `top`. They are in order, so a few looks are enough. */
function findInSight(all: ArrayLike<Element>, top: number) {
  let from = 0;
  let to = all.length - 1;
  while (from < to) {
    const middle = (from + to) >> 1;
    if (all[middle].getBoundingClientRect().bottom > top) to = middle;
    else from = middle + 1;
  }
  return all[from] as Element | undefined;
}

/** So many of the newest are always drawn, because it opens there. */
const drawn = 50;
/** How far from the end still counts as the end. */
const nearEnd = 40;
/** From here on up the older ones are on their way. */
const nearTop = 600;

export function MessageThread({
  customerName,
  title = customerName,
  headingLevel = 2,
  entries,
  onRetry,
  onCheck,
  onCancel,
  onOlder,
  hasOlder = false,
  loading = false,
  error,
  emptyText = "Nobody has written yet.",
  closedText,
  children,
  labels,
  className,
  ...props
}: MessageThreadProps) {
  const words = { ...defaultLabels, ...labels };
  const Heading = `h${headingLevel}` as const;
  const Day = `h${headingLevel + 1}` as "h3" | "h4" | "h5";
  const headingId = useId();

  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  /** The first row in sight, and where it was. */
  const held = useRef<{ row: Element; top: number }>(null);
  const pressed = useRef<HTMLElement>(null);
  const busy = useRef(new Set<string>());
  const isLoadingOlder = useRef(false);

  const [atEnd, setAtEnd] = useState(true);
  const [below, setBelow] = useState<readonly string[]>([]);
  const [doing, setDoing] = useState<Readonly<Record<string, Doing>>>({});
  const [older, setOlder] = useState<"loading" | "failed">();
  /** What is read out. */
  const [said, setSaid] = useState<{ key: number; texts: string[] }>({
    key: 0,
    texts: [],
  });
  const say = (texts: string[]) =>
    setSaid(({ key }) => ({ key: key + 1, texts }));

  const [seen, setSeen] = useState(() => ({
    entries,
    loading,
    states: new Map(entries.map((entry) => [entry.id, getState(entry)])),
    /** Those that came at the end the last time, not the older ones. */
    arrived: [] as readonly string[],
    goToEnd: false,
    /** Another conversation has another number. */
    round: 0,
  }));

  if (entries !== seen.entries || loading !== seen.loading) {
    const { states } = seen;
    const lastKnown = entries.findLastIndex(({ id }) => states.has(id));
    const isOther = states.size > 0 && entries.length > 0 && lastKnown === -1;
    const arrived =
      seen.loading || loading || isOther ? [] : entries.slice(lastKnown + 1);
    // What this browser has just sent is what you're looking for.
    const isOwn = arrived.some((entry) =>
      ["sending", "waiting"].includes(getState(entry) ?? ""),
    );
    const ids = new Set(entries.map(({ id }) => id));
    setSeen({
      entries,
      loading,
      states: new Map(entries.map((entry) => [entry.id, getState(entry)])),
      arrived: arrived.map(({ id }) => id),
      goToEnd: isOwn || isOther,
      round: seen.round + (isOther ? 1 : 0),
    });
    if (isOther) {
      setDoing({});
      setOlder(undefined);
    }
    if (isOwn || isOther || atEnd) {
      if (below.length > 0) setBelow([]);
    } else if (arrived.length > 0 || below.some((id) => !ids.has(id))) {
      setBelow([
        ...below.filter((id) => ids.has(id)),
        ...arrived.map(({ id }) => id),
      ]);
    }
    const news = [
      ...arrived.flatMap((entry) =>
        entry.kind === "message" && entry.from === "customer"
          ? `${customerName}: ${[entry.text.slice(0, 300), ...(entry.files ?? []).map(({ name }) => withoutTurns(name))].filter(Boolean).join(", ")}`
          : [],
      ),
      ...entries.flatMap((entry) => {
        const state = getState(entry);
        const isChange = states.has(entry.id)
          ? states.get(entry.id) !== state
          : arrived.includes(entry);
        return state && isChange && (wentWrong.has(state) || doing[entry.id])
          ? `${nameIt(words, entry, state)} ${getReason(entry) ?? ""}`
          : [];
      }),
    ];
    if (news.length > 0) say(news);
  }

  // Once read, it would only be there twice.
  useEffect(() => {
    if (said.texts.length === 0) return;
    const timer = setTimeout(
      () => setSaid(({ key }) => ({ key, texts: [] })),
      8000,
    );
    return () => clearTimeout(timer);
  }, [said]);

  /** Notes the first row in sight. First its day, because asking a row for its place gives a whole skipped day its layout. */
  const hold = useCallback(() => {
    const box = scroller.current;
    if (!box || !content.current) return;
    const { top } = box.getBoundingClientRect();
    const list = findInSight(content.current.querySelectorAll("ol"), top);
    const row = list && findInSight(list.children, top);
    if (!row) return;
    held.current = { row, top: row.getBoundingClientRect().top - top };
  }, []);

  /** Puts that row back where it was, if something below it has grown. */
  const keepInPlace = useCallback(() => {
    const box = scroller.current;
    const { row, top } = held.current ?? {};
    if (!box || !row?.isConnected || top === undefined) return;
    // At the end it stays at the end by itself.
    if (box.scrollTop > -nearEnd) return;
    const now =
      row.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (Math.abs(now - top) >= 1) box.scrollTop += now - top;
  }, []);

  useLayoutEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const { arrived, goToEnd } = seen;
    const isWatching = box.scrollTop > -nearEnd;
    if (goToEnd) box.scrollTop = 0;
    else keepInPlace();
    // The button was in a message that has gone.
    if (pressed.current && !pressed.current.isConnected) {
      pressed.current = null;
      if (document.activeElement === document.body) {
        box.focus({ preventScroll: true });
      }
    }
    // What you send yourself stands there at once.
    if (goToEnd || !isWatching || arrived.length === 0) return;
    const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rows = [
      ...(content.current?.querySelectorAll<HTMLElement>("[data-id]") ?? []),
    ];
    for (const row of rows.slice(-arrived.length)) {
      row.firstElementChild?.animate(
        [
          { opacity: 0, transform: isCalm ? "none" : "translateY(8px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 160, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
      );
    }
  }, [seen, keepInPlace]);

  useLayoutEffect(() => {
    if (!scroller.current || !content.current) return;
    const observer = new ResizeObserver(() => {
      keepInPlace();
      hold();
    });
    observer.observe(scroller.current);
    observer.observe(content.current);
    return () => observer.disconnect();
  }, [hold, keepInPlace]);

  /** What the callbacks need to know when an answer comes. */
  const latest = useRef({ entries, round: seen.round });
  useLayoutEffect(() => {
    latest.current = { entries, round: seen.round };
  });

  async function loadOlder() {
    if (!onOlder || isLoadingOlder.current) return;
    const { round } = latest.current;
    isLoadingOlder.current = true;
    setOlder("loading");
    let result: "failed" | undefined;
    try {
      await onOlder();
    } catch {
      result = "failed";
    }
    isLoadingOlder.current = false;
    if (latest.current.round === round) setOlder(result);
  }

  function onScroll() {
    const box = scroller.current;
    if (!box) return;
    hold();
    const isAtEnd = box.scrollTop > -nearEnd;
    setAtEnd(isAtEnd);
    if (isAtEnd && below.length > 0) setBelow([]);
    const above = box.scrollHeight - box.clientHeight + box.scrollTop;
    // After a failure only the button tries again.
    if (hasOlder && above < nearTop && !older) loadOlder();
  }

  function showNew() {
    const box = scroller.current;
    const rows = [
      ...(content.current?.querySelectorAll<HTMLElement>("[data-id]") ?? []),
    ];
    const row = rows.find(({ dataset }) => dataset.id === below[0]);
    if (!box) return;
    if (row) {
      box.scrollTop +=
        row.getBoundingClientRect().top - box.getBoundingClientRect().top - 16;
    } else box.scrollTop = 0;
    // The button goes, so the focus goes where it led.
    (row ?? box).focus({ preventScroll: true });
    setBelow([]);
  }

  async function act(what: Action, id: string) {
    const call = { retry: onRetry, check: onCheck, cancel: onCancel }[what];
    const entry = latest.current.entries.find((each) => each.id === id);
    if (!call || !entry || busy.current.has(id)) return;
    const { round } = latest.current;
    busy.current.add(id);
    const before = sum(entry);
    setDoing((all) => ({ ...all, [id]: { what, before } }));
    let failure: Doing | undefined;
    try {
      await call(id);
    } catch {
      const now = latest.current.entries.find((each) => each.id === id);
      // Whatever the app has found out in the meantime is better than a guess.
      if (now && (sum(now) === before || getState(now) === "sending")) {
        failure = {
          what:
            what === "retry"
              ? "lost"
              : what === "check"
                ? "checkFailed"
                : "cancelFailed",
          before: sum(now),
        };
      }
    }
    busy.current.delete(id);
    if (latest.current.round !== round) return;
    setDoing((all) => ({
      ...all,
      [id]: failure ?? { what: "done", before },
    }));
    if (failure) {
      const { checkFailed, cancelFailed } = words;
      say([
        failure.what === "lost"
          ? nameIt(words, entry, "unknown")
          : failure.what === "checkFailed"
            ? checkFailed
            : cancelFailed,
      ]);
    }
  }
  // The rows are kept as they are, so what they call may not change.
  const actNow = useRef(act);
  useLayoutEffect(() => {
    actNow.current = act;
  });
  const onAct = useCallback(
    (event: MouseEvent<HTMLElement>, what: Action, id: string) => {
      const row = event.currentTarget.closest("li");
      pressed.current = row;
      row?.focus({ preventScroll: true });
      actNow.current(what, id);
    },
    [],
  );

  function getWho(entry: ThreadEntry) {
    if (entry.kind === "event") return "";
    if (entry.kind === "message" && entry.from === "customer") {
      return customerName;
    }
    const { writer } = entry;
    if (writer?.kind === "person") return writer.name;
    if (writer?.kind !== "assistant" && writer?.kind !== "automatic") {
      return words.unknownWriter;
    }
    if (entry.kind === "message" && entry.sentBy) {
      return words.writtenByAssistant(entry.sentBy, entry.wasChanged ?? false);
    }
    return [words[writer.kind], writer.name].filter(Boolean).join(" ");
  }

  function getStatus(entry: ThreadEntry, isLast: boolean): Status | undefined {
    const now = doing[entry.id];
    const what = now?.before === sum(entry) ? now.what : undefined;
    if (what === "retry") return { text: nameIt(words, entry, "sending") };
    if (what === "check") return { text: words.checking };
    if (what === "cancel") return { text: words.cancelling };
    const state = what === "lost" ? "unknown" : getState(entry);
    if (!state || !words[state]) return undefined;
    if ((state === "sent" || state === "delivered") && !isLast) {
      return undefined;
    }
    const isBad = wentWrong.has(state);
    const action = actionOf[state];
    const canAct = { retry: onRetry, check: onCheck, cancel: onCancel };
    return {
      text: nameIt(words, entry, state),
      more:
        what === "checkFailed" || what === "cancelFailed"
          ? words[what]
          : isBad && what !== "lost"
            ? getReason(entry)
            : undefined,
      isBad,
      action: action && canAct[action] ? action : undefined,
    };
  }

  const lastOwn = entries.findLast(
    (entry) => entry.kind === "message" && entry.from === "business",
  );

  /** One list for each day, in the order they come. */
  const days: {
    key: string;
    name?: string;
    entries: ThreadEntry[];
    after: number;
  }[] = [];
  const count = new Map<string, number>();
  for (const entry of entries) {
    const last = days.at(-1);
    if (last && last.name === entry.day) {
      last.entries.push(entry);
      continue;
    }
    const name = entry.day ?? "";
    count.set(name, (count.get(name) ?? 0) + 1);
    days.push({
      key: `${name}-${count.get(name)}`,
      name: entry.day,
      entries: [entry],
      after: 0,
    });
  }
  let after = 0;
  for (const day of days.toReversed()) {
    day.after = after;
    after += day.entries.length;
  }

  return (
    <section
      {...props}
      aria-labelledby={headingId}
      className={cn(
        "@container flex h-full max-h-svh w-full min-w-0 flex-col bg-background text-base text-foreground",
        className,
      )}
    >
      <div className="shrink-0 border-b border-border px-4 py-4 @2xl:px-8">
        <Heading
          id={headingId}
          className="mx-auto max-w-[42.5rem] text-xl font-semibold text-balance wrap-anywhere"
        >
          <bdi>{title}</bdi>
        </Heading>
      </div>
      <div className="relative flex min-h-0 flex-auto flex-col">
        {/* Turned round, it starts at the end without a script, and what comes
            in above doesn't move what is being read, in any browser. */}
        <div
          ref={scroller}
          role="region"
          aria-label={words.conversation(customerName)}
          aria-busy={loading || undefined}
          tabIndex={0}
          onScroll={onScroll}
          className="flex min-h-0 flex-auto flex-col-reverse overflow-x-hidden overflow-y-auto overscroll-contain px-4 [overflow-anchor:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring @2xl:px-8"
        >
          <div
            ref={content}
            className="mx-auto mb-auto w-full max-w-[42.5rem] shrink-0 py-2"
          >
            {hasOlder && !loading && !error && entries.length > 0 && (
              <div className="flex min-h-14 flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-sm noscript:hidden">
                {older === "failed" && (
                  <span role="status">{words.olderFailed}</span>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  loading={older === "loading"}
                  loadingLabel={words.loadingOlder}
                  onClick={loadOlder}
                  className="h-9 pointer-coarse:h-11"
                >
                  {older === "failed" ? words.retryOlder : words.older}
                </Button>
              </div>
            )}
            {error ? (
              <div className="py-3 text-pretty">{error}</div>
            ) : loading && entries.length === 0 ? (
              <LoadingRows label={words.loading} />
            ) : entries.length === 0 ? (
              <p className="py-3 text-pretty text-muted-foreground">
                {emptyText}
              </p>
            ) : (
              days.map((day) => (
                <div key={day.key} className="not-first:pt-4">
                  {day.name && (
                    <Day className="py-2 text-sm font-semibold wrap-anywhere">
                      {day.name}
                    </Day>
                  )}
                  {/* A day out of sight is only its size, guessed until it has
                      been seen once. The room at the sides is for focus rings. */}
                  <ol
                    style={{
                      containIntrinsicBlockSize: `auto ${day.entries.length * 6}rem`,
                    }}
                    className={cn(
                      "-mx-2",
                      day.after > drawn && "[content-visibility:auto]",
                    )}
                  >
                    {day.entries.map((entry) => {
                      const status = getStatus(entry, entry === lastOwn);
                      return (
                        <Row
                          key={entry.id}
                          entry={entry}
                          who={getWho(entry)}
                          statusText={status?.text}
                          statusMore={status?.more}
                          isBad={status?.isBad}
                          action={status?.action}
                          actionLabel={
                            status?.action &&
                            nameIt(words, entry, status.action)
                          }
                          showAll={words.showAll}
                          showLess={words.showLess}
                          fileGone={words.fileGone}
                          noteReaders={words.noteReaders}
                          onAct={onAct}
                        />
                      );
                    })}
                  </ol>
                </div>
              ))
            )}
          </div>
        </div>
        {below.length > 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
            <Button
              variant="secondary"
              onClick={showNew}
              className="pointer-events-auto border border-input shadow-md pointer-coarse:h-11"
            >
              {words.newBelow(below.length)}
            </Button>
          </div>
        )}
      </div>
      {(closedText || children) && (
        <div className="shrink-0 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] @2xl:px-8">
          <div className="mx-auto max-w-[42.5rem]">
            {closedText ? (
              <p className="text-pretty wrap-anywhere text-muted-foreground">
                {closedText}
              </p>
            ) : (
              children
            )}
          </div>
        </div>
      )}
      {/* Only what is new, once. A live region round the thread would read the
          older ones as well. */}
      <div aria-live="polite" className="sr-only">
        {said.texts.map((text, index) => (
          <p key={`${said.key}-${index}`}>{text}</p>
        ))}
      </div>
    </section>
  );
}

type Status = {
  text: string;
  /** The reason, or what came of asking. */
  more?: string;
  isBad?: boolean;
  action?: Action;
};

const quietLink =
  "relative cursor-pointer touch-manipulation rounded-sm font-semibold underline decoration-1 underline-offset-4 select-none [-webkit-tap-highlight-color:transparent] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-x-2 pointer-coarse:after:-inset-y-3";

/** Stays as it is while its own entry does, however long the thread gets. */
const Row = memo(function Row({
  entry,
  who,
  statusText,
  statusMore,
  isBad,
  action,
  actionLabel,
  showAll,
  showLess,
  fileGone,
  noteReaders,
  onAct,
}: {
  entry: ThreadEntry;
  who: string;
  statusText?: string;
  statusMore?: string;
  isBad?: boolean;
  action?: Action;
  actionLabel?: string;
  showAll: string;
  showLess: string;
  fileGone: string;
  noteReaders: string;
  onAct: (event: MouseEvent<HTMLElement>, what: Action, id: string) => void;
}) {
  const time = (
    <time dateTime={entry.dateTime} className="tabular-nums">
      {entry.time}
    </time>
  );
  const isRight = entry.kind === "message" && entry.from === "business";
  const isPerson = isRight && entry.writer?.kind === "person";

  const status = statusText && (
    <>
      <span className={cn(isBad && "text-destructive")}>
        {statusText} {statusMore}
      </span>{" "}
      {action && (
        <button
          type="button"
          onClick={(event) => onAct(event, action, entry.id)}
          className={cn(
            quietLink,
            "whitespace-nowrap text-foreground focus-visible:outline-ring noscript:hidden",
          )}
        >
          {actionLabel}
        </button>
      )}
    </>
  );

  return (
    <li
      data-id={entry.id}
      tabIndex={-1}
      className="rounded-lg px-2 py-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {entry.kind === "event" ? (
        <div className="text-sm/6 text-pretty wrap-anywhere text-muted-foreground">
          {time} {entry.text} {entry.action}
        </div>
      ) : entry.kind === "note" ? (
        <div className="flex flex-col gap-0.5 rounded-xl border border-dashed border-input bg-muted px-3 py-2">
          <p className="order-2 text-sm/6 wrap-anywhere text-muted-foreground">
            <bdi>{who}</bdi>, {time}. {status || noteReaders}
          </p>
          <Words entry={entry} {...{ showAll, showLess, fileGone }} />
        </div>
      ) : (
        // Who wrote it comes first for screen readers and when it is copied.
        <div
          className={cn(
            "flex flex-wrap gap-x-2 gap-y-0.5 text-sm/6",
            isRight && "justify-end text-end",
          )}
        >
          <p className="order-2 max-w-full wrap-anywhere text-muted-foreground">
            <span className={cn(!isRight && "sr-only")}>
              <bdi>{who}</bdi>,{" "}
            </span>
            {time}
          </p>
          <div
            className={cn(
              "order-1 flex basis-full text-start",
              isRight && "justify-end",
            )}
          >
            <div
              className={cn(
                "max-w-[85%] min-w-0 rounded-xl border px-3 py-2 @xl:max-w-[70%]",
                !isRight &&
                  "border-transparent bg-secondary text-secondary-foreground",
                isRight && !isPerson && "border-input bg-background",
                isPerson &&
                  "border-transparent bg-primary text-primary-foreground",
              )}
            >
              <Words entry={entry} {...{ showAll, showLess, fileGone }} />
            </div>
          </div>
          {status && (
            <p className="order-3 max-w-[85%] text-pretty wrap-anywhere text-muted-foreground">
              {status}
            </p>
          )}
        </div>
      )}
    </li>
  );
});

/** Only whole addresses of pages become links, and no full stop after one. */
const address = /(https?:\/\/[^\s<>"]*[^\s<>"'.,;:!?)\]])/;

function Words({
  entry: { text, files = [] },
  showAll,
  showLess,
  fileGone,
}: {
  entry: Extract<ThreadEntry, { kind: "message" | "note" }>;
  showAll: string;
  showLess: string;
  fileGone: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  // More than twelve lines at any width it can have.
  const isLong = text.length > 900 || text.split("\n").length > 14;
  return (
    <div className="flex min-w-0 flex-col items-start gap-1 text-base">
      {text && (
        <p
          dir="auto"
          // A link further down would have the focus where nobody sees it.
          onFocus={() => isLong && setIsOpen(true)}
          className={cn(
            "w-full whitespace-pre-line wrap-anywhere",
            isLong && !isOpen && "line-clamp-12 noscript:line-clamp-none",
          )}
        >
          {text.split(address).map((each, index) => {
            if (index % 2 === 0) return each;
            const part = withoutTurns(each);
            return (
              <a
                key={index}
                href={part}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="rounded-sm underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {/* What stands before it can't turn it round either. */}
                <bdi>{part}</bdi>
              </a>
            );
          })}
        </p>
      )}
      {isLong && (
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          className={cn(quietLink, "text-sm/6 noscript:hidden")}
        >
          {isOpen ? showLess : showAll}
        </button>
      )}
      {files.length > 0 && (
        <ul className="flex max-w-full flex-col gap-1 text-sm/6">
          {files.map(({ name, href, size }, index) => (
            <li key={index} className="wrap-anywhere">
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative rounded-sm underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2"
                >
                  <bdi>{withoutTurns(name)}</bdi>
                  {size && `, ${size}`}
                </a>
              ) : (
                <>
                  <bdi>{withoutTurns(name)}</bdi> {fileGone}
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Both sides, so that it looks like what comes. */
function LoadingRows({ label }: { label: string }) {
  return (
    <div role="status" className="py-2">
      <span className="sr-only">{label}</span>
      {["w-3/5", "ms-auto w-2/3", "w-2/5", "ms-auto w-1/2"].map((width) => (
        <div key={width} aria-hidden className="py-2">
          <div
            className={cn(
              "h-16 max-w-full rounded-xl bg-muted motion-safe:animate-pulse",
              width,
            )}
          />
          <div className="h-6" />
        </div>
      ))}
    </div>
  );
}
