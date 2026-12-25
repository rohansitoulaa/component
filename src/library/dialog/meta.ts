import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Dialog",
  description:
    "A window over the page that opens out of the button that was pressed. On a phone it comes up from the bottom as a sheet.",
  category: "Popups",
  tags: [
    "dialog",
    "modal",
    "popup",
    "pop up",
    "popup when clicked",
    "overlay",
    "lightbox",
    "window",
    "modal form",
    "opens on click",
  ],
  whenToUse: [
    "One short task that belongs to the page behind it, such as sending an invite or changing a name.",
    "Something people have to see before they go on.",
  ],
  whenNotToUse: [
    "Deleting something for good. Use Confirm Dialog.",
    "A long list or many settings. Use Drawer, or a page of its own.",
    "News that needs no answer. Use Toast.",
  ],
  notes: [
    "Any button inside with data-close closes it. After saving, the page can close it with open and onOpenChange.",
    "Focus starts on the panel, so a phone doesn't open its keyboard. Put data-autofocus on a field to start there.",
    "What it holds stays on the page while it's closed, typed text included. Give the content a new key to start afresh.",
    "Opened or closed with a key, it is there or gone at once.",
    "Opened from a menu, put it next to the menu and use open. Inside the menu it would close along with it.",
    "In Safari and Firefox it can slip behind another open popup for the last moment of closing.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    entrance: {
      type: "select",
      label: "Entrance",
      values: ["grow", "rise", "fade"],
      default: "grow",
    },
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md", "lg"],
      default: "md",
    },
    speed: {
      type: "slider",
      label: "Speed",
      min: 100,
      max: 500,
      step: 20,
      default: 220,
      unit: "ms",
    },
  },
});
