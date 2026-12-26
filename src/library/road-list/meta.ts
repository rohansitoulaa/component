import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Road List",
  description:
    "Things in the order you pass them, on one line: houses up a road, stops of a walk, a day by the hour. The list is the map.",
  category: "Sections",
  subCategory: "Cards",
  tags: [
    "road",
    "route",
    "stops",
    "itinerary",
    "holiday homes",
    "cottages",
    "places to stay",
    "list instead of a map",
  ],
  whenToUse: [
    "Up to sixty things on one way, where how far along they are matters.",
    "Search results with a whole price each, so they can be compared.",
    "Small, for those that don’t fit and the reason why.",
  ],
  whenNotToUse: [
    "Places all over a town. Use Contact Map or plain cards.",
    "Rooms in one house. Use Room List.",
  ],
  notes: [
    "Rows are as far apart as what they hold, not as their numbers.",
    "Leave out `at` when the order isn’t the way any more, such as by price. Then there is no line.",
    "`RoadStrip`, in the same file, is the line lying down with one stop marked. A label that has no room beside a more important one isn’t shown. Screen readers get all of them.",
    "Prices are whole numbers of the smallest unit, so 54300 is €543. They are shown as given.",
    "The valley, its houses and prices are made up.",
  ],
  version: "1.1.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    items: {
      type: "slider",
      label: "Houses",
      min: 1,
      max: 7,
      step: 1,
      default: 4,
    },
    size: {
      type: "select",
      label: "Size",
      values: ["large", "small"],
      default: "large",
    },
    imageSize: {
      type: "select",
      label: "Pictures",
      values: ["medium", "large"],
      default: "medium",
    },
    line: { type: "switch", label: "Line", default: true },
    strip: { type: "switch", label: "The line lying down", default: false },
  },
});
