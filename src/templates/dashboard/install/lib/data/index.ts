import "server-only";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { setup } from "../setup";
import type { Api } from "./api";
import { chooseData, createDoor } from "./door";
import { createExample, toApi, toData } from "./example";
import { notBuilt, own } from "./own";

/* The only door to the data. Pages and actions never know what is behind it. */

/** A production build, so `npm start` on your own computer counts too. */
const isLive = process.env.NODE_ENV === "production";

if (setup.data === "own" && setup.signIn === "none") {
  console.warn(
    isLive
      ? "Nobody checks who opens this app, so it shows nothing. Set signIn in lib/setup.ts."
      : "Nobody checks who opens this app, and everybody on your network can. Start it with `npm run dev -- -H 127.0.0.1`. On a live address it will show nothing until signIn is set in lib/setup.ts.",
  );
}

/** Kept while the files change under it, so a note doesn't vanish on saving. */
const kept = globalThis as { exampleNotes?: Api };

const door = createDoor(
  chooseData(setup, isLive, {
    madeUp: () =>
      toData(
        (kept.exampleNotes ??= toApi(createExample({ isReadOnly: isLive }))),
      ),
    own,
  }),
  {
    // Every page and the frame ask for this, and one answer does for all of them.
    remember: (ask) =>
      cache(async () => {
        // What belongs to a person is asked for each visit, never by the build.
        await connection();
        return ask();
      }),
    rethrow: unstable_rethrow,
  },
);

export const api: Api = {
  ...door.api,
  // Its page asks for it, and so does the title of the tab.
  getNote: cache(door.api.getNote),
  getPerson: cache(door.api.getPerson),
};

/** The same for somebody whom `api.getMe` has just named. */
export const { as } = door;

/** Without a way back, nothing may be thrown away. */
export const canThrowAway =
  setup.data === "example" || own.bringBack !== notBuilt;
