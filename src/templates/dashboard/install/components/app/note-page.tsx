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
  NoteWithHistory,
  Result,
} from "../../lib/data/types";
import { formatDate } from "../../lib/dates";
import { may } from "../../lib/may";
import { getNotePath, getNotesPath } from "../../lib/query";
import {
  findKind,
  getStatus,
  getStep,
  getStatusIn,
  hasStatus,
  isFinished,
} from "../../lib/statuses";
import { texts } from "../../lib/texts";
import { getFirstName, joinWords, maxWords } from "../../lib/words";
import { sayProblem, useApp } from "./app-context";
import { PageHeader } from "./app-frame";
import { getChoices } from "./choices";
import { getFacts, getStory } from "./note-row";
import { getDay, getNightName, getTime } from "./note-words";
import { PageProblem } from "./page-problem";
import { RingLink } from "./ring-link";
import { headClass, linkClass } from "./styles";
import { useDoubleTap, useStatus } from "./use-status";

const { one: words, list: labels, pages } = texts;
const unsure = `${texts.why.noAnswer} ${texts.why.unsure}`;

export function NotePage({ result }: { result?: Result<NoteWithHistory> }) {
  if (!result) return <Waiting />;
  if (!result.ok)
    return <PageProblem title={texts.pages.one} problem={result.problem} />;
  // Another note starts over: nothing typed for one ends up in the next.
  return <OneNote key={result.data.note.id} {...result.data} />;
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
  const { history, before = [], people, now } = data;
  const { me, actions, to, has, whenOnline } = useApp();
  const [, startChange] = useTransition();
  /** What was chosen shows at once, and goes back if it didn't get through. */
  const [note, setNote] = useOptimistic(data.note);
  const isUnread = has.markRead && data.note.readAt === undefined;
  const saveStatus = useStatus();
  /** The button says the next status at once, so a second tap would skip one. */
  const isSecondTap = useDoubleTap();
  const isSecondSave = useDoubleTap();
  const [readFailed, setReadFailed] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  /** Kept while the page is open, so closing the window loses nothing. `from`
      is what it said when they began. */
  const [draft, setDraft] = useState<{ words: string; from: string }>();
  const [error, setError] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);
  /** Until there is a connection. Closing the window takes it back. */
  const [waiting, setWaiting] = useState<AbortController>();
  /** The last answer was sent, and nobody knows whether it arrived. */
  const [isUnsure, setIsUnsure] = useState(false);
  const more = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  // Opening it counts as reading it. It is said once, also when the page comes
  // again and the note still isn't marked.
  const { id } = note;
  const { markRead } = actions;
  const isSaid = useRef(false);
  useEffect(() => {
    if (!isUnread || isSaid.current) return;
    isSaid.current = true;
    markRead([id]).then((result) => {
      if (!result.ok && result.problem !== "read-only") setReadFailed(true);
    });
  }, [id, isUnread, markRead]);

  const entries = history.map(toEntry);
  if (isUnread) {
    // It has its line from the start, so nothing moves when it is saved.
    entries.push(
      toEntry({
        id: `${id}-read-${me.id}`,
        at: now,
        text: readFailed ? words.notRead : words.getRead(getFirstName(me.name)),
        isSystem: true,
      }),
    );
  }

  // Where nobody knows who wrote it, nobody has notes of their own.
  const writer = has.getWriters ? note.by?.id : undefined;
  const mayChange = has.change && may(me, "change", writer);
  const mayThrowAway = has.throwAway && may(me, "throw-away", writer);
  const isAway = note.thrownAwayAt !== undefined;
  const isOnItsWay = has.change && !isAway && hasStatus(note);
  const status = getStatus(note);
  const step = getStep(note);
  const kind = findKind(note.kind);
  const nobody = app.who.for?.nobody ?? texts.frame.everybody;

  function change(next: NoteChange, still: string) {
    startChange(async () => {
      const { kind, for: forWhom } = next;
      setNote((before) => ({
        ...before,
        ...(kind && { kind, status: getStatusIn(kind, before) }),
        ...(forWhom !== undefined && {
          for: people.find((person) => person.id === forWhom),
        }),
      }));
      const result = await actions.change(id, next);
      if (!result.ok) sayProblem(result, still, () => change(next, still));
    });
  }

  function goTo(to: string, from: string, isUndo = false) {
    startChange(async () => {
      setNote((before) => ({ ...before, status: to }));
      await saveStatus(
        note,
        { from, to },
        {
          onUndo: isUndo ? undefined : () => goTo(from, to, true),
          onAgain: () => goTo(to, from, isUndo),
        },
      );
    });
  }

  function press(to?: string) {
    const isSecond = isSecondTap();
    if (to && to !== note.status && !isSecond) goTo(to, note.status);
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
        const still = isBack ? words.stillAway : words.stillHere;
        sayProblem(result, still, () => move(isBack));
      } else if (!isBack) {
        toast(words.thrownAway, {
          action: { label: labels.undo, onClick: () => move(true) },
        });
      }
    });
  }

  /** What it says now, and whether that isn't what the draft began with. */
  const current = joinWords(data.note);
  const isOld = draft !== undefined && draft.from !== current;

  function closeWords() {
    waiting?.abort();
    setIsEditing(false);
  }

  async function saveWords() {
    if (isSaving || waiting) return;
    if (!draft) return closeWords();
    const controller = new AbortController();
    setWaiting(controller);
    const mayGo = await whenOnline(controller.signal);
    setWaiting(undefined);
    if (!mayGo) return;
    setIsSaving(true);
    const result = await actions.change(id, {
      words: draft.words,
      // Once the other words stand there, they mean to write over those.
      from: { words: isOld ? current : draft.from },
    });
    setIsSaving(false);
    // The button may say something else now. A tap for the old one is too late.
    isSecondSave();
    if (result.ok) {
      setDraft(undefined);
      setError(undefined);
      setIsEditing(false);
      return;
    }
    setError(
      result.fields?.words ??
        (result.problem === "read-only"
          ? texts.why["read-only"]
          : result.problem === "unsure"
            ? unsure
            : result.problem === "moved"
              ? texts.why.moved
              : words.notSaved),
    );
  }

  const menu = [
    ...(mayChange && !isAway
      ? [{ label: words.change, onSelect: () => setIsEditing(true) }]
      : []),
    ...(mayThrowAway && !isAway
      ? [{ label: labels.throwAway, onSelect: () => move(false) }]
      : []),
  ];

  return (
    <>
      <PageHeader
        title={note.title}
        detail={isAway ? words.thrownAway : getStory(data, me.id)}
        headClassName={headClass}
        breadcrumbs={[
          { label: pages.list, href: to(getNotesPath()) },
          { label: note.title, href: to(getNotePath(id)) },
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
            {isOnItsWay && step && (
              <Button
                className="max-md:h-11"
                variant={isFinished(note) ? "outline" : "primary"}
                onClick={() => press(step.to)}
              >
                {step.label}
              </Button>
            )}
            {isAway && mayThrowAway && (
              <Button className="max-md:h-11" onClick={() => move(true)}>
                {words.bringBack}
              </Button>
            )}
            {menu.length > 0 && (
              <Menu
                align="end"
                trigger={
                  <IconButton
                    ref={more}
                    variant="outline"
                    label={words.more}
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
            {app.who.for && (
              <Detail label={app.who.for.label} isStacked>
                {mayChange && !isAway ? (
                  <Select
                    size="sm"
                    name="for"
                    aria-label={app.who.for.label}
                    className={selectClass}
                    options={getChoices(people, me.id)}
                    value={note.for?.id ?? "all"}
                    onValueChange={(value) =>
                      change(
                        {
                          for: value === "all" ? null : value,
                          from: { for: note.for?.id ?? null },
                        },
                        words.getStillFor(
                          note.for ? getFirstName(note.for.name) : nobody,
                        ),
                      )
                    }
                  />
                ) : (
                  (note.for?.name ?? nobody)
                )}
              </Detail>
            )}
            {hasStatus(note) && (
              <Detail label={labels.status} isStacked>
                {isOnItsWay ? (
                  <Select
                    size="sm"
                    name="status"
                    aria-label={labels.status}
                    className={selectClass}
                    options={app.statuses.map(({ id, label }) => ({
                      value: id,
                      label,
                    }))}
                    value={note.status}
                    onValueChange={(value) => press(value ?? undefined)}
                  />
                ) : isAway ? (
                  labels.thrownAway
                ) : (
                  status.label
                )}
              </Detail>
            )}
          </>
        }
        rest={
          <>
            {kind && (
              <Detail label={labels.kind}>
                {mayChange && !isAway ? (
                  <Select
                    size="sm"
                    name="kind"
                    aria-label={labels.kind}
                    className={selectClass}
                    options={app.kinds.map(({ id, label }) => ({
                      value: id,
                      label,
                    }))}
                    value={kind.id}
                    onValueChange={(value) =>
                      value &&
                      value !== kind.id &&
                      change(
                        { kind: value, from: { kind: kind.id } },
                        words.getStillUnder(kind.label),
                      )
                    }
                  />
                ) : (
                  kind.label
                )}
              </Detail>
            )}
            {getFacts(note).map(({ label, value }) => (
              <Detail key={label} label={label}>
                {value}
              </Detail>
            ))}
            {/* There from the start, so nothing moves once this one counts. */}
            {has.markRead && note.readBy && (
              <Detail label={words.readBy}>
                {note.readBy.length > 0 ? (
                  <AvatarGroup
                    size="sm"
                    people={note.readBy.map(({ person }) => person)}
                  />
                ) : (
                  words.nobodyYet
                )}
              </Detail>
            )}
          </>
        }
        before={
          before.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold">{words.before}</h2>
              <ul className="mt-2 divide-y divide-border border-y border-border">
                {before.map((other) => (
                  <li key={other.id} className="py-3">
                    <SiteLink
                      href={to(getNotePath(other.id))}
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
          label={words.history}
          emptyText={words.empty}
          fieldLabel={words.answer}
          addLabel={words.addAnswer}
          className="py-0"
          entries={entries}
          closedText={isAway && words.closed}
          failedText={isUnsure ? unsure : texts.why.failed}
          onAdd={
            !has.addAnswer
              ? undefined
              : async (text, key) => {
                  const result = await actions.addAnswer(id, text, key);
                  if (result.ok) return toEntry(result.data);
                  setIsUnsure(result.problem === "unsure");
                  // The entry says that it isn't saved. This says why.
                  if (!["failed", "unsure"].includes(result.problem))
                    sayProblem(result, words.notAdded);
                  throw new Error(result.problem);
                }
          }
        />
      </Layout>
      <Dialog
        open={isEditing}
        onOpenChange={(open) => (open ? setIsEditing(true) : closeWords())}
        dismissible={!isSaving}
        finalFocus={more}
        title={words.change}
        actions={
          <>
            <Button variant="outline" data-close disabled={isSaving}>
              {words.cancel}
            </Button>
            <Button
              loading={isSaving || waiting !== undefined}
              onClick={() => {
                if (!isSecondSave()) saveWords();
              }}
            >
              {isOld ? words.putMine : words.save}
            </Button>
          </>
        }
      >
        <div role="status">
          {isOld && (
            <div className="mb-5">
              <p>{words.changed}</p>
              <p
                // It scrolls, and not everybody has a wheel.
                tabIndex={0}
                className="mt-2 max-h-40 overflow-y-auto rounded-lg border border-border px-3 py-2 wrap-anywhere whitespace-pre-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {current}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2 max-md:h-11"
                onClick={() => {
                  setDraft(undefined);
                  setError(undefined);
                  field.current?.focus();
                }}
              >
                {words.takeTheirs}
              </Button>
            </div>
          )}
        </div>
        <TextArea
          ref={field}
          name="words"
          aria-label={words.words}
          hint={words.wordsHint}
          // The words over it say that already.
          error={isOld && error === texts.why.moved ? undefined : error}
          minRows={4}
          maxLength={maxWords}
          value={draft?.words ?? current}
          onChange={({ target: { value } }) => {
            const from = draft?.from ?? current;
            setDraft(
              value === from && !isOld ? undefined : { words: value, from },
            );
          }}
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
      <div className="min-w-0 max-xl:max-w-[46.5rem] xl:col-start-1 xl:row-span-3 xl:row-start-1">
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
        title={<Skeleton label={texts.loading}>{words.waitingTitle}</Skeleton>}
        detail={<Skeleton>{words.waitingDetail}</Skeleton>}
        headClassName={headClass}
        actions={<Skeleton shape="block" className="h-11 md:h-10 md:w-56" />}
      />
      <Layout
        first={
          <>
            {app.who.for && (
              <Detail label={app.who.for.label} isStacked>
                <Skeleton shape="block" className="h-11 max-w-52 md:h-9" />
              </Detail>
            )}
            <Detail label={labels.status} isStacked>
              <Skeleton shape="block" className="h-11 max-w-52 md:h-9" />
            </Detail>
          </>
        }
        rest={
          app.kinds.length > 0 && (
            <Detail label={labels.kind}>
              <Skeleton lines={1} />
            </Detail>
          )
        }
      >
        <div className="grid gap-4 px-4 md:px-8">
          <h2 className="text-lg font-semibold">{words.history}</h2>
          {["one", "two", "three"].map((key) => (
            <Skeleton key={key} lines={2} />
          ))}
        </div>
      </Layout>
    </>
  );
}
