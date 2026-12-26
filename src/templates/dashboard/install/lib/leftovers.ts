import {
  findMadeUp,
  findPlaces,
  type Leftover,
} from "@/templates/shared/lib/find-leftovers";
import { app } from "./app";
import { login, own } from "./data/own";
import { leftOut, notBuilt } from "./data/refuse";
import { findUnused, readLines } from "./read-lines";
import type { Setup } from "./setup";
import { findMistakes } from "./statuses";

/* What is still made up, not built or not protected. `npm run build` prints it.
   To look for them, this file has to name the names and words of the example
   itself, and it isn't searched. */

/** Nobody else is called that. */
const names = ["Leftnote", "Alder Street", "Odile", "Reyes"];
/** These can be real ones too. */
const maybe = ["Marcus", "Priya", "Tomas"];
/** What the example is about. Only where words for people are. */
const words =
  "night nights note notes kitchen kitchens freezer oven dough mixer rye broken tablet".split(
    " ",
  );
const withWords = ["lib/app.ts", "lib/texts.ts", "components/app/note-row.tsx"];

const exampleFile = "lib/data/example.ts";
/** The example goes as a whole. The others are what looks for the rest. */
const leaveOut = [exampleFile, "lib/leftovers.ts", "lib/find-leftovers.ts"];
const isLookedAt = (place: string) =>
  !leaveOut.some((file) => place.includes(file));

function findNames(lines: Record<string, string>, words: string[]) {
  return words.flatMap((word) => {
    const places = findPlaces(lines, (line) =>
      new RegExp(`\\b${word}\\b`, "i").test(line),
    );
    return places ? [`"${word}" is still in ${places}`] : [];
  });
}

/** Only what is between quotes: a name in the code is nobody's business. */
const getSaid = (line: string) =>
  /^\s*(\/?\*|\/\/|import )/.test(line)
    ? ""
    : (
        line
          .replaceAll(/\$\{[^{}]*\}|\w<[^<>]*>/g, "")
          .match(/"[^"]*"|`[^`]*`?/g) ?? []
      ).join(" ");

/** One line for all of them, with the places of each. */
function findWords(lines: Record<string, string>) {
  const said = Object.fromEntries(
    Object.entries(lines)
      .filter(([place]) => withWords.some((file) => place.includes(file)))
      .map(([place, line]) => [place, getSaid(line)]),
  );
  return findNames(said, words);
}

const getMissing = (functions: object) =>
  Object.entries(functions).flatMap(([name, does]) =>
    does === notBuilt ? [name] : [],
  );

/** What has to go before real people are in it comes first. */
export function getLeftovers(
  { data, signIn }: Setup,
  {
    files = readLines(),
    api = own,
    unused = findUnused(),
    mistakes = findMistakes(app),
  } = {},
): Leftover[] {
  const places = Object.entries(files);
  const lines = Object.fromEntries(
    places.filter(([place]) => isLookedAt(place)),
  );
  const missing = getMissing(api).filter((name) => name !== "bringBack");
  const missingLogin = signIn === "own" ? getMissing(login) : [];
  const standIn = findPlaces(lines, (line) =>
    /^(?!\s*\*).*\btryAs\(\)/.test(line),
  );
  /** Without these there is no app. */
  const needed = (["getMe", "getNotes", "getNote"] as const).filter(
    (name) => api[name] === leftOut,
  );
  const has = [
    data === "example" && "The data is made up: `data` in lib/setup.ts",
    signIn === "none" && "Nobody checks who opens it: `signIn` in lib/setup.ts",
    ...mistakes.map((mistake) => `lib/app.ts: ${mistake}`),
    standIn &&
      `No login yet: \`tryAs\` stands in for it in ${standIn}, and in a production build it knows nobody`,
    needed.length > 0 &&
      `Can't be left out in lib/data/own.ts: ${needed.join(", ")}`,
    missing.length > 0 &&
      `Not built yet in lib/data/own.ts: ${missing.join(", ")}`,
    missingLogin.length > 0 &&
      `Not built yet for signing in, in lib/data/own.ts: ${missingLogin.join(", ")}`,
    ...findNames(lines, names),
    ...findMadeUp(lines).map(({ text }) => text),
  ];
  const look = [
    // The app can never see whether that is so, and it stays on the list.
    signIn === "elsewhere" &&
      "Something in front of this app has to let only the right people through. If it doesn't, everybody can read everything: `signIn` in lib/setup.ts",
    places.some(([place]) => place.includes(exampleFile)) &&
      `${exampleFile} is still there`,
    api.bringBack === notBuilt &&
      '`bringBack` in lib/data/own.ts isn\'t built, so "Throw away" is on no page',
    ...findNames(lines, maybe),
    ...findWords(lines),
    unused.length > 0 && `Nothing uses ${unused.join(", ")}`,
  ];
  const toLeftovers = (texts: (string | false | undefined)[], hides: boolean) =>
    texts
      .filter((text) => typeof text === "string")
      .map((text) => ({ text, hides }));
  return [...toLeftovers(has, true), ...toLeftovers(look, false)];
}
