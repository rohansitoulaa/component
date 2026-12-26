import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Logo Row",
  description:
    "The names of clients or suppliers, set in one colour. They stand still, or pass by slowly and can be stopped.",
  category: "Sections",
  subCategory: "Cards",
  tags: [
    "logos",
    "client logos",
    "logo cloud",
    "logo strip",
    "logo marquee",
    "partners",
    "suppliers",
    "brands",
    "as seen in",
  ],
  whenToUse: [
    "The people reading know the names: local restaurants, builders’ merchants, a school down the road.",
    "You can say in the heading what the names have to do with you.",
  ],
  whenNotToUse: [
    "You have fewer than three names, or need permission for them first.",
    "What a customer said matters more than who it was. Use Testimonials.",
  ],
  notes: [
    "It stands still by default. Let it move only when the list is too long to show.",
    "Moving, it pauses under the mouse and when a link in it has the focus, and has a button that stops it. With reduced motion or without scripts all names stand still.",
    "Logos should be one colour. Use currentColor in an svg, so they follow light and dark.",
    "The names are made up.",
  ],
  version: "1.0.1",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    moving: { type: "switch", label: "Moving", default: false },
    count: {
      type: "slider",
      label: "Names",
      min: 3,
      max: 12,
      step: 1,
      default: 8,
    },
    pace: {
      type: "slider",
      label: "Seconds per name",
      min: 3,
      max: 10,
      step: 1,
      default: 5,
    },
    tone: {
      type: "select",
      label: "Ground",
      values: ["plain", "muted"],
      default: "plain",
    },
  },
});
