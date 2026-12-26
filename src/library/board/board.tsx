"use client";

import {
  Fragment,
  memo,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/library/button/button";
import { Drawer } from "@/library/drawer/drawer";
import {
  MovingMenu,
  sayPlace,
  useMoving,
  type MoveAnswer,
  type MoveState,
  type MovingChoice,
  type MovingPlace,
} from "@/library/sortable-list/sortable-list";

export type BoardCard = {
  id: string;
  /** The id of its column. */
  column: string;
  name: string;
  /** The page of this card. Its name is the link. */
  href?: string;
  /** One line. */
  detail?: ReactNode;
  /** As it is written, such as "£140". Leave it out when nobody knows it. */
  amount?: string;
  /** Who moved it while you weren't looking, such as "Wilf moved this just now." */
  movedBy?: ReactNode;
  /** Why it can't be moved. */
  locked?: string;
};

export type BoardColumn = {
  id: string;
  name: string;
  /** What its cards come to, such as "£380". */
  total?: ReactNode;
  /** How many there are, when `cards` doesn't have all of them. */
  count?: number;
  /** What happens to a card that comes here from another column, such as "Imogen gets a text". It is said before it happens. */
  effect?: string | ((card: BoardCard) => string | undefined);
  /** Whether a card may come here. A text says why not. */
  accepts?: (card: BoardCard) => boolean | string;
  emptyText?: ReactNode;
  /** Adds a button that calls `onMore`. */
  hasMore?: boolean;
};

const words = {
  /** Before the name, on the button of a card. */
  move: "Move",
  toTop: "To the top",
  up: "Up",
  down: "Down",
  toEnd: "To the end",
  columns: "Columns",
  empty: "Nothing here.",
  notTaken: "It can’t go there.",
  saving: "Saving",
  saved: "Saved",
  stays: (name: string, column: string, why: string) =>
    `${name} stays in ${column}. ${why}`,
  failed: (name: string, column: string) =>
    `That didn’t save. ${name} is in ${column} again.`,
  retry: "Try again",
  unknown: "We don’t know if this was saved.",
  /** Follows it when there is no `onCheck`. */
  reload: "Load the page again before you move it.",
  check: "Check",
  checking: "Asking.",
  checkFailed: "Still no answer.",
  show: "Show",
  more: "Show more",
  loading: "Getting the board",
  count: (count: number) => `${count} ${count === 1 ? "card" : "cards"}`,
  place: sayPlace,
  held: (name: string, column: string, place: string) =>
    `${name}, held. ${column}, ${place}.`,
  over: (column: string, place: string, note: string) =>
    `${column}, ${place}. ${note}`,
  landed: (name: string, from: string, to: string, place: string) =>
    from === to
      ? `${name}, now ${place} in ${to}.`
      : `${name}, from ${from} to ${to}, ${place}.`,
  away: (name: string, column: string) =>
    `Let go here, and ${name} stays in ${column}.`,
  back: (name: string, column: string, place: string) =>
    `${name} is back in ${column}, ${place}.`,
  changed: (name: string, column: string) => `${name} is in ${column} now.`,
  gone: "It isn’t on the board any more.",
  /** Before the names of cards whose column isn't in `columns`. */
  elsewhere: (count: number) =>
    count === 1
      ? "One card is in a column that isn’t here:"
      : `${count} cards are in a column that isn’t here:`,
};

export interface BoardProps extends Omit<
  ComponentProps<"section">,
  "title" | "children"
> {
  title: ReactNode;
  /** The heading's level on the page. The columns are one below it. */
  headingLevel?: 2 | 3 | 4;
  columns: readonly BoardColumn[];
  /** In their order within each column. A card keeps its object until something in it changes, so that long columns stay quick. */
  cards: readonly BoardCard[];
  /** Saves a move. It may return a promise: `{ refused: "why" }` puts the card back, and a promise that fails means that no answer came. Put the new state into `cards` before it is done. `from` is the column it was moved from: if it is somewhere else by now, or already in `to`, nothing may be sent to anybody. */
  onMove: (
    id: string,
    to: string,
    index: number,
    from: string,
  ) => MoveAnswer | Promise<MoveAnswer>;
  /** Asks the server where a card is when no answer came. Put it into `cards` before the promise is done. */
  onCheck?: (id: string) => Promise<unknown>;
  /** Called with the ids whose moves have no answer yet, for a question before somebody leaves the page. */
  onWaitingChange?: (ids: string[]) => void;
  /** `fixed` when the app sorts the cards, so that only the column can be chosen. */
  order?: "free" | "fixed";
  /** The column that is shown where there is room for one. */
  column?: string;
  onColumnChange?: (column: string) => void;
  /** Takes the place of the name, the line and the amount. */
  renderCard?: (card: BoardCard) => ReactNode;
  /** Adds the next ones to `cards`. */
  onMore?: (column: string) => Promise<unknown>;
  loading?: boolean;
  /** The words of the board itself, for another language. */
  labels?: Partial<typeof words>;
}

const getNote = ({ effect }: BoardColumn, card: BoardCard) =>
  typeof effect === "function" ? effect(card) : effect;

type Open = { id: string; button: HTMLElement; isDrawer: boolean };

export function Board({
  title,
  headingLevel = 2,
  columns,
  cards,
  onMove,
  onCheck,
  onWaitingChange,
  order = "free",
  column: givenColumn,
  onColumnChange,
  renderCard,
  onMore,
  loading = false,
  labels,
  className,
  ...props
}: BoardProps) {
  const text = useMemo(() => ({ ...words, ...labels }), [labels]);
  const Heading = `h${headingLevel}` as const;
  const Column = `h${headingLevel + 1}` as "h3" | "h4" | "h5";
  const id = useId();
  const [ownColumn, setOwnColumn] = useState<string>();
  /** What is being moved by menu, or by drawer where there is little room. */
  const [open, setOpen] = useState<Open>();
  /** The drawer keeps its words while it leaves. */
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [busy, setBusy] = useState<readonly string[]>([]);
  const finalFocus = useRef<HTMLElement>(null);

  const byId = useMemo(
    () => new Map(cards.map((card) => [card.id, card])),
    [cards],
  );
  const server = useMemo(() => {
    const ids = new Map(columns.map((each) => [each.id, [] as string[]]));
    // The last of two with one id, so that it is there once.
    for (const card of byId.values()) ids.get(card.column)?.push(card.id);
    return columns.map((each) => ({ id: each.id, items: ids.get(each.id)! }));
  }, [columns, byId]);
  /** Not silently: the server may know a column that this app doesn't. */
  const elsewhere = [...byId.values()].filter(
    ({ column }) => !columns.some((each) => each.id === column),
  );
  const getColumn = (id: string) => columns.find((each) => each.id === id);
  const getName = (id: string) => getColumn(id)?.name ?? "";
  /** `true`, or why not. */
  const canLand = (card: BoardCard | undefined, list: string) => {
    const answer = card ? (getColumn(list)?.accepts?.(card) ?? true) : true;
    return answer === false ? text.notTaken : answer;
  };

  const wanted = givenColumn ?? ownColumn;
  const chosen =
    columns.find((each) => each.id === wanted)?.id ?? columns[0]?.id;
  const choose = (next: string) => {
    if (next === chosen) return;
    setOwnColumn(next);
    onColumnChange?.(next);
  };
  /** The chosen name stays in sight, also when a card has taken you there. Only its row scrolls, never the page. */
  const names = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = names.current;
    const name = row?.querySelector("[aria-pressed=true]");
    if (!row || !name) return;
    const box = row.getBoundingClientRect();
    const own = name.getBoundingClientRect();
    const before = own.left - box.left - 16;
    const after = own.right - box.right + 16;
    if (before < 0) row.scrollLeft += before;
    else if (after > 0) row.scrollLeft += after;
  }, [chosen]);
  const isFixed = order === "fixed";
  const lost = `${text.unknown}${onCheck ? "" : ` ${text.reload}`}`;
  const sayRefused = (name: string, column: string, why = "") =>
    why ? text.stays(name, column, why) : text.failed(name, column);
  const { rootRef, lists, held, states, move, retry, check } = useMoving({
    lists: server,
    lift: "item",
    isSorted: isFixed,
    saves: "one",
    onMove: ({ id, from, to }) => onMove(id, to.list, to.index, from.list),
    onCheck,
    onWaitingChange,
    canMove: (id) => byId.get(id)?.locked === undefined,
    canLand: (id, list) => canLand(byId.get(id), list),
    // A phone that followed the card there follows it back.
    onReturn: (_, list, wanted) => {
      if (wanted === chosen) choose(list);
    },
    say({ what, id, from, to, count, refused }) {
      const card = byId.get(id);
      if (what === "gone" || !card) return text.gone;
      const { name } = card;
      const column = getName(to.list);
      const place = isFixed ? text.count(count) : text.place(to.index, count);
      switch (what) {
        case "held":
        case "back":
          return text[what](name, column, place);
        case "over": {
          const note = getNote(getColumn(to.list)!, card);
          return refused === undefined
            ? text.over(
                column,
                place,
                to.list === from.list || !note ? "" : `${note}.`,
              )
            : `${column}. ${refused}`;
        }
        case "away":
          return text.away(name, column);
        case "landed":
          return text.landed(name, getName(from.list), column, place);
        case "changed":
          return text.changed(name, column);
        case "refused":
          return sayRefused(name, column, refused);
        case "unknown":
          return `${name}. ${lost}`;
        case "checkFailed":
          return `${name}. ${text.checkFailed}`;
      }
    },
    heldClassName: "border-input shadow-base",
  });

  function moveTo(cardId: string, { list, index }: MovingPlace) {
    const isTaken =
      lists.find((each) => each.id === list)?.items.includes(cardId) ||
      canLand(byId.get(cardId), list) === true;
    if (isTaken) choose(list);
    move(cardId, { list, index });
    finalFocus.current =
      rootRef.current?.querySelector<HTMLElement>(
        `[data-moving-handle="${CSS.escape(cardId)}"]`,
      ) ?? null;
  }
  const [onOpen] = useState(() => (id: string, button: HTMLElement) => {
    // The same width as the classes below.
    const isDrawer =
      (button.closest<HTMLElement>("[data-board]")?.offsetWidth ?? 0) < 768;
    setOpen({ id, button, isDrawer });
    setDrawerOpen(isDrawer);
  });

  /** Where the card that is being moved can go. */
  const getChoices = (): MovingChoice[][] => {
    const card = open && byId.get(open.id);
    const list = card && lists.find(({ items }) => items.includes(card.id));
    if (!card || !list) return [];
    const at = list.items.indexOf(card.id);
    const isFirst = at === 0;
    const isLast = at === list.items.length - 1;
    const go = (label: string, index: number, disabled: boolean) => ({
      label,
      disabled,
      to: { list: list.id, index },
    });
    return [
      columns.map((each) => {
        const isCurrent = each.id === list.id;
        const allowed = isCurrent || canLand(card, each.id);
        return {
          label: each.name,
          note:
            allowed === true
              ? isCurrent
                ? undefined
                : getNote(each, card)
              : allowed || undefined,
          isCurrent,
          disabled: allowed !== true,
          to: { list: each.id, index: 0 },
        };
      }),
      ...(isFixed || list.items.length < 2
        ? []
        : [
            [
              go(text.toTop, 0, isFirst),
              go(text.up, at - 1, isFirst),
              go(text.down, at + 1, isLast),
              go(text.toEnd, list.items.length, isLast),
            ],
          ]),
    ];
  };
  const choices = getChoices();
  const openName = `${text.move} ${byId.get(open?.id ?? "")?.name ?? ""}`;

  /** What a card says about being saved. */
  const getMessage = (card: BoardCard, column: string) => {
    const saving = states.get(card.id);
    if (!saving) return;
    const { state, reason } = saving;
    if (state === "refused")
      return sayRefused(card.name, getName(column), reason);
    return state === "unknown" ? lost : text[state];
  };
  const hasNotes = columns.some(({ effect, accepts }) => effect || accepts);
  const heldCard = held ? byId.get(held.id) : undefined;
  /** On a phone, what went wrong in a column that isn't in sight. */
  const troubles = lists.flatMap((list) =>
    list.id === chosen
      ? []
      : list.items.flatMap((each) => {
          const state = states.get(each)?.state;
          const card = byId.get(each);
          const isWrong =
            state === "refused" ||
            state === "unknown" ||
            state === "checkFailed";
          return card && isWrong
            ? [{ card, column: list.id, message: getMessage(card, list.id) }]
            : [];
        }),
  );

  async function getMore(column: string) {
    if (!onMore || busy.includes(column)) return;
    setBusy((all) => [...all, column]);
    try {
      await onMore(column);
    } finally {
      setBusy((all) => all.filter((each) => each !== column));
    }
  }

  return (
    <section
      {...props}
      aria-labelledby={`${id}-title`}
      aria-busy={loading || undefined}
      className={cn(
        "@container min-w-0 bg-background text-foreground",
        className,
      )}
    >
      <div
        ref={rootRef}
        data-board=""
        className="flex h-full flex-col py-6 data-moving:cursor-grabbing"
      >
        <span role="status" data-moving-status="" className="sr-only" />
        <Heading
          id={`${id}-title`}
          className="px-4 text-xl leading-7 font-semibold text-balance wrap-anywhere md:px-8"
        >
          {title}
        </Heading>
        {loading && <span className="sr-only">{text.loading}</span>}
        <div
          ref={names}
          role="group"
          aria-label={text.columns}
          className="relative mt-3 flex shrink-0 gap-1 overflow-x-auto overscroll-x-contain px-4 py-1 [scrollbar-width:none] md:px-8 @3xl:hidden noscript:hidden"
        >
          {columns.map((each) => {
            const count = getCount(each);
            return (
              <button
                key={each.id}
                type="button"
                aria-pressed={each.id === chosen}
                onClick={() => choose(each.id)}
                className={cn(
                  "min-h-11 shrink-0 cursor-pointer touch-manipulation rounded-lg px-3 text-sm/6 font-medium whitespace-nowrap transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:duration-150",
                  each.id === chosen
                    ? "bg-primary text-primary-foreground forced-colors:outline-2"
                    : "hover:bg-accent hover:text-accent-foreground",
                )}
              >
                {each.name}
                {!loading && (
                  <>
                    <span aria-hidden className="ps-1.5 tabular-nums">
                      {count}
                    </span>
                    <span className="sr-only">, {text.count(count)}</span>
                  </>
                )}
              </button>
            );
          })}
        </div>
        {!loading && elsewhere.length > 0 && (
          <p className="px-4 pt-2 text-sm/6 wrap-anywhere md:px-8">
            {text.elsewhere(elsewhere.length)}
            {elsewhere.map(({ id, name, href }, index) => (
              <Fragment key={id}>
                {index === 0 ? " " : ", "}
                {href ? (
                  <a
                    href={href}
                    className="rounded-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {name}
                  </a>
                ) : (
                  <span className="font-medium">{name}</span>
                )}
              </Fragment>
            ))}
          </p>
        )}
        {troubles.length > 0 && (
          <ul className="px-4 pt-2 md:px-8 @3xl:hidden">
            {troubles.map(({ card, column, message }) => (
              <li
                key={card.id}
                className="flex items-center gap-3 py-1 text-sm/5"
              >
                <span className="min-w-0 flex-1 wrap-anywhere">
                  {states.get(card.id)?.state !== "refused" && `${card.name}. `}
                  {message}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0 pointer-coarse:h-11"
                  onClick={() => choose(column)}
                >
                  {text.show}
                  <span className="sr-only">, {card.name}</span>
                </Button>
              </li>
            ))}
          </ul>
        )}
        <div
          data-moving-area=""
          className="relative mt-2 grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] px-4 md:px-8 @3xl:mt-3 @3xl:auto-cols-[minmax(15rem,1fr)] @3xl:grid-flow-col @3xl:gap-4 @3xl:overflow-x-auto @3xl:overscroll-x-contain noscript:@max-3xl:block"
        >
          {columns.map((each) => {
            const { items } = lists.find((list) => list.id === each.id)!;
            const isOver = !held?.isAway && held?.to.list === each.id;
            const isGuest = isOver && held.from.list !== each.id;
            const note =
              isGuest && heldCard
                ? (held.refused ?? getNote(each, heldCard))
                : undefined;
            return (
              <div
                key={each.id}
                className={cn(
                  "flex min-h-0 min-w-0 flex-col",
                  each.id !== chosen && "@max-3xl:hidden noscript:flex!",
                  "noscript:@max-3xl:mt-6",
                )}
              >
                <div className="flex items-baseline gap-2 px-1 text-sm/6">
                  <Column
                    id={`${id}-${each.id}`}
                    className="min-w-0 font-semibold wrap-anywhere @max-3xl:sr-only noscript:not-sr-only"
                  >
                    {each.name}
                    {!loading && (
                      <span className="sr-only">
                        , {text.count(getCount(each))}
                      </span>
                    )}
                  </Column>
                  {!loading && (
                    <span
                      aria-hidden
                      className="text-muted-foreground tabular-nums @max-3xl:hidden"
                    >
                      {getCount(each)}
                    </span>
                  )}
                  <span className="ms-auto shrink-0 tabular-nums">
                    {!loading && each.total}
                  </span>
                </div>
                {hasNotes && (
                  // Its line is always there, so nothing moves under the card.
                  <p
                    aria-hidden
                    className="min-h-5 px-1 text-sm/5 text-pretty @max-3xl:hidden noscript:hidden"
                  >
                    {note}
                  </p>
                )}
                <div
                  className={cn(
                    "relative -mx-1 min-h-0 flex-1 overflow-y-auto overscroll-y-contain rounded-xl p-1 transition-colors duration-(--duration) ease-(--ease) motion-reduce:duration-150",
                    isGuest && held.refused === undefined && "bg-muted",
                  )}
                >
                  {loading && items.length === 0 ? (
                    <div aria-hidden className="flex flex-col gap-2">
                      {[0, 1].map((index) => (
                        <span
                          key={index}
                          className="h-24 rounded-xl bg-secondary motion-safe:animate-pulse forced-colors:border"
                        />
                      ))}
                    </div>
                  ) : (
                    <>
                      {items.length === 0 && !isOver && (
                        <p className="absolute inset-x-2 top-2 text-sm/6 text-pretty text-muted-foreground">
                          {each.emptyText ?? text.empty}
                        </p>
                      )}
                      <ol
                        aria-labelledby={`${id}-${each.id}`}
                        data-moving-list={each.id}
                        className="flex min-h-24 flex-col gap-2"
                      >
                        {items.map((cardId) => {
                          const card = byId.get(cardId);
                          return (
                            card && (
                              <Card
                                key={cardId}
                                card={card}
                                state={states.get(cardId)?.state}
                                hasReason={Boolean(states.get(cardId)?.reason)}
                                message={getMessage(card, each.id)}
                                canCheck={Boolean(onCheck)}
                                isOpen={
                                  open?.id === cardId &&
                                  (!open.isDrawer || isDrawerOpen)
                                }
                                text={text}
                                render={renderCard}
                                onOpen={onOpen}
                                onRetry={retry}
                                onCheck={check}
                              />
                            )
                          );
                        })}
                      </ol>
                      {onMore && each.hasMore && (
                        <Button
                          variant="ghost"
                          size="sm"
                          loading={busy.includes(each.id)}
                          onClick={() => getMore(each.id)}
                          className="mt-2 w-full pointer-coarse:h-11 noscript:hidden"
                        >
                          {text.more}
                          <span className="sr-only">, {each.name}</span>
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <MovingMenu
        anchor={open && !open.isDrawer ? open.button : null}
        label={openName}
        groups={open?.isDrawer ? [] : choices}
        onClose={() => setOpen(undefined)}
        onSelect={(to) => open && moveTo(open.id, to)}
      />
      <Drawer
        side="bottom"
        title={openName}
        open={isDrawerOpen}
        onOpenChange={setDrawerOpen}
        finalFocus={finalFocus}
      >
        {open?.isDrawer && (
          <Choices
            groups={choices}
            onSelect={(to) => {
              moveTo(open.id, to);
              setDrawerOpen(false);
            }}
            onClose={() => setDrawerOpen(false)}
          />
        )}
      </Drawer>
    </section>
  );

  /** With the moves that aren't saved yet. */
  function getCount(column: BoardColumn) {
    const get = (all: readonly { id: string; items: readonly string[] }[]) =>
      all.find((each) => each.id === column.id)?.items.length ?? 0;
    return (column.count ?? get(server)) + get(lists) - get(server);
  }
}

/** The same as the menu, for a thumb. */
function Choices({
  groups,
  onSelect,
  onClose,
}: {
  groups: readonly (readonly MovingChoice[])[];
  onSelect: (to: MovingPlace) => void;
  onClose: () => void;
}) {
  return groups.map((group, index) => (
    <ul
      key={index}
      className="border-border not-first:mt-2 not-first:border-t not-first:pt-2"
    >
      {group.map(({ label, note, isCurrent, disabled, to }) => (
        <li key={label}>
          <button
            type="button"
            // The first to have the focus, so that Enter twice moves nothing.
            data-autofocus={isCurrent || undefined}
            aria-current={isCurrent || undefined}
            aria-disabled={disabled || undefined}
            onKeyDown={(event) => {
              // The key that opened it may still be down.
              if (event.repeat && event.key === "Enter") event.preventDefault();
            }}
            onClick={(event) => {
              // The second tap of two was meant for what was there before.
              if (disabled || event.detail > 1) return;
              if (isCurrent) onClose();
              else onSelect(to);
            }}
            className="flex min-h-12 w-full cursor-pointer touch-manipulation items-center gap-3 rounded-lg px-2 py-2 text-start text-base/6 select-none [-webkit-tap-highlight-color:transparent] hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-accent active:text-accent-foreground aria-disabled:cursor-default aria-disabled:bg-transparent"
          >
            <span className="min-w-0 flex-1 wrap-anywhere">
              <span className={cn(disabled && "text-muted-foreground")}>
                {label}
              </span>
              {note && (
                <span className="block text-sm/5 text-muted-foreground">
                  {note}
                </span>
              )}
            </span>
            {isCurrent && (
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5 shrink-0"
              >
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            )}
          </button>
        </li>
      ))}
    </ul>
  ));
}

/** Only drawn again when something in it changes. */
const Card = memo(function Card({
  card,
  state,
  hasReason,
  message,
  canCheck,
  isOpen,
  text,
  render,
  onOpen,
  onRetry,
  onCheck,
}: {
  card: BoardCard;
  state: MoveState | undefined;
  hasReason: boolean;
  message: string | undefined;
  canCheck: boolean;
  isOpen: boolean;
  text: typeof words;
  render: ((card: BoardCard) => ReactNode) | undefined;
  onOpen: (id: string, button: HTMLElement) => void;
  onRetry: (id: string) => void;
  onCheck: (id: string) => void;
}) {
  const { id, name, href, detail, amount, movedBy, locked } = card;
  const isLost =
    state === "unknown" || state === "checking" || state === "checkFailed";
  /** Its own move first, and then the next one. */
  const isStuck = isLost || state === "saving";
  const says = message ?? locked ?? movedBy;
  const action =
    state === "refused" && !hasReason
      ? { label: text.retry, run: onRetry }
      : isLost && canCheck && state !== "checking"
        ? { label: text.check, run: onCheck }
        : undefined;
  return (
    <li
      data-moving-item={id}
      className={cn(
        "rounded-xl border border-border bg-card p-3 text-card-foreground select-none [-webkit-touch-callout:none]",
        locked === undefined && !isStuck && "pointer-fine:cursor-grab",
      )}
    >
      {render ? (
        render(card)
      ) : (
        <>
          <div className="flex items-start gap-3">
            <p className="min-w-0 flex-1 text-base/6 font-medium wrap-anywhere">
              {href ? (
                <a
                  href={href}
                  draggable={false}
                  className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {name}
                </a>
              ) : (
                name
              )}
            </p>
            {amount && (
              <p className="shrink-0 text-sm/6 tabular-nums">{amount}</p>
            )}
          </div>
          {detail && (
            <p className="text-sm/5 text-pretty text-muted-foreground wrap-anywhere">
              {detail}
            </p>
          )}
        </>
      )}
      <div className="mt-2 flex flex-wrap items-center justify-end gap-2">
        {says && (
          <p
            className={cn(
              "min-w-24 flex-1 text-sm/5 text-pretty wrap-anywhere",
              state !== "refused" && !isLost && "text-muted-foreground",
            )}
          >
            {says}
          </p>
        )}
        {action && (
          <Button
            variant="outline"
            size="sm"
            className="pointer-coarse:h-11"
            onClick={() => action.run(id)}
          >
            {action.label}
            <span className="sr-only">, {name}</span>
          </Button>
        )}
        {locked === undefined && (
          <button
            type="button"
            data-moving-handle={id}
            aria-label={`${text.move} ${name}`}
            aria-haspopup="menu"
            aria-expanded={isOpen}
            aria-disabled={isStuck || undefined}
            onClick={(event) => {
              if (!isStuck) onOpen(id, event.currentTarget);
            }}
            className="-me-1.5 -mb-1.5 min-h-8 cursor-pointer touch-manipulation rounded-md px-2 text-sm/5 font-medium text-muted-foreground transition-colors duration-(--duration) ease-(--ease) select-none [-webkit-tap-highlight-color:transparent] hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-disabled:cursor-default aria-disabled:opacity-50 aria-expanded:bg-accent aria-expanded:text-accent-foreground motion-reduce:duration-150 pointer-coarse:min-h-11 pointer-coarse:px-3 noscript:hidden"
          >
            {text.move}
          </button>
        )}
      </div>
    </li>
  );
});
