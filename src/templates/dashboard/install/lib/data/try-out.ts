/* For trying the app while you build it. Both come from .env.local and do
   nothing in a production build. */

const isLive = () => process.env.NODE_ENV === "production";

/**
 * Who you want to be as long as there is no login service: `TRY_AS=11`, the id
 * of a person in your data. Use it in `getMe` in lib/data/own.ts. In a
 * production build it knows nobody, and `npm run build` lists it until it's gone.
 */
export const tryAs = () =>
  isLive() ? undefined : process.env.TRY_AS || undefined;

/**
 * The time it is. `TRY_NOW=2027-03-10T15:00:00Z` says another one, because data
 * to try things with is often from another month. Ask this in lib/data/own.ts
 * and not the clock.
 */
export function getNow() {
  const other = isLive() ? undefined : process.env.TRY_NOW;
  return (other ? new Date(other) : new Date()).toISOString();
}
