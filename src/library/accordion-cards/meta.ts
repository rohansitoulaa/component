import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Accordion Cards",
  description:
    "A row of picture panels. The chosen one widens and its text appears while the others make room.",
  category: "Cards",
  tags: [
    "accordion",
    "expand",
    "panels",
    "gallery",
    "widen",
    "collapse",
    "images",
    "row",
  ],
  whenToUse: [
    "Three to six picture-led choices, such as rooms, seasons or services.",
  ],
  whenNotToUse: ["Questions and answers, or anything mostly text."],
  notes: [
    "One panel is always open.",
    "The panels stack when their container is narrower than 32rem.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
});
