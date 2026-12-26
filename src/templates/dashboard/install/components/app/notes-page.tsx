"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Button, getButtonClass } from "@/library/button/button";
import { EmptyState } from "@/library/empty-state/empty-state";
import { FilterBar } from "@/library/filter-bar/filter-bar";
import { InboxList } from "@/library/inbox-list/inbox-list";
import { Pagination } from "@/library/pagination/pagination";
import { Skeleton } from "@/library/skeleton/skeleton";
import { Table, type TableColumn, type TableSort } from "@/library/table/table";
import { toast } from "@/library/toast/toast";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { app } from "../../lib/app";
import type {
  NotePage,
  NoteQuery,
  NoteRow,
  Result,
} from "../../lib/data/types";
import { formatDate } from "../../lib/dates";
import { may } from "../../lib/may";
import { getNotesPath, readQuery } from "../../lib/query";
import { countFigures, getFirstName } from "../../lib/words";
import { sayProblem, useApp } from "./app-context";
import { PageHeader } from "./app-frame";
import {
  formatWritten,
  getDay,
  getKindAndStatus,
  getPeople,
} from "./note-words";
import { PageProblem } from "./page-problem";
import { saySlow } from "./say-slow";

const kinds = ["broken", "to-do", "to-know"] as const;
const statuses = ["open", "done", "thrown-away"] as const;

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
    return <PageProblem title="All notes" problem={result.problem} />;
  return (
    <>
      <PageHeader
        title="All notes"
        detail={
          result ? (
            result.data.total > 0 &&
            `${result.data.total.toLocaleString("en")} at ${me.place.name}.`
          ) : (
            <Skeleton>72 at {me.place.name}.</Skeleton>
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
  const { actions } = useApp();
  const [found, setFound] = useState<NotePage>();
  const [isFinding, startFinding] = useTransition();
  /** Goes up with each question. The answer to an earlier one is too late. */
  const turn = useRef(0);

  function find(query: NoteQuery) {
    const mine = ++turn.current;
    startFinding(async () => {
      const answer = await actions.findNotes(query);
      if (mine !== turn.current) return;
      if (answer.ok) startFinding(() => setFound(answer.data));
      else sayProblem(answer, "Nothing was searched.", () => find(query));
    });
  }

  // Something was changed, so the page came again. What was found has to, too.
  const seen = useRef(result);
  useEffect(() => {
    if (seen.current === result) return;
    seen.current = result;
    if (found) find(found.query);
  });

  function leave() {
    turn.current += 1;
    setFound(undefined);
  }

  return { found, isFinding, find, leave };
}

const columns: TableColumn<NoteRow>[] = [
  { key: "title", header: "Note", sortBy: true },
  { key: "kind", header: "Kind", width: "9rem", cell: getKindAndStatus },
  {
    key: "by",
    header: "By",
    width: "7rem",
    cell: ({ by }) => getFirstName(by.name),
  },
  {
    key: "for",
    header: "For",
    width: "7rem",
    cell: ({ for: forWhom }) => forWhom && getFirstName(forWhom.name),
  },
  {
    key: "written",
    header: "Written",
    width: "10rem",
    sortBy: ({ writtenAt }) => writtenAt,
  },
];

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
  const { query, notes, found, pages, perPage, counts, people } = page;
  const { me, actions, go, to, canThrowAway } = useApp();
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

  // Rows that went away with a filter aren't chosen any more.
  const ids = chosen.filter((id) => notes.some((note) => note.id === id));
  const rows = notes.filter(({ id }) => ids.includes(id));
  const mayThrowAway =
    canThrowAway &&
    rows.every(
      (note) => !note.thrownAwayAt && may(me, "throw-away", note.by.id),
    );

  /** The buttons go with the choice, so the focus goes to the line above. */
  function forget() {
    line.current?.focus({ preventScroll: true });
    setChosen([]);
  }

  async function markRead(which: string[]) {
    forget();
    const result = await saySlow(actions.markRead(which));
    if (result.ok)
      toast(`${countFigures(which.length, "note")} marked as read.`);
    else sayProblem(result, "Nothing was marked.", () => markRead(which));
  }

  async function throwAway(which: string[]) {
    forget();
    const result = await actions.throwAway(which);
    const what = countFigures(which.length, "note");
    if (!result.ok) {
      sayProblem(result, `${what} still there.`, () => throwAway(which));
      return;
    }
    toast(`${what} thrown away.`, {
      action: { label: "Undo", onClick: () => bringBack(which) },
    });
  }

  async function bringBack(which: string[]) {
    const result = await actions.bringBack(which);
    if (!result.ok)
      sayProblem(result, "Still thrown away.", () => bringBack(which));
  }

  const first = (query.page - 1) * perPage + 1;
  const night = getDay(notes[0]?.writtenAt ?? new Date(0).toISOString());
  const sort: TableSort = {
    key: query.sort.endsWith("title") ? "title" : "written",
    direction: query.sort.startsWith("-") ? "descending" : "ascending",
  };

  // Nobody has written anything yet, so there is nothing to look through.
  if (page.total === 0 && isAnything(query)) return <Nothing page={page} />;

  return (
    <div className="max-w-[79rem] pb-10 md:pb-16">
      <FilterBar
        action={to("/notes")}
        // Before the scripts are there, the browser sends it by itself.
        method={app.searchInAddress ? "get" : "post"}
        clearHref={to("/notes")}
        aria-label="Filter the notes"
        search={{ name: "q", label: "Search notes", value: query.q }}
        filters={[
          {
            name: "kind",
            label: "Kind",
            value: query.kind,
            options: kinds.map((value) => ({
              value,
              label: app.kinds[value].label,
              count: counts.kind[value],
            })),
          },
          {
            name: "status",
            label: "Status",
            value: query.status,
            options: statuses.map((value) => ({
              value,
              label: app.statuses[value],
              count: counts.status[value],
            })),
          },
          {
            name: "by",
            label: "By",
            anyLabel: "Everybody",
            value: query.by,
            options: people.map(({ id, name }) => ({
              value: id,
              label: name,
              count: counts.by[id],
            })),
          },
        ]}
        onChange={(values, { isTyping }) => {
          const { q, kind, status, by } = readQuery(values);
          show({ q, kind, status, by }, { replace: isTyping, scroll: false });
        }}
        resultLabel={countFigures(found, "note")}
      />
      <p
        ref={line}
        tabIndex={-1}
        className="px-4 pt-1 pb-3 text-sm text-muted-foreground outline-none md:px-8"
      >
        {notes.length > 0 &&
          (pages > 1
            ? `${first.toLocaleString("en")} to ${(first + notes.length - 1).toLocaleString("en")} of ${found.toLocaleString("en")}`
            : countFigures(found, "note"))}
      </p>
      {notes.length === 0 ? (
        <Nothing page={page} onShow={show} />
      ) : (
        <>
          <div
            aria-busy={isWaiting || undefined}
            className={`transition-opacity duration-150 md:hidden ${isWaiting ? "opacity-60 delay-150" : ""}`}
          >
            <InboxList
              label="Notes"
              hideLabel
              look="dot"
              items={notes.map((note) => ({
                id: note.id,
                title: note.title,
                time: formatDate(getDay(note.writtenAt), { short: true }),
                dateTime: note.writtenAt,
                detail: `${getKindAndStatus(note)}. ${getPeople(note, me.id)}`,
                href: to(`/notes/${note.id}`),
                isRead: note.readAt !== undefined,
              }))}
              linkComponent={SiteLink}
              className="py-0"
            />
          </div>
          <div className="px-8 max-md:hidden">
            <Table
              label="Notes"
              density="compact"
              columns={columns.map((column) =>
                column.key === "title"
                  ? {
                      ...column,
                      cell: (note: NoteRow) => (
                        <Title note={note} href={to(`/notes/${note.id}`)} />
                      ),
                    }
                  : column.key === "written"
                    ? {
                        ...column,
                        cell: (note: NoteRow) => (
                          <time dateTime={note.writtenAt}>
                            {formatWritten(note.writtenAt, night)}
                          </time>
                        ),
                      }
                    : column,
              )}
              rows={notes}
              getRowId={({ id }) => id}
              getRowLabel={({ title }) => title}
              state={isWaiting ? "loading" : "ready"}
              sortRows={false}
              sort={sort}
              onSortChange={({ key, direction }) =>
                show(
                  {
                    sort: `${direction === "descending" ? "-" : ""}${key === "title" ? "title" : "written"}`,
                  },
                  { scroll: false },
                )
              }
              selected={ids}
              onSelectedChange={setChosen}
              chosenActions={(which) => (
                <>
                  <Button size="sm" onClick={() => markRead(which)}>
                    Mark as read
                  </Button>
                  {mayThrowAway && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => throwAway(which)}
                    >
                      Throw away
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
        </>
      )}
    </div>
  );
}

function Title({ note, href }: { note: NoteRow; href: string }) {
  return (
    <span className="block max-w-[34rem]">
      <SiteLink
        href={href}
        className={`rounded-sm wrap-anywhere whitespace-normal underline decoration-transparent underline-offset-4 transition-colors duration-(--duration) ease-(--ease) hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:duration-150 ${note.readAt ? "font-normal" : "font-semibold"}`}
      >
        {!note.readAt && <span className="sr-only">Not read. </span>}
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
const isAnything = ({ q, kind, status, by }: NoteQuery) =>
  !q && !kind && !status && !by;

/** Names what was asked for, and takes the last of it away. */
function Nothing({
  page: { query, total, people },
  onShow,
}: {
  page: NotePage;
  /** Takes a filter away. There is none when there are no notes at all. */
  onShow?: (next: Partial<NoteQuery>) => void;
}) {
  const { to } = useApp();
  const { q, kind, status, by } = query;
  if (!onShow || isAnything(query)) {
    return (
      <EmptyState
        headingLevel={2}
        title="Nothing yet. The first note goes here."
        action={
          <SiteLink
            href={to("/notes/new")}
            className={getButtonClass({ className: "max-md:h-11" })}
          >
            Leave a note
          </SiteLink>
        }
      />
    );
  }
  const person = people.find(({ id }) => id === by);
  const name = person && getFirstName(person.name);
  const words = [
    "No",
    status && status !== "thrown-away" && app.statuses[status].toLowerCase(),
    kind ? app.kinds[kind].many : "notes",
    name && `by ${name}`,
    q && `with “${q}”`,
    status === "thrown-away" && "were thrown away",
  ];
  const last = by
    ? { label: "Everybody’s", next: { by: undefined } }
    : status
      ? { label: "In any status", next: { status: undefined } }
      : kind
        ? { label: "Of any kind", next: { kind: undefined } }
        : undefined;
  return (
    <EmptyState
      headingLevel={2}
      size="sm"
      title={`${words.filter(Boolean).join(" ")}.`}
      action={
        <div className="flex flex-wrap justify-center gap-2">
          {last && (
            <Button className="max-md:h-11" onClick={() => onShow(last.next)}>
              {last.label}
            </Button>
          )}
          <Button
            variant="outline"
            className="max-md:h-11"
            onClick={() =>
              onShow({
                q: undefined,
                kind: undefined,
                status: undefined,
                by: undefined,
              })
            }
          >
            Show all {total.toLocaleString("en")}
          </Button>
        </div>
      }
    />
  );
}

function Waiting() {
  return (
    <div className="max-w-[79rem] pb-10 md:pb-16">
      <FilterBar
        inert
        search={{ name: "q", label: "Search notes" }}
        filters={["Kind", "Status", "By"].map((label) => ({
          name: label.toLowerCase(),
          label,
          options: [],
        }))}
      />
      <p className="px-4 pt-1 pb-3 text-sm md:px-8">
        <Skeleton label="Loading">1 to 25 of 72</Skeleton>
      </p>
      <InboxList
        label="Notes"
        hideLabel
        look="dot"
        items={[]}
        state="loading"
        className="py-0 md:hidden"
      />
      <div className="px-8 max-md:hidden">
        <Table<NoteRow>
          label="Notes"
          density="compact"
          columns={columns}
          rows={[]}
          getRowId={({ id }) => id}
          state="loading"
          loadingRows={app.perPage}
          // Holds the place of the boxes in front of the rows.
          selected={[]}
          onSelectedChange={() => {}}
        />
      </div>
    </div>
  );
}
