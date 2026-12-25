"use client";

import { useState, type ReactNode } from "react";
import { getButtonClass } from "@/library/button/button";
import { InboxList } from "@/library/inbox-list/inbox-list";
import { Skeleton } from "@/library/skeleton/skeleton";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import type { NoteRow, Result, Today } from "../../lib/data/types";
import { formatDay } from "../../lib/dates";
import { capitalize, countWords, getFirstName, inWords } from "../../lib/words";
import { sayProblem, useApp } from "./app-context";
import { PageHeader } from "./app-frame";
import { getDetail, getTime } from "./note-words";
import { PageProblem } from "./page-problem";
import { RingLink } from "./ring-link";

/** More than this isn't read at five to six in the morning. */
const maxUnread = 8;

export function TodayPage({ result }: { result?: Result<Today> }) {
  if (!result) return <Waiting />;
  if (!result.ok)
    return <PageProblem title="Last night" problem={result.problem} />;
  return <Night today={result.data} />;
}

const isWaiting = (note: NoteRow) => note.urgent && note.status === "open";

/** What can't wait, what isn't read, and then the rest. It is asked once: while
    the page is open, nothing changes its place. */
function getOrder(notes: NoteRow[]) {
  const unread = notes.filter(({ readAt }) => !readAt);
  const read = notes.filter(({ readAt }) => readAt);
  const lead = unread.find(isWaiting);
  const first = [
    ...unread.filter((note) => note === lead),
    ...unread.filter((note) => note !== lead),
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

function Night({ today: { night, notes, broken, on } }: { today: Today }) {
  const { me, actions, to } = useApp();
  const [order] = useState(() => getOrder(notes));
  /** Pressed here, before the server has said so. */
  const [pressed, setPressed] = useState<readonly string[]>([]);
  const [isReadOnly, setIsReadOnly] = useState(false);

  const isRead = ({ id, readAt }: NoteRow) =>
    readAt !== undefined || pressed.includes(id);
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
    const result = await actions.markRead([id]);
    if (result.ok) return;
    setPressed((all) => all.filter((each) => each !== id));
    // The row says that it wasn't saved. This says why.
    if (result.problem !== "failed") {
      setIsReadOnly(true);
      sayProblem(result, "It’s still not read.");
    }
    throw new Error(result.problem);
  }

  const lead = there.get(order.leadId ?? "");
  const waits = lead && !isRead(lead) && isWaiting(lead) ? lead : undefined;
  const lastReadAt = notes
    .flatMap(({ readAt }) => readAt ?? [])
    .sort()
    .at(-1);
  const detail =
    unread > 0
      ? `${formatDay(night)}, ${countWords(notes.length, "note")}.${waits ? ` ${waits.thing ?? "One"} can’t wait.` : ""}`
      : `${capitalize(countWords(notes.length, "note"))}, and you’ve read ${notes.length === 1 ? "it" : "every one"}.${lastReadAt ? ` The last at ${getTime(lastReadAt)}.` : ""}`;

  return (
    <Layout
      title={
        notes.length === 0
          ? "Nobody wrote anything last night."
          : unread === 0
            ? "That’s all of it."
            : `${capitalize(inWords(unread))} you haven’t read`
      }
      detail={
        notes.length === 0 ? "It was quiet, or the tablet is flat." : detail
      }
      aside={
        <>
          {broken.length > 0 && (
            <Short title="Still broken">
              {broken.map(({ id, title, thing, next }) => (
                <li key={id} className="py-3">
                  <SiteLink href={to(`/notes/${id}`)} className={linkClass}>
                    {thing ?? title}
                  </SiteLink>
                  {next && (
                    <p className="text-sm text-pretty wrap-anywhere text-muted-foreground">
                      {next}
                    </p>
                  )}
                </li>
              ))}
            </Short>
          )}
          {on.length > 0 && (
            <Short title="On today">
              {on.map(({ person, from, until }) => (
                <li
                  key={person.id}
                  className="flex flex-wrap justify-between gap-x-4 py-3"
                >
                  <span className="wrap-anywhere">
                    {getFirstName(person.name)}
                  </span>
                  <span className="text-muted-foreground">
                    {from} to {until}
                  </span>
                </li>
              ))}
            </Short>
          )}
        </>
      }
    >
      {shown.length > 0 && (
        <InboxList
          label="From the night"
          hideLabel
          items={shown.map((note) => ({
            id: note.id,
            title: note.title,
            text: note.text,
            time: getTime(note.writtenAt),
            dateTime: note.writtenAt,
            detail: getDetail(note, me.id),
            href: to(`/notes/${note.id}`),
            isRead: note.readAt !== undefined,
            isLead: note.id === order.leadId,
            actions: note.id === order.leadId && (
              <>
                <RingLink
                  person={note.for}
                  meId={me.id}
                  size="sm"
                  className="h-9 pointer-coarse:h-11"
                />
                <SiteLink
                  href={to(`/notes/${note.id}`)}
                  aria-label={`Open, ${note.title}`}
                  className={getButtonClass({
                    variant: "ghost",
                    size: "sm",
                    className: "h-9 pointer-coarse:h-11",
                  })}
                >
                  Open
                </SiteLink>
              </>
            ),
          }))}
          onRead={read}
          errorText={isReadOnly ? "Not saved." : undefined}
          linkComponent={SiteLink}
          className="py-0"
        />
      )}
      {rest > 0 && (
        <p className="mt-4 px-4 md:px-8">
          <SiteLink href={to("/notes")} className={linkClass}>
            {countWords(rest, "more", "more")} from last night
          </SiteLink>
        </p>
      )}
    </Layout>
  );
}

const linkClass =
  "relative rounded-sm font-medium wrap-anywhere underline decoration-border underline-offset-4 transition-colors duration-(--duration) ease-(--ease) hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:duration-150 pointer-coarse:after:absolute pointer-coarse:after:-inset-x-2 pointer-coarse:after:-inset-y-2.5";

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
  const { to } = useApp();
  return (
    <>
      <PageHeader
        title={title}
        detail={detail}
        actions={
          <SiteLink
            href={to("/notes/new")}
            className={getButtonClass({
              variant: "outline",
              className: "max-md:hidden",
            })}
          >
            Leave a note
          </SiteLink>
        }
      />
      <div className="grid gap-x-14 gap-y-10 pb-10 md:pb-16 xl:grid-cols-[minmax(0,46.5rem)_18.75rem]">
        <div className="min-w-0">{children}</div>
        <div className="grid content-start gap-x-14 gap-y-8 px-4 max-xl:max-w-[46.5rem] md:grid-cols-2 md:px-8 xl:grid-cols-1 xl:px-0">
          {aside}
        </div>
      </div>
      {/* Where the thumb is. */}
      <div className="sticky bottom-0 z-10 border-t border-border bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <SiteLink
          href={to("/notes/new")}
          className={getButtonClass({
            variant: "outline",
            className: "h-11 w-full",
          })}
        >
          Leave a note
        </SiteLink>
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
  return (
    <Layout
      title={<Skeleton label="Loading">Four you haven’t read</Skeleton>}
      detail={<Skeleton>Sunday 13 June, five notes.</Skeleton>}
      aside={
        <Short title="On today">
          {["one", "two"].map((key) => (
            <li key={key} className="py-3">
              <Skeleton lines={1} />
            </li>
          ))}
        </Short>
      }
    >
      <InboxList
        label="From the night"
        hideLabel
        items={[]}
        state="loading"
        className="py-0"
      />
    </Layout>
  );
}
