import { useRef, useState } from "react";
import { Button } from "@/library/button/button";
import { SiteLink } from "@/templates/shared/components/site/site-link";
import { app } from "../../lib/app";
import type { NoteRow } from "../../lib/data/types";
import { getNotePath, getNotesPath } from "../../lib/query";
import { getStep, isFinished } from "../../lib/statuses";
import { texts } from "../../lib/texts";
import { useApp } from "./app-context";
import { getYoursLine } from "./note-row";
import { linkClass } from "./styles";
import { useDoubleTap, useStatus } from "./use-status";

const words = texts.today;
const maxYours = 6;

type Moved = { row: NoteRow; from: string };

/**
 * What isn't finished and is for whoever is signed in. A row that they bring on
 * stays where it is, also when the page comes again without it.
 */
export function useYours(yours: NoteRow[]) {
  const save = useStatus();
  const [order] = useState(() => yours.map(({ id }) => id));
  /** Pressed here, and where each of them was before. */
  const [moved, setMoved] = useState<Record<string, Moved>>({});
  const there = new Map(yours.map((note) => [note.id, note]));

  /** What the server says counts, as soon as it isn't what it was before. */
  const get = (id: string) => {
    const [fresh, own] = [there.get(id), moved[id]];
    if (!own || (fresh && fresh.status !== own.from)) return fresh;
    return own.row;
  };
  const rows = [
    ...order,
    // Come in since. They go last, so nothing under a finger moves.
    ...yours.flatMap(({ id }) => (order.includes(id) ? [] : id)),
  ].flatMap((id) => get(id) ?? []);

  async function move(note: NoteRow, to: string, isUndo = false) {
    const from = note.status;
    const row = { ...note, status: to };
    const mine: Moved = { row, from };
    setMoved((all) => ({ ...all, [note.id]: mine }));
    const isSaved = await save(
      note,
      { from, to },
      {
        onUndo: isUndo ? undefined : () => move(row, from, true),
        onAgain: () => move(note, to, isUndo),
      },
    );
    if (isSaved) return;
    setMoved((all) => {
      // Something newer has been pressed since.
      if (all[note.id] !== mine) return all;
      return { ...all, [note.id]: { row: note, from: to } };
    });
  }

  return { rows, move, left: rows.filter((row) => !isFinished(row)).length };
}

/** What a day still asks of them, each with the button that brings it on. */
export function Yours({
  rows,
  day,
  onMove,
  className,
}: {
  rows: NoteRow[];
  day: string;
  onMove: (note: NoteRow, to: string) => void;
  className?: string;
}) {
  const { me, to, has } = useApp();
  /** All of them, without what is finished already where a page shows that. */
  const all = has.getPerson
    ? `/people/${me.id}`
    : app.who.for && getNotesPath({ for: me.id });
  const isMuch = rows.length > maxYours && Boolean(all);
  return (
    <section className={className}>
      <h2 className="text-lg font-semibold">{words.yours}</h2>
      <ul className="mt-2 divide-y divide-border border-y border-border">
        {(isMuch ? rows.slice(0, maxYours) : rows).map((note) => (
          <Row key={note.id} note={note} day={day} onMove={onMove} />
        ))}
        {isMuch && all && (
          <li className="py-3">
            <SiteLink href={to(all)} className={linkClass}>
              {words.getAllStill(rows.length)}
            </SiteLink>
          </li>
        )}
      </ul>
    </section>
  );
}

function Row({
  note,
  day,
  onMove,
}: {
  note: NoteRow;
  day: string;
  onMove: (note: NoteRow, to: string) => void;
}) {
  const { to, has } = useApp();
  /** The button says the next status at once, so a second tap would skip one. */
  const isSecondTap = useDoubleTap();
  const row = useRef<HTMLLIElement>(null);
  const isDone = isFinished(note);
  const step = has.change && !isDone ? getStep(note) : undefined;
  const line = getYoursLine(note, day);
  return (
    <li
      ref={row}
      tabIndex={-1}
      className="flex min-h-15 items-center gap-3 rounded-sm py-3 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <div className="min-w-0 grow">
        <SiteLink
          href={to(getNotePath(note.id))}
          className={`${linkClass} ${isDone ? "text-muted-foreground" : ""}`}
        >
          {note.title}
        </SiteLink>
        <p
          role="status"
          className="text-sm text-pretty wrap-anywhere text-muted-foreground empty:hidden"
        >
          {line}
        </p>
      </div>
      {step && (
        <Button
          size="sm"
          variant="outline"
          aria-label={`${step.label}, ${note.title}`}
          className="h-9 shrink-0 pointer-coarse:h-11"
          onClick={() => {
            if (isSecondTap()) return;
            // The last button goes, so the focus goes to the row before it does.
            if (isFinished({ ...note, status: step.to }))
              row.current?.focus({ preventScroll: true });
            onMove(note, step.to);
          }}
        >
          {step.label}
        </Button>
      )}
    </li>
  );
}
