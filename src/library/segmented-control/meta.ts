import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Segmented Control",
  description:
    "A few choices side by side. One marker slides under the chosen one and settles with a small spring.",
  category: "Buttons",
  subCategory: "Toggle",
  tags: [
    "segmented",
    "tabs",
    "pill",
    "sliding marker",
    "view switcher",
    "monthly yearly",
    "billing period",
    "filter",
    "single choice",
    "form",
  ],
  whenToUse: [
    "Two to five short choices that change what is shown right away: a view, a period, a sort order.",
  ],
  whenNotToUse: [
    "Moving between pages. Use links.",
    "Long labels or choices that need explaining. Use Radio Group.",
  ],
  notes: [
    "Real radio inputs, so arrow keys, required, reset and a disabled fieldset work as people expect.",
    "With a name set, a form receives the chosen value. Without one it sends nothing.",
    "Labels stay on one line and are never cut off. On a 320px phone, three choices have room for about 8 characters each.",
  ],
  version: "1.1.2",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md"],
      default: "md",
    },
    bounce: {
      type: "slider",
      label: "Bounce",
      min: 0,
      max: 0.3,
      step: 0.05,
      default: 0.2,
    },
    disabled: { type: "switch", label: "Disabled", default: false },
  },
});
