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
    "link button",
  ],
  whenToUse: [
    "Any action that needs no special effect: save, submit, open, cancel.",
    "Actions that take a moment, using the loading state.",
  ],
  whenNotToUse: [
    "Moving to another page. Use a link, with getButtonClass if it should look like a button.",
    "An action shown only as an icon. Use Icon Button, which asks for a label.",
  ],
  notes: [
    "Submits a form only when you set type to submit.",
    "While loading, the button keeps focus and blocks clicks, so a form can't be sent twice.",
    'getButtonClass({ variant, size, className }) returns the classes for a link. Call it in a file with "use client", because this file is one.',
    "Labels stay on one line. Up to about 25 characters fit on a 320px phone, with the w-full class when it gets tight.",
  ],
  version: "1.2.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    size: {
      type: "select",
      label: "Size",
      values: ["xs", "sm", "md", "lg"],
      default: "md",
    },
    loading: { type: "switch", label: "Loading", default: false },
    disabled: { type: "switch", label: "Disabled", default: false },
  },
});
