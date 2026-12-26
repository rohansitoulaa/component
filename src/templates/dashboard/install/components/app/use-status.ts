import { useRef } from "react";
import { toast } from "@/library/toast/toast";
import { app } from "../../lib/app";
import type { NoteRow } from "../../lib/data/types";
import { getStatus } from "../../lib/statuses";
import { texts } from "../../lib/texts";
import { sayProblem, useApp } from "./app-context";

/** A second tap within this time was meant for the button that was there. */
export const doubleTap = 600;

/** Whether a tap comes too soon after the last one to be meant. */
export function useDoubleTap() {
  const last = useRef(-doubleTap);
  return () => {
    const now = performance.now();
    const isSecond = now - last.current < doubleTap;
    last.current = now;
    return isSecond;
  };
}

const getPlace = (status: string) =>
  app.statuses.findIndex(({ id }) => id === status);

/** Saves another status of a row, and says how it went, with a way back. */
export function useStatus() {
  const { actions } = useApp();
  return async (
    note: NoteRow,
    { from, to }: { from: string; to: string },
    {
      onUndo,
      onAgain,
    }: {
      /** Left out when this is the way back already. */
      onUndo?: () => void;
      onAgain: () => void;
    },
  ) => {
    // The server only does it if the row is still where the page shows it.
    const result = await actions.change(note.id, {
      status: to,
      from: { status: from },
    });
    const name = texts.one.getName(note.title, note.thing);
    const say = (status: string) => getStatus({ ...note, status }).is;
    if (!result.ok)
      sayProblem(result, texts.one.getStill(name, say(from)), onAgain);
    else if (onUndo && getPlace(to) > getPlace(from))
      toast(texts.one.getNow(name, say(to)), {
        action: { label: texts.list.undo, onClick: onUndo },
      });
    return result.ok;
  };
}
