import type { Api, Data } from "./api";
import { leftOut, notBuilt } from "./refuse";

/** What this app can do, by the name of the function. */
export type Has = Record<keyof Api, boolean>;

/** Read once from lib/data/own.ts, so nothing else has to be switched off. */
export function getHas(data: Data): Has {
  const all = Object.entries(data).map(([name, does]) => [
    name,
    does !== leftOut,
  ]);
  const has: Has = Object.fromEntries(all);
  // Without a way back, nothing may be thrown away.
  const canThrowAway =
    has.throwAway && has.bringBack && data.bringBack !== notBuilt;
  return {
    ...has,
    throwAway: canThrowAway,
    bringBack: canThrowAway,
    deleteThrownAway: canThrowAway && has.deleteThrownAway,
    // A form that can't be saved is no page.
    getSettings: has.getSettings && has.saveSettings,
  };
}

/** What a page can't be without. The others are always there. */
const needs: Record<string, keyof Api | undefined> = {
  "/today": "getToday",
  "/people": "getPeople",
  "/week": "getWeek",
  "/settings": "getSettings",
};

export function hasPage(has: Has, href: string) {
  const name = needs[href.split("?")[0]];
  return !name || has[name];
}
