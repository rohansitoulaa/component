import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Testimonial Card",
  description:
    "A customer's quote with their name, photo and star rating. The type grows for short quotes.",
  category: "Cards",
  tags: [
    "testimonial",
    "quote",
    "review",
    "rating",
    "stars",
    "customer",
    "feedback",
    "social proof",
  ],
  whenToUse: [
    "Real words from a real customer, beside the claim they back up.",
  ],
  whenNotToUse: ["Collecting a rating. The stars here only show one."],
  notes: ["Quote marks are added for you.", "It has no motion of its own."],
  version: "1.1.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    align: {
      type: "select",
      label: "Align",
      values: ["start", "center"],
      default: "start",
    },
    quoteSize: {
      type: "select",
      label: "Quote size",
      values: ["auto", "sm", "lg"],
      default: "auto",
    },
    rating: {
      type: "slider",
      label: "Rating",
      min: 0,
      max: 5,
      step: 0.1,
      default: 4.5,
    },
  },
});
