import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Theme Toggle",
  description:
    "A sun that turns into a moon while the new theme spreads across the page in a circle from the button.",
  category: "Buttons",
  subCategory: "Toggle",
  tags: ["dark mode", "theme", "sun", "moon", "toggle", "light mode", "night"],
  whenToUse: ["A site header or settings row that switches light and dark."],
  whenNotToUse: [
    "Apps that also offer a follow the system choice. That needs three options, not two.",
    "Changing the theme of only part of a page, because the circle covers all of it.",
  ],
  notes: [
    "Apply the theme inside onDarkChange without waiting for anything, so the circle has something to reveal.",
    "Browsers without view transitions, and reduced motion, switch at once.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
});
