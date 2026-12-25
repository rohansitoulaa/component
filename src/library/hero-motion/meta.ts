import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Sunrise Hero",
  description:
    "Night turns into morning beside a headline that stays put. The sun rises once, and a switch turns it back to night.",
  category: "Sections",
  subCategory: "Hero",
  tags: [
    "hero",
    "animated hero",
    "sunrise",
    "day and night",
    "before and after",
    "circle reveal",
    "scene change",
    "software",
  ],
  whenToUse: [
    "One thing seen at two moments: before and after, night and day.",
    "When the second moment answers the first.",
  ],
  whenNotToUse: [
    "Two things that have nothing to do with each other.",
    "More than two scenes.",
  ],
  notes: [
    "The headline and buttons are there from the start and never move. Nothing has to play before the page can be read.",
    "With less motion, without scripts and in print the sun is already up, with the night beside it.",
    "Keep what both scenes share at the top of their content, word for word. It then stays in place as the light changes.",
    "The morning is light on a dark page too. If your project sets the mode with a dark class, repeat your light colors under a light class.",
    "The business and people are made up.",
  ],
  version: "1.0.1",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    duration: {
      type: "slider",
      label: "Duration",
      min: 500,
      max: 1500,
      step: 100,
      default: 900,
      unit: "ms",
    },
    autoPlay: { type: "switch", label: "Rises by itself", default: true },
  },
});
