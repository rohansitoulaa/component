import { defineComponent } from "@/registry/define";

export default defineComponent({
  title: "Color Picker",
  description:
    "A round swatch that opens a popup. Drag through the shades, slide the hue, or type a hex value.",
  category: "Inputs",
  tags: [
    "color picker",
    "colour picker",
    "color",
    "colour",
    "hex",
    "hue",
    "saturation",
    "eyedropper",
    "palette",
    "swatch",
    "brand colour",
    "theme",
    "popup",
    "popover",
    "form",
  ],
  whenToUse: [
    "Any colour is allowed, such as a brand colour or a calendar's colour.",
    "In place of the browser's own colour popup, which looks different everywhere.",
  ],
  whenNotToUse: [
    "Only a few colours are allowed. Use Choice Chips.",
    "Colours with transparency. It has no opacity.",
  ],
  notes: [
    "Values go out as six hex digits with a #, in lower case. It takes three or six, with or without the #.",
    "onValueChange runs on every move of a drag. Wait a moment before sending each value to a server.",
    "The button that picks from the screen shows only in browsers that can do it, such as Chrome and Edge.",
    "The popup uses the browser's popover, so it opens above dialogs and out of scrolling boxes. It needs Chrome 114, Safari 17 or Firefox 125.",
  ],
  version: "1.0.0",
  added: "2026-12-25",
  updated: "2026-12-25",
  options: {
    size: {
      type: "select",
      label: "Size",
      values: ["sm", "md", "lg"],
      default: "md",
    },
    showValue: { type: "switch", label: "Show the value", default: true },
    swatches: { type: "switch", label: "Ready colours", default: true },
  },
});
