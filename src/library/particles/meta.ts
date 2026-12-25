import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Particles",
  description:
    "Lots of tiny paper pieces fly out from behind something, scatter and fall.",
  category: "Effects",
  tags: [
    "particles",
    "confetti",
    "scatter",
    "explosion",
    "tiny pieces",
    "celebration",
    "party popper",
    "gravity",
  ],
  whenToUse: [
    "A finish worth a party: a first order, a goal reached, a level done.",
  ],
  whenNotToUse: [
    "A small accent. Use Burst.",
    "Errors, payments that failed and other bad news.",
  ],
  notes: [
    "To set it off from a click, change `replay` in the handler and set `trigger` to manual.",
    "They fly behind the content, so it stays readable.",
    "240 pieces are in the air at most. Setting it off again adds to those still flying.",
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
    count: {
      type: "slider",
      label: "Pieces",
      min: 20,
      max: 200,
      step: 5,
      default: 90,
    },
    spread: {
      type: "slider",
      label: "Distance",
      min: 40,
      max: 300,
      step: 10,
      default: 130,
      unit: "px",
    },
    gravity: {
      type: "slider",
      label: "Gravity",
      min: 0,
      max: 3,
      step: 0.1,
      default: 1,
    },
    shape: {
      type: "select",
      label: "Shape",
      values: ["mixed", "dot", "square", "strip", "triangle"],
      default: "mixed",
    },
  },
});
