"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Button, getButtonClass } from "@/library/button/button";
import { EmptyState } from "@/library/empty-state/empty-state";
import { FilterBar } from "@/library/filter-bar/filter-bar";
import { InboxList } from "@/library/inbox-list/inbox-list";
import { Pagination } from "@/library/pagination/pagination";
import { Skeleton } from "@/library/skeleton/skeleton";
import { Table, type TableSort } from "@/library/table/table";
import { toast } from "@/library/toast/toast";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { app } from "../../lib/app";
import type {
  NotePage,
  NoteQuery,
  NoteRow,
  Result,
} from "../../lib/data/types";
import { may } from "../../lib/may";
import {
  getNotePath,
  getNotesPath,
  readQuery,
  readSort,
} from "../../lib/query";
import { findKind, findStatus, thrownAway } from "../../lib/statuses";
import { texts } from "../../lib/texts";
import { capitalize, getFirstName } from "../../lib/words";
import { sayProblem, useApp } from "./app-context";
import { PageHeader } from "./app-frame";
import { getColumns, getListLine, getListMark } from "./note-row";
import { getDay } from "./note-words";
import { PageProblem } from "./page-problem";
import { saySlow } from "./say-slow";

const words = texts.list;

export function NotesPage({
  result,
  isLate = false,
}: {
  result?: Result<NotePage>;
  /** Shows the rows of before while other ones come. */
  isLate?: boolean;
}) {
  const { me } = useApp();
  const { found, isFinding, find, leave } = useSearch(result);
  if (result && !result.ok)
    return <PageProblem title={texts.pages.list} problem={result.problem} />;
  return (
    <>
      <PageHeader
        // The page has a field for it. Ctrl K still opens it.
        searchButton={false}
        title={texts.pages.list}
        detail={
          result ? (
            result.data.total > 0 &&
            words.getDetail(result.data.total, me.place.name)
          ) : (
            <Skeleton>{words.getDetail(72, me.place.name)}</Skeleton>
          )
        }
      />
      {result ? (
        <Notes
          page={found ?? result.data}
          isLate={isLate || isFinding}
          onFind={find}
          onLeave={leave}
        />
      ) : (
        <Waiting />
      )}
    </>
  );
}

/**
 * What was searched for and found stays in the page with `searchInAddress:
 * false` in lib/app.ts. Otherwise there is never anything in here.
 */
function useSearch(result?: Result<NotePage>) {
  const { actions, searched, onSearched } = useApp();
  /** Which list it was found in. Another one never shows it. */
  const at = result?.ok
    ? getNotesPath({ ...result.data.query, sort: undefined, page: 1 })
    : undefined;
  const [kept, setKept] = useState<{ page: NotePage; at?: string }>();
  if (kept && kept.at !== at) setKept(undefined);
  const found = kept?.at === at ? kept?.page : undefined;
  const [isFinding, startFinding] = useTransition();
  /** Goes up with each question. The answer to an earlier one is too late. */
  const turn = useRef(0);

  function find(query: NoteQuery) {
    const mine = ++turn.current;
    startFinding(async () => {
      const answer = await actions.findNotes(query);
      if (mine !== turn.current) return;
      if (answer.ok) startFinding(() => setKept({ page: answer.data, at }));
      else sayProblem(answer, words.notSearched, () => find(query));
    });
  }

  // From the bar at the top of any page.
  useEffect(() => {
    // That leads to the list without a filter, which may still be on its way.
    if (!searched || at !== getNotesPath()) return;
    onSearched(undefined);
    find(readQuery({ q: searched }));
  });

  // Something was changed, so the page came again. What was found has to, too.
  const seen = useRef({ result, at });
  useEffect(() => {
    const before = seen.current;
    if (before.result === result) return;
    seen.current = { result, at };
    // An answer that is still coming belongs to the list of before.
    if (before.at !== at) turn.current += 1;
    else if (found) find(found.query);
  });

  function leave() {
    turn.current += 1;
    setKept(undefined);
  }

  return { found, isFinding, find, leave };
}

const titleColumn = {
  key: "title",
  header: capitalize(texts.pages.one),
  sortBy: true,
} as const;

/** One for each thing that a row has, and what each choice would show. */
function getFilters(page?: NotePage, canThrowAway = true) {
  const { query, counts, people = [] } = page ?? {};
  const { by, for: forWhom } = app.who;
  const getPeople = (count?: Record<string, number>) =>
    people.map(({ id, name }) => ({
      value: id,
      label: name,
      count: count?.[id],
    }));
  return [
    ...(app.kinds.length > 0
      ? [
          {
            name: "kind",
            label: words.kind,
            value: query?.kind,
            options: app.kinds.map(({ id, label }) => ({
              value: id,
              label,
              count: counts?.kind?.[id],
            })),
          },
        ]
      : []),
    {
      name: "status",
      label: words.status,
      value: query?.status,
      options: [
        ...app.statuses,
        ...(canThrowAway ? [{ id: thrownAway, label: words.thrownAway }] : []),
      ].map(({ id, label }) => ({
        value: id,
        label,
        count: counts?.status[id],
      })),
    },
    ...(by
      ? [
          {
            name: "by",
            label: by.label,
            anyLabel: by.anyone,
            value: query?.by,
            options: getPeople(counts?.by),
          },
        ]
      : []),
    ...(forWhom
      ? [
          {
            name: "for",
            label: forWhom.label,
            anyLabel: forWhom.anyone,
            value: query?.for,
            options: getPeople(counts?.for),
          },
        ]
      : []),
  ];
}

function Notes({
  page,
  isLate,
  onFind,
  onLeave,
}: {
  page: NotePage;
  isLate: boolean;
  /** Asks without the address. */
  onFind: (query: NoteQuery) => void;
  /** Goes back to what the address says. */
  onLeave: () => void;
}) {
  const { query, notes, found, pages, perPage, unshown = 0 } = page;
  const { me, actions, go, to, has } = useApp();
  const [isPending, startTransition] = useTransition();
  const [chosen, setChosen] = useState<readonly string[]>([]);
  const line = useRef<HTMLParagraphElement>(null);
  const isWaiting = isPending || isLate;

  const show = (
    next: Partial<NoteQuery>,
    how?: { replace?: boolean; scroll?: boolean },
  ) => {
    setChosen([]);
    const wanted = { ...query, page: 1, ...next };
    if (wanted.q && !app.searchInAddress) {
      onFind(wanted);
      return;
    }
    startTransition(() => {
      onLeave();
      go(to(getNotesPath(wanted)), how);
    });
  };

  const canChoose = has.markRead || has.throwAway;
  // Rows that went away with a filter aren't chosen any more.
  const ids = chosen.filter((id) => notes.some((note) => note.id === id));
  const rows = notes.filter(({ id }) => ids.includes(id));
  const mayThrowAway =
    has.throwAway &&
    rows.every(
      (note) =>
        !note.thrownAwayAt &&
        may(me, "throw-away", has.getWriters ? note.by?.id : undefined),
    );

  /** The buttons go with the choice, so the focus goes to the line above. */
  function forget() {
    line.current?.focus({ preventScroll: true });
    setChosen([]);
  }

  async function markRead(which: string[]) {
    forget();
    const result = await saySlow(actions.markRead(which));
    if (result.ok) toast(words.getMarked(which.length));
    else sayProblem(result, words.notMarked, () => markRead(which));
  }

  async function throwAway(which: string[]) {
    forget();
    const result = await actions.throwAway(which);
    if (!result.ok) {
      sayProblem(result, words.getNotThrown(which.length), () =>
        throwAway(which),
      );
      return;
    }
    toast(words.getThrown(which.length), {
      action: { label: words.undo, onClick: () => bringBack(which) },
    });
  }

  async function bringBack(which: string[]) {
    const result = await actions.bringBack(which);
    if (!result.ok) sayProblem(result, words.notBack, () => bringBack(which));
  }

  const first = (query.page - 1) * perPage + 1;
  const lastDay = notes[0] ? getDay(notes[0].writtenAt) : "";
  const { sort } = query;
  const tableSort: TableSort = {
    key: sort.replace("-", ""),
    direction: sort.startsWith("-") ? "descending" : "ascending",
  };

  // Nobody has written anything yet, so there is nothing to look through.
  if (page.total === 0 && isAnything(query)) return <Nothing page={page} />;

  return (
    <div className="max-w-[79rem] pb-10 md:pb-16">
      <FilterBar
        action={to(getNotesPath())}
        // Before the scripts are there, the browser sends it by itself.
        method={app.searchInAddress ? "get" : "post"}
        clearHref={to(getNotesPath())}
        aria-label={words.filterLabel}
        search={{ name: "q", label: words.search, value: query.q }}
        filters={getFilters(page, has.throwAway)}
        onChange={(values, { isTyping }) => {
          const wanted = readQuery(values);
          show({ ...wanted, sort }, { replace: isTyping, scroll: false });
        }}
        resultLabel={words.getCount(found)}
      />
      <p
        ref={line}
        tabIndex={-1}
        className="px-4 pt-1 pb-3 text-sm text-muted-foreground outline-none md:px-8"
      >
        {notes.length > 0 &&
          (pages > 1
            ? words.getRange(first, first + notes.length + unshown - 1, found)
            : words.getCount(found))}
        {unshown > 0 && ` ${texts.frame.getUnshown(unshown)}`}
      </p>
      {notes.length === 0 && unshown === 0 ? (
        <Nothing page={page} onShow={show} />
      ) : (
        <div className="@container">
          <div
            aria-busy={isWaiting || undefined}
            className={`transition-opacity duration-150 @min-[54rem]:hidden ${isWaiting ? "opacity-60 delay-150" : ""}`}
          >
            <InboxList
              label={words.label}
              hideLabel
              look="dot"
              items={notes.map((note) => ({
                id: note.id,
                title: note.title,
                ...getListMark(note),
                detail: getListLine(note, me.id),
                href: to(getNotePath(note.id)),
                isRead: has.markRead ? note.readAt !== undefined : undefined,
              }))}
              unreadLabel={words.unread}
              linkComponent={SiteLink}
              className="py-0"
            />
          </div>
          <div className="px-8 @max-[54rem]:hidden">
            <Table
              label={words.label}
              density="compact"
              columns={[
                {
                  ...titleColumn,
                  cell: (note: NoteRow) => (
                    <Title
                      note={note}
                      href={to(getNotePath(note.id))}
                      isUnread={has.markRead && !note.readAt}
                    />
                  ),
                },
                ...getColumns(lastDay),
              ]}
              rows={notes}
              getRowId={({ id }) => id}
              getRowLabel={({ title }) => title}
              state={isWaiting ? "loading" : "ready"}
              sortRows={false}
              sort={tableSort}
              onSortChange={({ key, direction }) =>
                show(
                  {
                    sort: readSort(
                      `${direction === "descending" ? "-" : ""}${key}`,
                    ),
                  },
                  { scroll: false },
                )
              }
              {...(canChoose && {
                selected: ids,
                onSelectedChange: setChosen,
              })}
              chosenActions={(which) => (
                <>
                  {has.markRead && (
                    <Button size="sm" onClick={() => markRead(which)}>
                      {words.markRead}
                    </Button>
                  )}
                  {mayThrowAway && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => throwAway(which)}
                    >
                      {words.throwAway}
                    </Button>
                  )}
                </>
              )}
            />
          </div>
          <Pagination
            className="mt-6 px-4 md:px-8"
            page={query.page}
            pages={pages}
            getHref={(number) => to(getNotesPath({ ...query, page: number }))}
            onPageChange={(number) => show({ page: number })}
            linkComponent={SiteLink}
          />
        </div>
      )}
    </div>
  );
}

function Title({
  note,
  href,
  isUnread,
}: {
  note: NoteRow;
  href: string;
  isUnread: boolean;
}) {
  return (
    <span className="block max-w-[34rem]">
      <SiteLink
        href={href}
        className={`rounded-sm wrap-anywhere whitespace-normal underline decoration-transparent underline-offset-4 transition-colors duration-(--duration) ease-(--ease) hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:duration-150 ${isUnread ? "font-semibold" : "font-normal"}`}
      >
        {isUnread && <span className="sr-only">{words.unread}. </span>}
        {note.title}
      </SiteLink>
      {note.text && (
        <span className="line-clamp-1 font-normal wrap-anywhere whitespace-normal text-muted-foreground">
          {note.text}
        </span>
      )}
    </span>
  );
}

/** Without any filter. */
const isAnything = (query: NoteQuery) =>
  getNotesPath({ ...query, sort: undefined, page: 1 }) === getNotesPath() &&
  !query.q;

/** Names what was asked for, and takes the last of it away. */
function Nothing({
  page: { query, total, people },
  onShow,
}: {
  page: NotePage;
  /** Takes a filter away. There is none when there are no notes at all. */
  onShow?: (next: Partial<NoteQuery>) => void;
}) {
  const { to, has } = useApp();
  const { q, kind, status, by, for: forWhom } = query;
  if (!onShow || isAnything(query)) {
    return (
      <EmptyState
        headingLevel={2}
        title={words.empty}
        action={
          has.addNote && (
            <SiteLink
              href={to(getNotePath("new"))}
              className={getButtonClass({ className: "max-md:h-11" })}
            >
              {texts.pages.new}
            </SiteLink>
          )
        }
      />
    );
  }
  const getName = (id?: string) => {
    const person = people.find((person) => person.id === id);
    return person && getFirstName(person.name);
  };
  const { who } = app;
  const last = forWhom
    ? { label: who.for?.anyone, next: { for: undefined } }
    : by
      ? { label: who.by?.anyone, next: { by: undefined } }
      : status
        ? { label: words.anyStatus, next: { status: undefined } }
        : kind
          ? { label: words.anyKind, next: { kind: undefined } }
          : undefined;
  return (
    <EmptyState
      headingLevel={2}
      size="sm"
      title={words.getNothing({
        status: findStatus(status)?.label.toLowerCase(),
        kind: findKind(kind)?.many,
        by: getName(by),
        forWhom: getName(forWhom),
        q,
        isAway: status === thrownAway,
      })}
      action={
        <div className="flex flex-wrap justify-center gap-2">
          {last?.label && (
            <Button className="max-md:h-11" onClick={() => onShow(last.next)}>
              {last.label}
            </Button>
          )}
          <Button
            variant="outline"
            className="max-md:h-11"
            onClick={() => onShow({ ...readQuery({}), sort: query.sort })}
          >
            {words.getAll(total)}
          </Button>
        </div>
      }
    />
  );
}

function Waiting() {
  const { has } = useApp();
  return (
    <div className="max-w-[79rem] pb-10 md:pb-16">
      <FilterBar
        inert
        search={{ name: "q", label: words.search }}
        filters={getFilters().map((filter) => ({ ...filter, options: [] }))}
      />
      <p className="px-4 pt-1 pb-3 text-sm md:px-8">
        <Skeleton label={texts.loading}>{words.waitingCount}</Skeleton>
      </p>
      <div className="@container">
        <InboxList
          label={words.label}
          hideLabel
          look="dot"
          items={[]}
          state="loading"
          className="py-0 @min-[54rem]:hidden"
        />
        <div className="px-8 @max-[54rem]:hidden">
          <Table<NoteRow>
            label={words.label}
            density="compact"
            columns={[titleColumn, ...getColumns("")]}
            rows={[]}
            getRowId={({ id }) => id}
            state="loading"
            loadingRows={app.perPage}
            // Holds the place of the boxes in front of the rows.
            {...((has.markRead || has.throwAway) && {
              selected: [],
              onSelectedChange: () => {},
            })}
          />
        </div>
      </div>
    </div>
  );
}
