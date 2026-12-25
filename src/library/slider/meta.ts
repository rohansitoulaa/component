import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Slider",
  description:
    "Drag a knob to set a value, or two for a range. The track gives a little when pulled past its end.",
  category: "Inputs",
  tags: [
    "slider",
    "range",
    "price range",
    "min and max",
    "drag",
    "volume",
    "brightness",
    "budget",
    "filter",
    "elastic",
    "form",
  ],
  whenToUse: [
    "A rough amount people set by feel, such as volume or a budget.",
    "The lowest and highest price in a filter.",
  ],
  whenNotToUse: [
    "Exact numbers. Use Number Stepper.",
    "Confirming an action. Use Slide to Confirm.",
  ],
  notes: [
    "Pass a pair such as [80, 220] to value or defaultValue for two knobs.",
    "Real range inputs sit under the knobs, so arrow keys, Home, End, forms and reset work. A form gets both values of a pair under the same name.",
    "onValueChange runs on every move. Wait a moment before sending each value to a server.",
  ],
  version: "1.0.2",
  added: "2026-12-25",
  updated: "2026-12-26",
  options: {
    range: { type: "switch", label: "Two knobs", default: true },
    showValue: { type: "switch", label: "Show the value", default: true },
    step: {
      type: "slider",
      label: "Step",
      min: 1,
      max: 50,
      step: 1,
      default: 5,
    },
  },
});
