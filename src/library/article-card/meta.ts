import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Article Card",
  description:
    "A cover, headline, summary, date and reading time in one link. The cover eases closer on hover.",
  category: "Cards",
  tags: [
    "article",
    "blog",
    "post",
    "news",
    "story",
    "journal",
    "cover",
    "reading time",
    "zoom",
  ],
  whenToUse: ["Blog, news and help pages that list things to read."],
  whenNotToUse: ["Cards with their own buttons. The link covers everything."],
  notes: [
    "The headline is the link's name, so screen readers hear it once and not the whole card.",
    "In Next.js, pass Link as linkComponent to change pages without a reload.",
    "The picture moves beside the text when the card is wide.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
});
