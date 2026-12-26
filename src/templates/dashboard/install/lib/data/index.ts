import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { setup } from "../setup";
import type { Api } from "./api";
import { chooseApi } from "./door";
import { createExample, toApi } from "./example";
import { notBuilt, own } from "./own";

/* The only door to the data. Pages and actions never know what is behind it. */

/** A production build, so `npm start` on your own computer counts too. */
const isLive = process.env.NODE_ENV === "production";

if (setup.data === "own" && setup.signIn === "none") {
  console.warn(
    isLive
      ? "Nobody checks who opens this app, so it shows nothing. Set signIn in lib/setup.ts."
      : "Nobody checks who opens this app. On a live address it will show nothing until signIn is set in lib/setup.ts.",
  );
}

/** Kept while the files change under it, so a note doesn't vanish on saving. */
const kept = globalThis as { exampleNotes?: Api };

const chosen = chooseApi(setup, isLive, {
  example: () =>
    (kept.exampleNotes ??= toApi(createExample({ isReadOnly: isLive }))),
  own,
});

/** Asked for each visit. What belongs to a person is never made by the build. */
function whenAsked<Given extends unknown[], Answer>(
  ask: (...given: Given) => Promise<Answer>,
) {
  return async (...given: Given) => {
    await connection();
    return ask(...given);
  };
}

export const api: Api = {
  ...chosen,
  // Every page and the frame ask for this, and one answer does for all of them.
  getMe: cache(whenAsked(chosen.getMe)),
  getCounts: whenAsked(chosen.getCounts),
  getToday: whenAsked(chosen.getToday),
  getNotes: whenAsked(chosen.getNotes),
  // Its page asks for it, and so does the title of the tab.
  getNote: cache(whenAsked(chosen.getNote)),
  getPeople: whenAsked(chosen.getPeople),
  getPerson: cache(whenAsked(chosen.getPerson)),
  getWeek: whenAsked(chosen.getWeek),
  getSettings: whenAsked(chosen.getSettings),
};

/** Without a way back, nothing may be thrown away. */
export const canThrowAway = chosen.bringBack !== notBuilt;
