import { business } from "./business";
import { getLeftovers } from "@/templates/shared/lib/launch";

/** What has to go or is missing before this site can go live. */
export const leftovers = getLeftovers(business, {
  // Take one out if it is really a name of the client's.
  words: ["Thackle", "Josie", "Marrow Creek"],
  checks: business.license
    ? []
    : [{ text: "No license number: license", hides: false }],
});

/** Search engines may only show a site without anything made up. */
export const isReady = !leftovers.some(({ hides }) => hides);
