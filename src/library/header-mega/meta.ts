import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Mega Menu Header",
  description:
    "A shop header whose menu is sorted by what's for dinner. Point at a link and one large picture shows you the pot. On a phone it is a drawer you can swipe away.",
  category: "Sections",
  subCategory: "Header",
  tags: [
    "header",
    "mega menu",
    "navbar",
    "dropdown menu",
    "shop header",
    "online store",
    "navigation",
    "shopping bag",
    "mobile menu",
    "drawer",
  ],
  whenToUse: [
    "A shop or a catalogue with more pages than fit in a bar, where a picture tells people more than a name.",
  ],
  whenNotToUse: [
    "Five pages or fewer. A menu would only hide them.",
    "Links that have nothing to show. Turn the pictures off or use a simpler header.",
  ],
  notes: [
    "Without scripts the menu button opens a plain list with every link. Give it an action, the page with the results, and that list has a search too.",
    "It scrolls away with the page. Add sticky top-0 with className to keep it in view.",
    "Links that don't fit in the bar move into the drawer, whatever the screen.",
    "Give pictures an empty alt. The link beside them says it.",
    "Pictures load when the panel opens. Set loading to eager on them, so the next one is there before it's pointed at.",
    "On a touch screen the panel shows the first picture, and a tap goes straight to the pot.",
    "The pots in the demo are by Tom Crew, on Unsplash. The business and the prices are made up.",
  ],
  version: "1.1.0",
  added: "2026-12-25",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  options: {
    pictures: { type: "switch", label: "Pictures", default: true },
    columns: {
      type: "slider",
      label: "Groups side by side",
      min: 2,
      max: 3,
      step: 1,
      default: 2,
    },
    bagCount: {
      type: "slider",
      label: "In the bag",
      min: 0,
      max: 12,
      step: 1,
      default: 6,
    },
  },
});
