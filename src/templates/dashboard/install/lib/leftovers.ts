import {
  findMadeUp,
  findPlaces,
  type Leftover,
} from "@/templates/shared/lib/find-leftovers";
import { login, notBuilt, own } from "./data/own";
import { readLines } from "./read-lines";
import type { Setup } from "./setup";

/* What is still made up, not built or not protected. `npm run build` prints it. */

/** Nobody else is called that. */
const names = ["Leftnote", "Alder Street", "Odile", "Reyes"];
/** These can be real ones too. */
const maybe = ["Marcus", "Priya", "Tomas"];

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

const getMissing = (functions: object) =>
  Object.entries(functions).flatMap(([name, does]) =>
    does === notBuilt ? [name] : [],
  );

/** What has to go before real people are in it comes first. */
export function getLeftovers(
  { data, signIn }: Setup,
  { files = readLines(), api = own } = {},
): Leftover[] {
  const places = Object.entries(files);
  const lines = Object.fromEntries(
    places.filter(([place]) => isLookedAt(place)),
  );
  const missing = getMissing(api).filter((name) => name !== "bringBack");
  const missingLogin = signIn === "own" ? getMissing(login) : [];
  const has = [
    data === "example" && "The data is made up: `data` in lib/setup.ts",
    signIn === "none" && "Nobody checks who opens it: `signIn` in lib/setup.ts",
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
  ];
  const toLeftovers = (texts: (string | false)[], hides: boolean) =>
    texts.filter((text) => text !== false).map((text) => ({ text, hides }));
  return [...toLeftovers(has, true), ...toLeftovers(look, false)];
}
