import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Alert",
  description:
    "A message that stays in the page, in four tones, with an optional action and close button. Each tone has its own mark as well as its colour.",
  category: "Status",
  tags: [
    "alert",
    "alert box",
    "banner",
    "callout",
    "inline message",
    "error message",
    "warning",
    "success message",
    "info box",
    "notice",
  ],
  whenToUse: [
    "Something people need to know about the page they are on, for as long as it is true.",
    "What went wrong with a form or a payment, next to where it can be fixed.",
  ],
  whenNotToUse: [
    "News that can go away by itself. Use Toast.",
    "Something they have to answer before going on. Use Confirm Dialog.",
    "What is wrong with one field. The field shows that itself.",
  ],
  notes: [
    "The title says what happened. The colour and the mark only support it.",
    "danger is read out at once. The others wait until the screen reader is done.",
    "It closes by itself, and onClose is where to remember that. Give the next message a new key.",
    "When it closes, the focus goes on to the next control on the page.",
    "The amber of warning is made from the theme's destructive colour. Firefox before 128 shows the text colour instead.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    tone: {
      type: "select",
      label: "Tone",
      values: ["info", "success", "warning", "danger"],
      default: "info",
    },
    closable: { type: "switch", label: "Close button", default: true },
  },
});
