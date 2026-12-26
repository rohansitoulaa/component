import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Step Form",
  description:
    "A long form, one question at a time. Going back loses nothing, and the last step reads every answer back before anything is sent.",
  category: "Sections",
  subCategory: "App",
  tags: [
    "stepper",
    "wizard",
    "multi step form",
    "onboarding",
    "intake",
    "form steps",
    "progress",
    "review answers",
  ],
  whenToUse: [
    "A form of six fields or more that falls into a few questions, such as a booking taken on the phone or setting up an account.",
  ],
  whenNotToUse: [
    "Fewer than six fields. Put them under each other.",
    "Paying for something. Use Checkout.",
    "Settings that somebody comes back to. Use Settings Form.",
    "Explaining how something works. Use Steps.",
  ],
  notes: [
    "The fields are yours. Give each a name and a defaultValue, and show it errors[name] in content.",
    "A server that says no names the field, and the step with that field opens. The answers of the others stay.",
    "To keep the answers over a reload, save them in onKeep and hand them back as the defaultValue of each field, with defaultStep. Nothing is saved without that.",
    "The browser asks before it leaves a page with unsaved answers. A link inside your app has to ask by itself.",
    "The Back button of the browser goes one step back.",
    "If onSend fails, nobody knows whether it went through. Then the form only offers onCheck, or a new try with the same id. Let the server book each id once.",
    "Keep that id until there is an answer, and hand it back as unsettledId after a reload. The form then asks about it first.",
    "Every open step is checked again before anything is sent, so a check may run twice. Files can’t be kept over a reload, and their step opens again.",
    "Two steps that take each other’s place may have fields with the same names. Only the open one counts.",
    "Check every answer again on the server, all steps at once. Without scripts it is one long form, and also sends the steps that are skipped otherwise.",
    "The people and places are made up.",
  ],
  version: "1.1.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  options: {
    start: {
      type: "select",
      label: "Starts at",
      values: ["the beginning", "the last step"],
      default: "the beginning",
    },
    answer: {
      type: "select",
      label: "The server",
      values: ["books it", "has no more room at 9", "doesn't answer"],
      default: "books it",
    },
    keep: { type: "switch", label: "Keeps the answers", default: true },
  },
});
