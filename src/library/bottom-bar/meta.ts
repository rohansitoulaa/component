import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Bottom Bar",
  description:
    "The pages of an app at the bottom of a phone, where the thumb is. One place is for what people come to do, and the last one opens the rest.",
  category: "Sections",
  subCategory: "App",
  tags: [
    "bottom bar",
    "bottom navigation",
    "tab bar",
    "mobile navigation",
    "mobile menu",
    "bottom tabs",
    "bottom nav",
    "app navigation",
    "thumb zone",
  ],
  whenToUse: [
    "An app that people use on a phone, with three to five pages they go to all the time.",
  ],
  whenNotToUse: [
    "A website. Use one of the headers.",
    "A wide screen. Use App Sidebar there. The bar goes away from 48rem on by itself.",
  ],
  notes: [
    "Give it four items at most when there are moreItems. “More” is the fifth place, and a sixth has no room for a finger.",
    "It keeps its own room at the end of the page, so put it last, inside the element that holds the page.",
    "While somebody types it goes away, because the keyboard is there. It comes back a moment after.",
    'It stays clear of the line at the bottom of an iPhone. For that, the page needs viewportFit: "cover".',
    "Mark one item with isAction, not two. A label gets two short lines.",
    "Beside App Sidebar, leave out its menu button. Then a phone has one menu.",
    "The people and places are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  options: {
    isAction: { type: "switch", label: "Something to do", default: true },
    more: { type: "switch", label: "More pages", default: true },
    count: {
      type: "slider",
      label: "Not read",
      min: 0,
      max: 120,
      step: 1,
      default: 4,
    },
  },
});
