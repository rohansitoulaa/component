import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Tabs",
  description:
    "A row of names, each with its own panel below. One marker moves to the chosen name, and the row scrolls sideways when it is too long.",
  category: "Navigation",
  tags: [
    "tabs",
    "tab bar",
    "tabbed content",
    "tab panel",
    "panels",
    "underline tabs",
    "pill tabs",
    "settings tabs",
    "switch between views",
  ],
  whenToUse: [
    "Parts of one thing that people look at one at a time, such as a customer's orders, notes and files.",
    "Two to eight parts that each have a short name.",
  ],
  whenNotToUse: [
    "Changing how the same content looks, such as day or week. Use Segmented Control: that is a choice with a value, and it can sit in a form. Each of these has a panel of its own.",
    "Parts people compare or read in one go. Put them under each other.",
    "The pages of a site. Use a header.",
  ],
  notes: [
    "Arrow keys, Home and End go to a tab and open it. Tab goes on into the panel.",
    "To keep the choice in the address, give every tab an href, read it on the server for defaultValue, and write it in onValueChange. Then the tabs also work before scripts load.",
    "Without an href, and with scripts off, all panels show under each other with their names.",
    "Every panel stays on the page, so typed text is still there on the way back.",
  ],
  version: "1.0.1",
  added: "2026-12-26",
  updated: "2026-12-26",
  options: {
    look: {
      type: "select",
      label: "Look",
      values: ["line", "pill"],
      default: "line",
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
