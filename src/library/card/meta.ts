import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Card",
  description:
    "The plain base card, with places for a picture, header, body and footer, and an optional lift on hover.",
  category: "Cards",
  tags: [
    "plain",
    "base",
    "basic",
    "simple",
    "container",
    "panel",
    "box",
    "surface",
    "header",
    "footer",
  ],
  whenToUse: ["Grouping a few related things that none of the others fit."],
  whenNotToUse: [
    "Wrapping a whole page section. Spacing and a heading do that better.",
  ],
  notes: [
    "Leave lift off when the card has nothing to open.",
    "Installing it replaces an existing components/ui/card.tsx, such as the one from shadcn.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    lift: { type: "switch", label: "Lift on hover", default: true },
  },
});
