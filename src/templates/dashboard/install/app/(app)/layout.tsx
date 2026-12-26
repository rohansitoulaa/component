import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { AppFrame } from "../../components/app/app-frame";
import { NoAnswer, SignedOut } from "../../components/app/page-problem";
import {
  addAnswer,
  bringBack,
  change,
  deleteThrownAway,
  find,
  findNotes,
  invite,
  markRead,
  saveSettings,
  sendNote,
  throwAway,
} from "../../lib/actions";
import { api, has } from "../../lib/data/index";
import { setup } from "../../lib/setup";
import { signOut } from "../../lib/sign-in";
import { texts } from "../../lib/texts";

const actions = {
  addAnswer,
  bringBack,
  change,
  deleteThrownAway,
  find,
  findNotes,
  invite,
  markRead,
  saveSettings,
  sendNote,
  throwAway,
  signOut: setup.signIn === "own" ? signOut : undefined,
};

/* This doesn't decide who may see a page: a layout isn't drawn again when
   somebody goes on to the next one. Every question at the door does. */

export default async function Layout({ children }: { children: ReactNode }) {
  // Drawn for each visit. The build makes nothing that belongs to a person.
  await connection();
  return (
    <>
      {/* The pages come in piece by piece, and that takes scripts. */}
      <noscript>
        <p className="px-4 py-3 md:px-8">{texts.frame.noScripts}</p>
      </noscript>
      <Suspense fallback={<AppFrame />}>
        <Frame>{children}</Frame>
      </Suspense>
    </>
  );
}

async function Frame({ children }: { children: ReactNode }) {
  const me = await api.getMe();
  if (!me.ok) return me.problem === "signed-out" ? <SignedOut /> : <NoAnswer />;
  return (
    <AppFrame
      me={me.data}
      // Not waited for. The menu gets its numbers when they are there.
      counts={has.getCounts ? api.getCounts() : undefined}
      actions={actions}
      has={has}
    >
      {children}
    </AppFrame>
  );
}
