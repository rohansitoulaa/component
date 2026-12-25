import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Team Card",
  description:
    "A large portrait with a name below it. Press Contact and the plate lifts to show how to reach them.",
  category: "Cards",
  tags: [
    "team",
    "staff",
    "member",
    "employee",
    "person",
    "people",
    "contact",
    "phone",
    "email",
    "portrait",
    "about",
  ],
  whenToUse: ["A team page, or the one person to call about a job."],
  whenNotToUse: [
    "Someone to follow, with numbers beside them. Use the Profile Card.",
  ],
  notes: [
    "The card keeps its height when it opens, so a row of them stays level.",
    "Set copy on a contact to add a button that copies it.",
    "Escape shuts it and puts focus back on the button.",
    "With many contacts the list scrolls and the name stays in sight.",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    shape: {
      type: "select",
      label: "Photo",
      values: ["portrait", "square"],
      default: "portrait",
    },
    openLabel: {
      type: "select",
      label: "Button",
      values: ["Contact", "Get in touch"],
      default: "Contact",
    },
  },
});
