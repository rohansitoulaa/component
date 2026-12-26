"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Button, getButtonClass } from "@/library/button/button";
import { Dialog } from "@/library/dialog/dialog";
import type { NoteFormState } from "../../lib/changes";
import type {
  Found,
  HistoryItem,
  Me,
  NoteChange,
  NotePage,
  NoteQuery,
  Result,
  SettingsValues,
} from "../../lib/data/types";
import type { Has } from "../../lib/data/has";
import { texts } from "../../lib/texts";
import { toast } from "@/library/toast/toast";
import { saySlow } from "./say-slow";
import { useConnection } from "./use-connection";

/** Everything the pages can do. The app puts the server's actions in here. */
export type Actions = {
  /** Only asked with `searchInAddress: false`. */
  findNotes(query: NoteQuery): Promise<Result<NotePage>>;
  /** For the search that opens with Ctrl K. */
  find(words: string): Promise<Result<Found>>;
  markRead(ids: string[]): Promise<Result<void>>;
  addAnswer(
    id: string,
    text: string,
    key?: string,
  ): Promise<Result<HistoryItem>>;
  change(id: string, change: NoteChange): Promise<Result<void>>;
  throwAway(ids: string[]): Promise<Result<void>>;
  bringBack(ids: string[]): Promise<Result<void>>;
  deleteThrownAway(count: number): Promise<Result<void>>;
  saveSettings(group: string, values: SettingsValues): Promise<Result<void>>;
  invite(email: string, role: string): Promise<Result<void>>;
  /** Leads to the new note, or gives back what was wrong. */
  sendNote(state: NoteFormState, form: FormData): Promise<NoteFormState>;
  /** Only with a login service. */
  signOut?(): Promise<Result<void>>;
};

export type Go = (
  href: string,
  options?: { replace?: boolean; scroll?: boolean },
) => void;

type AppValue = {
  /** Who is signed in. */
  me: Me;
  actions: Actions;
  /** Goes to an address without a link. */
  go: Go;
  /** Asks for the page's data again. */
  refresh: () => void;
  /** What the data can answer. The rest is on no page. */
  has: Has;
  /** Goes before every path, for an app that isn't at the root. */
  base: string;
};

type Given = AppValue & {
  /** Yes at once, or when the connection is back. No once the signal is aborted. */
  whenOnline: (signal?: AbortSignal) => Promise<boolean>;
  /** Opens the window that says so. */
  onSignedOut: () => void;
  /** Searched for in the bar, and kept out of the address. The list takes it. */
  searched?: string;
  onSearched: (words?: string) => void;
};

const Context = createContext<Given | null>(null);
/** By itself, because it changes, and nothing but one line has to follow. */
const OnlineContext = createContext(true);

export function AppProvider({
  value,
  isOnline: given,
  children,
}: {
  value: AppValue;
  /** The browser says it, unless something else has to. */
  isOnline?: boolean;
  children: ReactNode;
}) {
  const { isOnline, whenOnline, checkOnline } = useConnection(given);
  const [isSignedOut, setIsSignedOut] = useState(false);
  const [searched, onSearched] = useState<string>();

  // The same object until something in it changes. A new one would draw a page
  // again that is still waiting for its scripts, and empty its fields.
  const all = useMemo((): Given => {
    const { actions } = value;

    /** An action that never got to the server is an answer like any other. */
    function wrap<Sent extends unknown[], T>(
      act: (...sent: Sent) => Promise<Result<T>>,
      { isSlowSaid = false, canWait = true, isQuestion = false } = {},
    ) {
      return async (...sent: Sent): Promise<Result<T>> => {
        if (!canWait && !checkOnline()) {
          return { ok: false, problem: "offline" };
        }
        await whenOnline();
        try {
          const acting = act(...sent);
          const result = await (isSlowSaid ? saySlow(acting) : acting);
          if (!result.ok && result.problem === "signed-out")
            setIsSignedOut(true);
          return result;
        } catch {
          // It was on its way, and nobody can say how far it got.
          return { ok: false, problem: isQuestion ? "failed" : "unsure" };
        }
      };
    }

    return {
      ...value,
      whenOnline,
      onSignedOut: () => setIsSignedOut(true),
      searched,
      onSearched,
      actions: {
        ...actions,
        findNotes: wrap(actions.findNotes, { isQuestion: true }),
        // It says so in the search itself, which doesn't wait either.
        find: wrap(actions.find, { isQuestion: true, canWait: false }),
        markRead: wrap(actions.markRead),
        addAnswer: wrap(actions.addAnswer),
        change: wrap(actions.change, { isSlowSaid: true }),
        throwAway: wrap(actions.throwAway, {
          isSlowSaid: true,
          canWait: false,
        }),
        bringBack: wrap(actions.bringBack, { isSlowSaid: true }),
        deleteThrownAway: wrap(actions.deleteThrownAway, { canWait: false }),
        saveSettings: wrap(actions.saveSettings),
        invite: wrap(actions.invite),
        // `sendNote` as it is, or its form wouldn't work before the scripts
        // have loaded.
      },
    };
  }, [value, searched, whenOnline, checkOnline]);

  return (
    <Context value={all}>
      <OnlineContext value={isOnline}>{children}</OnlineContext>
      <Dialog
        open={isSignedOut}
        onOpenChange={setIsSignedOut}
        dismissible={false}
        size="sm"
        title={texts.frame.signedOut}
        description={texts.frame.signedOutDetail}
        actions={
          <>
            {/* This page can't know that it worked in the other tab. */}
            <Button variant="outline" data-close>
              {texts.frame.backIn}
            </Button>
            <a
              href={`${value.base}/sign-in`}
              target="_blank"
              className={getButtonClass()}
            >
              {texts.frame.signIn}
            </a>
          </>
        }
      />
    </Context>
  );
}

export function useApp() {
  const value = useContext(Context);
  if (!value) throw new Error("This belongs inside AppFrame.");
  return { ...value, to: (path: string) => value.base + path };
}

export const useIsOnline = () => useContext(OnlineContext);

/** Says why something wasn't saved, and what is still the way it was. */
export function sayProblem(
  result: Result<unknown>,
  still: string,
  again?: () => void,
) {
  if (result.ok) return;
  const { why } = texts;
  switch (result.problem) {
    case "read-only":
      // The same one again, however many buttons are tried.
      toast(why["read-only"], { id: "read-only" });
      break;
    case "not-allowed":
      toast.error(still, { description: why["not-allowed"] });
      break;
    case "signed-out":
      // The window over the page says why.
      toast.error(still);
      break;
    case "offline":
      toast.error(still, { description: why.offline });
      break;
    case "moved":
      // The page is asked again by itself.
      toast(why.moved);
      break;
    case "unsure":
      // Not `still`: that isn't known. And no button to do it twice.
      toast.error(why.noAnswer, { description: why.unsure });
      break;
    default:
      toast.error(still, {
        description: why.failed,
        action: again && { label: why.again, onClick: again },
      });
  }
}
