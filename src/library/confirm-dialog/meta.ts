import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Confirm Dialog",
  description:
    "Asks once more before something is gone for good. The button says what it does, and the safe choice has the focus.",
  category: "Popups",
  tags: [
    "confirm dialog",
    "alert dialog",
    "confirmation",
    "are you sure",
    "delete confirmation",
    "warning",
    "confirm popup",
    "destructive action",
    "cannot be undone",
  ],
  whenToUse: [
    "Something that can't be undone: deleting an account, sending to 400 people, ending a subscription.",
  ],
  whenNotToUse: [
    "Something that can be undone. Do it, and offer that in a Toast.",
    "A row or a card in a list. Inline Confirm Button asks in place.",
    "Leaving a form that is saved anyway. Don't ask.",
  ],
  notes: [
    "Say how many and what: “Delete 3 photos”, not “OK”.",
    "When onConfirm returns a promise, it stays open until that is done. If it fails, the text says so, and it opens again if it was closed in the meantime.",
    "finalFocus gets the focus once it's done. Give it the list or the heading, when the button that opened it goes away too.",
    "Opened from a menu, put it next to the menu and use open.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    tone: {
      type: "select",
      label: "Fill",
      values: ["destructive", "primary"],
      default: "destructive",
    },
    entrance: {
      type: "select",
      label: "Entrance",
      values: ["grow", "rise", "fade"],
      default: "grow",
    },
    speed: {
      type: "slider",
      label: "Speed",
      min: 100,
      max: 500,
      step: 20,
      default: 200,
      unit: "ms",
    },
  },
});
