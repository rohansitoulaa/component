import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Testimonials",
  description:
    "A few customers, all readable at once. The house beside them changes to the one you are reading about.",
  category: "Sections",
  subCategory: "Cards",
  tags: [
    "testimonials",
    "quotes",
    "reviews",
    "customer stories",
    "sticky image",
    "social proof",
    "neighbours",
    "trades",
  ],
  whenToUse: [
    "Two to five customers who said what happened.",
    "When you have pictures of the work, not of the people.",
  ],
  whenNotToUse: [
    "One person with a photo and a job title. Use Testimonial Card.",
    "Short praise that says nothing. Leave it out.",
  ],
  notes: [
    "Use real words from real customers, and ask before you print a name and a street.",
    "Below 1024 pixels every quote has its own picture. Above, one picture stays and changes.",
    "One quote alone is set larger, with its picture low and wide above it.",
    "Without pictures the quotes stand in two columns.",
    "The business, people and quotes are made up.",
  ],
  version: "1.0.2",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    imageSide: {
      type: "select",
      label: "Picture",
      values: ["end", "start"],
      default: "end",
    },
    quoteSize: {
      type: "slider",
      label: "Quote size",
      min: 20,
      max: 30,
      step: 2,
      default: 28,
      unit: "px",
    },
    photos: { type: "switch", label: "Photos", default: true },
  },
});
