"use client";

import {
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { AvatarGroup } from "@/library/avatar/avatar";
import { Button } from "@/library/button/button";
import { Dialog } from "@/library/dialog/dialog";
import { History, type HistoryEntry } from "@/library/history/history";
import { IconButton } from "@/library/icon-button/icon-button";
import { Menu } from "@/library/menu/menu";
import { Select } from "@/library/select/select";
import { Skeleton } from "@/library/skeleton/skeleton";
import { TextArea } from "@/library/text-area/text-area";
import { toast } from "@/library/toast/toast";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { app } from "../../lib/app";
import type {
  HistoryItem,
  NoteChange,
  NoteKind,
  NoteWithHistory,
  Result,
} from "../../lib/data/types";
import { formatDate, formatDay, getMonthName } from "../../lib/dates";
import { may } from "../../lib/may";
import { getFirstName, inWords, joinWords, maxWords } from "../../lib/words";
import { sayProblem, useApp } from "./app-context";
import { PageHeader } from "./app-frame";
import { getChoices } from "./note-form";
import { getDay, getNightName, getPeople, getTime } from "./note-words";
import { PageProblem } from "./page-problem";
import { RingLink } from "./ring-link";
import { linkClass } from "./styles";

export function NotePage({ result }: { result?: Result<NoteWithHistory> }) {
  if (!result) return <Waiting />;
  if (!result.ok) return <PageProblem title="Note" problem={result.problem} />;
  // Another note starts over: nothing typed for one ends up in the next.
  return <OneNote key={result.data.note.id} {...result.data} />;
}

/** "Third time since October. It was the door seal both times before." */
function getStory({ note, before }: NoteWithHistory, meId: string) {
  if (before.length === 0) {
    const day = formatDay(getDay(note.writtenAt));
    return `${getPeople(note, meId)}. ${day}, ${getTime(note.writtenAt)}.`;
  }
  const times =
    "Second Third Fourth Fifth Sixth Seventh Eighth Ninth Tenth".split(" ");
  const time = times[before.length - 1];
  const since = getMonthName(getDay(before[before.length - 1].writtenAt));
  const first = time
    ? `${time} time since ${since}.`
    : `It has been here ${before.length} times since ${since}.`;
  const [{ cause }] = before;
  if (!cause || before.some((other) => other.cause !== cause)) return first;
  const often =
    before.length === 1
      ? "last time"
      : before.length === 2
        ? "both times before"
        : `all ${inWords(before.length)} times before`;
  return `${first} It was ${cause} ${often}.`;
}

const toEntry = ({
  id,
  at,
  by,
  text,
  isSystem,
}: HistoryItem): HistoryEntry => ({
  id,
  time: getTime(at),
  dateTime: at,
  day: getNightName(at),
  who: by && getFirstName(by.name),
  text: isSystem ? text : <span className="whitespace-pre-line">{text}</span>,
  isSystem,
});

function OneNote(data: NoteWithHistory) {
  const { history, before, people, now } = data;
  const { me, actions, to, canThrowAway } = useApp();
  const [, startChange] = useTransition();
  /** What was chosen shows at once, and goes back if it didn't get through. */
  const [note, setNote] = useOptimistic(data.note);
  const isUnread = data.note.readAt === undefined;
  const [readFailed, setReadFailed] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  /** Kept while the page is open, so closing the window loses nothing. */
  const [draft, setDraft] = useState<string>();
  const [error, setError] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);
  const more = useRef<HTMLButtonElement>(null);

  // Opening it counts as reading it.
  const { id } = note;
  const { markRead } = actions;
  useEffect(() => {
    if (!isUnread) return;
    let isGone = false;
    markRead([id]).then((result) => {
      if (!isGone && !result.ok && result.problem !== "read-only")
        setReadFailed(true);
    });
    return () => {
      isGone = true;
    };
  }, [id, isUnread, markRead]);

  const entries = history.map(toEntry);
  if (isUnread) {
    // It has its line from the start, so nothing moves when it is saved.
    entries.push(
      toEntry({
        id: `${id}-read-${me.id}`,
        at: now,
        text: readFailed
          ? "It didn’t get through that you read it."
          : `${getFirstName(me.name)} read it.`,
        isSystem: true,
      }),
    );
  }

  const mayChange = may(me, "change", note.by.id);
  const mayThrowAway = canThrowAway && may(me, "throw-away", note.by.id);
  const isAway = note.thrownAwayAt !== undefined;
  const done = isAway ? undefined : app.kinds[note.kind].done;
  const name = note.thing ?? `“${note.title}”`;

  function change(next: NoteChange, still: string, said?: () => void) {
    startChange(async () => {
      const { kind, status, for: forWhom } = next;
      setNote((before) => ({
        ...before,
        ...(status && { status }),
        ...(kind && { kind, status: kind === "to-know" ? "done" : "open" }),
        ...(forWhom !== undefined && {
          for: people.find((person) => person.id === forWhom),
        }),
      }));
      const result = await actions.change(id, next);
      if (result.ok) said?.();
      else sayProblem(result, still, () => change(next, still, said));
    });
  }

  function setStatus(status: "open" | "done", isUndo = false) {
    change(
      { status },
      `${name} is still ${app.statuses[note.status].toLowerCase()}.`,
      () => {
        if (status === "open" || isUndo) return;
        toast(`${name} is ${note.kind === "broken" ? "fixed" : "done"}.`, {
          action: { label: "Undo", onClick: () => setStatus("open", true) },
        });
      },
    );
  }

  function move(isBack: boolean) {
    startChange(async () => {
      setNote((before) => ({
        ...before,
        thrownAwayAt: isBack ? undefined : now,
      }));
      const result = isBack
        ? await actions.bringBack([id])
        : await actions.throwAway([id]);
      if (!result.ok) {
        const still = isBack ? "It’s still thrown away." : "It’s still here.";
        sayProblem(result, still, () => move(isBack));
      } else if (!isBack) {
        toast("Thrown away. It stays for 30 days.", {
          action: { label: "Undo", onClick: () => move(true) },
        });
      }
    });
  }

  async function saveWords() {
    const words = draft ?? joinWords(note);
    setIsSaving(true);
    const result = await actions.change(id, { words });
    setIsSaving(false);
    if (result.ok) {
      setDraft(undefined);
      setError(undefined);
      setIsEditing(false);
      return;
    }
    setError(
      result.fields?.words ??
        (result.problem === "read-only"
          ? "This is example data, so nothing was saved."
          : "That didn’t get through. It’s all still here."),
    );
  }

  const menu = [
    ...(mayChange && !isAway
      ? [{ label: "Change the words", onSelect: () => setIsEditing(true) }]
      : []),
    ...(mayThrowAway && !isAway
      ? [{ label: "Throw away", onSelect: () => move(false) }]
      : []),
  ];

  return (
    <>
      <PageHeader
        title={note.title}
        detail={
          isAway ? "Thrown away. It stays for 30 days." : getStory(data, me.id)
        }
        breadcrumbs={[
          { label: "All notes", href: to("/notes") },
          { label: note.title, href: to(`/notes/${id}`) },
        ]}
        actions={
          <>
            {!isAway && (
              <RingLink
                person={note.for}
                meId={me.id}
                className="max-md:h-11"
              />
            )}
            {done && (
              <Button
                className="max-md:h-11"
                variant={note.status === "open" ? "primary" : "outline"}
                onClick={() =>
                  setStatus(note.status === "open" ? "done" : "open")
                }
              >
                {note.status === "open" ? done.label : done.undo}
              </Button>
            )}
            {isAway && mayThrowAway && (
              <Button className="max-md:h-11" onClick={() => move(true)}>
                Bring it back
              </Button>
            )}
            {menu.length > 0 && (
              <Menu
                align="end"
                trigger={
                  <IconButton
                    ref={more}
                    variant="outline"
                    label="More"
                    className="max-md:size-11 max-sm:grow-0!"
                  >
                    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden>
                      <path d="M5 11.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm5 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm5 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
                    </svg>
                  </IconButton>
                }
                items={menu}
              />
            )}
          </>
        }
      />
      <Layout
        first={
          <>
            <Detail label="For" isStacked>
              {mayChange && !isAway ? (
                <Select
                  size="sm"
                  aria-label="For"
                  className={selectClass}
                  options={getChoices(people, me.id)}
                  value={note.for?.id ?? "all"}
                  onValueChange={(value) =>
                    change(
                      { for: value === "all" ? null : value },
                      `It’s still for ${note.for ? getFirstName(note.for.name) : "everybody"}.`,
                    )
                  }
                />
              ) : (
                (note.for?.name ?? "Everybody")
              )}
            </Detail>
            {app.kinds[note.kind].done && (
              <Detail label="Status" isStacked>
                {isAway ? (
                  app.statuses["thrown-away"]
                ) : (
                  <Select
                    size="sm"
                    aria-label="Status"
                    className={selectClass}
                    options={(["open", "done"] as const).map((value) => ({
                      value,
                      label: app.statuses[value],
                    }))}
                    value={note.status}
                    onValueChange={(value) =>
                      value !== note.status &&
                      setStatus(value === "done" ? "done" : "open")
                    }
                  />
                )}
              </Detail>
            )}
          </>
        }
        rest={
          <>
            <Detail label="Kind">
              {mayChange && !isAway ? (
                <Select
                  size="sm"
                  aria-label="Kind"
                  className={selectClass}
                  options={Object.entries(app.kinds).map(
                    ([value, { label }]) => ({ value, label }),
                  )}
                  value={note.kind}
                  onValueChange={(value) =>
                    value !== note.kind &&
                    change(
                      { kind: value as NoteKind },
                      `It’s still under “${app.kinds[note.kind].label}”.`,
                    )
                  }
                />
              ) : (
                app.kinds[note.kind].label
              )}
            </Detail>
            <Detail label="Written">
              {formatDay(getDay(note.writtenAt), { short: true })},{" "}
              {getTime(note.writtenAt)} by {getFirstName(note.by.name)}
            </Detail>
            {/* There from the start, so nothing moves once this one counts. */}
            <Detail label="Read by">
              {note.readBy.length > 0 ? (
                <AvatarGroup
                  size="sm"
                  people={note.readBy.map(({ person }) => person)}
                />
              ) : (
                "Nobody yet"
              )}
            </Detail>
          </>
        }
        before={
          before.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold">It was here before</h2>
              <ul className="mt-2 divide-y divide-border border-y border-border">
                {before.map((other) => (
                  <li key={other.id} className="py-3">
                    <SiteLink
                      href={to(`/notes/${other.id}`)}
                      className={linkClass}
                    >
                      {formatDate(getDay(other.writtenAt))}
                    </SiteLink>
                    <p className="text-sm text-pretty wrap-anywhere text-muted-foreground">
                      {other.title}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )
        }
      >
        <History
          label="What happened"
          className="py-0"
          entries={entries}
          closedText={isAway && "Bring it back to add something."}
          onAdd={async (text, key) => {
            const result = await actions.addAnswer(id, text, key);
            if (result.ok) return toEntry(result.data);
            // The entry says that it isn't saved. This says why.
            if (result.problem !== "failed") sayProblem(result, "Not added.");
            throw new Error(result.problem);
          }}
        />
      </Layout>
      <Dialog
        open={isEditing}
        onOpenChange={setIsEditing}
        dismissible={!isSaving}
        finalFocus={more}
        title="Change the words"
        actions={
          <>
            <Button variant="outline" data-close disabled={isSaving}>
              Cancel
            </Button>
            <Button loading={isSaving} onClick={saveWords}>
              Save
            </Button>
          </>
        }
      >
        <TextArea
          aria-label="The note"
          hint="The first line is the title."
          error={error}
          minRows={4}
          maxLength={maxWords}
          value={draft ?? joinWords(note)}
          onChange={(event) => setDraft(event.target.value)}
        />
      </Dialog>
    </>
  );
}

const selectClass = "max-w-52 *:*:max-md:h-11";

function Detail({
  label,
  isStacked = false,
  children,
}: {
  label: string;
  /** Its name goes over it where two stand side by side. */
  isStacked?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`grid min-h-10 items-center gap-x-3 gap-y-1 xl:grid-cols-[5rem_minmax(0,1fr)] ${isStacked ? "" : "grid-cols-[5rem_minmax(0,1fr)]"}`}
    >
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-sm wrap-anywhere">{children}</dd>
    </div>
  );
}

/** The history, and what is known beside it. On a phone, who has it and whether
    it is done come first, and the rest comes last. */
function Layout({
  first,
  rest,
  before,
  children,
}: {
  first: ReactNode;
  rest: ReactNode;
  before?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-x-14 gap-y-6 pb-10 md:pb-16 xl:grid-cols-[minmax(0,46.5rem)_18.75rem] xl:grid-rows-[auto_auto_1fr]">
      <dl className="grid grid-cols-2 content-start gap-x-3 gap-y-2 px-4 max-xl:max-w-[46.5rem] md:px-8 xl:col-start-2 xl:row-start-1 xl:grid-cols-1 xl:px-0">
        {first}
      </dl>
      <div className="min-w-0 xl:col-start-1 xl:row-span-3 xl:row-start-1">
        {children}
      </div>
      <dl className="grid content-start gap-2 px-4 max-xl:max-w-[46.5rem] md:px-8 xl:col-start-2 xl:-mt-4 xl:px-0">
        {rest}
      </dl>
      {before && (
        <div className="px-4 max-xl:max-w-[46.5rem] md:px-8 xl:col-start-2 xl:mt-2 xl:px-0">
          {before}
        </div>
      )}
    </div>
  );
}

function Waiting() {
  return (
    <>
      <PageHeader
        title={<Skeleton label="Loading">Freezer two is up again.</Skeleton>}
        detail={
          <Skeleton>
            Third time since October. It was the same both times before.
          </Skeleton>
        }
        actions={<Skeleton shape="block" className="h-11 md:h-10 md:w-56" />}
      />
      <Layout
        first={
          <>
            <Detail label="For" isStacked>
              <Skeleton shape="block" className="h-11 max-w-52 md:h-9" />
            </Detail>
            <Detail label="Status" isStacked>
              <Skeleton shape="block" className="h-11 max-w-52 md:h-9" />
            </Detail>
          </>
        }
        rest={
          <Detail label="Kind">
            <Skeleton lines={1} />
          </Detail>
        }
      >
        <div className="grid gap-4 px-4 md:px-8">
          <h2 className="text-lg font-semibold">What happened</h2>
          {["one", "two", "three"].map((key) => (
            <Skeleton key={key} lines={2} />
          ))}
        </div>
      </Layout>
    </>
  );
}
