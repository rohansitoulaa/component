import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Button",
  description:
    "The everyday button, in five looks and four sizes, with a loading state that keeps its width.",
  category: "Buttons",
  subCategory: "Animated",
  tags: [
    "basic",
    "plain",
    "loading",
    "spinner",
    "submit",
    "form",
    "async",
    "extra small",
    "compact",
  ],
  whenToUse: [
    "Any action that needs no special effect: save, submit, open, cancel.",
    "Actions that take a moment, using the loading state.",
  ],
  whenNotToUse: [
    "Moving to another page. Use a link.",
    "An action shown only as an icon. Use Icon Button, which asks for a label.",
  ],
  notes: [
    "Submits a form only when you set type to submit.",
    "While loading, the button keeps focus and blocks clicks, so a form can't be sent twice.",
  ],
  version: "1.1.0",
  added: "2026-12-25",
  updated: "2026-12-25",
});
