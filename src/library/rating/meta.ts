import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Rating",
  description:
    "Stars to give, or to show with halves. The number stands beside them, so nobody has to count or tell colours apart.",
  category: "Inputs",
  tags: [
    "rating",
    "stars",
    "star rating",
    "review",
    "score",
    "feedback",
    "five stars",
    "form",
  ],
  whenToUse: [
    "Asking how something was, right after it happened.",
    "Showing an average next to a product, a room or a review.",
  ],
  whenNotToUse: [
    "A question with two answers. Use Radio Group.",
    "An amount or a level. Use Slider.",
  ],
  notes: [
    "It is a group of radio buttons, so arrow keys, forms and screen readers work, also without scripts.",
    "`readOnly` shows halves. Giving one is always whole stars.",
    "`meanings` puts a word to each star.",
    "When it isn't required, people can clear it again.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    readOnly: { type: "switch", label: "Only show", default: false },
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md", "lg"],
      default: "md",
    },
  },
});
