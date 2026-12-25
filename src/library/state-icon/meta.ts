import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "State Icon",
  description:
    "Icons that turn into another one and stay that way: play into pause, a menu into a cross, an empty heart into a full one.",
  category: "Icons",
  tags: [
    "play pause",
    "play",
    "pause",
    "hamburger to x",
    "hamburger",
    "menu to close",
    "menu",
    "close",
    "cross",
    "heart",
    "favourite",
    "morph",
    "svg",
  ],
  whenToUse: [
    "In a button that switches between two states, where the icon says which one it is in.",
    "Showing a state on its own, such as a saved mark in a list.",
  ],
  whenNotToUse: [
    "An icon that moves on hover and returns. Use Animated Icon.",
    "Something to press. An icon alone does nothing, so put it in Icon Button.",
    "Likes with a count. Use Like Button.",
  ],
  notes: [
    "Keep the state in your own code and pass the icon that belongs to it. It never changes by itself.",
    "Changed again halfway, it turns back from where it is.",
    "In a button, give the button a label that changes too, such as Play and Pause.",
    "Reduced motion fades from one icon to the other.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    size: {
      type: "slider",
      label: "Size",
      min: 16,
      max: 64,
      step: 2,
      default: 32,
      unit: "px",
    },
    speed: {
      type: "slider",
      label: "Speed",
      min: 0.25,
      max: 2,
      step: 0.25,
      default: 1,
      unit: "x",
    },
    bounce: {
      type: "slider",
      label: "Bounce",
      min: 0,
      max: 0.3,
      step: 0.05,
      default: 0.2,
    },
  },
});
