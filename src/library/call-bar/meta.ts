import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Call Bar",
  description:
    "The number at the thumb. On a phone it takes over when the header is gone, and it says who you will ring.",
  category: "Sections",
  subCategory: "Contact",
  tags: [
    "call bar",
    "sticky call button",
    "mobile call to action",
    "bottom bar",
    "click to call",
    "phone number",
    "sticky footer bar",
    "trades",
  ],
  whenToUse: [
    "A local business that lives on phone calls.",
    "Under a header that scrolls away on phones.",
  ],
  whenNotToUse: [
    "An app with its own bar at the bottom.",
    "When nobody picks up. Lead to a form.",
  ],
  notes: [
    "It shows below 1024 pixels only.",
    "Put it last on the page. It keeps its own height free there.",
    "It leaves while a text field has focus, because the keyboard needs the room.",
    "Set `viewport-fit=cover` on the page, so it stays clear of the line at the bottom of an iPhone.",
    "The business and number are made up.",
  ],
  version: "1.0.0",
  added: "2026-12-26",
  updated: "2026-12-26",
  preview: "page",
  height: "screen",
  frame: "phone",
  options: {
    after: {
      type: "slider",
      label: "Shows after",
      min: 0,
      max: 800,
      step: 40,
      default: 480,
      unit: "px",
    },
    secondAction: { type: "switch", label: "Second button", default: true },
  },
});
