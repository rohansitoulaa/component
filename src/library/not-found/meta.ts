import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Not Found",
  description:
    "The page for a wrong address. It says so in the voice of the business, then helps: a search, three likely places, a phone number.",
  category: "Sections",
  subCategory: "Hero",
  tags: [
    "404",
    "404 page",
    "not found",
    "page not found",
    "error page",
    "missing page",
    "broken link",
  ],
  whenToUse: [
    "Every site needs one. Put it between your own header and footer.",
    "A local business, where a call is quicker than a search.",
  ],
  whenNotToUse: [
    "Something broke on your side. Say that instead, and when to try again.",
    "A list that is empty. Say it where the list would be.",
  ],
  notes: [
    "In Next.js this goes in app/not-found.tsx, which also sends the right 404 status.",
    "Three places are enough. Take them from what people open most.",
    "The search is a plain form that sends the words to your results page as ?q=. Leave it out if there is no such page.",
    "The business is made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  options: {
    help: {
      type: "select",
      label: "Help",
      values: ["places", "search", "both"],
      default: "places",
    },
    phone: { type: "switch", label: "Phone number", default: true },
  },
});
