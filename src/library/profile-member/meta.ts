import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Member Profile",
  description:
    "A person inside an app: their role, how to reach them, what they're working on and what they did lately, with an action menu.",
  category: "Sections",
  subCategory: "Profile",
  tags: [
    "member profile",
    "employee profile",
    "team member",
    "profile page",
    "contact page",
    "recent activity",
    "activity feed",
  ],
  whenToUse: [
    "The page behind a name in an app: a colleague, a customer, a technician.",
  ],
  whenNotToUse: [
    "A public page with somebody's work. Use Maker Profile.",
    "A small card for one person. Use Profile Card.",
    "Somebody's own settings. Use Settings Form.",
  ],
  notes: [
    "Contact comes first on a phone, because a number is what people look for there.",
    "It follows its own width, so it fits beside App Sidebar.",
    "Times come in as words. Pass dateTime too, for machines.",
    "Show a phone number only to people who may see it, and decide that on the server.",
    "The people and places are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  options: {
    detailsSide: {
      type: "select",
      label: "Contact",
      values: ["right", "left"],
      default: "right",
    },
    state: {
      type: "select",
      label: "Now",
      values: ["on the way", "asleep"],
      default: "on the way",
    },
    work: { type: "switch", label: "Has work", default: true },
    showFirst: {
      type: "slider",
      label: "Lately",
      min: 2,
      max: 6,
      step: 1,
      default: 4,
    },
  },
});
