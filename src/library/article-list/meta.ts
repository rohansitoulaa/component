import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Article List",
  description:
    "One lead story with a plain list beside it. The reading time is told in mugs of tea, with a mug as full as the story is long.",
  category: "Sections",
  subCategory: "Cards",
  tags: [
    "articles",
    "blog section",
    "journal",
    "news",
    "latest posts",
    "stories",
    "reading time",
    "lead story",
  ],
  whenToUse: [
    "Two to six stories on a home page, when one of them deserves the room.",
  ],
  whenNotToUse: [
    "A whole archive. It has no pages and no dates to scan.",
    "One article inside other content. Use an Article Card.",
  ],
  notes: [
    "A mug lasts eight minutes. For anything other than tea, set formatMinutes and turn showMug off.",
    "Titles are cut after three lines, so put what matters first.",
    "Small photos can have an empty alt, because the title beside them says it.",
    "The pots in the demo are by Tom Crew, the wheel by Courtney Cook and the bench by Meg Wagener, all on Unsplash.",
    "The business, people and stories are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  preview: "page",
  options: {
    items: {
      type: "slider",
      label: "Articles",
      min: 1,
      max: 5,
      step: 1,
      default: 5,
    },
    thumbnails: { type: "switch", label: "Small photos", default: true },
    showMug: { type: "switch", label: "Mug", default: true },
    leadSide: {
      type: "select",
      label: "Lead side",
      values: ["start", "end"],
      default: "start",
    },
  },
});
