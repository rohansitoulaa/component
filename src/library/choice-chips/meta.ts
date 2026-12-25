import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Choice Chips",
  description:
    "Answers to tap, one or several. The colour spreads from the point you press while a tick draws itself.",
  category: "Buttons",
  subCategory: "Toggle",
  tags: [
    "chips",
    "pills",
    "quote form",
    "pick several",
    "multi select",
    "filter",
    "tick",
    "survey",
    "form",
  ],
  whenToUse: [
    "A question in a form with about four to twelve short answers, where people pick one or several.",
    "Filters above a list, when several can be on at once.",
  ],
  whenNotToUse: [
    "Switching a view or a period right away, with two to five short choices. Use Segmented Control.",
    "One thing that is on or off by itself, such as Bold. Use Toggle Button.",
    "One answer out of choices that need a line of explanation each. Use Radio Group.",
    "Words people make up themselves. Use Tag Input.",
  ],
  notes: [
    "Real radio inputs, or checkboxes with `multiple`. Arrow keys move between single answers. Tab and Space work for several.",
    "Values are a list in both modes. With a name set, read them with formData.getAll(name).",
    "When the options change, a choice without a chip is kept and comes back with its chip. Only chosen chips that are on show and not disabled are sent, and only they count toward max and required.",
    "If returning chips bring the total over max, nothing is removed. New picks wait until it is below max again.",
    "A chip keeps its width when chosen, so the row never moves.",
  ],
  version: "1.1.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    radius: {
      type: "slider",
      label: "Corner radius",
      min: 4,
      max: 22,
      step: 1,
      default: 22,
      unit: "px",
    },
    multiple: { type: "switch", label: "Several answers", default: true },
  },
});
