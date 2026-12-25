import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Bento Grid",
  description:
    "Photos, short texts and a live tide time in tiles of different sizes, with no holes whatever you leave out.",
  category: "Sections",
  subCategory: "Cards",
  tags: [
    "bento",
    "mosaic",
    "tiles",
    "photo grid",
    "tide times",
    "tide chart",
    "highlights",
    "hotel",
    "overview",
  ],
  whenToUse: [
    "Four to seven things of different weight: a view, a time, a rule.",
    "When one of them changes during the day.",
  ],
  whenNotToUse: [
    "Things of the same kind. An even grid is easier to compare.",
    "Text on a photo. Tiles put it beside or under one.",
  ],
  notes: [
    "TideTile is in the same file. Put it in the content of a dark tile.",
    "TideTile takes the time it is there as now, so the server and the browser agree. Pass a new one every minute to move the mark.",
    "Once the last tide is over, TideTile shows nothing. Leave its item out then, and the row closes.",
    "On a phone the tiles stand in the order you give them.",
    "The business and tides are made up. Don't plan a walk with them.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  preview: "page",
  options: {
    gap: {
      type: "slider",
      label: "Gap",
      min: 16,
      max: 32,
      step: 8,
      default: 24,
      unit: "px",
    },
    rowHeight: {
      type: "slider",
      label: "Row height",
      min: 200,
      max: 320,
      step: 20,
      default: 280,
      unit: "px",
    },
    drawCurve: { type: "switch", label: "Draw the curve", default: true },
  },
});
