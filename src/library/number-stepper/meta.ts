import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Number Stepper",
  description:
    "Plus and minus around a number whose digits roll. Hold a button to run through numbers, or type one.",
  category: "Inputs",
  tags: [
    "number",
    "quantity",
    "counter",
    "plus minus",
    "increment",
    "amount",
    "how many",
    "guests",
    "cart",
    "stepper",
    "rolling digits",
    "form",
  ],
  whenToUse: [
    "Small numbers people nudge up or down, such as guests or items in a cart.",
  ],
  whenNotToUse: [
    "Years, phone numbers and card numbers. Use Text Field.",
    "A rough amount in a wide range. Use Slider.",
    "Steps of a process. This one counts.",
  ],
  notes: [
    "The arrow keys add one step and Page Up and Page Down add ten. The buttons aren't Tab stops, as in a native number input.",
    "When the field loses focus, a typed number moves to the nearest one that min, max and step allow. Text that isn't a number goes back to the last one that was.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
});
