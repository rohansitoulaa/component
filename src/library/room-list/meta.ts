import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Room List",
  description:
    "Rooms like windows in one wall: different widths, the same height. Each has its price and one true sentence.",
  category: "Sections",
  subCategory: "Cards",
  tags: [
    "rooms",
    "hotel rooms",
    "accommodation",
    "guesthouse",
    "bed and breakfast",
    "cabins",
    "room cards",
    "prices per night",
  ],
  whenToUse: [
    "A small hotel, a guesthouse or a few cabins, where every room is different.",
    "Small, under the page of one room, for the others.",
  ],
  whenNotToUse: [
    "A long list of places to compare. Use Stay Card with filters.",
    "Prices only. Use Price List.",
  ],
  notes: [
    "Put the room people should look at first where the wide window is: first in the list, or third with the wide window at the end.",
    "The same photo is shown wide and narrow, depending on the screen. Set object-position on it so the bed stays in view.",
    "A room without a photo shows its name instead. That is better than a borrowed photo.",
    "The business, rooms and prices are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    size: {
      type: "select",
      label: "Size",
      values: ["large", "small"],
      default: "large",
    },
    items: {
      type: "slider",
      label: "Rooms",
      min: 1,
      max: 6,
      step: 1,
      default: 3,
    },
    wideSide: {
      type: "select",
      label: "Wide window",
      values: ["start", "end"],
      default: "start",
    },
  },
});
