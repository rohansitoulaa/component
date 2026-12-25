import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Settings Form",
  description:
    "An account page in groups that save one by one and say so: not saved yet, saved, or failed. What can't be undone is at the end.",
  category: "Sections",
  subCategory: "App",
  tags: [
    "settings form",
    "settings page",
    "account settings",
    "account page",
    "edit profile",
    "user settings",
    "preferences",
    "danger zone",
    "delete account",
  ],
  whenToUse: ["The settings of an account, a team or a project."],
  whenNotToUse: [
    "One long form that is sent once, such as an order. Use Checkout or your own form.",
    "One switch. Use Switch, and save it at once.",
  ],
  notes: [
    "onSave gets the name of the group and all its values. Return a promise. Throw when it couldn't be saved, and what was typed stays.",
    "Return an object such as { email: 'Somebody has that one already.' } and the line shows under that field.",
    "Someone can go on typing while it saves. What they change then counts as not saved.",
    "Give it an action, a URL that takes a POST, and the forms also work without scripts. Switches need the scripts.",
    "Check everything again on the server, and who is asking, most of all for the danger part.",
    "The people and places are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  options: {
    layout: {
      type: "select",
      label: "Titles",
      values: ["beside", "above"],
      default: "beside",
    },
    saving: {
      type: "select",
      label: "Saving",
      values: ["works", "fails"],
      default: "works",
    },
    danger: { type: "switch", label: "Danger part", default: true },
  },
});
