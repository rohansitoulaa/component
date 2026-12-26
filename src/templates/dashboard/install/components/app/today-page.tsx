"use client";

import { useState, type ReactNode } from "react";
import { getButtonClass } from "@/library/button/button";
import { EmptyState } from "@/library/empty-state/empty-state";
import { InboxList } from "@/library/inbox-list/inbox-list";
import { Skeleton } from "@/library/skeleton/skeleton";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { app } from "../../lib/app";
import type { NoteRow, Result, Today } from "../../lib/data/types";
import { may } from "../../lib/may";
import { getNotePath, getNotesPath } from "../../lib/query";
import { isFinished } from "../../lib/statuses";
import { texts } from "../../lib/texts";
import { getFirstName } from "../../lib/words";
import { sayProblem, useApp } from "./app-context";
import { PageHeader } from "./app-frame";
import {
  getDue,
  getFollow,
  getStill,
  getTodayLine,
  getTodayMark,
} from "./note-row";
import { getTime } from "./note-words";
import { PageProblem } from "./page-problem";
import { canRing, RingLink } from "./ring-link";
import { saySlow } from "./say-slow";
import { headClass, linkClass } from "./styles";
import { Unshown } from "./unshown";
import { useYours, Yours } from "./yours";

const words = texts.today;

/** More than this isn't read at five to six in the morning. */
const maxUnread = 8;
const maxStill = 6;

export function TodayPage({ result }: { result?: Result<Today> }) {
  if (!result) return <Waiting />;
  if (!result.ok)
    return <PageProblem title={texts.pages.today} problem={result.problem} />;
  const { start } = result.data;
  return start ? <Start {...start} /> : <Day today={result.data} />;
}

/** What somebody sees who has just begun: one thing to do, and two for later. */
function Start({ hasSomebody, hasNight }: NonNullable<Today["start"]>) {
  const { me, to, has } = useApp();
  const { start } = words;
  const steps = [
    ...(may(me, "invite") && has.invite && has.getPeople
      ? [{ label: start.invite, href: "/people", isDone: hasSomebody }]
      : []),
    ...(may(me, "change-place") && has.getSettings
      ? [
          {
            label: start.night,
            href: "/settings",
            isDone: hasNight,
          },
        ]
      : []),
  ];
  return (
    <>
      <PageHeader />
      <div className="mx-auto max-w-md px-4 pt-6 pb-16 md:pt-16">
        <EmptyState
          headingLevel={1}
          title={start.title}
          description={start.detail}
          action={
            has.addNote && (
              <SiteLink
                href={to(getNotePath("new"))}
                className={getButtonClass({ className: "max-md:h-11" })}
              >
                {start.write}
              </SiteLink>
            )
          }
        />
        {steps.some(({ isDone }) => !isDone) && (
          <ul className="divide-y divide-border border-y border-border">
            {steps.map(({ label, href, isDone }) => (
              <li key={label} className="flex min-h-13 items-center gap-3 py-3">
                <svg
                  aria-hidden
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`size-5 shrink-0 ${isDone ? "text-primary" : "text-input"}`}
                >
                  <circle cx="10" cy="10" r="7.5" />
                  {isDone && <path d="m6.8 10.2 2.2 2.2 4.2-4.6" />}
                </svg>
                <SiteLink href={to(href)} className={linkClass}>
                  {isDone && <span className="sr-only">{start.done}. </span>}
                  {label}
                </SiteLink>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

const isWaiting = (note: NoteRow) => note.urgent && !isFinished(note);

/** What is due comes first, by its time. The others stay as they are. */
const byDue = (a: NoteRow, b: NoteRow) => {
  const [first, second] = [a, b].map((note) =>
    getDue(note) ? (note.due ?? "") : undefined,
  );
  if (first === undefined || second === undefined)
    return Number(first === undefined) - Number(second === undefined);
  return first < second ? -1 : first > second ? 1 : 0;
};

/** What can't wait, what is due, what isn't read, and then the rest. It is asked
    once: while the page is open, nothing changes its place. */
function getOrder(notes: NoteRow[], hasMarks: boolean) {
  if (!hasMarks) {
    const lead = notes.find(isWaiting);
    const others = notes.filter((note) => note !== lead).sort(byDue);
    return {
      leadId: lead?.id,
      ids: [...(lead ? [lead] : []), ...others].map(({ id }) => id),
      isMuch: false,
    };
  }
  const unread = notes.filter(({ readAt }) => !readAt);
  const read = notes.filter(({ readAt }) => readAt);
  const lead = unread.find(isWaiting);
  const first = [
    ...unread.filter((note) => note === lead),
    ...unread.filter((note) => note !== lead).sort(byDue),
  ];
  const isMuch = first.length > maxUnread;
  return {
    leadId: lead?.id,
    ids: (isMuch ? first.slice(0, maxUnread) : [...first, ...read]).map(
      ({ id }) => id,
    ),
    isMuch,
  };
}

/** What a row says by itself. Anything else is in a message, with the reason. */
const rowErrors: Record<string, string> = {
  failed: words.tryAgain,
  unsure: words.unsure,
};

function Day({
  today: { day, notes: all, still, on = [], nightPerson, yours, unshown = 0 },
}: {
  today: Today;
}) {
  const { me, actions, to, has } = useApp();
  const hasMarks = has.markRead;
  const mine = useYours(yours ?? []);
  const isMine = (note: NoteRow) => mine.rows.some(({ id }) => id === note.id);
  // Where nobody keeps who read what, what is to do is the page. A row of it
  // doesn't stand there twice.
  const notes = hasMarks ? all : all.filter((note) => !isMine(note));
  const [order] = useState(() => getOrder(notes, hasMarks));
  /** Pressed here, before the server has said so. */
  const [pressed, setPressed] = useState<readonly string[]>([]);

  const isRead = ({ id, readAt }: NoteRow) =>
    !hasMarks || readAt !== undefined || pressed.includes(id);
  const unread = notes.filter((note) => !isRead(note)).length;
  const there = new Map(notes.map((note) => [note.id, note]));
  const shown = [
    ...order.ids.flatMap((id) => there.get(id) ?? []),
    // Written since. It goes last, so nothing under a finger moves.
    ...(order.isMuch ? [] : notes.filter(({ id }) => !order.ids.includes(id))),
  ];
  const rest = unread - shown.filter((note) => !isRead(note)).length;

  async function read(id: string) {
    setPressed((all) => [...all, id]);
    const result = await saySlow(actions.markRead([id]));
    if (result.ok) return;
    setPressed((all) => all.filter((each) => each !== id));
    // The row says that it wasn't saved. This says why, unless that is all.
    if (!(result.problem in rowErrors)) sayProblem(result, words.stillUnread);
    throw new Error(result.problem);
  }

  const lead = there.get(order.leadId ?? "");
  const waits =
    lead && !(hasMarks && isRead(lead)) && isWaiting(lead) ? lead : undefined;
  const lastReadAt = notes
    .flatMap(({ readAt }) => readAt ?? [])
    .sort()
    .at(-1);
  const marks = hasMarks ? unread : undefined;
  const detail = words.getDetail({
    day,
    count: all.length,
    isAllRead: marks === 0 && mine.left === 0 && unshown === 0,
    urgent: waits && (waits.thing ?? words.one),
    lastReadAt: lastReadAt && getTime(lastReadAt),
  });
  /** Where the line in the menu that counts them leads. Without it all of them
      are here, because nothing may be left out unsaid. */
  const allStill = [...app.menu.items, ...app.menu.endItems].find(
    ({ count }) => count?.of === "still",
  );

  const others = still.filter((note) => !isMine(note));
  const todo = mine.rows.length > 0 && (
    <Yours
      rows={mine.rows}
      day={day}
      onMove={mine.move}
      className="md:max-xl:col-span-2"
    />
  );

  return (
    <Layout
      title={words.getTitle({
        count: all.length,
        unread: marks,
        left: mine.left,
        unshown,
      })}
      detail={
        all.length === 0 && unshown === 0
          ? words.getEmptyDetail(
              nightPerson && nightPerson.id !== me.id
                ? getFirstName(nightPerson.name)
                : undefined,
            )
          : detail
      }
      aside={
        <>
          {hasMarks && todo}
          {others.length > 0 && (
            <Short title={words.still}>
              {(allStill ? others.slice(0, maxStill) : others).map((note) => {
                const { title, line } = getStill(note);
                return (
                  <li key={note.id} className="py-3">
                    <SiteLink
                      href={to(getNotePath(note.id))}
                      className={linkClass}
                    >
                      {title}
                    </SiteLink>
                    {line && (
                      <p className="text-sm text-pretty wrap-anywhere text-muted-foreground">
                        {line}
                      </p>
                    )}
                  </li>
                );
              })}
              {others.length > maxStill && allStill && (
                <li className="py-3">
                  <SiteLink href={to(allStill.href)} className={linkClass}>
                    {words.getAllStill(still.length)}
                  </SiteLink>
                </li>
              )}
            </Short>
          )}
          {on.length > 0 && (
            <Short title={words.on}>
              {on.map(({ person, from, until }) => (
                <li
                  key={person.id}
                  className="flex flex-wrap justify-between gap-x-4 py-3"
                >
                  <span className="wrap-anywhere">
                    {getFirstName(person.name)}
                  </span>
                  <span className="text-muted-foreground">
                    {words.getHours(from, until)}
                  </span>
                </li>
              ))}
            </Short>
          )}
        </>
      }
    >
      {!hasMarks && todo && <div className="mb-10 px-4 md:px-8">{todo}</div>}
      {all.length === 0 && unshown === 0 && (
        <div className="px-4 empty:hidden md:px-8">
          <RingLink person={nightPerson} meId={me.id} className="max-md:h-11" />
        </div>
      )}
      {shown.length > 0 && (
        <InboxList
          label={words.list}
          // Under another part it needs its name.
          hideLabel={hasMarks || !todo}
          items={shown.map((note) => ({
            id: note.id,
            title: note.title,
            text: note.text,
            ...getTodayMark(note, day),
            follow:
              note.id === order.leadId ? getFollow(note, me.id) : undefined,
            detail: getTodayLine(note, me.id, note.id === order.leadId),
            href: to(getNotePath(note.id)),
            isRead: hasMarks ? note.readAt !== undefined : undefined,
            isLead: note.id === order.leadId,
            firstAction: note.id === order.leadId &&
              canRing(note.for, me.id) && (
                <RingLink
                  person={note.for}
                  meId={me.id}
                  variant="primary"
                  size="sm"
                  className="h-9 pointer-coarse:h-11"
                />
              ),
            actions: note.id === order.leadId && (
              <SiteLink
                href={to(getNotePath(note.id))}
                aria-label={`${words.open}, ${note.title}`}
                className={getButtonClass({
                  variant: "ghost",
                  size: "sm",
                  className: "h-9 pointer-coarse:h-11",
                })}
              >
                {words.open}
              </SiteLink>
            ),
          }))}
          onRead={hasMarks ? read : undefined}
          readLabel={words.gotIt}
          doneLabel={words.read}
          unreadLabel={texts.list.unread}
          errorText={(error) =>
            (error instanceof Error && rowErrors[error.message]) ||
            words.notSaved
          }
          keys
          keysText={hasMarks ? words.keys : words.keysOnly}
          linkComponent={SiteLink}
          className="py-0"
        />
      )}
      <Unshown count={unshown} className="mt-4 px-4 md:px-8" />
      {rest > 0 && (
        <p className="mt-4 px-4 md:px-8">
          <SiteLink href={to(getNotesPath())} className={linkClass}>
            {words.getMore(rest)}
          </SiteLink>
        </p>
      )}
    </Layout>
  );
}

/** The list, and two short ones beside it. On a phone they come after it. */
function Layout({
  title,
  detail,
  aside,
  children,
}: {
  title: ReactNode;
  detail: ReactNode;
  aside: ReactNode;
  children: ReactNode;
}) {
  const { to, has } = useApp();
  /** Without a form for a new one, the way to all of them. */
  const next = has.addNote
    ? { href: to(getNotePath("new")), label: texts.pages.new }
    : { href: to(getNotesPath()), label: texts.pages.list };
  return (
    <>
      <PageHeader
        title={title}
        detail={detail}
        headClassName={headClass}
        actions={
          <SiteLink
            href={next.href}
            className={getButtonClass({
              variant: "outline",
              className: "max-md:hidden",
            })}
          >
            {next.label}
          </SiteLink>
        }
      />
      <div className="grid gap-x-14 gap-y-10 pb-10 md:pb-16 xl:grid-cols-[minmax(0,46.5rem)_18.75rem]">
        <div className="min-w-0 max-xl:max-w-[46.5rem]">{children}</div>
        <div className="grid content-start gap-x-14 gap-y-8 px-4 max-xl:max-w-[46.5rem] md:grid-cols-2 md:px-8 xl:grid-cols-1 xl:px-0">
          {aside}
        </div>
      </div>
    </>
  );
}

function Short({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-semibold">{title}</h2>
      <ul className="mt-2 divide-y divide-border border-y border-border">
        {children}
      </ul>
    </section>
  );
}

function Waiting() {
  const { has } = useApp();
  const todo = (
    <Short title={words.yours}>
      {["one", "two"].map((key) => (
        <li key={key} className="flex min-h-15 items-center gap-3 py-3">
          <div className="grow">
            <Skeleton lines={1} className="w-40" />
          </div>
          <Skeleton shape="block" className="h-9 w-20" />
        </li>
      ))}
    </Short>
  );
  return (
    <Layout
      title={<Skeleton label={texts.loading}>{words.waitingTitle}</Skeleton>}
      detail={<Skeleton>{words.waitingDetail}</Skeleton>}
      aside={
        // Under the list its place isn't known before the notes are there.
        <div className="grid gap-y-8 max-xl:hidden">
          {has.markRead && todo}
          <Short title={words.still}>
            {["one", "two"].map((key) => (
              <li key={key} className="py-3">
                <Skeleton lines={1} className="w-24" />
                <div className="text-sm">
                  <Skeleton lines={1} className="w-36" />
                </div>
              </li>
            ))}
          </Short>
          <Short title={words.on}>
            {["one", "two"].map((key) => (
              <li key={key} className="py-3">
                <Skeleton lines={1} className="w-20" />
              </li>
            ))}
          </Short>
        </div>
      }
    >
      {!has.markRead && <div className="mb-10 px-4 md:px-8">{todo}</div>}
      <InboxList
        label={words.list}
        hideLabel={has.markRead}
        items={[]}
        state="loading"
        className="py-0"
      />
    </Layout>
  );
}
