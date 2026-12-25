import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Water Button",
  description:
    "A clear button half full of water. Moving across it makes waves, a click splashes and a drag tips the whole pool.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "water",
    "liquid",
    "fluid",
    "waves",
    "splash",
    "pool",
    "swim",
    "sea",
    "slosh",
    "drops",
    "physics",
    "playful",
  ],
  whenToUse: [
    "Swimming, travel, drinks or weather, where water is the subject.",
    "A page with room for one thing to play with.",
  ],
  whenNotToUse: [
    "Rows of buttons, where every pass of the pointer would make waves.",
    "Busy backgrounds, because the button is see-through.",
  ],
  notes: [
    "The button has no background of its own, so the label uses the page's text colour. Put it on a plain surface.",
    "The water goes still by itself, and then nothing runs.",
    "Keyboard focus tips the pool, and Enter splashes in the middle. Reduced motion shows still water.",
    "Labels stay on one line. Up to about 25 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    level: {
      type: "slider",
      label: "Water level",
      min: 0.15,
      max: 0.85,
      step: 0.05,
      default: 0.46,
    },
    force: {
      type: "slider",
      label: "Force",
      min: 0.25,
      max: 2,
      step: 0.25,
      default: 1,
      unit: "x",
    },
    damping: {
      type: "slider",
      label: "Calms down",
      min: 0.5,
      max: 6,
      step: 0.1,
      default: 2.4,
    },
  },
});
