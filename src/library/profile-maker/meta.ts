import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Maker Profile",
  description:
    "The public page of somebody who makes things: their photo and a few lines that stay beside a grid of their work, and where to write.",
  category: "Sections",
  subCategory: "Profile",
  tags: [
    "maker profile",
    "portfolio",
    "artist profile",
    "creator profile",
    "public profile",
    "profile page",
    "about the artist",
    "photographer portfolio",
    "freelancer profile",
  ],
  whenToUse: [
    "Somebody whose work says more than their job title: a potter, a photographer, a designer.",
  ],
  whenNotToUse: [
    "A colleague inside an app. Use Member Profile.",
    "Somebody who rents out or sells. Use Host Profile.",
    "A small card for one person. Use Profile Card.",
  ],
  notes: [
    "Work without its own page can leave out href.",
    "Hands at work are a good photo for somebody who doesn't want to show their face.",
    "The pots in the demo are by Tom Crew, on Unsplash. The potter and the prices are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  options: {
    side: {
      type: "select",
      label: "Person",
      values: ["left", "right"],
      default: "left",
    },
    sticky: { type: "switch", label: "Stays in sight", default: true },
    photo: { type: "switch", label: "Photo", default: true },
    showFirst: {
      type: "slider",
      label: "Show first",
      min: 3,
      max: 9,
      step: 3,
      default: 6,
    },
  },
});
