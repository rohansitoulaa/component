"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { NoteFormState } from "../../lib/changes";
import type { HistoryItem, Me, NoteChange, Result } from "../../lib/data/types";
import { toast } from "@/library/toast/toast";

/** Everything the pages can do. The app puts the server's actions in here. */
export type Actions = {
  markRead(ids: string[]): Promise<Result<void>>;
  addAnswer(id: string, text: string): Promise<Result<HistoryItem>>;
  change(id: string, change: NoteChange): Promise<Result<void>>;
  throwAway(ids: string[]): Promise<Result<void>>;
  bringBack(ids: string[]): Promise<Result<void>>;
  /** Leads to the new note, or gives back what was wrong. */
  sendNote(state: NoteFormState, form: FormData): Promise<NoteFormState>;
};

export type Go = (
  href: string,
  options?: { replace?: boolean; scroll?: boolean },
) => void;

export type AppValue = {
  /** Who is signed in. */
  me: Me;
  actions: Actions;
  /** Goes to an address without a link. */
  go: Go;
  /** Asks for the page's data again. */
  refresh: () => void;
  /** Whether there is a way back from it. */
  canThrowAway: boolean;
  /** Goes before every path, for an app that isn't at the root. */
  base: string;
};

const Context = createContext<AppValue | null>(null);

/** An action that never got to the server is an answer like any other. */
function catchAll<Given extends unknown[], T>(
  act: (...given: Given) => Promise<Result<T>>,
) {
  return async (...given: Given): Promise<Result<T>> => {
    try {
      return await act(...given);
    } catch {
      return { ok: false, problem: "failed" };
    }
  };
}

export function AppProvider({
  value,
  children,
}: {
  value: AppValue;
  children: ReactNode;
}) {
  // The same object until something in it changes. A new one would draw a page
  // again that is still waiting for its scripts, and empty its fields.
  const given = useMemo((): AppValue => {
    const { actions } = value;
    return {
      ...value,
      actions: {
        markRead: catchAll(actions.markRead),
        addAnswer: catchAll(actions.addAnswer),
        change: catchAll(actions.change),
        throwAway: catchAll(actions.throwAway),
        bringBack: catchAll(actions.bringBack),
        // As it is, or its form wouldn't work before the scripts have loaded.
        sendNote: actions.sendNote,
      },
    };
  }, [value]);
  return <Context value={given}>{children}</Context>;
}

export function useApp() {
  const value = useContext(Context);
  if (!value) throw new Error("This belongs inside AppFrame.");
  return { ...value, to: (path: string) => value.base + path };
}

/** Says why something wasn't saved, and what is still the way it was. */
export function sayProblem(
  result: Result<unknown>,
  still: string,
  again?: () => void,
) {
  if (result.ok) return;
  switch (result.problem) {
    case "read-only":
      // The same one again, however many buttons are tried.
      toast("This is example data, so nothing was saved.", { id: "read-only" });
      break;
    case "not-allowed":
      toast.error(still, { description: "That isn’t yours to change." });
      break;
    case "signed-out":
      toast.error(still, { description: "You’ve been signed out." });
      break;
    default:
      toast.error(still, {
        description: "That didn’t get through.",
        action: again && { label: "Again", onClick: again },
      });
  }
}
