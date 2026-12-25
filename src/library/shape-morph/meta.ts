import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Shape Morph",
  description:
    "One shape melts smoothly into another, as a plain colour or as the frame of a picture.",
  category: "Effects",
  tags: [
    "shape morph",
    "morph",
    "melt",
    "transform",
    "blob",
    "heart",
    "star",
    "image mask",
  ],
  whenToUse: [
    "A portrait or product picture with a playful frame.",
    "A mark that changes with what it stands for.",
  ],
  whenNotToUse: [
    "Around buttons and links. The shape would cut off their focus ring.",
  ],
  notes: [
    "Shapes of your own are lists of corners in percent. From the middle at 50, 50 every part of the edge must be in sight.",
    "It is a square 10rem wide until its class name says otherwise.",
    "On touch screens a tap counts as hover.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    trigger: {
      type: "select",
      label: "Starts on",
      values: ["view", "hover"],
      default: "view",
    },
    duration: {
      type: "slider",
      label: "Duration",
      min: 300,
      max: 2000,
      step: 50,
      default: 700,
      unit: "ms",
    },
    hold: {
      type: "slider",
      label: "Pause between",
      min: 0,
      max: 1500,
      step: 50,
      default: 350,
      unit: "ms",
    },
  },
});
