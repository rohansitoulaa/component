import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Product Hero",
  description:
    "The product is the hero. The headline is a note inside it, and visitors can open the others and tick them off.",
  category: "Sections",
  subCategory: "Hero",
  tags: [
    "hero",
    "product demo",
    "app preview",
    "interactive demo",
    "software landing page",
    "notes",
    "inbox",
    "message list",
  ],
  whenToUse: [
    "Software whose content is readable: notes, messages, tasks.",
    "When one line from inside the product says why it exists.",
  ],
  whenNotToUse: [
    "A product that needs explaining before it makes sense.",
    "A thing or a place. Show a photo of it.",
  ],
  notes: [
    "Every note in the list needs an id that stays the same, or a tick could move to another note.",
    "The headline stays in the page as the main heading while another note is open.",
    "Nothing is saved. Use onSeenChange if the demo should remember.",
    "On a phone only the open note shows, without the list.",
    "The business, people and notes are made up.",
  ],
  version: "1.1.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    showList: { type: "switch", label: "List of notes", default: true },
    openNote: {
      type: "slider",
      label: "Open note",
      min: 1,
      max: 5,
      step: 1,
      default: 1,
    },
    seen: { type: "switch", label: "Seen", default: true },
  },
});
