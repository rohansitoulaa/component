import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Select",
  description:
    "Picks one option from a list that opens out of the field. A highlight glides from option to option.",
  category: "Inputs",
  tags: [
    "select",
    "dropdown",
    "drop down",
    "combobox",
    "listbox",
    "menu",
    "picker",
    "options",
    "choose a country",
    "form",
  ],
  whenToUse: [
    "One choice out of about five to twenty.",
    "Tight layouts, where the choices can't all be on show.",
  ],
  whenNotToUse: [
    "Two to four choices with room to show them. Use Radio Group.",
    "Long lists people need to search.",
    "A menu of actions. This one holds a value.",
  ],
  notes: [
    "Typing the first letters jumps to an option, open or closed. Arrow keys, Home and End work too.",
    "Built on Base UI, which the installer adds.",
    "With a name set it works in a form, required and reset included.",
  ],
  version: "1.0.1",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md", "lg"],
      default: "md",
    },
  },
});
